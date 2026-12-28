%struct.PngImage = type { i32, i32, %struct.nish_array* }
%struct.PngSize = type { i32, i32 }
%struct.nish_result.$PngImage.str = type { i1, %struct.PngImage*, i8* }
%struct.nish_result.$PngSize.str = type { i1, %struct.PngSize*, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.arr.u8.i32 = type { i1, %struct.nish_array*, i32 }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"header\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"picture\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"read\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"build/test/png/\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c".png\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c": no such file\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c", cut: the size is read without \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c" lengths of the end, the picture with \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"bad.index\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"no index\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"bad-\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"format-c3-d4-i1\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"chunks-split-each-byte\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$PngImage.str* @nish.decodePng(%struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$PngSize.str* @nish.readPngSize(%struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.splitLines(i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.PngImage.constructor(%struct.PngImage* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #1
declare void @nish.PngSize.constructor(%struct.PngSize* noundef nonnull noalias align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noundef i32 @nish_read_file(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #0
declare noundef i32 @nish_read_bytes(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array** noundef nonnull nocapture writeonly) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1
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

define internal void @line(i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %bytes) #0 {
entry:
  %size.addr = alloca %struct.nish_result.$PngSize.str*, align 8
  %decoded.addr = alloca %struct.nish_result.$PngImage.str*, align 8
  %header.addr = alloca i8*, align 8
  %0 = call %struct.nish_result.$PngSize.str* @nish.readPngSize(%struct.nish_array* %bytes)
  store %struct.nish_result.$PngSize.str* %0, %struct.nish_result.$PngSize.str** %size.addr, align 8
  %1 = call %struct.nish_result.$PngImage.str* @nish.decodePng(%struct.nish_array* %bytes, i32 268435456)
  store %struct.nish_result.$PngImage.str* %1, %struct.nish_result.$PngImage.str** %decoded.addr, align 8
  %2 = load %struct.nish_result.$PngSize.str*, %struct.nish_result.$PngSize.str** %size.addr, align 8
  %3 = getelementptr inbounds %struct.nish_result.$PngSize.str, %struct.nish_result.$PngSize.str* %2, i32 0, i32 0
  %4 = load i1, i1* %3, align 1
  %5 = xor i1 %4, true
  %6 = call i1 @llvm.expect.i1(i1 %5, i1 false)
  br i1 %6, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %7 = phi i8* [ bitcast ({ i64, [7 x i8] }* @.str.0 to i8*), %cond.true ], [ bitcast ({ i64, [8 x i8] }* @.str.1 to i8*), %cond.false ]
  store i8* %7, i8** %header.addr, align 8
  %8 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  %9 = load i8*, i8** %header.addr, align 8
  %10 = call i8* @nish_str_concat(i8* %8, i8* %9)
  %11 = call i8* @nish_str_concat(i8* %10, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  %12 = load %struct.nish_result.$PngImage.str*, %struct.nish_result.$PngImage.str** %decoded.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.$PngImage.str, %struct.nish_result.$PngImage.str* %12, i32 0, i32 0
  %14 = load i1, i1* %13, align 1
  %15 = xor i1 %14, true
  %16 = call i1 @llvm.expect.i1(i1 %15, i1 false)
  br i1 %16, label %cond.true.1, label %cond.false.1

cond.true.1:
  %17 = load %struct.nish_result.$PngImage.str*, %struct.nish_result.$PngImage.str** %decoded.addr, align 8
  %18 = getelementptr inbounds %struct.nish_result.$PngImage.str, %struct.nish_result.$PngImage.str* %17, i32 0, i32 2
  %19 = load i8*, i8** %18, align 8
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %20 = phi i8* [ %19, %cond.true.1 ], [ bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), %cond.false.1 ]
  %21 = call i8* @nish_str_concat(i8* %11, i8* %20)
  call void @nish_print(i8* %21)
  ret void
}

define internal void @cut(i8* noundef nonnull noalias readonly align 8 nocapture %name) #0 {
entry:
  %read.addr = alloca %struct.nish_result.arr.u8.i32*, align 8
  %read.out = alloca %struct.nish_array*, align 8
  %start.addr = alloca %struct.nish_array*, align 8
  %sizes.addr = alloca i32, align 4
  %pictures.addr = alloca i32, align 4
  %byte.addr = alloca i8, align 1
  %forof.idx = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [16 x i8] }* @.str.4 to i8*), i8* %name)
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*))
  %2 = call i32 @nish_read_bytes(i8* %1, %struct.nish_array** %read.out)
  %3 = load %struct.nish_array*, %struct.nish_array** %read.out, align 8
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_result.arr.u8.i32*
  %6 = icmp eq i32 %2, 0
  %7 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %5, i32 0, i32 0
  store i1 %6, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %5, i32 0, i32 1
  store %struct.nish_array* %3, %struct.nish_array** %8, align 8
  %9 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %5, i32 0, i32 2
  store i32 %2, i32* %9, align 4
  store %struct.nish_result.arr.u8.i32* %5, %struct.nish_result.arr.u8.i32** %read.addr, align 8
  %10 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %read.addr, align 8
  %11 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %10, i32 0, i32 0
  %12 = load i1, i1* %11, align 1
  %13 = xor i1 %12, true
  %14 = call i1 @llvm.expect.i1(i1 %13, i1 false)
  br i1 %14, label %if.then, label %if.end

if.then:
  %15 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [15 x i8] }* @.str.6 to i8*))
  call void @nish_print(i8* %15)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

if.end:
  %16 = call i8* @nish_alloc_struct(i64 24)
  %17 = bitcast i8* %16 to %struct.nish_array*
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  store i64 0, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  store i64 0, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  store i8* null, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %17, %struct.nish_array** %start.addr, align 8
  store i32 0, i32* %sizes.addr, align 4
  store i32 0, i32* %pictures.addr, align 4
  %21 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %read.addr, align 8
  %22 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %21, i32 0, i32 1
  %23 = load %struct.nish_array*, %struct.nish_array** %22, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %24 = load i64, i64* %forof.idx, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  %26 = load i64, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = icmp ult i64 %24, %26
  br i1 %27, label %forof.body, label %forof.end

forof.body:
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %29 = load i8*, i8** %28, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %30 = bitcast i8* %29 to i8*
  %31 = getelementptr inbounds i8, i8* %30, i64 %24
  %32 = load i8, i8* %31, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  store i8 %32, i8* %byte.addr, align 1
  %33 = load %struct.nish_array*, %struct.nish_array** %start.addr, align 8
  %34 = call %struct.nish_result.$PngSize.str* @nish.readPngSize(%struct.nish_array* %33)
  %35 = getelementptr inbounds %struct.nish_result.$PngSize.str, %struct.nish_result.$PngSize.str* %34, i32 0, i32 0
  %36 = load i1, i1* %35, align 1
  %37 = call i1 @llvm.expect.i1(i1 %36, i1 true)
  br i1 %37, label %if.then.1, label %if.end.1

if.then.1:
  %38 = load i32, i32* %sizes.addr, align 4
  %39 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %38, i32 1)
  %40 = extractvalue { i32, i1 } %39, 0
  %41 = extractvalue { i32, i1 } %39, 1
  br i1 %41, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %40, i32* %sizes.addr, align 4
  br label %if.end.1

if.end.1:
  %42 = load %struct.nish_array*, %struct.nish_array** %start.addr, align 8
  %43 = call %struct.nish_result.$PngImage.str* @nish.decodePng(%struct.nish_array* %42, i32 268435456)
  %44 = getelementptr inbounds %struct.nish_result.$PngImage.str, %struct.nish_result.$PngImage.str* %43, i32 0, i32 0
  %45 = load i1, i1* %44, align 1
  %46 = call i1 @llvm.expect.i1(i1 %45, i1 true)
  br i1 %46, label %if.then.2, label %if.end.2

if.then.2:
  %47 = load i32, i32* %pictures.addr, align 4
  %48 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %47, i32 1)
  %49 = extractvalue { i32, i1 } %48, 0
  %50 = extractvalue { i32, i1 } %48, 1
  br i1 %50, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %49, i32* %pictures.addr, align 4
  br label %if.end.2

if.end.2:
  %51 = load %struct.nish_array*, %struct.nish_array** %start.addr, align 8
  %52 = load i8, i8* %byte.addr, align 1
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 0
  %54 = load i64, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 1
  %56 = load i64, i64* %55, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %57 = icmp eq i64 %54, %56
  br i1 %57, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %51, i64 1)
  br label %push.store

push.store:
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 2
  %59 = load i8*, i8** %58, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %60 = bitcast i8* %59 to i8*
  %61 = getelementptr inbounds i8, i8* %60, i64 %54
  store i8 %52, i8* %61, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %62 = add i64 %54, 1
  store i64 %62, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %63 = trunc i64 %62 to i32
  br label %forof.inc

forof.inc:
  %64 = load i64, i64* %forof.idx, align 8
  %65 = add i64 %64, 1
  store i64 %65, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %66 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [33 x i8] }* @.str.7 to i8*))
  %67 = load i32, i32* %sizes.addr, align 4
  %68 = call i8* @nish_str_from_i32(i32 %67)
  %69 = call i8* @nish_str_concat(i8* %66, i8* %68)
  %70 = call i8* @nish_str_concat(i8* %69, i8* bitcast ({ i64, [39 x i8] }* @.str.8 to i8*))
  %71 = load i32, i32* %pictures.addr, align 4
  %72 = call i8* @nish_str_from_i32(i32 %71)
  %73 = call i8* @nish_str_concat(i8* %70, i8* %72)
  call void @nish_print(i8* %73)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @nish_main() #0 {
entry:
  %index.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %name.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %read.addr = alloca %struct.nish_result.arr.u8.i32*, align 8
  %read.out.1 = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [16 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.9 to i8*))
  %1 = call i32 @nish_read_file(i8* %0, i8** %read.out)
  %2 = load i8*, i8** %read.out, align 8
  %3 = call i8* @nish_alloc_struct(i64 24)
  %4 = bitcast i8* %3 to %struct.nish_result.str.i32*
  %5 = icmp eq i32 %1, 0
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %4, i32 0, i32 0
  store i1 %5, i1* %6, align 1
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %4, i32 0, i32 1
  store i8* %2, i8** %7, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %4, i32 0, i32 2
  store i32 %1, i32* %8, align 4
  store %struct.nish_result.str.i32* %4, %struct.nish_result.str.i32** %index.addr, align 8
  %9 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %index.addr, align 8
  %10 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %9, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  %12 = xor i1 %11, true
  %13 = call i1 @llvm.expect.i1(i1 %12, i1 false)
  br i1 %13, label %if.then, label %if.end

if.then:
  call void @nish_print(i8* bitcast ({ i64, [9 x i8] }* @.str.10 to i8*))
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %14 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %index.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %14, i32 0, i32 1
  %16 = load i8*, i8** %15, align 8
  %17 = call %struct.nish_array* @nish.splitLines(i8* %16)
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %18 = load i64, i64* %forof.idx, align 8
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %20 = load i64, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %21 = icmp ult i64 %18, %20
  br i1 %21, label %forof.body, label %forof.end

forof.body:
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %24 = bitcast i8* %23 to i8**
  %25 = getelementptr inbounds i8*, i8** %24, i64 %18
  %26 = load i8*, i8** %25, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  store i8* %26, i8** %name.addr, align 8
  %27 = call i8* @nish_str_concat(i8* bitcast ({ i64, [16 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*))
  %28 = load i8*, i8** %name.addr, align 8
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = call i8* @nish_str_concat(i8* %29, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*))
  %31 = call i32 @nish_read_bytes(i8* %30, %struct.nish_array** %read.out.1)
  %32 = load %struct.nish_array*, %struct.nish_array** %read.out.1, align 8
  %33 = call i8* @nish_alloc_struct(i64 24)
  %34 = bitcast i8* %33 to %struct.nish_result.arr.u8.i32*
  %35 = icmp eq i32 %31, 0
  %36 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %34, i32 0, i32 0
  store i1 %35, i1* %36, align 1
  %37 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %34, i32 0, i32 1
  store %struct.nish_array* %32, %struct.nish_array** %37, align 8
  %38 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %34, i32 0, i32 2
  store i32 %31, i32* %38, align 4
  store %struct.nish_result.arr.u8.i32* %34, %struct.nish_result.arr.u8.i32** %read.addr, align 8
  %39 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %read.addr, align 8
  %40 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %39, i32 0, i32 0
  %41 = load i1, i1* %40, align 1
  %42 = xor i1 %41, true
  %43 = call i1 @llvm.expect.i1(i1 %42, i1 false)
  br i1 %43, label %if.then.1, label %if.else

if.then.1:
  %44 = load i8*, i8** %name.addr, align 8
  %45 = call i8* @nish_str_concat(i8* %44, i8* bitcast ({ i64, [15 x i8] }* @.str.6 to i8*))
  call void @nish_print(i8* %45)
  br label %if.end.1

if.else:
  %46 = load i8*, i8** %name.addr, align 8
  %47 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %read.addr, align 8
  %48 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %47, i32 0, i32 1
  %49 = load %struct.nish_array*, %struct.nish_array** %48, align 8
  call void @line(i8* %46, %struct.nish_array* %49)
  br label %if.end.1

if.end.1:
  br label %forof.inc

forof.inc:
  %50 = load i64, i64* %forof.idx, align 8
  %51 = add i64 %50, 1
  store i64 %51, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  call void @cut(i8* bitcast ({ i64, [16 x i8] }* @.str.12 to i8*))
  call void @cut(i8* bitcast ({ i64, [23 x i8] }* @.str.13 to i8*))
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!17, !18, !19, !20, !21}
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
!13 = !{!"element i8", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{!"element ptr", !6, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{i32 8, !"cf-protection-branch", i32 1}
!18 = !{i32 8, !"cf-protection-return", i32 1}
!19 = !{i32 8, !"branch-target-enforcement", i32 1}
!20 = !{i32 8, !"sign-return-address", i32 1}
!21 = !{i32 4, !"probe-stack", !"inline-asm"}
