%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.arr.str.i32 = type { i1, %struct.nish_array*, i32 }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c": ok\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c": err \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ok\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"twin \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"same\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"differs (\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c")\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"build/test/io_path_bridges.d\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"rm\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"-rf\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"mkdir\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"mkdir again\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"mkdir missing parent\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"/no/such\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"/a.txt\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"mkdir over a file\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"mkdir mode\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"/m\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"mkdir mode again\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"mkdir bad mode\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"/n\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"rename\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"/b.txt\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"rename missing\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"/c.txt\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"readdir: \00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"readdir: err \00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"/no\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"readdir missing: ok\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"readdir missing: err \00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"readdir a file: ok\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"readdir a file: err \00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"/m/../b.txt\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"/\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c":/\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"/io_path_bridges.d/b.txt\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"realpath: \00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"absolute\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"realpath: err \00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"realpath missing: ok\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"realpath missing: err \00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"mkdir with a NUL\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"readdir with a NUL: ok\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"readdir with a NUL: err \00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"realpath with a NUL: ok\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"realpath with a NUL: err \00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"unlink with a NUL\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"rename from a NUL\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"rename to a NUL\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"mkdir mode with a NUL\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"unlink missing\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"twin mkdir: \00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"differs\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"twin readdir: \00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"twin realpath: \00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"unlink\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"unlink again\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #3
declare noundef i64 @nish_arena_mark() #3
declare void @nish_arena_release(i64 noundef) #3
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #3
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #4
declare zeroext i1 @nish_str_at(i8* noundef nonnull readonly align 8 nocapture, i64 noundef, i8* noundef nonnull readonly align 8 nocapture) #4
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #3
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #3
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_rename(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_unlink(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_mkdir_mode(i8* noundef nonnull readonly align 8 nocapture, i32 noundef) #0
declare noundef i32 @nish_mkdir_status(i8* noundef nonnull readonly align 8 nocapture) #3
declare noundef i32 @nish_spawn(%struct.nish_array* noundef nonnull align 8) #0
declare noundef i32 @nish_readdir_list(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array** noundef nonnull nocapture writeonly) #3
declare noundef i32 @nish_realpath_into(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #3
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #5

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

define internal noundef zeroext i1 @sameErrno({ i1, i32, i32 } %r, { i1, i32, i32 } %plain) #1 {
entry:
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %0 = extractvalue { i1, i32, i32 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i32, i32 } %r, 2
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %2, i32* %3, align 4
  %4 = extractvalue { i1, i32, i32 } %plain, 0
  %5 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = extractvalue { i1, i32, i32 } %plain, 2
  %7 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %6, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  br i1 %9, label %cond.true, label %cond.false

cond.true:
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  br label %cond.end

cond.false:
  %12 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  %14 = xor i1 %13, true
  %15 = call i1 @llvm.expect.i1(i1 %14, i1 false)
  br i1 %15, label %land.rhs, label %land.end

land.rhs:
  %16 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  %17 = load i32, i32* %16, align 4
  %18 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  %19 = load i32, i32* %18, align 4
  %20 = icmp eq i32 %17, %19
  br label %land.end

land.end:
  %21 = phi i1 [ false, %cond.false ], [ %20, %land.rhs ]
  br label %cond.end

cond.end:
  %22 = phi i1 [ %11, %cond.true ], [ %21, %land.end ]
  ret i1 %22
}

define internal void @twin(i8* noundef nonnull noalias readonly align 8 nocapture %what, { i1, i32, i32 } %r, { i1, i32, i32 } %plain) #0 {
entry:
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %shape.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = extractvalue { i1, i32, i32 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i32, i32 } %r, 2
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %2, i32* %3, align 4
  %4 = extractvalue { i1, i32, i32 } %plain, 0
  %5 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = extractvalue { i1, i32, i32 } %plain, 2
  %7 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %6, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  br i1 %9, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  %11 = load i32, i32* %10, align 4
  %12 = call i8* @nish_str_from_i32(i32 %11)
  %13 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* %12)
  br label %cond.end

cond.end:
  %14 = phi i8* [ bitcast ({ i64, [3 x i8] }* @.str.2 to i8*), %cond.true ], [ %13, %cond.false ]
  store i8* %14, i8** %shape.addr, align 8
  %15 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*), i8* %what)
  %16 = call i8* @nish_str_concat(i8* %15, i8* bitcast ({ i64, [3 x i8] }* @.str.5 to i8*))
  %17 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %18 = load i1, i1* %17, align 1
  %19 = insertvalue { i1, i32, i32 } undef, i1 %18, 0
  %20 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  %21 = load i32, i32* %20, align 4
  %22 = insertvalue { i1, i32, i32 } %19, i32 %21, 2
  %23 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %24 = load i1, i1* %23, align 1
  %25 = insertvalue { i1, i32, i32 } undef, i1 %24, 0
  %26 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  %27 = load i32, i32* %26, align 4
  %28 = insertvalue { i1, i32, i32 } %25, i32 %27, 2
  %29 = call i1 @sameErrno({ i1, i32, i32 } %22, { i1, i32, i32 } %28)
  br i1 %29, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  %30 = load i8*, i8** %shape.addr, align 8
  %31 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.7 to i8*), i8* %30)
  %32 = call i8* @nish_str_concat(i8* %31, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  br label %cond.end.1

cond.end.1:
  %33 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %cond.true.1 ], [ %32, %cond.false.1 ]
  %34 = call i8* @nish_str_concat(i8* %16, i8* %33)
  call void @nish_print(i8* %34)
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
  %nish_result.void.i32.obj.17 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.18 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.19 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.20 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.21 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.22 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.23 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.24 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.25 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.26 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.27 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.28 = alloca %struct.nish_result.void.i32, align 8
  %p.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [4 x i8*], align 8
  %nish_result.void.i32.obj.29 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.30 = alloca %struct.nish_result.void.i32, align 8
  %p.addr.1 = alloca i8*, align 8
  %forof.idx.1 = alloca i64, align 8
  %chr.2 = alloca i8, align 1
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [4 x i8*], align 8
  %bridged.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %read.out.7 = alloca %struct.nish_array*, align 8
  %plain.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %read.out.8 = alloca %struct.nish_array*, align 8
  %same.addr = alloca i1, align 1
  %join.total.1 = alloca i64, align 8
  %join.at.1 = alloca i64, align 8
  %join.p.1 = alloca i8*, align 8
  %join.total.2 = alloca i64, align 8
  %join.at.2 = alloca i64, align 8
  %join.p.2 = alloca i8*, align 8
  %p.addr.2 = alloca i8*, align 8
  %forof.idx.2 = alloca i64, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [3 x i8*], align 8
  %bridged.addr.1 = alloca %struct.nish_result.str.i32*, align 8
  %read.out.9 = alloca i8*, align 8
  %plain.addr.1 = alloca %struct.nish_result.str.i32*, align 8
  %read.out.10 = alloca i8*, align 8
  %same.addr.1 = alloca i1, align 1
  %nish_result.void.i32.obj.31 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.32 = alloca %struct.nish_result.void.i32, align 8
  store i8* bitcast ({ i64, [29 x i8] }* @.str.9 to i8*), i8** %dir.addr, align 8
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
  store i8* bitcast ({ i64, [3 x i8] }* @.str.10 to i8*), i8** %8, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %9 = getelementptr inbounds i8*, i8** %7, i64 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.11 to i8*), i8** %9, align 8, !alias.scope !4, !noalias !3, !tbaa !14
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
  call void @show(i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*), { i1, i32, i32 } %22)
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
  call void @show(i8* bitcast ({ i64, [12 x i8] }* @.str.13 to i8*), { i1, i32, i32 } %33)
  %34 = load i8*, i8** %dir.addr, align 8
  %35 = call i8* @nish_str_concat(i8* %34, i8* bitcast ({ i64, [9 x i8] }* @.str.15 to i8*))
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
  call void @show(i8* bitcast ({ i64, [21 x i8] }* @.str.14 to i8*), { i1, i32, i32 } %45)
  %46 = load i8*, i8** %dir.addr, align 8
  %47 = call i8* @nish_str_concat(i8* %46, i8* bitcast ({ i64, [7 x i8] }* @.str.16 to i8*))
  %48 = call i32 @nish_write_file(i8* %47, i8* bitcast ({ i64, [2 x i8] }* @.str.17 to i8*))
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
  ret i32 1

if.end:
  %56 = load i8*, i8** %dir.addr, align 8
  %57 = call i8* @nish_str_concat(i8* %56, i8* bitcast ({ i64, [7 x i8] }* @.str.16 to i8*))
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
  call void @show(i8* bitcast ({ i64, [18 x i8] }* @.str.18 to i8*), { i1, i32, i32 } %67)
  %68 = load i8*, i8** %dir.addr, align 8
  %69 = call i8* @nish_str_concat(i8* %68, i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*))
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
  call void @show(i8* bitcast ({ i64, [11 x i8] }* @.str.19 to i8*), { i1, i32, i32 } %82)
  %83 = load i8*, i8** %dir.addr, align 8
  %84 = call i8* @nish_str_concat(i8* %83, i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*))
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
  call void @show(i8* bitcast ({ i64, [17 x i8] }* @.str.21 to i8*), { i1, i32, i32 } %97)
  %98 = load i8*, i8** %dir.addr, align 8
  %99 = call i8* @nish_str_concat(i8* %98, i8* bitcast ({ i64, [3 x i8] }* @.str.23 to i8*))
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
  call void @show(i8* bitcast ({ i64, [15 x i8] }* @.str.22 to i8*), { i1, i32, i32 } %112)
  %113 = load i8*, i8** %dir.addr, align 8
  %114 = call i8* @nish_str_concat(i8* %113, i8* bitcast ({ i64, [7 x i8] }* @.str.16 to i8*))
  %115 = load i8*, i8** %dir.addr, align 8
  %116 = call i8* @nish_str_concat(i8* %115, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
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
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.24 to i8*), { i1, i32, i32 } %129)
  %130 = load i8*, i8** %dir.addr, align 8
  %131 = call i8* @nish_str_concat(i8* %130, i8* bitcast ({ i64, [7 x i8] }* @.str.16 to i8*))
  %132 = load i8*, i8** %dir.addr, align 8
  %133 = call i8* @nish_str_concat(i8* %132, i8* bitcast ({ i64, [7 x i8] }* @.str.27 to i8*))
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
  call void @show(i8* bitcast ({ i64, [15 x i8] }* @.str.26 to i8*), { i1, i32, i32 } %146)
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
  %164 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.29 to i8*) to i64*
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
  %194 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.29 to i8*), i64 8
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
  %209 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.28 to i8*), i8* %186)
  br label %cond.end

cond.false:
  %210 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %listed.addr, align 8
  %211 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %210, i32 0, i32 2
  %212 = load i32, i32* %211, align 4
  %213 = call i8* @nish_str_from_i32(i32 %212)
  %214 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.30 to i8*), i8* %213)
  br label %cond.end

cond.end:
  %215 = phi i8* [ %209, %join.end ], [ %214, %cond.false ]
  call void @nish_print(i8* %215)
  %216 = load i8*, i8** %dir.addr, align 8
  %217 = call i8* @nish_str_concat(i8* %216, i8* bitcast ({ i64, [4 x i8] }* @.str.31 to i8*))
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
  %233 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.33 to i8*), i8* %232)
  br label %cond.end.1

cond.end.1:
  %234 = phi i8* [ bitcast ({ i64, [20 x i8] }* @.str.32 to i8*), %cond.true.1 ], [ %233, %cond.false.1 ]
  call void @nish_print(i8* %234)
  %235 = load i8*, i8** %dir.addr, align 8
  %236 = call i8* @nish_str_concat(i8* %235, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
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
  %252 = call i8* @nish_str_concat(i8* bitcast ({ i64, [21 x i8] }* @.str.35 to i8*), i8* %251)
  br label %cond.end.2

cond.end.2:
  %253 = phi i8* [ bitcast ({ i64, [19 x i8] }* @.str.34 to i8*), %cond.true.2 ], [ %252, %cond.false.2 ]
  call void @nish_print(i8* %253)
  %254 = load i8*, i8** %dir.addr, align 8
  %255 = call i8* @nish_str_concat(i8* %254, i8* bitcast ({ i64, [12 x i8] }* @.str.36 to i8*))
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
  %270 = call zeroext i1 @nish_str_at(i8* %269, i64 0, i8* bitcast ({ i64, [2 x i8] }* @.str.37 to i8*))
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
  %283 = call zeroext i1 @nish_str_eq(i8* %282, i8* bitcast ({ i64, [3 x i8] }* @.str.38 to i8*))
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
  %290 = bitcast i8* bitcast ({ i64, [25 x i8] }* @.str.39 to i8*) to i64*
  %291 = load i64, i64* %290, align 8
  %292 = sub i64 %289, %291
  %293 = call zeroext i1 @nish_str_at(i8* %287, i64 %292, i8* bitcast ({ i64, [25 x i8] }* @.str.39 to i8*))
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
  %299 = phi i8* [ bitcast ({ i64, [9 x i8] }* @.str.41 to i8*), %cond.true.3 ], [ %298, %cond.false.3 ]
  %300 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.40 to i8*), i8* %299)
  call void @nish_print(i8* %300)
  br label %if.end.1

if.else:
  %301 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %real.addr, align 8
  %302 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %301, i32 0, i32 2
  %303 = load i32, i32* %302, align 4
  %304 = call i8* @nish_str_from_i32(i32 %303)
  %305 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.42 to i8*), i8* %304)
  call void @nish_print(i8* %305)
  br label %if.end.1

if.end.1:
  %306 = load i8*, i8** %dir.addr, align 8
  %307 = call i8* @nish_str_concat(i8* %306, i8* bitcast ({ i64, [4 x i8] }* @.str.31 to i8*))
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
  %323 = call i8* @nish_str_concat(i8* bitcast ({ i64, [23 x i8] }* @.str.44 to i8*), i8* %322)
  br label %cond.end.4

cond.end.4:
  %324 = phi i8* [ bitcast ({ i64, [21 x i8] }* @.str.43 to i8*), %cond.true.4 ], [ %323, %cond.false.4 ]
  call void @nish_print(i8* %324)
  %325 = load i8*, i8** %dir.addr, align 8
  %326 = call i8* @nish_str_concat(i8* %325, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %327 = trunc i64 0 to i8
  store i8 %327, i8* %chr, align 1
  %328 = call i8* @nish_str_new(i8* %chr, i64 1)
  %329 = call i8* @nish_str_concat(i8* %326, i8* %328)
  %330 = call i8* @nish_str_concat(i8* %329, i8* bitcast ({ i64, [2 x i8] }* @.str.45 to i8*))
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
  call void @show(i8* bitcast ({ i64, [17 x i8] }* @.str.46 to i8*), { i1, i32, i32 } %341)
  %342 = load i8*, i8** %dir.addr, align 8
  %343 = trunc i64 0 to i8
  store i8 %343, i8* %chr.1, align 1
  %344 = call i8* @nish_str_new(i8* %chr.1, i64 1)
  %345 = call i8* @nish_str_concat(i8* %342, i8* %344)
  %346 = call i8* @nish_str_concat(i8* %345, i8* bitcast ({ i64, [2 x i8] }* @.str.45 to i8*))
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
  %362 = call i8* @nish_str_concat(i8* bitcast ({ i64, [25 x i8] }* @.str.48 to i8*), i8* %361)
  br label %cond.end.5

cond.end.5:
  %363 = phi i8* [ bitcast ({ i64, [23 x i8] }* @.str.47 to i8*), %cond.true.5 ], [ %362, %cond.false.5 ]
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
  %380 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.50 to i8*), i8* %379)
  br label %cond.end.6

cond.end.6:
  %381 = phi i8* [ bitcast ({ i64, [24 x i8] }* @.str.49 to i8*), %cond.true.6 ], [ %380, %cond.false.6 ]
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
  call void @show(i8* bitcast ({ i64, [18 x i8] }* @.str.51 to i8*), { i1, i32, i32 } %395)
  %396 = load i8*, i8** %nul.addr, align 8
  %397 = load i8*, i8** %dir.addr, align 8
  %398 = call i8* @nish_str_concat(i8* %397, i8* bitcast ({ i64, [7 x i8] }* @.str.27 to i8*))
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
  call void @show(i8* bitcast ({ i64, [18 x i8] }* @.str.52 to i8*), { i1, i32, i32 } %411)
  %412 = load i8*, i8** %dir.addr, align 8
  %413 = call i8* @nish_str_concat(i8* %412, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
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
  call void @show(i8* bitcast ({ i64, [16 x i8] }* @.str.53 to i8*), { i1, i32, i32 } %427)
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
  call void @show(i8* bitcast ({ i64, [22 x i8] }* @.str.54 to i8*), { i1, i32, i32 } %441)
  %442 = load i8*, i8** %dir.addr, align 8
  %443 = call i8* @nish_str_concat(i8* %442, i8* bitcast ({ i64, [7 x i8] }* @.str.16 to i8*))
  %444 = load i8*, i8** %dir.addr, align 8
  %445 = call i8* @nish_str_concat(i8* %444, i8* bitcast ({ i64, [7 x i8] }* @.str.27 to i8*))
  %446 = call i32 @nish_rename(i8* %443, i8* %445)
  %447 = icmp slt i32 %446, 0
  %448 = sub i32 0, %446
  %449 = select i1 %447, i32 %448, i32 0
  %450 = icmp eq i32 %449, 0
  %451 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.15, i32 0, i32 0
  store i1 %450, i1* %451, align 1
  %452 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.15, i32 0, i32 1
  store i32 %449, i32* %452, align 4
  %453 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.15, i32 0, i32 0
  %454 = load i1, i1* %453, align 1
  %455 = insertvalue { i1, i32, i32 } undef, i1 %454, 0
  %456 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.15, i32 0, i32 1
  %457 = load i32, i32* %456, align 4
  %458 = insertvalue { i1, i32, i32 } %455, i32 %457, 2
  %459 = load i8*, i8** %dir.addr, align 8
  %460 = call i8* @nish_str_concat(i8* %459, i8* bitcast ({ i64, [7 x i8] }* @.str.16 to i8*))
  %461 = load i8*, i8** %dir.addr, align 8
  %462 = call i8* @nish_str_concat(i8* %461, i8* bitcast ({ i64, [7 x i8] }* @.str.27 to i8*))
  %463 = call i32 @nish_rename(i8* %460, i8* %462)
  %464 = icmp slt i32 %463, 0
  %465 = sub i32 0, %463
  %466 = select i1 %464, i32 %465, i32 0
  %467 = icmp eq i32 %466, 0
  %468 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 0
  store i1 %467, i1* %468, align 1
  %469 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 1
  store i32 %466, i32* %469, align 4
  %470 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 0
  %471 = load i1, i1* %470, align 1
  %472 = insertvalue { i1, i32, i32 } undef, i1 %471, 0
  %473 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 1
  %474 = load i32, i32* %473, align 4
  %475 = insertvalue { i1, i32, i32 } %472, i32 %474, 2
  call void @twin(i8* bitcast ({ i64, [15 x i8] }* @.str.26 to i8*), { i1, i32, i32 } %458, { i1, i32, i32 } %475)
  %476 = load i8*, i8** %nul.addr, align 8
  %477 = load i8*, i8** %dir.addr, align 8
  %478 = call i8* @nish_str_concat(i8* %477, i8* bitcast ({ i64, [7 x i8] }* @.str.27 to i8*))
  %479 = call i32 @nish_rename(i8* %476, i8* %478)
  %480 = icmp slt i32 %479, 0
  %481 = sub i32 0, %479
  %482 = select i1 %480, i32 %481, i32 0
  %483 = icmp eq i32 %482, 0
  %484 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.17, i32 0, i32 0
  store i1 %483, i1* %484, align 1
  %485 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.17, i32 0, i32 1
  store i32 %482, i32* %485, align 4
  %486 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.17, i32 0, i32 0
  %487 = load i1, i1* %486, align 1
  %488 = insertvalue { i1, i32, i32 } undef, i1 %487, 0
  %489 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.17, i32 0, i32 1
  %490 = load i32, i32* %489, align 4
  %491 = insertvalue { i1, i32, i32 } %488, i32 %490, 2
  %492 = load i8*, i8** %nul.addr, align 8
  %493 = load i8*, i8** %dir.addr, align 8
  %494 = call i8* @nish_str_concat(i8* %493, i8* bitcast ({ i64, [7 x i8] }* @.str.27 to i8*))
  %495 = call i32 @nish_rename(i8* %492, i8* %494)
  %496 = icmp slt i32 %495, 0
  %497 = sub i32 0, %495
  %498 = select i1 %496, i32 %497, i32 0
  %499 = icmp eq i32 %498, 0
  %500 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.18, i32 0, i32 0
  store i1 %499, i1* %500, align 1
  %501 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.18, i32 0, i32 1
  store i32 %498, i32* %501, align 4
  %502 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.18, i32 0, i32 0
  %503 = load i1, i1* %502, align 1
  %504 = insertvalue { i1, i32, i32 } undef, i1 %503, 0
  %505 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.18, i32 0, i32 1
  %506 = load i32, i32* %505, align 4
  %507 = insertvalue { i1, i32, i32 } %504, i32 %506, 2
  call void @twin(i8* bitcast ({ i64, [18 x i8] }* @.str.52 to i8*), { i1, i32, i32 } %491, { i1, i32, i32 } %507)
  %508 = load i8*, i8** %dir.addr, align 8
  %509 = call i8* @nish_str_concat(i8* %508, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %510 = load i8*, i8** %nul.addr, align 8
  %511 = call i32 @nish_rename(i8* %509, i8* %510)
  %512 = icmp slt i32 %511, 0
  %513 = sub i32 0, %511
  %514 = select i1 %512, i32 %513, i32 0
  %515 = icmp eq i32 %514, 0
  %516 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.19, i32 0, i32 0
  store i1 %515, i1* %516, align 1
  %517 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.19, i32 0, i32 1
  store i32 %514, i32* %517, align 4
  %518 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.19, i32 0, i32 0
  %519 = load i1, i1* %518, align 1
  %520 = insertvalue { i1, i32, i32 } undef, i1 %519, 0
  %521 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.19, i32 0, i32 1
  %522 = load i32, i32* %521, align 4
  %523 = insertvalue { i1, i32, i32 } %520, i32 %522, 2
  %524 = load i8*, i8** %dir.addr, align 8
  %525 = call i8* @nish_str_concat(i8* %524, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %526 = load i8*, i8** %nul.addr, align 8
  %527 = call i32 @nish_rename(i8* %525, i8* %526)
  %528 = icmp slt i32 %527, 0
  %529 = sub i32 0, %527
  %530 = select i1 %528, i32 %529, i32 0
  %531 = icmp eq i32 %530, 0
  %532 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.20, i32 0, i32 0
  store i1 %531, i1* %532, align 1
  %533 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.20, i32 0, i32 1
  store i32 %530, i32* %533, align 4
  %534 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.20, i32 0, i32 0
  %535 = load i1, i1* %534, align 1
  %536 = insertvalue { i1, i32, i32 } undef, i1 %535, 0
  %537 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.20, i32 0, i32 1
  %538 = load i32, i32* %537, align 4
  %539 = insertvalue { i1, i32, i32 } %536, i32 %538, 2
  call void @twin(i8* bitcast ({ i64, [16 x i8] }* @.str.53 to i8*), { i1, i32, i32 } %523, { i1, i32, i32 } %539)
  %540 = load i8*, i8** %nul.addr, align 8
  %541 = call i32 @nish_unlink(i8* %540)
  %542 = icmp slt i32 %541, 0
  %543 = sub i32 0, %541
  %544 = select i1 %542, i32 %543, i32 0
  %545 = icmp eq i32 %544, 0
  %546 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.21, i32 0, i32 0
  store i1 %545, i1* %546, align 1
  %547 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.21, i32 0, i32 1
  store i32 %544, i32* %547, align 4
  %548 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.21, i32 0, i32 0
  %549 = load i1, i1* %548, align 1
  %550 = insertvalue { i1, i32, i32 } undef, i1 %549, 0
  %551 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.21, i32 0, i32 1
  %552 = load i32, i32* %551, align 4
  %553 = insertvalue { i1, i32, i32 } %550, i32 %552, 2
  %554 = load i8*, i8** %nul.addr, align 8
  %555 = call i32 @nish_unlink(i8* %554)
  %556 = icmp slt i32 %555, 0
  %557 = sub i32 0, %555
  %558 = select i1 %556, i32 %557, i32 0
  %559 = icmp eq i32 %558, 0
  %560 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.22, i32 0, i32 0
  store i1 %559, i1* %560, align 1
  %561 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.22, i32 0, i32 1
  store i32 %558, i32* %561, align 4
  %562 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.22, i32 0, i32 0
  %563 = load i1, i1* %562, align 1
  %564 = insertvalue { i1, i32, i32 } undef, i1 %563, 0
  %565 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.22, i32 0, i32 1
  %566 = load i32, i32* %565, align 4
  %567 = insertvalue { i1, i32, i32 } %564, i32 %566, 2
  call void @twin(i8* bitcast ({ i64, [18 x i8] }* @.str.51 to i8*), { i1, i32, i32 } %553, { i1, i32, i32 } %567)
  %568 = load i8*, i8** %dir.addr, align 8
  %569 = call i8* @nish_str_concat(i8* %568, i8* bitcast ({ i64, [7 x i8] }* @.str.16 to i8*))
  %570 = call i32 @nish_unlink(i8* %569)
  %571 = icmp slt i32 %570, 0
  %572 = sub i32 0, %570
  %573 = select i1 %571, i32 %572, i32 0
  %574 = icmp eq i32 %573, 0
  %575 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.23, i32 0, i32 0
  store i1 %574, i1* %575, align 1
  %576 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.23, i32 0, i32 1
  store i32 %573, i32* %576, align 4
  %577 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.23, i32 0, i32 0
  %578 = load i1, i1* %577, align 1
  %579 = insertvalue { i1, i32, i32 } undef, i1 %578, 0
  %580 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.23, i32 0, i32 1
  %581 = load i32, i32* %580, align 4
  %582 = insertvalue { i1, i32, i32 } %579, i32 %581, 2
  %583 = load i8*, i8** %dir.addr, align 8
  %584 = call i8* @nish_str_concat(i8* %583, i8* bitcast ({ i64, [7 x i8] }* @.str.16 to i8*))
  %585 = call i32 @nish_unlink(i8* %584)
  %586 = icmp slt i32 %585, 0
  %587 = sub i32 0, %585
  %588 = select i1 %586, i32 %587, i32 0
  %589 = icmp eq i32 %588, 0
  %590 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.24, i32 0, i32 0
  store i1 %589, i1* %590, align 1
  %591 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.24, i32 0, i32 1
  store i32 %588, i32* %591, align 4
  %592 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.24, i32 0, i32 0
  %593 = load i1, i1* %592, align 1
  %594 = insertvalue { i1, i32, i32 } undef, i1 %593, 0
  %595 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.24, i32 0, i32 1
  %596 = load i32, i32* %595, align 4
  %597 = insertvalue { i1, i32, i32 } %594, i32 %596, 2
  call void @twin(i8* bitcast ({ i64, [15 x i8] }* @.str.55 to i8*), { i1, i32, i32 } %582, { i1, i32, i32 } %597)
  %598 = load i8*, i8** %dir.addr, align 8
  %599 = call i8* @nish_str_concat(i8* %598, i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*))
  %600 = call i32 @nish_mkdir_mode(i8* %599, i32 448)
  %601 = icmp slt i32 %600, 0
  %602 = sub i32 0, %600
  %603 = select i1 %601, i32 %602, i32 0
  %604 = icmp eq i32 %603, 0
  %605 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.25, i32 0, i32 0
  store i1 %604, i1* %605, align 1
  %606 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.25, i32 0, i32 1
  store i32 %603, i32* %606, align 4
  %607 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.25, i32 0, i32 0
  %608 = load i1, i1* %607, align 1
  %609 = insertvalue { i1, i32, i32 } undef, i1 %608, 0
  %610 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.25, i32 0, i32 1
  %611 = load i32, i32* %610, align 4
  %612 = insertvalue { i1, i32, i32 } %609, i32 %611, 2
  %613 = load i8*, i8** %dir.addr, align 8
  %614 = call i8* @nish_str_concat(i8* %613, i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*))
  %615 = call i32 @nish_mkdir_mode(i8* %614, i32 448)
  %616 = icmp slt i32 %615, 0
  %617 = sub i32 0, %615
  %618 = select i1 %616, i32 %617, i32 0
  %619 = icmp eq i32 %618, 0
  %620 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.26, i32 0, i32 0
  store i1 %619, i1* %620, align 1
  %621 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.26, i32 0, i32 1
  store i32 %618, i32* %621, align 4
  %622 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.26, i32 0, i32 0
  %623 = load i1, i1* %622, align 1
  %624 = insertvalue { i1, i32, i32 } undef, i1 %623, 0
  %625 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.26, i32 0, i32 1
  %626 = load i32, i32* %625, align 4
  %627 = insertvalue { i1, i32, i32 } %624, i32 %626, 2
  call void @twin(i8* bitcast ({ i64, [17 x i8] }* @.str.21 to i8*), { i1, i32, i32 } %612, { i1, i32, i32 } %627)
  %628 = load i8*, i8** %nul.addr, align 8
  %629 = call i32 @nish_mkdir_mode(i8* %628, i32 448)
  %630 = icmp slt i32 %629, 0
  %631 = sub i32 0, %629
  %632 = select i1 %630, i32 %631, i32 0
  %633 = icmp eq i32 %632, 0
  %634 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.27, i32 0, i32 0
  store i1 %633, i1* %634, align 1
  %635 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.27, i32 0, i32 1
  store i32 %632, i32* %635, align 4
  %636 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.27, i32 0, i32 0
  %637 = load i1, i1* %636, align 1
  %638 = insertvalue { i1, i32, i32 } undef, i1 %637, 0
  %639 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.27, i32 0, i32 1
  %640 = load i32, i32* %639, align 4
  %641 = insertvalue { i1, i32, i32 } %638, i32 %640, 2
  %642 = load i8*, i8** %nul.addr, align 8
  %643 = call i32 @nish_mkdir_mode(i8* %642, i32 448)
  %644 = icmp slt i32 %643, 0
  %645 = sub i32 0, %643
  %646 = select i1 %644, i32 %645, i32 0
  %647 = icmp eq i32 %646, 0
  %648 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.28, i32 0, i32 0
  store i1 %647, i1* %648, align 1
  %649 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.28, i32 0, i32 1
  store i32 %646, i32* %649, align 4
  %650 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.28, i32 0, i32 0
  %651 = load i1, i1* %650, align 1
  %652 = insertvalue { i1, i32, i32 } undef, i1 %651, 0
  %653 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.28, i32 0, i32 1
  %654 = load i32, i32* %653, align 4
  %655 = insertvalue { i1, i32, i32 } %652, i32 %654, 2
  call void @twin(i8* bitcast ({ i64, [22 x i8] }* @.str.54 to i8*), { i1, i32, i32 } %641, { i1, i32, i32 } %655)
  %656 = load i8*, i8** %dir.addr, align 8
  %657 = load i8*, i8** %dir.addr, align 8
  %658 = call i8* @nish_str_concat(i8* %657, i8* bitcast ({ i64, [9 x i8] }* @.str.15 to i8*))
  %659 = load i8*, i8** %dir.addr, align 8
  %660 = call i8* @nish_str_concat(i8* %659, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %661 = load i8*, i8** %nul.addr, align 8
  %662 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 4, i64* %662, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %663 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 4, i64* %663, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %664 = bitcast [4 x i8*]* %arr.data to i8*
  %665 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %664, i8** %665, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %666 = bitcast i8* %664 to i8**
  %667 = getelementptr inbounds i8*, i8** %666, i64 0
  store i8* %656, i8** %667, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %668 = getelementptr inbounds i8*, i8** %666, i64 1
  store i8* %658, i8** %668, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %669 = getelementptr inbounds i8*, i8** %666, i64 2
  store i8* %660, i8** %669, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %670 = getelementptr inbounds i8*, i8** %666, i64 3
  store i8* %661, i8** %670, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %671 = load i64, i64* %forof.idx, align 8
  %672 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  %673 = load i64, i64* %672, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %674 = icmp ult i64 %671, %673
  br i1 %674, label %forof.body, label %forof.end

forof.body:
  %675 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  %676 = load i8*, i8** %675, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %677 = bitcast i8* %676 to i8**
  %678 = getelementptr inbounds i8*, i8** %677, i64 %671
  %679 = load i8*, i8** %678, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i8* %679, i8** %p.addr, align 8
  %680 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %681 = load i8*, i8** %680, align 8
  %682 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %683 = load i64, i64* %682, align 8
  %684 = load i8*, i8** %p.addr, align 8
  %685 = call i32 @nish_mkdir_status(i8* %684)
  %686 = icmp eq i32 %685, 0
  %687 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.29, i32 0, i32 0
  store i1 %686, i1* %687, align 1
  %688 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.29, i32 0, i32 1
  store i32 %685, i32* %688, align 4
  %689 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.29, i32 0, i32 0
  %690 = load i1, i1* %689, align 1
  %691 = insertvalue { i1, i32, i32 } undef, i1 %690, 0
  %692 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.29, i32 0, i32 1
  %693 = load i32, i32* %692, align 4
  %694 = insertvalue { i1, i32, i32 } %691, i32 %693, 2
  %695 = load i8*, i8** %p.addr, align 8
  %696 = call i32 @nish_mkdir_status(i8* %695)
  %697 = icmp eq i32 %696, 0
  %698 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.30, i32 0, i32 0
  store i1 %697, i1* %698, align 1
  %699 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.30, i32 0, i32 1
  store i32 %696, i32* %699, align 4
  %700 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.30, i32 0, i32 0
  %701 = load i1, i1* %700, align 1
  %702 = insertvalue { i1, i32, i32 } undef, i1 %701, 0
  %703 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.30, i32 0, i32 1
  %704 = load i32, i32* %703, align 4
  %705 = insertvalue { i1, i32, i32 } %702, i32 %704, 2
  %706 = call i1 @sameErrno({ i1, i32, i32 } %694, { i1, i32, i32 } %705)
  br i1 %706, label %cond.true.7, label %cond.false.7

cond.true.7:
  br label %cond.end.7

cond.false.7:
  br label %cond.end.7

cond.end.7:
  %707 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %cond.true.7 ], [ bitcast ({ i64, [8 x i8] }* @.str.57 to i8*), %cond.false.7 ]
  %708 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.56 to i8*), i8* %707)
  call void @nish_print(i8* %708)
  %709 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %710 = load i8*, i8** %709, align 8
  %711 = icmp eq i8* %710, %681
  br i1 %711, label %pass.rewind, label %pass.free

pass.rewind:
  %712 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %683, i64* %712, align 8
  br label %pass.done

pass.free:
  %713 = ptrtoint i8* %681 to i64
  %714 = add i64 %713, %683
  call void @nish_arena_release(i64 %714)
  br label %pass.done

pass.done:
  br label %forof.inc

forof.inc:
  %715 = load i64, i64* %forof.idx, align 8
  %716 = add i64 %715, 1
  store i64 %716, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %717 = load i8*, i8** %dir.addr, align 8
  %718 = load i8*, i8** %dir.addr, align 8
  %719 = call i8* @nish_str_concat(i8* %718, i8* bitcast ({ i64, [4 x i8] }* @.str.31 to i8*))
  %720 = load i8*, i8** %dir.addr, align 8
  %721 = call i8* @nish_str_concat(i8* %720, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %722 = load i8*, i8** %dir.addr, align 8
  %723 = trunc i64 0 to i8
  store i8 %723, i8* %chr.2, align 1
  %724 = call i8* @nish_str_new(i8* %chr.2, i64 1)
  %725 = call i8* @nish_str_concat(i8* %722, i8* %724)
  %726 = call i8* @nish_str_concat(i8* %725, i8* bitcast ({ i64, [2 x i8] }* @.str.45 to i8*))
  %727 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 4, i64* %727, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %728 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 4, i64* %728, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %729 = bitcast [4 x i8*]* %arr.data.1 to i8*
  %730 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %729, i8** %730, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %731 = bitcast i8* %729 to i8**
  %732 = getelementptr inbounds i8*, i8** %731, i64 0
  store i8* %717, i8** %732, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %733 = getelementptr inbounds i8*, i8** %731, i64 1
  store i8* %719, i8** %733, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %734 = getelementptr inbounds i8*, i8** %731, i64 2
  store i8* %721, i8** %734, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %735 = getelementptr inbounds i8*, i8** %731, i64 3
  store i8* %726, i8** %735, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i64 0, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.cond.1:
  %736 = load i64, i64* %forof.idx.1, align 8
  %737 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  %738 = load i64, i64* %737, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %739 = icmp ult i64 %736, %738
  br i1 %739, label %forof.body.1, label %forof.end.1

forof.body.1:
  %740 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  %741 = load i8*, i8** %740, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %742 = bitcast i8* %741 to i8**
  %743 = getelementptr inbounds i8*, i8** %742, i64 %736
  %744 = load i8*, i8** %743, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i8* %744, i8** %p.addr.1, align 8
  %745 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %746 = load i8*, i8** %745, align 8
  %747 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %748 = load i64, i64* %747, align 8
  %749 = load i8*, i8** %p.addr.1, align 8
  %750 = call i32 @nish_readdir_list(i8* %749, %struct.nish_array** %read.out.7)
  %751 = load %struct.nish_array*, %struct.nish_array** %read.out.7, align 8
  %752 = call i8* @nish_alloc_struct(i64 24)
  %753 = bitcast i8* %752 to %struct.nish_result.arr.str.i32*
  %754 = icmp eq i32 %750, 0
  %755 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %753, i32 0, i32 0
  store i1 %754, i1* %755, align 1
  %756 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %753, i32 0, i32 1
  store %struct.nish_array* %751, %struct.nish_array** %756, align 8
  %757 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %753, i32 0, i32 2
  store i32 %750, i32* %757, align 4
  store %struct.nish_result.arr.str.i32* %753, %struct.nish_result.arr.str.i32** %bridged.addr, align 8
  %758 = load i8*, i8** %p.addr.1, align 8
  %759 = call i32 @nish_readdir_list(i8* %758, %struct.nish_array** %read.out.8)
  %760 = load %struct.nish_array*, %struct.nish_array** %read.out.8, align 8
  %761 = call i8* @nish_alloc_struct(i64 24)
  %762 = bitcast i8* %761 to %struct.nish_result.arr.str.i32*
  %763 = icmp eq i32 %759, 0
  %764 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %762, i32 0, i32 0
  store i1 %763, i1* %764, align 1
  %765 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %762, i32 0, i32 1
  store %struct.nish_array* %760, %struct.nish_array** %765, align 8
  %766 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %762, i32 0, i32 2
  store i32 %759, i32* %766, align 4
  store %struct.nish_result.arr.str.i32* %762, %struct.nish_result.arr.str.i32** %plain.addr, align 8
  %767 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %bridged.addr, align 8
  %768 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %767, i32 0, i32 0
  %769 = load i1, i1* %768, align 1
  br i1 %769, label %cond.true.8, label %cond.false.8

cond.true.8:
  %770 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %plain.addr, align 8
  %771 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %770, i32 0, i32 0
  %772 = load i1, i1* %771, align 1
  %773 = call i1 @llvm.expect.i1(i1 %772, i1 true)
  br i1 %773, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %774 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %plain.addr, align 8
  %775 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %774, i32 0, i32 1
  %776 = load %struct.nish_array*, %struct.nish_array** %775, align 8
  %777 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %776, i64 0, i32 0
  %778 = load i64, i64* %777, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %779 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.37 to i8*) to i64*
  %780 = load i64, i64* %779, align 8
  %781 = sub i64 %778, 1
  %782 = mul i64 %780, %781
  %783 = icmp eq i64 %778, 0
  %784 = select i1 %783, i64 0, i64 %782
  store i64 %784, i64* %join.total.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.sum.1

join.sum.1:
  %785 = load i64, i64* %join.at.1, align 8
  %786 = icmp ult i64 %785, %778
  br i1 %786, label %join.sum.body.1, label %join.copy.1

join.sum.body.1:
  %787 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %776, i64 0, i32 2
  %788 = load i8*, i8** %787, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %789 = bitcast i8* %788 to i8**
  %790 = getelementptr inbounds i8*, i8** %789, i64 %785
  %791 = load i8*, i8** %790, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %792 = load i64, i64* %join.total.1, align 8
  %793 = bitcast i8* %791 to i64*
  %794 = load i64, i64* %793, align 8
  %795 = add i64 %792, %794
  store i64 %795, i64* %join.total.1, align 8
  %796 = add i64 %785, 1
  store i64 %796, i64* %join.at.1, align 8
  br label %join.sum.1

join.copy.1:
  %797 = load i64, i64* %join.total.1, align 8
  %798 = icmp ugt i64 %797, 2147483647
  %799 = add i64 %797, 9
  %800 = select i1 %798, i64 4611686018427387904, i64 %799
  %801 = call i8* @nish_alloc_struct(i64 %800)
  %802 = bitcast i8* %801 to i64*
  store i64 %797, i64* %802, align 8
  %803 = getelementptr inbounds i8, i8* %801, i64 8
  store i8* %803, i8** %join.p.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.copy.body.1:
  %804 = load i64, i64* %join.at.1, align 8
  %805 = icmp ult i64 %804, %778
  br i1 %805, label %join.part.1, label %join.end.1

join.part.1:
  %806 = load i8*, i8** %join.p.1, align 8
  %807 = icmp eq i64 %804, 0
  %808 = select i1 %807, i64 0, i64 %780
  %809 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.37 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %806, i8* %809, i64 %808, i1 false)
  %810 = getelementptr inbounds i8, i8* %806, i64 %808
  %811 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %776, i64 0, i32 2
  %812 = load i8*, i8** %811, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %813 = bitcast i8* %812 to i8**
  %814 = getelementptr inbounds i8*, i8** %813, i64 %804
  %815 = load i8*, i8** %814, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %816 = bitcast i8* %815 to i64*
  %817 = load i64, i64* %816, align 8
  %818 = getelementptr inbounds i8, i8* %815, i64 8
  %819 = icmp eq i64 %817, 1
  br i1 %819, label %join.byte.1, label %join.bulk.1

join.byte.1:
  %820 = load i8, i8* %818, align 1
  store i8 %820, i8* %810, align 1
  br label %join.next.1

join.bulk.1:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %810, i8* %818, i64 %817, i1 false)
  br label %join.next.1

join.next.1:
  %821 = getelementptr inbounds i8, i8* %810, i64 %817
  store i8* %821, i8** %join.p.1, align 8
  %822 = add i64 %804, 1
  store i64 %822, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.end.1:
  %823 = load i8*, i8** %join.p.1, align 8
  store i8 0, i8* %823, align 1
  %824 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %bridged.addr, align 8
  %825 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %824, i32 0, i32 1
  %826 = load %struct.nish_array*, %struct.nish_array** %825, align 8
  %827 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %826, i64 0, i32 0
  %828 = load i64, i64* %827, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %829 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.37 to i8*) to i64*
  %830 = load i64, i64* %829, align 8
  %831 = sub i64 %828, 1
  %832 = mul i64 %830, %831
  %833 = icmp eq i64 %828, 0
  %834 = select i1 %833, i64 0, i64 %832
  store i64 %834, i64* %join.total.2, align 8
  store i64 0, i64* %join.at.2, align 8
  br label %join.sum.2

join.sum.2:
  %835 = load i64, i64* %join.at.2, align 8
  %836 = icmp ult i64 %835, %828
  br i1 %836, label %join.sum.body.2, label %join.copy.2

join.sum.body.2:
  %837 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %826, i64 0, i32 2
  %838 = load i8*, i8** %837, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %839 = bitcast i8* %838 to i8**
  %840 = getelementptr inbounds i8*, i8** %839, i64 %835
  %841 = load i8*, i8** %840, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %842 = load i64, i64* %join.total.2, align 8
  %843 = bitcast i8* %841 to i64*
  %844 = load i64, i64* %843, align 8
  %845 = add i64 %842, %844
  store i64 %845, i64* %join.total.2, align 8
  %846 = add i64 %835, 1
  store i64 %846, i64* %join.at.2, align 8
  br label %join.sum.2

join.copy.2:
  %847 = load i64, i64* %join.total.2, align 8
  %848 = icmp ugt i64 %847, 2147483647
  %849 = add i64 %847, 9
  %850 = select i1 %848, i64 4611686018427387904, i64 %849
  %851 = call i8* @nish_alloc_struct(i64 %850)
  %852 = bitcast i8* %851 to i64*
  store i64 %847, i64* %852, align 8
  %853 = getelementptr inbounds i8, i8* %851, i64 8
  store i8* %853, i8** %join.p.2, align 8
  store i64 0, i64* %join.at.2, align 8
  br label %join.copy.body.2

join.copy.body.2:
  %854 = load i64, i64* %join.at.2, align 8
  %855 = icmp ult i64 %854, %828
  br i1 %855, label %join.part.2, label %join.end.2

join.part.2:
  %856 = load i8*, i8** %join.p.2, align 8
  %857 = icmp eq i64 %854, 0
  %858 = select i1 %857, i64 0, i64 %830
  %859 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.37 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %856, i8* %859, i64 %858, i1 false)
  %860 = getelementptr inbounds i8, i8* %856, i64 %858
  %861 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %826, i64 0, i32 2
  %862 = load i8*, i8** %861, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %863 = bitcast i8* %862 to i8**
  %864 = getelementptr inbounds i8*, i8** %863, i64 %854
  %865 = load i8*, i8** %864, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %866 = bitcast i8* %865 to i64*
  %867 = load i64, i64* %866, align 8
  %868 = getelementptr inbounds i8, i8* %865, i64 8
  %869 = icmp eq i64 %867, 1
  br i1 %869, label %join.byte.2, label %join.bulk.2

join.byte.2:
  %870 = load i8, i8* %868, align 1
  store i8 %870, i8* %860, align 1
  br label %join.next.2

join.bulk.2:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %860, i8* %868, i64 %867, i1 false)
  br label %join.next.2

join.next.2:
  %871 = getelementptr inbounds i8, i8* %860, i64 %867
  store i8* %871, i8** %join.p.2, align 8
  %872 = add i64 %854, 1
  store i64 %872, i64* %join.at.2, align 8
  br label %join.copy.body.2

join.end.2:
  %873 = load i8*, i8** %join.p.2, align 8
  store i8 0, i8* %873, align 1
  %874 = call zeroext i1 @nish_str_eq(i8* %801, i8* %851)
  br label %land.end.1

land.end.1:
  %875 = phi i1 [ false, %cond.true.8 ], [ %874, %join.end.2 ]
  br label %cond.end.8

cond.false.8:
  %876 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %plain.addr, align 8
  %877 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %876, i32 0, i32 0
  %878 = load i1, i1* %877, align 1
  %879 = xor i1 %878, true
  %880 = call i1 @llvm.expect.i1(i1 %879, i1 false)
  br i1 %880, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %881 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %plain.addr, align 8
  %882 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %881, i32 0, i32 2
  %883 = load i32, i32* %882, align 4
  %884 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %bridged.addr, align 8
  %885 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %884, i32 0, i32 2
  %886 = load i32, i32* %885, align 4
  %887 = icmp eq i32 %883, %886
  br label %land.end.2

land.end.2:
  %888 = phi i1 [ false, %cond.false.8 ], [ %887, %land.rhs.2 ]
  br label %cond.end.8

cond.end.8:
  %889 = phi i1 [ %875, %land.end.1 ], [ %888, %land.end.2 ]
  store i1 %889, i1* %same.addr, align 1
  %890 = load i1, i1* %same.addr, align 1
  br i1 %890, label %cond.true.9, label %cond.false.9

cond.true.9:
  br label %cond.end.9

cond.false.9:
  br label %cond.end.9

cond.end.9:
  %891 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %cond.true.9 ], [ bitcast ({ i64, [8 x i8] }* @.str.57 to i8*), %cond.false.9 ]
  %892 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.58 to i8*), i8* %891)
  call void @nish_print(i8* %892)
  %893 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %894 = load i8*, i8** %893, align 8
  %895 = icmp eq i8* %894, %746
  br i1 %895, label %pass.rewind.1, label %pass.free.1

pass.rewind.1:
  %896 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %748, i64* %896, align 8
  br label %pass.done.1

pass.free.1:
  %897 = ptrtoint i8* %746 to i64
  %898 = add i64 %897, %748
  call void @nish_arena_release(i64 %898)
  br label %pass.done.1

pass.done.1:
  br label %forof.inc.1

forof.inc.1:
  %899 = load i64, i64* %forof.idx.1, align 8
  %900 = add i64 %899, 1
  store i64 %900, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.end.1:
  %901 = load i8*, i8** %dir.addr, align 8
  %902 = call i8* @nish_str_concat(i8* %901, i8* bitcast ({ i64, [12 x i8] }* @.str.36 to i8*))
  %903 = load i8*, i8** %dir.addr, align 8
  %904 = call i8* @nish_str_concat(i8* %903, i8* bitcast ({ i64, [4 x i8] }* @.str.31 to i8*))
  %905 = load i8*, i8** %nul.addr, align 8
  %906 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 3, i64* %906, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %907 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 3, i64* %907, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %908 = bitcast [3 x i8*]* %arr.data.2 to i8*
  %909 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %908, i8** %909, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %910 = bitcast i8* %908 to i8**
  %911 = getelementptr inbounds i8*, i8** %910, i64 0
  store i8* %902, i8** %911, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %912 = getelementptr inbounds i8*, i8** %910, i64 1
  store i8* %904, i8** %912, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %913 = getelementptr inbounds i8*, i8** %910, i64 2
  store i8* %905, i8** %913, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i64 0, i64* %forof.idx.2, align 8
  br label %forof.cond.2

forof.cond.2:
  %914 = load i64, i64* %forof.idx.2, align 8
  %915 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  %916 = load i64, i64* %915, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %917 = icmp ult i64 %914, %916
  br i1 %917, label %forof.body.2, label %forof.end.2

forof.body.2:
  %918 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  %919 = load i8*, i8** %918, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %920 = bitcast i8* %919 to i8**
  %921 = getelementptr inbounds i8*, i8** %920, i64 %914
  %922 = load i8*, i8** %921, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i8* %922, i8** %p.addr.2, align 8
  %923 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %924 = load i8*, i8** %923, align 8
  %925 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %926 = load i64, i64* %925, align 8
  %927 = load i8*, i8** %p.addr.2, align 8
  %928 = call i32 @nish_realpath_into(i8* %927, i8** %read.out.9)
  %929 = load i8*, i8** %read.out.9, align 8
  %930 = call i8* @nish_alloc_struct(i64 24)
  %931 = bitcast i8* %930 to %struct.nish_result.str.i32*
  %932 = icmp eq i32 %928, 0
  %933 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %931, i32 0, i32 0
  store i1 %932, i1* %933, align 1
  %934 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %931, i32 0, i32 1
  store i8* %929, i8** %934, align 8
  %935 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %931, i32 0, i32 2
  store i32 %928, i32* %935, align 4
  store %struct.nish_result.str.i32* %931, %struct.nish_result.str.i32** %bridged.addr.1, align 8
  %936 = load i8*, i8** %p.addr.2, align 8
  %937 = call i32 @nish_realpath_into(i8* %936, i8** %read.out.10)
  %938 = load i8*, i8** %read.out.10, align 8
  %939 = call i8* @nish_alloc_struct(i64 24)
  %940 = bitcast i8* %939 to %struct.nish_result.str.i32*
  %941 = icmp eq i32 %937, 0
  %942 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %940, i32 0, i32 0
  store i1 %941, i1* %942, align 1
  %943 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %940, i32 0, i32 1
  store i8* %938, i8** %943, align 8
  %944 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %940, i32 0, i32 2
  store i32 %937, i32* %944, align 4
  store %struct.nish_result.str.i32* %940, %struct.nish_result.str.i32** %plain.addr.1, align 8
  %945 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %bridged.addr.1, align 8
  %946 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %945, i32 0, i32 0
  %947 = load i1, i1* %946, align 1
  br i1 %947, label %cond.true.10, label %cond.false.10

cond.true.10:
  %948 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %plain.addr.1, align 8
  %949 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %948, i32 0, i32 0
  %950 = load i1, i1* %949, align 1
  %951 = call i1 @llvm.expect.i1(i1 %950, i1 true)
  br i1 %951, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %952 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %plain.addr.1, align 8
  %953 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %952, i32 0, i32 1
  %954 = load i8*, i8** %953, align 8
  %955 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %bridged.addr.1, align 8
  %956 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %955, i32 0, i32 1
  %957 = load i8*, i8** %956, align 8
  %958 = call zeroext i1 @nish_str_eq(i8* %954, i8* %957)
  br label %land.end.3

land.end.3:
  %959 = phi i1 [ false, %cond.true.10 ], [ %958, %land.rhs.3 ]
  br label %cond.end.10

cond.false.10:
  %960 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %plain.addr.1, align 8
  %961 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %960, i32 0, i32 0
  %962 = load i1, i1* %961, align 1
  %963 = xor i1 %962, true
  %964 = call i1 @llvm.expect.i1(i1 %963, i1 false)
  br i1 %964, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %965 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %plain.addr.1, align 8
  %966 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %965, i32 0, i32 2
  %967 = load i32, i32* %966, align 4
  %968 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %bridged.addr.1, align 8
  %969 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %968, i32 0, i32 2
  %970 = load i32, i32* %969, align 4
  %971 = icmp eq i32 %967, %970
  br label %land.end.4

land.end.4:
  %972 = phi i1 [ false, %cond.false.10 ], [ %971, %land.rhs.4 ]
  br label %cond.end.10

cond.end.10:
  %973 = phi i1 [ %959, %land.end.3 ], [ %972, %land.end.4 ]
  store i1 %973, i1* %same.addr.1, align 1
  %974 = load i1, i1* %same.addr.1, align 1
  br i1 %974, label %cond.true.11, label %cond.false.11

cond.true.11:
  br label %cond.end.11

cond.false.11:
  br label %cond.end.11

cond.end.11:
  %975 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %cond.true.11 ], [ bitcast ({ i64, [8 x i8] }* @.str.57 to i8*), %cond.false.11 ]
  %976 = call i8* @nish_str_concat(i8* bitcast ({ i64, [16 x i8] }* @.str.59 to i8*), i8* %975)
  call void @nish_print(i8* %976)
  %977 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %978 = load i8*, i8** %977, align 8
  %979 = icmp eq i8* %978, %924
  br i1 %979, label %pass.rewind.2, label %pass.free.2

pass.rewind.2:
  %980 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %926, i64* %980, align 8
  br label %pass.done.2

pass.free.2:
  %981 = ptrtoint i8* %924 to i64
  %982 = add i64 %981, %926
  call void @nish_arena_release(i64 %982)
  br label %pass.done.2

pass.done.2:
  br label %forof.inc.2

forof.inc.2:
  %983 = load i64, i64* %forof.idx.2, align 8
  %984 = add i64 %983, 1
  store i64 %984, i64* %forof.idx.2, align 8
  br label %forof.cond.2

forof.end.2:
  %985 = load i8*, i8** %dir.addr, align 8
  %986 = call i8* @nish_str_concat(i8* %985, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %987 = call i32 @nish_unlink(i8* %986)
  %988 = icmp slt i32 %987, 0
  %989 = sub i32 0, %987
  %990 = select i1 %988, i32 %989, i32 0
  %991 = icmp eq i32 %990, 0
  %992 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.31, i32 0, i32 0
  store i1 %991, i1* %992, align 1
  %993 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.31, i32 0, i32 1
  store i32 %990, i32* %993, align 4
  %994 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.31, i32 0, i32 0
  %995 = load i1, i1* %994, align 1
  %996 = insertvalue { i1, i32, i32 } undef, i1 %995, 0
  %997 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.31, i32 0, i32 1
  %998 = load i32, i32* %997, align 4
  %999 = insertvalue { i1, i32, i32 } %996, i32 %998, 2
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.60 to i8*), { i1, i32, i32 } %999)
  %1000 = load i8*, i8** %dir.addr, align 8
  %1001 = call i8* @nish_str_concat(i8* %1000, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %1002 = call i32 @nish_unlink(i8* %1001)
  %1003 = icmp slt i32 %1002, 0
  %1004 = sub i32 0, %1002
  %1005 = select i1 %1003, i32 %1004, i32 0
  %1006 = icmp eq i32 %1005, 0
  %1007 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.32, i32 0, i32 0
  store i1 %1006, i1* %1007, align 1
  %1008 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.32, i32 0, i32 1
  store i32 %1005, i32* %1008, align 4
  %1009 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.32, i32 0, i32 0
  %1010 = load i1, i1* %1009, align 1
  %1011 = insertvalue { i1, i32, i32 } undef, i1 %1010, 0
  %1012 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.32, i32 0, i32 1
  %1013 = load i32, i32* %1012, align 4
  %1014 = insertvalue { i1, i32, i32 } %1011, i32 %1013, 2
  call void @show(i8* bitcast ({ i64, [13 x i8] }* @.str.61 to i8*), { i1, i32, i32 } %1014)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #5 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
