%struct.nish_result.i32.i32 = type { i1, i32, i32 }
%struct.nish_result.i64.i32 = type { i1, i64, i32 }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ok \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ok\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"build/test/file_read_at_pos.bin\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"fileOpen err \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"negative pos: \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"pos + len past 2^63 - 1: \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"in range: \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"closed: \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"read after close: \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"size after close: \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"closed again: \00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"read on -1: \00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"size of -1: \00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"close -1: \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #2
declare noundef i32 @nish_write_file_bytes(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 nocapture readonly) #0
declare noundef i32 @nish_file_open(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_file_read_at(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef, i64 noundef, i64 noundef) #0
declare noundef i64 @nish_file_size(i32 noundef) #0
declare noundef i32 @nish_file_close(i32 noundef) #0
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i64, i1 } @llvm.ssub.with.overflow.i64(i64, i64) #4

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

define internal noundef nonnull align 8 i8* @read$({ i1, i32, i32 } %r) #0 {
entry:
  %nish_result.i32.i32.obj = alloca %struct.nish_result.i32.i32, align 8
  %0 = extractvalue { i1, i32, i32 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i32, i32 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  store i32 %2, i32* %3, align 4
  %4 = extractvalue { i1, i32, i32 } %r, 2
  %5 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  store i32 %4, i32* %5, align 4
  %6 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  %7 = load i1, i1* %6, align 1
  br i1 %7, label %cond.true, label %cond.false

cond.true:
  %8 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  %9 = load i32, i32* %8, align 4
  %10 = call i8* @nish_str_from_i32(i32 %9)
  %11 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*), i8* %10)
  br label %cond.end

cond.false:
  %12 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  %13 = load i32, i32* %12, align 4
  %14 = call i8* @nish_str_from_i32(i32 %13)
  %15 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* %14)
  br label %cond.end

cond.end:
  %16 = phi i8* [ %11, %cond.true ], [ %15, %cond.false ]
  ret i8* %16
}

define internal noundef nonnull align 8 i8* @sized({ i1, i64, i64 } %r) #0 {
entry:
  %nish_result.i64.i32.obj = alloca %struct.nish_result.i64.i32, align 8
  %0 = extractvalue { i1, i64, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %nish_result.i64.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i64, i64 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %nish_result.i64.i32.obj, i32 0, i32 1
  store i64 %2, i64* %3, align 8
  %4 = extractvalue { i1, i64, i64 } %r, 2
  %5 = trunc i64 %4 to i32
  %6 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %nish_result.i64.i32.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %nish_result.i64.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  br i1 %8, label %cond.true, label %cond.false

cond.true:
  %9 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %nish_result.i64.i32.obj, i32 0, i32 1
  %10 = load i64, i64* %9, align 8
  %11 = call i8* @nish_str_from_i64(i64 %10)
  %12 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*), i8* %11)
  br label %cond.end

cond.false:
  %13 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %nish_result.i64.i32.obj, i32 0, i32 2
  %14 = load i32, i32* %13, align 4
  %15 = call i8* @nish_str_from_i32(i32 %14)
  %16 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* %15)
  br label %cond.end

cond.end:
  %17 = phi i8* [ %12, %cond.true ], [ %16, %cond.false ]
  ret i8* %17
}

define internal noundef nonnull align 8 i8* @done({ i1, i32, i32 } %r) #0 {
entry:
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %0 = extractvalue { i1, i32, i32 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i32, i32 } %r, 2
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %2, i32* %3, align 4
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  br i1 %5, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %6 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  %7 = load i32, i32* %6, align 4
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* %8)
  br label %cond.end

cond.end:
  %10 = phi i8* [ bitcast ({ i64, [3 x i8] }* @.str.2 to i8*), %cond.true ], [ %9, %cond.false ]
  ret i8* %10
}

define noundef i32 @nish_main() #0 {
entry:
  %path.addr = alloca i8*, align 8
  %bytes.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [3 x i8], align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %opened.addr = alloca %struct.nish_result.i32.i32*, align 8
  %fd.addr = alloca i32, align 4
  %buf.addr = alloca %struct.nish_array*, align 8
  %negative.addr = alloca i64, align 8
  %top.addr = alloca i64, align 8
  %start.addr = alloca i64, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %bad.addr = alloca i32, align 4
  %nish_result.void.i32.obj.3 = alloca %struct.nish_result.void.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [32 x i8] }* @.str.3 to i8*), i8** %path.addr, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 3, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 3, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [3 x i8]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i8*
  %5 = getelementptr inbounds i8, i8* %4, i64 0
  store i8 9, i8* %5, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %6 = getelementptr inbounds i8, i8* %4, i64 1
  store i8 8, i8* %6, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %7 = getelementptr inbounds i8, i8* %4, i64 2
  store i8 7, i8* %7, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %bytes.addr, align 8
  %8 = load i8*, i8** %path.addr, align 8
  %9 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %10 = call i32 @nish_write_file_bytes(i8* %8, %struct.nish_array* %9)
  %11 = icmp slt i32 %10, 0
  %12 = sub i32 0, %10
  %13 = select i1 %11, i32 %12, i32 0
  %14 = icmp eq i32 %13, 0
  %15 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %14, i1* %15, align 1
  %16 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %13, i32* %16, align 4
  %17 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %18 = load i1, i1* %17, align 1
  %19 = xor i1 %18, true
  %20 = call i1 @llvm.expect.i1(i1 %19, i1 false)
  br i1 %20, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %21 = load i8*, i8** %path.addr, align 8
  %22 = call i32 @nish_file_open(i8* %21)
  %23 = call i8* @nish_alloc_struct(i64 12)
  %24 = bitcast i8* %23 to %struct.nish_result.i32.i32*
  %25 = icmp sge i32 %22, 0
  %26 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %24, i32 0, i32 0
  store i1 %25, i1* %26, align 1
  %27 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %24, i32 0, i32 1
  store i32 %22, i32* %27, align 4
  %28 = sub i32 0, %22
  %29 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %24, i32 0, i32 2
  store i32 %28, i32* %29, align 4
  store %struct.nish_result.i32.i32* %24, %struct.nish_result.i32.i32** %opened.addr, align 8
  %30 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %31 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %30, i32 0, i32 0
  %32 = load i1, i1* %31, align 1
  %33 = xor i1 %32, true
  %34 = call i1 @llvm.expect.i1(i1 %33, i1 false)
  br i1 %34, label %if.then.1, label %if.end.1

if.then.1:
  %35 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %36 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %35, i32 0, i32 2
  %37 = load i32, i32* %36, align 4
  %38 = call i8* @nish_str_from_i32(i32 %37)
  %39 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.4 to i8*), i8* %38)
  call void @nish_print(i8* %39)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %40 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %41 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %40, i32 0, i32 1
  %42 = load i32, i32* %41, align 4
  store i32 %42, i32* %fd.addr, align 4
  %43 = call i8* @nish_alloc_struct(i64 24)
  %44 = bitcast i8* %43 to %struct.nish_array*
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 0
  store i64 4, i64* %45, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 1
  store i64 4, i64* %46, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %47 = call i8* @nish_alloc_struct(i64 4)
  call void @llvm.memset.p0i8.i64(i8* align 8 %47, i8 0, i64 4, i1 false), !alias.scope !4, !noalias !3
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 2
  store i8* %47, i8** %48, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %44, %struct.nish_array** %buf.addr, align 8
  store i64 -1, i64* %negative.addr, align 8
  %49 = load i32, i32* %fd.addr, align 4
  %50 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %51 = load i64, i64* %negative.addr, align 8
  %52 = call i32 @nish_file_read_at(i32 %49, %struct.nish_array* %50, i64 0, i64 4, i64 %51)
  %53 = call i8* @nish_alloc_struct(i64 12)
  %54 = bitcast i8* %53 to %struct.nish_result.i32.i32*
  %55 = icmp sge i32 %52, 0
  %56 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %54, i32 0, i32 0
  store i1 %55, i1* %56, align 1
  %57 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %54, i32 0, i32 1
  store i32 %52, i32* %57, align 4
  %58 = sub i32 0, %52
  %59 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %54, i32 0, i32 2
  store i32 %58, i32* %59, align 4
  %60 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %54, i32 0, i32 0
  %61 = load i1, i1* %60, align 1
  %62 = insertvalue { i1, i32, i32 } undef, i1 %61, 0
  %63 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %54, i32 0, i32 2
  %64 = load i32, i32* %63, align 4
  %65 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %54, i32 0, i32 1
  %66 = load i32, i32* %65, align 4
  %67 = insertvalue { i1, i32, i32 } %62, i32 %66, 1
  %68 = insertvalue { i1, i32, i32 } %67, i32 %64, 2
  %69 = call i64 @nish_arena_mark()
  %70 = call i8* @read$({ i1, i32, i32 } %68)
  %71 = call i8* @nish_arena_keep(i64 %69, i8* %70)
  %72 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.5 to i8*), i8* %71)
  call void @nish_print(i8* %72)
  %73 = sext i32 1 to i64
  %74 = shl i64 %73, 63
  %75 = xor i64 %74, -1
  %76 = sext i32 2 to i64
  %77 = call { i64, i1 } @llvm.ssub.with.overflow.i64(i64 %75, i64 %76)
  %78 = extractvalue { i64, i1 } %77, 0
  %79 = extractvalue { i64, i1 } %77, 1
  br i1 %79, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i64 %78, i64* %top.addr, align 8
  %80 = load i32, i32* %fd.addr, align 4
  %81 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %82 = load i64, i64* %top.addr, align 8
  %83 = add i64 0, 4
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %81, i64 0, i32 0
  %85 = load i64, i64* %84, align 8
  %86 = icmp ule i64 0, %83
  %87 = icmp ule i64 %83, %85
  %88 = and i1 %86, %87
  br i1 %88, label %net.ok, label %net.fail

net.fail:
  call void @nish_panic_slice(i64 0, i64 %83, i64 %85)
  unreachable

net.ok:
  %89 = call i32 @nish_file_read_at(i32 %80, %struct.nish_array* %81, i64 0, i64 4, i64 %82)
  %90 = call i8* @nish_alloc_struct(i64 12)
  %91 = bitcast i8* %90 to %struct.nish_result.i32.i32*
  %92 = icmp sge i32 %89, 0
  %93 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %91, i32 0, i32 0
  store i1 %92, i1* %93, align 1
  %94 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %91, i32 0, i32 1
  store i32 %89, i32* %94, align 4
  %95 = sub i32 0, %89
  %96 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %91, i32 0, i32 2
  store i32 %95, i32* %96, align 4
  %97 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %91, i32 0, i32 0
  %98 = load i1, i1* %97, align 1
  %99 = insertvalue { i1, i32, i32 } undef, i1 %98, 0
  %100 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %91, i32 0, i32 2
  %101 = load i32, i32* %100, align 4
  %102 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %91, i32 0, i32 1
  %103 = load i32, i32* %102, align 4
  %104 = insertvalue { i1, i32, i32 } %99, i32 %103, 1
  %105 = insertvalue { i1, i32, i32 } %104, i32 %101, 2
  %106 = call i64 @nish_arena_mark()
  %107 = call i8* @read$({ i1, i32, i32 } %105)
  %108 = call i8* @nish_arena_keep(i64 %106, i8* %107)
  %109 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.6 to i8*), i8* %108)
  call void @nish_print(i8* %109)
  store i64 0, i64* %start.addr, align 8
  %110 = load i32, i32* %fd.addr, align 4
  %111 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %112 = load i64, i64* %start.addr, align 8
  %113 = add i64 0, 4
  %114 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %111, i64 0, i32 0
  %115 = load i64, i64* %114, align 8
  %116 = icmp ule i64 0, %113
  %117 = icmp ule i64 %113, %115
  %118 = and i1 %116, %117
  br i1 %118, label %net.ok.1, label %net.fail.1

net.fail.1:
  call void @nish_panic_slice(i64 0, i64 %113, i64 %115)
  unreachable

net.ok.1:
  %119 = call i32 @nish_file_read_at(i32 %110, %struct.nish_array* %111, i64 0, i64 4, i64 %112)
  %120 = call i8* @nish_alloc_struct(i64 12)
  %121 = bitcast i8* %120 to %struct.nish_result.i32.i32*
  %122 = icmp sge i32 %119, 0
  %123 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %121, i32 0, i32 0
  store i1 %122, i1* %123, align 1
  %124 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %121, i32 0, i32 1
  store i32 %119, i32* %124, align 4
  %125 = sub i32 0, %119
  %126 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %121, i32 0, i32 2
  store i32 %125, i32* %126, align 4
  %127 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %121, i32 0, i32 0
  %128 = load i1, i1* %127, align 1
  %129 = insertvalue { i1, i32, i32 } undef, i1 %128, 0
  %130 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %121, i32 0, i32 2
  %131 = load i32, i32* %130, align 4
  %132 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %121, i32 0, i32 1
  %133 = load i32, i32* %132, align 4
  %134 = insertvalue { i1, i32, i32 } %129, i32 %133, 1
  %135 = insertvalue { i1, i32, i32 } %134, i32 %131, 2
  %136 = call i64 @nish_arena_mark()
  %137 = call i8* @read$({ i1, i32, i32 } %135)
  %138 = call i8* @nish_arena_keep(i64 %136, i8* %137)
  %139 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.7 to i8*), i8* %138)
  call void @nish_print(i8* %139)
  %140 = load i32, i32* %fd.addr, align 4
  %141 = call i32 @nish_file_close(i32 %140)
  %142 = icmp slt i32 %141, 0
  %143 = sub i32 0, %141
  %144 = select i1 %142, i32 %143, i32 0
  %145 = icmp eq i32 %144, 0
  %146 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %145, i1* %146, align 1
  %147 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %144, i32* %147, align 4
  %148 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %149 = load i1, i1* %148, align 1
  %150 = insertvalue { i1, i32, i32 } undef, i1 %149, 0
  %151 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  %152 = load i32, i32* %151, align 4
  %153 = insertvalue { i1, i32, i32 } %150, i32 %152, 2
  %154 = call i64 @nish_arena_mark()
  %155 = call i8* @done({ i1, i32, i32 } %153)
  %156 = call i8* @nish_arena_keep(i64 %154, i8* %155)
  %157 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.8 to i8*), i8* %156)
  call void @nish_print(i8* %157)
  %158 = load i32, i32* %fd.addr, align 4
  %159 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %160 = load i64, i64* %start.addr, align 8
  %161 = add i64 0, 4
  %162 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %159, i64 0, i32 0
  %163 = load i64, i64* %162, align 8
  %164 = icmp ule i64 0, %161
  %165 = icmp ule i64 %161, %163
  %166 = and i1 %164, %165
  br i1 %166, label %net.ok.2, label %net.fail.2

net.fail.2:
  call void @nish_panic_slice(i64 0, i64 %161, i64 %163)
  unreachable

net.ok.2:
  %167 = call i32 @nish_file_read_at(i32 %158, %struct.nish_array* %159, i64 0, i64 4, i64 %160)
  %168 = call i8* @nish_alloc_struct(i64 12)
  %169 = bitcast i8* %168 to %struct.nish_result.i32.i32*
  %170 = icmp sge i32 %167, 0
  %171 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %169, i32 0, i32 0
  store i1 %170, i1* %171, align 1
  %172 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %169, i32 0, i32 1
  store i32 %167, i32* %172, align 4
  %173 = sub i32 0, %167
  %174 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %169, i32 0, i32 2
  store i32 %173, i32* %174, align 4
  %175 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %169, i32 0, i32 0
  %176 = load i1, i1* %175, align 1
  %177 = insertvalue { i1, i32, i32 } undef, i1 %176, 0
  %178 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %169, i32 0, i32 2
  %179 = load i32, i32* %178, align 4
  %180 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %169, i32 0, i32 1
  %181 = load i32, i32* %180, align 4
  %182 = insertvalue { i1, i32, i32 } %177, i32 %181, 1
  %183 = insertvalue { i1, i32, i32 } %182, i32 %179, 2
  %184 = call i64 @nish_arena_mark()
  %185 = call i8* @read$({ i1, i32, i32 } %183)
  %186 = call i8* @nish_arena_keep(i64 %184, i8* %185)
  %187 = call i8* @nish_str_concat(i8* bitcast ({ i64, [19 x i8] }* @.str.9 to i8*), i8* %186)
  call void @nish_print(i8* %187)
  %188 = load i32, i32* %fd.addr, align 4
  %189 = call i64 @nish_file_size(i32 %188)
  %190 = icmp slt i64 %189, 0
  %191 = sub i64 0, %189
  %192 = trunc i64 %191 to i32
  %193 = select i1 %190, i32 %192, i32 0
  %194 = call i8* @nish_alloc_struct(i64 24)
  %195 = bitcast i8* %194 to %struct.nish_result.i64.i32*
  %196 = icmp eq i32 %193, 0
  %197 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %195, i32 0, i32 0
  store i1 %196, i1* %197, align 1
  %198 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %195, i32 0, i32 1
  store i64 %189, i64* %198, align 8
  %199 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %195, i32 0, i32 2
  store i32 %193, i32* %199, align 4
  %200 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %195, i32 0, i32 0
  %201 = load i1, i1* %200, align 1
  %202 = insertvalue { i1, i64, i64 } undef, i1 %201, 0
  %203 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %195, i32 0, i32 2
  %204 = load i32, i32* %203, align 4
  %205 = zext i32 %204 to i64
  %206 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %195, i32 0, i32 1
  %207 = load i64, i64* %206, align 8
  %208 = insertvalue { i1, i64, i64 } %202, i64 %207, 1
  %209 = insertvalue { i1, i64, i64 } %208, i64 %205, 2
  %210 = call i64 @nish_arena_mark()
  %211 = call i8* @sized({ i1, i64, i64 } %209)
  %212 = call i8* @nish_arena_keep(i64 %210, i8* %211)
  %213 = call i8* @nish_str_concat(i8* bitcast ({ i64, [19 x i8] }* @.str.10 to i8*), i8* %212)
  call void @nish_print(i8* %213)
  %214 = load i32, i32* %fd.addr, align 4
  %215 = call i32 @nish_file_close(i32 %214)
  %216 = icmp slt i32 %215, 0
  %217 = sub i32 0, %215
  %218 = select i1 %216, i32 %217, i32 0
  %219 = icmp eq i32 %218, 0
  %220 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %219, i1* %220, align 1
  %221 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %218, i32* %221, align 4
  %222 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %223 = load i1, i1* %222, align 1
  %224 = insertvalue { i1, i32, i32 } undef, i1 %223, 0
  %225 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  %226 = load i32, i32* %225, align 4
  %227 = insertvalue { i1, i32, i32 } %224, i32 %226, 2
  %228 = call i64 @nish_arena_mark()
  %229 = call i8* @done({ i1, i32, i32 } %227)
  %230 = call i8* @nish_arena_keep(i64 %228, i8* %229)
  %231 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.11 to i8*), i8* %230)
  call void @nish_print(i8* %231)
  store i32 -1, i32* %bad.addr, align 4
  %232 = load i32, i32* %bad.addr, align 4
  %233 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %234 = load i64, i64* %start.addr, align 8
  %235 = add i64 0, 4
  %236 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %233, i64 0, i32 0
  %237 = load i64, i64* %236, align 8
  %238 = icmp ule i64 0, %235
  %239 = icmp ule i64 %235, %237
  %240 = and i1 %238, %239
  br i1 %240, label %net.ok.3, label %net.fail.3

net.fail.3:
  call void @nish_panic_slice(i64 0, i64 %235, i64 %237)
  unreachable

net.ok.3:
  %241 = call i32 @nish_file_read_at(i32 %232, %struct.nish_array* %233, i64 0, i64 4, i64 %234)
  %242 = call i8* @nish_alloc_struct(i64 12)
  %243 = bitcast i8* %242 to %struct.nish_result.i32.i32*
  %244 = icmp sge i32 %241, 0
  %245 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %243, i32 0, i32 0
  store i1 %244, i1* %245, align 1
  %246 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %243, i32 0, i32 1
  store i32 %241, i32* %246, align 4
  %247 = sub i32 0, %241
  %248 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %243, i32 0, i32 2
  store i32 %247, i32* %248, align 4
  %249 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %243, i32 0, i32 0
  %250 = load i1, i1* %249, align 1
  %251 = insertvalue { i1, i32, i32 } undef, i1 %250, 0
  %252 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %243, i32 0, i32 2
  %253 = load i32, i32* %252, align 4
  %254 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %243, i32 0, i32 1
  %255 = load i32, i32* %254, align 4
  %256 = insertvalue { i1, i32, i32 } %251, i32 %255, 1
  %257 = insertvalue { i1, i32, i32 } %256, i32 %253, 2
  %258 = call i64 @nish_arena_mark()
  %259 = call i8* @read$({ i1, i32, i32 } %257)
  %260 = call i8* @nish_arena_keep(i64 %258, i8* %259)
  %261 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.12 to i8*), i8* %260)
  call void @nish_print(i8* %261)
  %262 = load i32, i32* %bad.addr, align 4
  %263 = call i64 @nish_file_size(i32 %262)
  %264 = icmp slt i64 %263, 0
  %265 = sub i64 0, %263
  %266 = trunc i64 %265 to i32
  %267 = select i1 %264, i32 %266, i32 0
  %268 = call i8* @nish_alloc_struct(i64 24)
  %269 = bitcast i8* %268 to %struct.nish_result.i64.i32*
  %270 = icmp eq i32 %267, 0
  %271 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %269, i32 0, i32 0
  store i1 %270, i1* %271, align 1
  %272 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %269, i32 0, i32 1
  store i64 %263, i64* %272, align 8
  %273 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %269, i32 0, i32 2
  store i32 %267, i32* %273, align 4
  %274 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %269, i32 0, i32 0
  %275 = load i1, i1* %274, align 1
  %276 = insertvalue { i1, i64, i64 } undef, i1 %275, 0
  %277 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %269, i32 0, i32 2
  %278 = load i32, i32* %277, align 4
  %279 = zext i32 %278 to i64
  %280 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %269, i32 0, i32 1
  %281 = load i64, i64* %280, align 8
  %282 = insertvalue { i1, i64, i64 } %276, i64 %281, 1
  %283 = insertvalue { i1, i64, i64 } %282, i64 %279, 2
  %284 = call i64 @nish_arena_mark()
  %285 = call i8* @sized({ i1, i64, i64 } %283)
  %286 = call i8* @nish_arena_keep(i64 %284, i8* %285)
  %287 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.13 to i8*), i8* %286)
  call void @nish_print(i8* %287)
  %288 = load i32, i32* %bad.addr, align 4
  %289 = call i32 @nish_file_close(i32 %288)
  %290 = icmp slt i32 %289, 0
  %291 = sub i32 0, %289
  %292 = select i1 %290, i32 %291, i32 0
  %293 = icmp eq i32 %292, 0
  %294 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %293, i1* %294, align 1
  %295 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %292, i32* %295, align 4
  %296 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  %297 = load i1, i1* %296, align 1
  %298 = insertvalue { i1, i32, i32 } undef, i1 %297, 0
  %299 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  %300 = load i32, i32* %299, align 4
  %301 = insertvalue { i1, i32, i32 } %298, i32 %300, 2
  %302 = call i64 @nish_arena_mark()
  %303 = call i8* @done({ i1, i32, i32 } %301)
  %304 = call i8* @nish_arena_keep(i64 %302, i8* %303)
  %305 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.14 to i8*), i8* %304)
  call void @nish_print(i8* %305)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!15, !16, !17, !18, !19}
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
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
