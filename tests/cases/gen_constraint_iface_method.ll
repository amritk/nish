%struct.Counter = type {}
%struct.Tally = type { i32 }

declare extern_weak void @nish_panic_overflow(i32 noundef) #2
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #3

define internal void @Tally.constructor(%struct.Tally* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %start) #0 {
entry:
  %0 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 0
  store i32 %start, i32* %0, align 4
  ret void
}

define internal noundef i32 @Tally.bump(%struct.Tally* noundef nonnull align 8 dereferenceable(4) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  %2 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1, i32 1)
  %3 = extractvalue { i32, i1 } %2, 0
  %4 = extractvalue { i32, i1 } %2, 1
  br i1 %4, label %ovf.fail, label %ovf.ok

ovf.ok:
  %5 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 0
  store i32 %3, i32* %5, align 4
  %6 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 0
  %7 = load i32, i32* %6, align 4
  ret i32 %7

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @test() #1 {
entry:
  %Tally.obj = alloca %struct.Tally, align 8
  call void @Tally.constructor(%struct.Tally* %Tally.obj, i32 40)
  %0 = call i32 @twice$$Tally(%struct.Tally* %Tally.obj)
  ret i32 %0
}

define internal noundef i32 @twice$$Tally(%struct.Tally* noundef nonnull align 8 dereferenceable(4) nocapture %c) #1 {
entry:
  %0 = call i32 @Tally.bump(%struct.Tally* %c)
  %1 = call i32 @Tally.bump(%struct.Tally* %c)
  ret i32 %1
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
