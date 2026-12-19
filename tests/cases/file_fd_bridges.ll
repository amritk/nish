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
declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #2
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_mkdir_status(i8* noundef nonnull readonly align 8 nocapture) #2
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
  %20 = call i1 @llvm.expect.i1(i1 %19, i1 false)
  br i1 %20, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [7 x i8] }* @.str.6 to i8*)

if.end:
  %21 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %22 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %21, i32 0, i32 1
  %23 = load i32, i32* %22, align 4
  store i32 %23, i32* %n.addr, align 4
  %24 = load i32, i32* %n.addr, align 4
  %25 = icmp slt i32 %24, 0
  br i1 %25, label %lor.end, label %lor.rhs

lor.rhs:
  %26 = load i32, i32* %n.addr, align 4
  %27 = icmp sgt i32 %26, 5
  br label %lor.end

lor.end:
  %28 = phi i1 [ true, %if.end ], [ %27, %lor.rhs ]
  br i1 %28, label %if.then.1, label %if.end.1

if.then.1:
  ret i8* bitcast ({ i64, [7 x i8] }* @.str.6 to i8*)

if.end.1:
  %29 = load i32, i32* %n.addr, align 4
  %30 = add nsw i32 2, %29
  store i32 %30, i32* %end.addr, align 4
  %31 = load i32, i32* %end.addr, align 4
  %32 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 0
  %34 = load i64, i64* %33, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %35 = trunc i64 %34 to i32
  %36 = icmp sgt i32 %31, %35
  br i1 %36, label %if.then.2, label %if.end.2

if.then.2:
  ret i8* bitcast ({ i64, [7 x i8] }* @.str.6 to i8*)

if.end.2:
  %37 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %38 = load i32, i32* %end.addr, align 4
  %39 = sext i32 %38 to i64
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 2
  %41 = load i8*, i8** %40, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %42 = getelementptr inbounds i8, i8* %41, i64 2
  %43 = sub i64 %39, 2
  %44 = call i8* @nish_str_new(i8* %42, i64 %43)
  ret i8* %44
}

define noundef i32 @nish_main() #0 {
entry:
  %file.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %opened.addr = alloca %struct.nish_result.i32.i32*, align 8
  %fd.addr = alloca i32, align 4
  %twinFd.addr = alloca i32, align 4
  %size.addr = alloca %struct.nish_result.i64.i32*, align 8
  %read.addr = alloca %struct.nish_result.str.i32*, align 8
  %closed.addr = alloca %struct.nish_result.void.i32*, align 8
  %nish_result.void.i32.obj.3 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.4 = alloca %struct.nish_result.void.i32, align 8
  %again.addr = alloca %struct.nish_result.void.i32*, align 8
  %nish_result.void.i32.obj.5 = alloca %struct.nish_result.void.i32, align 8
  %sizeClosed.addr = alloca %struct.nish_result.i64.i32*, align 8
  %spare.addr = alloca %struct.nish_array*, align 8
  %readClosed.addr = alloca %struct.nish_result.i32.i32*, align 8
  %missing.addr = alloca %struct.nish_result.i32.i32*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [31 x i8] }* @.str.7 to i8*), i8** %file.addr, align 8
  %0 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [6 x i8] }* @.str.8 to i8*))
  %1 = icmp eq i32 %0, 0
  %2 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %0, i32* %3, align 4
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  %6 = call i1 @llvm.expect.i1(i1 %5, i1 true)
  %7 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [11 x i8] }* @.str.9 to i8*))
  %8 = icmp eq i32 %7, 0
  %9 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %8, i1* %9, align 1
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %7, i32* %10, align 4
  %11 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %12 = load i1, i1* %11, align 1
  %13 = call i1 @llvm.expect.i1(i1 %12, i1 true)
  %14 = load i8*, i8** %file.addr, align 8
  %15 = call i32 @nish_write_file(i8* %14, i8* bitcast ({ i64, [12 x i8] }* @.str.10 to i8*))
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
  %40 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.11 to i8*), i8* %39)
  call void @nish_print(i8* %40)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %41 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %42 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %41, i32 0, i32 1
  %43 = load i32, i32* %42, align 4
  store i32 %43, i32* %fd.addr, align 4
  %44 = load i8*, i8** %file.addr, align 8
  %45 = call i32 @nish_file_open(i8* %44)
  %46 = call i8* @nish_alloc_struct(i64 12)
  %47 = bitcast i8* %46 to %struct.nish_result.i32.i32*
  %48 = icmp sge i32 %45, 0
  %49 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %47, i32 0, i32 0
  store i1 %48, i1* %49, align 1
  %50 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %47, i32 0, i32 1
  store i32 %45, i32* %50, align 4
  %51 = sub i32 0, %45
  %52 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %47, i32 0, i32 2
  store i32 %51, i32* %52, align 4
  %53 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %47, i32 0, i32 0
  %54 = load i1, i1* %53, align 1
  br i1 %54, label %res.ok, label %res.alt

res.ok:
  %55 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %47, i32 0, i32 1
  %56 = load i32, i32* %55, align 4
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %57 = phi i32 [ %56, %res.ok ], [ -1, %res.alt ]
  store i32 %57, i32* %twinFd.addr, align 4
  %58 = load i32, i32* %fd.addr, align 4
  %59 = icmp sge i32 %58, 0
  br i1 %59, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %60 = load i32, i32* %twinFd.addr, align 4
  %61 = icmp sge i32 %60, 0
  br label %land.end.1

land.end.1:
  %62 = phi i1 [ false, %res.end ], [ %61, %land.rhs.1 ]
  br i1 %62, label %land.rhs, label %land.end

land.rhs:
  %63 = load i32, i32* %fd.addr, align 4
  %64 = call i64 @nish_file_size(i32 %63)
  %65 = icmp slt i64 %64, 0
  %66 = sub i64 0, %64
  %67 = trunc i64 %66 to i32
  %68 = select i1 %65, i32 %67, i32 0
  %69 = call i8* @nish_alloc_struct(i64 24)
  %70 = bitcast i8* %69 to %struct.nish_result.i64.i32*
  %71 = icmp eq i32 %68, 0
  %72 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %70, i32 0, i32 0
  store i1 %71, i1* %72, align 1
  %73 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %70, i32 0, i32 1
  store i64 %64, i64* %73, align 8
  %74 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %70, i32 0, i32 2
  store i32 %68, i32* %74, align 4
  %75 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %70, i32 0, i32 0
  %76 = load i1, i1* %75, align 1
  br i1 %76, label %res.ok.1, label %res.alt.1

res.ok.1:
  %77 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %70, i32 0, i32 1
  %78 = load i64, i64* %77, align 8
  br label %res.end.1

res.alt.1:
  %79 = sext i32 -1 to i64
  br label %res.end.1

res.end.1:
  %80 = phi i64 [ %78, %res.ok.1 ], [ %79, %res.alt.1 ]
  %81 = load i32, i32* %twinFd.addr, align 4
  %82 = call i64 @nish_file_size(i32 %81)
  %83 = icmp slt i64 %82, 0
  %84 = sub i64 0, %82
  %85 = trunc i64 %84 to i32
  %86 = select i1 %83, i32 %85, i32 0
  %87 = call i8* @nish_alloc_struct(i64 24)
  %88 = bitcast i8* %87 to %struct.nish_result.i64.i32*
  %89 = icmp eq i32 %86, 0
  %90 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %88, i32 0, i32 0
  store i1 %89, i1* %90, align 1
  %91 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %88, i32 0, i32 1
  store i64 %82, i64* %91, align 8
  %92 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %88, i32 0, i32 2
  store i32 %86, i32* %92, align 4
  %93 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %88, i32 0, i32 0
  %94 = load i1, i1* %93, align 1
  br i1 %94, label %res.ok.2, label %res.alt.2

res.ok.2:
  %95 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %88, i32 0, i32 1
  %96 = load i64, i64* %95, align 8
  br label %res.end.2

res.alt.2:
  %97 = sext i32 -2 to i64
  br label %res.end.2

res.end.2:
  %98 = phi i64 [ %96, %res.ok.2 ], [ %97, %res.alt.2 ]
  %99 = icmp eq i64 %80, %98
  br label %land.end

land.end:
  %100 = phi i1 [ false, %land.end.1 ], [ %99, %res.end.2 ]
  call void @same(i8* bitcast ({ i64, [5 x i8] }* @.str.12 to i8*), i1 %100)
  %101 = load i32, i32* %fd.addr, align 4
  %102 = call i64 @nish_file_size(i32 %101)
  %103 = icmp slt i64 %102, 0
  %104 = sub i64 0, %102
  %105 = trunc i64 %104 to i32
  %106 = select i1 %103, i32 %105, i32 0
  %107 = call i8* @nish_alloc_struct(i64 24)
  %108 = bitcast i8* %107 to %struct.nish_result.i64.i32*
  %109 = icmp eq i32 %106, 0
  %110 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %108, i32 0, i32 0
  store i1 %109, i1* %110, align 1
  %111 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %108, i32 0, i32 1
  store i64 %102, i64* %111, align 8
  %112 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %108, i32 0, i32 2
  store i32 %106, i32* %112, align 4
  store %struct.nish_result.i64.i32* %108, %struct.nish_result.i64.i32** %size.addr, align 8
  %113 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %114 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %113, i32 0, i32 0
  %115 = load i1, i1* %114, align 1
  br i1 %115, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %116 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %117 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %116, i32 0, i32 1
  %118 = load i64, i64* %117, align 8
  %119 = load i32, i32* %fd.addr, align 4
  %120 = call i64 @nish_file_size(i32 %119)
  %121 = icmp slt i64 %120, 0
  %122 = sub i64 0, %120
  %123 = trunc i64 %122 to i32
  %124 = select i1 %121, i32 %123, i32 0
  %125 = call i8* @nish_alloc_struct(i64 24)
  %126 = bitcast i8* %125 to %struct.nish_result.i64.i32*
  %127 = icmp eq i32 %124, 0
  %128 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %126, i32 0, i32 0
  store i1 %127, i1* %128, align 1
  %129 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %126, i32 0, i32 1
  store i64 %120, i64* %129, align 8
  %130 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %126, i32 0, i32 2
  store i32 %124, i32* %130, align 4
  %131 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %126, i32 0, i32 0
  %132 = load i1, i1* %131, align 1
  br i1 %132, label %res.ok.3, label %res.alt.3

res.ok.3:
  %133 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %126, i32 0, i32 1
  %134 = load i64, i64* %133, align 8
  br label %res.end.3

res.alt.3:
  %135 = sext i32 -1 to i64
  br label %res.end.3

res.end.3:
  %136 = phi i64 [ %134, %res.ok.3 ], [ %135, %res.alt.3 ]
  %137 = icmp eq i64 %118, %136
  br label %land.end.2

land.end.2:
  %138 = phi i1 [ false, %land.end ], [ %137, %res.end.3 ]
  call void @same(i8* bitcast ({ i64, [5 x i8] }* @.str.13 to i8*), i1 %138)
  %139 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %140 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %139, i32 0, i32 0
  %141 = load i1, i1* %140, align 1
  br i1 %141, label %cond.true, label %cond.false

cond.true:
  %142 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %143 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %142, i32 0, i32 1
  %144 = load i64, i64* %143, align 8
  %145 = call i8* @nish_str_from_i64(i64 %144)
  %146 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*), i8* %145)
  br label %cond.end

cond.false:
  %147 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %148 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %147, i32 0, i32 2
  %149 = load i32, i32* %148, align 4
  %150 = call i8* @nish_str_from_i32(i32 %149)
  %151 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.15 to i8*), i8* %150)
  br label %cond.end

cond.end:
  %152 = phi i8* [ %146, %cond.true ], [ %151, %cond.false ]
  call void @nish_print(i8* %152)
  %153 = load i32, i32* %fd.addr, align 4
  %154 = call %struct.nish_result.str.i32* @readMine(i32 %153)
  store %struct.nish_result.str.i32* %154, %struct.nish_result.str.i32** %read.addr, align 8
  %155 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %156 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %155, i32 0, i32 0
  %157 = load i1, i1* %156, align 1
  br i1 %157, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %158 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %159 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %158, i32 0, i32 1
  %160 = load i8*, i8** %159, align 8
  %161 = load i32, i32* %twinFd.addr, align 4
  %162 = call i8* @readTheirs(i32 %161)
  %163 = call zeroext i1 @nish_str_eq(i8* %160, i8* %162)
  br label %land.end.3

land.end.3:
  %164 = phi i1 [ false, %cond.end ], [ %163, %land.rhs.3 ]
  call void @same(i8* bitcast ({ i64, [5 x i8] }* @.str.16 to i8*), i1 %164)
  %165 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %166 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %165, i32 0, i32 0
  %167 = load i1, i1* %166, align 1
  br i1 %167, label %cond.true.1, label %cond.false.1

cond.true.1:
  %168 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %169 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %168, i32 0, i32 1
  %170 = load i8*, i8** %169, align 8
  %171 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*), i8* %170)
  %172 = call i8* @nish_str_concat(i8* %171, i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*))
  br label %cond.end.1

cond.false.1:
  %173 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %174 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %173, i32 0, i32 2
  %175 = load i32, i32* %174, align 4
  %176 = call i8* @nish_str_from_i32(i32 %175)
  %177 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.19 to i8*), i8* %176)
  br label %cond.end.1

cond.end.1:
  %178 = phi i8* [ %172, %cond.true.1 ], [ %177, %cond.false.1 ]
  call void @nish_print(i8* %178)
  %179 = load i32, i32* %fd.addr, align 4
  %180 = call i32 @nish_file_close(i32 %179)
  %181 = icmp slt i32 %180, 0
  %182 = sub i32 0, %180
  %183 = select i1 %181, i32 %182, i32 0
  %184 = icmp eq i32 %183, 0
  %185 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %184, i1* %185, align 1
  %186 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %183, i32* %186, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, %struct.nish_result.void.i32** %closed.addr, align 8
  %187 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %188 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %187, i32 0, i32 0
  %189 = load i1, i1* %188, align 1
  br i1 %189, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %190 = load i32, i32* %twinFd.addr, align 4
  %191 = call i32 @nish_file_close(i32 %190)
  %192 = icmp slt i32 %191, 0
  %193 = sub i32 0, %191
  %194 = select i1 %192, i32 %193, i32 0
  %195 = icmp eq i32 %194, 0
  %196 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  store i1 %195, i1* %196, align 1
  %197 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  store i32 %194, i32* %197, align 4
  %198 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  %199 = load i1, i1* %198, align 1
  br label %land.end.4

land.end.4:
  %200 = phi i1 [ false, %cond.end.1 ], [ %199, %land.rhs.4 ]
  call void @same(i8* bitcast ({ i64, [6 x i8] }* @.str.20 to i8*), i1 %200)
  %201 = load i32, i32* %fd.addr, align 4
  %202 = call i32 @nish_file_close(i32 %201)
  %203 = icmp slt i32 %202, 0
  %204 = sub i32 0, %202
  %205 = select i1 %203, i32 %204, i32 0
  %206 = icmp eq i32 %205, 0
  %207 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  store i1 %206, i1* %207, align 1
  %208 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  store i32 %205, i32* %208, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, %struct.nish_result.void.i32** %again.addr, align 8
  %209 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %210 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %209, i32 0, i32 0
  %211 = load i1, i1* %210, align 1
  %212 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %213 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %212, i32 0, i32 0
  %214 = load i1, i1* %213, align 1
  br i1 %214, label %cond.true.2, label %cond.false.2

cond.true.2:
  br label %cond.end.2

cond.false.2:
  %215 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %216 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %215, i32 0, i32 1
  %217 = load i32, i32* %216, align 4
  br label %cond.end.2

cond.end.2:
  %218 = phi i32 [ 0, %cond.true.2 ], [ %217, %cond.false.2 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.21 to i8*), i1 %211, i32 %218)
  %219 = load i32, i32* %fd.addr, align 4
  %220 = call i64 @nish_file_size(i32 %219)
  %221 = icmp slt i64 %220, 0
  %222 = sub i64 0, %220
  %223 = trunc i64 %222 to i32
  %224 = select i1 %221, i32 %223, i32 0
  %225 = call i8* @nish_alloc_struct(i64 24)
  %226 = bitcast i8* %225 to %struct.nish_result.i64.i32*
  %227 = icmp eq i32 %224, 0
  %228 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %226, i32 0, i32 0
  store i1 %227, i1* %228, align 1
  %229 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %226, i32 0, i32 1
  store i64 %220, i64* %229, align 8
  %230 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %226, i32 0, i32 2
  store i32 %224, i32* %230, align 4
  store %struct.nish_result.i64.i32* %226, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %231 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %232 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %231, i32 0, i32 0
  %233 = load i1, i1* %232, align 1
  %234 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %235 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %234, i32 0, i32 0
  %236 = load i1, i1* %235, align 1
  br i1 %236, label %cond.true.3, label %cond.false.3

cond.true.3:
  br label %cond.end.3

cond.false.3:
  %237 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %238 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %237, i32 0, i32 2
  %239 = load i32, i32* %238, align 4
  br label %cond.end.3

cond.end.3:
  %240 = phi i32 [ 0, %cond.true.3 ], [ %239, %cond.false.3 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.22 to i8*), i1 %233, i32 %240)
  %241 = call i8* @nish_alloc_struct(i64 24)
  %242 = bitcast i8* %241 to %struct.nish_array*
  %243 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %242, i64 0, i32 0
  store i64 4, i64* %243, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %244 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %242, i64 0, i32 1
  store i64 4, i64* %244, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %245 = call i8* @nish_alloc_struct(i64 4)
  call void @llvm.memset.p0i8.i64(i8* align 8 %245, i8 0, i64 4, i1 false), !alias.scope !4, !noalias !3
  %246 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %242, i64 0, i32 2
  store i8* %245, i8** %246, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %242, %struct.nish_array** %spare.addr, align 8
  %247 = load i32, i32* %fd.addr, align 4
  %248 = load %struct.nish_array*, %struct.nish_array** %spare.addr, align 8
  %249 = load %struct.nish_array*, %struct.nish_array** %spare.addr, align 8
  %250 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %249, i64 0, i32 0
  %251 = load i64, i64* %250, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %252 = trunc i64 %251 to i32
  %253 = sext i32 %252 to i64
  %254 = sext i32 0 to i64
  %255 = call i32 @nish_file_read_at(i32 %247, %struct.nish_array* %248, i64 0, i64 %253, i64 %254)
  %256 = call i8* @nish_alloc_struct(i64 12)
  %257 = bitcast i8* %256 to %struct.nish_result.i32.i32*
  %258 = icmp sge i32 %255, 0
  %259 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %257, i32 0, i32 0
  store i1 %258, i1* %259, align 1
  %260 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %257, i32 0, i32 1
  store i32 %255, i32* %260, align 4
  %261 = sub i32 0, %255
  %262 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %257, i32 0, i32 2
  store i32 %261, i32* %262, align 4
  store %struct.nish_result.i32.i32* %257, %struct.nish_result.i32.i32** %readClosed.addr, align 8
  %263 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readClosed.addr, align 8
  %264 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %263, i32 0, i32 0
  %265 = load i1, i1* %264, align 1
  %266 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readClosed.addr, align 8
  %267 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %266, i32 0, i32 0
  %268 = load i1, i1* %267, align 1
  br i1 %268, label %cond.true.4, label %cond.false.4

cond.true.4:
  br label %cond.end.4

cond.false.4:
  %269 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readClosed.addr, align 8
  %270 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %269, i32 0, i32 2
  %271 = load i32, i32* %270, align 4
  br label %cond.end.4

cond.end.4:
  %272 = phi i32 [ 0, %cond.true.4 ], [ %271, %cond.false.4 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.23 to i8*), i1 %265, i32 %272)
  %273 = call i32 @nish_file_open(i8* bitcast ({ i64, [32 x i8] }* @.str.24 to i8*))
  %274 = call i8* @nish_alloc_struct(i64 12)
  %275 = bitcast i8* %274 to %struct.nish_result.i32.i32*
  %276 = icmp sge i32 %273, 0
  %277 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %275, i32 0, i32 0
  store i1 %276, i1* %277, align 1
  %278 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %275, i32 0, i32 1
  store i32 %273, i32* %278, align 4
  %279 = sub i32 0, %273
  %280 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %275, i32 0, i32 2
  store i32 %279, i32* %280, align 4
  store %struct.nish_result.i32.i32* %275, %struct.nish_result.i32.i32** %missing.addr, align 8
  %281 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %282 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %281, i32 0, i32 0
  %283 = load i1, i1* %282, align 1
  %284 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %285 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %284, i32 0, i32 0
  %286 = load i1, i1* %285, align 1
  br i1 %286, label %cond.true.5, label %cond.false.5

cond.true.5:
  br label %cond.end.5

cond.false.5:
  %287 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %288 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %287, i32 0, i32 2
  %289 = load i32, i32* %288, align 4
  br label %cond.end.5

cond.end.5:
  %290 = phi i32 [ 0, %cond.true.5 ], [ %289, %cond.false.5 ]
  call void @err(i8* bitcast ({ i64, [13 x i8] }* @.str.25 to i8*), i1 %283, i32 %290)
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
