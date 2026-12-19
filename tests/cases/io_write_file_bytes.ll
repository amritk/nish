%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.arr.u8.i32 = type { i1, %struct.nish_array*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ok\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"errno \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"build/test/io_write_file_bytes.bin\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"wrote: \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"read back: \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"truncated: \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"length now: \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"no directory: \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"build/test/io_write_file_bytes_absent/x\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"nul in path: \00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"build/test/a\00b\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noundef i32 @nish_write_file_bytes(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 nocapture readonly) #0
declare noundef i32 @nish_read_bytes(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array** noundef nonnull nocapture writeonly) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2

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

define internal noundef nonnull align 8 i8* @answer({ i1, i32, i32 } %r) #0 {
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
  %6 = call i1 @llvm.expect.i1(i1 %5, i1 true)
  br i1 %6, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %7 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  %8 = load i32, i32* %7, align 4
  %9 = call i8* @nish_str_from_i32(i32 %8)
  %10 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.1 to i8*), i8* %9)
  br label %cond.end

cond.end:
  %11 = phi i8* [ bitcast ({ i64, [3 x i8] }* @.str.0 to i8*), %cond.true ], [ %10, %cond.false ]
  ret i8* %11
}

define noundef i32 @nish_main() #0 {
entry:
  %path.addr = alloca i8*, align 8
  %bytes.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %back.addr = alloca %struct.nish_result.arr.u8.i32*, align 8
  %read.out = alloca %struct.nish_array*, align 8
  %same.addr = alloca i1, align 1
  %got.addr = alloca %struct.nish_array*, align 8
  %i.addr.1 = alloca i32, align 4
  %short.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i8], align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %again.addr = alloca %struct.nish_result.arr.u8.i32*, align 8
  %read.out.1 = alloca %struct.nish_array*, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.3 = alloca %struct.nish_result.void.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [35 x i8] }* @.str.2 to i8*), i8** %path.addr, align 8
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
  %4 = icmp slt i32 %3, 256
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %6 = load i32, i32* %i.addr, align 4
  %7 = trunc i32 %6 to i8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %12 = icmp eq i64 %9, %11
  br i1 %12, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 1)
  br label %push.store

push.store:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %15 = bitcast i8* %14 to i8*
  %16 = getelementptr inbounds i8, i8* %15, i64 %9
  store i8 %7, i8* %16, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %17 = add i64 %9, 1
  store i64 %17, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = trunc i64 %17 to i32
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %21 = load i8*, i8** %path.addr, align 8
  %22 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %23 = call i32 @nish_write_file_bytes(i8* %21, %struct.nish_array* %22)
  %24 = icmp slt i32 %23, 0
  %25 = sub i32 0, %23
  %26 = select i1 %24, i32 %25, i32 0
  %27 = icmp eq i32 %26, 0
  %28 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %27, i1* %28, align 1
  %29 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %26, i32* %29, align 4
  %30 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %31 = load i1, i1* %30, align 1
  %32 = insertvalue { i1, i32, i32 } undef, i1 %31, 0
  %33 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  %34 = load i32, i32* %33, align 4
  %35 = insertvalue { i1, i32, i32 } %32, i32 %34, 2
  %36 = call i64 @nish_arena_mark()
  %37 = call i8* @answer({ i1, i32, i32 } %35)
  %38 = call i8* @nish_arena_keep(i64 %36, i8* %37)
  %39 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.3 to i8*), i8* %38)
  call void @nish_print(i8* %39)
  %40 = load i8*, i8** %path.addr, align 8
  %41 = call i32 @nish_read_bytes(i8* %40, %struct.nish_array** %read.out)
  %42 = load %struct.nish_array*, %struct.nish_array** %read.out, align 8
  %43 = call i8* @nish_alloc_struct(i64 24)
  %44 = bitcast i8* %43 to %struct.nish_result.arr.u8.i32*
  %45 = icmp eq i32 %41, 0
  %46 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %44, i32 0, i32 0
  store i1 %45, i1* %46, align 1
  %47 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %44, i32 0, i32 1
  store %struct.nish_array* %42, %struct.nish_array** %47, align 8
  %48 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %44, i32 0, i32 2
  store i32 %41, i32* %48, align 4
  store %struct.nish_result.arr.u8.i32* %44, %struct.nish_result.arr.u8.i32** %back.addr, align 8
  %49 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %back.addr, align 8
  %50 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %49, i32 0, i32 0
  %51 = load i1, i1* %50, align 1
  %52 = call i1 @llvm.expect.i1(i1 %51, i1 true)
  br i1 %52, label %land.rhs, label %land.end

land.rhs:
  %53 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %back.addr, align 8
  %54 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %53, i32 0, i32 1
  %55 = load %struct.nish_array*, %struct.nish_array** %54, align 8
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 0
  %57 = load i64, i64* %56, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %58 = trunc i64 %57 to i32
  %59 = icmp eq i32 %58, 256
  br label %land.end

land.end:
  %60 = phi i1 [ false, %for.end ], [ %59, %land.rhs ]
  store i1 %60, i1* %same.addr, align 1
  %61 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %back.addr, align 8
  %62 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %61, i32 0, i32 0
  %63 = load i1, i1* %62, align 1
  %64 = call i1 @llvm.expect.i1(i1 %63, i1 true)
  br i1 %64, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %65 = load i1, i1* %same.addr, align 1
  br label %land.end.1

land.end.1:
  %66 = phi i1 [ false, %land.end ], [ %65, %land.rhs.1 ]
  br i1 %66, label %if.then, label %if.end

if.then:
  %67 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %back.addr, align 8
  %68 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %67, i32 0, i32 1
  %69 = load %struct.nish_array*, %struct.nish_array** %68, align 8
  store %struct.nish_array* %69, %struct.nish_array** %got.addr, align 8
  store i32 0, i32* %i.addr.1, align 4
  %70 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %70, i64 0, i32 0
  %72 = load i64, i64* %71, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %70, i64 0, i32 2
  %74 = load i8*, i8** %73, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %75 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 0
  %77 = load i64, i64* %76, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 2
  %79 = load i8*, i8** %78, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond.1

for.cond.1:
  %80 = load i32, i32* %i.addr.1, align 4
  %81 = trunc i64 %72 to i32
  %82 = icmp slt i32 %80, %81
  br i1 %82, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %83 = load i32, i32* %i.addr.1, align 4
  %84 = trunc i64 %77 to i32
  %85 = icmp slt i32 %83, %84
  br label %land.end.2

land.end.2:
  %86 = phi i1 [ false, %for.cond.1 ], [ %85, %land.rhs.2 ]
  br i1 %86, label %for.body.1, label %for.end.1

for.body.1:
  %87 = load i32, i32* %i.addr.1, align 4
  %88 = sext i32 %87 to i64
  %89 = bitcast i8* %74 to i8*
  %90 = getelementptr inbounds i8, i8* %89, i64 %88
  %91 = load i8, i8* %90, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %92 = load i32, i32* %i.addr.1, align 4
  %93 = sext i32 %92 to i64
  %94 = bitcast i8* %79 to i8*
  %95 = getelementptr inbounds i8, i8* %94, i64 %93
  %96 = load i8, i8* %95, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %97 = icmp ne i8 %91, %96
  br i1 %97, label %if.then.1, label %if.end.1

if.then.1:
  store i1 false, i1* %same.addr, align 1
  br label %if.end.1

if.end.1:
  br label %for.inc.1

for.inc.1:
  %98 = load i32, i32* %i.addr.1, align 4
  %99 = add nsw i32 %98, 1
  store i32 %99, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  br label %if.end

if.end:
  %100 = load i1, i1* %same.addr, align 1
  %101 = select i1 %100, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %102 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.4 to i8*), i8* %101)
  call void @nish_print(i8* %102)
  %103 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 2, i64* %103, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %104 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 2, i64* %104, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %105 = bitcast [2 x i8]* %arr.data to i8*
  %106 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %105, i8** %106, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %107 = bitcast i8* %105 to i8*
  %108 = getelementptr inbounds i8, i8* %107, i64 0
  store i8 0, i8* %108, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %109 = getelementptr inbounds i8, i8* %107, i64 1
  store i8 255, i8* %109, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %short.addr, align 8
  %110 = load i8*, i8** %path.addr, align 8
  %111 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %112 = call i32 @nish_write_file_bytes(i8* %110, %struct.nish_array* %111)
  %113 = icmp slt i32 %112, 0
  %114 = sub i32 0, %112
  %115 = select i1 %113, i32 %114, i32 0
  %116 = icmp eq i32 %115, 0
  %117 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %116, i1* %117, align 1
  %118 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %115, i32* %118, align 4
  %119 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %120 = load i1, i1* %119, align 1
  %121 = insertvalue { i1, i32, i32 } undef, i1 %120, 0
  %122 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  %123 = load i32, i32* %122, align 4
  %124 = insertvalue { i1, i32, i32 } %121, i32 %123, 2
  %125 = call i64 @nish_arena_mark()
  %126 = call i8* @answer({ i1, i32, i32 } %124)
  %127 = call i8* @nish_arena_keep(i64 %125, i8* %126)
  %128 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.7 to i8*), i8* %127)
  call void @nish_print(i8* %128)
  %129 = load i8*, i8** %path.addr, align 8
  %130 = call i32 @nish_read_bytes(i8* %129, %struct.nish_array** %read.out.1)
  %131 = load %struct.nish_array*, %struct.nish_array** %read.out.1, align 8
  %132 = call i8* @nish_alloc_struct(i64 24)
  %133 = bitcast i8* %132 to %struct.nish_result.arr.u8.i32*
  %134 = icmp eq i32 %130, 0
  %135 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %133, i32 0, i32 0
  store i1 %134, i1* %135, align 1
  %136 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %133, i32 0, i32 1
  store %struct.nish_array* %131, %struct.nish_array** %136, align 8
  %137 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %133, i32 0, i32 2
  store i32 %130, i32* %137, align 4
  store %struct.nish_result.arr.u8.i32* %133, %struct.nish_result.arr.u8.i32** %again.addr, align 8
  %138 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %again.addr, align 8
  %139 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %138, i32 0, i32 0
  %140 = load i1, i1* %139, align 1
  %141 = call i1 @llvm.expect.i1(i1 %140, i1 true)
  br i1 %141, label %cond.true, label %cond.false

cond.true:
  %142 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %again.addr, align 8
  %143 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %142, i32 0, i32 1
  %144 = load %struct.nish_array*, %struct.nish_array** %143, align 8
  %145 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %144, i64 0, i32 0
  %146 = load i64, i64* %145, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %147 = trunc i64 %146 to i32
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %148 = phi i32 [ %147, %cond.true ], [ -1, %cond.false ]
  %149 = call i8* @nish_str_from_i32(i32 %148)
  %150 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.8 to i8*), i8* %149)
  call void @nish_print(i8* %150)
  %151 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %152 = call i32 @nish_write_file_bytes(i8* bitcast ({ i64, [40 x i8] }* @.str.10 to i8*), %struct.nish_array* %151)
  %153 = icmp slt i32 %152, 0
  %154 = sub i32 0, %152
  %155 = select i1 %153, i32 %154, i32 0
  %156 = icmp eq i32 %155, 0
  %157 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %156, i1* %157, align 1
  %158 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %155, i32* %158, align 4
  %159 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %160 = load i1, i1* %159, align 1
  %161 = insertvalue { i1, i32, i32 } undef, i1 %160, 0
  %162 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  %163 = load i32, i32* %162, align 4
  %164 = insertvalue { i1, i32, i32 } %161, i32 %163, 2
  %165 = call i64 @nish_arena_mark()
  %166 = call i8* @answer({ i1, i32, i32 } %164)
  %167 = call i8* @nish_arena_keep(i64 %165, i8* %166)
  %168 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.9 to i8*), i8* %167)
  call void @nish_print(i8* %168)
  %169 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %170 = call i32 @nish_write_file_bytes(i8* bitcast ({ i64, [15 x i8] }* @.str.12 to i8*), %struct.nish_array* %169)
  %171 = icmp slt i32 %170, 0
  %172 = sub i32 0, %170
  %173 = select i1 %171, i32 %172, i32 0
  %174 = icmp eq i32 %173, 0
  %175 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %174, i1* %175, align 1
  %176 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %173, i32* %176, align 4
  %177 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  %178 = load i1, i1* %177, align 1
  %179 = insertvalue { i1, i32, i32 } undef, i1 %178, 0
  %180 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  %181 = load i32, i32* %180, align 4
  %182 = insertvalue { i1, i32, i32 } %179, i32 %181, 2
  %183 = call i64 @nish_arena_mark()
  %184 = call i8* @answer({ i1, i32, i32 } %182)
  %185 = call i8* @nish_arena_keep(i64 %183, i8* %184)
  %186 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.11 to i8*), i8* %185)
  call void @nish_print(i8* %186)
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
!13 = !{!"element i8", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
