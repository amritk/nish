%struct.nish_result.i32.i32 = type { i1, i32, i32 }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ok \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ok\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"build/test/file_read_at_eof.bin\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"fileOpen err \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"at the end: \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"past the end: \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"across the end: \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c", bytes \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"len 0: \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"closed: \00" }, align 8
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
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #2
declare noundef i32 @nish_write_file_bytes(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 nocapture readonly) #0
declare noundef i32 @nish_file_open(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_file_read_at(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef, i64 noundef, i64 noundef) #0
declare noundef i32 @nish_file_close(i32 noundef) #0
declare void @nish_panic_index(i64 noundef, i64 noundef) #3
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #3

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #4 {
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
  %arr.data = alloca [5 x i8], align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %opened.addr = alloca %struct.nish_result.i32.i32*, align 8
  %fd.addr = alloca i32, align 4
  %buf.addr = alloca %struct.nish_array*, align 8
  %end.addr = alloca i64, align 8
  %near.addr = alloca i64, align 8
  %tail.addr = alloca %struct.nish_result.i32.i32*, align 8
  %start.addr = alloca i64, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [32 x i8] }* @.str.3 to i8*), i8** %path.addr, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 5, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 5, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [5 x i8]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i8*
  %5 = getelementptr inbounds i8, i8* %4, i64 0
  store i8 1, i8* %5, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %6 = getelementptr inbounds i8, i8* %4, i64 1
  store i8 2, i8* %6, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %7 = getelementptr inbounds i8, i8* %4, i64 2
  store i8 3, i8* %7, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %8 = getelementptr inbounds i8, i8* %4, i64 3
  store i8 4, i8* %8, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %9 = getelementptr inbounds i8, i8* %4, i64 4
  store i8 5, i8* %9, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %bytes.addr, align 8
  %10 = load i8*, i8** %path.addr, align 8
  %11 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %12 = call i32 @nish_write_file_bytes(i8* %10, %struct.nish_array* %11)
  %13 = icmp slt i32 %12, 0
  %14 = sub i32 0, %12
  %15 = select i1 %13, i32 %14, i32 0
  %16 = icmp eq i32 %15, 0
  %17 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %16, i1* %17, align 1
  %18 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %15, i32* %18, align 4
  %19 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %20 = load i1, i1* %19, align 1
  %21 = xor i1 %20, true
  %22 = call i1 @llvm.expect.i1(i1 %21, i1 false)
  br i1 %22, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %23 = load i8*, i8** %path.addr, align 8
  %24 = call i32 @nish_file_open(i8* %23)
  %25 = call i8* @nish_alloc_struct(i64 12)
  %26 = bitcast i8* %25 to %struct.nish_result.i32.i32*
  %27 = icmp sge i32 %24, 0
  %28 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %26, i32 0, i32 0
  store i1 %27, i1* %28, align 1
  %29 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %26, i32 0, i32 1
  store i32 %24, i32* %29, align 4
  %30 = sub i32 0, %24
  %31 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %26, i32 0, i32 2
  store i32 %30, i32* %31, align 4
  store %struct.nish_result.i32.i32* %26, %struct.nish_result.i32.i32** %opened.addr, align 8
  %32 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %33 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %32, i32 0, i32 0
  %34 = load i1, i1* %33, align 1
  %35 = xor i1 %34, true
  %36 = call i1 @llvm.expect.i1(i1 %35, i1 false)
  br i1 %36, label %if.then.1, label %if.end.1

if.then.1:
  %37 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %38 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %37, i32 0, i32 2
  %39 = load i32, i32* %38, align 4
  %40 = call i8* @nish_str_from_i32(i32 %39)
  %41 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.4 to i8*), i8* %40)
  call void @nish_print(i8* %41)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %42 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %43 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %42, i32 0, i32 1
  %44 = load i32, i32* %43, align 4
  store i32 %44, i32* %fd.addr, align 4
  %45 = call i8* @nish_alloc_struct(i64 24)
  %46 = bitcast i8* %45 to %struct.nish_array*
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 0
  store i64 8, i64* %47, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 1
  store i64 8, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %49 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memset.p0i8.i64(i8* align 8 %49, i8 0, i64 8, i1 false), !alias.scope !4, !noalias !3
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 2
  store i8* %49, i8** %50, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %46, %struct.nish_array** %buf.addr, align 8
  store i64 5, i64* %end.addr, align 8
  %51 = load i32, i32* %fd.addr, align 4
  %52 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %53 = load i64, i64* %end.addr, align 8
  %54 = call i32 @nish_file_read_at(i32 %51, %struct.nish_array* %52, i64 0, i64 8, i64 %53)
  %55 = call i8* @nish_alloc_struct(i64 12)
  %56 = bitcast i8* %55 to %struct.nish_result.i32.i32*
  %57 = icmp sge i32 %54, 0
  %58 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %56, i32 0, i32 0
  store i1 %57, i1* %58, align 1
  %59 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %56, i32 0, i32 1
  store i32 %54, i32* %59, align 4
  %60 = sub i32 0, %54
  %61 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %56, i32 0, i32 2
  store i32 %60, i32* %61, align 4
  %62 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %56, i32 0, i32 0
  %63 = load i1, i1* %62, align 1
  %64 = insertvalue { i1, i32, i32 } undef, i1 %63, 0
  %65 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %56, i32 0, i32 2
  %66 = load i32, i32* %65, align 4
  %67 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %56, i32 0, i32 1
  %68 = load i32, i32* %67, align 4
  %69 = insertvalue { i1, i32, i32 } %64, i32 %68, 1
  %70 = insertvalue { i1, i32, i32 } %69, i32 %66, 2
  %71 = call i64 @nish_arena_mark()
  %72 = call i8* @read$({ i1, i32, i32 } %70)
  %73 = call i8* @nish_arena_keep(i64 %71, i8* %72)
  %74 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.5 to i8*), i8* %73)
  call void @nish_print(i8* %74)
  %75 = load i32, i32* %fd.addr, align 4
  %76 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %77 = load i64, i64* %end.addr, align 8
  %78 = sext i32 1000 to i64
  %79 = add nsw i64 %77, %78
  %80 = add i64 0, 8
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %76, i64 0, i32 0
  %82 = load i64, i64* %81, align 8
  %83 = icmp ule i64 0, %80
  %84 = icmp ule i64 %80, %82
  %85 = and i1 %83, %84
  br i1 %85, label %net.ok, label %net.fail

net.fail:
  call void @nish_panic_slice(i64 0, i64 %80, i64 %82)
  unreachable

net.ok:
  %86 = call i32 @nish_file_read_at(i32 %75, %struct.nish_array* %76, i64 0, i64 8, i64 %79)
  %87 = call i8* @nish_alloc_struct(i64 12)
  %88 = bitcast i8* %87 to %struct.nish_result.i32.i32*
  %89 = icmp sge i32 %86, 0
  %90 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %88, i32 0, i32 0
  store i1 %89, i1* %90, align 1
  %91 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %88, i32 0, i32 1
  store i32 %86, i32* %91, align 4
  %92 = sub i32 0, %86
  %93 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %88, i32 0, i32 2
  store i32 %92, i32* %93, align 4
  %94 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %88, i32 0, i32 0
  %95 = load i1, i1* %94, align 1
  %96 = insertvalue { i1, i32, i32 } undef, i1 %95, 0
  %97 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %88, i32 0, i32 2
  %98 = load i32, i32* %97, align 4
  %99 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %88, i32 0, i32 1
  %100 = load i32, i32* %99, align 4
  %101 = insertvalue { i1, i32, i32 } %96, i32 %100, 1
  %102 = insertvalue { i1, i32, i32 } %101, i32 %98, 2
  %103 = call i64 @nish_arena_mark()
  %104 = call i8* @read$({ i1, i32, i32 } %102)
  %105 = call i8* @nish_arena_keep(i64 %103, i8* %104)
  %106 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.6 to i8*), i8* %105)
  call void @nish_print(i8* %106)
  store i64 3, i64* %near.addr, align 8
  %107 = load i32, i32* %fd.addr, align 4
  %108 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %109 = load i64, i64* %near.addr, align 8
  %110 = add i64 2, 6
  %111 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %108, i64 0, i32 0
  %112 = load i64, i64* %111, align 8
  %113 = icmp ule i64 2, %110
  %114 = icmp ule i64 %110, %112
  %115 = and i1 %113, %114
  br i1 %115, label %net.ok.1, label %net.fail.1

net.fail.1:
  call void @nish_panic_slice(i64 2, i64 %110, i64 %112)
  unreachable

net.ok.1:
  %116 = call i32 @nish_file_read_at(i32 %107, %struct.nish_array* %108, i64 2, i64 6, i64 %109)
  %117 = call i8* @nish_alloc_struct(i64 12)
  %118 = bitcast i8* %117 to %struct.nish_result.i32.i32*
  %119 = icmp sge i32 %116, 0
  %120 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %118, i32 0, i32 0
  store i1 %119, i1* %120, align 1
  %121 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %118, i32 0, i32 1
  store i32 %116, i32* %121, align 4
  %122 = sub i32 0, %116
  %123 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %118, i32 0, i32 2
  store i32 %122, i32* %123, align 4
  store %struct.nish_result.i32.i32* %118, %struct.nish_result.i32.i32** %tail.addr, align 8
  %124 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %tail.addr, align 8
  %125 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %124, i32 0, i32 0
  %126 = load i1, i1* %125, align 1
  %127 = insertvalue { i1, i32, i32 } undef, i1 %126, 0
  %128 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %124, i32 0, i32 2
  %129 = load i32, i32* %128, align 4
  %130 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %124, i32 0, i32 1
  %131 = load i32, i32* %130, align 4
  %132 = insertvalue { i1, i32, i32 } %127, i32 %131, 1
  %133 = insertvalue { i1, i32, i32 } %132, i32 %129, 2
  %134 = call i64 @nish_arena_mark()
  %135 = call i8* @read$({ i1, i32, i32 } %133)
  %136 = call i8* @nish_arena_keep(i64 %134, i8* %135)
  %137 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.7 to i8*), i8* %136)
  %138 = call i8* @nish_str_concat(i8* %137, i8* bitcast ({ i64, [9 x i8] }* @.str.8 to i8*))
  %139 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %140 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %139, i64 0, i32 0
  %141 = load i64, i64* %140, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %142 = icmp ult i64 2, %141
  br i1 %142, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 2, i64 %141)
  unreachable

bounds.ok:
  %143 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %139, i64 0, i32 2
  %144 = load i8*, i8** %143, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %145 = bitcast i8* %144 to i8*
  %146 = getelementptr inbounds i8, i8* %145, i64 2
  %147 = load i8, i8* %146, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %148 = zext i8 %147 to i64
  %149 = call i8* @nish_str_from_u64(i64 %148)
  %150 = call i8* @nish_str_concat(i8* %138, i8* %149)
  %151 = call i8* @nish_str_concat(i8* %150, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  %152 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %153 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %152, i64 0, i32 0
  %154 = load i64, i64* %153, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %155 = icmp ult i64 3, %154
  br i1 %155, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 3, i64 %154)
  unreachable

bounds.ok.1:
  %156 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %152, i64 0, i32 2
  %157 = load i8*, i8** %156, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %158 = bitcast i8* %157 to i8*
  %159 = getelementptr inbounds i8, i8* %158, i64 3
  %160 = load i8, i8* %159, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %161 = zext i8 %160 to i64
  %162 = call i8* @nish_str_from_u64(i64 %161)
  %163 = call i8* @nish_str_concat(i8* %151, i8* %162)
  call void @nish_print(i8* %163)
  store i64 0, i64* %start.addr, align 8
  %164 = load i32, i32* %fd.addr, align 4
  %165 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %166 = load i64, i64* %start.addr, align 8
  %167 = call i32 @nish_file_read_at(i32 %164, %struct.nish_array* %165, i64 0, i64 0, i64 %166)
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
  %187 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.10 to i8*), i8* %186)
  call void @nish_print(i8* %187)
  %188 = load i32, i32* %fd.addr, align 4
  %189 = call i32 @nish_file_close(i32 %188)
  %190 = icmp slt i32 %189, 0
  %191 = sub i32 0, %189
  %192 = select i1 %190, i32 %191, i32 0
  %193 = icmp eq i32 %192, 0
  %194 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %193, i1* %194, align 1
  %195 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %192, i32* %195, align 4
  %196 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %197 = load i1, i1* %196, align 1
  %198 = insertvalue { i1, i32, i32 } undef, i1 %197, 0
  %199 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  %200 = load i32, i32* %199, align 4
  %201 = insertvalue { i1, i32, i32 } %198, i32 %200, 2
  %202 = call i64 @nish_arena_mark()
  %203 = call i8* @done({ i1, i32, i32 } %201)
  %204 = call i8* @nish_arena_keep(i64 %202, i8* %203)
  %205 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.11 to i8*), i8* %204)
  call void @nish_print(i8* %205)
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
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
