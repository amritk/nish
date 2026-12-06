%struct.nish_array = type { i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8

declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1
declare i1 @llvm.vector.reduce.or.v16i1(<16 x i1>) #2
declare i1 @llvm.vector.reduce.or.v4i1(<4 x i1>) #2

define noundef i32 @find(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i8 noundef %c) #0 {
entry:
  %needle.addr = alloca <16 x i8>, align 8
  %i.addr = alloca i32, align 4
  %0 = insertelement <16 x i8> undef, i8 %c, i32 0
  %1 = shufflevector <16 x i8> %0, <16 x i8> undef, <16 x i32> zeroinitializer
  store <16 x i8> %1, <16 x i8>* %needle.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %6 = load i32, i32* %i.addr, align 4
  %7 = trunc i64 %3 to i32
  %8 = sub nsw i32 %7, 16
  %9 = icmp sle i32 %6, %8
  br i1 %9, label %for.body, label %for.end

for.body:
  %10 = load i32, i32* %i.addr, align 4
  %11 = sext i32 %10 to i64
  %12 = bitcast i8* %5 to i8*
  %13 = getelementptr inbounds i8, i8* %12, i64 %11
  %14 = bitcast i8* %13 to <16 x i8>*
  %15 = load <16 x i8>, <16 x i8>* %14, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %16 = load <16 x i8>, <16 x i8>* %needle.addr, align 8
  %17 = icmp eq <16 x i8> %15, %16
  %18 = call i1 @llvm.vector.reduce.or.v16i1(<16 x i1> %17)
  br i1 %18, label %if.then, label %if.end

if.then:
  br label %for.end

if.end:
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 16
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %22 = load i64, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.1

for.cond.1:
  %25 = load i32, i32* %i.addr, align 4
  %26 = trunc i64 %22 to i32
  %27 = icmp slt i32 %25, %26
  br i1 %27, label %for.body.1, label %for.end.1

for.body.1:
  %28 = load i32, i32* %i.addr, align 4
  %29 = sext i32 %28 to i64
  %30 = bitcast i8* %24 to i8*
  %31 = getelementptr inbounds i8, i8* %30, i64 %29
  %32 = load i8, i8* %31, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %33 = icmp eq i8 %32, %c
  br i1 %33, label %if.then.1, label %if.end.1

if.then.1:
  %34 = load i32, i32* %i.addr, align 4
  ret i32 %34

if.end.1:
  br label %for.inc.1

for.inc.1:
  %35 = load i32, i32* %i.addr, align 4
  %36 = add nsw i32 %35, 1
  store i32 %36, i32* %i.addr, align 4
  br label %for.cond.1

for.end.1:
  ret i32 -1
}

define noundef i32 @findI32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %c) #0 {
entry:
  %needle.addr = alloca <4 x i32>, align 8
  %i.addr = alloca i32, align 4
  %0 = insertelement <4 x i32> undef, i32 %c, i32 0
  %1 = shufflevector <4 x i32> %0, <4 x i32> undef, <4 x i32> zeroinitializer
  store <4 x i32> %1, <4 x i32>* %needle.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %6 = load i32, i32* %i.addr, align 4
  %7 = trunc i64 %3 to i32
  %8 = sub nsw i32 %7, 4
  %9 = icmp sle i32 %6, %8
  br i1 %9, label %for.body, label %for.end

for.body:
  %10 = load i32, i32* %i.addr, align 4
  %11 = sext i32 %10 to i64
  %12 = bitcast i8* %5 to i32*
  %13 = getelementptr inbounds i32, i32* %12, i64 %11
  %14 = bitcast i32* %13 to <4 x i32>*
  %15 = load <4 x i32>, <4 x i32>* %14, align 4, !alias.scope !4, !noalias !3, !tbaa !15
  %16 = load <4 x i32>, <4 x i32>* %needle.addr, align 8
  %17 = icmp eq <4 x i32> %15, %16
  %18 = call i1 @llvm.vector.reduce.or.v4i1(<4 x i1> %17)
  br i1 %18, label %if.then, label %if.end

if.then:
  br label %for.end

if.end:
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 4
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %22 = load i64, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.1

for.cond.1:
  %25 = load i32, i32* %i.addr, align 4
  %26 = trunc i64 %22 to i32
  %27 = icmp slt i32 %25, %26
  br i1 %27, label %for.body.1, label %for.end.1

for.body.1:
  %28 = load i32, i32* %i.addr, align 4
  %29 = sext i32 %28 to i64
  %30 = bitcast i8* %24 to i32*
  %31 = getelementptr inbounds i32, i32* %30, i64 %29
  %32 = load i32, i32* %31, align 4, !alias.scope !4, !noalias !3, !tbaa !15
  %33 = icmp eq i32 %32, %c
  br i1 %33, label %if.then.1, label %if.end.1

if.then.1:
  %34 = load i32, i32* %i.addr, align 4
  ret i32 %34

if.end.1:
  br label %for.inc.1

for.inc.1:
  %35 = load i32, i32* %i.addr, align 4
  %36 = add nsw i32 %35, 1
  store i32 %36, i32* %i.addr, align 4
  br label %for.cond.1

for.end.1:
  ret i32 -1
}

define noundef zeroext i1 @hasByte(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i8 noundef %c) #0 {
entry:
  %0 = call i32 @find(%struct.nish_array* %xs, i8 %c)
  %1 = icmp sge i32 %0, 0
  ret i1 %1
}

define noundef i32 @nish_main() #0 {
entry:
  %bs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %is.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !16
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %bs.addr, align 8
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !16
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %is.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %6 = load i32, i32* %i.addr, align 4
  %7 = icmp slt i32 %6, 37
  br i1 %7, label %for.body, label %for.end

for.body:
  %8 = load %struct.nish_array*, %struct.nish_array** %bs.addr, align 8
  %9 = load i32, i32* %i.addr, align 4
  %10 = trunc i32 %9 to i8
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 1
  %14 = load i64, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !16
  %15 = icmp eq i64 %12, %14
  br i1 %15, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %8, i64 1)
  br label %push.store

push.store:
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 2
  %17 = load i8*, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %18 = bitcast i8* %17 to i8*
  %19 = getelementptr inbounds i8, i8* %18, i64 %12
  store i8 %10, i8* %19, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %20 = add i64 %12, 1
  store i64 %20, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %21 = trunc i64 %20 to i32
  %22 = load %struct.nish_array*, %struct.nish_array** %is.addr, align 8
  %23 = load i32, i32* %i.addr, align 4
  %24 = mul nsw i32 %23, 3
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  %26 = load i64, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 1
  %28 = load i64, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !16
  %29 = icmp eq i64 %26, %28
  br i1 %29, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %22, i64 4)
  br label %push.store.1

push.store.1:
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %32 = bitcast i8* %31 to i32*
  %33 = getelementptr inbounds i32, i32* %32, i64 %26
  store i32 %24, i32* %33, align 4, !alias.scope !4, !noalias !3, !tbaa !15
  %34 = add i64 %26, 1
  store i64 %34, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %35 = trunc i64 %34 to i32
  br label %for.inc

for.inc:
  %36 = load i32, i32* %i.addr, align 4
  %37 = add nsw i32 %36, 1
  store i32 %37, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %38 = load %struct.nish_array*, %struct.nish_array** %bs.addr, align 8
  %39 = call i32 @find(%struct.nish_array* %38, i8 30)
  %40 = call i8* @nish_str_from_i32(i32 %39)
  call void @nish_print(i8* %40)
  %41 = load %struct.nish_array*, %struct.nish_array** %bs.addr, align 8
  %42 = call i32 @find(%struct.nish_array* %41, i8 200)
  %43 = call i8* @nish_str_from_i32(i32 %42)
  call void @nish_print(i8* %43)
  %44 = load %struct.nish_array*, %struct.nish_array** %is.addr, align 8
  %45 = call i32 @findI32(%struct.nish_array* %44, i32 99)
  %46 = call i8* @nish_str_from_i32(i32 %45)
  call void @nish_print(i8* %46)
  %47 = load %struct.nish_array*, %struct.nish_array** %is.addr, align 8
  %48 = call i32 @findI32(%struct.nish_array* %47, i32 100)
  %49 = call i8* @nish_str_from_i32(i32 %48)
  call void @nish_print(i8* %49)
  %50 = load %struct.nish_array*, %struct.nish_array** %bs.addr, align 8
  %51 = call i1 @hasByte(%struct.nish_array* %50, i8 36)
  %52 = select i1 %51, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %52)
  %53 = load %struct.nish_array*, %struct.nish_array** %bs.addr, align 8
  %54 = call i1 @hasByte(%struct.nish_array* %53, i8 37)
  %55 = select i1 %54, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %55)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!17, !18, !19, !20, !21}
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
!14 = !{!"element i32", !6, i64 0}
!15 = !{!14, !14, i64 0}
!16 = !{!9, !7, i64 8}
!17 = !{i32 8, !"cf-protection-branch", i32 1}
!18 = !{i32 8, !"cf-protection-return", i32 1}
!19 = !{i32 8, !"branch-target-enforcement", i32 1}
!20 = !{i32 8, !"sign-return-address", i32 1}
!21 = !{i32 4, !"probe-stack", !"inline-asm"}
