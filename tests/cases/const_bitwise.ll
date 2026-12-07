declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #0
declare i8 @llvm.fptoui.sat.i8.f64(double) #2

define internal void @runtime(i32 noundef %hi, i32 noundef %lo, i32 noundef %one, i32 noundef %sixteen, i8 noundef %two, i32 noundef %ones) #0 {
entry:
  %m2.addr = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = zext i32 %hi to i64
  %1 = shl i64 %0, 32
  %2 = zext i32 %lo to i64
  %3 = or i64 %1, %2
  store i64 %3, i64* %m2.addr, align 8
  %4 = load i64, i64* %m2.addr, align 8
  %5 = call i8* @nish_str_from_u64(i64 %4)
  call void @nish_print(i8* %5)
  %6 = load i64, i64* %m2.addr, align 8
  %7 = sext i32 255 to i64
  %8 = xor i64 %6, %7
  %9 = sext i32 240 to i64
  %10 = xor i64 %9, -1
  %11 = and i64 %8, %10
  %12 = call i8* @nish_str_from_u64(i64 %11)
  call void @nish_print(i8* %12)
  %13 = load i64, i64* %m2.addr, align 8
  %14 = sext i32 60 to i64
  %15 = and i64 %14, 63
  %16 = lshr i64 %13, %15
  %17 = call i8* @nish_str_from_u64(i64 %16)
  call void @nish_print(i8* %17)
  %18 = sub nsw i32 0, %one
  %19 = lshr i32 %18, 0
  %20 = call i8* @nish_str_from_i32(i32 %19)
  call void @nish_print(i8* %20)
  %21 = sub nsw i32 0, %sixteen
  %22 = ashr i32 %21, 2
  %23 = call i8* @nish_str_from_i32(i32 %22)
  call void @nish_print(i8* %23)
  %24 = shl i32 %one, 1
  %25 = call i8* @nish_str_from_i32(i32 %24)
  call void @nish_print(i8* %25)
  %26 = zext i8 %two to i32
  %27 = add i32 %ones, %26
  %28 = zext i32 %27 to i64
  %29 = call i8* @nish_str_from_u64(i64 %28)
  call void @nish_print(i8* %29)
  %30 = trunc i32 200 to i8
  %31 = trunc i32 100 to i8
  %32 = add i8 %30, %31
  %33 = zext i8 %32 to i64
  %34 = call i8* @nish_str_from_u64(i64 %33)
  call void @nish_print(i8* %34)
  %35 = trunc i32 %one to i8
  %36 = trunc i32 9 to i8
  %37 = and i8 %36, 7
  %38 = shl i8 %35, %37
  %39 = zext i8 %38 to i64
  %40 = call i8* @nish_str_from_u64(i64 %39)
  call void @nish_print(i8* %40)
  %41 = trunc i32 0 to i16
  %42 = xor i16 %41, -1
  %43 = zext i16 %42 to i64
  %44 = call i8* @nish_str_from_u64(i64 %43)
  call void @nish_print(i8* %44)
  %45 = sub nsw i32 0, %one
  %46 = sext i32 %45 to i64
  %47 = sext i32 60 to i64
  %48 = and i64 %47, 63
  %49 = lshr i64 %46, %48
  %50 = call i8* @nish_str_from_i64(i64 %49)
  call void @nish_print(i8* %50)
  %51 = load i64, i64* %m2.addr, align 8
  %52 = trunc i64 %51 to i32
  %53 = call i8* @nish_str_from_i32(i32 %52)
  call void @nish_print(i8* %53)
  %54 = call i8 @llvm.fptoui.sat.i8.f64(double 0x4072C00000000000)
  %55 = add i8 %54, %two
  %56 = sub i8 %55, %two
  %57 = zext i8 %56 to i64
  %58 = call i8* @nish_str_from_u64(i64 %57)
  call void @nish_print(i8* %58)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_from_u64(i64 -2401053092306725256)
  call void @nish_print(i8* %0)
  %1 = call i8* @nish_str_from_u64(i64 -2401053092306725369)
  call void @nish_print(i8* %1)
  %2 = call i8* @nish_str_from_u64(i64 13)
  call void @nish_print(i8* %2)
  %3 = call i8* @nish_str_from_i32(i32 -1)
  call void @nish_print(i8* %3)
  %4 = call i8* @nish_str_from_i32(i32 -4)
  call void @nish_print(i8* %4)
  %5 = call i8* @nish_str_from_i32(i32 2)
  call void @nish_print(i8* %5)
  %6 = zext i32 1 to i64
  %7 = call i8* @nish_str_from_u64(i64 %6)
  call void @nish_print(i8* %7)
  %8 = zext i8 44 to i64
  %9 = call i8* @nish_str_from_u64(i64 %8)
  call void @nish_print(i8* %9)
  %10 = zext i8 2 to i64
  %11 = call i8* @nish_str_from_u64(i64 %10)
  call void @nish_print(i8* %11)
  %12 = zext i16 65535 to i64
  %13 = call i8* @nish_str_from_u64(i64 %12)
  call void @nish_print(i8* %13)
  %14 = call i8* @nish_str_from_i64(i64 15)
  call void @nish_print(i8* %14)
  %15 = call i8* @nish_str_from_i32(i32 305419896)
  call void @nish_print(i8* %15)
  %16 = zext i8 255 to i64
  %17 = call i8* @nish_str_from_u64(i64 %16)
  call void @nish_print(i8* %17)
  call void @runtime(i32 3735928559, i32 305419896, i32 1, i32 16, i8 2, i32 4294967295)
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
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
