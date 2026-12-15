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
  br i1 %5, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %6 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  %7 = load i32, i32* %6, align 4
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.1 to i8*), i8* %8)
  br label %cond.end

cond.end:
  %10 = phi i8* [ bitcast ({ i64, [3 x i8] }* @.str.0 to i8*), %cond.true ], [ %9, %cond.false ]
  ret i8* %10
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
  br i1 %51, label %land.rhs, label %land.end

land.rhs:
  %52 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %back.addr, align 8
  %53 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %52, i32 0, i32 1
  %54 = load %struct.nish_array*, %struct.nish_array** %53, align 8
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %54, i64 0, i32 0
  %56 = load i64, i64* %55, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %57 = trunc i64 %56 to i32
  %58 = icmp eq i32 %57, 256
  br label %land.end

land.end:
  %59 = phi i1 [ false, %for.end ], [ %58, %land.rhs ]
  store i1 %59, i1* %same.addr, align 1
  %60 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %back.addr, align 8
  %61 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %60, i32 0, i32 0
  %62 = load i1, i1* %61, align 1
  br i1 %62, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %63 = load i1, i1* %same.addr, align 1
  br label %land.end.1

land.end.1:
  %64 = phi i1 [ false, %land.end ], [ %63, %land.rhs.1 ]
  br i1 %64, label %if.then, label %if.end

if.then:
  %65 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %back.addr, align 8
  %66 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %65, i32 0, i32 1
  %67 = load %struct.nish_array*, %struct.nish_array** %66, align 8
  store %struct.nish_array* %67, %struct.nish_array** %got.addr, align 8
  store i32 0, i32* %i.addr.1, align 4
  %68 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 0
  %70 = load i64, i64* %69, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 2
  %72 = load i8*, i8** %71, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %73 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 0
  %75 = load i64, i64* %74, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 2
  %77 = load i8*, i8** %76, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond.1

for.cond.1:
  %78 = load i32, i32* %i.addr.1, align 4
  %79 = trunc i64 %70 to i32
  %80 = icmp slt i32 %78, %79
  br i1 %80, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %81 = load i32, i32* %i.addr.1, align 4
  %82 = trunc i64 %75 to i32
  %83 = icmp slt i32 %81, %82
  br label %land.end.2

land.end.2:
  %84 = phi i1 [ false, %for.cond.1 ], [ %83, %land.rhs.2 ]
  br i1 %84, label %for.body.1, label %for.end.1

for.body.1:
  %85 = load i32, i32* %i.addr.1, align 4
  %86 = sext i32 %85 to i64
  %87 = bitcast i8* %72 to i8*
  %88 = getelementptr inbounds i8, i8* %87, i64 %86
  %89 = load i8, i8* %88, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %90 = load i32, i32* %i.addr.1, align 4
  %91 = sext i32 %90 to i64
  %92 = bitcast i8* %77 to i8*
  %93 = getelementptr inbounds i8, i8* %92, i64 %91
  %94 = load i8, i8* %93, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %95 = icmp ne i8 %89, %94
  br i1 %95, label %if.then.1, label %if.end.1

if.then.1:
  store i1 false, i1* %same.addr, align 1
  br label %if.end.1

if.end.1:
  br label %for.inc.1

for.inc.1:
  %96 = load i32, i32* %i.addr.1, align 4
  %97 = add nsw i32 %96, 1
  store i32 %97, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  br label %if.end

if.end:
  %98 = load i1, i1* %same.addr, align 1
  %99 = select i1 %98, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %100 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.4 to i8*), i8* %99)
  call void @nish_print(i8* %100)
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 2, i64* %101, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %102 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 2, i64* %102, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %103 = bitcast [2 x i8]* %arr.data to i8*
  %104 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %103, i8** %104, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %105 = bitcast i8* %103 to i8*
  %106 = getelementptr inbounds i8, i8* %105, i64 0
  store i8 0, i8* %106, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %107 = getelementptr inbounds i8, i8* %105, i64 1
  store i8 255, i8* %107, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %short.addr, align 8
  %108 = load i8*, i8** %path.addr, align 8
  %109 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %110 = call i32 @nish_write_file_bytes(i8* %108, %struct.nish_array* %109)
  %111 = icmp slt i32 %110, 0
  %112 = sub i32 0, %110
  %113 = select i1 %111, i32 %112, i32 0
  %114 = icmp eq i32 %113, 0
  %115 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %114, i1* %115, align 1
  %116 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %113, i32* %116, align 4
  %117 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %118 = load i1, i1* %117, align 1
  %119 = insertvalue { i1, i32, i32 } undef, i1 %118, 0
  %120 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  %121 = load i32, i32* %120, align 4
  %122 = insertvalue { i1, i32, i32 } %119, i32 %121, 2
  %123 = call i64 @nish_arena_mark()
  %124 = call i8* @answer({ i1, i32, i32 } %122)
  %125 = call i8* @nish_arena_keep(i64 %123, i8* %124)
  %126 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.7 to i8*), i8* %125)
  call void @nish_print(i8* %126)
  %127 = load i8*, i8** %path.addr, align 8
  %128 = call i32 @nish_read_bytes(i8* %127, %struct.nish_array** %read.out.1)
  %129 = load %struct.nish_array*, %struct.nish_array** %read.out.1, align 8
  %130 = call i8* @nish_alloc_struct(i64 24)
  %131 = bitcast i8* %130 to %struct.nish_result.arr.u8.i32*
  %132 = icmp eq i32 %128, 0
  %133 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %131, i32 0, i32 0
  store i1 %132, i1* %133, align 1
  %134 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %131, i32 0, i32 1
  store %struct.nish_array* %129, %struct.nish_array** %134, align 8
  %135 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %131, i32 0, i32 2
  store i32 %128, i32* %135, align 4
  store %struct.nish_result.arr.u8.i32* %131, %struct.nish_result.arr.u8.i32** %again.addr, align 8
  %136 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %again.addr, align 8
  %137 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %136, i32 0, i32 0
  %138 = load i1, i1* %137, align 1
  br i1 %138, label %cond.true, label %cond.false

cond.true:
  %139 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %again.addr, align 8
  %140 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %139, i32 0, i32 1
  %141 = load %struct.nish_array*, %struct.nish_array** %140, align 8
  %142 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %141, i64 0, i32 0
  %143 = load i64, i64* %142, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %144 = trunc i64 %143 to i32
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %145 = phi i32 [ %144, %cond.true ], [ -1, %cond.false ]
  %146 = call i8* @nish_str_from_i32(i32 %145)
  %147 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.8 to i8*), i8* %146)
  call void @nish_print(i8* %147)
  %148 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %149 = call i32 @nish_write_file_bytes(i8* bitcast ({ i64, [40 x i8] }* @.str.10 to i8*), %struct.nish_array* %148)
  %150 = icmp slt i32 %149, 0
  %151 = sub i32 0, %149
  %152 = select i1 %150, i32 %151, i32 0
  %153 = icmp eq i32 %152, 0
  %154 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %153, i1* %154, align 1
  %155 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %152, i32* %155, align 4
  %156 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %157 = load i1, i1* %156, align 1
  %158 = insertvalue { i1, i32, i32 } undef, i1 %157, 0
  %159 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  %160 = load i32, i32* %159, align 4
  %161 = insertvalue { i1, i32, i32 } %158, i32 %160, 2
  %162 = call i64 @nish_arena_mark()
  %163 = call i8* @answer({ i1, i32, i32 } %161)
  %164 = call i8* @nish_arena_keep(i64 %162, i8* %163)
  %165 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.9 to i8*), i8* %164)
  call void @nish_print(i8* %165)
  %166 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %167 = call i32 @nish_write_file_bytes(i8* bitcast ({ i64, [15 x i8] }* @.str.12 to i8*), %struct.nish_array* %166)
  %168 = icmp slt i32 %167, 0
  %169 = sub i32 0, %167
  %170 = select i1 %168, i32 %169, i32 0
  %171 = icmp eq i32 %170, 0
  %172 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %171, i1* %172, align 1
  %173 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %170, i32* %173, align 4
  %174 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  %175 = load i1, i1* %174, align 1
  %176 = insertvalue { i1, i32, i32 } undef, i1 %175, 0
  %177 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  %178 = load i32, i32* %177, align 4
  %179 = insertvalue { i1, i32, i32 } %176, i32 %178, 2
  %180 = call i64 @nish_arena_mark()
  %181 = call i8* @answer({ i1, i32, i32 } %179)
  %182 = call i8* @nish_arena_keep(i64 %180, i8* %181)
  %183 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.11 to i8*), i8* %182)
  call void @nish_print(i8* %183)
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
