%struct.Doc = type { i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"line \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\0A\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c" lines\0A\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"copied\0A\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"build/test/region_file_io.txt\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"build/test/region_file_io_missing/out.txt\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"build/test/region_file_io_copy.txt\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"write \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c", append \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c", into a missing directory \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"load \00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c", missing \00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c", still held \00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c", store \00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"the process arena moved \00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" bytes\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"unreadable\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef i64 @nish_region_new() #1
declare i8* @nish_region_enter(i64 noundef) #1
declare void @nish_region_leave(i64 noundef, i8*) #1
declare void @nish_region_free(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #1
declare noundef i32 @nish_read_file(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #0
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_append_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #5
declare { i64, i1 } @llvm.ssub.with.overflow.i64(i64, i64) #5

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #6 {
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

define internal noundef i32 @Doc.load(%struct.Doc* noundef nonnull align 8 dereferenceable(8) nocapture %this, i8* noundef nonnull noalias readonly align 8 nocapture %path) #0 {
entry:
  %read.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %0 = call i32 @nish_read_file(i8* %path, i8** %read.out)
  %1 = load i8*, i8** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.str.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  store i8* %1, i8** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  store %struct.nish_result.str.i32* %3, %struct.nish_result.str.i32** %read.addr, align 8
  %8 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = xor i1 %10, true
  %12 = call i1 @llvm.expect.i1(i1 %11, i1 false)
  br i1 %12, label %if.then, label %if.end

if.then:
  %13 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %13, i32 0, i32 2
  %15 = load i32, i32* %14, align 4
  %16 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 0, i32 %15)
  %17 = extractvalue { i32, i1 } %16, 0
  %18 = extractvalue { i32, i1 } %16, 1
  br i1 %18, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %17

if.end:
  %19 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %20 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %19, i32 0, i32 1
  %21 = load i8*, i8** %20, align 8
  %22 = getelementptr inbounds %struct.Doc, %struct.Doc* %this, i32 0, i32 0
  store i8* %21, i8** %22, align 8, !tbaa !4
  %23 = getelementptr inbounds %struct.Doc, %struct.Doc* %this, i32 0, i32 0
  %24 = load i8*, i8** %23, align 8, !tbaa !4
  %25 = bitcast i8* %24 to i64*
  %26 = load i64, i64* %25, align 8
  %27 = trunc i64 %26 to i32
  ret i32 %27

ovf.fail:
  call void @nish_panic_overflow(i32 3)
  unreachable
}

define hidden noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @lines$(i32 noundef %count) #0 {
entry:
  %parts.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %1, %struct.nish_array** %parts.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %5 = load i32, i32* %i.addr, align 4
  %6 = icmp slt i32 %5, %count
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %8 = load i32, i32* %i.addr, align 4
  %9 = call i8* @nish_str_from_i32(i32 %8)
  %10 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i8* %9)
  %11 = call i8* @nish_str_concat(i8* %10, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %15 = load i64, i64* %14, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %16 = icmp eq i64 %13, %15
  br i1 %16, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %19 = bitcast i8* %18 to i8**
  %20 = getelementptr inbounds i8*, i8** %19, i64 %13
  store i8* %11, i8** %20, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %21 = add i64 %13, 1
  store i64 %21, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %22 = trunc i64 %21 to i32
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %25 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  ret %struct.nish_array* %25
}

define hidden noundef i32 @write$(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %parts, i8* noundef nonnull noalias readonly align 8 nocapture %path) #0 {
entry:
  %wrote.addr = alloca %struct.nish_result.void.i32*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %parts, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*) to i64*
  %3 = load i64, i64* %2, align 8
  %4 = sub i64 %1, 1
  %5 = mul i64 %3, %4
  %6 = icmp eq i64 %1, 0
  %7 = select i1 %6, i64 0, i64 %5
  store i64 %7, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %8 = load i64, i64* %join.at, align 8
  %9 = icmp ult i64 %8, %1
  br i1 %9, label %join.sum.body, label %join.copy

join.sum.body:
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %parts, i64 0, i32 2
  %11 = load i8*, i8** %10, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %12 = bitcast i8* %11 to i8**
  %13 = getelementptr inbounds i8*, i8** %12, i64 %8
  %14 = load i8*, i8** %13, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %15 = load i64, i64* %join.total, align 8
  %16 = bitcast i8* %14 to i64*
  %17 = load i64, i64* %16, align 8
  %18 = add i64 %15, %17
  store i64 %18, i64* %join.total, align 8
  %19 = add i64 %8, 1
  store i64 %19, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %20 = load i64, i64* %join.total, align 8
  %21 = icmp ugt i64 %20, 2147483647
  %22 = add i64 %20, 9
  %23 = select i1 %21, i64 4611686018427387904, i64 %22
  %24 = call i8* @nish_alloc_struct(i64 %23)
  %25 = bitcast i8* %24 to i64*
  store i64 %20, i64* %25, align 8
  %26 = getelementptr inbounds i8, i8* %24, i64 8
  store i8* %26, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %27 = load i64, i64* %join.at, align 8
  %28 = icmp ult i64 %27, %1
  br i1 %28, label %join.part, label %join.end

join.part:
  %29 = load i8*, i8** %join.p, align 8
  %30 = icmp eq i64 %27, 0
  %31 = select i1 %30, i64 0, i64 %3
  %32 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %29, i8* %32, i64 %31, i1 false)
  %33 = getelementptr inbounds i8, i8* %29, i64 %31
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %parts, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %36 = bitcast i8* %35 to i8**
  %37 = getelementptr inbounds i8*, i8** %36, i64 %27
  %38 = load i8*, i8** %37, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %39 = bitcast i8* %38 to i64*
  %40 = load i64, i64* %39, align 8
  %41 = getelementptr inbounds i8, i8* %38, i64 8
  %42 = icmp eq i64 %40, 1
  br i1 %42, label %join.byte, label %join.bulk

join.byte:
  %43 = load i8, i8* %41, align 1
  store i8 %43, i8* %33, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %33, i8* %41, i64 %40, i1 false)
  br label %join.next

join.next:
  %44 = getelementptr inbounds i8, i8* %33, i64 %40
  store i8* %44, i8** %join.p, align 8
  %45 = add i64 %27, 1
  store i64 %45, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %46 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %46, align 1
  %47 = call i32 @nish_write_file(i8* %path, i8* %24)
  %48 = icmp eq i32 %47, 0
  %49 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %48, i1* %49, align 1
  %50 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %47, i32* %50, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj, %struct.nish_result.void.i32** %wrote.addr, align 8
  %51 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %wrote.addr, align 8
  %52 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %51, i32 0, i32 0
  %53 = load i1, i1* %52, align 1
  %54 = xor i1 %53, true
  %55 = call i1 @llvm.expect.i1(i1 %54, i1 false)
  br i1 %55, label %cond.true, label %cond.false

cond.true:
  %56 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %wrote.addr, align 8
  %57 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %56, i32 0, i32 1
  %58 = load i32, i32* %57, align 4
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %59 = phi i32 [ %58, %cond.true ], [ 0, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %59
}

define hidden noundef i32 @append$(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %parts, i8* noundef nonnull noalias readonly align 8 nocapture %path) #0 {
entry:
  %wrote.addr = alloca %struct.nish_result.void.i32*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %parts, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  %3 = call i8* @nish_str_from_i32(i32 %2)
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [8 x i8] }* @.str.3 to i8*))
  %5 = call i32 @nish_append_file(i8* %path, i8* %4)
  %6 = icmp eq i32 %5, 0
  %7 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %6, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %5, i32* %8, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj, %struct.nish_result.void.i32** %wrote.addr, align 8
  %9 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %wrote.addr, align 8
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %9, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  %12 = xor i1 %11, true
  %13 = call i1 @llvm.expect.i1(i1 %12, i1 false)
  br i1 %13, label %cond.true, label %cond.false

cond.true:
  %14 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %wrote.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %14, i32 0, i32 1
  %16 = load i32, i32* %15, align 4
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %17 = phi i32 [ %16, %cond.true ], [ 0, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %17
}

define hidden noundef nonnull align 8 dereferenceable(8) %struct.Doc* @empty$() #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 8)
  %1 = bitcast i8* %0 to %struct.Doc*
  %2 = getelementptr inbounds %struct.Doc, %struct.Doc* %1, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), i8** %2, align 8, !tbaa !4
  ret %struct.Doc* %1
}

define hidden noundef i32 @load$(%struct.Doc* noundef nonnull align 8 dereferenceable(8) nocapture %doc, i8* noundef nonnull noalias readonly align 8 %path) #0 {
entry:
  %0 = call i32 @Doc.load(%struct.Doc* %doc, i8* %path)
  ret i32 %0
}

define hidden noundef i32 @store$(%struct.Doc* noundef nonnull readonly align 8 dereferenceable(8) nocapture %doc, i8* noundef nonnull noalias readonly align 8 nocapture %path) #0 {
entry:
  %wrote.addr = alloca %struct.nish_result.void.i32*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Doc, %struct.Doc* %doc, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8, !tbaa !4
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [8 x i8] }* @.str.4 to i8*))
  %3 = call i32 @nish_write_file(i8* %path, i8* %2)
  %4 = icmp eq i32 %3, 0
  %5 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %3, i32* %6, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj, %struct.nish_result.void.i32** %wrote.addr, align 8
  %7 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %wrote.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %7, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = xor i1 %9, true
  %11 = call i1 @llvm.expect.i1(i1 %10, i1 false)
  br i1 %11, label %cond.true, label %cond.false

cond.true:
  %12 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %wrote.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %12, i32 0, i32 1
  %14 = load i32, i32* %13, align 4
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %15 = phi i32 [ %14, %cond.true ], [ 0, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %15
}

define hidden noundef i32 @lengthOf$(%struct.Doc* noundef nonnull readonly align 8 dereferenceable(8) nocapture %doc) #2 {
entry:
  %0 = getelementptr inbounds %struct.Doc, %struct.Doc* %doc, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8, !tbaa !4
  %2 = bitcast i8* %1 to i64*
  %3 = load i64, i64* %2, align 8
  %4 = trunc i64 %3 to i32
  ret i32 %4
}

define noundef i32 @nish_main() #0 {
entry:
  %before.addr = alloca i64, align 8
  %out.addr = alloca i64, align 8
  %wrote.addr = alloca i32, align 4
  %appended.addr = alloca i32, align 4
  %refused.addr = alloca i32, align 4
  %doc.addr = alloca i64, align 8
  %loaded.addr = alloca i32, align 4
  %missing.addr = alloca i32, align 4
  %kept.addr = alloca i32, align 4
  %stored.addr = alloca i32, align 4
  %moved.addr = alloca i64, align 8
  %read.out = alloca i8*, align 8
  %read.out.1 = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i64 @nish_arena_mark()
  store i64 %0, i64* %before.addr, align 8
  %1 = call i64 @nish.regionWith$i32$arr.str$fn.5.lines(i32 3)
  store i64 %1, i64* %out.addr, align 8
  %2 = load i64, i64* %out.addr, align 8
  %3 = call i32 @nish.enterWith$arr.str$str$i32$fn.5.write(i64 %2, i8* bitcast ({ i64, [30 x i8] }* @.str.5 to i8*))
  store i32 %3, i32* %wrote.addr, align 4
  %4 = load i64, i64* %out.addr, align 8
  %5 = call i32 @nish.enterWith$arr.str$str$i32$fn.6.append(i64 %4, i8* bitcast ({ i64, [30 x i8] }* @.str.5 to i8*))
  store i32 %5, i32* %appended.addr, align 4
  %6 = load i64, i64* %out.addr, align 8
  %7 = call i32 @nish.enterWith$arr.str$str$i32$fn.5.write(i64 %6, i8* bitcast ({ i64, [42 x i8] }* @.str.6 to i8*))
  store i32 %7, i32* %refused.addr, align 4
  %8 = load i64, i64* %out.addr, align 8
  call void @nish.free$arr.str(i64 %8)
  %9 = call i64 @nish.region$$Doc$fn.5.empty()
  store i64 %9, i64* %doc.addr, align 8
  %10 = load i64, i64* %doc.addr, align 8
  %11 = call i32 @nish.enterWith$$Doc$str$i32$fn.4.load(i64 %10, i8* bitcast ({ i64, [30 x i8] }* @.str.5 to i8*))
  store i32 %11, i32* %loaded.addr, align 4
  %12 = load i64, i64* %doc.addr, align 8
  %13 = call i32 @nish.enterWith$$Doc$str$i32$fn.4.load(i64 %12, i8* bitcast ({ i64, [42 x i8] }* @.str.6 to i8*))
  store i32 %13, i32* %missing.addr, align 4
  %14 = load i64, i64* %doc.addr, align 8
  %15 = call i32 @nish.enter$$Doc$i32$fn.8.lengthOf(i64 %14)
  store i32 %15, i32* %kept.addr, align 4
  %16 = load i64, i64* %doc.addr, align 8
  %17 = call i32 @nish.enterWith$$Doc$str$i32$fn.5.store(i64 %16, i8* bitcast ({ i64, [35 x i8] }* @.str.7 to i8*))
  store i32 %17, i32* %stored.addr, align 4
  %18 = load i64, i64* %doc.addr, align 8
  call void @nish.free$$Doc(i64 %18)
  %19 = call i64 @nish_arena_mark()
  %20 = load i64, i64* %before.addr, align 8
  %21 = call { i64, i1 } @llvm.ssub.with.overflow.i64(i64 %19, i64 %20)
  %22 = extractvalue { i64, i1 } %21, 0
  %23 = extractvalue { i64, i1 } %21, 1
  br i1 %23, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i64 %22, i64* %moved.addr, align 8
  %24 = load i32, i32* %wrote.addr, align 4
  %25 = call i8* @nish_str_from_i32(i32 %24)
  %26 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.8 to i8*), i8* %25)
  %27 = call i8* @nish_str_concat(i8* %26, i8* bitcast ({ i64, [10 x i8] }* @.str.9 to i8*))
  %28 = load i32, i32* %appended.addr, align 4
  %29 = call i8* @nish_str_from_i32(i32 %28)
  %30 = call i8* @nish_str_concat(i8* %27, i8* %29)
  %31 = call i8* @nish_str_concat(i8* %30, i8* bitcast ({ i64, [28 x i8] }* @.str.10 to i8*))
  %32 = load i32, i32* %refused.addr, align 4
  %33 = call i8* @nish_str_from_i32(i32 %32)
  %34 = call i8* @nish_str_concat(i8* %31, i8* %33)
  call void @nish_print(i8* %34)
  %35 = load i32, i32* %loaded.addr, align 4
  %36 = call i8* @nish_str_from_i32(i32 %35)
  %37 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.11 to i8*), i8* %36)
  %38 = call i8* @nish_str_concat(i8* %37, i8* bitcast ({ i64, [11 x i8] }* @.str.12 to i8*))
  %39 = load i32, i32* %missing.addr, align 4
  %40 = call i8* @nish_str_from_i32(i32 %39)
  %41 = call i8* @nish_str_concat(i8* %38, i8* %40)
  %42 = call i8* @nish_str_concat(i8* %41, i8* bitcast ({ i64, [14 x i8] }* @.str.13 to i8*))
  %43 = load i32, i32* %kept.addr, align 4
  %44 = call i8* @nish_str_from_i32(i32 %43)
  %45 = call i8* @nish_str_concat(i8* %42, i8* %44)
  %46 = call i8* @nish_str_concat(i8* %45, i8* bitcast ({ i64, [9 x i8] }* @.str.14 to i8*))
  %47 = load i32, i32* %stored.addr, align 4
  %48 = call i8* @nish_str_from_i32(i32 %47)
  %49 = call i8* @nish_str_concat(i8* %46, i8* %48)
  call void @nish_print(i8* %49)
  %50 = load i64, i64* %moved.addr, align 8
  %51 = call i8* @nish_str_from_i64(i64 %50)
  %52 = call i8* @nish_str_concat(i8* bitcast ({ i64, [25 x i8] }* @.str.15 to i8*), i8* %51)
  %53 = call i8* @nish_str_concat(i8* %52, i8* bitcast ({ i64, [7 x i8] }* @.str.16 to i8*))
  call void @nish_print(i8* %53)
  %54 = call i32 @nish_read_file(i8* bitcast ({ i64, [30 x i8] }* @.str.5 to i8*), i8** %read.out)
  %55 = load i8*, i8** %read.out, align 8
  %56 = call i8* @nish_alloc_struct(i64 24)
  %57 = bitcast i8* %56 to %struct.nish_result.str.i32*
  %58 = icmp eq i32 %54, 0
  %59 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %57, i32 0, i32 0
  store i1 %58, i1* %59, align 1
  %60 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %57, i32 0, i32 1
  store i8* %55, i8** %60, align 8
  %61 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %57, i32 0, i32 2
  store i32 %54, i32* %61, align 4
  %62 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %57, i32 0, i32 0
  %63 = load i1, i1* %62, align 1
  br i1 %63, label %res.ok, label %res.alt

res.ok:
  %64 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %57, i32 0, i32 1
  %65 = load i8*, i8** %64, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %66 = phi i8* [ %65, %res.ok ], [ bitcast ({ i64, [11 x i8] }* @.str.17 to i8*), %res.alt ]
  call void @nish_print(i8* %66)
  %67 = call i32 @nish_read_file(i8* bitcast ({ i64, [35 x i8] }* @.str.7 to i8*), i8** %read.out.1)
  %68 = load i8*, i8** %read.out.1, align 8
  %69 = call i8* @nish_alloc_struct(i64 24)
  %70 = bitcast i8* %69 to %struct.nish_result.str.i32*
  %71 = icmp eq i32 %67, 0
  %72 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %70, i32 0, i32 0
  store i1 %71, i1* %72, align 1
  %73 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %70, i32 0, i32 1
  store i8* %68, i8** %73, align 8
  %74 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %70, i32 0, i32 2
  store i32 %67, i32* %74, align 4
  %75 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %70, i32 0, i32 0
  %76 = load i1, i1* %75, align 1
  br i1 %76, label %res.ok.1, label %res.alt.1

res.ok.1:
  %77 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %70, i32 0, i32 1
  %78 = load i8*, i8** %77, align 8
  br label %res.end.1

res.alt.1:
  br label %res.end.1

res.end.1:
  %79 = phi i8* [ %78, %res.ok.1 ], [ bitcast ({ i64, [11 x i8] }* @.str.17 to i8*), %res.alt.1 ]
  call void @nish_print(i8* %79)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal noundef i64 @nish.handleNew() #0 {
entry:
  %0 = call i64 @nish_region_new()
  ret i64 %0
}

define internal void @nish.open(i64 noundef %h) #0 {
entry:
  call i8* @nish_region_enter(i64 %h)
  ret void
}

define internal noundef i64 @nish.regionWith$i32$arr.str$fn.5.lines(i32 noundef %arg) #0 {
entry:
  %h.addr = alloca i64, align 8
  %0 = call i64 @nish.handleNew()
  store i64 %0, i64* %h.addr, align 8
  %1 = load i64, i64* %h.addr, align 8
  call void @nish.open(i64 %1)
  %2 = load i64, i64* %h.addr, align 8
  %3 = call %struct.nish_array* @lines$(i32 %arg)
  %4 = call i64 @nish.close$arr.str(i64 %2, %struct.nish_array* %3)
  ret i64 %4
}

define internal noundef i32 @nish.enterWith$arr.str$str$i32$fn.5.write(i64 noundef %r, i8* noundef nonnull noalias readonly align 8 %arg) #0 {
entry:
  %root.addr = alloca %struct.nish_array*, align 8
  %result.addr = alloca i32, align 4
  %0 = call %struct.nish_array* @nish.reopen$arr.str(i64 %r)
  store %struct.nish_array* %0, %struct.nish_array** %root.addr, align 8
  %1 = load %struct.nish_array*, %struct.nish_array** %root.addr, align 8
  %2 = call i32 @write$(%struct.nish_array* %1, i8* %arg)
  store i32 %2, i32* %result.addr, align 4
  %3 = load %struct.nish_array*, %struct.nish_array** %root.addr, align 8
  call void @nish.leave$arr.str(i64 %r, %struct.nish_array* %3)
  %4 = load i32, i32* %result.addr, align 4
  ret i32 %4
}

define internal noundef i32 @nish.enterWith$arr.str$str$i32$fn.6.append(i64 noundef %r, i8* noundef nonnull noalias readonly align 8 %arg) #0 {
entry:
  %root.addr = alloca %struct.nish_array*, align 8
  %result.addr = alloca i32, align 4
  %0 = call %struct.nish_array* @nish.reopen$arr.str(i64 %r)
  store %struct.nish_array* %0, %struct.nish_array** %root.addr, align 8
  %1 = load %struct.nish_array*, %struct.nish_array** %root.addr, align 8
  %2 = call i32 @append$(%struct.nish_array* %1, i8* %arg)
  store i32 %2, i32* %result.addr, align 4
  %3 = load %struct.nish_array*, %struct.nish_array** %root.addr, align 8
  call void @nish.leave$arr.str(i64 %r, %struct.nish_array* %3)
  %4 = load i32, i32* %result.addr, align 4
  ret i32 %4
}

define internal void @nish.free$arr.str(i64 noundef %_r) #0 {
entry:
  call void @nish_region_free(i64 %_r)
  ret void
}

define internal noundef i64 @nish.region$$Doc$fn.5.empty() #0 {
entry:
  %h.addr = alloca i64, align 8
  %0 = call i64 @nish.handleNew()
  store i64 %0, i64* %h.addr, align 8
  %1 = load i64, i64* %h.addr, align 8
  call void @nish.open(i64 %1)
  %2 = load i64, i64* %h.addr, align 8
  %3 = call %struct.Doc* @empty$()
  %4 = call i64 @nish.close$$Doc(i64 %2, %struct.Doc* %3)
  ret i64 %4
}

define internal noundef i32 @nish.enterWith$$Doc$str$i32$fn.4.load(i64 noundef %r, i8* noundef nonnull noalias readonly align 8 %arg) #0 {
entry:
  %root.addr = alloca %struct.Doc*, align 8
  %result.addr = alloca i32, align 4
  %0 = call %struct.Doc* @nish.reopen$$Doc(i64 %r)
  store %struct.Doc* %0, %struct.Doc** %root.addr, align 8
  %1 = load %struct.Doc*, %struct.Doc** %root.addr, align 8
  %2 = call i32 @load$(%struct.Doc* %1, i8* %arg)
  store i32 %2, i32* %result.addr, align 4
  %3 = load %struct.Doc*, %struct.Doc** %root.addr, align 8
  call void @nish.leave$$Doc(i64 %r, %struct.Doc* %3)
  %4 = load i32, i32* %result.addr, align 4
  ret i32 %4
}

define internal noundef i32 @nish.enter$$Doc$i32$fn.8.lengthOf(i64 noundef %r) #0 {
entry:
  %root.addr = alloca %struct.Doc*, align 8
  %result.addr = alloca i32, align 4
  %0 = call %struct.Doc* @nish.reopen$$Doc(i64 %r)
  store %struct.Doc* %0, %struct.Doc** %root.addr, align 8
  %1 = load %struct.Doc*, %struct.Doc** %root.addr, align 8
  %2 = call i32 @lengthOf$(%struct.Doc* %1)
  store i32 %2, i32* %result.addr, align 4
  %3 = load %struct.Doc*, %struct.Doc** %root.addr, align 8
  call void @nish.leave$$Doc(i64 %r, %struct.Doc* %3)
  %4 = load i32, i32* %result.addr, align 4
  ret i32 %4
}

define internal noundef i32 @nish.enterWith$$Doc$str$i32$fn.5.store(i64 noundef %r, i8* noundef nonnull noalias readonly align 8 %arg) #0 {
entry:
  %root.addr = alloca %struct.Doc*, align 8
  %result.addr = alloca i32, align 4
  %0 = call %struct.Doc* @nish.reopen$$Doc(i64 %r)
  store %struct.Doc* %0, %struct.Doc** %root.addr, align 8
  %1 = load %struct.Doc*, %struct.Doc** %root.addr, align 8
  %2 = call i32 @store$(%struct.Doc* %1, i8* %arg)
  store i32 %2, i32* %result.addr, align 4
  %3 = load %struct.Doc*, %struct.Doc** %root.addr, align 8
  call void @nish.leave$$Doc(i64 %r, %struct.Doc* %3)
  %4 = load i32, i32* %result.addr, align 4
  ret i32 %4
}

define internal void @nish.free$$Doc(i64 noundef %_r) #0 {
entry:
  call void @nish_region_free(i64 %_r)
  ret void
}

define internal noundef i64 @nish.close$arr.str(i64 noundef %h, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %root) #0 {
entry:
  %0 = bitcast %struct.nish_array* %root to i8*
  call void @nish_region_leave(i64 %h, i8* %0)
  ret i64 %h
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.reopen$arr.str(i64 noundef %r) #0 {
entry:
  %0 = call i8* @nish_region_enter(i64 %r)
  %1 = bitcast i8* %0 to %struct.nish_array*
  ret %struct.nish_array* %1
}

define internal void @nish.leave$arr.str(i64 noundef %r, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %root) #0 {
entry:
  %0 = bitcast %struct.nish_array* %root to i8*
  call void @nish_region_leave(i64 %r, i8* %0)
  ret void
}

define internal noundef i64 @nish.close$$Doc(i64 noundef %h, %struct.Doc* noundef nonnull align 8 dereferenceable(8) %root) #0 {
entry:
  %0 = bitcast %struct.Doc* %root to i8*
  call void @nish_region_leave(i64 %h, i8* %0)
  ret i64 %h
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Doc* @nish.reopen$$Doc(i64 noundef %r) #0 {
entry:
  %0 = call i8* @nish_region_enter(i64 %r)
  %1 = bitcast i8* %0 to %struct.Doc*
  ret %struct.Doc* %1
}

define internal void @nish.leave$$Doc(i64 noundef %r, %struct.Doc* noundef nonnull align 8 dereferenceable(8) %root) #0 {
entry:
  %0 = bitcast %struct.Doc* %root to i8*
  call void @nish_region_leave(i64 %r, i8* %0)
  ret void
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!18, !19, !20, !21, !22}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Doc", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"nish array"}
!6 = !{!"header", !5}
!7 = !{!"elements", !5}
!8 = !{!6}
!9 = !{!7}
!10 = !{!"header i64", !1, i64 0}
!11 = !{!"header ptr", !1, i64 0}
!12 = !{!"array header", !10, i64 0, !10, i64 8, !11, i64 16}
!13 = !{!12, !10, i64 0}
!14 = !{!12, !10, i64 8}
!15 = !{!12, !11, i64 16}
!16 = !{!"element ptr", !1, i64 0}
!17 = !{!16, !16, i64 0}
!18 = !{i32 8, !"cf-protection-branch", i32 1}
!19 = !{i32 8, !"cf-protection-return", i32 1}
!20 = !{i32 8, !"branch-target-enforcement", i32 1}
!21 = !{i32 8, !"sign-return-address", i32 1}
!22 = !{i32 4, !"probe-stack", !"inline-asm"}
