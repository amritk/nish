define internal noundef i32 @bcryptRangeMask(i32 noundef %c, i32 noundef %lo, i32 noundef %hi) #0 {
entry:
  %d.addr = alloca i32, align 4
  %0 = and i32 %c, 65535
  store i32 %0, i32* %d.addr, align 4
  %1 = sub nsw i32 %lo, 1
  %2 = load i32, i32* %d.addr, align 4
  %3 = sub nsw i32 %1, %2
  %4 = load i32, i32* %d.addr, align 4
  %5 = sub nsw i32 %4, %hi
  %6 = sub nsw i32 %5, 1
  %7 = and i32 %3, %6
  %8 = ashr i32 %7, 31
  %9 = call i32 asm "", "=r,0"(i32 %8) readnone nounwind
  %10 = and i32 4294967295, %9
  %11 = xor i32 %9, -1
  %12 = and i32 0, %11
  %13 = or i32 %10, %12
  ret i32 %13
}

define noundef i8 @bcryptCharOf(i32 noundef %v) #0 {
entry:
  %s.addr = alloca i32, align 4
  %0 = and i32 %v, 63
  store i32 %0, i32* %s.addr, align 4
  %1 = load i32, i32* %s.addr, align 4
  %2 = add nsw i32 %1, 46
  %3 = load i32, i32* %s.addr, align 4
  %4 = call i32 @bcryptRangeMask(i32 %3, i32 2, i32 63)
  %5 = and i32 %4, 17
  %6 = add nsw i32 %2, %5
  %7 = load i32, i32* %s.addr, align 4
  %8 = call i32 @bcryptRangeMask(i32 %7, i32 28, i32 63)
  %9 = and i32 %8, 6
  %10 = add nsw i32 %6, %9
  %11 = load i32, i32* %s.addr, align 4
  %12 = call i32 @bcryptRangeMask(i32 %11, i32 54, i32 63)
  %13 = and i32 %12, 75
  %14 = sub nsw i32 %10, %13
  %15 = trunc i32 %14 to i8
  ret i8 %15
}

define internal noundef i32 @bcryptSextetOf(i32 noundef %c) #0 {
entry:
  %punct.addr = alloca i32, align 4
  %upper.addr = alloca i32, align 4
  %lower.addr = alloca i32, align 4
  %digit.addr = alloca i32, align 4
  %value.addr = alloca i32, align 4
  %0 = call i32 @bcryptRangeMask(i32 %c, i32 46, i32 47)
  store i32 %0, i32* %punct.addr, align 4
  %1 = call i32 @bcryptRangeMask(i32 %c, i32 65, i32 90)
  store i32 %1, i32* %upper.addr, align 4
  %2 = call i32 @bcryptRangeMask(i32 %c, i32 97, i32 122)
  store i32 %2, i32* %lower.addr, align 4
  %3 = call i32 @bcryptRangeMask(i32 %c, i32 48, i32 57)
  store i32 %3, i32* %digit.addr, align 4
  %4 = load i32, i32* %punct.addr, align 4
  %5 = sub nsw i32 %c, 46
  %6 = and i32 %4, %5
  %7 = load i32, i32* %upper.addr, align 4
  %8 = sub nsw i32 %c, 63
  %9 = and i32 %7, %8
  %10 = or i32 %6, %9
  %11 = load i32, i32* %lower.addr, align 4
  %12 = sub nsw i32 %c, 69
  %13 = and i32 %11, %12
  %14 = or i32 %10, %13
  %15 = load i32, i32* %digit.addr, align 4
  %16 = add nsw i32 %c, 6
  %17 = and i32 %15, %16
  %18 = or i32 %14, %17
  store i32 %18, i32* %value.addr, align 4
  %19 = load i32, i32* %value.addr, align 4
  %20 = load i32, i32* %punct.addr, align 4
  %21 = load i32, i32* %upper.addr, align 4
  %22 = or i32 %20, %21
  %23 = load i32, i32* %lower.addr, align 4
  %24 = or i32 %22, %23
  %25 = load i32, i32* %digit.addr, align 4
  %26 = or i32 %24, %25
  %27 = xor i32 %26, -1
  %28 = or i32 %19, %27
  ret i32 %28
}

define noundef i32 @bcryptSextet(i16 noundef %c) #0 {
entry:
  %0 = zext i16 %c to i32
  %1 = tail call i32 @bcryptSextetOf(i32 %0)
  ret i32 %1
}

define noundef i32 @bcryptNextPosition(i32 noundef %p, i32 noundef %c) #0 {
entry:
  %q.addr = alloca i32, align 4
  %0 = and i32 %p, 127
  store i32 %0, i32* %q.addr, align 4
  %1 = xor i32 %c, 0
  %2 = sub i32 0, %1
  %3 = or i32 %1, %2
  %4 = lshr i32 %3, 31
  %5 = sub i32 %4, 1
  %6 = call i32 asm "", "=r,0"(i32 %5) readnone nounwind
  %7 = load i32, i32* %q.addr, align 4
  %8 = add nsw i32 %7, 1
  %9 = call i32 asm "", "=r,0"(i32 %6) readnone nounwind
  %10 = and i32 0, %9
  %11 = xor i32 %9, -1
  %12 = and i32 %8, %11
  %13 = or i32 %10, %12
  ret i32 %13
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
