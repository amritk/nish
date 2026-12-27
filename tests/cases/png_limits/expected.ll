%struct.PngImage = type { i32, i32, %struct.nish_array* }
%struct.PngSize = type { i32, i32 }
%struct.nish_result.$PngImage.str = type { i1, %struct.PngImage*, i8* }
%struct.nish_result.$PngSize.str = type { i1, %struct.PngSize*, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.arr.u8.i32 = type { i1, %struct.nish_array*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"build/test/png/\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c".png\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c": no such file\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" by \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"sides of \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"budget 1073\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"format-c2-d8-i0\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"budget 1072\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"budget 0\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"budget -1\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"budget 2147483647\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"over budget with no data\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"bad-idat-none\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"bad-data-over-31-bits\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"the largest, over budget\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"the largest, in budget\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"the largest is \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$PngImage.str* @nish.decodePng(%struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$PngSize.str* @nish.readPngSize(%struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare void @nish.PngImage.constructor(%struct.PngImage* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #1
declare void @nish.PngSize.constructor(%struct.PngSize* noundef nonnull noalias align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noundef i32 @nish_read_bytes(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array** noundef nonnull nocapture writeonly) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1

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

define internal void @tell(i8* noundef nonnull noalias readonly align 8 nocapture %title, i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %budget) #0 {
entry:
  %read.addr = alloca %struct.nish_result.arr.u8.i32*, align 8
  %read.out = alloca %struct.nish_array*, align 8
  %decoded.addr = alloca %struct.nish_result.$PngImage.str*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [16 x i8] }* @.str.0 to i8*), i8* %name)
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*))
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
  %15 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [15 x i8] }* @.str.2 to i8*))
  call void @nish_print(i8* %15)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

if.end:
  %16 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %read.addr, align 8
  %17 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %16, i32 0, i32 1
  %18 = load %struct.nish_array*, %struct.nish_array** %17, align 8
  %19 = call %struct.nish_result.$PngImage.str* @nish.decodePng(%struct.nish_array* %18, i32 %budget)
  store %struct.nish_result.$PngImage.str* %19, %struct.nish_result.$PngImage.str** %decoded.addr, align 8
  %20 = load %struct.nish_result.$PngImage.str*, %struct.nish_result.$PngImage.str** %decoded.addr, align 8
  %21 = getelementptr inbounds %struct.nish_result.$PngImage.str, %struct.nish_result.$PngImage.str* %20, i32 0, i32 0
  %22 = load i1, i1* %21, align 1
  %23 = xor i1 %22, true
  %24 = call i1 @llvm.expect.i1(i1 %23, i1 false)
  br i1 %24, label %if.then.1, label %if.else

if.then.1:
  %25 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.3 to i8*))
  %26 = load %struct.nish_result.$PngImage.str*, %struct.nish_result.$PngImage.str** %decoded.addr, align 8
  %27 = getelementptr inbounds %struct.nish_result.$PngImage.str, %struct.nish_result.$PngImage.str* %26, i32 0, i32 2
  %28 = load i8*, i8** %27, align 8
  %29 = call i8* @nish_str_concat(i8* %25, i8* %28)
  call void @nish_print(i8* %29)
  br label %if.end.1

if.else:
  %30 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.3 to i8*))
  %31 = load %struct.nish_result.$PngImage.str*, %struct.nish_result.$PngImage.str** %decoded.addr, align 8
  %32 = getelementptr inbounds %struct.nish_result.$PngImage.str, %struct.nish_result.$PngImage.str* %31, i32 0, i32 1
  %33 = load %struct.PngImage*, %struct.PngImage** %32, align 8
  %34 = getelementptr inbounds %struct.PngImage, %struct.PngImage* %33, i32 0, i32 0
  %35 = load i32, i32* %34, align 4, !tbaa !5
  %36 = call i8* @nish_str_from_i32(i32 %35)
  %37 = call i8* @nish_str_concat(i8* %30, i8* %36)
  %38 = call i8* @nish_str_concat(i8* %37, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*))
  %39 = load %struct.nish_result.$PngImage.str*, %struct.nish_result.$PngImage.str** %decoded.addr, align 8
  %40 = getelementptr inbounds %struct.nish_result.$PngImage.str, %struct.nish_result.$PngImage.str* %39, i32 0, i32 1
  %41 = load %struct.PngImage*, %struct.PngImage** %40, align 8
  %42 = getelementptr inbounds %struct.PngImage, %struct.PngImage* %41, i32 0, i32 1
  %43 = load i32, i32* %42, align 4, !tbaa !6
  %44 = call i8* @nish_str_from_i32(i32 %43)
  %45 = call i8* @nish_str_concat(i8* %38, i8* %44)
  call void @nish_print(i8* %45)
  br label %if.end.1

if.end.1:
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %huge.addr = alloca i8*, align 8
  %size.addr = alloca %struct.nish_result.arr.u8.i32*, align 8
  %read.out = alloca %struct.nish_array*, align 8
  %start.addr = alloca %struct.nish_array*, align 8
  %byte.addr = alloca i8, align 1
  %forof.idx = alloca i64, align 8
  %read.addr = alloca %struct.nish_result.$PngSize.str*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_from_i32(i32 16384)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.5 to i8*), i8* %0)
  call void @nish_print(i8* %1)
  call void @tell(i8* bitcast ({ i64, [12 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [16 x i8] }* @.str.7 to i8*), i32 1073)
  call void @tell(i8* bitcast ({ i64, [12 x i8] }* @.str.8 to i8*), i8* bitcast ({ i64, [16 x i8] }* @.str.7 to i8*), i32 1072)
  call void @tell(i8* bitcast ({ i64, [9 x i8] }* @.str.9 to i8*), i8* bitcast ({ i64, [16 x i8] }* @.str.7 to i8*), i32 0)
  call void @tell(i8* bitcast ({ i64, [10 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [16 x i8] }* @.str.7 to i8*), i32 -1)
  call void @tell(i8* bitcast ({ i64, [18 x i8] }* @.str.11 to i8*), i8* bitcast ({ i64, [16 x i8] }* @.str.7 to i8*), i32 2147483647)
  call void @tell(i8* bitcast ({ i64, [25 x i8] }* @.str.12 to i8*), i8* bitcast ({ i64, [14 x i8] }* @.str.13 to i8*), i32 1)
  store i8* bitcast ({ i64, [22 x i8] }* @.str.14 to i8*), i8** %huge.addr, align 8
  %2 = load i8*, i8** %huge.addr, align 8
  call void @tell(i8* bitcast ({ i64, [25 x i8] }* @.str.15 to i8*), i8* %2, i32 268435455)
  %3 = load i8*, i8** %huge.addr, align 8
  call void @tell(i8* bitcast ({ i64, [23 x i8] }* @.str.16 to i8*), i8* %3, i32 268435456)
  %4 = load i8*, i8** %huge.addr, align 8
  %5 = call i8* @nish_str_concat(i8* bitcast ({ i64, [16 x i8] }* @.str.0 to i8*), i8* %4)
  %6 = call i8* @nish_str_concat(i8* %5, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*))
  %7 = call i32 @nish_read_bytes(i8* %6, %struct.nish_array** %read.out)
  %8 = load %struct.nish_array*, %struct.nish_array** %read.out, align 8
  %9 = call i8* @nish_alloc_struct(i64 24)
  %10 = bitcast i8* %9 to %struct.nish_result.arr.u8.i32*
  %11 = icmp eq i32 %7, 0
  %12 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %10, i32 0, i32 0
  store i1 %11, i1* %12, align 1
  %13 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %10, i32 0, i32 1
  store %struct.nish_array* %8, %struct.nish_array** %13, align 8
  %14 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %10, i32 0, i32 2
  store i32 %7, i32* %14, align 4
  store %struct.nish_result.arr.u8.i32* %10, %struct.nish_result.arr.u8.i32** %size.addr, align 8
  %15 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %size.addr, align 8
  %16 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %15, i32 0, i32 0
  %17 = load i1, i1* %16, align 1
  %18 = call i1 @llvm.expect.i1(i1 %17, i1 true)
  br i1 %18, label %if.then, label %if.end

if.then:
  %19 = call i8* @nish_alloc_struct(i64 24)
  %20 = bitcast i8* %19 to %struct.nish_array*
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 0
  store i64 0, i64* %21, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 1
  store i64 0, i64* %22, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 2
  store i8* null, i8** %23, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  store %struct.nish_array* %20, %struct.nish_array** %start.addr, align 8
  %24 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %size.addr, align 8
  %25 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %24, i32 0, i32 1
  %26 = load %struct.nish_array*, %struct.nish_array** %25, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %27 = load i64, i64* %forof.idx, align 8
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 0
  %29 = load i64, i64* %28, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %30 = icmp ult i64 %27, %29
  br i1 %30, label %forof.body, label %forof.end

forof.body:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %33 = bitcast i8* %32 to i8*
  %34 = getelementptr inbounds i8, i8* %33, i64 %27
  %35 = load i8, i8* %34, align 1, !alias.scope !11, !noalias !10, !tbaa !19
  store i8 %35, i8* %byte.addr, align 1
  %36 = load %struct.nish_array*, %struct.nish_array** %start.addr, align 8
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 0
  %38 = load i64, i64* %37, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %39 = trunc i64 %38 to i32
  %40 = icmp slt i32 %39, 33
  br i1 %40, label %if.then.1, label %if.end.1

if.then.1:
  %41 = load %struct.nish_array*, %struct.nish_array** %start.addr, align 8
  %42 = load i8, i8* %byte.addr, align 1
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %41, i64 0, i32 0
  %44 = load i64, i64* %43, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %41, i64 0, i32 1
  %46 = load i64, i64* %45, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %47 = icmp eq i64 %44, %46
  br i1 %47, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %41, i64 1)
  br label %push.store

push.store:
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %41, i64 0, i32 2
  %49 = load i8*, i8** %48, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %50 = bitcast i8* %49 to i8*
  %51 = getelementptr inbounds i8, i8* %50, i64 %44
  store i8 %42, i8* %51, align 1, !alias.scope !11, !noalias !10, !tbaa !19
  %52 = add i64 %44, 1
  store i64 %52, i64* %43, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %53 = trunc i64 %52 to i32
  br label %if.end.1

if.end.1:
  br label %forof.inc

forof.inc:
  %54 = load i64, i64* %forof.idx, align 8
  %55 = add i64 %54, 1
  store i64 %55, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %56 = load %struct.nish_array*, %struct.nish_array** %start.addr, align 8
  %57 = call %struct.nish_result.$PngSize.str* @nish.readPngSize(%struct.nish_array* %56)
  store %struct.nish_result.$PngSize.str* %57, %struct.nish_result.$PngSize.str** %read.addr, align 8
  %58 = load %struct.nish_result.$PngSize.str*, %struct.nish_result.$PngSize.str** %read.addr, align 8
  %59 = getelementptr inbounds %struct.nish_result.$PngSize.str, %struct.nish_result.$PngSize.str* %58, i32 0, i32 0
  %60 = load i1, i1* %59, align 1
  %61 = call i1 @llvm.expect.i1(i1 %60, i1 true)
  br i1 %61, label %cond.true, label %cond.false

cond.true:
  %62 = load %struct.nish_result.$PngSize.str*, %struct.nish_result.$PngSize.str** %read.addr, align 8
  %63 = getelementptr inbounds %struct.nish_result.$PngSize.str, %struct.nish_result.$PngSize.str* %62, i32 0, i32 1
  %64 = load %struct.PngSize*, %struct.PngSize** %63, align 8
  %65 = getelementptr inbounds %struct.PngSize, %struct.PngSize* %64, i32 0, i32 0
  %66 = load i32, i32* %65, align 4, !tbaa !21
  %67 = call i8* @nish_str_from_i32(i32 %66)
  %68 = call i8* @nish_str_concat(i8* bitcast ({ i64, [16 x i8] }* @.str.17 to i8*), i8* %67)
  %69 = call i8* @nish_str_concat(i8* %68, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*))
  %70 = load %struct.nish_result.$PngSize.str*, %struct.nish_result.$PngSize.str** %read.addr, align 8
  %71 = getelementptr inbounds %struct.nish_result.$PngSize.str, %struct.nish_result.$PngSize.str* %70, i32 0, i32 1
  %72 = load %struct.PngSize*, %struct.PngSize** %71, align 8
  %73 = getelementptr inbounds %struct.PngSize, %struct.PngSize* %72, i32 0, i32 1
  %74 = load i32, i32* %73, align 4, !tbaa !22
  %75 = call i8* @nish_str_from_i32(i32 %74)
  %76 = call i8* @nish_str_concat(i8* %69, i8* %75)
  br label %cond.end

cond.false:
  %77 = load %struct.nish_result.$PngSize.str*, %struct.nish_result.$PngSize.str** %read.addr, align 8
  %78 = getelementptr inbounds %struct.nish_result.$PngSize.str, %struct.nish_result.$PngSize.str* %77, i32 0, i32 2
  %79 = load i8*, i8** %78, align 8
  br label %cond.end

cond.end:
  %80 = phi i8* [ %76, %cond.true ], [ %79, %cond.false ]
  call void @nish_print(i8* %80)
  br label %if.end

if.end:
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
attributes #3 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!23, !24, !25, !26, !27}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"ptr", !1, i64 0}
!4 = !{!"PngImage", !2, i64 0, !2, i64 4, !3, i64 8}
!5 = !{!4, !2, i64 0}
!6 = !{!4, !2, i64 4}
!7 = !{!"nish array"}
!8 = !{!"header", !7}
!9 = !{!"elements", !7}
!10 = !{!8}
!11 = !{!9}
!12 = !{!"header i64", !1, i64 0}
!13 = !{!"header ptr", !1, i64 0}
!14 = !{!"array header", !12, i64 0, !12, i64 8, !13, i64 16}
!15 = !{!14, !12, i64 0}
!16 = !{!14, !12, i64 8}
!17 = !{!14, !13, i64 16}
!18 = !{!"element i8", !1, i64 0}
!19 = !{!18, !18, i64 0}
!20 = !{!"PngSize", !2, i64 0, !2, i64 4}
!21 = !{!20, !2, i64 0}
!22 = !{!20, !2, i64 4}
!23 = !{i32 8, !"cf-protection-branch", i32 1}
!24 = !{i32 8, !"cf-protection-return", i32 1}
!25 = !{i32 8, !"branch-target-enforcement", i32 1}
!26 = !{i32 8, !"sign-return-address", i32 1}
!27 = !{i32 4, !"probe-stack", !"inline-asm"}
