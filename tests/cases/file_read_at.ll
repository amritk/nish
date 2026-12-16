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
  %42 = select i1 %41, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  %43 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.5 to i8*), i8* %42)
  call void @nish_print(i8* %43)
  %44 = load i8*, i8** %path.addr, align 8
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
  store %struct.nish_result.i32.i32* %47, %struct.nish_result.i32.i32** %opened.addr, align 8
  %53 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %54 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %53, i32 0, i32 0
  %55 = load i1, i1* %54, align 1
  %56 = xor i1 %55, true
  br i1 %56, label %if.then, label %if.end

if.then:
  %57 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %58 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %57, i32 0, i32 2
  %59 = load i32, i32* %58, align 4
  %60 = call i8* @nish_str_from_i32(i32 %59)
  %61 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.8 to i8*), i8* %60)
  call void @nish_print(i8* %61)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %62 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %63 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %62, i32 0, i32 1
  %64 = load i32, i32* %63, align 4
  store i32 %64, i32* %fd.addr, align 4
  %65 = load i32, i32* %fd.addr, align 4
  %66 = call i64 @nish_file_size(i32 %65)
  %67 = icmp slt i64 %66, 0
  %68 = sub i64 0, %66
  %69 = trunc i64 %68 to i32
  %70 = select i1 %67, i32 %69, i32 0
  %71 = call i8* @nish_alloc_struct(i64 24)
  %72 = bitcast i8* %71 to %struct.nish_result.i64.i32*
  %73 = icmp eq i32 %70, 0
  %74 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %72, i32 0, i32 0
  store i1 %73, i1* %74, align 1
  %75 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %72, i32 0, i32 1
  store i64 %66, i64* %75, align 8
  %76 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %72, i32 0, i32 2
  store i32 %70, i32* %76, align 4
  store %struct.nish_result.i64.i32* %72, %struct.nish_result.i64.i32** %size.addr, align 8
  %77 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %78 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %77, i32 0, i32 0
  %79 = load i1, i1* %78, align 1
  br i1 %79, label %cond.true, label %cond.false

cond.true:
  %80 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %81 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %80, i32 0, i32 1
  %82 = load i64, i64* %81, align 8
  %83 = call i8* @nish_str_from_i64(i64 %82)
  %84 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*), i8* %83)
  br label %cond.end

cond.false:
  %85 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %size.addr, align 8
  %86 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %85, i32 0, i32 2
  %87 = load i32, i32* %86, align 4
  %88 = call i8* @nish_str_from_i32(i32 %87)
  %89 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* %88)
  br label %cond.end

cond.end:
  %90 = phi i8* [ %84, %cond.true ], [ %89, %cond.false ]
  %91 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.9 to i8*), i8* %90)
  call void @nish_print(i8* %91)
  %92 = call i8* @nish_alloc_struct(i64 24)
  %93 = bitcast i8* %92 to %struct.nish_array*
  %94 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %93, i64 0, i32 0
  store i64 4, i64* %94, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %95 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %93, i64 0, i32 1
  store i64 4, i64* %95, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %96 = call i8* @nish_alloc_struct(i64 4)
  call void @llvm.memset.p0i8.i64(i8* align 8 %96, i8 0, i64 4, i1 false), !alias.scope !4, !noalias !3
  %97 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %93, i64 0, i32 2
  store i8* %96, i8** %97, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %93, %struct.nish_array** %window.addr, align 8
  store i64 0, i64* %pos.addr, align 8
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %98, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %99 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %99, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %100 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %100, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %pieces.addr, align 8
  %101 = load i32, i32* %fd.addr, align 4
  %102 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %103 = load i64, i64* %pos.addr, align 8
  %104 = call i32 @nish_file_read_at(i32 %101, %struct.nish_array* %102, i64 0, i64 4, i64 %103)
  %105 = call i8* @nish_alloc_struct(i64 12)
  %106 = bitcast i8* %105 to %struct.nish_result.i32.i32*
  %107 = icmp sge i32 %104, 0
  %108 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %106, i32 0, i32 0
  store i1 %107, i1* %108, align 1
  %109 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %106, i32 0, i32 1
  store i32 %104, i32* %109, align 4
  %110 = sub i32 0, %104
  %111 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %106, i32 0, i32 2
  store i32 %110, i32* %111, align 4
  store %struct.nish_result.i32.i32* %106, %struct.nish_result.i32.i32** %n.addr, align 8
  br label %while.cond

while.cond:
  %112 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %n.addr, align 8
  %113 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %112, i32 0, i32 0
  %114 = load i1, i1* %113, align 1
  br i1 %114, label %land.rhs, label %land.end

land.rhs:
  %115 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %n.addr, align 8
  %116 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %115, i32 0, i32 1
  %117 = load i32, i32* %116, align 4
  %118 = icmp sgt i32 %117, 0
  br label %land.end

land.end:
  %119 = phi i1 [ false, %while.cond ], [ %118, %land.rhs ]
  br i1 %119, label %while.body, label %while.end

while.body:
  %120 = load %struct.nish_array*, %struct.nish_array** %pieces.addr, align 8
  %121 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %122 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %n.addr, align 8
  %123 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %122, i32 0, i32 1
  %124 = load i32, i32* %123, align 4
  %125 = sext i32 %124 to i64
  %126 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %121, i64 0, i32 0
  %127 = load i64, i64* %126, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %128 = icmp ule i64 0, %125
  %129 = icmp ule i64 %125, %127
  %130 = and i1 %128, %129
  br i1 %130, label %bytes.ok, label %bytes.fail

bytes.fail:
  call void @nish_panic_slice(i64 0, i64 %125, i64 %127)
  unreachable

bytes.ok:
  %131 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %121, i64 0, i32 2
  %132 = load i8*, i8** %131, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %133 = getelementptr inbounds i8, i8* %132, i64 0
  %134 = sub i64 %125, 0
  %135 = call i8* @nish_str_new(i8* %133, i64 %134)
  %136 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %120, i64 0, i32 0
  %137 = load i64, i64* %136, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %138 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %120, i64 0, i32 1
  %139 = load i64, i64* %138, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %140 = icmp eq i64 %137, %139
  br i1 %140, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %120, i64 8)
  br label %push.store.1

push.store.1:
  %141 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %120, i64 0, i32 2
  %142 = load i8*, i8** %141, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %143 = bitcast i8* %142 to i8**
  %144 = getelementptr inbounds i8*, i8** %143, i64 %137
  store i8* %135, i8** %144, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %145 = add i64 %137, 1
  store i64 %145, i64* %136, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %146 = trunc i64 %145 to i32
  %147 = load i64, i64* %pos.addr, align 8
  %148 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %n.addr, align 8
  %149 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %148, i32 0, i32 1
  %150 = load i32, i32* %149, align 4
  %151 = sext i32 %150 to i64
  %152 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %147, i64 %151)
  %153 = extractvalue { i64, i1 } %152, 0
  %154 = extractvalue { i64, i1 } %152, 1
  br i1 %154, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i64 %153, i64* %pos.addr, align 8
  %155 = load i32, i32* %fd.addr, align 4
  %156 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %157 = load i64, i64* %pos.addr, align 8
  %158 = add i64 0, 4
  %159 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %156, i64 0, i32 0
  %160 = load i64, i64* %159, align 8
  %161 = icmp ule i64 0, %158
  %162 = icmp ule i64 %158, %160
  %163 = and i1 %161, %162
  br i1 %163, label %net.ok, label %net.fail

net.fail:
  call void @nish_panic_slice(i64 0, i64 %158, i64 %160)
  unreachable

net.ok:
  %164 = call i32 @nish_file_read_at(i32 %155, %struct.nish_array* %156, i64 0, i64 4, i64 %157)
  %165 = call i8* @nish_alloc_struct(i64 12)
  %166 = bitcast i8* %165 to %struct.nish_result.i32.i32*
  %167 = icmp sge i32 %164, 0
  %168 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %166, i32 0, i32 0
  store i1 %167, i1* %168, align 1
  %169 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %166, i32 0, i32 1
  store i32 %164, i32* %169, align 4
  %170 = sub i32 0, %164
  %171 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %166, i32 0, i32 2
  store i32 %170, i32* %171, align 4
  store %struct.nish_result.i32.i32* %166, %struct.nish_result.i32.i32** %n.addr, align 8
  br label %while.cond

while.end:
  %172 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %n.addr, align 8
  %173 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %172, i32 0, i32 0
  %174 = load i1, i1* %173, align 1
  %175 = insertvalue { i1, i32, i32 } undef, i1 %174, 0
  %176 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %172, i32 0, i32 2
  %177 = load i32, i32* %176, align 4
  %178 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %172, i32 0, i32 1
  %179 = load i32, i32* %178, align 4
  %180 = insertvalue { i1, i32, i32 } %175, i32 %179, 1
  %181 = insertvalue { i1, i32, i32 } %180, i32 %177, 2
  %182 = call i64 @nish_arena_mark()
  %183 = call i8* @read$({ i1, i32, i32 } %181)
  %184 = call i8* @nish_arena_keep(i64 %182, i8* %183)
  %185 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.10 to i8*), i8* %184)
  call void @nish_print(i8* %185)
  %186 = load i64, i64* %pos.addr, align 8
  %187 = call i8* @nish_str_from_i64(i64 %186)
  %188 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.11 to i8*), i8* %187)
  %189 = call i8* @nish_str_concat(i8* %188, i8* bitcast ({ i64, [7 x i8] }* @.str.12 to i8*))
  call void @nish_print(i8* %189)
  %190 = load %struct.nish_array*, %struct.nish_array** %pieces.addr, align 8
  %191 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %190, i64 0, i32 0
  %192 = load i64, i64* %191, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %193 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.13 to i8*) to i64*
  %194 = load i64, i64* %193, align 8
  %195 = sub i64 %192, 1
  %196 = mul i64 %194, %195
  %197 = icmp eq i64 %192, 0
  %198 = select i1 %197, i64 0, i64 %196
  store i64 %198, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %199 = load i64, i64* %join.at, align 8
  %200 = icmp ult i64 %199, %192
  br i1 %200, label %join.sum.body, label %join.copy

join.sum.body:
  %201 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %190, i64 0, i32 2
  %202 = load i8*, i8** %201, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %203 = bitcast i8* %202 to i8**
  %204 = getelementptr inbounds i8*, i8** %203, i64 %199
  %205 = load i8*, i8** %204, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %206 = load i64, i64* %join.total, align 8
  %207 = bitcast i8* %205 to i64*
  %208 = load i64, i64* %207, align 8
  %209 = add i64 %206, %208
  store i64 %209, i64* %join.total, align 8
  %210 = add i64 %199, 1
  store i64 %210, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %211 = load i64, i64* %join.total, align 8
  %212 = icmp ugt i64 %211, 2147483647
  %213 = add i64 %211, 9
  %214 = select i1 %212, i64 4611686018427387904, i64 %213
  %215 = call i8* @nish_alloc_struct(i64 %214)
  %216 = bitcast i8* %215 to i64*
  store i64 %211, i64* %216, align 8
  %217 = getelementptr inbounds i8, i8* %215, i64 8
  store i8* %217, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %218 = load i64, i64* %join.at, align 8
  %219 = icmp ult i64 %218, %192
  br i1 %219, label %join.part, label %join.end

join.part:
  %220 = load i8*, i8** %join.p, align 8
  %221 = icmp eq i64 %218, 0
  %222 = select i1 %221, i64 0, i64 %194
  %223 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.13 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %220, i8* %223, i64 %222, i1 false)
  %224 = getelementptr inbounds i8, i8* %220, i64 %222
  %225 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %190, i64 0, i32 2
  %226 = load i8*, i8** %225, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %227 = bitcast i8* %226 to i8**
  %228 = getelementptr inbounds i8*, i8** %227, i64 %218
  %229 = load i8*, i8** %228, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %230 = bitcast i8* %229 to i64*
  %231 = load i64, i64* %230, align 8
  %232 = getelementptr inbounds i8, i8* %229, i64 8
  %233 = icmp eq i64 %231, 1
  br i1 %233, label %join.byte, label %join.bulk

join.byte:
  %234 = load i8, i8* %232, align 1
  store i8 %234, i8* %224, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %224, i8* %232, i64 %231, i1 false)
  br label %join.next

join.next:
  %235 = getelementptr inbounds i8, i8* %224, i64 %231
  store i8* %235, i8** %join.p, align 8
  %236 = add i64 %218, 1
  store i64 %236, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %237 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %237, align 1
  call void @nish_print(i8* %215)
  %238 = load i32, i32* %fd.addr, align 4
  %239 = call i32 @nish_file_close(i32 %238)
  %240 = icmp slt i32 %239, 0
  %241 = sub i32 0, %239
  %242 = select i1 %240, i32 %241, i32 0
  %243 = icmp eq i32 %242, 0
  %244 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %243, i1* %244, align 1
  %245 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %242, i32* %245, align 4
  %246 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %247 = load i1, i1* %246, align 1
  %248 = insertvalue { i1, i32, i32 } undef, i1 %247, 0
  %249 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  %250 = load i32, i32* %249, align 4
  %251 = insertvalue { i1, i32, i32 } %248, i32 %250, 2
  %252 = call i64 @nish_arena_mark()
  %253 = call i8* @done({ i1, i32, i32 } %251)
  %254 = call i8* @nish_arena_keep(i64 %252, i8* %253)
  %255 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.14 to i8*), i8* %254)
  call void @nish_print(i8* %255)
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
