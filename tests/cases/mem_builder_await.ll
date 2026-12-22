%struct.Builder = type { i64, i32, i32, i64 }
%struct.nish_array = type { i64, i64, i8* }
%frame.pageOf = type { i32, i32, i32, %frame.pageOf.rest }
%frame.pageOf.rest = type { [0 x <2 x i64>], %struct.Builder*, i32, i8* }
%frame.nish_main = type { i32, i32, %frame.nish_main.rest }
%frame.nish_main.rest = type { [3 x <2 x i64>], %struct.Builder*, i32, i32, i32, i64 }
%struct.nish_arena = type { i8*, i64, i64, i8* }
%struct.nish_builders = type { i8*, i32 }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"word \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c";\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8
@nish_builders = external global %struct.nish_builders, align 8

declare void @llvm.trap()
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare void @nish_builder_open(i8* noundef nonnull align 8 nocapture) #0
declare void @nish_builder_append(i8* noundef nonnull align 8 nocapture, i8* noundef readonly nocapture, i64 noundef) #0
declare void @nish_builder_append_i64(i8* noundef nonnull align 8 nocapture, i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_builder_to_string(i8* noundef nonnull align 8 nocapture) #0
declare void @nish_builders_release(i32 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #3 {
entry:
  %size.p7 = add i64 %size, 7
  %size.aligned = and i64 %size.p7, -8
  %off.ptr = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %off = load i64, i64* %off.ptr, align 8
  %new.off = add i64 %off, %size.aligned
  %cap.ptr = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 2
  %cap = load i64, i64* %cap.ptr, align 8
  %fits = icmp ule i64 %new.off, %cap
  br i1 %fits, label %fast, label %slow

fast:
  store i64 %new.off, i64* %off.ptr, align 8
  %buf.ptr = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %buf = load i8*, i8** %buf.ptr, align 8
  %obj = getelementptr inbounds i8, i8* %buf, i64 %off
  ret i8* %obj

slow:
  %grown = call i8* @nish_arena_grow(i64 %size.aligned)
  ret i8* %grown
}

define internal noundef nonnull align 8 i8* @word(i32 noundef %i) #0 {
entry:
  %0 = call i8* @nish_str_from_i32(i32 %i)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i8* %0)
  ret i8* %1
}

define internal i1 @pageOf.resume(i8* %async.raw) #0 {
async.entry:
  %async.frame = bitcast i8* %async.raw to %frame.pageOf*
  %async.state = getelementptr inbounds %frame.pageOf, %frame.pageOf* %async.frame, i32 0, i32 0
  %n.at = getelementptr inbounds %frame.pageOf, %frame.pageOf* %async.frame, i32 0, i32 1
  %n = load i32, i32* %n.at
  %async.answer = getelementptr inbounds %frame.pageOf, %frame.pageOf* %async.frame, i32 0, i32 2
  %async.rest = getelementptr inbounds %frame.pageOf, %frame.pageOf* %async.frame, i32 0, i32 3
  %async.kids = bitcast %frame.pageOf.rest* %async.rest to i8*
  %page.addr = getelementptr inbounds %frame.pageOf.rest, %frame.pageOf.rest* %async.rest, i32 0, i32 1
  %i.addr = getelementptr inbounds %frame.pageOf.rest, %frame.pageOf.rest* %async.rest, i32 0, i32 2
  %text.addr = getelementptr inbounds %frame.pageOf.rest, %frame.pageOf.rest* %async.rest, i32 0, i32 3
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished ]

entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %1 = call %struct.Builder* @nish.builder()
  store %struct.Builder* %1, %struct.Builder** %page.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %2 = load i32, i32* %i.addr, align 4
  %3 = icmp slt i32 %2, %n
  br i1 %3, label %for.body, label %for.end

for.body:
  %4 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %7 = load i64, i64* %6, align 8
  %8 = load i32, i32* %i.addr, align 4
  %9 = call i64 @nish_arena_mark()
  %10 = call i8* @word(i32 %8)
  %11 = call i8* @nish_arena_keep(i64 %9, i8* %10)
  store i8* %11, i8** %text.addr, align 8
  %12 = load %struct.Builder*, %struct.Builder** %page.addr, align 8
  %13 = load i8*, i8** %text.addr, align 8
  %14 = bitcast %struct.Builder* %12 to i8*
  %15 = bitcast i8* %13 to i64*
  %16 = load i64, i64* %15, align 8
  %17 = getelementptr inbounds i8, i8* %13, i64 8
  call void @nish_builder_append(i8* %14, i8* %17, i64 %16)
  %18 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*) to i64*
  %19 = load i64, i64* %18, align 8
  %20 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i64 8
  call void @nish_builder_append(i8* %14, i8* %20, i64 %19)
  %21 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %22 = load i8*, i8** %21, align 8
  %23 = icmp eq i8* %22, %5
  br i1 %23, label %pass.rewind, label %pass.free

pass.rewind:
  %24 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %7, i64* %24, align 8
  br label %pass.done

pass.free:
  %25 = ptrtoint i8* %5 to i64
  %26 = add i64 %25, %7
  call void @nish_arena_release(i64 %26)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %27 = load i32, i32* %i.addr, align 4
  %28 = add nsw i32 %27, 1
  store i32 %28, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %29 = load %struct.Builder*, %struct.Builder** %page.addr, align 8
  %30 = getelementptr inbounds %struct.Builder, %struct.Builder* %29, i32 0, i32 1
  %31 = load i32, i32* %30, align 4, !tbaa !5
  %32 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %33 = icmp ugt i32 %32, %0
  br i1 %33, label %builders.free, label %builders.freed

builders.free:
  call void @nish_builders_release(i32 %0)
  br label %builders.freed

builders.freed:
  call void @nish_arena_release(i64 %arena.mark)
  store i32 %31, i32* %async.answer
  store i32 -1, i32* %async.state
  ret i1 true

async.bad:
  unreachable

async.finished:
  ret i1 true

async.suspend:
  ret i1 false
}

define i1 @nish_main.resume(i8* %async.raw) #0 {
async.entry:
  %async.frame = bitcast i8* %async.raw to %frame.nish_main*
  %async.state = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 0
  %async.answer = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 1
  %async.rest = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 2
  %async.kids = bitcast %frame.nish_main.rest* %async.rest to i8*
  %all.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 1
  %i.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 2
  %size.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 3
  %async.spill.0 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 4
  %async.spill.1 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 5
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished i32 1, label %await.poll ]

entry:
  %arena.mark = call i64 @nish_arena_mark()
  store i64 %arena.mark, i64* %async.spill.1
  %0 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  store i32 %0, i32* %async.spill.0
  %1 = call %struct.Builder* @nish.builder()
  store %struct.Builder* %1, %struct.Builder** %all.addr, align 8
  store i32 1, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %2 = load i32, i32* %i.addr, align 4
  %3 = icmp slt i32 %2, 4
  br i1 %3, label %for.body, label %for.end

for.body:
  %4 = load i32, i32* %i.addr, align 4
  %5 = bitcast i8* %async.kids to { i32, i32, i32 }*
  %6 = getelementptr inbounds { i32, i32, i32 }, { i32, i32, i32 }* %5, i32 0, i32 0
  store i32 0, i32* %6
  %7 = getelementptr inbounds { i32, i32, i32 }, { i32, i32, i32 }* %5, i32 0, i32 1
  store i32 %4, i32* %7
  br label %await.poll

await.poll:
  %8 = call i1 @pageOf.resume(i8* %async.kids)
  br i1 %8, label %await.ready, label %await.pending

await.pending:
  store i32 1, i32* %async.state
  br label %async.suspend

await.ready:
  %9 = bitcast i8* %async.kids to { i32, i32, i32 }*
  %10 = getelementptr inbounds { i32, i32, i32 }, { i32, i32, i32 }* %9, i32 0, i32 2
  %11 = load i32, i32* %10
  store i32 %11, i32* %size.addr, align 4
  %12 = load %struct.Builder*, %struct.Builder** %all.addr, align 8
  %13 = load i32, i32* %size.addr, align 4
  %14 = bitcast %struct.Builder* %12 to i8*
  %15 = sext i32 %13 to i64
  call void @nish_builder_append_i64(i8* %14, i64 %15)
  %16 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*) to i64*
  %17 = load i64, i64* %16, align 8
  %18 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*), i64 8
  call void @nish_builder_append(i8* %14, i8* %18, i64 %17)
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %21 = load %struct.Builder*, %struct.Builder** %all.addr, align 8
  %22 = call i64 @nish_arena_mark()
  %23 = call i8* @nish.Builder.toString(%struct.Builder* %21)
  %24 = call i8* @nish_arena_keep(i64 %22, i8* %23)
  call void @nish_print(i8* %24)
  %25 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %async.reload.0 = load i32, i32* %async.spill.0
  %26 = icmp ugt i32 %25, %async.reload.0
  br i1 %26, label %builders.free, label %builders.freed

builders.free:
  %async.reload.1 = load i32, i32* %async.spill.0
  call void @nish_builders_release(i32 %async.reload.1)
  br label %builders.freed

builders.freed:
  %async.reload.2 = load i64, i64* %async.spill.1
  call void @nish_arena_release(i64 %async.reload.2)
  store i32 0, i32* %async.answer
  store i32 -1, i32* %async.state
  ret i1 true

async.bad:
  unreachable

async.finished:
  ret i1 true

async.suspend:
  ret i1 false
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %async.main = alloca %frame.nish_main, align 16
  %0 = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.main, i32 0, i32 0
  store i32 0, i32* %0
  %1 = bitcast %frame.nish_main* %async.main to i8*
  br label %async.poll

async.poll:
  %2 = call i1 @nish_main.resume(i8* %1)
  br i1 %2, label %async.done, label %async.wait

async.wait:
  %3 = call i1 @nish.async.run()
  br i1 %3, label %async.poll, label %async.stuck

async.stuck:
  call void @llvm.trap()
  unreachable

async.done:
  call void @nish.async.drain()
  %4 = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.main, i32 0, i32 1
  %5 = load i32, i32* %4
  call void @nish_free_arena()
  ret i32 %5
}

define internal void @nish.Builder.append(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %this, i8* noundef nonnull noalias readonly align 8 nocapture %text) #0 {
entry:
  call void @nish.appendTo(%struct.Builder* %this, i8* %text)
  ret void
}

define internal noundef nonnull align 8 i8* @nish.Builder.toString(%struct.Builder* noundef nonnull readonly align 8 dereferenceable(24) nocapture %this) #0 {
entry:
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @nish.textOf(%struct.Builder* %this)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  ret i8* %2
}

define internal void @nish.open(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %b) #0 {
entry:
  %0 = bitcast %struct.Builder* %b to i8*
  call void @nish_builder_open(i8* %0)
  ret void
}

define internal void @nish.appendTo(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %b, i8* noundef nonnull noalias readonly align 8 nocapture %text) #0 {
entry:
  %0 = bitcast %struct.Builder* %b to i8*
  %1 = bitcast i8* %text to i64*
  %2 = load i64, i64* %1, align 8
  %3 = getelementptr inbounds i8, i8* %text, i64 8
  call void @nish_builder_append(i8* %0, i8* %3, i64 %2)
  ret void
}

define internal noundef nonnull align 8 i8* @nish.textOf(%struct.Builder* noundef nonnull readonly align 8 dereferenceable(24) nocapture %b) #0 {
entry:
  %0 = bitcast %struct.Builder* %b to i8*
  %1 = call i8* @nish_builder_to_string(i8* %0)
  ret i8* %1
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Builder* @nish.builder() #0 {
entry:
  %b.addr = alloca %struct.Builder*, align 8
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.Builder*
  %2 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 0
  store i64 0, i64* %2, align 8, !tbaa !6
  %3 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 1
  store i32 0, i32* %3, align 4, !tbaa !5
  %4 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 2
  store i32 0, i32* %4, align 4, !tbaa !7
  %5 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 3
  store i64 0, i64* %5, align 8, !tbaa !8
  store %struct.Builder* %1, %struct.Builder** %b.addr, align 8
  %6 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  call void @nish.open(%struct.Builder* %6)
  %7 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  ret %struct.Builder* %7
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!9, !10, !11, !12, !13}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i64", !1, i64 0}
!3 = !{!"i32", !1, i64 0}
!4 = !{!"Builder", !2, i64 0, !3, i64 8, !3, i64 12, !2, i64 16}
!5 = !{!4, !3, i64 8}
!6 = !{!4, !2, i64 0}
!7 = !{!4, !3, i64 12}
!8 = !{!4, !2, i64 16}
!9 = !{i32 8, !"cf-protection-branch", i32 1}
!10 = !{i32 8, !"cf-protection-return", i32 1}
!11 = !{i32 8, !"branch-target-enforcement", i32 1}
!12 = !{i32 8, !"sign-return-address", i32 1}
!13 = !{i32 4, !"probe-stack", !"inline-asm"}

declare i8* @nish_async_next()
declare i8* @nish_async_enter(i8* nonnull)
declare void @nish_async_leave(i8* nonnull, i8*)
declare void @nish_async_done(i8* nonnull)

define hidden i1 @nish.async.run() nounwind "probe-stack"="inline-asm" {
entry:
  br label %loop

loop:
  %node = call i8* @nish_async_next()
  %idle = icmp eq i8* %node, null
  br i1 %idle, label %idle.out, label %got

idle.out:
  ret i1 false

got:
  %kind.at = getelementptr inbounds i8, i8* %node, i64 8
  %kind.ptr = bitcast i8* %kind.at to i32*
  %kind = load i32, i32* %kind.ptr, align 8
  %main = icmp slt i32 %kind, 0
  br i1 %main, label %main.out, label %task

main.out:
  ret i1 true

task:
  %prev = call i8* @nish_async_enter(i8* %node)
  %frame = getelementptr inbounds i8, i8* %node, i64 32
  %finished = call i1 @nish.async.resume(i32 %kind, i8* %frame)
  call void @nish_async_leave(i8* %node, i8* %prev)
  br i1 %finished, label %release, label %loop

release:
  call void @nish_async_done(i8* %node)
  br label %loop
}

define hidden void @nish.async.drain() nounwind "probe-stack"="inline-asm" {
entry:
  br label %loop

loop:
  %woke = call i1 @nish.async.run()
  br i1 %woke, label %loop, label %done

done:
  ret void
}

define internal i1 @nish.async.resume(i32 %kind, i8* %frame) nounwind "probe-stack"="inline-asm" {
entry:
  switch i32 %kind, label %bad [  ]

bad:
  call void @llvm.trap()
  unreachable
}
