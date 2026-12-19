%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.i32.i32 = type { i1, i32, i32 }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_result.i64.i32 = type { i1, i64, i32 }
%struct.nish_result.f64.i32 = type { i1, double, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c": ok\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c": err \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"build/test/io_fd_results.d\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"rm\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"-rf\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"build/test\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"/a.txt\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"hello, file\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"open: err \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"open: \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a descriptor\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"negative\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"/no.txt\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"open missing\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"open a directory\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"open with a NUL\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"size: \00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"size: err \00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"read: \22\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\22\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"read: err \00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"read at the end: \22\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"read at the end: err \00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"read before the start\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"close\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"close again\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"size closed\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"read closed\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"lstat: \00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"lstat: err \00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"lstat missing\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"/x\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"lstat through a file\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"lstat with a NUL\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"mtime: \00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"mtime: err \00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"mtime missing\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"mtime with a NUL\00" }, align 8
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
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [27 x i8] }* @.str.2 to i8*), i8** %dir.addr, align 8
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
  %12 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*))
  %13 = icmp eq i32 %12, 0
  %14 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %13, i1* %14, align 1
  %15 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %12, i32* %15, align 4
  %16 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %17 = load i1, i1* %16, align 1
  %18 = call i1 @llvm.expect.i1(i1 %17, i1 true)
  %19 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [11 x i8] }* @.str.6 to i8*))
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
  %35 = call i8* @nish_str_concat(i8* %34, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  store i8* %35, i8** %file.addr, align 8
  %36 = load i8*, i8** %file.addr, align 8
  %37 = call i32 @nish_write_file(i8* %36, i8* bitcast ({ i64, [12 x i8] }* @.str.8 to i8*))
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
  %62 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.9 to i8*), i8* %61)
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
  %68 = phi i8* [ bitcast ({ i64, [13 x i8] }* @.str.11 to i8*), %cond.true ], [ bitcast ({ i64, [9 x i8] }* @.str.12 to i8*), %cond.false ]
  %69 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.10 to i8*), i8* %68)
  call void @nish_print(i8* %69)
  %70 = load i8*, i8** %dir.addr, align 8
  %71 = call i8* @nish_str_concat(i8* %70, i8* bitcast ({ i64, [8 x i8] }* @.str.13 to i8*))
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
  call void @err(i8* bitcast ({ i64, [13 x i8] }* @.str.14 to i8*), i1 %82, i32 %89)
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
  call void @err(i8* bitcast ({ i64, [17 x i8] }* @.str.15 to i8*), i1 %101, i32 %108)
  %109 = load i8*, i8** %file.addr, align 8
  %110 = trunc i64 0 to i8
  store i8 %110, i8* %chr, align 1
  %111 = call i8* @nish_str_new(i8* %chr, i64 1)
  %112 = call i8* @nish_str_concat(i8* %109, i8* %111)
  %113 = call i8* @nish_str_concat(i8* %112, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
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
  call void @err(i8* bitcast ({ i64, [16 x i8] }* @.str.17 to i8*), i1 %124, i32 %131)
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
  %152 = select i1 %151, i8* bitcast ({ i64, [5 x i8] }* @.str.19 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.20 to i8*)
  %153 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.18 to i8*), i8* %152)
  br label %cond.end.4

cond.false.4:
  %154 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %155 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %154, i32 0, i32 2
  %156 = load i32, i32* %155, align 4
  %157 = call i8* @nish_str_from_i32(i32 %156)
  %158 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.21 to i8*), i8* %157)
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
  %169 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.22 to i8*), i8* %168)
  %170 = call i8* @nish_str_concat(i8* %169, i8* bitcast ({ i64, [2 x i8] }* @.str.23 to i8*))
  br label %cond.end.5

cond.false.5:
  %171 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %172 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %171, i32 0, i32 2
  %173 = load i32, i32* %172, align 4
  %174 = call i8* @nish_str_from_i32(i32 %173)
  %175 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.24 to i8*), i8* %174)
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
  %186 = call i8* @nish_str_concat(i8* bitcast ({ i64, [19 x i8] }* @.str.25 to i8*), i8* %185)
  %187 = call i8* @nish_str_concat(i8* %186, i8* bitcast ({ i64, [2 x i8] }* @.str.23 to i8*))
  br label %cond.end.6

cond.false.6:
  %188 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %end.addr, align 8
  %189 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %188, i32 0, i32 2
  %190 = load i32, i32* %189, align 4
  %191 = call i8* @nish_str_from_i32(i32 %190)
  %192 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.26 to i8*), i8* %191)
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
  call void @err(i8* bitcast ({ i64, [22 x i8] }* @.str.27 to i8*), i1 %199, i32 %206)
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
  call void @err(i8* bitcast ({ i64, [6 x i8] }* @.str.28 to i8*), i1 %217, i32 %224)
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
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.29 to i8*), i1 %235, i32 %242)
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
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.30 to i8*), i1 %257, i32 %264)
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
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.31 to i8*), i1 %270, i32 %277)
  %278 = load i8*, i8** %file.addr, align 8
  %279 = call i32 @nish_lstat_owner_mode_into(i8* %278, i64* %stat.out)
  %280 = load i64, i64* %stat.out, align 8
  %281 = call i8* @nish_alloc_struct(i64 24)
  %282 = bitcast i8* %281 to %struct.nish_result.i64.i32*
  %283 = icmp eq i32 %279, 0
  %284 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %282, i32 0, i32 0
  store i1 %283, i1* %284, align 1
  %285 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %282, i32 0, i32 1
  store i64 %280, i64* %285, align 8
  %286 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %282, i32 0, i32 2
  store i32 %279, i32* %286, align 4
  store %struct.nish_result.i64.i32* %282, %struct.nish_result.i64.i32** %om.addr, align 8
  %287 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %om.addr, align 8
  %288 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %287, i32 0, i32 0
  %289 = load i1, i1* %288, align 1
  br i1 %289, label %cond.true.12, label %cond.false.12

cond.true.12:
  %290 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %om.addr, align 8
  %291 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %290, i32 0, i32 1
  %292 = load i64, i64* %291, align 8
  %293 = sext i32 61440 to i64
  %294 = and i64 %292, %293
  %295 = sext i32 32768 to i64
  %296 = icmp eq i64 %294, %295
  %297 = select i1 %296, i8* bitcast ({ i64, [5 x i8] }* @.str.19 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.20 to i8*)
  %298 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.32 to i8*), i8* %297)
  br label %cond.end.12

cond.false.12:
  %299 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %om.addr, align 8
  %300 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %299, i32 0, i32 2
  %301 = load i32, i32* %300, align 4
  %302 = call i8* @nish_str_from_i32(i32 %301)
  %303 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.33 to i8*), i8* %302)
  br label %cond.end.12

cond.end.12:
  %304 = phi i8* [ %298, %cond.true.12 ], [ %303, %cond.false.12 ]
  call void @nish_print(i8* %304)
  %305 = load i8*, i8** %dir.addr, align 8
  %306 = call i8* @nish_str_concat(i8* %305, i8* bitcast ({ i64, [8 x i8] }* @.str.13 to i8*))
  %307 = call i32 @nish_lstat_owner_mode_into(i8* %306, i64* %stat.out.1)
  %308 = load i64, i64* %stat.out.1, align 8
  %309 = call i8* @nish_alloc_struct(i64 24)
  %310 = bitcast i8* %309 to %struct.nish_result.i64.i32*
  %311 = icmp eq i32 %307, 0
  %312 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %310, i32 0, i32 0
  store i1 %311, i1* %312, align 1
  %313 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %310, i32 0, i32 1
  store i64 %308, i64* %313, align 8
  %314 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %310, i32 0, i32 2
  store i32 %307, i32* %314, align 4
  store %struct.nish_result.i64.i32* %310, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %315 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %316 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %315, i32 0, i32 0
  %317 = load i1, i1* %316, align 1
  %318 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %319 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %318, i32 0, i32 0
  %320 = load i1, i1* %319, align 1
  br i1 %320, label %cond.true.13, label %cond.false.13

cond.true.13:
  br label %cond.end.13

cond.false.13:
  %321 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %322 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %321, i32 0, i32 2
  %323 = load i32, i32* %322, align 4
  br label %cond.end.13

cond.end.13:
  %324 = phi i32 [ 0, %cond.true.13 ], [ %323, %cond.false.13 ]
  call void @err(i8* bitcast ({ i64, [14 x i8] }* @.str.34 to i8*), i1 %317, i32 %324)
  %325 = load i8*, i8** %file.addr, align 8
  %326 = call i8* @nish_str_concat(i8* %325, i8* bitcast ({ i64, [3 x i8] }* @.str.35 to i8*))
  %327 = call i32 @nish_lstat_owner_mode_into(i8* %326, i64* %stat.out.2)
  %328 = load i64, i64* %stat.out.2, align 8
  %329 = call i8* @nish_alloc_struct(i64 24)
  %330 = bitcast i8* %329 to %struct.nish_result.i64.i32*
  %331 = icmp eq i32 %327, 0
  %332 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %330, i32 0, i32 0
  store i1 %331, i1* %332, align 1
  %333 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %330, i32 0, i32 1
  store i64 %328, i64* %333, align 8
  %334 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %330, i32 0, i32 2
  store i32 %327, i32* %334, align 4
  store %struct.nish_result.i64.i32* %330, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %335 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %336 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %335, i32 0, i32 0
  %337 = load i1, i1* %336, align 1
  %338 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %339 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %338, i32 0, i32 0
  %340 = load i1, i1* %339, align 1
  br i1 %340, label %cond.true.14, label %cond.false.14

cond.true.14:
  br label %cond.end.14

cond.false.14:
  %341 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %342 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %341, i32 0, i32 2
  %343 = load i32, i32* %342, align 4
  br label %cond.end.14

cond.end.14:
  %344 = phi i32 [ 0, %cond.true.14 ], [ %343, %cond.false.14 ]
  call void @err(i8* bitcast ({ i64, [21 x i8] }* @.str.36 to i8*), i1 %337, i32 %344)
  %345 = load i8*, i8** %file.addr, align 8
  %346 = trunc i64 0 to i8
  store i8 %346, i8* %chr.1, align 1
  %347 = call i8* @nish_str_new(i8* %chr.1, i64 1)
  %348 = call i8* @nish_str_concat(i8* %345, i8* %347)
  %349 = call i8* @nish_str_concat(i8* %348, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %350 = call i32 @nish_lstat_owner_mode_into(i8* %349, i64* %stat.out.3)
  %351 = load i64, i64* %stat.out.3, align 8
  %352 = call i8* @nish_alloc_struct(i64 24)
  %353 = bitcast i8* %352 to %struct.nish_result.i64.i32*
  %354 = icmp eq i32 %350, 0
  %355 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %353, i32 0, i32 0
  store i1 %354, i1* %355, align 1
  %356 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %353, i32 0, i32 1
  store i64 %351, i64* %356, align 8
  %357 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %353, i32 0, i32 2
  store i32 %350, i32* %357, align 4
  store %struct.nish_result.i64.i32* %353, %struct.nish_result.i64.i32** %omNul.addr, align 8
  %358 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNul.addr, align 8
  %359 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %358, i32 0, i32 0
  %360 = load i1, i1* %359, align 1
  %361 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNul.addr, align 8
  %362 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %361, i32 0, i32 0
  %363 = load i1, i1* %362, align 1
  br i1 %363, label %cond.true.15, label %cond.false.15

cond.true.15:
  br label %cond.end.15

cond.false.15:
  %364 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNul.addr, align 8
  %365 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %364, i32 0, i32 2
  %366 = load i32, i32* %365, align 4
  br label %cond.end.15

cond.end.15:
  %367 = phi i32 [ 0, %cond.true.15 ], [ %366, %cond.false.15 ]
  call void @err(i8* bitcast ({ i64, [17 x i8] }* @.str.37 to i8*), i1 %360, i32 %367)
  %368 = load i8*, i8** %file.addr, align 8
  %369 = call i32 @nish_stat_mtime_into(i8* %368, double* %stat.out.4)
  %370 = load double, double* %stat.out.4, align 8
  %371 = call i8* @nish_alloc_struct(i64 24)
  %372 = bitcast i8* %371 to %struct.nish_result.f64.i32*
  %373 = icmp eq i32 %369, 0
  %374 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %372, i32 0, i32 0
  store i1 %373, i1* %374, align 1
  %375 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %372, i32 0, i32 1
  store double %370, double* %375, align 8
  %376 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %372, i32 0, i32 2
  store i32 %369, i32* %376, align 4
  store %struct.nish_result.f64.i32* %372, %struct.nish_result.f64.i32** %mt.addr, align 8
  %377 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %378 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %377, i32 0, i32 0
  %379 = load i1, i1* %378, align 1
  br i1 %379, label %cond.true.16, label %cond.false.16

cond.true.16:
  %380 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %381 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %380, i32 0, i32 1
  %382 = load double, double* %381, align 8
  %383 = fcmp ogt double %382, 0x0000000000000000
  %384 = select i1 %383, i8* bitcast ({ i64, [5 x i8] }* @.str.19 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.20 to i8*)
  %385 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.38 to i8*), i8* %384)
  br label %cond.end.16

cond.false.16:
  %386 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %387 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %386, i32 0, i32 2
  %388 = load i32, i32* %387, align 4
  %389 = call i8* @nish_str_from_i32(i32 %388)
  %390 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.39 to i8*), i8* %389)
  br label %cond.end.16

cond.end.16:
  %391 = phi i8* [ %385, %cond.true.16 ], [ %390, %cond.false.16 ]
  call void @nish_print(i8* %391)
  %392 = load i8*, i8** %dir.addr, align 8
  %393 = call i8* @nish_str_concat(i8* %392, i8* bitcast ({ i64, [8 x i8] }* @.str.13 to i8*))
  %394 = call i32 @nish_stat_mtime_into(i8* %393, double* %stat.out.5)
  %395 = load double, double* %stat.out.5, align 8
  %396 = call i8* @nish_alloc_struct(i64 24)
  %397 = bitcast i8* %396 to %struct.nish_result.f64.i32*
  %398 = icmp eq i32 %394, 0
  %399 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %397, i32 0, i32 0
  store i1 %398, i1* %399, align 1
  %400 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %397, i32 0, i32 1
  store double %395, double* %400, align 8
  %401 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %397, i32 0, i32 2
  store i32 %394, i32* %401, align 4
  store %struct.nish_result.f64.i32* %397, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %402 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %403 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %402, i32 0, i32 0
  %404 = load i1, i1* %403, align 1
  %405 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %406 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %405, i32 0, i32 0
  %407 = load i1, i1* %406, align 1
  br i1 %407, label %cond.true.17, label %cond.false.17

cond.true.17:
  br label %cond.end.17

cond.false.17:
  %408 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %409 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %408, i32 0, i32 2
  %410 = load i32, i32* %409, align 4
  br label %cond.end.17

cond.end.17:
  %411 = phi i32 [ 0, %cond.true.17 ], [ %410, %cond.false.17 ]
  call void @err(i8* bitcast ({ i64, [14 x i8] }* @.str.40 to i8*), i1 %404, i32 %411)
  %412 = load i8*, i8** %file.addr, align 8
  %413 = trunc i64 0 to i8
  store i8 %413, i8* %chr.2, align 1
  %414 = call i8* @nish_str_new(i8* %chr.2, i64 1)
  %415 = call i8* @nish_str_concat(i8* %412, i8* %414)
  %416 = call i8* @nish_str_concat(i8* %415, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %417 = call i32 @nish_stat_mtime_into(i8* %416, double* %stat.out.6)
  %418 = load double, double* %stat.out.6, align 8
  %419 = call i8* @nish_alloc_struct(i64 24)
  %420 = bitcast i8* %419 to %struct.nish_result.f64.i32*
  %421 = icmp eq i32 %417, 0
  %422 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %420, i32 0, i32 0
  store i1 %421, i1* %422, align 1
  %423 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %420, i32 0, i32 1
  store double %418, double* %423, align 8
  %424 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %420, i32 0, i32 2
  store i32 %417, i32* %424, align 4
  store %struct.nish_result.f64.i32* %420, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %425 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %426 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %425, i32 0, i32 0
  %427 = load i1, i1* %426, align 1
  %428 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %429 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %428, i32 0, i32 0
  %430 = load i1, i1* %429, align 1
  br i1 %430, label %cond.true.18, label %cond.false.18

cond.true.18:
  br label %cond.end.18

cond.false.18:
  %431 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %432 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %431, i32 0, i32 2
  %433 = load i32, i32* %432, align 4
  br label %cond.end.18

cond.end.18:
  %434 = phi i32 [ 0, %cond.true.18 ], [ %433, %cond.false.18 ]
  call void @err(i8* bitcast ({ i64, [17 x i8] }* @.str.41 to i8*), i1 %427, i32 %434)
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
