%struct.Box = type { i32 }
%struct.Container$i32 = type {}

define internal void @Box.constructor(%struct.Box* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %value) #0 {
entry:
  %0 = getelementptr inbounds %struct.Box, %struct.Box* %this, i32 0, i32 0
  store i32 %value, i32* %0, align 4
  ret void
}

define internal noundef i32 @Box.get(%struct.Box* noundef nonnull readonly align 8 dereferenceable(4) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.Box, %struct.Box* %this, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  ret i32 %1
}

define noundef i32 @test() #0 {
entry:
  %Box.obj = alloca %struct.Box, align 8
  call void @Box.constructor(%struct.Box* %Box.obj, i32 42)
  %0 = call i32 @read$$Box(%struct.Box* %Box.obj)
  ret i32 %0
}

define internal noundef i32 @read$$Box(%struct.Box* noundef nonnull readonly align 8 dereferenceable(4) nocapture %c) #1 {
entry:
  %0 = call i32 @Box.get(%struct.Box* %c)
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
