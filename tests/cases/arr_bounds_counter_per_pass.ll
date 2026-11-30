%struct.nish_array = type { i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2

define noundef i32 @slashes(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %path, i32 noundef %limit) #0 {
entry:
  %segments.addr = alloca i32, align 4
  %end.addr = alloca i32, align 4
  store i32 0, i32* %segments.addr, align 4
  store i32 1, i32* %end.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %path, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %path, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %while.cond

while.cond:
  %4 = load i32, i32* %end.addr, align 4
  %5 = icmp slt i32 %4, %limit
  br i1 %5, label %while.body, label %while.end

while.body:
  %6 = load i32, i32* %end.addr, align 4
  %7 = trunc i64 %1 to i32
  %8 = icmp sge i32 %6, %7
  br i1 %8, label %if.then, label %if.end

if.then:
  br label %while.end

if.end:
  %9 = load i32, i32* %end.addr, align 4
  %10 = sext i32 %9 to i64
  %11 = bitcast i8* %3 to i8*
  %12 = getelementptr inbounds i8, i8* %11, i64 %10
  %13 = load i8, i8* %12, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %14 = zext i8 %13 to i32
  %15 = icmp eq i32 %14, 47
  br i1 %15, label %if.then.1, label %if.end.1

if.then.1:
  %16 = load i32, i32* %segments.addr, align 4
  %17 = add nsw i32 %16, 1
  store i32 %17, i32* %segments.addr, align 4
  br label %if.end.1

if.end.1:
  %18 = load i32, i32* %end.addr, align 4
  %19 = add nsw i32 %18, 1
  store i32 %19, i32* %end.addr, align 4
  br label %while.cond

while.end:
  %20 = load i32, i32* %segments.addr, align 4
  %21 = add nsw i32 %20, 1
  ret i32 %21
}

define noundef i32 @decoded(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %raw) #0 {
entry:
  %length.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  store i32 0, i32* %length.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %raw, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %raw, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %while.cond

while.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = trunc i64 %1 to i32
  %6 = icmp slt i32 %4, %5
  br i1 %6, label %while.body, label %while.end

while.body:
  %7 = load i32, i32* %i.addr, align 4
  %8 = sext i32 %7 to i64
  %9 = bitcast i8* %3 to i8*
  %10 = getelementptr inbounds i8, i8* %9, i64 %8
  %11 = load i8, i8* %10, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %12 = zext i8 %11 to i32
  %13 = icmp eq i32 %12, 37
  br i1 %13, label %land.rhs, label %land.end

land.rhs:
  %14 = load i32, i32* %i.addr, align 4
  %15 = trunc i64 %1 to i32
  %16 = sub nsw i32 %15, 2
  %17 = icmp slt i32 %14, %16
  br label %land.end

land.end:
  %18 = phi i1 [ false, %while.body ], [ %17, %land.rhs ]
  br i1 %18, label %if.then, label %if.else

if.then:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 3
  store i32 %20, i32* %i.addr, align 4
  br label %if.end

if.else:
  %21 = load i32, i32* %i.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %i.addr, align 4
  br label %if.end

if.end:
  %23 = load i32, i32* %length.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %length.addr, align 4
  br label %while.cond

while.end:
  %25 = load i32, i32* %length.addr, align 4
  ret i32 %25
}

define noundef i32 @nish_main() #1 {
entry:
  %path.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [7 x i8], align 8
  %raw.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [5 x i8], align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 7, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 7, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = bitcast [7 x i8]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = bitcast i8* %2 to i8*
  %5 = getelementptr inbounds i8, i8* %4, i64 0
  store i8 47, i8* %5, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %6 = getelementptr inbounds i8, i8* %4, i64 1
  store i8 97, i8* %6, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %7 = getelementptr inbounds i8, i8* %4, i64 2
  store i8 47, i8* %7, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %8 = getelementptr inbounds i8, i8* %4, i64 3
  store i8 98, i8* %8, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %9 = getelementptr inbounds i8, i8* %4, i64 4
  store i8 99, i8* %9, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %10 = getelementptr inbounds i8, i8* %4, i64 5
  store i8 47, i8* %10, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %11 = getelementptr inbounds i8, i8* %4, i64 6
  store i8 100, i8* %11, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %path.addr, align 8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 5, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 5, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %14 = bitcast [5 x i8]* %arr.data.1 to i8*
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %14, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = bitcast i8* %14 to i8*
  %17 = getelementptr inbounds i8, i8* %16, i64 0
  store i8 97, i8* %17, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %18 = getelementptr inbounds i8, i8* %16, i64 1
  store i8 37, i8* %18, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %19 = getelementptr inbounds i8, i8* %16, i64 2
  store i8 50, i8* %19, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %20 = getelementptr inbounds i8, i8* %16, i64 3
  store i8 48, i8* %20, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %21 = getelementptr inbounds i8, i8* %16, i64 4
  store i8 98, i8* %21, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %raw.addr, align 8
  %22 = load %struct.nish_array*, %struct.nish_array** %path.addr, align 8
  %23 = call i32 @slashes(%struct.nish_array* %22, i32 7)
  %24 = call i8* @nish_str_from_i32(i32 %23)
  %25 = call i8* @nish_str_concat(i8* %24, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %26 = load %struct.nish_array*, %struct.nish_array** %path.addr, align 8
  %27 = call i32 @slashes(%struct.nish_array* %26, i32 3)
  %28 = call i8* @nish_str_from_i32(i32 %27)
  %29 = call i8* @nish_str_concat(i8* %25, i8* %28)
  %30 = call i8* @nish_str_concat(i8* %29, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %31 = load %struct.nish_array*, %struct.nish_array** %raw.addr, align 8
  %32 = call i32 @decoded(%struct.nish_array* %31)
  %33 = call i8* @nish_str_from_i32(i32 %32)
  %34 = call i8* @nish_str_concat(i8* %30, i8* %33)
  call void @nish_print(i8* %34)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }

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
!12 = !{!"element i8", !6, i64 0}
!13 = !{!12, !12, i64 0}
!14 = !{!9, !7, i64 8}
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
