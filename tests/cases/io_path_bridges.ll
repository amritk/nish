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
@.str.36 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"/io_path_bridges.d/b.txt\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"realpath: \00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"absolute\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"realpath: err \00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"realpath missing: ok\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"realpath missing: err \00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"mkdir with a NUL\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"readdir with a NUL: ok\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"readdir with a NUL: err \00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"realpath with a NUL: ok\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"realpath with a NUL: err \00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"unlink with a NUL\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"rename from a NUL\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"rename to a NUL\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"mkdir mode with a NUL\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"unlink missing\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"twin mkdir: \00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"differs\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"twin readdir: \00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"twin realpath: \00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"unlink\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"unlink again\00" }, align 8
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
  br i1 %269, label %land.rhs, label %land.end

land.rhs:
  %270 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %real.addr, align 8
  %271 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %270, i32 0, i32 1
  %272 = load i8*, i8** %271, align 8
  %273 = bitcast i8* %272 to i64*
  %274 = load i64, i64* %273, align 8
  %275 = bitcast i8* bitcast ({ i64, [25 x i8] }* @.str.36 to i8*) to i64*
  %276 = load i64, i64* %275, align 8
  %277 = sub i64 %274, %276
  %278 = call zeroext i1 @nish_str_at(i8* %272, i64 %277, i8* bitcast ({ i64, [25 x i8] }* @.str.36 to i8*))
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
  %284 = phi i8* [ bitcast ({ i64, [9 x i8] }* @.str.38 to i8*), %cond.true.3 ], [ %283, %cond.false.3 ]
  %285 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.37 to i8*), i8* %284)
  call void @nish_print(i8* %285)
  br label %if.end.1

if.else:
  %286 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %real.addr, align 8
  %287 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %286, i32 0, i32 2
  %288 = load i32, i32* %287, align 4
  %289 = call i8* @nish_str_from_i32(i32 %288)
  %290 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.39 to i8*), i8* %289)
  call void @nish_print(i8* %290)
  br label %if.end.1

if.end.1:
  %291 = load i8*, i8** %dir.addr, align 8
  %292 = call i8* @nish_str_concat(i8* %291, i8* bitcast ({ i64, [4 x i8] }* @.str.29 to i8*))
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
  %308 = call i8* @nish_str_concat(i8* bitcast ({ i64, [23 x i8] }* @.str.41 to i8*), i8* %307)
  br label %cond.end.4

cond.end.4:
  %309 = phi i8* [ bitcast ({ i64, [21 x i8] }* @.str.40 to i8*), %cond.true.4 ], [ %308, %cond.false.4 ]
  call void @nish_print(i8* %309)
  %310 = load i8*, i8** %dir.addr, align 8
  %311 = call i8* @nish_str_concat(i8* %310, i8* bitcast ({ i64, [7 x i8] }* @.str.23 to i8*))
  %312 = trunc i64 0 to i8
  store i8 %312, i8* %chr, align 1
  %313 = call i8* @nish_str_new(i8* %chr, i64 1)
  %314 = call i8* @nish_str_concat(i8* %311, i8* %313)
  %315 = call i8* @nish_str_concat(i8* %314, i8* bitcast ({ i64, [2 x i8] }* @.str.42 to i8*))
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
  call void @show(i8* bitcast ({ i64, [17 x i8] }* @.str.43 to i8*), { i1, i32, i32 } %326)
  %327 = load i8*, i8** %dir.addr, align 8
  %328 = trunc i64 0 to i8
  store i8 %328, i8* %chr.1, align 1
  %329 = call i8* @nish_str_new(i8* %chr.1, i64 1)
  %330 = call i8* @nish_str_concat(i8* %327, i8* %329)
  %331 = call i8* @nish_str_concat(i8* %330, i8* bitcast ({ i64, [2 x i8] }* @.str.42 to i8*))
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
  %347 = call i8* @nish_str_concat(i8* bitcast ({ i64, [25 x i8] }* @.str.45 to i8*), i8* %346)
  br label %cond.end.5

cond.end.5:
  %348 = phi i8* [ bitcast ({ i64, [23 x i8] }* @.str.44 to i8*), %cond.true.5 ], [ %347, %cond.false.5 ]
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
  %365 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.47 to i8*), i8* %364)
  br label %cond.end.6

cond.end.6:
  %366 = phi i8* [ bitcast ({ i64, [24 x i8] }* @.str.46 to i8*), %cond.true.6 ], [ %365, %cond.false.6 ]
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
  call void @show(i8* bitcast ({ i64, [18 x i8] }* @.str.48 to i8*), { i1, i32, i32 } %380)
  %381 = load i8*, i8** %nul.addr, align 8
  %382 = load i8*, i8** %dir.addr, align 8
  %383 = call i8* @nish_str_concat(i8* %382, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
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
  call void @show(i8* bitcast ({ i64, [18 x i8] }* @.str.49 to i8*), { i1, i32, i32 } %396)
  %397 = load i8*, i8** %dir.addr, align 8
  %398 = call i8* @nish_str_concat(i8* %397, i8* bitcast ({ i64, [7 x i8] }* @.str.23 to i8*))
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
  call void @show(i8* bitcast ({ i64, [16 x i8] }* @.str.50 to i8*), { i1, i32, i32 } %412)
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
  call void @show(i8* bitcast ({ i64, [22 x i8] }* @.str.51 to i8*), { i1, i32, i32 } %426)
  %427 = load i8*, i8** %dir.addr, align 8
  %428 = call i8* @nish_str_concat(i8* %427, i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*))
  %429 = load i8*, i8** %dir.addr, align 8
  %430 = call i8* @nish_str_concat(i8* %429, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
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
  %445 = call i8* @nish_str_concat(i8* %444, i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*))
  %446 = load i8*, i8** %dir.addr, align 8
  %447 = call i8* @nish_str_concat(i8* %446, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %448 = call i32 @nish_rename(i8* %445, i8* %447)
  call void @twin(i8* bitcast ({ i64, [15 x i8] }* @.str.24 to i8*), { i1, i32, i32 } %443, i32 %448)
  %449 = load i8*, i8** %nul.addr, align 8
  %450 = load i8*, i8** %dir.addr, align 8
  %451 = call i8* @nish_str_concat(i8* %450, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %452 = call i32 @nish_rename(i8* %449, i8* %451)
  %453 = icmp slt i32 %452, 0
  %454 = sub i32 0, %452
  %455 = select i1 %453, i32 %454, i32 0
  %456 = icmp eq i32 %455, 0
  %457 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 0
  store i1 %456, i1* %457, align 1
  %458 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 1
  store i32 %455, i32* %458, align 4
  %459 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 0
  %460 = load i1, i1* %459, align 1
  %461 = insertvalue { i1, i32, i32 } undef, i1 %460, 0
  %462 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.16, i32 0, i32 1
  %463 = load i32, i32* %462, align 4
  %464 = insertvalue { i1, i32, i32 } %461, i32 %463, 2
  %465 = load i8*, i8** %nul.addr, align 8
  %466 = load i8*, i8** %dir.addr, align 8
  %467 = call i8* @nish_str_concat(i8* %466, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*))
  %468 = call i32 @nish_rename(i8* %465, i8* %467)
  call void @twin(i8* bitcast ({ i64, [18 x i8] }* @.str.49 to i8*), { i1, i32, i32 } %464, i32 %468)
  %469 = load i8*, i8** %dir.addr, align 8
  %470 = call i8* @nish_str_concat(i8* %469, i8* bitcast ({ i64, [7 x i8] }* @.str.23 to i8*))
  %471 = load i8*, i8** %nul.addr, align 8
  %472 = call i32 @nish_rename(i8* %470, i8* %471)
  %473 = icmp slt i32 %472, 0
  %474 = sub i32 0, %472
  %475 = select i1 %473, i32 %474, i32 0
  %476 = icmp eq i32 %475, 0
  %477 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.17, i32 0, i32 0
  store i1 %476, i1* %477, align 1
  %478 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.17, i32 0, i32 1
  store i32 %475, i32* %478, align 4
  %479 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.17, i32 0, i32 0
  %480 = load i1, i1* %479, align 1
  %481 = insertvalue { i1, i32, i32 } undef, i1 %480, 0
  %482 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.17, i32 0, i32 1
  %483 = load i32, i32* %482, align 4
  %484 = insertvalue { i1, i32, i32 } %481, i32 %483, 2
  %485 = load i8*, i8** %dir.addr, align 8
  %486 = call i8* @nish_str_concat(i8* %485, i8* bitcast ({ i64, [7 x i8] }* @.str.23 to i8*))
  %487 = load i8*, i8** %nul.addr, align 8
  %488 = call i32 @nish_rename(i8* %486, i8* %487)
  call void @twin(i8* bitcast ({ i64, [16 x i8] }* @.str.50 to i8*), { i1, i32, i32 } %484, i32 %488)
  %489 = load i8*, i8** %nul.addr, align 8
  %490 = call i32 @nish_unlink(i8* %489)
  %491 = icmp slt i32 %490, 0
  %492 = sub i32 0, %490
  %493 = select i1 %491, i32 %492, i32 0
  %494 = icmp eq i32 %493, 0
  %495 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.18, i32 0, i32 0
  store i1 %494, i1* %495, align 1
  %496 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.18, i32 0, i32 1
  store i32 %493, i32* %496, align 4
  %497 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.18, i32 0, i32 0
  %498 = load i1, i1* %497, align 1
  %499 = insertvalue { i1, i32, i32 } undef, i1 %498, 0
  %500 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.18, i32 0, i32 1
  %501 = load i32, i32* %500, align 4
  %502 = insertvalue { i1, i32, i32 } %499, i32 %501, 2
  %503 = load i8*, i8** %nul.addr, align 8
  %504 = call i32 @nish_unlink(i8* %503)
  call void @twin(i8* bitcast ({ i64, [18 x i8] }* @.str.48 to i8*), { i1, i32, i32 } %502, i32 %504)
  %505 = load i8*, i8** %dir.addr, align 8
  %506 = call i8* @nish_str_concat(i8* %505, i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*))
  %507 = call i32 @nish_unlink(i8* %506)
  %508 = icmp slt i32 %507, 0
  %509 = sub i32 0, %507
  %510 = select i1 %508, i32 %509, i32 0
  %511 = icmp eq i32 %510, 0
  %512 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.19, i32 0, i32 0
  store i1 %511, i1* %512, align 1
  %513 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.19, i32 0, i32 1
  store i32 %510, i32* %513, align 4
  %514 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.19, i32 0, i32 0
  %515 = load i1, i1* %514, align 1
  %516 = insertvalue { i1, i32, i32 } undef, i1 %515, 0
  %517 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.19, i32 0, i32 1
  %518 = load i32, i32* %517, align 4
  %519 = insertvalue { i1, i32, i32 } %516, i32 %518, 2
  %520 = load i8*, i8** %dir.addr, align 8
  %521 = call i8* @nish_str_concat(i8* %520, i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*))
  %522 = call i32 @nish_unlink(i8* %521)
  call void @twin(i8* bitcast ({ i64, [15 x i8] }* @.str.52 to i8*), { i1, i32, i32 } %519, i32 %522)
  %523 = load i8*, i8** %dir.addr, align 8
  %524 = call i8* @nish_str_concat(i8* %523, i8* bitcast ({ i64, [3 x i8] }* @.str.18 to i8*))
  %525 = call i32 @nish_mkdir_mode(i8* %524, i32 448)
  %526 = icmp slt i32 %525, 0
  %527 = sub i32 0, %525
  %528 = select i1 %526, i32 %527, i32 0
  %529 = icmp eq i32 %528, 0
  %530 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.20, i32 0, i32 0
  store i1 %529, i1* %530, align 1
  %531 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.20, i32 0, i32 1
  store i32 %528, i32* %531, align 4
  %532 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.20, i32 0, i32 0
  %533 = load i1, i1* %532, align 1
  %534 = insertvalue { i1, i32, i32 } undef, i1 %533, 0
  %535 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.20, i32 0, i32 1
  %536 = load i32, i32* %535, align 4
  %537 = insertvalue { i1, i32, i32 } %534, i32 %536, 2
  %538 = load i8*, i8** %dir.addr, align 8
  %539 = call i8* @nish_str_concat(i8* %538, i8* bitcast ({ i64, [3 x i8] }* @.str.18 to i8*))
  %540 = call i32 @nish_mkdir_mode(i8* %539, i32 448)
  call void @twin(i8* bitcast ({ i64, [17 x i8] }* @.str.19 to i8*), { i1, i32, i32 } %537, i32 %540)
  %541 = load i8*, i8** %nul.addr, align 8
  %542 = call i32 @nish_mkdir_mode(i8* %541, i32 448)
  %543 = icmp slt i32 %542, 0
  %544 = sub i32 0, %542
  %545 = select i1 %543, i32 %544, i32 0
  %546 = icmp eq i32 %545, 0
  %547 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.21, i32 0, i32 0
  store i1 %546, i1* %547, align 1
  %548 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.21, i32 0, i32 1
  store i32 %545, i32* %548, align 4
  %549 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.21, i32 0, i32 0
  %550 = load i1, i1* %549, align 1
  %551 = insertvalue { i1, i32, i32 } undef, i1 %550, 0
  %552 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.21, i32 0, i32 1
  %553 = load i32, i32* %552, align 4
  %554 = insertvalue { i1, i32, i32 } %551, i32 %553, 2
  %555 = load i8*, i8** %nul.addr, align 8
  %556 = call i32 @nish_mkdir_mode(i8* %555, i32 448)
  call void @twin(i8* bitcast ({ i64, [22 x i8] }* @.str.51 to i8*), { i1, i32, i32 } %554, i32 %556)
  %557 = load i8*, i8** %dir.addr, align 8
  %558 = load i8*, i8** %dir.addr, align 8
  %559 = call i8* @nish_str_concat(i8* %558, i8* bitcast ({ i64, [9 x i8] }* @.str.13 to i8*))
  %560 = load i8*, i8** %dir.addr, align 8
  %561 = call i8* @nish_str_concat(i8* %560, i8* bitcast ({ i64, [7 x i8] }* @.str.23 to i8*))
  %562 = load i8*, i8** %nul.addr, align 8
  %563 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 4, i64* %563, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %564 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 4, i64* %564, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %565 = bitcast [4 x i8*]* %arr.data to i8*
  %566 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %565, i8** %566, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %567 = bitcast i8* %565 to i8**
  %568 = getelementptr inbounds i8*, i8** %567, i64 0
  store i8* %557, i8** %568, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %569 = getelementptr inbounds i8*, i8** %567, i64 1
  store i8* %559, i8** %569, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %570 = getelementptr inbounds i8*, i8** %567, i64 2
  store i8* %561, i8** %570, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %571 = getelementptr inbounds i8*, i8** %567, i64 3
  store i8* %562, i8** %571, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %572 = load i64, i64* %forof.idx, align 8
  %573 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  %574 = load i64, i64* %573, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %575 = icmp ult i64 %572, %574
  br i1 %575, label %forof.body, label %forof.end

forof.body:
  %576 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  %577 = load i8*, i8** %576, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %578 = bitcast i8* %577 to i8**
  %579 = getelementptr inbounds i8*, i8** %578, i64 %572
  %580 = load i8*, i8** %579, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i8* %580, i8** %p.addr, align 8
  %581 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %582 = load i8*, i8** %581, align 8
  %583 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %584 = load i64, i64* %583, align 8
  %585 = load i8*, i8** %p.addr, align 8
  %586 = call i32 @nish_mkdir_status(i8* %585)
  %587 = icmp eq i32 %586, 0
  %588 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.22, i32 0, i32 0
  store i1 %587, i1* %588, align 1
  %589 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.22, i32 0, i32 1
  store i32 %586, i32* %589, align 4
  %590 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.22, i32 0, i32 0
  %591 = load i1, i1* %590, align 1
  %592 = load i8*, i8** %p.addr, align 8
  %593 = call zeroext i1 @nish_mkdir(i8* %592)
  %594 = icmp eq i1 %591, %593
  br i1 %594, label %cond.true.7, label %cond.false.7

cond.true.7:
  br label %cond.end.7

cond.false.7:
  br label %cond.end.7

cond.end.7:
  %595 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), %cond.true.7 ], [ bitcast ({ i64, [8 x i8] }* @.str.54 to i8*), %cond.false.7 ]
  %596 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.53 to i8*), i8* %595)
  call void @nish_print(i8* %596)
  %597 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %598 = load i8*, i8** %597, align 8
  %599 = icmp eq i8* %598, %582
  br i1 %599, label %pass.rewind, label %pass.free

pass.rewind:
  %600 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %584, i64* %600, align 8
  br label %pass.done

pass.free:
  %601 = ptrtoint i8* %582 to i64
  %602 = add i64 %601, %584
  call void @nish_arena_release(i64 %602)
  br label %pass.done

pass.done:
  br label %forof.inc

forof.inc:
  %603 = load i64, i64* %forof.idx, align 8
  %604 = add i64 %603, 1
  store i64 %604, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %605 = load i8*, i8** %dir.addr, align 8
  %606 = load i8*, i8** %dir.addr, align 8
  %607 = call i8* @nish_str_concat(i8* %606, i8* bitcast ({ i64, [4 x i8] }* @.str.29 to i8*))
  %608 = load i8*, i8** %dir.addr, align 8
  %609 = call i8* @nish_str_concat(i8* %608, i8* bitcast ({ i64, [7 x i8] }* @.str.23 to i8*))
  %610 = load i8*, i8** %dir.addr, align 8
  %611 = trunc i64 0 to i8
  store i8 %611, i8* %chr.2, align 1
  %612 = call i8* @nish_str_new(i8* %chr.2, i64 1)
  %613 = call i8* @nish_str_concat(i8* %610, i8* %612)
  %614 = call i8* @nish_str_concat(i8* %613, i8* bitcast ({ i64, [2 x i8] }* @.str.42 to i8*))
  %615 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 4, i64* %615, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %616 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 4, i64* %616, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %617 = bitcast [4 x i8*]* %arr.data.1 to i8*
  %618 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %617, i8** %618, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %619 = bitcast i8* %617 to i8**
  %620 = getelementptr inbounds i8*, i8** %619, i64 0
  store i8* %605, i8** %620, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %621 = getelementptr inbounds i8*, i8** %619, i64 1
  store i8* %607, i8** %621, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %622 = getelementptr inbounds i8*, i8** %619, i64 2
  store i8* %609, i8** %622, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %623 = getelementptr inbounds i8*, i8** %619, i64 3
  store i8* %614, i8** %623, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i64 0, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.cond.1:
  %624 = load i64, i64* %forof.idx.1, align 8
  %625 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  %626 = load i64, i64* %625, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %627 = icmp ult i64 %624, %626
  br i1 %627, label %forof.body.1, label %forof.end.1

forof.body.1:
  %628 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  %629 = load i8*, i8** %628, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %630 = bitcast i8* %629 to i8**
  %631 = getelementptr inbounds i8*, i8** %630, i64 %624
  %632 = load i8*, i8** %631, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i8* %632, i8** %p.addr.1, align 8
  %633 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %634 = load i8*, i8** %633, align 8
  %635 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %636 = load i64, i64* %635, align 8
  %637 = load i8*, i8** %p.addr.1, align 8
  %638 = call i32 @nish_readdir_list(i8* %637, %struct.nish_array** %read.out.7)
  %639 = load %struct.nish_array*, %struct.nish_array** %read.out.7, align 8
  %640 = call i8* @nish_alloc_struct(i64 24)
  %641 = bitcast i8* %640 to %struct.nish_result.arr.str.i32*
  %642 = icmp eq i32 %638, 0
  %643 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %641, i32 0, i32 0
  store i1 %642, i1* %643, align 1
  %644 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %641, i32 0, i32 1
  store %struct.nish_array* %639, %struct.nish_array** %644, align 8
  %645 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %641, i32 0, i32 2
  store i32 %638, i32* %645, align 4
  store %struct.nish_result.arr.str.i32* %641, %struct.nish_result.arr.str.i32** %bridged.addr, align 8
  %646 = load i8*, i8** %p.addr.1, align 8
  %647 = call %struct.nish_array* @nish_readdir(i8* %646)
  store %struct.nish_array* %647, %struct.nish_array** %plain.addr, align 8
  %648 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %bridged.addr, align 8
  %649 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %648, i32 0, i32 0
  %650 = load i1, i1* %649, align 1
  br i1 %650, label %cond.true.8, label %cond.false.8

cond.true.8:
  %651 = load %struct.nish_array*, %struct.nish_array** %plain.addr, align 8
  %652 = icmp ne %struct.nish_array* %651, null
  br i1 %652, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %653 = load %struct.nish_array*, %struct.nish_array** %plain.addr, align 8
  %654 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %653, i64 0, i32 0
  %655 = load i64, i64* %654, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %656 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.35 to i8*) to i64*
  %657 = load i64, i64* %656, align 8
  %658 = sub i64 %655, 1
  %659 = mul i64 %657, %658
  %660 = icmp eq i64 %655, 0
  %661 = select i1 %660, i64 0, i64 %659
  store i64 %661, i64* %join.total.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.sum.1

join.sum.1:
  %662 = load i64, i64* %join.at.1, align 8
  %663 = icmp ult i64 %662, %655
  br i1 %663, label %join.sum.body.1, label %join.copy.1

join.sum.body.1:
  %664 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %653, i64 0, i32 2
  %665 = load i8*, i8** %664, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %666 = bitcast i8* %665 to i8**
  %667 = getelementptr inbounds i8*, i8** %666, i64 %662
  %668 = load i8*, i8** %667, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %669 = load i64, i64* %join.total.1, align 8
  %670 = bitcast i8* %668 to i64*
  %671 = load i64, i64* %670, align 8
  %672 = add i64 %669, %671
  store i64 %672, i64* %join.total.1, align 8
  %673 = add i64 %662, 1
  store i64 %673, i64* %join.at.1, align 8
  br label %join.sum.1

join.copy.1:
  %674 = load i64, i64* %join.total.1, align 8
  %675 = icmp ugt i64 %674, 2147483647
  %676 = add i64 %674, 9
  %677 = select i1 %675, i64 4611686018427387904, i64 %676
  %678 = call i8* @nish_alloc_struct(i64 %677)
  %679 = bitcast i8* %678 to i64*
  store i64 %674, i64* %679, align 8
  %680 = getelementptr inbounds i8, i8* %678, i64 8
  store i8* %680, i8** %join.p.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.copy.body.1:
  %681 = load i64, i64* %join.at.1, align 8
  %682 = icmp ult i64 %681, %655
  br i1 %682, label %join.part.1, label %join.end.1

join.part.1:
  %683 = load i8*, i8** %join.p.1, align 8
  %684 = icmp eq i64 %681, 0
  %685 = select i1 %684, i64 0, i64 %657
  %686 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.35 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %683, i8* %686, i64 %685, i1 false)
  %687 = getelementptr inbounds i8, i8* %683, i64 %685
  %688 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %653, i64 0, i32 2
  %689 = load i8*, i8** %688, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %690 = bitcast i8* %689 to i8**
  %691 = getelementptr inbounds i8*, i8** %690, i64 %681
  %692 = load i8*, i8** %691, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %693 = bitcast i8* %692 to i64*
  %694 = load i64, i64* %693, align 8
  %695 = getelementptr inbounds i8, i8* %692, i64 8
  %696 = icmp eq i64 %694, 1
  br i1 %696, label %join.byte.1, label %join.bulk.1

join.byte.1:
  %697 = load i8, i8* %695, align 1
  store i8 %697, i8* %687, align 1
  br label %join.next.1

join.bulk.1:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %687, i8* %695, i64 %694, i1 false)
  br label %join.next.1

join.next.1:
  %698 = getelementptr inbounds i8, i8* %687, i64 %694
  store i8* %698, i8** %join.p.1, align 8
  %699 = add i64 %681, 1
  store i64 %699, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.end.1:
  %700 = load i8*, i8** %join.p.1, align 8
  store i8 0, i8* %700, align 1
  %701 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %bridged.addr, align 8
  %702 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %701, i32 0, i32 1
  %703 = load %struct.nish_array*, %struct.nish_array** %702, align 8
  %704 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %703, i64 0, i32 0
  %705 = load i64, i64* %704, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %706 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.35 to i8*) to i64*
  %707 = load i64, i64* %706, align 8
  %708 = sub i64 %705, 1
  %709 = mul i64 %707, %708
  %710 = icmp eq i64 %705, 0
  %711 = select i1 %710, i64 0, i64 %709
  store i64 %711, i64* %join.total.2, align 8
  store i64 0, i64* %join.at.2, align 8
  br label %join.sum.2

join.sum.2:
  %712 = load i64, i64* %join.at.2, align 8
  %713 = icmp ult i64 %712, %705
  br i1 %713, label %join.sum.body.2, label %join.copy.2

join.sum.body.2:
  %714 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %703, i64 0, i32 2
  %715 = load i8*, i8** %714, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %716 = bitcast i8* %715 to i8**
  %717 = getelementptr inbounds i8*, i8** %716, i64 %712
  %718 = load i8*, i8** %717, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %719 = load i64, i64* %join.total.2, align 8
  %720 = bitcast i8* %718 to i64*
  %721 = load i64, i64* %720, align 8
  %722 = add i64 %719, %721
  store i64 %722, i64* %join.total.2, align 8
  %723 = add i64 %712, 1
  store i64 %723, i64* %join.at.2, align 8
  br label %join.sum.2

join.copy.2:
  %724 = load i64, i64* %join.total.2, align 8
  %725 = icmp ugt i64 %724, 2147483647
  %726 = add i64 %724, 9
  %727 = select i1 %725, i64 4611686018427387904, i64 %726
  %728 = call i8* @nish_alloc_struct(i64 %727)
  %729 = bitcast i8* %728 to i64*
  store i64 %724, i64* %729, align 8
  %730 = getelementptr inbounds i8, i8* %728, i64 8
  store i8* %730, i8** %join.p.2, align 8
  store i64 0, i64* %join.at.2, align 8
  br label %join.copy.body.2

join.copy.body.2:
  %731 = load i64, i64* %join.at.2, align 8
  %732 = icmp ult i64 %731, %705
  br i1 %732, label %join.part.2, label %join.end.2

join.part.2:
  %733 = load i8*, i8** %join.p.2, align 8
  %734 = icmp eq i64 %731, 0
  %735 = select i1 %734, i64 0, i64 %707
  %736 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.35 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %733, i8* %736, i64 %735, i1 false)
  %737 = getelementptr inbounds i8, i8* %733, i64 %735
  %738 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %703, i64 0, i32 2
  %739 = load i8*, i8** %738, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %740 = bitcast i8* %739 to i8**
  %741 = getelementptr inbounds i8*, i8** %740, i64 %731
  %742 = load i8*, i8** %741, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %743 = bitcast i8* %742 to i64*
  %744 = load i64, i64* %743, align 8
  %745 = getelementptr inbounds i8, i8* %742, i64 8
  %746 = icmp eq i64 %744, 1
  br i1 %746, label %join.byte.2, label %join.bulk.2

join.byte.2:
  %747 = load i8, i8* %745, align 1
  store i8 %747, i8* %737, align 1
  br label %join.next.2

join.bulk.2:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %737, i8* %745, i64 %744, i1 false)
  br label %join.next.2

join.next.2:
  %748 = getelementptr inbounds i8, i8* %737, i64 %744
  store i8* %748, i8** %join.p.2, align 8
  %749 = add i64 %731, 1
  store i64 %749, i64* %join.at.2, align 8
  br label %join.copy.body.2

join.end.2:
  %750 = load i8*, i8** %join.p.2, align 8
  store i8 0, i8* %750, align 1
  %751 = call zeroext i1 @nish_str_eq(i8* %678, i8* %728)
  br label %land.end.1

land.end.1:
  %752 = phi i1 [ false, %cond.true.8 ], [ %751, %join.end.2 ]
  br label %cond.end.8

cond.false.8:
  %753 = load %struct.nish_array*, %struct.nish_array** %plain.addr, align 8
  %754 = icmp eq %struct.nish_array* %753, null
  br label %cond.end.8

cond.end.8:
  %755 = phi i1 [ %752, %land.end.1 ], [ %754, %cond.false.8 ]
  store i1 %755, i1* %same.addr, align 1
  %756 = load i1, i1* %same.addr, align 1
  br i1 %756, label %cond.true.9, label %cond.false.9

cond.true.9:
  br label %cond.end.9

cond.false.9:
  br label %cond.end.9

cond.end.9:
  %757 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), %cond.true.9 ], [ bitcast ({ i64, [8 x i8] }* @.str.54 to i8*), %cond.false.9 ]
  %758 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.55 to i8*), i8* %757)
  call void @nish_print(i8* %758)
  %759 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %760 = load i8*, i8** %759, align 8
  %761 = icmp eq i8* %760, %634
  br i1 %761, label %pass.rewind.1, label %pass.free.1

pass.rewind.1:
  %762 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %636, i64* %762, align 8
  br label %pass.done.1

pass.free.1:
  %763 = ptrtoint i8* %634 to i64
  %764 = add i64 %763, %636
  call void @nish_arena_release(i64 %764)
  br label %pass.done.1

pass.done.1:
  br label %forof.inc.1

forof.inc.1:
  %765 = load i64, i64* %forof.idx.1, align 8
  %766 = add i64 %765, 1
  store i64 %766, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.end.1:
  %767 = load i8*, i8** %dir.addr, align 8
  %768 = call i8* @nish_str_concat(i8* %767, i8* bitcast ({ i64, [12 x i8] }* @.str.34 to i8*))
  %769 = load i8*, i8** %dir.addr, align 8
  %770 = call i8* @nish_str_concat(i8* %769, i8* bitcast ({ i64, [4 x i8] }* @.str.29 to i8*))
  %771 = load i8*, i8** %nul.addr, align 8
  %772 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 3, i64* %772, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %773 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 3, i64* %773, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %774 = bitcast [3 x i8*]* %arr.data.2 to i8*
  %775 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %774, i8** %775, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %776 = bitcast i8* %774 to i8**
  %777 = getelementptr inbounds i8*, i8** %776, i64 0
  store i8* %768, i8** %777, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %778 = getelementptr inbounds i8*, i8** %776, i64 1
  store i8* %770, i8** %778, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %779 = getelementptr inbounds i8*, i8** %776, i64 2
  store i8* %771, i8** %779, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i64 0, i64* %forof.idx.2, align 8
  br label %forof.cond.2

forof.cond.2:
  %780 = load i64, i64* %forof.idx.2, align 8
  %781 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  %782 = load i64, i64* %781, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %783 = icmp ult i64 %780, %782
  br i1 %783, label %forof.body.2, label %forof.end.2

forof.body.2:
  %784 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  %785 = load i8*, i8** %784, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %786 = bitcast i8* %785 to i8**
  %787 = getelementptr inbounds i8*, i8** %786, i64 %780
  %788 = load i8*, i8** %787, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i8* %788, i8** %p.addr.2, align 8
  %789 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %790 = load i8*, i8** %789, align 8
  %791 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %792 = load i64, i64* %791, align 8
  %793 = load i8*, i8** %p.addr.2, align 8
  %794 = call i32 @nish_realpath_into(i8* %793, i8** %read.out.8)
  %795 = load i8*, i8** %read.out.8, align 8
  %796 = call i8* @nish_alloc_struct(i64 24)
  %797 = bitcast i8* %796 to %struct.nish_result.str.i32*
  %798 = icmp eq i32 %794, 0
  %799 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %797, i32 0, i32 0
  store i1 %798, i1* %799, align 1
  %800 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %797, i32 0, i32 1
  store i8* %795, i8** %800, align 8
  %801 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %797, i32 0, i32 2
  store i32 %794, i32* %801, align 4
  store %struct.nish_result.str.i32* %797, %struct.nish_result.str.i32** %bridged.addr.1, align 8
  %802 = load i8*, i8** %p.addr.2, align 8
  %803 = call i8* @nish_realpath(i8* %802)
  store i8* %803, i8** %plain.addr.1, align 8
  %804 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %bridged.addr.1, align 8
  %805 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %804, i32 0, i32 0
  %806 = load i1, i1* %805, align 1
  br i1 %806, label %cond.true.10, label %cond.false.10

cond.true.10:
  %807 = load i8*, i8** %plain.addr.1, align 8
  %808 = icmp ne i8* %807, null
  br i1 %808, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %809 = load i8*, i8** %plain.addr.1, align 8
  %810 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %bridged.addr.1, align 8
  %811 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %810, i32 0, i32 1
  %812 = load i8*, i8** %811, align 8
  %813 = call zeroext i1 @nish_str_eq(i8* %809, i8* %812)
  br label %land.end.2

land.end.2:
  %814 = phi i1 [ false, %cond.true.10 ], [ %813, %land.rhs.2 ]
  br label %cond.end.10

cond.false.10:
  %815 = load i8*, i8** %plain.addr.1, align 8
  %816 = icmp eq i8* %815, null
  br label %cond.end.10

cond.end.10:
  %817 = phi i1 [ %814, %land.end.2 ], [ %816, %cond.false.10 ]
  store i1 %817, i1* %same.addr.1, align 1
  %818 = load i1, i1* %same.addr.1, align 1
  br i1 %818, label %cond.true.11, label %cond.false.11

cond.true.11:
  br label %cond.end.11

cond.false.11:
  br label %cond.end.11

cond.end.11:
  %819 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), %cond.true.11 ], [ bitcast ({ i64, [8 x i8] }* @.str.54 to i8*), %cond.false.11 ]
  %820 = call i8* @nish_str_concat(i8* bitcast ({ i64, [16 x i8] }* @.str.56 to i8*), i8* %819)
  call void @nish_print(i8* %820)
  %821 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %822 = load i8*, i8** %821, align 8
  %823 = icmp eq i8* %822, %790
  br i1 %823, label %pass.rewind.2, label %pass.free.2

pass.rewind.2:
  %824 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %792, i64* %824, align 8
  br label %pass.done.2

pass.free.2:
  %825 = ptrtoint i8* %790 to i64
  %826 = add i64 %825, %792
  call void @nish_arena_release(i64 %826)
  br label %pass.done.2

pass.done.2:
  br label %forof.inc.2

forof.inc.2:
  %827 = load i64, i64* %forof.idx.2, align 8
  %828 = add i64 %827, 1
  store i64 %828, i64* %forof.idx.2, align 8
  br label %forof.cond.2

forof.end.2:
  %829 = load i8*, i8** %dir.addr, align 8
  %830 = call i8* @nish_str_concat(i8* %829, i8* bitcast ({ i64, [7 x i8] }* @.str.23 to i8*))
  %831 = call i32 @nish_unlink(i8* %830)
  %832 = icmp slt i32 %831, 0
  %833 = sub i32 0, %831
  %834 = select i1 %832, i32 %833, i32 0
  %835 = icmp eq i32 %834, 0
  %836 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.23, i32 0, i32 0
  store i1 %835, i1* %836, align 1
  %837 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.23, i32 0, i32 1
  store i32 %834, i32* %837, align 4
  %838 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.23, i32 0, i32 0
  %839 = load i1, i1* %838, align 1
  %840 = insertvalue { i1, i32, i32 } undef, i1 %839, 0
  %841 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.23, i32 0, i32 1
  %842 = load i32, i32* %841, align 4
  %843 = insertvalue { i1, i32, i32 } %840, i32 %842, 2
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.57 to i8*), { i1, i32, i32 } %843)
  %844 = load i8*, i8** %dir.addr, align 8
  %845 = call i8* @nish_str_concat(i8* %844, i8* bitcast ({ i64, [7 x i8] }* @.str.23 to i8*))
  %846 = call i32 @nish_unlink(i8* %845)
  %847 = icmp slt i32 %846, 0
  %848 = sub i32 0, %846
  %849 = select i1 %847, i32 %848, i32 0
  %850 = icmp eq i32 %849, 0
  %851 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.24, i32 0, i32 0
  store i1 %850, i1* %851, align 1
  %852 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.24, i32 0, i32 1
  store i32 %849, i32* %852, align 4
  %853 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.24, i32 0, i32 0
  %854 = load i1, i1* %853, align 1
  %855 = insertvalue { i1, i32, i32 } undef, i1 %854, 0
  %856 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.24, i32 0, i32 1
  %857 = load i32, i32* %856, align 4
  %858 = insertvalue { i1, i32, i32 } %855, i32 %857, 2
  call void @show(i8* bitcast ({ i64, [13 x i8] }* @.str.58 to i8*), { i1, i32, i32 } %858)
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
