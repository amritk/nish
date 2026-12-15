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
  %18 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [11 x i8] }* @.str.10 to i8*))
  %19 = icmp eq i32 %18, 0
  %20 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %19, i1* %20, align 1
  %21 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %18, i32* %21, align 4
  %22 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %23 = load i1, i1* %22, align 1
  %24 = load i8*, i8** %dir.addr, align 8
  %25 = call i32 @nish_mkdir_status(i8* %24)
  %26 = icmp eq i32 %25, 0
  %27 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %26, i1* %27, align 1
  %28 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %25, i32* %28, align 4
  %29 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %30 = load i1, i1* %29, align 1
  %31 = load i8*, i8** %dir.addr, align 8
  %32 = call i8* @nish_str_concat(i8* %31, i8* bitcast ({ i64, [7 x i8] }* @.str.11 to i8*))
  store i8* %32, i8** %file.addr, align 8
  %33 = load i8*, i8** %file.addr, align 8
  %34 = call i32 @nish_write_file(i8* %33, i8* bitcast ({ i64, [12 x i8] }* @.str.12 to i8*))
  %35 = icmp eq i32 %34, 0
  %36 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %35, i1* %36, align 1
  %37 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %34, i32* %37, align 4
  %38 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  %39 = load i1, i1* %38, align 1
  %40 = xor i1 %39, true
  br i1 %40, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %41 = load i8*, i8** %file.addr, align 8
  %42 = call i32 @nish_file_open(i8* %41)
  %43 = call i8* @nish_alloc_struct(i64 12)
  %44 = bitcast i8* %43 to %struct.nish_result.i32.i32*
  %45 = icmp sge i32 %42, 0
  %46 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %44, i32 0, i32 0
  store i1 %45, i1* %46, align 1
  %47 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %44, i32 0, i32 1
  store i32 %42, i32* %47, align 4
  %48 = sub i32 0, %42
  %49 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %44, i32 0, i32 2
  store i32 %48, i32* %49, align 4
  store %struct.nish_result.i32.i32* %44, %struct.nish_result.i32.i32** %opened.addr, align 8
  %50 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %51 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %50, i32 0, i32 0
  %52 = load i1, i1* %51, align 1
  %53 = xor i1 %52, true
  br i1 %53, label %if.then.1, label %if.end.1

if.then.1:
  %54 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %55 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %54, i32 0, i32 2
  %56 = load i32, i32* %55, align 4
  %57 = call i8* @nish_str_from_i32(i32 %56)
  %58 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.13 to i8*), i8* %57)
  call void @nish_print(i8* %58)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %59 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %60 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %59, i32 0, i32 1
  %61 = load i32, i32* %60, align 4
  store i32 %61, i32* %fd.addr, align 4
  %62 = load i32, i32* %fd.addr, align 4
  %63 = icmp sge i32 %62, 0
  br i1 %63, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %64 = phi i8* [ bitcast ({ i64, [13 x i8] }* @.str.15 to i8*), %cond.true ], [ bitcast ({ i64, [9 x i8] }* @.str.16 to i8*), %cond.false ]
  %65 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*), i8* %64)
  call void @nish_print(i8* %65)
  %66 = load i8*, i8** %dir.addr, align 8
  %67 = call i8* @nish_str_concat(i8* %66, i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*))
  %68 = call i32 @nish_file_open(i8* %67)
  %69 = call i8* @nish_alloc_struct(i64 12)
  %70 = bitcast i8* %69 to %struct.nish_result.i32.i32*
  %71 = icmp sge i32 %68, 0
  %72 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %70, i32 0, i32 0
  store i1 %71, i1* %72, align 1
  %73 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %70, i32 0, i32 1
  store i32 %68, i32* %73, align 4
  %74 = sub i32 0, %68
  %75 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %70, i32 0, i32 2
  store i32 %74, i32* %75, align 4
  store %struct.nish_result.i32.i32* %70, %struct.nish_result.i32.i32** %missing.addr, align 8
  %76 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %77 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %76, i32 0, i32 0
  %78 = load i1, i1* %77, align 1
  %79 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %80 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %79, i32 0, i32 0
  %81 = load i1, i1* %80, align 1
  br i1 %81, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  %82 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %83 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %82, i32 0, i32 2
  %84 = load i32, i32* %83, align 4
  br label %cond.end.1

cond.end.1:
  %85 = phi i32 [ 0, %cond.true.1 ], [ %84, %cond.false.1 ]
  call void @err(i8* bitcast ({ i64, [13 x i8] }* @.str.18 to i8*), i1 %78, i32 %85)
  %86 = load i8*, i8** %dir.addr, align 8
  %87 = call i32 @nish_file_open(i8* %86)
  %88 = call i8* @nish_alloc_struct(i64 12)
  %89 = bitcast i8* %88 to %struct.nish_result.i32.i32*
  %90 = icmp sge i32 %87, 0
  %91 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %89, i32 0, i32 0
  store i1 %90, i1* %91, align 1
  %92 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %89, i32 0, i32 1
  store i32 %87, i32* %92, align 4
  %93 = sub i32 0, %87
  %94 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %89, i32 0, i32 2
  store i32 %93, i32* %94, align 4
  store %struct.nish_result.i32.i32* %89, %struct.nish_result.i32.i32** %isDir.addr, align 8
  %95 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %isDir.addr, align 8
  %96 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %95, i32 0, i32 0
  %97 = load i1, i1* %96, align 1
  %98 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %isDir.addr, align 8
  %99 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %98, i32 0, i32 0
  %100 = load i1, i1* %99, align 1
  br i1 %100, label %cond.true.2, label %cond.false.2

cond.true.2:
  br label %cond.end.2

cond.false.2:
  %101 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %isDir.addr, align 8
  %102 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %101, i32 0, i32 2
  %103 = load i32, i32* %102, align 4
  br label %cond.end.2

cond.end.2:
  %104 = phi i32 [ 0, %cond.true.2 ], [ %103, %cond.false.2 ]
  call void @err(i8* bitcast ({ i64, [17 x i8] }* @.str.19 to i8*), i1 %97, i32 %104)
  %105 = load i8*, i8** %file.addr, align 8
  %106 = trunc i64 0 to i8
  store i8 %106, i8* %chr, align 1
  %107 = call i8* @nish_str_new(i8* %chr, i64 1)
  %108 = call i8* @nish_str_concat(i8* %105, i8* %107)
  %109 = call i8* @nish_str_concat(i8* %108, i8* bitcast ({ i64, [2 x i8] }* @.str.20 to i8*))
  %110 = call i32 @nish_file_open(i8* %109)
  %111 = call i8* @nish_alloc_struct(i64 12)
  %112 = bitcast i8* %111 to %struct.nish_result.i32.i32*
  %113 = icmp sge i32 %110, 0
  %114 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %112, i32 0, i32 0
  store i1 %113, i1* %114, align 1
  %115 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %112, i32 0, i32 1
  store i32 %110, i32* %115, align 4
  %116 = sub i32 0, %110
  %117 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %112, i32 0, i32 2
  store i32 %116, i32* %117, align 4
  store %struct.nish_result.i32.i32* %112, %struct.nish_result.i32.i32** %nul.addr, align 8
  %118 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %nul.addr, align 8
  %119 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %118, i32 0, i32 0
  %120 = load i1, i1* %119, align 1
  %121 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %nul.addr, align 8
  %122 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %121, i32 0, i32 0
  %123 = load i1, i1* %122, align 1
  br i1 %123, label %cond.true.3, label %cond.false.3

cond.true.3:
  br label %cond.end.3

cond.false.3:
  %124 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %nul.addr, align 8
  %125 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %124, i32 0, i32 2
  %126 = load i32, i32* %125, align 4
  br label %cond.end.3

cond.end.3:
  %127 = phi i32 [ 0, %cond.true.3 ], [ %126, %cond.false.3 ]
  call void @err(i8* bitcast ({ i64, [16 x i8] }* @.str.21 to i8*), i1 %120, i32 %127)
  %128 = load i32, i32* %fd.addr, align 4
  %129 = call i64 @nish_file_size(i32 %128)
  %130 = icmp slt i64 %129, 0
  %131 = sub i64 0, %129
  %132 = trunc i64 %131 to i32
  %133 = select i1 %130, i32 %132, i32 0
  %134 = call i8* @nish_alloc_struct(i64 24)
  %135 = bitcast i8* %134 to %struct.nish_result.i64.i32*
  %136 = icmp eq i32 %133, 0
  %137 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %135, i32 0, i32 0
  store i1 %136, i1* %137, align 1
  %138 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %135, i32 0, i32 1
  store i64 %129, i64* %138, align 8
  %139 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %135, i32 0, i32 2
  store i32 %133, i32* %139, align 4
  store %struct.nish_result.i64.i32* %135, %struct.nish_result.i64.i32** %size.addr, align 8
  %140 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %141 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %140, i32 0, i32 0
  %142 = load i1, i1* %141, align 1
  br i1 %142, label %cond.true.4, label %cond.false.4

cond.true.4:
  %143 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %144 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %143, i32 0, i32 1
  %145 = load i64, i64* %144, align 8
  %146 = sext i32 11 to i64
  %147 = icmp eq i64 %145, %146
  %148 = select i1 %147, i8* bitcast ({ i64, [5 x i8] }* @.str.23 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.24 to i8*)
  %149 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.22 to i8*), i8* %148)
  br label %cond.end.4

cond.false.4:
  %150 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %151 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %150, i32 0, i32 2
  %152 = load i32, i32* %151, align 4
  %153 = call i8* @nish_str_from_i32(i32 %152)
  %154 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.25 to i8*), i8* %153)
  br label %cond.end.4

cond.end.4:
  %155 = phi i8* [ %149, %cond.true.4 ], [ %154, %cond.false.4 ]
  call void @nish_print(i8* %155)
  %156 = load i32, i32* %fd.addr, align 4
  %157 = sext i32 6 to i64
  %158 = call %struct.nish_result.str.i32* @readAt(i32 %156, i64 %157)
  store %struct.nish_result.str.i32* %158, %struct.nish_result.str.i32** %read.addr, align 8
  %159 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %160 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %159, i32 0, i32 0
  %161 = load i1, i1* %160, align 1
  br i1 %161, label %cond.true.5, label %cond.false.5

cond.true.5:
  %162 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %163 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %162, i32 0, i32 1
  %164 = load i8*, i8** %163, align 8
  %165 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.26 to i8*), i8* %164)
  %166 = call i8* @nish_str_concat(i8* %165, i8* bitcast ({ i64, [2 x i8] }* @.str.27 to i8*))
  br label %cond.end.5

cond.false.5:
  %167 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %168 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %167, i32 0, i32 2
  %169 = load i32, i32* %168, align 4
  %170 = call i8* @nish_str_from_i32(i32 %169)
  %171 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.28 to i8*), i8* %170)
  br label %cond.end.5

cond.end.5:
  %172 = phi i8* [ %166, %cond.true.5 ], [ %171, %cond.false.5 ]
  call void @nish_print(i8* %172)
  %173 = load i32, i32* %fd.addr, align 4
  %174 = sext i32 11 to i64
  %175 = call %struct.nish_result.str.i32* @readAt(i32 %173, i64 %174)
  store %struct.nish_result.str.i32* %175, %struct.nish_result.str.i32** %end.addr, align 8
  %176 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %end.addr, align 8
  %177 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %176, i32 0, i32 0
  %178 = load i1, i1* %177, align 1
  br i1 %178, label %cond.true.6, label %cond.false.6

cond.true.6:
  %179 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %end.addr, align 8
  %180 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %179, i32 0, i32 1
  %181 = load i8*, i8** %180, align 8
  %182 = call i8* @nish_str_concat(i8* bitcast ({ i64, [19 x i8] }* @.str.29 to i8*), i8* %181)
  %183 = call i8* @nish_str_concat(i8* %182, i8* bitcast ({ i64, [2 x i8] }* @.str.27 to i8*))
  br label %cond.end.6

cond.false.6:
  %184 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %end.addr, align 8
  %185 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %184, i32 0, i32 2
  %186 = load i32, i32* %185, align 4
  %187 = call i8* @nish_str_from_i32(i32 %186)
  %188 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.30 to i8*), i8* %187)
  br label %cond.end.6

cond.end.6:
  %189 = phi i8* [ %183, %cond.true.6 ], [ %188, %cond.false.6 ]
  call void @nish_print(i8* %189)
  %190 = load i32, i32* %fd.addr, align 4
  %191 = sext i32 -1 to i64
  %192 = call %struct.nish_result.str.i32* @readAt(i32 %190, i64 %191)
  store %struct.nish_result.str.i32* %192, %struct.nish_result.str.i32** %before.addr, align 8
  %193 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %before.addr, align 8
  %194 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %193, i32 0, i32 0
  %195 = load i1, i1* %194, align 1
  %196 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %before.addr, align 8
  %197 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %196, i32 0, i32 0
  %198 = load i1, i1* %197, align 1
  br i1 %198, label %cond.true.7, label %cond.false.7

cond.true.7:
  br label %cond.end.7

cond.false.7:
  %199 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %before.addr, align 8
  %200 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %199, i32 0, i32 2
  %201 = load i32, i32* %200, align 4
  br label %cond.end.7

cond.end.7:
  %202 = phi i32 [ 0, %cond.true.7 ], [ %201, %cond.false.7 ]
  call void @err(i8* bitcast ({ i64, [22 x i8] }* @.str.31 to i8*), i1 %195, i32 %202)
  %203 = load i32, i32* %fd.addr, align 4
  %204 = call i32 @nish_file_close(i32 %203)
  %205 = icmp slt i32 %204, 0
  %206 = sub i32 0, %204
  %207 = select i1 %205, i32 %206, i32 0
  %208 = icmp eq i32 %207, 0
  %209 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  store i1 %208, i1* %209, align 1
  %210 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  store i32 %207, i32* %210, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, %struct.nish_result.void.i32** %closed.addr, align 8
  %211 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %212 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %211, i32 0, i32 0
  %213 = load i1, i1* %212, align 1
  %214 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %215 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %214, i32 0, i32 0
  %216 = load i1, i1* %215, align 1
  br i1 %216, label %cond.true.8, label %cond.false.8

cond.true.8:
  br label %cond.end.8

cond.false.8:
  %217 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %218 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %217, i32 0, i32 1
  %219 = load i32, i32* %218, align 4
  br label %cond.end.8

cond.end.8:
  %220 = phi i32 [ 0, %cond.true.8 ], [ %219, %cond.false.8 ]
  call void @err(i8* bitcast ({ i64, [6 x i8] }* @.str.32 to i8*), i1 %213, i32 %220)
  %221 = load i32, i32* %fd.addr, align 4
  %222 = call i32 @nish_file_close(i32 %221)
  %223 = icmp slt i32 %222, 0
  %224 = sub i32 0, %222
  %225 = select i1 %223, i32 %224, i32 0
  %226 = icmp eq i32 %225, 0
  %227 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  store i1 %226, i1* %227, align 1
  %228 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  store i32 %225, i32* %228, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, %struct.nish_result.void.i32** %again.addr, align 8
  %229 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %230 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %229, i32 0, i32 0
  %231 = load i1, i1* %230, align 1
  %232 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %233 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %232, i32 0, i32 0
  %234 = load i1, i1* %233, align 1
  br i1 %234, label %cond.true.9, label %cond.false.9

cond.true.9:
  br label %cond.end.9

cond.false.9:
  %235 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %236 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %235, i32 0, i32 1
  %237 = load i32, i32* %236, align 4
  br label %cond.end.9

cond.end.9:
  %238 = phi i32 [ 0, %cond.true.9 ], [ %237, %cond.false.9 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.33 to i8*), i1 %231, i32 %238)
  %239 = load i32, i32* %fd.addr, align 4
  %240 = call i64 @nish_file_size(i32 %239)
  %241 = icmp slt i64 %240, 0
  %242 = sub i64 0, %240
  %243 = trunc i64 %242 to i32
  %244 = select i1 %241, i32 %243, i32 0
  %245 = call i8* @nish_alloc_struct(i64 24)
  %246 = bitcast i8* %245 to %struct.nish_result.i64.i32*
  %247 = icmp eq i32 %244, 0
  %248 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %246, i32 0, i32 0
  store i1 %247, i1* %248, align 1
  %249 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %246, i32 0, i32 1
  store i64 %240, i64* %249, align 8
  %250 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %246, i32 0, i32 2
  store i32 %244, i32* %250, align 4
  store %struct.nish_result.i64.i32* %246, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %251 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %252 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %251, i32 0, i32 0
  %253 = load i1, i1* %252, align 1
  %254 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %255 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %254, i32 0, i32 0
  %256 = load i1, i1* %255, align 1
  br i1 %256, label %cond.true.10, label %cond.false.10

cond.true.10:
  br label %cond.end.10

cond.false.10:
  %257 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %258 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %257, i32 0, i32 2
  %259 = load i32, i32* %258, align 4
  br label %cond.end.10

cond.end.10:
  %260 = phi i32 [ 0, %cond.true.10 ], [ %259, %cond.false.10 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.34 to i8*), i1 %253, i32 %260)
  %261 = load i32, i32* %fd.addr, align 4
  %262 = sext i32 0 to i64
  %263 = call %struct.nish_result.str.i32* @readAt(i32 %261, i64 %262)
  store %struct.nish_result.str.i32* %263, %struct.nish_result.str.i32** %readClosed.addr, align 8
  %264 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %readClosed.addr, align 8
  %265 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %264, i32 0, i32 0
  %266 = load i1, i1* %265, align 1
  %267 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %readClosed.addr, align 8
  %268 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %267, i32 0, i32 0
  %269 = load i1, i1* %268, align 1
  br i1 %269, label %cond.true.11, label %cond.false.11

cond.true.11:
  br label %cond.end.11

cond.false.11:
  %270 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %readClosed.addr, align 8
  %271 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %270, i32 0, i32 2
  %272 = load i32, i32* %271, align 4
  br label %cond.end.11

cond.end.11:
  %273 = phi i32 [ 0, %cond.true.11 ], [ %272, %cond.false.11 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.35 to i8*), i1 %266, i32 %273)
  %274 = load i8*, i8** %dir.addr, align 8
  %275 = call i8* @nish_str_concat(i8* %274, i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*))
  %276 = call i32 @nish_file_open(i8* %275)
  %277 = call i8* @nish_alloc_struct(i64 12)
  %278 = bitcast i8* %277 to %struct.nish_result.i32.i32*
  %279 = icmp sge i32 %276, 0
  %280 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %278, i32 0, i32 0
  store i1 %279, i1* %280, align 1
  %281 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %278, i32 0, i32 1
  store i32 %276, i32* %281, align 4
  %282 = sub i32 0, %276
  %283 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %278, i32 0, i32 2
  store i32 %282, i32* %283, align 4
  store %struct.nish_result.i32.i32* %278, %struct.nish_result.i32.i32** %openTwin.addr, align 8
  %284 = load i8*, i8** %dir.addr, align 8
  %285 = call i8* @nish_str_concat(i8* %284, i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*))
  %286 = call i32 @nish_file_open(i8* %285)
  %287 = call i8* @nish_alloc_struct(i64 12)
  %288 = bitcast i8* %287 to %struct.nish_result.i32.i32*
  %289 = icmp sge i32 %286, 0
  %290 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %288, i32 0, i32 0
  store i1 %289, i1* %290, align 1
  %291 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %288, i32 0, i32 1
  store i32 %286, i32* %291, align 4
  %292 = sub i32 0, %286
  %293 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %288, i32 0, i32 2
  store i32 %292, i32* %293, align 4
  store %struct.nish_result.i32.i32* %288, %struct.nish_result.i32.i32** %openReal.addr, align 8
  %294 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %openTwin.addr, align 8
  %295 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %294, i32 0, i32 0
  %296 = load i1, i1* %295, align 1
  %297 = xor i1 %296, true
  br i1 %297, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %298 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %openReal.addr, align 8
  %299 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %298, i32 0, i32 0
  %300 = load i1, i1* %299, align 1
  %301 = xor i1 %300, true
  br label %land.end.1

land.end.1:
  %302 = phi i1 [ false, %cond.end.11 ], [ %301, %land.rhs.1 ]
  br i1 %302, label %land.rhs, label %land.end

land.rhs:
  %303 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %openReal.addr, align 8
  %304 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %303, i32 0, i32 2
  %305 = load i32, i32* %304, align 4
  %306 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %openTwin.addr, align 8
  %307 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %306, i32 0, i32 2
  %308 = load i32, i32* %307, align 4
  %309 = icmp eq i32 %305, %308
  br label %land.end

land.end:
  %310 = phi i1 [ false, %land.end.1 ], [ %309, %land.rhs ]
  call void @same(i8* bitcast ({ i64, [5 x i8] }* @.str.36 to i8*), i1 %310)
  %311 = load i32, i32* %fd.addr, align 4
  %312 = call i64 @nish_file_size(i32 %311)
  %313 = icmp slt i64 %312, 0
  %314 = sub i64 0, %312
  %315 = trunc i64 %314 to i32
  %316 = select i1 %313, i32 %315, i32 0
  %317 = call i8* @nish_alloc_struct(i64 24)
  %318 = bitcast i8* %317 to %struct.nish_result.i64.i32*
  %319 = icmp eq i32 %316, 0
  %320 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %318, i32 0, i32 0
  store i1 %319, i1* %320, align 1
  %321 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %318, i32 0, i32 1
  store i64 %312, i64* %321, align 8
  %322 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %318, i32 0, i32 2
  store i32 %316, i32* %322, align 4
  store %struct.nish_result.i64.i32* %318, %struct.nish_result.i64.i32** %sizeTwin.addr, align 8
  %323 = load i32, i32* %fd.addr, align 4
  %324 = call i64 @nish_file_size(i32 %323)
  %325 = icmp slt i64 %324, 0
  %326 = sub i64 0, %324
  %327 = trunc i64 %326 to i32
  %328 = select i1 %325, i32 %327, i32 0
  %329 = call i8* @nish_alloc_struct(i64 24)
  %330 = bitcast i8* %329 to %struct.nish_result.i64.i32*
  %331 = icmp eq i32 %328, 0
  %332 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %330, i32 0, i32 0
  store i1 %331, i1* %332, align 1
  %333 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %330, i32 0, i32 1
  store i64 %324, i64* %333, align 8
  %334 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %330, i32 0, i32 2
  store i32 %328, i32* %334, align 4
  store %struct.nish_result.i64.i32* %330, %struct.nish_result.i64.i32** %sizeReal.addr, align 8
  %335 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeTwin.addr, align 8
  %336 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %335, i32 0, i32 0
  %337 = load i1, i1* %336, align 1
  %338 = xor i1 %337, true
  br i1 %338, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %339 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeReal.addr, align 8
  %340 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %339, i32 0, i32 0
  %341 = load i1, i1* %340, align 1
  %342 = xor i1 %341, true
  br label %land.end.3

land.end.3:
  %343 = phi i1 [ false, %land.end ], [ %342, %land.rhs.3 ]
  br i1 %343, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %344 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeReal.addr, align 8
  %345 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %344, i32 0, i32 2
  %346 = load i32, i32* %345, align 4
  %347 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeTwin.addr, align 8
  %348 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %347, i32 0, i32 2
  %349 = load i32, i32* %348, align 4
  %350 = icmp eq i32 %346, %349
  br label %land.end.2

land.end.2:
  %351 = phi i1 [ false, %land.end.3 ], [ %350, %land.rhs.2 ]
  call void @same(i8* bitcast ({ i64, [5 x i8] }* @.str.37 to i8*), i1 %351)
  %352 = call i8* @nish_alloc_struct(i64 24)
  %353 = bitcast i8* %352 to %struct.nish_array*
  %354 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %353, i64 0, i32 0
  store i64 8, i64* %354, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %355 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %353, i64 0, i32 1
  store i64 8, i64* %355, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %356 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memset.p0i8.i64(i8* align 8 %356, i8 0, i64 8, i1 false), !alias.scope !4, !noalias !3
  %357 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %353, i64 0, i32 2
  store i8* %356, i8** %357, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %353, %struct.nish_array** %window.addr, align 8
  %358 = load i32, i32* %fd.addr, align 4
  %359 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %360 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %361 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %360, i64 0, i32 0
  %362 = load i64, i64* %361, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %363 = trunc i64 %362 to i32
  %364 = sext i32 %363 to i64
  %365 = sext i32 0 to i64
  %366 = call i32 @nish_file_read_at(i32 %358, %struct.nish_array* %359, i64 0, i64 %364, i64 %365)
  %367 = call i8* @nish_alloc_struct(i64 12)
  %368 = bitcast i8* %367 to %struct.nish_result.i32.i32*
  %369 = icmp sge i32 %366, 0
  %370 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %368, i32 0, i32 0
  store i1 %369, i1* %370, align 1
  %371 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %368, i32 0, i32 1
  store i32 %366, i32* %371, align 4
  %372 = sub i32 0, %366
  %373 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %368, i32 0, i32 2
  store i32 %372, i32* %373, align 4
  store %struct.nish_result.i32.i32* %368, %struct.nish_result.i32.i32** %readTwin.addr, align 8
  %374 = load i32, i32* %fd.addr, align 4
  %375 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %376 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %377 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %376, i64 0, i32 0
  %378 = load i64, i64* %377, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %379 = trunc i64 %378 to i32
  %380 = sext i32 %379 to i64
  %381 = sext i32 0 to i64
  %382 = call i32 @nish_file_read_at(i32 %374, %struct.nish_array* %375, i64 0, i64 %380, i64 %381)
  %383 = call i8* @nish_alloc_struct(i64 12)
  %384 = bitcast i8* %383 to %struct.nish_result.i32.i32*
  %385 = icmp sge i32 %382, 0
  %386 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %384, i32 0, i32 0
  store i1 %385, i1* %386, align 1
  %387 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %384, i32 0, i32 1
  store i32 %382, i32* %387, align 4
  %388 = sub i32 0, %382
  %389 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %384, i32 0, i32 2
  store i32 %388, i32* %389, align 4
  store %struct.nish_result.i32.i32* %384, %struct.nish_result.i32.i32** %readReal.addr, align 8
  %390 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readTwin.addr, align 8
  %391 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %390, i32 0, i32 0
  %392 = load i1, i1* %391, align 1
  %393 = xor i1 %392, true
  br i1 %393, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %394 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readReal.addr, align 8
  %395 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %394, i32 0, i32 0
  %396 = load i1, i1* %395, align 1
  %397 = xor i1 %396, true
  br label %land.end.5

land.end.5:
  %398 = phi i1 [ false, %land.end.2 ], [ %397, %land.rhs.5 ]
  br i1 %398, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %399 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readReal.addr, align 8
  %400 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %399, i32 0, i32 2
  %401 = load i32, i32* %400, align 4
  %402 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readTwin.addr, align 8
  %403 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %402, i32 0, i32 2
  %404 = load i32, i32* %403, align 4
  %405 = icmp eq i32 %401, %404
  br label %land.end.4

land.end.4:
  %406 = phi i1 [ false, %land.end.5 ], [ %405, %land.rhs.4 ]
  call void @same(i8* bitcast ({ i64, [5 x i8] }* @.str.38 to i8*), i1 %406)
  %407 = load i32, i32* %fd.addr, align 4
  %408 = call i32 @nish_file_close(i32 %407)
  %409 = icmp slt i32 %408, 0
  %410 = sub i32 0, %408
  %411 = select i1 %409, i32 %410, i32 0
  %412 = icmp eq i32 %411, 0
  %413 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, i32 0, i32 0
  store i1 %412, i1* %413, align 1
  %414 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, i32 0, i32 1
  store i32 %411, i32* %414, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, %struct.nish_result.void.i32** %closeTwin.addr, align 8
  %415 = load i32, i32* %fd.addr, align 4
  %416 = call i32 @nish_file_close(i32 %415)
  %417 = icmp slt i32 %416, 0
  %418 = sub i32 0, %416
  %419 = select i1 %417, i32 %418, i32 0
  %420 = icmp eq i32 %419, 0
  %421 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.7, i32 0, i32 0
  store i1 %420, i1* %421, align 1
  %422 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.7, i32 0, i32 1
  store i32 %419, i32* %422, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.7, %struct.nish_result.void.i32** %closeReal.addr, align 8
  %423 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closeTwin.addr, align 8
  %424 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %423, i32 0, i32 0
  %425 = load i1, i1* %424, align 1
  %426 = xor i1 %425, true
  br i1 %426, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %427 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closeReal.addr, align 8
  %428 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %427, i32 0, i32 0
  %429 = load i1, i1* %428, align 1
  %430 = xor i1 %429, true
  br label %land.end.7

land.end.7:
  %431 = phi i1 [ false, %land.end.4 ], [ %430, %land.rhs.7 ]
  br i1 %431, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %432 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closeReal.addr, align 8
  %433 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %432, i32 0, i32 1
  %434 = load i32, i32* %433, align 4
  %435 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closeTwin.addr, align 8
  %436 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %435, i32 0, i32 1
  %437 = load i32, i32* %436, align 4
  %438 = icmp eq i32 %434, %437
  br label %land.end.6

land.end.6:
  %439 = phi i1 [ false, %land.end.7 ], [ %438, %land.rhs.6 ]
  call void @same(i8* bitcast ({ i64, [6 x i8] }* @.str.32 to i8*), i1 %439)
  %440 = load i8*, i8** %file.addr, align 8
  %441 = call i32 @nish_lstat_owner_mode_into(i8* %440, i64* %stat.out)
  %442 = load i64, i64* %stat.out, align 8
  %443 = call i8* @nish_alloc_struct(i64 24)
  %444 = bitcast i8* %443 to %struct.nish_result.i64.i32*
  %445 = icmp eq i32 %441, 0
  %446 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %444, i32 0, i32 0
  store i1 %445, i1* %446, align 1
  %447 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %444, i32 0, i32 1
  store i64 %442, i64* %447, align 8
  %448 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %444, i32 0, i32 2
  store i32 %441, i32* %448, align 4
  store %struct.nish_result.i64.i32* %444, %struct.nish_result.i64.i32** %om.addr, align 8
  %449 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %om.addr, align 8
  %450 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %449, i32 0, i32 0
  %451 = load i1, i1* %450, align 1
  br i1 %451, label %cond.true.12, label %cond.false.12

cond.true.12:
  %452 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %om.addr, align 8
  %453 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %452, i32 0, i32 1
  %454 = load i64, i64* %453, align 8
  %455 = load i8*, i8** %file.addr, align 8
  %456 = call i32 @nish_lstat_owner_mode_into(i8* %455, i64* %stat.out.1)
  %457 = load i64, i64* %stat.out.1, align 8
  %458 = call i8* @nish_alloc_struct(i64 24)
  %459 = bitcast i8* %458 to %struct.nish_result.i64.i32*
  %460 = icmp eq i32 %456, 0
  %461 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %459, i32 0, i32 0
  store i1 %460, i1* %461, align 1
  %462 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %459, i32 0, i32 1
  store i64 %457, i64* %462, align 8
  %463 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %459, i32 0, i32 2
  store i32 %456, i32* %463, align 4
  %464 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %459, i32 0, i32 0
  %465 = load i1, i1* %464, align 1
  br i1 %465, label %res.ok, label %res.alt

res.ok:
  %466 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %459, i32 0, i32 1
  %467 = load i64, i64* %466, align 8
  br label %res.end

res.alt:
  %468 = sext i32 -1 to i64
  br label %res.end

res.end:
  %469 = phi i64 [ %467, %res.ok ], [ %468, %res.alt ]
  %470 = icmp eq i64 %454, %469
  %471 = select i1 %470, i8* bitcast ({ i64, [5 x i8] }* @.str.23 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.24 to i8*)
  %472 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.39 to i8*), i8* %471)
  br label %cond.end.12

cond.false.12:
  %473 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %om.addr, align 8
  %474 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %473, i32 0, i32 2
  %475 = load i32, i32* %474, align 4
  %476 = call i8* @nish_str_from_i32(i32 %475)
  %477 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.40 to i8*), i8* %476)
  br label %cond.end.12

cond.end.12:
  %478 = phi i8* [ %472, %res.end ], [ %477, %cond.false.12 ]
  call void @nish_print(i8* %478)
  %479 = load i8*, i8** %dir.addr, align 8
  %480 = call i8* @nish_str_concat(i8* %479, i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*))
  %481 = call i32 @nish_lstat_owner_mode_into(i8* %480, i64* %stat.out.2)
  %482 = load i64, i64* %stat.out.2, align 8
  %483 = call i8* @nish_alloc_struct(i64 24)
  %484 = bitcast i8* %483 to %struct.nish_result.i64.i32*
  %485 = icmp eq i32 %481, 0
  %486 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %484, i32 0, i32 0
  store i1 %485, i1* %486, align 1
  %487 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %484, i32 0, i32 1
  store i64 %482, i64* %487, align 8
  %488 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %484, i32 0, i32 2
  store i32 %481, i32* %488, align 4
  store %struct.nish_result.i64.i32* %484, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %489 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %490 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %489, i32 0, i32 0
  %491 = load i1, i1* %490, align 1
  %492 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %493 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %492, i32 0, i32 0
  %494 = load i1, i1* %493, align 1
  br i1 %494, label %cond.true.13, label %cond.false.13

cond.true.13:
  br label %cond.end.13

cond.false.13:
  %495 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %496 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %495, i32 0, i32 2
  %497 = load i32, i32* %496, align 4
  br label %cond.end.13

cond.end.13:
  %498 = phi i32 [ 0, %cond.true.13 ], [ %497, %cond.false.13 ]
  call void @err(i8* bitcast ({ i64, [14 x i8] }* @.str.41 to i8*), i1 %491, i32 %498)
  %499 = load i8*, i8** %file.addr, align 8
  %500 = call i8* @nish_str_concat(i8* %499, i8* bitcast ({ i64, [3 x i8] }* @.str.42 to i8*))
  %501 = call i32 @nish_lstat_owner_mode_into(i8* %500, i64* %stat.out.3)
  %502 = load i64, i64* %stat.out.3, align 8
  %503 = call i8* @nish_alloc_struct(i64 24)
  %504 = bitcast i8* %503 to %struct.nish_result.i64.i32*
  %505 = icmp eq i32 %501, 0
  %506 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %504, i32 0, i32 0
  store i1 %505, i1* %506, align 1
  %507 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %504, i32 0, i32 1
  store i64 %502, i64* %507, align 8
  %508 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %504, i32 0, i32 2
  store i32 %501, i32* %508, align 4
  store %struct.nish_result.i64.i32* %504, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %509 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %510 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %509, i32 0, i32 0
  %511 = load i1, i1* %510, align 1
  %512 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %513 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %512, i32 0, i32 0
  %514 = load i1, i1* %513, align 1
  br i1 %514, label %cond.true.14, label %cond.false.14

cond.true.14:
  br label %cond.end.14

cond.false.14:
  %515 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %516 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %515, i32 0, i32 2
  %517 = load i32, i32* %516, align 4
  br label %cond.end.14

cond.end.14:
  %518 = phi i32 [ 0, %cond.true.14 ], [ %517, %cond.false.14 ]
  call void @err(i8* bitcast ({ i64, [21 x i8] }* @.str.43 to i8*), i1 %511, i32 %518)
  %519 = load i8*, i8** %file.addr, align 8
  %520 = trunc i64 0 to i8
  store i8 %520, i8* %chr.1, align 1
  %521 = call i8* @nish_str_new(i8* %chr.1, i64 1)
  %522 = call i8* @nish_str_concat(i8* %519, i8* %521)
  %523 = call i8* @nish_str_concat(i8* %522, i8* bitcast ({ i64, [2 x i8] }* @.str.20 to i8*))
  %524 = call i32 @nish_lstat_owner_mode_into(i8* %523, i64* %stat.out.4)
  %525 = load i64, i64* %stat.out.4, align 8
  %526 = call i8* @nish_alloc_struct(i64 24)
  %527 = bitcast i8* %526 to %struct.nish_result.i64.i32*
  %528 = icmp eq i32 %524, 0
  %529 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %527, i32 0, i32 0
  store i1 %528, i1* %529, align 1
  %530 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %527, i32 0, i32 1
  store i64 %525, i64* %530, align 8
  %531 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %527, i32 0, i32 2
  store i32 %524, i32* %531, align 4
  store %struct.nish_result.i64.i32* %527, %struct.nish_result.i64.i32** %omNul.addr, align 8
  %532 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNul.addr, align 8
  %533 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %532, i32 0, i32 0
  %534 = load i1, i1* %533, align 1
  %535 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNul.addr, align 8
  %536 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %535, i32 0, i32 0
  %537 = load i1, i1* %536, align 1
  br i1 %537, label %cond.true.15, label %cond.false.15

cond.true.15:
  br label %cond.end.15

cond.false.15:
  %538 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNul.addr, align 8
  %539 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %538, i32 0, i32 2
  %540 = load i32, i32* %539, align 4
  br label %cond.end.15

cond.end.15:
  %541 = phi i32 [ 0, %cond.true.15 ], [ %540, %cond.false.15 ]
  call void @err(i8* bitcast ({ i64, [17 x i8] }* @.str.44 to i8*), i1 %534, i32 %541)
  %542 = load i8*, i8** %dir.addr, align 8
  %543 = call i8* @nish_str_concat(i8* %542, i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*))
  %544 = call i32 @nish_lstat_owner_mode_into(i8* %543, i64* %stat.out.5)
  %545 = load i64, i64* %stat.out.5, align 8
  %546 = call i8* @nish_alloc_struct(i64 24)
  %547 = bitcast i8* %546 to %struct.nish_result.i64.i32*
  %548 = icmp eq i32 %544, 0
  %549 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %547, i32 0, i32 0
  store i1 %548, i1* %549, align 1
  %550 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %547, i32 0, i32 1
  store i64 %545, i64* %550, align 8
  %551 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %547, i32 0, i32 2
  store i32 %544, i32* %551, align 4
  store %struct.nish_result.i64.i32* %547, %struct.nish_result.i64.i32** %omReal.addr, align 8
  %552 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %553 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %552, i32 0, i32 0
  %554 = load i1, i1* %553, align 1
  %555 = xor i1 %554, true
  br i1 %555, label %land.rhs.9, label %land.end.9

land.rhs.9:
  %556 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omReal.addr, align 8
  %557 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %556, i32 0, i32 0
  %558 = load i1, i1* %557, align 1
  %559 = xor i1 %558, true
  br label %land.end.9

land.end.9:
  %560 = phi i1 [ false, %cond.end.15 ], [ %559, %land.rhs.9 ]
  br i1 %560, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %561 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omReal.addr, align 8
  %562 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %561, i32 0, i32 2
  %563 = load i32, i32* %562, align 4
  %564 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %565 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %564, i32 0, i32 2
  %566 = load i32, i32* %565, align 4
  %567 = icmp eq i32 %563, %566
  br label %land.end.8

land.end.8:
  %568 = phi i1 [ false, %land.end.9 ], [ %567, %land.rhs.8 ]
  call void @same(i8* bitcast ({ i64, [6 x i8] }* @.str.45 to i8*), i1 %568)
  %569 = load i8*, i8** %file.addr, align 8
  %570 = call i32 @nish_stat_mtime_into(i8* %569, double* %stat.out.6)
  %571 = load double, double* %stat.out.6, align 8
  %572 = call i8* @nish_alloc_struct(i64 24)
  %573 = bitcast i8* %572 to %struct.nish_result.f64.i32*
  %574 = icmp eq i32 %570, 0
  %575 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %573, i32 0, i32 0
  store i1 %574, i1* %575, align 1
  %576 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %573, i32 0, i32 1
  store double %571, double* %576, align 8
  %577 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %573, i32 0, i32 2
  store i32 %570, i32* %577, align 4
  store %struct.nish_result.f64.i32* %573, %struct.nish_result.f64.i32** %mt.addr, align 8
  %578 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %579 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %578, i32 0, i32 0
  %580 = load i1, i1* %579, align 1
  br i1 %580, label %cond.true.16, label %cond.false.16

cond.true.16:
  %581 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %582 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %581, i32 0, i32 1
  %583 = load double, double* %582, align 8
  %584 = load i8*, i8** %file.addr, align 8
  %585 = call i32 @nish_stat_mtime_into(i8* %584, double* %stat.out.7)
  %586 = load double, double* %stat.out.7, align 8
  %587 = call i8* @nish_alloc_struct(i64 24)
  %588 = bitcast i8* %587 to %struct.nish_result.f64.i32*
  %589 = icmp eq i32 %585, 0
  %590 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %588, i32 0, i32 0
  store i1 %589, i1* %590, align 1
  %591 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %588, i32 0, i32 1
  store double %586, double* %591, align 8
  %592 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %588, i32 0, i32 2
  store i32 %585, i32* %592, align 4
  %593 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %588, i32 0, i32 0
  %594 = load i1, i1* %593, align 1
  br i1 %594, label %res.ok.1, label %res.alt.1

res.ok.1:
  %595 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %588, i32 0, i32 1
  %596 = load double, double* %595, align 8
  br label %res.end.1

res.alt.1:
  %597 = fneg double 0x3FF0000000000000
  br label %res.end.1

res.end.1:
  %598 = phi double [ %596, %res.ok.1 ], [ %597, %res.alt.1 ]
  %599 = fcmp oeq double %583, %598
  br i1 %599, label %land.rhs.10, label %land.end.10

land.rhs.10:
  %600 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %601 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %600, i32 0, i32 1
  %602 = load double, double* %601, align 8
  %603 = fcmp ogt double %602, 0x0000000000000000
  br label %land.end.10

land.end.10:
  %604 = phi i1 [ false, %res.end.1 ], [ %603, %land.rhs.10 ]
  %605 = select i1 %604, i8* bitcast ({ i64, [5 x i8] }* @.str.23 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.24 to i8*)
  %606 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.46 to i8*), i8* %605)
  br label %cond.end.16

cond.false.16:
  %607 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %608 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %607, i32 0, i32 2
  %609 = load i32, i32* %608, align 4
  %610 = call i8* @nish_str_from_i32(i32 %609)
  %611 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.47 to i8*), i8* %610)
  br label %cond.end.16

cond.end.16:
  %612 = phi i8* [ %606, %land.end.10 ], [ %611, %cond.false.16 ]
  call void @nish_print(i8* %612)
  %613 = load i8*, i8** %dir.addr, align 8
  %614 = call i8* @nish_str_concat(i8* %613, i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*))
  %615 = call i32 @nish_stat_mtime_into(i8* %614, double* %stat.out.8)
  %616 = load double, double* %stat.out.8, align 8
  %617 = call i8* @nish_alloc_struct(i64 24)
  %618 = bitcast i8* %617 to %struct.nish_result.f64.i32*
  %619 = icmp eq i32 %615, 0
  %620 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %618, i32 0, i32 0
  store i1 %619, i1* %620, align 1
  %621 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %618, i32 0, i32 1
  store double %616, double* %621, align 8
  %622 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %618, i32 0, i32 2
  store i32 %615, i32* %622, align 4
  store %struct.nish_result.f64.i32* %618, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %623 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %624 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %623, i32 0, i32 0
  %625 = load i1, i1* %624, align 1
  %626 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %627 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %626, i32 0, i32 0
  %628 = load i1, i1* %627, align 1
  br i1 %628, label %cond.true.17, label %cond.false.17

cond.true.17:
  br label %cond.end.17

cond.false.17:
  %629 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %630 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %629, i32 0, i32 2
  %631 = load i32, i32* %630, align 4
  br label %cond.end.17

cond.end.17:
  %632 = phi i32 [ 0, %cond.true.17 ], [ %631, %cond.false.17 ]
  call void @err(i8* bitcast ({ i64, [14 x i8] }* @.str.48 to i8*), i1 %625, i32 %632)
  %633 = load i8*, i8** %file.addr, align 8
  %634 = trunc i64 0 to i8
  store i8 %634, i8* %chr.2, align 1
  %635 = call i8* @nish_str_new(i8* %chr.2, i64 1)
  %636 = call i8* @nish_str_concat(i8* %633, i8* %635)
  %637 = call i8* @nish_str_concat(i8* %636, i8* bitcast ({ i64, [2 x i8] }* @.str.20 to i8*))
  %638 = call i32 @nish_stat_mtime_into(i8* %637, double* %stat.out.9)
  %639 = load double, double* %stat.out.9, align 8
  %640 = call i8* @nish_alloc_struct(i64 24)
  %641 = bitcast i8* %640 to %struct.nish_result.f64.i32*
  %642 = icmp eq i32 %638, 0
  %643 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %641, i32 0, i32 0
  store i1 %642, i1* %643, align 1
  %644 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %641, i32 0, i32 1
  store double %639, double* %644, align 8
  %645 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %641, i32 0, i32 2
  store i32 %638, i32* %645, align 4
  store %struct.nish_result.f64.i32* %641, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %646 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %647 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %646, i32 0, i32 0
  %648 = load i1, i1* %647, align 1
  %649 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %650 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %649, i32 0, i32 0
  %651 = load i1, i1* %650, align 1
  br i1 %651, label %cond.true.18, label %cond.false.18

cond.true.18:
  br label %cond.end.18

cond.false.18:
  %652 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %653 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %652, i32 0, i32 2
  %654 = load i32, i32* %653, align 4
  br label %cond.end.18

cond.end.18:
  %655 = phi i32 [ 0, %cond.true.18 ], [ %654, %cond.false.18 ]
  call void @err(i8* bitcast ({ i64, [17 x i8] }* @.str.49 to i8*), i1 %648, i32 %655)
  %656 = load i8*, i8** %dir.addr, align 8
  %657 = call i8* @nish_str_concat(i8* %656, i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*))
  %658 = call i32 @nish_stat_mtime_into(i8* %657, double* %stat.out.10)
  %659 = load double, double* %stat.out.10, align 8
  %660 = call i8* @nish_alloc_struct(i64 24)
  %661 = bitcast i8* %660 to %struct.nish_result.f64.i32*
  %662 = icmp eq i32 %658, 0
  %663 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %661, i32 0, i32 0
  store i1 %662, i1* %663, align 1
  %664 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %661, i32 0, i32 1
  store double %659, double* %664, align 8
  %665 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %661, i32 0, i32 2
  store i32 %658, i32* %665, align 4
  store %struct.nish_result.f64.i32* %661, %struct.nish_result.f64.i32** %mtReal.addr, align 8
  %666 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %667 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %666, i32 0, i32 0
  %668 = load i1, i1* %667, align 1
  %669 = xor i1 %668, true
  br i1 %669, label %land.rhs.12, label %land.end.12

land.rhs.12:
  %670 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtReal.addr, align 8
  %671 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %670, i32 0, i32 0
  %672 = load i1, i1* %671, align 1
  %673 = xor i1 %672, true
  br label %land.end.12

land.end.12:
  %674 = phi i1 [ false, %cond.end.18 ], [ %673, %land.rhs.12 ]
  br i1 %674, label %land.rhs.11, label %land.end.11

land.rhs.11:
  %675 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtReal.addr, align 8
  %676 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %675, i32 0, i32 2
  %677 = load i32, i32* %676, align 4
  %678 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %679 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %678, i32 0, i32 2
  %680 = load i32, i32* %679, align 4
  %681 = icmp eq i32 %677, %680
  br label %land.end.11

land.end.11:
  %682 = phi i1 [ false, %land.end.12 ], [ %681, %land.rhs.11 ]
  call void @same(i8* bitcast ({ i64, [6 x i8] }* @.str.50 to i8*), i1 %682)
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
