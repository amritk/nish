%struct.nish_array = type { i64, i64, i8* }

define void @ed25519Blend(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %src, i64 noundef %mask) #0 {
entry:
  %hidden.addr = alloca i64, align 8
  %j.addr = alloca i32, align 4
  %kept.addr = alloca i64, align 8
  %0 = call i64 asm "", "=r,0"(i64 %mask) readnone nounwind
  %1 = and i64 -1, %0
  %2 = xor i64 %0, -1
  %3 = and i64 0, %2
  %4 = or i64 %1, %3
  store i64 %4, i64* %hidden.addr, align 8
  store i32 0, i32* %j.addr, align 4
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %9 = load i32, i32* %j.addr, align 4
  %10 = icmp slt i32 %9, 10
  br i1 %10, label %for.body, label %for.end

for.body:
  %11 = load i32, i32* %j.addr, align 4
  %12 = sext i32 %11 to i64
  %13 = bitcast i8* %6 to i64*
  %14 = getelementptr inbounds i64, i64* %13, i64 %12
  %15 = load i64, i64* %14, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store i64 %15, i64* %kept.addr, align 8
  %16 = load i32, i32* %j.addr, align 4
  %17 = sext i32 %16 to i64
  %18 = load i64, i64* %kept.addr, align 8
  %19 = load i64, i64* %hidden.addr, align 8
  %20 = load i64, i64* %kept.addr, align 8
  %21 = load i32, i32* %j.addr, align 4
  %22 = sext i32 %21 to i64
  %23 = bitcast i8* %8 to i64*
  %24 = getelementptr inbounds i64, i64* %23, i64 %22
  %25 = load i64, i64* %24, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %26 = xor i64 %20, %25
  %27 = and i64 %19, %26
  %28 = xor i64 %18, %27
  %29 = bitcast i8* %6 to i64*
  %30 = getelementptr inbounds i64, i64* %29, i64 %17
  store i64 %28, i64* %30, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %31 = load i32, i32* %j.addr, align 4
  %32 = add nsw i32 %31, 1
  store i32 %32, i32* %j.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define void @ed25519Reduce(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %acc, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %diff, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %l, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %x) #0 {
entry:
  %low.addr = alloca i64, align 8
  %i.addr = alloca i32, align 4
  %byte.addr = alloca i32, align 4
  %carry.addr = alloca i64, align 8
  %j.addr = alloca i32, align 4
  %v.addr = alloca i64, align 8
  %borrow.addr = alloca i64, align 8
  %j.addr.1 = alloca i32, align 4
  %v.addr.1 = alloca i64, align 8
  %keep.addr = alloca i64, align 8
  %j.addr.2 = alloca i32, align 4
  store i64 4294967295, i64* %low.addr, align 8
  store i32 511, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %x, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %acc, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %l, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %diff, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %8 = load i32, i32* %i.addr, align 4
  %9 = icmp sge i32 %8, 0
  br i1 %9, label %for.body, label %for.end

for.body:
  %10 = load i32, i32* %i.addr, align 4
  %11 = ashr i32 %10, 3
  store i32 %11, i32* %byte.addr, align 4
  %12 = load i32, i32* %byte.addr, align 4
  %13 = sext i32 %12 to i64
  %14 = bitcast i8* %1 to i8*
  %15 = getelementptr inbounds i8, i8* %14, i64 %13
  %16 = load i8, i8* %15, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %17 = load i32, i32* %i.addr, align 4
  %18 = and i32 %17, 7
  %19 = trunc i32 %18 to i8
  %20 = and i8 %19, 7
  %21 = lshr i8 %16, %20
  %22 = zext i8 %21 to i64
  %23 = sext i32 1 to i64
  %24 = and i64 %22, %23
  store i64 %24, i64* %carry.addr, align 8
  store i32 0, i32* %j.addr, align 4
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %acc, i64 0, i32 2
  %26 = load i8*, i8** %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond.1

for.cond.1:
  %27 = load i32, i32* %j.addr, align 4
  %28 = icmp slt i32 %27, 8
  br i1 %28, label %for.body.1, label %for.end.1

for.body.1:
  %29 = load i32, i32* %j.addr, align 4
  %30 = sext i32 %29 to i64
  %31 = bitcast i8* %26 to i64*
  %32 = getelementptr inbounds i64, i64* %31, i64 %30
  %33 = load i64, i64* %32, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %34 = sext i32 1 to i64
  %35 = and i64 %34, 63
  %36 = shl i64 %33, %35
  %37 = load i64, i64* %carry.addr, align 8
  %38 = or i64 %36, %37
  store i64 %38, i64* %v.addr, align 8
  %39 = load i32, i32* %j.addr, align 4
  %40 = sext i32 %39 to i64
  %41 = load i64, i64* %v.addr, align 8
  %42 = load i64, i64* %low.addr, align 8
  %43 = and i64 %41, %42
  %44 = bitcast i8* %26 to i64*
  %45 = getelementptr inbounds i64, i64* %44, i64 %40
  store i64 %43, i64* %45, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %46 = load i64, i64* %v.addr, align 8
  %47 = sext i32 32 to i64
  %48 = and i64 %47, 63
  %49 = lshr i64 %46, %48
  store i64 %49, i64* %carry.addr, align 8
  br label %for.inc.1

for.inc.1:
  %50 = load i32, i32* %j.addr, align 4
  %51 = add nsw i32 %50, 1
  store i32 %51, i32* %j.addr, align 4
  br label %for.cond.1

for.end.1:
  store i64 0, i64* %borrow.addr, align 8
  store i32 0, i32* %j.addr.1, align 4
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %acc, i64 0, i32 2
  %53 = load i8*, i8** %52, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %l, i64 0, i32 2
  %55 = load i8*, i8** %54, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %diff, i64 0, i32 2
  %57 = load i8*, i8** %56, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond.2

for.cond.2:
  %58 = load i32, i32* %j.addr.1, align 4
  %59 = icmp slt i32 %58, 8
  br i1 %59, label %for.body.2, label %for.end.2

for.body.2:
  %60 = load i32, i32* %j.addr.1, align 4
  %61 = sext i32 %60 to i64
  %62 = bitcast i8* %53 to i64*
  %63 = getelementptr inbounds i64, i64* %62, i64 %61
  %64 = load i64, i64* %63, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %65 = load i32, i32* %j.addr.1, align 4
  %66 = sext i32 %65 to i64
  %67 = bitcast i8* %55 to i64*
  %68 = getelementptr inbounds i64, i64* %67, i64 %66
  %69 = load i64, i64* %68, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %70 = sub i64 %64, %69
  %71 = load i64, i64* %borrow.addr, align 8
  %72 = sub i64 %70, %71
  store i64 %72, i64* %v.addr.1, align 8
  %73 = load i32, i32* %j.addr.1, align 4
  %74 = sext i32 %73 to i64
  %75 = load i64, i64* %v.addr.1, align 8
  %76 = load i64, i64* %low.addr, align 8
  %77 = and i64 %75, %76
  %78 = bitcast i8* %57 to i64*
  %79 = getelementptr inbounds i64, i64* %78, i64 %74
  store i64 %77, i64* %79, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %80 = load i64, i64* %v.addr.1, align 8
  %81 = sext i32 63 to i64
  %82 = and i64 %81, 63
  %83 = lshr i64 %80, %82
  store i64 %83, i64* %borrow.addr, align 8
  br label %for.inc.2

for.inc.2:
  %84 = load i32, i32* %j.addr.1, align 4
  %85 = add nsw i32 %84, 1
  store i32 %85, i32* %j.addr.1, align 4
  br label %for.cond.2

for.end.2:
  %86 = load i64, i64* %borrow.addr, align 8
  %87 = sext i32 1 to i64
  %88 = sub i64 %86, %87
  store i64 %88, i64* %keep.addr, align 8
  store i32 0, i32* %j.addr.2, align 4
  %89 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %acc, i64 0, i32 2
  %90 = load i8*, i8** %89, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %diff, i64 0, i32 2
  %92 = load i8*, i8** %91, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond.3

for.cond.3:
  %93 = load i32, i32* %j.addr.2, align 4
  %94 = icmp slt i32 %93, 8
  br i1 %94, label %for.body.3, label %for.end.3

for.body.3:
  %95 = load i32, i32* %j.addr.2, align 4
  %96 = sext i32 %95 to i64
  %97 = load i64, i64* %keep.addr, align 8
  %98 = load i32, i32* %j.addr.2, align 4
  %99 = sext i32 %98 to i64
  %100 = bitcast i8* %92 to i64*
  %101 = getelementptr inbounds i64, i64* %100, i64 %99
  %102 = load i64, i64* %101, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %103 = load i32, i32* %j.addr.2, align 4
  %104 = sext i32 %103 to i64
  %105 = bitcast i8* %90 to i64*
  %106 = getelementptr inbounds i64, i64* %105, i64 %104
  %107 = load i64, i64* %106, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %108 = call i64 asm "", "=r,0"(i64 %97) readnone nounwind
  %109 = and i64 %102, %108
  %110 = xor i64 %108, -1
  %111 = and i64 %107, %110
  %112 = or i64 %109, %111
  %113 = bitcast i8* %90 to i64*
  %114 = getelementptr inbounds i64, i64* %113, i64 %96
  store i64 %112, i64* %114, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc.3

for.inc.3:
  %115 = load i32, i32* %j.addr.2, align 4
  %116 = add nsw i32 %115, 1
  store i32 %116, i32* %j.addr.2, align 4
  br label %for.cond.3

for.end.3:
  br label %for.inc

for.inc:
  %117 = load i32, i32* %i.addr, align 4
  %118 = sub nsw i32 %117, 1
  store i32 %118, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }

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
!10 = !{!9, !8, i64 16}
!11 = !{!"element i64", !6, i64 0}
!12 = !{!11, !11, i64 0}
!13 = !{!"element i8", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
