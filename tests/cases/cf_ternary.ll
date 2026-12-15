define internal noundef i32 @max(i32 noundef %a, i32 noundef %b) #0 {
entry:
  %0 = icmp sgt i32 %a, %b
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %1 = phi i32 [ %a, %cond.true ], [ %b, %cond.false ]
  ret i32 %1
}

define internal noundef i32 @sign(i32 noundef %x) #0 {
entry:
  %0 = icmp slt i32 %x, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %1 = icmp sgt i32 %x, 0
  br i1 %1, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %2 = phi i32 [ 1, %cond.true.1 ], [ 0, %cond.false.1 ]
  br label %cond.end

cond.end:
  %3 = phi i32 [ -1, %cond.true ], [ %2, %cond.end.1 ]
  ret i32 %3
}

define noundef i32 @test() #0 {
entry:
  %0 = call i32 @max(i32 3, i32 8)
  %1 = mul nsw i32 %0, 10
  %2 = call i32 @sign(i32 -5)
  %3 = add nsw i32 %1, %2
  %4 = call i32 @sign(i32 0)
  %5 = add nsw i32 %3, %4
  %6 = call i32 @sign(i32 9)
  %7 = mul nsw i32 %6, 2
  %8 = add nsw i32 %5, %7
  ret i32 %8
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
