%struct.nish_result.i32.i32 = type { i1, i32, i32 }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.f64.i32 = type { i1, double, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"linux\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c": opened\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c": refused\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c": err \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c", want \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ok\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"read \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c", same time \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c", closed \00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"build/test/io_open_no_links.d\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"rm\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"-rf\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"build/test\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"/real\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"/real/sub\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"/real/a.txt\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"hello\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ln\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"-s\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a.txt\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"/real/link.txt\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"real\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"/linkdir\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"nowhere\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"/dangling\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"loop\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"/loop\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"mkfifo\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"/pipe\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"a plain file: \00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a link to a file beside it\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a linked directory on the way\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"/linkdir/a.txt\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"a dangling link\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"a link to itself\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"a missing file\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"/real/no.txt\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a path through a file\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"/real/a.txt/b\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a directory\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"a pipe, without waiting for a writer\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a device\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"/dev/null\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"an empty path\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"a path with a NUL\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"no descriptor: a time\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"no descriptor: err \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #3
declare noundef i64 @nish_arena_mark() #3
declare void @nish_arena_release(i64 noundef) #3
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #3
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #4
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #3
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #3
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare noundef i32 @nish_mkdir_status(i8* noundef nonnull readonly align 8 nocapture) #3
declare noundef i32 @nish_spawn(%struct.nish_array* noundef nonnull align 8) #1
declare noundef i32 @nish_file_read_at(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef, i64 noundef, i64 noundef) #1
declare noundef i32 @nish_file_open_no_links(i8* noundef nonnull readonly align 8 nocapture) #1
declare noundef i32 @nish_file_mtime(i32 noundef, double* noundef nonnull nocapture writeonly) #1
declare noundef i32 @nish_file_close(i32 noundef) #1
declare noundef i32 @nish_stat_mtime_into(i8* noundef nonnull readonly align 8 nocapture, double* noundef nonnull nocapture writeonly) #3
declare noundef nonnull align 8 i8* @nish_platform() #5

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

define internal noundef zeroext i1 @onLinux() #0 {
entry:
  %0 = call i8* @nish_platform()
  %1 = call zeroext i1 @nish_str_eq(i8* %0, i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*))
  ret i1 %1
}

define internal void @refuses(i8* noundef nonnull noalias readonly align 8 nocapture %what, i8* noundef nonnull noalias readonly align 8 nocapture %path, i32 noundef %code) #1 {
entry:
  %r.addr = alloca %struct.nish_result.i32.i32*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %want.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_file_open_no_links(i8* %path)
  %1 = call i8* @nish_alloc_struct(i64 12)
  %2 = bitcast i8* %1 to %struct.nish_result.i32.i32*
  %3 = icmp sge i32 %0, 0
  %4 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 0
  store i1 %3, i1* %4, align 1
  %5 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 1
  store i32 %0, i32* %5, align 4
  %6 = sub i32 0, %0
  %7 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  store %struct.nish_result.i32.i32* %2, %struct.nish_result.i32.i32** %r.addr, align 8
  %8 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  br i1 %10, label %if.then, label %if.end

if.then:
  %11 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %11, i32 0, i32 1
  %13 = load i32, i32* %12, align 4
  %14 = call i32 @nish_file_close(i32 %13)
  %15 = icmp slt i32 %14, 0
  %16 = sub i32 0, %14
  %17 = select i1 %15, i32 %16, i32 0
  %18 = icmp eq i32 %17, 0
  %19 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %18, i1* %19, align 1
  %20 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %17, i32* %20, align 4
  %21 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %22 = load i1, i1* %21, align 1
  %23 = call i1 @llvm.expect.i1(i1 %22, i1 true)
  %24 = call i8* @nish_str_concat(i8* %what, i8* bitcast ({ i64, [9 x i8] }* @.str.1 to i8*))
  call void @nish_print(i8* %24)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

if.end:
  %25 = call i1 @onLinux()
  br i1 %25, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %26 = phi i32 [ %code, %cond.true ], [ 38, %cond.false ]
  store i32 %26, i32* %want.addr, align 4
  %27 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %28 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %27, i32 0, i32 2
  %29 = load i32, i32* %28, align 4
  %30 = load i32, i32* %want.addr, align 4
  %31 = icmp eq i32 %29, %30
  br i1 %31, label %cond.true.1, label %cond.false.1

cond.true.1:
  %32 = call i8* @nish_str_concat(i8* %what, i8* bitcast ({ i64, [10 x i8] }* @.str.2 to i8*))
  br label %cond.end.1

cond.false.1:
  %33 = call i8* @nish_str_concat(i8* %what, i8* bitcast ({ i64, [7 x i8] }* @.str.3 to i8*))
  %34 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %35 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %34, i32 0, i32 2
  %36 = load i32, i32* %35, align 4
  %37 = call i8* @nish_str_from_i32(i32 %36)
  %38 = call i8* @nish_str_concat(i8* %33, i8* %37)
  %39 = call i8* @nish_str_concat(i8* %38, i8* bitcast ({ i64, [8 x i8] }* @.str.4 to i8*))
  %40 = load i32, i32* %want.addr, align 4
  %41 = call i8* @nish_str_from_i32(i32 %40)
  %42 = call i8* @nish_str_concat(i8* %39, i8* %41)
  br label %cond.end.1

cond.end.1:
  %43 = phi i8* [ %32, %cond.true.1 ], [ %42, %cond.false.1 ]
  call void @nish_print(i8* %43)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal noundef nonnull align 8 i8* @opens(i8* noundef nonnull noalias readonly align 8 nocapture %path) #1 {
entry:
  %r.addr = alloca %struct.nish_result.i32.i32*, align 8
  %fd.addr = alloca i32, align 4
  %buf.addr = alloca %struct.nish_array*, align 8
  %n.addr = alloca i32, align 4
  %own.addr = alloca %struct.nish_result.f64.i32*, align 8
  %stat.out = alloca double, align 8
  %named.addr = alloca %struct.nish_result.f64.i32*, align 8
  %stat.out.1 = alloca double, align 8
  %closed.addr = alloca i1, align 1
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %sameTime.addr = alloca i1, align 1
  %0 = call i32 @nish_file_open_no_links(i8* %path)
  %1 = call i8* @nish_alloc_struct(i64 12)
  %2 = bitcast i8* %1 to %struct.nish_result.i32.i32*
  %3 = icmp sge i32 %0, 0
  %4 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 0
  store i1 %3, i1* %4, align 1
  %5 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 1
  store i32 %0, i32* %5, align 4
  %6 = sub i32 0, %0
  %7 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  store %struct.nish_result.i32.i32* %2, %struct.nish_result.i32.i32** %r.addr, align 8
  %8 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = xor i1 %10, true
  br i1 %11, label %if.then, label %if.end

if.then:
  %12 = call i1 @onLinux()
  %13 = xor i1 %12, true
  br i1 %13, label %land.rhs, label %land.end

land.rhs:
  %14 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %14, i32 0, i32 2
  %16 = load i32, i32* %15, align 4
  %17 = icmp eq i32 %16, 38
  br label %land.end

land.end:
  %18 = phi i1 [ false, %if.then ], [ %17, %land.rhs ]
  br i1 %18, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %19 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %20 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %19, i32 0, i32 2
  %21 = load i32, i32* %20, align 4
  %22 = call i8* @nish_str_from_i32(i32 %21)
  %23 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* %22)
  br label %cond.end

cond.end:
  %24 = phi i8* [ bitcast ({ i64, [3 x i8] }* @.str.5 to i8*), %cond.true ], [ %23, %cond.false ]
  ret i8* %24

if.end:
  %25 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %26 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %25, i32 0, i32 1
  %27 = load i32, i32* %26, align 4
  store i32 %27, i32* %fd.addr, align 4
  %28 = call i8* @nish_alloc_struct(i64 24)
  %29 = bitcast i8* %28 to %struct.nish_array*
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 0
  store i64 8, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 1
  store i64 8, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %32 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memset.p0i8.i64(i8* align 8 %32, i8 0, i64 8, i1 false), !alias.scope !4, !noalias !3
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 2
  store i8* %32, i8** %33, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %29, %struct.nish_array** %buf.addr, align 8
  %34 = load i32, i32* %fd.addr, align 4
  %35 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %36 = sext i32 0 to i64
  %37 = call i32 @nish_file_read_at(i32 %34, %struct.nish_array* %35, i64 0, i64 8, i64 %36)
  %38 = call i8* @nish_alloc_struct(i64 12)
  %39 = bitcast i8* %38 to %struct.nish_result.i32.i32*
  %40 = icmp sge i32 %37, 0
  %41 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %39, i32 0, i32 0
  store i1 %40, i1* %41, align 1
  %42 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %39, i32 0, i32 1
  store i32 %37, i32* %42, align 4
  %43 = sub i32 0, %37
  %44 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %39, i32 0, i32 2
  store i32 %43, i32* %44, align 4
  %45 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %39, i32 0, i32 0
  %46 = load i1, i1* %45, align 1
  br i1 %46, label %res.ok, label %res.alt

res.ok:
  %47 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %39, i32 0, i32 1
  %48 = load i32, i32* %47, align 4
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %49 = phi i32 [ %48, %res.ok ], [ -1, %res.alt ]
  store i32 %49, i32* %n.addr, align 4
  %50 = load i32, i32* %fd.addr, align 4
  %51 = call i32 @nish_file_mtime(i32 %50, double* %stat.out)
  %52 = load double, double* %stat.out, align 8
  %53 = call i8* @nish_alloc_struct(i64 24)
  %54 = bitcast i8* %53 to %struct.nish_result.f64.i32*
  %55 = icmp eq i32 %51, 0
  %56 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %54, i32 0, i32 0
  store i1 %55, i1* %56, align 1
  %57 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %54, i32 0, i32 1
  store double %52, double* %57, align 8
  %58 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %54, i32 0, i32 2
  store i32 %51, i32* %58, align 4
  store %struct.nish_result.f64.i32* %54, %struct.nish_result.f64.i32** %own.addr, align 8
  %59 = call i32 @nish_stat_mtime_into(i8* %path, double* %stat.out.1)
  %60 = load double, double* %stat.out.1, align 8
  %61 = call i8* @nish_alloc_struct(i64 24)
  %62 = bitcast i8* %61 to %struct.nish_result.f64.i32*
  %63 = icmp eq i32 %59, 0
  %64 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %62, i32 0, i32 0
  store i1 %63, i1* %64, align 1
  %65 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %62, i32 0, i32 1
  store double %60, double* %65, align 8
  %66 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %62, i32 0, i32 2
  store i32 %59, i32* %66, align 4
  store %struct.nish_result.f64.i32* %62, %struct.nish_result.f64.i32** %named.addr, align 8
  %67 = load i32, i32* %fd.addr, align 4
  %68 = call i32 @nish_file_close(i32 %67)
  %69 = icmp slt i32 %68, 0
  %70 = sub i32 0, %68
  %71 = select i1 %69, i32 %70, i32 0
  %72 = icmp eq i32 %71, 0
  %73 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %72, i1* %73, align 1
  %74 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %71, i32* %74, align 4
  %75 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %76 = load i1, i1* %75, align 1
  %77 = call i1 @llvm.expect.i1(i1 %76, i1 true)
  store i1 %77, i1* %closed.addr, align 1
  %78 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %own.addr, align 8
  %79 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %78, i32 0, i32 0
  %80 = load i1, i1* %79, align 1
  br i1 %80, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %81 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %named.addr, align 8
  %82 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %81, i32 0, i32 0
  %83 = load i1, i1* %82, align 1
  br label %land.end.2

land.end.2:
  %84 = phi i1 [ false, %res.end ], [ %83, %land.rhs.2 ]
  br i1 %84, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %85 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %own.addr, align 8
  %86 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %85, i32 0, i32 1
  %87 = load double, double* %86, align 8
  %88 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %named.addr, align 8
  %89 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %88, i32 0, i32 1
  %90 = load double, double* %89, align 8
  %91 = fcmp oeq double %87, %90
  br label %land.end.1

land.end.1:
  %92 = phi i1 [ false, %land.end.2 ], [ %91, %land.rhs.1 ]
  store i1 %92, i1* %sameTime.addr, align 1
  %93 = load i32, i32* %n.addr, align 4
  %94 = icmp eq i32 %93, 5
  br i1 %94, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %95 = load i1, i1* %sameTime.addr, align 1
  br label %land.end.4

land.end.4:
  %96 = phi i1 [ false, %land.end.1 ], [ %95, %land.rhs.4 ]
  br i1 %96, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %97 = load i1, i1* %closed.addr, align 1
  br label %land.end.3

land.end.3:
  %98 = phi i1 [ false, %land.end.4 ], [ %97, %land.rhs.3 ]
  br i1 %98, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  %99 = load i32, i32* %n.addr, align 4
  %100 = call i8* @nish_str_from_i32(i32 %99)
  %101 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*), i8* %100)
  %102 = call i8* @nish_str_concat(i8* %101, i8* bitcast ({ i64, [13 x i8] }* @.str.8 to i8*))
  %103 = load i1, i1* %sameTime.addr, align 1
  %104 = select i1 %103, i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.10 to i8*)
  %105 = call i8* @nish_str_concat(i8* %102, i8* %104)
  %106 = call i8* @nish_str_concat(i8* %105, i8* bitcast ({ i64, [10 x i8] }* @.str.11 to i8*))
  %107 = load i1, i1* %closed.addr, align 1
  %108 = select i1 %107, i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.10 to i8*)
  %109 = call i8* @nish_str_concat(i8* %106, i8* %108)
  br label %cond.end.1

cond.end.1:
  %110 = phi i8* [ bitcast ({ i64, [3 x i8] }* @.str.5 to i8*), %cond.true.1 ], [ %109, %cond.false.1 ]
  ret i8* %110
}

define noundef i32 @nish_main() #1 {
entry:
  %dir.addr = alloca i8*, align 8
  %made.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [5 x i8*], align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %chr = alloca i8, align 1
  %shut.addr = alloca %struct.nish_result.f64.i32*, align 8
  %stat.out = alloca double, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [30 x i8] }* @.str.12 to i8*), i8** %dir.addr, align 8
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
  store i8* bitcast ({ i64, [3 x i8] }* @.str.13 to i8*), i8** %8, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %9 = getelementptr inbounds i8*, i8** %7, i64 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.14 to i8*), i8** %9, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %10 = getelementptr inbounds i8*, i8** %7, i64 2
  store i8* %0, i8** %10, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %11 = call i32 @nish_spawn(%struct.nish_array* %2)
  %12 = load i8*, i8** %dir.addr, align 8
  %13 = load i8*, i8** %dir.addr, align 8
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [6 x i8] }* @.str.17 to i8*))
  %15 = load i8*, i8** %dir.addr, align 8
  %16 = call i8* @nish_str_concat(i8* %15, i8* bitcast ({ i64, [10 x i8] }* @.str.18 to i8*))
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 5, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 5, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %19 = bitcast [5 x i8*]* %arr.data to i8*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %19, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %21 = bitcast i8* %19 to i8**
  %22 = getelementptr inbounds i8*, i8** %21, i64 0
  store i8* bitcast ({ i64, [6 x i8] }* @.str.15 to i8*), i8** %22, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %23 = getelementptr inbounds i8*, i8** %21, i64 1
  store i8* bitcast ({ i64, [11 x i8] }* @.str.16 to i8*), i8** %23, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %24 = getelementptr inbounds i8*, i8** %21, i64 2
  store i8* %12, i8** %24, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %25 = getelementptr inbounds i8*, i8** %21, i64 3
  store i8* %14, i8** %25, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %26 = getelementptr inbounds i8*, i8** %21, i64 4
  store i8* %16, i8** %26, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %27 = load i64, i64* %forof.idx, align 8
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  %29 = load i64, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = icmp ult i64 %27, %29
  br i1 %30, label %forof.body, label %forof.end

forof.body:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %33 = bitcast i8* %32 to i8**
  %34 = getelementptr inbounds i8*, i8** %33, i64 %27
  %35 = load i8*, i8** %34, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i8* %35, i8** %made.addr, align 8
  %36 = load i8*, i8** %made.addr, align 8
  %37 = call i32 @nish_mkdir_status(i8* %36)
  %38 = icmp eq i32 %37, 0
  %39 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %38, i1* %39, align 1
  %40 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %37, i32* %40, align 4
  %41 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %42 = load i1, i1* %41, align 1
  %43 = call i1 @llvm.expect.i1(i1 %42, i1 true)
  br label %forof.inc

forof.inc:
  %44 = load i64, i64* %forof.idx, align 8
  %45 = add i64 %44, 1
  store i64 %45, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %46 = load i8*, i8** %dir.addr, align 8
  %47 = call i8* @nish_str_concat(i8* %46, i8* bitcast ({ i64, [12 x i8] }* @.str.19 to i8*))
  %48 = call i32 @nish_write_file(i8* %47, i8* bitcast ({ i64, [6 x i8] }* @.str.20 to i8*))
  %49 = icmp eq i32 %48, 0
  %50 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %49, i1* %50, align 1
  %51 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %48, i32* %51, align 4
  %52 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %53 = load i1, i1* %52, align 1
  %54 = xor i1 %53, true
  %55 = call i1 @llvm.expect.i1(i1 %54, i1 false)
  br i1 %55, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %56 = load i8*, i8** %dir.addr, align 8
  %57 = call i8* @nish_str_concat(i8* %56, i8* bitcast ({ i64, [15 x i8] }* @.str.24 to i8*))
  %58 = call i8* @nish_alloc_struct(i64 24)
  %59 = bitcast i8* %58 to %struct.nish_array*
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %59, i64 0, i32 0
  store i64 4, i64* %60, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %59, i64 0, i32 1
  store i64 4, i64* %61, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %62 = call i8* @nish_alloc_struct(i64 32)
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %59, i64 0, i32 2
  store i8* %62, i8** %63, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %64 = bitcast i8* %62 to i8**
  %65 = getelementptr inbounds i8*, i8** %64, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.21 to i8*), i8** %65, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %66 = getelementptr inbounds i8*, i8** %64, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.22 to i8*), i8** %66, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %67 = getelementptr inbounds i8*, i8** %64, i64 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.23 to i8*), i8** %67, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %68 = getelementptr inbounds i8*, i8** %64, i64 3
  store i8* %57, i8** %68, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %69 = call i32 @nish_spawn(%struct.nish_array* %59)
  %70 = load i8*, i8** %dir.addr, align 8
  %71 = call i8* @nish_str_concat(i8* %70, i8* bitcast ({ i64, [9 x i8] }* @.str.26 to i8*))
  %72 = call i8* @nish_alloc_struct(i64 24)
  %73 = bitcast i8* %72 to %struct.nish_array*
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 0
  store i64 4, i64* %74, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 1
  store i64 4, i64* %75, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %76 = call i8* @nish_alloc_struct(i64 32)
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 2
  store i8* %76, i8** %77, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %78 = bitcast i8* %76 to i8**
  %79 = getelementptr inbounds i8*, i8** %78, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.21 to i8*), i8** %79, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %80 = getelementptr inbounds i8*, i8** %78, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.22 to i8*), i8** %80, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %81 = getelementptr inbounds i8*, i8** %78, i64 2
  store i8* bitcast ({ i64, [5 x i8] }* @.str.25 to i8*), i8** %81, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %82 = getelementptr inbounds i8*, i8** %78, i64 3
  store i8* %71, i8** %82, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %83 = call i32 @nish_spawn(%struct.nish_array* %73)
  %84 = load i8*, i8** %dir.addr, align 8
  %85 = call i8* @nish_str_concat(i8* %84, i8* bitcast ({ i64, [10 x i8] }* @.str.28 to i8*))
  %86 = call i8* @nish_alloc_struct(i64 24)
  %87 = bitcast i8* %86 to %struct.nish_array*
  %88 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %87, i64 0, i32 0
  store i64 4, i64* %88, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %89 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %87, i64 0, i32 1
  store i64 4, i64* %89, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %90 = call i8* @nish_alloc_struct(i64 32)
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %87, i64 0, i32 2
  store i8* %90, i8** %91, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %92 = bitcast i8* %90 to i8**
  %93 = getelementptr inbounds i8*, i8** %92, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.21 to i8*), i8** %93, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %94 = getelementptr inbounds i8*, i8** %92, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.22 to i8*), i8** %94, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %95 = getelementptr inbounds i8*, i8** %92, i64 2
  store i8* bitcast ({ i64, [8 x i8] }* @.str.27 to i8*), i8** %95, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %96 = getelementptr inbounds i8*, i8** %92, i64 3
  store i8* %85, i8** %96, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %97 = call i32 @nish_spawn(%struct.nish_array* %87)
  %98 = load i8*, i8** %dir.addr, align 8
  %99 = call i8* @nish_str_concat(i8* %98, i8* bitcast ({ i64, [6 x i8] }* @.str.30 to i8*))
  %100 = call i8* @nish_alloc_struct(i64 24)
  %101 = bitcast i8* %100 to %struct.nish_array*
  %102 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %101, i64 0, i32 0
  store i64 4, i64* %102, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %103 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %101, i64 0, i32 1
  store i64 4, i64* %103, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %104 = call i8* @nish_alloc_struct(i64 32)
  %105 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %101, i64 0, i32 2
  store i8* %104, i8** %105, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %106 = bitcast i8* %104 to i8**
  %107 = getelementptr inbounds i8*, i8** %106, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.21 to i8*), i8** %107, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %108 = getelementptr inbounds i8*, i8** %106, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.22 to i8*), i8** %108, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %109 = getelementptr inbounds i8*, i8** %106, i64 2
  store i8* bitcast ({ i64, [5 x i8] }* @.str.29 to i8*), i8** %109, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %110 = getelementptr inbounds i8*, i8** %106, i64 3
  store i8* %99, i8** %110, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %111 = call i32 @nish_spawn(%struct.nish_array* %101)
  %112 = load i8*, i8** %dir.addr, align 8
  %113 = call i8* @nish_str_concat(i8* %112, i8* bitcast ({ i64, [6 x i8] }* @.str.32 to i8*))
  %114 = call i8* @nish_alloc_struct(i64 24)
  %115 = bitcast i8* %114 to %struct.nish_array*
  %116 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %115, i64 0, i32 0
  store i64 2, i64* %116, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %117 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %115, i64 0, i32 1
  store i64 2, i64* %117, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %118 = call i8* @nish_alloc_struct(i64 16)
  %119 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %115, i64 0, i32 2
  store i8* %118, i8** %119, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %120 = bitcast i8* %118 to i8**
  %121 = getelementptr inbounds i8*, i8** %120, i64 0
  store i8* bitcast ({ i64, [7 x i8] }* @.str.31 to i8*), i8** %121, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %122 = getelementptr inbounds i8*, i8** %120, i64 1
  store i8* %113, i8** %122, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %123 = call i32 @nish_spawn(%struct.nish_array* %115)
  %124 = load i8*, i8** %dir.addr, align 8
  %125 = call i8* @nish_str_concat(i8* %124, i8* bitcast ({ i64, [12 x i8] }* @.str.19 to i8*))
  %126 = call i8* @opens(i8* %125)
  %127 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.33 to i8*), i8* %126)
  call void @nish_print(i8* %127)
  %128 = load i8*, i8** %dir.addr, align 8
  %129 = call i8* @nish_str_concat(i8* %128, i8* bitcast ({ i64, [15 x i8] }* @.str.24 to i8*))
  call void @refuses(i8* bitcast ({ i64, [27 x i8] }* @.str.34 to i8*), i8* %129, i32 40)
  %130 = load i8*, i8** %dir.addr, align 8
  %131 = call i8* @nish_str_concat(i8* %130, i8* bitcast ({ i64, [15 x i8] }* @.str.36 to i8*))
  call void @refuses(i8* bitcast ({ i64, [30 x i8] }* @.str.35 to i8*), i8* %131, i32 40)
  %132 = load i8*, i8** %dir.addr, align 8
  %133 = call i8* @nish_str_concat(i8* %132, i8* bitcast ({ i64, [10 x i8] }* @.str.28 to i8*))
  call void @refuses(i8* bitcast ({ i64, [16 x i8] }* @.str.37 to i8*), i8* %133, i32 40)
  %134 = load i8*, i8** %dir.addr, align 8
  %135 = call i8* @nish_str_concat(i8* %134, i8* bitcast ({ i64, [6 x i8] }* @.str.30 to i8*))
  call void @refuses(i8* bitcast ({ i64, [17 x i8] }* @.str.38 to i8*), i8* %135, i32 40)
  %136 = load i8*, i8** %dir.addr, align 8
  %137 = call i8* @nish_str_concat(i8* %136, i8* bitcast ({ i64, [13 x i8] }* @.str.40 to i8*))
  call void @refuses(i8* bitcast ({ i64, [15 x i8] }* @.str.39 to i8*), i8* %137, i32 2)
  %138 = load i8*, i8** %dir.addr, align 8
  %139 = call i8* @nish_str_concat(i8* %138, i8* bitcast ({ i64, [14 x i8] }* @.str.42 to i8*))
  call void @refuses(i8* bitcast ({ i64, [22 x i8] }* @.str.41 to i8*), i8* %139, i32 20)
  %140 = load i8*, i8** %dir.addr, align 8
  %141 = call i8* @nish_str_concat(i8* %140, i8* bitcast ({ i64, [10 x i8] }* @.str.18 to i8*))
  call void @refuses(i8* bitcast ({ i64, [12 x i8] }* @.str.43 to i8*), i8* %141, i32 21)
  %142 = load i8*, i8** %dir.addr, align 8
  %143 = call i8* @nish_str_concat(i8* %142, i8* bitcast ({ i64, [6 x i8] }* @.str.32 to i8*))
  call void @refuses(i8* bitcast ({ i64, [37 x i8] }* @.str.44 to i8*), i8* %143, i32 22)
  call void @refuses(i8* bitcast ({ i64, [9 x i8] }* @.str.45 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.46 to i8*), i32 22)
  call void @refuses(i8* bitcast ({ i64, [14 x i8] }* @.str.47 to i8*), i8* bitcast ({ i64, [1 x i8] }* @.str.48 to i8*), i32 2)
  %144 = load i8*, i8** %dir.addr, align 8
  %145 = call i8* @nish_str_concat(i8* %144, i8* bitcast ({ i64, [12 x i8] }* @.str.19 to i8*))
  %146 = trunc i64 0 to i8
  store i8 %146, i8* %chr, align 1
  %147 = call i8* @nish_str_new(i8* %chr, i64 1)
  %148 = call i8* @nish_str_concat(i8* %145, i8* %147)
  %149 = call i8* @nish_str_concat(i8* %148, i8* bitcast ({ i64, [2 x i8] }* @.str.50 to i8*))
  call void @refuses(i8* bitcast ({ i64, [18 x i8] }* @.str.49 to i8*), i8* %149, i32 2)
  %150 = call i32 @nish_file_mtime(i32 -1, double* %stat.out)
  %151 = load double, double* %stat.out, align 8
  %152 = call i8* @nish_alloc_struct(i64 24)
  %153 = bitcast i8* %152 to %struct.nish_result.f64.i32*
  %154 = icmp eq i32 %150, 0
  %155 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %153, i32 0, i32 0
  store i1 %154, i1* %155, align 1
  %156 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %153, i32 0, i32 1
  store double %151, double* %156, align 8
  %157 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %153, i32 0, i32 2
  store i32 %150, i32* %157, align 4
  store %struct.nish_result.f64.i32* %153, %struct.nish_result.f64.i32** %shut.addr, align 8
  %158 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %shut.addr, align 8
  %159 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %158, i32 0, i32 0
  %160 = load i1, i1* %159, align 1
  br i1 %160, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %161 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %shut.addr, align 8
  %162 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %161, i32 0, i32 2
  %163 = load i32, i32* %162, align 4
  %164 = call i8* @nish_str_from_i32(i32 %163)
  %165 = call i8* @nish_str_concat(i8* bitcast ({ i64, [20 x i8] }* @.str.52 to i8*), i8* %164)
  br label %cond.end

cond.end:
  %166 = phi i8* [ bitcast ({ i64, [22 x i8] }* @.str.51 to i8*), %cond.true ], [ %165, %cond.false ]
  call void @nish_print(i8* %166)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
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
