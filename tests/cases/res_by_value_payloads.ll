%struct.nish_result.f32.bool = type { i1, float, i1 }
%struct.nish_result.u8.u16 = type { i1, i8, i16 }

declare i1 @llvm.expect.i1(i1, i1)
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #0

define internal { i1, i32, i32 } @scale(float noundef %x) #0 {
entry:
  %0 = fcmp olt float %x, 0x0000000000000000
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = zext i1 true to i32
  %2 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %1, 2
  ret { i1, i32, i32 } %2

if.end:
  %3 = fmul float %x, 0x4000000000000000
  %4 = bitcast float %3 to i32
  %5 = insertvalue { i1, i32, i32 } { i1 true, i32 undef, i32 undef }, i32 %4, 1
  ret { i1, i32, i32 } %5
}

define internal { i1, i32, i32 } @narrow(i32 noundef %n) #0 {
entry:
  %0 = icmp sgt i32 %n, 255
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = trunc i32 1000 to i16
  %2 = zext i16 %1 to i32
  %3 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %2, 2
  ret { i1, i32, i32 } %3

if.end:
  %4 = trunc i32 %n to i8
  %5 = zext i8 %4 to i32
  %6 = insertvalue { i1, i32, i32 } { i1 true, i32 undef, i32 undef }, i32 %5, 1
  ret { i1, i32, i32 } %6
}

define noundef i32 @nish_main() #0 {
entry:
  %nish_result.f32.bool.obj = alloca %struct.nish_result.f32.bool, align 8
  %nish_result.f32.bool.obj.1 = alloca %struct.nish_result.f32.bool, align 8
  %small.addr = alloca %struct.nish_result.u8.u16*, align 8
  %nish_result.u8.u16.obj = alloca %struct.nish_result.u8.u16, align 8
  %big.addr = alloca %struct.nish_result.u8.u16*, align 8
  %nish_result.u8.u16.obj.1 = alloca %struct.nish_result.u8.u16, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call { i1, i32, i32 } @scale(float 0x3FF8000000000000)
  %1 = extractvalue { i1, i32, i32 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.f32.bool, %struct.nish_result.f32.bool* %nish_result.f32.bool.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i32, i32 } %0, 1
  %4 = bitcast i32 %3 to float
  %5 = getelementptr inbounds %struct.nish_result.f32.bool, %struct.nish_result.f32.bool* %nish_result.f32.bool.obj, i32 0, i32 1
  store float %4, float* %5, align 4
  %6 = extractvalue { i1, i32, i32 } %0, 2
  %7 = trunc i32 %6 to i1
  %8 = getelementptr inbounds %struct.nish_result.f32.bool, %struct.nish_result.f32.bool* %nish_result.f32.bool.obj, i32 0, i32 2
  store i1 %7, i1* %8, align 1
  %9 = getelementptr inbounds %struct.nish_result.f32.bool, %struct.nish_result.f32.bool* %nish_result.f32.bool.obj, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  br i1 %10, label %res.ok, label %res.alt

res.ok:
  %11 = getelementptr inbounds %struct.nish_result.f32.bool, %struct.nish_result.f32.bool* %nish_result.f32.bool.obj, i32 0, i32 1
  %12 = load float, float* %11, align 4
  br label %res.end

res.alt:
  %13 = fneg float 0x3FF0000000000000
  br label %res.end

res.end:
  %14 = phi float [ %12, %res.ok ], [ %13, %res.alt ]
  %15 = fpext float %14 to double
  %16 = call i8* @nish_str_from_f64(double %15)
  call void @nish_print(i8* %16)
  %17 = fneg float 0x3FF0000000000000
  %18 = call { i1, i32, i32 } @scale(float %17)
  %19 = extractvalue { i1, i32, i32 } %18, 0
  %20 = getelementptr inbounds %struct.nish_result.f32.bool, %struct.nish_result.f32.bool* %nish_result.f32.bool.obj.1, i32 0, i32 0
  store i1 %19, i1* %20, align 1
  %21 = extractvalue { i1, i32, i32 } %18, 1
  %22 = bitcast i32 %21 to float
  %23 = getelementptr inbounds %struct.nish_result.f32.bool, %struct.nish_result.f32.bool* %nish_result.f32.bool.obj.1, i32 0, i32 1
  store float %22, float* %23, align 4
  %24 = extractvalue { i1, i32, i32 } %18, 2
  %25 = trunc i32 %24 to i1
  %26 = getelementptr inbounds %struct.nish_result.f32.bool, %struct.nish_result.f32.bool* %nish_result.f32.bool.obj.1, i32 0, i32 2
  store i1 %25, i1* %26, align 1
  %27 = getelementptr inbounds %struct.nish_result.f32.bool, %struct.nish_result.f32.bool* %nish_result.f32.bool.obj.1, i32 0, i32 0
  %28 = load i1, i1* %27, align 1
  br i1 %28, label %res.ok.1, label %res.alt.1

res.ok.1:
  %29 = getelementptr inbounds %struct.nish_result.f32.bool, %struct.nish_result.f32.bool* %nish_result.f32.bool.obj.1, i32 0, i32 1
  %30 = load float, float* %29, align 4
  br label %res.end.1

res.alt.1:
  %31 = fneg float 0x3FF0000000000000
  br label %res.end.1

res.end.1:
  %32 = phi float [ %30, %res.ok.1 ], [ %31, %res.alt.1 ]
  %33 = fpext float %32 to double
  %34 = call i8* @nish_str_from_f64(double %33)
  call void @nish_print(i8* %34)
  %35 = call { i1, i32, i32 } @narrow(i32 200)
  %36 = extractvalue { i1, i32, i32 } %35, 0
  %37 = getelementptr inbounds %struct.nish_result.u8.u16, %struct.nish_result.u8.u16* %nish_result.u8.u16.obj, i32 0, i32 0
  store i1 %36, i1* %37, align 1
  %38 = extractvalue { i1, i32, i32 } %35, 1
  %39 = trunc i32 %38 to i8
  %40 = getelementptr inbounds %struct.nish_result.u8.u16, %struct.nish_result.u8.u16* %nish_result.u8.u16.obj, i32 0, i32 1
  store i8 %39, i8* %40, align 1
  %41 = extractvalue { i1, i32, i32 } %35, 2
  %42 = trunc i32 %41 to i16
  %43 = getelementptr inbounds %struct.nish_result.u8.u16, %struct.nish_result.u8.u16* %nish_result.u8.u16.obj, i32 0, i32 2
  store i16 %42, i16* %43, align 2
  store %struct.nish_result.u8.u16* %nish_result.u8.u16.obj, %struct.nish_result.u8.u16** %small.addr, align 8
  %44 = load %struct.nish_result.u8.u16*, %struct.nish_result.u8.u16** %small.addr, align 8
  %45 = getelementptr inbounds %struct.nish_result.u8.u16, %struct.nish_result.u8.u16* %44, i32 0, i32 0
  %46 = load i1, i1* %45, align 1
  %47 = call i1 @llvm.expect.i1(i1 %46, i1 true)
  br i1 %47, label %if.then, label %if.end

if.then:
  %48 = load %struct.nish_result.u8.u16*, %struct.nish_result.u8.u16** %small.addr, align 8
  %49 = getelementptr inbounds %struct.nish_result.u8.u16, %struct.nish_result.u8.u16* %48, i32 0, i32 1
  %50 = load i8, i8* %49, align 1
  %51 = zext i8 %50 to i64
  %52 = call i8* @nish_str_from_u64(i64 %51)
  call void @nish_print(i8* %52)
  br label %if.end

if.end:
  %53 = call { i1, i32, i32 } @narrow(i32 300)
  %54 = extractvalue { i1, i32, i32 } %53, 0
  %55 = getelementptr inbounds %struct.nish_result.u8.u16, %struct.nish_result.u8.u16* %nish_result.u8.u16.obj.1, i32 0, i32 0
  store i1 %54, i1* %55, align 1
  %56 = extractvalue { i1, i32, i32 } %53, 1
  %57 = trunc i32 %56 to i8
  %58 = getelementptr inbounds %struct.nish_result.u8.u16, %struct.nish_result.u8.u16* %nish_result.u8.u16.obj.1, i32 0, i32 1
  store i8 %57, i8* %58, align 1
  %59 = extractvalue { i1, i32, i32 } %53, 2
  %60 = trunc i32 %59 to i16
  %61 = getelementptr inbounds %struct.nish_result.u8.u16, %struct.nish_result.u8.u16* %nish_result.u8.u16.obj.1, i32 0, i32 2
  store i16 %60, i16* %61, align 2
  store %struct.nish_result.u8.u16* %nish_result.u8.u16.obj.1, %struct.nish_result.u8.u16** %big.addr, align 8
  %62 = load %struct.nish_result.u8.u16*, %struct.nish_result.u8.u16** %big.addr, align 8
  %63 = getelementptr inbounds %struct.nish_result.u8.u16, %struct.nish_result.u8.u16* %62, i32 0, i32 0
  %64 = load i1, i1* %63, align 1
  %65 = xor i1 %64, true
  %66 = call i1 @llvm.expect.i1(i1 %65, i1 false)
  br i1 %66, label %if.then.1, label %if.end.1

if.then.1:
  %67 = load %struct.nish_result.u8.u16*, %struct.nish_result.u8.u16** %big.addr, align 8
  %68 = getelementptr inbounds %struct.nish_result.u8.u16, %struct.nish_result.u8.u16* %67, i32 0, i32 2
  %69 = load i16, i16* %68, align 2
  %70 = zext i16 %69 to i64
  %71 = call i8* @nish_str_from_u64(i64 %70)
  call void @nish_print(i8* %71)
  br label %if.end.1

if.end.1:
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

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
