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

define internal { i1, i8*, i64 } @readWindow(i32 noundef %fd) #0 {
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
  %23 = zext i32 %22 to i64
  %24 = insertvalue { i1, i8*, i64 } { i1 false, i8* undef, i64 undef }, i64 %23, 2
  ret { i1, i8*, i64 } %24

if.end:
  %25 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %26 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %25, i32 0, i32 1
  %27 = load i32, i32* %26, align 4
  store i32 %27, i32* %n.addr, align 4
  %28 = load i32, i32* %n.addr, align 4
  %29 = icmp slt i32 %28, 0
  br i1 %29, label %lor.end, label %lor.rhs

lor.rhs:
  %30 = load i32, i32* %n.addr, align 4
  %31 = icmp sgt i32 %30, 5
  br label %lor.end

lor.end:
  %32 = phi i1 [ true, %if.end ], [ %31, %lor.rhs ]
  br i1 %32, label %if.then.1, label %if.end.1

if.then.1:
  %33 = zext i32 -1 to i64
  %34 = insertvalue { i1, i8*, i64 } { i1 false, i8* undef, i64 undef }, i64 %33, 2
  ret { i1, i8*, i64 } %34

if.end.1:
  %35 = load i32, i32* %n.addr, align 4
  %36 = add nsw i32 2, %35
  store i32 %36, i32* %end.addr, align 4
  %37 = load i32, i32* %end.addr, align 4
  %38 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 0
  %40 = load i64, i64* %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %41 = trunc i64 %40 to i32
  %42 = icmp sgt i32 %37, %41
  br i1 %42, label %if.then.2, label %if.end.2

if.then.2:
  %43 = zext i32 -1 to i64
  %44 = insertvalue { i1, i8*, i64 } { i1 false, i8* undef, i64 undef }, i64 %43, 2
  ret { i1, i8*, i64 } %44

if.end.2:
  %45 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %46 = load i32, i32* %end.addr, align 4
  %47 = sext i32 %46 to i64
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 2
  %49 = load i8*, i8** %48, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %50 = getelementptr inbounds i8, i8* %49, i64 2
  %51 = sub i64 %47, 2
  %52 = call i8* @nish_str_new(i8* %50, i64 %51)
  %53 = insertvalue { i1, i8*, i64 } { i1 true, i8* undef, i64 undef }, i8* %52, 1
  ret { i1, i8*, i64 } %53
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
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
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
  %75 = call { i1, i8*, i64 } @readWindow(i32 %74)
  %76 = extractvalue { i1, i8*, i64 } %75, 0
  %77 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %76, i1* %77, align 1
  %78 = extractvalue { i1, i8*, i64 } %75, 1
  %79 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %78, i8** %79, align 8
  %80 = extractvalue { i1, i8*, i64 } %75, 2
  %81 = trunc i64 %80 to i32
  %82 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %81, i32* %82, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj, %struct.nish_result.str.i32** %read.addr, align 8
  %83 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %84 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %83, i32 0, i32 0
  %85 = load i1, i1* %84, align 1
  br i1 %85, label %cond.true.2, label %cond.false.2

cond.true.2:
  %86 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %87 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %86, i32 0, i32 1
  %88 = load i8*, i8** %87, align 8
  %89 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.12 to i8*), i8* %88)
  %90 = call i8* @nish_str_concat(i8* %89, i8* bitcast ({ i64, [2 x i8] }* @.str.13 to i8*))
  br label %cond.end.2

cond.false.2:
  %91 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %92 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %91, i32 0, i32 2
  %93 = load i32, i32* %92, align 4
  %94 = call i8* @nish_str_from_i32(i32 %93)
  %95 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.14 to i8*), i8* %94)
  br label %cond.end.2

cond.end.2:
  %96 = phi i8* [ %90, %cond.true.2 ], [ %95, %cond.false.2 ]
  call void @nish_print(i8* %96)
  %97 = load i32, i32* %fd.addr, align 4
  %98 = call i32 @nish_file_close(i32 %97)
  %99 = icmp slt i32 %98, 0
  %100 = sub i32 0, %98
  %101 = select i1 %99, i32 %100, i32 0
  %102 = icmp eq i32 %101, 0
  %103 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %102, i1* %103, align 1
  %104 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %101, i32* %104, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, %struct.nish_result.void.i32** %closed.addr, align 8
  %105 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %106 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %105, i32 0, i32 0
  %107 = load i1, i1* %106, align 1
  %108 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %109 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %108, i32 0, i32 0
  %110 = load i1, i1* %109, align 1
  br i1 %110, label %cond.true.3, label %cond.false.3

cond.true.3:
  br label %cond.end.3

cond.false.3:
  %111 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %112 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %111, i32 0, i32 1
  %113 = load i32, i32* %112, align 4
  br label %cond.end.3

cond.end.3:
  %114 = phi i32 [ 0, %cond.true.3 ], [ %113, %cond.false.3 ]
  call void @err(i8* bitcast ({ i64, [6 x i8] }* @.str.15 to i8*), i1 %107, i32 %114)
  %115 = load i32, i32* %fd.addr, align 4
  %116 = call i32 @nish_file_close(i32 %115)
  %117 = icmp slt i32 %116, 0
  %118 = sub i32 0, %116
  %119 = select i1 %117, i32 %118, i32 0
  %120 = icmp eq i32 %119, 0
  %121 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  store i1 %120, i1* %121, align 1
  %122 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  store i32 %119, i32* %122, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, %struct.nish_result.void.i32** %again.addr, align 8
  %123 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %124 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %123, i32 0, i32 0
  %125 = load i1, i1* %124, align 1
  %126 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %127 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %126, i32 0, i32 0
  %128 = load i1, i1* %127, align 1
  br i1 %128, label %cond.true.4, label %cond.false.4

cond.true.4:
  br label %cond.end.4

cond.false.4:
  %129 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %130 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %129, i32 0, i32 1
  %131 = load i32, i32* %130, align 4
  br label %cond.end.4

cond.end.4:
  %132 = phi i32 [ 0, %cond.true.4 ], [ %131, %cond.false.4 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.16 to i8*), i1 %125, i32 %132)
  %133 = load i32, i32* %fd.addr, align 4
  %134 = call i64 @nish_file_size(i32 %133)
  %135 = icmp slt i64 %134, 0
  %136 = sub i64 0, %134
  %137 = trunc i64 %136 to i32
  %138 = select i1 %135, i32 %137, i32 0
  %139 = call i8* @nish_alloc_struct(i64 24)
  %140 = bitcast i8* %139 to %struct.nish_result.i64.i32*
  %141 = icmp eq i32 %138, 0
  %142 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %140, i32 0, i32 0
  store i1 %141, i1* %142, align 1
  %143 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %140, i32 0, i32 1
  store i64 %134, i64* %143, align 8
  %144 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %140, i32 0, i32 2
  store i32 %138, i32* %144, align 4
  store %struct.nish_result.i64.i32* %140, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %145 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %146 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %145, i32 0, i32 0
  %147 = load i1, i1* %146, align 1
  %148 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %149 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %148, i32 0, i32 0
  %150 = load i1, i1* %149, align 1
  br i1 %150, label %cond.true.5, label %cond.false.5

cond.true.5:
  br label %cond.end.5

cond.false.5:
  %151 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %152 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %151, i32 0, i32 2
  %153 = load i32, i32* %152, align 4
  br label %cond.end.5

cond.end.5:
  %154 = phi i32 [ 0, %cond.true.5 ], [ %153, %cond.false.5 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.17 to i8*), i1 %147, i32 %154)
  %155 = call i8* @nish_alloc_struct(i64 24)
  %156 = bitcast i8* %155 to %struct.nish_array*
  %157 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %156, i64 0, i32 0
  store i64 4, i64* %157, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %158 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %156, i64 0, i32 1
  store i64 4, i64* %158, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %159 = call i8* @nish_alloc_struct(i64 4)
  call void @llvm.memset.p0i8.i64(i8* align 8 %159, i8 0, i64 4, i1 false), !alias.scope !4, !noalias !3
  %160 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %156, i64 0, i32 2
  store i8* %159, i8** %160, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %156, %struct.nish_array** %spare.addr, align 8
  %161 = load i32, i32* %fd.addr, align 4
  %162 = load %struct.nish_array*, %struct.nish_array** %spare.addr, align 8
  %163 = load %struct.nish_array*, %struct.nish_array** %spare.addr, align 8
  %164 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %163, i64 0, i32 0
  %165 = load i64, i64* %164, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %166 = trunc i64 %165 to i32
  %167 = sext i32 %166 to i64
  %168 = sext i32 0 to i64
  %169 = call i32 @nish_file_read_at(i32 %161, %struct.nish_array* %162, i64 0, i64 %167, i64 %168)
  %170 = call i8* @nish_alloc_struct(i64 12)
  %171 = bitcast i8* %170 to %struct.nish_result.i32.i32*
  %172 = icmp sge i32 %169, 0
  %173 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %171, i32 0, i32 0
  store i1 %172, i1* %173, align 1
  %174 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %171, i32 0, i32 1
  store i32 %169, i32* %174, align 4
  %175 = sub i32 0, %169
  %176 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %171, i32 0, i32 2
  store i32 %175, i32* %176, align 4
  store %struct.nish_result.i32.i32* %171, %struct.nish_result.i32.i32** %readClosed.addr, align 8
  %177 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readClosed.addr, align 8
  %178 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %177, i32 0, i32 0
  %179 = load i1, i1* %178, align 1
  %180 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readClosed.addr, align 8
  %181 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %180, i32 0, i32 0
  %182 = load i1, i1* %181, align 1
  br i1 %182, label %cond.true.6, label %cond.false.6

cond.true.6:
  br label %cond.end.6

cond.false.6:
  %183 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readClosed.addr, align 8
  %184 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %183, i32 0, i32 2
  %185 = load i32, i32* %184, align 4
  br label %cond.end.6

cond.end.6:
  %186 = phi i32 [ 0, %cond.true.6 ], [ %185, %cond.false.6 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.18 to i8*), i1 %179, i32 %186)
  %187 = call i32 @nish_file_open(i8* bitcast ({ i64, [32 x i8] }* @.str.19 to i8*))
  %188 = call i8* @nish_alloc_struct(i64 12)
  %189 = bitcast i8* %188 to %struct.nish_result.i32.i32*
  %190 = icmp sge i32 %187, 0
  %191 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %189, i32 0, i32 0
  store i1 %190, i1* %191, align 1
  %192 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %189, i32 0, i32 1
  store i32 %187, i32* %192, align 4
  %193 = sub i32 0, %187
  %194 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %189, i32 0, i32 2
  store i32 %193, i32* %194, align 4
  store %struct.nish_result.i32.i32* %189, %struct.nish_result.i32.i32** %missing.addr, align 8
  %195 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %196 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %195, i32 0, i32 0
  %197 = load i1, i1* %196, align 1
  %198 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %199 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %198, i32 0, i32 0
  %200 = load i1, i1* %199, align 1
  br i1 %200, label %cond.true.7, label %cond.false.7

cond.true.7:
  br label %cond.end.7

cond.false.7:
  %201 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %202 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %201, i32 0, i32 2
  %203 = load i32, i32* %202, align 4
  br label %cond.end.7

cond.end.7:
  %204 = phi i32 [ 0, %cond.true.7 ], [ %203, %cond.false.7 ]
  call void @err(i8* bitcast ({ i64, [13 x i8] }* @.str.20 to i8*), i1 %197, i32 %204)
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
