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

define internal { i1, i8*, i64 } @readAt(i32 noundef %fd, i64 noundef %pos) #0 {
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
  %22 = zext i32 %21 to i64
  %23 = insertvalue { i1, i8*, i64 } { i1 false, i8* undef, i64 undef }, i64 %22, 2
  ret { i1, i8*, i64 } %23

if.end:
  %24 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %25 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %24, i32 0, i32 1
  %26 = load i32, i32* %25, align 4
  store i32 %26, i32* %n.addr, align 4
  %27 = load i32, i32* %n.addr, align 4
  %28 = icmp slt i32 %27, 0
  br i1 %28, label %lor.end, label %lor.rhs

lor.rhs:
  %29 = load i32, i32* %n.addr, align 4
  %30 = icmp sgt i32 %29, 5
  br label %lor.end

lor.end:
  %31 = phi i1 [ true, %if.end ], [ %30, %lor.rhs ]
  br i1 %31, label %if.then.1, label %if.end.1

if.then.1:
  %32 = zext i32 -1 to i64
  %33 = insertvalue { i1, i8*, i64 } { i1 false, i8* undef, i64 undef }, i64 %32, 2
  ret { i1, i8*, i64 } %33

if.end.1:
  %34 = load i32, i32* %n.addr, align 4
  %35 = add nsw i32 2, %34
  store i32 %35, i32* %end.addr, align 4
  %36 = load i32, i32* %end.addr, align 4
  %37 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 0
  %39 = load i64, i64* %38, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %40 = trunc i64 %39 to i32
  %41 = icmp sgt i32 %36, %40
  br i1 %41, label %if.then.2, label %if.end.2

if.then.2:
  %42 = zext i32 -1 to i64
  %43 = insertvalue { i1, i8*, i64 } { i1 false, i8* undef, i64 undef }, i64 %42, 2
  ret { i1, i8*, i64 } %43

if.end.2:
  %44 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %45 = load i32, i32* %end.addr, align 4
  %46 = sext i32 %45 to i64
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 2
  %48 = load i8*, i8** %47, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %49 = getelementptr inbounds i8, i8* %48, i64 2
  %50 = sub i64 %46, 2
  %51 = call i8* @nish_str_new(i8* %49, i64 %50)
  %52 = insertvalue { i1, i8*, i64 } { i1 true, i8* undef, i64 undef }, i8* %51, 1
  ret { i1, i8*, i64 } %52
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
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %end.addr = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.1 = alloca %struct.nish_result.str.i32, align 8
  %before.addr = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.2 = alloca %struct.nish_result.str.i32, align 8
  %closed.addr = alloca %struct.nish_result.void.i32*, align 8
  %nish_result.void.i32.obj.4 = alloca %struct.nish_result.void.i32, align 8
  %again.addr = alloca %struct.nish_result.void.i32*, align 8
  %nish_result.void.i32.obj.5 = alloca %struct.nish_result.void.i32, align 8
  %sizeClosed.addr = alloca %struct.nish_result.i64.i32*, align 8
  %readClosed.addr = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.3 = alloca %struct.nish_result.str.i32, align 8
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
  %162 = call { i1, i8*, i64 } @readAt(i32 %160, i64 %161)
  %163 = extractvalue { i1, i8*, i64 } %162, 0
  %164 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %163, i1* %164, align 1
  %165 = extractvalue { i1, i8*, i64 } %162, 1
  %166 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %165, i8** %166, align 8
  %167 = extractvalue { i1, i8*, i64 } %162, 2
  %168 = trunc i64 %167 to i32
  %169 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %168, i32* %169, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj, %struct.nish_result.str.i32** %read.addr, align 8
  %170 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %171 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %170, i32 0, i32 0
  %172 = load i1, i1* %171, align 1
  br i1 %172, label %cond.true.5, label %cond.false.5

cond.true.5:
  %173 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %174 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %173, i32 0, i32 1
  %175 = load i8*, i8** %174, align 8
  %176 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.22 to i8*), i8* %175)
  %177 = call i8* @nish_str_concat(i8* %176, i8* bitcast ({ i64, [2 x i8] }* @.str.23 to i8*))
  br label %cond.end.5

cond.false.5:
  %178 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %179 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %178, i32 0, i32 2
  %180 = load i32, i32* %179, align 4
  %181 = call i8* @nish_str_from_i32(i32 %180)
  %182 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.24 to i8*), i8* %181)
  br label %cond.end.5

cond.end.5:
  %183 = phi i8* [ %177, %cond.true.5 ], [ %182, %cond.false.5 ]
  call void @nish_print(i8* %183)
  %184 = load i32, i32* %fd.addr, align 4
  %185 = sext i32 11 to i64
  %186 = call { i1, i8*, i64 } @readAt(i32 %184, i64 %185)
  %187 = extractvalue { i1, i8*, i64 } %186, 0
  %188 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 0
  store i1 %187, i1* %188, align 1
  %189 = extractvalue { i1, i8*, i64 } %186, 1
  %190 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 1
  store i8* %189, i8** %190, align 8
  %191 = extractvalue { i1, i8*, i64 } %186, 2
  %192 = trunc i64 %191 to i32
  %193 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 2
  store i32 %192, i32* %193, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, %struct.nish_result.str.i32** %end.addr, align 8
  %194 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %end.addr, align 8
  %195 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %194, i32 0, i32 0
  %196 = load i1, i1* %195, align 1
  br i1 %196, label %cond.true.6, label %cond.false.6

cond.true.6:
  %197 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %end.addr, align 8
  %198 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %197, i32 0, i32 1
  %199 = load i8*, i8** %198, align 8
  %200 = call i8* @nish_str_concat(i8* bitcast ({ i64, [19 x i8] }* @.str.25 to i8*), i8* %199)
  %201 = call i8* @nish_str_concat(i8* %200, i8* bitcast ({ i64, [2 x i8] }* @.str.23 to i8*))
  br label %cond.end.6

cond.false.6:
  %202 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %end.addr, align 8
  %203 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %202, i32 0, i32 2
  %204 = load i32, i32* %203, align 4
  %205 = call i8* @nish_str_from_i32(i32 %204)
  %206 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.26 to i8*), i8* %205)
  br label %cond.end.6

cond.end.6:
  %207 = phi i8* [ %201, %cond.true.6 ], [ %206, %cond.false.6 ]
  call void @nish_print(i8* %207)
  %208 = load i32, i32* %fd.addr, align 4
  %209 = sext i32 -1 to i64
  %210 = call { i1, i8*, i64 } @readAt(i32 %208, i64 %209)
  %211 = extractvalue { i1, i8*, i64 } %210, 0
  %212 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, i32 0, i32 0
  store i1 %211, i1* %212, align 1
  %213 = extractvalue { i1, i8*, i64 } %210, 1
  %214 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, i32 0, i32 1
  store i8* %213, i8** %214, align 8
  %215 = extractvalue { i1, i8*, i64 } %210, 2
  %216 = trunc i64 %215 to i32
  %217 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, i32 0, i32 2
  store i32 %216, i32* %217, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, %struct.nish_result.str.i32** %before.addr, align 8
  %218 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %before.addr, align 8
  %219 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %218, i32 0, i32 0
  %220 = load i1, i1* %219, align 1
  %221 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %before.addr, align 8
  %222 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %221, i32 0, i32 0
  %223 = load i1, i1* %222, align 1
  br i1 %223, label %cond.true.7, label %cond.false.7

cond.true.7:
  br label %cond.end.7

cond.false.7:
  %224 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %before.addr, align 8
  %225 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %224, i32 0, i32 2
  %226 = load i32, i32* %225, align 4
  br label %cond.end.7

cond.end.7:
  %227 = phi i32 [ 0, %cond.true.7 ], [ %226, %cond.false.7 ]
  call void @err(i8* bitcast ({ i64, [22 x i8] }* @.str.27 to i8*), i1 %220, i32 %227)
  %228 = load i32, i32* %fd.addr, align 4
  %229 = call i32 @nish_file_close(i32 %228)
  %230 = icmp slt i32 %229, 0
  %231 = sub i32 0, %229
  %232 = select i1 %230, i32 %231, i32 0
  %233 = icmp eq i32 %232, 0
  %234 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  store i1 %233, i1* %234, align 1
  %235 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  store i32 %232, i32* %235, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, %struct.nish_result.void.i32** %closed.addr, align 8
  %236 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %237 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %236, i32 0, i32 0
  %238 = load i1, i1* %237, align 1
  %239 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %240 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %239, i32 0, i32 0
  %241 = load i1, i1* %240, align 1
  br i1 %241, label %cond.true.8, label %cond.false.8

cond.true.8:
  br label %cond.end.8

cond.false.8:
  %242 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %243 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %242, i32 0, i32 1
  %244 = load i32, i32* %243, align 4
  br label %cond.end.8

cond.end.8:
  %245 = phi i32 [ 0, %cond.true.8 ], [ %244, %cond.false.8 ]
  call void @err(i8* bitcast ({ i64, [6 x i8] }* @.str.28 to i8*), i1 %238, i32 %245)
  %246 = load i32, i32* %fd.addr, align 4
  %247 = call i32 @nish_file_close(i32 %246)
  %248 = icmp slt i32 %247, 0
  %249 = sub i32 0, %247
  %250 = select i1 %248, i32 %249, i32 0
  %251 = icmp eq i32 %250, 0
  %252 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  store i1 %251, i1* %252, align 1
  %253 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  store i32 %250, i32* %253, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, %struct.nish_result.void.i32** %again.addr, align 8
  %254 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %255 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %254, i32 0, i32 0
  %256 = load i1, i1* %255, align 1
  %257 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %258 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %257, i32 0, i32 0
  %259 = load i1, i1* %258, align 1
  br i1 %259, label %cond.true.9, label %cond.false.9

cond.true.9:
  br label %cond.end.9

cond.false.9:
  %260 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %261 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %260, i32 0, i32 1
  %262 = load i32, i32* %261, align 4
  br label %cond.end.9

cond.end.9:
  %263 = phi i32 [ 0, %cond.true.9 ], [ %262, %cond.false.9 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.29 to i8*), i1 %256, i32 %263)
  %264 = load i32, i32* %fd.addr, align 4
  %265 = call i64 @nish_file_size(i32 %264)
  %266 = icmp slt i64 %265, 0
  %267 = sub i64 0, %265
  %268 = trunc i64 %267 to i32
  %269 = select i1 %266, i32 %268, i32 0
  %270 = call i8* @nish_alloc_struct(i64 24)
  %271 = bitcast i8* %270 to %struct.nish_result.i64.i32*
  %272 = icmp eq i32 %269, 0
  %273 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %271, i32 0, i32 0
  store i1 %272, i1* %273, align 1
  %274 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %271, i32 0, i32 1
  store i64 %265, i64* %274, align 8
  %275 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %271, i32 0, i32 2
  store i32 %269, i32* %275, align 4
  store %struct.nish_result.i64.i32* %271, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %276 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %277 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %276, i32 0, i32 0
  %278 = load i1, i1* %277, align 1
  %279 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %280 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %279, i32 0, i32 0
  %281 = load i1, i1* %280, align 1
  br i1 %281, label %cond.true.10, label %cond.false.10

cond.true.10:
  br label %cond.end.10

cond.false.10:
  %282 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %283 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %282, i32 0, i32 2
  %284 = load i32, i32* %283, align 4
  br label %cond.end.10

cond.end.10:
  %285 = phi i32 [ 0, %cond.true.10 ], [ %284, %cond.false.10 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.30 to i8*), i1 %278, i32 %285)
  %286 = load i32, i32* %fd.addr, align 4
  %287 = sext i32 0 to i64
  %288 = call { i1, i8*, i64 } @readAt(i32 %286, i64 %287)
  %289 = extractvalue { i1, i8*, i64 } %288, 0
  %290 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.3, i32 0, i32 0
  store i1 %289, i1* %290, align 1
  %291 = extractvalue { i1, i8*, i64 } %288, 1
  %292 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.3, i32 0, i32 1
  store i8* %291, i8** %292, align 8
  %293 = extractvalue { i1, i8*, i64 } %288, 2
  %294 = trunc i64 %293 to i32
  %295 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.3, i32 0, i32 2
  store i32 %294, i32* %295, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.3, %struct.nish_result.str.i32** %readClosed.addr, align 8
  %296 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %readClosed.addr, align 8
  %297 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %296, i32 0, i32 0
  %298 = load i1, i1* %297, align 1
  %299 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %readClosed.addr, align 8
  %300 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %299, i32 0, i32 0
  %301 = load i1, i1* %300, align 1
  br i1 %301, label %cond.true.11, label %cond.false.11

cond.true.11:
  br label %cond.end.11

cond.false.11:
  %302 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %readClosed.addr, align 8
  %303 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %302, i32 0, i32 2
  %304 = load i32, i32* %303, align 4
  br label %cond.end.11

cond.end.11:
  %305 = phi i32 [ 0, %cond.true.11 ], [ %304, %cond.false.11 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.31 to i8*), i1 %298, i32 %305)
  %306 = load i8*, i8** %file.addr, align 8
  %307 = call i32 @nish_lstat_owner_mode_into(i8* %306, i64* %stat.out)
  %308 = load i64, i64* %stat.out, align 8
  %309 = call i8* @nish_alloc_struct(i64 24)
  %310 = bitcast i8* %309 to %struct.nish_result.i64.i32*
  %311 = icmp eq i32 %307, 0
  %312 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %310, i32 0, i32 0
  store i1 %311, i1* %312, align 1
  %313 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %310, i32 0, i32 1
  store i64 %308, i64* %313, align 8
  %314 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %310, i32 0, i32 2
  store i32 %307, i32* %314, align 4
  store %struct.nish_result.i64.i32* %310, %struct.nish_result.i64.i32** %om.addr, align 8
  %315 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %om.addr, align 8
  %316 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %315, i32 0, i32 0
  %317 = load i1, i1* %316, align 1
  br i1 %317, label %cond.true.12, label %cond.false.12

cond.true.12:
  %318 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %om.addr, align 8
  %319 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %318, i32 0, i32 1
  %320 = load i64, i64* %319, align 8
  %321 = sext i32 61440 to i64
  %322 = and i64 %320, %321
  %323 = sext i32 32768 to i64
  %324 = icmp eq i64 %322, %323
  %325 = select i1 %324, i8* bitcast ({ i64, [5 x i8] }* @.str.19 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.20 to i8*)
  %326 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.32 to i8*), i8* %325)
  br label %cond.end.12

cond.false.12:
  %327 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %om.addr, align 8
  %328 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %327, i32 0, i32 2
  %329 = load i32, i32* %328, align 4
  %330 = call i8* @nish_str_from_i32(i32 %329)
  %331 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.33 to i8*), i8* %330)
  br label %cond.end.12

cond.end.12:
  %332 = phi i8* [ %326, %cond.true.12 ], [ %331, %cond.false.12 ]
  call void @nish_print(i8* %332)
  %333 = load i8*, i8** %dir.addr, align 8
  %334 = call i8* @nish_str_concat(i8* %333, i8* bitcast ({ i64, [8 x i8] }* @.str.13 to i8*))
  %335 = call i32 @nish_lstat_owner_mode_into(i8* %334, i64* %stat.out.1)
  %336 = load i64, i64* %stat.out.1, align 8
  %337 = call i8* @nish_alloc_struct(i64 24)
  %338 = bitcast i8* %337 to %struct.nish_result.i64.i32*
  %339 = icmp eq i32 %335, 0
  %340 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %338, i32 0, i32 0
  store i1 %339, i1* %340, align 1
  %341 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %338, i32 0, i32 1
  store i64 %336, i64* %341, align 8
  %342 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %338, i32 0, i32 2
  store i32 %335, i32* %342, align 4
  store %struct.nish_result.i64.i32* %338, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %343 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %344 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %343, i32 0, i32 0
  %345 = load i1, i1* %344, align 1
  %346 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %347 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %346, i32 0, i32 0
  %348 = load i1, i1* %347, align 1
  br i1 %348, label %cond.true.13, label %cond.false.13

cond.true.13:
  br label %cond.end.13

cond.false.13:
  %349 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %350 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %349, i32 0, i32 2
  %351 = load i32, i32* %350, align 4
  br label %cond.end.13

cond.end.13:
  %352 = phi i32 [ 0, %cond.true.13 ], [ %351, %cond.false.13 ]
  call void @err(i8* bitcast ({ i64, [14 x i8] }* @.str.34 to i8*), i1 %345, i32 %352)
  %353 = load i8*, i8** %file.addr, align 8
  %354 = call i8* @nish_str_concat(i8* %353, i8* bitcast ({ i64, [3 x i8] }* @.str.35 to i8*))
  %355 = call i32 @nish_lstat_owner_mode_into(i8* %354, i64* %stat.out.2)
  %356 = load i64, i64* %stat.out.2, align 8
  %357 = call i8* @nish_alloc_struct(i64 24)
  %358 = bitcast i8* %357 to %struct.nish_result.i64.i32*
  %359 = icmp eq i32 %355, 0
  %360 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %358, i32 0, i32 0
  store i1 %359, i1* %360, align 1
  %361 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %358, i32 0, i32 1
  store i64 %356, i64* %361, align 8
  %362 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %358, i32 0, i32 2
  store i32 %355, i32* %362, align 4
  store %struct.nish_result.i64.i32* %358, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %363 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %364 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %363, i32 0, i32 0
  %365 = load i1, i1* %364, align 1
  %366 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %367 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %366, i32 0, i32 0
  %368 = load i1, i1* %367, align 1
  br i1 %368, label %cond.true.14, label %cond.false.14

cond.true.14:
  br label %cond.end.14

cond.false.14:
  %369 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %370 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %369, i32 0, i32 2
  %371 = load i32, i32* %370, align 4
  br label %cond.end.14

cond.end.14:
  %372 = phi i32 [ 0, %cond.true.14 ], [ %371, %cond.false.14 ]
  call void @err(i8* bitcast ({ i64, [21 x i8] }* @.str.36 to i8*), i1 %365, i32 %372)
  %373 = load i8*, i8** %file.addr, align 8
  %374 = trunc i64 0 to i8
  store i8 %374, i8* %chr.1, align 1
  %375 = call i8* @nish_str_new(i8* %chr.1, i64 1)
  %376 = call i8* @nish_str_concat(i8* %373, i8* %375)
  %377 = call i8* @nish_str_concat(i8* %376, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %378 = call i32 @nish_lstat_owner_mode_into(i8* %377, i64* %stat.out.3)
  %379 = load i64, i64* %stat.out.3, align 8
  %380 = call i8* @nish_alloc_struct(i64 24)
  %381 = bitcast i8* %380 to %struct.nish_result.i64.i32*
  %382 = icmp eq i32 %378, 0
  %383 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %381, i32 0, i32 0
  store i1 %382, i1* %383, align 1
  %384 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %381, i32 0, i32 1
  store i64 %379, i64* %384, align 8
  %385 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %381, i32 0, i32 2
  store i32 %378, i32* %385, align 4
  store %struct.nish_result.i64.i32* %381, %struct.nish_result.i64.i32** %omNul.addr, align 8
  %386 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNul.addr, align 8
  %387 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %386, i32 0, i32 0
  %388 = load i1, i1* %387, align 1
  %389 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNul.addr, align 8
  %390 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %389, i32 0, i32 0
  %391 = load i1, i1* %390, align 1
  br i1 %391, label %cond.true.15, label %cond.false.15

cond.true.15:
  br label %cond.end.15

cond.false.15:
  %392 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNul.addr, align 8
  %393 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %392, i32 0, i32 2
  %394 = load i32, i32* %393, align 4
  br label %cond.end.15

cond.end.15:
  %395 = phi i32 [ 0, %cond.true.15 ], [ %394, %cond.false.15 ]
  call void @err(i8* bitcast ({ i64, [17 x i8] }* @.str.37 to i8*), i1 %388, i32 %395)
  %396 = load i8*, i8** %file.addr, align 8
  %397 = call i32 @nish_stat_mtime_into(i8* %396, double* %stat.out.4)
  %398 = load double, double* %stat.out.4, align 8
  %399 = call i8* @nish_alloc_struct(i64 24)
  %400 = bitcast i8* %399 to %struct.nish_result.f64.i32*
  %401 = icmp eq i32 %397, 0
  %402 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %400, i32 0, i32 0
  store i1 %401, i1* %402, align 1
  %403 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %400, i32 0, i32 1
  store double %398, double* %403, align 8
  %404 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %400, i32 0, i32 2
  store i32 %397, i32* %404, align 4
  store %struct.nish_result.f64.i32* %400, %struct.nish_result.f64.i32** %mt.addr, align 8
  %405 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %406 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %405, i32 0, i32 0
  %407 = load i1, i1* %406, align 1
  br i1 %407, label %cond.true.16, label %cond.false.16

cond.true.16:
  %408 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %409 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %408, i32 0, i32 1
  %410 = load double, double* %409, align 8
  %411 = fcmp ogt double %410, 0x0000000000000000
  %412 = select i1 %411, i8* bitcast ({ i64, [5 x i8] }* @.str.19 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.20 to i8*)
  %413 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.38 to i8*), i8* %412)
  br label %cond.end.16

cond.false.16:
  %414 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %415 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %414, i32 0, i32 2
  %416 = load i32, i32* %415, align 4
  %417 = call i8* @nish_str_from_i32(i32 %416)
  %418 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.39 to i8*), i8* %417)
  br label %cond.end.16

cond.end.16:
  %419 = phi i8* [ %413, %cond.true.16 ], [ %418, %cond.false.16 ]
  call void @nish_print(i8* %419)
  %420 = load i8*, i8** %dir.addr, align 8
  %421 = call i8* @nish_str_concat(i8* %420, i8* bitcast ({ i64, [8 x i8] }* @.str.13 to i8*))
  %422 = call i32 @nish_stat_mtime_into(i8* %421, double* %stat.out.5)
  %423 = load double, double* %stat.out.5, align 8
  %424 = call i8* @nish_alloc_struct(i64 24)
  %425 = bitcast i8* %424 to %struct.nish_result.f64.i32*
  %426 = icmp eq i32 %422, 0
  %427 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %425, i32 0, i32 0
  store i1 %426, i1* %427, align 1
  %428 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %425, i32 0, i32 1
  store double %423, double* %428, align 8
  %429 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %425, i32 0, i32 2
  store i32 %422, i32* %429, align 4
  store %struct.nish_result.f64.i32* %425, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %430 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %431 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %430, i32 0, i32 0
  %432 = load i1, i1* %431, align 1
  %433 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %434 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %433, i32 0, i32 0
  %435 = load i1, i1* %434, align 1
  br i1 %435, label %cond.true.17, label %cond.false.17

cond.true.17:
  br label %cond.end.17

cond.false.17:
  %436 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %437 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %436, i32 0, i32 2
  %438 = load i32, i32* %437, align 4
  br label %cond.end.17

cond.end.17:
  %439 = phi i32 [ 0, %cond.true.17 ], [ %438, %cond.false.17 ]
  call void @err(i8* bitcast ({ i64, [14 x i8] }* @.str.40 to i8*), i1 %432, i32 %439)
  %440 = load i8*, i8** %file.addr, align 8
  %441 = trunc i64 0 to i8
  store i8 %441, i8* %chr.2, align 1
  %442 = call i8* @nish_str_new(i8* %chr.2, i64 1)
  %443 = call i8* @nish_str_concat(i8* %440, i8* %442)
  %444 = call i8* @nish_str_concat(i8* %443, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %445 = call i32 @nish_stat_mtime_into(i8* %444, double* %stat.out.6)
  %446 = load double, double* %stat.out.6, align 8
  %447 = call i8* @nish_alloc_struct(i64 24)
  %448 = bitcast i8* %447 to %struct.nish_result.f64.i32*
  %449 = icmp eq i32 %445, 0
  %450 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %448, i32 0, i32 0
  store i1 %449, i1* %450, align 1
  %451 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %448, i32 0, i32 1
  store double %446, double* %451, align 8
  %452 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %448, i32 0, i32 2
  store i32 %445, i32* %452, align 4
  store %struct.nish_result.f64.i32* %448, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %453 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %454 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %453, i32 0, i32 0
  %455 = load i1, i1* %454, align 1
  %456 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %457 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %456, i32 0, i32 0
  %458 = load i1, i1* %457, align 1
  br i1 %458, label %cond.true.18, label %cond.false.18

cond.true.18:
  br label %cond.end.18

cond.false.18:
  %459 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %460 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %459, i32 0, i32 2
  %461 = load i32, i32* %460, align 4
  br label %cond.end.18

cond.end.18:
  %462 = phi i32 [ 0, %cond.true.18 ], [ %461, %cond.false.18 ]
  call void @err(i8* bitcast ({ i64, [17 x i8] }* @.str.41 to i8*), i1 %455, i32 %462)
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
