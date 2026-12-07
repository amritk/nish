%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.i32.i32 = type { i1, i32, i32 }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_result.i64.i32 = type { i1, i64, i32 }
%struct.nish_result.f64.i32 = type { i1, double, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c": ok\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c": err \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"build/test/io_fd_bridges.d\00" }, align 8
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
@.str.37 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"mtime: \00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"mtime: err \00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"mtime missing\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"mtime with a NUL\00" }, align 8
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
declare zeroext i1 @nish_mkdir(i8* noundef nonnull readonly align 8 nocapture) #2
declare noundef i32 @nish_spawn(%struct.nish_array* noundef nonnull align 8) #0
declare noundef i32 @nish_file_open(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_file_read_at(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef, i64 noundef, i64 noundef) #0
declare noundef i64 @nish_file_size(i32 noundef) #0
declare noundef i32 @nish_file_close(i32 noundef) #0
declare double @nish_stat_mtime(i8* noundef nonnull readonly align 8 nocapture) #2
declare noundef i32 @nish_stat_mtime_into(i8* noundef nonnull readonly align 8 nocapture, double* noundef nonnull nocapture writeonly) #2
declare i64 @nish_lstat_owner_mode(i8* noundef nonnull readonly align 8 nocapture) #2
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
  %om.addr = alloca %struct.nish_result.i64.i32*, align 8
  %stat.out = alloca i64, align 8
  %omGone.addr = alloca %struct.nish_result.i64.i32*, align 8
  %stat.out.1 = alloca i64, align 8
  %omNotDir.addr = alloca %struct.nish_result.i64.i32*, align 8
  %stat.out.2 = alloca i64, align 8
  %mt.addr = alloca %struct.nish_result.f64.i32*, align 8
  %stat.out.3 = alloca double, align 8
  %mtGone.addr = alloca %struct.nish_result.f64.i32*, align 8
  %stat.out.4 = alloca double, align 8
  %mtNul.addr = alloca %struct.nish_result.f64.i32*, align 8
  %stat.out.5 = alloca double, align 8
  %chr.1 = alloca i8, align 1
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
  %12 = call zeroext i1 @nish_mkdir(i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*))
  %13 = call zeroext i1 @nish_mkdir(i8* bitcast ({ i64, [11 x i8] }* @.str.6 to i8*))
  %14 = load i8*, i8** %dir.addr, align 8
  %15 = call zeroext i1 @nish_mkdir(i8* %14)
  %16 = load i8*, i8** %dir.addr, align 8
  %17 = call i8* @nish_str_concat(i8* %16, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  store i8* %17, i8** %file.addr, align 8
  %18 = load i8*, i8** %file.addr, align 8
  %19 = call i32 @nish_write_file(i8* %18, i8* bitcast ({ i64, [12 x i8] }* @.str.8 to i8*))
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
  %43 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.9 to i8*), i8* %42)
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
  %49 = phi i8* [ bitcast ({ i64, [13 x i8] }* @.str.11 to i8*), %cond.true ], [ bitcast ({ i64, [9 x i8] }* @.str.12 to i8*), %cond.false ]
  %50 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.10 to i8*), i8* %49)
  call void @nish_print(i8* %50)
  %51 = load i8*, i8** %dir.addr, align 8
  %52 = call i8* @nish_str_concat(i8* %51, i8* bitcast ({ i64, [8 x i8] }* @.str.13 to i8*))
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
  call void @err(i8* bitcast ({ i64, [13 x i8] }* @.str.14 to i8*), i1 %63, i32 %70)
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
  call void @err(i8* bitcast ({ i64, [17 x i8] }* @.str.15 to i8*), i1 %82, i32 %89)
  %90 = load i8*, i8** %file.addr, align 8
  %91 = trunc i64 0 to i8
  store i8 %91, i8* %chr, align 1
  %92 = call i8* @nish_str_new(i8* %chr, i64 1)
  %93 = call i8* @nish_str_concat(i8* %90, i8* %92)
  %94 = call i8* @nish_str_concat(i8* %93, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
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
  call void @err(i8* bitcast ({ i64, [16 x i8] }* @.str.17 to i8*), i1 %105, i32 %112)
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
  %133 = select i1 %132, i8* bitcast ({ i64, [5 x i8] }* @.str.19 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.20 to i8*)
  %134 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.18 to i8*), i8* %133)
  br label %cond.end.4

cond.false.4:
  %135 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %136 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %135, i32 0, i32 2
  %137 = load i32, i32* %136, align 4
  %138 = call i8* @nish_str_from_i32(i32 %137)
  %139 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.21 to i8*), i8* %138)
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
  %150 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.22 to i8*), i8* %149)
  %151 = call i8* @nish_str_concat(i8* %150, i8* bitcast ({ i64, [2 x i8] }* @.str.23 to i8*))
  br label %cond.end.5

cond.false.5:
  %152 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %153 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %152, i32 0, i32 2
  %154 = load i32, i32* %153, align 4
  %155 = call i8* @nish_str_from_i32(i32 %154)
  %156 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.24 to i8*), i8* %155)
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
  %167 = call i8* @nish_str_concat(i8* bitcast ({ i64, [19 x i8] }* @.str.25 to i8*), i8* %166)
  %168 = call i8* @nish_str_concat(i8* %167, i8* bitcast ({ i64, [2 x i8] }* @.str.23 to i8*))
  br label %cond.end.6

cond.false.6:
  %169 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %end.addr, align 8
  %170 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %169, i32 0, i32 2
  %171 = load i32, i32* %170, align 4
  %172 = call i8* @nish_str_from_i32(i32 %171)
  %173 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.26 to i8*), i8* %172)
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
  call void @err(i8* bitcast ({ i64, [22 x i8] }* @.str.27 to i8*), i1 %180, i32 %187)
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
  call void @err(i8* bitcast ({ i64, [6 x i8] }* @.str.28 to i8*), i1 %198, i32 %205)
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
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.29 to i8*), i1 %216, i32 %223)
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
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.30 to i8*), i1 %238, i32 %245)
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
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.31 to i8*), i1 %251, i32 %258)
  %259 = load i8*, i8** %file.addr, align 8
  %260 = call i32 @nish_lstat_owner_mode_into(i8* %259, i64* %stat.out)
  %261 = load i64, i64* %stat.out, align 8
  %262 = call i8* @nish_alloc_struct(i64 24)
  %263 = bitcast i8* %262 to %struct.nish_result.i64.i32*
  %264 = icmp eq i32 %260, 0
  %265 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %263, i32 0, i32 0
  store i1 %264, i1* %265, align 1
  %266 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %263, i32 0, i32 1
  store i64 %261, i64* %266, align 8
  %267 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %263, i32 0, i32 2
  store i32 %260, i32* %267, align 4
  store %struct.nish_result.i64.i32* %263, %struct.nish_result.i64.i32** %om.addr, align 8
  %268 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %om.addr, align 8
  %269 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %268, i32 0, i32 0
  %270 = load i1, i1* %269, align 1
  br i1 %270, label %cond.true.12, label %cond.false.12

cond.true.12:
  %271 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %om.addr, align 8
  %272 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %271, i32 0, i32 1
  %273 = load i64, i64* %272, align 8
  %274 = load i8*, i8** %file.addr, align 8
  %275 = call i64 @nish_lstat_owner_mode(i8* %274)
  %276 = icmp eq i64 %273, %275
  %277 = select i1 %276, i8* bitcast ({ i64, [5 x i8] }* @.str.19 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.20 to i8*)
  %278 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.32 to i8*), i8* %277)
  br label %cond.end.12

cond.false.12:
  %279 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %om.addr, align 8
  %280 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %279, i32 0, i32 2
  %281 = load i32, i32* %280, align 4
  %282 = call i8* @nish_str_from_i32(i32 %281)
  %283 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.33 to i8*), i8* %282)
  br label %cond.end.12

cond.end.12:
  %284 = phi i8* [ %278, %cond.true.12 ], [ %283, %cond.false.12 ]
  call void @nish_print(i8* %284)
  %285 = load i8*, i8** %dir.addr, align 8
  %286 = call i8* @nish_str_concat(i8* %285, i8* bitcast ({ i64, [8 x i8] }* @.str.13 to i8*))
  %287 = call i32 @nish_lstat_owner_mode_into(i8* %286, i64* %stat.out.1)
  %288 = load i64, i64* %stat.out.1, align 8
  %289 = call i8* @nish_alloc_struct(i64 24)
  %290 = bitcast i8* %289 to %struct.nish_result.i64.i32*
  %291 = icmp eq i32 %287, 0
  %292 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %290, i32 0, i32 0
  store i1 %291, i1* %292, align 1
  %293 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %290, i32 0, i32 1
  store i64 %288, i64* %293, align 8
  %294 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %290, i32 0, i32 2
  store i32 %287, i32* %294, align 4
  store %struct.nish_result.i64.i32* %290, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %295 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %296 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %295, i32 0, i32 0
  %297 = load i1, i1* %296, align 1
  %298 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %299 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %298, i32 0, i32 0
  %300 = load i1, i1* %299, align 1
  br i1 %300, label %cond.true.13, label %cond.false.13

cond.true.13:
  br label %cond.end.13

cond.false.13:
  %301 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omGone.addr, align 8
  %302 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %301, i32 0, i32 2
  %303 = load i32, i32* %302, align 4
  br label %cond.end.13

cond.end.13:
  %304 = phi i32 [ 0, %cond.true.13 ], [ %303, %cond.false.13 ]
  call void @err(i8* bitcast ({ i64, [14 x i8] }* @.str.34 to i8*), i1 %297, i32 %304)
  %305 = load i8*, i8** %file.addr, align 8
  %306 = call i8* @nish_str_concat(i8* %305, i8* bitcast ({ i64, [3 x i8] }* @.str.35 to i8*))
  %307 = call i32 @nish_lstat_owner_mode_into(i8* %306, i64* %stat.out.2)
  %308 = load i64, i64* %stat.out.2, align 8
  %309 = call i8* @nish_alloc_struct(i64 24)
  %310 = bitcast i8* %309 to %struct.nish_result.i64.i32*
  %311 = icmp eq i32 %307, 0
  %312 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %310, i32 0, i32 0
  store i1 %311, i1* %312, align 1
  %313 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %310, i32 0, i32 1
  store i64 %308, i64* %313, align 8
  %314 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %310, i32 0, i32 2
  store i32 %307, i32* %314, align 4
  store %struct.nish_result.i64.i32* %310, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %315 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %316 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %315, i32 0, i32 0
  %317 = load i1, i1* %316, align 1
  %318 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %319 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %318, i32 0, i32 0
  %320 = load i1, i1* %319, align 1
  br i1 %320, label %cond.true.14, label %cond.false.14

cond.true.14:
  br label %cond.end.14

cond.false.14:
  %321 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %omNotDir.addr, align 8
  %322 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %321, i32 0, i32 2
  %323 = load i32, i32* %322, align 4
  br label %cond.end.14

cond.end.14:
  %324 = phi i32 [ 0, %cond.true.14 ], [ %323, %cond.false.14 ]
  call void @err(i8* bitcast ({ i64, [21 x i8] }* @.str.36 to i8*), i1 %317, i32 %324)
  %325 = load i8*, i8** %file.addr, align 8
  %326 = call i32 @nish_stat_mtime_into(i8* %325, double* %stat.out.3)
  %327 = load double, double* %stat.out.3, align 8
  %328 = call i8* @nish_alloc_struct(i64 24)
  %329 = bitcast i8* %328 to %struct.nish_result.f64.i32*
  %330 = icmp eq i32 %326, 0
  %331 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %329, i32 0, i32 0
  store i1 %330, i1* %331, align 1
  %332 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %329, i32 0, i32 1
  store double %327, double* %332, align 8
  %333 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %329, i32 0, i32 2
  store i32 %326, i32* %333, align 4
  store %struct.nish_result.f64.i32* %329, %struct.nish_result.f64.i32** %mt.addr, align 8
  %334 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %335 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %334, i32 0, i32 0
  %336 = load i1, i1* %335, align 1
  br i1 %336, label %cond.true.15, label %cond.false.15

cond.true.15:
  %337 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %338 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %337, i32 0, i32 1
  %339 = load double, double* %338, align 8
  %340 = load i8*, i8** %file.addr, align 8
  %341 = call double @nish_stat_mtime(i8* %340)
  %342 = fcmp oeq double %339, %341
  br i1 %342, label %land.rhs, label %land.end

land.rhs:
  %343 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %344 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %343, i32 0, i32 1
  %345 = load double, double* %344, align 8
  %346 = fcmp ogt double %345, 0x0000000000000000
  br label %land.end

land.end:
  %347 = phi i1 [ false, %cond.true.15 ], [ %346, %land.rhs ]
  %348 = select i1 %347, i8* bitcast ({ i64, [5 x i8] }* @.str.19 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.20 to i8*)
  %349 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.37 to i8*), i8* %348)
  br label %cond.end.15

cond.false.15:
  %350 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mt.addr, align 8
  %351 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %350, i32 0, i32 2
  %352 = load i32, i32* %351, align 4
  %353 = call i8* @nish_str_from_i32(i32 %352)
  %354 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.38 to i8*), i8* %353)
  br label %cond.end.15

cond.end.15:
  %355 = phi i8* [ %349, %land.end ], [ %354, %cond.false.15 ]
  call void @nish_print(i8* %355)
  %356 = load i8*, i8** %dir.addr, align 8
  %357 = call i8* @nish_str_concat(i8* %356, i8* bitcast ({ i64, [8 x i8] }* @.str.13 to i8*))
  %358 = call i32 @nish_stat_mtime_into(i8* %357, double* %stat.out.4)
  %359 = load double, double* %stat.out.4, align 8
  %360 = call i8* @nish_alloc_struct(i64 24)
  %361 = bitcast i8* %360 to %struct.nish_result.f64.i32*
  %362 = icmp eq i32 %358, 0
  %363 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %361, i32 0, i32 0
  store i1 %362, i1* %363, align 1
  %364 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %361, i32 0, i32 1
  store double %359, double* %364, align 8
  %365 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %361, i32 0, i32 2
  store i32 %358, i32* %365, align 4
  store %struct.nish_result.f64.i32* %361, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %366 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %367 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %366, i32 0, i32 0
  %368 = load i1, i1* %367, align 1
  %369 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %370 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %369, i32 0, i32 0
  %371 = load i1, i1* %370, align 1
  br i1 %371, label %cond.true.16, label %cond.false.16

cond.true.16:
  br label %cond.end.16

cond.false.16:
  %372 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtGone.addr, align 8
  %373 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %372, i32 0, i32 2
  %374 = load i32, i32* %373, align 4
  br label %cond.end.16

cond.end.16:
  %375 = phi i32 [ 0, %cond.true.16 ], [ %374, %cond.false.16 ]
  call void @err(i8* bitcast ({ i64, [14 x i8] }* @.str.39 to i8*), i1 %368, i32 %375)
  %376 = load i8*, i8** %file.addr, align 8
  %377 = trunc i64 0 to i8
  store i8 %377, i8* %chr.1, align 1
  %378 = call i8* @nish_str_new(i8* %chr.1, i64 1)
  %379 = call i8* @nish_str_concat(i8* %376, i8* %378)
  %380 = call i8* @nish_str_concat(i8* %379, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %381 = call i32 @nish_stat_mtime_into(i8* %380, double* %stat.out.5)
  %382 = load double, double* %stat.out.5, align 8
  %383 = call i8* @nish_alloc_struct(i64 24)
  %384 = bitcast i8* %383 to %struct.nish_result.f64.i32*
  %385 = icmp eq i32 %381, 0
  %386 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %384, i32 0, i32 0
  store i1 %385, i1* %386, align 1
  %387 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %384, i32 0, i32 1
  store double %382, double* %387, align 8
  %388 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %384, i32 0, i32 2
  store i32 %381, i32* %388, align 4
  store %struct.nish_result.f64.i32* %384, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %389 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %390 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %389, i32 0, i32 0
  %391 = load i1, i1* %390, align 1
  %392 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %393 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %392, i32 0, i32 0
  %394 = load i1, i1* %393, align 1
  br i1 %394, label %cond.true.17, label %cond.false.17

cond.true.17:
  br label %cond.end.17

cond.false.17:
  %395 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtNul.addr, align 8
  %396 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %395, i32 0, i32 2
  %397 = load i32, i32* %396, align 4
  br label %cond.end.17

cond.end.17:
  %398 = phi i32 [ 0, %cond.true.17 ], [ %397, %cond.false.17 ]
  call void @err(i8* bitcast ({ i64, [17 x i8] }* @.str.40 to i8*), i1 %391, i32 %398)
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
