%struct.Builder = type { i64, i32, i32, i64 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }
%struct.nish_builders = type { i8*, i32 }

@.str.0 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"piece \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\0A\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"flat\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"grows\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c" end\0A\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"append allocates nothing\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"append allocates\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8
@nish_builders = external global %struct.nish_builders, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare void @nish_builder_open(i8* noundef nonnull align 8 nocapture) #0
declare void @nish_builder_reserve(i8* noundef nonnull align 8 nocapture, i32 noundef) #0
declare void @nish_builder_append(i8* noundef nonnull align 8 nocapture, i8* noundef readonly nocapture, i64 noundef) #0
declare void @nish_builder_append_i64(i8* noundef nonnull align 8 nocapture, i64 noundef) #0
declare void @nish_builders_release(i32 noundef) #2
declare noundef i64 @nish_arena_used() #2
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

define internal noundef nonnull align 8 i8* @piece(i32 noundef %i) #0 {
entry:
  %0 = srem i32 %i, 100
  %1 = call i8* @nish_str_from_i32(i32 %0)
  %2 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.0 to i8*), i8* %1)
  ret i8* %2
}

define internal void @fill(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %out) #0 {
entry:
  %i.addr = alloca i32, align 4
  %name.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 1000000
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %3 = load i8*, i8** %2, align 8
  %4 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %5 = load i64, i64* %4, align 8
  %6 = load i32, i32* %i.addr, align 4
  %7 = call i64 @nish_arena_mark()
  %8 = call i8* @piece(i32 %6)
  %9 = call i8* @nish_arena_keep(i64 %7, i8* %8)
  store i8* %9, i8** %name.addr, align 8
  %10 = load i8*, i8** %name.addr, align 8
  %11 = load i32, i32* %i.addr, align 4
  %12 = load i32, i32* %i.addr, align 4
  %13 = srem i32 %12, 2
  %14 = icmp eq i32 %13, 0
  %15 = bitcast %struct.Builder* %out to i8*
  %16 = bitcast i8* %10 to i64*
  %17 = load i64, i64* %16, align 8
  %18 = getelementptr inbounds i8, i8* %10, i64 8
  call void @nish_builder_append(i8* %15, i8* %18, i64 %17)
  %19 = bitcast i8* bitcast ({ i64, [3 x i8] }* @.str.1 to i8*) to i64*
  %20 = load i64, i64* %19, align 8
  %21 = getelementptr inbounds i8, i8* bitcast ({ i64, [3 x i8] }* @.str.1 to i8*), i64 8
  call void @nish_builder_append(i8* %15, i8* %21, i64 %20)
  %22 = sext i32 %11 to i64
  call void @nish_builder_append_i64(i8* %15, i64 %22)
  %23 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*) to i64*
  %24 = load i64, i64* %23, align 8
  %25 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*), i64 8
  call void @nish_builder_append(i8* %15, i8* %25, i64 %24)
  %26 = select i1 %14, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %27 = bitcast i8* %26 to i64*
  %28 = load i64, i64* %27, align 8
  %29 = getelementptr inbounds i8, i8* %26, i64 8
  call void @nish_builder_append(i8* %15, i8* %29, i64 %28)
  %30 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*) to i64*
  %31 = load i64, i64* %30, align 8
  %32 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*), i64 8
  call void @nish_builder_append(i8* %15, i8* %32, i64 %31)
  %33 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %34 = load i8*, i8** %33, align 8
  %35 = icmp eq i8* %34, %3
  br i1 %35, label %pass.rewind, label %pass.free

pass.rewind:
  %36 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %5, i64* %36, align 8
  br label %pass.done

pass.free:
  %37 = ptrtoint i8* %3 to i64
  %38 = add i64 %37, %5
  call void @nish_arena_release(i64 %38)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %39 = load i32, i32* %i.addr, align 4
  %40 = add nsw i32 %39, 1
  store i32 %40, i32* %i.addr, align 4
  br label %for.cond

for.end:
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %out.addr = alloca %struct.Builder*, align 8
  %before.addr = alloca i64, align 8
  %after.addr = alloca i64, align 8
  %start.addr = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %1 = call %struct.Builder* @nish.builder()
  store %struct.Builder* %1, %struct.Builder** %out.addr, align 8
  %2 = load %struct.Builder*, %struct.Builder** %out.addr, align 8
  %3 = shl i32 1, 25
  call void @nish.Builder.reserve(%struct.Builder* %2, i32 %3)
  %4 = call i64 @nish_arena_used()
  store i64 %4, i64* %before.addr, align 8
  %5 = load %struct.Builder*, %struct.Builder** %out.addr, align 8
  call void @fill(%struct.Builder* %5)
  %6 = call i64 @nish_arena_used()
  store i64 %6, i64* %after.addr, align 8
  %7 = load i64, i64* %after.addr, align 8
  %8 = load i64, i64* %before.addr, align 8
  %9 = icmp eq i64 %7, %8
  br i1 %9, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %10 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %cond.true ], [ bitcast ({ i64, [6 x i8] }* @.str.7 to i8*), %cond.false ]
  call void @nish_print(i8* %10)
  %11 = load %struct.Builder*, %struct.Builder** %out.addr, align 8
  %12 = getelementptr inbounds %struct.Builder, %struct.Builder* %11, i32 0, i32 1
  %13 = load i32, i32* %12, align 4, !tbaa !5
  %14 = call i8* @nish_str_from_i32(i32 %13)
  call void @nish_print(i8* %14)
  %15 = call i64 @nish_arena_used()
  store i64 %15, i64* %start.addr, align 8
  %16 = load %struct.Builder*, %struct.Builder** %out.addr, align 8
  %17 = load %struct.Builder*, %struct.Builder** %out.addr, align 8
  %18 = getelementptr inbounds %struct.Builder, %struct.Builder* %17, i32 0, i32 1
  %19 = load i32, i32* %18, align 4, !tbaa !5
  %20 = load %struct.Builder*, %struct.Builder** %out.addr, align 8
  %21 = getelementptr inbounds %struct.Builder, %struct.Builder* %20, i32 0, i32 1
  %22 = load i32, i32* %21, align 4, !tbaa !5
  %23 = icmp sgt i32 %22, 0
  %24 = bitcast %struct.Builder* %16 to i8*
  %25 = sext i32 %19 to i64
  call void @nish_builder_append_i64(i8* %24, i64 %25)
  %26 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*) to i64*
  %27 = load i64, i64* %26, align 8
  %28 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*), i64 8
  call void @nish_builder_append(i8* %24, i8* %28, i64 %27)
  %29 = select i1 %23, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %30 = bitcast i8* %29 to i64*
  %31 = load i64, i64* %30, align 8
  %32 = getelementptr inbounds i8, i8* %29, i64 8
  call void @nish_builder_append(i8* %24, i8* %32, i64 %31)
  %33 = bitcast i8* bitcast ({ i64, [6 x i8] }* @.str.8 to i8*) to i64*
  %34 = load i64, i64* %33, align 8
  %35 = getelementptr inbounds i8, i8* bitcast ({ i64, [6 x i8] }* @.str.8 to i8*), i64 8
  call void @nish_builder_append(i8* %24, i8* %35, i64 %34)
  %36 = call i64 @nish_arena_used()
  %37 = load i64, i64* %start.addr, align 8
  %38 = icmp eq i64 %36, %37
  br i1 %38, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %39 = phi i8* [ bitcast ({ i64, [25 x i8] }* @.str.9 to i8*), %cond.true.1 ], [ bitcast ({ i64, [17 x i8] }* @.str.10 to i8*), %cond.false.1 ]
  call void @nish_print(i8* %39)
  %40 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %41 = icmp ugt i32 %40, %0
  br i1 %41, label %builders.free, label %builders.freed

builders.free:
  call void @nish_builders_release(i32 %0)
  br label %builders.freed

builders.freed:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal void @nish.Builder.reserve(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %this, i32 noundef %bytes) #0 {
entry:
  call void @nish.reserveIn(%struct.Builder* %this, i32 %bytes)
  ret void
}

define internal void @nish.Builder.append(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %this, i8* noundef nonnull noalias readonly align 8 nocapture %text) #0 {
entry:
  call void @nish.appendTo(%struct.Builder* %this, i8* %text)
  ret void
}

define internal void @nish.openIn(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %b) #0 {
entry:
  %0 = bitcast %struct.Builder* %b to i8*
  call void @nish_builder_open(i8* %0)
  ret void
}

define internal void @nish.reserveIn(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %b, i32 noundef %bytes) #0 {
entry:
  %0 = bitcast %struct.Builder* %b to i8*
  call void @nish_builder_reserve(i8* %0, i32 %bytes)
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
  call void @nish.openIn(%struct.Builder* %6)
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
