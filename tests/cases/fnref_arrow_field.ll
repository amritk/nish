%struct.Op = type { i32 }
%struct.Pair = type { i32, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #0
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #0
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #0

define internal noundef i32 @neg(i32 noundef %x) #0 {
entry:
  %0 = sub nsw i32 0, %x
  ret i32 %0
}

define internal void @Op.constructor(%struct.Op* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %run) #1 {
entry:
  %0 = getelementptr inbounds %struct.Op, %struct.Op* %this, i32 0, i32 0
  store i32 %run, i32* %0, align 4, !tbaa !4
  ret void
}

define void @nish_main() #2 {
entry:
  %op.addr = alloca %struct.Op*, align 8
  %Op.obj = alloca %struct.Op, align 8
  %fs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i32], align 8
  %f.addr = alloca i32, align 4
  %forof.idx = alloca i64, align 8
  %p.addr = alloca %struct.Pair*, align 8
  %Pair.obj = alloca %struct.Pair, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @Op.constructor(%struct.Op* %Op.obj, i32 2)
  store %struct.Op* %Op.obj, %struct.Op** %op.addr, align 8
  %0 = load %struct.Op*, %struct.Op** %op.addr, align 8
  %1 = getelementptr inbounds %struct.Op, %struct.Op* %0, i32 0, i32 0
  %2 = load i32, i32* %1, align 4, !tbaa !4
  %3 = call i32 @$ref.0.fr1.i32.i32.0(i32 %2, i32 5)
  %4 = call i8* @nish_str_from_i32(i32 %3)
  call void @nish_print(i8* %4)
  %5 = load %struct.Op*, %struct.Op** %op.addr, align 8
  %6 = getelementptr inbounds %struct.Op, %struct.Op* %5, i32 0, i32 0
  store i32 1, i32* %6, align 4, !tbaa !4
  %7 = load %struct.Op*, %struct.Op** %op.addr, align 8
  %8 = getelementptr inbounds %struct.Op, %struct.Op* %7, i32 0, i32 0
  %9 = load i32, i32* %8, align 4, !tbaa !4
  %10 = call i32 @$ref.0.fr1.i32.i32.0(i32 %9, i32 5)
  %11 = call i8* @nish_str_from_i32(i32 %10)
  call void @nish_print(i8* %11)
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %14 = bitcast [2 x i32]* %arr.data to i8*
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %14, i8** %15, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %16 = bitcast i8* %14 to i32*
  %17 = getelementptr inbounds i32, i32* %16, i64 0
  store i32 1, i32* %17, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %18 = getelementptr inbounds i32, i32* %16, i64 1
  store i32 3, i32* %18, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %fs.addr, align 8
  %19 = load %struct.nish_array*, %struct.nish_array** %fs.addr, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  %23 = load i64, i64* %22, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %24 = icmp eq i64 %21, %23
  br i1 %24, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %19, i64 4)
  br label %push.store

push.store:
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %26 = load i8*, i8** %25, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %27 = bitcast i8* %26 to i32*
  %28 = getelementptr inbounds i32, i32* %27, i64 %21
  store i32 4, i32* %28, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %29 = add i64 %21, 1
  store i64 %29, i64* %20, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %30 = trunc i64 %29 to i32
  %31 = load %struct.nish_array*, %struct.nish_array** %fs.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %32 = load i64, i64* %forof.idx, align 8
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  %34 = load i64, i64* %33, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %35 = icmp ult i64 %32, %34
  br i1 %35, label %forof.body, label %forof.end

forof.body:
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 2
  %37 = load i8*, i8** %36, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %38 = bitcast i8* %37 to i32*
  %39 = getelementptr inbounds i32, i32* %38, i64 %32
  %40 = load i32, i32* %39, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  store i32 %40, i32* %f.addr, align 4
  %41 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %42 = load i8*, i8** %41, align 8
  %43 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %44 = load i64, i64* %43, align 8
  %45 = load i32, i32* %f.addr, align 4
  %46 = call i32 @$ref.0.fr1.i32.i32.1(i32 %45, i32 2)
  %47 = call i8* @nish_str_from_i32(i32 %46)
  call void @nish_print(i8* %47)
  %48 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %49 = load i8*, i8** %48, align 8
  %50 = icmp eq i8* %49, %42
  br i1 %50, label %pass.rewind, label %pass.free

pass.rewind:
  %51 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %44, i64* %51, align 8
  br label %pass.done

pass.free:
  %52 = ptrtoint i8* %42 to i64
  %53 = add i64 %52, %44
  call void @nish_arena_release(i64 %53)
  br label %pass.done

pass.done:
  br label %forof.inc

forof.inc:
  %54 = load i64, i64* %forof.idx, align 8
  %55 = add i64 %54, 1
  store i64 %55, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %56 = getelementptr inbounds %struct.Pair, %struct.Pair* %Pair.obj, i32 0, i32 0
  store i32 5, i32* %56, align 4
  %57 = getelementptr inbounds %struct.Pair, %struct.Pair* %Pair.obj, i32 0, i32 1
  store i32 1, i32* %57, align 4
  store %struct.Pair* %Pair.obj, %struct.Pair** %p.addr, align 8
  %58 = load %struct.Pair*, %struct.Pair** %p.addr, align 8
  %59 = getelementptr inbounds %struct.Pair, %struct.Pair* %58, i32 0, i32 0
  %60 = load i32, i32* %59, align 4
  %61 = call i32 @$ref.0.fr1.i32.i32.2(i32 %60, i32 8)
  %62 = call i8* @nish_str_from_i32(i32 %61)
  call void @nish_print(i8* %62)
  %63 = load %struct.Pair*, %struct.Pair** %p.addr, align 8
  %64 = getelementptr inbounds %struct.Pair, %struct.Pair* %63, i32 0, i32 1
  %65 = load i32, i32* %64, align 4
  %66 = call i32 @$ref.0.fr1.i32.i32.3(i32 %65, i32 8)
  %67 = call i8* @nish_str_from_i32(i32 %66)
  call void @nish_print(i8* %67)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal noundef i32 @nish_main$arrow0(i32 noundef %x) #2 {
entry:
  %0 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %x, i32 3)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define internal noundef i32 @nish_main$arrow1(i32 noundef %x) #2 {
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

define internal noundef i32 @nish_main$arrow2(i32 noundef %x) #2 {
entry:
  %0 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %x, i32 10)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define internal noundef i32 @nish_main$arrow3(i32 noundef %x) #2 {
entry:
  %0 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %x, i32 1)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define internal noundef i32 @$ref.0.fr1.i32.i32.0(i32 noundef %$t, i32 noundef %$a0) #2 {
entry:
  switch i32 %$t, label %sw.default [
    i32 1, label %sw.case
  ]

sw.case:
  %0 = tail call i32 @neg(i32 %$a0)
  ret i32 %0

sw.default:
  %1 = tail call i32 @nish_main$arrow0(i32 %$a0)
  ret i32 %1
}

define internal noundef i32 @$ref.0.fr1.i32.i32.1(i32 noundef %$t, i32 noundef %$a0) #2 {
entry:
  switch i32 %$t, label %sw.default [
    i32 1, label %sw.case
    i32 3, label %sw.case.1
  ]

sw.case:
  %0 = tail call i32 @neg(i32 %$a0)
  ret i32 %0

sw.case.1:
  %1 = tail call i32 @nish_main$arrow1(i32 %$a0)
  ret i32 %1

sw.default:
  %2 = tail call i32 @nish_main$arrow2(i32 %$a0)
  ret i32 %2
}

define internal noundef i32 @$ref.0.fr1.i32.i32.2(i32 noundef %$t, i32 noundef %$a0) #2 {
entry:
  %0 = tail call i32 @nish_main$arrow3(i32 %$a0)
  ret i32 %0
}

define internal noundef i32 @$ref.0.fr1.i32.i32.3(i32 noundef %$t, i32 noundef %$a0) #0 {
entry:
  %0 = tail call i32 @neg(i32 %$a0)
  ret i32 %0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }

!llvm.module.flags = !{!18, !19, !20, !21, !22}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"Op", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"nish array"}
!6 = !{!"header", !5}
!7 = !{!"elements", !5}
!8 = !{!6}
!9 = !{!7}
!10 = !{!"header i64", !1, i64 0}
!11 = !{!"header ptr", !1, i64 0}
!12 = !{!"array header", !10, i64 0, !10, i64 8, !11, i64 16}
!13 = !{!12, !10, i64 0}
!14 = !{!12, !10, i64 8}
!15 = !{!12, !11, i64 16}
!16 = !{!"element i32", !1, i64 0}
!17 = !{!16, !16, i64 0}
!18 = !{i32 8, !"cf-protection-branch", i32 1}
!19 = !{i32 8, !"cf-protection-return", i32 1}
!20 = !{i32 8, !"branch-target-enforcement", i32 1}
!21 = !{i32 8, !"sign-return-address", i32 1}
!22 = !{i32 4, !"probe-stack", !"inline-asm"}
