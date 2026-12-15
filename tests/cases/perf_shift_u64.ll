define noundef i32 @test() #0 {
entry:
  %one.addr = alloca i64, align 8
  %shifted.addr = alloca i64, align 8
  store i64 1, i64* %one.addr, align 8
  %0 = load i64, i64* %one.addr, align 8
  %1 = and i64 -9223372036854775745, 63
  %2 = shl i64 %0, %1
  store i64 %2, i64* %shifted.addr, align 8
  %3 = load i64, i64* %shifted.addr, align 8
  %4 = lshr i64 %3, 62
  %5 = trunc i64 %4 to i32
  ret i32 %5
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
