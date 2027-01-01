@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #2
declare double @llvm.copysign.f64(double, double) #0
declare float @llvm.copysign.f32(float, float) #0

define noundef double @signF64(double noundef %x) #0 {
entry:
  %0 = call double @llvm.copysign.f64(double 1.0, double %x)
  %1 = fcmp ueq double %x, 0.0
  %2 = select i1 %1, double %x, double %0
  ret double %2
}

define noundef i32 @signI32(i32 noundef %x) #0 {
entry:
  %0 = icmp sgt i32 %x, 0
  %1 = icmp slt i32 %x, 0
  %2 = zext i1 %0 to i32
  %3 = zext i1 %1 to i32
  %4 = sub i32 %2, %3
  ret i32 %4
}

define noundef i32 @signU32(i32 noundef %x) #0 {
entry:
  %0 = icmp ne i32 %x, 0
  %1 = zext i1 %0 to i32
  ret i32 %1
}

define noundef i64 @signWide(i64 noundef %x) #0 {
entry:
  %0 = icmp sgt i64 %x, 0
  %1 = icmp slt i64 %x, 0
  %2 = zext i1 %0 to i64
  %3 = zext i1 %1 to i64
  %4 = sub i64 %2, %3
  ret i64 %4
}

define noundef i64 @signUWide(i64 noundef %x) #0 {
entry:
  %0 = icmp ne i64 %x, 0
  %1 = zext i1 %0 to i64
  ret i64 %1
}

define noundef float @signF32(float noundef %x) #0 {
entry:
  %0 = call float @llvm.copysign.f32(float 1.0, float %x)
  %1 = fcmp ueq float %x, 0.0
  %2 = select i1 %1, float %x, float %0
  ret float %2
}

define noundef i8 @signU8(i8 noundef %x) #0 {
entry:
  %0 = icmp ne i8 %x, 0
  %1 = zext i1 %0 to i8
  ret i8 %1
}

define noundef i16 @signU16(i16 noundef %x) #0 {
entry:
  %0 = icmp ne i16 %x, 0
  %1 = zext i1 %0 to i16
  ret i16 %1
}

define noundef i32 @nish_main() #1 {
entry:
  %zero.addr = alloca double, align 8
  %one.addr = alloca double, align 8
  %tiny.addr = alloca double, align 8
  %top.addr = alloca i32, align 4
  %low.addr = alloca i64, align 8
  %high.addr = alloca i64, align 8
  %zero32.addr = alloca float, align 4
  %negZero32.addr = alloca double, align 8
  %one32.addr = alloca float, align 4
  %tiny32.addr = alloca float, align 4
  %byte.addr = alloca i8, align 1
  %half.addr = alloca i16, align 2
  %arena.mark = call i64 @nish_arena_mark()
  store double 0x0000000000000000, double* %zero.addr, align 8
  store double 0x3FF0000000000000, double* %one.addr, align 8
  %0 = fneg double 0x4004000000000000
  %1 = call double @signF64(double %0)
  %2 = call i8* @nish_str_from_f64(double %1)
  %3 = call i8* @nish_str_concat(i8* %2, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %4 = call double @signF64(double 0x401C000000000000)
  %5 = call i8* @nish_str_from_f64(double %4)
  %6 = call i8* @nish_str_concat(i8* %3, i8* %5)
  %7 = call i8* @nish_str_concat(i8* %6, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %8 = load double, double* %zero.addr, align 8
  %9 = call double @signF64(double %8)
  %10 = call i8* @nish_str_from_f64(double %9)
  %11 = call i8* @nish_str_concat(i8* %7, i8* %10)
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %13 = load double, double* %one.addr, align 8
  %14 = load double, double* %zero.addr, align 8
  %15 = fneg double %14
  %16 = call double @signF64(double %15)
  %17 = fdiv double %13, %16
  %18 = call i8* @nish_str_from_f64(double %17)
  %19 = call i8* @nish_str_concat(i8* %12, i8* %18)
  call void @nish_print(i8* %19)
  %20 = load double, double* %zero.addr, align 8
  %21 = load double, double* %zero.addr, align 8
  %22 = fdiv double %20, %21
  %23 = call double @signF64(double %22)
  %24 = call i8* @nish_str_from_f64(double %23)
  %25 = call i8* @nish_str_concat(i8* %24, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %26 = load double, double* %one.addr, align 8
  %27 = fneg double %26
  %28 = load double, double* %zero.addr, align 8
  %29 = fdiv double %27, %28
  %30 = call double @signF64(double %29)
  %31 = call i8* @nish_str_from_f64(double %30)
  %32 = call i8* @nish_str_concat(i8* %25, i8* %31)
  call void @nish_print(i8* %32)
  store double 0x0000000000000001, double* %tiny.addr, align 8
  %33 = load double, double* %one.addr, align 8
  %34 = load double, double* %zero.addr, align 8
  %35 = fdiv double %33, %34
  %36 = call double @signF64(double %35)
  %37 = call i8* @nish_str_from_f64(double %36)
  %38 = call i8* @nish_str_concat(i8* %37, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %39 = load double, double* %tiny.addr, align 8
  %40 = call double @signF64(double %39)
  %41 = call i8* @nish_str_from_f64(double %40)
  %42 = call i8* @nish_str_concat(i8* %38, i8* %41)
  %43 = call i8* @nish_str_concat(i8* %42, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %44 = load double, double* %tiny.addr, align 8
  %45 = fneg double %44
  %46 = call double @signF64(double %45)
  %47 = call i8* @nish_str_from_f64(double %46)
  %48 = call i8* @nish_str_concat(i8* %43, i8* %47)
  call void @nish_print(i8* %48)
  %49 = call i32 @signI32(i32 -42)
  %50 = call i8* @nish_str_from_i32(i32 %49)
  %51 = call i8* @nish_str_concat(i8* %50, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %52 = call i32 @signI32(i32 0)
  %53 = call i8* @nish_str_from_i32(i32 %52)
  %54 = call i8* @nish_str_concat(i8* %51, i8* %53)
  %55 = call i8* @nish_str_concat(i8* %54, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %56 = call i32 @signI32(i32 2147483647)
  %57 = call i8* @nish_str_from_i32(i32 %56)
  %58 = call i8* @nish_str_concat(i8* %55, i8* %57)
  %59 = call i8* @nish_str_concat(i8* %58, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %60 = call i32 @signI32(i32 -2147483648)
  %61 = call i8* @nish_str_from_i32(i32 %60)
  %62 = call i8* @nish_str_concat(i8* %59, i8* %61)
  call void @nish_print(i8* %62)
  store i32 4294967295, i32* %top.addr, align 4
  %63 = load i32, i32* %top.addr, align 4
  %64 = call i32 @signU32(i32 %63)
  %65 = zext i32 %64 to i64
  %66 = call i8* @nish_str_from_u64(i64 %65)
  %67 = call i8* @nish_str_concat(i8* %66, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %68 = call i32 @signU32(i32 0)
  %69 = zext i32 %68 to i64
  %70 = call i8* @nish_str_from_u64(i64 %69)
  %71 = call i8* @nish_str_concat(i8* %67, i8* %70)
  call void @nish_print(i8* %71)
  store i64 -9000000000, i64* %low.addr, align 8
  %72 = sext i32 -1 to i64
  store i64 %72, i64* %high.addr, align 8
  %73 = load i64, i64* %low.addr, align 8
  %74 = call i64 @signWide(i64 %73)
  %75 = call i8* @nish_str_from_i64(i64 %74)
  %76 = call i8* @nish_str_concat(i8* %75, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %77 = sext i32 0 to i64
  %78 = call i64 @signWide(i64 %77)
  %79 = call i8* @nish_str_from_i64(i64 %78)
  %80 = call i8* @nish_str_concat(i8* %76, i8* %79)
  %81 = call i8* @nish_str_concat(i8* %80, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %82 = load i64, i64* %low.addr, align 8
  %83 = sub nsw i64 0, %82
  %84 = call i64 @signWide(i64 %83)
  %85 = call i8* @nish_str_from_i64(i64 %84)
  %86 = call i8* @nish_str_concat(i8* %81, i8* %85)
  %87 = call i8* @nish_str_concat(i8* %86, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %88 = load i64, i64* %high.addr, align 8
  %89 = call i64 @signUWide(i64 %88)
  %90 = call i8* @nish_str_from_u64(i64 %89)
  %91 = call i8* @nish_str_concat(i8* %87, i8* %90)
  %92 = call i8* @nish_str_concat(i8* %91, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %93 = sext i32 0 to i64
  %94 = call i64 @signUWide(i64 %93)
  %95 = call i8* @nish_str_from_u64(i64 %94)
  %96 = call i8* @nish_str_concat(i8* %92, i8* %95)
  call void @nish_print(i8* %96)
  store float 0x0000000000000000, float* %zero32.addr, align 4
  %97 = load float, float* %zero32.addr, align 4
  %98 = fneg float %97
  %99 = call float @signF32(float %98)
  %100 = fpext float %99 to double
  store double %100, double* %negZero32.addr, align 8
  %101 = fneg float 0x4004000000000000
  %102 = call float @signF32(float %101)
  %103 = fpext float %102 to double
  %104 = call i8* @nish_str_from_f64(double %103)
  %105 = call i8* @nish_str_concat(i8* %104, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %106 = call float @signF32(float 0x4008000000000000)
  %107 = fpext float %106 to double
  %108 = call i8* @nish_str_from_f64(double %107)
  %109 = call i8* @nish_str_concat(i8* %105, i8* %108)
  %110 = call i8* @nish_str_concat(i8* %109, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %111 = load double, double* %one.addr, align 8
  %112 = load double, double* %negZero32.addr, align 8
  %113 = fdiv double %111, %112
  %114 = call i8* @nish_str_from_f64(double %113)
  %115 = call i8* @nish_str_concat(i8* %110, i8* %114)
  %116 = call i8* @nish_str_concat(i8* %115, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %117 = load float, float* %zero32.addr, align 4
  %118 = load float, float* %zero32.addr, align 4
  %119 = fdiv float %117, %118
  %120 = call float @signF32(float %119)
  %121 = fpext float %120 to double
  %122 = call i8* @nish_str_from_f64(double %121)
  %123 = call i8* @nish_str_concat(i8* %116, i8* %122)
  call void @nish_print(i8* %123)
  store float 0x3FF0000000000000, float* %one32.addr, align 4
  store float 0x36A0000000000000, float* %tiny32.addr, align 4
  %124 = load float, float* %one32.addr, align 4
  %125 = load float, float* %zero32.addr, align 4
  %126 = fdiv float %124, %125
  %127 = call float @signF32(float %126)
  %128 = fpext float %127 to double
  %129 = call i8* @nish_str_from_f64(double %128)
  %130 = call i8* @nish_str_concat(i8* %129, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %131 = load float, float* %one32.addr, align 4
  %132 = fneg float %131
  %133 = load float, float* %zero32.addr, align 4
  %134 = fdiv float %132, %133
  %135 = call float @signF32(float %134)
  %136 = fpext float %135 to double
  %137 = call i8* @nish_str_from_f64(double %136)
  %138 = call i8* @nish_str_concat(i8* %130, i8* %137)
  %139 = call i8* @nish_str_concat(i8* %138, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %140 = load float, float* %tiny32.addr, align 4
  %141 = call float @signF32(float %140)
  %142 = fpext float %141 to double
  %143 = call i8* @nish_str_from_f64(double %142)
  %144 = call i8* @nish_str_concat(i8* %139, i8* %143)
  %145 = call i8* @nish_str_concat(i8* %144, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %146 = load float, float* %tiny32.addr, align 4
  %147 = fneg float %146
  %148 = call float @signF32(float %147)
  %149 = fpext float %148 to double
  %150 = call i8* @nish_str_from_f64(double %149)
  %151 = call i8* @nish_str_concat(i8* %145, i8* %150)
  call void @nish_print(i8* %151)
  store i8 255, i8* %byte.addr, align 1
  store i16 65535, i16* %half.addr, align 2
  %152 = load i8, i8* %byte.addr, align 1
  %153 = call i8 @signU8(i8 %152)
  %154 = zext i8 %153 to i64
  %155 = call i8* @nish_str_from_u64(i64 %154)
  %156 = call i8* @nish_str_concat(i8* %155, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %157 = trunc i32 0 to i8
  %158 = call i8 @signU8(i8 %157)
  %159 = zext i8 %158 to i64
  %160 = call i8* @nish_str_from_u64(i64 %159)
  %161 = call i8* @nish_str_concat(i8* %156, i8* %160)
  %162 = call i8* @nish_str_concat(i8* %161, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %163 = load i16, i16* %half.addr, align 2
  %164 = call i16 @signU16(i16 %163)
  %165 = zext i16 %164 to i64
  %166 = call i8* @nish_str_from_u64(i64 %165)
  %167 = call i8* @nish_str_concat(i8* %162, i8* %166)
  %168 = call i8* @nish_str_concat(i8* %167, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %169 = trunc i32 0 to i16
  %170 = call i16 @signU16(i16 %169)
  %171 = zext i16 %170 to i64
  %172 = call i8* @nish_str_from_u64(i64 %171)
  %173 = call i8* @nish_str_concat(i8* %168, i8* %172)
  call void @nish_print(i8* %173)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
