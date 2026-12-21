%struct.Rt = type { i32, %struct.nish_array* }
%struct.Signal = type { %struct.Rt*, i32 }
%struct.Computed$i32 = type { %struct.Rt*, { i32, [1 x i64] }, i32, i32, i32 }
%struct.Computed$arr.i32 = type { %struct.Rt*, { i32, [2 x i64] }, %struct.nish_array*, i32, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"doubled ran \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c" kept ran \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c" version \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"count \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c" doubled \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c" kept [\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"]\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #4
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #5
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #6
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #6

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #7 {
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

define internal void @Signal.constructor(%struct.Signal* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(16) %rt, i32 noundef %value) #0 {
entry:
  %0 = getelementptr inbounds %struct.Signal, %struct.Signal* %this, i32 0, i32 0
  store %struct.Rt* %rt, %struct.Rt** %0, align 8, !tbaa !5
  %1 = getelementptr inbounds %struct.Signal, %struct.Signal* %this, i32 0, i32 1
  store i32 %value, i32* %1, align 4, !tbaa !6
  ret void
}

define internal noundef i32 @Signal.get(%struct.Signal* noundef nonnull readonly align 8 dereferenceable(16) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.Signal, %struct.Signal* %this, i32 0, i32 1
  %1 = load i32, i32* %0, align 4, !tbaa !6
  ret i32 %1
}

define internal void @Signal.set(%struct.Signal* noundef nonnull align 8 dereferenceable(16) nocapture %this, i32 noundef %value) #2 {
entry:
  %run.addr = alloca { i32, [3 x i64] }, align 8
  %forof.idx = alloca i64, align 8
  %0 = getelementptr inbounds %struct.Signal, %struct.Signal* %this, i32 0, i32 1
  %1 = load i32, i32* %0, align 4, !tbaa !6
  %2 = icmp eq i32 %value, %1
  br i1 %2, label %if.then, label %if.end

if.then:
  ret void

if.end:
  %3 = getelementptr inbounds %struct.Signal, %struct.Signal* %this, i32 0, i32 1
  store i32 %value, i32* %3, align 4, !tbaa !6
  %4 = getelementptr inbounds %struct.Signal, %struct.Signal* %this, i32 0, i32 0
  %5 = load %struct.Rt*, %struct.Rt** %4, align 8, !tbaa !5
  %6 = getelementptr inbounds %struct.Signal, %struct.Signal* %this, i32 0, i32 0
  %7 = load %struct.Rt*, %struct.Rt** %6, align 8, !tbaa !5
  %8 = getelementptr inbounds %struct.Rt, %struct.Rt* %7, i32 0, i32 0
  %9 = load i32, i32* %8, align 4, !tbaa !8
  %10 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %9, i32 1)
  %11 = extractvalue { i32, i1 } %10, 0
  %12 = extractvalue { i32, i1 } %10, 1
  br i1 %12, label %ovf.fail, label %ovf.ok

ovf.ok:
  %13 = getelementptr inbounds %struct.Rt, %struct.Rt* %5, i32 0, i32 0
  store i32 %11, i32* %13, align 4, !tbaa !8
  %14 = getelementptr inbounds %struct.Signal, %struct.Signal* %this, i32 0, i32 0
  %15 = load %struct.Rt*, %struct.Rt** %14, align 8, !tbaa !5
  %16 = getelementptr inbounds %struct.Rt, %struct.Rt* %15, i32 0, i32 1
  %17 = load %struct.nish_array*, %struct.nish_array** %16, align 8, !tbaa !9
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %18 = load i64, i64* %forof.idx, align 8
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %20 = load i64, i64* %19, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %21 = icmp ult i64 %18, %20
  br i1 %21, label %forof.body, label %forof.end

forof.body:
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %24 = bitcast i8* %23 to { i32, [3 x i64] }*
  %25 = getelementptr inbounds { i32, [3 x i64] }, { i32, [3 x i64] }* %24, i64 %18
  %26 = load { i32, [3 x i64] }, { i32, [3 x i64] }* %25, align 8, !alias.scope !14, !noalias !13, !tbaa !21
  store { i32, [3 x i64] } %26, { i32, [3 x i64] }* %run.addr, align 8
  %27 = load { i32, [3 x i64] }, { i32, [3 x i64] }* %run.addr, align 8
  call void @$ref.0.fr0.void.0({ i32, [3 x i64] } %27)
  br label %forof.inc

forof.inc:
  %28 = load i64, i64* %forof.idx, align 8
  %29 = add i64 %28, 1
  store i64 %29, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @effect(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(16) nocapture %rt, { i32, [3 x i64] } noundef %run) #2 {
entry:
  %0 = getelementptr inbounds %struct.Rt, %struct.Rt* %rt, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !9
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  %5 = load i64, i64* %4, align 8, !alias.scope !13, !noalias !14, !tbaa !22
  %6 = icmp eq i64 %3, %5
  br i1 %6, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %1, i64 32)
  br label %push.store

push.store:
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %9 = bitcast i8* %8 to { i32, [3 x i64] }*
  %10 = getelementptr inbounds { i32, [3 x i64] }, { i32, [3 x i64] }* %9, i64 %3
  store { i32, [3 x i64] } %run, { i32, [3 x i64] }* %10, align 8, !alias.scope !14, !noalias !13, !tbaa !21
  %11 = add i64 %3, 1
  store i64 %11, i64* %2, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %12 = trunc i64 %11 to i32
  call void @$ref.0.fr0.void.0({ i32, [3 x i64] } %run)
  ret void
}

define internal noundef nonnull align 8 i8* @list(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #2 {
entry:
  %s.addr = alloca i8*, align 8
  %x.addr = alloca i32, align 4
  %forof.idx = alloca i64, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %s.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %0 = load i64, i64* %forof.idx, align 8
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %3 = icmp ult i64 %0, %2
  br i1 %3, label %forof.body, label %forof.end

forof.body:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %6 = bitcast i8* %5 to i32*
  %7 = getelementptr inbounds i32, i32* %6, i64 %0
  %8 = load i32, i32* %7, align 4, !alias.scope !14, !noalias !13, !tbaa !24
  store i32 %8, i32* %x.addr, align 4
  %9 = load i8*, i8** %s.addr, align 8
  %10 = call zeroext i1 @nish_str_eq(i8* %9, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  br i1 %10, label %cond.true, label %cond.false

cond.true:
  %11 = load i32, i32* %x.addr, align 4
  %12 = call i8* @nish_str_from_i32(i32 %11)
  br label %cond.end

cond.false:
  %13 = load i8*, i8** %s.addr, align 8
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %15 = load i32, i32* %x.addr, align 4
  %16 = call i8* @nish_str_from_i32(i32 %15)
  %17 = call i8* @nish_str_concat(i8* %14, i8* %16)
  br label %cond.end

cond.end:
  %18 = phi i8* [ %12, %cond.true ], [ %17, %cond.false ]
  store i8* %18, i8** %s.addr, align 8
  br label %forof.inc

forof.inc:
  %19 = load i64, i64* %forof.idx, align 8
  %20 = add i64 %19, 1
  store i64 %20, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %21 = load i8*, i8** %s.addr, align 8
  ret i8* %21
}

define noundef i32 @nish_main() #2 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %count.addr = alloca %struct.Signal*, align 8
  %items.addr = alloca %struct.nish_array*, align 8
  %doubled.addr = alloca %struct.Computed$i32*, align 8
  %kept.addr = alloca %struct.Computed$arr.i32*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.Rt*
  %2 = getelementptr inbounds %struct.Rt, %struct.Rt* %1, i32 0, i32 0
  store i32 0, i32* %2, align 4, !tbaa !8
  %3 = call i8* @nish_alloc_struct(i64 24)
  %4 = bitcast i8* %3 to %struct.nish_array*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  store i64 0, i64* %5, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 1
  store i64 0, i64* %6, align 8, !alias.scope !13, !noalias !14, !tbaa !22
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 2
  store i8* null, i8** %7, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %8 = getelementptr inbounds %struct.Rt, %struct.Rt* %1, i32 0, i32 1
  store %struct.nish_array* %4, %struct.nish_array** %8, align 8, !tbaa !9
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %9 = call i8* @nish_alloc_struct(i64 16)
  %10 = bitcast i8* %9 to %struct.Signal*
  %11 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @Signal.constructor(%struct.Signal* %10, %struct.Rt* %11, i32 1)
  store %struct.Signal* %10, %struct.Signal** %count.addr, align 8
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 7, i64* %14, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 7, i64* %15, align 8, !alias.scope !13, !noalias !14, !tbaa !22
  %16 = call i8* @nish_alloc_struct(i64 28)
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* %16, i8** %17, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %18 = bitcast i8* %16 to i32*
  %19 = getelementptr inbounds i32, i32* %18, i64 0
  store i32 1, i32* %19, align 4, !alias.scope !14, !noalias !13, !tbaa !24
  %20 = getelementptr inbounds i32, i32* %18, i64 1
  store i32 3, i32* %20, align 4, !alias.scope !14, !noalias !13, !tbaa !24
  %21 = getelementptr inbounds i32, i32* %18, i64 2
  store i32 5, i32* %21, align 4, !alias.scope !14, !noalias !13, !tbaa !24
  %22 = getelementptr inbounds i32, i32* %18, i64 3
  store i32 7, i32* %22, align 4, !alias.scope !14, !noalias !13, !tbaa !24
  %23 = getelementptr inbounds i32, i32* %18, i64 4
  store i32 9, i32* %23, align 4, !alias.scope !14, !noalias !13, !tbaa !24
  %24 = getelementptr inbounds i32, i32* %18, i64 5
  store i32 11, i32* %24, align 4, !alias.scope !14, !noalias !13, !tbaa !24
  %25 = getelementptr inbounds i32, i32* %18, i64 6
  store i32 13, i32* %25, align 4, !alias.scope !14, !noalias !13, !tbaa !24
  store %struct.nish_array* %13, %struct.nish_array** %items.addr, align 8
  %26 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %27 = insertvalue { i32, [1 x i64] } zeroinitializer, i32 1, 0
  %28 = load %struct.Signal*, %struct.Signal** %count.addr, align 8
  %29 = ptrtoint %struct.Signal* %28 to i64
  %30 = insertvalue { i32, [1 x i64] } %27, i64 %29, 1, 0
  %31 = call %struct.Computed$i32* @computed$i32(%struct.Rt* %26, { i32, [1 x i64] } %30)
  store %struct.Computed$i32* %31, %struct.Computed$i32** %doubled.addr, align 8
  %32 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %33 = insertvalue { i32, [2 x i64] } zeroinitializer, i32 1, 0
  %34 = load %struct.Computed$i32*, %struct.Computed$i32** %doubled.addr, align 8
  %35 = ptrtoint %struct.Computed$i32* %34 to i64
  %36 = insertvalue { i32, [2 x i64] } %33, i64 %35, 1, 0
  %37 = load %struct.nish_array*, %struct.nish_array** %items.addr, align 8
  %38 = ptrtoint %struct.nish_array* %37 to i64
  %39 = insertvalue { i32, [2 x i64] } %36, i64 %38, 1, 1
  %40 = call %struct.Computed$arr.i32* @computed$arr.i32(%struct.Rt* %32, { i32, [2 x i64] } %39)
  store %struct.Computed$arr.i32* %40, %struct.Computed$arr.i32** %kept.addr, align 8
  %41 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %42 = insertvalue { i32, [3 x i64] } zeroinitializer, i32 1, 0
  %43 = load %struct.Signal*, %struct.Signal** %count.addr, align 8
  %44 = ptrtoint %struct.Signal* %43 to i64
  %45 = insertvalue { i32, [3 x i64] } %42, i64 %44, 1, 0
  %46 = load %struct.Computed$i32*, %struct.Computed$i32** %doubled.addr, align 8
  %47 = ptrtoint %struct.Computed$i32* %46 to i64
  %48 = insertvalue { i32, [3 x i64] } %45, i64 %47, 1, 1
  %49 = load %struct.Computed$arr.i32*, %struct.Computed$arr.i32** %kept.addr, align 8
  %50 = ptrtoint %struct.Computed$arr.i32* %49 to i64
  %51 = insertvalue { i32, [3 x i64] } %48, i64 %50, 1, 2
  call void @effect(%struct.Rt* %41, { i32, [3 x i64] } %51)
  %52 = load %struct.Signal*, %struct.Signal** %count.addr, align 8
  call void @Signal.set(%struct.Signal* %52, i32 2)
  %53 = load %struct.Signal*, %struct.Signal** %count.addr, align 8
  call void @Signal.set(%struct.Signal* %53, i32 2)
  %54 = load %struct.Signal*, %struct.Signal** %count.addr, align 8
  call void @Signal.set(%struct.Signal* %54, i32 4)
  %55 = load %struct.Signal*, %struct.Signal** %count.addr, align 8
  call void @Signal.set(%struct.Signal* %55, i32 7)
  %56 = load %struct.Computed$i32*, %struct.Computed$i32** %doubled.addr, align 8
  %57 = getelementptr inbounds %struct.Computed$i32, %struct.Computed$i32* %56, i32 0, i32 4
  %58 = load i32, i32* %57, align 4, !tbaa !27
  %59 = call i8* @nish_str_from_i32(i32 %58)
  %60 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.2 to i8*), i8* %59)
  %61 = call i8* @nish_str_concat(i8* %60, i8* bitcast ({ i64, [11 x i8] }* @.str.3 to i8*))
  %62 = load %struct.Computed$arr.i32*, %struct.Computed$arr.i32** %kept.addr, align 8
  %63 = getelementptr inbounds %struct.Computed$arr.i32, %struct.Computed$arr.i32* %62, i32 0, i32 4
  %64 = load i32, i32* %63, align 4, !tbaa !30
  %65 = call i8* @nish_str_from_i32(i32 %64)
  %66 = call i8* @nish_str_concat(i8* %61, i8* %65)
  %67 = call i8* @nish_str_concat(i8* %66, i8* bitcast ({ i64, [10 x i8] }* @.str.4 to i8*))
  %68 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %69 = getelementptr inbounds %struct.Rt, %struct.Rt* %68, i32 0, i32 0
  %70 = load i32, i32* %69, align 4, !tbaa !8
  %71 = call i8* @nish_str_from_i32(i32 %70)
  %72 = call i8* @nish_str_concat(i8* %67, i8* %71)
  call void @nish_print(i8* %72)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal noundef i32 @nish_main$arrow0(%struct.Signal* noundef nonnull readonly align 8 dereferenceable(16) nocapture %count) #2 {
entry:
  %0 = call i32 @Signal.get(%struct.Signal* %count)
  %1 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %0, i32 2)
  %2 = extractvalue { i32, i1 } %1, 0
  %3 = extractvalue { i32, i1 } %1, 1
  br i1 %3, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %2

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define internal void @Computed$i32.constructor(%struct.Computed$i32* noundef nonnull noalias align 8 dereferenceable(40) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(16) %rt, { i32, [1 x i64] } noundef %fn, i32 noundef %value) #0 {
entry:
  %0 = getelementptr inbounds %struct.Computed$i32, %struct.Computed$i32* %this, i32 0, i32 4
  store i32 1, i32* %0, align 4, !tbaa !27
  %1 = getelementptr inbounds %struct.Computed$i32, %struct.Computed$i32* %this, i32 0, i32 0
  store %struct.Rt* %rt, %struct.Rt** %1, align 8, !tbaa !31
  %2 = getelementptr inbounds %struct.Computed$i32, %struct.Computed$i32* %this, i32 0, i32 1
  store { i32, [1 x i64] } %fn, { i32, [1 x i64] }* %2, align 8, !tbaa !32
  %3 = getelementptr inbounds %struct.Computed$i32, %struct.Computed$i32* %this, i32 0, i32 2
  store i32 %value, i32* %3, align 4, !tbaa !33
  %4 = getelementptr inbounds %struct.Rt, %struct.Rt* %rt, i32 0, i32 0
  %5 = load i32, i32* %4, align 4, !tbaa !8
  %6 = getelementptr inbounds %struct.Computed$i32, %struct.Computed$i32* %this, i32 0, i32 3
  store i32 %5, i32* %6, align 4, !tbaa !34
  ret void
}

define internal noundef i32 @Computed$i32.get(%struct.Computed$i32* noundef nonnull align 8 dereferenceable(40) nocapture %this) #2 {
entry:
  %0 = getelementptr inbounds %struct.Computed$i32, %struct.Computed$i32* %this, i32 0, i32 3
  %1 = load i32, i32* %0, align 4, !tbaa !34
  %2 = getelementptr inbounds %struct.Computed$i32, %struct.Computed$i32* %this, i32 0, i32 0
  %3 = load %struct.Rt*, %struct.Rt** %2, align 8, !tbaa !31
  %4 = getelementptr inbounds %struct.Rt, %struct.Rt* %3, i32 0, i32 0
  %5 = load i32, i32* %4, align 4, !tbaa !8
  %6 = icmp ne i32 %1, %5
  br i1 %6, label %if.then, label %if.end

if.then:
  %7 = getelementptr inbounds %struct.Computed$i32, %struct.Computed$i32* %this, i32 0, i32 1
  %8 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %7, align 8, !tbaa !32
  %9 = call i32 @$ref.0.fr0.i32.1({ i32, [1 x i64] } %8)
  %10 = getelementptr inbounds %struct.Computed$i32, %struct.Computed$i32* %this, i32 0, i32 2
  store i32 %9, i32* %10, align 4, !tbaa !33
  %11 = getelementptr inbounds %struct.Computed$i32, %struct.Computed$i32* %this, i32 0, i32 0
  %12 = load %struct.Rt*, %struct.Rt** %11, align 8, !tbaa !31
  %13 = getelementptr inbounds %struct.Rt, %struct.Rt* %12, i32 0, i32 0
  %14 = load i32, i32* %13, align 4, !tbaa !8
  %15 = getelementptr inbounds %struct.Computed$i32, %struct.Computed$i32* %this, i32 0, i32 3
  store i32 %14, i32* %15, align 4, !tbaa !34
  %16 = getelementptr inbounds %struct.Computed$i32, %struct.Computed$i32* %this, i32 0, i32 4
  %17 = load i32, i32* %16, align 4, !tbaa !27
  %18 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %17, i32 1)
  %19 = extractvalue { i32, i1 } %18, 0
  %20 = extractvalue { i32, i1 } %18, 1
  br i1 %20, label %ovf.fail, label %ovf.ok

ovf.ok:
  %21 = getelementptr inbounds %struct.Computed$i32, %struct.Computed$i32* %this, i32 0, i32 4
  store i32 %19, i32* %21, align 4, !tbaa !27
  br label %if.end

if.end:
  %22 = getelementptr inbounds %struct.Computed$i32, %struct.Computed$i32* %this, i32 0, i32 2
  %23 = load i32, i32* %22, align 4, !tbaa !33
  ret i32 %23

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish_main$arrow1(%struct.Computed$i32* noundef nonnull align 8 dereferenceable(40) nocapture %doubled, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %items) #2 {
entry:
  %floor.addr = alloca i32, align 4
  %out.addr = alloca %struct.nish_array*, align 8
  %x.addr = alloca i32, align 4
  %forof.idx = alloca i64, align 8
  %0 = call i32 @Computed$i32.get(%struct.Computed$i32* %doubled)
  store i32 %0, i32* %floor.addr, align 4
  %1 = call i8* @nish_alloc_struct(i64 24)
  %2 = bitcast i8* %1 to %struct.nish_array*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  store i64 0, i64* %3, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 1
  store i64 0, i64* %4, align 8, !alias.scope !13, !noalias !14, !tbaa !22
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 2
  store i8* null, i8** %5, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  store %struct.nish_array* %2, %struct.nish_array** %out.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %6 = load i64, i64* %forof.idx, align 8
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %9 = icmp ult i64 %6, %8
  br i1 %9, label %forof.body, label %forof.end

forof.body:
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 2
  %11 = load i8*, i8** %10, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %12 = bitcast i8* %11 to i32*
  %13 = getelementptr inbounds i32, i32* %12, i64 %6
  %14 = load i32, i32* %13, align 4, !alias.scope !14, !noalias !13, !tbaa !24
  store i32 %14, i32* %x.addr, align 4
  %15 = load i32, i32* %x.addr, align 4
  %16 = load i32, i32* %floor.addr, align 4
  %17 = icmp sgt i32 %15, %16
  br i1 %17, label %if.then, label %if.end

if.then:
  %18 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %19 = load i32, i32* %x.addr, align 4
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 1
  %23 = load i64, i64* %22, align 8, !alias.scope !13, !noalias !14, !tbaa !22
  %24 = icmp eq i64 %21, %23
  br i1 %24, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %18, i64 4)
  br label %push.store

push.store:
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 2
  %26 = load i8*, i8** %25, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %27 = bitcast i8* %26 to i32*
  %28 = getelementptr inbounds i32, i32* %27, i64 %21
  store i32 %19, i32* %28, align 4, !alias.scope !14, !noalias !13, !tbaa !24
  %29 = add i64 %21, 1
  store i64 %29, i64* %20, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %30 = trunc i64 %29 to i32
  br label %if.end

if.end:
  br label %forof.inc

forof.inc:
  %31 = load i64, i64* %forof.idx, align 8
  %32 = add i64 %31, 1
  store i64 %32, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %33 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %33
}

define internal void @Computed$arr.i32.constructor(%struct.Computed$arr.i32* noundef nonnull noalias align 8 dereferenceable(48) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(16) %rt, { i32, [2 x i64] } noundef %fn, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %value) #0 {
entry:
  %0 = getelementptr inbounds %struct.Computed$arr.i32, %struct.Computed$arr.i32* %this, i32 0, i32 4
  store i32 1, i32* %0, align 4, !tbaa !30
  %1 = getelementptr inbounds %struct.Computed$arr.i32, %struct.Computed$arr.i32* %this, i32 0, i32 0
  store %struct.Rt* %rt, %struct.Rt** %1, align 8, !tbaa !35
  %2 = getelementptr inbounds %struct.Computed$arr.i32, %struct.Computed$arr.i32* %this, i32 0, i32 1
  store { i32, [2 x i64] } %fn, { i32, [2 x i64] }* %2, align 8, !tbaa !36
  %3 = getelementptr inbounds %struct.Computed$arr.i32, %struct.Computed$arr.i32* %this, i32 0, i32 2
  store %struct.nish_array* %value, %struct.nish_array** %3, align 8, !tbaa !37
  %4 = getelementptr inbounds %struct.Rt, %struct.Rt* %rt, i32 0, i32 0
  %5 = load i32, i32* %4, align 4, !tbaa !8
  %6 = getelementptr inbounds %struct.Computed$arr.i32, %struct.Computed$arr.i32* %this, i32 0, i32 3
  store i32 %5, i32* %6, align 4, !tbaa !38
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @Computed$arr.i32.get(%struct.Computed$arr.i32* noundef nonnull align 8 dereferenceable(48) nocapture %this) #2 {
entry:
  %0 = getelementptr inbounds %struct.Computed$arr.i32, %struct.Computed$arr.i32* %this, i32 0, i32 3
  %1 = load i32, i32* %0, align 4, !tbaa !38
  %2 = getelementptr inbounds %struct.Computed$arr.i32, %struct.Computed$arr.i32* %this, i32 0, i32 0
  %3 = load %struct.Rt*, %struct.Rt** %2, align 8, !tbaa !35
  %4 = getelementptr inbounds %struct.Rt, %struct.Rt* %3, i32 0, i32 0
  %5 = load i32, i32* %4, align 4, !tbaa !8
  %6 = icmp ne i32 %1, %5
  br i1 %6, label %if.then, label %if.end

if.then:
  %7 = getelementptr inbounds %struct.Computed$arr.i32, %struct.Computed$arr.i32* %this, i32 0, i32 1
  %8 = load { i32, [2 x i64] }, { i32, [2 x i64] }* %7, align 8, !tbaa !36
  %9 = call %struct.nish_array* @$ref.0.fr0.arr.i32.2({ i32, [2 x i64] } %8)
  %10 = getelementptr inbounds %struct.Computed$arr.i32, %struct.Computed$arr.i32* %this, i32 0, i32 2
  store %struct.nish_array* %9, %struct.nish_array** %10, align 8, !tbaa !37
  %11 = getelementptr inbounds %struct.Computed$arr.i32, %struct.Computed$arr.i32* %this, i32 0, i32 0
  %12 = load %struct.Rt*, %struct.Rt** %11, align 8, !tbaa !35
  %13 = getelementptr inbounds %struct.Rt, %struct.Rt* %12, i32 0, i32 0
  %14 = load i32, i32* %13, align 4, !tbaa !8
  %15 = getelementptr inbounds %struct.Computed$arr.i32, %struct.Computed$arr.i32* %this, i32 0, i32 3
  store i32 %14, i32* %15, align 4, !tbaa !38
  %16 = getelementptr inbounds %struct.Computed$arr.i32, %struct.Computed$arr.i32* %this, i32 0, i32 4
  %17 = load i32, i32* %16, align 4, !tbaa !30
  %18 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %17, i32 1)
  %19 = extractvalue { i32, i1 } %18, 0
  %20 = extractvalue { i32, i1 } %18, 1
  br i1 %20, label %ovf.fail, label %ovf.ok

ovf.ok:
  %21 = getelementptr inbounds %struct.Computed$arr.i32, %struct.Computed$arr.i32* %this, i32 0, i32 4
  store i32 %19, i32* %21, align 4, !tbaa !30
  br label %if.end

if.end:
  %22 = getelementptr inbounds %struct.Computed$arr.i32, %struct.Computed$arr.i32* %this, i32 0, i32 2
  %23 = load %struct.nish_array*, %struct.nish_array** %22, align 8, !tbaa !37
  ret %struct.nish_array* %23

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @nish_main$arrow2(%struct.Signal* noundef nonnull readonly align 8 dereferenceable(16) nocapture %count, %struct.Computed$i32* noundef nonnull align 8 dereferenceable(40) nocapture %doubled, %struct.Computed$arr.i32* noundef nonnull align 8 dereferenceable(48) nocapture %kept) #2 {
entry:
  %0 = call i32 @Signal.get(%struct.Signal* %count)
  %1 = call i8* @nish_str_from_i32(i32 %0)
  %2 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*), i8* %1)
  %3 = call i8* @nish_str_concat(i8* %2, i8* bitcast ({ i64, [10 x i8] }* @.str.6 to i8*))
  %4 = call i32 @Computed$i32.get(%struct.Computed$i32* %doubled)
  %5 = call i8* @nish_str_from_i32(i32 %4)
  %6 = call i8* @nish_str_concat(i8* %3, i8* %5)
  %7 = call i8* @nish_str_concat(i8* %6, i8* bitcast ({ i64, [8 x i8] }* @.str.7 to i8*))
  %8 = call %struct.nish_array* @Computed$arr.i32.get(%struct.Computed$arr.i32* %kept)
  %9 = call i64 @nish_arena_mark()
  %10 = call i8* @list(%struct.nish_array* %8)
  %11 = call i8* @nish_arena_keep(i64 %9, i8* %10)
  %12 = call i8* @nish_str_concat(i8* %7, i8* %11)
  %13 = call i8* @nish_str_concat(i8* %12, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  call void @nish_print(i8* %13)
  ret void
}

define internal noundef nonnull align 8 dereferenceable(40) %struct.Computed$i32* @computed$i32(%struct.Rt* noundef nonnull align 8 dereferenceable(16) %rt, { i32, [1 x i64] } noundef %fn) #2 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 40)
  %1 = bitcast i8* %0 to %struct.Computed$i32*
  %2 = call i32 @$ref.0.fr0.i32.1({ i32, [1 x i64] } %fn)
  call void @Computed$i32.constructor(%struct.Computed$i32* %1, %struct.Rt* %rt, { i32, [1 x i64] } %fn, i32 %2)
  ret %struct.Computed$i32* %1
}

define internal noundef nonnull align 8 dereferenceable(48) %struct.Computed$arr.i32* @computed$arr.i32(%struct.Rt* noundef nonnull align 8 dereferenceable(16) %rt, { i32, [2 x i64] } noundef %fn) #2 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 48)
  %1 = bitcast i8* %0 to %struct.Computed$arr.i32*
  %2 = call %struct.nish_array* @$ref.0.fr0.arr.i32.2({ i32, [2 x i64] } %fn)
  call void @Computed$arr.i32.constructor(%struct.Computed$arr.i32* %1, %struct.Rt* %rt, { i32, [2 x i64] } %fn, %struct.nish_array* %2)
  ret %struct.Computed$arr.i32* %1
}

define internal void @$ref.0.fr0.void.0({ i32, [3 x i64] } %$env) #2 {
entry:
  %$t = extractvalue { i32, [3 x i64] } %$env, 0
  %0 = extractvalue { i32, [3 x i64] } %$env, 1, 0
  %1 = inttoptr i64 %0 to %struct.Signal*
  %2 = extractvalue { i32, [3 x i64] } %$env, 1, 1
  %3 = inttoptr i64 %2 to %struct.Computed$i32*
  %4 = extractvalue { i32, [3 x i64] } %$env, 1, 2
  %5 = inttoptr i64 %4 to %struct.Computed$arr.i32*
  call void @nish_main$arrow2(%struct.Signal* %1, %struct.Computed$i32* %3, %struct.Computed$arr.i32* %5)
  ret void
}

define internal noundef i32 @$ref.0.fr0.i32.1({ i32, [1 x i64] } %$env) #2 {
entry:
  %$t = extractvalue { i32, [1 x i64] } %$env, 0
  %0 = extractvalue { i32, [1 x i64] } %$env, 1, 0
  %1 = inttoptr i64 %0 to %struct.Signal*
  %2 = call i32 @nish_main$arrow0(%struct.Signal* %1)
  ret i32 %2
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @$ref.0.fr0.arr.i32.2({ i32, [2 x i64] } %$env) #2 {
entry:
  %$t = extractvalue { i32, [2 x i64] } %$env, 0
  %0 = extractvalue { i32, [2 x i64] } %$env, 1, 0
  %1 = inttoptr i64 %0 to %struct.Computed$i32*
  %2 = extractvalue { i32, [2 x i64] } %$env, 1, 1
  %3 = inttoptr i64 %2 to %struct.nish_array*
  %4 = call %struct.nish_array* @nish_main$arrow1(%struct.Computed$i32* %1, %struct.nish_array* %3)
  ret %struct.nish_array* %4
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #5 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #6 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!39, !40, !41, !42, !43}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"i32", !1, i64 0}
!4 = !{!"Signal", !2, i64 0, !3, i64 8}
!5 = !{!4, !2, i64 0}
!6 = !{!4, !3, i64 8}
!7 = !{!"Rt", !3, i64 0, !2, i64 8}
!8 = !{!7, !3, i64 0}
!9 = !{!7, !2, i64 8}
!10 = !{!"nish array"}
!11 = !{!"header", !10}
!12 = !{!"elements", !10}
!13 = !{!11}
!14 = !{!12}
!15 = !{!"header i64", !1, i64 0}
!16 = !{!"header ptr", !1, i64 0}
!17 = !{!"array header", !15, i64 0, !15, i64 8, !16, i64 16}
!18 = !{!17, !15, i64 0}
!19 = !{!17, !16, i64 16}
!20 = !{!"element { i32, [3 x i64] }", !1, i64 0}
!21 = !{!20, !20, i64 0}
!22 = !{!17, !15, i64 8}
!23 = !{!"element i32", !1, i64 0}
!24 = !{!23, !23, i64 0}
!25 = !{!"{ i32, [1 x i64] }", !1, i64 0}
!26 = !{!"Computed$i32", !2, i64 0, !25, i64 8, !3, i64 24, !3, i64 28, !3, i64 32}
!27 = !{!26, !3, i64 32}
!28 = !{!"{ i32, [2 x i64] }", !1, i64 0}
!29 = !{!"Computed$arr.i32", !2, i64 0, !28, i64 8, !2, i64 32, !3, i64 40, !3, i64 44}
!30 = !{!29, !3, i64 44}
!31 = !{!26, !2, i64 0}
!32 = !{!26, !25, i64 8}
!33 = !{!26, !3, i64 24}
!34 = !{!26, !3, i64 28}
!35 = !{!29, !2, i64 0}
!36 = !{!29, !28, i64 8}
!37 = !{!29, !2, i64 32}
!38 = !{!29, !3, i64 40}
!39 = !{i32 8, !"cf-protection-branch", i32 1}
!40 = !{i32 8, !"cf-protection-return", i32 1}
!41 = !{i32 8, !"branch-target-enforcement", i32 1}
!42 = !{i32 8, !"sign-return-address", i32 1}
!43 = !{i32 4, !"probe-stack", !"inline-asm"}
