declare extern_weak void @nish_panic_overflow(i32 noundef) #2
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #0
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #0

define internal noundef double @bump(double noundef %v) #0 {
entry:
  %x.addr = alloca double, align 8
  store double %v, double* %x.addr, align 8
  %0 = load double, double* %x.addr, align 8
  %1 = fadd double %0, 0x3FF0000000000000
  store double %1, double* %x.addr, align 8
  %2 = load double, double* %x.addr, align 8
  %3 = fsub double %2, 0x3FF0000000000000
  store double %3, double* %x.addr, align 8
  %4 = load double, double* %x.addr, align 8
  %5 = fadd double %4, 0x3FF0000000000000
  store double %5, double* %x.addr, align 8
  %6 = load double, double* %x.addr, align 8
  ret double %6
}

define noundef i32 @test() #1 {
entry:
  %i.addr = alloca i32, align 4
  %a.addr = alloca i32, align 4
  %b.addr = alloca i32, align 4
  %c.addr = alloca i32, align 4
  %d.addr = alloca i32, align 4
  store i32 5, i32* %i.addr, align 4
  %0 = load i32, i32* %i.addr, align 4
  store i32 %0, i32* %a.addr, align 4
  %1 = load i32, i32* %i.addr, align 4
  %2 = add nsw i32 %1, 1
  store i32 %2, i32* %i.addr, align 4
  %3 = load i32, i32* %i.addr, align 4
  %4 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %3, i32 1)
  %5 = extractvalue { i32, i1 } %4, 0
  %6 = extractvalue { i32, i1 } %4, 1
  br i1 %6, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %5, i32* %i.addr, align 4
  %7 = load i32, i32* %i.addr, align 4
  store i32 %7, i32* %b.addr, align 4
  %8 = load i32, i32* %i.addr, align 4
  store i32 %8, i32* %c.addr, align 4
  %9 = load i32, i32* %i.addr, align 4
  %10 = sub nsw i32 %9, 1
  store i32 %10, i32* %i.addr, align 4
  %11 = load i32, i32* %i.addr, align 4
  %12 = sub nsw i32 %11, 1
  store i32 %12, i32* %i.addr, align 4
  %13 = load i32, i32* %i.addr, align 4
  store i32 %13, i32* %d.addr, align 4
  %14 = load i32, i32* %a.addr, align 4
  %15 = mul nsw i32 %14, 1000
  %16 = load i32, i32* %b.addr, align 4
  %17 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %16, i32 100)
  %18 = extractvalue { i32, i1 } %17, 0
  %19 = extractvalue { i32, i1 } %17, 1
  br i1 %19, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %20 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %15, i32 %18)
  %21 = extractvalue { i32, i1 } %20, 0
  %22 = extractvalue { i32, i1 } %20, 1
  br i1 %22, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %23 = load i32, i32* %c.addr, align 4
  %24 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %23, i32 10)
  %25 = extractvalue { i32, i1 } %24, 0
  %26 = extractvalue { i32, i1 } %24, 1
  br i1 %26, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %27 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %21, i32 %25)
  %28 = extractvalue { i32, i1 } %27, 0
  %29 = extractvalue { i32, i1 } %27, 1
  br i1 %29, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  %30 = load i32, i32* %d.addr, align 4
  %31 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %28, i32 %30)
  %32 = extractvalue { i32, i1 } %31, 0
  %33 = extractvalue { i32, i1 } %31, 1
  br i1 %33, label %ovf.fail, label %ovf.ok.5

ovf.ok.5:
  %34 = load i32, i32* %i.addr, align 4
  %35 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %32, i32 %34)
  %36 = extractvalue { i32, i1 } %35, 0
  %37 = extractvalue { i32, i1 } %35, 1
  br i1 %37, label %ovf.fail, label %ovf.ok.6

ovf.ok.6:
  ret i32 %36

ovf.fail:
  %ovf.op = phi i32 [ 0, %entry ], [ 2, %ovf.ok ], [ 0, %ovf.ok.1 ], [ 2, %ovf.ok.2 ], [ 0, %ovf.ok.3 ], [ 0, %ovf.ok.4 ], [ 0, %ovf.ok.5 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind noreturn cold "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
