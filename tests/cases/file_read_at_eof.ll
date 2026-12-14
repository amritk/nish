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
  br i1 %21, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %22 = load i8*, i8** %path.addr, align 8
  %23 = call i32 @nish_file_open(i8* %22)
  %24 = call i8* @nish_alloc_struct(i64 12)
  %25 = bitcast i8* %24 to %struct.nish_result.i32.i32*
  %26 = icmp sge i32 %23, 0
  %27 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %25, i32 0, i32 0
  store i1 %26, i1* %27, align 1
  %28 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %25, i32 0, i32 1
  store i32 %23, i32* %28, align 4
  %29 = sub i32 0, %23
  %30 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %25, i32 0, i32 2
  store i32 %29, i32* %30, align 4
  store %struct.nish_result.i32.i32* %25, %struct.nish_result.i32.i32** %opened.addr, align 8
  %31 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %32 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %31, i32 0, i32 0
  %33 = load i1, i1* %32, align 1
  %34 = xor i1 %33, true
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
  store i64 8, i64* %45, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 1
  store i64 8, i64* %46, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %47 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memset.p0i8.i64(i8* align 8 %47, i8 0, i64 8, i1 false), !alias.scope !4, !noalias !3
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 2
  store i8* %47, i8** %48, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %44, %struct.nish_array** %buf.addr, align 8
  store i64 5, i64* %end.addr, align 8
  %49 = load i32, i32* %fd.addr, align 4
  %50 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %51 = load i64, i64* %end.addr, align 8
  %52 = call i32 @nish_file_read_at(i32 %49, %struct.nish_array* %50, i64 0, i64 8, i64 %51)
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
  %72 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.5 to i8*), i8* %71)
  call void @nish_print(i8* %72)
  %73 = load i32, i32* %fd.addr, align 4
  %74 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %75 = load i64, i64* %end.addr, align 8
  %76 = sext i32 1000 to i64
  %77 = add nsw i64 %75, %76
  %78 = add i64 0, 8
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %74, i64 0, i32 0
  %80 = load i64, i64* %79, align 8
  %81 = icmp ule i64 0, %78
  %82 = icmp ule i64 %78, %80
  %83 = and i1 %81, %82
  br i1 %83, label %net.ok, label %net.fail

net.fail:
  call void @nish_panic_slice(i64 0, i64 %78, i64 %80)
  unreachable

net.ok:
  %84 = call i32 @nish_file_read_at(i32 %73, %struct.nish_array* %74, i64 0, i64 8, i64 %77)
  %85 = call i8* @nish_alloc_struct(i64 12)
  %86 = bitcast i8* %85 to %struct.nish_result.i32.i32*
  %87 = icmp sge i32 %84, 0
  %88 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %86, i32 0, i32 0
  store i1 %87, i1* %88, align 1
  %89 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %86, i32 0, i32 1
  store i32 %84, i32* %89, align 4
  %90 = sub i32 0, %84
  %91 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %86, i32 0, i32 2
  store i32 %90, i32* %91, align 4
  %92 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %86, i32 0, i32 0
  %93 = load i1, i1* %92, align 1
  %94 = insertvalue { i1, i32, i32 } undef, i1 %93, 0
  %95 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %86, i32 0, i32 2
  %96 = load i32, i32* %95, align 4
  %97 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %86, i32 0, i32 1
  %98 = load i32, i32* %97, align 4
  %99 = insertvalue { i1, i32, i32 } %94, i32 %98, 1
  %100 = insertvalue { i1, i32, i32 } %99, i32 %96, 2
  %101 = call i64 @nish_arena_mark()
  %102 = call i8* @read$({ i1, i32, i32 } %100)
  %103 = call i8* @nish_arena_keep(i64 %101, i8* %102)
  %104 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.6 to i8*), i8* %103)
  call void @nish_print(i8* %104)
  store i64 3, i64* %near.addr, align 8
  %105 = load i32, i32* %fd.addr, align 4
  %106 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %107 = load i64, i64* %near.addr, align 8
  %108 = add i64 2, 6
  %109 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %106, i64 0, i32 0
  %110 = load i64, i64* %109, align 8
  %111 = icmp ule i64 2, %108
  %112 = icmp ule i64 %108, %110
  %113 = and i1 %111, %112
  br i1 %113, label %net.ok.1, label %net.fail.1

net.fail.1:
  call void @nish_panic_slice(i64 2, i64 %108, i64 %110)
  unreachable

net.ok.1:
  %114 = call i32 @nish_file_read_at(i32 %105, %struct.nish_array* %106, i64 2, i64 6, i64 %107)
  %115 = call i8* @nish_alloc_struct(i64 12)
  %116 = bitcast i8* %115 to %struct.nish_result.i32.i32*
  %117 = icmp sge i32 %114, 0
  %118 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %116, i32 0, i32 0
  store i1 %117, i1* %118, align 1
  %119 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %116, i32 0, i32 1
  store i32 %114, i32* %119, align 4
  %120 = sub i32 0, %114
  %121 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %116, i32 0, i32 2
  store i32 %120, i32* %121, align 4
  store %struct.nish_result.i32.i32* %116, %struct.nish_result.i32.i32** %tail.addr, align 8
  %122 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %tail.addr, align 8
  %123 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %122, i32 0, i32 0
  %124 = load i1, i1* %123, align 1
  %125 = insertvalue { i1, i32, i32 } undef, i1 %124, 0
  %126 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %122, i32 0, i32 2
  %127 = load i32, i32* %126, align 4
  %128 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %122, i32 0, i32 1
  %129 = load i32, i32* %128, align 4
  %130 = insertvalue { i1, i32, i32 } %125, i32 %129, 1
  %131 = insertvalue { i1, i32, i32 } %130, i32 %127, 2
  %132 = call i64 @nish_arena_mark()
  %133 = call i8* @read$({ i1, i32, i32 } %131)
  %134 = call i8* @nish_arena_keep(i64 %132, i8* %133)
  %135 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.7 to i8*), i8* %134)
  %136 = call i8* @nish_str_concat(i8* %135, i8* bitcast ({ i64, [9 x i8] }* @.str.8 to i8*))
  %137 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %138 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %137, i64 0, i32 0
  %139 = load i64, i64* %138, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %140 = icmp ult i64 2, %139
  br i1 %140, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 2, i64 %139)
  unreachable

bounds.ok:
  %141 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %137, i64 0, i32 2
  %142 = load i8*, i8** %141, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %143 = bitcast i8* %142 to i8*
  %144 = getelementptr inbounds i8, i8* %143, i64 2
  %145 = load i8, i8* %144, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %146 = zext i8 %145 to i64
  %147 = call i8* @nish_str_from_u64(i64 %146)
  %148 = call i8* @nish_str_concat(i8* %136, i8* %147)
  %149 = call i8* @nish_str_concat(i8* %148, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  %150 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %151 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %150, i64 0, i32 0
  %152 = load i64, i64* %151, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %153 = icmp ult i64 3, %152
  br i1 %153, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 3, i64 %152)
  unreachable

bounds.ok.1:
  %154 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %150, i64 0, i32 2
  %155 = load i8*, i8** %154, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %156 = bitcast i8* %155 to i8*
  %157 = getelementptr inbounds i8, i8* %156, i64 3
  %158 = load i8, i8* %157, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %159 = zext i8 %158 to i64
  %160 = call i8* @nish_str_from_u64(i64 %159)
  %161 = call i8* @nish_str_concat(i8* %149, i8* %160)
  call void @nish_print(i8* %161)
  store i64 0, i64* %start.addr, align 8
  %162 = load i32, i32* %fd.addr, align 4
  %163 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %164 = load i64, i64* %start.addr, align 8
  %165 = call i32 @nish_file_read_at(i32 %162, %struct.nish_array* %163, i64 0, i64 0, i64 %164)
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
  %185 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.10 to i8*), i8* %184)
  call void @nish_print(i8* %185)
  %186 = load i32, i32* %fd.addr, align 4
  %187 = call i32 @nish_file_close(i32 %186)
  %188 = icmp slt i32 %187, 0
  %189 = sub i32 0, %187
  %190 = select i1 %188, i32 %189, i32 0
  %191 = icmp eq i32 %190, 0
  %192 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %191, i1* %192, align 1
  %193 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %190, i32* %193, align 4
  %194 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %195 = load i1, i1* %194, align 1
  %196 = insertvalue { i1, i32, i32 } undef, i1 %195, 0
  %197 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  %198 = load i32, i32* %197, align 4
  %199 = insertvalue { i1, i32, i32 } %196, i32 %198, 2
  %200 = call i64 @nish_arena_mark()
  %201 = call i8* @done({ i1, i32, i32 } %199)
  %202 = call i8* @nish_arena_keep(i64 %200, i8* %201)
  %203 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.11 to i8*), i8* %202)
  call void @nish_print(i8* %203)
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
