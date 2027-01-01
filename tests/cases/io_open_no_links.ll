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
@.str.15 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"mkdir\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"-p\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"/real/sub\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"/real/a.txt\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"hello\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ln\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"-s\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a.txt\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"/real/link.txt\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"real\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"/linkdir\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"nowhere\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"/dangling\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"loop\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"/loop\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"mkfifo\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"/pipe\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"a plain file: \00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a link to a file beside it\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a linked directory on the way\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"/linkdir/a.txt\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"a dangling link\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"a link to itself\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"a missing file\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"/real/no.txt\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a path through a file\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"/real/a.txt/b\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a directory\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"a pipe, without waiting for a writer\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a device\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"/dev/null\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"an empty path\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"a path with a NUL\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"no descriptor: a time\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"no descriptor: err \00" }, align 8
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
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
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
  %13 = call i8* @nish_str_concat(i8* %12, i8* bitcast ({ i64, [10 x i8] }* @.str.17 to i8*))
  %14 = call i8* @nish_alloc_struct(i64 24)
  %15 = bitcast i8* %14 to %struct.nish_array*
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  store i64 3, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 1
  store i64 3, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %18 = call i8* @nish_alloc_struct(i64 24)
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 2
  store i8* %18, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %20 = bitcast i8* %18 to i8**
  %21 = getelementptr inbounds i8*, i8** %20, i64 0
  store i8* bitcast ({ i64, [6 x i8] }* @.str.15 to i8*), i8** %21, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %22 = getelementptr inbounds i8*, i8** %20, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.16 to i8*), i8** %22, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %23 = getelementptr inbounds i8*, i8** %20, i64 2
  store i8* %13, i8** %23, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %24 = call i32 @nish_spawn(%struct.nish_array* %15)
  %25 = load i8*, i8** %dir.addr, align 8
  %26 = call i8* @nish_str_concat(i8* %25, i8* bitcast ({ i64, [12 x i8] }* @.str.18 to i8*))
  %27 = call i32 @nish_write_file(i8* %26, i8* bitcast ({ i64, [6 x i8] }* @.str.19 to i8*))
  %28 = icmp eq i32 %27, 0
  %29 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %28, i1* %29, align 1
  %30 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %27, i32* %30, align 4
  %31 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %32 = load i1, i1* %31, align 1
  %33 = xor i1 %32, true
  %34 = call i1 @llvm.expect.i1(i1 %33, i1 false)
  br i1 %34, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %35 = load i8*, i8** %dir.addr, align 8
  %36 = call i8* @nish_str_concat(i8* %35, i8* bitcast ({ i64, [15 x i8] }* @.str.23 to i8*))
  %37 = call i8* @nish_alloc_struct(i64 24)
  %38 = bitcast i8* %37 to %struct.nish_array*
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 0
  store i64 4, i64* %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 1
  store i64 4, i64* %40, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %41 = call i8* @nish_alloc_struct(i64 32)
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 2
  store i8* %41, i8** %42, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %43 = bitcast i8* %41 to i8**
  %44 = getelementptr inbounds i8*, i8** %43, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*), i8** %44, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %45 = getelementptr inbounds i8*, i8** %43, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.21 to i8*), i8** %45, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %46 = getelementptr inbounds i8*, i8** %43, i64 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.22 to i8*), i8** %46, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %47 = getelementptr inbounds i8*, i8** %43, i64 3
  store i8* %36, i8** %47, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %48 = call i32 @nish_spawn(%struct.nish_array* %38)
  %49 = load i8*, i8** %dir.addr, align 8
  %50 = call i8* @nish_str_concat(i8* %49, i8* bitcast ({ i64, [9 x i8] }* @.str.25 to i8*))
  %51 = call i8* @nish_alloc_struct(i64 24)
  %52 = bitcast i8* %51 to %struct.nish_array*
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 0
  store i64 4, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 1
  store i64 4, i64* %54, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %55 = call i8* @nish_alloc_struct(i64 32)
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 2
  store i8* %55, i8** %56, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %57 = bitcast i8* %55 to i8**
  %58 = getelementptr inbounds i8*, i8** %57, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*), i8** %58, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %59 = getelementptr inbounds i8*, i8** %57, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.21 to i8*), i8** %59, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %60 = getelementptr inbounds i8*, i8** %57, i64 2
  store i8* bitcast ({ i64, [5 x i8] }* @.str.24 to i8*), i8** %60, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %61 = getelementptr inbounds i8*, i8** %57, i64 3
  store i8* %50, i8** %61, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %62 = call i32 @nish_spawn(%struct.nish_array* %52)
  %63 = load i8*, i8** %dir.addr, align 8
  %64 = call i8* @nish_str_concat(i8* %63, i8* bitcast ({ i64, [10 x i8] }* @.str.27 to i8*))
  %65 = call i8* @nish_alloc_struct(i64 24)
  %66 = bitcast i8* %65 to %struct.nish_array*
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 0
  store i64 4, i64* %67, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 1
  store i64 4, i64* %68, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %69 = call i8* @nish_alloc_struct(i64 32)
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 2
  store i8* %69, i8** %70, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %71 = bitcast i8* %69 to i8**
  %72 = getelementptr inbounds i8*, i8** %71, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*), i8** %72, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %73 = getelementptr inbounds i8*, i8** %71, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.21 to i8*), i8** %73, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %74 = getelementptr inbounds i8*, i8** %71, i64 2
  store i8* bitcast ({ i64, [8 x i8] }* @.str.26 to i8*), i8** %74, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %75 = getelementptr inbounds i8*, i8** %71, i64 3
  store i8* %64, i8** %75, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %76 = call i32 @nish_spawn(%struct.nish_array* %66)
  %77 = load i8*, i8** %dir.addr, align 8
  %78 = call i8* @nish_str_concat(i8* %77, i8* bitcast ({ i64, [6 x i8] }* @.str.29 to i8*))
  %79 = call i8* @nish_alloc_struct(i64 24)
  %80 = bitcast i8* %79 to %struct.nish_array*
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %80, i64 0, i32 0
  store i64 4, i64* %81, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %80, i64 0, i32 1
  store i64 4, i64* %82, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %83 = call i8* @nish_alloc_struct(i64 32)
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %80, i64 0, i32 2
  store i8* %83, i8** %84, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %85 = bitcast i8* %83 to i8**
  %86 = getelementptr inbounds i8*, i8** %85, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*), i8** %86, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %87 = getelementptr inbounds i8*, i8** %85, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.21 to i8*), i8** %87, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %88 = getelementptr inbounds i8*, i8** %85, i64 2
  store i8* bitcast ({ i64, [5 x i8] }* @.str.28 to i8*), i8** %88, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %89 = getelementptr inbounds i8*, i8** %85, i64 3
  store i8* %78, i8** %89, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %90 = call i32 @nish_spawn(%struct.nish_array* %80)
  %91 = load i8*, i8** %dir.addr, align 8
  %92 = call i8* @nish_str_concat(i8* %91, i8* bitcast ({ i64, [6 x i8] }* @.str.31 to i8*))
  %93 = call i8* @nish_alloc_struct(i64 24)
  %94 = bitcast i8* %93 to %struct.nish_array*
  %95 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %94, i64 0, i32 0
  store i64 2, i64* %95, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %96 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %94, i64 0, i32 1
  store i64 2, i64* %96, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %97 = call i8* @nish_alloc_struct(i64 16)
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %94, i64 0, i32 2
  store i8* %97, i8** %98, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %99 = bitcast i8* %97 to i8**
  %100 = getelementptr inbounds i8*, i8** %99, i64 0
  store i8* bitcast ({ i64, [7 x i8] }* @.str.30 to i8*), i8** %100, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %101 = getelementptr inbounds i8*, i8** %99, i64 1
  store i8* %92, i8** %101, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %102 = call i32 @nish_spawn(%struct.nish_array* %94)
  %103 = load i8*, i8** %dir.addr, align 8
  %104 = call i8* @nish_str_concat(i8* %103, i8* bitcast ({ i64, [12 x i8] }* @.str.18 to i8*))
  %105 = call i8* @opens(i8* %104)
  %106 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.32 to i8*), i8* %105)
  call void @nish_print(i8* %106)
  %107 = load i8*, i8** %dir.addr, align 8
  %108 = call i8* @nish_str_concat(i8* %107, i8* bitcast ({ i64, [15 x i8] }* @.str.23 to i8*))
  call void @refuses(i8* bitcast ({ i64, [27 x i8] }* @.str.33 to i8*), i8* %108, i32 40)
  %109 = load i8*, i8** %dir.addr, align 8
  %110 = call i8* @nish_str_concat(i8* %109, i8* bitcast ({ i64, [15 x i8] }* @.str.35 to i8*))
  call void @refuses(i8* bitcast ({ i64, [30 x i8] }* @.str.34 to i8*), i8* %110, i32 40)
  %111 = load i8*, i8** %dir.addr, align 8
  %112 = call i8* @nish_str_concat(i8* %111, i8* bitcast ({ i64, [10 x i8] }* @.str.27 to i8*))
  call void @refuses(i8* bitcast ({ i64, [16 x i8] }* @.str.36 to i8*), i8* %112, i32 40)
  %113 = load i8*, i8** %dir.addr, align 8
  %114 = call i8* @nish_str_concat(i8* %113, i8* bitcast ({ i64, [6 x i8] }* @.str.29 to i8*))
  call void @refuses(i8* bitcast ({ i64, [17 x i8] }* @.str.37 to i8*), i8* %114, i32 40)
  %115 = load i8*, i8** %dir.addr, align 8
  %116 = call i8* @nish_str_concat(i8* %115, i8* bitcast ({ i64, [13 x i8] }* @.str.39 to i8*))
  call void @refuses(i8* bitcast ({ i64, [15 x i8] }* @.str.38 to i8*), i8* %116, i32 2)
  %117 = load i8*, i8** %dir.addr, align 8
  %118 = call i8* @nish_str_concat(i8* %117, i8* bitcast ({ i64, [14 x i8] }* @.str.41 to i8*))
  call void @refuses(i8* bitcast ({ i64, [22 x i8] }* @.str.40 to i8*), i8* %118, i32 20)
  %119 = load i8*, i8** %dir.addr, align 8
  %120 = call i8* @nish_str_concat(i8* %119, i8* bitcast ({ i64, [10 x i8] }* @.str.17 to i8*))
  call void @refuses(i8* bitcast ({ i64, [12 x i8] }* @.str.42 to i8*), i8* %120, i32 21)
  %121 = load i8*, i8** %dir.addr, align 8
  %122 = call i8* @nish_str_concat(i8* %121, i8* bitcast ({ i64, [6 x i8] }* @.str.31 to i8*))
  call void @refuses(i8* bitcast ({ i64, [37 x i8] }* @.str.43 to i8*), i8* %122, i32 22)
  call void @refuses(i8* bitcast ({ i64, [9 x i8] }* @.str.44 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.45 to i8*), i32 22)
  call void @refuses(i8* bitcast ({ i64, [14 x i8] }* @.str.46 to i8*), i8* bitcast ({ i64, [1 x i8] }* @.str.47 to i8*), i32 2)
  %123 = load i8*, i8** %dir.addr, align 8
  %124 = call i8* @nish_str_concat(i8* %123, i8* bitcast ({ i64, [12 x i8] }* @.str.18 to i8*))
  %125 = trunc i64 0 to i8
  store i8 %125, i8* %chr, align 1
  %126 = call i8* @nish_str_new(i8* %chr, i64 1)
  %127 = call i8* @nish_str_concat(i8* %124, i8* %126)
  %128 = call i8* @nish_str_concat(i8* %127, i8* bitcast ({ i64, [2 x i8] }* @.str.49 to i8*))
  call void @refuses(i8* bitcast ({ i64, [18 x i8] }* @.str.48 to i8*), i8* %128, i32 2)
  %129 = call i32 @nish_file_mtime(i32 -1, double* %stat.out)
  %130 = load double, double* %stat.out, align 8
  %131 = call i8* @nish_alloc_struct(i64 24)
  %132 = bitcast i8* %131 to %struct.nish_result.f64.i32*
  %133 = icmp eq i32 %129, 0
  %134 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %132, i32 0, i32 0
  store i1 %133, i1* %134, align 1
  %135 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %132, i32 0, i32 1
  store double %130, double* %135, align 8
  %136 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %132, i32 0, i32 2
  store i32 %129, i32* %136, align 4
  store %struct.nish_result.f64.i32* %132, %struct.nish_result.f64.i32** %shut.addr, align 8
  %137 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %shut.addr, align 8
  %138 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %137, i32 0, i32 0
  %139 = load i1, i1* %138, align 1
  br i1 %139, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %140 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %shut.addr, align 8
  %141 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %140, i32 0, i32 2
  %142 = load i32, i32* %141, align 4
  %143 = call i8* @nish_str_from_i32(i32 %142)
  %144 = call i8* @nish_str_concat(i8* bitcast ({ i64, [20 x i8] }* @.str.51 to i8*), i8* %143)
  br label %cond.end

cond.end:
  %145 = phi i8* [ bitcast ({ i64, [22 x i8] }* @.str.50 to i8*), %cond.true ], [ %144, %cond.false ]
  call void @nish_print(i8* %145)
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
