declare { i32, i1 } @llvm.usub.with.overflow.i32(i32, i32)
declare extern_weak void @nish_panic_overflow(i32 noundef) #2
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #0

define internal noundef i32 @cell(i32 noundef %row, i32 noundef %col) #0 {
entry:
  %0 = mul nsw i32 %row, 8
  %1 = add nsw i32 %0, %col
  ret i32 %1
}

define internal noundef i32 @place(i32 noundef %c.in) #1 {
entry:
  %rec.guard.0 = icmp eq i32 %c.in, 7
  br i1 %rec.guard.0, label %if.then.enter, label %if.end

rec.head:
  %c = phi i32 [ %6, %if.end ]
  %rec.room = phi i32 [ %8, %if.end ]
  %rec.last = phi i32 [ %5, %if.end ]
  %rec.cold = phi i1 [ %9, %if.end ]
  %rec.sum = sub i32 2147483647, %rec.room
  br i1 %rec.cold, label %rec.call, label %rec.body

rec.body:
  %0 = icmp eq i32 %c, 7
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = call i32 @cell(i32 %c, i32 %c)
  %2 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %rec.sum, i32 %1)
  %3 = extractvalue { i32, i1 } %2, 0
  %4 = extractvalue { i32, i1 } %2, 1
  br i1 %4, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %3

if.then.enter:
  %rec.enter.0 = call i32 @cell(i32 %c.in, i32 %c.in)
  %rec.enter.1 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %rec.enter.0)
  %rec.enter.2 = extractvalue { i32, i1 } %rec.enter.1, 0
  %rec.enter.3 = extractvalue { i32, i1 } %rec.enter.1, 1
  br i1 %rec.enter.3, label %ovf.fail, label %ovf.ok.enter

ovf.ok.enter:
  ret i32 %rec.enter.2

if.end:
  %c.loop = phi i32 [ %c.in, %entry ], [ %c, %rec.body ]
  %rec.room.loop = phi i32 [ 2147483647, %entry ], [ %rec.room, %rec.body ]
  %5 = mul nsw i32 %c.loop, %c.loop
  %6 = add nsw i32 %c.loop, 1
  %7 = call { i32, i1 } @llvm.usub.with.overflow.i32(i32 %rec.room.loop, i32 %5)
  %8 = extractvalue { i32, i1 } %7, 0
  %9 = extractvalue { i32, i1 } %7, 1
  br label %rec.head

rec.call:
  %rec.spent = add i32 %rec.last, %rec.room
  %rec.prev = sub i32 2147483647, %rec.spent
  %10 = call i32 @place(i32 %c)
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

define noundef i32 @test() #1 {
entry:
  %0 = call i32 @place(i32 0)
  %1 = call i32 @cell(i32 3, i32 4)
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

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind noreturn cold "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
