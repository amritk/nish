%struct.Cell = type { i32, %struct.nish_array* }
%struct.Board = type { %struct.nish_array* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_panic_index(i64 noundef, i64 noundef) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4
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

define void @Board.constructor(%struct.Board* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %5 = getelementptr inbounds %struct.Board, %struct.Board* %this, i32 0, i32 0
  store %struct.nish_array* %1, %struct.nish_array** %5, align 8, !tbaa !15
  ret void
}

define noundef i32 @Board.swap(%struct.Board* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this, i32 noundef %i, i32 noundef %j) #1 {
entry:
  %c.addr = alloca %struct.Cell*, align 8
  %before.addr = alloca i32, align 4
  %tmp.addr = alloca %struct.Cell*, align 8
  %Cell.obj = alloca %struct.Cell, align 8
  %0 = getelementptr inbounds %struct.Board, %struct.Board* %this, i32 0, i32 0
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !15, !nonnull !16, !dereferenceable !17, !align !18
  %2 = sext i32 %i to i64
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = icmp ult i64 %2, %4
  br i1 %5, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %2, i64 %4)
  unreachable

bounds.ok:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %8 = bitcast i8* %7 to %struct.Cell*
  %9 = getelementptr inbounds %struct.Cell, %struct.Cell* %8, i64 %2
  store %struct.Cell* %9, %struct.Cell** %c.addr, align 8
  %10 = load %struct.Cell*, %struct.Cell** %c.addr, align 8
  %11 = getelementptr inbounds %struct.Cell, %struct.Cell* %10, i32 0, i32 0
  %12 = load i32, i32* %11, align 4
  store i32 %12, i32* %before.addr, align 4
  %13 = getelementptr inbounds %struct.Board, %struct.Board* %this, i32 0, i32 0
  %14 = load %struct.nish_array*, %struct.nish_array** %13, align 8, !tbaa !15, !nonnull !16, !dereferenceable !17, !align !18
  %15 = sext i32 %i to i64
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  %17 = load i8*, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %18 = bitcast i8* %17 to %struct.Cell*
  %19 = getelementptr inbounds %struct.Cell, %struct.Cell* %18, i64 %15
  %20 = getelementptr inbounds %struct.Cell, %struct.Cell* %19, i32 0, i32 0
  %21 = load i32, i32* %20, align 4
  %22 = getelementptr inbounds %struct.Cell, %struct.Cell* %Cell.obj, i32 0, i32 0
  store i32 %21, i32* %22, align 4
  %23 = getelementptr inbounds %struct.Board, %struct.Board* %this, i32 0, i32 0
  %24 = load %struct.nish_array*, %struct.nish_array** %23, align 8, !tbaa !15, !nonnull !16, !dereferenceable !17, !align !18
  %25 = sext i32 %i to i64
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %28 = bitcast i8* %27 to %struct.Cell*
  %29 = getelementptr inbounds %struct.Cell, %struct.Cell* %28, i64 %25
  %30 = getelementptr inbounds %struct.Cell, %struct.Cell* %29, i32 0, i32 1
  %31 = load %struct.nish_array*, %struct.nish_array** %30, align 8
  %32 = getelementptr inbounds %struct.Cell, %struct.Cell* %Cell.obj, i32 0, i32 1
  store %struct.nish_array* %31, %struct.nish_array** %32, align 8
  store %struct.Cell* %Cell.obj, %struct.Cell** %tmp.addr, align 8
  %33 = getelementptr inbounds %struct.Board, %struct.Board* %this, i32 0, i32 0
  %34 = load %struct.nish_array*, %struct.nish_array** %33, align 8, !tbaa !15, !nonnull !16, !dereferenceable !17, !align !18
  %35 = sext i32 %i to i64
  %36 = getelementptr inbounds %struct.Board, %struct.Board* %this, i32 0, i32 0
  %37 = load %struct.nish_array*, %struct.nish_array** %36, align 8, !tbaa !15, !nonnull !16, !dereferenceable !17, !align !18
  %38 = sext i32 %j to i64
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 0
  %40 = load i64, i64* %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %41 = icmp ult i64 %38, %40
  br i1 %41, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %38, i64 %40)
  unreachable

bounds.ok.1:
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 2
  %43 = load i8*, i8** %42, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %44 = bitcast i8* %43 to %struct.Cell*
  %45 = getelementptr inbounds %struct.Cell, %struct.Cell* %44, i64 %38
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 2
  %47 = load i8*, i8** %46, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %48 = bitcast i8* %47 to %struct.Cell*
  %49 = getelementptr inbounds %struct.Cell, %struct.Cell* %48, i64 %35
  %50 = bitcast %struct.Cell* %49 to i8*
  %51 = bitcast %struct.Cell* %45 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %50, i8* align 8 %51, i64 16, i1 false), !alias.scope !4, !noalias !3
  %52 = getelementptr inbounds %struct.Board, %struct.Board* %this, i32 0, i32 0
  %53 = load %struct.nish_array*, %struct.nish_array** %52, align 8, !tbaa !15, !nonnull !16, !dereferenceable !17, !align !18
  %54 = sext i32 %j to i64
  %55 = load %struct.Cell*, %struct.Cell** %tmp.addr, align 8
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %53, i64 0, i32 2
  %57 = load i8*, i8** %56, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %58 = bitcast i8* %57 to %struct.Cell*
  %59 = getelementptr inbounds %struct.Cell, %struct.Cell* %58, i64 %54
  %60 = bitcast %struct.Cell* %59 to i8*
  %61 = bitcast %struct.Cell* %55 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %60, i8* align 8 %61, i64 16, i1 false), !alias.scope !4, !noalias !3
  %62 = load i32, i32* %before.addr, align 4
  %63 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %62, i32 100)
  %64 = extractvalue { i32, i1 } %63, 0
  %65 = extractvalue { i32, i1 } %63, 1
  br i1 %65, label %ovf.fail, label %ovf.ok

ovf.ok:
  %66 = load %struct.Cell*, %struct.Cell** %c.addr, align 8
  %67 = getelementptr inbounds %struct.Cell, %struct.Cell* %66, i32 0, i32 0
  %68 = load i32, i32* %67, align 4
  %69 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %68, i32 10)
  %70 = extractvalue { i32, i1 } %69, 0
  %71 = extractvalue { i32, i1 } %69, 1
  br i1 %71, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %72 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %64, i32 %70)
  %73 = extractvalue { i32, i1 } %72, 0
  %74 = extractvalue { i32, i1 } %72, 1
  br i1 %74, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %75 = load %struct.Cell*, %struct.Cell** %c.addr, align 8
  %76 = getelementptr inbounds %struct.Cell, %struct.Cell* %75, i32 0, i32 1
  %77 = load %struct.nish_array*, %struct.nish_array** %76, align 8
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %77, i64 0, i32 0
  %79 = load i64, i64* %78, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %80 = icmp ult i64 0, %79
  br i1 %80, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 0, i64 %79)
  unreachable

bounds.ok.2:
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %77, i64 0, i32 2
  %82 = load i8*, i8** %81, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %83 = bitcast i8* %82 to i32*
  %84 = getelementptr inbounds i32, i32* %83, i64 0
  %85 = load i32, i32* %84, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  %86 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %73, i32 %85)
  %87 = extractvalue { i32, i1 } %86, 0
  %88 = extractvalue { i32, i1 } %86, 1
  br i1 %88, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  ret i32 %87

ovf.fail:
  %ovf.op = phi i32 [ 2, %bounds.ok.1 ], [ 2, %ovf.ok ], [ 0, %ovf.ok.1 ], [ 0, %bounds.ok.2 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define noundef i32 @test() #1 {
entry:
  %b.addr = alloca %struct.Board*, align 8
  %Board.obj = alloca %struct.Board, align 8
  %Cell.obj = alloca %struct.Cell, align 8
  %Cell.obj.1 = alloca %struct.Cell, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @Board.constructor(%struct.Board* %Board.obj)
  store %struct.Board* %Board.obj, %struct.Board** %b.addr, align 8
  %0 = load %struct.Board*, %struct.Board** %b.addr, align 8
  %1 = getelementptr inbounds %struct.Cell, %struct.Cell* %Cell.obj, i32 0, i32 0
  store i32 1, i32* %1, align 4
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 1, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 1, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = call i8* @nish_alloc_struct(i64 4)
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %6, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %8 = bitcast i8* %6 to i32*
  %9 = getelementptr inbounds i32, i32* %8, i64 0
  store i32 4, i32* %9, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  %10 = getelementptr inbounds %struct.Cell, %struct.Cell* %Cell.obj, i32 0, i32 1
  store %struct.nish_array* %3, %struct.nish_array** %10, align 8
  %11 = getelementptr inbounds %struct.Cell, %struct.Cell* %Cell.obj.1, i32 0, i32 0
  store i32 2, i32* %11, align 4
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 1, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 1, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = call i8* @nish_alloc_struct(i64 4)
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* %16, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %18 = bitcast i8* %16 to i32*
  %19 = getelementptr inbounds i32, i32* %18, i64 0
  store i32 5, i32* %19, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  %20 = getelementptr inbounds %struct.Cell, %struct.Cell* %Cell.obj.1, i32 0, i32 1
  store %struct.nish_array* %13, %struct.nish_array** %20, align 8
  %21 = call i8* @nish_alloc_struct(i64 24)
  %22 = bitcast i8* %21 to %struct.nish_array*
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  store i64 2, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 1
  store i64 2, i64* %24, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %25 = call i8* @nish_alloc_struct(i64 32)
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  store i8* %25, i8** %26, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %27 = bitcast i8* %25 to %struct.Cell*
  %28 = getelementptr inbounds %struct.Cell, %struct.Cell* %27, i64 0
  %29 = bitcast %struct.Cell* %28 to i8*
  %30 = bitcast %struct.Cell* %Cell.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %29, i8* align 8 %30, i64 16, i1 false), !alias.scope !4, !noalias !3
  %31 = getelementptr inbounds %struct.Cell, %struct.Cell* %27, i64 1
  %32 = bitcast %struct.Cell* %31 to i8*
  %33 = bitcast %struct.Cell* %Cell.obj.1 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %32, i8* align 8 %33, i64 16, i1 false), !alias.scope !4, !noalias !3
  %34 = getelementptr inbounds %struct.Board, %struct.Board* %0, i32 0, i32 0
  store %struct.nish_array* %22, %struct.nish_array** %34, align 8, !tbaa !15
  %35 = load %struct.Board*, %struct.Board** %b.addr, align 8
  %36 = call i32 @Board.swap(%struct.Board* %35, i32 0, i32 1)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %36
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!21, !22, !23, !24, !25}
!0 = !{!"nish array"}
!1 = !{!"header", !0}
!2 = !{!"elements", !0}
!3 = !{!1}
!4 = !{!2}
!5 = !{!"nish TBAA"}
!6 = !{!"omnipotent char", !5, i64 0}
!7 = !{!"header i64", !6, i64 0}
!8 = !{!"header ptr", !6, i64 0}
!9 = !{!"array header", !7, i64 0, !7, i64 8, !8, i64 16}
!10 = !{!9, !7, i64 0}
!11 = !{!9, !7, i64 8}
!12 = !{!9, !8, i64 16}
!13 = !{!"ptr", !6, i64 0}
!14 = !{!"Board", !13, i64 0}
!15 = !{!14, !13, i64 0}
!16 = !{}
!17 = !{i64 24}
!18 = !{i64 8}
!19 = !{!"element i32", !6, i64 0}
!20 = !{!19, !19, i64 0}
!21 = !{i32 8, !"cf-protection-branch", i32 1}
!22 = !{i32 8, !"cf-protection-return", i32 1}
!23 = !{i32 8, !"branch-target-enforcement", i32 1}
!24 = !{i32 8, !"sign-return-address", i32 1}
!25 = !{i32 4, !"probe-stack", !"inline-asm"}
