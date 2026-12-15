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
  br i1 %14, label %land.rhs, label %land.end

land.rhs:
  %15 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  %16 = load i32, i32* %15, align 4
  %17 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  %18 = load i32, i32* %17, align 4
  %19 = icmp eq i32 %16, %18
  br label %land.end

land.end:
  %20 = phi i1 [ false, %cond.false ], [ %19, %land.rhs ]
  br label %cond.end

cond.end:
  %21 = phi i1 [ %11, %cond.true ], [ %20, %land.end ]
  ret i1 %21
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
  br i1 %54, label %if.then, label %if.end

if.then:
  ret i32 1

if.end:
  %55 = load i8*, i8** %dir.addr, align 8
  %56 = call i8* @nish_str_concat(i8* %55, i8* bitcast ({ i64, [7 x i8] }* @.str.16 to i8*))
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
  call void @show(i8* bitcast ({ i64, [18 x i8] }* @.str.18 to i8*), { i1, i32, i32 } %66)
  %67 = load i8*, i8** %dir.addr, align 8
  %68 = call i8* @nish_str_concat(i8* %67, i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*))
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
  call void @show(i8* bitcast ({ i64, [11 x i8] }* @.str.19 to i8*), { i1, i32, i32 } %81)
  %82 = load i8*, i8** %dir.addr, align 8
  %83 = call i8* @nish_str_concat(i8* %82, i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*))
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
  call void @show(i8* bitcast ({ i64, [17 x i8] }* @.str.21 to i8*), { i1, i32, i32 } %96)
  %97 = load i8*, i8** %dir.addr, align 8
  %98 = call i8* @nish_str_concat(i8* %97, i8* bitcast ({ i64, [3 x i8] }* @.str.23 to i8*))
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
  call void @show(i8* bitcast ({ i64, [15 x i8] }* @.str.22 to i8*), { i1, i32, i32 } %111)
  %112 = load i8*, i8** %dir.addr, align 8
  %113 = call i8* @nish_str_concat(i8* %112, i8* bitcast ({ i64, [7 x i8] }* @.str.16 to i8*))
  %114 = load i8*, i8** %dir.addr, align 8
  %115 = call i8* @nish_str_concat(i8* %114, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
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
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.24 to i8*), { i1, i32, i32 } %128)
  %129 = load i8*, i8** %dir.addr, align 8
  %130 = call i8* @nish_str_concat(i8* %129, i8* bitcast ({ i64, [7 x i8] }* @.str.16 to i8*))
  %131 = load i8*, i8** %dir.addr, align 8
  %132 = call i8* @nish_str_concat(i8* %131, i8* bitcast ({ i64, [7 x i8] }* @.str.27 to i8*))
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
  call void @show(i8* bitcast ({ i64, [15 x i8] }* @.str.26 to i8*), { i1, i32, i32 } %145)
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
  %163 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.29 to i8*) to i64*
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
  %193 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.29 to i8*), i64 8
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
  %208 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.28 to i8*), i8* %185)
  br label %cond.end

cond.false:
  %209 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %listed.addr, align 8
  %210 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %209, i32 0, i32 2
  %211 = load i32, i32* %210, align 4
  %212 = call i8* @nish_str_from_i32(i32 %211)
  %213 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.30 to i8*), i8* %212)
  br label %cond.end

cond.end:
  %214 = phi i8* [ %208, %join.end ], [ %213, %cond.false ]
  call void @nish_print(i8* %214)
  %215 = load i8*, i8** %dir.addr, align 8
  %216 = call i8* @nish_str_concat(i8* %215, i8* bitcast ({ i64, [4 x i8] }* @.str.31 to i8*))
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
  %232 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.33 to i8*), i8* %231)
  br label %cond.end.1

cond.end.1:
  %233 = phi i8* [ bitcast ({ i64, [20 x i8] }* @.str.32 to i8*), %cond.true.1 ], [ %232, %cond.false.1 ]
  call void @nish_print(i8* %233)
  %234 = load i8*, i8** %dir.addr, align 8
  %235 = call i8* @nish_str_concat(i8* %234, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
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
  %251 = call i8* @nish_str_concat(i8* bitcast ({ i64, [21 x i8] }* @.str.35 to i8*), i8* %250)
  br label %cond.end.2

cond.end.2:
  %252 = phi i8* [ bitcast ({ i64, [19 x i8] }* @.str.34 to i8*), %cond.true.2 ], [ %251, %cond.false.2 ]
  call void @nish_print(i8* %252)
  %253 = load i8*, i8** %dir.addr, align 8
  %254 = call i8* @nish_str_concat(i8* %253, i8* bitcast ({ i64, [12 x i8] }* @.str.36 to i8*))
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
  %269 = call zeroext i1 @nish_str_at(i8* %268, i64 0, i8* bitcast ({ i64, [2 x i8] }* @.str.37 to i8*))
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
  %282 = call zeroext i1 @nish_str_eq(i8* %281, i8* bitcast ({ i64, [3 x i8] }* @.str.38 to i8*))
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
  %289 = bitcast i8* bitcast ({ i64, [25 x i8] }* @.str.39 to i8*) to i64*
  %290 = load i64, i64* %289, align 8
  %291 = sub i64 %288, %290
  %292 = call zeroext i1 @nish_str_at(i8* %286, i64 %291, i8* bitcast ({ i64, [25 x i8] }* @.str.39 to i8*))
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
  %298 = phi i8* [ bitcast ({ i64, [9 x i8] }* @.str.41 to i8*), %cond.true.3 ], [ %297, %cond.false.3 ]
  %299 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.40 to i8*), i8* %298)
  call void @nish_print(i8* %299)
  br label %if.end.1

if.else:
  %300 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %real.addr, align 8
  %301 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %300, i32 0, i32 2
  %302 = load i32, i32* %301, align 4
  %303 = call i8* @nish_str_from_i32(i32 %302)
  %304 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.42 to i8*), i8* %303)
  call void @nish_print(i8* %304)
  br label %if.end.1

if.end.1:
  %305 = load i8*, i8** %dir.addr, align 8
  %306 = call i8* @nish_str_concat(i8* %305, i8* bitcast ({ i64, [4 x i8] }* @.str.31 to i8*))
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
  %322 = call i8* @nish_str_concat(i8* bitcast ({ i64, [23 x i8] }* @.str.44 to i8*), i8* %321)
  br label %cond.end.4

cond.end.4:
  %323 = phi i8* [ bitcast ({ i64, [21 x i8] }* @.str.43 to i8*), %cond.true.4 ], [ %322, %cond.false.4 ]
  call void @nish_print(i8* %323)
  %324 = load i8*, i8** %dir.addr, align 8
  %325 = call i8* @nish_str_concat(i8* %324, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %326 = trunc i64 0 to i8
  store i8 %326, i8* %chr, align 1
  %327 = call i8* @nish_str_new(i8* %chr, i64 1)
  %328 = call i8* @nish_str_concat(i8* %325, i8* %327)
  %329 = call i8* @nish_str_concat(i8* %328, i8* bitcast ({ i64, [2 x i8] }* @.str.45 to i8*))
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
  call void @show(i8* bitcast ({ i64, [17 x i8] }* @.str.46 to i8*), { i1, i32, i32 } %340)
  %341 = load i8*, i8** %dir.addr, align 8
  %342 = trunc i64 0 to i8
  store i8 %342, i8* %chr.1, align 1
  %343 = call i8* @nish_str_new(i8* %chr.1, i64 1)
  %344 = call i8* @nish_str_concat(i8* %341, i8* %343)
  %345 = call i8* @nish_str_concat(i8* %344, i8* bitcast ({ i64, [2 x i8] }* @.str.45 to i8*))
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
  %361 = call i8* @nish_str_concat(i8* bitcast ({ i64, [25 x i8] }* @.str.48 to i8*), i8* %360)
  br label %cond.end.5

cond.end.5:
  %362 = phi i8* [ bitcast ({ i64, [23 x i8] }* @.str.47 to i8*), %cond.true.5 ], [ %361, %cond.false.5 ]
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
  %379 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.50 to i8*), i8* %378)
  br label %cond.end.6

cond.end.6:
  %380 = phi i8* [ bitcast ({ i64, [24 x i8] }* @.str.49 to i8*), %cond.true.6 ], [ %379, %cond.false.6 ]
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
  call void @show(i8* bitcast ({ i64, [18 x i8] }* @.str.51 to i8*), { i1, i32, i32 } %394)
  %395 = load i8*, i8** %nul.addr, align 8
  %396 = load i8*, i8** %dir.addr, align 8
  %397 = call i8* @nish_str_concat(i8* %396, i8* bitcast ({ i64, [7 x i8] }* @.str.27 to i8*))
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
  call void @show(i8* bitcast ({ i64, [18 x i8] }* @.str.52 to i8*), { i1, i32, i32 } %410)
  %411 = load i8*, i8** %dir.addr, align 8
  %412 = call i8* @nish_str_concat(i8* %411, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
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
  call void @show(i8* bitcast ({ i64, [16 x i8] }* @.str.53 to i8*), { i1, i32, i32 } %426)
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
  call void @show(i8* bitcast ({ i64, [22 x i8] }* @.str.54 to i8*), { i1, i32, i32 } %440)
  %441 = load i8*, i8** %dir.addr, align 8
  %442 = call i8* @nish_str_concat(i8* %441, i8* bitcast ({ i64, [7 x i8] }* @.str.16 to i8*))
  %443 = load i8*, i8** %dir.addr, align 8
  %444 = call i8* @nish_str_concat(i8* %443, i8* bitcast ({ i64, [7 x i8] }* @.str.27 to i8*))
  %445 = call i32 @nish_rename(i8* %442, i8* %444)
  %446 = icmp slt i32 %445, 0
  %447 = sub i32 0, %445
  %448 = select i1 %446, i32 %447, i32 0
  %449 = icmp eq i32 %448, 0
  %450 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.15, i32 0, i32 0
  store i1 %449, i1* %450, align 1
  %451 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.15, i32 0, i32 1
  store i32 %448, i32* %451, align 4
  %452 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.15, i32 0, i32 0
  %453 = load i1, i1* %452, align 1
  %454 = insertvalue { i1, i32, i32 } undef, i1 %453, 0
  %455 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.15, i32 0, i32 1
  %456 = load i32, i32* %455, align 4
  %457 = insertvalue { i1, i32, i32 } %454, i32 %456, 2
  %458 = load i8*, i8** %dir.addr, align 8
  %459 = call i8* @nish_str_concat(i8* %458, i8* bitcast ({ i64, [7 x i8] }* @.str.16 to i8*))
  %460 = load i8*, i8** %dir.addr, align 8
  %461 = call i8* @nish_str_concat(i8* %460, i8* bitcast ({ i64, [7 x i8] }* @.str.27 to i8*))
  %462 = call i32 @nish_rename(i8* %459, i8* %461)
  %463 = icmp slt i32 %462, 0
  %464 = sub i32 0, %462
  %465 = select i1 %463, i32 %464, i32 0
  %466 = icmp eq i32 %465, 0
  %467 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 0
  store i1 %466, i1* %467, align 1
  %468 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 1
  store i32 %465, i32* %468, align 4
  %469 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 0
  %470 = load i1, i1* %469, align 1
  %471 = insertvalue { i1, i32, i32 } undef, i1 %470, 0
  %472 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 1
  %473 = load i32, i32* %472, align 4
  %474 = insertvalue { i1, i32, i32 } %471, i32 %473, 2
  call void @twin(i8* bitcast ({ i64, [15 x i8] }* @.str.26 to i8*), { i1, i32, i32 } %457, { i1, i32, i32 } %474)
  %475 = load i8*, i8** %nul.addr, align 8
  %476 = load i8*, i8** %dir.addr, align 8
  %477 = call i8* @nish_str_concat(i8* %476, i8* bitcast ({ i64, [7 x i8] }* @.str.27 to i8*))
  %478 = call i32 @nish_rename(i8* %475, i8* %477)
  %479 = icmp slt i32 %478, 0
  %480 = sub i32 0, %478
  %481 = select i1 %479, i32 %480, i32 0
  %482 = icmp eq i32 %481, 0
  %483 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.17, i32 0, i32 0
  store i1 %482, i1* %483, align 1
  %484 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.17, i32 0, i32 1
  store i32 %481, i32* %484, align 4
  %485 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.17, i32 0, i32 0
  %486 = load i1, i1* %485, align 1
  %487 = insertvalue { i1, i32, i32 } undef, i1 %486, 0
  %488 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.17, i32 0, i32 1
  %489 = load i32, i32* %488, align 4
  %490 = insertvalue { i1, i32, i32 } %487, i32 %489, 2
  %491 = load i8*, i8** %nul.addr, align 8
  %492 = load i8*, i8** %dir.addr, align 8
  %493 = call i8* @nish_str_concat(i8* %492, i8* bitcast ({ i64, [7 x i8] }* @.str.27 to i8*))
  %494 = call i32 @nish_rename(i8* %491, i8* %493)
  %495 = icmp slt i32 %494, 0
  %496 = sub i32 0, %494
  %497 = select i1 %495, i32 %496, i32 0
  %498 = icmp eq i32 %497, 0
  %499 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.18, i32 0, i32 0
  store i1 %498, i1* %499, align 1
  %500 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.18, i32 0, i32 1
  store i32 %497, i32* %500, align 4
  %501 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.18, i32 0, i32 0
  %502 = load i1, i1* %501, align 1
  %503 = insertvalue { i1, i32, i32 } undef, i1 %502, 0
  %504 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.18, i32 0, i32 1
  %505 = load i32, i32* %504, align 4
  %506 = insertvalue { i1, i32, i32 } %503, i32 %505, 2
  call void @twin(i8* bitcast ({ i64, [18 x i8] }* @.str.52 to i8*), { i1, i32, i32 } %490, { i1, i32, i32 } %506)
  %507 = load i8*, i8** %dir.addr, align 8
  %508 = call i8* @nish_str_concat(i8* %507, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %509 = load i8*, i8** %nul.addr, align 8
  %510 = call i32 @nish_rename(i8* %508, i8* %509)
  %511 = icmp slt i32 %510, 0
  %512 = sub i32 0, %510
  %513 = select i1 %511, i32 %512, i32 0
  %514 = icmp eq i32 %513, 0
  %515 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.19, i32 0, i32 0
  store i1 %514, i1* %515, align 1
  %516 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.19, i32 0, i32 1
  store i32 %513, i32* %516, align 4
  %517 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.19, i32 0, i32 0
  %518 = load i1, i1* %517, align 1
  %519 = insertvalue { i1, i32, i32 } undef, i1 %518, 0
  %520 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.19, i32 0, i32 1
  %521 = load i32, i32* %520, align 4
  %522 = insertvalue { i1, i32, i32 } %519, i32 %521, 2
  %523 = load i8*, i8** %dir.addr, align 8
  %524 = call i8* @nish_str_concat(i8* %523, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %525 = load i8*, i8** %nul.addr, align 8
  %526 = call i32 @nish_rename(i8* %524, i8* %525)
  %527 = icmp slt i32 %526, 0
  %528 = sub i32 0, %526
  %529 = select i1 %527, i32 %528, i32 0
  %530 = icmp eq i32 %529, 0
  %531 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.20, i32 0, i32 0
  store i1 %530, i1* %531, align 1
  %532 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.20, i32 0, i32 1
  store i32 %529, i32* %532, align 4
  %533 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.20, i32 0, i32 0
  %534 = load i1, i1* %533, align 1
  %535 = insertvalue { i1, i32, i32 } undef, i1 %534, 0
  %536 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.20, i32 0, i32 1
  %537 = load i32, i32* %536, align 4
  %538 = insertvalue { i1, i32, i32 } %535, i32 %537, 2
  call void @twin(i8* bitcast ({ i64, [16 x i8] }* @.str.53 to i8*), { i1, i32, i32 } %522, { i1, i32, i32 } %538)
  %539 = load i8*, i8** %nul.addr, align 8
  %540 = call i32 @nish_unlink(i8* %539)
  %541 = icmp slt i32 %540, 0
  %542 = sub i32 0, %540
  %543 = select i1 %541, i32 %542, i32 0
  %544 = icmp eq i32 %543, 0
  %545 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.21, i32 0, i32 0
  store i1 %544, i1* %545, align 1
  %546 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.21, i32 0, i32 1
  store i32 %543, i32* %546, align 4
  %547 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.21, i32 0, i32 0
  %548 = load i1, i1* %547, align 1
  %549 = insertvalue { i1, i32, i32 } undef, i1 %548, 0
  %550 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.21, i32 0, i32 1
  %551 = load i32, i32* %550, align 4
  %552 = insertvalue { i1, i32, i32 } %549, i32 %551, 2
  %553 = load i8*, i8** %nul.addr, align 8
  %554 = call i32 @nish_unlink(i8* %553)
  %555 = icmp slt i32 %554, 0
  %556 = sub i32 0, %554
  %557 = select i1 %555, i32 %556, i32 0
  %558 = icmp eq i32 %557, 0
  %559 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.22, i32 0, i32 0
  store i1 %558, i1* %559, align 1
  %560 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.22, i32 0, i32 1
  store i32 %557, i32* %560, align 4
  %561 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.22, i32 0, i32 0
  %562 = load i1, i1* %561, align 1
  %563 = insertvalue { i1, i32, i32 } undef, i1 %562, 0
  %564 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.22, i32 0, i32 1
  %565 = load i32, i32* %564, align 4
  %566 = insertvalue { i1, i32, i32 } %563, i32 %565, 2
  call void @twin(i8* bitcast ({ i64, [18 x i8] }* @.str.51 to i8*), { i1, i32, i32 } %552, { i1, i32, i32 } %566)
  %567 = load i8*, i8** %dir.addr, align 8
  %568 = call i8* @nish_str_concat(i8* %567, i8* bitcast ({ i64, [7 x i8] }* @.str.16 to i8*))
  %569 = call i32 @nish_unlink(i8* %568)
  %570 = icmp slt i32 %569, 0
  %571 = sub i32 0, %569
  %572 = select i1 %570, i32 %571, i32 0
  %573 = icmp eq i32 %572, 0
  %574 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.23, i32 0, i32 0
  store i1 %573, i1* %574, align 1
  %575 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.23, i32 0, i32 1
  store i32 %572, i32* %575, align 4
  %576 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.23, i32 0, i32 0
  %577 = load i1, i1* %576, align 1
  %578 = insertvalue { i1, i32, i32 } undef, i1 %577, 0
  %579 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.23, i32 0, i32 1
  %580 = load i32, i32* %579, align 4
  %581 = insertvalue { i1, i32, i32 } %578, i32 %580, 2
  %582 = load i8*, i8** %dir.addr, align 8
  %583 = call i8* @nish_str_concat(i8* %582, i8* bitcast ({ i64, [7 x i8] }* @.str.16 to i8*))
  %584 = call i32 @nish_unlink(i8* %583)
  %585 = icmp slt i32 %584, 0
  %586 = sub i32 0, %584
  %587 = select i1 %585, i32 %586, i32 0
  %588 = icmp eq i32 %587, 0
  %589 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.24, i32 0, i32 0
  store i1 %588, i1* %589, align 1
  %590 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.24, i32 0, i32 1
  store i32 %587, i32* %590, align 4
  %591 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.24, i32 0, i32 0
  %592 = load i1, i1* %591, align 1
  %593 = insertvalue { i1, i32, i32 } undef, i1 %592, 0
  %594 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.24, i32 0, i32 1
  %595 = load i32, i32* %594, align 4
  %596 = insertvalue { i1, i32, i32 } %593, i32 %595, 2
  call void @twin(i8* bitcast ({ i64, [15 x i8] }* @.str.55 to i8*), { i1, i32, i32 } %581, { i1, i32, i32 } %596)
  %597 = load i8*, i8** %dir.addr, align 8
  %598 = call i8* @nish_str_concat(i8* %597, i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*))
  %599 = call i32 @nish_mkdir_mode(i8* %598, i32 448)
  %600 = icmp slt i32 %599, 0
  %601 = sub i32 0, %599
  %602 = select i1 %600, i32 %601, i32 0
  %603 = icmp eq i32 %602, 0
  %604 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.25, i32 0, i32 0
  store i1 %603, i1* %604, align 1
  %605 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.25, i32 0, i32 1
  store i32 %602, i32* %605, align 4
  %606 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.25, i32 0, i32 0
  %607 = load i1, i1* %606, align 1
  %608 = insertvalue { i1, i32, i32 } undef, i1 %607, 0
  %609 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.25, i32 0, i32 1
  %610 = load i32, i32* %609, align 4
  %611 = insertvalue { i1, i32, i32 } %608, i32 %610, 2
  %612 = load i8*, i8** %dir.addr, align 8
  %613 = call i8* @nish_str_concat(i8* %612, i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*))
  %614 = call i32 @nish_mkdir_mode(i8* %613, i32 448)
  %615 = icmp slt i32 %614, 0
  %616 = sub i32 0, %614
  %617 = select i1 %615, i32 %616, i32 0
  %618 = icmp eq i32 %617, 0
  %619 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.26, i32 0, i32 0
  store i1 %618, i1* %619, align 1
  %620 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.26, i32 0, i32 1
  store i32 %617, i32* %620, align 4
  %621 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.26, i32 0, i32 0
  %622 = load i1, i1* %621, align 1
  %623 = insertvalue { i1, i32, i32 } undef, i1 %622, 0
  %624 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.26, i32 0, i32 1
  %625 = load i32, i32* %624, align 4
  %626 = insertvalue { i1, i32, i32 } %623, i32 %625, 2
  call void @twin(i8* bitcast ({ i64, [17 x i8] }* @.str.21 to i8*), { i1, i32, i32 } %611, { i1, i32, i32 } %626)
  %627 = load i8*, i8** %nul.addr, align 8
  %628 = call i32 @nish_mkdir_mode(i8* %627, i32 448)
  %629 = icmp slt i32 %628, 0
  %630 = sub i32 0, %628
  %631 = select i1 %629, i32 %630, i32 0
  %632 = icmp eq i32 %631, 0
  %633 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.27, i32 0, i32 0
  store i1 %632, i1* %633, align 1
  %634 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.27, i32 0, i32 1
  store i32 %631, i32* %634, align 4
  %635 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.27, i32 0, i32 0
  %636 = load i1, i1* %635, align 1
  %637 = insertvalue { i1, i32, i32 } undef, i1 %636, 0
  %638 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.27, i32 0, i32 1
  %639 = load i32, i32* %638, align 4
  %640 = insertvalue { i1, i32, i32 } %637, i32 %639, 2
  %641 = load i8*, i8** %nul.addr, align 8
  %642 = call i32 @nish_mkdir_mode(i8* %641, i32 448)
  %643 = icmp slt i32 %642, 0
  %644 = sub i32 0, %642
  %645 = select i1 %643, i32 %644, i32 0
  %646 = icmp eq i32 %645, 0
  %647 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.28, i32 0, i32 0
  store i1 %646, i1* %647, align 1
  %648 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.28, i32 0, i32 1
  store i32 %645, i32* %648, align 4
  %649 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.28, i32 0, i32 0
  %650 = load i1, i1* %649, align 1
  %651 = insertvalue { i1, i32, i32 } undef, i1 %650, 0
  %652 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.28, i32 0, i32 1
  %653 = load i32, i32* %652, align 4
  %654 = insertvalue { i1, i32, i32 } %651, i32 %653, 2
  call void @twin(i8* bitcast ({ i64, [22 x i8] }* @.str.54 to i8*), { i1, i32, i32 } %640, { i1, i32, i32 } %654)
  %655 = load i8*, i8** %dir.addr, align 8
  %656 = load i8*, i8** %dir.addr, align 8
  %657 = call i8* @nish_str_concat(i8* %656, i8* bitcast ({ i64, [9 x i8] }* @.str.15 to i8*))
  %658 = load i8*, i8** %dir.addr, align 8
  %659 = call i8* @nish_str_concat(i8* %658, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %660 = load i8*, i8** %nul.addr, align 8
  %661 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 4, i64* %661, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %662 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 4, i64* %662, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %663 = bitcast [4 x i8*]* %arr.data to i8*
  %664 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %663, i8** %664, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %665 = bitcast i8* %663 to i8**
  %666 = getelementptr inbounds i8*, i8** %665, i64 0
  store i8* %655, i8** %666, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %667 = getelementptr inbounds i8*, i8** %665, i64 1
  store i8* %657, i8** %667, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %668 = getelementptr inbounds i8*, i8** %665, i64 2
  store i8* %659, i8** %668, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %669 = getelementptr inbounds i8*, i8** %665, i64 3
  store i8* %660, i8** %669, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %670 = load i64, i64* %forof.idx, align 8
  %671 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  %672 = load i64, i64* %671, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %673 = icmp ult i64 %670, %672
  br i1 %673, label %forof.body, label %forof.end

forof.body:
  %674 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  %675 = load i8*, i8** %674, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %676 = bitcast i8* %675 to i8**
  %677 = getelementptr inbounds i8*, i8** %676, i64 %670
  %678 = load i8*, i8** %677, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i8* %678, i8** %p.addr, align 8
  %679 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %680 = load i8*, i8** %679, align 8
  %681 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %682 = load i64, i64* %681, align 8
  %683 = load i8*, i8** %p.addr, align 8
  %684 = call i32 @nish_mkdir_status(i8* %683)
  %685 = icmp eq i32 %684, 0
  %686 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.29, i32 0, i32 0
  store i1 %685, i1* %686, align 1
  %687 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.29, i32 0, i32 1
  store i32 %684, i32* %687, align 4
  %688 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.29, i32 0, i32 0
  %689 = load i1, i1* %688, align 1
  %690 = insertvalue { i1, i32, i32 } undef, i1 %689, 0
  %691 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.29, i32 0, i32 1
  %692 = load i32, i32* %691, align 4
  %693 = insertvalue { i1, i32, i32 } %690, i32 %692, 2
  %694 = load i8*, i8** %p.addr, align 8
  %695 = call i32 @nish_mkdir_status(i8* %694)
  %696 = icmp eq i32 %695, 0
  %697 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.30, i32 0, i32 0
  store i1 %696, i1* %697, align 1
  %698 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.30, i32 0, i32 1
  store i32 %695, i32* %698, align 4
  %699 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.30, i32 0, i32 0
  %700 = load i1, i1* %699, align 1
  %701 = insertvalue { i1, i32, i32 } undef, i1 %700, 0
  %702 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.30, i32 0, i32 1
  %703 = load i32, i32* %702, align 4
  %704 = insertvalue { i1, i32, i32 } %701, i32 %703, 2
  %705 = call i1 @sameErrno({ i1, i32, i32 } %693, { i1, i32, i32 } %704)
  br i1 %705, label %cond.true.7, label %cond.false.7

cond.true.7:
  br label %cond.end.7

cond.false.7:
  br label %cond.end.7

cond.end.7:
  %706 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %cond.true.7 ], [ bitcast ({ i64, [8 x i8] }* @.str.57 to i8*), %cond.false.7 ]
  %707 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.56 to i8*), i8* %706)
  call void @nish_print(i8* %707)
  %708 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %709 = load i8*, i8** %708, align 8
  %710 = icmp eq i8* %709, %680
  br i1 %710, label %pass.rewind, label %pass.free

pass.rewind:
  %711 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %682, i64* %711, align 8
  br label %pass.done

pass.free:
  %712 = ptrtoint i8* %680 to i64
  %713 = add i64 %712, %682
  call void @nish_arena_release(i64 %713)
  br label %pass.done

pass.done:
  br label %forof.inc

forof.inc:
  %714 = load i64, i64* %forof.idx, align 8
  %715 = add i64 %714, 1
  store i64 %715, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %716 = load i8*, i8** %dir.addr, align 8
  %717 = load i8*, i8** %dir.addr, align 8
  %718 = call i8* @nish_str_concat(i8* %717, i8* bitcast ({ i64, [4 x i8] }* @.str.31 to i8*))
  %719 = load i8*, i8** %dir.addr, align 8
  %720 = call i8* @nish_str_concat(i8* %719, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %721 = load i8*, i8** %dir.addr, align 8
  %722 = trunc i64 0 to i8
  store i8 %722, i8* %chr.2, align 1
  %723 = call i8* @nish_str_new(i8* %chr.2, i64 1)
  %724 = call i8* @nish_str_concat(i8* %721, i8* %723)
  %725 = call i8* @nish_str_concat(i8* %724, i8* bitcast ({ i64, [2 x i8] }* @.str.45 to i8*))
  %726 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 4, i64* %726, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %727 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 4, i64* %727, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %728 = bitcast [4 x i8*]* %arr.data.1 to i8*
  %729 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %728, i8** %729, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %730 = bitcast i8* %728 to i8**
  %731 = getelementptr inbounds i8*, i8** %730, i64 0
  store i8* %716, i8** %731, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %732 = getelementptr inbounds i8*, i8** %730, i64 1
  store i8* %718, i8** %732, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %733 = getelementptr inbounds i8*, i8** %730, i64 2
  store i8* %720, i8** %733, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %734 = getelementptr inbounds i8*, i8** %730, i64 3
  store i8* %725, i8** %734, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i64 0, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.cond.1:
  %735 = load i64, i64* %forof.idx.1, align 8
  %736 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  %737 = load i64, i64* %736, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %738 = icmp ult i64 %735, %737
  br i1 %738, label %forof.body.1, label %forof.end.1

forof.body.1:
  %739 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  %740 = load i8*, i8** %739, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %741 = bitcast i8* %740 to i8**
  %742 = getelementptr inbounds i8*, i8** %741, i64 %735
  %743 = load i8*, i8** %742, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i8* %743, i8** %p.addr.1, align 8
  %744 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %745 = load i8*, i8** %744, align 8
  %746 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %747 = load i64, i64* %746, align 8
  %748 = load i8*, i8** %p.addr.1, align 8
  %749 = call i32 @nish_readdir_list(i8* %748, %struct.nish_array** %read.out.7)
  %750 = load %struct.nish_array*, %struct.nish_array** %read.out.7, align 8
  %751 = call i8* @nish_alloc_struct(i64 24)
  %752 = bitcast i8* %751 to %struct.nish_result.arr.str.i32*
  %753 = icmp eq i32 %749, 0
  %754 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %752, i32 0, i32 0
  store i1 %753, i1* %754, align 1
  %755 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %752, i32 0, i32 1
  store %struct.nish_array* %750, %struct.nish_array** %755, align 8
  %756 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %752, i32 0, i32 2
  store i32 %749, i32* %756, align 4
  store %struct.nish_result.arr.str.i32* %752, %struct.nish_result.arr.str.i32** %bridged.addr, align 8
  %757 = load i8*, i8** %p.addr.1, align 8
  %758 = call i32 @nish_readdir_list(i8* %757, %struct.nish_array** %read.out.8)
  %759 = load %struct.nish_array*, %struct.nish_array** %read.out.8, align 8
  %760 = call i8* @nish_alloc_struct(i64 24)
  %761 = bitcast i8* %760 to %struct.nish_result.arr.str.i32*
  %762 = icmp eq i32 %758, 0
  %763 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %761, i32 0, i32 0
  store i1 %762, i1* %763, align 1
  %764 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %761, i32 0, i32 1
  store %struct.nish_array* %759, %struct.nish_array** %764, align 8
  %765 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %761, i32 0, i32 2
  store i32 %758, i32* %765, align 4
  store %struct.nish_result.arr.str.i32* %761, %struct.nish_result.arr.str.i32** %plain.addr, align 8
  %766 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %bridged.addr, align 8
  %767 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %766, i32 0, i32 0
  %768 = load i1, i1* %767, align 1
  br i1 %768, label %cond.true.8, label %cond.false.8

cond.true.8:
  %769 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %plain.addr, align 8
  %770 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %769, i32 0, i32 0
  %771 = load i1, i1* %770, align 1
  br i1 %771, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %772 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %plain.addr, align 8
  %773 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %772, i32 0, i32 1
  %774 = load %struct.nish_array*, %struct.nish_array** %773, align 8
  %775 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %774, i64 0, i32 0
  %776 = load i64, i64* %775, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %777 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.37 to i8*) to i64*
  %778 = load i64, i64* %777, align 8
  %779 = sub i64 %776, 1
  %780 = mul i64 %778, %779
  %781 = icmp eq i64 %776, 0
  %782 = select i1 %781, i64 0, i64 %780
  store i64 %782, i64* %join.total.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.sum.1

join.sum.1:
  %783 = load i64, i64* %join.at.1, align 8
  %784 = icmp ult i64 %783, %776
  br i1 %784, label %join.sum.body.1, label %join.copy.1

join.sum.body.1:
  %785 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %774, i64 0, i32 2
  %786 = load i8*, i8** %785, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %787 = bitcast i8* %786 to i8**
  %788 = getelementptr inbounds i8*, i8** %787, i64 %783
  %789 = load i8*, i8** %788, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %790 = load i64, i64* %join.total.1, align 8
  %791 = bitcast i8* %789 to i64*
  %792 = load i64, i64* %791, align 8
  %793 = add i64 %790, %792
  store i64 %793, i64* %join.total.1, align 8
  %794 = add i64 %783, 1
  store i64 %794, i64* %join.at.1, align 8
  br label %join.sum.1

join.copy.1:
  %795 = load i64, i64* %join.total.1, align 8
  %796 = icmp ugt i64 %795, 2147483647
  %797 = add i64 %795, 9
  %798 = select i1 %796, i64 4611686018427387904, i64 %797
  %799 = call i8* @nish_alloc_struct(i64 %798)
  %800 = bitcast i8* %799 to i64*
  store i64 %795, i64* %800, align 8
  %801 = getelementptr inbounds i8, i8* %799, i64 8
  store i8* %801, i8** %join.p.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.copy.body.1:
  %802 = load i64, i64* %join.at.1, align 8
  %803 = icmp ult i64 %802, %776
  br i1 %803, label %join.part.1, label %join.end.1

join.part.1:
  %804 = load i8*, i8** %join.p.1, align 8
  %805 = icmp eq i64 %802, 0
  %806 = select i1 %805, i64 0, i64 %778
  %807 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.37 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %804, i8* %807, i64 %806, i1 false)
  %808 = getelementptr inbounds i8, i8* %804, i64 %806
  %809 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %774, i64 0, i32 2
  %810 = load i8*, i8** %809, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %811 = bitcast i8* %810 to i8**
  %812 = getelementptr inbounds i8*, i8** %811, i64 %802
  %813 = load i8*, i8** %812, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %814 = bitcast i8* %813 to i64*
  %815 = load i64, i64* %814, align 8
  %816 = getelementptr inbounds i8, i8* %813, i64 8
  %817 = icmp eq i64 %815, 1
  br i1 %817, label %join.byte.1, label %join.bulk.1

join.byte.1:
  %818 = load i8, i8* %816, align 1
  store i8 %818, i8* %808, align 1
  br label %join.next.1

join.bulk.1:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %808, i8* %816, i64 %815, i1 false)
  br label %join.next.1

join.next.1:
  %819 = getelementptr inbounds i8, i8* %808, i64 %815
  store i8* %819, i8** %join.p.1, align 8
  %820 = add i64 %802, 1
  store i64 %820, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.end.1:
  %821 = load i8*, i8** %join.p.1, align 8
  store i8 0, i8* %821, align 1
  %822 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %bridged.addr, align 8
  %823 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %822, i32 0, i32 1
  %824 = load %struct.nish_array*, %struct.nish_array** %823, align 8
  %825 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %824, i64 0, i32 0
  %826 = load i64, i64* %825, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %827 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.37 to i8*) to i64*
  %828 = load i64, i64* %827, align 8
  %829 = sub i64 %826, 1
  %830 = mul i64 %828, %829
  %831 = icmp eq i64 %826, 0
  %832 = select i1 %831, i64 0, i64 %830
  store i64 %832, i64* %join.total.2, align 8
  store i64 0, i64* %join.at.2, align 8
  br label %join.sum.2

join.sum.2:
  %833 = load i64, i64* %join.at.2, align 8
  %834 = icmp ult i64 %833, %826
  br i1 %834, label %join.sum.body.2, label %join.copy.2

join.sum.body.2:
  %835 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %824, i64 0, i32 2
  %836 = load i8*, i8** %835, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %837 = bitcast i8* %836 to i8**
  %838 = getelementptr inbounds i8*, i8** %837, i64 %833
  %839 = load i8*, i8** %838, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %840 = load i64, i64* %join.total.2, align 8
  %841 = bitcast i8* %839 to i64*
  %842 = load i64, i64* %841, align 8
  %843 = add i64 %840, %842
  store i64 %843, i64* %join.total.2, align 8
  %844 = add i64 %833, 1
  store i64 %844, i64* %join.at.2, align 8
  br label %join.sum.2

join.copy.2:
  %845 = load i64, i64* %join.total.2, align 8
  %846 = icmp ugt i64 %845, 2147483647
  %847 = add i64 %845, 9
  %848 = select i1 %846, i64 4611686018427387904, i64 %847
  %849 = call i8* @nish_alloc_struct(i64 %848)
  %850 = bitcast i8* %849 to i64*
  store i64 %845, i64* %850, align 8
  %851 = getelementptr inbounds i8, i8* %849, i64 8
  store i8* %851, i8** %join.p.2, align 8
  store i64 0, i64* %join.at.2, align 8
  br label %join.copy.body.2

join.copy.body.2:
  %852 = load i64, i64* %join.at.2, align 8
  %853 = icmp ult i64 %852, %826
  br i1 %853, label %join.part.2, label %join.end.2

join.part.2:
  %854 = load i8*, i8** %join.p.2, align 8
  %855 = icmp eq i64 %852, 0
  %856 = select i1 %855, i64 0, i64 %828
  %857 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.37 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %854, i8* %857, i64 %856, i1 false)
  %858 = getelementptr inbounds i8, i8* %854, i64 %856
  %859 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %824, i64 0, i32 2
  %860 = load i8*, i8** %859, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %861 = bitcast i8* %860 to i8**
  %862 = getelementptr inbounds i8*, i8** %861, i64 %852
  %863 = load i8*, i8** %862, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %864 = bitcast i8* %863 to i64*
  %865 = load i64, i64* %864, align 8
  %866 = getelementptr inbounds i8, i8* %863, i64 8
  %867 = icmp eq i64 %865, 1
  br i1 %867, label %join.byte.2, label %join.bulk.2

join.byte.2:
  %868 = load i8, i8* %866, align 1
  store i8 %868, i8* %858, align 1
  br label %join.next.2

join.bulk.2:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %858, i8* %866, i64 %865, i1 false)
  br label %join.next.2

join.next.2:
  %869 = getelementptr inbounds i8, i8* %858, i64 %865
  store i8* %869, i8** %join.p.2, align 8
  %870 = add i64 %852, 1
  store i64 %870, i64* %join.at.2, align 8
  br label %join.copy.body.2

join.end.2:
  %871 = load i8*, i8** %join.p.2, align 8
  store i8 0, i8* %871, align 1
  %872 = call zeroext i1 @nish_str_eq(i8* %799, i8* %849)
  br label %land.end.1

land.end.1:
  %873 = phi i1 [ false, %cond.true.8 ], [ %872, %join.end.2 ]
  br label %cond.end.8

cond.false.8:
  %874 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %plain.addr, align 8
  %875 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %874, i32 0, i32 0
  %876 = load i1, i1* %875, align 1
  %877 = xor i1 %876, true
  br i1 %877, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %878 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %plain.addr, align 8
  %879 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %878, i32 0, i32 2
  %880 = load i32, i32* %879, align 4
  %881 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %bridged.addr, align 8
  %882 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %881, i32 0, i32 2
  %883 = load i32, i32* %882, align 4
  %884 = icmp eq i32 %880, %883
  br label %land.end.2

land.end.2:
  %885 = phi i1 [ false, %cond.false.8 ], [ %884, %land.rhs.2 ]
  br label %cond.end.8

cond.end.8:
  %886 = phi i1 [ %873, %land.end.1 ], [ %885, %land.end.2 ]
  store i1 %886, i1* %same.addr, align 1
  %887 = load i1, i1* %same.addr, align 1
  br i1 %887, label %cond.true.9, label %cond.false.9

cond.true.9:
  br label %cond.end.9

cond.false.9:
  br label %cond.end.9

cond.end.9:
  %888 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %cond.true.9 ], [ bitcast ({ i64, [8 x i8] }* @.str.57 to i8*), %cond.false.9 ]
  %889 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.58 to i8*), i8* %888)
  call void @nish_print(i8* %889)
  %890 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %891 = load i8*, i8** %890, align 8
  %892 = icmp eq i8* %891, %745
  br i1 %892, label %pass.rewind.1, label %pass.free.1

pass.rewind.1:
  %893 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %747, i64* %893, align 8
  br label %pass.done.1

pass.free.1:
  %894 = ptrtoint i8* %745 to i64
  %895 = add i64 %894, %747
  call void @nish_arena_release(i64 %895)
  br label %pass.done.1

pass.done.1:
  br label %forof.inc.1

forof.inc.1:
  %896 = load i64, i64* %forof.idx.1, align 8
  %897 = add i64 %896, 1
  store i64 %897, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.end.1:
  %898 = load i8*, i8** %dir.addr, align 8
  %899 = call i8* @nish_str_concat(i8* %898, i8* bitcast ({ i64, [12 x i8] }* @.str.36 to i8*))
  %900 = load i8*, i8** %dir.addr, align 8
  %901 = call i8* @nish_str_concat(i8* %900, i8* bitcast ({ i64, [4 x i8] }* @.str.31 to i8*))
  %902 = load i8*, i8** %nul.addr, align 8
  %903 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 3, i64* %903, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %904 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 3, i64* %904, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %905 = bitcast [3 x i8*]* %arr.data.2 to i8*
  %906 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %905, i8** %906, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %907 = bitcast i8* %905 to i8**
  %908 = getelementptr inbounds i8*, i8** %907, i64 0
  store i8* %899, i8** %908, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %909 = getelementptr inbounds i8*, i8** %907, i64 1
  store i8* %901, i8** %909, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %910 = getelementptr inbounds i8*, i8** %907, i64 2
  store i8* %902, i8** %910, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i64 0, i64* %forof.idx.2, align 8
  br label %forof.cond.2

forof.cond.2:
  %911 = load i64, i64* %forof.idx.2, align 8
  %912 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  %913 = load i64, i64* %912, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %914 = icmp ult i64 %911, %913
  br i1 %914, label %forof.body.2, label %forof.end.2

forof.body.2:
  %915 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  %916 = load i8*, i8** %915, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %917 = bitcast i8* %916 to i8**
  %918 = getelementptr inbounds i8*, i8** %917, i64 %911
  %919 = load i8*, i8** %918, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i8* %919, i8** %p.addr.2, align 8
  %920 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %921 = load i8*, i8** %920, align 8
  %922 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %923 = load i64, i64* %922, align 8
  %924 = load i8*, i8** %p.addr.2, align 8
  %925 = call i32 @nish_realpath_into(i8* %924, i8** %read.out.9)
  %926 = load i8*, i8** %read.out.9, align 8
  %927 = call i8* @nish_alloc_struct(i64 24)
  %928 = bitcast i8* %927 to %struct.nish_result.str.i32*
  %929 = icmp eq i32 %925, 0
  %930 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %928, i32 0, i32 0
  store i1 %929, i1* %930, align 1
  %931 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %928, i32 0, i32 1
  store i8* %926, i8** %931, align 8
  %932 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %928, i32 0, i32 2
  store i32 %925, i32* %932, align 4
  store %struct.nish_result.str.i32* %928, %struct.nish_result.str.i32** %bridged.addr.1, align 8
  %933 = load i8*, i8** %p.addr.2, align 8
  %934 = call i32 @nish_realpath_into(i8* %933, i8** %read.out.10)
  %935 = load i8*, i8** %read.out.10, align 8
  %936 = call i8* @nish_alloc_struct(i64 24)
  %937 = bitcast i8* %936 to %struct.nish_result.str.i32*
  %938 = icmp eq i32 %934, 0
  %939 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %937, i32 0, i32 0
  store i1 %938, i1* %939, align 1
  %940 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %937, i32 0, i32 1
  store i8* %935, i8** %940, align 8
  %941 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %937, i32 0, i32 2
  store i32 %934, i32* %941, align 4
  store %struct.nish_result.str.i32* %937, %struct.nish_result.str.i32** %plain.addr.1, align 8
  %942 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %bridged.addr.1, align 8
  %943 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %942, i32 0, i32 0
  %944 = load i1, i1* %943, align 1
  br i1 %944, label %cond.true.10, label %cond.false.10

cond.true.10:
  %945 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %plain.addr.1, align 8
  %946 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %945, i32 0, i32 0
  %947 = load i1, i1* %946, align 1
  br i1 %947, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %948 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %plain.addr.1, align 8
  %949 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %948, i32 0, i32 1
  %950 = load i8*, i8** %949, align 8
  %951 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %bridged.addr.1, align 8
  %952 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %951, i32 0, i32 1
  %953 = load i8*, i8** %952, align 8
  %954 = call zeroext i1 @nish_str_eq(i8* %950, i8* %953)
  br label %land.end.3

land.end.3:
  %955 = phi i1 [ false, %cond.true.10 ], [ %954, %land.rhs.3 ]
  br label %cond.end.10

cond.false.10:
  %956 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %plain.addr.1, align 8
  %957 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %956, i32 0, i32 0
  %958 = load i1, i1* %957, align 1
  %959 = xor i1 %958, true
  br i1 %959, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %960 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %plain.addr.1, align 8
  %961 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %960, i32 0, i32 2
  %962 = load i32, i32* %961, align 4
  %963 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %bridged.addr.1, align 8
  %964 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %963, i32 0, i32 2
  %965 = load i32, i32* %964, align 4
  %966 = icmp eq i32 %962, %965
  br label %land.end.4

land.end.4:
  %967 = phi i1 [ false, %cond.false.10 ], [ %966, %land.rhs.4 ]
  br label %cond.end.10

cond.end.10:
  %968 = phi i1 [ %955, %land.end.3 ], [ %967, %land.end.4 ]
  store i1 %968, i1* %same.addr.1, align 1
  %969 = load i1, i1* %same.addr.1, align 1
  br i1 %969, label %cond.true.11, label %cond.false.11

cond.true.11:
  br label %cond.end.11

cond.false.11:
  br label %cond.end.11

cond.end.11:
  %970 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %cond.true.11 ], [ bitcast ({ i64, [8 x i8] }* @.str.57 to i8*), %cond.false.11 ]
  %971 = call i8* @nish_str_concat(i8* bitcast ({ i64, [16 x i8] }* @.str.59 to i8*), i8* %970)
  call void @nish_print(i8* %971)
  %972 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %973 = load i8*, i8** %972, align 8
  %974 = icmp eq i8* %973, %921
  br i1 %974, label %pass.rewind.2, label %pass.free.2

pass.rewind.2:
  %975 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %923, i64* %975, align 8
  br label %pass.done.2

pass.free.2:
  %976 = ptrtoint i8* %921 to i64
  %977 = add i64 %976, %923
  call void @nish_arena_release(i64 %977)
  br label %pass.done.2

pass.done.2:
  br label %forof.inc.2

forof.inc.2:
  %978 = load i64, i64* %forof.idx.2, align 8
  %979 = add i64 %978, 1
  store i64 %979, i64* %forof.idx.2, align 8
  br label %forof.cond.2

forof.end.2:
  %980 = load i8*, i8** %dir.addr, align 8
  %981 = call i8* @nish_str_concat(i8* %980, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %982 = call i32 @nish_unlink(i8* %981)
  %983 = icmp slt i32 %982, 0
  %984 = sub i32 0, %982
  %985 = select i1 %983, i32 %984, i32 0
  %986 = icmp eq i32 %985, 0
  %987 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.31, i32 0, i32 0
  store i1 %986, i1* %987, align 1
  %988 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.31, i32 0, i32 1
  store i32 %985, i32* %988, align 4
  %989 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.31, i32 0, i32 0
  %990 = load i1, i1* %989, align 1
  %991 = insertvalue { i1, i32, i32 } undef, i1 %990, 0
  %992 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.31, i32 0, i32 1
  %993 = load i32, i32* %992, align 4
  %994 = insertvalue { i1, i32, i32 } %991, i32 %993, 2
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.60 to i8*), { i1, i32, i32 } %994)
  %995 = load i8*, i8** %dir.addr, align 8
  %996 = call i8* @nish_str_concat(i8* %995, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %997 = call i32 @nish_unlink(i8* %996)
  %998 = icmp slt i32 %997, 0
  %999 = sub i32 0, %997
  %1000 = select i1 %998, i32 %999, i32 0
  %1001 = icmp eq i32 %1000, 0
  %1002 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.32, i32 0, i32 0
  store i1 %1001, i1* %1002, align 1
  %1003 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.32, i32 0, i32 1
  store i32 %1000, i32* %1003, align 4
  %1004 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.32, i32 0, i32 0
  %1005 = load i1, i1* %1004, align 1
  %1006 = insertvalue { i1, i32, i32 } undef, i1 %1005, 0
  %1007 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.32, i32 0, i32 1
  %1008 = load i32, i32* %1007, align 4
  %1009 = insertvalue { i1, i32, i32 } %1006, i32 %1008, 2
  call void @show(i8* bitcast ({ i64, [13 x i8] }* @.str.61 to i8*), { i1, i32, i32 } %1009)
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
