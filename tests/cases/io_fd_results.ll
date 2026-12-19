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
  %18 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [11 x i8] }* @.str.6 to i8*))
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
  %32 = call i8* @nish_str_concat(i8* %31, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  store i8* %32, i8** %file.addr, align 8
  %33 = load i8*, i8** %file.addr, align 8
  %34 = call i32 @nish_write_file(i8* %33, i8* bitcast ({ i64, [12 x i8] }* @.str.8 to i8*))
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
  %58 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.9 to i8*), i8* %57)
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
  %64 = phi i8* [ bitcast ({ i64, [13 x i8] }* @.str.11 to i8*), %cond.true ], [ bitcast ({ i64, [9 x i8] }* @.str.12 to i8*), %cond.false ]
  %65 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.10 to i8*), i8* %64)
  call void @nish_print(i8* %65)
  %66 = load i8*, i8** %dir.addr, align 8
  %67 = call i8* @nish_str_concat(i8* %66, i8* bitcast ({ i64, [8 x i8] }* @.str.13 to i8*))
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
  call void @err(i8* bitcast ({ i64, [13 x i8] }* @.str.14 to i8*), i1 %78, i32 %85)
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
  call void @err(i8* bitcast ({ i64, [17 x i8] }* @.str.15 to i8*), i1 %97, i32 %104)
  %105 = load i8*, i8** %file.addr, align 8
  %106 = trunc i64 0 to i8
  store i8 %106, i8* %chr, align 1
  %107 = call i8* @nish_str_new(i8* %chr, i64 1)
  %108 = call i8* @nish_str_concat(i8* %105, i8* %107)
  %109 = call i8* @nish_str_concat(i8* %108, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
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
  call void @err(i8* bitcast ({ i64, [16 x i8] }* @.str.17 to i8*), i1 %120, i32 %127)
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
  %148 = select i1 %147, i8* bitcast ({ i64, [5 x i8] }* @.str.19 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.20 to i8*)
  %149 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.18 to i8*), i8* %148)
  br label %cond.end.4

cond.false.4:
  %150 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %151 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %150, i32 0, i32 2
  %152 = load i32, i32* %151, align 4
  %153 = call i8* @nish_str_from_i32(i32 %152)
  %154 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.21 to i8*), i8* %153)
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
  %165 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.22 to i8*), i8* %164)
  %166 = call i8* @nish_str_concat(i8* %165, i8* bitcast ({ i64, [2 x i8] }* @.str.23 to i8*))
  br label %cond.end.5

cond.false.5:
  %167 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %168 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %167, i32 0, i32 2
  %169 = load i32, i32* %168, align 4
  %170 = call i8* @nish_str_from_i32(i32 %169)
  %171 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.24 to i8*), i8* %170)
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
  %182 = call i8* @nish_str_concat(i8* bitcast ({ i64, [19 x i8] }* @.str.25 to i8*), i8* %181)
  %183 = call i8* @nish_str_concat(i8* %182, i8* bitcast ({ i64, [2 x i8] }* @.str.23 to i8*))
  br label %cond.end.6

cond.false.6:
  %184 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %end.addr, align 8
  %185 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %184, i32 0, i32 2
  %186 = load i32, i32* %185, align 4
  %187 = call i8* @nish_str_from_i32(i32 %186)
  %188 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.26 to i8*), i8* %187)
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
  call void @err(i8* bitcast ({ i64, [22 x i8] }* @.str.27 to i8*), i1 %195, i32 %202)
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
  call void @err(i8* bitcast ({ i64, [6 x i8] }* @.str.28 to i8*), i1 %213, i32 %220)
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
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.29 to i8*), i1 %231, i32 %238)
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
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.30 to i8*), i1 %253, i32 %260)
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
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.31 to i8*), i1 %266, i32 %273)
  %274 = load i8*, i8** %file.addr, align 8
  %275 = call i32 @nish_lstat_owner_mode_into(i8* %274, i64* %stat.out)
  %276 = load i64, i64* %stat.out, align 8
  %277 = call i8* @nish_alloc_struct(i64 24)
  %278 = bitcast i8* %277 to %struct.nish_result.i64.i32*
  %279 = icmp eq i32 %275, 0
  %280 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %278, i32 0, i32 0
  store i1 %279, i1* %280, align 1
  %281 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %278, i32 0, i32 1
  store i64 %276, i64* %281, align 8
  %282 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %278, i32 0, i32 2
  store i32 %275, i32* %282, align 4
  store %struct.nish_result.i64.i32* %278, %struct.nish_result.i64.i32** %om.addr, align 8
  %283 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %om.addr, align 8
  %284 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %283, i32 0, i32 0
  %285 = load i1, i1* %284, align 1
  br i1 %285, label %cond.true.12, label %cond.false.12

cond.true.12:
  %286 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %om.addr, align 8
  %287 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %286, i32 0, i32 1
  %288 = load i64, i64* %287, align 8
  %289 = sext i32 61440 to i64
  %290 = and i64 %288, %289
  %291 = sext i32 32768 to i64
  %292 = icmp eq i64 %290, %291
  %293 = select i1 %292, i8* bitcast ({ i64, [5 x i8] }* @.str.19 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.20 to i8*)
  %294 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.32 to i8*), i8* %293)
  br label %cond.end.12

cond.false.12:
  %295 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %om.addr, align 8
  %296 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %295, i32 0, i32 2
  %297 = load i32, i32* %296, align 4
  %298 = call i8* @nish_str_from_i32(i32 %297)
  %299 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.33 to i8*), i8* %298)
  br label %cond.end.12

cond.end.12:
  %300 = phi i8* [ %294, %cond.true.12 ], [ %299, %cond.false.12 ]
  call void @nish_print(i8* %300)
  %301 = load i8*, i8** %dir.addr, align 8
  %302 = call i8* @nish_str_concat(i8* %301, i8* bitcast ({ i64, [8 x i8] }* @.str.13 to i8*))
  %303 = call i32 @nish_lstat_owner_mode_into(i8* %302, i64* %stat.out.1)
  %304 = load i64, i64* %stat.out.1, align 8
  %305 = call i8* @nish_alloc_struct(i64 24)
  %306 = bitcast i8* %305 to %struct.nish_result.i64.i32*
  %307 = icmp eq i32 %303, 0
  %308 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %306, i32 0, i32 0
  store i1 %307, i1* %308, align 1
  %309 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %306, i32 0, i32 1
  store i64 %304, i64* %309, align 8
  %310 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %306, i32 0, i32 2
  store i32 %303, i32* %310, align 4
  store %struct.nish_result.i64.i32* %306, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %311 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %312 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %311, i32 0, i32 0
  %313 = load i1, i1* %312, align 1
  %314 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %315 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %314, i32 0, i32 0
  %316 = load i1, i1* %315, align 1
  br i1 %316, label %cond.true.13, label %cond.false.13

cond.true.13:
  br label %cond.end.13

cond.false.13:
  %317 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %318 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %317, i32 0, i32 2
  %319 = load i32, i32* %318, align 4
  br label %cond.end.13

cond.end.13:
  %320 = phi i32 [ 0, %cond.true.13 ], [ %319, %cond.false.13 ]
  call void @err(i8* bitcast ({ i64, [14 x i8] }* @.str.34 to i8*), i1 %313, i32 %320)
  %321 = load i8*, i8** %file.addr, align 8
  %322 = call i8* @nish_str_concat(i8* %321, i8* bitcast ({ i64, [3 x i8] }* @.str.35 to i8*))
  %323 = call i32 @nish_lstat_owner_mode_into(i8* %322, i64* %stat.out.2)
  %324 = load i64, i64* %stat.out.2, align 8
  %325 = call i8* @nish_alloc_struct(i64 24)
  %326 = bitcast i8* %325 to %struct.nish_result.i64.i32*
  %327 = icmp eq i32 %323, 0
  %328 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %326, i32 0, i32 0
  store i1 %327, i1* %328, align 1
  %329 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %326, i32 0, i32 1
  store i64 %324, i64* %329, align 8
  %330 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %326, i32 0, i32 2
  store i32 %323, i32* %330, align 4
  store %struct.nish_result.i64.i32* %326, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %331 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %332 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %331, i32 0, i32 0
  %333 = load i1, i1* %332, align 1
  %334 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %335 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %334, i32 0, i32 0
  %336 = load i1, i1* %335, align 1
  br i1 %336, label %cond.true.14, label %cond.false.14

cond.true.14:
  br label %cond.end.14

cond.false.14:
  %337 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %338 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %337, i32 0, i32 2
  %339 = load i32, i32* %338, align 4
  br label %cond.end.14

cond.end.14:
  %340 = phi i32 [ 0, %cond.true.14 ], [ %339, %cond.false.14 ]
  call void @err(i8* bitcast ({ i64, [21 x i8] }* @.str.36 to i8*), i1 %333, i32 %340)
  %341 = load i8*, i8** %file.addr, align 8
  %342 = trunc i64 0 to i8
  store i8 %342, i8* %chr.1, align 1
  %343 = call i8* @nish_str_new(i8* %chr.1, i64 1)
  %344 = call i8* @nish_str_concat(i8* %341, i8* %343)
  %345 = call i8* @nish_str_concat(i8* %344, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %346 = call i32 @nish_lstat_owner_mode_into(i8* %345, i64* %stat.out.3)
  %347 = load i64, i64* %stat.out.3, align 8
  %348 = call i8* @nish_alloc_struct(i64 24)
  %349 = bitcast i8* %348 to %struct.nish_result.i64.i32*
  %350 = icmp eq i32 %346, 0
  %351 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %349, i32 0, i32 0
  store i1 %350, i1* %351, align 1
  %352 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %349, i32 0, i32 1
  store i64 %347, i64* %352, align 8
  %353 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %349, i32 0, i32 2
  store i32 %346, i32* %353, align 4
  store %struct.nish_result.i64.i32* %349, %struct.nish_result.i64.i32** %omNul.addr, align 8
  %354 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNul.addr, align 8
  %355 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %354, i32 0, i32 0
  %356 = load i1, i1* %355, align 1
  %357 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNul.addr, align 8
  %358 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %357, i32 0, i32 0
  %359 = load i1, i1* %358, align 1
  br i1 %359, label %cond.true.15, label %cond.false.15

cond.true.15:
  br label %cond.end.15

cond.false.15:
  %360 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNul.addr, align 8
  %361 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %360, i32 0, i32 2
  %362 = load i32, i32* %361, align 4
  br label %cond.end.15

cond.end.15:
  %363 = phi i32 [ 0, %cond.true.15 ], [ %362, %cond.false.15 ]
  call void @err(i8* bitcast ({ i64, [17 x i8] }* @.str.37 to i8*), i1 %356, i32 %363)
  %364 = load i8*, i8** %file.addr, align 8
  %365 = call i32 @nish_stat_mtime_into(i8* %364, double* %stat.out.4)
  %366 = load double, double* %stat.out.4, align 8
  %367 = call i8* @nish_alloc_struct(i64 24)
  %368 = bitcast i8* %367 to %struct.nish_result.f64.i32*
  %369 = icmp eq i32 %365, 0
  %370 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %368, i32 0, i32 0
  store i1 %369, i1* %370, align 1
  %371 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %368, i32 0, i32 1
  store double %366, double* %371, align 8
  %372 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %368, i32 0, i32 2
  store i32 %365, i32* %372, align 4
  store %struct.nish_result.f64.i32* %368, %struct.nish_result.f64.i32** %mt.addr, align 8
  %373 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %374 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %373, i32 0, i32 0
  %375 = load i1, i1* %374, align 1
  br i1 %375, label %cond.true.16, label %cond.false.16

cond.true.16:
  %376 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %377 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %376, i32 0, i32 1
  %378 = load double, double* %377, align 8
  %379 = fcmp ogt double %378, 0x0000000000000000
  %380 = select i1 %379, i8* bitcast ({ i64, [5 x i8] }* @.str.19 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.20 to i8*)
  %381 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.38 to i8*), i8* %380)
  br label %cond.end.16

cond.false.16:
  %382 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %383 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %382, i32 0, i32 2
  %384 = load i32, i32* %383, align 4
  %385 = call i8* @nish_str_from_i32(i32 %384)
  %386 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.39 to i8*), i8* %385)
  br label %cond.end.16

cond.end.16:
  %387 = phi i8* [ %381, %cond.true.16 ], [ %386, %cond.false.16 ]
  call void @nish_print(i8* %387)
  %388 = load i8*, i8** %dir.addr, align 8
  %389 = call i8* @nish_str_concat(i8* %388, i8* bitcast ({ i64, [8 x i8] }* @.str.13 to i8*))
  %390 = call i32 @nish_stat_mtime_into(i8* %389, double* %stat.out.5)
  %391 = load double, double* %stat.out.5, align 8
  %392 = call i8* @nish_alloc_struct(i64 24)
  %393 = bitcast i8* %392 to %struct.nish_result.f64.i32*
  %394 = icmp eq i32 %390, 0
  %395 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %393, i32 0, i32 0
  store i1 %394, i1* %395, align 1
  %396 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %393, i32 0, i32 1
  store double %391, double* %396, align 8
  %397 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %393, i32 0, i32 2
  store i32 %390, i32* %397, align 4
  store %struct.nish_result.f64.i32* %393, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %398 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %399 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %398, i32 0, i32 0
  %400 = load i1, i1* %399, align 1
  %401 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %402 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %401, i32 0, i32 0
  %403 = load i1, i1* %402, align 1
  br i1 %403, label %cond.true.17, label %cond.false.17

cond.true.17:
  br label %cond.end.17

cond.false.17:
  %404 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %405 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %404, i32 0, i32 2
  %406 = load i32, i32* %405, align 4
  br label %cond.end.17

cond.end.17:
  %407 = phi i32 [ 0, %cond.true.17 ], [ %406, %cond.false.17 ]
  call void @err(i8* bitcast ({ i64, [14 x i8] }* @.str.40 to i8*), i1 %400, i32 %407)
  %408 = load i8*, i8** %file.addr, align 8
  %409 = trunc i64 0 to i8
  store i8 %409, i8* %chr.2, align 1
  %410 = call i8* @nish_str_new(i8* %chr.2, i64 1)
  %411 = call i8* @nish_str_concat(i8* %408, i8* %410)
  %412 = call i8* @nish_str_concat(i8* %411, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %413 = call i32 @nish_stat_mtime_into(i8* %412, double* %stat.out.6)
  %414 = load double, double* %stat.out.6, align 8
  %415 = call i8* @nish_alloc_struct(i64 24)
  %416 = bitcast i8* %415 to %struct.nish_result.f64.i32*
  %417 = icmp eq i32 %413, 0
  %418 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %416, i32 0, i32 0
  store i1 %417, i1* %418, align 1
  %419 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %416, i32 0, i32 1
  store double %414, double* %419, align 8
  %420 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %416, i32 0, i32 2
  store i32 %413, i32* %420, align 4
  store %struct.nish_result.f64.i32* %416, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %421 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %422 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %421, i32 0, i32 0
  %423 = load i1, i1* %422, align 1
  %424 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %425 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %424, i32 0, i32 0
  %426 = load i1, i1* %425, align 1
  br i1 %426, label %cond.true.18, label %cond.false.18

cond.true.18:
  br label %cond.end.18

cond.false.18:
  %427 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %428 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %427, i32 0, i32 2
  %429 = load i32, i32* %428, align 4
  br label %cond.end.18

cond.end.18:
  %430 = phi i32 [ 0, %cond.true.18 ], [ %429, %cond.false.18 ]
  call void @err(i8* bitcast ({ i64, [17 x i8] }* @.str.41 to i8*), i1 %423, i32 %430)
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
