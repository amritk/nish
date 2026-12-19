%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.i32.i32 = type { i1, i32, i32 }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_result.i64.i32 = type { i1, i64, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c": ok\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c": err \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"build/test/file_fd_results.txt\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"build/test\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"hello, file\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"open: err \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"open: \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a descriptor\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"negative\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"size: \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"size: err \00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"read: \22\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\22\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"read: err \00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"close\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"close again\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"size closed\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"read closed\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"build/test/file_fd_results.none\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"open missing\00" }, align 8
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
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #2
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_mkdir_status(i8* noundef nonnull readonly align 8 nocapture) #2
declare noundef i32 @nish_file_open(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_file_read_at(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef, i64 noundef, i64 noundef) #0
declare noundef i64 @nish_file_size(i32 noundef) #0
declare noundef i32 @nish_file_close(i32 noundef) #0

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

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.i32* @readWindow(i32 noundef %fd) #0 {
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

define noundef i32 @nish_main() #0 {
entry:
  %file.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %opened.addr = alloca %struct.nish_result.i32.i32*, align 8
  %fd.addr = alloca i32, align 4
  %size.addr = alloca %struct.nish_result.i64.i32*, align 8
  %read.addr = alloca %struct.nish_result.str.i32*, align 8
  %closed.addr = alloca %struct.nish_result.void.i32*, align 8
  %nish_result.void.i32.obj.3 = alloca %struct.nish_result.void.i32, align 8
  %again.addr = alloca %struct.nish_result.void.i32*, align 8
  %nish_result.void.i32.obj.4 = alloca %struct.nish_result.void.i32, align 8
  %sizeClosed.addr = alloca %struct.nish_result.i64.i32*, align 8
  %spare.addr = alloca %struct.nish_array*, align 8
  %readClosed.addr = alloca %struct.nish_result.i32.i32*, align 8
  %missing.addr = alloca %struct.nish_result.i32.i32*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [31 x i8] }* @.str.2 to i8*), i8** %file.addr, align 8
  %0 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*))
  %1 = icmp eq i32 %0, 0
  %2 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %0, i32* %3, align 4
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  %6 = call i1 @llvm.expect.i1(i1 %5, i1 true)
  %7 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [11 x i8] }* @.str.4 to i8*))
  %8 = icmp eq i32 %7, 0
  %9 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %8, i1* %9, align 1
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %7, i32* %10, align 4
  %11 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %12 = load i1, i1* %11, align 1
  %13 = call i1 @llvm.expect.i1(i1 %12, i1 true)
  %14 = load i8*, i8** %file.addr, align 8
  %15 = call i32 @nish_write_file(i8* %14, i8* bitcast ({ i64, [12 x i8] }* @.str.5 to i8*))
  %16 = icmp eq i32 %15, 0
  %17 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %16, i1* %17, align 1
  %18 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %15, i32* %18, align 4
  %19 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %20 = load i1, i1* %19, align 1
  %21 = xor i1 %20, true
  %22 = call i1 @llvm.expect.i1(i1 %21, i1 false)
  br i1 %22, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %23 = load i8*, i8** %file.addr, align 8
  %24 = call i32 @nish_file_open(i8* %23)
  %25 = call i8* @nish_alloc_struct(i64 12)
  %26 = bitcast i8* %25 to %struct.nish_result.i32.i32*
  %27 = icmp sge i32 %24, 0
  %28 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %26, i32 0, i32 0
  store i1 %27, i1* %28, align 1
  %29 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %26, i32 0, i32 1
  store i32 %24, i32* %29, align 4
  %30 = sub i32 0, %24
  %31 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %26, i32 0, i32 2
  store i32 %30, i32* %31, align 4
  store %struct.nish_result.i32.i32* %26, %struct.nish_result.i32.i32** %opened.addr, align 8
  %32 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %33 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %32, i32 0, i32 0
  %34 = load i1, i1* %33, align 1
  %35 = xor i1 %34, true
  br i1 %35, label %if.then.1, label %if.end.1

if.then.1:
  %36 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %37 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %36, i32 0, i32 2
  %38 = load i32, i32* %37, align 4
  %39 = call i8* @nish_str_from_i32(i32 %38)
  %40 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.6 to i8*), i8* %39)
  call void @nish_print(i8* %40)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %41 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %42 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %41, i32 0, i32 1
  %43 = load i32, i32* %42, align 4
  store i32 %43, i32* %fd.addr, align 4
  %44 = load i32, i32* %fd.addr, align 4
  %45 = icmp sge i32 %44, 0
  br i1 %45, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %46 = phi i8* [ bitcast ({ i64, [13 x i8] }* @.str.8 to i8*), %cond.true ], [ bitcast ({ i64, [9 x i8] }* @.str.9 to i8*), %cond.false ]
  %47 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*), i8* %46)
  call void @nish_print(i8* %47)
  %48 = load i32, i32* %fd.addr, align 4
  %49 = call i64 @nish_file_size(i32 %48)
  %50 = icmp slt i64 %49, 0
  %51 = sub i64 0, %49
  %52 = trunc i64 %51 to i32
  %53 = select i1 %50, i32 %52, i32 0
  %54 = call i8* @nish_alloc_struct(i64 24)
  %55 = bitcast i8* %54 to %struct.nish_result.i64.i32*
  %56 = icmp eq i32 %53, 0
  %57 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %55, i32 0, i32 0
  store i1 %56, i1* %57, align 1
  %58 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %55, i32 0, i32 1
  store i64 %49, i64* %58, align 8
  %59 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %55, i32 0, i32 2
  store i32 %53, i32* %59, align 4
  store %struct.nish_result.i64.i32* %55, %struct.nish_result.i64.i32** %size.addr, align 8
  %60 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %61 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %60, i32 0, i32 0
  %62 = load i1, i1* %61, align 1
  br i1 %62, label %cond.true.1, label %cond.false.1

cond.true.1:
  %63 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %64 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %63, i32 0, i32 1
  %65 = load i64, i64* %64, align 8
  %66 = call i8* @nish_str_from_i64(i64 %65)
  %67 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.10 to i8*), i8* %66)
  br label %cond.end.1

cond.false.1:
  %68 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %69 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %68, i32 0, i32 2
  %70 = load i32, i32* %69, align 4
  %71 = call i8* @nish_str_from_i32(i32 %70)
  %72 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.11 to i8*), i8* %71)
  br label %cond.end.1

cond.end.1:
  %73 = phi i8* [ %67, %cond.true.1 ], [ %72, %cond.false.1 ]
  call void @nish_print(i8* %73)
  %74 = load i32, i32* %fd.addr, align 4
  %75 = call %struct.nish_result.str.i32* @readWindow(i32 %74)
  store %struct.nish_result.str.i32* %75, %struct.nish_result.str.i32** %read.addr, align 8
  %76 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %77 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %76, i32 0, i32 0
  %78 = load i1, i1* %77, align 1
  br i1 %78, label %cond.true.2, label %cond.false.2

cond.true.2:
  %79 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %80 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %79, i32 0, i32 1
  %81 = load i8*, i8** %80, align 8
  %82 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.12 to i8*), i8* %81)
  %83 = call i8* @nish_str_concat(i8* %82, i8* bitcast ({ i64, [2 x i8] }* @.str.13 to i8*))
  br label %cond.end.2

cond.false.2:
  %84 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %85 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %84, i32 0, i32 2
  %86 = load i32, i32* %85, align 4
  %87 = call i8* @nish_str_from_i32(i32 %86)
  %88 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.14 to i8*), i8* %87)
  br label %cond.end.2

cond.end.2:
  %89 = phi i8* [ %83, %cond.true.2 ], [ %88, %cond.false.2 ]
  call void @nish_print(i8* %89)
  %90 = load i32, i32* %fd.addr, align 4
  %91 = call i32 @nish_file_close(i32 %90)
  %92 = icmp slt i32 %91, 0
  %93 = sub i32 0, %91
  %94 = select i1 %92, i32 %93, i32 0
  %95 = icmp eq i32 %94, 0
  %96 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %95, i1* %96, align 1
  %97 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %94, i32* %97, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, %struct.nish_result.void.i32** %closed.addr, align 8
  %98 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %99 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %98, i32 0, i32 0
  %100 = load i1, i1* %99, align 1
  %101 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %102 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %101, i32 0, i32 0
  %103 = load i1, i1* %102, align 1
  br i1 %103, label %cond.true.3, label %cond.false.3

cond.true.3:
  br label %cond.end.3

cond.false.3:
  %104 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %105 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %104, i32 0, i32 1
  %106 = load i32, i32* %105, align 4
  br label %cond.end.3

cond.end.3:
  %107 = phi i32 [ 0, %cond.true.3 ], [ %106, %cond.false.3 ]
  call void @err(i8* bitcast ({ i64, [6 x i8] }* @.str.15 to i8*), i1 %100, i32 %107)
  %108 = load i32, i32* %fd.addr, align 4
  %109 = call i32 @nish_file_close(i32 %108)
  %110 = icmp slt i32 %109, 0
  %111 = sub i32 0, %109
  %112 = select i1 %110, i32 %111, i32 0
  %113 = icmp eq i32 %112, 0
  %114 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  store i1 %113, i1* %114, align 1
  %115 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  store i32 %112, i32* %115, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, %struct.nish_result.void.i32** %again.addr, align 8
  %116 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %117 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %116, i32 0, i32 0
  %118 = load i1, i1* %117, align 1
  %119 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %120 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %119, i32 0, i32 0
  %121 = load i1, i1* %120, align 1
  br i1 %121, label %cond.true.4, label %cond.false.4

cond.true.4:
  br label %cond.end.4

cond.false.4:
  %122 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %123 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %122, i32 0, i32 1
  %124 = load i32, i32* %123, align 4
  br label %cond.end.4

cond.end.4:
  %125 = phi i32 [ 0, %cond.true.4 ], [ %124, %cond.false.4 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.16 to i8*), i1 %118, i32 %125)
  %126 = load i32, i32* %fd.addr, align 4
  %127 = call i64 @nish_file_size(i32 %126)
  %128 = icmp slt i64 %127, 0
  %129 = sub i64 0, %127
  %130 = trunc i64 %129 to i32
  %131 = select i1 %128, i32 %130, i32 0
  %132 = call i8* @nish_alloc_struct(i64 24)
  %133 = bitcast i8* %132 to %struct.nish_result.i64.i32*
  %134 = icmp eq i32 %131, 0
  %135 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %133, i32 0, i32 0
  store i1 %134, i1* %135, align 1
  %136 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %133, i32 0, i32 1
  store i64 %127, i64* %136, align 8
  %137 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %133, i32 0, i32 2
  store i32 %131, i32* %137, align 4
  store %struct.nish_result.i64.i32* %133, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %138 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %139 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %138, i32 0, i32 0
  %140 = load i1, i1* %139, align 1
  %141 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %142 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %141, i32 0, i32 0
  %143 = load i1, i1* %142, align 1
  br i1 %143, label %cond.true.5, label %cond.false.5

cond.true.5:
  br label %cond.end.5

cond.false.5:
  %144 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %145 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %144, i32 0, i32 2
  %146 = load i32, i32* %145, align 4
  br label %cond.end.5

cond.end.5:
  %147 = phi i32 [ 0, %cond.true.5 ], [ %146, %cond.false.5 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.17 to i8*), i1 %140, i32 %147)
  %148 = call i8* @nish_alloc_struct(i64 24)
  %149 = bitcast i8* %148 to %struct.nish_array*
  %150 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %149, i64 0, i32 0
  store i64 4, i64* %150, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %151 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %149, i64 0, i32 1
  store i64 4, i64* %151, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %152 = call i8* @nish_alloc_struct(i64 4)
  call void @llvm.memset.p0i8.i64(i8* align 8 %152, i8 0, i64 4, i1 false), !alias.scope !4, !noalias !3
  %153 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %149, i64 0, i32 2
  store i8* %152, i8** %153, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %149, %struct.nish_array** %spare.addr, align 8
  %154 = load i32, i32* %fd.addr, align 4
  %155 = load %struct.nish_array*, %struct.nish_array** %spare.addr, align 8
  %156 = load %struct.nish_array*, %struct.nish_array** %spare.addr, align 8
  %157 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %156, i64 0, i32 0
  %158 = load i64, i64* %157, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %159 = trunc i64 %158 to i32
  %160 = sext i32 %159 to i64
  %161 = sext i32 0 to i64
  %162 = call i32 @nish_file_read_at(i32 %154, %struct.nish_array* %155, i64 0, i64 %160, i64 %161)
  %163 = call i8* @nish_alloc_struct(i64 12)
  %164 = bitcast i8* %163 to %struct.nish_result.i32.i32*
  %165 = icmp sge i32 %162, 0
  %166 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %164, i32 0, i32 0
  store i1 %165, i1* %166, align 1
  %167 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %164, i32 0, i32 1
  store i32 %162, i32* %167, align 4
  %168 = sub i32 0, %162
  %169 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %164, i32 0, i32 2
  store i32 %168, i32* %169, align 4
  store %struct.nish_result.i32.i32* %164, %struct.nish_result.i32.i32** %readClosed.addr, align 8
  %170 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readClosed.addr, align 8
  %171 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %170, i32 0, i32 0
  %172 = load i1, i1* %171, align 1
  %173 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readClosed.addr, align 8
  %174 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %173, i32 0, i32 0
  %175 = load i1, i1* %174, align 1
  br i1 %175, label %cond.true.6, label %cond.false.6

cond.true.6:
  br label %cond.end.6

cond.false.6:
  %176 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readClosed.addr, align 8
  %177 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %176, i32 0, i32 2
  %178 = load i32, i32* %177, align 4
  br label %cond.end.6

cond.end.6:
  %179 = phi i32 [ 0, %cond.true.6 ], [ %178, %cond.false.6 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.18 to i8*), i1 %172, i32 %179)
  %180 = call i32 @nish_file_open(i8* bitcast ({ i64, [32 x i8] }* @.str.19 to i8*))
  %181 = call i8* @nish_alloc_struct(i64 12)
  %182 = bitcast i8* %181 to %struct.nish_result.i32.i32*
  %183 = icmp sge i32 %180, 0
  %184 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %182, i32 0, i32 0
  store i1 %183, i1* %184, align 1
  %185 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %182, i32 0, i32 1
  store i32 %180, i32* %185, align 4
  %186 = sub i32 0, %180
  %187 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %182, i32 0, i32 2
  store i32 %186, i32* %187, align 4
  store %struct.nish_result.i32.i32* %182, %struct.nish_result.i32.i32** %missing.addr, align 8
  %188 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %189 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %188, i32 0, i32 0
  %190 = load i1, i1* %189, align 1
  %191 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %192 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %191, i32 0, i32 0
  %193 = load i1, i1* %192, align 1
  br i1 %193, label %cond.true.7, label %cond.false.7

cond.true.7:
  br label %cond.end.7

cond.false.7:
  %194 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %195 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %194, i32 0, i32 2
  %196 = load i32, i32* %195, align 4
  br label %cond.end.7

cond.end.7:
  %197 = phi i32 [ 0, %cond.true.7 ], [ %196, %cond.false.7 ]
  call void @err(i8* bitcast ({ i64, [13 x i8] }* @.str.20 to i8*), i1 %190, i32 %197)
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
