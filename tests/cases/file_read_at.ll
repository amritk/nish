%struct.nish_result.i32.i32 = type { i1, i32, i32 }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.i64.i32 = type { i1, i64, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ok \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ok\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"build/test/file_read_at.txt\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"streamed a window at a time\0A\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"wrote: \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"fileOpen err \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"size: \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"last: \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"read: \00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" bytes\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"closed: \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #2
declare noundef i32 @nish_write_file_bytes(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 nocapture readonly) #0
declare noundef i32 @nish_file_open(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_file_read_at(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef, i64 noundef, i64 noundef) #0
declare noundef i64 @nish_file_size(i32 noundef) #0
declare noundef i32 @nish_file_close(i32 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i64, i1 } @llvm.sadd.with.overflow.i64(i64, i64) #4

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #5 {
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

define internal noundef nonnull align 8 i8* @read$({ i1, i32, i32 } %r) #0 {
entry:
  %nish_result.i32.i32.obj = alloca %struct.nish_result.i32.i32, align 8
  %0 = extractvalue { i1, i32, i32 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i32, i32 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  store i32 %2, i32* %3, align 4
  %4 = extractvalue { i1, i32, i32 } %r, 2
  %5 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  store i32 %4, i32* %5, align 4
  %6 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  %7 = load i1, i1* %6, align 1
  br i1 %7, label %cond.true, label %cond.false

cond.true:
  %8 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  %9 = load i32, i32* %8, align 4
  %10 = call i8* @nish_str_from_i32(i32 %9)
  %11 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*), i8* %10)
  br label %cond.end

cond.false:
  %12 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  %13 = load i32, i32* %12, align 4
  %14 = call i8* @nish_str_from_i32(i32 %13)
  %15 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* %14)
  br label %cond.end

cond.end:
  %16 = phi i8* [ %11, %cond.true ], [ %15, %cond.false ]
  ret i8* %16
}

define internal noundef nonnull align 8 i8* @done({ i1, i32, i32 } %r) #0 {
entry:
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %0 = extractvalue { i1, i32, i32 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i32, i32 } %r, 2
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %2, i32* %3, align 4
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  br i1 %5, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %6 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  %7 = load i32, i32* %6, align 4
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* %8)
  br label %cond.end

cond.end:
  %10 = phi i8* [ bitcast ({ i64, [3 x i8] }* @.str.2 to i8*), %cond.true ], [ %9, %cond.false ]
  ret i8* %10
}

define noundef i32 @nish_main() #0 {
entry:
  %path.addr = alloca i8*, align 8
  %text.addr = alloca i8*, align 8
  %bytes.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %opened.addr = alloca %struct.nish_result.i32.i32*, align 8
  %fd.addr = alloca i32, align 4
  %size.addr = alloca %struct.nish_result.i64.i32*, align 8
  %window.addr = alloca %struct.nish_array*, align 8
  %pos.addr = alloca i64, align 8
  %pieces.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %n.addr = alloca %struct.nish_result.i32.i32*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [28 x i8] }* @.str.3 to i8*), i8** %path.addr, align 8
  store i8* bitcast ({ i64, [29 x i8] }* @.str.4 to i8*), i8** %text.addr, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %bytes.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = load i8*, i8** %text.addr, align 8
  %5 = bitcast i8* %4 to i64*
  %6 = load i64, i64* %5, align 8
  %7 = trunc i64 %6 to i32
  %8 = icmp slt i32 %3, %7
  br i1 %8, label %for.body, label %for.end

for.body:
  %9 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %10 = load i8*, i8** %text.addr, align 8
  %11 = load i32, i32* %i.addr, align 4
  %12 = sext i32 %11 to i64
  %13 = getelementptr inbounds i8, i8* %10, i64 8
  %14 = getelementptr inbounds i8, i8* %13, i64 %12
  %15 = load i8, i8* %14, align 1
  %16 = zext i8 %15 to i32
  %17 = trunc i32 %16 to i8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 1
  %21 = load i64, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %22 = icmp eq i64 %19, %21
  br i1 %22, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %9, i64 1)
  br label %push.store

push.store:
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %25 = bitcast i8* %24 to i8*
  %26 = getelementptr inbounds i8, i8* %25, i64 %19
  store i8 %17, i8* %26, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %27 = add i64 %19, 1
  store i64 %27, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %28 = trunc i64 %27 to i32
  br label %for.inc

for.inc:
  %29 = load i32, i32* %i.addr, align 4
  %30 = add nsw i32 %29, 1
  store i32 %30, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %31 = load i8*, i8** %path.addr, align 8
  %32 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %33 = call i32 @nish_write_file_bytes(i8* %31, %struct.nish_array* %32)
  %34 = icmp slt i32 %33, 0
  %35 = sub i32 0, %33
  %36 = select i1 %34, i32 %35, i32 0
  %37 = icmp eq i32 %36, 0
  %38 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %37, i1* %38, align 1
  %39 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %36, i32* %39, align 4
  %40 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %41 = load i1, i1* %40, align 1
  %42 = call i1 @llvm.expect.i1(i1 %41, i1 true)
  %43 = select i1 %42, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  %44 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.5 to i8*), i8* %43)
  call void @nish_print(i8* %44)
  %45 = load i8*, i8** %path.addr, align 8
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
  %58 = call i1 @llvm.expect.i1(i1 %57, i1 false)
  br i1 %58, label %if.then, label %if.end

if.then:
  %59 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %60 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %59, i32 0, i32 2
  %61 = load i32, i32* %60, align 4
  %62 = call i8* @nish_str_from_i32(i32 %61)
  %63 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.8 to i8*), i8* %62)
  call void @nish_print(i8* %63)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %64 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %65 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %64, i32 0, i32 1
  %66 = load i32, i32* %65, align 4
  store i32 %66, i32* %fd.addr, align 4
  %67 = load i32, i32* %fd.addr, align 4
  %68 = call i64 @nish_file_size(i32 %67)
  %69 = icmp slt i64 %68, 0
  %70 = sub i64 0, %68
  %71 = trunc i64 %70 to i32
  %72 = select i1 %69, i32 %71, i32 0
  %73 = call i8* @nish_alloc_struct(i64 24)
  %74 = bitcast i8* %73 to %struct.nish_result.i64.i32*
  %75 = icmp eq i32 %72, 0
  %76 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %74, i32 0, i32 0
  store i1 %75, i1* %76, align 1
  %77 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %74, i32 0, i32 1
  store i64 %68, i64* %77, align 8
  %78 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %74, i32 0, i32 2
  store i32 %72, i32* %78, align 4
  store %struct.nish_result.i64.i32* %74, %struct.nish_result.i64.i32** %size.addr, align 8
  %79 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %80 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %79, i32 0, i32 0
  %81 = load i1, i1* %80, align 1
  br i1 %81, label %cond.true, label %cond.false

cond.true:
  %82 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %83 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %82, i32 0, i32 1
  %84 = load i64, i64* %83, align 8
  %85 = call i8* @nish_str_from_i64(i64 %84)
  %86 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*), i8* %85)
  br label %cond.end

cond.false:
  %87 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %88 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %87, i32 0, i32 2
  %89 = load i32, i32* %88, align 4
  %90 = call i8* @nish_str_from_i32(i32 %89)
  %91 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* %90)
  br label %cond.end

cond.end:
  %92 = phi i8* [ %86, %cond.true ], [ %91, %cond.false ]
  %93 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.9 to i8*), i8* %92)
  call void @nish_print(i8* %93)
  %94 = call i8* @nish_alloc_struct(i64 24)
  %95 = bitcast i8* %94 to %struct.nish_array*
  %96 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %95, i64 0, i32 0
  store i64 4, i64* %96, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %97 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %95, i64 0, i32 1
  store i64 4, i64* %97, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %98 = call i8* @nish_alloc_struct(i64 4)
  call void @llvm.memset.p0i8.i64(i8* align 8 %98, i8 0, i64 4, i1 false), !alias.scope !4, !noalias !3
  %99 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %95, i64 0, i32 2
  store i8* %98, i8** %99, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %95, %struct.nish_array** %window.addr, align 8
  store i64 0, i64* %pos.addr, align 8
  %100 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %100, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %101, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %102 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %102, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %pieces.addr, align 8
  %103 = load i32, i32* %fd.addr, align 4
  %104 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %105 = load i64, i64* %pos.addr, align 8
  %106 = call i32 @nish_file_read_at(i32 %103, %struct.nish_array* %104, i64 0, i64 4, i64 %105)
  %107 = call i8* @nish_alloc_struct(i64 12)
  %108 = bitcast i8* %107 to %struct.nish_result.i32.i32*
  %109 = icmp sge i32 %106, 0
  %110 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %108, i32 0, i32 0
  store i1 %109, i1* %110, align 1
  %111 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %108, i32 0, i32 1
  store i32 %106, i32* %111, align 4
  %112 = sub i32 0, %106
  %113 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %108, i32 0, i32 2
  store i32 %112, i32* %113, align 4
  store %struct.nish_result.i32.i32* %108, %struct.nish_result.i32.i32** %n.addr, align 8
  br label %while.cond

while.cond:
  %114 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %n.addr, align 8
  %115 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %114, i32 0, i32 0
  %116 = load i1, i1* %115, align 1
  %117 = call i1 @llvm.expect.i1(i1 %116, i1 true)
  br i1 %117, label %land.rhs, label %land.end

land.rhs:
  %118 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %n.addr, align 8
  %119 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %118, i32 0, i32 1
  %120 = load i32, i32* %119, align 4
  %121 = icmp sgt i32 %120, 0
  br label %land.end

land.end:
  %122 = phi i1 [ false, %while.cond ], [ %121, %land.rhs ]
  br i1 %122, label %while.body, label %while.end

while.body:
  %123 = load %struct.nish_array*, %struct.nish_array** %pieces.addr, align 8
  %124 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %125 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %n.addr, align 8
  %126 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %125, i32 0, i32 1
  %127 = load i32, i32* %126, align 4
  %128 = sext i32 %127 to i64
  %129 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %124, i64 0, i32 0
  %130 = load i64, i64* %129, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %131 = icmp ule i64 0, %128
  %132 = icmp ule i64 %128, %130
  %133 = and i1 %131, %132
  br i1 %133, label %bytes.ok, label %bytes.fail

bytes.fail:
  call void @nish_panic_slice(i64 0, i64 %128, i64 %130)
  unreachable

bytes.ok:
  %134 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %124, i64 0, i32 2
  %135 = load i8*, i8** %134, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %136 = getelementptr inbounds i8, i8* %135, i64 0
  %137 = sub i64 %128, 0
  %138 = call i8* @nish_str_new(i8* %136, i64 %137)
  %139 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %123, i64 0, i32 0
  %140 = load i64, i64* %139, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %141 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %123, i64 0, i32 1
  %142 = load i64, i64* %141, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %143 = icmp eq i64 %140, %142
  br i1 %143, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %123, i64 8)
  br label %push.store.1

push.store.1:
  %144 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %123, i64 0, i32 2
  %145 = load i8*, i8** %144, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %146 = bitcast i8* %145 to i8**
  %147 = getelementptr inbounds i8*, i8** %146, i64 %140
  store i8* %138, i8** %147, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %148 = add i64 %140, 1
  store i64 %148, i64* %139, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %149 = trunc i64 %148 to i32
  %150 = load i64, i64* %pos.addr, align 8
  %151 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %n.addr, align 8
  %152 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %151, i32 0, i32 1
  %153 = load i32, i32* %152, align 4
  %154 = sext i32 %153 to i64
  %155 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %150, i64 %154)
  %156 = extractvalue { i64, i1 } %155, 0
  %157 = extractvalue { i64, i1 } %155, 1
  br i1 %157, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i64 %156, i64* %pos.addr, align 8
  %158 = load i32, i32* %fd.addr, align 4
  %159 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %160 = load i64, i64* %pos.addr, align 8
  %161 = add i64 0, 4
  %162 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %159, i64 0, i32 0
  %163 = load i64, i64* %162, align 8
  %164 = icmp ule i64 0, %161
  %165 = icmp ule i64 %161, %163
  %166 = and i1 %164, %165
  br i1 %166, label %net.ok, label %net.fail

net.fail:
  call void @nish_panic_slice(i64 0, i64 %161, i64 %163)
  unreachable

net.ok:
  %167 = call i32 @nish_file_read_at(i32 %158, %struct.nish_array* %159, i64 0, i64 4, i64 %160)
  %168 = call i8* @nish_alloc_struct(i64 12)
  %169 = bitcast i8* %168 to %struct.nish_result.i32.i32*
  %170 = icmp sge i32 %167, 0
  %171 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %169, i32 0, i32 0
  store i1 %170, i1* %171, align 1
  %172 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %169, i32 0, i32 1
  store i32 %167, i32* %172, align 4
  %173 = sub i32 0, %167
  %174 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %169, i32 0, i32 2
  store i32 %173, i32* %174, align 4
  store %struct.nish_result.i32.i32* %169, %struct.nish_result.i32.i32** %n.addr, align 8
  br label %while.cond

while.end:
  %175 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %n.addr, align 8
  %176 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %175, i32 0, i32 0
  %177 = load i1, i1* %176, align 1
  %178 = insertvalue { i1, i32, i32 } undef, i1 %177, 0
  %179 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %175, i32 0, i32 2
  %180 = load i32, i32* %179, align 4
  %181 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %175, i32 0, i32 1
  %182 = load i32, i32* %181, align 4
  %183 = insertvalue { i1, i32, i32 } %178, i32 %182, 1
  %184 = insertvalue { i1, i32, i32 } %183, i32 %180, 2
  %185 = call i64 @nish_arena_mark()
  %186 = call i8* @read$({ i1, i32, i32 } %184)
  %187 = call i8* @nish_arena_keep(i64 %185, i8* %186)
  %188 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.10 to i8*), i8* %187)
  call void @nish_print(i8* %188)
  %189 = load i64, i64* %pos.addr, align 8
  %190 = call i8* @nish_str_from_i64(i64 %189)
  %191 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.11 to i8*), i8* %190)
  %192 = call i8* @nish_str_concat(i8* %191, i8* bitcast ({ i64, [7 x i8] }* @.str.12 to i8*))
  call void @nish_print(i8* %192)
  %193 = load %struct.nish_array*, %struct.nish_array** %pieces.addr, align 8
  %194 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %193, i64 0, i32 0
  %195 = load i64, i64* %194, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %196 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.13 to i8*) to i64*
  %197 = load i64, i64* %196, align 8
  %198 = sub i64 %195, 1
  %199 = mul i64 %197, %198
  %200 = icmp eq i64 %195, 0
  %201 = select i1 %200, i64 0, i64 %199
  store i64 %201, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %202 = load i64, i64* %join.at, align 8
  %203 = icmp ult i64 %202, %195
  br i1 %203, label %join.sum.body, label %join.copy

join.sum.body:
  %204 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %193, i64 0, i32 2
  %205 = load i8*, i8** %204, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %206 = bitcast i8* %205 to i8**
  %207 = getelementptr inbounds i8*, i8** %206, i64 %202
  %208 = load i8*, i8** %207, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %209 = load i64, i64* %join.total, align 8
  %210 = bitcast i8* %208 to i64*
  %211 = load i64, i64* %210, align 8
  %212 = add i64 %209, %211
  store i64 %212, i64* %join.total, align 8
  %213 = add i64 %202, 1
  store i64 %213, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %214 = load i64, i64* %join.total, align 8
  %215 = icmp ugt i64 %214, 2147483647
  %216 = add i64 %214, 9
  %217 = select i1 %215, i64 4611686018427387904, i64 %216
  %218 = call i8* @nish_alloc_struct(i64 %217)
  %219 = bitcast i8* %218 to i64*
  store i64 %214, i64* %219, align 8
  %220 = getelementptr inbounds i8, i8* %218, i64 8
  store i8* %220, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %221 = load i64, i64* %join.at, align 8
  %222 = icmp ult i64 %221, %195
  br i1 %222, label %join.part, label %join.end

join.part:
  %223 = load i8*, i8** %join.p, align 8
  %224 = icmp eq i64 %221, 0
  %225 = select i1 %224, i64 0, i64 %197
  %226 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.13 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %223, i8* %226, i64 %225, i1 false)
  %227 = getelementptr inbounds i8, i8* %223, i64 %225
  %228 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %193, i64 0, i32 2
  %229 = load i8*, i8** %228, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %230 = bitcast i8* %229 to i8**
  %231 = getelementptr inbounds i8*, i8** %230, i64 %221
  %232 = load i8*, i8** %231, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %233 = bitcast i8* %232 to i64*
  %234 = load i64, i64* %233, align 8
  %235 = getelementptr inbounds i8, i8* %232, i64 8
  %236 = icmp eq i64 %234, 1
  br i1 %236, label %join.byte, label %join.bulk

join.byte:
  %237 = load i8, i8* %235, align 1
  store i8 %237, i8* %227, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %227, i8* %235, i64 %234, i1 false)
  br label %join.next

join.next:
  %238 = getelementptr inbounds i8, i8* %227, i64 %234
  store i8* %238, i8** %join.p, align 8
  %239 = add i64 %221, 1
  store i64 %239, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %240 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %240, align 1
  call void @nish_print(i8* %218)
  %241 = load i32, i32* %fd.addr, align 4
  %242 = call i32 @nish_file_close(i32 %241)
  %243 = icmp slt i32 %242, 0
  %244 = sub i32 0, %242
  %245 = select i1 %243, i32 %244, i32 0
  %246 = icmp eq i32 %245, 0
  %247 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %246, i1* %247, align 1
  %248 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %245, i32* %248, align 4
  %249 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %250 = load i1, i1* %249, align 1
  %251 = insertvalue { i1, i32, i32 } undef, i1 %250, 0
  %252 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  %253 = load i32, i32* %252, align 4
  %254 = insertvalue { i1, i32, i32 } %251, i32 %253, 2
  %255 = call i64 @nish_arena_mark()
  %256 = call i8* @done({ i1, i32, i32 } %254)
  %257 = call i8* @nish_arena_keep(i64 %255, i8* %256)
  %258 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.14 to i8*), i8* %257)
  call void @nish_print(i8* %258)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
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
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!17, !18, !19, !20, !21}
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
!13 = !{!"element i8", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{!"element ptr", !6, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{i32 8, !"cf-protection-branch", i32 1}
!18 = !{i32 8, !"cf-protection-return", i32 1}
!19 = !{i32 8, !"branch-target-enforcement", i32 1}
!20 = !{i32 8, !"sign-return-address", i32 1}
!21 = !{i32 4, !"probe-stack", !"inline-asm"}
