%struct.Leaf = type { i32 }
%struct.Tree = type { %struct.Leaf*, %struct.Box$i32*, %struct.nish_array* }
%struct.Box$i32 = type { i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #5 {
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

define internal void @Leaf.constructor(%struct.Leaf* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %value) #0 {
entry:
  %0 = getelementptr inbounds %struct.Leaf, %struct.Leaf* %this, i32 0, i32 0
  store i32 %value, i32* %0, align 4, !tbaa !4
  ret void
}

define internal void @Box$i32.constructor(%struct.Box$i32* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %value) #0 {
entry:
  %0 = getelementptr inbounds %struct.Box$i32, %struct.Box$i32* %this, i32 0, i32 0
  store i32 %value, i32* %0, align 4, !tbaa !6
  ret void
}

define void @Tree.constructor(%struct.Tree* noundef nonnull noalias align 8 dereferenceable(24) %this) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 4)
  %1 = bitcast i8* %0 to %struct.Leaf*
  call void @Leaf.constructor(%struct.Leaf* %1, i32 3)
  %2 = getelementptr inbounds %struct.Tree, %struct.Tree* %this, i32 0, i32 0
  store %struct.Leaf* %1, %struct.Leaf** %2, align 8, !tbaa !9
  %3 = call i8* @nish_alloc_struct(i64 4)
  %4 = bitcast i8* %3 to %struct.Box$i32*
  call void @Box$i32.constructor(%struct.Box$i32* %4, i32 1)
  %5 = getelementptr inbounds %struct.Tree, %struct.Tree* %this, i32 0, i32 1
  store %struct.Box$i32* %4, %struct.Box$i32** %5, align 8, !tbaa !10
  %6 = call i8* @nish_alloc_struct(i64 24)
  %7 = bitcast i8* %6 to %struct.nish_array*
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  store i64 1, i64* %8, align 8, !alias.scope !14, !noalias !15, !tbaa !19
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  store i64 1, i64* %9, align 8, !alias.scope !14, !noalias !15, !tbaa !20
  %10 = call i8* @nish_alloc_struct(i64 4)
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  store i8* %10, i8** %11, align 8, !alias.scope !14, !noalias !15, !tbaa !21
  %12 = bitcast i8* %10 to i32*
  %13 = getelementptr inbounds i32, i32* %12, i64 0
  store i32 1, i32* %13, align 4, !alias.scope !15, !noalias !14, !tbaa !23
  %14 = getelementptr inbounds %struct.Tree, %struct.Tree* %this, i32 0, i32 2
  store %struct.nish_array* %7, %struct.nish_array** %14, align 8, !tbaa !24
  ret void
}

define noundef i32 @nish_main() #1 {
entry:
  %t.addr = alloca %struct.Tree*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.Tree*
  call void @Tree.constructor(%struct.Tree* %1)
  store %struct.Tree* %1, %struct.Tree** %t.addr, align 8
  %2 = load %struct.Tree*, %struct.Tree** %t.addr, align 8
  %3 = getelementptr inbounds %struct.Tree, %struct.Tree* %2, i32 0, i32 0
  %4 = load %struct.Leaf*, %struct.Leaf** %3, align 8, !tbaa !9
  %5 = getelementptr inbounds %struct.Leaf, %struct.Leaf* %4, i32 0, i32 0
  %6 = load i32, i32* %5, align 4, !tbaa !4
  %7 = load %struct.Tree*, %struct.Tree** %t.addr, align 8
  %8 = getelementptr inbounds %struct.Tree, %struct.Tree* %7, i32 0, i32 1
  %9 = load %struct.Box$i32*, %struct.Box$i32** %8, align 8, !tbaa !10
  %10 = getelementptr inbounds %struct.Box$i32, %struct.Box$i32* %9, i32 0, i32 0
  %11 = load i32, i32* %10, align 4, !tbaa !6
  %12 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %6, i32 %11)
  %13 = extractvalue { i32, i1 } %12, 0
  %14 = extractvalue { i32, i1 } %12, 1
  br i1 %14, label %ovf.fail, label %ovf.ok

ovf.ok:
  %15 = call i8* @nish_str_from_i32(i32 %13)
  call void @nish_print(i8* %15)
  %16 = load %struct.Tree*, %struct.Tree** %t.addr, align 8
  %17 = getelementptr inbounds %struct.Tree, %struct.Tree* %16, i32 0, i32 2
  %18 = load %struct.nish_array*, %struct.nish_array** %17, align 8, !tbaa !24
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 0
  %20 = load i64, i64* %19, align 8, !alias.scope !14, !noalias !15, !tbaa !19
  %21 = trunc i64 %20 to i32
  %22 = call i8* @nish_str_from_i32(i32 %21)
  call void @nish_print(i8* %22)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!25, !26, !27, !28, !29}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"Leaf", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"Box$i32", !2, i64 0}
!6 = !{!5, !2, i64 0}
!7 = !{!"ptr", !1, i64 0}
!8 = !{!"Tree", !7, i64 0, !7, i64 8, !7, i64 16}
!9 = !{!8, !7, i64 0}
!10 = !{!8, !7, i64 8}
!11 = !{!"nish array"}
!12 = !{!"header", !11}
!13 = !{!"elements", !11}
!14 = !{!12}
!15 = !{!13}
!16 = !{!"header i64", !1, i64 0}
!17 = !{!"header ptr", !1, i64 0}
!18 = !{!"array header", !16, i64 0, !16, i64 8, !17, i64 16}
!19 = !{!18, !16, i64 0}
!20 = !{!18, !16, i64 8}
!21 = !{!18, !17, i64 16}
!22 = !{!"element i32", !1, i64 0}
!23 = !{!22, !22, i64 0}
!24 = !{!8, !7, i64 16}
!25 = !{i32 8, !"cf-protection-branch", i32 1}
!26 = !{i32 8, !"cf-protection-return", i32 1}
!27 = !{i32 8, !"branch-target-enforcement", i32 1}
!28 = !{i32 8, !"sign-return-address", i32 1}
!29 = !{i32 4, !"probe-stack", !"inline-asm"}
