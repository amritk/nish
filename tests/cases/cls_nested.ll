%struct.Point = type { i32, i32 }
%struct.Segment = type { %struct.Point*, %struct.Point*, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"diag\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #5

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #6 {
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

define internal void @Point.constructor(%struct.Point* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i32 noundef %x, i32 noundef %y) #0 {
entry:
  %0 = getelementptr inbounds %struct.Point, %struct.Point* %this, i32 0, i32 0
  store i32 %x, i32* %0, align 4, !tbaa !4
  %1 = getelementptr inbounds %struct.Point, %struct.Point* %this, i32 0, i32 1
  store i32 %y, i32* %1, align 4, !tbaa !5
  ret void
}

define internal void @Segment.constructor(%struct.Segment* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, %struct.Point* noundef nonnull align 8 dereferenceable(8) %from, %struct.Point* noundef nonnull align 8 dereferenceable(8) %to, i8* noundef nonnull noalias readonly align 8 %label) #0 {
entry:
  %0 = getelementptr inbounds %struct.Segment, %struct.Segment* %this, i32 0, i32 0
  store %struct.Point* %from, %struct.Point** %0, align 8, !tbaa !8
  %1 = getelementptr inbounds %struct.Segment, %struct.Segment* %this, i32 0, i32 1
  store %struct.Point* %to, %struct.Point** %1, align 8, !tbaa !9
  %2 = getelementptr inbounds %struct.Segment, %struct.Segment* %this, i32 0, i32 2
  store i8* %label, i8** %2, align 8, !tbaa !10
  ret void
}

define internal noundef i32 @Segment.dx(%struct.Segment* noundef nonnull readonly align 8 dereferenceable(24) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.Segment, %struct.Segment* %this, i32 0, i32 1
  %1 = load %struct.Point*, %struct.Point** %0, align 8, !tbaa !9
  %2 = getelementptr inbounds %struct.Point, %struct.Point* %1, i32 0, i32 0
  %3 = load i32, i32* %2, align 4, !tbaa !4
  %4 = getelementptr inbounds %struct.Segment, %struct.Segment* %this, i32 0, i32 0
  %5 = load %struct.Point*, %struct.Point** %4, align 8, !tbaa !8
  %6 = getelementptr inbounds %struct.Point, %struct.Point* %5, i32 0, i32 0
  %7 = load i32, i32* %6, align 4, !tbaa !4
  %8 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %3, i32 %7)
  %9 = extractvalue { i32, i1 } %8, 0
  %10 = extractvalue { i32, i1 } %8, 1
  br i1 %10, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %9

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Point* @endpoint(%struct.Segment* noundef nonnull readonly align 8 dereferenceable(24) nocapture %s) #2 {
entry:
  %0 = getelementptr inbounds %struct.Segment, %struct.Segment* %s, i32 0, i32 1
  %1 = load %struct.Point*, %struct.Point** %0, align 8, !tbaa !9
  ret %struct.Point* %1
}

define noundef i32 @nish_main() #1 {
entry:
  %s.addr = alloca %struct.Segment*, align 8
  %Segment.obj = alloca %struct.Segment, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 8)
  %1 = bitcast i8* %0 to %struct.Point*
  call void @Point.constructor(%struct.Point* %1, i32 1, i32 2)
  %2 = call i8* @nish_alloc_struct(i64 8)
  %3 = bitcast i8* %2 to %struct.Point*
  call void @Point.constructor(%struct.Point* %3, i32 11, i32 22)
  call void @Segment.constructor(%struct.Segment* %Segment.obj, %struct.Point* %1, %struct.Point* %3, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*))
  store %struct.Segment* %Segment.obj, %struct.Segment** %s.addr, align 8
  %4 = load %struct.Segment*, %struct.Segment** %s.addr, align 8
  %5 = call i32 @Segment.dx(%struct.Segment* %4)
  %6 = call i8* @nish_str_from_i32(i32 %5)
  call void @nish_print(i8* %6)
  %7 = load %struct.Segment*, %struct.Segment** %s.addr, align 8
  %8 = call %struct.Point* @endpoint(%struct.Segment* %7)
  %9 = getelementptr inbounds %struct.Point, %struct.Point* %8, i32 0, i32 1
  %10 = load i32, i32* %9, align 4, !tbaa !5
  %11 = call i8* @nish_str_from_i32(i32 %10)
  call void @nish_print(i8* %11)
  %12 = load %struct.Segment*, %struct.Segment** %s.addr, align 8
  %13 = getelementptr inbounds %struct.Segment, %struct.Segment* %12, i32 0, i32 0
  %14 = load %struct.Point*, %struct.Point** %13, align 8, !tbaa !8
  %15 = getelementptr inbounds %struct.Point, %struct.Point* %14, i32 0, i32 0
  store i32 100, i32* %15, align 4, !tbaa !4
  %16 = load %struct.Segment*, %struct.Segment** %s.addr, align 8
  %17 = getelementptr inbounds %struct.Segment, %struct.Segment* %16, i32 0, i32 0
  %18 = load %struct.Point*, %struct.Point** %17, align 8, !tbaa !8
  %19 = getelementptr inbounds %struct.Point, %struct.Point* %18, i32 0, i32 0
  %20 = load i32, i32* %19, align 4, !tbaa !4
  %21 = call i8* @nish_str_from_i32(i32 %20)
  call void @nish_print(i8* %21)
  %22 = load %struct.Segment*, %struct.Segment** %s.addr, align 8
  %23 = getelementptr inbounds %struct.Segment, %struct.Segment* %22, i32 0, i32 2
  %24 = load i8*, i8** %23, align 8, !tbaa !10
  call void @nish_print(i8* %24)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!11, !12, !13, !14, !15}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"Point", !2, i64 0, !2, i64 4}
!4 = !{!3, !2, i64 0}
!5 = !{!3, !2, i64 4}
!6 = !{!"ptr", !1, i64 0}
!7 = !{!"Segment", !6, i64 0, !6, i64 8, !6, i64 16}
!8 = !{!7, !6, i64 0}
!9 = !{!7, !6, i64 8}
!10 = !{!7, !6, i64 16}
!11 = !{i32 8, !"cf-protection-branch", i32 1}
!12 = !{i32 8, !"cf-protection-return", i32 1}
!13 = !{i32 8, !"branch-target-enforcement", i32 1}
!14 = !{i32 8, !"sign-return-address", i32 1}
!15 = !{i32 4, !"probe-stack", !"inline-asm"}
