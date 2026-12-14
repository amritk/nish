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
  br i1 %19, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [7 x i8] }* @.str.6 to i8*)

if.end:
  %20 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %21 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %20, i32 0, i32 1
  %22 = load i32, i32* %21, align 4
  store i32 %22, i32* %n.addr, align 4
  %23 = load i32, i32* %n.addr, align 4
  %24 = icmp slt i32 %23, 0
  br i1 %24, label %lor.end, label %lor.rhs

lor.rhs:
  %25 = load i32, i32* %n.addr, align 4
  %26 = icmp sgt i32 %25, 5
  br label %lor.end

lor.end:
  %27 = phi i1 [ true, %if.end ], [ %26, %lor.rhs ]
  br i1 %27, label %if.then.1, label %if.end.1

if.then.1:
  ret i8* bitcast ({ i64, [7 x i8] }* @.str.6 to i8*)

if.end.1:
  %28 = load i32, i32* %n.addr, align 4
  %29 = add nsw i32 2, %28
  store i32 %29, i32* %end.addr, align 4
  %30 = load i32, i32* %end.addr, align 4
  %31 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  %33 = load i64, i64* %32, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %34 = trunc i64 %33 to i32
  %35 = icmp sgt i32 %30, %34
  br i1 %35, label %if.then.2, label %if.end.2

if.then.2:
  ret i8* bitcast ({ i64, [7 x i8] }* @.str.6 to i8*)

if.end.2:
  %36 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %37 = load i32, i32* %end.addr, align 4
  %38 = sext i32 %37 to i64
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 2
  %40 = load i8*, i8** %39, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %41 = getelementptr inbounds i8, i8* %40, i64 2
  %42 = sub i64 %38, 2
  %43 = call i8* @nish_str_new(i8* %41, i64 %42)
  ret i8* %43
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
  %6 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [11 x i8] }* @.str.9 to i8*))
  %7 = icmp eq i32 %6, 0
  %8 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %7, i1* %8, align 1
  %9 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %6, i32* %9, align 4
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  %12 = load i8*, i8** %file.addr, align 8
  %13 = call i32 @nish_write_file(i8* %12, i8* bitcast ({ i64, [12 x i8] }* @.str.10 to i8*))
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
  %37 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.11 to i8*), i8* %36)
  call void @nish_print(i8* %37)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %38 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %39 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %38, i32 0, i32 1
  %40 = load i32, i32* %39, align 4
  store i32 %40, i32* %fd.addr, align 4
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
  %50 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %44, i32 0, i32 0
  %51 = load i1, i1* %50, align 1
  br i1 %51, label %res.ok, label %res.alt

res.ok:
  %52 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %44, i32 0, i32 1
  %53 = load i32, i32* %52, align 4
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %54 = phi i32 [ %53, %res.ok ], [ -1, %res.alt ]
  store i32 %54, i32* %twinFd.addr, align 4
  %55 = load i32, i32* %fd.addr, align 4
  %56 = icmp sge i32 %55, 0
  br i1 %56, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %57 = load i32, i32* %twinFd.addr, align 4
  %58 = icmp sge i32 %57, 0
  br label %land.end.1

land.end.1:
  %59 = phi i1 [ false, %res.end ], [ %58, %land.rhs.1 ]
  br i1 %59, label %land.rhs, label %land.end

land.rhs:
  %60 = load i32, i32* %fd.addr, align 4
  %61 = call i64 @nish_file_size(i32 %60)
  %62 = icmp slt i64 %61, 0
  %63 = sub i64 0, %61
  %64 = trunc i64 %63 to i32
  %65 = select i1 %62, i32 %64, i32 0
  %66 = call i8* @nish_alloc_struct(i64 24)
  %67 = bitcast i8* %66 to %struct.nish_result.i64.i32*
  %68 = icmp eq i32 %65, 0
  %69 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %67, i32 0, i32 0
  store i1 %68, i1* %69, align 1
  %70 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %67, i32 0, i32 1
  store i64 %61, i64* %70, align 8
  %71 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %67, i32 0, i32 2
  store i32 %65, i32* %71, align 4
  %72 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %67, i32 0, i32 0
  %73 = load i1, i1* %72, align 1
  br i1 %73, label %res.ok.1, label %res.alt.1

res.ok.1:
  %74 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %67, i32 0, i32 1
  %75 = load i64, i64* %74, align 8
  br label %res.end.1

res.alt.1:
  %76 = sext i32 -1 to i64
  br label %res.end.1

res.end.1:
  %77 = phi i64 [ %75, %res.ok.1 ], [ %76, %res.alt.1 ]
  %78 = load i32, i32* %twinFd.addr, align 4
  %79 = call i64 @nish_file_size(i32 %78)
  %80 = icmp slt i64 %79, 0
  %81 = sub i64 0, %79
  %82 = trunc i64 %81 to i32
  %83 = select i1 %80, i32 %82, i32 0
  %84 = call i8* @nish_alloc_struct(i64 24)
  %85 = bitcast i8* %84 to %struct.nish_result.i64.i32*
  %86 = icmp eq i32 %83, 0
  %87 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %85, i32 0, i32 0
  store i1 %86, i1* %87, align 1
  %88 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %85, i32 0, i32 1
  store i64 %79, i64* %88, align 8
  %89 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %85, i32 0, i32 2
  store i32 %83, i32* %89, align 4
  %90 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %85, i32 0, i32 0
  %91 = load i1, i1* %90, align 1
  br i1 %91, label %res.ok.2, label %res.alt.2

res.ok.2:
  %92 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %85, i32 0, i32 1
  %93 = load i64, i64* %92, align 8
  br label %res.end.2

res.alt.2:
  %94 = sext i32 -2 to i64
  br label %res.end.2

res.end.2:
  %95 = phi i64 [ %93, %res.ok.2 ], [ %94, %res.alt.2 ]
  %96 = icmp eq i64 %77, %95
  br label %land.end

land.end:
  %97 = phi i1 [ false, %land.end.1 ], [ %96, %res.end.2 ]
  call void @same(i8* bitcast ({ i64, [5 x i8] }* @.str.12 to i8*), i1 %97)
  %98 = load i32, i32* %fd.addr, align 4
  %99 = call i64 @nish_file_size(i32 %98)
  %100 = icmp slt i64 %99, 0
  %101 = sub i64 0, %99
  %102 = trunc i64 %101 to i32
  %103 = select i1 %100, i32 %102, i32 0
  %104 = call i8* @nish_alloc_struct(i64 24)
  %105 = bitcast i8* %104 to %struct.nish_result.i64.i32*
  %106 = icmp eq i32 %103, 0
  %107 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %105, i32 0, i32 0
  store i1 %106, i1* %107, align 1
  %108 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %105, i32 0, i32 1
  store i64 %99, i64* %108, align 8
  %109 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %105, i32 0, i32 2
  store i32 %103, i32* %109, align 4
  store %struct.nish_result.i64.i32* %105, %struct.nish_result.i64.i32** %size.addr, align 8
  %110 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %111 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %110, i32 0, i32 0
  %112 = load i1, i1* %111, align 1
  br i1 %112, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %113 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %114 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %113, i32 0, i32 1
  %115 = load i64, i64* %114, align 8
  %116 = load i32, i32* %fd.addr, align 4
  %117 = call i64 @nish_file_size(i32 %116)
  %118 = icmp slt i64 %117, 0
  %119 = sub i64 0, %117
  %120 = trunc i64 %119 to i32
  %121 = select i1 %118, i32 %120, i32 0
  %122 = call i8* @nish_alloc_struct(i64 24)
  %123 = bitcast i8* %122 to %struct.nish_result.i64.i32*
  %124 = icmp eq i32 %121, 0
  %125 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %123, i32 0, i32 0
  store i1 %124, i1* %125, align 1
  %126 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %123, i32 0, i32 1
  store i64 %117, i64* %126, align 8
  %127 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %123, i32 0, i32 2
  store i32 %121, i32* %127, align 4
  %128 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %123, i32 0, i32 0
  %129 = load i1, i1* %128, align 1
  br i1 %129, label %res.ok.3, label %res.alt.3

res.ok.3:
  %130 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %123, i32 0, i32 1
  %131 = load i64, i64* %130, align 8
  br label %res.end.3

res.alt.3:
  %132 = sext i32 -1 to i64
  br label %res.end.3

res.end.3:
  %133 = phi i64 [ %131, %res.ok.3 ], [ %132, %res.alt.3 ]
  %134 = icmp eq i64 %115, %133
  br label %land.end.2

land.end.2:
  %135 = phi i1 [ false, %land.end ], [ %134, %res.end.3 ]
  call void @same(i8* bitcast ({ i64, [5 x i8] }* @.str.13 to i8*), i1 %135)
  %136 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %137 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %136, i32 0, i32 0
  %138 = load i1, i1* %137, align 1
  br i1 %138, label %cond.true, label %cond.false

cond.true:
  %139 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %140 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %139, i32 0, i32 1
  %141 = load i64, i64* %140, align 8
  %142 = call i8* @nish_str_from_i64(i64 %141)
  %143 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*), i8* %142)
  br label %cond.end

cond.false:
  %144 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %145 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %144, i32 0, i32 2
  %146 = load i32, i32* %145, align 4
  %147 = call i8* @nish_str_from_i32(i32 %146)
  %148 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.15 to i8*), i8* %147)
  br label %cond.end

cond.end:
  %149 = phi i8* [ %143, %cond.true ], [ %148, %cond.false ]
  call void @nish_print(i8* %149)
  %150 = load i32, i32* %fd.addr, align 4
  %151 = call %struct.nish_result.str.i32* @readMine(i32 %150)
  store %struct.nish_result.str.i32* %151, %struct.nish_result.str.i32** %read.addr, align 8
  %152 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %153 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %152, i32 0, i32 0
  %154 = load i1, i1* %153, align 1
  br i1 %154, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %155 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %156 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %155, i32 0, i32 1
  %157 = load i8*, i8** %156, align 8
  %158 = load i32, i32* %twinFd.addr, align 4
  %159 = call i8* @readTheirs(i32 %158)
  %160 = call zeroext i1 @nish_str_eq(i8* %157, i8* %159)
  br label %land.end.3

land.end.3:
  %161 = phi i1 [ false, %cond.end ], [ %160, %land.rhs.3 ]
  call void @same(i8* bitcast ({ i64, [5 x i8] }* @.str.16 to i8*), i1 %161)
  %162 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %163 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %162, i32 0, i32 0
  %164 = load i1, i1* %163, align 1
  br i1 %164, label %cond.true.1, label %cond.false.1

cond.true.1:
  %165 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %166 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %165, i32 0, i32 1
  %167 = load i8*, i8** %166, align 8
  %168 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*), i8* %167)
  %169 = call i8* @nish_str_concat(i8* %168, i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*))
  br label %cond.end.1

cond.false.1:
  %170 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %171 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %170, i32 0, i32 2
  %172 = load i32, i32* %171, align 4
  %173 = call i8* @nish_str_from_i32(i32 %172)
  %174 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.19 to i8*), i8* %173)
  br label %cond.end.1

cond.end.1:
  %175 = phi i8* [ %169, %cond.true.1 ], [ %174, %cond.false.1 ]
  call void @nish_print(i8* %175)
  %176 = load i32, i32* %fd.addr, align 4
  %177 = call i32 @nish_file_close(i32 %176)
  %178 = icmp slt i32 %177, 0
  %179 = sub i32 0, %177
  %180 = select i1 %178, i32 %179, i32 0
  %181 = icmp eq i32 %180, 0
  %182 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %181, i1* %182, align 1
  %183 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %180, i32* %183, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, %struct.nish_result.void.i32** %closed.addr, align 8
  %184 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %185 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %184, i32 0, i32 0
  %186 = load i1, i1* %185, align 1
  br i1 %186, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %187 = load i32, i32* %twinFd.addr, align 4
  %188 = call i32 @nish_file_close(i32 %187)
  %189 = icmp slt i32 %188, 0
  %190 = sub i32 0, %188
  %191 = select i1 %189, i32 %190, i32 0
  %192 = icmp eq i32 %191, 0
  %193 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  store i1 %192, i1* %193, align 1
  %194 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  store i32 %191, i32* %194, align 4
  %195 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  %196 = load i1, i1* %195, align 1
  br label %land.end.4

land.end.4:
  %197 = phi i1 [ false, %cond.end.1 ], [ %196, %land.rhs.4 ]
  call void @same(i8* bitcast ({ i64, [6 x i8] }* @.str.20 to i8*), i1 %197)
  %198 = load i32, i32* %fd.addr, align 4
  %199 = call i32 @nish_file_close(i32 %198)
  %200 = icmp slt i32 %199, 0
  %201 = sub i32 0, %199
  %202 = select i1 %200, i32 %201, i32 0
  %203 = icmp eq i32 %202, 0
  %204 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  store i1 %203, i1* %204, align 1
  %205 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  store i32 %202, i32* %205, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, %struct.nish_result.void.i32** %again.addr, align 8
  %206 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %207 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %206, i32 0, i32 0
  %208 = load i1, i1* %207, align 1
  %209 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %210 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %209, i32 0, i32 0
  %211 = load i1, i1* %210, align 1
  br i1 %211, label %cond.true.2, label %cond.false.2

cond.true.2:
  br label %cond.end.2

cond.false.2:
  %212 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %again.addr, align 8
  %213 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %212, i32 0, i32 1
  %214 = load i32, i32* %213, align 4
  br label %cond.end.2

cond.end.2:
  %215 = phi i32 [ 0, %cond.true.2 ], [ %214, %cond.false.2 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.21 to i8*), i1 %208, i32 %215)
  %216 = load i32, i32* %fd.addr, align 4
  %217 = call i64 @nish_file_size(i32 %216)
  %218 = icmp slt i64 %217, 0
  %219 = sub i64 0, %217
  %220 = trunc i64 %219 to i32
  %221 = select i1 %218, i32 %220, i32 0
  %222 = call i8* @nish_alloc_struct(i64 24)
  %223 = bitcast i8* %222 to %struct.nish_result.i64.i32*
  %224 = icmp eq i32 %221, 0
  %225 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %223, i32 0, i32 0
  store i1 %224, i1* %225, align 1
  %226 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %223, i32 0, i32 1
  store i64 %217, i64* %226, align 8
  %227 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %223, i32 0, i32 2
  store i32 %221, i32* %227, align 4
  store %struct.nish_result.i64.i32* %223, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %228 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %229 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %228, i32 0, i32 0
  %230 = load i1, i1* %229, align 1
  %231 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %232 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %231, i32 0, i32 0
  %233 = load i1, i1* %232, align 1
  br i1 %233, label %cond.true.3, label %cond.false.3

cond.true.3:
  br label %cond.end.3

cond.false.3:
  %234 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sizeClosed.addr, align 8
  %235 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %234, i32 0, i32 2
  %236 = load i32, i32* %235, align 4
  br label %cond.end.3

cond.end.3:
  %237 = phi i32 [ 0, %cond.true.3 ], [ %236, %cond.false.3 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.22 to i8*), i1 %230, i32 %237)
  %238 = call i8* @nish_alloc_struct(i64 24)
  %239 = bitcast i8* %238 to %struct.nish_array*
  %240 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %239, i64 0, i32 0
  store i64 4, i64* %240, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %241 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %239, i64 0, i32 1
  store i64 4, i64* %241, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %242 = call i8* @nish_alloc_struct(i64 4)
  call void @llvm.memset.p0i8.i64(i8* align 8 %242, i8 0, i64 4, i1 false), !alias.scope !4, !noalias !3
  %243 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %239, i64 0, i32 2
  store i8* %242, i8** %243, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %239, %struct.nish_array** %spare.addr, align 8
  %244 = load i32, i32* %fd.addr, align 4
  %245 = load %struct.nish_array*, %struct.nish_array** %spare.addr, align 8
  %246 = load %struct.nish_array*, %struct.nish_array** %spare.addr, align 8
  %247 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %246, i64 0, i32 0
  %248 = load i64, i64* %247, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %249 = trunc i64 %248 to i32
  %250 = sext i32 %249 to i64
  %251 = sext i32 0 to i64
  %252 = call i32 @nish_file_read_at(i32 %244, %struct.nish_array* %245, i64 0, i64 %250, i64 %251)
  %253 = call i8* @nish_alloc_struct(i64 12)
  %254 = bitcast i8* %253 to %struct.nish_result.i32.i32*
  %255 = icmp sge i32 %252, 0
  %256 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %254, i32 0, i32 0
  store i1 %255, i1* %256, align 1
  %257 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %254, i32 0, i32 1
  store i32 %252, i32* %257, align 4
  %258 = sub i32 0, %252
  %259 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %254, i32 0, i32 2
  store i32 %258, i32* %259, align 4
  store %struct.nish_result.i32.i32* %254, %struct.nish_result.i32.i32** %readClosed.addr, align 8
  %260 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readClosed.addr, align 8
  %261 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %260, i32 0, i32 0
  %262 = load i1, i1* %261, align 1
  %263 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readClosed.addr, align 8
  %264 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %263, i32 0, i32 0
  %265 = load i1, i1* %264, align 1
  br i1 %265, label %cond.true.4, label %cond.false.4

cond.true.4:
  br label %cond.end.4

cond.false.4:
  %266 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %readClosed.addr, align 8
  %267 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %266, i32 0, i32 2
  %268 = load i32, i32* %267, align 4
  br label %cond.end.4

cond.end.4:
  %269 = phi i32 [ 0, %cond.true.4 ], [ %268, %cond.false.4 ]
  call void @err(i8* bitcast ({ i64, [12 x i8] }* @.str.23 to i8*), i1 %262, i32 %269)
  %270 = call i32 @nish_file_open(i8* bitcast ({ i64, [32 x i8] }* @.str.24 to i8*))
  %271 = call i8* @nish_alloc_struct(i64 12)
  %272 = bitcast i8* %271 to %struct.nish_result.i32.i32*
  %273 = icmp sge i32 %270, 0
  %274 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %272, i32 0, i32 0
  store i1 %273, i1* %274, align 1
  %275 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %272, i32 0, i32 1
  store i32 %270, i32* %275, align 4
  %276 = sub i32 0, %270
  %277 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %272, i32 0, i32 2
  store i32 %276, i32* %277, align 4
  store %struct.nish_result.i32.i32* %272, %struct.nish_result.i32.i32** %missing.addr, align 8
  %278 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %279 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %278, i32 0, i32 0
  %280 = load i1, i1* %279, align 1
  %281 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %282 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %281, i32 0, i32 0
  %283 = load i1, i1* %282, align 1
  br i1 %283, label %cond.true.5, label %cond.false.5

cond.true.5:
  br label %cond.end.5

cond.false.5:
  %284 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %missing.addr, align 8
  %285 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %284, i32 0, i32 2
  %286 = load i32, i32* %285, align 4
  br label %cond.end.5

cond.end.5:
  %287 = phi i32 [ 0, %cond.true.5 ], [ %286, %cond.false.5 ]
  call void @err(i8* bitcast ({ i64, [13 x i8] }* @.str.25 to i8*), i1 %280, i32 %287)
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
