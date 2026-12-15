%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.arr.str.i32 = type { i1, %struct.nish_array*, i32 }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c": ok\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c": err \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"twin \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"same\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"differs (\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c")\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"build/test/io_path_bridges.d\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"rm\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"-rf\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"mkdir\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"mkdir again\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"mkdir missing parent\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"/no/such\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"/a.txt\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"mkdir over a file\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"mkdir mode\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"/m\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"mkdir mode again\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"mkdir bad mode\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"/n\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"rename\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"/b.txt\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"rename missing\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"/c.txt\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"readdir: \00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"readdir: err \00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"/no\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"readdir missing: ok\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"readdir missing: err \00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"readdir a file: ok\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"readdir a file: err \00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"/m/../b.txt\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"/\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c":/\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"/io_path_bridges.d/b.txt\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"realpath: \00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"absolute\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"realpath: err \00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"realpath missing: ok\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"realpath missing: err \00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"mkdir with a NUL\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"readdir with a NUL: ok\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"readdir with a NUL: err \00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"realpath with a NUL: ok\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"realpath with a NUL: err \00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"unlink with a NUL\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"rename from a NUL\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"rename to a NUL\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"mkdir mode with a NUL\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"unlink missing\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"twin mkdir: \00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"differs\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"twin readdir: \00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"twin realpath: \00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"unlink\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"unlink again\00" }, align 8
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
declare zeroext i1 @nish_mkdir(i8* noundef nonnull readonly align 8 nocapture) #2
declare noundef i32 @nish_mkdir_status(i8* noundef nonnull readonly align 8 nocapture) #2
declare noundef i32 @nish_spawn(%struct.nish_array* noundef nonnull align 8) #0
declare noalias align 8 %struct.nish_array* @nish_readdir(i8* noundef nonnull readonly align 8 nocapture) #2
declare noundef i32 @nish_readdir_list(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array** noundef nonnull nocapture writeonly) #2
declare noalias noundef align 8 i8* @nish_realpath(i8* noundef nonnull readonly align 8 nocapture) #2
declare noundef i32 @nish_realpath_into(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #2
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #4
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #5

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

define internal void @twin(i8* noundef nonnull noalias readonly align 8 nocapture %what, { i1, i32, i32 } %r, i32 noundef %status) #0 {
entry:
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %same.addr = alloca i1, align 1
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
  %6 = icmp eq i32 %status, 0
  br label %cond.end

cond.false:
  %7 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  %8 = load i32, i32* %7, align 4
  %9 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 0, i32 %8)
  %10 = extractvalue { i32, i1 } %9, 0
  %11 = extractvalue { i32, i1 } %9, 1
  br i1 %11, label %ovf.fail, label %ovf.ok

ovf.ok:
  %12 = icmp eq i32 %status, %10
  br label %cond.end

cond.end:
  %13 = phi i1 [ %6, %cond.true ], [ %12, %ovf.ok ]
  store i1 %13, i1* %same.addr, align 1
  %14 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*), i8* %what)
  %15 = call i8* @nish_str_concat(i8* %14, i8* bitcast ({ i64, [3 x i8] }* @.str.3 to i8*))
  %16 = load i1, i1* %same.addr, align 1
  br i1 %16, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  %17 = call i8* @nish_str_from_i32(i32 %status)
  %18 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.5 to i8*), i8* %17)
  %19 = call i8* @nish_str_concat(i8* %18, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  br label %cond.end.1

cond.end.1:
  %20 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), %cond.true.1 ], [ %19, %cond.false.1 ]
  %21 = call i8* @nish_str_concat(i8* %15, i8* %20)
  call void @nish_print(i8* %21)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 3)
  unreachable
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
  %p.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [4 x i8*], align 8
  %nish_result.void.i32.obj.22 = alloca %struct.nish_result.void.i32, align 8
  %p.addr.1 = alloca i8*, align 8
  %forof.idx.1 = alloca i64, align 8
  %chr.2 = alloca i8, align 1
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [4 x i8*], align 8
  %bridged.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %read.out.7 = alloca %struct.nish_array*, align 8
  %plain.addr = alloca %struct.nish_array*, align 8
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
  %read.out.8 = alloca i8*, align 8
  %plain.addr.1 = alloca i8*, align 8
  %same.addr.1 = alloca i1, align 1
  %nish_result.void.i32.obj.23 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.24 = alloca %struct.nish_result.void.i32, align 8
  store i8* bitcast ({ i64, [29 x i8] }* @.str.7 to i8*), i8** %dir.addr, align 8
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
  store i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*), i8** %8, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %9 = getelementptr inbounds i8*, i8** %7, i64 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.9 to i8*), i8** %9, align 8, !alias.scope !4, !noalias !3, !tbaa !14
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
  call void @show(i8* bitcast ({ i64, [6 x i8] }* @.str.10 to i8*), { i1, i32, i32 } %22)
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
  call void @show(i8* bitcast ({ i64, [12 x i8] }* @.str.11 to i8*), { i1, i32, i32 } %33)
  %34 = load i8*, i8** %dir.addr, align 8
  %35 = call i8* @nish_str_concat(i8* %34, i8* bitcast ({ i64, [9 x i8] }* @.str.13 to i8*))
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
  call void @show(i8* bitcast ({ i64, [21 x i8] }* @.str.12 to i8*), { i1, i32, i32 } %45)
  %46 = load i8*, i8** %dir.addr, align 8
  %47 = call i8* @nish_str_concat(i8* %46, i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*))
  %48 = call i32 @nish_write_file(i8* %47, i8* bitcast ({ i64, [2 x i8] }* @.str.15 to i8*))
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
  %56 = call i8* @nish_str_concat(i8* %55, i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*))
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
  call void @show(i8* bitcast ({ i64, [18 x i8] }* @.str.16 to i8*), { i1, i32, i32 } %66)
  %67 = load i8*, i8** %dir.addr, align 8
  %68 = call i8* @nish_str_concat(i8* %67, i8* bitcast ({ i64, [3 x i8] }* @.str.18 to i8*))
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
  call void @show(i8* bitcast ({ i64, [11 x i8] }* @.str.17 to i8*), { i1, i32, i32 } %81)
  %82 = load i8*, i8** %dir.addr, align 8
  %83 = call i8* @nish_str_concat(i8* %82, i8* bitcast ({ i64, [3 x i8] }* @.str.18 to i8*))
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
  call void @show(i8* bitcast ({ i64, [17 x i8] }* @.str.19 to i8*), { i1, i32, i32 } %96)
  %97 = load i8*, i8** %dir.addr, align 8
  %98 = call i8* @nish_str_concat(i8* %97, i8* bitcast ({ i64, [3 x i8] }* @.str.21 to i8*))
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
  call void @show(i8* bitcast ({ i64, [15 x i8] }* @.str.20 to i8*), { i1, i32, i32 } %111)
  %112 = load i8*, i8** %dir.addr, align 8
  %113 = call i8* @nish_str_concat(i8* %112, i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*))
  %114 = load i8*, i8** %dir.addr, align 8
  %115 = call i8* @nish_str_concat(i8* %114, i8* bitcast ({ i64, [7 x i8] }* @.str.23 to i8*))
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
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.22 to i8*), { i1, i32, i32 } %128)
  %129 = load i8*, i8** %dir.addr, align 8
  %130 = call i8* @nish_str_concat(i8* %129, i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*))
  %131 = load i8*, i8** %dir.addr, align 8
  %132 = call i8* @nish_str_concat(i8* %131, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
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
  call void @show(i8* bitcast ({ i64, [15 x i8] }* @.str.24 to i8*), { i1, i32, i32 } %145)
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
  %163 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.27 to i8*) to i64*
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
  %193 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.27 to i8*), i64 8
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
  %208 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.26 to i8*), i8* %185)
  br label %cond.end

cond.false:
  %209 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %listed.addr, align 8
  %210 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %209, i32 0, i32 2
  %211 = load i32, i32* %210, align 4
  %212 = call i8* @nish_str_from_i32(i32 %211)
  %213 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.28 to i8*), i8* %212)
  br label %cond.end

cond.end:
  %214 = phi i8* [ %208, %join.end ], [ %213, %cond.false ]
  call void @nish_print(i8* %214)
  %215 = load i8*, i8** %dir.addr, align 8
  %216 = call i8* @nish_str_concat(i8* %215, i8* bitcast ({ i64, [4 x i8] }* @.str.29 to i8*))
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
  %232 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.31 to i8*), i8* %231)
  br label %cond.end.1

cond.end.1:
  %233 = phi i8* [ bitcast ({ i64, [20 x i8] }* @.str.30 to i8*), %cond.true.1 ], [ %232, %cond.false.1 ]
  call void @nish_print(i8* %233)
  %234 = load i8*, i8** %dir.addr, align 8
  %235 = call i8* @nish_str_concat(i8* %234, i8* bitcast ({ i64, [7 x i8] }* @.str.23 to i8*))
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
  %251 = call i8* @nish_str_concat(i8* bitcast ({ i64, [21 x i8] }* @.str.33 to i8*), i8* %250)
  br label %cond.end.2

cond.end.2:
  %252 = phi i8* [ bitcast ({ i64, [19 x i8] }* @.str.32 to i8*), %cond.true.2 ], [ %251, %cond.false.2 ]
  call void @nish_print(i8* %252)
  %253 = load i8*, i8** %dir.addr, align 8
  %254 = call i8* @nish_str_concat(i8* %253, i8* bitcast ({ i64, [12 x i8] }* @.str.34 to i8*))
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
  %269 = call zeroext i1 @nish_str_at(i8* %268, i64 0, i8* bitcast ({ i64, [2 x i8] }* @.str.35 to i8*))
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
  %282 = call zeroext i1 @nish_str_eq(i8* %281, i8* bitcast ({ i64, [3 x i8] }* @.str.36 to i8*))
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
  %289 = bitcast i8* bitcast ({ i64, [25 x i8] }* @.str.37 to i8*) to i64*
  %290 = load i64, i64* %289, align 8
  %291 = sub i64 %288, %290
  %292 = call zeroext i1 @nish_str_at(i8* %286, i64 %291, i8* bitcast ({ i64, [25 x i8] }* @.str.37 to i8*))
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
  %298 = phi i8* [ bitcast ({ i64, [9 x i8] }* @.str.39 to i8*), %cond.true.3 ], [ %297, %cond.false.3 ]
  %299 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.38 to i8*), i8* %298)
  call void @nish_print(i8* %299)
  br label %if.end.1

if.else:
  %300 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %real.addr, align 8
  %301 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %300, i32 0, i32 2
  %302 = load i32, i32* %301, align 4
  %303 = call i8* @nish_str_from_i32(i32 %302)
  %304 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.40 to i8*), i8* %303)
  call void @nish_print(i8* %304)
  br label %if.end.1

if.end.1:
  %305 = load i8*, i8** %dir.addr, align 8
  %306 = call i8* @nish_str_concat(i8* %305, i8* bitcast ({ i64, [4 x i8] }* @.str.29 to i8*))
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
  %322 = call i8* @nish_str_concat(i8* bitcast ({ i64, [23 x i8] }* @.str.42 to i8*), i8* %321)
  br label %cond.end.4

cond.end.4:
  %323 = phi i8* [ bitcast ({ i64, [21 x i8] }* @.str.41 to i8*), %cond.true.4 ], [ %322, %cond.false.4 ]
  call void @nish_print(i8* %323)
  %324 = load i8*, i8** %dir.addr, align 8
  %325 = call i8* @nish_str_concat(i8* %324, i8* bitcast ({ i64, [7 x i8] }* @.str.23 to i8*))
  %326 = trunc i64 0 to i8
  store i8 %326, i8* %chr, align 1
  %327 = call i8* @nish_str_new(i8* %chr, i64 1)
  %328 = call i8* @nish_str_concat(i8* %325, i8* %327)
  %329 = call i8* @nish_str_concat(i8* %328, i8* bitcast ({ i64, [2 x i8] }* @.str.43 to i8*))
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
  call void @show(i8* bitcast ({ i64, [17 x i8] }* @.str.44 to i8*), { i1, i32, i32 } %340)
  %341 = load i8*, i8** %dir.addr, align 8
  %342 = trunc i64 0 to i8
  store i8 %342, i8* %chr.1, align 1
  %343 = call i8* @nish_str_new(i8* %chr.1, i64 1)
  %344 = call i8* @nish_str_concat(i8* %341, i8* %343)
  %345 = call i8* @nish_str_concat(i8* %344, i8* bitcast ({ i64, [2 x i8] }* @.str.43 to i8*))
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
  %361 = call i8* @nish_str_concat(i8* bitcast ({ i64, [25 x i8] }* @.str.46 to i8*), i8* %360)
  br label %cond.end.5

cond.end.5:
  %362 = phi i8* [ bitcast ({ i64, [23 x i8] }* @.str.45 to i8*), %cond.true.5 ], [ %361, %cond.false.5 ]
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
  %379 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.48 to i8*), i8* %378)
  br label %cond.end.6

cond.end.6:
  %380 = phi i8* [ bitcast ({ i64, [24 x i8] }* @.str.47 to i8*), %cond.true.6 ], [ %379, %cond.false.6 ]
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
  call void @show(i8* bitcast ({ i64, [18 x i8] }* @.str.49 to i8*), { i1, i32, i32 } %394)
  %395 = load i8*, i8** %nul.addr, align 8
  %396 = load i8*, i8** %dir.addr, align 8
  %397 = call i8* @nish_str_concat(i8* %396, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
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
  call void @show(i8* bitcast ({ i64, [18 x i8] }* @.str.50 to i8*), { i1, i32, i32 } %410)
  %411 = load i8*, i8** %dir.addr, align 8
  %412 = call i8* @nish_str_concat(i8* %411, i8* bitcast ({ i64, [7 x i8] }* @.str.23 to i8*))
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
  call void @show(i8* bitcast ({ i64, [16 x i8] }* @.str.51 to i8*), { i1, i32, i32 } %426)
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
  call void @show(i8* bitcast ({ i64, [22 x i8] }* @.str.52 to i8*), { i1, i32, i32 } %440)
  %441 = load i8*, i8** %dir.addr, align 8
  %442 = call i8* @nish_str_concat(i8* %441, i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*))
  %443 = load i8*, i8** %dir.addr, align 8
  %444 = call i8* @nish_str_concat(i8* %443, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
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
  %459 = call i8* @nish_str_concat(i8* %458, i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*))
  %460 = load i8*, i8** %dir.addr, align 8
  %461 = call i8* @nish_str_concat(i8* %460, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %462 = call i32 @nish_rename(i8* %459, i8* %461)
  call void @twin(i8* bitcast ({ i64, [15 x i8] }* @.str.24 to i8*), { i1, i32, i32 } %457, i32 %462)
  %463 = load i8*, i8** %nul.addr, align 8
  %464 = load i8*, i8** %dir.addr, align 8
  %465 = call i8* @nish_str_concat(i8* %464, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %466 = call i32 @nish_rename(i8* %463, i8* %465)
  %467 = icmp slt i32 %466, 0
  %468 = sub i32 0, %466
  %469 = select i1 %467, i32 %468, i32 0
  %470 = icmp eq i32 %469, 0
  %471 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 0
  store i1 %470, i1* %471, align 1
  %472 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 1
  store i32 %469, i32* %472, align 4
  %473 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 0
  %474 = load i1, i1* %473, align 1
  %475 = insertvalue { i1, i32, i32 } undef, i1 %474, 0
  %476 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 1
  %477 = load i32, i32* %476, align 4
  %478 = insertvalue { i1, i32, i32 } %475, i32 %477, 2
  %479 = load i8*, i8** %nul.addr, align 8
  %480 = load i8*, i8** %dir.addr, align 8
  %481 = call i8* @nish_str_concat(i8* %480, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %482 = call i32 @nish_rename(i8* %479, i8* %481)
  call void @twin(i8* bitcast ({ i64, [18 x i8] }* @.str.50 to i8*), { i1, i32, i32 } %478, i32 %482)
  %483 = load i8*, i8** %dir.addr, align 8
  %484 = call i8* @nish_str_concat(i8* %483, i8* bitcast ({ i64, [7 x i8] }* @.str.23 to i8*))
  %485 = load i8*, i8** %nul.addr, align 8
  %486 = call i32 @nish_rename(i8* %484, i8* %485)
  %487 = icmp slt i32 %486, 0
  %488 = sub i32 0, %486
  %489 = select i1 %487, i32 %488, i32 0
  %490 = icmp eq i32 %489, 0
  %491 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.17, i32 0, i32 0
  store i1 %490, i1* %491, align 1
  %492 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.17, i32 0, i32 1
  store i32 %489, i32* %492, align 4
  %493 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.17, i32 0, i32 0
  %494 = load i1, i1* %493, align 1
  %495 = insertvalue { i1, i32, i32 } undef, i1 %494, 0
  %496 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.17, i32 0, i32 1
  %497 = load i32, i32* %496, align 4
  %498 = insertvalue { i1, i32, i32 } %495, i32 %497, 2
  %499 = load i8*, i8** %dir.addr, align 8
  %500 = call i8* @nish_str_concat(i8* %499, i8* bitcast ({ i64, [7 x i8] }* @.str.23 to i8*))
  %501 = load i8*, i8** %nul.addr, align 8
  %502 = call i32 @nish_rename(i8* %500, i8* %501)
  call void @twin(i8* bitcast ({ i64, [16 x i8] }* @.str.51 to i8*), { i1, i32, i32 } %498, i32 %502)
  %503 = load i8*, i8** %nul.addr, align 8
  %504 = call i32 @nish_unlink(i8* %503)
  %505 = icmp slt i32 %504, 0
  %506 = sub i32 0, %504
  %507 = select i1 %505, i32 %506, i32 0
  %508 = icmp eq i32 %507, 0
  %509 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.18, i32 0, i32 0
  store i1 %508, i1* %509, align 1
  %510 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.18, i32 0, i32 1
  store i32 %507, i32* %510, align 4
  %511 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.18, i32 0, i32 0
  %512 = load i1, i1* %511, align 1
  %513 = insertvalue { i1, i32, i32 } undef, i1 %512, 0
  %514 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.18, i32 0, i32 1
  %515 = load i32, i32* %514, align 4
  %516 = insertvalue { i1, i32, i32 } %513, i32 %515, 2
  %517 = load i8*, i8** %nul.addr, align 8
  %518 = call i32 @nish_unlink(i8* %517)
  call void @twin(i8* bitcast ({ i64, [18 x i8] }* @.str.49 to i8*), { i1, i32, i32 } %516, i32 %518)
  %519 = load i8*, i8** %dir.addr, align 8
  %520 = call i8* @nish_str_concat(i8* %519, i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*))
  %521 = call i32 @nish_unlink(i8* %520)
  %522 = icmp slt i32 %521, 0
  %523 = sub i32 0, %521
  %524 = select i1 %522, i32 %523, i32 0
  %525 = icmp eq i32 %524, 0
  %526 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.19, i32 0, i32 0
  store i1 %525, i1* %526, align 1
  %527 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.19, i32 0, i32 1
  store i32 %524, i32* %527, align 4
  %528 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.19, i32 0, i32 0
  %529 = load i1, i1* %528, align 1
  %530 = insertvalue { i1, i32, i32 } undef, i1 %529, 0
  %531 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.19, i32 0, i32 1
  %532 = load i32, i32* %531, align 4
  %533 = insertvalue { i1, i32, i32 } %530, i32 %532, 2
  %534 = load i8*, i8** %dir.addr, align 8
  %535 = call i8* @nish_str_concat(i8* %534, i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*))
  %536 = call i32 @nish_unlink(i8* %535)
  call void @twin(i8* bitcast ({ i64, [15 x i8] }* @.str.53 to i8*), { i1, i32, i32 } %533, i32 %536)
  %537 = load i8*, i8** %dir.addr, align 8
  %538 = call i8* @nish_str_concat(i8* %537, i8* bitcast ({ i64, [3 x i8] }* @.str.18 to i8*))
  %539 = call i32 @nish_mkdir_mode(i8* %538, i32 448)
  %540 = icmp slt i32 %539, 0
  %541 = sub i32 0, %539
  %542 = select i1 %540, i32 %541, i32 0
  %543 = icmp eq i32 %542, 0
  %544 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.20, i32 0, i32 0
  store i1 %543, i1* %544, align 1
  %545 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.20, i32 0, i32 1
  store i32 %542, i32* %545, align 4
  %546 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.20, i32 0, i32 0
  %547 = load i1, i1* %546, align 1
  %548 = insertvalue { i1, i32, i32 } undef, i1 %547, 0
  %549 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.20, i32 0, i32 1
  %550 = load i32, i32* %549, align 4
  %551 = insertvalue { i1, i32, i32 } %548, i32 %550, 2
  %552 = load i8*, i8** %dir.addr, align 8
  %553 = call i8* @nish_str_concat(i8* %552, i8* bitcast ({ i64, [3 x i8] }* @.str.18 to i8*))
  %554 = call i32 @nish_mkdir_mode(i8* %553, i32 448)
  call void @twin(i8* bitcast ({ i64, [17 x i8] }* @.str.19 to i8*), { i1, i32, i32 } %551, i32 %554)
  %555 = load i8*, i8** %nul.addr, align 8
  %556 = call i32 @nish_mkdir_mode(i8* %555, i32 448)
  %557 = icmp slt i32 %556, 0
  %558 = sub i32 0, %556
  %559 = select i1 %557, i32 %558, i32 0
  %560 = icmp eq i32 %559, 0
  %561 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.21, i32 0, i32 0
  store i1 %560, i1* %561, align 1
  %562 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.21, i32 0, i32 1
  store i32 %559, i32* %562, align 4
  %563 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.21, i32 0, i32 0
  %564 = load i1, i1* %563, align 1
  %565 = insertvalue { i1, i32, i32 } undef, i1 %564, 0
  %566 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.21, i32 0, i32 1
  %567 = load i32, i32* %566, align 4
  %568 = insertvalue { i1, i32, i32 } %565, i32 %567, 2
  %569 = load i8*, i8** %nul.addr, align 8
  %570 = call i32 @nish_mkdir_mode(i8* %569, i32 448)
  call void @twin(i8* bitcast ({ i64, [22 x i8] }* @.str.52 to i8*), { i1, i32, i32 } %568, i32 %570)
  %571 = load i8*, i8** %dir.addr, align 8
  %572 = load i8*, i8** %dir.addr, align 8
  %573 = call i8* @nish_str_concat(i8* %572, i8* bitcast ({ i64, [9 x i8] }* @.str.13 to i8*))
  %574 = load i8*, i8** %dir.addr, align 8
  %575 = call i8* @nish_str_concat(i8* %574, i8* bitcast ({ i64, [7 x i8] }* @.str.23 to i8*))
  %576 = load i8*, i8** %nul.addr, align 8
  %577 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 4, i64* %577, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %578 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 4, i64* %578, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %579 = bitcast [4 x i8*]* %arr.data to i8*
  %580 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %579, i8** %580, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %581 = bitcast i8* %579 to i8**
  %582 = getelementptr inbounds i8*, i8** %581, i64 0
  store i8* %571, i8** %582, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %583 = getelementptr inbounds i8*, i8** %581, i64 1
  store i8* %573, i8** %583, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %584 = getelementptr inbounds i8*, i8** %581, i64 2
  store i8* %575, i8** %584, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %585 = getelementptr inbounds i8*, i8** %581, i64 3
  store i8* %576, i8** %585, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %586 = load i64, i64* %forof.idx, align 8
  %587 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  %588 = load i64, i64* %587, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %589 = icmp ult i64 %586, %588
  br i1 %589, label %forof.body, label %forof.end

forof.body:
  %590 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  %591 = load i8*, i8** %590, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %592 = bitcast i8* %591 to i8**
  %593 = getelementptr inbounds i8*, i8** %592, i64 %586
  %594 = load i8*, i8** %593, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i8* %594, i8** %p.addr, align 8
  %595 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %596 = load i8*, i8** %595, align 8
  %597 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %598 = load i64, i64* %597, align 8
  %599 = load i8*, i8** %p.addr, align 8
  %600 = call i32 @nish_mkdir_status(i8* %599)
  %601 = icmp eq i32 %600, 0
  %602 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.22, i32 0, i32 0
  store i1 %601, i1* %602, align 1
  %603 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.22, i32 0, i32 1
  store i32 %600, i32* %603, align 4
  %604 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.22, i32 0, i32 0
  %605 = load i1, i1* %604, align 1
  %606 = load i8*, i8** %p.addr, align 8
  %607 = call zeroext i1 @nish_mkdir(i8* %606)
  %608 = icmp eq i1 %605, %607
  br i1 %608, label %cond.true.7, label %cond.false.7

cond.true.7:
  br label %cond.end.7

cond.false.7:
  br label %cond.end.7

cond.end.7:
  %609 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), %cond.true.7 ], [ bitcast ({ i64, [8 x i8] }* @.str.55 to i8*), %cond.false.7 ]
  %610 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.54 to i8*), i8* %609)
  call void @nish_print(i8* %610)
  %611 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %612 = load i8*, i8** %611, align 8
  %613 = icmp eq i8* %612, %596
  br i1 %613, label %pass.rewind, label %pass.free

pass.rewind:
  %614 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %598, i64* %614, align 8
  br label %pass.done

pass.free:
  %615 = ptrtoint i8* %596 to i64
  %616 = add i64 %615, %598
  call void @nish_arena_release(i64 %616)
  br label %pass.done

pass.done:
  br label %forof.inc

forof.inc:
  %617 = load i64, i64* %forof.idx, align 8
  %618 = add i64 %617, 1
  store i64 %618, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %619 = load i8*, i8** %dir.addr, align 8
  %620 = load i8*, i8** %dir.addr, align 8
  %621 = call i8* @nish_str_concat(i8* %620, i8* bitcast ({ i64, [4 x i8] }* @.str.29 to i8*))
  %622 = load i8*, i8** %dir.addr, align 8
  %623 = call i8* @nish_str_concat(i8* %622, i8* bitcast ({ i64, [7 x i8] }* @.str.23 to i8*))
  %624 = load i8*, i8** %dir.addr, align 8
  %625 = trunc i64 0 to i8
  store i8 %625, i8* %chr.2, align 1
  %626 = call i8* @nish_str_new(i8* %chr.2, i64 1)
  %627 = call i8* @nish_str_concat(i8* %624, i8* %626)
  %628 = call i8* @nish_str_concat(i8* %627, i8* bitcast ({ i64, [2 x i8] }* @.str.43 to i8*))
  %629 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 4, i64* %629, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %630 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 4, i64* %630, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %631 = bitcast [4 x i8*]* %arr.data.1 to i8*
  %632 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %631, i8** %632, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %633 = bitcast i8* %631 to i8**
  %634 = getelementptr inbounds i8*, i8** %633, i64 0
  store i8* %619, i8** %634, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %635 = getelementptr inbounds i8*, i8** %633, i64 1
  store i8* %621, i8** %635, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %636 = getelementptr inbounds i8*, i8** %633, i64 2
  store i8* %623, i8** %636, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %637 = getelementptr inbounds i8*, i8** %633, i64 3
  store i8* %628, i8** %637, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i64 0, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.cond.1:
  %638 = load i64, i64* %forof.idx.1, align 8
  %639 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  %640 = load i64, i64* %639, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %641 = icmp ult i64 %638, %640
  br i1 %641, label %forof.body.1, label %forof.end.1

forof.body.1:
  %642 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  %643 = load i8*, i8** %642, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %644 = bitcast i8* %643 to i8**
  %645 = getelementptr inbounds i8*, i8** %644, i64 %638
  %646 = load i8*, i8** %645, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i8* %646, i8** %p.addr.1, align 8
  %647 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %648 = load i8*, i8** %647, align 8
  %649 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %650 = load i64, i64* %649, align 8
  %651 = load i8*, i8** %p.addr.1, align 8
  %652 = call i32 @nish_readdir_list(i8* %651, %struct.nish_array** %read.out.7)
  %653 = load %struct.nish_array*, %struct.nish_array** %read.out.7, align 8
  %654 = call i8* @nish_alloc_struct(i64 24)
  %655 = bitcast i8* %654 to %struct.nish_result.arr.str.i32*
  %656 = icmp eq i32 %652, 0
  %657 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %655, i32 0, i32 0
  store i1 %656, i1* %657, align 1
  %658 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %655, i32 0, i32 1
  store %struct.nish_array* %653, %struct.nish_array** %658, align 8
  %659 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %655, i32 0, i32 2
  store i32 %652, i32* %659, align 4
  store %struct.nish_result.arr.str.i32* %655, %struct.nish_result.arr.str.i32** %bridged.addr, align 8
  %660 = load i8*, i8** %p.addr.1, align 8
  %661 = call %struct.nish_array* @nish_readdir(i8* %660)
  store %struct.nish_array* %661, %struct.nish_array** %plain.addr, align 8
  %662 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %bridged.addr, align 8
  %663 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %662, i32 0, i32 0
  %664 = load i1, i1* %663, align 1
  br i1 %664, label %cond.true.8, label %cond.false.8

cond.true.8:
  %665 = load %struct.nish_array*, %struct.nish_array** %plain.addr, align 8
  %666 = icmp ne %struct.nish_array* %665, null
  br i1 %666, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %667 = load %struct.nish_array*, %struct.nish_array** %plain.addr, align 8
  %668 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %667, i64 0, i32 0
  %669 = load i64, i64* %668, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %670 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.35 to i8*) to i64*
  %671 = load i64, i64* %670, align 8
  %672 = sub i64 %669, 1
  %673 = mul i64 %671, %672
  %674 = icmp eq i64 %669, 0
  %675 = select i1 %674, i64 0, i64 %673
  store i64 %675, i64* %join.total.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.sum.1

join.sum.1:
  %676 = load i64, i64* %join.at.1, align 8
  %677 = icmp ult i64 %676, %669
  br i1 %677, label %join.sum.body.1, label %join.copy.1

join.sum.body.1:
  %678 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %667, i64 0, i32 2
  %679 = load i8*, i8** %678, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %680 = bitcast i8* %679 to i8**
  %681 = getelementptr inbounds i8*, i8** %680, i64 %676
  %682 = load i8*, i8** %681, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %683 = load i64, i64* %join.total.1, align 8
  %684 = bitcast i8* %682 to i64*
  %685 = load i64, i64* %684, align 8
  %686 = add i64 %683, %685
  store i64 %686, i64* %join.total.1, align 8
  %687 = add i64 %676, 1
  store i64 %687, i64* %join.at.1, align 8
  br label %join.sum.1

join.copy.1:
  %688 = load i64, i64* %join.total.1, align 8
  %689 = icmp ugt i64 %688, 2147483647
  %690 = add i64 %688, 9
  %691 = select i1 %689, i64 4611686018427387904, i64 %690
  %692 = call i8* @nish_alloc_struct(i64 %691)
  %693 = bitcast i8* %692 to i64*
  store i64 %688, i64* %693, align 8
  %694 = getelementptr inbounds i8, i8* %692, i64 8
  store i8* %694, i8** %join.p.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.copy.body.1:
  %695 = load i64, i64* %join.at.1, align 8
  %696 = icmp ult i64 %695, %669
  br i1 %696, label %join.part.1, label %join.end.1

join.part.1:
  %697 = load i8*, i8** %join.p.1, align 8
  %698 = icmp eq i64 %695, 0
  %699 = select i1 %698, i64 0, i64 %671
  %700 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.35 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %697, i8* %700, i64 %699, i1 false)
  %701 = getelementptr inbounds i8, i8* %697, i64 %699
  %702 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %667, i64 0, i32 2
  %703 = load i8*, i8** %702, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %704 = bitcast i8* %703 to i8**
  %705 = getelementptr inbounds i8*, i8** %704, i64 %695
  %706 = load i8*, i8** %705, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %707 = bitcast i8* %706 to i64*
  %708 = load i64, i64* %707, align 8
  %709 = getelementptr inbounds i8, i8* %706, i64 8
  %710 = icmp eq i64 %708, 1
  br i1 %710, label %join.byte.1, label %join.bulk.1

join.byte.1:
  %711 = load i8, i8* %709, align 1
  store i8 %711, i8* %701, align 1
  br label %join.next.1

join.bulk.1:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %701, i8* %709, i64 %708, i1 false)
  br label %join.next.1

join.next.1:
  %712 = getelementptr inbounds i8, i8* %701, i64 %708
  store i8* %712, i8** %join.p.1, align 8
  %713 = add i64 %695, 1
  store i64 %713, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.end.1:
  %714 = load i8*, i8** %join.p.1, align 8
  store i8 0, i8* %714, align 1
  %715 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %bridged.addr, align 8
  %716 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %715, i32 0, i32 1
  %717 = load %struct.nish_array*, %struct.nish_array** %716, align 8
  %718 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %717, i64 0, i32 0
  %719 = load i64, i64* %718, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %720 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.35 to i8*) to i64*
  %721 = load i64, i64* %720, align 8
  %722 = sub i64 %719, 1
  %723 = mul i64 %721, %722
  %724 = icmp eq i64 %719, 0
  %725 = select i1 %724, i64 0, i64 %723
  store i64 %725, i64* %join.total.2, align 8
  store i64 0, i64* %join.at.2, align 8
  br label %join.sum.2

join.sum.2:
  %726 = load i64, i64* %join.at.2, align 8
  %727 = icmp ult i64 %726, %719
  br i1 %727, label %join.sum.body.2, label %join.copy.2

join.sum.body.2:
  %728 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %717, i64 0, i32 2
  %729 = load i8*, i8** %728, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %730 = bitcast i8* %729 to i8**
  %731 = getelementptr inbounds i8*, i8** %730, i64 %726
  %732 = load i8*, i8** %731, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %733 = load i64, i64* %join.total.2, align 8
  %734 = bitcast i8* %732 to i64*
  %735 = load i64, i64* %734, align 8
  %736 = add i64 %733, %735
  store i64 %736, i64* %join.total.2, align 8
  %737 = add i64 %726, 1
  store i64 %737, i64* %join.at.2, align 8
  br label %join.sum.2

join.copy.2:
  %738 = load i64, i64* %join.total.2, align 8
  %739 = icmp ugt i64 %738, 2147483647
  %740 = add i64 %738, 9
  %741 = select i1 %739, i64 4611686018427387904, i64 %740
  %742 = call i8* @nish_alloc_struct(i64 %741)
  %743 = bitcast i8* %742 to i64*
  store i64 %738, i64* %743, align 8
  %744 = getelementptr inbounds i8, i8* %742, i64 8
  store i8* %744, i8** %join.p.2, align 8
  store i64 0, i64* %join.at.2, align 8
  br label %join.copy.body.2

join.copy.body.2:
  %745 = load i64, i64* %join.at.2, align 8
  %746 = icmp ult i64 %745, %719
  br i1 %746, label %join.part.2, label %join.end.2

join.part.2:
  %747 = load i8*, i8** %join.p.2, align 8
  %748 = icmp eq i64 %745, 0
  %749 = select i1 %748, i64 0, i64 %721
  %750 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.35 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %747, i8* %750, i64 %749, i1 false)
  %751 = getelementptr inbounds i8, i8* %747, i64 %749
  %752 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %717, i64 0, i32 2
  %753 = load i8*, i8** %752, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %754 = bitcast i8* %753 to i8**
  %755 = getelementptr inbounds i8*, i8** %754, i64 %745
  %756 = load i8*, i8** %755, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %757 = bitcast i8* %756 to i64*
  %758 = load i64, i64* %757, align 8
  %759 = getelementptr inbounds i8, i8* %756, i64 8
  %760 = icmp eq i64 %758, 1
  br i1 %760, label %join.byte.2, label %join.bulk.2

join.byte.2:
  %761 = load i8, i8* %759, align 1
  store i8 %761, i8* %751, align 1
  br label %join.next.2

join.bulk.2:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %751, i8* %759, i64 %758, i1 false)
  br label %join.next.2

join.next.2:
  %762 = getelementptr inbounds i8, i8* %751, i64 %758
  store i8* %762, i8** %join.p.2, align 8
  %763 = add i64 %745, 1
  store i64 %763, i64* %join.at.2, align 8
  br label %join.copy.body.2

join.end.2:
  %764 = load i8*, i8** %join.p.2, align 8
  store i8 0, i8* %764, align 1
  %765 = call zeroext i1 @nish_str_eq(i8* %692, i8* %742)
  br label %land.end.1

land.end.1:
  %766 = phi i1 [ false, %cond.true.8 ], [ %765, %join.end.2 ]
  br label %cond.end.8

cond.false.8:
  %767 = load %struct.nish_array*, %struct.nish_array** %plain.addr, align 8
  %768 = icmp eq %struct.nish_array* %767, null
  br label %cond.end.8

cond.end.8:
  %769 = phi i1 [ %766, %land.end.1 ], [ %768, %cond.false.8 ]
  store i1 %769, i1* %same.addr, align 1
  %770 = load i1, i1* %same.addr, align 1
  br i1 %770, label %cond.true.9, label %cond.false.9

cond.true.9:
  br label %cond.end.9

cond.false.9:
  br label %cond.end.9

cond.end.9:
  %771 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), %cond.true.9 ], [ bitcast ({ i64, [8 x i8] }* @.str.55 to i8*), %cond.false.9 ]
  %772 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.56 to i8*), i8* %771)
  call void @nish_print(i8* %772)
  %773 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %774 = load i8*, i8** %773, align 8
  %775 = icmp eq i8* %774, %648
  br i1 %775, label %pass.rewind.1, label %pass.free.1

pass.rewind.1:
  %776 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %650, i64* %776, align 8
  br label %pass.done.1

pass.free.1:
  %777 = ptrtoint i8* %648 to i64
  %778 = add i64 %777, %650
  call void @nish_arena_release(i64 %778)
  br label %pass.done.1

pass.done.1:
  br label %forof.inc.1

forof.inc.1:
  %779 = load i64, i64* %forof.idx.1, align 8
  %780 = add i64 %779, 1
  store i64 %780, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.end.1:
  %781 = load i8*, i8** %dir.addr, align 8
  %782 = call i8* @nish_str_concat(i8* %781, i8* bitcast ({ i64, [12 x i8] }* @.str.34 to i8*))
  %783 = load i8*, i8** %dir.addr, align 8
  %784 = call i8* @nish_str_concat(i8* %783, i8* bitcast ({ i64, [4 x i8] }* @.str.29 to i8*))
  %785 = load i8*, i8** %nul.addr, align 8
  %786 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 3, i64* %786, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %787 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 3, i64* %787, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %788 = bitcast [3 x i8*]* %arr.data.2 to i8*
  %789 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %788, i8** %789, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %790 = bitcast i8* %788 to i8**
  %791 = getelementptr inbounds i8*, i8** %790, i64 0
  store i8* %782, i8** %791, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %792 = getelementptr inbounds i8*, i8** %790, i64 1
  store i8* %784, i8** %792, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %793 = getelementptr inbounds i8*, i8** %790, i64 2
  store i8* %785, i8** %793, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i64 0, i64* %forof.idx.2, align 8
  br label %forof.cond.2

forof.cond.2:
  %794 = load i64, i64* %forof.idx.2, align 8
  %795 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  %796 = load i64, i64* %795, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %797 = icmp ult i64 %794, %796
  br i1 %797, label %forof.body.2, label %forof.end.2

forof.body.2:
  %798 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  %799 = load i8*, i8** %798, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %800 = bitcast i8* %799 to i8**
  %801 = getelementptr inbounds i8*, i8** %800, i64 %794
  %802 = load i8*, i8** %801, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i8* %802, i8** %p.addr.2, align 8
  %803 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %804 = load i8*, i8** %803, align 8
  %805 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %806 = load i64, i64* %805, align 8
  %807 = load i8*, i8** %p.addr.2, align 8
  %808 = call i32 @nish_realpath_into(i8* %807, i8** %read.out.8)
  %809 = load i8*, i8** %read.out.8, align 8
  %810 = call i8* @nish_alloc_struct(i64 24)
  %811 = bitcast i8* %810 to %struct.nish_result.str.i32*
  %812 = icmp eq i32 %808, 0
  %813 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %811, i32 0, i32 0
  store i1 %812, i1* %813, align 1
  %814 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %811, i32 0, i32 1
  store i8* %809, i8** %814, align 8
  %815 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %811, i32 0, i32 2
  store i32 %808, i32* %815, align 4
  store %struct.nish_result.str.i32* %811, %struct.nish_result.str.i32** %bridged.addr.1, align 8
  %816 = load i8*, i8** %p.addr.2, align 8
  %817 = call i8* @nish_realpath(i8* %816)
  store i8* %817, i8** %plain.addr.1, align 8
  %818 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %bridged.addr.1, align 8
  %819 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %818, i32 0, i32 0
  %820 = load i1, i1* %819, align 1
  br i1 %820, label %cond.true.10, label %cond.false.10

cond.true.10:
  %821 = load i8*, i8** %plain.addr.1, align 8
  %822 = icmp ne i8* %821, null
  br i1 %822, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %823 = load i8*, i8** %plain.addr.1, align 8
  %824 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %bridged.addr.1, align 8
  %825 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %824, i32 0, i32 1
  %826 = load i8*, i8** %825, align 8
  %827 = call zeroext i1 @nish_str_eq(i8* %823, i8* %826)
  br label %land.end.2

land.end.2:
  %828 = phi i1 [ false, %cond.true.10 ], [ %827, %land.rhs.2 ]
  br label %cond.end.10

cond.false.10:
  %829 = load i8*, i8** %plain.addr.1, align 8
  %830 = icmp eq i8* %829, null
  br label %cond.end.10

cond.end.10:
  %831 = phi i1 [ %828, %land.end.2 ], [ %830, %cond.false.10 ]
  store i1 %831, i1* %same.addr.1, align 1
  %832 = load i1, i1* %same.addr.1, align 1
  br i1 %832, label %cond.true.11, label %cond.false.11

cond.true.11:
  br label %cond.end.11

cond.false.11:
  br label %cond.end.11

cond.end.11:
  %833 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), %cond.true.11 ], [ bitcast ({ i64, [8 x i8] }* @.str.55 to i8*), %cond.false.11 ]
  %834 = call i8* @nish_str_concat(i8* bitcast ({ i64, [16 x i8] }* @.str.57 to i8*), i8* %833)
  call void @nish_print(i8* %834)
  %835 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %836 = load i8*, i8** %835, align 8
  %837 = icmp eq i8* %836, %804
  br i1 %837, label %pass.rewind.2, label %pass.free.2

pass.rewind.2:
  %838 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %806, i64* %838, align 8
  br label %pass.done.2

pass.free.2:
  %839 = ptrtoint i8* %804 to i64
  %840 = add i64 %839, %806
  call void @nish_arena_release(i64 %840)
  br label %pass.done.2

pass.done.2:
  br label %forof.inc.2

forof.inc.2:
  %841 = load i64, i64* %forof.idx.2, align 8
  %842 = add i64 %841, 1
  store i64 %842, i64* %forof.idx.2, align 8
  br label %forof.cond.2

forof.end.2:
  %843 = load i8*, i8** %dir.addr, align 8
  %844 = call i8* @nish_str_concat(i8* %843, i8* bitcast ({ i64, [7 x i8] }* @.str.23 to i8*))
  %845 = call i32 @nish_unlink(i8* %844)
  %846 = icmp slt i32 %845, 0
  %847 = sub i32 0, %845
  %848 = select i1 %846, i32 %847, i32 0
  %849 = icmp eq i32 %848, 0
  %850 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.23, i32 0, i32 0
  store i1 %849, i1* %850, align 1
  %851 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.23, i32 0, i32 1
  store i32 %848, i32* %851, align 4
  %852 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.23, i32 0, i32 0
  %853 = load i1, i1* %852, align 1
  %854 = insertvalue { i1, i32, i32 } undef, i1 %853, 0
  %855 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.23, i32 0, i32 1
  %856 = load i32, i32* %855, align 4
  %857 = insertvalue { i1, i32, i32 } %854, i32 %856, 2
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.58 to i8*), { i1, i32, i32 } %857)
  %858 = load i8*, i8** %dir.addr, align 8
  %859 = call i8* @nish_str_concat(i8* %858, i8* bitcast ({ i64, [7 x i8] }* @.str.23 to i8*))
  %860 = call i32 @nish_unlink(i8* %859)
  %861 = icmp slt i32 %860, 0
  %862 = sub i32 0, %860
  %863 = select i1 %861, i32 %862, i32 0
  %864 = icmp eq i32 %863, 0
  %865 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.24, i32 0, i32 0
  store i1 %864, i1* %865, align 1
  %866 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.24, i32 0, i32 1
  store i32 %863, i32* %866, align 4
  %867 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.24, i32 0, i32 0
  %868 = load i1, i1* %867, align 1
  %869 = insertvalue { i1, i32, i32 } undef, i1 %868, 0
  %870 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.24, i32 0, i32 1
  %871 = load i32, i32* %870, align 4
  %872 = insertvalue { i1, i32, i32 } %869, i32 %871, 2
  call void @show(i8* bitcast ({ i64, [13 x i8] }* @.str.59 to i8*), { i1, i32, i32 } %872)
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
attributes #5 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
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
