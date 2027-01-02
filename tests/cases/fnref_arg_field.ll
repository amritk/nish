%struct.Box = type { i32 }
%struct.Outer = type { %struct.Box* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #4
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #4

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

define internal noundef i32 @inc(i32 noundef %x) #0 {
entry:
  %0 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %x, i32 1)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @dbl(i32 noundef %x) #0 {
entry:
  %0 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %x, i32 2)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define internal noundef i32 @neg(i32 noundef %x) #0 {
entry:
  %0 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 0, i32 %x)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define internal void @Box.constructor(%struct.Box* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %op) #1 {
entry:
  %0 = getelementptr inbounds %struct.Box, %struct.Box* %this, i32 0, i32 0
  store i32 %op, i32* %0, align 4, !tbaa !4
  ret void
}

define internal noundef i32 @Box.run(%struct.Box* noundef nonnull readonly align 8 dereferenceable(4) nocapture %this, i32 noundef %x) #0 {
entry:
  %0 = getelementptr inbounds %struct.Box, %struct.Box* %this, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !4
  %2 = call i32 @apply$fn.ref.0(i32 %1, i32 %x)
  ret i32 %2
}

define internal void @Outer.constructor(%struct.Outer* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, %struct.Box* noundef nonnull align 8 dereferenceable(4) %inner) #1 {
entry:
  %0 = getelementptr inbounds %struct.Outer, %struct.Outer* %this, i32 0, i32 0
  store %struct.Box* %inner, %struct.Box** %0, align 8, !tbaa !7
  ret void
}

define internal noundef i32 @store(%struct.Box* noundef nonnull align 8 dereferenceable(4) nocapture %b, i32 noundef %g) #1 {
entry:
  %0 = getelementptr inbounds %struct.Box, %struct.Box* %b, i32 0, i32 0
  store i32 %g, i32* %0, align 4, !tbaa !4
  ret i32 5
}

define void @nish_main() #0 {
entry:
  %b.addr = alloca %struct.Box*, align 8
  %o.addr = alloca %struct.Outer*, align 8
  %Outer.obj = alloca %struct.Outer, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 4)
  %1 = bitcast i8* %0 to %struct.Box*
  call void @Box.constructor(%struct.Box* %1, i32 1)
  store %struct.Box* %1, %struct.Box** %b.addr, align 8
  %2 = load %struct.Box*, %struct.Box** %b.addr, align 8
  %3 = load %struct.Box*, %struct.Box** %b.addr, align 8
  %4 = getelementptr inbounds %struct.Box, %struct.Box* %3, i32 0, i32 0
  %5 = load i32, i32* %4, align 4, !tbaa !4
  %6 = call i32 @swapThen$fn.ref.0(%struct.Box* %2, i32 %5, i32 3)
  %7 = call i8* @nish_str_from_i32(i32 %6)
  %8 = call i8* @nish_str_concat(i8* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %9 = load %struct.Box*, %struct.Box** %b.addr, align 8
  %10 = call i32 @Box.run(%struct.Box* %9, i32 3)
  %11 = call i8* @nish_str_from_i32(i32 %10)
  %12 = call i8* @nish_str_concat(i8* %8, i8* %11)
  call void @nish_print(i8* %12)
  %13 = load %struct.Box*, %struct.Box** %b.addr, align 8
  %14 = getelementptr inbounds %struct.Box, %struct.Box* %13, i32 0, i32 0
  %15 = load i32, i32* %14, align 4, !tbaa !4
  %16 = load %struct.Box*, %struct.Box** %b.addr, align 8
  %17 = call i32 @store(%struct.Box* %16, i32 3)
  %18 = call i32 @apply$fn.ref.0(i32 %15, i32 %17)
  %19 = call i8* @nish_str_from_i32(i32 %18)
  %20 = call i8* @nish_str_concat(i8* %19, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %21 = load %struct.Box*, %struct.Box** %b.addr, align 8
  %22 = call i32 @Box.run(%struct.Box* %21, i32 5)
  %23 = call i8* @nish_str_from_i32(i32 %22)
  %24 = call i8* @nish_str_concat(i8* %20, i8* %23)
  call void @nish_print(i8* %24)
  %25 = load %struct.Box*, %struct.Box** %b.addr, align 8
  call void @Outer.constructor(%struct.Outer* %Outer.obj, %struct.Box* %25)
  store %struct.Outer* %Outer.obj, %struct.Outer** %o.addr, align 8
  %26 = load %struct.Outer*, %struct.Outer** %o.addr, align 8
  %27 = getelementptr inbounds %struct.Outer, %struct.Outer* %26, i32 0, i32 0
  %28 = load %struct.Box*, %struct.Box** %27, align 8, !tbaa !7
  %29 = getelementptr inbounds %struct.Box, %struct.Box* %28, i32 0, i32 0
  %30 = load i32, i32* %29, align 4, !tbaa !4
  %31 = call i32 @apply$fn.ref.0(i32 %30, i32 7)
  %32 = call i8* @nish_str_from_i32(i32 %31)
  call void @nish_print(i8* %32)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal noundef i32 @apply$fn.ref.0(i32 noundef %f, i32 noundef %x) #0 {
entry:
  %0 = call i32 @$ref.0.fr1.i32.i32.0(i32 %f, i32 %x)
  ret i32 %0
}

define internal noundef i32 @swapThen$fn.ref.0(%struct.Box* noundef nonnull align 8 dereferenceable(4) nocapture %b, i32 noundef %f, i32 noundef %x) #0 {
entry:
  %0 = getelementptr inbounds %struct.Box, %struct.Box* %b, i32 0, i32 0
  store i32 2, i32* %0, align 4, !tbaa !4
  %1 = call i32 @$ref.0.fr1.i32.i32.0(i32 %f, i32 %x)
  ret i32 %1
}

define internal noundef i32 @$ref.0.fr1.i32.i32.0(i32 noundef %$t, i32 noundef %$a0) #0 {
entry:
  switch i32 %$t, label %sw.default [
    i32 1, label %sw.case
    i32 2, label %sw.case.1
  ]

sw.case:
  %0 = tail call i32 @inc(i32 %$a0)
  ret i32 %0

sw.case.1:
  %1 = tail call i32 @dbl(i32 %$a0)
  ret i32 %1

sw.default:
  %2 = tail call i32 @neg(i32 %$a0)
  ret i32 %2
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!8, !9, !10, !11, !12}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"Box", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"ptr", !1, i64 0}
!6 = !{!"Outer", !5, i64 0}
!7 = !{!6, !5, i64 0}
!8 = !{i32 8, !"cf-protection-branch", i32 1}
!9 = !{i32 8, !"cf-protection-return", i32 1}
!10 = !{i32 8, !"branch-target-enforcement", i32 1}
!11 = !{i32 8, !"sign-return-address", i32 1}
!12 = !{i32 4, !"probe-stack", !"inline-asm"}
