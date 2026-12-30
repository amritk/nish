%struct.PadFirst = type { [16 x i8] }
%struct.PadFloat = type { [12 x i8] }
%struct.HoldsPad = type { [16 x i8] }
%struct.PadInteger = type { [16 x i8] }

declare double @pad_first(double, double, double, double, double, double, double, double, double, double, double)
declare double @pad_float(double, double, double, double, double, double, double, float, double, float, i32)
declare i64 @pad_integer(i64, i64, i64, i64, i64, i64, %struct.PadInteger* byval(%struct.PadInteger) align 8, i64)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #1

define noundef i32 @run() #0 {
entry:
  %s.addr = alloca %struct.PadFirst*, align 8
  %PadFirst.obj = alloca %struct.PadFirst, align 8
  %t.addr = alloca %struct.HoldsPad*, align 8
  %HoldsPad.obj = alloca %struct.HoldsPad, align 8
  %PadFirst.copy = alloca [2 x i64], align 16
  %HoldsPad.copy = alloca [2 x i64], align 16
  %f.addr = alloca %struct.PadFloat*, align 8
  %PadFloat.obj = alloca %struct.PadFloat, align 8
  %g.addr = alloca %struct.PadFloat*, align 8
  %PadFloat.obj.1 = alloca %struct.PadFloat, align 8
  %PadFloat.copy = alloca [2 x i64], align 16
  %PadFloat.copy.1 = alloca [2 x i64], align 16
  %n.addr = alloca %struct.PadInteger*, align 8
  %PadInteger.obj = alloca %struct.PadInteger, align 8
  %m.addr = alloca %struct.PadInteger*, align 8
  %PadInteger.obj.1 = alloca %struct.PadInteger, align 8
  %PadInteger.copy = alloca [2 x i64], align 16
  %PadInteger.copy.1 = alloca [2 x i64], align 16
  %arena.mark = call i64 @nish_arena_mark()
  %0 = bitcast %struct.PadFirst* %PadFirst.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %0, i8 0, i64 16, i1 false)
  store %struct.PadFirst* %PadFirst.obj, %struct.PadFirst** %s.addr, align 8
  %1 = load %struct.PadFirst*, %struct.PadFirst** %s.addr, align 8
  %2 = getelementptr inbounds %struct.PadFirst, %struct.PadFirst* %1, i32 0, i32 0, i64 8
  %3 = bitcast i8* %2 to double*
  store double 0x4045400000000000, double* %3, align 8
  %4 = bitcast %struct.HoldsPad* %HoldsPad.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %4, i8 0, i64 16, i1 false)
  store %struct.HoldsPad* %HoldsPad.obj, %struct.HoldsPad** %t.addr, align 8
  %5 = load %struct.HoldsPad*, %struct.HoldsPad** %t.addr, align 8
  %6 = getelementptr inbounds %struct.HoldsPad, %struct.HoldsPad* %5, i32 0, i32 0, i64 0
  %7 = bitcast i8* %6 to %struct.PadFirst*
  %8 = getelementptr inbounds %struct.PadFirst, %struct.PadFirst* %7, i32 0, i32 0, i64 8
  %9 = bitcast i8* %8 to double*
  store double 0x401D000000000000, double* %9, align 8
  %10 = load %struct.PadFirst*, %struct.PadFirst** %s.addr, align 8
  %11 = load %struct.HoldsPad*, %struct.HoldsPad** %t.addr, align 8
  %12 = bitcast [2 x i64]* %PadFirst.copy to i8*
  %13 = bitcast %struct.PadFirst* %10 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %12, i8* align 1 %13, i64 16, i1 false)
  %14 = getelementptr inbounds i8, i8* %12, i64 8
  %15 = bitcast i8* %14 to double*
  %16 = load double, double* %15, align 8
  %17 = bitcast [2 x i64]* %HoldsPad.copy to i8*
  %18 = bitcast %struct.HoldsPad* %11 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %17, i8* align 1 %18, i64 16, i1 false)
  %19 = getelementptr inbounds i8, i8* %17, i64 8
  %20 = bitcast i8* %19 to double*
  %21 = load double, double* %20, align 8
  %22 = call double @pad_first(double 0x3FF0000000000000, double 0x4000000000000000, double 0x4008000000000000, double 0x4010000000000000, double 0x4014000000000000, double 0x4018000000000000, double 0x401C000000000000, double 0x4020000000000000, double %16, double %21, double 0x4058C00000000000)
  %23 = call i8* @nish_str_from_f64(double %22)
  call void @nish_print(i8* %23)
  %24 = bitcast %struct.PadFloat* %PadFloat.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %24, i8 0, i64 12, i1 false)
  store %struct.PadFloat* %PadFloat.obj, %struct.PadFloat** %f.addr, align 8
  %25 = load %struct.PadFloat*, %struct.PadFloat** %f.addr, align 8
  %26 = getelementptr inbounds %struct.PadFloat, %struct.PadFloat* %25, i32 0, i32 0, i64 8
  %27 = bitcast i8* %26 to float*
  store float 0x3FF8000000000000, float* %27, align 4
  %28 = bitcast %struct.PadFloat* %PadFloat.obj.1 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %28, i8 0, i64 12, i1 false)
  store %struct.PadFloat* %PadFloat.obj.1, %struct.PadFloat** %g.addr, align 8
  %29 = load %struct.PadFloat*, %struct.PadFloat** %g.addr, align 8
  %30 = getelementptr inbounds %struct.PadFloat, %struct.PadFloat* %29, i32 0, i32 0, i64 8
  %31 = bitcast i8* %30 to float*
  store float 0x4004000000000000, float* %31, align 4
  %32 = load %struct.PadFloat*, %struct.PadFloat** %f.addr, align 8
  %33 = load %struct.PadFloat*, %struct.PadFloat** %g.addr, align 8
  %34 = bitcast [2 x i64]* %PadFloat.copy to i8*
  %35 = bitcast %struct.PadFloat* %32 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %34, i8* align 1 %35, i64 12, i1 false)
  %36 = getelementptr inbounds i8, i8* %34, i64 8
  %37 = bitcast i8* %36 to float*
  %38 = load float, float* %37, align 8
  %39 = bitcast [2 x i64]* %PadFloat.copy.1 to i8*
  %40 = bitcast %struct.PadFloat* %33 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %39, i8* align 1 %40, i64 12, i1 false)
  %41 = getelementptr inbounds i8, i8* %39, i64 8
  %42 = bitcast i8* %41 to float*
  %43 = load float, float* %42, align 8
  %44 = call double @pad_float(double 0x3FF0000000000000, double 0x4000000000000000, double 0x4008000000000000, double 0x4010000000000000, double 0x4014000000000000, double 0x4018000000000000, double 0x401C000000000000, float %38, double 0x4020000000000000, float %43, i32 9)
  %45 = call i8* @nish_str_from_f64(double %44)
  call void @nish_print(i8* %45)
  %46 = bitcast %struct.PadInteger* %PadInteger.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %46, i8 0, i64 16, i1 false)
  store %struct.PadInteger* %PadInteger.obj, %struct.PadInteger** %n.addr, align 8
  %47 = load %struct.PadInteger*, %struct.PadInteger** %n.addr, align 8
  %48 = getelementptr inbounds %struct.PadInteger, %struct.PadInteger* %47, i32 0, i32 0, i64 8
  %49 = bitcast i8* %48 to i64*
  store i64 6, i64* %49, align 8
  %50 = bitcast %struct.PadInteger* %PadInteger.obj.1 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %50, i8 0, i64 16, i1 false)
  store %struct.PadInteger* %PadInteger.obj.1, %struct.PadInteger** %m.addr, align 8
  %51 = load %struct.PadInteger*, %struct.PadInteger** %m.addr, align 8
  %52 = getelementptr inbounds %struct.PadInteger, %struct.PadInteger* %51, i32 0, i32 0, i64 8
  %53 = bitcast i8* %52 to i64*
  store i64 7, i64* %53, align 8
  %54 = load %struct.PadInteger*, %struct.PadInteger** %n.addr, align 8
  %55 = load %struct.PadInteger*, %struct.PadInteger** %m.addr, align 8
  %56 = bitcast [2 x i64]* %PadInteger.copy to i8*
  %57 = bitcast %struct.PadInteger* %54 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %56, i8* align 1 %57, i64 16, i1 false)
  %58 = getelementptr inbounds i8, i8* %56, i64 8
  %59 = bitcast i8* %58 to i64*
  %60 = load i64, i64* %59, align 8
  %61 = bitcast [2 x i64]* %PadInteger.copy.1 to i8*
  %62 = bitcast %struct.PadInteger* %55 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %61, i8* align 1 %62, i64 16, i1 false)
  %63 = bitcast i8* %61 to %struct.PadInteger*
  %64 = call i64 @pad_integer(i64 1, i64 2, i64 3, i64 4, i64 5, i64 %60, %struct.PadInteger* byval(%struct.PadInteger) align 8 %63, i64 8)
  %65 = call i8* @nish_str_from_i64(i64 %64)
  call void @nish_print(i8* %65)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
