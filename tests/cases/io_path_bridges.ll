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
@.str.38 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"/io_path_bridges.d/b.txt\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"realpath: \00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"absolute\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"realpath: err \00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"realpath missing: ok\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"realpath missing: err \00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"mkdir with a NUL\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"readdir with a NUL: ok\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"readdir with a NUL: err \00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"realpath with a NUL: ok\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"realpath with a NUL: err \00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"unlink with a NUL\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"rename from a NUL\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"rename to a NUL\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"mkdir mode with a NUL\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"unlink missing\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"twin mkdir: \00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"differs\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"twin readdir: \00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"twin realpath: \00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"unlink\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"unlink again\00" }, align 8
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
  br i1 %269, label %land.rhs, label %land.end

land.rhs:
  %270 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %real.addr, align 8
  %271 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %270, i32 0, i32 1
  %272 = load i8*, i8** %271, align 8
  %273 = bitcast i8* %272 to i64*
  %274 = load i64, i64* %273, align 8
  %275 = bitcast i8* bitcast ({ i64, [25 x i8] }* @.str.38 to i8*) to i64*
  %276 = load i64, i64* %275, align 8
  %277 = sub i64 %274, %276
  %278 = call zeroext i1 @nish_str_at(i8* %272, i64 %277, i8* bitcast ({ i64, [25 x i8] }* @.str.38 to i8*))
  br label %land.end

land.end:
  %279 = phi i1 [ false, %if.then.1 ], [ %278, %land.rhs ]
  store i1 %279, i1* %shaped.addr, align 1
  %280 = load i1, i1* %shaped.addr, align 1
  br i1 %280, label %cond.true.3, label %cond.false.3

cond.true.3:
  br label %cond.end.3

cond.false.3:
  %281 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %real.addr, align 8
  %282 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %281, i32 0, i32 1
  %283 = load i8*, i8** %282, align 8
  br label %cond.end.3

cond.end.3:
  %284 = phi i8* [ bitcast ({ i64, [9 x i8] }* @.str.40 to i8*), %cond.true.3 ], [ %283, %cond.false.3 ]
  %285 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.39 to i8*), i8* %284)
  call void @nish_print(i8* %285)
  br label %if.end.1

if.else:
  %286 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %real.addr, align 8
  %287 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %286, i32 0, i32 2
  %288 = load i32, i32* %287, align 4
  %289 = call i8* @nish_str_from_i32(i32 %288)
  %290 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.41 to i8*), i8* %289)
  call void @nish_print(i8* %290)
  br label %if.end.1

if.end.1:
  %291 = load i8*, i8** %dir.addr, align 8
  %292 = call i8* @nish_str_concat(i8* %291, i8* bitcast ({ i64, [4 x i8] }* @.str.31 to i8*))
  %293 = call i32 @nish_realpath_into(i8* %292, i8** %read.out.4)
  %294 = load i8*, i8** %read.out.4, align 8
  %295 = call i8* @nish_alloc_struct(i64 24)
  %296 = bitcast i8* %295 to %struct.nish_result.str.i32*
  %297 = icmp eq i32 %293, 0
  %298 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %296, i32 0, i32 0
  store i1 %297, i1* %298, align 1
  %299 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %296, i32 0, i32 1
  store i8* %294, i8** %299, align 8
  %300 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %296, i32 0, i32 2
  store i32 %293, i32* %300, align 4
  store %struct.nish_result.str.i32* %296, %struct.nish_result.str.i32** %gone.addr, align 8
  %301 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %gone.addr, align 8
  %302 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %301, i32 0, i32 0
  %303 = load i1, i1* %302, align 1
  br i1 %303, label %cond.true.4, label %cond.false.4

cond.true.4:
  br label %cond.end.4

cond.false.4:
  %304 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %gone.addr, align 8
  %305 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %304, i32 0, i32 2
  %306 = load i32, i32* %305, align 4
  %307 = call i8* @nish_str_from_i32(i32 %306)
  %308 = call i8* @nish_str_concat(i8* bitcast ({ i64, [23 x i8] }* @.str.43 to i8*), i8* %307)
  br label %cond.end.4

cond.end.4:
  %309 = phi i8* [ bitcast ({ i64, [21 x i8] }* @.str.42 to i8*), %cond.true.4 ], [ %308, %cond.false.4 ]
  call void @nish_print(i8* %309)
  %310 = load i8*, i8** %dir.addr, align 8
  %311 = call i8* @nish_str_concat(i8* %310, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %312 = trunc i64 0 to i8
  store i8 %312, i8* %chr, align 1
  %313 = call i8* @nish_str_new(i8* %chr, i64 1)
  %314 = call i8* @nish_str_concat(i8* %311, i8* %313)
  %315 = call i8* @nish_str_concat(i8* %314, i8* bitcast ({ i64, [2 x i8] }* @.str.44 to i8*))
  store i8* %315, i8** %nul.addr, align 8
  %316 = load i8*, i8** %nul.addr, align 8
  %317 = call i32 @nish_mkdir_status(i8* %316)
  %318 = icmp eq i32 %317, 0
  %319 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.10, i32 0, i32 0
  store i1 %318, i1* %319, align 1
  %320 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.10, i32 0, i32 1
  store i32 %317, i32* %320, align 4
  %321 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.10, i32 0, i32 0
  %322 = load i1, i1* %321, align 1
  %323 = insertvalue { i1, i32, i32 } undef, i1 %322, 0
  %324 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.10, i32 0, i32 1
  %325 = load i32, i32* %324, align 4
  %326 = insertvalue { i1, i32, i32 } %323, i32 %325, 2
  call void @show(i8* bitcast ({ i64, [17 x i8] }* @.str.45 to i8*), { i1, i32, i32 } %326)
  %327 = load i8*, i8** %dir.addr, align 8
  %328 = trunc i64 0 to i8
  store i8 %328, i8* %chr.1, align 1
  %329 = call i8* @nish_str_new(i8* %chr.1, i64 1)
  %330 = call i8* @nish_str_concat(i8* %327, i8* %329)
  %331 = call i8* @nish_str_concat(i8* %330, i8* bitcast ({ i64, [2 x i8] }* @.str.44 to i8*))
  %332 = call i32 @nish_readdir_list(i8* %331, %struct.nish_array** %read.out.5)
  %333 = load %struct.nish_array*, %struct.nish_array** %read.out.5, align 8
  %334 = call i8* @nish_alloc_struct(i64 24)
  %335 = bitcast i8* %334 to %struct.nish_result.arr.str.i32*
  %336 = icmp eq i32 %332, 0
  %337 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %335, i32 0, i32 0
  store i1 %336, i1* %337, align 1
  %338 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %335, i32 0, i32 1
  store %struct.nish_array* %333, %struct.nish_array** %338, align 8
  %339 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %335, i32 0, i32 2
  store i32 %332, i32* %339, align 4
  store %struct.nish_result.arr.str.i32* %335, %struct.nish_result.arr.str.i32** %nulList.addr, align 8
  %340 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %nulList.addr, align 8
  %341 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %340, i32 0, i32 0
  %342 = load i1, i1* %341, align 1
  br i1 %342, label %cond.true.5, label %cond.false.5

cond.true.5:
  br label %cond.end.5

cond.false.5:
  %343 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %nulList.addr, align 8
  %344 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %343, i32 0, i32 2
  %345 = load i32, i32* %344, align 4
  %346 = call i8* @nish_str_from_i32(i32 %345)
  %347 = call i8* @nish_str_concat(i8* bitcast ({ i64, [25 x i8] }* @.str.47 to i8*), i8* %346)
  br label %cond.end.5

cond.end.5:
  %348 = phi i8* [ bitcast ({ i64, [23 x i8] }* @.str.46 to i8*), %cond.true.5 ], [ %347, %cond.false.5 ]
  call void @nish_print(i8* %348)
  %349 = load i8*, i8** %nul.addr, align 8
  %350 = call i32 @nish_realpath_into(i8* %349, i8** %read.out.6)
  %351 = load i8*, i8** %read.out.6, align 8
  %352 = call i8* @nish_alloc_struct(i64 24)
  %353 = bitcast i8* %352 to %struct.nish_result.str.i32*
  %354 = icmp eq i32 %350, 0
  %355 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %353, i32 0, i32 0
  store i1 %354, i1* %355, align 1
  %356 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %353, i32 0, i32 1
  store i8* %351, i8** %356, align 8
  %357 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %353, i32 0, i32 2
  store i32 %350, i32* %357, align 4
  store %struct.nish_result.str.i32* %353, %struct.nish_result.str.i32** %nulReal.addr, align 8
  %358 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %nulReal.addr, align 8
  %359 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %358, i32 0, i32 0
  %360 = load i1, i1* %359, align 1
  br i1 %360, label %cond.true.6, label %cond.false.6

cond.true.6:
  br label %cond.end.6

cond.false.6:
  %361 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %nulReal.addr, align 8
  %362 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %361, i32 0, i32 2
  %363 = load i32, i32* %362, align 4
  %364 = call i8* @nish_str_from_i32(i32 %363)
  %365 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.49 to i8*), i8* %364)
  br label %cond.end.6

cond.end.6:
  %366 = phi i8* [ bitcast ({ i64, [24 x i8] }* @.str.48 to i8*), %cond.true.6 ], [ %365, %cond.false.6 ]
  call void @nish_print(i8* %366)
  %367 = load i8*, i8** %nul.addr, align 8
  %368 = call i32 @nish_unlink(i8* %367)
  %369 = icmp slt i32 %368, 0
  %370 = sub i32 0, %368
  %371 = select i1 %369, i32 %370, i32 0
  %372 = icmp eq i32 %371, 0
  %373 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.11, i32 0, i32 0
  store i1 %372, i1* %373, align 1
  %374 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.11, i32 0, i32 1
  store i32 %371, i32* %374, align 4
  %375 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.11, i32 0, i32 0
  %376 = load i1, i1* %375, align 1
  %377 = insertvalue { i1, i32, i32 } undef, i1 %376, 0
  %378 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.11, i32 0, i32 1
  %379 = load i32, i32* %378, align 4
  %380 = insertvalue { i1, i32, i32 } %377, i32 %379, 2
  call void @show(i8* bitcast ({ i64, [18 x i8] }* @.str.50 to i8*), { i1, i32, i32 } %380)
  %381 = load i8*, i8** %nul.addr, align 8
  %382 = load i8*, i8** %dir.addr, align 8
  %383 = call i8* @nish_str_concat(i8* %382, i8* bitcast ({ i64, [7 x i8] }* @.str.27 to i8*))
  %384 = call i32 @nish_rename(i8* %381, i8* %383)
  %385 = icmp slt i32 %384, 0
  %386 = sub i32 0, %384
  %387 = select i1 %385, i32 %386, i32 0
  %388 = icmp eq i32 %387, 0
  %389 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.12, i32 0, i32 0
  store i1 %388, i1* %389, align 1
  %390 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.12, i32 0, i32 1
  store i32 %387, i32* %390, align 4
  %391 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.12, i32 0, i32 0
  %392 = load i1, i1* %391, align 1
  %393 = insertvalue { i1, i32, i32 } undef, i1 %392, 0
  %394 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.12, i32 0, i32 1
  %395 = load i32, i32* %394, align 4
  %396 = insertvalue { i1, i32, i32 } %393, i32 %395, 2
  call void @show(i8* bitcast ({ i64, [18 x i8] }* @.str.51 to i8*), { i1, i32, i32 } %396)
  %397 = load i8*, i8** %dir.addr, align 8
  %398 = call i8* @nish_str_concat(i8* %397, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %399 = load i8*, i8** %nul.addr, align 8
  %400 = call i32 @nish_rename(i8* %398, i8* %399)
  %401 = icmp slt i32 %400, 0
  %402 = sub i32 0, %400
  %403 = select i1 %401, i32 %402, i32 0
  %404 = icmp eq i32 %403, 0
  %405 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.13, i32 0, i32 0
  store i1 %404, i1* %405, align 1
  %406 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.13, i32 0, i32 1
  store i32 %403, i32* %406, align 4
  %407 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.13, i32 0, i32 0
  %408 = load i1, i1* %407, align 1
  %409 = insertvalue { i1, i32, i32 } undef, i1 %408, 0
  %410 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.13, i32 0, i32 1
  %411 = load i32, i32* %410, align 4
  %412 = insertvalue { i1, i32, i32 } %409, i32 %411, 2
  call void @show(i8* bitcast ({ i64, [16 x i8] }* @.str.52 to i8*), { i1, i32, i32 } %412)
  %413 = load i8*, i8** %nul.addr, align 8
  %414 = call i32 @nish_mkdir_mode(i8* %413, i32 448)
  %415 = icmp slt i32 %414, 0
  %416 = sub i32 0, %414
  %417 = select i1 %415, i32 %416, i32 0
  %418 = icmp eq i32 %417, 0
  %419 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.14, i32 0, i32 0
  store i1 %418, i1* %419, align 1
  %420 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.14, i32 0, i32 1
  store i32 %417, i32* %420, align 4
  %421 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.14, i32 0, i32 0
  %422 = load i1, i1* %421, align 1
  %423 = insertvalue { i1, i32, i32 } undef, i1 %422, 0
  %424 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.14, i32 0, i32 1
  %425 = load i32, i32* %424, align 4
  %426 = insertvalue { i1, i32, i32 } %423, i32 %425, 2
  call void @show(i8* bitcast ({ i64, [22 x i8] }* @.str.53 to i8*), { i1, i32, i32 } %426)
  %427 = load i8*, i8** %dir.addr, align 8
  %428 = call i8* @nish_str_concat(i8* %427, i8* bitcast ({ i64, [7 x i8] }* @.str.16 to i8*))
  %429 = load i8*, i8** %dir.addr, align 8
  %430 = call i8* @nish_str_concat(i8* %429, i8* bitcast ({ i64, [7 x i8] }* @.str.27 to i8*))
  %431 = call i32 @nish_rename(i8* %428, i8* %430)
  %432 = icmp slt i32 %431, 0
  %433 = sub i32 0, %431
  %434 = select i1 %432, i32 %433, i32 0
  %435 = icmp eq i32 %434, 0
  %436 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.15, i32 0, i32 0
  store i1 %435, i1* %436, align 1
  %437 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.15, i32 0, i32 1
  store i32 %434, i32* %437, align 4
  %438 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.15, i32 0, i32 0
  %439 = load i1, i1* %438, align 1
  %440 = insertvalue { i1, i32, i32 } undef, i1 %439, 0
  %441 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.15, i32 0, i32 1
  %442 = load i32, i32* %441, align 4
  %443 = insertvalue { i1, i32, i32 } %440, i32 %442, 2
  %444 = load i8*, i8** %dir.addr, align 8
  %445 = call i8* @nish_str_concat(i8* %444, i8* bitcast ({ i64, [7 x i8] }* @.str.16 to i8*))
  %446 = load i8*, i8** %dir.addr, align 8
  %447 = call i8* @nish_str_concat(i8* %446, i8* bitcast ({ i64, [7 x i8] }* @.str.27 to i8*))
  %448 = call i32 @nish_rename(i8* %445, i8* %447)
  %449 = icmp slt i32 %448, 0
  %450 = sub i32 0, %448
  %451 = select i1 %449, i32 %450, i32 0
  %452 = icmp eq i32 %451, 0
  %453 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 0
  store i1 %452, i1* %453, align 1
  %454 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 1
  store i32 %451, i32* %454, align 4
  %455 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 0
  %456 = load i1, i1* %455, align 1
  %457 = insertvalue { i1, i32, i32 } undef, i1 %456, 0
  %458 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 1
  %459 = load i32, i32* %458, align 4
  %460 = insertvalue { i1, i32, i32 } %457, i32 %459, 2
  call void @twin(i8* bitcast ({ i64, [15 x i8] }* @.str.26 to i8*), { i1, i32, i32 } %443, { i1, i32, i32 } %460)
  %461 = load i8*, i8** %nul.addr, align 8
  %462 = load i8*, i8** %dir.addr, align 8
  %463 = call i8* @nish_str_concat(i8* %462, i8* bitcast ({ i64, [7 x i8] }* @.str.27 to i8*))
  %464 = call i32 @nish_rename(i8* %461, i8* %463)
  %465 = icmp slt i32 %464, 0
  %466 = sub i32 0, %464
  %467 = select i1 %465, i32 %466, i32 0
  %468 = icmp eq i32 %467, 0
  %469 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.17, i32 0, i32 0
  store i1 %468, i1* %469, align 1
  %470 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.17, i32 0, i32 1
  store i32 %467, i32* %470, align 4
  %471 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.17, i32 0, i32 0
  %472 = load i1, i1* %471, align 1
  %473 = insertvalue { i1, i32, i32 } undef, i1 %472, 0
  %474 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.17, i32 0, i32 1
  %475 = load i32, i32* %474, align 4
  %476 = insertvalue { i1, i32, i32 } %473, i32 %475, 2
  %477 = load i8*, i8** %nul.addr, align 8
  %478 = load i8*, i8** %dir.addr, align 8
  %479 = call i8* @nish_str_concat(i8* %478, i8* bitcast ({ i64, [7 x i8] }* @.str.27 to i8*))
  %480 = call i32 @nish_rename(i8* %477, i8* %479)
  %481 = icmp slt i32 %480, 0
  %482 = sub i32 0, %480
  %483 = select i1 %481, i32 %482, i32 0
  %484 = icmp eq i32 %483, 0
  %485 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.18, i32 0, i32 0
  store i1 %484, i1* %485, align 1
  %486 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.18, i32 0, i32 1
  store i32 %483, i32* %486, align 4
  %487 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.18, i32 0, i32 0
  %488 = load i1, i1* %487, align 1
  %489 = insertvalue { i1, i32, i32 } undef, i1 %488, 0
  %490 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.18, i32 0, i32 1
  %491 = load i32, i32* %490, align 4
  %492 = insertvalue { i1, i32, i32 } %489, i32 %491, 2
  call void @twin(i8* bitcast ({ i64, [18 x i8] }* @.str.51 to i8*), { i1, i32, i32 } %476, { i1, i32, i32 } %492)
  %493 = load i8*, i8** %dir.addr, align 8
  %494 = call i8* @nish_str_concat(i8* %493, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %495 = load i8*, i8** %nul.addr, align 8
  %496 = call i32 @nish_rename(i8* %494, i8* %495)
  %497 = icmp slt i32 %496, 0
  %498 = sub i32 0, %496
  %499 = select i1 %497, i32 %498, i32 0
  %500 = icmp eq i32 %499, 0
  %501 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.19, i32 0, i32 0
  store i1 %500, i1* %501, align 1
  %502 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.19, i32 0, i32 1
  store i32 %499, i32* %502, align 4
  %503 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.19, i32 0, i32 0
  %504 = load i1, i1* %503, align 1
  %505 = insertvalue { i1, i32, i32 } undef, i1 %504, 0
  %506 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.19, i32 0, i32 1
  %507 = load i32, i32* %506, align 4
  %508 = insertvalue { i1, i32, i32 } %505, i32 %507, 2
  %509 = load i8*, i8** %dir.addr, align 8
  %510 = call i8* @nish_str_concat(i8* %509, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %511 = load i8*, i8** %nul.addr, align 8
  %512 = call i32 @nish_rename(i8* %510, i8* %511)
  %513 = icmp slt i32 %512, 0
  %514 = sub i32 0, %512
  %515 = select i1 %513, i32 %514, i32 0
  %516 = icmp eq i32 %515, 0
  %517 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.20, i32 0, i32 0
  store i1 %516, i1* %517, align 1
  %518 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.20, i32 0, i32 1
  store i32 %515, i32* %518, align 4
  %519 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.20, i32 0, i32 0
  %520 = load i1, i1* %519, align 1
  %521 = insertvalue { i1, i32, i32 } undef, i1 %520, 0
  %522 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.20, i32 0, i32 1
  %523 = load i32, i32* %522, align 4
  %524 = insertvalue { i1, i32, i32 } %521, i32 %523, 2
  call void @twin(i8* bitcast ({ i64, [16 x i8] }* @.str.52 to i8*), { i1, i32, i32 } %508, { i1, i32, i32 } %524)
  %525 = load i8*, i8** %nul.addr, align 8
  %526 = call i32 @nish_unlink(i8* %525)
  %527 = icmp slt i32 %526, 0
  %528 = sub i32 0, %526
  %529 = select i1 %527, i32 %528, i32 0
  %530 = icmp eq i32 %529, 0
  %531 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.21, i32 0, i32 0
  store i1 %530, i1* %531, align 1
  %532 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.21, i32 0, i32 1
  store i32 %529, i32* %532, align 4
  %533 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.21, i32 0, i32 0
  %534 = load i1, i1* %533, align 1
  %535 = insertvalue { i1, i32, i32 } undef, i1 %534, 0
  %536 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.21, i32 0, i32 1
  %537 = load i32, i32* %536, align 4
  %538 = insertvalue { i1, i32, i32 } %535, i32 %537, 2
  %539 = load i8*, i8** %nul.addr, align 8
  %540 = call i32 @nish_unlink(i8* %539)
  %541 = icmp slt i32 %540, 0
  %542 = sub i32 0, %540
  %543 = select i1 %541, i32 %542, i32 0
  %544 = icmp eq i32 %543, 0
  %545 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.22, i32 0, i32 0
  store i1 %544, i1* %545, align 1
  %546 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.22, i32 0, i32 1
  store i32 %543, i32* %546, align 4
  %547 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.22, i32 0, i32 0
  %548 = load i1, i1* %547, align 1
  %549 = insertvalue { i1, i32, i32 } undef, i1 %548, 0
  %550 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.22, i32 0, i32 1
  %551 = load i32, i32* %550, align 4
  %552 = insertvalue { i1, i32, i32 } %549, i32 %551, 2
  call void @twin(i8* bitcast ({ i64, [18 x i8] }* @.str.50 to i8*), { i1, i32, i32 } %538, { i1, i32, i32 } %552)
  %553 = load i8*, i8** %dir.addr, align 8
  %554 = call i8* @nish_str_concat(i8* %553, i8* bitcast ({ i64, [7 x i8] }* @.str.16 to i8*))
  %555 = call i32 @nish_unlink(i8* %554)
  %556 = icmp slt i32 %555, 0
  %557 = sub i32 0, %555
  %558 = select i1 %556, i32 %557, i32 0
  %559 = icmp eq i32 %558, 0
  %560 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.23, i32 0, i32 0
  store i1 %559, i1* %560, align 1
  %561 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.23, i32 0, i32 1
  store i32 %558, i32* %561, align 4
  %562 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.23, i32 0, i32 0
  %563 = load i1, i1* %562, align 1
  %564 = insertvalue { i1, i32, i32 } undef, i1 %563, 0
  %565 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.23, i32 0, i32 1
  %566 = load i32, i32* %565, align 4
  %567 = insertvalue { i1, i32, i32 } %564, i32 %566, 2
  %568 = load i8*, i8** %dir.addr, align 8
  %569 = call i8* @nish_str_concat(i8* %568, i8* bitcast ({ i64, [7 x i8] }* @.str.16 to i8*))
  %570 = call i32 @nish_unlink(i8* %569)
  %571 = icmp slt i32 %570, 0
  %572 = sub i32 0, %570
  %573 = select i1 %571, i32 %572, i32 0
  %574 = icmp eq i32 %573, 0
  %575 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.24, i32 0, i32 0
  store i1 %574, i1* %575, align 1
  %576 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.24, i32 0, i32 1
  store i32 %573, i32* %576, align 4
  %577 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.24, i32 0, i32 0
  %578 = load i1, i1* %577, align 1
  %579 = insertvalue { i1, i32, i32 } undef, i1 %578, 0
  %580 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.24, i32 0, i32 1
  %581 = load i32, i32* %580, align 4
  %582 = insertvalue { i1, i32, i32 } %579, i32 %581, 2
  call void @twin(i8* bitcast ({ i64, [15 x i8] }* @.str.54 to i8*), { i1, i32, i32 } %567, { i1, i32, i32 } %582)
  %583 = load i8*, i8** %dir.addr, align 8
  %584 = call i8* @nish_str_concat(i8* %583, i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*))
  %585 = call i32 @nish_mkdir_mode(i8* %584, i32 448)
  %586 = icmp slt i32 %585, 0
  %587 = sub i32 0, %585
  %588 = select i1 %586, i32 %587, i32 0
  %589 = icmp eq i32 %588, 0
  %590 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.25, i32 0, i32 0
  store i1 %589, i1* %590, align 1
  %591 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.25, i32 0, i32 1
  store i32 %588, i32* %591, align 4
  %592 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.25, i32 0, i32 0
  %593 = load i1, i1* %592, align 1
  %594 = insertvalue { i1, i32, i32 } undef, i1 %593, 0
  %595 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.25, i32 0, i32 1
  %596 = load i32, i32* %595, align 4
  %597 = insertvalue { i1, i32, i32 } %594, i32 %596, 2
  %598 = load i8*, i8** %dir.addr, align 8
  %599 = call i8* @nish_str_concat(i8* %598, i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*))
  %600 = call i32 @nish_mkdir_mode(i8* %599, i32 448)
  %601 = icmp slt i32 %600, 0
  %602 = sub i32 0, %600
  %603 = select i1 %601, i32 %602, i32 0
  %604 = icmp eq i32 %603, 0
  %605 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.26, i32 0, i32 0
  store i1 %604, i1* %605, align 1
  %606 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.26, i32 0, i32 1
  store i32 %603, i32* %606, align 4
  %607 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.26, i32 0, i32 0
  %608 = load i1, i1* %607, align 1
  %609 = insertvalue { i1, i32, i32 } undef, i1 %608, 0
  %610 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.26, i32 0, i32 1
  %611 = load i32, i32* %610, align 4
  %612 = insertvalue { i1, i32, i32 } %609, i32 %611, 2
  call void @twin(i8* bitcast ({ i64, [17 x i8] }* @.str.21 to i8*), { i1, i32, i32 } %597, { i1, i32, i32 } %612)
  %613 = load i8*, i8** %nul.addr, align 8
  %614 = call i32 @nish_mkdir_mode(i8* %613, i32 448)
  %615 = icmp slt i32 %614, 0
  %616 = sub i32 0, %614
  %617 = select i1 %615, i32 %616, i32 0
  %618 = icmp eq i32 %617, 0
  %619 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.27, i32 0, i32 0
  store i1 %618, i1* %619, align 1
  %620 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.27, i32 0, i32 1
  store i32 %617, i32* %620, align 4
  %621 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.27, i32 0, i32 0
  %622 = load i1, i1* %621, align 1
  %623 = insertvalue { i1, i32, i32 } undef, i1 %622, 0
  %624 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.27, i32 0, i32 1
  %625 = load i32, i32* %624, align 4
  %626 = insertvalue { i1, i32, i32 } %623, i32 %625, 2
  %627 = load i8*, i8** %nul.addr, align 8
  %628 = call i32 @nish_mkdir_mode(i8* %627, i32 448)
  %629 = icmp slt i32 %628, 0
  %630 = sub i32 0, %628
  %631 = select i1 %629, i32 %630, i32 0
  %632 = icmp eq i32 %631, 0
  %633 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.28, i32 0, i32 0
  store i1 %632, i1* %633, align 1
  %634 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.28, i32 0, i32 1
  store i32 %631, i32* %634, align 4
  %635 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.28, i32 0, i32 0
  %636 = load i1, i1* %635, align 1
  %637 = insertvalue { i1, i32, i32 } undef, i1 %636, 0
  %638 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.28, i32 0, i32 1
  %639 = load i32, i32* %638, align 4
  %640 = insertvalue { i1, i32, i32 } %637, i32 %639, 2
  call void @twin(i8* bitcast ({ i64, [22 x i8] }* @.str.53 to i8*), { i1, i32, i32 } %626, { i1, i32, i32 } %640)
  %641 = load i8*, i8** %dir.addr, align 8
  %642 = load i8*, i8** %dir.addr, align 8
  %643 = call i8* @nish_str_concat(i8* %642, i8* bitcast ({ i64, [9 x i8] }* @.str.15 to i8*))
  %644 = load i8*, i8** %dir.addr, align 8
  %645 = call i8* @nish_str_concat(i8* %644, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %646 = load i8*, i8** %nul.addr, align 8
  %647 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 4, i64* %647, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %648 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 4, i64* %648, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %649 = bitcast [4 x i8*]* %arr.data to i8*
  %650 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %649, i8** %650, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %651 = bitcast i8* %649 to i8**
  %652 = getelementptr inbounds i8*, i8** %651, i64 0
  store i8* %641, i8** %652, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %653 = getelementptr inbounds i8*, i8** %651, i64 1
  store i8* %643, i8** %653, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %654 = getelementptr inbounds i8*, i8** %651, i64 2
  store i8* %645, i8** %654, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %655 = getelementptr inbounds i8*, i8** %651, i64 3
  store i8* %646, i8** %655, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %656 = load i64, i64* %forof.idx, align 8
  %657 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  %658 = load i64, i64* %657, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %659 = icmp ult i64 %656, %658
  br i1 %659, label %forof.body, label %forof.end

forof.body:
  %660 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  %661 = load i8*, i8** %660, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %662 = bitcast i8* %661 to i8**
  %663 = getelementptr inbounds i8*, i8** %662, i64 %656
  %664 = load i8*, i8** %663, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i8* %664, i8** %p.addr, align 8
  %665 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %666 = load i8*, i8** %665, align 8
  %667 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %668 = load i64, i64* %667, align 8
  %669 = load i8*, i8** %p.addr, align 8
  %670 = call i32 @nish_mkdir_status(i8* %669)
  %671 = icmp eq i32 %670, 0
  %672 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.29, i32 0, i32 0
  store i1 %671, i1* %672, align 1
  %673 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.29, i32 0, i32 1
  store i32 %670, i32* %673, align 4
  %674 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.29, i32 0, i32 0
  %675 = load i1, i1* %674, align 1
  %676 = insertvalue { i1, i32, i32 } undef, i1 %675, 0
  %677 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.29, i32 0, i32 1
  %678 = load i32, i32* %677, align 4
  %679 = insertvalue { i1, i32, i32 } %676, i32 %678, 2
  %680 = load i8*, i8** %p.addr, align 8
  %681 = call i32 @nish_mkdir_status(i8* %680)
  %682 = icmp eq i32 %681, 0
  %683 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.30, i32 0, i32 0
  store i1 %682, i1* %683, align 1
  %684 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.30, i32 0, i32 1
  store i32 %681, i32* %684, align 4
  %685 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.30, i32 0, i32 0
  %686 = load i1, i1* %685, align 1
  %687 = insertvalue { i1, i32, i32 } undef, i1 %686, 0
  %688 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.30, i32 0, i32 1
  %689 = load i32, i32* %688, align 4
  %690 = insertvalue { i1, i32, i32 } %687, i32 %689, 2
  %691 = call i1 @sameErrno({ i1, i32, i32 } %679, { i1, i32, i32 } %690)
  br i1 %691, label %cond.true.7, label %cond.false.7

cond.true.7:
  br label %cond.end.7

cond.false.7:
  br label %cond.end.7

cond.end.7:
  %692 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %cond.true.7 ], [ bitcast ({ i64, [8 x i8] }* @.str.56 to i8*), %cond.false.7 ]
  %693 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.55 to i8*), i8* %692)
  call void @nish_print(i8* %693)
  %694 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %695 = load i8*, i8** %694, align 8
  %696 = icmp eq i8* %695, %666
  br i1 %696, label %pass.rewind, label %pass.free

pass.rewind:
  %697 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %668, i64* %697, align 8
  br label %pass.done

pass.free:
  %698 = ptrtoint i8* %666 to i64
  %699 = add i64 %698, %668
  call void @nish_arena_release(i64 %699)
  br label %pass.done

pass.done:
  br label %forof.inc

forof.inc:
  %700 = load i64, i64* %forof.idx, align 8
  %701 = add i64 %700, 1
  store i64 %701, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %702 = load i8*, i8** %dir.addr, align 8
  %703 = load i8*, i8** %dir.addr, align 8
  %704 = call i8* @nish_str_concat(i8* %703, i8* bitcast ({ i64, [4 x i8] }* @.str.31 to i8*))
  %705 = load i8*, i8** %dir.addr, align 8
  %706 = call i8* @nish_str_concat(i8* %705, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %707 = load i8*, i8** %dir.addr, align 8
  %708 = trunc i64 0 to i8
  store i8 %708, i8* %chr.2, align 1
  %709 = call i8* @nish_str_new(i8* %chr.2, i64 1)
  %710 = call i8* @nish_str_concat(i8* %707, i8* %709)
  %711 = call i8* @nish_str_concat(i8* %710, i8* bitcast ({ i64, [2 x i8] }* @.str.44 to i8*))
  %712 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 4, i64* %712, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %713 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 4, i64* %713, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %714 = bitcast [4 x i8*]* %arr.data.1 to i8*
  %715 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %714, i8** %715, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %716 = bitcast i8* %714 to i8**
  %717 = getelementptr inbounds i8*, i8** %716, i64 0
  store i8* %702, i8** %717, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %718 = getelementptr inbounds i8*, i8** %716, i64 1
  store i8* %704, i8** %718, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %719 = getelementptr inbounds i8*, i8** %716, i64 2
  store i8* %706, i8** %719, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %720 = getelementptr inbounds i8*, i8** %716, i64 3
  store i8* %711, i8** %720, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i64 0, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.cond.1:
  %721 = load i64, i64* %forof.idx.1, align 8
  %722 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  %723 = load i64, i64* %722, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %724 = icmp ult i64 %721, %723
  br i1 %724, label %forof.body.1, label %forof.end.1

forof.body.1:
  %725 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  %726 = load i8*, i8** %725, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %727 = bitcast i8* %726 to i8**
  %728 = getelementptr inbounds i8*, i8** %727, i64 %721
  %729 = load i8*, i8** %728, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i8* %729, i8** %p.addr.1, align 8
  %730 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %731 = load i8*, i8** %730, align 8
  %732 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %733 = load i64, i64* %732, align 8
  %734 = load i8*, i8** %p.addr.1, align 8
  %735 = call i32 @nish_readdir_list(i8* %734, %struct.nish_array** %read.out.7)
  %736 = load %struct.nish_array*, %struct.nish_array** %read.out.7, align 8
  %737 = call i8* @nish_alloc_struct(i64 24)
  %738 = bitcast i8* %737 to %struct.nish_result.arr.str.i32*
  %739 = icmp eq i32 %735, 0
  %740 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %738, i32 0, i32 0
  store i1 %739, i1* %740, align 1
  %741 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %738, i32 0, i32 1
  store %struct.nish_array* %736, %struct.nish_array** %741, align 8
  %742 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %738, i32 0, i32 2
  store i32 %735, i32* %742, align 4
  store %struct.nish_result.arr.str.i32* %738, %struct.nish_result.arr.str.i32** %bridged.addr, align 8
  %743 = load i8*, i8** %p.addr.1, align 8
  %744 = call i32 @nish_readdir_list(i8* %743, %struct.nish_array** %read.out.8)
  %745 = load %struct.nish_array*, %struct.nish_array** %read.out.8, align 8
  %746 = call i8* @nish_alloc_struct(i64 24)
  %747 = bitcast i8* %746 to %struct.nish_result.arr.str.i32*
  %748 = icmp eq i32 %744, 0
  %749 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %747, i32 0, i32 0
  store i1 %748, i1* %749, align 1
  %750 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %747, i32 0, i32 1
  store %struct.nish_array* %745, %struct.nish_array** %750, align 8
  %751 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %747, i32 0, i32 2
  store i32 %744, i32* %751, align 4
  store %struct.nish_result.arr.str.i32* %747, %struct.nish_result.arr.str.i32** %plain.addr, align 8
  %752 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %bridged.addr, align 8
  %753 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %752, i32 0, i32 0
  %754 = load i1, i1* %753, align 1
  br i1 %754, label %cond.true.8, label %cond.false.8

cond.true.8:
  %755 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %plain.addr, align 8
  %756 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %755, i32 0, i32 0
  %757 = load i1, i1* %756, align 1
  br i1 %757, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %758 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %plain.addr, align 8
  %759 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %758, i32 0, i32 1
  %760 = load %struct.nish_array*, %struct.nish_array** %759, align 8
  %761 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %760, i64 0, i32 0
  %762 = load i64, i64* %761, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %763 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.37 to i8*) to i64*
  %764 = load i64, i64* %763, align 8
  %765 = sub i64 %762, 1
  %766 = mul i64 %764, %765
  %767 = icmp eq i64 %762, 0
  %768 = select i1 %767, i64 0, i64 %766
  store i64 %768, i64* %join.total.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.sum.1

join.sum.1:
  %769 = load i64, i64* %join.at.1, align 8
  %770 = icmp ult i64 %769, %762
  br i1 %770, label %join.sum.body.1, label %join.copy.1

join.sum.body.1:
  %771 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %760, i64 0, i32 2
  %772 = load i8*, i8** %771, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %773 = bitcast i8* %772 to i8**
  %774 = getelementptr inbounds i8*, i8** %773, i64 %769
  %775 = load i8*, i8** %774, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %776 = load i64, i64* %join.total.1, align 8
  %777 = bitcast i8* %775 to i64*
  %778 = load i64, i64* %777, align 8
  %779 = add i64 %776, %778
  store i64 %779, i64* %join.total.1, align 8
  %780 = add i64 %769, 1
  store i64 %780, i64* %join.at.1, align 8
  br label %join.sum.1

join.copy.1:
  %781 = load i64, i64* %join.total.1, align 8
  %782 = icmp ugt i64 %781, 2147483647
  %783 = add i64 %781, 9
  %784 = select i1 %782, i64 4611686018427387904, i64 %783
  %785 = call i8* @nish_alloc_struct(i64 %784)
  %786 = bitcast i8* %785 to i64*
  store i64 %781, i64* %786, align 8
  %787 = getelementptr inbounds i8, i8* %785, i64 8
  store i8* %787, i8** %join.p.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.copy.body.1:
  %788 = load i64, i64* %join.at.1, align 8
  %789 = icmp ult i64 %788, %762
  br i1 %789, label %join.part.1, label %join.end.1

join.part.1:
  %790 = load i8*, i8** %join.p.1, align 8
  %791 = icmp eq i64 %788, 0
  %792 = select i1 %791, i64 0, i64 %764
  %793 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.37 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %790, i8* %793, i64 %792, i1 false)
  %794 = getelementptr inbounds i8, i8* %790, i64 %792
  %795 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %760, i64 0, i32 2
  %796 = load i8*, i8** %795, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %797 = bitcast i8* %796 to i8**
  %798 = getelementptr inbounds i8*, i8** %797, i64 %788
  %799 = load i8*, i8** %798, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %800 = bitcast i8* %799 to i64*
  %801 = load i64, i64* %800, align 8
  %802 = getelementptr inbounds i8, i8* %799, i64 8
  %803 = icmp eq i64 %801, 1
  br i1 %803, label %join.byte.1, label %join.bulk.1

join.byte.1:
  %804 = load i8, i8* %802, align 1
  store i8 %804, i8* %794, align 1
  br label %join.next.1

join.bulk.1:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %794, i8* %802, i64 %801, i1 false)
  br label %join.next.1

join.next.1:
  %805 = getelementptr inbounds i8, i8* %794, i64 %801
  store i8* %805, i8** %join.p.1, align 8
  %806 = add i64 %788, 1
  store i64 %806, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.end.1:
  %807 = load i8*, i8** %join.p.1, align 8
  store i8 0, i8* %807, align 1
  %808 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %bridged.addr, align 8
  %809 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %808, i32 0, i32 1
  %810 = load %struct.nish_array*, %struct.nish_array** %809, align 8
  %811 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %810, i64 0, i32 0
  %812 = load i64, i64* %811, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %813 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.37 to i8*) to i64*
  %814 = load i64, i64* %813, align 8
  %815 = sub i64 %812, 1
  %816 = mul i64 %814, %815
  %817 = icmp eq i64 %812, 0
  %818 = select i1 %817, i64 0, i64 %816
  store i64 %818, i64* %join.total.2, align 8
  store i64 0, i64* %join.at.2, align 8
  br label %join.sum.2

join.sum.2:
  %819 = load i64, i64* %join.at.2, align 8
  %820 = icmp ult i64 %819, %812
  br i1 %820, label %join.sum.body.2, label %join.copy.2

join.sum.body.2:
  %821 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %810, i64 0, i32 2
  %822 = load i8*, i8** %821, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %823 = bitcast i8* %822 to i8**
  %824 = getelementptr inbounds i8*, i8** %823, i64 %819
  %825 = load i8*, i8** %824, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %826 = load i64, i64* %join.total.2, align 8
  %827 = bitcast i8* %825 to i64*
  %828 = load i64, i64* %827, align 8
  %829 = add i64 %826, %828
  store i64 %829, i64* %join.total.2, align 8
  %830 = add i64 %819, 1
  store i64 %830, i64* %join.at.2, align 8
  br label %join.sum.2

join.copy.2:
  %831 = load i64, i64* %join.total.2, align 8
  %832 = icmp ugt i64 %831, 2147483647
  %833 = add i64 %831, 9
  %834 = select i1 %832, i64 4611686018427387904, i64 %833
  %835 = call i8* @nish_alloc_struct(i64 %834)
  %836 = bitcast i8* %835 to i64*
  store i64 %831, i64* %836, align 8
  %837 = getelementptr inbounds i8, i8* %835, i64 8
  store i8* %837, i8** %join.p.2, align 8
  store i64 0, i64* %join.at.2, align 8
  br label %join.copy.body.2

join.copy.body.2:
  %838 = load i64, i64* %join.at.2, align 8
  %839 = icmp ult i64 %838, %812
  br i1 %839, label %join.part.2, label %join.end.2

join.part.2:
  %840 = load i8*, i8** %join.p.2, align 8
  %841 = icmp eq i64 %838, 0
  %842 = select i1 %841, i64 0, i64 %814
  %843 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.37 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %840, i8* %843, i64 %842, i1 false)
  %844 = getelementptr inbounds i8, i8* %840, i64 %842
  %845 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %810, i64 0, i32 2
  %846 = load i8*, i8** %845, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %847 = bitcast i8* %846 to i8**
  %848 = getelementptr inbounds i8*, i8** %847, i64 %838
  %849 = load i8*, i8** %848, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %850 = bitcast i8* %849 to i64*
  %851 = load i64, i64* %850, align 8
  %852 = getelementptr inbounds i8, i8* %849, i64 8
  %853 = icmp eq i64 %851, 1
  br i1 %853, label %join.byte.2, label %join.bulk.2

join.byte.2:
  %854 = load i8, i8* %852, align 1
  store i8 %854, i8* %844, align 1
  br label %join.next.2

join.bulk.2:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %844, i8* %852, i64 %851, i1 false)
  br label %join.next.2

join.next.2:
  %855 = getelementptr inbounds i8, i8* %844, i64 %851
  store i8* %855, i8** %join.p.2, align 8
  %856 = add i64 %838, 1
  store i64 %856, i64* %join.at.2, align 8
  br label %join.copy.body.2

join.end.2:
  %857 = load i8*, i8** %join.p.2, align 8
  store i8 0, i8* %857, align 1
  %858 = call zeroext i1 @nish_str_eq(i8* %785, i8* %835)
  br label %land.end.1

land.end.1:
  %859 = phi i1 [ false, %cond.true.8 ], [ %858, %join.end.2 ]
  br label %cond.end.8

cond.false.8:
  %860 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %plain.addr, align 8
  %861 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %860, i32 0, i32 0
  %862 = load i1, i1* %861, align 1
  %863 = xor i1 %862, true
  br i1 %863, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %864 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %plain.addr, align 8
  %865 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %864, i32 0, i32 2
  %866 = load i32, i32* %865, align 4
  %867 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %bridged.addr, align 8
  %868 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %867, i32 0, i32 2
  %869 = load i32, i32* %868, align 4
  %870 = icmp eq i32 %866, %869
  br label %land.end.2

land.end.2:
  %871 = phi i1 [ false, %cond.false.8 ], [ %870, %land.rhs.2 ]
  br label %cond.end.8

cond.end.8:
  %872 = phi i1 [ %859, %land.end.1 ], [ %871, %land.end.2 ]
  store i1 %872, i1* %same.addr, align 1
  %873 = load i1, i1* %same.addr, align 1
  br i1 %873, label %cond.true.9, label %cond.false.9

cond.true.9:
  br label %cond.end.9

cond.false.9:
  br label %cond.end.9

cond.end.9:
  %874 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %cond.true.9 ], [ bitcast ({ i64, [8 x i8] }* @.str.56 to i8*), %cond.false.9 ]
  %875 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.57 to i8*), i8* %874)
  call void @nish_print(i8* %875)
  %876 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %877 = load i8*, i8** %876, align 8
  %878 = icmp eq i8* %877, %731
  br i1 %878, label %pass.rewind.1, label %pass.free.1

pass.rewind.1:
  %879 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %733, i64* %879, align 8
  br label %pass.done.1

pass.free.1:
  %880 = ptrtoint i8* %731 to i64
  %881 = add i64 %880, %733
  call void @nish_arena_release(i64 %881)
  br label %pass.done.1

pass.done.1:
  br label %forof.inc.1

forof.inc.1:
  %882 = load i64, i64* %forof.idx.1, align 8
  %883 = add i64 %882, 1
  store i64 %883, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.end.1:
  %884 = load i8*, i8** %dir.addr, align 8
  %885 = call i8* @nish_str_concat(i8* %884, i8* bitcast ({ i64, [12 x i8] }* @.str.36 to i8*))
  %886 = load i8*, i8** %dir.addr, align 8
  %887 = call i8* @nish_str_concat(i8* %886, i8* bitcast ({ i64, [4 x i8] }* @.str.31 to i8*))
  %888 = load i8*, i8** %nul.addr, align 8
  %889 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 3, i64* %889, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %890 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 3, i64* %890, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %891 = bitcast [3 x i8*]* %arr.data.2 to i8*
  %892 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %891, i8** %892, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %893 = bitcast i8* %891 to i8**
  %894 = getelementptr inbounds i8*, i8** %893, i64 0
  store i8* %885, i8** %894, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %895 = getelementptr inbounds i8*, i8** %893, i64 1
  store i8* %887, i8** %895, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %896 = getelementptr inbounds i8*, i8** %893, i64 2
  store i8* %888, i8** %896, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i64 0, i64* %forof.idx.2, align 8
  br label %forof.cond.2

forof.cond.2:
  %897 = load i64, i64* %forof.idx.2, align 8
  %898 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  %899 = load i64, i64* %898, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %900 = icmp ult i64 %897, %899
  br i1 %900, label %forof.body.2, label %forof.end.2

forof.body.2:
  %901 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  %902 = load i8*, i8** %901, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %903 = bitcast i8* %902 to i8**
  %904 = getelementptr inbounds i8*, i8** %903, i64 %897
  %905 = load i8*, i8** %904, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i8* %905, i8** %p.addr.2, align 8
  %906 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %907 = load i8*, i8** %906, align 8
  %908 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %909 = load i64, i64* %908, align 8
  %910 = load i8*, i8** %p.addr.2, align 8
  %911 = call i32 @nish_realpath_into(i8* %910, i8** %read.out.9)
  %912 = load i8*, i8** %read.out.9, align 8
  %913 = call i8* @nish_alloc_struct(i64 24)
  %914 = bitcast i8* %913 to %struct.nish_result.str.i32*
  %915 = icmp eq i32 %911, 0
  %916 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %914, i32 0, i32 0
  store i1 %915, i1* %916, align 1
  %917 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %914, i32 0, i32 1
  store i8* %912, i8** %917, align 8
  %918 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %914, i32 0, i32 2
  store i32 %911, i32* %918, align 4
  store %struct.nish_result.str.i32* %914, %struct.nish_result.str.i32** %bridged.addr.1, align 8
  %919 = load i8*, i8** %p.addr.2, align 8
  %920 = call i32 @nish_realpath_into(i8* %919, i8** %read.out.10)
  %921 = load i8*, i8** %read.out.10, align 8
  %922 = call i8* @nish_alloc_struct(i64 24)
  %923 = bitcast i8* %922 to %struct.nish_result.str.i32*
  %924 = icmp eq i32 %920, 0
  %925 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %923, i32 0, i32 0
  store i1 %924, i1* %925, align 1
  %926 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %923, i32 0, i32 1
  store i8* %921, i8** %926, align 8
  %927 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %923, i32 0, i32 2
  store i32 %920, i32* %927, align 4
  store %struct.nish_result.str.i32* %923, %struct.nish_result.str.i32** %plain.addr.1, align 8
  %928 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %bridged.addr.1, align 8
  %929 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %928, i32 0, i32 0
  %930 = load i1, i1* %929, align 1
  br i1 %930, label %cond.true.10, label %cond.false.10

cond.true.10:
  %931 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %plain.addr.1, align 8
  %932 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %931, i32 0, i32 0
  %933 = load i1, i1* %932, align 1
  br i1 %933, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %934 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %plain.addr.1, align 8
  %935 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %934, i32 0, i32 1
  %936 = load i8*, i8** %935, align 8
  %937 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %bridged.addr.1, align 8
  %938 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %937, i32 0, i32 1
  %939 = load i8*, i8** %938, align 8
  %940 = call zeroext i1 @nish_str_eq(i8* %936, i8* %939)
  br label %land.end.3

land.end.3:
  %941 = phi i1 [ false, %cond.true.10 ], [ %940, %land.rhs.3 ]
  br label %cond.end.10

cond.false.10:
  %942 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %plain.addr.1, align 8
  %943 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %942, i32 0, i32 0
  %944 = load i1, i1* %943, align 1
  %945 = xor i1 %944, true
  br i1 %945, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %946 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %plain.addr.1, align 8
  %947 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %946, i32 0, i32 2
  %948 = load i32, i32* %947, align 4
  %949 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %bridged.addr.1, align 8
  %950 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %949, i32 0, i32 2
  %951 = load i32, i32* %950, align 4
  %952 = icmp eq i32 %948, %951
  br label %land.end.4

land.end.4:
  %953 = phi i1 [ false, %cond.false.10 ], [ %952, %land.rhs.4 ]
  br label %cond.end.10

cond.end.10:
  %954 = phi i1 [ %941, %land.end.3 ], [ %953, %land.end.4 ]
  store i1 %954, i1* %same.addr.1, align 1
  %955 = load i1, i1* %same.addr.1, align 1
  br i1 %955, label %cond.true.11, label %cond.false.11

cond.true.11:
  br label %cond.end.11

cond.false.11:
  br label %cond.end.11

cond.end.11:
  %956 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %cond.true.11 ], [ bitcast ({ i64, [8 x i8] }* @.str.56 to i8*), %cond.false.11 ]
  %957 = call i8* @nish_str_concat(i8* bitcast ({ i64, [16 x i8] }* @.str.58 to i8*), i8* %956)
  call void @nish_print(i8* %957)
  %958 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %959 = load i8*, i8** %958, align 8
  %960 = icmp eq i8* %959, %907
  br i1 %960, label %pass.rewind.2, label %pass.free.2

pass.rewind.2:
  %961 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %909, i64* %961, align 8
  br label %pass.done.2

pass.free.2:
  %962 = ptrtoint i8* %907 to i64
  %963 = add i64 %962, %909
  call void @nish_arena_release(i64 %963)
  br label %pass.done.2

pass.done.2:
  br label %forof.inc.2

forof.inc.2:
  %964 = load i64, i64* %forof.idx.2, align 8
  %965 = add i64 %964, 1
  store i64 %965, i64* %forof.idx.2, align 8
  br label %forof.cond.2

forof.end.2:
  %966 = load i8*, i8** %dir.addr, align 8
  %967 = call i8* @nish_str_concat(i8* %966, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %968 = call i32 @nish_unlink(i8* %967)
  %969 = icmp slt i32 %968, 0
  %970 = sub i32 0, %968
  %971 = select i1 %969, i32 %970, i32 0
  %972 = icmp eq i32 %971, 0
  %973 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.31, i32 0, i32 0
  store i1 %972, i1* %973, align 1
  %974 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.31, i32 0, i32 1
  store i32 %971, i32* %974, align 4
  %975 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.31, i32 0, i32 0
  %976 = load i1, i1* %975, align 1
  %977 = insertvalue { i1, i32, i32 } undef, i1 %976, 0
  %978 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.31, i32 0, i32 1
  %979 = load i32, i32* %978, align 4
  %980 = insertvalue { i1, i32, i32 } %977, i32 %979, 2
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.59 to i8*), { i1, i32, i32 } %980)
  %981 = load i8*, i8** %dir.addr, align 8
  %982 = call i8* @nish_str_concat(i8* %981, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %983 = call i32 @nish_unlink(i8* %982)
  %984 = icmp slt i32 %983, 0
  %985 = sub i32 0, %983
  %986 = select i1 %984, i32 %985, i32 0
  %987 = icmp eq i32 %986, 0
  %988 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.32, i32 0, i32 0
  store i1 %987, i1* %988, align 1
  %989 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.32, i32 0, i32 1
  store i32 %986, i32* %989, align 4
  %990 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.32, i32 0, i32 0
  %991 = load i1, i1* %990, align 1
  %992 = insertvalue { i1, i32, i32 } undef, i1 %991, 0
  %993 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.32, i32 0, i32 1
  %994 = load i32, i32* %993, align 4
  %995 = insertvalue { i1, i32, i32 } %992, i32 %994, 2
  call void @show(i8* bitcast ({ i64, [13 x i8] }* @.str.60 to i8*), { i1, i32, i32 } %995)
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
