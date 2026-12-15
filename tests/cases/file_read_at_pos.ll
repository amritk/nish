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
  br i1 %19, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %20 = load i8*, i8** %path.addr, align 8
  %21 = call i32 @nish_file_open(i8* %20)
  %22 = call i8* @nish_alloc_struct(i64 12)
  %23 = bitcast i8* %22 to %struct.nish_result.i32.i32*
  %24 = icmp sge i32 %21, 0
  %25 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %23, i32 0, i32 0
  store i1 %24, i1* %25, align 1
  %26 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %23, i32 0, i32 1
  store i32 %21, i32* %26, align 4
  %27 = sub i32 0, %21
  %28 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %23, i32 0, i32 2
  store i32 %27, i32* %28, align 4
  store %struct.nish_result.i32.i32* %23, %struct.nish_result.i32.i32** %opened.addr, align 8
  %29 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %30 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %29, i32 0, i32 0
  %31 = load i1, i1* %30, align 1
  %32 = xor i1 %31, true
  br i1 %32, label %if.then.1, label %if.end.1

if.then.1:
  %33 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %34 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %33, i32 0, i32 2
  %35 = load i32, i32* %34, align 4
  %36 = call i8* @nish_str_from_i32(i32 %35)
  %37 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.4 to i8*), i8* %36)
  call void @nish_print(i8* %37)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %38 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %39 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %38, i32 0, i32 1
  %40 = load i32, i32* %39, align 4
  store i32 %40, i32* %fd.addr, align 4
  %41 = call i8* @nish_alloc_struct(i64 24)
  %42 = bitcast i8* %41 to %struct.nish_array*
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 0
  store i64 4, i64* %43, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 1
  store i64 4, i64* %44, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %45 = call i8* @nish_alloc_struct(i64 4)
  call void @llvm.memset.p0i8.i64(i8* align 8 %45, i8 0, i64 4, i1 false), !alias.scope !4, !noalias !3
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 2
  store i8* %45, i8** %46, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %42, %struct.nish_array** %buf.addr, align 8
  store i64 -1, i64* %negative.addr, align 8
  %47 = load i32, i32* %fd.addr, align 4
  %48 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %49 = load i64, i64* %negative.addr, align 8
  %50 = call i32 @nish_file_read_at(i32 %47, %struct.nish_array* %48, i64 0, i64 4, i64 %49)
  %51 = call i8* @nish_alloc_struct(i64 12)
  %52 = bitcast i8* %51 to %struct.nish_result.i32.i32*
  %53 = icmp sge i32 %50, 0
  %54 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %52, i32 0, i32 0
  store i1 %53, i1* %54, align 1
  %55 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %52, i32 0, i32 1
  store i32 %50, i32* %55, align 4
  %56 = sub i32 0, %50
  %57 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %52, i32 0, i32 2
  store i32 %56, i32* %57, align 4
  %58 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %52, i32 0, i32 0
  %59 = load i1, i1* %58, align 1
  %60 = insertvalue { i1, i32, i32 } undef, i1 %59, 0
  %61 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %52, i32 0, i32 2
  %62 = load i32, i32* %61, align 4
  %63 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %52, i32 0, i32 1
  %64 = load i32, i32* %63, align 4
  %65 = insertvalue { i1, i32, i32 } %60, i32 %64, 1
  %66 = insertvalue { i1, i32, i32 } %65, i32 %62, 2
  %67 = call i64 @nish_arena_mark()
  %68 = call i8* @read$({ i1, i32, i32 } %66)
  %69 = call i8* @nish_arena_keep(i64 %67, i8* %68)
  %70 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.5 to i8*), i8* %69)
  call void @nish_print(i8* %70)
  %71 = sext i32 1 to i64
  %72 = shl i64 %71, 63
  %73 = xor i64 %72, -1
  %74 = sext i32 2 to i64
  %75 = call { i64, i1 } @llvm.ssub.with.overflow.i64(i64 %73, i64 %74)
  %76 = extractvalue { i64, i1 } %75, 0
  %77 = extractvalue { i64, i1 } %75, 1
  br i1 %77, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i64 %76, i64* %top.addr, align 8
  %78 = load i32, i32* %fd.addr, align 4
  %79 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %80 = load i64, i64* %top.addr, align 8
  %81 = add i64 0, 4
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %79, i64 0, i32 0
  %83 = load i64, i64* %82, align 8
  %84 = icmp ule i64 0, %81
  %85 = icmp ule i64 %81, %83
  %86 = and i1 %84, %85
  br i1 %86, label %net.ok, label %net.fail

net.fail:
  call void @nish_panic_slice(i64 0, i64 %81, i64 %83)
  unreachable

net.ok:
  %87 = call i32 @nish_file_read_at(i32 %78, %struct.nish_array* %79, i64 0, i64 4, i64 %80)
  %88 = call i8* @nish_alloc_struct(i64 12)
  %89 = bitcast i8* %88 to %struct.nish_result.i32.i32*
  %90 = icmp sge i32 %87, 0
  %91 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %89, i32 0, i32 0
  store i1 %90, i1* %91, align 1
  %92 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %89, i32 0, i32 1
  store i32 %87, i32* %92, align 4
  %93 = sub i32 0, %87
  %94 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %89, i32 0, i32 2
  store i32 %93, i32* %94, align 4
  %95 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %89, i32 0, i32 0
  %96 = load i1, i1* %95, align 1
  %97 = insertvalue { i1, i32, i32 } undef, i1 %96, 0
  %98 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %89, i32 0, i32 2
  %99 = load i32, i32* %98, align 4
  %100 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %89, i32 0, i32 1
  %101 = load i32, i32* %100, align 4
  %102 = insertvalue { i1, i32, i32 } %97, i32 %101, 1
  %103 = insertvalue { i1, i32, i32 } %102, i32 %99, 2
  %104 = call i64 @nish_arena_mark()
  %105 = call i8* @read$({ i1, i32, i32 } %103)
  %106 = call i8* @nish_arena_keep(i64 %104, i8* %105)
  %107 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.6 to i8*), i8* %106)
  call void @nish_print(i8* %107)
  store i64 0, i64* %start.addr, align 8
  %108 = load i32, i32* %fd.addr, align 4
  %109 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %110 = load i64, i64* %start.addr, align 8
  %111 = add i64 0, 4
  %112 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %109, i64 0, i32 0
  %113 = load i64, i64* %112, align 8
  %114 = icmp ule i64 0, %111
  %115 = icmp ule i64 %111, %113
  %116 = and i1 %114, %115
  br i1 %116, label %net.ok.1, label %net.fail.1

net.fail.1:
  call void @nish_panic_slice(i64 0, i64 %111, i64 %113)
  unreachable

net.ok.1:
  %117 = call i32 @nish_file_read_at(i32 %108, %struct.nish_array* %109, i64 0, i64 4, i64 %110)
  %118 = call i8* @nish_alloc_struct(i64 12)
  %119 = bitcast i8* %118 to %struct.nish_result.i32.i32*
  %120 = icmp sge i32 %117, 0
  %121 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %119, i32 0, i32 0
  store i1 %120, i1* %121, align 1
  %122 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %119, i32 0, i32 1
  store i32 %117, i32* %122, align 4
  %123 = sub i32 0, %117
  %124 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %119, i32 0, i32 2
  store i32 %123, i32* %124, align 4
  %125 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %119, i32 0, i32 0
  %126 = load i1, i1* %125, align 1
  %127 = insertvalue { i1, i32, i32 } undef, i1 %126, 0
  %128 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %119, i32 0, i32 2
  %129 = load i32, i32* %128, align 4
  %130 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %119, i32 0, i32 1
  %131 = load i32, i32* %130, align 4
  %132 = insertvalue { i1, i32, i32 } %127, i32 %131, 1
  %133 = insertvalue { i1, i32, i32 } %132, i32 %129, 2
  %134 = call i64 @nish_arena_mark()
  %135 = call i8* @read$({ i1, i32, i32 } %133)
  %136 = call i8* @nish_arena_keep(i64 %134, i8* %135)
  %137 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.7 to i8*), i8* %136)
  call void @nish_print(i8* %137)
  %138 = load i32, i32* %fd.addr, align 4
  %139 = call i32 @nish_file_close(i32 %138)
  %140 = icmp slt i32 %139, 0
  %141 = sub i32 0, %139
  %142 = select i1 %140, i32 %141, i32 0
  %143 = icmp eq i32 %142, 0
  %144 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %143, i1* %144, align 1
  %145 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %142, i32* %145, align 4
  %146 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %147 = load i1, i1* %146, align 1
  %148 = insertvalue { i1, i32, i32 } undef, i1 %147, 0
  %149 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  %150 = load i32, i32* %149, align 4
  %151 = insertvalue { i1, i32, i32 } %148, i32 %150, 2
  %152 = call i64 @nish_arena_mark()
  %153 = call i8* @done({ i1, i32, i32 } %151)
  %154 = call i8* @nish_arena_keep(i64 %152, i8* %153)
  %155 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.8 to i8*), i8* %154)
  call void @nish_print(i8* %155)
  %156 = load i32, i32* %fd.addr, align 4
  %157 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %158 = load i64, i64* %start.addr, align 8
  %159 = add i64 0, 4
  %160 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %157, i64 0, i32 0
  %161 = load i64, i64* %160, align 8
  %162 = icmp ule i64 0, %159
  %163 = icmp ule i64 %159, %161
  %164 = and i1 %162, %163
  br i1 %164, label %net.ok.2, label %net.fail.2

net.fail.2:
  call void @nish_panic_slice(i64 0, i64 %159, i64 %161)
  unreachable

net.ok.2:
  %165 = call i32 @nish_file_read_at(i32 %156, %struct.nish_array* %157, i64 0, i64 4, i64 %158)
  %166 = call i8* @nish_alloc_struct(i64 12)
  %167 = bitcast i8* %166 to %struct.nish_result.i32.i32*
  %168 = icmp sge i32 %165, 0
  %169 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %167, i32 0, i32 0
  store i1 %168, i1* %169, align 1
  %170 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %167, i32 0, i32 1
  store i32 %165, i32* %170, align 4
  %171 = sub i32 0, %165
  %172 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %167, i32 0, i32 2
  store i32 %171, i32* %172, align 4
  %173 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %167, i32 0, i32 0
  %174 = load i1, i1* %173, align 1
  %175 = insertvalue { i1, i32, i32 } undef, i1 %174, 0
  %176 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %167, i32 0, i32 2
  %177 = load i32, i32* %176, align 4
  %178 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %167, i32 0, i32 1
  %179 = load i32, i32* %178, align 4
  %180 = insertvalue { i1, i32, i32 } %175, i32 %179, 1
  %181 = insertvalue { i1, i32, i32 } %180, i32 %177, 2
  %182 = call i64 @nish_arena_mark()
  %183 = call i8* @read$({ i1, i32, i32 } %181)
  %184 = call i8* @nish_arena_keep(i64 %182, i8* %183)
  %185 = call i8* @nish_str_concat(i8* bitcast ({ i64, [19 x i8] }* @.str.9 to i8*), i8* %184)
  call void @nish_print(i8* %185)
  %186 = load i32, i32* %fd.addr, align 4
  %187 = call i64 @nish_file_size(i32 %186)
  %188 = icmp slt i64 %187, 0
  %189 = sub i64 0, %187
  %190 = trunc i64 %189 to i32
  %191 = select i1 %188, i32 %190, i32 0
  %192 = call i8* @nish_alloc_struct(i64 24)
  %193 = bitcast i8* %192 to %struct.nish_result.i64.i32*
  %194 = icmp eq i32 %191, 0
  %195 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %193, i32 0, i32 0
  store i1 %194, i1* %195, align 1
  %196 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %193, i32 0, i32 1
  store i64 %187, i64* %196, align 8
  %197 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %193, i32 0, i32 2
  store i32 %191, i32* %197, align 4
  %198 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %193, i32 0, i32 0
  %199 = load i1, i1* %198, align 1
  %200 = insertvalue { i1, i64, i64 } undef, i1 %199, 0
  %201 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %193, i32 0, i32 2
  %202 = load i32, i32* %201, align 4
  %203 = zext i32 %202 to i64
  %204 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %193, i32 0, i32 1
  %205 = load i64, i64* %204, align 8
  %206 = insertvalue { i1, i64, i64 } %200, i64 %205, 1
  %207 = insertvalue { i1, i64, i64 } %206, i64 %203, 2
  %208 = call i64 @nish_arena_mark()
  %209 = call i8* @sized({ i1, i64, i64 } %207)
  %210 = call i8* @nish_arena_keep(i64 %208, i8* %209)
  %211 = call i8* @nish_str_concat(i8* bitcast ({ i64, [19 x i8] }* @.str.10 to i8*), i8* %210)
  call void @nish_print(i8* %211)
  %212 = load i32, i32* %fd.addr, align 4
  %213 = call i32 @nish_file_close(i32 %212)
  %214 = icmp slt i32 %213, 0
  %215 = sub i32 0, %213
  %216 = select i1 %214, i32 %215, i32 0
  %217 = icmp eq i32 %216, 0
  %218 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %217, i1* %218, align 1
  %219 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %216, i32* %219, align 4
  %220 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %221 = load i1, i1* %220, align 1
  %222 = insertvalue { i1, i32, i32 } undef, i1 %221, 0
  %223 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  %224 = load i32, i32* %223, align 4
  %225 = insertvalue { i1, i32, i32 } %222, i32 %224, 2
  %226 = call i64 @nish_arena_mark()
  %227 = call i8* @done({ i1, i32, i32 } %225)
  %228 = call i8* @nish_arena_keep(i64 %226, i8* %227)
  %229 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.11 to i8*), i8* %228)
  call void @nish_print(i8* %229)
  store i32 -1, i32* %bad.addr, align 4
  %230 = load i32, i32* %bad.addr, align 4
  %231 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %232 = load i64, i64* %start.addr, align 8
  %233 = add i64 0, 4
  %234 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %231, i64 0, i32 0
  %235 = load i64, i64* %234, align 8
  %236 = icmp ule i64 0, %233
  %237 = icmp ule i64 %233, %235
  %238 = and i1 %236, %237
  br i1 %238, label %net.ok.3, label %net.fail.3

net.fail.3:
  call void @nish_panic_slice(i64 0, i64 %233, i64 %235)
  unreachable

net.ok.3:
  %239 = call i32 @nish_file_read_at(i32 %230, %struct.nish_array* %231, i64 0, i64 4, i64 %232)
  %240 = call i8* @nish_alloc_struct(i64 12)
  %241 = bitcast i8* %240 to %struct.nish_result.i32.i32*
  %242 = icmp sge i32 %239, 0
  %243 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %241, i32 0, i32 0
  store i1 %242, i1* %243, align 1
  %244 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %241, i32 0, i32 1
  store i32 %239, i32* %244, align 4
  %245 = sub i32 0, %239
  %246 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %241, i32 0, i32 2
  store i32 %245, i32* %246, align 4
  %247 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %241, i32 0, i32 0
  %248 = load i1, i1* %247, align 1
  %249 = insertvalue { i1, i32, i32 } undef, i1 %248, 0
  %250 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %241, i32 0, i32 2
  %251 = load i32, i32* %250, align 4
  %252 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %241, i32 0, i32 1
  %253 = load i32, i32* %252, align 4
  %254 = insertvalue { i1, i32, i32 } %249, i32 %253, 1
  %255 = insertvalue { i1, i32, i32 } %254, i32 %251, 2
  %256 = call i64 @nish_arena_mark()
  %257 = call i8* @read$({ i1, i32, i32 } %255)
  %258 = call i8* @nish_arena_keep(i64 %256, i8* %257)
  %259 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.12 to i8*), i8* %258)
  call void @nish_print(i8* %259)
  %260 = load i32, i32* %bad.addr, align 4
  %261 = call i64 @nish_file_size(i32 %260)
  %262 = icmp slt i64 %261, 0
  %263 = sub i64 0, %261
  %264 = trunc i64 %263 to i32
  %265 = select i1 %262, i32 %264, i32 0
  %266 = call i8* @nish_alloc_struct(i64 24)
  %267 = bitcast i8* %266 to %struct.nish_result.i64.i32*
  %268 = icmp eq i32 %265, 0
  %269 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %267, i32 0, i32 0
  store i1 %268, i1* %269, align 1
  %270 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %267, i32 0, i32 1
  store i64 %261, i64* %270, align 8
  %271 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %267, i32 0, i32 2
  store i32 %265, i32* %271, align 4
  %272 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %267, i32 0, i32 0
  %273 = load i1, i1* %272, align 1
  %274 = insertvalue { i1, i64, i64 } undef, i1 %273, 0
  %275 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %267, i32 0, i32 2
  %276 = load i32, i32* %275, align 4
  %277 = zext i32 %276 to i64
  %278 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %267, i32 0, i32 1
  %279 = load i64, i64* %278, align 8
  %280 = insertvalue { i1, i64, i64 } %274, i64 %279, 1
  %281 = insertvalue { i1, i64, i64 } %280, i64 %277, 2
  %282 = call i64 @nish_arena_mark()
  %283 = call i8* @sized({ i1, i64, i64 } %281)
  %284 = call i8* @nish_arena_keep(i64 %282, i8* %283)
  %285 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.13 to i8*), i8* %284)
  call void @nish_print(i8* %285)
  %286 = load i32, i32* %bad.addr, align 4
  %287 = call i32 @nish_file_close(i32 %286)
  %288 = icmp slt i32 %287, 0
  %289 = sub i32 0, %287
  %290 = select i1 %288, i32 %289, i32 0
  %291 = icmp eq i32 %290, 0
  %292 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %291, i1* %292, align 1
  %293 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %290, i32* %293, align 4
  %294 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  %295 = load i1, i1* %294, align 1
  %296 = insertvalue { i1, i32, i32 } undef, i1 %295, 0
  %297 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  %298 = load i32, i32* %297, align 4
  %299 = insertvalue { i1, i32, i32 } %296, i32 %298, 2
  %300 = call i64 @nish_arena_mark()
  %301 = call i8* @done({ i1, i32, i32 } %299)
  %302 = call i8* @nish_arena_keep(i64 %300, i8* %301)
  %303 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.14 to i8*), i8* %302)
  call void @nish_print(i8* %303)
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
