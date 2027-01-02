%struct.Shape = type {}
%struct.A = type {}
%struct.B = type {}
%struct.C = type {}
%frame.go = type { i32, i32, i32, %frame.go.rest }
%frame.go.rest = type { [0 x <2 x i64>], { i32, %struct.Shape* }, { i32, %struct.Shape* } }
%frame.nish_main = type { i32, i32, %frame.nish_main.rest }
%frame.nish_main.rest = type { [3 x <2 x i64>], { i32, %struct.Shape* }, { [0 x i64], %struct.B }, i32, i32, i64 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.trap()
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #3
declare noundef i64 @nish_arena_mark() #3
declare void @nish_arena_release(i64 noundef) #3
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #3
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #3

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #4 {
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

define internal noundef i32 @A.id(%struct.A* noundef nonnull readonly align 8 nocapture %this, i32 noundef %k) #0 {
entry:
  %0 = add nsw i32 100, %k
  ret i32 %0
}

define internal noundef i32 @B.id(%struct.B* noundef nonnull readonly align 8 nocapture %this, i32 noundef %k) #0 {
entry:
  %0 = add nsw i32 200, %k
  ret i32 %0
}

define internal noundef i32 @C.id(%struct.C* noundef nonnull readonly align 8 nocapture %this, i32 noundef %k) #0 {
entry:
  %0 = add nsw i32 300, %k
  ret i32 %0
}

define internal noundef { i32, %struct.Shape* } @later({ i32, %struct.Shape* } noundef %d) #0 {
entry:
  ret { i32, %struct.Shape* } %d
}

define internal i1 @go.resume(i8* %async.raw) #1 {
async.entry:
  %async.frame = bitcast i8* %async.raw to %frame.go*
  %async.state = getelementptr inbounds %frame.go, %frame.go* %async.frame, i32 0, i32 0
  %n.at = getelementptr inbounds %frame.go, %frame.go* %async.frame, i32 0, i32 1
  %n = load i32, i32* %n.at
  %async.answer = getelementptr inbounds %frame.go, %frame.go* %async.frame, i32 0, i32 2
  %async.rest = getelementptr inbounds %frame.go, %frame.go* %async.frame, i32 0, i32 3
  %async.kids = bitcast %frame.go.rest* %async.rest to i8*
  %s.addr = getelementptr inbounds %frame.go.rest, %frame.go.rest* %async.rest, i32 0, i32 1
  %t.addr = getelementptr inbounds %frame.go.rest, %frame.go.rest* %async.rest, i32 0, i32 2
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished ]

entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 0)
  %1 = bitcast i8* %0 to %struct.A*
  %2 = bitcast %struct.A* %1 to %struct.Shape*
  %3 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %4 = insertvalue { i32, %struct.Shape* } %3, %struct.Shape* %2, 1
  store { i32, %struct.Shape* } %4, { i32, %struct.Shape* }* %s.addr, align 8
  %5 = call i8* @nish_alloc_struct(i64 0)
  %6 = bitcast i8* %5 to %struct.C*
  %7 = bitcast %struct.C* %6 to %struct.Shape*
  %8 = insertvalue { i32, %struct.Shape* } undef, i32 3, 0
  %9 = insertvalue { i32, %struct.Shape* } %8, %struct.Shape* %7, 1
  %10 = call { i32, %struct.Shape* } @later({ i32, %struct.Shape* } %9)
  store { i32, %struct.Shape* } %10, { i32, %struct.Shape* }* %t.addr, align 8
  %11 = icmp sgt i32 %n, 1
  br i1 %11, label %if.then, label %if.end

if.then:
  %12 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %t.addr, align 8
  store { i32, %struct.Shape* } %12, { i32, %struct.Shape* }* %s.addr, align 8
  br label %if.end

if.end:
  %13 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %s.addr, align 8
  %14 = call i32 @$dyn.0.Shape.id.0({ i32, %struct.Shape* } %13, i32 2)
  call void @nish_arena_release(i64 %arena.mark)
  store i32 %14, i32* %async.answer
  store i32 -1, i32* %async.state
  ret i1 true

async.bad:
  unreachable

async.finished:
  ret i1 true

async.suspend:
  ret i1 false
}

define i1 @nish_main.resume(i8* %async.raw) #1 {
async.entry:
  %async.frame = bitcast i8* %async.raw to %frame.nish_main*
  %async.state = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 0
  %async.answer = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 1
  %async.rest = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 2
  %async.kids = bitcast %frame.nish_main.rest* %async.rest to i8*
  %b.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 1
  %B.obj = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 2, i32 1
  %kept.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 3
  %moved.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 4
  %async.spill.0 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 5
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished i32 1, label %await.poll i32 2, label %await.poll.1 ]

entry:
  %arena.mark = call i64 @nish_arena_mark()
  store i64 %arena.mark, i64* %async.spill.0
  %0 = bitcast %struct.B* %B.obj to %struct.Shape*
  %1 = insertvalue { i32, %struct.Shape* } undef, i32 2, 0
  %2 = insertvalue { i32, %struct.Shape* } %1, %struct.Shape* %0, 1
  store { i32, %struct.Shape* } %2, { i32, %struct.Shape* }* %b.addr, align 8
  %3 = bitcast i8* %async.kids to { i32, i32, i32 }*
  %4 = getelementptr inbounds { i32, i32, i32 }, { i32, i32, i32 }* %3, i32 0, i32 0
  store i32 0, i32* %4
  %5 = getelementptr inbounds { i32, i32, i32 }, { i32, i32, i32 }* %3, i32 0, i32 1
  store i32 1, i32* %5
  br label %await.poll

await.poll:
  %6 = call i1 @go.resume(i8* %async.kids)
  br i1 %6, label %await.ready, label %await.pending

await.pending:
  store i32 1, i32* %async.state
  br label %async.suspend

await.ready:
  %7 = bitcast i8* %async.kids to { i32, i32, i32 }*
  %8 = getelementptr inbounds { i32, i32, i32 }, { i32, i32, i32 }* %7, i32 0, i32 2
  %9 = load i32, i32* %8
  store i32 %9, i32* %kept.addr, align 4
  %10 = bitcast i8* %async.kids to { i32, i32, i32 }*
  %11 = getelementptr inbounds { i32, i32, i32 }, { i32, i32, i32 }* %10, i32 0, i32 0
  store i32 0, i32* %11
  %12 = getelementptr inbounds { i32, i32, i32 }, { i32, i32, i32 }* %10, i32 0, i32 1
  store i32 2, i32* %12
  br label %await.poll.1

await.poll.1:
  %13 = call i1 @go.resume(i8* %async.kids)
  br i1 %13, label %await.ready.1, label %await.pending.1

await.pending.1:
  store i32 2, i32* %async.state
  br label %async.suspend

await.ready.1:
  %14 = bitcast i8* %async.kids to { i32, i32, i32 }*
  %15 = getelementptr inbounds { i32, i32, i32 }, { i32, i32, i32 }* %14, i32 0, i32 2
  %16 = load i32, i32* %15
  store i32 %16, i32* %moved.addr, align 4
  %17 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %b.addr, align 8
  %18 = call i32 @$dyn.0.Shape.id.1({ i32, %struct.Shape* } %17, i32 1)
  %19 = call i8* @nish_str_from_i32(i32 %18)
  %20 = call i8* @nish_str_concat(i8* %19, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %21 = load i32, i32* %kept.addr, align 4
  %22 = call i8* @nish_str_from_i32(i32 %21)
  %23 = call i8* @nish_str_concat(i8* %20, i8* %22)
  %24 = call i8* @nish_str_concat(i8* %23, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %25 = load i32, i32* %moved.addr, align 4
  %26 = call i8* @nish_str_from_i32(i32 %25)
  %27 = call i8* @nish_str_concat(i8* %24, i8* %26)
  call void @nish_print(i8* %27)
  %async.reload.0 = load i64, i64* %async.spill.0
  call void @nish_arena_release(i64 %async.reload.0)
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

define internal noundef i32 @$dyn.0.Shape.id.0({ i32, %struct.Shape* } noundef %this, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %this, 0
  switch i32 %0, label %sw.default [
    i32 1, label %sw.case
    i32 2, label %sw.case.1
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Shape* } %this, 1
  %2 = bitcast %struct.Shape* %1 to %struct.A*
  %3 = call i32 @A.id(%struct.A* %2, i32 %$a0)
  ret i32 %3

sw.case.1:
  %4 = extractvalue { i32, %struct.Shape* } %this, 1
  %5 = bitcast %struct.Shape* %4 to %struct.B*
  %6 = call i32 @B.id(%struct.B* %5, i32 %$a0)
  ret i32 %6

sw.default:
  %7 = extractvalue { i32, %struct.Shape* } %this, 1
  %8 = bitcast %struct.Shape* %7 to %struct.C*
  %9 = call i32 @C.id(%struct.C* %8, i32 %$a0)
  ret i32 %9
}

define internal noundef i32 @$dyn.0.Shape.id.1({ i32, %struct.Shape* } noundef %this, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %this, 1
  %1 = bitcast %struct.Shape* %0 to %struct.B*
  %2 = call i32 @B.id(%struct.B* %1, i32 %$a0)
  ret i32 %2
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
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

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}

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
