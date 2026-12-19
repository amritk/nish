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
  br i1 %54, label %if.then, label %if.end

if.then:
  ret i32 1

if.end:
  %55 = load i8*, i8** %dir.addr, align 8
  %56 = call i8* @nish_str_concat(i8* %55, i8* bitcast ({ i64, [7 x i8] }* @.str.9 to i8*))
  %57 = call i32 @nish_mkdir_status(i8* %56)
  %58 = icmp eq i32 %57, 0
  %59 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  store i1 %58, i1* %59, align 1
  %60 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  store i32 %57, i32* %60, align 4
  %61 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  %62 = load i1, i1* %61, align 1
  %63 = insertvalue { i1, i32, i32 } undef, i1 %62, 0
  %64 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  %65 = load i32, i32* %64, align 4
  %66 = insertvalue { i1, i32, i32 } %63, i32 %65, 2
  call void @show(i8* bitcast ({ i64, [18 x i8] }* @.str.11 to i8*), { i1, i32, i32 } %66)
  %67 = load i8*, i8** %dir.addr, align 8
  %68 = call i8* @nish_str_concat(i8* %67, i8* bitcast ({ i64, [3 x i8] }* @.str.13 to i8*))
  %69 = call i32 @nish_mkdir_mode(i8* %68, i32 448)
  %70 = icmp slt i32 %69, 0
  %71 = sub i32 0, %69
  %72 = select i1 %70, i32 %71, i32 0
  %73 = icmp eq i32 %72, 0
  %74 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  store i1 %73, i1* %74, align 1
  %75 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  store i32 %72, i32* %75, align 4
  %76 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  %77 = load i1, i1* %76, align 1
  %78 = insertvalue { i1, i32, i32 } undef, i1 %77, 0
  %79 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  %80 = load i32, i32* %79, align 4
  %81 = insertvalue { i1, i32, i32 } %78, i32 %80, 2
  call void @show(i8* bitcast ({ i64, [11 x i8] }* @.str.12 to i8*), { i1, i32, i32 } %81)
  %82 = load i8*, i8** %dir.addr, align 8
  %83 = call i8* @nish_str_concat(i8* %82, i8* bitcast ({ i64, [3 x i8] }* @.str.13 to i8*))
  %84 = call i32 @nish_mkdir_mode(i8* %83, i32 448)
  %85 = icmp slt i32 %84, 0
  %86 = sub i32 0, %84
  %87 = select i1 %85, i32 %86, i32 0
  %88 = icmp eq i32 %87, 0
  %89 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, i32 0, i32 0
  store i1 %88, i1* %89, align 1
  %90 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, i32 0, i32 1
  store i32 %87, i32* %90, align 4
  %91 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, i32 0, i32 0
  %92 = load i1, i1* %91, align 1
  %93 = insertvalue { i1, i32, i32 } undef, i1 %92, 0
  %94 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, i32 0, i32 1
  %95 = load i32, i32* %94, align 4
  %96 = insertvalue { i1, i32, i32 } %93, i32 %95, 2
  call void @show(i8* bitcast ({ i64, [17 x i8] }* @.str.14 to i8*), { i1, i32, i32 } %96)
  %97 = load i8*, i8** %dir.addr, align 8
  %98 = call i8* @nish_str_concat(i8* %97, i8* bitcast ({ i64, [3 x i8] }* @.str.16 to i8*))
  %99 = call i32 @nish_mkdir_mode(i8* %98, i32 -1)
  %100 = icmp slt i32 %99, 0
  %101 = sub i32 0, %99
  %102 = select i1 %100, i32 %101, i32 0
  %103 = icmp eq i32 %102, 0
  %104 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.7, i32 0, i32 0
  store i1 %103, i1* %104, align 1
  %105 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.7, i32 0, i32 1
  store i32 %102, i32* %105, align 4
  %106 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.7, i32 0, i32 0
  %107 = load i1, i1* %106, align 1
  %108 = insertvalue { i1, i32, i32 } undef, i1 %107, 0
  %109 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.7, i32 0, i32 1
  %110 = load i32, i32* %109, align 4
  %111 = insertvalue { i1, i32, i32 } %108, i32 %110, 2
  call void @show(i8* bitcast ({ i64, [15 x i8] }* @.str.15 to i8*), { i1, i32, i32 } %111)
  %112 = load i8*, i8** %dir.addr, align 8
  %113 = call i8* @nish_str_concat(i8* %112, i8* bitcast ({ i64, [7 x i8] }* @.str.9 to i8*))
  %114 = load i8*, i8** %dir.addr, align 8
  %115 = call i8* @nish_str_concat(i8* %114, i8* bitcast ({ i64, [7 x i8] }* @.str.18 to i8*))
  %116 = call i32 @nish_rename(i8* %113, i8* %115)
  %117 = icmp slt i32 %116, 0
  %118 = sub i32 0, %116
  %119 = select i1 %117, i32 %118, i32 0
  %120 = icmp eq i32 %119, 0
  %121 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.8, i32 0, i32 0
  store i1 %120, i1* %121, align 1
  %122 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.8, i32 0, i32 1
  store i32 %119, i32* %122, align 4
  %123 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.8, i32 0, i32 0
  %124 = load i1, i1* %123, align 1
  %125 = insertvalue { i1, i32, i32 } undef, i1 %124, 0
  %126 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.8, i32 0, i32 1
  %127 = load i32, i32* %126, align 4
  %128 = insertvalue { i1, i32, i32 } %125, i32 %127, 2
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.17 to i8*), { i1, i32, i32 } %128)
  %129 = load i8*, i8** %dir.addr, align 8
  %130 = call i8* @nish_str_concat(i8* %129, i8* bitcast ({ i64, [7 x i8] }* @.str.9 to i8*))
  %131 = load i8*, i8** %dir.addr, align 8
  %132 = call i8* @nish_str_concat(i8* %131, i8* bitcast ({ i64, [7 x i8] }* @.str.20 to i8*))
  %133 = call i32 @nish_rename(i8* %130, i8* %132)
  %134 = icmp slt i32 %133, 0
  %135 = sub i32 0, %133
  %136 = select i1 %134, i32 %135, i32 0
  %137 = icmp eq i32 %136, 0
  %138 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.9, i32 0, i32 0
  store i1 %137, i1* %138, align 1
  %139 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.9, i32 0, i32 1
  store i32 %136, i32* %139, align 4
  %140 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.9, i32 0, i32 0
  %141 = load i1, i1* %140, align 1
  %142 = insertvalue { i1, i32, i32 } undef, i1 %141, 0
  %143 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.9, i32 0, i32 1
  %144 = load i32, i32* %143, align 4
  %145 = insertvalue { i1, i32, i32 } %142, i32 %144, 2
  call void @show(i8* bitcast ({ i64, [15 x i8] }* @.str.19 to i8*), { i1, i32, i32 } %145)
  %146 = load i8*, i8** %dir.addr, align 8
  %147 = call i32 @nish_readdir_list(i8* %146, %struct.nish_array** %read.out)
  %148 = load %struct.nish_array*, %struct.nish_array** %read.out, align 8
  %149 = call i8* @nish_alloc_struct(i64 24)
  %150 = bitcast i8* %149 to %struct.nish_result.arr.str.i32*
  %151 = icmp eq i32 %147, 0
  %152 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %150, i32 0, i32 0
  store i1 %151, i1* %152, align 1
  %153 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %150, i32 0, i32 1
  store %struct.nish_array* %148, %struct.nish_array** %153, align 8
  %154 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %150, i32 0, i32 2
  store i32 %147, i32* %154, align 4
  store %struct.nish_result.arr.str.i32* %150, %struct.nish_result.arr.str.i32** %listed.addr, align 8
  %155 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %listed.addr, align 8
  %156 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %155, i32 0, i32 0
  %157 = load i1, i1* %156, align 1
  br i1 %157, label %cond.true, label %cond.false

cond.true:
  %158 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %listed.addr, align 8
  %159 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %158, i32 0, i32 1
  %160 = load %struct.nish_array*, %struct.nish_array** %159, align 8
  %161 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %160, i64 0, i32 0
  %162 = load i64, i64* %161, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %163 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.22 to i8*) to i64*
  %164 = load i64, i64* %163, align 8
  %165 = sub i64 %162, 1
  %166 = mul i64 %164, %165
  %167 = icmp eq i64 %162, 0
  %168 = select i1 %167, i64 0, i64 %166
  store i64 %168, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %169 = load i64, i64* %join.at, align 8
  %170 = icmp ult i64 %169, %162
  br i1 %170, label %join.sum.body, label %join.copy

join.sum.body:
  %171 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %160, i64 0, i32 2
  %172 = load i8*, i8** %171, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %173 = bitcast i8* %172 to i8**
  %174 = getelementptr inbounds i8*, i8** %173, i64 %169
  %175 = load i8*, i8** %174, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %176 = load i64, i64* %join.total, align 8
  %177 = bitcast i8* %175 to i64*
  %178 = load i64, i64* %177, align 8
  %179 = add i64 %176, %178
  store i64 %179, i64* %join.total, align 8
  %180 = add i64 %169, 1
  store i64 %180, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %181 = load i64, i64* %join.total, align 8
  %182 = icmp ugt i64 %181, 2147483647
  %183 = add i64 %181, 9
  %184 = select i1 %182, i64 4611686018427387904, i64 %183
  %185 = call i8* @nish_alloc_struct(i64 %184)
  %186 = bitcast i8* %185 to i64*
  store i64 %181, i64* %186, align 8
  %187 = getelementptr inbounds i8, i8* %185, i64 8
  store i8* %187, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %188 = load i64, i64* %join.at, align 8
  %189 = icmp ult i64 %188, %162
  br i1 %189, label %join.part, label %join.end

join.part:
  %190 = load i8*, i8** %join.p, align 8
  %191 = icmp eq i64 %188, 0
  %192 = select i1 %191, i64 0, i64 %164
  %193 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.22 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %190, i8* %193, i64 %192, i1 false)
  %194 = getelementptr inbounds i8, i8* %190, i64 %192
  %195 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %160, i64 0, i32 2
  %196 = load i8*, i8** %195, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %197 = bitcast i8* %196 to i8**
  %198 = getelementptr inbounds i8*, i8** %197, i64 %188
  %199 = load i8*, i8** %198, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %200 = bitcast i8* %199 to i64*
  %201 = load i64, i64* %200, align 8
  %202 = getelementptr inbounds i8, i8* %199, i64 8
  %203 = icmp eq i64 %201, 1
  br i1 %203, label %join.byte, label %join.bulk

join.byte:
  %204 = load i8, i8* %202, align 1
  store i8 %204, i8* %194, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %194, i8* %202, i64 %201, i1 false)
  br label %join.next

join.next:
  %205 = getelementptr inbounds i8, i8* %194, i64 %201
  store i8* %205, i8** %join.p, align 8
  %206 = add i64 %188, 1
  store i64 %206, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %207 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %207, align 1
  %208 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.21 to i8*), i8* %185)
  br label %cond.end

cond.false:
  %209 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %listed.addr, align 8
  %210 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %209, i32 0, i32 2
  %211 = load i32, i32* %210, align 4
  %212 = call i8* @nish_str_from_i32(i32 %211)
  %213 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.23 to i8*), i8* %212)
  br label %cond.end

cond.end:
  %214 = phi i8* [ %208, %join.end ], [ %213, %cond.false ]
  call void @nish_print(i8* %214)
  %215 = load i8*, i8** %dir.addr, align 8
  %216 = call i8* @nish_str_concat(i8* %215, i8* bitcast ({ i64, [4 x i8] }* @.str.24 to i8*))
  %217 = call i32 @nish_readdir_list(i8* %216, %struct.nish_array** %read.out.1)
  %218 = load %struct.nish_array*, %struct.nish_array** %read.out.1, align 8
  %219 = call i8* @nish_alloc_struct(i64 24)
  %220 = bitcast i8* %219 to %struct.nish_result.arr.str.i32*
  %221 = icmp eq i32 %217, 0
  %222 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %220, i32 0, i32 0
  store i1 %221, i1* %222, align 1
  %223 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %220, i32 0, i32 1
  store %struct.nish_array* %218, %struct.nish_array** %223, align 8
  %224 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %220, i32 0, i32 2
  store i32 %217, i32* %224, align 4
  store %struct.nish_result.arr.str.i32* %220, %struct.nish_result.arr.str.i32** %missing.addr, align 8
  %225 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %missing.addr, align 8
  %226 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %225, i32 0, i32 0
  %227 = load i1, i1* %226, align 1
  br i1 %227, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  %228 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %missing.addr, align 8
  %229 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %228, i32 0, i32 2
  %230 = load i32, i32* %229, align 4
  %231 = call i8* @nish_str_from_i32(i32 %230)
  %232 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.26 to i8*), i8* %231)
  br label %cond.end.1

cond.end.1:
  %233 = phi i8* [ bitcast ({ i64, [20 x i8] }* @.str.25 to i8*), %cond.true.1 ], [ %232, %cond.false.1 ]
  call void @nish_print(i8* %233)
  %234 = load i8*, i8** %dir.addr, align 8
  %235 = call i8* @nish_str_concat(i8* %234, i8* bitcast ({ i64, [7 x i8] }* @.str.18 to i8*))
  %236 = call i32 @nish_readdir_list(i8* %235, %struct.nish_array** %read.out.2)
  %237 = load %struct.nish_array*, %struct.nish_array** %read.out.2, align 8
  %238 = call i8* @nish_alloc_struct(i64 24)
  %239 = bitcast i8* %238 to %struct.nish_result.arr.str.i32*
  %240 = icmp eq i32 %236, 0
  %241 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %239, i32 0, i32 0
  store i1 %240, i1* %241, align 1
  %242 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %239, i32 0, i32 1
  store %struct.nish_array* %237, %struct.nish_array** %242, align 8
  %243 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %239, i32 0, i32 2
  store i32 %236, i32* %243, align 4
  store %struct.nish_result.arr.str.i32* %239, %struct.nish_result.arr.str.i32** %file.addr, align 8
  %244 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %file.addr, align 8
  %245 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %244, i32 0, i32 0
  %246 = load i1, i1* %245, align 1
  br i1 %246, label %cond.true.2, label %cond.false.2

cond.true.2:
  br label %cond.end.2

cond.false.2:
  %247 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %file.addr, align 8
  %248 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %247, i32 0, i32 2
  %249 = load i32, i32* %248, align 4
  %250 = call i8* @nish_str_from_i32(i32 %249)
  %251 = call i8* @nish_str_concat(i8* bitcast ({ i64, [21 x i8] }* @.str.28 to i8*), i8* %250)
  br label %cond.end.2

cond.end.2:
  %252 = phi i8* [ bitcast ({ i64, [19 x i8] }* @.str.27 to i8*), %cond.true.2 ], [ %251, %cond.false.2 ]
  call void @nish_print(i8* %252)
  %253 = load i8*, i8** %dir.addr, align 8
  %254 = call i8* @nish_str_concat(i8* %253, i8* bitcast ({ i64, [12 x i8] }* @.str.29 to i8*))
  %255 = call i32 @nish_realpath_into(i8* %254, i8** %read.out.3)
  %256 = load i8*, i8** %read.out.3, align 8
  %257 = call i8* @nish_alloc_struct(i64 24)
  %258 = bitcast i8* %257 to %struct.nish_result.str.i32*
  %259 = icmp eq i32 %255, 0
  %260 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %258, i32 0, i32 0
  store i1 %259, i1* %260, align 1
  %261 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %258, i32 0, i32 1
  store i8* %256, i8** %261, align 8
  %262 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %258, i32 0, i32 2
  store i32 %255, i32* %262, align 4
  store %struct.nish_result.str.i32* %258, %struct.nish_result.str.i32** %real.addr, align 8
  %263 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %real.addr, align 8
  %264 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %263, i32 0, i32 0
  %265 = load i1, i1* %264, align 1
  br i1 %265, label %if.then.1, label %if.else

if.then.1:
  %266 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %real.addr, align 8
  %267 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %266, i32 0, i32 1
  %268 = load i8*, i8** %267, align 8
  %269 = call zeroext i1 @nish_str_at(i8* %268, i64 0, i8* bitcast ({ i64, [2 x i8] }* @.str.30 to i8*))
  br i1 %269, label %lor.end, label %lor.rhs

lor.rhs:
  %270 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %real.addr, align 8
  %271 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %270, i32 0, i32 1
  %272 = load i8*, i8** %271, align 8
  %273 = bitcast i8* %272 to i64*
  %274 = load i64, i64* %273, align 8
  %275 = icmp ule i64 1, 3
  %276 = icmp ule i64 3, %274
  %277 = and i1 %275, %276
  br i1 %277, label %slice.ok, label %slice.fail

slice.fail:
  call void @nish_panic_slice(i64 1, i64 3, i64 %274)
  unreachable

slice.ok:
  %278 = sub i64 3, 1
  %279 = getelementptr inbounds i8, i8* %272, i64 8
  %280 = getelementptr inbounds i8, i8* %279, i64 1
  %281 = call i8* @nish_str_new(i8* %280, i64 %278)
  %282 = call zeroext i1 @nish_str_eq(i8* %281, i8* bitcast ({ i64, [3 x i8] }* @.str.31 to i8*))
  br label %lor.end

lor.end:
  %283 = phi i1 [ true, %if.then.1 ], [ %282, %slice.ok ]
  br i1 %283, label %land.rhs, label %land.end

land.rhs:
  %284 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %real.addr, align 8
  %285 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %284, i32 0, i32 1
  %286 = load i8*, i8** %285, align 8
  %287 = bitcast i8* %286 to i64*
  %288 = load i64, i64* %287, align 8
  %289 = bitcast i8* bitcast ({ i64, [25 x i8] }* @.str.32 to i8*) to i64*
  %290 = load i64, i64* %289, align 8
  %291 = sub i64 %288, %290
  %292 = call zeroext i1 @nish_str_at(i8* %286, i64 %291, i8* bitcast ({ i64, [25 x i8] }* @.str.32 to i8*))
  br label %land.end

land.end:
  %293 = phi i1 [ false, %lor.end ], [ %292, %land.rhs ]
  store i1 %293, i1* %shaped.addr, align 1
  %294 = load i1, i1* %shaped.addr, align 1
  br i1 %294, label %cond.true.3, label %cond.false.3

cond.true.3:
  br label %cond.end.3

cond.false.3:
  %295 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %real.addr, align 8
  %296 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %295, i32 0, i32 1
  %297 = load i8*, i8** %296, align 8
  br label %cond.end.3

cond.end.3:
  %298 = phi i8* [ bitcast ({ i64, [9 x i8] }* @.str.34 to i8*), %cond.true.3 ], [ %297, %cond.false.3 ]
  %299 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.33 to i8*), i8* %298)
  call void @nish_print(i8* %299)
  br label %if.end.1

if.else:
  %300 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %real.addr, align 8
  %301 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %300, i32 0, i32 2
  %302 = load i32, i32* %301, align 4
  %303 = call i8* @nish_str_from_i32(i32 %302)
  %304 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.35 to i8*), i8* %303)
  call void @nish_print(i8* %304)
  br label %if.end.1

if.end.1:
  %305 = load i8*, i8** %dir.addr, align 8
  %306 = call i8* @nish_str_concat(i8* %305, i8* bitcast ({ i64, [4 x i8] }* @.str.24 to i8*))
  %307 = call i32 @nish_realpath_into(i8* %306, i8** %read.out.4)
  %308 = load i8*, i8** %read.out.4, align 8
  %309 = call i8* @nish_alloc_struct(i64 24)
  %310 = bitcast i8* %309 to %struct.nish_result.str.i32*
  %311 = icmp eq i32 %307, 0
  %312 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %310, i32 0, i32 0
  store i1 %311, i1* %312, align 1
  %313 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %310, i32 0, i32 1
  store i8* %308, i8** %313, align 8
  %314 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %310, i32 0, i32 2
  store i32 %307, i32* %314, align 4
  store %struct.nish_result.str.i32* %310, %struct.nish_result.str.i32** %gone.addr, align 8
  %315 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %gone.addr, align 8
  %316 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %315, i32 0, i32 0
  %317 = load i1, i1* %316, align 1
  br i1 %317, label %cond.true.4, label %cond.false.4

cond.true.4:
  br label %cond.end.4

cond.false.4:
  %318 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %gone.addr, align 8
  %319 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %318, i32 0, i32 2
  %320 = load i32, i32* %319, align 4
  %321 = call i8* @nish_str_from_i32(i32 %320)
  %322 = call i8* @nish_str_concat(i8* bitcast ({ i64, [23 x i8] }* @.str.37 to i8*), i8* %321)
  br label %cond.end.4

cond.end.4:
  %323 = phi i8* [ bitcast ({ i64, [21 x i8] }* @.str.36 to i8*), %cond.true.4 ], [ %322, %cond.false.4 ]
  call void @nish_print(i8* %323)
  %324 = load i8*, i8** %dir.addr, align 8
  %325 = call i8* @nish_str_concat(i8* %324, i8* bitcast ({ i64, [7 x i8] }* @.str.18 to i8*))
  %326 = trunc i64 0 to i8
  store i8 %326, i8* %chr, align 1
  %327 = call i8* @nish_str_new(i8* %chr, i64 1)
  %328 = call i8* @nish_str_concat(i8* %325, i8* %327)
  %329 = call i8* @nish_str_concat(i8* %328, i8* bitcast ({ i64, [2 x i8] }* @.str.38 to i8*))
  store i8* %329, i8** %nul.addr, align 8
  %330 = load i8*, i8** %nul.addr, align 8
  %331 = call i32 @nish_mkdir_status(i8* %330)
  %332 = icmp eq i32 %331, 0
  %333 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.10, i32 0, i32 0
  store i1 %332, i1* %333, align 1
  %334 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.10, i32 0, i32 1
  store i32 %331, i32* %334, align 4
  %335 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.10, i32 0, i32 0
  %336 = load i1, i1* %335, align 1
  %337 = insertvalue { i1, i32, i32 } undef, i1 %336, 0
  %338 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.10, i32 0, i32 1
  %339 = load i32, i32* %338, align 4
  %340 = insertvalue { i1, i32, i32 } %337, i32 %339, 2
  call void @show(i8* bitcast ({ i64, [17 x i8] }* @.str.39 to i8*), { i1, i32, i32 } %340)
  %341 = load i8*, i8** %dir.addr, align 8
  %342 = trunc i64 0 to i8
  store i8 %342, i8* %chr.1, align 1
  %343 = call i8* @nish_str_new(i8* %chr.1, i64 1)
  %344 = call i8* @nish_str_concat(i8* %341, i8* %343)
  %345 = call i8* @nish_str_concat(i8* %344, i8* bitcast ({ i64, [2 x i8] }* @.str.38 to i8*))
  %346 = call i32 @nish_readdir_list(i8* %345, %struct.nish_array** %read.out.5)
  %347 = load %struct.nish_array*, %struct.nish_array** %read.out.5, align 8
  %348 = call i8* @nish_alloc_struct(i64 24)
  %349 = bitcast i8* %348 to %struct.nish_result.arr.str.i32*
  %350 = icmp eq i32 %346, 0
  %351 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %349, i32 0, i32 0
  store i1 %350, i1* %351, align 1
  %352 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %349, i32 0, i32 1
  store %struct.nish_array* %347, %struct.nish_array** %352, align 8
  %353 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %349, i32 0, i32 2
  store i32 %346, i32* %353, align 4
  store %struct.nish_result.arr.str.i32* %349, %struct.nish_result.arr.str.i32** %nulList.addr, align 8
  %354 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %nulList.addr, align 8
  %355 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %354, i32 0, i32 0
  %356 = load i1, i1* %355, align 1
  br i1 %356, label %cond.true.5, label %cond.false.5

cond.true.5:
  br label %cond.end.5

cond.false.5:
  %357 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %nulList.addr, align 8
  %358 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %357, i32 0, i32 2
  %359 = load i32, i32* %358, align 4
  %360 = call i8* @nish_str_from_i32(i32 %359)
  %361 = call i8* @nish_str_concat(i8* bitcast ({ i64, [25 x i8] }* @.str.41 to i8*), i8* %360)
  br label %cond.end.5

cond.end.5:
  %362 = phi i8* [ bitcast ({ i64, [23 x i8] }* @.str.40 to i8*), %cond.true.5 ], [ %361, %cond.false.5 ]
  call void @nish_print(i8* %362)
  %363 = load i8*, i8** %nul.addr, align 8
  %364 = call i32 @nish_realpath_into(i8* %363, i8** %read.out.6)
  %365 = load i8*, i8** %read.out.6, align 8
  %366 = call i8* @nish_alloc_struct(i64 24)
  %367 = bitcast i8* %366 to %struct.nish_result.str.i32*
  %368 = icmp eq i32 %364, 0
  %369 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %367, i32 0, i32 0
  store i1 %368, i1* %369, align 1
  %370 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %367, i32 0, i32 1
  store i8* %365, i8** %370, align 8
  %371 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %367, i32 0, i32 2
  store i32 %364, i32* %371, align 4
  store %struct.nish_result.str.i32* %367, %struct.nish_result.str.i32** %nulReal.addr, align 8
  %372 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %nulReal.addr, align 8
  %373 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %372, i32 0, i32 0
  %374 = load i1, i1* %373, align 1
  br i1 %374, label %cond.true.6, label %cond.false.6

cond.true.6:
  br label %cond.end.6

cond.false.6:
  %375 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %nulReal.addr, align 8
  %376 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %375, i32 0, i32 2
  %377 = load i32, i32* %376, align 4
  %378 = call i8* @nish_str_from_i32(i32 %377)
  %379 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.43 to i8*), i8* %378)
  br label %cond.end.6

cond.end.6:
  %380 = phi i8* [ bitcast ({ i64, [24 x i8] }* @.str.42 to i8*), %cond.true.6 ], [ %379, %cond.false.6 ]
  call void @nish_print(i8* %380)
  %381 = load i8*, i8** %nul.addr, align 8
  %382 = call i32 @nish_unlink(i8* %381)
  %383 = icmp slt i32 %382, 0
  %384 = sub i32 0, %382
  %385 = select i1 %383, i32 %384, i32 0
  %386 = icmp eq i32 %385, 0
  %387 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.11, i32 0, i32 0
  store i1 %386, i1* %387, align 1
  %388 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.11, i32 0, i32 1
  store i32 %385, i32* %388, align 4
  %389 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.11, i32 0, i32 0
  %390 = load i1, i1* %389, align 1
  %391 = insertvalue { i1, i32, i32 } undef, i1 %390, 0
  %392 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.11, i32 0, i32 1
  %393 = load i32, i32* %392, align 4
  %394 = insertvalue { i1, i32, i32 } %391, i32 %393, 2
  call void @show(i8* bitcast ({ i64, [18 x i8] }* @.str.44 to i8*), { i1, i32, i32 } %394)
  %395 = load i8*, i8** %nul.addr, align 8
  %396 = load i8*, i8** %dir.addr, align 8
  %397 = call i8* @nish_str_concat(i8* %396, i8* bitcast ({ i64, [7 x i8] }* @.str.20 to i8*))
  %398 = call i32 @nish_rename(i8* %395, i8* %397)
  %399 = icmp slt i32 %398, 0
  %400 = sub i32 0, %398
  %401 = select i1 %399, i32 %400, i32 0
  %402 = icmp eq i32 %401, 0
  %403 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.12, i32 0, i32 0
  store i1 %402, i1* %403, align 1
  %404 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.12, i32 0, i32 1
  store i32 %401, i32* %404, align 4
  %405 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.12, i32 0, i32 0
  %406 = load i1, i1* %405, align 1
  %407 = insertvalue { i1, i32, i32 } undef, i1 %406, 0
  %408 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.12, i32 0, i32 1
  %409 = load i32, i32* %408, align 4
  %410 = insertvalue { i1, i32, i32 } %407, i32 %409, 2
  call void @show(i8* bitcast ({ i64, [18 x i8] }* @.str.45 to i8*), { i1, i32, i32 } %410)
  %411 = load i8*, i8** %dir.addr, align 8
  %412 = call i8* @nish_str_concat(i8* %411, i8* bitcast ({ i64, [7 x i8] }* @.str.18 to i8*))
  %413 = load i8*, i8** %nul.addr, align 8
  %414 = call i32 @nish_rename(i8* %412, i8* %413)
  %415 = icmp slt i32 %414, 0
  %416 = sub i32 0, %414
  %417 = select i1 %415, i32 %416, i32 0
  %418 = icmp eq i32 %417, 0
  %419 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.13, i32 0, i32 0
  store i1 %418, i1* %419, align 1
  %420 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.13, i32 0, i32 1
  store i32 %417, i32* %420, align 4
  %421 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.13, i32 0, i32 0
  %422 = load i1, i1* %421, align 1
  %423 = insertvalue { i1, i32, i32 } undef, i1 %422, 0
  %424 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.13, i32 0, i32 1
  %425 = load i32, i32* %424, align 4
  %426 = insertvalue { i1, i32, i32 } %423, i32 %425, 2
  call void @show(i8* bitcast ({ i64, [16 x i8] }* @.str.46 to i8*), { i1, i32, i32 } %426)
  %427 = load i8*, i8** %nul.addr, align 8
  %428 = call i32 @nish_mkdir_mode(i8* %427, i32 448)
  %429 = icmp slt i32 %428, 0
  %430 = sub i32 0, %428
  %431 = select i1 %429, i32 %430, i32 0
  %432 = icmp eq i32 %431, 0
  %433 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.14, i32 0, i32 0
  store i1 %432, i1* %433, align 1
  %434 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.14, i32 0, i32 1
  store i32 %431, i32* %434, align 4
  %435 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.14, i32 0, i32 0
  %436 = load i1, i1* %435, align 1
  %437 = insertvalue { i1, i32, i32 } undef, i1 %436, 0
  %438 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.14, i32 0, i32 1
  %439 = load i32, i32* %438, align 4
  %440 = insertvalue { i1, i32, i32 } %437, i32 %439, 2
  call void @show(i8* bitcast ({ i64, [22 x i8] }* @.str.47 to i8*), { i1, i32, i32 } %440)
  %441 = load i8*, i8** %dir.addr, align 8
  %442 = call i8* @nish_str_concat(i8* %441, i8* bitcast ({ i64, [7 x i8] }* @.str.18 to i8*))
  %443 = call i32 @nish_unlink(i8* %442)
  %444 = icmp slt i32 %443, 0
  %445 = sub i32 0, %443
  %446 = select i1 %444, i32 %445, i32 0
  %447 = icmp eq i32 %446, 0
  %448 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.15, i32 0, i32 0
  store i1 %447, i1* %448, align 1
  %449 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.15, i32 0, i32 1
  store i32 %446, i32* %449, align 4
  %450 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.15, i32 0, i32 0
  %451 = load i1, i1* %450, align 1
  %452 = insertvalue { i1, i32, i32 } undef, i1 %451, 0
  %453 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.15, i32 0, i32 1
  %454 = load i32, i32* %453, align 4
  %455 = insertvalue { i1, i32, i32 } %452, i32 %454, 2
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.48 to i8*), { i1, i32, i32 } %455)
  %456 = load i8*, i8** %dir.addr, align 8
  %457 = call i8* @nish_str_concat(i8* %456, i8* bitcast ({ i64, [7 x i8] }* @.str.18 to i8*))
  %458 = call i32 @nish_unlink(i8* %457)
  %459 = icmp slt i32 %458, 0
  %460 = sub i32 0, %458
  %461 = select i1 %459, i32 %460, i32 0
  %462 = icmp eq i32 %461, 0
  %463 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 0
  store i1 %462, i1* %463, align 1
  %464 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 1
  store i32 %461, i32* %464, align 4
  %465 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 0
  %466 = load i1, i1* %465, align 1
  %467 = insertvalue { i1, i32, i32 } undef, i1 %466, 0
  %468 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 1
  %469 = load i32, i32* %468, align 4
  %470 = insertvalue { i1, i32, i32 } %467, i32 %469, 2
  call void @show(i8* bitcast ({ i64, [13 x i8] }* @.str.49 to i8*), { i1, i32, i32 } %470)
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
