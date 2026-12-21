%struct.Log = type { i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.arr.str.i32 = type { i1, %struct.nish_array*, i32 }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"build/mem_return_array_readdir\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"/alpha_first_entry\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare noundef i32 @nish_mkdir_status(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_readdir_list(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array** noundef nonnull nocapture writeonly) #0
declare void @nish_panic_index(i64 noundef, i64 noundef) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4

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

define internal void @Log.constructor(%struct.Log* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Log, %struct.Log* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %0, align 8, !tbaa !4
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @listOf(i8* noundef nonnull noalias readonly align 8 nocapture %d) #0 {
entry:
  %names.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %read.out = alloca %struct.nish_array*, align 8
  %0 = call i32 @nish_readdir_list(i8* %d, %struct.nish_array** %read.out)
  %1 = load %struct.nish_array*, %struct.nish_array** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.arr.str.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 1
  store %struct.nish_array* %1, %struct.nish_array** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  store %struct.nish_result.arr.str.i32* %3, %struct.nish_result.arr.str.i32** %names.addr, align 8
  %8 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %names.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = xor i1 %10, true
  %12 = call i1 @llvm.expect.i1(i1 %11, i1 false)
  br i1 %12, label %if.then, label %if.end

if.then:
  %13 = call i8* @nish_alloc_struct(i64 24)
  %14 = bitcast i8* %13 to %struct.nish_array*
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  store i64 0, i64* %15, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 1
  store i64 0, i64* %16, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  store i8* null, i8** %17, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  ret %struct.nish_array* %14

if.end:
  %18 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %names.addr, align 8
  %19 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %18, i32 0, i32 1
  %20 = load %struct.nish_array*, %struct.nish_array** %19, align 8
  ret %struct.nish_array* %20
}

define internal noundef nonnull align 8 i8* @firstOf(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names) #1 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %names, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = icmp ult i64 0, %1
  br i1 %2, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %1)
  unreachable

bounds.ok:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %names, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %5 = bitcast i8* %4 to i8**
  %6 = getelementptr inbounds i8*, i8** %5, i64 0
  %7 = load i8*, i8** %6, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  ret i8* %7
}

define internal noundef nonnull align 8 i8* @pick(i8* noundef nonnull noalias readonly align 8 nocapture %d) #1 {
entry:
  %names.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %read.out = alloca %struct.nish_array*, align 8
  %0 = call i32 @nish_readdir_list(i8* %d, %struct.nish_array** %read.out)
  %1 = load %struct.nish_array*, %struct.nish_array** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.arr.str.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 1
  store %struct.nish_array* %1, %struct.nish_array** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  store %struct.nish_result.arr.str.i32* %3, %struct.nish_result.arr.str.i32** %names.addr, align 8
  %8 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %names.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = xor i1 %10, true
  %12 = call i1 @llvm.expect.i1(i1 %11, i1 false)
  br i1 %12, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*)

if.end:
  %13 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %names.addr, align 8
  %14 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %13, i32 0, i32 1
  %15 = load %struct.nish_array*, %struct.nish_array** %14, align 8
  %16 = call i8* @firstOf(%struct.nish_array* %15)
  ret i8* %16
}

define internal noundef nonnull align 8 i8* @named(i8* noundef nonnull noalias readonly align 8 nocapture %d) #1 {
entry:
  %name.addr = alloca i8*, align 8
  %names.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %read.out = alloca %struct.nish_array*, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %name.addr, align 8
  %0 = call i32 @nish_readdir_list(i8* %d, %struct.nish_array** %read.out)
  %1 = load %struct.nish_array*, %struct.nish_array** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.arr.str.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 1
  store %struct.nish_array* %1, %struct.nish_array** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  store %struct.nish_result.arr.str.i32* %3, %struct.nish_result.arr.str.i32** %names.addr, align 8
  %8 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %names.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = call i1 @llvm.expect.i1(i1 %10, i1 true)
  br i1 %11, label %if.then, label %if.end

if.then:
  %12 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %names.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %12, i32 0, i32 1
  %14 = load %struct.nish_array*, %struct.nish_array** %13, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  %16 = load i64, i64* %15, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %17 = icmp ult i64 0, %16
  br i1 %17, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %16)
  unreachable

bounds.ok:
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %20 = bitcast i8* %19 to i8**
  %21 = getelementptr inbounds i8*, i8** %20, i64 0
  %22 = load i8*, i8** %21, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store i8* %22, i8** %name.addr, align 8
  br label %if.end

if.end:
  %23 = load i8*, i8** %name.addr, align 8
  ret i8* %23
}

define void @nish_main() #1 {
entry:
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %log.addr = alloca %struct.Log*, align 8
  %Log.obj = alloca %struct.Log, align 8
  %keep.addr = alloca i8*, align 8
  %i.addr = alloca i32, align 4
  %i.addr.1 = alloca i32, align 4
  %names.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %read.out = alloca %struct.nish_array*, align 8
  %picked.addr = alloca i8*, align 8
  %assigned.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*))
  %1 = icmp eq i32 %0, 0
  %2 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %0, i32* %3, align 4
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  %6 = call i1 @llvm.expect.i1(i1 %5, i1 true)
  %7 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [31 x i8] }* @.str.2 to i8*))
  %8 = icmp eq i32 %7, 0
  %9 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %8, i1* %9, align 1
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %7, i32* %10, align 4
  %11 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %12 = load i1, i1* %11, align 1
  %13 = call i1 @llvm.expect.i1(i1 %12, i1 true)
  %14 = call i8* @nish_str_concat(i8* bitcast ({ i64, [31 x i8] }* @.str.2 to i8*), i8* bitcast ({ i64, [19 x i8] }* @.str.3 to i8*))
  %15 = call i32 @nish_write_file(i8* %14, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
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
  ret void

if.end:
  call void @Log.constructor(%struct.Log* %Log.obj)
  store %struct.Log* %Log.obj, %struct.Log** %log.addr, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %keep.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %23 = load i32, i32* %i.addr, align 4
  %24 = icmp slt i32 %23, 3
  br i1 %24, label %for.body, label %for.end

for.body:
  %25 = call %struct.nish_array* @listOf(i8* bitcast ({ i64, [31 x i8] }* @.str.2 to i8*))
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 0
  %27 = load i64, i64* %26, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %28 = icmp ult i64 0, %27
  br i1 %28, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %27)
  unreachable

bounds.ok:
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 2
  %30 = load i8*, i8** %29, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %31 = bitcast i8* %30 to i8**
  %32 = getelementptr inbounds i8*, i8** %31, i64 0
  %33 = load i8*, i8** %32, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store i8* %33, i8** %keep.addr, align 8
  br label %for.inc

for.inc:
  %34 = load i32, i32* %i.addr, align 4
  %35 = add nsw i32 %34, 1
  store i32 %35, i32* %i.addr, align 4
  br label %for.cond

for.end:
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %36 = load i32, i32* %i.addr.1, align 4
  %37 = icmp slt i32 %36, 3
  br i1 %37, label %for.body.1, label %for.end.1

for.body.1:
  %38 = call i32 @nish_readdir_list(i8* bitcast ({ i64, [31 x i8] }* @.str.2 to i8*), %struct.nish_array** %read.out)
  %39 = load %struct.nish_array*, %struct.nish_array** %read.out, align 8
  %40 = call i8* @nish_alloc_struct(i64 24)
  %41 = bitcast i8* %40 to %struct.nish_result.arr.str.i32*
  %42 = icmp eq i32 %38, 0
  %43 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %41, i32 0, i32 0
  store i1 %42, i1* %43, align 1
  %44 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %41, i32 0, i32 1
  store %struct.nish_array* %39, %struct.nish_array** %44, align 8
  %45 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %41, i32 0, i32 2
  store i32 %38, i32* %45, align 4
  store %struct.nish_result.arr.str.i32* %41, %struct.nish_result.arr.str.i32** %names.addr, align 8
  %46 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %names.addr, align 8
  %47 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %46, i32 0, i32 0
  %48 = load i1, i1* %47, align 1
  %49 = call i1 @llvm.expect.i1(i1 %48, i1 true)
  br i1 %49, label %if.then.1, label %if.end.1

if.then.1:
  %50 = load %struct.Log*, %struct.Log** %log.addr, align 8
  %51 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %names.addr, align 8
  %52 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %51, i32 0, i32 1
  %53 = load %struct.nish_array*, %struct.nish_array** %52, align 8
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %53, i64 0, i32 0
  %55 = load i64, i64* %54, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %56 = icmp ult i64 0, %55
  br i1 %56, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 0, i64 %55)
  unreachable

bounds.ok.1:
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %53, i64 0, i32 2
  %58 = load i8*, i8** %57, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %59 = bitcast i8* %58 to i8**
  %60 = getelementptr inbounds i8*, i8** %59, i64 0
  %61 = load i8*, i8** %60, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %62 = getelementptr inbounds %struct.Log, %struct.Log* %50, i32 0, i32 0
  store i8* %61, i8** %62, align 8, !tbaa !4
  br label %if.end.1

if.end.1:
  br label %for.inc.1

for.inc.1:
  %63 = load i32, i32* %i.addr.1, align 4
  %64 = add nsw i32 %63, 1
  store i32 %64, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %65 = call i8* @pick(i8* bitcast ({ i64, [31 x i8] }* @.str.2 to i8*))
  store i8* %65, i8** %picked.addr, align 8
  %66 = call i64 @nish_arena_mark()
  %67 = call i8* @named(i8* bitcast ({ i64, [31 x i8] }* @.str.2 to i8*))
  %68 = call i8* @nish_arena_keep(i64 %66, i8* %67)
  store i8* %68, i8** %assigned.addr, align 8
  %69 = call i32 @churn()
  %70 = call i8* @nish_str_from_i32(i32 %69)
  call void @nish_print(i8* %70)
  %71 = load i8*, i8** %keep.addr, align 8
  call void @nish_print(i8* %71)
  %72 = load %struct.Log*, %struct.Log** %log.addr, align 8
  %73 = getelementptr inbounds %struct.Log, %struct.Log* %72, i32 0, i32 0
  %74 = load i8*, i8** %73, align 8, !tbaa !4
  call void @nish_print(i8* %74)
  %75 = load i8*, i8** %picked.addr, align 8
  call void @nish_print(i8* %75)
  %76 = load i8*, i8** %assigned.addr, align 8
  call void @nish_print(i8* %76)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal noundef i32 @churn() #1 {
entry:
  %t.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  store i32 0, i32* %t.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 2000
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %3 = load i8*, i8** %2, align 8
  %4 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %5 = load i64, i64* %4, align 8
  %6 = load i32, i32* %t.addr, align 4
  %7 = load i32, i32* %i.addr, align 4
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* bitcast ({ i64, [41 x i8] }* @.str.5 to i8*), i8* %8)
  %10 = bitcast i8* %9 to i64*
  %11 = load i64, i64* %10, align 8
  %12 = trunc i64 %11 to i32
  %13 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %6, i32 %12)
  %14 = extractvalue { i32, i1 } %13, 0
  %15 = extractvalue { i32, i1 } %13, 1
  br i1 %15, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %14, i32* %t.addr, align 4
  %16 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %17 = load i8*, i8** %16, align 8
  %18 = icmp eq i8* %17, %3
  br i1 %18, label %pass.rewind, label %pass.free

pass.rewind:
  %19 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %5, i64* %19, align 8
  br label %pass.done

pass.free:
  %20 = ptrtoint i8* %3 to i64
  %21 = add i64 %20, %5
  call void @nish_arena_release(i64 %21)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %22 = load i32, i32* %i.addr, align 4
  %23 = add nsw i32 %22, 1
  store i32 %23, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %24 = load i32, i32* %t.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %24

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!18, !19, !20, !21, !22}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Log", !2, i64 0}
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
