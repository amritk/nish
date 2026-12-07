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
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #3
declare noundef i64 @nish_arena_mark() #3
declare void @nish_arena_release(i64 noundef) #3
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #3
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #3
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #3
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_mkdir(i8* noundef nonnull readonly align 8 nocapture) #3
declare noundef i32 @nish_spawn(%struct.nish_array* noundef nonnull align 8) #0
declare noundef i32 @nish_file_open(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_file_read_at(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef, i64 noundef, i64 noundef) #0
declare noundef i64 @nish_file_size(i32 noundef) #0
declare noundef i32 @nish_file_close(i32 noundef) #0
declare double @nish_stat_mtime(i8* noundef nonnull readonly align 8 nocapture) #3
declare noundef i32 @nish_stat_mtime_into(i8* noundef nonnull readonly align 8 nocapture, double* noundef nonnull nocapture writeonly) #3
declare i64 @nish_lstat_owner_mode(i8* noundef nonnull readonly align 8 nocapture) #3
declare noundef i32 @nish_lstat_owner_mode_into(i8* noundef nonnull readonly align 8 nocapture, i64* noundef nonnull nocapture writeonly) #3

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

define internal noundef i64 @negated(i32 noundef %e) #1 {
entry:
  %0 = sext i32 0 to i64
  %1 = sext i32 %e to i64
  %2 = sub nsw i64 %0, %1
  ret i64 %2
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
  %file.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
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
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %again.addr = alloca %struct.nish_result.void.i32*, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %sizeClosed.addr = alloca %struct.nish_result.i64.i32*, align 8
  %readClosed.addr = alloca %struct.nish_result.str.i32*, align 8
  %openTwin.addr = alloca %struct.nish_result.i32.i32*, align 8
  %sizeTwin.addr = alloca %struct.nish_result.i64.i32*, align 8
  %window.addr = alloca %struct.nish_array*, align 8
  %readTwin.addr = alloca %struct.nish_result.i32.i32*, align 8
  %closeTwin.addr = alloca %struct.nish_result.void.i32*, align 8
  %nish_result.void.i32.obj.3 = alloca %struct.nish_result.void.i32, align 8
  %om.addr = alloca %struct.nish_result.i64.i32*, align 8
  %stat.out = alloca i64, align 8
  %omGone.addr = alloca %struct.nish_result.i64.i32*, align 8
  %stat.out.1 = alloca i64, align 8
  %omNotDir.addr = alloca %struct.nish_result.i64.i32*, align 8
  %stat.out.2 = alloca i64, align 8
  %omNul.addr = alloca %struct.nish_result.i64.i32*, align 8
  %stat.out.3 = alloca i64, align 8
  %chr.1 = alloca i8, align 1
  %mt.addr = alloca %struct.nish_result.f64.i32*, align 8
  %stat.out.4 = alloca double, align 8
  %mtGone.addr = alloca %struct.nish_result.f64.i32*, align 8
  %stat.out.5 = alloca double, align 8
  %mtNul.addr = alloca %struct.nish_result.f64.i32*, align 8
  %stat.out.6 = alloca double, align 8
  %chr.2 = alloca i8, align 1
  %mtTwin.addr = alloca double, align 8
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
  %12 = call zeroext i1 @nish_mkdir(i8* bitcast ({ i64, [6 x i8] }* @.str.9 to i8*))
  %13 = call zeroext i1 @nish_mkdir(i8* bitcast ({ i64, [11 x i8] }* @.str.10 to i8*))
  %14 = load i8*, i8** %dir.addr, align 8
  %15 = call zeroext i1 @nish_mkdir(i8* %14)
  %16 = load i8*, i8** %dir.addr, align 8
  %17 = call i8* @nish_str_concat(i8* %16, i8* bitcast ({ i64, [7 x i8] }* @.str.11 to i8*))
  store i8* %17, i8** %file.addr, align 8
  %18 = load i8*, i8** %file.addr, align 8
  %19 = call i32 @nish_write_file(i8* %18, i8* bitcast ({ i64, [12 x i8] }* @.str.12 to i8*))
  %20 = icmp eq i32 %19, 0
  %21 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %20, i1* %21, align 1
  %22 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %19, i32* %22, align 4
  %23 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %24 = load i1, i1* %23, align 1
  %25 = xor i1 %24, true
  br i1 %25, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %26 = load i8*, i8** %file.addr, align 8
  %27 = call i32 @nish_file_open(i8* %26)
  %28 = call i8* @nish_alloc_struct(i64 12)
  %29 = bitcast i8* %28 to %struct.nish_result.i32.i32*
  %30 = icmp sge i32 %27, 0
  %31 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %29, i32 0, i32 0
  store i1 %30, i1* %31, align 1
  %32 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %29, i32 0, i32 1
  store i32 %27, i32* %32, align 4
  %33 = sub i32 0, %27
  %34 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %29, i32 0, i32 2
  store i32 %33, i32* %34, align 4
  store %struct.nish_result.i32.i32* %29, %struct.nish_result.i32.i32** %opened.addr, align 8
  %35 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %36 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %35, i32 0, i32 0
  %37 = load i1, i1* %36, align 1
  %38 = xor i1 %37, true
  br i1 %38, label %if.then.1, label %if.end.1

if.then.1:
  %39 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %40 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %39, i32 0, i32 2
  %41 = load i32, i32* %40, align 4
  %42 = call i8* @nish_str_from_i32(i32 %41)
  %43 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.13 to i8*), i8* %42)
  call void @nish_print(i8* %43)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %44 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %45 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %44, i32 0, i32 1
  %46 = load i32, i32* %45, align 4
  store i32 %46, i32* %fd.addr, align 4
  %47 = load i32, i32* %fd.addr, align 4
  %48 = icmp sge i32 %47, 0
  br i1 %48, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %49 = phi i8* [ bitcast ({ i64, [13 x i8] }* @.str.15 to i8*), %cond.true ], [ bitcast ({ i64, [9 x i8] }* @.str.16 to i8*), %cond.false ]
  %50 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*), i8* %49)
  call void @nish_print(i8* %50)
  %51 = load i8*, i8** %dir.addr, align 8
  %52 = call i8* @nish_str_concat(i8* %51, i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*))
  %53 = call i32 @nish_file_open(i8* %52)
  %54 = call i8* @nish_alloc_struct(i64 12)
  %55 = bitcast i8* %54 to %struct.nish_result.i32.i32*
  %56 = icmp sge i32 %53, 0
  %57 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %55, i32 0, i32 0
  store i1 %56, i1* %57, align 1
  %58 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %55, i32 0, i32 1
  store i32 %53, i32* %58, align 4
  %59 = sub i32 0, %53
  %60 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %55, i32 0, i32 2
  store i32 %59, i32* %60, align 4
  store %struct.nish_result.i32.i32* %55, %struct.nish_result.i32.i32** %missing.addr, align 8
  %61 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %62 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %61, i32 0, i32 0
  %63 = load i1, i1* %62, align 1
  %64 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %65 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %64, i32 0, i32 0
  %66 = load i1, i1* %65, align 1
  br i1 %66, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  %67 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %68 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %67, i32 0, i32 2
  %69 = load i32, i32* %68, align 4
  br label %cond.end.1

cond.end.1:
  %70 = phi i32 [ 0, %cond.true.1 ], [ %69, %cond.false.1 ]
  call void @err(i8* bitcast ({ i64, [13 x i8] }* @.str.18 to i8*), i1 %63, i32 %70)
  %71 = load i8*, i8** %dir.addr, align 8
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
  store %struct.nish_result.i32.i32* %74, %struct.nish_result.i32.i32** %isDir.addr, align 8
  %80 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %isDir.addr, align 8
  %81 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %80, i32 0, i32 0
  %82 = load i1, i1* %81, align 1
  %83 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %isDir.addr, align 8
  %84 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %83, i32 0, i32 0
  %85 = load i1, i1* %84, align 1
  br i1 %85, label %cond.true.2, label %cond.false.2

cond.true.2:
  br label %cond.end.2

cond.false.2:
  %86 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %isDir.addr, align 8
  %87 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %86, i32 0, i32 2
  %88 = load i32, i32* %87, align 4
  br label %cond.end.2

cond.end.2:
  %89 = phi i32 [ 0, %cond.true.2 ], [ %88, %cond.false.2 ]
  call void @err(i8* bitcast ({ i64, [17 x i8] }* @.str.19 to i8*), i1 %82, i32 %89)
  %90 = load i8*, i8** %file.addr, align 8
  %91 = trunc i64 0 to i8
  store i8 %91, i8* %chr, align 1
  %92 = call i8* @nish_str_new(i8* %chr, i64 1)
  %93 = call i8* @nish_str_concat(i8* %90, i8* %92)
  %94 = call i8* @nish_str_concat(i8* %93, i8* bitcast ({ i64, [2 x i8] }* @.str.20 to i8*))
  %95 = call i32 @nish_file_open(i8* %94)
  %96 = call i8* @nish_alloc_struct(i64 12)
  %97 = bitcast i8* %96 to %struct.nish_result.i32.i32*
  %98 = icmp sge i32 %95, 0
  %99 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %97, i32 0, i32 0
  store i1 %98, i1* %99, align 1
  %100 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %97, i32 0, i32 1
  store i32 %95, i32* %100, align 4
  %101 = sub i32 0, %95
  %102 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %97, i32 0, i32 2
  store i32 %101, i32* %102, align 4
  store %struct.nish_result.i32.i32* %97, %struct.nish_result.i32.i32** %nul.addr, align 8
  %103 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %nul.addr, align 8
  %104 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %103, i32 0, i32 0
  %105 = load i1, i1* %104, align 1
  %106 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %nul.addr, align 8
  %107 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %106, i32 0, i32 0
  %108 = load i1, i1* %107, align 1
  br i1 %108, label %cond.true.3, label %cond.false.3

cond.true.3:
  br label %cond.end.3

cond.false.3:
  %109 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %nul.addr, align 8
  %110 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %109, i32 0, i32 2
  %111 = load i32, i32* %110, align 4
  br label %cond.end.3

cond.end.3:
  %112 = phi i32 [ 0, %cond.true.3 ], [ %111, %cond.false.3 ]
  call void @err(i8* bitcast ({ i64, [16 x i8] }* @.str.21 to i8*), i1 %105, i32 %112)
  %113 = load i32, i32* %fd.addr, align 4
  %114 = call i64 @nish_file_size(i32 %113)
  %115 = icmp slt i64 %114, 0
  %116 = sub i64 0, %114
  %117 = trunc i64 %116 to i32
  %118 = select i1 %115, i32 %117, i32 0
  %119 = call i8* @nish_alloc_struct(i64 24)
  %120 = bitcast i8* %119 to %struct.nish_result.i64.i32*
  %121 = icmp eq i32 %118, 0
  %122 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %120, i32 0, i32 0
  store i1 %121, i1* %122, align 1
  %123 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %120, i32 0, i32 1
  store i64 %114, i64* %123, align 8
  %124 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %120, i32 0, i32 2
  store i32 %118, i32* %124, align 4
  store %struct.nish_result.i64.i32* %120, %struct.nish_result.i64.i32** %size.addr, align 8
  %125 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %126 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %125, i32 0, i32 0
  %127 = load i1, i1* %126, align 1
  br i1 %127, label %cond.true.4, label %cond.false.4

cond.true.4:
  %128 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %129 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %128, i32 0, i32 1
  %130 = load i64, i64* %129, align 8
  %131 = sext i32 11 to i64
  %132 = icmp eq i64 %130, %131
  %133 = select i1 %132, i8* bitcast ({ i64, [5 x i8] }* @.str.23 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.24 to i8*)
  %134 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.22 to i8*), i8* %133)
  br label %cond.end.4

cond.false.4:
  %135 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %136 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %135, i32 0, i32 2
  %137 = load i32, i32* %136, align 4
  %138 = call i8* @nish_str_from_i32(i32 %137)
  %139 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.25 to i8*), i8* %138)
  br label %cond.end.4

cond.end.4:
  %140 = phi i8* [ %134, %cond.true.4 ], [ %139, %cond.false.4 ]
  call void @nish_print(i8* %140)
  %141 = load i32, i32* %fd.addr, align 4
  %142 = sext i32 6 to i64
  %143 = call %struct.nish_result.str.i32* @readAt(i32 %141, i64 %142)
  store %struct.nish_result.str.i32* %143, %struct.nish_result.str.i32** %read.addr, align 8
  %144 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %145 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %144, i32 0, i32 0
  %146 = load i1, i1* %145, align 1
  br i1 %146, label %cond.true.5, label %cond.false.5

cond.true.5:
  %147 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %148 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %147, i32 0, i32 1
  %149 = load i8*, i8** %148, align 8
  %150 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.26 to i8*), i8* %149)
  %151 = call i8* @nish_str_concat(i8* %150, i8* bitcast ({ i64, [2 x i8] }* @.str.27 to i8*))
  br label %cond.end.5

cond.false.5:
  %152 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %153 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %152, i32 0, i32 2
  %154 = load i32, i32* %153, align 4
  %155 = call i8* @nish_str_from_i32(i32 %154)
  %156 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.28 to i8*), i8* %155)
  br label %cond.end.5

cond.end.5:
  %157 = phi i8* [ %151, %cond.true.5 ], [ %156, %cond.false.5 ]
  call void @nish_print(i8* %157)
  %158 = load i32, i32* %fd.addr, align 4
  %159 = sext i32 11 to i64
  %160 = call %struct.nish_result.str.i32* @readAt(i32 %158, i64 %159)
  store %struct.nish_result.str.i32* %160, %struct.nish_result.str.i32** %end.addr, align 8
  %161 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %end.addr, align 8
  %162 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %161, i32 0, i32 0
  %163 = load i1, i1* %162, align 1
  br i1 %163, label %cond.true.6, label %cond.false.6

cond.true.6:
  %164 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %end.addr, align 8
  %165 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %164, i32 0, i32 1
  %166 = load i8*, i8** %165, align 8
  %167 = call i8* @nish_str_concat(i8* bitcast ({ i64, [19 x i8] }* @.str.29 to i8*), i8* %166)
  %168 = call i8* @nish_str_concat(i8* %167, i8* bitcast ({ i64, [2 x i8] }* @.str.27 to i8*))
  br label %cond.end.6

cond.false.6:
  %169 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %end.addr, align 8
  %170 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %169, i32 0, i32 2
  %171 = load i32, i32* %170, align 4
  %172 = call i8* @nish_str_from_i32(i32 %171)
  %173 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.30 to i8*), i8* %172)
  br label %cond.end.6

cond.end.6:
  %174 = phi i8* [ %168, %cond.true.6 ], [ %173, %cond.false.6 ]
  call void @nish_print(i8* %174)
  %175 = load i32, i32* %fd.addr, align 4
  %176 = sext i32 -1 to i64
  %177 = call %struct.nish_result.str.i32* @readAt(i32 %175, i64 %176)
  store %struct.nish_result.str.i32* %177, %struct.nish_result.str.i32** %before.addr, align 8
  %178 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %before.addr, align 8
  %179 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %178, i32 0, i32 0
  %180 = load i1, i1* %179, align 1
  %181 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %before.addr, align 8
  %182 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %181, i32 0, i32 0
  %183 = load i1, i1* %182, align 1
  br i1 %183, label %cond.true.7, label %cond.false.7

cond.true.7:
  br label %cond.end.7

cond.false.7:
  %184 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %before.addr, align 8
  %185 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %184, i32 0, i32 2
  %186 = load i32, i32* %185, align 4
  br label %cond.end.7

cond.end.7:
  %187 = phi i32 [ 0, %cond.true.7 ], [ %186, %cond.false.7 ]
  call void @err(i8* bitcast ({ i64, [22 x i8] }* @.str.31 to i8*), i1 %180, i32 %187)
  %188 = load i32, i32* %fd.addr, align 4
  %189 = call i32 @nish_file_close(i32 %188)
  %190 = icmp slt i32 %189, 0
  %191 = sub i32 0, %189
  %192 = select i1 %190, i32 %191, i32 0
  %193 = icmp eq i32 %192, 0
  %194 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %193, i1* %194, align 1
  %195 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %192, i32* %195, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, %struct.nish_result.void.i32** %closed.addr, align 8
  %196 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %197 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %196, i32 0, i32 0
  %198 = load i1, i1* %197, align 1
  %199 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %200 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %199, i32 0, i32 0
  %201 = load i1, i1* %200, align 1
  br i1 %201, label %cond.true.8, label %cond.false.8

cond.true.8:
  br label %cond.end.8

cond.false.8:
  %202 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %203 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %202, i32 0, i32 1
  %204 = load i32, i32* %203, align 4
  br label %cond.end.8

cond.end.8:
  %205 = phi i32 [ 0, %cond.true.8 ], [ %204, %cond.false.8 ]
  call void @err(i8* bitcast ({ i64, [6 x i8] }* @.str.32 to i8*), i1 %198, i32 %205)
  %206 = load i32, i32* %fd.addr, align 4
  %207 = call i32 @nish_file_close(i32 %206)
  %208 = icmp slt i32 %207, 0
  %209 = sub i32 0, %207
  %210 = select i1 %208, i32 %209, i32 0
  %211 = icmp eq i32 %210, 0
  %212 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %211, i1* %212, align 1
  %213 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %210, i32* %213, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, %struct.nish_result.void.i32** %again.addr, align 8
  %214 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %215 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %214, i32 0, i32 0
  %216 = load i1, i1* %215, align 1
  %217 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %218 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %217, i32 0, i32 0
  %219 = load i1, i1* %218, align 1
  br i1 %219, label %cond.true.9, label %cond.false.9

cond.true.9:
  br label %cond.end.9

cond.false.9:
  %220 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %221 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %220, i32 0, i32 1
  %222 = load i32, i32* %221, align 4
  br label %cond.end.9

cond.end.9:
  %223 = phi i32 [ 0, %cond.true.9 ], [ %222, %cond.false.9 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.33 to i8*), i1 %216, i32 %223)
  %224 = load i32, i32* %fd.addr, align 4
  %225 = call i64 @nish_file_size(i32 %224)
  %226 = icmp slt i64 %225, 0
  %227 = sub i64 0, %225
  %228 = trunc i64 %227 to i32
  %229 = select i1 %226, i32 %228, i32 0
  %230 = call i8* @nish_alloc_struct(i64 24)
  %231 = bitcast i8* %230 to %struct.nish_result.i64.i32*
  %232 = icmp eq i32 %229, 0
  %233 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %231, i32 0, i32 0
  store i1 %232, i1* %233, align 1
  %234 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %231, i32 0, i32 1
  store i64 %225, i64* %234, align 8
  %235 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %231, i32 0, i32 2
  store i32 %229, i32* %235, align 4
  store %struct.nish_result.i64.i32* %231, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %236 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %237 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %236, i32 0, i32 0
  %238 = load i1, i1* %237, align 1
  %239 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %240 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %239, i32 0, i32 0
  %241 = load i1, i1* %240, align 1
  br i1 %241, label %cond.true.10, label %cond.false.10

cond.true.10:
  br label %cond.end.10

cond.false.10:
  %242 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %243 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %242, i32 0, i32 2
  %244 = load i32, i32* %243, align 4
  br label %cond.end.10

cond.end.10:
  %245 = phi i32 [ 0, %cond.true.10 ], [ %244, %cond.false.10 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.34 to i8*), i1 %238, i32 %245)
  %246 = load i32, i32* %fd.addr, align 4
  %247 = sext i32 0 to i64
  %248 = call %struct.nish_result.str.i32* @readAt(i32 %246, i64 %247)
  store %struct.nish_result.str.i32* %248, %struct.nish_result.str.i32** %readClosed.addr, align 8
  %249 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %readClosed.addr, align 8
  %250 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %249, i32 0, i32 0
  %251 = load i1, i1* %250, align 1
  %252 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %readClosed.addr, align 8
  %253 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %252, i32 0, i32 0
  %254 = load i1, i1* %253, align 1
  br i1 %254, label %cond.true.11, label %cond.false.11

cond.true.11:
  br label %cond.end.11

cond.false.11:
  %255 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %readClosed.addr, align 8
  %256 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %255, i32 0, i32 2
  %257 = load i32, i32* %256, align 4
  br label %cond.end.11

cond.end.11:
  %258 = phi i32 [ 0, %cond.true.11 ], [ %257, %cond.false.11 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.35 to i8*), i1 %251, i32 %258)
  %259 = load i8*, i8** %dir.addr, align 8
  %260 = call i8* @nish_str_concat(i8* %259, i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*))
  %261 = call i32 @nish_file_open(i8* %260)
  %262 = call i8* @nish_alloc_struct(i64 12)
  %263 = bitcast i8* %262 to %struct.nish_result.i32.i32*
  %264 = icmp sge i32 %261, 0
  %265 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %263, i32 0, i32 0
  store i1 %264, i1* %265, align 1
  %266 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %263, i32 0, i32 1
  store i32 %261, i32* %266, align 4
  %267 = sub i32 0, %261
  %268 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %263, i32 0, i32 2
  store i32 %267, i32* %268, align 4
  store %struct.nish_result.i32.i32* %263, %struct.nish_result.i32.i32** %openTwin.addr, align 8
  %269 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %openTwin.addr, align 8
  %270 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %269, i32 0, i32 0
  %271 = load i1, i1* %270, align 1
  %272 = xor i1 %271, true
  br i1 %272, label %land.rhs, label %land.end

land.rhs:
  %273 = load i8*, i8** %dir.addr, align 8
  %274 = call i8* @nish_str_concat(i8* %273, i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*))
  %275 = call i32 @nish_file_open(i8* %274)
  %276 = sext i32 %275 to i64
  %277 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %openTwin.addr, align 8
  %278 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %277, i32 0, i32 2
  %279 = load i32, i32* %278, align 4
  %280 = call i64 @negated(i32 %279)
  %281 = icmp eq i64 %276, %280
  br label %land.end

land.end:
  %282 = phi i1 [ false, %cond.end.11 ], [ %281, %land.rhs ]
  call void @same(i8* bitcast ({ i64, [5 x i8] }* @.str.36 to i8*), i1 %282)
  %283 = load i32, i32* %fd.addr, align 4
  %284 = call i64 @nish_file_size(i32 %283)
  %285 = icmp slt i64 %284, 0
  %286 = sub i64 0, %284
  %287 = trunc i64 %286 to i32
  %288 = select i1 %285, i32 %287, i32 0
  %289 = call i8* @nish_alloc_struct(i64 24)
  %290 = bitcast i8* %289 to %struct.nish_result.i64.i32*
  %291 = icmp eq i32 %288, 0
  %292 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %290, i32 0, i32 0
  store i1 %291, i1* %292, align 1
  %293 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %290, i32 0, i32 1
  store i64 %284, i64* %293, align 8
  %294 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %290, i32 0, i32 2
  store i32 %288, i32* %294, align 4
  store %struct.nish_result.i64.i32* %290, %struct.nish_result.i64.i32** %sizeTwin.addr, align 8
  %295 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeTwin.addr, align 8
  %296 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %295, i32 0, i32 0
  %297 = load i1, i1* %296, align 1
  %298 = xor i1 %297, true
  br i1 %298, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %299 = load i32, i32* %fd.addr, align 4
  %300 = call i64 @nish_file_size(i32 %299)
  %301 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeTwin.addr, align 8
  %302 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %301, i32 0, i32 2
  %303 = load i32, i32* %302, align 4
  %304 = call i64 @negated(i32 %303)
  %305 = icmp eq i64 %300, %304
  br label %land.end.1

land.end.1:
  %306 = phi i1 [ false, %land.end ], [ %305, %land.rhs.1 ]
  call void @same(i8* bitcast ({ i64, [5 x i8] }* @.str.37 to i8*), i1 %306)
  %307 = call i8* @nish_alloc_struct(i64 24)
  %308 = bitcast i8* %307 to %struct.nish_array*
  %309 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %308, i64 0, i32 0
  store i64 8, i64* %309, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %310 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %308, i64 0, i32 1
  store i64 8, i64* %310, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %311 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memset.p0i8.i64(i8* align 8 %311, i8 0, i64 8, i1 false), !alias.scope !4, !noalias !3
  %312 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %308, i64 0, i32 2
  store i8* %311, i8** %312, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %308, %struct.nish_array** %window.addr, align 8
  %313 = load i32, i32* %fd.addr, align 4
  %314 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %315 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %316 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %315, i64 0, i32 0
  %317 = load i64, i64* %316, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %318 = trunc i64 %317 to i32
  %319 = sext i32 %318 to i64
  %320 = sext i32 0 to i64
  %321 = call i32 @nish_file_read_at(i32 %313, %struct.nish_array* %314, i64 0, i64 %319, i64 %320)
  %322 = call i8* @nish_alloc_struct(i64 12)
  %323 = bitcast i8* %322 to %struct.nish_result.i32.i32*
  %324 = icmp sge i32 %321, 0
  %325 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %323, i32 0, i32 0
  store i1 %324, i1* %325, align 1
  %326 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %323, i32 0, i32 1
  store i32 %321, i32* %326, align 4
  %327 = sub i32 0, %321
  %328 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %323, i32 0, i32 2
  store i32 %327, i32* %328, align 4
  store %struct.nish_result.i32.i32* %323, %struct.nish_result.i32.i32** %readTwin.addr, align 8
  %329 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readTwin.addr, align 8
  %330 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %329, i32 0, i32 0
  %331 = load i1, i1* %330, align 1
  %332 = xor i1 %331, true
  br i1 %332, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %333 = load i32, i32* %fd.addr, align 4
  %334 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %335 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %336 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %335, i64 0, i32 0
  %337 = load i64, i64* %336, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %338 = trunc i64 %337 to i32
  %339 = sext i32 %338 to i64
  %340 = sext i32 0 to i64
  %341 = call i32 @nish_file_read_at(i32 %333, %struct.nish_array* %334, i64 0, i64 %339, i64 %340)
  %342 = sext i32 %341 to i64
  %343 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readTwin.addr, align 8
  %344 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %343, i32 0, i32 2
  %345 = load i32, i32* %344, align 4
  %346 = call i64 @negated(i32 %345)
  %347 = icmp eq i64 %342, %346
  br label %land.end.2

land.end.2:
  %348 = phi i1 [ false, %land.end.1 ], [ %347, %land.rhs.2 ]
  call void @same(i8* bitcast ({ i64, [5 x i8] }* @.str.38 to i8*), i1 %348)
  %349 = load i32, i32* %fd.addr, align 4
  %350 = call i32 @nish_file_close(i32 %349)
  %351 = icmp slt i32 %350, 0
  %352 = sub i32 0, %350
  %353 = select i1 %351, i32 %352, i32 0
  %354 = icmp eq i32 %353, 0
  %355 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %354, i1* %355, align 1
  %356 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %353, i32* %356, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, %struct.nish_result.void.i32** %closeTwin.addr, align 8
  %357 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closeTwin.addr, align 8
  %358 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %357, i32 0, i32 0
  %359 = load i1, i1* %358, align 1
  %360 = xor i1 %359, true
  br i1 %360, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %361 = load i32, i32* %fd.addr, align 4
  %362 = call i32 @nish_file_close(i32 %361)
  %363 = sext i32 %362 to i64
  %364 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closeTwin.addr, align 8
  %365 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %364, i32 0, i32 1
  %366 = load i32, i32* %365, align 4
  %367 = call i64 @negated(i32 %366)
  %368 = icmp eq i64 %363, %367
  br label %land.end.3

land.end.3:
  %369 = phi i1 [ false, %land.end.2 ], [ %368, %land.rhs.3 ]
  call void @same(i8* bitcast ({ i64, [6 x i8] }* @.str.32 to i8*), i1 %369)
  %370 = load i8*, i8** %file.addr, align 8
  %371 = call i32 @nish_lstat_owner_mode_into(i8* %370, i64* %stat.out)
  %372 = load i64, i64* %stat.out, align 8
  %373 = call i8* @nish_alloc_struct(i64 24)
  %374 = bitcast i8* %373 to %struct.nish_result.i64.i32*
  %375 = icmp eq i32 %371, 0
  %376 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %374, i32 0, i32 0
  store i1 %375, i1* %376, align 1
  %377 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %374, i32 0, i32 1
  store i64 %372, i64* %377, align 8
  %378 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %374, i32 0, i32 2
  store i32 %371, i32* %378, align 4
  store %struct.nish_result.i64.i32* %374, %struct.nish_result.i64.i32** %om.addr, align 8
  %379 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %om.addr, align 8
  %380 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %379, i32 0, i32 0
  %381 = load i1, i1* %380, align 1
  br i1 %381, label %cond.true.12, label %cond.false.12

cond.true.12:
  %382 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %om.addr, align 8
  %383 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %382, i32 0, i32 1
  %384 = load i64, i64* %383, align 8
  %385 = load i8*, i8** %file.addr, align 8
  %386 = call i64 @nish_lstat_owner_mode(i8* %385)
  %387 = icmp eq i64 %384, %386
  %388 = select i1 %387, i8* bitcast ({ i64, [5 x i8] }* @.str.23 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.24 to i8*)
  %389 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.39 to i8*), i8* %388)
  br label %cond.end.12

cond.false.12:
  %390 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %om.addr, align 8
  %391 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %390, i32 0, i32 2
  %392 = load i32, i32* %391, align 4
  %393 = call i8* @nish_str_from_i32(i32 %392)
  %394 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.40 to i8*), i8* %393)
  br label %cond.end.12

cond.end.12:
  %395 = phi i8* [ %389, %cond.true.12 ], [ %394, %cond.false.12 ]
  call void @nish_print(i8* %395)
  %396 = load i8*, i8** %dir.addr, align 8
  %397 = call i8* @nish_str_concat(i8* %396, i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*))
  %398 = call i32 @nish_lstat_owner_mode_into(i8* %397, i64* %stat.out.1)
  %399 = load i64, i64* %stat.out.1, align 8
  %400 = call i8* @nish_alloc_struct(i64 24)
  %401 = bitcast i8* %400 to %struct.nish_result.i64.i32*
  %402 = icmp eq i32 %398, 0
  %403 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %401, i32 0, i32 0
  store i1 %402, i1* %403, align 1
  %404 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %401, i32 0, i32 1
  store i64 %399, i64* %404, align 8
  %405 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %401, i32 0, i32 2
  store i32 %398, i32* %405, align 4
  store %struct.nish_result.i64.i32* %401, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %406 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %407 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %406, i32 0, i32 0
  %408 = load i1, i1* %407, align 1
  %409 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %410 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %409, i32 0, i32 0
  %411 = load i1, i1* %410, align 1
  br i1 %411, label %cond.true.13, label %cond.false.13

cond.true.13:
  br label %cond.end.13

cond.false.13:
  %412 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %413 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %412, i32 0, i32 2
  %414 = load i32, i32* %413, align 4
  br label %cond.end.13

cond.end.13:
  %415 = phi i32 [ 0, %cond.true.13 ], [ %414, %cond.false.13 ]
  call void @err(i8* bitcast ({ i64, [14 x i8] }* @.str.41 to i8*), i1 %408, i32 %415)
  %416 = load i8*, i8** %file.addr, align 8
  %417 = call i8* @nish_str_concat(i8* %416, i8* bitcast ({ i64, [3 x i8] }* @.str.42 to i8*))
  %418 = call i32 @nish_lstat_owner_mode_into(i8* %417, i64* %stat.out.2)
  %419 = load i64, i64* %stat.out.2, align 8
  %420 = call i8* @nish_alloc_struct(i64 24)
  %421 = bitcast i8* %420 to %struct.nish_result.i64.i32*
  %422 = icmp eq i32 %418, 0
  %423 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %421, i32 0, i32 0
  store i1 %422, i1* %423, align 1
  %424 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %421, i32 0, i32 1
  store i64 %419, i64* %424, align 8
  %425 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %421, i32 0, i32 2
  store i32 %418, i32* %425, align 4
  store %struct.nish_result.i64.i32* %421, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %426 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %427 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %426, i32 0, i32 0
  %428 = load i1, i1* %427, align 1
  %429 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %430 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %429, i32 0, i32 0
  %431 = load i1, i1* %430, align 1
  br i1 %431, label %cond.true.14, label %cond.false.14

cond.true.14:
  br label %cond.end.14

cond.false.14:
  %432 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %433 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %432, i32 0, i32 2
  %434 = load i32, i32* %433, align 4
  br label %cond.end.14

cond.end.14:
  %435 = phi i32 [ 0, %cond.true.14 ], [ %434, %cond.false.14 ]
  call void @err(i8* bitcast ({ i64, [21 x i8] }* @.str.43 to i8*), i1 %428, i32 %435)
  %436 = load i8*, i8** %file.addr, align 8
  %437 = trunc i64 0 to i8
  store i8 %437, i8* %chr.1, align 1
  %438 = call i8* @nish_str_new(i8* %chr.1, i64 1)
  %439 = call i8* @nish_str_concat(i8* %436, i8* %438)
  %440 = call i8* @nish_str_concat(i8* %439, i8* bitcast ({ i64, [2 x i8] }* @.str.20 to i8*))
  %441 = call i32 @nish_lstat_owner_mode_into(i8* %440, i64* %stat.out.3)
  %442 = load i64, i64* %stat.out.3, align 8
  %443 = call i8* @nish_alloc_struct(i64 24)
  %444 = bitcast i8* %443 to %struct.nish_result.i64.i32*
  %445 = icmp eq i32 %441, 0
  %446 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %444, i32 0, i32 0
  store i1 %445, i1* %446, align 1
  %447 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %444, i32 0, i32 1
  store i64 %442, i64* %447, align 8
  %448 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %444, i32 0, i32 2
  store i32 %441, i32* %448, align 4
  store %struct.nish_result.i64.i32* %444, %struct.nish_result.i64.i32** %omNul.addr, align 8
  %449 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNul.addr, align 8
  %450 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %449, i32 0, i32 0
  %451 = load i1, i1* %450, align 1
  %452 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNul.addr, align 8
  %453 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %452, i32 0, i32 0
  %454 = load i1, i1* %453, align 1
  br i1 %454, label %cond.true.15, label %cond.false.15

cond.true.15:
  br label %cond.end.15

cond.false.15:
  %455 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNul.addr, align 8
  %456 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %455, i32 0, i32 2
  %457 = load i32, i32* %456, align 4
  br label %cond.end.15

cond.end.15:
  %458 = phi i32 [ 0, %cond.true.15 ], [ %457, %cond.false.15 ]
  call void @err(i8* bitcast ({ i64, [17 x i8] }* @.str.44 to i8*), i1 %451, i32 %458)
  %459 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %460 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %459, i32 0, i32 0
  %461 = load i1, i1* %460, align 1
  %462 = xor i1 %461, true
  br i1 %462, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %463 = load i8*, i8** %dir.addr, align 8
  %464 = call i8* @nish_str_concat(i8* %463, i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*))
  %465 = call i64 @nish_lstat_owner_mode(i8* %464)
  %466 = sext i32 -1 to i64
  %467 = icmp eq i64 %465, %466
  br label %land.end.4

land.end.4:
  %468 = phi i1 [ false, %cond.end.15 ], [ %467, %land.rhs.4 ]
  call void @same(i8* bitcast ({ i64, [6 x i8] }* @.str.45 to i8*), i1 %468)
  %469 = load i8*, i8** %file.addr, align 8
  %470 = call i32 @nish_stat_mtime_into(i8* %469, double* %stat.out.4)
  %471 = load double, double* %stat.out.4, align 8
  %472 = call i8* @nish_alloc_struct(i64 24)
  %473 = bitcast i8* %472 to %struct.nish_result.f64.i32*
  %474 = icmp eq i32 %470, 0
  %475 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %473, i32 0, i32 0
  store i1 %474, i1* %475, align 1
  %476 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %473, i32 0, i32 1
  store double %471, double* %476, align 8
  %477 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %473, i32 0, i32 2
  store i32 %470, i32* %477, align 4
  store %struct.nish_result.f64.i32* %473, %struct.nish_result.f64.i32** %mt.addr, align 8
  %478 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %479 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %478, i32 0, i32 0
  %480 = load i1, i1* %479, align 1
  br i1 %480, label %cond.true.16, label %cond.false.16

cond.true.16:
  %481 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %482 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %481, i32 0, i32 1
  %483 = load double, double* %482, align 8
  %484 = load i8*, i8** %file.addr, align 8
  %485 = call double @nish_stat_mtime(i8* %484)
  %486 = fcmp oeq double %483, %485
  br i1 %486, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %487 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %488 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %487, i32 0, i32 1
  %489 = load double, double* %488, align 8
  %490 = fcmp ogt double %489, 0x0000000000000000
  br label %land.end.5

land.end.5:
  %491 = phi i1 [ false, %cond.true.16 ], [ %490, %land.rhs.5 ]
  %492 = select i1 %491, i8* bitcast ({ i64, [5 x i8] }* @.str.23 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.24 to i8*)
  %493 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.46 to i8*), i8* %492)
  br label %cond.end.16

cond.false.16:
  %494 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %495 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %494, i32 0, i32 2
  %496 = load i32, i32* %495, align 4
  %497 = call i8* @nish_str_from_i32(i32 %496)
  %498 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.47 to i8*), i8* %497)
  br label %cond.end.16

cond.end.16:
  %499 = phi i8* [ %493, %land.end.5 ], [ %498, %cond.false.16 ]
  call void @nish_print(i8* %499)
  %500 = load i8*, i8** %dir.addr, align 8
  %501 = call i8* @nish_str_concat(i8* %500, i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*))
  %502 = call i32 @nish_stat_mtime_into(i8* %501, double* %stat.out.5)
  %503 = load double, double* %stat.out.5, align 8
  %504 = call i8* @nish_alloc_struct(i64 24)
  %505 = bitcast i8* %504 to %struct.nish_result.f64.i32*
  %506 = icmp eq i32 %502, 0
  %507 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %505, i32 0, i32 0
  store i1 %506, i1* %507, align 1
  %508 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %505, i32 0, i32 1
  store double %503, double* %508, align 8
  %509 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %505, i32 0, i32 2
  store i32 %502, i32* %509, align 4
  store %struct.nish_result.f64.i32* %505, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %510 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %511 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %510, i32 0, i32 0
  %512 = load i1, i1* %511, align 1
  %513 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %514 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %513, i32 0, i32 0
  %515 = load i1, i1* %514, align 1
  br i1 %515, label %cond.true.17, label %cond.false.17

cond.true.17:
  br label %cond.end.17

cond.false.17:
  %516 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %517 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %516, i32 0, i32 2
  %518 = load i32, i32* %517, align 4
  br label %cond.end.17

cond.end.17:
  %519 = phi i32 [ 0, %cond.true.17 ], [ %518, %cond.false.17 ]
  call void @err(i8* bitcast ({ i64, [14 x i8] }* @.str.48 to i8*), i1 %512, i32 %519)
  %520 = load i8*, i8** %file.addr, align 8
  %521 = trunc i64 0 to i8
  store i8 %521, i8* %chr.2, align 1
  %522 = call i8* @nish_str_new(i8* %chr.2, i64 1)
  %523 = call i8* @nish_str_concat(i8* %520, i8* %522)
  %524 = call i8* @nish_str_concat(i8* %523, i8* bitcast ({ i64, [2 x i8] }* @.str.20 to i8*))
  %525 = call i32 @nish_stat_mtime_into(i8* %524, double* %stat.out.6)
  %526 = load double, double* %stat.out.6, align 8
  %527 = call i8* @nish_alloc_struct(i64 24)
  %528 = bitcast i8* %527 to %struct.nish_result.f64.i32*
  %529 = icmp eq i32 %525, 0
  %530 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %528, i32 0, i32 0
  store i1 %529, i1* %530, align 1
  %531 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %528, i32 0, i32 1
  store double %526, double* %531, align 8
  %532 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %528, i32 0, i32 2
  store i32 %525, i32* %532, align 4
  store %struct.nish_result.f64.i32* %528, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %533 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %534 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %533, i32 0, i32 0
  %535 = load i1, i1* %534, align 1
  %536 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %537 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %536, i32 0, i32 0
  %538 = load i1, i1* %537, align 1
  br i1 %538, label %cond.true.18, label %cond.false.18

cond.true.18:
  br label %cond.end.18

cond.false.18:
  %539 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %540 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %539, i32 0, i32 2
  %541 = load i32, i32* %540, align 4
  br label %cond.end.18

cond.end.18:
  %542 = phi i32 [ 0, %cond.true.18 ], [ %541, %cond.false.18 ]
  call void @err(i8* bitcast ({ i64, [17 x i8] }* @.str.49 to i8*), i1 %535, i32 %542)
  %543 = load i8*, i8** %dir.addr, align 8
  %544 = call i8* @nish_str_concat(i8* %543, i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*))
  %545 = call double @nish_stat_mtime(i8* %544)
  store double %545, double* %mtTwin.addr, align 8
  %546 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %547 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %546, i32 0, i32 0
  %548 = load i1, i1* %547, align 1
  %549 = xor i1 %548, true
  br i1 %549, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %550 = load double, double* %mtTwin.addr, align 8
  %551 = load double, double* %mtTwin.addr, align 8
  %552 = fcmp une double %550, %551
  br label %land.end.6

land.end.6:
  %553 = phi i1 [ false, %cond.end.18 ], [ %552, %land.rhs.6 ]
  call void @same(i8* bitcast ({ i64, [6 x i8] }* @.str.50 to i8*), i1 %553)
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
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn "probe-stack"="inline-asm" }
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
!13 = !{!"element ptr", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
