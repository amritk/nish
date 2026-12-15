@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2

define noundef float @float(i32 noundef %b) #0 {
entry:
  %0 = bitcast i32 %b to float
  ret float %0
}

define internal noundef nonnull align 8 i8* @roundTrip(i32 noundef %b) #0 {
entry:
  %0 = call float @float(i32 %b)
  %1 = bitcast float %0 to i32
  %2 = icmp eq i32 %1, %b
  %3 = select i1 %2, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  ret i8* %3
}

define noundef i32 @nish_main() #1 {
entry:
  %half.addr = alloca float, align 4
  %inf.addr = alloca float, align 4
  %nan.addr = alloca float, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @roundTrip(i32 0)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call i8* @nish_str_concat(i8* %2, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %4 = call i64 @nish_arena_mark()
  %5 = call i8* @roundTrip(i32 -2147483648)
  %6 = call i8* @nish_arena_keep(i64 %4, i8* %5)
  %7 = call i8* @nish_str_concat(i8* %3, i8* %6)
  %8 = call i8* @nish_str_concat(i8* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %9 = call i64 @nish_arena_mark()
  %10 = call i8* @roundTrip(i32 1)
  %11 = call i8* @nish_arena_keep(i64 %9, i8* %10)
  %12 = call i8* @nish_str_concat(i8* %8, i8* %11)
  %13 = call i8* @nish_str_concat(i8* %12, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %14 = call i64 @nish_arena_mark()
  %15 = call i8* @roundTrip(i32 8388607)
  %16 = call i8* @nish_arena_keep(i64 %14, i8* %15)
  %17 = call i8* @nish_str_concat(i8* %13, i8* %16)
  call void @nish_print(i8* %17)
  %18 = call i64 @nish_arena_mark()
  %19 = call i8* @roundTrip(i32 1069547520)
  %20 = call i8* @nish_arena_keep(i64 %18, i8* %19)
  %21 = call i8* @nish_str_concat(i8* %20, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %22 = call i64 @nish_arena_mark()
  %23 = call i8* @roundTrip(i32 2139095040)
  %24 = call i8* @nish_arena_keep(i64 %22, i8* %23)
  %25 = call i8* @nish_str_concat(i8* %21, i8* %24)
  %26 = call i8* @nish_str_concat(i8* %25, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %27 = call i64 @nish_arena_mark()
  %28 = call i8* @roundTrip(i32 -8388608)
  %29 = call i8* @nish_arena_keep(i64 %27, i8* %28)
  %30 = call i8* @nish_str_concat(i8* %26, i8* %29)
  call void @nish_print(i8* %30)
  %31 = call float @float(i32 1069547520)
  store float %31, float* %half.addr, align 4
  %32 = load float, float* %half.addr, align 4
  %33 = fcmp oeq float %32, 0x3FF8000000000000
  %34 = select i1 %33, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %35 = call i8* @nish_str_concat(i8* %34, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %36 = call float @float(i32 0)
  %37 = call float @float(i32 -2147483648)
  %38 = fneg float %37
  %39 = fcmp oeq float %36, %38
  %40 = select i1 %39, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %41 = call i8* @nish_str_concat(i8* %35, i8* %40)
  %42 = call i8* @nish_str_concat(i8* %41, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %43 = call float @float(i32 1)
  %44 = fcmp ogt float %43, 0x0000000000000000
  %45 = select i1 %44, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %46 = call i8* @nish_str_concat(i8* %42, i8* %45)
  call void @nish_print(i8* %46)
  %47 = call float @float(i32 2139095040)
  store float %47, float* %inf.addr, align 4
  %48 = load float, float* %inf.addr, align 4
  %49 = fcmp ogt float %48, 0x47EFF933C0000000
  %50 = select i1 %49, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %51 = call i8* @nish_str_concat(i8* %50, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %52 = load float, float* %inf.addr, align 4
  %53 = fneg float %52
  %54 = call float @float(i32 -8388608)
  %55 = fcmp oeq float %53, %54
  %56 = select i1 %55, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %57 = call i8* @nish_str_concat(i8* %51, i8* %56)
  call void @nish_print(i8* %57)
  %58 = call float @float(i32 2143289345)
  store float %58, float* %nan.addr, align 4
  %59 = load float, float* %nan.addr, align 4
  %60 = load float, float* %nan.addr, align 4
  %61 = fcmp une float %59, %60
  %62 = select i1 %61, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %63 = call i8* @nish_str_concat(i8* %62, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %64 = call float @float(i32 -4194304)
  %65 = call float @float(i32 -4194304)
  %66 = fcmp une float %64, %65
  %67 = select i1 %66, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %68 = call i8* @nish_str_concat(i8* %63, i8* %67)
  call void @nish_print(i8* %68)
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
