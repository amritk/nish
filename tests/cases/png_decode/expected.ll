%struct.PngImage = type { i32, i32, %struct.nish_array* }
%struct.PngSize = type { i32, i32 }
%struct.nish_result.$PngImage.str = type { i1, %struct.PngImage*, i8* }
%struct.nish_result.$PngSize.str = type { i1, %struct.PngSize*, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.arr.u8.i32 = type { i1, %struct.nish_array*, i32 }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c" bytes, not \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"byte \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" is \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c", not \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"build/test/png/\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c".png\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c".rgba\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"no such file\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"readPngSize and decodePng differ\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"format\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"filter\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"clear\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"size\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"chunks\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"wide\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c".index\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c": no index\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" right\00" }, align 8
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
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noundef i32 @nish_read_file(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #0
declare noundef i32 @nish_read_bytes(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array** noundef nonnull nocapture writeonly) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #5
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #5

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

define internal noundef nonnull align 8 i8* @difference(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %got, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %want) #0 {
entry:
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %got, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %want, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = trunc i64 %4 to i32
  %6 = icmp ne i32 %2, %5
  br i1 %6, label %if.then, label %if.end

if.then:
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %got, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = trunc i64 %8 to i32
  %10 = call i8* @nish_str_from_i32(i32 %9)
  %11 = call i8* @nish_str_concat(i8* %10, i8* bitcast ({ i64, [13 x i8] }* @.str.0 to i8*))
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %want, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = trunc i64 %13 to i32
  %15 = call i8* @nish_str_from_i32(i32 %14)
  %16 = call i8* @nish_str_concat(i8* %11, i8* %15)
  ret i8* %16

if.end:
  store i32 0, i32* %i.addr, align 4
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %got, i64 0, i32 0
  %18 = load i64, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %got, i64 0, i32 2
  %20 = load i8*, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %want, i64 0, i32 0
  %22 = load i64, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %want, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %25 = load i32, i32* %i.addr, align 4
  %26 = trunc i64 %18 to i32
  %27 = icmp slt i32 %25, %26
  br i1 %27, label %land.rhs, label %land.end

land.rhs:
  %28 = load i32, i32* %i.addr, align 4
  %29 = trunc i64 %22 to i32
  %30 = icmp slt i32 %28, %29
  br label %land.end

land.end:
  %31 = phi i1 [ false, %for.cond ], [ %30, %land.rhs ]
  br i1 %31, label %for.body, label %for.end

for.body:
  %32 = load i32, i32* %i.addr, align 4
  %33 = sext i32 %32 to i64
  %34 = bitcast i8* %20 to i8*
  %35 = getelementptr inbounds i8, i8* %34, i64 %33
  %36 = load i8, i8* %35, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %37 = load i32, i32* %i.addr, align 4
  %38 = sext i32 %37 to i64
  %39 = bitcast i8* %24 to i8*
  %40 = getelementptr inbounds i8, i8* %39, i64 %38
  %41 = load i8, i8* %40, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %42 = icmp ne i8 %36, %41
  br i1 %42, label %if.then.1, label %if.end.1

if.then.1:
  %43 = load i32, i32* %i.addr, align 4
  %44 = call i8* @nish_str_from_i32(i32 %43)
  %45 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*), i8* %44)
  %46 = call i8* @nish_str_concat(i8* %45, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  %47 = load i32, i32* %i.addr, align 4
  %48 = sext i32 %47 to i64
  %49 = bitcast i8* %20 to i8*
  %50 = getelementptr inbounds i8, i8* %49, i64 %48
  %51 = load i8, i8* %50, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %52 = zext i8 %51 to i32
  %53 = call i8* @nish_str_from_i32(i32 %52)
  %54 = call i8* @nish_str_concat(i8* %46, i8* %53)
  %55 = call i8* @nish_str_concat(i8* %54, i8* bitcast ({ i64, [7 x i8] }* @.str.3 to i8*))
  %56 = load i32, i32* %i.addr, align 4
  %57 = sext i32 %56 to i64
  %58 = bitcast i8* %24 to i8*
  %59 = getelementptr inbounds i8, i8* %58, i64 %57
  %60 = load i8, i8* %59, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %61 = zext i8 %60 to i32
  %62 = call i8* @nish_str_from_i32(i32 %61)
  %63 = call i8* @nish_str_concat(i8* %55, i8* %62)
  ret i8* %63

if.end.1:
  br label %for.inc

for.inc:
  %64 = load i32, i32* %i.addr, align 4
  %65 = add nsw i32 %64, 1
  store i32 %65, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.4 to i8*)
}

define internal noundef nonnull align 8 i8* @check(i8* noundef nonnull noalias readonly align 8 nocapture %name) #0 {
entry:
  %png.addr = alloca %struct.nish_result.arr.u8.i32*, align 8
  %read.out = alloca %struct.nish_array*, align 8
  %want.addr = alloca %struct.nish_result.arr.u8.i32*, align 8
  %read.out.1 = alloca %struct.nish_array*, align 8
  %size.addr = alloca %struct.nish_result.$PngSize.str*, align 8
  %decoded.addr = alloca %struct.nish_result.$PngImage.str*, align 8
  %width.addr = alloca i32, align 4
  %height.addr = alloca i32, align 4
  %pixels.addr = alloca %struct.nish_array*, align 8
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [16 x i8] }* @.str.5 to i8*), i8* %name)
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*))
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
  store %struct.nish_result.arr.u8.i32* %5, %struct.nish_result.arr.u8.i32** %png.addr, align 8
  %10 = call i8* @nish_str_concat(i8* bitcast ({ i64, [16 x i8] }* @.str.5 to i8*), i8* %name)
  %11 = call i8* @nish_str_concat(i8* %10, i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*))
  %12 = call i32 @nish_read_bytes(i8* %11, %struct.nish_array** %read.out.1)
  %13 = load %struct.nish_array*, %struct.nish_array** %read.out.1, align 8
  %14 = call i8* @nish_alloc_struct(i64 24)
  %15 = bitcast i8* %14 to %struct.nish_result.arr.u8.i32*
  %16 = icmp eq i32 %12, 0
  %17 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %15, i32 0, i32 0
  store i1 %16, i1* %17, align 1
  %18 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %15, i32 0, i32 1
  store %struct.nish_array* %13, %struct.nish_array** %18, align 8
  %19 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %15, i32 0, i32 2
  store i32 %12, i32* %19, align 4
  store %struct.nish_result.arr.u8.i32* %15, %struct.nish_result.arr.u8.i32** %want.addr, align 8
  %20 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %png.addr, align 8
  %21 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %20, i32 0, i32 0
  %22 = load i1, i1* %21, align 1
  %23 = xor i1 %22, true
  %24 = call i1 @llvm.expect.i1(i1 %23, i1 false)
  br i1 %24, label %lor.end, label %lor.rhs

lor.rhs:
  %25 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %want.addr, align 8
  %26 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %25, i32 0, i32 0
  %27 = load i1, i1* %26, align 1
  %28 = xor i1 %27, true
  %29 = call i1 @llvm.expect.i1(i1 %28, i1 false)
  br label %lor.end

lor.end:
  %30 = phi i1 [ true, %entry ], [ %29, %lor.rhs ]
  br i1 %30, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [13 x i8] }* @.str.8 to i8*)

if.end:
  %31 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %png.addr, align 8
  %32 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %31, i32 0, i32 1
  %33 = load %struct.nish_array*, %struct.nish_array** %32, align 8
  %34 = call %struct.nish_result.$PngSize.str* @nish.readPngSize(%struct.nish_array* %33)
  store %struct.nish_result.$PngSize.str* %34, %struct.nish_result.$PngSize.str** %size.addr, align 8
  %35 = load %struct.nish_result.$PngSize.str*, %struct.nish_result.$PngSize.str** %size.addr, align 8
  %36 = getelementptr inbounds %struct.nish_result.$PngSize.str, %struct.nish_result.$PngSize.str* %35, i32 0, i32 0
  %37 = load i1, i1* %36, align 1
  %38 = xor i1 %37, true
  %39 = call i1 @llvm.expect.i1(i1 %38, i1 false)
  br i1 %39, label %if.then.1, label %if.end.1

if.then.1:
  %40 = load %struct.nish_result.$PngSize.str*, %struct.nish_result.$PngSize.str** %size.addr, align 8
  %41 = getelementptr inbounds %struct.nish_result.$PngSize.str, %struct.nish_result.$PngSize.str* %40, i32 0, i32 2
  %42 = load i8*, i8** %41, align 8
  ret i8* %42

if.end.1:
  %43 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %png.addr, align 8
  %44 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %43, i32 0, i32 1
  %45 = load %struct.nish_array*, %struct.nish_array** %44, align 8
  %46 = load %struct.nish_result.$PngSize.str*, %struct.nish_result.$PngSize.str** %size.addr, align 8
  %47 = getelementptr inbounds %struct.nish_result.$PngSize.str, %struct.nish_result.$PngSize.str* %46, i32 0, i32 1
  %48 = load %struct.PngSize*, %struct.PngSize** %47, align 8
  %49 = getelementptr inbounds %struct.PngSize, %struct.PngSize* %48, i32 0, i32 0
  %50 = load i32, i32* %49, align 4, !tbaa !16
  %51 = load %struct.nish_result.$PngSize.str*, %struct.nish_result.$PngSize.str** %size.addr, align 8
  %52 = getelementptr inbounds %struct.nish_result.$PngSize.str, %struct.nish_result.$PngSize.str* %51, i32 0, i32 1
  %53 = load %struct.PngSize*, %struct.PngSize** %52, align 8
  %54 = getelementptr inbounds %struct.PngSize, %struct.PngSize* %53, i32 0, i32 1
  %55 = load i32, i32* %54, align 4, !tbaa !17
  %56 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %50, i32 %55)
  %57 = extractvalue { i32, i1 } %56, 0
  %58 = extractvalue { i32, i1 } %56, 1
  br i1 %58, label %ovf.fail, label %ovf.ok

ovf.ok:
  %59 = call %struct.nish_result.$PngImage.str* @nish.decodePng(%struct.nish_array* %45, i32 %57)
  store %struct.nish_result.$PngImage.str* %59, %struct.nish_result.$PngImage.str** %decoded.addr, align 8
  %60 = load %struct.nish_result.$PngImage.str*, %struct.nish_result.$PngImage.str** %decoded.addr, align 8
  %61 = getelementptr inbounds %struct.nish_result.$PngImage.str, %struct.nish_result.$PngImage.str* %60, i32 0, i32 0
  %62 = load i1, i1* %61, align 1
  %63 = xor i1 %62, true
  %64 = call i1 @llvm.expect.i1(i1 %63, i1 false)
  br i1 %64, label %if.then.2, label %if.end.2

if.then.2:
  %65 = load %struct.nish_result.$PngImage.str*, %struct.nish_result.$PngImage.str** %decoded.addr, align 8
  %66 = getelementptr inbounds %struct.nish_result.$PngImage.str, %struct.nish_result.$PngImage.str* %65, i32 0, i32 2
  %67 = load i8*, i8** %66, align 8
  ret i8* %67

if.end.2:
  %68 = load %struct.nish_result.$PngImage.str*, %struct.nish_result.$PngImage.str** %decoded.addr, align 8
  %69 = getelementptr inbounds %struct.nish_result.$PngImage.str, %struct.nish_result.$PngImage.str* %68, i32 0, i32 1
  %70 = load %struct.PngImage*, %struct.PngImage** %69, align 8
  %71 = getelementptr inbounds %struct.PngImage, %struct.PngImage* %70, i32 0, i32 0
  %72 = load i32, i32* %71, align 4, !tbaa !20
  store i32 %72, i32* %width.addr, align 4
  %73 = load %struct.nish_result.$PngImage.str*, %struct.nish_result.$PngImage.str** %decoded.addr, align 8
  %74 = getelementptr inbounds %struct.nish_result.$PngImage.str, %struct.nish_result.$PngImage.str* %73, i32 0, i32 1
  %75 = load %struct.PngImage*, %struct.PngImage** %74, align 8
  %76 = getelementptr inbounds %struct.PngImage, %struct.PngImage* %75, i32 0, i32 1
  %77 = load i32, i32* %76, align 4, !tbaa !21
  store i32 %77, i32* %height.addr, align 4
  %78 = load %struct.nish_result.$PngImage.str*, %struct.nish_result.$PngImage.str** %decoded.addr, align 8
  %79 = getelementptr inbounds %struct.nish_result.$PngImage.str, %struct.nish_result.$PngImage.str* %78, i32 0, i32 1
  %80 = load %struct.PngImage*, %struct.PngImage** %79, align 8
  %81 = getelementptr inbounds %struct.PngImage, %struct.PngImage* %80, i32 0, i32 2
  %82 = load %struct.nish_array*, %struct.nish_array** %81, align 8, !tbaa !22
  store %struct.nish_array* %82, %struct.nish_array** %pixels.addr, align 8
  %83 = load i32, i32* %width.addr, align 4
  %84 = load %struct.nish_result.$PngSize.str*, %struct.nish_result.$PngSize.str** %size.addr, align 8
  %85 = getelementptr inbounds %struct.nish_result.$PngSize.str, %struct.nish_result.$PngSize.str* %84, i32 0, i32 1
  %86 = load %struct.PngSize*, %struct.PngSize** %85, align 8
  %87 = getelementptr inbounds %struct.PngSize, %struct.PngSize* %86, i32 0, i32 0
  %88 = load i32, i32* %87, align 4, !tbaa !16
  %89 = icmp ne i32 %83, %88
  br i1 %89, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %90 = load i32, i32* %height.addr, align 4
  %91 = load %struct.nish_result.$PngSize.str*, %struct.nish_result.$PngSize.str** %size.addr, align 8
  %92 = getelementptr inbounds %struct.nish_result.$PngSize.str, %struct.nish_result.$PngSize.str* %91, i32 0, i32 1
  %93 = load %struct.PngSize*, %struct.PngSize** %92, align 8
  %94 = getelementptr inbounds %struct.PngSize, %struct.PngSize* %93, i32 0, i32 1
  %95 = load i32, i32* %94, align 4, !tbaa !17
  %96 = icmp ne i32 %90, %95
  br label %lor.end.1

lor.end.1:
  %97 = phi i1 [ true, %if.end.2 ], [ %96, %lor.rhs.1 ]
  br i1 %97, label %if.then.3, label %if.end.3

if.then.3:
  ret i8* bitcast ({ i64, [33 x i8] }* @.str.9 to i8*)

if.end.3:
  %98 = load %struct.nish_array*, %struct.nish_array** %pixels.addr, align 8
  %99 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %want.addr, align 8
  %100 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %99, i32 0, i32 1
  %101 = load %struct.nish_array*, %struct.nish_array** %100, align 8
  %102 = call i64 @nish_arena_mark()
  %103 = call i8* @difference(%struct.nish_array* %98, %struct.nish_array* %101)
  %104 = call i8* @nish_arena_keep(i64 %102, i8* %103)
  ret i8* %104

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define noundef i32 @nish_main() #0 {
entry:
  %group.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [6 x i8*], align 8
  %index.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %right.addr = alloca i32, align 4
  %name.addr = alloca i8*, align 8
  %forof.idx.1 = alloca i64, align 8
  %wrong.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 6, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 6, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !23
  %2 = bitcast [6 x i8*]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = bitcast i8* %2 to i8**
  %5 = getelementptr inbounds i8*, i8** %4, i64 0
  store i8* bitcast ({ i64, [7 x i8] }* @.str.10 to i8*), i8** %5, align 8, !alias.scope !4, !noalias !3, !tbaa !25
  %6 = getelementptr inbounds i8*, i8** %4, i64 1
  store i8* bitcast ({ i64, [7 x i8] }* @.str.11 to i8*), i8** %6, align 8, !alias.scope !4, !noalias !3, !tbaa !25
  %7 = getelementptr inbounds i8*, i8** %4, i64 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*), i8** %7, align 8, !alias.scope !4, !noalias !3, !tbaa !25
  %8 = getelementptr inbounds i8*, i8** %4, i64 3
  store i8* bitcast ({ i64, [5 x i8] }* @.str.13 to i8*), i8** %8, align 8, !alias.scope !4, !noalias !3, !tbaa !25
  %9 = getelementptr inbounds i8*, i8** %4, i64 4
  store i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*), i8** %9, align 8, !alias.scope !4, !noalias !3, !tbaa !25
  %10 = getelementptr inbounds i8*, i8** %4, i64 5
  store i8* bitcast ({ i64, [5 x i8] }* @.str.15 to i8*), i8** %10, align 8, !alias.scope !4, !noalias !3, !tbaa !25
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %11 = load i64, i64* %forof.idx, align 8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = icmp ult i64 %11, %13
  br i1 %14, label %forof.body, label %forof.end

forof.body:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  %19 = load i8*, i8** %18, align 8, !alias.scope !4, !noalias !3, !tbaa !25
  store i8* %19, i8** %group.addr, align 8
  %20 = load i8*, i8** %group.addr, align 8
  %21 = call i8* @nish_str_concat(i8* bitcast ({ i64, [16 x i8] }* @.str.5 to i8*), i8* %20)
  %22 = call i8* @nish_str_concat(i8* %21, i8* bitcast ({ i64, [7 x i8] }* @.str.16 to i8*))
  %23 = call i32 @nish_read_file(i8* %22, i8** %read.out)
  %24 = load i8*, i8** %read.out, align 8
  %25 = call i8* @nish_alloc_struct(i64 24)
  %26 = bitcast i8* %25 to %struct.nish_result.str.i32*
  %27 = icmp eq i32 %23, 0
  %28 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %26, i32 0, i32 0
  store i1 %27, i1* %28, align 1
  %29 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %26, i32 0, i32 1
  store i8* %24, i8** %29, align 8
  %30 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %26, i32 0, i32 2
  store i32 %23, i32* %30, align 4
  store %struct.nish_result.str.i32* %26, %struct.nish_result.str.i32** %index.addr, align 8
  %31 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %index.addr, align 8
  %32 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %31, i32 0, i32 0
  %33 = load i1, i1* %32, align 1
  %34 = xor i1 %33, true
  %35 = call i1 @llvm.expect.i1(i1 %34, i1 false)
  br i1 %35, label %if.then, label %if.end

if.then:
  %36 = load i8*, i8** %group.addr, align 8
  %37 = call i8* @nish_str_concat(i8* %36, i8* bitcast ({ i64, [11 x i8] }* @.str.17 to i8*))
  call void @nish_print(i8* %37)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  store i32 0, i32* %right.addr, align 4
  %38 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %index.addr, align 8
  %39 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %38, i32 0, i32 1
  %40 = load i8*, i8** %39, align 8
  %41 = call %struct.nish_array* @nish.splitLines(i8* %40)
  store i64 0, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.cond.1:
  %42 = load i64, i64* %forof.idx.1, align 8
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %41, i64 0, i32 0
  %44 = load i64, i64* %43, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %45 = icmp ult i64 %42, %44
  br i1 %45, label %forof.body.1, label %forof.end.1

forof.body.1:
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %41, i64 0, i32 2
  %47 = load i8*, i8** %46, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %48 = bitcast i8* %47 to i8**
  %49 = getelementptr inbounds i8*, i8** %48, i64 %42
  %50 = load i8*, i8** %49, align 8, !alias.scope !4, !noalias !3, !tbaa !25
  store i8* %50, i8** %name.addr, align 8
  %51 = load i8*, i8** %name.addr, align 8
  %52 = call i8* @check(i8* %51)
  store i8* %52, i8** %wrong.addr, align 8
  %53 = load i8*, i8** %wrong.addr, align 8
  %54 = call zeroext i1 @nish_str_eq(i8* %53, i8* bitcast ({ i64, [1 x i8] }* @.str.4 to i8*))
  br i1 %54, label %if.then.1, label %if.else

if.then.1:
  %55 = load i32, i32* %right.addr, align 4
  %56 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %55, i32 1)
  %57 = extractvalue { i32, i1 } %56, 0
  %58 = extractvalue { i32, i1 } %56, 1
  br i1 %58, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %57, i32* %right.addr, align 4
  br label %if.end.1

if.else:
  %59 = load i8*, i8** %name.addr, align 8
  %60 = call i8* @nish_str_concat(i8* %59, i8* bitcast ({ i64, [3 x i8] }* @.str.18 to i8*))
  %61 = load i8*, i8** %wrong.addr, align 8
  %62 = call i8* @nish_str_concat(i8* %60, i8* %61)
  call void @nish_print(i8* %62)
  br label %if.end.1

if.end.1:
  br label %forof.inc.1

forof.inc.1:
  %63 = load i64, i64* %forof.idx.1, align 8
  %64 = add i64 %63, 1
  store i64 %64, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.end.1:
  %65 = load i8*, i8** %group.addr, align 8
  %66 = call i8* @nish_str_concat(i8* %65, i8* bitcast ({ i64, [3 x i8] }* @.str.18 to i8*))
  %67 = load i32, i32* %right.addr, align 4
  %68 = call i8* @nish_str_from_i32(i32 %67)
  %69 = call i8* @nish_str_concat(i8* %66, i8* %68)
  %70 = call i8* @nish_str_concat(i8* %69, i8* bitcast ({ i64, [7 x i8] }* @.str.19 to i8*))
  call void @nish_print(i8* %70)
  br label %forof.inc

forof.inc:
  %71 = load i64, i64* %forof.idx, align 8
  %72 = add i64 %71, 1
  store i64 %72, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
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
attributes #3 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!26, !27, !28, !29, !30}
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
!11 = !{!9, !8, i64 16}
!12 = !{!"element i8", !6, i64 0}
!13 = !{!12, !12, i64 0}
!14 = !{!"i32", !6, i64 0}
!15 = !{!"PngSize", !14, i64 0, !14, i64 4}
!16 = !{!15, !14, i64 0}
!17 = !{!15, !14, i64 4}
!18 = !{!"ptr", !6, i64 0}
!19 = !{!"PngImage", !14, i64 0, !14, i64 4, !18, i64 8}
!20 = !{!19, !14, i64 0}
!21 = !{!19, !14, i64 4}
!22 = !{!19, !18, i64 8}
!23 = !{!9, !7, i64 8}
!24 = !{!"element ptr", !6, i64 0}
!25 = !{!24, !24, i64 0}
!26 = !{i32 8, !"cf-protection-branch", i32 1}
!27 = !{i32 8, !"cf-protection-return", i32 1}
!28 = !{i32 8, !"branch-target-enforcement", i32 1}
!29 = !{i32 8, !"sign-return-address", i32 1}
!30 = !{i32 4, !"probe-stack", !"inline-asm"}
