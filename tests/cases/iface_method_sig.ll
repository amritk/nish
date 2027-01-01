%struct.Shape = type { i32 }
%struct.Square = type { i32, i32 }
%struct.Strip = type { i32, i32 }

declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #4

define internal void @Square.constructor(%struct.Square* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i32 noundef %side) #0 {
entry:
  %0 = getelementptr inbounds %struct.Square, %struct.Square* %this, i32 0, i32 0
  store i32 4, i32* %0, align 4
  %1 = getelementptr inbounds %struct.Square, %struct.Square* %this, i32 0, i32 1
  store i32 %side, i32* %1, align 4
  ret void
}

define internal noundef i32 @Square.area(%struct.Square* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.Square, %struct.Square* %this, i32 0, i32 1
  %1 = load i32, i32* %0, align 4
  %2 = getelementptr inbounds %struct.Square, %struct.Square* %this, i32 0, i32 1
  %3 = load i32, i32* %2, align 4
  %4 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %1, i32 %3)
  %5 = extractvalue { i32, i1 } %4, 0
  %6 = extractvalue { i32, i1 } %4, 1
  br i1 %6, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %5

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define internal noundef i32 @Square.scale(%struct.Square* noundef nonnull align 8 dereferenceable(8) nocapture %this, i32 noundef %by) #1 {
entry:
  %0 = getelementptr inbounds %struct.Square, %struct.Square* %this, i32 0, i32 1
  %1 = load i32, i32* %0, align 4
  %2 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %1, i32 %by)
  %3 = extractvalue { i32, i1 } %2, 0
  %4 = extractvalue { i32, i1 } %2, 1
  br i1 %4, label %ovf.fail, label %ovf.ok

ovf.ok:
  %5 = getelementptr inbounds %struct.Square, %struct.Square* %this, i32 0, i32 1
  store i32 %3, i32* %5, align 4
  %6 = getelementptr inbounds %struct.Square, %struct.Square* %this, i32 0, i32 1
  %7 = load i32, i32* %6, align 4
  ret i32 %7

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define internal void @Strip.constructor(%struct.Strip* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i32 noundef %long) #0 {
entry:
  %0 = getelementptr inbounds %struct.Strip, %struct.Strip* %this, i32 0, i32 0
  store i32 2, i32* %0, align 4
  %1 = getelementptr inbounds %struct.Strip, %struct.Strip* %this, i32 0, i32 1
  store i32 %long, i32* %1, align 4
  ret void
}

define internal noundef i32 @Strip.area(%struct.Strip* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this) #2 {
entry:
  %0 = getelementptr inbounds %struct.Strip, %struct.Strip* %this, i32 0, i32 1
  %1 = load i32, i32* %0, align 4
  ret i32 %1
}

define internal noundef i32 @Strip.scale(%struct.Strip* noundef nonnull align 8 dereferenceable(8) nocapture %this, i32 noundef %by) #1 {
entry:
  %0 = getelementptr inbounds %struct.Strip, %struct.Strip* %this, i32 0, i32 1
  %1 = load i32, i32* %0, align 4
  %2 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1, i32 %by)
  %3 = extractvalue { i32, i1 } %2, 0
  %4 = extractvalue { i32, i1 } %2, 1
  br i1 %4, label %ovf.fail, label %ovf.ok

ovf.ok:
  %5 = getelementptr inbounds %struct.Strip, %struct.Strip* %this, i32 0, i32 1
  store i32 %3, i32* %5, align 4
  %6 = getelementptr inbounds %struct.Strip, %struct.Strip* %this, i32 0, i32 1
  %7 = load i32, i32* %6, align 4
  ret i32 %7

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @test() #1 {
entry:
  %Square.obj = alloca %struct.Square, align 8
  %Strip.obj = alloca %struct.Strip, align 8
  call void @Square.constructor(%struct.Square* %Square.obj, i32 3)
  %0 = call i32 @total$$Square(%struct.Square* %Square.obj, i32 2)
  %1 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %0, i32 100)
  %2 = extractvalue { i32, i1 } %1, 0
  %3 = extractvalue { i32, i1 } %1, 1
  br i1 %3, label %ovf.fail, label %ovf.ok

ovf.ok:
  call void @Strip.constructor(%struct.Strip* %Strip.obj, i32 5)
  %4 = call i32 @total$$Strip(%struct.Strip* %Strip.obj, i32 1)
  %5 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %2, i32 %4)
  %6 = extractvalue { i32, i1 } %5, 0
  %7 = extractvalue { i32, i1 } %5, 1
  br i1 %7, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  ret i32 %6

ovf.fail:
  %ovf.op = phi i32 [ 2, %entry ], [ 0, %ovf.ok ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal noundef i32 @total$$Square(%struct.Square* noundef nonnull align 8 dereferenceable(8) nocapture %s, i32 noundef %by) #1 {
entry:
  %0 = call i32 @Square.scale(%struct.Square* %s, i32 %by)
  %1 = call i32 @Square.area(%struct.Square* %s)
  %2 = getelementptr inbounds %struct.Square, %struct.Square* %s, i32 0, i32 0
  %3 = load i32, i32* %2, align 4
  %4 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1, i32 %3)
  %5 = extractvalue { i32, i1 } %4, 0
  %6 = extractvalue { i32, i1 } %4, 1
  br i1 %6, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %5

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @total$$Strip(%struct.Strip* noundef nonnull align 8 dereferenceable(8) nocapture %s, i32 noundef %by) #1 {
entry:
  %0 = call i32 @Strip.scale(%struct.Strip* %s, i32 %by)
  %1 = call i32 @Strip.area(%struct.Strip* %s)
  %2 = getelementptr inbounds %struct.Strip, %struct.Strip* %s, i32 0, i32 0
  %3 = load i32, i32* %2, align 4
  %4 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1, i32 %3)
  %5 = extractvalue { i32, i1 } %4, 0
  %6 = extractvalue { i32, i1 } %4, 1
  br i1 %6, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %5

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
