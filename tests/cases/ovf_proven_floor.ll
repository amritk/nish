declare { i32, i1 } @llvm.usub.with.overflow.i32(i32, i32)
declare extern_weak void @nish_panic_overflow(i32 noundef) #2
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #1

define internal noundef i32 @fib(i32 noundef %n.in) #0 {
entry:
  %rec.guard.0 = icmp slt i32 %n.in, 2
  br i1 %rec.guard.0, label %if.then.enter, label %if.end

rec.head:
  %n = phi i32 [ %6, %if.end ]
  %rec.room = phi i32 [ %8, %if.end ]
  %rec.last = phi i32 [ %5, %if.end ]
  %rec.cold = phi i1 [ %9, %if.end ]
  %rec.sum = sub i32 2147483647, %rec.room
  br i1 %rec.cold, label %rec.call, label %rec.body

rec.body:
  %0 = icmp slt i32 %n, 2
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %rec.sum, i32 %n)
  %2 = extractvalue { i32, i1 } %1, 0
  %3 = extractvalue { i32, i1 } %1, 1
  br i1 %3, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %2

if.then.enter:
  %rec.enter.0 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %n.in)
  %rec.enter.1 = extractvalue { i32, i1 } %rec.enter.0, 0
  %rec.enter.2 = extractvalue { i32, i1 } %rec.enter.0, 1
  br i1 %rec.enter.2, label %ovf.fail, label %ovf.ok.enter

ovf.ok.enter:
  ret i32 %rec.enter.1

if.end:
  %n.loop = phi i32 [ %n.in, %entry ], [ %n, %rec.body ]
  %rec.room.loop = phi i32 [ 2147483647, %entry ], [ %rec.room, %rec.body ]
  %4 = sub nsw i32 %n.loop, 1
  %5 = call i32 @fib(i32 %4)
  %6 = sub nsw i32 %n.loop, 2
  %7 = call { i32, i1 } @llvm.usub.with.overflow.i32(i32 %rec.room.loop, i32 %5)
  %8 = extractvalue { i32, i1 } %7, 0
  %9 = extractvalue { i32, i1 } %7, 1
  br label %rec.head

rec.call:
  %rec.spent = add i32 %rec.last, %rec.room
  %rec.prev = sub i32 2147483647, %rec.spent
  %10 = call i32 @fib(i32 %n)
  %11 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %rec.last, i32 %10)
  %12 = extractvalue { i32, i1 } %11, 0
  %13 = extractvalue { i32, i1 } %11, 1
  br i1 %13, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %14 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %rec.prev, i32 %12)
  %15 = extractvalue { i32, i1 } %14, 0
  %16 = extractvalue { i32, i1 } %14, 1
  br i1 %16, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  ret i32 %15

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @countDown(i32 noundef %n) #1 {
entry:
  %steps.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  store i32 0, i32* %steps.addr, align 4
  store i32 %n, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp sgt i32 %0, 0
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = load i32, i32* %steps.addr, align 4
  %3 = load i32, i32* %i.addr, align 4
  %4 = xor i32 %2, %3
  store i32 %4, i32* %steps.addr, align 4
  br label %for.inc

for.inc:
  %5 = load i32, i32* %i.addr, align 4
  %6 = sub nsw i32 %5, 1
  store i32 %6, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %7 = load i32, i32* %steps.addr, align 4
  ret i32 %7
}

define noundef i32 @test() #0 {
entry:
  %0 = call i32 @fib(i32 10)
  %1 = call i32 @countDown(i32 5)
  %2 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %0, i32 %1)
  %3 = extractvalue { i32, i1 } %2, 0
  %4 = extractvalue { i32, i1 } %2, 1
  br i1 %4, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %3

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #2 = { nounwind noreturn cold "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
