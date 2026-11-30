@.str.0 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"pick: mode is 0 or 1\00" }, align 8

declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #1

define internal noundef i32 @pick(i32 noundef %mode) #0 {
entry:
  %0 = icmp eq i32 %mode, 0
  br i1 %0, label %if.then, label %if.end

if.then:
  ret i32 10

if.end:
  %1 = icmp eq i32 %mode, 1
  br i1 %1, label %if.then.1, label %if.end.1

if.then.1:
  ret i32 20

if.end.1:
  call void @nish_panic(i8* bitcast ({ i64, [21 x i8] }* @.str.0 to i8*))
  unreachable
}

define noundef i32 @test() #0 {
entry:
  %0 = call i32 @pick(i32 0)
  %1 = call i32 @pick(i32 1)
  %2 = add nsw i32 %0, %1
  ret i32 %2
}

define noundef i32 @wrong() #0 {
entry:
  %0 = tail call i32 @pick(i32 2)
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind noreturn cold "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
