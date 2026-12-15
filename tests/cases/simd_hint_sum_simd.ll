%struct.nish_array = type { i64, i64, i8* }

declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #1
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1
declare float @llvm.vector.reduce.fadd.v4f32(float, <4 x float>) #2
declare double @llvm.vector.reduce.fadd.v2f64(double, <2 x double>) #2

define noundef double @total(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #0 {
entry:
  %v.addr = alloca <2 x double>, align 8
  %i.addr = alloca i32, align 4
  %acc.addr = alloca double, align 8
  %0 = insertelement <2 x double> undef, double 0x0000000000000000, i32 0
  %1 = shufflevector <2 x double> %0, <2 x double> undef, <2 x i32> zeroinitializer
  store <2 x double> %1, <2 x double>* %v.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %6 = load i32, i32* %i.addr, align 4
  %7 = trunc i64 %3 to i32
  %8 = sub nsw i32 %7, 2
  %9 = icmp sle i32 %6, %8
  br i1 %9, label %for.body, label %for.end

for.body:
  %10 = load <2 x double>, <2 x double>* %v.addr, align 8
  %11 = load i32, i32* %i.addr, align 4
  %12 = sext i32 %11 to i64
  %13 = bitcast i8* %5 to double*
  %14 = getelementptr inbounds double, double* %13, i64 %12
  %15 = bitcast double* %14 to <2 x double>*
  %16 = load <2 x double>, <2 x double>* %15, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %17 = fadd <2 x double> %10, %16
  store <2 x double> %17, <2 x double>* %v.addr, align 8
  br label %for.inc

for.inc:
  %18 = load i32, i32* %i.addr, align 4
  %19 = add nsw i32 %18, 2
  store i32 %19, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %20 = load <2 x double>, <2 x double>* %v.addr, align 8
  %21 = call double @llvm.vector.reduce.fadd.v2f64(double -0.000000e+00, <2 x double> %20)
  store double %21, double* %acc.addr, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.1

for.cond.1:
  %26 = load i32, i32* %i.addr, align 4
  %27 = trunc i64 %23 to i32
  %28 = icmp slt i32 %26, %27
  br i1 %28, label %for.body.1, label %for.end.1

for.body.1:
  %29 = load double, double* %acc.addr, align 8
  %30 = load i32, i32* %i.addr, align 4
  %31 = sext i32 %30 to i64
  %32 = bitcast i8* %25 to double*
  %33 = getelementptr inbounds double, double* %32, i64 %31
  %34 = load double, double* %33, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %35 = fadd double %29, %34
  store double %35, double* %acc.addr, align 8
  br label %for.inc.1

for.inc.1:
  %36 = load i32, i32* %i.addr, align 4
  %37 = add nsw i32 %36, 1
  store i32 %37, i32* %i.addr, align 4
  br label %for.cond.1

for.end.1:
  %38 = load double, double* %acc.addr, align 8
  ret double %38
}

define noundef float @totalF32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #0 {
entry:
  %v.addr = alloca <4 x float>, align 8
  %i.addr = alloca i32, align 4
  %acc.addr = alloca float, align 4
  %0 = insertelement <4 x float> undef, float 0x0000000000000000, i32 0
  %1 = shufflevector <4 x float> %0, <4 x float> undef, <4 x i32> zeroinitializer
  store <4 x float> %1, <4 x float>* %v.addr, align 8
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
  %10 = load <4 x float>, <4 x float>* %v.addr, align 8
  %11 = load i32, i32* %i.addr, align 4
  %12 = sext i32 %11 to i64
  %13 = bitcast i8* %5 to float*
  %14 = getelementptr inbounds float, float* %13, i64 %12
  %15 = bitcast float* %14 to <4 x float>*
  %16 = load <4 x float>, <4 x float>* %15, align 4, !alias.scope !4, !noalias !3, !tbaa !15
  %17 = fadd <4 x float> %10, %16
  store <4 x float> %17, <4 x float>* %v.addr, align 8
  br label %for.inc

for.inc:
  %18 = load i32, i32* %i.addr, align 4
  %19 = add nsw i32 %18, 4
  store i32 %19, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %20 = load <4 x float>, <4 x float>* %v.addr, align 8
  %21 = call float @llvm.vector.reduce.fadd.v4f32(float -0.000000e+00, <4 x float> %20)
  store float %21, float* %acc.addr, align 4
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.1

for.cond.1:
  %26 = load i32, i32* %i.addr, align 4
  %27 = trunc i64 %23 to i32
  %28 = icmp slt i32 %26, %27
  br i1 %28, label %for.body.1, label %for.end.1

for.body.1:
  %29 = load float, float* %acc.addr, align 4
  %30 = load i32, i32* %i.addr, align 4
  %31 = sext i32 %30 to i64
  %32 = bitcast i8* %25 to float*
  %33 = getelementptr inbounds float, float* %32, i64 %31
  %34 = load float, float* %33, align 4, !alias.scope !4, !noalias !3, !tbaa !15
  %35 = fadd float %29, %34
  store float %35, float* %acc.addr, align 4
  br label %for.inc.1

for.inc.1:
  %36 = load i32, i32* %i.addr, align 4
  %37 = add nsw i32 %36, 1
  store i32 %37, i32* %i.addr, align 4
  br label %for.cond.1

for.end.1:
  %38 = load float, float* %acc.addr, align 4
  ret float %38
}

define noundef i32 @nish_main() #0 {
entry:
  %xs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %ys.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !16
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %xs.addr, align 8
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !16
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %ys.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %6 = load i32, i32* %i.addr, align 4
  %7 = icmp slt i32 %6, 37
  br i1 %7, label %for.body, label %for.end

for.body:
  %8 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %9 = load i32, i32* %i.addr, align 4
  %10 = sitofp i32 %9 to double
  %11 = fmul double %10, 0x3FE0000000000000
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 1
  %15 = load i64, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !16
  %16 = icmp eq i64 %13, %15
  br i1 %16, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %8, i64 8)
  br label %push.store

push.store:
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %19 = bitcast i8* %18 to double*
  %20 = getelementptr inbounds double, double* %19, i64 %13
  store double %11, double* %20, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %21 = add i64 %13, 1
  store i64 %21, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = trunc i64 %21 to i32
  %23 = load %struct.nish_array*, %struct.nish_array** %ys.addr, align 8
  %24 = load i32, i32* %i.addr, align 4
  %25 = sitofp i32 %24 to float
  %26 = fmul float %25, 0x3FE0000000000000
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  %28 = load i64, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 1
  %30 = load i64, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !16
  %31 = icmp eq i64 %28, %30
  br i1 %31, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %23, i64 4)
  br label %push.store.1

push.store.1:
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %34 = bitcast i8* %33 to float*
  %35 = getelementptr inbounds float, float* %34, i64 %28
  store float %26, float* %35, align 4, !alias.scope !4, !noalias !3, !tbaa !15
  %36 = add i64 %28, 1
  store i64 %36, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %37 = trunc i64 %36 to i32
  br label %for.inc

for.inc:
  %38 = load i32, i32* %i.addr, align 4
  %39 = add nsw i32 %38, 1
  store i32 %39, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %40 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %41 = call double @total(%struct.nish_array* %40)
  %42 = call i8* @nish_str_from_f64(double %41)
  call void @nish_print(i8* %42)
  %43 = load %struct.nish_array*, %struct.nish_array** %ys.addr, align 8
  %44 = call float @totalF32(%struct.nish_array* %43)
  %45 = fpext float %44 to double
  %46 = call i8* @nish_str_from_f64(double %45)
  call void @nish_print(i8* %46)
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
!12 = !{!"element double", !6, i64 0}
!13 = !{!12, !12, i64 0}
!14 = !{!"element float", !6, i64 0}
!15 = !{!14, !14, i64 0}
!16 = !{!9, !7, i64 8}
!17 = !{i32 8, !"cf-protection-branch", i32 1}
!18 = !{i32 8, !"cf-protection-return", i32 1}
!19 = !{i32 8, !"branch-target-enforcement", i32 1}
!20 = !{i32 8, !"sign-return-address", i32 1}
!21 = !{i32 4, !"probe-stack", !"inline-asm"}
