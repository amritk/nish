%struct.Unrelated = type { i32 }
%struct.Settings = type { i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #3 {
entry:
  %size.p7 = add i64 %size, 7
  %size.aligned = and i64 %size.p7, -8
  %off.ptr = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %off = load i64, i64* %off.ptr, align 8
  %new.off = add i64 %off, %size.aligned
  %cap.ptr = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 2
  %cap = load i64, i64* %cap.ptr, align 8
  %fits = icmp ule i64 %new.off, %cap
  br i1 %fits, label %fast, label %slow

fast:
  store i64 %new.off, i64* %off.ptr, align 8
  %buf.ptr = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %buf = load i8*, i8** %buf.ptr, align 8
  %obj = getelementptr inbounds i8, i8* %buf, i64 %off
  ret i8* %obj

slow:
  %grown = call i8* @nish_arena_grow(i64 %size.aligned)
  ret i8* %grown
}

define void @Unrelated.constructor(%struct.Unrelated* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %only) #0 {
entry:
  %0 = getelementptr inbounds %struct.Unrelated, %struct.Unrelated* %this, i32 0, i32 0
  store i32 %only, i32* %0, align 4, !tbaa !4
  ret void
}

define noundef i32 @Unrelated.read(%struct.Unrelated* noundef nonnull readonly align 8 dereferenceable(4) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.Unrelated, %struct.Unrelated* %this, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !4
  ret i32 %1
}

define noundef nonnull align 8 dereferenceable(80) %struct.Settings* @settings() #0 {
entry:
  %made.addr = alloca %struct.Settings*, align 8
  %Unrelated.obj = alloca %struct.Unrelated, align 8
  %0 = call i8* @nish_alloc_struct(i64 80)
  %1 = bitcast i8* %0 to %struct.Settings*
  %2 = getelementptr inbounds %struct.Settings, %struct.Settings* %1, i32 0, i32 0
  store i32 13, i32* %2, align 4, !tbaa !6
  %3 = getelementptr inbounds %struct.Settings, %struct.Settings* %1, i32 0, i32 1
  store i32 14, i32* %3, align 4, !tbaa !7
  %4 = getelementptr inbounds %struct.Settings, %struct.Settings* %1, i32 0, i32 2
  store i32 15, i32* %4, align 4, !tbaa !8
  %5 = getelementptr inbounds %struct.Settings, %struct.Settings* %1, i32 0, i32 3
  store i32 16, i32* %5, align 4, !tbaa !9
  %6 = getelementptr inbounds %struct.Settings, %struct.Settings* %1, i32 0, i32 4
  store i32 17, i32* %6, align 4, !tbaa !10
  %7 = getelementptr inbounds %struct.Settings, %struct.Settings* %1, i32 0, i32 5
  store i32 18, i32* %7, align 4, !tbaa !11
  %8 = getelementptr inbounds %struct.Settings, %struct.Settings* %1, i32 0, i32 6
  store i32 19, i32* %8, align 4, !tbaa !12
  %9 = getelementptr inbounds %struct.Settings, %struct.Settings* %1, i32 0, i32 7
  store i32 20, i32* %9, align 4, !tbaa !13
  %10 = getelementptr inbounds %struct.Settings, %struct.Settings* %1, i32 0, i32 8
  store i32 21, i32* %10, align 4, !tbaa !14
  %11 = getelementptr inbounds %struct.Settings, %struct.Settings* %1, i32 0, i32 9
  store i32 22, i32* %11, align 4, !tbaa !15
  %12 = getelementptr inbounds %struct.Settings, %struct.Settings* %1, i32 0, i32 10
  store i32 23, i32* %12, align 4, !tbaa !16
  %13 = getelementptr inbounds %struct.Settings, %struct.Settings* %1, i32 0, i32 11
  store i32 24, i32* %13, align 4, !tbaa !17
  %14 = getelementptr inbounds %struct.Settings, %struct.Settings* %1, i32 0, i32 12
  store i32 25, i32* %14, align 4, !tbaa !18
  %15 = getelementptr inbounds %struct.Settings, %struct.Settings* %1, i32 0, i32 13
  store i32 26, i32* %15, align 4, !tbaa !19
  %16 = getelementptr inbounds %struct.Settings, %struct.Settings* %1, i32 0, i32 14
  store i32 27, i32* %16, align 4, !tbaa !20
  %17 = getelementptr inbounds %struct.Settings, %struct.Settings* %1, i32 0, i32 15
  store i32 28, i32* %17, align 4, !tbaa !21
  %18 = getelementptr inbounds %struct.Settings, %struct.Settings* %1, i32 0, i32 16
  store i32 29, i32* %18, align 4, !tbaa !22
  %19 = getelementptr inbounds %struct.Settings, %struct.Settings* %1, i32 0, i32 17
  store i32 30, i32* %19, align 4, !tbaa !23
  %20 = getelementptr inbounds %struct.Settings, %struct.Settings* %1, i32 0, i32 18
  store i32 31, i32* %20, align 4, !tbaa !24
  %21 = getelementptr inbounds %struct.Settings, %struct.Settings* %1, i32 0, i32 19
  store i32 32, i32* %21, align 4, !tbaa !25
  store %struct.Settings* %1, %struct.Settings** %made.addr, align 8
  call void @Unrelated.constructor(%struct.Unrelated* %Unrelated.obj, i32 20)
  %22 = call i32 @Unrelated.read(%struct.Unrelated* %Unrelated.obj)
  %23 = icmp eq i32 %22, 20
  br i1 %23, label %if.then, label %if.end

if.then:
  %24 = load %struct.Settings*, %struct.Settings** %made.addr, align 8
  %25 = getelementptr inbounds %struct.Settings, %struct.Settings* %24, i32 0, i32 0
  store i32 21, i32* %25, align 4, !tbaa !6
  br label %if.end

if.end:
  %26 = load %struct.Settings*, %struct.Settings** %made.addr, align 8
  ret %struct.Settings* %26
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!26, !27, !28, !29, !30}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"Unrelated", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"Settings", !2, i64 0, !2, i64 4, !2, i64 8, !2, i64 12, !2, i64 16, !2, i64 20, !2, i64 24, !2, i64 28, !2, i64 32, !2, i64 36, !2, i64 40, !2, i64 44, !2, i64 48, !2, i64 52, !2, i64 56, !2, i64 60, !2, i64 64, !2, i64 68, !2, i64 72, !2, i64 76}
!6 = !{!5, !2, i64 0}
!7 = !{!5, !2, i64 4}
!8 = !{!5, !2, i64 8}
!9 = !{!5, !2, i64 12}
!10 = !{!5, !2, i64 16}
!11 = !{!5, !2, i64 20}
!12 = !{!5, !2, i64 24}
!13 = !{!5, !2, i64 28}
!14 = !{!5, !2, i64 32}
!15 = !{!5, !2, i64 36}
!16 = !{!5, !2, i64 40}
!17 = !{!5, !2, i64 44}
!18 = !{!5, !2, i64 48}
!19 = !{!5, !2, i64 52}
!20 = !{!5, !2, i64 56}
!21 = !{!5, !2, i64 60}
!22 = !{!5, !2, i64 64}
!23 = !{!5, !2, i64 68}
!24 = !{!5, !2, i64 72}
!25 = !{!5, !2, i64 76}
!26 = !{i32 8, !"cf-protection-branch", i32 1}
!27 = !{i32 8, !"cf-protection-return", i32 1}
!28 = !{i32 8, !"branch-target-enforcement", i32 1}
!29 = !{i32 8, !"sign-return-address", i32 1}
!30 = !{i32 4, !"probe-stack", !"inline-asm"}
