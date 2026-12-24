%struct.Span = type { i8*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"len \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c", peek \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"C sums \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"last \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @fillSpan(%struct.Span*)
declare i32 @spanSum()
declare void @llvm.memmove.p0i8.p0i8.i64(i8* nocapture writeonly, i8* nocapture readonly, i64, i1 immarg)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0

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

define internal void @put(%struct.Span* noundef nonnull readonly align 8 dereferenceable(16) nocapture %s, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %bytes) #0 {
entry:
  %0 = getelementptr inbounds %struct.Span, %struct.Span* %s, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %bytes, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %bytes, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  call void @llvm.memmove.p0i8.p0i8.i64(i8* %1, i8* %5, i64 %3, i1 false)
  ret void
}

define internal void @putMutable(%struct.Span* noundef nonnull readonly align 8 dereferenceable(16) nocapture %s, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %bytes) #0 {
entry:
  %0 = getelementptr inbounds %struct.Span, %struct.Span* %s, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %bytes, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %bytes, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  call void @llvm.memmove.p0i8.p0i8.i64(i8* %1, i8* %5, i64 %3, i1 false)
  ret void
}

define internal noundef i32 @peek(%struct.Span* noundef nonnull readonly align 8 dereferenceable(16) nocapture %s) #1 {
entry:
  %four.addr = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Span, %struct.Span* %s, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8
  %2 = sext i32 4 to i64
  %3 = call i8* @nish_alloc_struct(i64 24)
  %4 = bitcast i8* %3 to %struct.nish_array*
  %5 = call i8* @nish_alloc_struct(i64 %2)
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  store i64 %2, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 1
  store i64 %2, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 2
  store i8* %5, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %5, i8* %1, i64 %2, i1 false)
  store %struct.nish_array* %4, %struct.nish_array** %four.addr, align 8
  %9 = load %struct.nish_array*, %struct.nish_array** %four.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %12 = trunc i64 %11 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %12
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @upTo(%struct.Span* noundef nonnull readonly align 8 dereferenceable(16) nocapture %s, i32 noundef %n) #1 {
entry:
  %0 = icmp slt i32 %n, 0
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = call i8* @nish_alloc_struct(i64 24)
  %2 = bitcast i8* %1 to %struct.nish_array*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 1
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 2
  store i8* null, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  ret %struct.nish_array* %2

if.end:
  %6 = getelementptr inbounds %struct.Span, %struct.Span* %s, i32 0, i32 0
  %7 = load i8*, i8** %6, align 8
  %8 = sext i32 %n to i64
  %9 = call i8* @nish_alloc_struct(i64 24)
  %10 = bitcast i8* %9 to %struct.nish_array*
  %11 = call i8* @nish_alloc_struct(i64 %8)
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  store i64 %8, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 1
  store i64 %8, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  store i8* %11, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %11, i8* %7, i64 %8, i1 false)
  ret %struct.nish_array* %10
}

define internal noundef i32 @last(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #2 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = icmp sgt i32 %2, 0
  br i1 %3, label %cond.true, label %cond.false

cond.true:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = trunc i64 %5 to i32
  %7 = sub nsw i32 %6, 1
  %8 = sext i32 %7 to i64
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %11 = bitcast i8* %10 to i8*
  %12 = getelementptr inbounds i8, i8* %11, i64 %8
  %13 = load i8, i8* %12, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %14 = zext i8 %13 to i32
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %15 = phi i32 [ %14, %cond.true ], [ -1, %cond.false ]
  ret i32 %15
}

define noundef i32 @run() #1 {
entry:
  %s.addr = alloca %struct.Span*, align 8
  %Span.obj = alloca %struct.Span, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [5 x i8], align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [2 x i8], align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = bitcast %struct.Span* %Span.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %0, i8 0, i64 16, i1 false)
  store %struct.Span* %Span.obj, %struct.Span** %s.addr, align 8
  %1 = load %struct.Span*, %struct.Span** %s.addr, align 8
  call void @fillSpan(%struct.Span* %1)
  %2 = load %struct.Span*, %struct.Span** %s.addr, align 8
  %3 = getelementptr inbounds %struct.Span, %struct.Span* %2, i32 0, i32 1
  %4 = load i32, i32* %3, align 4
  %5 = call i8* @nish_str_from_i32(i32 %4)
  %6 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* %5)
  %7 = call i8* @nish_str_concat(i8* %6, i8* bitcast ({ i64, [8 x i8] }* @.str.1 to i8*))
  %8 = load %struct.Span*, %struct.Span** %s.addr, align 8
  %9 = call i32 @peek(%struct.Span* %8)
  %10 = call i8* @nish_str_from_i32(i32 %9)
  %11 = call i8* @nish_str_concat(i8* %7, i8* %10)
  call void @nish_print(i8* %11)
  %12 = load %struct.Span*, %struct.Span** %s.addr, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 5, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 5, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %15 = bitcast [5 x i8]* %arr.data to i8*
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %15, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %17 = bitcast i8* %15 to i8*
  %18 = getelementptr inbounds i8, i8* %17, i64 0
  store i8 10, i8* %18, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %19 = getelementptr inbounds i8, i8* %17, i64 1
  store i8 20, i8* %19, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %20 = getelementptr inbounds i8, i8* %17, i64 2
  store i8 30, i8* %20, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %21 = getelementptr inbounds i8, i8* %17, i64 3
  store i8 40, i8* %21, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %22 = getelementptr inbounds i8, i8* %17, i64 4
  store i8 50, i8* %22, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  call void @put(%struct.Span* %12, %struct.nish_array* %arr.hdr)
  %23 = call i32 @spanSum()
  %24 = call i8* @nish_str_from_i32(i32 %23)
  %25 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.2 to i8*), i8* %24)
  call void @nish_print(i8* %25)
  %26 = load %struct.Span*, %struct.Span** %s.addr, align 8
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 2, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 2, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %29 = bitcast [2 x i8]* %arr.data.1 to i8*
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %29, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %31 = bitcast i8* %29 to i8*
  %32 = getelementptr inbounds i8, i8* %31, i64 0
  store i8 1, i8* %32, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %33 = getelementptr inbounds i8, i8* %31, i64 1
  store i8 2, i8* %33, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  call void @putMutable(%struct.Span* %26, %struct.nish_array* %arr.hdr.1)
  %34 = call i32 @spanSum()
  %35 = call i8* @nish_str_from_i32(i32 %34)
  %36 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.2 to i8*), i8* %35)
  call void @nish_print(i8* %36)
  %37 = load %struct.Span*, %struct.Span** %s.addr, align 8
  %38 = load %struct.Span*, %struct.Span** %s.addr, align 8
  %39 = getelementptr inbounds %struct.Span, %struct.Span* %38, i32 0, i32 1
  %40 = load i32, i32* %39, align 4
  %41 = call %struct.nish_array* @upTo(%struct.Span* %37, i32 %40)
  %42 = call i32 @last(%struct.nish_array* %41)
  %43 = call i8* @nish_str_from_i32(i32 %42)
  %44 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*), i8* %43)
  %45 = call i8* @nish_str_concat(i8* %44, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %46 = load %struct.Span*, %struct.Span** %s.addr, align 8
  %47 = call %struct.nish_array* @upTo(%struct.Span* %46, i32 2)
  %48 = call i32 @last(%struct.nish_array* %47)
  %49 = call i8* @nish_str_from_i32(i32 %48)
  %50 = call i8* @nish_str_concat(i8* %45, i8* %49)
  %51 = call i8* @nish_str_concat(i8* %50, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %52 = load %struct.Span*, %struct.Span** %s.addr, align 8
  %53 = call %struct.nish_array* @upTo(%struct.Span* %52, i32 -1)
  %54 = call i32 @last(%struct.nish_array* %53)
  %55 = call i8* @nish_str_from_i32(i32 %54)
  %56 = call i8* @nish_str_concat(i8* %51, i8* %55)
  call void @nish_print(i8* %56)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!15, !16, !17, !18, !19}
!0 = !{!"nish array"}
!1 = !{!"header", !0}
!2 = !{!"elements", !0}
!3 = !{!1}
!4 = !{!2}
!5 = !{!"nish TBAA"}
!6 = !{!"omnipotent char", !5, i64 0}
!7 = !{!"header i64", !6, i64 0}
!8 = !{!"header ptr", !6, i64 0}
!9 = !{!"array header", !7, i64 0, !7, i64 8, !8, i64 16}
!10 = !{!9, !7, i64 0}
!11 = !{!9, !8, i64 16}
!12 = !{!9, !7, i64 8}
!13 = !{!"element i8", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
