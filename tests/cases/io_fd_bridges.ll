%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.i32.i32 = type { i1, i32, i32 }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_result.i64.i32 = type { i1, i64, i32 }
%struct.nish_result.f64.i32 = type { i1, double, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c": ok\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c": err \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"twin \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"same\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"differs\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"build/test/io_fd_bridges.d\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"rm\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"-rf\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"build/test\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"/a.txt\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"hello, file\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"open: err \00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"open: \00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a descriptor\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"negative\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"/no.txt\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"open missing\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"open a directory\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"open with a NUL\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"size: \00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"size: err \00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"read: \22\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\22\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"read: err \00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"read at the end: \22\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"read at the end: err \00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"read before the start\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"close\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"close again\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"size closed\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"read closed\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"open\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"size\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"read\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"lstat: \00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"lstat: err \00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"lstat missing\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"/x\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"lstat through a file\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"lstat with a NUL\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"lstat\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"mtime: \00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"mtime: err \00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"mtime missing\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"mtime with a NUL\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"mtime\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_mkdir_status(i8* noundef nonnull readonly align 8 nocapture) #2
declare noundef i32 @nish_spawn(%struct.nish_array* noundef nonnull align 8) #0
declare noundef i32 @nish_file_open(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_file_read_at(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef, i64 noundef, i64 noundef) #0
declare noundef i64 @nish_file_size(i32 noundef) #0
declare noundef i32 @nish_file_close(i32 noundef) #0
declare noundef i32 @nish_stat_mtime_into(i8* noundef nonnull readonly align 8 nocapture, double* noundef nonnull nocapture writeonly) #2
declare noundef i32 @nish_lstat_owner_mode_into(i8* noundef nonnull readonly align 8 nocapture, i64* noundef nonnull nocapture writeonly) #2

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #3 {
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

define internal void @err(i8* noundef nonnull noalias readonly align 8 nocapture %what, i1 noundef zeroext %ok, i32 noundef %e) #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  br i1 %ok, label %cond.true, label %cond.false

cond.true:
  %0 = call i8* @nish_str_concat(i8* %what, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*))
  br label %cond.end

cond.false:
  %1 = call i8* @nish_str_concat(i8* %what, i8* bitcast ({ i64, [7 x i8] }* @.str.1 to i8*))
  %2 = call i8* @nish_str_from_i32(i32 %e)
  %3 = call i8* @nish_str_concat(i8* %1, i8* %2)
  br label %cond.end

cond.end:
  %4 = phi i8* [ %0, %cond.true ], [ %3, %cond.false ]
  call void @nish_print(i8* %4)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @same(i8* noundef nonnull noalias readonly align 8 nocapture %what, i1 noundef zeroext %ok) #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*), i8* %what)
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [3 x i8] }* @.str.3 to i8*))
  br i1 %ok, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %2 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), %cond.true ], [ bitcast ({ i64, [8 x i8] }* @.str.5 to i8*), %cond.false ]
  %3 = call i8* @nish_str_concat(i8* %1, i8* %2)
  call void @nish_print(i8* %3)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.i32* @readAt(i32 noundef %fd, i64 noundef %pos) #0 {
entry:
  %buf.addr = alloca %struct.nish_array*, align 8
  %r.addr = alloca %struct.nish_result.i32.i32*, align 8
  %n.addr = alloca i32, align 4
  %end.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 8, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 8, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memset.p0i8.i64(i8* align 8 %4, i8 0, i64 8, i1 false), !alias.scope !4, !noalias !3
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* %4, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %1, %struct.nish_array** %buf.addr, align 8
  %6 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %7 = call i32 @nish_file_read_at(i32 %fd, %struct.nish_array* %6, i64 2, i64 5, i64 %pos)
  %8 = call i8* @nish_alloc_struct(i64 12)
  %9 = bitcast i8* %8 to %struct.nish_result.i32.i32*
  %10 = icmp sge i32 %7, 0
  %11 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %9, i32 0, i32 0
  store i1 %10, i1* %11, align 1
  %12 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %9, i32 0, i32 1
  store i32 %7, i32* %12, align 4
  %13 = sub i32 0, %7
  %14 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %9, i32 0, i32 2
  store i32 %13, i32* %14, align 4
  store %struct.nish_result.i32.i32* %9, %struct.nish_result.i32.i32** %r.addr, align 8
  %15 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %16 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %15, i32 0, i32 0
  %17 = load i1, i1* %16, align 1
  %18 = xor i1 %17, true
  br i1 %18, label %if.then, label %if.end

if.then:
  %19 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %20 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %19, i32 0, i32 2
  %21 = load i32, i32* %20, align 4
  %22 = call i8* @nish_alloc_struct(i64 24)
  %23 = bitcast i8* %22 to %struct.nish_result.str.i32*
  %24 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %23, i32 0, i32 0
  store i1 false, i1* %24, align 1
  %25 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %23, i32 0, i32 2
  store i32 %21, i32* %25, align 4
  ret %struct.nish_result.str.i32* %23

if.end:
  %26 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %27 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %26, i32 0, i32 1
  %28 = load i32, i32* %27, align 4
  store i32 %28, i32* %n.addr, align 4
  %29 = load i32, i32* %n.addr, align 4
  %30 = icmp slt i32 %29, 0
  br i1 %30, label %lor.end, label %lor.rhs

lor.rhs:
  %31 = load i32, i32* %n.addr, align 4
  %32 = icmp sgt i32 %31, 5
  br label %lor.end

lor.end:
  %33 = phi i1 [ true, %if.end ], [ %32, %lor.rhs ]
  br i1 %33, label %if.then.1, label %if.end.1

if.then.1:
  %34 = call i8* @nish_alloc_struct(i64 24)
  %35 = bitcast i8* %34 to %struct.nish_result.str.i32*
  %36 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %35, i32 0, i32 0
  store i1 false, i1* %36, align 1
  %37 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %35, i32 0, i32 2
  store i32 -1, i32* %37, align 4
  ret %struct.nish_result.str.i32* %35

if.end.1:
  %38 = load i32, i32* %n.addr, align 4
  %39 = add nsw i32 2, %38
  store i32 %39, i32* %end.addr, align 4
  %40 = load i32, i32* %end.addr, align 4
  %41 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %41, i64 0, i32 0
  %43 = load i64, i64* %42, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %44 = trunc i64 %43 to i32
  %45 = icmp sgt i32 %40, %44
  br i1 %45, label %if.then.2, label %if.end.2

if.then.2:
  %46 = call i8* @nish_alloc_struct(i64 24)
  %47 = bitcast i8* %46 to %struct.nish_result.str.i32*
  %48 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %47, i32 0, i32 0
  store i1 false, i1* %48, align 1
  %49 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %47, i32 0, i32 2
  store i32 -1, i32* %49, align 4
  ret %struct.nish_result.str.i32* %47

if.end.2:
  %50 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %51 = load i32, i32* %end.addr, align 4
  %52 = sext i32 %51 to i64
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 2
  %54 = load i8*, i8** %53, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %55 = getelementptr inbounds i8, i8* %54, i64 2
  %56 = sub i64 %52, 2
  %57 = call i8* @nish_str_new(i8* %55, i64 %56)
  %58 = call i8* @nish_alloc_struct(i64 24)
  %59 = bitcast i8* %58 to %struct.nish_result.str.i32*
  %60 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %59, i32 0, i32 0
  store i1 true, i1* %60, align 1
  %61 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %59, i32 0, i32 1
  store i8* %57, i8** %61, align 8
  ret %struct.nish_result.str.i32* %59
}

define noundef i32 @nish_main() #0 {
entry:
  %dir.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %file.addr = alloca i8*, align 8
  %nish_result.void.i32.obj.3 = alloca %struct.nish_result.void.i32, align 8
  %opened.addr = alloca %struct.nish_result.i32.i32*, align 8
  %fd.addr = alloca i32, align 4
  %missing.addr = alloca %struct.nish_result.i32.i32*, align 8
  %isDir.addr = alloca %struct.nish_result.i32.i32*, align 8
  %nul.addr = alloca %struct.nish_result.i32.i32*, align 8
  %chr = alloca i8, align 1
  %size.addr = alloca %struct.nish_result.i64.i32*, align 8
  %read.addr = alloca %struct.nish_result.str.i32*, align 8
  %end.addr = alloca %struct.nish_result.str.i32*, align 8
  %before.addr = alloca %struct.nish_result.str.i32*, align 8
  %closed.addr = alloca %struct.nish_result.void.i32*, align 8
  %nish_result.void.i32.obj.4 = alloca %struct.nish_result.void.i32, align 8
  %again.addr = alloca %struct.nish_result.void.i32*, align 8
  %nish_result.void.i32.obj.5 = alloca %struct.nish_result.void.i32, align 8
  %sizeClosed.addr = alloca %struct.nish_result.i64.i32*, align 8
  %readClosed.addr = alloca %struct.nish_result.str.i32*, align 8
  %openTwin.addr = alloca %struct.nish_result.i32.i32*, align 8
  %openReal.addr = alloca %struct.nish_result.i32.i32*, align 8
  %sizeTwin.addr = alloca %struct.nish_result.i64.i32*, align 8
  %sizeReal.addr = alloca %struct.nish_result.i64.i32*, align 8
  %window.addr = alloca %struct.nish_array*, align 8
  %readTwin.addr = alloca %struct.nish_result.i32.i32*, align 8
  %readReal.addr = alloca %struct.nish_result.i32.i32*, align 8
  %closeTwin.addr = alloca %struct.nish_result.void.i32*, align 8
  %nish_result.void.i32.obj.6 = alloca %struct.nish_result.void.i32, align 8
  %closeReal.addr = alloca %struct.nish_result.void.i32*, align 8
  %nish_result.void.i32.obj.7 = alloca %struct.nish_result.void.i32, align 8
  %om.addr = alloca %struct.nish_result.i64.i32*, align 8
  %stat.out = alloca i64, align 8
  %stat.out.1 = alloca i64, align 8
  %omGone.addr = alloca %struct.nish_result.i64.i32*, align 8
  %stat.out.2 = alloca i64, align 8
  %omNotDir.addr = alloca %struct.nish_result.i64.i32*, align 8
  %stat.out.3 = alloca i64, align 8
  %omNul.addr = alloca %struct.nish_result.i64.i32*, align 8
  %stat.out.4 = alloca i64, align 8
  %chr.1 = alloca i8, align 1
  %omReal.addr = alloca %struct.nish_result.i64.i32*, align 8
  %stat.out.5 = alloca i64, align 8
  %mt.addr = alloca %struct.nish_result.f64.i32*, align 8
  %stat.out.6 = alloca double, align 8
  %stat.out.7 = alloca double, align 8
  %mtGone.addr = alloca %struct.nish_result.f64.i32*, align 8
  %stat.out.8 = alloca double, align 8
  %mtNul.addr = alloca %struct.nish_result.f64.i32*, align 8
  %stat.out.9 = alloca double, align 8
  %chr.2 = alloca i8, align 1
  %mtReal.addr = alloca %struct.nish_result.f64.i32*, align 8
  %stat.out.10 = alloca double, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [27 x i8] }* @.str.6 to i8*), i8** %dir.addr, align 8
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
  store i8* bitcast ({ i64, [3 x i8] }* @.str.7 to i8*), i8** %8, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %9 = getelementptr inbounds i8*, i8** %7, i64 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.8 to i8*), i8** %9, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %10 = getelementptr inbounds i8*, i8** %7, i64 2
  store i8* %0, i8** %10, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %11 = call i32 @nish_spawn(%struct.nish_array* %2)
  %12 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [6 x i8] }* @.str.9 to i8*))
  %13 = icmp eq i32 %12, 0
  %14 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %13, i1* %14, align 1
  %15 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %12, i32* %15, align 4
  %16 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %17 = load i1, i1* %16, align 1
  %18 = call i1 @llvm.expect.i1(i1 %17, i1 true)
  %19 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [11 x i8] }* @.str.10 to i8*))
  %20 = icmp eq i32 %19, 0
  %21 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %20, i1* %21, align 1
  %22 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %19, i32* %22, align 4
  %23 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %24 = load i1, i1* %23, align 1
  %25 = call i1 @llvm.expect.i1(i1 %24, i1 true)
  %26 = load i8*, i8** %dir.addr, align 8
  %27 = call i32 @nish_mkdir_status(i8* %26)
  %28 = icmp eq i32 %27, 0
  %29 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %28, i1* %29, align 1
  %30 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %27, i32* %30, align 4
  %31 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %32 = load i1, i1* %31, align 1
  %33 = call i1 @llvm.expect.i1(i1 %32, i1 true)
  %34 = load i8*, i8** %dir.addr, align 8
  %35 = call i8* @nish_str_concat(i8* %34, i8* bitcast ({ i64, [7 x i8] }* @.str.11 to i8*))
  store i8* %35, i8** %file.addr, align 8
  %36 = load i8*, i8** %file.addr, align 8
  %37 = call i32 @nish_write_file(i8* %36, i8* bitcast ({ i64, [12 x i8] }* @.str.12 to i8*))
  %38 = icmp eq i32 %37, 0
  %39 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %38, i1* %39, align 1
  %40 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %37, i32* %40, align 4
  %41 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  %42 = load i1, i1* %41, align 1
  %43 = xor i1 %42, true
  %44 = call i1 @llvm.expect.i1(i1 %43, i1 false)
  br i1 %44, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %45 = load i8*, i8** %file.addr, align 8
  %46 = call i32 @nish_file_open(i8* %45)
  %47 = call i8* @nish_alloc_struct(i64 12)
  %48 = bitcast i8* %47 to %struct.nish_result.i32.i32*
  %49 = icmp sge i32 %46, 0
  %50 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %48, i32 0, i32 0
  store i1 %49, i1* %50, align 1
  %51 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %48, i32 0, i32 1
  store i32 %46, i32* %51, align 4
  %52 = sub i32 0, %46
  %53 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %48, i32 0, i32 2
  store i32 %52, i32* %53, align 4
  store %struct.nish_result.i32.i32* %48, %struct.nish_result.i32.i32** %opened.addr, align 8
  %54 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %55 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %54, i32 0, i32 0
  %56 = load i1, i1* %55, align 1
  %57 = xor i1 %56, true
  br i1 %57, label %if.then.1, label %if.end.1

if.then.1:
  %58 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %59 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %58, i32 0, i32 2
  %60 = load i32, i32* %59, align 4
  %61 = call i8* @nish_str_from_i32(i32 %60)
  %62 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.13 to i8*), i8* %61)
  call void @nish_print(i8* %62)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %63 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %64 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %63, i32 0, i32 1
  %65 = load i32, i32* %64, align 4
  store i32 %65, i32* %fd.addr, align 4
  %66 = load i32, i32* %fd.addr, align 4
  %67 = icmp sge i32 %66, 0
  br i1 %67, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %68 = phi i8* [ bitcast ({ i64, [13 x i8] }* @.str.15 to i8*), %cond.true ], [ bitcast ({ i64, [9 x i8] }* @.str.16 to i8*), %cond.false ]
  %69 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*), i8* %68)
  call void @nish_print(i8* %69)
  %70 = load i8*, i8** %dir.addr, align 8
  %71 = call i8* @nish_str_concat(i8* %70, i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*))
  %72 = call i32 @nish_file_open(i8* %71)
  %73 = call i8* @nish_alloc_struct(i64 12)
  %74 = bitcast i8* %73 to %struct.nish_result.i32.i32*
  %75 = icmp sge i32 %72, 0
  %76 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %74, i32 0, i32 0
  store i1 %75, i1* %76, align 1
  %77 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %74, i32 0, i32 1
  store i32 %72, i32* %77, align 4
  %78 = sub i32 0, %72
  %79 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %74, i32 0, i32 2
  store i32 %78, i32* %79, align 4
  store %struct.nish_result.i32.i32* %74, %struct.nish_result.i32.i32** %missing.addr, align 8
  %80 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %81 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %80, i32 0, i32 0
  %82 = load i1, i1* %81, align 1
  %83 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %84 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %83, i32 0, i32 0
  %85 = load i1, i1* %84, align 1
  br i1 %85, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  %86 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %87 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %86, i32 0, i32 2
  %88 = load i32, i32* %87, align 4
  br label %cond.end.1

cond.end.1:
  %89 = phi i32 [ 0, %cond.true.1 ], [ %88, %cond.false.1 ]
  call void @err(i8* bitcast ({ i64, [13 x i8] }* @.str.18 to i8*), i1 %82, i32 %89)
  %90 = load i8*, i8** %dir.addr, align 8
  %91 = call i32 @nish_file_open(i8* %90)
  %92 = call i8* @nish_alloc_struct(i64 12)
  %93 = bitcast i8* %92 to %struct.nish_result.i32.i32*
  %94 = icmp sge i32 %91, 0
  %95 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %93, i32 0, i32 0
  store i1 %94, i1* %95, align 1
  %96 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %93, i32 0, i32 1
  store i32 %91, i32* %96, align 4
  %97 = sub i32 0, %91
  %98 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %93, i32 0, i32 2
  store i32 %97, i32* %98, align 4
  store %struct.nish_result.i32.i32* %93, %struct.nish_result.i32.i32** %isDir.addr, align 8
  %99 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %isDir.addr, align 8
  %100 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %99, i32 0, i32 0
  %101 = load i1, i1* %100, align 1
  %102 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %isDir.addr, align 8
  %103 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %102, i32 0, i32 0
  %104 = load i1, i1* %103, align 1
  br i1 %104, label %cond.true.2, label %cond.false.2

cond.true.2:
  br label %cond.end.2

cond.false.2:
  %105 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %isDir.addr, align 8
  %106 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %105, i32 0, i32 2
  %107 = load i32, i32* %106, align 4
  br label %cond.end.2

cond.end.2:
  %108 = phi i32 [ 0, %cond.true.2 ], [ %107, %cond.false.2 ]
  call void @err(i8* bitcast ({ i64, [17 x i8] }* @.str.19 to i8*), i1 %101, i32 %108)
  %109 = load i8*, i8** %file.addr, align 8
  %110 = trunc i64 0 to i8
  store i8 %110, i8* %chr, align 1
  %111 = call i8* @nish_str_new(i8* %chr, i64 1)
  %112 = call i8* @nish_str_concat(i8* %109, i8* %111)
  %113 = call i8* @nish_str_concat(i8* %112, i8* bitcast ({ i64, [2 x i8] }* @.str.20 to i8*))
  %114 = call i32 @nish_file_open(i8* %113)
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
  store %struct.nish_result.i32.i32* %116, %struct.nish_result.i32.i32** %nul.addr, align 8
  %122 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %nul.addr, align 8
  %123 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %122, i32 0, i32 0
  %124 = load i1, i1* %123, align 1
  %125 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %nul.addr, align 8
  %126 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %125, i32 0, i32 0
  %127 = load i1, i1* %126, align 1
  br i1 %127, label %cond.true.3, label %cond.false.3

cond.true.3:
  br label %cond.end.3

cond.false.3:
  %128 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %nul.addr, align 8
  %129 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %128, i32 0, i32 2
  %130 = load i32, i32* %129, align 4
  br label %cond.end.3

cond.end.3:
  %131 = phi i32 [ 0, %cond.true.3 ], [ %130, %cond.false.3 ]
  call void @err(i8* bitcast ({ i64, [16 x i8] }* @.str.21 to i8*), i1 %124, i32 %131)
  %132 = load i32, i32* %fd.addr, align 4
  %133 = call i64 @nish_file_size(i32 %132)
  %134 = icmp slt i64 %133, 0
  %135 = sub i64 0, %133
  %136 = trunc i64 %135 to i32
  %137 = select i1 %134, i32 %136, i32 0
  %138 = call i8* @nish_alloc_struct(i64 24)
  %139 = bitcast i8* %138 to %struct.nish_result.i64.i32*
  %140 = icmp eq i32 %137, 0
  %141 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %139, i32 0, i32 0
  store i1 %140, i1* %141, align 1
  %142 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %139, i32 0, i32 1
  store i64 %133, i64* %142, align 8
  %143 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %139, i32 0, i32 2
  store i32 %137, i32* %143, align 4
  store %struct.nish_result.i64.i32* %139, %struct.nish_result.i64.i32** %size.addr, align 8
  %144 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %145 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %144, i32 0, i32 0
  %146 = load i1, i1* %145, align 1
  br i1 %146, label %cond.true.4, label %cond.false.4

cond.true.4:
  %147 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %148 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %147, i32 0, i32 1
  %149 = load i64, i64* %148, align 8
  %150 = sext i32 11 to i64
  %151 = icmp eq i64 %149, %150
  %152 = select i1 %151, i8* bitcast ({ i64, [5 x i8] }* @.str.23 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.24 to i8*)
  %153 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.22 to i8*), i8* %152)
  br label %cond.end.4

cond.false.4:
  %154 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %155 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %154, i32 0, i32 2
  %156 = load i32, i32* %155, align 4
  %157 = call i8* @nish_str_from_i32(i32 %156)
  %158 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.25 to i8*), i8* %157)
  br label %cond.end.4

cond.end.4:
  %159 = phi i8* [ %153, %cond.true.4 ], [ %158, %cond.false.4 ]
  call void @nish_print(i8* %159)
  %160 = load i32, i32* %fd.addr, align 4
  %161 = sext i32 6 to i64
  %162 = call %struct.nish_result.str.i32* @readAt(i32 %160, i64 %161)
  store %struct.nish_result.str.i32* %162, %struct.nish_result.str.i32** %read.addr, align 8
  %163 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %164 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %163, i32 0, i32 0
  %165 = load i1, i1* %164, align 1
  br i1 %165, label %cond.true.5, label %cond.false.5

cond.true.5:
  %166 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %167 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %166, i32 0, i32 1
  %168 = load i8*, i8** %167, align 8
  %169 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.26 to i8*), i8* %168)
  %170 = call i8* @nish_str_concat(i8* %169, i8* bitcast ({ i64, [2 x i8] }* @.str.27 to i8*))
  br label %cond.end.5

cond.false.5:
  %171 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %172 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %171, i32 0, i32 2
  %173 = load i32, i32* %172, align 4
  %174 = call i8* @nish_str_from_i32(i32 %173)
  %175 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.28 to i8*), i8* %174)
  br label %cond.end.5

cond.end.5:
  %176 = phi i8* [ %170, %cond.true.5 ], [ %175, %cond.false.5 ]
  call void @nish_print(i8* %176)
  %177 = load i32, i32* %fd.addr, align 4
  %178 = sext i32 11 to i64
  %179 = call %struct.nish_result.str.i32* @readAt(i32 %177, i64 %178)
  store %struct.nish_result.str.i32* %179, %struct.nish_result.str.i32** %end.addr, align 8
  %180 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %end.addr, align 8
  %181 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %180, i32 0, i32 0
  %182 = load i1, i1* %181, align 1
  br i1 %182, label %cond.true.6, label %cond.false.6

cond.true.6:
  %183 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %end.addr, align 8
  %184 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %183, i32 0, i32 1
  %185 = load i8*, i8** %184, align 8
  %186 = call i8* @nish_str_concat(i8* bitcast ({ i64, [19 x i8] }* @.str.29 to i8*), i8* %185)
  %187 = call i8* @nish_str_concat(i8* %186, i8* bitcast ({ i64, [2 x i8] }* @.str.27 to i8*))
  br label %cond.end.6

cond.false.6:
  %188 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %end.addr, align 8
  %189 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %188, i32 0, i32 2
  %190 = load i32, i32* %189, align 4
  %191 = call i8* @nish_str_from_i32(i32 %190)
  %192 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.30 to i8*), i8* %191)
  br label %cond.end.6

cond.end.6:
  %193 = phi i8* [ %187, %cond.true.6 ], [ %192, %cond.false.6 ]
  call void @nish_print(i8* %193)
  %194 = load i32, i32* %fd.addr, align 4
  %195 = sext i32 -1 to i64
  %196 = call %struct.nish_result.str.i32* @readAt(i32 %194, i64 %195)
  store %struct.nish_result.str.i32* %196, %struct.nish_result.str.i32** %before.addr, align 8
  %197 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %before.addr, align 8
  %198 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %197, i32 0, i32 0
  %199 = load i1, i1* %198, align 1
  %200 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %before.addr, align 8
  %201 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %200, i32 0, i32 0
  %202 = load i1, i1* %201, align 1
  br i1 %202, label %cond.true.7, label %cond.false.7

cond.true.7:
  br label %cond.end.7

cond.false.7:
  %203 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %before.addr, align 8
  %204 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %203, i32 0, i32 2
  %205 = load i32, i32* %204, align 4
  br label %cond.end.7

cond.end.7:
  %206 = phi i32 [ 0, %cond.true.7 ], [ %205, %cond.false.7 ]
  call void @err(i8* bitcast ({ i64, [22 x i8] }* @.str.31 to i8*), i1 %199, i32 %206)
  %207 = load i32, i32* %fd.addr, align 4
  %208 = call i32 @nish_file_close(i32 %207)
  %209 = icmp slt i32 %208, 0
  %210 = sub i32 0, %208
  %211 = select i1 %209, i32 %210, i32 0
  %212 = icmp eq i32 %211, 0
  %213 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  store i1 %212, i1* %213, align 1
  %214 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  store i32 %211, i32* %214, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, %struct.nish_result.void.i32** %closed.addr, align 8
  %215 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %216 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %215, i32 0, i32 0
  %217 = load i1, i1* %216, align 1
  %218 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %219 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %218, i32 0, i32 0
  %220 = load i1, i1* %219, align 1
  br i1 %220, label %cond.true.8, label %cond.false.8

cond.true.8:
  br label %cond.end.8

cond.false.8:
  %221 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %222 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %221, i32 0, i32 1
  %223 = load i32, i32* %222, align 4
  br label %cond.end.8

cond.end.8:
  %224 = phi i32 [ 0, %cond.true.8 ], [ %223, %cond.false.8 ]
  call void @err(i8* bitcast ({ i64, [6 x i8] }* @.str.32 to i8*), i1 %217, i32 %224)
  %225 = load i32, i32* %fd.addr, align 4
  %226 = call i32 @nish_file_close(i32 %225)
  %227 = icmp slt i32 %226, 0
  %228 = sub i32 0, %226
  %229 = select i1 %227, i32 %228, i32 0
  %230 = icmp eq i32 %229, 0
  %231 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  store i1 %230, i1* %231, align 1
  %232 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  store i32 %229, i32* %232, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, %struct.nish_result.void.i32** %again.addr, align 8
  %233 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %234 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %233, i32 0, i32 0
  %235 = load i1, i1* %234, align 1
  %236 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %237 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %236, i32 0, i32 0
  %238 = load i1, i1* %237, align 1
  br i1 %238, label %cond.true.9, label %cond.false.9

cond.true.9:
  br label %cond.end.9

cond.false.9:
  %239 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %240 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %239, i32 0, i32 1
  %241 = load i32, i32* %240, align 4
  br label %cond.end.9

cond.end.9:
  %242 = phi i32 [ 0, %cond.true.9 ], [ %241, %cond.false.9 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.33 to i8*), i1 %235, i32 %242)
  %243 = load i32, i32* %fd.addr, align 4
  %244 = call i64 @nish_file_size(i32 %243)
  %245 = icmp slt i64 %244, 0
  %246 = sub i64 0, %244
  %247 = trunc i64 %246 to i32
  %248 = select i1 %245, i32 %247, i32 0
  %249 = call i8* @nish_alloc_struct(i64 24)
  %250 = bitcast i8* %249 to %struct.nish_result.i64.i32*
  %251 = icmp eq i32 %248, 0
  %252 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %250, i32 0, i32 0
  store i1 %251, i1* %252, align 1
  %253 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %250, i32 0, i32 1
  store i64 %244, i64* %253, align 8
  %254 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %250, i32 0, i32 2
  store i32 %248, i32* %254, align 4
  store %struct.nish_result.i64.i32* %250, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %255 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %256 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %255, i32 0, i32 0
  %257 = load i1, i1* %256, align 1
  %258 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %259 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %258, i32 0, i32 0
  %260 = load i1, i1* %259, align 1
  br i1 %260, label %cond.true.10, label %cond.false.10

cond.true.10:
  br label %cond.end.10

cond.false.10:
  %261 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %262 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %261, i32 0, i32 2
  %263 = load i32, i32* %262, align 4
  br label %cond.end.10

cond.end.10:
  %264 = phi i32 [ 0, %cond.true.10 ], [ %263, %cond.false.10 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.34 to i8*), i1 %257, i32 %264)
  %265 = load i32, i32* %fd.addr, align 4
  %266 = sext i32 0 to i64
  %267 = call %struct.nish_result.str.i32* @readAt(i32 %265, i64 %266)
  store %struct.nish_result.str.i32* %267, %struct.nish_result.str.i32** %readClosed.addr, align 8
  %268 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %readClosed.addr, align 8
  %269 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %268, i32 0, i32 0
  %270 = load i1, i1* %269, align 1
  %271 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %readClosed.addr, align 8
  %272 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %271, i32 0, i32 0
  %273 = load i1, i1* %272, align 1
  br i1 %273, label %cond.true.11, label %cond.false.11

cond.true.11:
  br label %cond.end.11

cond.false.11:
  %274 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %readClosed.addr, align 8
  %275 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %274, i32 0, i32 2
  %276 = load i32, i32* %275, align 4
  br label %cond.end.11

cond.end.11:
  %277 = phi i32 [ 0, %cond.true.11 ], [ %276, %cond.false.11 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.35 to i8*), i1 %270, i32 %277)
  %278 = load i8*, i8** %dir.addr, align 8
  %279 = call i8* @nish_str_concat(i8* %278, i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*))
  %280 = call i32 @nish_file_open(i8* %279)
  %281 = call i8* @nish_alloc_struct(i64 12)
  %282 = bitcast i8* %281 to %struct.nish_result.i32.i32*
  %283 = icmp sge i32 %280, 0
  %284 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %282, i32 0, i32 0
  store i1 %283, i1* %284, align 1
  %285 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %282, i32 0, i32 1
  store i32 %280, i32* %285, align 4
  %286 = sub i32 0, %280
  %287 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %282, i32 0, i32 2
  store i32 %286, i32* %287, align 4
  store %struct.nish_result.i32.i32* %282, %struct.nish_result.i32.i32** %openTwin.addr, align 8
  %288 = load i8*, i8** %dir.addr, align 8
  %289 = call i8* @nish_str_concat(i8* %288, i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*))
  %290 = call i32 @nish_file_open(i8* %289)
  %291 = call i8* @nish_alloc_struct(i64 12)
  %292 = bitcast i8* %291 to %struct.nish_result.i32.i32*
  %293 = icmp sge i32 %290, 0
  %294 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %292, i32 0, i32 0
  store i1 %293, i1* %294, align 1
  %295 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %292, i32 0, i32 1
  store i32 %290, i32* %295, align 4
  %296 = sub i32 0, %290
  %297 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %292, i32 0, i32 2
  store i32 %296, i32* %297, align 4
  store %struct.nish_result.i32.i32* %292, %struct.nish_result.i32.i32** %openReal.addr, align 8
  %298 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %openTwin.addr, align 8
  %299 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %298, i32 0, i32 0
  %300 = load i1, i1* %299, align 1
  %301 = xor i1 %300, true
  %302 = call i1 @llvm.expect.i1(i1 %301, i1 false)
  br i1 %302, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %303 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %openReal.addr, align 8
  %304 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %303, i32 0, i32 0
  %305 = load i1, i1* %304, align 1
  %306 = xor i1 %305, true
  %307 = call i1 @llvm.expect.i1(i1 %306, i1 false)
  br label %land.end.1

land.end.1:
  %308 = phi i1 [ false, %cond.end.11 ], [ %307, %land.rhs.1 ]
  br i1 %308, label %land.rhs, label %land.end

land.rhs:
  %309 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %openReal.addr, align 8
  %310 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %309, i32 0, i32 2
  %311 = load i32, i32* %310, align 4
  %312 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %openTwin.addr, align 8
  %313 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %312, i32 0, i32 2
  %314 = load i32, i32* %313, align 4
  %315 = icmp eq i32 %311, %314
  br label %land.end

land.end:
  %316 = phi i1 [ false, %land.end.1 ], [ %315, %land.rhs ]
  call void @same(i8* bitcast ({ i64, [5 x i8] }* @.str.36 to i8*), i1 %316)
  %317 = load i32, i32* %fd.addr, align 4
  %318 = call i64 @nish_file_size(i32 %317)
  %319 = icmp slt i64 %318, 0
  %320 = sub i64 0, %318
  %321 = trunc i64 %320 to i32
  %322 = select i1 %319, i32 %321, i32 0
  %323 = call i8* @nish_alloc_struct(i64 24)
  %324 = bitcast i8* %323 to %struct.nish_result.i64.i32*
  %325 = icmp eq i32 %322, 0
  %326 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %324, i32 0, i32 0
  store i1 %325, i1* %326, align 1
  %327 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %324, i32 0, i32 1
  store i64 %318, i64* %327, align 8
  %328 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %324, i32 0, i32 2
  store i32 %322, i32* %328, align 4
  store %struct.nish_result.i64.i32* %324, %struct.nish_result.i64.i32** %sizeTwin.addr, align 8
  %329 = load i32, i32* %fd.addr, align 4
  %330 = call i64 @nish_file_size(i32 %329)
  %331 = icmp slt i64 %330, 0
  %332 = sub i64 0, %330
  %333 = trunc i64 %332 to i32
  %334 = select i1 %331, i32 %333, i32 0
  %335 = call i8* @nish_alloc_struct(i64 24)
  %336 = bitcast i8* %335 to %struct.nish_result.i64.i32*
  %337 = icmp eq i32 %334, 0
  %338 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %336, i32 0, i32 0
  store i1 %337, i1* %338, align 1
  %339 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %336, i32 0, i32 1
  store i64 %330, i64* %339, align 8
  %340 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %336, i32 0, i32 2
  store i32 %334, i32* %340, align 4
  store %struct.nish_result.i64.i32* %336, %struct.nish_result.i64.i32** %sizeReal.addr, align 8
  %341 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeTwin.addr, align 8
  %342 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %341, i32 0, i32 0
  %343 = load i1, i1* %342, align 1
  %344 = xor i1 %343, true
  %345 = call i1 @llvm.expect.i1(i1 %344, i1 false)
  br i1 %345, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %346 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeReal.addr, align 8
  %347 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %346, i32 0, i32 0
  %348 = load i1, i1* %347, align 1
  %349 = xor i1 %348, true
  %350 = call i1 @llvm.expect.i1(i1 %349, i1 false)
  br label %land.end.3

land.end.3:
  %351 = phi i1 [ false, %land.end ], [ %350, %land.rhs.3 ]
  br i1 %351, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %352 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeReal.addr, align 8
  %353 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %352, i32 0, i32 2
  %354 = load i32, i32* %353, align 4
  %355 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeTwin.addr, align 8
  %356 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %355, i32 0, i32 2
  %357 = load i32, i32* %356, align 4
  %358 = icmp eq i32 %354, %357
  br label %land.end.2

land.end.2:
  %359 = phi i1 [ false, %land.end.3 ], [ %358, %land.rhs.2 ]
  call void @same(i8* bitcast ({ i64, [5 x i8] }* @.str.37 to i8*), i1 %359)
  %360 = call i8* @nish_alloc_struct(i64 24)
  %361 = bitcast i8* %360 to %struct.nish_array*
  %362 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %361, i64 0, i32 0
  store i64 8, i64* %362, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %363 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %361, i64 0, i32 1
  store i64 8, i64* %363, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %364 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memset.p0i8.i64(i8* align 8 %364, i8 0, i64 8, i1 false), !alias.scope !4, !noalias !3
  %365 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %361, i64 0, i32 2
  store i8* %364, i8** %365, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %361, %struct.nish_array** %window.addr, align 8
  %366 = load i32, i32* %fd.addr, align 4
  %367 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %368 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %369 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %368, i64 0, i32 0
  %370 = load i64, i64* %369, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %371 = trunc i64 %370 to i32
  %372 = sext i32 %371 to i64
  %373 = sext i32 0 to i64
  %374 = call i32 @nish_file_read_at(i32 %366, %struct.nish_array* %367, i64 0, i64 %372, i64 %373)
  %375 = call i8* @nish_alloc_struct(i64 12)
  %376 = bitcast i8* %375 to %struct.nish_result.i32.i32*
  %377 = icmp sge i32 %374, 0
  %378 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %376, i32 0, i32 0
  store i1 %377, i1* %378, align 1
  %379 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %376, i32 0, i32 1
  store i32 %374, i32* %379, align 4
  %380 = sub i32 0, %374
  %381 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %376, i32 0, i32 2
  store i32 %380, i32* %381, align 4
  store %struct.nish_result.i32.i32* %376, %struct.nish_result.i32.i32** %readTwin.addr, align 8
  %382 = load i32, i32* %fd.addr, align 4
  %383 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %384 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %385 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %384, i64 0, i32 0
  %386 = load i64, i64* %385, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %387 = trunc i64 %386 to i32
  %388 = sext i32 %387 to i64
  %389 = sext i32 0 to i64
  %390 = call i32 @nish_file_read_at(i32 %382, %struct.nish_array* %383, i64 0, i64 %388, i64 %389)
  %391 = call i8* @nish_alloc_struct(i64 12)
  %392 = bitcast i8* %391 to %struct.nish_result.i32.i32*
  %393 = icmp sge i32 %390, 0
  %394 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %392, i32 0, i32 0
  store i1 %393, i1* %394, align 1
  %395 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %392, i32 0, i32 1
  store i32 %390, i32* %395, align 4
  %396 = sub i32 0, %390
  %397 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %392, i32 0, i32 2
  store i32 %396, i32* %397, align 4
  store %struct.nish_result.i32.i32* %392, %struct.nish_result.i32.i32** %readReal.addr, align 8
  %398 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readTwin.addr, align 8
  %399 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %398, i32 0, i32 0
  %400 = load i1, i1* %399, align 1
  %401 = xor i1 %400, true
  %402 = call i1 @llvm.expect.i1(i1 %401, i1 false)
  br i1 %402, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %403 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readReal.addr, align 8
  %404 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %403, i32 0, i32 0
  %405 = load i1, i1* %404, align 1
  %406 = xor i1 %405, true
  %407 = call i1 @llvm.expect.i1(i1 %406, i1 false)
  br label %land.end.5

land.end.5:
  %408 = phi i1 [ false, %land.end.2 ], [ %407, %land.rhs.5 ]
  br i1 %408, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %409 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readReal.addr, align 8
  %410 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %409, i32 0, i32 2
  %411 = load i32, i32* %410, align 4
  %412 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readTwin.addr, align 8
  %413 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %412, i32 0, i32 2
  %414 = load i32, i32* %413, align 4
  %415 = icmp eq i32 %411, %414
  br label %land.end.4

land.end.4:
  %416 = phi i1 [ false, %land.end.5 ], [ %415, %land.rhs.4 ]
  call void @same(i8* bitcast ({ i64, [5 x i8] }* @.str.38 to i8*), i1 %416)
  %417 = load i32, i32* %fd.addr, align 4
  %418 = call i32 @nish_file_close(i32 %417)
  %419 = icmp slt i32 %418, 0
  %420 = sub i32 0, %418
  %421 = select i1 %419, i32 %420, i32 0
  %422 = icmp eq i32 %421, 0
  %423 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, i32 0, i32 0
  store i1 %422, i1* %423, align 1
  %424 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, i32 0, i32 1
  store i32 %421, i32* %424, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, %struct.nish_result.void.i32** %closeTwin.addr, align 8
  %425 = load i32, i32* %fd.addr, align 4
  %426 = call i32 @nish_file_close(i32 %425)
  %427 = icmp slt i32 %426, 0
  %428 = sub i32 0, %426
  %429 = select i1 %427, i32 %428, i32 0
  %430 = icmp eq i32 %429, 0
  %431 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.7, i32 0, i32 0
  store i1 %430, i1* %431, align 1
  %432 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.7, i32 0, i32 1
  store i32 %429, i32* %432, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.7, %struct.nish_result.void.i32** %closeReal.addr, align 8
  %433 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closeTwin.addr, align 8
  %434 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %433, i32 0, i32 0
  %435 = load i1, i1* %434, align 1
  %436 = xor i1 %435, true
  %437 = call i1 @llvm.expect.i1(i1 %436, i1 false)
  br i1 %437, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %438 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closeReal.addr, align 8
  %439 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %438, i32 0, i32 0
  %440 = load i1, i1* %439, align 1
  %441 = xor i1 %440, true
  %442 = call i1 @llvm.expect.i1(i1 %441, i1 false)
  br label %land.end.7

land.end.7:
  %443 = phi i1 [ false, %land.end.4 ], [ %442, %land.rhs.7 ]
  br i1 %443, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %444 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closeReal.addr, align 8
  %445 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %444, i32 0, i32 1
  %446 = load i32, i32* %445, align 4
  %447 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closeTwin.addr, align 8
  %448 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %447, i32 0, i32 1
  %449 = load i32, i32* %448, align 4
  %450 = icmp eq i32 %446, %449
  br label %land.end.6

land.end.6:
  %451 = phi i1 [ false, %land.end.7 ], [ %450, %land.rhs.6 ]
  call void @same(i8* bitcast ({ i64, [6 x i8] }* @.str.32 to i8*), i1 %451)
  %452 = load i8*, i8** %file.addr, align 8
  %453 = call i32 @nish_lstat_owner_mode_into(i8* %452, i64* %stat.out)
  %454 = load i64, i64* %stat.out, align 8
  %455 = call i8* @nish_alloc_struct(i64 24)
  %456 = bitcast i8* %455 to %struct.nish_result.i64.i32*
  %457 = icmp eq i32 %453, 0
  %458 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %456, i32 0, i32 0
  store i1 %457, i1* %458, align 1
  %459 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %456, i32 0, i32 1
  store i64 %454, i64* %459, align 8
  %460 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %456, i32 0, i32 2
  store i32 %453, i32* %460, align 4
  store %struct.nish_result.i64.i32* %456, %struct.nish_result.i64.i32** %om.addr, align 8
  %461 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %om.addr, align 8
  %462 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %461, i32 0, i32 0
  %463 = load i1, i1* %462, align 1
  br i1 %463, label %cond.true.12, label %cond.false.12

cond.true.12:
  %464 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %om.addr, align 8
  %465 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %464, i32 0, i32 1
  %466 = load i64, i64* %465, align 8
  %467 = load i8*, i8** %file.addr, align 8
  %468 = call i32 @nish_lstat_owner_mode_into(i8* %467, i64* %stat.out.1)
  %469 = load i64, i64* %stat.out.1, align 8
  %470 = call i8* @nish_alloc_struct(i64 24)
  %471 = bitcast i8* %470 to %struct.nish_result.i64.i32*
  %472 = icmp eq i32 %468, 0
  %473 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %471, i32 0, i32 0
  store i1 %472, i1* %473, align 1
  %474 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %471, i32 0, i32 1
  store i64 %469, i64* %474, align 8
  %475 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %471, i32 0, i32 2
  store i32 %468, i32* %475, align 4
  %476 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %471, i32 0, i32 0
  %477 = load i1, i1* %476, align 1
  br i1 %477, label %res.ok, label %res.alt

res.ok:
  %478 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %471, i32 0, i32 1
  %479 = load i64, i64* %478, align 8
  br label %res.end

res.alt:
  %480 = sext i32 -1 to i64
  br label %res.end

res.end:
  %481 = phi i64 [ %479, %res.ok ], [ %480, %res.alt ]
  %482 = icmp eq i64 %466, %481
  %483 = select i1 %482, i8* bitcast ({ i64, [5 x i8] }* @.str.23 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.24 to i8*)
  %484 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.39 to i8*), i8* %483)
  br label %cond.end.12

cond.false.12:
  %485 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %om.addr, align 8
  %486 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %485, i32 0, i32 2
  %487 = load i32, i32* %486, align 4
  %488 = call i8* @nish_str_from_i32(i32 %487)
  %489 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.40 to i8*), i8* %488)
  br label %cond.end.12

cond.end.12:
  %490 = phi i8* [ %484, %res.end ], [ %489, %cond.false.12 ]
  call void @nish_print(i8* %490)
  %491 = load i8*, i8** %dir.addr, align 8
  %492 = call i8* @nish_str_concat(i8* %491, i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*))
  %493 = call i32 @nish_lstat_owner_mode_into(i8* %492, i64* %stat.out.2)
  %494 = load i64, i64* %stat.out.2, align 8
  %495 = call i8* @nish_alloc_struct(i64 24)
  %496 = bitcast i8* %495 to %struct.nish_result.i64.i32*
  %497 = icmp eq i32 %493, 0
  %498 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %496, i32 0, i32 0
  store i1 %497, i1* %498, align 1
  %499 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %496, i32 0, i32 1
  store i64 %494, i64* %499, align 8
  %500 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %496, i32 0, i32 2
  store i32 %493, i32* %500, align 4
  store %struct.nish_result.i64.i32* %496, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %501 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %502 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %501, i32 0, i32 0
  %503 = load i1, i1* %502, align 1
  %504 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %505 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %504, i32 0, i32 0
  %506 = load i1, i1* %505, align 1
  br i1 %506, label %cond.true.13, label %cond.false.13

cond.true.13:
  br label %cond.end.13

cond.false.13:
  %507 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %508 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %507, i32 0, i32 2
  %509 = load i32, i32* %508, align 4
  br label %cond.end.13

cond.end.13:
  %510 = phi i32 [ 0, %cond.true.13 ], [ %509, %cond.false.13 ]
  call void @err(i8* bitcast ({ i64, [14 x i8] }* @.str.41 to i8*), i1 %503, i32 %510)
  %511 = load i8*, i8** %file.addr, align 8
  %512 = call i8* @nish_str_concat(i8* %511, i8* bitcast ({ i64, [3 x i8] }* @.str.42 to i8*))
  %513 = call i32 @nish_lstat_owner_mode_into(i8* %512, i64* %stat.out.3)
  %514 = load i64, i64* %stat.out.3, align 8
  %515 = call i8* @nish_alloc_struct(i64 24)
  %516 = bitcast i8* %515 to %struct.nish_result.i64.i32*
  %517 = icmp eq i32 %513, 0
  %518 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %516, i32 0, i32 0
  store i1 %517, i1* %518, align 1
  %519 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %516, i32 0, i32 1
  store i64 %514, i64* %519, align 8
  %520 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %516, i32 0, i32 2
  store i32 %513, i32* %520, align 4
  store %struct.nish_result.i64.i32* %516, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %521 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %522 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %521, i32 0, i32 0
  %523 = load i1, i1* %522, align 1
  %524 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %525 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %524, i32 0, i32 0
  %526 = load i1, i1* %525, align 1
  br i1 %526, label %cond.true.14, label %cond.false.14

cond.true.14:
  br label %cond.end.14

cond.false.14:
  %527 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %528 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %527, i32 0, i32 2
  %529 = load i32, i32* %528, align 4
  br label %cond.end.14

cond.end.14:
  %530 = phi i32 [ 0, %cond.true.14 ], [ %529, %cond.false.14 ]
  call void @err(i8* bitcast ({ i64, [21 x i8] }* @.str.43 to i8*), i1 %523, i32 %530)
  %531 = load i8*, i8** %file.addr, align 8
  %532 = trunc i64 0 to i8
  store i8 %532, i8* %chr.1, align 1
  %533 = call i8* @nish_str_new(i8* %chr.1, i64 1)
  %534 = call i8* @nish_str_concat(i8* %531, i8* %533)
  %535 = call i8* @nish_str_concat(i8* %534, i8* bitcast ({ i64, [2 x i8] }* @.str.20 to i8*))
  %536 = call i32 @nish_lstat_owner_mode_into(i8* %535, i64* %stat.out.4)
  %537 = load i64, i64* %stat.out.4, align 8
  %538 = call i8* @nish_alloc_struct(i64 24)
  %539 = bitcast i8* %538 to %struct.nish_result.i64.i32*
  %540 = icmp eq i32 %536, 0
  %541 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %539, i32 0, i32 0
  store i1 %540, i1* %541, align 1
  %542 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %539, i32 0, i32 1
  store i64 %537, i64* %542, align 8
  %543 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %539, i32 0, i32 2
  store i32 %536, i32* %543, align 4
  store %struct.nish_result.i64.i32* %539, %struct.nish_result.i64.i32** %omNul.addr, align 8
  %544 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNul.addr, align 8
  %545 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %544, i32 0, i32 0
  %546 = load i1, i1* %545, align 1
  %547 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNul.addr, align 8
  %548 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %547, i32 0, i32 0
  %549 = load i1, i1* %548, align 1
  br i1 %549, label %cond.true.15, label %cond.false.15

cond.true.15:
  br label %cond.end.15

cond.false.15:
  %550 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNul.addr, align 8
  %551 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %550, i32 0, i32 2
  %552 = load i32, i32* %551, align 4
  br label %cond.end.15

cond.end.15:
  %553 = phi i32 [ 0, %cond.true.15 ], [ %552, %cond.false.15 ]
  call void @err(i8* bitcast ({ i64, [17 x i8] }* @.str.44 to i8*), i1 %546, i32 %553)
  %554 = load i8*, i8** %dir.addr, align 8
  %555 = call i8* @nish_str_concat(i8* %554, i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*))
  %556 = call i32 @nish_lstat_owner_mode_into(i8* %555, i64* %stat.out.5)
  %557 = load i64, i64* %stat.out.5, align 8
  %558 = call i8* @nish_alloc_struct(i64 24)
  %559 = bitcast i8* %558 to %struct.nish_result.i64.i32*
  %560 = icmp eq i32 %556, 0
  %561 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %559, i32 0, i32 0
  store i1 %560, i1* %561, align 1
  %562 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %559, i32 0, i32 1
  store i64 %557, i64* %562, align 8
  %563 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %559, i32 0, i32 2
  store i32 %556, i32* %563, align 4
  store %struct.nish_result.i64.i32* %559, %struct.nish_result.i64.i32** %omReal.addr, align 8
  %564 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %565 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %564, i32 0, i32 0
  %566 = load i1, i1* %565, align 1
  %567 = xor i1 %566, true
  %568 = call i1 @llvm.expect.i1(i1 %567, i1 false)
  br i1 %568, label %land.rhs.9, label %land.end.9

land.rhs.9:
  %569 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omReal.addr, align 8
  %570 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %569, i32 0, i32 0
  %571 = load i1, i1* %570, align 1
  %572 = xor i1 %571, true
  %573 = call i1 @llvm.expect.i1(i1 %572, i1 false)
  br label %land.end.9

land.end.9:
  %574 = phi i1 [ false, %cond.end.15 ], [ %573, %land.rhs.9 ]
  br i1 %574, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %575 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omReal.addr, align 8
  %576 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %575, i32 0, i32 2
  %577 = load i32, i32* %576, align 4
  %578 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %579 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %578, i32 0, i32 2
  %580 = load i32, i32* %579, align 4
  %581 = icmp eq i32 %577, %580
  br label %land.end.8

land.end.8:
  %582 = phi i1 [ false, %land.end.9 ], [ %581, %land.rhs.8 ]
  call void @same(i8* bitcast ({ i64, [6 x i8] }* @.str.45 to i8*), i1 %582)
  %583 = load i8*, i8** %file.addr, align 8
  %584 = call i32 @nish_stat_mtime_into(i8* %583, double* %stat.out.6)
  %585 = load double, double* %stat.out.6, align 8
  %586 = call i8* @nish_alloc_struct(i64 24)
  %587 = bitcast i8* %586 to %struct.nish_result.f64.i32*
  %588 = icmp eq i32 %584, 0
  %589 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %587, i32 0, i32 0
  store i1 %588, i1* %589, align 1
  %590 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %587, i32 0, i32 1
  store double %585, double* %590, align 8
  %591 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %587, i32 0, i32 2
  store i32 %584, i32* %591, align 4
  store %struct.nish_result.f64.i32* %587, %struct.nish_result.f64.i32** %mt.addr, align 8
  %592 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %593 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %592, i32 0, i32 0
  %594 = load i1, i1* %593, align 1
  br i1 %594, label %cond.true.16, label %cond.false.16

cond.true.16:
  %595 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %596 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %595, i32 0, i32 1
  %597 = load double, double* %596, align 8
  %598 = load i8*, i8** %file.addr, align 8
  %599 = call i32 @nish_stat_mtime_into(i8* %598, double* %stat.out.7)
  %600 = load double, double* %stat.out.7, align 8
  %601 = call i8* @nish_alloc_struct(i64 24)
  %602 = bitcast i8* %601 to %struct.nish_result.f64.i32*
  %603 = icmp eq i32 %599, 0
  %604 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %602, i32 0, i32 0
  store i1 %603, i1* %604, align 1
  %605 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %602, i32 0, i32 1
  store double %600, double* %605, align 8
  %606 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %602, i32 0, i32 2
  store i32 %599, i32* %606, align 4
  %607 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %602, i32 0, i32 0
  %608 = load i1, i1* %607, align 1
  br i1 %608, label %res.ok.1, label %res.alt.1

res.ok.1:
  %609 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %602, i32 0, i32 1
  %610 = load double, double* %609, align 8
  br label %res.end.1

res.alt.1:
  %611 = fneg double 0x3FF0000000000000
  br label %res.end.1

res.end.1:
  %612 = phi double [ %610, %res.ok.1 ], [ %611, %res.alt.1 ]
  %613 = fcmp oeq double %597, %612
  br i1 %613, label %land.rhs.10, label %land.end.10

land.rhs.10:
  %614 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %615 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %614, i32 0, i32 1
  %616 = load double, double* %615, align 8
  %617 = fcmp ogt double %616, 0x0000000000000000
  br label %land.end.10

land.end.10:
  %618 = phi i1 [ false, %res.end.1 ], [ %617, %land.rhs.10 ]
  %619 = select i1 %618, i8* bitcast ({ i64, [5 x i8] }* @.str.23 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.24 to i8*)
  %620 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.46 to i8*), i8* %619)
  br label %cond.end.16

cond.false.16:
  %621 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %622 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %621, i32 0, i32 2
  %623 = load i32, i32* %622, align 4
  %624 = call i8* @nish_str_from_i32(i32 %623)
  %625 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.47 to i8*), i8* %624)
  br label %cond.end.16

cond.end.16:
  %626 = phi i8* [ %620, %land.end.10 ], [ %625, %cond.false.16 ]
  call void @nish_print(i8* %626)
  %627 = load i8*, i8** %dir.addr, align 8
  %628 = call i8* @nish_str_concat(i8* %627, i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*))
  %629 = call i32 @nish_stat_mtime_into(i8* %628, double* %stat.out.8)
  %630 = load double, double* %stat.out.8, align 8
  %631 = call i8* @nish_alloc_struct(i64 24)
  %632 = bitcast i8* %631 to %struct.nish_result.f64.i32*
  %633 = icmp eq i32 %629, 0
  %634 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %632, i32 0, i32 0
  store i1 %633, i1* %634, align 1
  %635 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %632, i32 0, i32 1
  store double %630, double* %635, align 8
  %636 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %632, i32 0, i32 2
  store i32 %629, i32* %636, align 4
  store %struct.nish_result.f64.i32* %632, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %637 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %638 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %637, i32 0, i32 0
  %639 = load i1, i1* %638, align 1
  %640 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %641 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %640, i32 0, i32 0
  %642 = load i1, i1* %641, align 1
  br i1 %642, label %cond.true.17, label %cond.false.17

cond.true.17:
  br label %cond.end.17

cond.false.17:
  %643 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %644 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %643, i32 0, i32 2
  %645 = load i32, i32* %644, align 4
  br label %cond.end.17

cond.end.17:
  %646 = phi i32 [ 0, %cond.true.17 ], [ %645, %cond.false.17 ]
  call void @err(i8* bitcast ({ i64, [14 x i8] }* @.str.48 to i8*), i1 %639, i32 %646)
  %647 = load i8*, i8** %file.addr, align 8
  %648 = trunc i64 0 to i8
  store i8 %648, i8* %chr.2, align 1
  %649 = call i8* @nish_str_new(i8* %chr.2, i64 1)
  %650 = call i8* @nish_str_concat(i8* %647, i8* %649)
  %651 = call i8* @nish_str_concat(i8* %650, i8* bitcast ({ i64, [2 x i8] }* @.str.20 to i8*))
  %652 = call i32 @nish_stat_mtime_into(i8* %651, double* %stat.out.9)
  %653 = load double, double* %stat.out.9, align 8
  %654 = call i8* @nish_alloc_struct(i64 24)
  %655 = bitcast i8* %654 to %struct.nish_result.f64.i32*
  %656 = icmp eq i32 %652, 0
  %657 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %655, i32 0, i32 0
  store i1 %656, i1* %657, align 1
  %658 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %655, i32 0, i32 1
  store double %653, double* %658, align 8
  %659 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %655, i32 0, i32 2
  store i32 %652, i32* %659, align 4
  store %struct.nish_result.f64.i32* %655, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %660 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %661 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %660, i32 0, i32 0
  %662 = load i1, i1* %661, align 1
  %663 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %664 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %663, i32 0, i32 0
  %665 = load i1, i1* %664, align 1
  br i1 %665, label %cond.true.18, label %cond.false.18

cond.true.18:
  br label %cond.end.18

cond.false.18:
  %666 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %667 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %666, i32 0, i32 2
  %668 = load i32, i32* %667, align 4
  br label %cond.end.18

cond.end.18:
  %669 = phi i32 [ 0, %cond.true.18 ], [ %668, %cond.false.18 ]
  call void @err(i8* bitcast ({ i64, [17 x i8] }* @.str.49 to i8*), i1 %662, i32 %669)
  %670 = load i8*, i8** %dir.addr, align 8
  %671 = call i8* @nish_str_concat(i8* %670, i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*))
  %672 = call i32 @nish_stat_mtime_into(i8* %671, double* %stat.out.10)
  %673 = load double, double* %stat.out.10, align 8
  %674 = call i8* @nish_alloc_struct(i64 24)
  %675 = bitcast i8* %674 to %struct.nish_result.f64.i32*
  %676 = icmp eq i32 %672, 0
  %677 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %675, i32 0, i32 0
  store i1 %676, i1* %677, align 1
  %678 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %675, i32 0, i32 1
  store double %673, double* %678, align 8
  %679 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %675, i32 0, i32 2
  store i32 %672, i32* %679, align 4
  store %struct.nish_result.f64.i32* %675, %struct.nish_result.f64.i32** %mtReal.addr, align 8
  %680 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %681 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %680, i32 0, i32 0
  %682 = load i1, i1* %681, align 1
  %683 = xor i1 %682, true
  %684 = call i1 @llvm.expect.i1(i1 %683, i1 false)
  br i1 %684, label %land.rhs.12, label %land.end.12

land.rhs.12:
  %685 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtReal.addr, align 8
  %686 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %685, i32 0, i32 0
  %687 = load i1, i1* %686, align 1
  %688 = xor i1 %687, true
  %689 = call i1 @llvm.expect.i1(i1 %688, i1 false)
  br label %land.end.12

land.end.12:
  %690 = phi i1 [ false, %cond.end.18 ], [ %689, %land.rhs.12 ]
  br i1 %690, label %land.rhs.11, label %land.end.11

land.rhs.11:
  %691 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtReal.addr, align 8
  %692 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %691, i32 0, i32 2
  %693 = load i32, i32* %692, align 4
  %694 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %695 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %694, i32 0, i32 2
  %696 = load i32, i32* %695, align 4
  %697 = icmp eq i32 %693, %696
  br label %land.end.11

land.end.11:
  %698 = phi i1 [ false, %land.end.12 ], [ %697, %land.rhs.11 ]
  call void @same(i8* bitcast ({ i64, [6 x i8] }* @.str.50 to i8*), i1 %698)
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
attributes #3 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
