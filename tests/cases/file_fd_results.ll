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
  %6 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [11 x i8] }* @.str.4 to i8*))
  %7 = icmp eq i32 %6, 0
  %8 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %7, i1* %8, align 1
  %9 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %6, i32* %9, align 4
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  %12 = load i8*, i8** %file.addr, align 8
  %13 = call i32 @nish_write_file(i8* %12, i8* bitcast ({ i64, [12 x i8] }* @.str.5 to i8*))
  %14 = icmp eq i32 %13, 0
  %15 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %14, i1* %15, align 1
  %16 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %13, i32* %16, align 4
  %17 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %18 = load i1, i1* %17, align 1
  %19 = xor i1 %18, true
  br i1 %19, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %20 = load i8*, i8** %file.addr, align 8
  %21 = call i32 @nish_file_open(i8* %20)
  %22 = call i8* @nish_alloc_struct(i64 12)
  %23 = bitcast i8* %22 to %struct.nish_result.i32.i32*
  %24 = icmp sge i32 %21, 0
  %25 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %23, i32 0, i32 0
  store i1 %24, i1* %25, align 1
  %26 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %23, i32 0, i32 1
  store i32 %21, i32* %26, align 4
  %27 = sub i32 0, %21
  %28 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %23, i32 0, i32 2
  store i32 %27, i32* %28, align 4
  store %struct.nish_result.i32.i32* %23, %struct.nish_result.i32.i32** %opened.addr, align 8
  %29 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %30 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %29, i32 0, i32 0
  %31 = load i1, i1* %30, align 1
  %32 = xor i1 %31, true
  br i1 %32, label %if.then.1, label %if.end.1

if.then.1:
  %33 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %34 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %33, i32 0, i32 2
  %35 = load i32, i32* %34, align 4
  %36 = call i8* @nish_str_from_i32(i32 %35)
  %37 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.6 to i8*), i8* %36)
  call void @nish_print(i8* %37)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %38 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %39 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %38, i32 0, i32 1
  %40 = load i32, i32* %39, align 4
  store i32 %40, i32* %fd.addr, align 4
  %41 = load i32, i32* %fd.addr, align 4
  %42 = icmp sge i32 %41, 0
  br i1 %42, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %43 = phi i8* [ bitcast ({ i64, [13 x i8] }* @.str.8 to i8*), %cond.true ], [ bitcast ({ i64, [9 x i8] }* @.str.9 to i8*), %cond.false ]
  %44 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*), i8* %43)
  call void @nish_print(i8* %44)
  %45 = load i32, i32* %fd.addr, align 4
  %46 = call i64 @nish_file_size(i32 %45)
  %47 = icmp slt i64 %46, 0
  %48 = sub i64 0, %46
  %49 = trunc i64 %48 to i32
  %50 = select i1 %47, i32 %49, i32 0
  %51 = call i8* @nish_alloc_struct(i64 24)
  %52 = bitcast i8* %51 to %struct.nish_result.i64.i32*
  %53 = icmp eq i32 %50, 0
  %54 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %52, i32 0, i32 0
  store i1 %53, i1* %54, align 1
  %55 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %52, i32 0, i32 1
  store i64 %46, i64* %55, align 8
  %56 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %52, i32 0, i32 2
  store i32 %50, i32* %56, align 4
  store %struct.nish_result.i64.i32* %52, %struct.nish_result.i64.i32** %size.addr, align 8
  %57 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %58 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %57, i32 0, i32 0
  %59 = load i1, i1* %58, align 1
  br i1 %59, label %cond.true.1, label %cond.false.1

cond.true.1:
  %60 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %61 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %60, i32 0, i32 1
  %62 = load i64, i64* %61, align 8
  %63 = call i8* @nish_str_from_i64(i64 %62)
  %64 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.10 to i8*), i8* %63)
  br label %cond.end.1

cond.false.1:
  %65 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %66 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %65, i32 0, i32 2
  %67 = load i32, i32* %66, align 4
  %68 = call i8* @nish_str_from_i32(i32 %67)
  %69 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.11 to i8*), i8* %68)
  br label %cond.end.1

cond.end.1:
  %70 = phi i8* [ %64, %cond.true.1 ], [ %69, %cond.false.1 ]
  call void @nish_print(i8* %70)
  %71 = load i32, i32* %fd.addr, align 4
  %72 = call %struct.nish_result.str.i32* @readWindow(i32 %71)
  store %struct.nish_result.str.i32* %72, %struct.nish_result.str.i32** %read.addr, align 8
  %73 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %74 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %73, i32 0, i32 0
  %75 = load i1, i1* %74, align 1
  br i1 %75, label %cond.true.2, label %cond.false.2

cond.true.2:
  %76 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %77 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %76, i32 0, i32 1
  %78 = load i8*, i8** %77, align 8
  %79 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.12 to i8*), i8* %78)
  %80 = call i8* @nish_str_concat(i8* %79, i8* bitcast ({ i64, [2 x i8] }* @.str.13 to i8*))
  br label %cond.end.2

cond.false.2:
  %81 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %82 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %81, i32 0, i32 2
  %83 = load i32, i32* %82, align 4
  %84 = call i8* @nish_str_from_i32(i32 %83)
  %85 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.14 to i8*), i8* %84)
  br label %cond.end.2

cond.end.2:
  %86 = phi i8* [ %80, %cond.true.2 ], [ %85, %cond.false.2 ]
  call void @nish_print(i8* %86)
  %87 = load i32, i32* %fd.addr, align 4
  %88 = call i32 @nish_file_close(i32 %87)
  %89 = icmp slt i32 %88, 0
  %90 = sub i32 0, %88
  %91 = select i1 %89, i32 %90, i32 0
  %92 = icmp eq i32 %91, 0
  %93 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %92, i1* %93, align 1
  %94 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %91, i32* %94, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, %struct.nish_result.void.i32** %closed.addr, align 8
  %95 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %96 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %95, i32 0, i32 0
  %97 = load i1, i1* %96, align 1
  %98 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %99 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %98, i32 0, i32 0
  %100 = load i1, i1* %99, align 1
  br i1 %100, label %cond.true.3, label %cond.false.3

cond.true.3:
  br label %cond.end.3

cond.false.3:
  %101 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %102 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %101, i32 0, i32 1
  %103 = load i32, i32* %102, align 4
  br label %cond.end.3

cond.end.3:
  %104 = phi i32 [ 0, %cond.true.3 ], [ %103, %cond.false.3 ]
  call void @err(i8* bitcast ({ i64, [6 x i8] }* @.str.15 to i8*), i1 %97, i32 %104)
  %105 = load i32, i32* %fd.addr, align 4
  %106 = call i32 @nish_file_close(i32 %105)
  %107 = icmp slt i32 %106, 0
  %108 = sub i32 0, %106
  %109 = select i1 %107, i32 %108, i32 0
  %110 = icmp eq i32 %109, 0
  %111 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  store i1 %110, i1* %111, align 1
  %112 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  store i32 %109, i32* %112, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, %struct.nish_result.void.i32** %again.addr, align 8
  %113 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %114 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %113, i32 0, i32 0
  %115 = load i1, i1* %114, align 1
  %116 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %117 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %116, i32 0, i32 0
  %118 = load i1, i1* %117, align 1
  br i1 %118, label %cond.true.4, label %cond.false.4

cond.true.4:
  br label %cond.end.4

cond.false.4:
  %119 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %120 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %119, i32 0, i32 1
  %121 = load i32, i32* %120, align 4
  br label %cond.end.4

cond.end.4:
  %122 = phi i32 [ 0, %cond.true.4 ], [ %121, %cond.false.4 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.16 to i8*), i1 %115, i32 %122)
  %123 = load i32, i32* %fd.addr, align 4
  %124 = call i64 @nish_file_size(i32 %123)
  %125 = icmp slt i64 %124, 0
  %126 = sub i64 0, %124
  %127 = trunc i64 %126 to i32
  %128 = select i1 %125, i32 %127, i32 0
  %129 = call i8* @nish_alloc_struct(i64 24)
  %130 = bitcast i8* %129 to %struct.nish_result.i64.i32*
  %131 = icmp eq i32 %128, 0
  %132 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %130, i32 0, i32 0
  store i1 %131, i1* %132, align 1
  %133 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %130, i32 0, i32 1
  store i64 %124, i64* %133, align 8
  %134 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %130, i32 0, i32 2
  store i32 %128, i32* %134, align 4
  store %struct.nish_result.i64.i32* %130, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %135 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %136 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %135, i32 0, i32 0
  %137 = load i1, i1* %136, align 1
  %138 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %139 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %138, i32 0, i32 0
  %140 = load i1, i1* %139, align 1
  br i1 %140, label %cond.true.5, label %cond.false.5

cond.true.5:
  br label %cond.end.5

cond.false.5:
  %141 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %142 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %141, i32 0, i32 2
  %143 = load i32, i32* %142, align 4
  br label %cond.end.5

cond.end.5:
  %144 = phi i32 [ 0, %cond.true.5 ], [ %143, %cond.false.5 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.17 to i8*), i1 %137, i32 %144)
  %145 = call i8* @nish_alloc_struct(i64 24)
  %146 = bitcast i8* %145 to %struct.nish_array*
  %147 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %146, i64 0, i32 0
  store i64 4, i64* %147, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %148 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %146, i64 0, i32 1
  store i64 4, i64* %148, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %149 = call i8* @nish_alloc_struct(i64 4)
  call void @llvm.memset.p0i8.i64(i8* align 8 %149, i8 0, i64 4, i1 false), !alias.scope !4, !noalias !3
  %150 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %146, i64 0, i32 2
  store i8* %149, i8** %150, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %146, %struct.nish_array** %spare.addr, align 8
  %151 = load i32, i32* %fd.addr, align 4
  %152 = load %struct.nish_array*, %struct.nish_array** %spare.addr, align 8
  %153 = load %struct.nish_array*, %struct.nish_array** %spare.addr, align 8
  %154 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %153, i64 0, i32 0
  %155 = load i64, i64* %154, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %156 = trunc i64 %155 to i32
  %157 = sext i32 %156 to i64
  %158 = sext i32 0 to i64
  %159 = call i32 @nish_file_read_at(i32 %151, %struct.nish_array* %152, i64 0, i64 %157, i64 %158)
  %160 = call i8* @nish_alloc_struct(i64 12)
  %161 = bitcast i8* %160 to %struct.nish_result.i32.i32*
  %162 = icmp sge i32 %159, 0
  %163 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %161, i32 0, i32 0
  store i1 %162, i1* %163, align 1
  %164 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %161, i32 0, i32 1
  store i32 %159, i32* %164, align 4
  %165 = sub i32 0, %159
  %166 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %161, i32 0, i32 2
  store i32 %165, i32* %166, align 4
  store %struct.nish_result.i32.i32* %161, %struct.nish_result.i32.i32** %readClosed.addr, align 8
  %167 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readClosed.addr, align 8
  %168 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %167, i32 0, i32 0
  %169 = load i1, i1* %168, align 1
  %170 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readClosed.addr, align 8
  %171 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %170, i32 0, i32 0
  %172 = load i1, i1* %171, align 1
  br i1 %172, label %cond.true.6, label %cond.false.6

cond.true.6:
  br label %cond.end.6

cond.false.6:
  %173 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readClosed.addr, align 8
  %174 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %173, i32 0, i32 2
  %175 = load i32, i32* %174, align 4
  br label %cond.end.6

cond.end.6:
  %176 = phi i32 [ 0, %cond.true.6 ], [ %175, %cond.false.6 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.18 to i8*), i1 %169, i32 %176)
  %177 = call i32 @nish_file_open(i8* bitcast ({ i64, [32 x i8] }* @.str.19 to i8*))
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
  store %struct.nish_result.i32.i32* %179, %struct.nish_result.i32.i32** %missing.addr, align 8
  %185 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %186 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %185, i32 0, i32 0
  %187 = load i1, i1* %186, align 1
  %188 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %189 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %188, i32 0, i32 0
  %190 = load i1, i1* %189, align 1
  br i1 %190, label %cond.true.7, label %cond.false.7

cond.true.7:
  br label %cond.end.7

cond.false.7:
  %191 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %192 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %191, i32 0, i32 2
  %193 = load i32, i32* %192, align 4
  br label %cond.end.7

cond.end.7:
  %194 = phi i32 [ 0, %cond.true.7 ], [ %193, %cond.false.7 ]
  call void @err(i8* bitcast ({ i64, [13 x i8] }* @.str.20 to i8*), i1 %187, i32 %194)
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
