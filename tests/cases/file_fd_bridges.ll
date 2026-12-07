%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.i32.i32 = type { i1, i32, i32 }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_result.i64.i32 = type { i1, i64, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"twin \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"same\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"differs\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c": ok\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c": err \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"failed\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"build/test/file_fd_bridges.txt\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"build/test\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"hello, file\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"open: err \00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"open\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"size\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"size: \00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"size: err \00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"read\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"read: \22\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\22\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"read: err \00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"close\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"close again\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"size closed\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"read closed\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"build/test/file_fd_bridges.none\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"open missing\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #2
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_mkdir(i8* noundef nonnull readonly align 8 nocapture) #2
declare noundef i32 @nish_file_open(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_file_read_at(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef, i64 noundef, i64 noundef) #0
declare noundef i64 @nish_file_size(i32 noundef) #0
declare noundef i32 @nish_file_close(i32 noundef) #0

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

define internal void @same(i8* noundef nonnull noalias readonly align 8 nocapture %what, i1 noundef zeroext %ok) #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i8* %what)
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [3 x i8] }* @.str.1 to i8*))
  br i1 %ok, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %2 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), %cond.true ], [ bitcast ({ i64, [8 x i8] }* @.str.3 to i8*), %cond.false ]
  %3 = call i8* @nish_str_concat(i8* %1, i8* %2)
  call void @nish_print(i8* %3)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @err(i8* noundef nonnull noalias readonly align 8 nocapture %what, i1 noundef zeroext %ok, i32 noundef %e) #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  br i1 %ok, label %cond.true, label %cond.false

cond.true:
  %0 = call i8* @nish_str_concat(i8* %what, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*))
  br label %cond.end

cond.false:
  %1 = call i8* @nish_str_concat(i8* %what, i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*))
  %2 = call i8* @nish_str_from_i32(i32 %e)
  %3 = call i8* @nish_str_concat(i8* %1, i8* %2)
  br label %cond.end

cond.end:
  %4 = phi i8* [ %0, %cond.true ], [ %3, %cond.false ]
  call void @nish_print(i8* %4)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.i32* @readMine(i32 noundef %fd) #0 {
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
  %7 = sext i32 7 to i64
  %8 = call i32 @nish_file_read_at(i32 %fd, %struct.nish_array* %6, i64 2, i64 5, i64 %7)
  %9 = call i8* @nish_alloc_struct(i64 12)
  %10 = bitcast i8* %9 to %struct.nish_result.i32.i32*
  %11 = icmp sge i32 %8, 0
  %12 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %10, i32 0, i32 0
  store i1 %11, i1* %12, align 1
  %13 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %10, i32 0, i32 1
  store i32 %8, i32* %13, align 4
  %14 = sub i32 0, %8
  %15 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %10, i32 0, i32 2
  store i32 %14, i32* %15, align 4
  store %struct.nish_result.i32.i32* %10, %struct.nish_result.i32.i32** %r.addr, align 8
  %16 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %17 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %16, i32 0, i32 0
  %18 = load i1, i1* %17, align 1
  %19 = xor i1 %18, true
  br i1 %19, label %if.then, label %if.end

if.then:
  %20 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %21 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %20, i32 0, i32 2
  %22 = load i32, i32* %21, align 4
  %23 = call i8* @nish_alloc_struct(i64 24)
  %24 = bitcast i8* %23 to %struct.nish_result.str.i32*
  %25 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %24, i32 0, i32 0
  store i1 false, i1* %25, align 1
  %26 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %24, i32 0, i32 2
  store i32 %22, i32* %26, align 4
  ret %struct.nish_result.str.i32* %24

if.end:
  %27 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %28 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %27, i32 0, i32 1
  %29 = load i32, i32* %28, align 4
  store i32 %29, i32* %n.addr, align 4
  %30 = load i32, i32* %n.addr, align 4
  %31 = icmp slt i32 %30, 0
  br i1 %31, label %lor.end, label %lor.rhs

lor.rhs:
  %32 = load i32, i32* %n.addr, align 4
  %33 = icmp sgt i32 %32, 5
  br label %lor.end

lor.end:
  %34 = phi i1 [ true, %if.end ], [ %33, %lor.rhs ]
  br i1 %34, label %if.then.1, label %if.end.1

if.then.1:
  %35 = call i8* @nish_alloc_struct(i64 24)
  %36 = bitcast i8* %35 to %struct.nish_result.str.i32*
  %37 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %36, i32 0, i32 0
  store i1 false, i1* %37, align 1
  %38 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %36, i32 0, i32 2
  store i32 -1, i32* %38, align 4
  ret %struct.nish_result.str.i32* %36

if.end.1:
  %39 = load i32, i32* %n.addr, align 4
  %40 = add nsw i32 2, %39
  store i32 %40, i32* %end.addr, align 4
  %41 = load i32, i32* %end.addr, align 4
  %42 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 0
  %44 = load i64, i64* %43, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %45 = trunc i64 %44 to i32
  %46 = icmp sgt i32 %41, %45
  br i1 %46, label %if.then.2, label %if.end.2

if.then.2:
  %47 = call i8* @nish_alloc_struct(i64 24)
  %48 = bitcast i8* %47 to %struct.nish_result.str.i32*
  %49 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %48, i32 0, i32 0
  store i1 false, i1* %49, align 1
  %50 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %48, i32 0, i32 2
  store i32 -1, i32* %50, align 4
  ret %struct.nish_result.str.i32* %48

if.end.2:
  %51 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %52 = load i32, i32* %end.addr, align 4
  %53 = sext i32 %52 to i64
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 2
  %55 = load i8*, i8** %54, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %56 = getelementptr inbounds i8, i8* %55, i64 2
  %57 = sub i64 %53, 2
  %58 = call i8* @nish_str_new(i8* %56, i64 %57)
  %59 = call i8* @nish_alloc_struct(i64 24)
  %60 = bitcast i8* %59 to %struct.nish_result.str.i32*
  %61 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %60, i32 0, i32 0
  store i1 true, i1* %61, align 1
  %62 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %60, i32 0, i32 1
  store i8* %58, i8** %62, align 8
  ret %struct.nish_result.str.i32* %60
}

define internal noundef nonnull align 8 i8* @readTheirs(i32 noundef %fd) #0 {
entry:
  %buf.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [8 x i8], align 8
  %n.addr = alloca i32, align 4
  %end.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 8, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 8, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [8 x i8]* %arr.data to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %2, i8 0, i64 8, i1 false), !alias.scope !4, !noalias !3
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %buf.addr, align 8
  %4 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %5 = sext i32 7 to i64
  %6 = call i32 @nish_file_read_at(i32 %fd, %struct.nish_array* %4, i64 2, i64 5, i64 %5)
  store i32 %6, i32* %n.addr, align 4
  %7 = load i32, i32* %n.addr, align 4
  %8 = icmp slt i32 %7, 0
  br i1 %8, label %lor.end, label %lor.rhs

lor.rhs:
  %9 = load i32, i32* %n.addr, align 4
  %10 = icmp sgt i32 %9, 5
  br label %lor.end

lor.end:
  %11 = phi i1 [ true, %entry ], [ %10, %lor.rhs ]
  br i1 %11, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [7 x i8] }* @.str.6 to i8*)

if.end:
  %12 = load i32, i32* %n.addr, align 4
  %13 = add nsw i32 2, %12
  store i32 %13, i32* %end.addr, align 4
  %14 = load i32, i32* %end.addr, align 4
  %15 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  %17 = load i64, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = trunc i64 %17 to i32
  %19 = icmp sgt i32 %14, %18
  br i1 %19, label %if.then.1, label %if.end.1

if.then.1:
  ret i8* bitcast ({ i64, [7 x i8] }* @.str.6 to i8*)

if.end.1:
  %20 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %21 = load i32, i32* %end.addr, align 4
  %22 = sext i32 %21 to i64
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %25 = getelementptr inbounds i8, i8* %24, i64 2
  %26 = sub i64 %22, 2
  %27 = call i8* @nish_str_new(i8* %25, i64 %26)
  ret i8* %27
}

define noundef i32 @nish_main() #0 {
entry:
  %file.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %opened.addr = alloca %struct.nish_result.i32.i32*, align 8
  %fd.addr = alloca i32, align 4
  %twinFd.addr = alloca i32, align 4
  %size.addr = alloca %struct.nish_result.i64.i32*, align 8
  %read.addr = alloca %struct.nish_result.str.i32*, align 8
  %closed.addr = alloca %struct.nish_result.void.i32*, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %again.addr = alloca %struct.nish_result.void.i32*, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %sizeClosed.addr = alloca %struct.nish_result.i64.i32*, align 8
  %spare.addr = alloca %struct.nish_array*, align 8
  %readClosed.addr = alloca %struct.nish_result.i32.i32*, align 8
  %missing.addr = alloca %struct.nish_result.i32.i32*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [31 x i8] }* @.str.7 to i8*), i8** %file.addr, align 8
  %0 = call zeroext i1 @nish_mkdir(i8* bitcast ({ i64, [6 x i8] }* @.str.8 to i8*))
  %1 = call zeroext i1 @nish_mkdir(i8* bitcast ({ i64, [11 x i8] }* @.str.9 to i8*))
  %2 = load i8*, i8** %file.addr, align 8
  %3 = call i32 @nish_write_file(i8* %2, i8* bitcast ({ i64, [12 x i8] }* @.str.10 to i8*))
  %4 = icmp eq i32 %3, 0
  %5 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %3, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = xor i1 %8, true
  br i1 %9, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %10 = load i8*, i8** %file.addr, align 8
  %11 = call i32 @nish_file_open(i8* %10)
  %12 = call i8* @nish_alloc_struct(i64 12)
  %13 = bitcast i8* %12 to %struct.nish_result.i32.i32*
  %14 = icmp sge i32 %11, 0
  %15 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %13, i32 0, i32 0
  store i1 %14, i1* %15, align 1
  %16 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %13, i32 0, i32 1
  store i32 %11, i32* %16, align 4
  %17 = sub i32 0, %11
  %18 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %13, i32 0, i32 2
  store i32 %17, i32* %18, align 4
  store %struct.nish_result.i32.i32* %13, %struct.nish_result.i32.i32** %opened.addr, align 8
  %19 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %20 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %19, i32 0, i32 0
  %21 = load i1, i1* %20, align 1
  %22 = xor i1 %21, true
  br i1 %22, label %if.then.1, label %if.end.1

if.then.1:
  %23 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %24 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %23, i32 0, i32 2
  %25 = load i32, i32* %24, align 4
  %26 = call i8* @nish_str_from_i32(i32 %25)
  %27 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.11 to i8*), i8* %26)
  call void @nish_print(i8* %27)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %28 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %29 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %28, i32 0, i32 1
  %30 = load i32, i32* %29, align 4
  store i32 %30, i32* %fd.addr, align 4
  %31 = load i8*, i8** %file.addr, align 8
  %32 = call i32 @nish_file_open(i8* %31)
  store i32 %32, i32* %twinFd.addr, align 4
  %33 = load i32, i32* %fd.addr, align 4
  %34 = icmp sge i32 %33, 0
  br i1 %34, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %35 = load i32, i32* %twinFd.addr, align 4
  %36 = icmp sge i32 %35, 0
  br label %land.end.1

land.end.1:
  %37 = phi i1 [ false, %if.end.1 ], [ %36, %land.rhs.1 ]
  br i1 %37, label %land.rhs, label %land.end

land.rhs:
  %38 = load i32, i32* %fd.addr, align 4
  %39 = call i64 @nish_file_size(i32 %38)
  %40 = load i32, i32* %twinFd.addr, align 4
  %41 = call i64 @nish_file_size(i32 %40)
  %42 = icmp eq i64 %39, %41
  br label %land.end

land.end:
  %43 = phi i1 [ false, %land.end.1 ], [ %42, %land.rhs ]
  call void @same(i8* bitcast ({ i64, [5 x i8] }* @.str.12 to i8*), i1 %43)
  %44 = load i32, i32* %fd.addr, align 4
  %45 = call i64 @nish_file_size(i32 %44)
  %46 = icmp slt i64 %45, 0
  %47 = sub i64 0, %45
  %48 = trunc i64 %47 to i32
  %49 = select i1 %46, i32 %48, i32 0
  %50 = call i8* @nish_alloc_struct(i64 24)
  %51 = bitcast i8* %50 to %struct.nish_result.i64.i32*
  %52 = icmp eq i32 %49, 0
  %53 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %51, i32 0, i32 0
  store i1 %52, i1* %53, align 1
  %54 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %51, i32 0, i32 1
  store i64 %45, i64* %54, align 8
  %55 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %51, i32 0, i32 2
  store i32 %49, i32* %55, align 4
  store %struct.nish_result.i64.i32* %51, %struct.nish_result.i64.i32** %size.addr, align 8
  %56 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %57 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %56, i32 0, i32 0
  %58 = load i1, i1* %57, align 1
  br i1 %58, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %59 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %60 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %59, i32 0, i32 1
  %61 = load i64, i64* %60, align 8
  %62 = load i32, i32* %fd.addr, align 4
  %63 = call i64 @nish_file_size(i32 %62)
  %64 = icmp eq i64 %61, %63
  br label %land.end.2

land.end.2:
  %65 = phi i1 [ false, %land.end ], [ %64, %land.rhs.2 ]
  call void @same(i8* bitcast ({ i64, [5 x i8] }* @.str.13 to i8*), i1 %65)
  %66 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %67 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %66, i32 0, i32 0
  %68 = load i1, i1* %67, align 1
  br i1 %68, label %cond.true, label %cond.false

cond.true:
  %69 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %70 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %69, i32 0, i32 1
  %71 = load i64, i64* %70, align 8
  %72 = call i8* @nish_str_from_i64(i64 %71)
  %73 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*), i8* %72)
  br label %cond.end

cond.false:
  %74 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %75 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %74, i32 0, i32 2
  %76 = load i32, i32* %75, align 4
  %77 = call i8* @nish_str_from_i32(i32 %76)
  %78 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.15 to i8*), i8* %77)
  br label %cond.end

cond.end:
  %79 = phi i8* [ %73, %cond.true ], [ %78, %cond.false ]
  call void @nish_print(i8* %79)
  %80 = load i32, i32* %fd.addr, align 4
  %81 = call %struct.nish_result.str.i32* @readMine(i32 %80)
  store %struct.nish_result.str.i32* %81, %struct.nish_result.str.i32** %read.addr, align 8
  %82 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %83 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %82, i32 0, i32 0
  %84 = load i1, i1* %83, align 1
  br i1 %84, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %85 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %86 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %85, i32 0, i32 1
  %87 = load i8*, i8** %86, align 8
  %88 = load i32, i32* %twinFd.addr, align 4
  %89 = call i64 @nish_arena_mark()
  %90 = call i8* @readTheirs(i32 %88)
  %91 = call i8* @nish_arena_keep(i64 %89, i8* %90)
  %92 = call zeroext i1 @nish_str_eq(i8* %87, i8* %91)
  br label %land.end.3

land.end.3:
  %93 = phi i1 [ false, %cond.end ], [ %92, %land.rhs.3 ]
  call void @same(i8* bitcast ({ i64, [5 x i8] }* @.str.16 to i8*), i1 %93)
  %94 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %95 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %94, i32 0, i32 0
  %96 = load i1, i1* %95, align 1
  br i1 %96, label %cond.true.1, label %cond.false.1

cond.true.1:
  %97 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %98 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %97, i32 0, i32 1
  %99 = load i8*, i8** %98, align 8
  %100 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*), i8* %99)
  %101 = call i8* @nish_str_concat(i8* %100, i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*))
  br label %cond.end.1

cond.false.1:
  %102 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %103 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %102, i32 0, i32 2
  %104 = load i32, i32* %103, align 4
  %105 = call i8* @nish_str_from_i32(i32 %104)
  %106 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.19 to i8*), i8* %105)
  br label %cond.end.1

cond.end.1:
  %107 = phi i8* [ %101, %cond.true.1 ], [ %106, %cond.false.1 ]
  call void @nish_print(i8* %107)
  %108 = load i32, i32* %fd.addr, align 4
  %109 = call i32 @nish_file_close(i32 %108)
  %110 = icmp slt i32 %109, 0
  %111 = sub i32 0, %109
  %112 = select i1 %110, i32 %111, i32 0
  %113 = icmp eq i32 %112, 0
  %114 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %113, i1* %114, align 1
  %115 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %112, i32* %115, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, %struct.nish_result.void.i32** %closed.addr, align 8
  %116 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %117 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %116, i32 0, i32 0
  %118 = load i1, i1* %117, align 1
  br i1 %118, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %119 = load i32, i32* %twinFd.addr, align 4
  %120 = call i32 @nish_file_close(i32 %119)
  %121 = icmp eq i32 %120, 0
  br label %land.end.4

land.end.4:
  %122 = phi i1 [ false, %cond.end.1 ], [ %121, %land.rhs.4 ]
  call void @same(i8* bitcast ({ i64, [6 x i8] }* @.str.20 to i8*), i1 %122)
  %123 = load i32, i32* %fd.addr, align 4
  %124 = call i32 @nish_file_close(i32 %123)
  %125 = icmp slt i32 %124, 0
  %126 = sub i32 0, %124
  %127 = select i1 %125, i32 %126, i32 0
  %128 = icmp eq i32 %127, 0
  %129 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %128, i1* %129, align 1
  %130 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %127, i32* %130, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, %struct.nish_result.void.i32** %again.addr, align 8
  %131 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %132 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %131, i32 0, i32 0
  %133 = load i1, i1* %132, align 1
  %134 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %135 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %134, i32 0, i32 0
  %136 = load i1, i1* %135, align 1
  br i1 %136, label %cond.true.2, label %cond.false.2

cond.true.2:
  br label %cond.end.2

cond.false.2:
  %137 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %138 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %137, i32 0, i32 1
  %139 = load i32, i32* %138, align 4
  br label %cond.end.2

cond.end.2:
  %140 = phi i32 [ 0, %cond.true.2 ], [ %139, %cond.false.2 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.21 to i8*), i1 %133, i32 %140)
  %141 = load i32, i32* %fd.addr, align 4
  %142 = call i64 @nish_file_size(i32 %141)
  %143 = icmp slt i64 %142, 0
  %144 = sub i64 0, %142
  %145 = trunc i64 %144 to i32
  %146 = select i1 %143, i32 %145, i32 0
  %147 = call i8* @nish_alloc_struct(i64 24)
  %148 = bitcast i8* %147 to %struct.nish_result.i64.i32*
  %149 = icmp eq i32 %146, 0
  %150 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %148, i32 0, i32 0
  store i1 %149, i1* %150, align 1
  %151 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %148, i32 0, i32 1
  store i64 %142, i64* %151, align 8
  %152 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %148, i32 0, i32 2
  store i32 %146, i32* %152, align 4
  store %struct.nish_result.i64.i32* %148, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %153 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %154 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %153, i32 0, i32 0
  %155 = load i1, i1* %154, align 1
  %156 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %157 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %156, i32 0, i32 0
  %158 = load i1, i1* %157, align 1
  br i1 %158, label %cond.true.3, label %cond.false.3

cond.true.3:
  br label %cond.end.3

cond.false.3:
  %159 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %160 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %159, i32 0, i32 2
  %161 = load i32, i32* %160, align 4
  br label %cond.end.3

cond.end.3:
  %162 = phi i32 [ 0, %cond.true.3 ], [ %161, %cond.false.3 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.22 to i8*), i1 %155, i32 %162)
  %163 = call i8* @nish_alloc_struct(i64 24)
  %164 = bitcast i8* %163 to %struct.nish_array*
  %165 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %164, i64 0, i32 0
  store i64 4, i64* %165, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %166 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %164, i64 0, i32 1
  store i64 4, i64* %166, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %167 = call i8* @nish_alloc_struct(i64 4)
  call void @llvm.memset.p0i8.i64(i8* align 8 %167, i8 0, i64 4, i1 false), !alias.scope !4, !noalias !3
  %168 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %164, i64 0, i32 2
  store i8* %167, i8** %168, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %164, %struct.nish_array** %spare.addr, align 8
  %169 = load i32, i32* %fd.addr, align 4
  %170 = load %struct.nish_array*, %struct.nish_array** %spare.addr, align 8
  %171 = load %struct.nish_array*, %struct.nish_array** %spare.addr, align 8
  %172 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %171, i64 0, i32 0
  %173 = load i64, i64* %172, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %174 = trunc i64 %173 to i32
  %175 = sext i32 %174 to i64
  %176 = sext i32 0 to i64
  %177 = call i32 @nish_file_read_at(i32 %169, %struct.nish_array* %170, i64 0, i64 %175, i64 %176)
  %178 = call i8* @nish_alloc_struct(i64 12)
  %179 = bitcast i8* %178 to %struct.nish_result.i32.i32*
  %180 = icmp sge i32 %177, 0
  %181 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %179, i32 0, i32 0
  store i1 %180, i1* %181, align 1
  %182 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %179, i32 0, i32 1
  store i32 %177, i32* %182, align 4
  %183 = sub i32 0, %177
  %184 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %179, i32 0, i32 2
  store i32 %183, i32* %184, align 4
  store %struct.nish_result.i32.i32* %179, %struct.nish_result.i32.i32** %readClosed.addr, align 8
  %185 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readClosed.addr, align 8
  %186 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %185, i32 0, i32 0
  %187 = load i1, i1* %186, align 1
  %188 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readClosed.addr, align 8
  %189 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %188, i32 0, i32 0
  %190 = load i1, i1* %189, align 1
  br i1 %190, label %cond.true.4, label %cond.false.4

cond.true.4:
  br label %cond.end.4

cond.false.4:
  %191 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readClosed.addr, align 8
  %192 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %191, i32 0, i32 2
  %193 = load i32, i32* %192, align 4
  br label %cond.end.4

cond.end.4:
  %194 = phi i32 [ 0, %cond.true.4 ], [ %193, %cond.false.4 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.23 to i8*), i1 %187, i32 %194)
  %195 = call i32 @nish_file_open(i8* bitcast ({ i64, [32 x i8] }* @.str.24 to i8*))
  %196 = call i8* @nish_alloc_struct(i64 12)
  %197 = bitcast i8* %196 to %struct.nish_result.i32.i32*
  %198 = icmp sge i32 %195, 0
  %199 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %197, i32 0, i32 0
  store i1 %198, i1* %199, align 1
  %200 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %197, i32 0, i32 1
  store i32 %195, i32* %200, align 4
  %201 = sub i32 0, %195
  %202 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %197, i32 0, i32 2
  store i32 %201, i32* %202, align 4
  store %struct.nish_result.i32.i32* %197, %struct.nish_result.i32.i32** %missing.addr, align 8
  %203 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %204 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %203, i32 0, i32 0
  %205 = load i1, i1* %204, align 1
  %206 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %207 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %206, i32 0, i32 0
  %208 = load i1, i1* %207, align 1
  br i1 %208, label %cond.true.5, label %cond.false.5

cond.true.5:
  br label %cond.end.5

cond.false.5:
  %209 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %210 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %209, i32 0, i32 2
  %211 = load i32, i32* %210, align 4
  br label %cond.end.5

cond.end.5:
  %212 = phi i32 [ 0, %cond.true.5 ], [ %211, %cond.false.5 ]
  call void @err(i8* bitcast ({ i64, [13 x i8] }* @.str.25 to i8*), i1 %205, i32 %212)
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
attributes #3 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!13, !14, !15, !16, !17}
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
!13 = !{i32 8, !"cf-protection-branch", i32 1}
!14 = !{i32 8, !"cf-protection-return", i32 1}
!15 = !{i32 8, !"branch-target-enforcement", i32 1}
!16 = !{i32 8, !"sign-return-address", i32 1}
!17 = !{i32 4, !"probe-stack", !"inline-asm"}
