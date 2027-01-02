%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.arr.str.i32 = type { i1, %struct.nish_array*, i32 }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c": ok\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c": err \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"build/test/io_path_results.d\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"rm\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"-rf\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"mkdir\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"mkdir again\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"mkdir missing parent\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"/no/such\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"/a.txt\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"mkdir over a file\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"mkdir mode\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"/m\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"mkdir mode again\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"mkdir bad mode\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"/n\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"rename\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"/b.txt\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"rename missing\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"/c.txt\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"readdir: \00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"readdir: err \00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"/no\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"readdir missing: ok\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"readdir missing: err \00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"readdir a file: ok\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"readdir a file: err \00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"/m/../b.txt\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"/\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c":/\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"/io_path_results.d/b.txt\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"realpath: \00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"absolute\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"realpath: err \00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"realpath missing: ok\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"realpath missing: err \00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"mkdir with a NUL\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"readdir with a NUL: ok\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"readdir with a NUL: err \00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"realpath with a NUL: ok\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"realpath with a NUL: err \00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"unlink with a NUL\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"rename from a NUL\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"rename to a NUL\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"mkdir mode with a NUL\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"unlink\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"unlink again\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #3
declare zeroext i1 @nish_str_at(i8* noundef nonnull readonly align 8 nocapture, i64 noundef, i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_rename(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_unlink(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_mkdir_mode(i8* noundef nonnull readonly align 8 nocapture, i32 noundef) #0
declare noundef i32 @nish_mkdir_status(i8* noundef nonnull readonly align 8 nocapture) #2
declare noundef i32 @nish_spawn(%struct.nish_array* noundef nonnull align 8) #0
declare noundef i32 @nish_readdir_list(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array** noundef nonnull nocapture writeonly) #2
declare noundef i32 @nish_realpath_into(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #2
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #4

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

define internal void @show(i8* noundef nonnull noalias readonly align 8 nocapture %what, { i1, i32, i32 } %r) #0 {
entry:
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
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
  %6 = call i8* @nish_str_concat(i8* %what, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*))
  br label %cond.end

cond.false:
  %7 = call i8* @nish_str_concat(i8* %what, i8* bitcast ({ i64, [7 x i8] }* @.str.1 to i8*))
  %8 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  %9 = load i32, i32* %8, align 4
  %10 = call i8* @nish_str_from_i32(i32 %9)
  %11 = call i8* @nish_str_concat(i8* %7, i8* %10)
  br label %cond.end

cond.end:
  %12 = phi i8* [ %6, %cond.true ], [ %11, %cond.false ]
  call void @nish_print(i8* %12)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %dir.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.3 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.4 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.5 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.6 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.7 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.8 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.9 = alloca %struct.nish_result.void.i32, align 8
  %listed.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %read.out = alloca %struct.nish_array*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %missing.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %read.out.1 = alloca %struct.nish_array*, align 8
  %file.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %read.out.2 = alloca %struct.nish_array*, align 8
  %real.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out.3 = alloca i8*, align 8
  %shaped.addr = alloca i1, align 1
  %gone.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out.4 = alloca i8*, align 8
  %nul.addr = alloca i8*, align 8
  %chr = alloca i8, align 1
  %nish_result.void.i32.obj.10 = alloca %struct.nish_result.void.i32, align 8
  %nulList.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %read.out.5 = alloca %struct.nish_array*, align 8
  %chr.1 = alloca i8, align 1
  %nulReal.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out.6 = alloca i8*, align 8
  %nish_result.void.i32.obj.11 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.12 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.13 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.14 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.15 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.16 = alloca %struct.nish_result.void.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [29 x i8] }* @.str.2 to i8*), i8** %dir.addr, align 8
  %0 = load i8*, i8** %dir.addr, align 8
  %1 = call i8* @nish_alloc_struct(i64 24)
  %2 = bitcast i8* %1 to %struct.nish_array*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  store i64 3, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 1
  store i64 3, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %5 = call i8* @nish_alloc_struct(i64 24)
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 2
  store i8* %5, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %7 = bitcast i8* %5 to i8**
  %8 = getelementptr inbounds i8*, i8** %7, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.3 to i8*), i8** %8, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %9 = getelementptr inbounds i8*, i8** %7, i64 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.4 to i8*), i8** %9, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %10 = getelementptr inbounds i8*, i8** %7, i64 2
  store i8* %0, i8** %10, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %11 = call i32 @nish_spawn(%struct.nish_array* %2)
  %12 = load i8*, i8** %dir.addr, align 8
  %13 = call i32 @nish_mkdir_status(i8* %12)
  %14 = icmp eq i32 %13, 0
  %15 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %14, i1* %15, align 1
  %16 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %13, i32* %16, align 4
  %17 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %18 = load i1, i1* %17, align 1
  %19 = insertvalue { i1, i32, i32 } undef, i1 %18, 0
  %20 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  %21 = load i32, i32* %20, align 4
  %22 = insertvalue { i1, i32, i32 } %19, i32 %21, 2
  call void @show(i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*), { i1, i32, i32 } %22)
  %23 = load i8*, i8** %dir.addr, align 8
  %24 = call i32 @nish_mkdir_status(i8* %23)
  %25 = icmp eq i32 %24, 0
  %26 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %25, i1* %26, align 1
  %27 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %24, i32* %27, align 4
  %28 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %29 = load i1, i1* %28, align 1
  %30 = insertvalue { i1, i32, i32 } undef, i1 %29, 0
  %31 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  %32 = load i32, i32* %31, align 4
  %33 = insertvalue { i1, i32, i32 } %30, i32 %32, 2
  call void @show(i8* bitcast ({ i64, [12 x i8] }* @.str.6 to i8*), { i1, i32, i32 } %33)
  %34 = load i8*, i8** %dir.addr, align 8
  %35 = call i8* @nish_str_concat(i8* %34, i8* bitcast ({ i64, [9 x i8] }* @.str.8 to i8*))
  %36 = call i32 @nish_mkdir_status(i8* %35)
  %37 = icmp eq i32 %36, 0
  %38 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %37, i1* %38, align 1
  %39 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %36, i32* %39, align 4
  %40 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %41 = load i1, i1* %40, align 1
  %42 = insertvalue { i1, i32, i32 } undef, i1 %41, 0
  %43 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  %44 = load i32, i32* %43, align 4
  %45 = insertvalue { i1, i32, i32 } %42, i32 %44, 2
  call void @show(i8* bitcast ({ i64, [21 x i8] }* @.str.7 to i8*), { i1, i32, i32 } %45)
  %46 = load i8*, i8** %dir.addr, align 8
  %47 = call i8* @nish_str_concat(i8* %46, i8* bitcast ({ i64, [7 x i8] }* @.str.9 to i8*))
  %48 = call i32 @nish_write_file(i8* %47, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*))
  %49 = icmp eq i32 %48, 0
  %50 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %49, i1* %50, align 1
  %51 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %48, i32* %51, align 4
  %52 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  %53 = load i1, i1* %52, align 1
  %54 = xor i1 %53, true
  %55 = call i1 @llvm.expect.i1(i1 %54, i1 false)
  br i1 %55, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %56 = load i8*, i8** %dir.addr, align 8
  %57 = call i8* @nish_str_concat(i8* %56, i8* bitcast ({ i64, [7 x i8] }* @.str.9 to i8*))
  %58 = call i32 @nish_mkdir_status(i8* %57)
  %59 = icmp eq i32 %58, 0
  %60 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  store i1 %59, i1* %60, align 1
  %61 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  store i32 %58, i32* %61, align 4
  %62 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  %63 = load i1, i1* %62, align 1
  %64 = insertvalue { i1, i32, i32 } undef, i1 %63, 0
  %65 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  %66 = load i32, i32* %65, align 4
  %67 = insertvalue { i1, i32, i32 } %64, i32 %66, 2
  call void @show(i8* bitcast ({ i64, [18 x i8] }* @.str.11 to i8*), { i1, i32, i32 } %67)
  %68 = load i8*, i8** %dir.addr, align 8
  %69 = call i8* @nish_str_concat(i8* %68, i8* bitcast ({ i64, [3 x i8] }* @.str.13 to i8*))
  %70 = call i32 @nish_mkdir_mode(i8* %69, i32 448)
  %71 = icmp slt i32 %70, 0
  %72 = sub i32 0, %70
  %73 = select i1 %71, i32 %72, i32 0
  %74 = icmp eq i32 %73, 0
  %75 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  store i1 %74, i1* %75, align 1
  %76 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  store i32 %73, i32* %76, align 4
  %77 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  %78 = load i1, i1* %77, align 1
  %79 = insertvalue { i1, i32, i32 } undef, i1 %78, 0
  %80 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  %81 = load i32, i32* %80, align 4
  %82 = insertvalue { i1, i32, i32 } %79, i32 %81, 2
  call void @show(i8* bitcast ({ i64, [11 x i8] }* @.str.12 to i8*), { i1, i32, i32 } %82)
  %83 = load i8*, i8** %dir.addr, align 8
  %84 = call i8* @nish_str_concat(i8* %83, i8* bitcast ({ i64, [3 x i8] }* @.str.13 to i8*))
  %85 = call i32 @nish_mkdir_mode(i8* %84, i32 448)
  %86 = icmp slt i32 %85, 0
  %87 = sub i32 0, %85
  %88 = select i1 %86, i32 %87, i32 0
  %89 = icmp eq i32 %88, 0
  %90 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, i32 0, i32 0
  store i1 %89, i1* %90, align 1
  %91 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, i32 0, i32 1
  store i32 %88, i32* %91, align 4
  %92 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, i32 0, i32 0
  %93 = load i1, i1* %92, align 1
  %94 = insertvalue { i1, i32, i32 } undef, i1 %93, 0
  %95 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, i32 0, i32 1
  %96 = load i32, i32* %95, align 4
  %97 = insertvalue { i1, i32, i32 } %94, i32 %96, 2
  call void @show(i8* bitcast ({ i64, [17 x i8] }* @.str.14 to i8*), { i1, i32, i32 } %97)
  %98 = load i8*, i8** %dir.addr, align 8
  %99 = call i8* @nish_str_concat(i8* %98, i8* bitcast ({ i64, [3 x i8] }* @.str.16 to i8*))
  %100 = call i32 @nish_mkdir_mode(i8* %99, i32 -1)
  %101 = icmp slt i32 %100, 0
  %102 = sub i32 0, %100
  %103 = select i1 %101, i32 %102, i32 0
  %104 = icmp eq i32 %103, 0
  %105 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.7, i32 0, i32 0
  store i1 %104, i1* %105, align 1
  %106 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.7, i32 0, i32 1
  store i32 %103, i32* %106, align 4
  %107 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.7, i32 0, i32 0
  %108 = load i1, i1* %107, align 1
  %109 = insertvalue { i1, i32, i32 } undef, i1 %108, 0
  %110 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.7, i32 0, i32 1
  %111 = load i32, i32* %110, align 4
  %112 = insertvalue { i1, i32, i32 } %109, i32 %111, 2
  call void @show(i8* bitcast ({ i64, [15 x i8] }* @.str.15 to i8*), { i1, i32, i32 } %112)
  %113 = load i8*, i8** %dir.addr, align 8
  %114 = call i8* @nish_str_concat(i8* %113, i8* bitcast ({ i64, [7 x i8] }* @.str.9 to i8*))
  %115 = load i8*, i8** %dir.addr, align 8
  %116 = call i8* @nish_str_concat(i8* %115, i8* bitcast ({ i64, [7 x i8] }* @.str.18 to i8*))
  %117 = call i32 @nish_rename(i8* %114, i8* %116)
  %118 = icmp slt i32 %117, 0
  %119 = sub i32 0, %117
  %120 = select i1 %118, i32 %119, i32 0
  %121 = icmp eq i32 %120, 0
  %122 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.8, i32 0, i32 0
  store i1 %121, i1* %122, align 1
  %123 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.8, i32 0, i32 1
  store i32 %120, i32* %123, align 4
  %124 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.8, i32 0, i32 0
  %125 = load i1, i1* %124, align 1
  %126 = insertvalue { i1, i32, i32 } undef, i1 %125, 0
  %127 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.8, i32 0, i32 1
  %128 = load i32, i32* %127, align 4
  %129 = insertvalue { i1, i32, i32 } %126, i32 %128, 2
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.17 to i8*), { i1, i32, i32 } %129)
  %130 = load i8*, i8** %dir.addr, align 8
  %131 = call i8* @nish_str_concat(i8* %130, i8* bitcast ({ i64, [7 x i8] }* @.str.9 to i8*))
  %132 = load i8*, i8** %dir.addr, align 8
  %133 = call i8* @nish_str_concat(i8* %132, i8* bitcast ({ i64, [7 x i8] }* @.str.20 to i8*))
  %134 = call i32 @nish_rename(i8* %131, i8* %133)
  %135 = icmp slt i32 %134, 0
  %136 = sub i32 0, %134
  %137 = select i1 %135, i32 %136, i32 0
  %138 = icmp eq i32 %137, 0
  %139 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.9, i32 0, i32 0
  store i1 %138, i1* %139, align 1
  %140 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.9, i32 0, i32 1
  store i32 %137, i32* %140, align 4
  %141 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.9, i32 0, i32 0
  %142 = load i1, i1* %141, align 1
  %143 = insertvalue { i1, i32, i32 } undef, i1 %142, 0
  %144 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.9, i32 0, i32 1
  %145 = load i32, i32* %144, align 4
  %146 = insertvalue { i1, i32, i32 } %143, i32 %145, 2
  call void @show(i8* bitcast ({ i64, [15 x i8] }* @.str.19 to i8*), { i1, i32, i32 } %146)
  %147 = load i8*, i8** %dir.addr, align 8
  %148 = call i32 @nish_readdir_list(i8* %147, %struct.nish_array** %read.out)
  %149 = load %struct.nish_array*, %struct.nish_array** %read.out, align 8
  %150 = call i8* @nish_alloc_struct(i64 24)
  %151 = bitcast i8* %150 to %struct.nish_result.arr.str.i32*
  %152 = icmp eq i32 %148, 0
  %153 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %151, i32 0, i32 0
  store i1 %152, i1* %153, align 1
  %154 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %151, i32 0, i32 1
  store %struct.nish_array* %149, %struct.nish_array** %154, align 8
  %155 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %151, i32 0, i32 2
  store i32 %148, i32* %155, align 4
  store %struct.nish_result.arr.str.i32* %151, %struct.nish_result.arr.str.i32** %listed.addr, align 8
  %156 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %listed.addr, align 8
  %157 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %156, i32 0, i32 0
  %158 = load i1, i1* %157, align 1
  br i1 %158, label %cond.true, label %cond.false

cond.true:
  %159 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %listed.addr, align 8
  %160 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %159, i32 0, i32 1
  %161 = load %struct.nish_array*, %struct.nish_array** %160, align 8
  %162 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %161, i64 0, i32 0
  %163 = load i64, i64* %162, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %164 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.22 to i8*) to i64*
  %165 = load i64, i64* %164, align 8
  %166 = sub i64 %163, 1
  %167 = mul i64 %165, %166
  %168 = icmp eq i64 %163, 0
  %169 = select i1 %168, i64 0, i64 %167
  store i64 %169, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %170 = load i64, i64* %join.at, align 8
  %171 = icmp ult i64 %170, %163
  br i1 %171, label %join.sum.body, label %join.copy

join.sum.body:
  %172 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %161, i64 0, i32 2
  %173 = load i8*, i8** %172, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %174 = bitcast i8* %173 to i8**
  %175 = getelementptr inbounds i8*, i8** %174, i64 %170
  %176 = load i8*, i8** %175, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %177 = load i64, i64* %join.total, align 8
  %178 = bitcast i8* %176 to i64*
  %179 = load i64, i64* %178, align 8
  %180 = add i64 %177, %179
  store i64 %180, i64* %join.total, align 8
  %181 = add i64 %170, 1
  store i64 %181, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %182 = load i64, i64* %join.total, align 8
  %183 = icmp ugt i64 %182, 2147483647
  %184 = add i64 %182, 9
  %185 = select i1 %183, i64 4611686018427387904, i64 %184
  %186 = call i8* @nish_alloc_struct(i64 %185)
  %187 = bitcast i8* %186 to i64*
  store i64 %182, i64* %187, align 8
  %188 = getelementptr inbounds i8, i8* %186, i64 8
  store i8* %188, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %189 = load i64, i64* %join.at, align 8
  %190 = icmp ult i64 %189, %163
  br i1 %190, label %join.part, label %join.end

join.part:
  %191 = load i8*, i8** %join.p, align 8
  %192 = icmp eq i64 %189, 0
  %193 = select i1 %192, i64 0, i64 %165
  %194 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.22 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %191, i8* %194, i64 %193, i1 false)
  %195 = getelementptr inbounds i8, i8* %191, i64 %193
  %196 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %161, i64 0, i32 2
  %197 = load i8*, i8** %196, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %198 = bitcast i8* %197 to i8**
  %199 = getelementptr inbounds i8*, i8** %198, i64 %189
  %200 = load i8*, i8** %199, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %201 = bitcast i8* %200 to i64*
  %202 = load i64, i64* %201, align 8
  %203 = getelementptr inbounds i8, i8* %200, i64 8
  %204 = icmp eq i64 %202, 1
  br i1 %204, label %join.byte, label %join.bulk

join.byte:
  %205 = load i8, i8* %203, align 1
  store i8 %205, i8* %195, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %195, i8* %203, i64 %202, i1 false)
  br label %join.next

join.next:
  %206 = getelementptr inbounds i8, i8* %195, i64 %202
  store i8* %206, i8** %join.p, align 8
  %207 = add i64 %189, 1
  store i64 %207, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %208 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %208, align 1
  %209 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.21 to i8*), i8* %186)
  br label %cond.end

cond.false:
  %210 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %listed.addr, align 8
  %211 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %210, i32 0, i32 2
  %212 = load i32, i32* %211, align 4
  %213 = call i8* @nish_str_from_i32(i32 %212)
  %214 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.23 to i8*), i8* %213)
  br label %cond.end

cond.end:
  %215 = phi i8* [ %209, %join.end ], [ %214, %cond.false ]
  call void @nish_print(i8* %215)
  %216 = load i8*, i8** %dir.addr, align 8
  %217 = call i8* @nish_str_concat(i8* %216, i8* bitcast ({ i64, [4 x i8] }* @.str.24 to i8*))
  %218 = call i32 @nish_readdir_list(i8* %217, %struct.nish_array** %read.out.1)
  %219 = load %struct.nish_array*, %struct.nish_array** %read.out.1, align 8
  %220 = call i8* @nish_alloc_struct(i64 24)
  %221 = bitcast i8* %220 to %struct.nish_result.arr.str.i32*
  %222 = icmp eq i32 %218, 0
  %223 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %221, i32 0, i32 0
  store i1 %222, i1* %223, align 1
  %224 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %221, i32 0, i32 1
  store %struct.nish_array* %219, %struct.nish_array** %224, align 8
  %225 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %221, i32 0, i32 2
  store i32 %218, i32* %225, align 4
  store %struct.nish_result.arr.str.i32* %221, %struct.nish_result.arr.str.i32** %missing.addr, align 8
  %226 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %missing.addr, align 8
  %227 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %226, i32 0, i32 0
  %228 = load i1, i1* %227, align 1
  br i1 %228, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  %229 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %missing.addr, align 8
  %230 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %229, i32 0, i32 2
  %231 = load i32, i32* %230, align 4
  %232 = call i8* @nish_str_from_i32(i32 %231)
  %233 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.26 to i8*), i8* %232)
  br label %cond.end.1

cond.end.1:
  %234 = phi i8* [ bitcast ({ i64, [20 x i8] }* @.str.25 to i8*), %cond.true.1 ], [ %233, %cond.false.1 ]
  call void @nish_print(i8* %234)
  %235 = load i8*, i8** %dir.addr, align 8
  %236 = call i8* @nish_str_concat(i8* %235, i8* bitcast ({ i64, [7 x i8] }* @.str.18 to i8*))
  %237 = call i32 @nish_readdir_list(i8* %236, %struct.nish_array** %read.out.2)
  %238 = load %struct.nish_array*, %struct.nish_array** %read.out.2, align 8
  %239 = call i8* @nish_alloc_struct(i64 24)
  %240 = bitcast i8* %239 to %struct.nish_result.arr.str.i32*
  %241 = icmp eq i32 %237, 0
  %242 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %240, i32 0, i32 0
  store i1 %241, i1* %242, align 1
  %243 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %240, i32 0, i32 1
  store %struct.nish_array* %238, %struct.nish_array** %243, align 8
  %244 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %240, i32 0, i32 2
  store i32 %237, i32* %244, align 4
  store %struct.nish_result.arr.str.i32* %240, %struct.nish_result.arr.str.i32** %file.addr, align 8
  %245 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %file.addr, align 8
  %246 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %245, i32 0, i32 0
  %247 = load i1, i1* %246, align 1
  br i1 %247, label %cond.true.2, label %cond.false.2

cond.true.2:
  br label %cond.end.2

cond.false.2:
  %248 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %file.addr, align 8
  %249 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %248, i32 0, i32 2
  %250 = load i32, i32* %249, align 4
  %251 = call i8* @nish_str_from_i32(i32 %250)
  %252 = call i8* @nish_str_concat(i8* bitcast ({ i64, [21 x i8] }* @.str.28 to i8*), i8* %251)
  br label %cond.end.2

cond.end.2:
  %253 = phi i8* [ bitcast ({ i64, [19 x i8] }* @.str.27 to i8*), %cond.true.2 ], [ %252, %cond.false.2 ]
  call void @nish_print(i8* %253)
  %254 = load i8*, i8** %dir.addr, align 8
  %255 = call i8* @nish_str_concat(i8* %254, i8* bitcast ({ i64, [12 x i8] }* @.str.29 to i8*))
  %256 = call i32 @nish_realpath_into(i8* %255, i8** %read.out.3)
  %257 = load i8*, i8** %read.out.3, align 8
  %258 = call i8* @nish_alloc_struct(i64 24)
  %259 = bitcast i8* %258 to %struct.nish_result.str.i32*
  %260 = icmp eq i32 %256, 0
  %261 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %259, i32 0, i32 0
  store i1 %260, i1* %261, align 1
  %262 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %259, i32 0, i32 1
  store i8* %257, i8** %262, align 8
  %263 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %259, i32 0, i32 2
  store i32 %256, i32* %263, align 4
  store %struct.nish_result.str.i32* %259, %struct.nish_result.str.i32** %real.addr, align 8
  %264 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %real.addr, align 8
  %265 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %264, i32 0, i32 0
  %266 = load i1, i1* %265, align 1
  br i1 %266, label %if.then.1, label %if.else

if.then.1:
  %267 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %real.addr, align 8
  %268 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %267, i32 0, i32 1
  %269 = load i8*, i8** %268, align 8
  %270 = call zeroext i1 @nish_str_at(i8* %269, i64 0, i8* bitcast ({ i64, [2 x i8] }* @.str.30 to i8*))
  br i1 %270, label %lor.end, label %lor.rhs

lor.rhs:
  %271 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %real.addr, align 8
  %272 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %271, i32 0, i32 1
  %273 = load i8*, i8** %272, align 8
  %274 = bitcast i8* %273 to i64*
  %275 = load i64, i64* %274, align 8
  %276 = icmp ule i64 1, 3
  %277 = icmp ule i64 3, %275
  %278 = and i1 %276, %277
  br i1 %278, label %slice.ok, label %slice.fail

slice.fail:
  call void @nish_panic_slice(i64 1, i64 3, i64 %275)
  unreachable

slice.ok:
  %279 = sub i64 3, 1
  %280 = getelementptr inbounds i8, i8* %273, i64 8
  %281 = getelementptr inbounds i8, i8* %280, i64 1
  %282 = call i8* @nish_str_new(i8* %281, i64 %279)
  %283 = call zeroext i1 @nish_str_eq(i8* %282, i8* bitcast ({ i64, [3 x i8] }* @.str.31 to i8*))
  br label %lor.end

lor.end:
  %284 = phi i1 [ true, %if.then.1 ], [ %283, %slice.ok ]
  br i1 %284, label %land.rhs, label %land.end

land.rhs:
  %285 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %real.addr, align 8
  %286 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %285, i32 0, i32 1
  %287 = load i8*, i8** %286, align 8
  %288 = bitcast i8* %287 to i64*
  %289 = load i64, i64* %288, align 8
  %290 = bitcast i8* bitcast ({ i64, [25 x i8] }* @.str.32 to i8*) to i64*
  %291 = load i64, i64* %290, align 8
  %292 = sub i64 %289, %291
  %293 = call zeroext i1 @nish_str_at(i8* %287, i64 %292, i8* bitcast ({ i64, [25 x i8] }* @.str.32 to i8*))
  br label %land.end

land.end:
  %294 = phi i1 [ false, %lor.end ], [ %293, %land.rhs ]
  store i1 %294, i1* %shaped.addr, align 1
  %295 = load i1, i1* %shaped.addr, align 1
  br i1 %295, label %cond.true.3, label %cond.false.3

cond.true.3:
  br label %cond.end.3

cond.false.3:
  %296 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %real.addr, align 8
  %297 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %296, i32 0, i32 1
  %298 = load i8*, i8** %297, align 8
  br label %cond.end.3

cond.end.3:
  %299 = phi i8* [ bitcast ({ i64, [9 x i8] }* @.str.34 to i8*), %cond.true.3 ], [ %298, %cond.false.3 ]
  %300 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.33 to i8*), i8* %299)
  call void @nish_print(i8* %300)
  br label %if.end.1

if.else:
  %301 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %real.addr, align 8
  %302 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %301, i32 0, i32 2
  %303 = load i32, i32* %302, align 4
  %304 = call i8* @nish_str_from_i32(i32 %303)
  %305 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.35 to i8*), i8* %304)
  call void @nish_print(i8* %305)
  br label %if.end.1

if.end.1:
  %306 = load i8*, i8** %dir.addr, align 8
  %307 = call i8* @nish_str_concat(i8* %306, i8* bitcast ({ i64, [4 x i8] }* @.str.24 to i8*))
  %308 = call i32 @nish_realpath_into(i8* %307, i8** %read.out.4)
  %309 = load i8*, i8** %read.out.4, align 8
  %310 = call i8* @nish_alloc_struct(i64 24)
  %311 = bitcast i8* %310 to %struct.nish_result.str.i32*
  %312 = icmp eq i32 %308, 0
  %313 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %311, i32 0, i32 0
  store i1 %312, i1* %313, align 1
  %314 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %311, i32 0, i32 1
  store i8* %309, i8** %314, align 8
  %315 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %311, i32 0, i32 2
  store i32 %308, i32* %315, align 4
  store %struct.nish_result.str.i32* %311, %struct.nish_result.str.i32** %gone.addr, align 8
  %316 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %gone.addr, align 8
  %317 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %316, i32 0, i32 0
  %318 = load i1, i1* %317, align 1
  br i1 %318, label %cond.true.4, label %cond.false.4

cond.true.4:
  br label %cond.end.4

cond.false.4:
  %319 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %gone.addr, align 8
  %320 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %319, i32 0, i32 2
  %321 = load i32, i32* %320, align 4
  %322 = call i8* @nish_str_from_i32(i32 %321)
  %323 = call i8* @nish_str_concat(i8* bitcast ({ i64, [23 x i8] }* @.str.37 to i8*), i8* %322)
  br label %cond.end.4

cond.end.4:
  %324 = phi i8* [ bitcast ({ i64, [21 x i8] }* @.str.36 to i8*), %cond.true.4 ], [ %323, %cond.false.4 ]
  call void @nish_print(i8* %324)
  %325 = load i8*, i8** %dir.addr, align 8
  %326 = call i8* @nish_str_concat(i8* %325, i8* bitcast ({ i64, [7 x i8] }* @.str.18 to i8*))
  %327 = trunc i64 0 to i8
  store i8 %327, i8* %chr, align 1
  %328 = call i8* @nish_str_new(i8* %chr, i64 1)
  %329 = call i8* @nish_str_concat(i8* %326, i8* %328)
  %330 = call i8* @nish_str_concat(i8* %329, i8* bitcast ({ i64, [2 x i8] }* @.str.38 to i8*))
  store i8* %330, i8** %nul.addr, align 8
  %331 = load i8*, i8** %nul.addr, align 8
  %332 = call i32 @nish_mkdir_status(i8* %331)
  %333 = icmp eq i32 %332, 0
  %334 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.10, i32 0, i32 0
  store i1 %333, i1* %334, align 1
  %335 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.10, i32 0, i32 1
  store i32 %332, i32* %335, align 4
  %336 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.10, i32 0, i32 0
  %337 = load i1, i1* %336, align 1
  %338 = insertvalue { i1, i32, i32 } undef, i1 %337, 0
  %339 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.10, i32 0, i32 1
  %340 = load i32, i32* %339, align 4
  %341 = insertvalue { i1, i32, i32 } %338, i32 %340, 2
  call void @show(i8* bitcast ({ i64, [17 x i8] }* @.str.39 to i8*), { i1, i32, i32 } %341)
  %342 = load i8*, i8** %dir.addr, align 8
  %343 = trunc i64 0 to i8
  store i8 %343, i8* %chr.1, align 1
  %344 = call i8* @nish_str_new(i8* %chr.1, i64 1)
  %345 = call i8* @nish_str_concat(i8* %342, i8* %344)
  %346 = call i8* @nish_str_concat(i8* %345, i8* bitcast ({ i64, [2 x i8] }* @.str.38 to i8*))
  %347 = call i32 @nish_readdir_list(i8* %346, %struct.nish_array** %read.out.5)
  %348 = load %struct.nish_array*, %struct.nish_array** %read.out.5, align 8
  %349 = call i8* @nish_alloc_struct(i64 24)
  %350 = bitcast i8* %349 to %struct.nish_result.arr.str.i32*
  %351 = icmp eq i32 %347, 0
  %352 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %350, i32 0, i32 0
  store i1 %351, i1* %352, align 1
  %353 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %350, i32 0, i32 1
  store %struct.nish_array* %348, %struct.nish_array** %353, align 8
  %354 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %350, i32 0, i32 2
  store i32 %347, i32* %354, align 4
  store %struct.nish_result.arr.str.i32* %350, %struct.nish_result.arr.str.i32** %nulList.addr, align 8
  %355 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %nulList.addr, align 8
  %356 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %355, i32 0, i32 0
  %357 = load i1, i1* %356, align 1
  br i1 %357, label %cond.true.5, label %cond.false.5

cond.true.5:
  br label %cond.end.5

cond.false.5:
  %358 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %nulList.addr, align 8
  %359 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %358, i32 0, i32 2
  %360 = load i32, i32* %359, align 4
  %361 = call i8* @nish_str_from_i32(i32 %360)
  %362 = call i8* @nish_str_concat(i8* bitcast ({ i64, [25 x i8] }* @.str.41 to i8*), i8* %361)
  br label %cond.end.5

cond.end.5:
  %363 = phi i8* [ bitcast ({ i64, [23 x i8] }* @.str.40 to i8*), %cond.true.5 ], [ %362, %cond.false.5 ]
  call void @nish_print(i8* %363)
  %364 = load i8*, i8** %nul.addr, align 8
  %365 = call i32 @nish_realpath_into(i8* %364, i8** %read.out.6)
  %366 = load i8*, i8** %read.out.6, align 8
  %367 = call i8* @nish_alloc_struct(i64 24)
  %368 = bitcast i8* %367 to %struct.nish_result.str.i32*
  %369 = icmp eq i32 %365, 0
  %370 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %368, i32 0, i32 0
  store i1 %369, i1* %370, align 1
  %371 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %368, i32 0, i32 1
  store i8* %366, i8** %371, align 8
  %372 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %368, i32 0, i32 2
  store i32 %365, i32* %372, align 4
  store %struct.nish_result.str.i32* %368, %struct.nish_result.str.i32** %nulReal.addr, align 8
  %373 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %nulReal.addr, align 8
  %374 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %373, i32 0, i32 0
  %375 = load i1, i1* %374, align 1
  br i1 %375, label %cond.true.6, label %cond.false.6

cond.true.6:
  br label %cond.end.6

cond.false.6:
  %376 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %nulReal.addr, align 8
  %377 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %376, i32 0, i32 2
  %378 = load i32, i32* %377, align 4
  %379 = call i8* @nish_str_from_i32(i32 %378)
  %380 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.43 to i8*), i8* %379)
  br label %cond.end.6

cond.end.6:
  %381 = phi i8* [ bitcast ({ i64, [24 x i8] }* @.str.42 to i8*), %cond.true.6 ], [ %380, %cond.false.6 ]
  call void @nish_print(i8* %381)
  %382 = load i8*, i8** %nul.addr, align 8
  %383 = call i32 @nish_unlink(i8* %382)
  %384 = icmp slt i32 %383, 0
  %385 = sub i32 0, %383
  %386 = select i1 %384, i32 %385, i32 0
  %387 = icmp eq i32 %386, 0
  %388 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.11, i32 0, i32 0
  store i1 %387, i1* %388, align 1
  %389 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.11, i32 0, i32 1
  store i32 %386, i32* %389, align 4
  %390 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.11, i32 0, i32 0
  %391 = load i1, i1* %390, align 1
  %392 = insertvalue { i1, i32, i32 } undef, i1 %391, 0
  %393 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.11, i32 0, i32 1
  %394 = load i32, i32* %393, align 4
  %395 = insertvalue { i1, i32, i32 } %392, i32 %394, 2
  call void @show(i8* bitcast ({ i64, [18 x i8] }* @.str.44 to i8*), { i1, i32, i32 } %395)
  %396 = load i8*, i8** %nul.addr, align 8
  %397 = load i8*, i8** %dir.addr, align 8
  %398 = call i8* @nish_str_concat(i8* %397, i8* bitcast ({ i64, [7 x i8] }* @.str.20 to i8*))
  %399 = call i32 @nish_rename(i8* %396, i8* %398)
  %400 = icmp slt i32 %399, 0
  %401 = sub i32 0, %399
  %402 = select i1 %400, i32 %401, i32 0
  %403 = icmp eq i32 %402, 0
  %404 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.12, i32 0, i32 0
  store i1 %403, i1* %404, align 1
  %405 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.12, i32 0, i32 1
  store i32 %402, i32* %405, align 4
  %406 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.12, i32 0, i32 0
  %407 = load i1, i1* %406, align 1
  %408 = insertvalue { i1, i32, i32 } undef, i1 %407, 0
  %409 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.12, i32 0, i32 1
  %410 = load i32, i32* %409, align 4
  %411 = insertvalue { i1, i32, i32 } %408, i32 %410, 2
  call void @show(i8* bitcast ({ i64, [18 x i8] }* @.str.45 to i8*), { i1, i32, i32 } %411)
  %412 = load i8*, i8** %dir.addr, align 8
  %413 = call i8* @nish_str_concat(i8* %412, i8* bitcast ({ i64, [7 x i8] }* @.str.18 to i8*))
  %414 = load i8*, i8** %nul.addr, align 8
  %415 = call i32 @nish_rename(i8* %413, i8* %414)
  %416 = icmp slt i32 %415, 0
  %417 = sub i32 0, %415
  %418 = select i1 %416, i32 %417, i32 0
  %419 = icmp eq i32 %418, 0
  %420 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.13, i32 0, i32 0
  store i1 %419, i1* %420, align 1
  %421 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.13, i32 0, i32 1
  store i32 %418, i32* %421, align 4
  %422 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.13, i32 0, i32 0
  %423 = load i1, i1* %422, align 1
  %424 = insertvalue { i1, i32, i32 } undef, i1 %423, 0
  %425 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.13, i32 0, i32 1
  %426 = load i32, i32* %425, align 4
  %427 = insertvalue { i1, i32, i32 } %424, i32 %426, 2
  call void @show(i8* bitcast ({ i64, [16 x i8] }* @.str.46 to i8*), { i1, i32, i32 } %427)
  %428 = load i8*, i8** %nul.addr, align 8
  %429 = call i32 @nish_mkdir_mode(i8* %428, i32 448)
  %430 = icmp slt i32 %429, 0
  %431 = sub i32 0, %429
  %432 = select i1 %430, i32 %431, i32 0
  %433 = icmp eq i32 %432, 0
  %434 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.14, i32 0, i32 0
  store i1 %433, i1* %434, align 1
  %435 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.14, i32 0, i32 1
  store i32 %432, i32* %435, align 4
  %436 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.14, i32 0, i32 0
  %437 = load i1, i1* %436, align 1
  %438 = insertvalue { i1, i32, i32 } undef, i1 %437, 0
  %439 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.14, i32 0, i32 1
  %440 = load i32, i32* %439, align 4
  %441 = insertvalue { i1, i32, i32 } %438, i32 %440, 2
  call void @show(i8* bitcast ({ i64, [22 x i8] }* @.str.47 to i8*), { i1, i32, i32 } %441)
  %442 = load i8*, i8** %dir.addr, align 8
  %443 = call i8* @nish_str_concat(i8* %442, i8* bitcast ({ i64, [7 x i8] }* @.str.18 to i8*))
  %444 = call i32 @nish_unlink(i8* %443)
  %445 = icmp slt i32 %444, 0
  %446 = sub i32 0, %444
  %447 = select i1 %445, i32 %446, i32 0
  %448 = icmp eq i32 %447, 0
  %449 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.15, i32 0, i32 0
  store i1 %448, i1* %449, align 1
  %450 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.15, i32 0, i32 1
  store i32 %447, i32* %450, align 4
  %451 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.15, i32 0, i32 0
  %452 = load i1, i1* %451, align 1
  %453 = insertvalue { i1, i32, i32 } undef, i1 %452, 0
  %454 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.15, i32 0, i32 1
  %455 = load i32, i32* %454, align 4
  %456 = insertvalue { i1, i32, i32 } %453, i32 %455, 2
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.48 to i8*), { i1, i32, i32 } %456)
  %457 = load i8*, i8** %dir.addr, align 8
  %458 = call i8* @nish_str_concat(i8* %457, i8* bitcast ({ i64, [7 x i8] }* @.str.18 to i8*))
  %459 = call i32 @nish_unlink(i8* %458)
  %460 = icmp slt i32 %459, 0
  %461 = sub i32 0, %459
  %462 = select i1 %460, i32 %461, i32 0
  %463 = icmp eq i32 %462, 0
  %464 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 0
  store i1 %463, i1* %464, align 1
  %465 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 1
  store i32 %462, i32* %465, align 4
  %466 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 0
  %467 = load i1, i1* %466, align 1
  %468 = insertvalue { i1, i32, i32 } undef, i1 %467, 0
  %469 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 1
  %470 = load i32, i32* %469, align 4
  %471 = insertvalue { i1, i32, i32 } %468, i32 %470, 2
  call void @show(i8* bitcast ({ i64, [13 x i8] }* @.str.49 to i8*), { i1, i32, i32 } %471)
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
attributes #3 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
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
!13 = !{!"element ptr", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
