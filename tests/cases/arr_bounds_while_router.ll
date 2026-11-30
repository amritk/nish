%struct.Scan = type { i32, i32 }
%struct.nish_array = type { i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #0

define internal void @Scan.constructor(%struct.Scan* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Scan, %struct.Scan* %this, i32 0, i32 0
  store i32 0, i32* %0, align 4, !tbaa !4
  %1 = getelementptr inbounds %struct.Scan, %struct.Scan* %this, i32 0, i32 1
  store i32 0, i32* %1, align 4, !tbaa !5
  ret void
}

define internal void @Scan.span(%struct.Scan* noundef nonnull align 8 dereferenceable(8) nocapture %this, i32 noundef %k, i32 noundef %start, i32 noundef %end) #0 {
entry:
  %0 = getelementptr inbounds %struct.Scan, %struct.Scan* %this, i32 0, i32 1
  store i32 %k, i32* %0, align 4, !tbaa !5
  ret void
}

define internal noundef i32 @Scan.descend(%struct.Scan* noundef nonnull align 8 dereferenceable(8) nocapture %this, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %target, i32 noundef %tStart, i32 noundef %tEnd) #1 {
entry:
  %segments.addr = alloca i32, align 4
  %start.addr = alloca i32, align 4
  %end.addr = alloca i32, align 4
  %c.addr = alloca i32, align 4
  %0 = icmp slt i32 %tStart, 0
  br i1 %0, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %1 = icmp sge i32 %tStart, %tEnd
  br label %lor.end.1

lor.end.1:
  %2 = phi i1 [ true, %entry ], [ %1, %lor.rhs.1 ]
  br i1 %2, label %lor.end, label %lor.rhs

lor.rhs:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %target, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %5 = trunc i64 %4 to i32
  %6 = icmp sgt i32 %tEnd, %5
  br label %lor.end

lor.end:
  %7 = phi i1 [ true, %lor.end.1 ], [ %6, %lor.rhs ]
  br i1 %7, label %if.then, label %if.end

if.then:
  ret i32 -1

if.end:
  store i32 0, i32* %segments.addr, align 4
  %8 = add nsw i32 %tStart, 1
  store i32 %8, i32* %start.addr, align 4
  %9 = load i32, i32* %start.addr, align 4
  store i32 %9, i32* %end.addr, align 4
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %target, i64 0, i32 2
  %11 = load i8*, i8** %10, align 8, !alias.scope !9, !noalias !10, !tbaa !15
  br label %while.cond

while.cond:
  %12 = load i32, i32* %end.addr, align 4
  %13 = icmp slt i32 %12, %tEnd
  br i1 %13, label %while.body, label %while.end

while.body:
  %14 = load i32, i32* %end.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %11 to i8*
  %17 = getelementptr inbounds i8, i8* %16, i64 %15
  %18 = load i8, i8* %17, align 1, !alias.scope !10, !noalias !9, !tbaa !17
  %19 = zext i8 %18 to i32
  store i32 %19, i32* %c.addr, align 4
  %20 = load i32, i32* %c.addr, align 4
  %21 = icmp eq i32 %20, 63
  br i1 %21, label %if.then.1, label %if.end.1

if.then.1:
  br label %while.end

if.end.1:
  %22 = load i32, i32* %c.addr, align 4
  %23 = icmp eq i32 %22, 47
  br i1 %23, label %if.then.2, label %if.end.2

if.then.2:
  %24 = load i32, i32* %segments.addr, align 4
  %25 = load i32, i32* %start.addr, align 4
  %26 = load i32, i32* %end.addr, align 4
  call void @Scan.span(%struct.Scan* %this, i32 %24, i32 %25, i32 %26)
  %27 = load i32, i32* %segments.addr, align 4
  %28 = add nsw i32 %27, 1
  store i32 %28, i32* %segments.addr, align 4
  %29 = load i32, i32* %end.addr, align 4
  %30 = add nsw i32 %29, 1
  store i32 %30, i32* %start.addr, align 4
  br label %if.end.2

if.end.2:
  %31 = load i32, i32* %end.addr, align 4
  %32 = add nsw i32 %31, 1
  store i32 %32, i32* %end.addr, align 4
  br label %while.cond

while.end:
  %33 = load i32, i32* %segments.addr, align 4
  %34 = load i32, i32* %start.addr, align 4
  %35 = load i32, i32* %end.addr, align 4
  call void @Scan.span(%struct.Scan* %this, i32 %33, i32 %34, i32 %35)
  %36 = load i32, i32* %segments.addr, align 4
  %37 = add nsw i32 %36, 1
  %38 = getelementptr inbounds %struct.Scan, %struct.Scan* %this, i32 0, i32 0
  store i32 %37, i32* %38, align 4, !tbaa !4
  %39 = load i32, i32* %end.addr, align 4
  ret i32 %39
}

define internal noundef i32 @Scan.staticRoute(%struct.Scan* noundef nonnull align 8 dereferenceable(8) nocapture %this, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %target, i32 noundef %tStart, i32 noundef %tEnd) #1 {
entry:
  %hash.addr = alloca i32, align 4
  %segments.addr = alloca i32, align 4
  %start.addr = alloca i32, align 4
  %end.addr = alloca i32, align 4
  %c.addr = alloca i32, align 4
  %0 = icmp slt i32 %tStart, 0
  br i1 %0, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %1 = icmp sge i32 %tStart, %tEnd
  br label %lor.end.1

lor.end.1:
  %2 = phi i1 [ true, %entry ], [ %1, %lor.rhs.1 ]
  br i1 %2, label %lor.end, label %lor.rhs

lor.rhs:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %target, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %5 = trunc i64 %4 to i32
  %6 = icmp sgt i32 %tEnd, %5
  br label %lor.end

lor.end:
  %7 = phi i1 [ true, %lor.end.1 ], [ %6, %lor.rhs ]
  br i1 %7, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  store i32 2166136261, i32* %hash.addr, align 4
  store i32 0, i32* %segments.addr, align 4
  %8 = add nsw i32 %tStart, 1
  store i32 %8, i32* %start.addr, align 4
  %9 = load i32, i32* %start.addr, align 4
  store i32 %9, i32* %end.addr, align 4
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %target, i64 0, i32 2
  %11 = load i8*, i8** %10, align 8, !alias.scope !9, !noalias !10, !tbaa !15
  br label %while.cond

while.cond:
  %12 = load i32, i32* %end.addr, align 4
  %13 = icmp slt i32 %12, %tEnd
  br i1 %13, label %while.body, label %while.end

while.body:
  %14 = load i32, i32* %end.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %11 to i8*
  %17 = getelementptr inbounds i8, i8* %16, i64 %15
  %18 = load i8, i8* %17, align 1, !alias.scope !10, !noalias !9, !tbaa !17
  %19 = zext i8 %18 to i32
  store i32 %19, i32* %c.addr, align 4
  %20 = load i32, i32* %c.addr, align 4
  %21 = icmp eq i32 %20, 63
  br i1 %21, label %if.then.1, label %if.end.1

if.then.1:
  br label %while.end

if.end.1:
  %22 = load i32, i32* %c.addr, align 4
  %23 = icmp eq i32 %22, 47
  br i1 %23, label %if.then.2, label %if.end.2

if.then.2:
  %24 = load i32, i32* %segments.addr, align 4
  %25 = load i32, i32* %start.addr, align 4
  %26 = load i32, i32* %end.addr, align 4
  call void @Scan.span(%struct.Scan* %this, i32 %24, i32 %25, i32 %26)
  %27 = load i32, i32* %segments.addr, align 4
  %28 = add nsw i32 %27, 1
  store i32 %28, i32* %segments.addr, align 4
  %29 = load i32, i32* %end.addr, align 4
  %30 = add nsw i32 %29, 1
  store i32 %30, i32* %start.addr, align 4
  br label %if.end.2

if.end.2:
  %31 = load i32, i32* %hash.addr, align 4
  %32 = load i32, i32* %c.addr, align 4
  %33 = xor i32 %31, %32
  %34 = mul i32 %33, 16777619
  store i32 %34, i32* %hash.addr, align 4
  %35 = load i32, i32* %end.addr, align 4
  %36 = add nsw i32 %35, 1
  store i32 %36, i32* %end.addr, align 4
  br label %while.cond

while.end:
  %37 = load i32, i32* %segments.addr, align 4
  %38 = load i32, i32* %start.addr, align 4
  %39 = load i32, i32* %end.addr, align 4
  call void @Scan.span(%struct.Scan* %this, i32 %37, i32 %38, i32 %39)
  %40 = load i32, i32* %segments.addr, align 4
  %41 = add nsw i32 %40, 1
  %42 = getelementptr inbounds %struct.Scan, %struct.Scan* %this, i32 0, i32 0
  store i32 %41, i32* %42, align 4, !tbaa !4
  %43 = load i32, i32* %hash.addr, align 4
  ret i32 %43
}

define noundef i32 @nish_main() #1 {
entry:
  %scan.addr = alloca %struct.Scan*, align 8
  %Scan.obj = alloca %struct.Scan, align 8
  %target.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [9 x i8], align 8
  %end.addr = alloca i32, align 4
  %segments.addr = alloca i32, align 4
  %hash.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  call void @Scan.constructor(%struct.Scan* %Scan.obj)
  store %struct.Scan* %Scan.obj, %struct.Scan** %scan.addr, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 9, i64* %0, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 9, i64* %1, align 8, !alias.scope !9, !noalias !10, !tbaa !18
  %2 = bitcast [9 x i8]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !9, !noalias !10, !tbaa !15
  %4 = bitcast i8* %2 to i8*
  %5 = getelementptr inbounds i8, i8* %4, i64 0
  store i8 47, i8* %5, align 1, !alias.scope !10, !noalias !9, !tbaa !17
  %6 = getelementptr inbounds i8, i8* %4, i64 1
  store i8 97, i8* %6, align 1, !alias.scope !10, !noalias !9, !tbaa !17
  %7 = getelementptr inbounds i8, i8* %4, i64 2
  store i8 47, i8* %7, align 1, !alias.scope !10, !noalias !9, !tbaa !17
  %8 = getelementptr inbounds i8, i8* %4, i64 3
  store i8 98, i8* %8, align 1, !alias.scope !10, !noalias !9, !tbaa !17
  %9 = getelementptr inbounds i8, i8* %4, i64 4
  store i8 99, i8* %9, align 1, !alias.scope !10, !noalias !9, !tbaa !17
  %10 = getelementptr inbounds i8, i8* %4, i64 5
  store i8 47, i8* %10, align 1, !alias.scope !10, !noalias !9, !tbaa !17
  %11 = getelementptr inbounds i8, i8* %4, i64 6
  store i8 100, i8* %11, align 1, !alias.scope !10, !noalias !9, !tbaa !17
  %12 = getelementptr inbounds i8, i8* %4, i64 7
  store i8 63, i8* %12, align 1, !alias.scope !10, !noalias !9, !tbaa !17
  %13 = getelementptr inbounds i8, i8* %4, i64 8
  store i8 120, i8* %13, align 1, !alias.scope !10, !noalias !9, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %target.addr, align 8
  %14 = load %struct.Scan*, %struct.Scan** %scan.addr, align 8
  %15 = load %struct.nish_array*, %struct.nish_array** %target.addr, align 8
  %16 = call i32 @Scan.descend(%struct.Scan* %14, %struct.nish_array* %15, i32 0, i32 9)
  store i32 %16, i32* %end.addr, align 4
  %17 = load %struct.Scan*, %struct.Scan** %scan.addr, align 8
  %18 = getelementptr inbounds %struct.Scan, %struct.Scan* %17, i32 0, i32 0
  %19 = load i32, i32* %18, align 4, !tbaa !4
  store i32 %19, i32* %segments.addr, align 4
  %20 = load %struct.Scan*, %struct.Scan** %scan.addr, align 8
  %21 = load %struct.nish_array*, %struct.nish_array** %target.addr, align 8
  %22 = call i32 @Scan.staticRoute(%struct.Scan* %20, %struct.nish_array* %21, i32 0, i32 9)
  store i32 %22, i32* %hash.addr, align 4
  %23 = load i32, i32* %end.addr, align 4
  %24 = call i8* @nish_str_from_i32(i32 %23)
  %25 = call i8* @nish_str_concat(i8* %24, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %26 = load i32, i32* %segments.addr, align 4
  %27 = call i8* @nish_str_from_i32(i32 %26)
  %28 = call i8* @nish_str_concat(i8* %25, i8* %27)
  %29 = call i8* @nish_str_concat(i8* %28, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %30 = load %struct.Scan*, %struct.Scan** %scan.addr, align 8
  %31 = getelementptr inbounds %struct.Scan, %struct.Scan* %30, i32 0, i32 0
  %32 = load i32, i32* %31, align 4, !tbaa !4
  %33 = call i8* @nish_str_from_i32(i32 %32)
  %34 = call i8* @nish_str_concat(i8* %29, i8* %33)
  %35 = call i8* @nish_str_concat(i8* %34, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %36 = load %struct.Scan*, %struct.Scan** %scan.addr, align 8
  %37 = getelementptr inbounds %struct.Scan, %struct.Scan* %36, i32 0, i32 1
  %38 = load i32, i32* %37, align 4, !tbaa !5
  %39 = call i8* @nish_str_from_i32(i32 %38)
  %40 = call i8* @nish_str_concat(i8* %35, i8* %39)
  %41 = call i8* @nish_str_concat(i8* %40, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %42 = load i32, i32* %hash.addr, align 4
  %43 = zext i32 %42 to i64
  %44 = call i8* @nish_str_from_u64(i64 %43)
  %45 = call i8* @nish_str_concat(i8* %41, i8* %44)
  call void @nish_print(i8* %45)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }

!llvm.module.flags = !{!19, !20, !21, !22, !23}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"Scan", !2, i64 0, !2, i64 4}
!4 = !{!3, !2, i64 0}
!5 = !{!3, !2, i64 4}
!6 = !{!"nish array"}
!7 = !{!"header", !6}
!8 = !{!"elements", !6}
!9 = !{!7}
!10 = !{!8}
!11 = !{!"header i64", !1, i64 0}
!12 = !{!"header ptr", !1, i64 0}
!13 = !{!"array header", !11, i64 0, !11, i64 8, !12, i64 16}
!14 = !{!13, !11, i64 0}
!15 = !{!13, !12, i64 16}
!16 = !{!"element i8", !1, i64 0}
!17 = !{!16, !16, i64 0}
!18 = !{!13, !11, i64 8}
!19 = !{i32 8, !"cf-protection-branch", i32 1}
!20 = !{i32 8, !"cf-protection-return", i32 1}
!21 = !{i32 8, !"branch-target-enforcement", i32 1}
!22 = !{i32 8, !"sign-return-address", i32 1}
!23 = !{i32 4, !"probe-stack", !"inline-asm"}
