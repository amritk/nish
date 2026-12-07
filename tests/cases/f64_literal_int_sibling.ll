@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #1

define noundef i32 @nish_main() #0 {
entry:
  %i.addr = alloca i32, align 4
  %n.addr = alloca i32, align 4
  %a.addr = alloca i32, align 4
  %b.addr = alloca i32, align 4
  %c.addr = alloca i1, align 1
  %left.addr = alloca double, align 8
  %right.addr = alloca double, align 8
  %nested.addr = alloca double, align 8
  %product.addr = alloca double, align 8
  %chosen.addr = alloca double, align 8
  %rem.addr = alloca float, align 4
  %negated.addr = alloca double, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i32 3, i32* %i.addr, align 4
  store i32 5, i32* %n.addr, align 4
  store i32 2, i32* %a.addr, align 4
  store i32 4, i32* %b.addr, align 4
  %0 = load i32, i32* %n.addr, align 4
  %1 = icmp sgt i32 %0, 2
  store i1 %1, i1* %c.addr, align 1
  %2 = load i32, i32* %i.addr, align 4
  %3 = mul nsw i32 %2, 10
  %4 = add nsw i32 100, %3
  %5 = sitofp i32 %4 to double
  store double %5, double* %left.addr, align 8
  %6 = load i32, i32* %i.addr, align 4
  %7 = mul nsw i32 %6, 10
  %8 = add nsw i32 %7, 100
  %9 = sitofp i32 %8 to double
  store double %9, double* %right.addr, align 8
  %10 = add nsw i32 1, 2
  %11 = load i32, i32* %i.addr, align 4
  %12 = add nsw i32 %10, %11
  %13 = sitofp i32 %12 to double
  store double %13, double* %nested.addr, align 8
  %14 = mul nsw i32 2, 3
  %15 = load i32, i32* %n.addr, align 4
  %16 = add nsw i32 %14, %15
  %17 = sitofp i32 %16 to double
  store double %17, double* %product.addr, align 8
  %18 = load i1, i1* %c.addr, align 1
  br i1 %18, label %cond.true, label %cond.false

cond.true:
  %19 = load i32, i32* %n.addr, align 4
  %20 = mul nsw i32 %19, 2
  %21 = add nsw i32 1, %20
  br label %cond.end

cond.false:
  %22 = load i32, i32* %n.addr, align 4
  br label %cond.end

cond.end:
  %23 = phi i32 [ %21, %cond.true ], [ %22, %cond.false ]
  %24 = sitofp i32 %23 to double
  store double %24, double* %chosen.addr, align 8
  %25 = load i32, i32* %n.addr, align 4
  %26 = srem i32 %25, 3
  %27 = sub nsw i32 7, %26
  %28 = sitofp i32 %27 to float
  store float %28, float* %rem.addr, align 4
  %29 = load i32, i32* %a.addr, align 4
  %30 = load i32, i32* %b.addr, align 4
  %31 = mul nsw i32 %30, 2
  %32 = add nsw i32 %29, %31
  %33 = sub nsw i32 -1, %32
  %34 = sitofp i32 %33 to double
  store double %34, double* %negated.addr, align 8
  %35 = load double, double* %left.addr, align 8
  %36 = call i8* @nish_str_from_f64(double %35)
  %37 = call i8* @nish_str_concat(i8* %36, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %38 = load double, double* %right.addr, align 8
  %39 = call i8* @nish_str_from_f64(double %38)
  %40 = call i8* @nish_str_concat(i8* %37, i8* %39)
  %41 = call i8* @nish_str_concat(i8* %40, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %42 = load double, double* %nested.addr, align 8
  %43 = call i8* @nish_str_from_f64(double %42)
  %44 = call i8* @nish_str_concat(i8* %41, i8* %43)
  %45 = call i8* @nish_str_concat(i8* %44, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %46 = load double, double* %product.addr, align 8
  %47 = call i8* @nish_str_from_f64(double %46)
  %48 = call i8* @nish_str_concat(i8* %45, i8* %47)
  %49 = call i8* @nish_str_concat(i8* %48, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %50 = load double, double* %chosen.addr, align 8
  %51 = call i8* @nish_str_from_f64(double %50)
  %52 = call i8* @nish_str_concat(i8* %49, i8* %51)
  %53 = call i8* @nish_str_concat(i8* %52, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %54 = load float, float* %rem.addr, align 4
  %55 = fpext float %54 to double
  %56 = call i8* @nish_str_from_f64(double %55)
  %57 = call i8* @nish_str_concat(i8* %53, i8* %56)
  %58 = call i8* @nish_str_concat(i8* %57, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %59 = load double, double* %negated.addr, align 8
  %60 = call i8* @nish_str_from_f64(double %59)
  %61 = call i8* @nish_str_concat(i8* %58, i8* %60)
  call void @nish_print(i8* %61)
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

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
