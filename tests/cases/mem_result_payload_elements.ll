%struct.Kept = type { i8* }
%struct.Named = type { i8* }
%struct.nish_result.arr.str.i32 = type { i1, %struct.nish_array*, i32 }
%struct.nish_result.i32.arr.str = type { i1, i32, %struct.nish_array* }
%struct.nish_result.arr.$Named.i32 = type { i1, %struct.nish_array*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"overwrite the rewound arena \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"object \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"!\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"build/mem_result_payload_elements\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"/the_only_entry\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"slice out of range: [\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c") of length \00" }, align 8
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
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #0
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare noundef i32 @nish_mkdir_status(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_readdir_list(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array** noundef nonnull nocapture writeonly) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_panic_index(i64 noundef, i64 noundef) #3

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

define internal void @Named.constructor(%struct.Named* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i8* noundef nonnull noalias readonly align 8 %name) #0 {
entry:
  %0 = getelementptr inbounds %struct.Named, %struct.Named* %this, i32 0, i32 0
  store i8* %name, i8** %0, align 8, !tbaa !4
  ret void
}

define internal noundef i32 @churn() #1 {
entry:
  %junk.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %junk.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, 64
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load %struct.nish_array*, %struct.nish_array** %junk.addr, align 8
  %6 = load i32, i32* %i.addr, align 4
  %7 = call i8* @nish_str_from_i32(i32 %6)
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [29 x i8] }* @.str.0 to i8*), i8* %7)
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %12 = load i64, i64* %11, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %13 = icmp eq i64 %10, %12
  br i1 %13, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 8)
  br label %push.store

push.store:
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %16 = bitcast i8* %15 to i8**
  %17 = getelementptr inbounds i8*, i8** %16, i64 %10
  store i8* %8, i8** %17, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %18 = add i64 %10, 1
  store i64 %18, i64* %9, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %19 = trunc i64 %18 to i32
  br label %for.inc

for.inc:
  %20 = load i32, i32* %i.addr, align 4
  %21 = add nsw i32 %20, 1
  store i32 %21, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %22 = load %struct.nish_array*, %struct.nish_array** %junk.addr, align 8
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %25 = trunc i64 %24 to i32
  ret i32 %25
}

define internal { i1, i8*, i64 } @ls(i8* noundef nonnull noalias readonly align 8 nocapture %dir) #0 {
entry:
  %read.out = alloca %struct.nish_array*, align 8
  %0 = call i32 @nish_readdir_list(i8* %dir, %struct.nish_array** %read.out)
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
  %8 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i8*, i64 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = zext i32 %12 to i64
  %14 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 1
  %15 = load %struct.nish_array*, %struct.nish_array** %14, align 8
  %16 = bitcast %struct.nish_array* %15 to i8*
  %17 = insertvalue { i1, i8*, i64 } %10, i8* %16, 1
  %18 = insertvalue { i1, i8*, i64 } %17, i64 %13, 2
  ret { i1, i8*, i64 } %18
}

define internal { i1, i64, i8* } @failed(i8* noundef nonnull noalias readonly align 8 nocapture %dir) #0 {
entry:
  %r.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %read.out = alloca %struct.nish_array*, align 8
  %0 = call i32 @nish_readdir_list(i8* %dir, %struct.nish_array** %read.out)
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
  store %struct.nish_result.arr.str.i32* %3, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %8 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = call i1 @llvm.expect.i1(i1 %10, i1 true)
  br i1 %11, label %if.then, label %if.end

if.then:
  %12 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %12, i32 0, i32 1
  %14 = load %struct.nish_array*, %struct.nish_array** %13, align 8
  %15 = bitcast %struct.nish_array* %14 to i8*
  %16 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %15, 2
  ret { i1, i64, i8* } %16

if.end:
  %17 = zext i32 1 to i64
  %18 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %17, 1
  ret { i1, i64, i8* } %18
}

define internal { i1, i8*, i64 } @named(i32 noundef %n) #1 {
entry:
  %xs.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = icmp slt i32 %n, 0
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = zext i32 1 to i64
  %2 = insertvalue { i1, i8*, i64 } { i1 false, i8* undef, i64 undef }, i64 %1, 2
  ret { i1, i8*, i64 } %2

if.end:
  %3 = call i8* @nish_alloc_struct(i64 24)
  %4 = bitcast i8* %3 to %struct.nish_array*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  store i64 0, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 1
  store i64 0, i64* %6, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 2
  store i8* null, i8** %7, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %4, %struct.nish_array** %xs.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %8 = load i32, i32* %i.addr, align 4
  %9 = icmp slt i32 %8, %n
  br i1 %9, label %for.body, label %for.end

for.body:
  %10 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %11 = call i8* @nish_alloc_struct(i64 8)
  %12 = bitcast i8* %11 to %struct.Named*
  %13 = load i32, i32* %i.addr, align 4
  %14 = call i8* @nish_str_from_i32(i32 %13)
  %15 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.1 to i8*), i8* %14)
  call void @Named.constructor(%struct.Named* %12, i8* %15)
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  %17 = load i64, i64* %16, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 1
  %19 = load i64, i64* %18, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %20 = icmp eq i64 %17, %19
  br i1 %20, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %10, i64 8)
  br label %push.store

push.store:
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %23 = bitcast i8* %22 to %struct.Named**
  %24 = getelementptr inbounds %struct.Named*, %struct.Named** %23, i64 %17
  store %struct.Named* %12, %struct.Named** %24, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %25 = add i64 %17, 1
  store i64 %25, i64* %16, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %26 = trunc i64 %25 to i32
  br label %for.inc

for.inc:
  %27 = load i32, i32* %i.addr, align 4
  %28 = add nsw i32 %27, 1
  store i32 %28, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %29 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %30 = bitcast %struct.nish_array* %29 to i8*
  %31 = insertvalue { i1, i8*, i64 } { i1 true, i8* undef, i64 undef }, i8* %30, 1
  ret { i1, i8*, i64 } %31
}

define internal noundef nonnull align 8 i8* @first(i8* noundef nonnull noalias readonly align 8 %dir) #1 {
entry:
  %r.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %nish_result.arr.str.i32.obj = alloca %struct.nish_result.arr.str.i32, align 8
  %0 = call { i1, i8*, i64 } @ls(i8* %dir)
  %1 = extractvalue { i1, i8*, i64 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i8*, i64 } %0, 1
  %4 = bitcast i8* %3 to %struct.nish_array*
  %5 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 1
  store %struct.nish_array* %4, %struct.nish_array** %5, align 8
  %6 = extractvalue { i1, i8*, i64 } %0, 2
  %7 = trunc i64 %6 to i32
  %8 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 2
  store i32 %7, i32* %8, align 4
  store %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %9 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %10 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %9, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  %12 = call i1 @llvm.expect.i1(i1 %11, i1 true)
  br i1 %12, label %if.then, label %if.end

if.then:
  %13 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %14 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %13, i32 0, i32 1
  %15 = load %struct.nish_array*, %struct.nish_array** %14, align 8
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  %17 = load i64, i64* %16, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %18 = trunc i64 %17 to i32
  %19 = icmp sgt i32 %18, 0
  br i1 %19, label %if.then.1, label %if.end.1

if.then.1:
  %20 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %21 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %20, i32 0, i32 1
  %22 = load %struct.nish_array*, %struct.nish_array** %21, align 8
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %25 = icmp ult i64 0, %24
  br i1 %25, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %24)
  unreachable

bounds.ok:
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %28 = bitcast i8* %27 to i8**
  %29 = getelementptr inbounds i8*, i8** %28, i64 0
  %30 = load i8*, i8** %29, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  ret i8* %30

if.end.1:
  br label %if.end

if.end:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*)
}

define internal noundef nonnull align 8 i8* @firstOf(i8* noundef nonnull noalias readonly align 8 %dir) #0 {
entry:
  %r.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %nish_result.arr.str.i32.obj = alloca %struct.nish_result.arr.str.i32, align 8
  %s.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %0 = call { i1, i8*, i64 } @ls(i8* %dir)
  %1 = extractvalue { i1, i8*, i64 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i8*, i64 } %0, 1
  %4 = bitcast i8* %3 to %struct.nish_array*
  %5 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 1
  store %struct.nish_array* %4, %struct.nish_array** %5, align 8
  %6 = extractvalue { i1, i8*, i64 } %0, 2
  %7 = trunc i64 %6 to i32
  %8 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 2
  store i32 %7, i32* %8, align 4
  store %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %9 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %10 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %9, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  %12 = call i1 @llvm.expect.i1(i1 %11, i1 true)
  br i1 %12, label %if.then, label %if.end

if.then:
  %13 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %14 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %13, i32 0, i32 1
  %15 = load %struct.nish_array*, %struct.nish_array** %14, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %16 = load i64, i64* %forof.idx, align 8
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  %18 = load i64, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %19 = icmp ult i64 %16, %18
  br i1 %19, label %forof.body, label %forof.end

forof.body:
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %22 = bitcast i8* %21 to i8**
  %23 = getelementptr inbounds i8*, i8** %22, i64 %16
  %24 = load i8*, i8** %23, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store i8* %24, i8** %s.addr, align 8
  %25 = load i8*, i8** %s.addr, align 8
  ret i8* %25

forof.inc:
  %26 = load i64, i64* %forof.idx, align 8
  %27 = add i64 %26, 1
  store i64 %27, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  br label %if.end

if.end:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*)
}

define internal noundef nonnull align 8 i8* @sliced(i8* noundef nonnull noalias readonly align 8 %dir) #1 {
entry:
  %r.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %nish_result.arr.str.i32.obj = alloca %struct.nish_result.arr.str.i32, align 8
  %ys.addr = alloca %struct.nish_array*, align 8
  %0 = call { i1, i8*, i64 } @ls(i8* %dir)
  %1 = extractvalue { i1, i8*, i64 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i8*, i64 } %0, 1
  %4 = bitcast i8* %3 to %struct.nish_array*
  %5 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 1
  store %struct.nish_array* %4, %struct.nish_array** %5, align 8
  %6 = extractvalue { i1, i8*, i64 } %0, 2
  %7 = trunc i64 %6 to i32
  %8 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 2
  store i32 %7, i32* %8, align 4
  store %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %9 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %10 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %9, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  %12 = xor i1 %11, true
  %13 = call i1 @llvm.expect.i1(i1 %12, i1 false)
  br i1 %13, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*)

if.end:
  %14 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %14, i32 0, i32 1
  %16 = load %struct.nish_array*, %struct.nish_array** %15, align 8
  %17 = call %struct.nish_array* @nish.slice$str(%struct.nish_array* %16, i32 0, i32 1)
  store %struct.nish_array* %17, %struct.nish_array** %ys.addr, align 8
  %18 = load %struct.nish_array*, %struct.nish_array** %ys.addr, align 8
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 0
  %20 = load i64, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %21 = trunc i64 %20 to i32
  %22 = icmp sgt i32 %21, 0
  br i1 %22, label %cond.true, label %cond.false

cond.true:
  %23 = load %struct.nish_array*, %struct.nish_array** %ys.addr, align 8
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %26 = bitcast i8* %25 to i8**
  %27 = getelementptr inbounds i8*, i8** %26, i64 0
  %28 = load i8*, i8** %27, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %29 = phi i8* [ %28, %cond.true ], [ bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), %cond.false ]
  ret i8* %29
}

define internal noundef nonnull align 8 i8* @error(i8* noundef nonnull noalias readonly align 8 %dir) #1 {
entry:
  %r.addr = alloca %struct.nish_result.i32.arr.str*, align 8
  %nish_result.i32.arr.str.obj = alloca %struct.nish_result.i32.arr.str, align 8
  %0 = call { i1, i64, i8* } @failed(i8* %dir)
  %1 = extractvalue { i1, i64, i8* } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.i32.arr.str, %struct.nish_result.i32.arr.str* %nish_result.i32.arr.str.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i64, i8* } %0, 1
  %4 = trunc i64 %3 to i32
  %5 = getelementptr inbounds %struct.nish_result.i32.arr.str, %struct.nish_result.i32.arr.str* %nish_result.i32.arr.str.obj, i32 0, i32 1
  store i32 %4, i32* %5, align 4
  %6 = extractvalue { i1, i64, i8* } %0, 2
  %7 = bitcast i8* %6 to %struct.nish_array*
  %8 = getelementptr inbounds %struct.nish_result.i32.arr.str, %struct.nish_result.i32.arr.str* %nish_result.i32.arr.str.obj, i32 0, i32 2
  store %struct.nish_array* %7, %struct.nish_array** %8, align 8
  store %struct.nish_result.i32.arr.str* %nish_result.i32.arr.str.obj, %struct.nish_result.i32.arr.str** %r.addr, align 8
  %9 = load %struct.nish_result.i32.arr.str*, %struct.nish_result.i32.arr.str** %r.addr, align 8
  %10 = getelementptr inbounds %struct.nish_result.i32.arr.str, %struct.nish_result.i32.arr.str* %9, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  %12 = xor i1 %11, true
  %13 = call i1 @llvm.expect.i1(i1 %12, i1 false)
  br i1 %13, label %if.then, label %if.end

if.then:
  %14 = load %struct.nish_result.i32.arr.str*, %struct.nish_result.i32.arr.str** %r.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.i32.arr.str, %struct.nish_result.i32.arr.str* %14, i32 0, i32 2
  %16 = load %struct.nish_array*, %struct.nish_array** %15, align 8
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 0
  %18 = load i64, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %19 = trunc i64 %18 to i32
  %20 = icmp sgt i32 %19, 0
  br i1 %20, label %if.then.1, label %if.end.1

if.then.1:
  %21 = load %struct.nish_result.i32.arr.str*, %struct.nish_result.i32.arr.str** %r.addr, align 8
  %22 = getelementptr inbounds %struct.nish_result.i32.arr.str, %struct.nish_result.i32.arr.str* %21, i32 0, i32 2
  %23 = load %struct.nish_array*, %struct.nish_array** %22, align 8
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  %25 = load i64, i64* %24, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %26 = icmp ult i64 0, %25
  br i1 %26, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %25)
  unreachable

bounds.ok:
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %28 = load i8*, i8** %27, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %29 = bitcast i8* %28 to i8**
  %30 = getelementptr inbounds i8*, i8** %29, i64 0
  %31 = load i8*, i8** %30, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  ret i8* %31

if.end.1:
  br label %if.end

if.end:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*)
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Named* @object(i32 noundef %n) #1 {
entry:
  %r.addr = alloca %struct.nish_result.arr.$Named.i32*, align 8
  %nish_result.arr.$Named.i32.obj = alloca %struct.nish_result.arr.$Named.i32, align 8
  %0 = call { i1, i8*, i64 } @named(i32 %n)
  %1 = extractvalue { i1, i8*, i64 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.arr.$Named.i32, %struct.nish_result.arr.$Named.i32* %nish_result.arr.$Named.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i8*, i64 } %0, 1
  %4 = bitcast i8* %3 to %struct.nish_array*
  %5 = getelementptr inbounds %struct.nish_result.arr.$Named.i32, %struct.nish_result.arr.$Named.i32* %nish_result.arr.$Named.i32.obj, i32 0, i32 1
  store %struct.nish_array* %4, %struct.nish_array** %5, align 8
  %6 = extractvalue { i1, i8*, i64 } %0, 2
  %7 = trunc i64 %6 to i32
  %8 = getelementptr inbounds %struct.nish_result.arr.$Named.i32, %struct.nish_result.arr.$Named.i32* %nish_result.arr.$Named.i32.obj, i32 0, i32 2
  store i32 %7, i32* %8, align 4
  store %struct.nish_result.arr.$Named.i32* %nish_result.arr.$Named.i32.obj, %struct.nish_result.arr.$Named.i32** %r.addr, align 8
  %9 = load %struct.nish_result.arr.$Named.i32*, %struct.nish_result.arr.$Named.i32** %r.addr, align 8
  %10 = getelementptr inbounds %struct.nish_result.arr.$Named.i32, %struct.nish_result.arr.$Named.i32* %9, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  %12 = call i1 @llvm.expect.i1(i1 %11, i1 true)
  br i1 %12, label %if.then, label %if.end

if.then:
  %13 = load %struct.nish_result.arr.$Named.i32*, %struct.nish_result.arr.$Named.i32** %r.addr, align 8
  %14 = getelementptr inbounds %struct.nish_result.arr.$Named.i32, %struct.nish_result.arr.$Named.i32* %13, i32 0, i32 1
  %15 = load %struct.nish_array*, %struct.nish_array** %14, align 8
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  %17 = load i64, i64* %16, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %18 = trunc i64 %17 to i32
  %19 = icmp sgt i32 %18, 0
  br i1 %19, label %if.then.1, label %if.end.1

if.then.1:
  %20 = load %struct.nish_result.arr.$Named.i32*, %struct.nish_result.arr.$Named.i32** %r.addr, align 8
  %21 = getelementptr inbounds %struct.nish_result.arr.$Named.i32, %struct.nish_result.arr.$Named.i32* %20, i32 0, i32 1
  %22 = load %struct.nish_array*, %struct.nish_array** %21, align 8
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %25 = icmp ult i64 0, %24
  br i1 %25, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %24)
  unreachable

bounds.ok:
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %28 = bitcast i8* %27 to %struct.Named**
  %29 = getelementptr inbounds %struct.Named*, %struct.Named** %28, i64 0
  %30 = load %struct.Named*, %struct.Named** %29, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  ret %struct.Named* %30

if.end.1:
  br label %if.end

if.end:
  %31 = call i8* @nish_alloc_struct(i64 8)
  %32 = bitcast i8* %31 to %struct.Named*
  call void @Named.constructor(%struct.Named* %32, i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*))
  ret %struct.Named* %32
}

define internal void @store(%struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k, i8* noundef nonnull noalias readonly align 8 %dir) #1 {
entry:
  %r.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %nish_result.arr.str.i32.obj = alloca %struct.nish_result.arr.str.i32, align 8
  %0 = call { i1, i8*, i64 } @ls(i8* %dir)
  %1 = extractvalue { i1, i8*, i64 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i8*, i64 } %0, 1
  %4 = bitcast i8* %3 to %struct.nish_array*
  %5 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 1
  store %struct.nish_array* %4, %struct.nish_array** %5, align 8
  %6 = extractvalue { i1, i8*, i64 } %0, 2
  %7 = trunc i64 %6 to i32
  %8 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 2
  store i32 %7, i32* %8, align 4
  store %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %9 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %10 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %9, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  %12 = call i1 @llvm.expect.i1(i1 %11, i1 true)
  br i1 %12, label %if.then, label %if.end

if.then:
  %13 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %14 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %13, i32 0, i32 1
  %15 = load %struct.nish_array*, %struct.nish_array** %14, align 8
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  %17 = load i64, i64* %16, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %18 = trunc i64 %17 to i32
  %19 = icmp sgt i32 %18, 0
  br i1 %19, label %if.then.1, label %if.end.1

if.then.1:
  %20 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %21 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %20, i32 0, i32 1
  %22 = load %struct.nish_array*, %struct.nish_array** %21, align 8
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %25 = icmp ult i64 0, %24
  br i1 %25, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %24)
  unreachable

bounds.ok:
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %28 = bitcast i8* %27 to i8**
  %29 = getelementptr inbounds i8*, i8** %28, i64 0
  %30 = load i8*, i8** %29, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %31 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %30, i8** %31, align 8
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  ret void
}

define internal noundef nonnull align 8 i8* @lastIndexed(i8* noundef nonnull noalias readonly align 8 %dir) #1 {
entry:
  %last.addr = alloca i8*, align 8
  %i.addr = alloca i32, align 4
  %r.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %nish_result.arr.str.i32.obj = alloca %struct.nish_result.arr.str.i32, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), i8** %last.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 3
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = call { i1, i8*, i64 } @ls(i8* %dir)
  %3 = extractvalue { i1, i8*, i64 } %2, 0
  %4 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 0
  store i1 %3, i1* %4, align 1
  %5 = extractvalue { i1, i8*, i64 } %2, 1
  %6 = bitcast i8* %5 to %struct.nish_array*
  %7 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 1
  store %struct.nish_array* %6, %struct.nish_array** %7, align 8
  %8 = extractvalue { i1, i8*, i64 } %2, 2
  %9 = trunc i64 %8 to i32
  %10 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 2
  store i32 %9, i32* %10, align 4
  store %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %11 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %11, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  %14 = call i1 @llvm.expect.i1(i1 %13, i1 true)
  br i1 %14, label %if.then, label %if.end

if.then:
  %15 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %16 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %15, i32 0, i32 1
  %17 = load %struct.nish_array*, %struct.nish_array** %16, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %20 = trunc i64 %19 to i32
  %21 = icmp sgt i32 %20, 0
  br i1 %21, label %if.then.1, label %if.end.1

if.then.1:
  %22 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %23 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %22, i32 0, i32 1
  %24 = load %struct.nish_array*, %struct.nish_array** %23, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 0
  %26 = load i64, i64* %25, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %27 = icmp ult i64 0, %26
  br i1 %27, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %26)
  unreachable

bounds.ok:
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 2
  %29 = load i8*, i8** %28, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %30 = bitcast i8* %29 to i8**
  %31 = getelementptr inbounds i8*, i8** %30, i64 0
  %32 = load i8*, i8** %31, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store i8* %32, i8** %last.addr, align 8
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  %33 = call i32 @churn()
  br label %for.inc

for.inc:
  %34 = load i32, i32* %i.addr, align 4
  %35 = add nsw i32 %34, 1
  store i32 %35, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %36 = load i8*, i8** %last.addr, align 8
  %37 = call i8* @nish_str_concat(i8* %36, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  ret i8* %37
}

define internal noundef nonnull align 8 i8* @lastWalked(i8* noundef nonnull noalias readonly align 8 %dir) #1 {
entry:
  %last.addr = alloca i8*, align 8
  %i.addr = alloca i32, align 4
  %r.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %nish_result.arr.str.i32.obj = alloca %struct.nish_result.arr.str.i32, align 8
  %s.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), i8** %last.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 3
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = call { i1, i8*, i64 } @ls(i8* %dir)
  %3 = extractvalue { i1, i8*, i64 } %2, 0
  %4 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 0
  store i1 %3, i1* %4, align 1
  %5 = extractvalue { i1, i8*, i64 } %2, 1
  %6 = bitcast i8* %5 to %struct.nish_array*
  %7 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 1
  store %struct.nish_array* %6, %struct.nish_array** %7, align 8
  %8 = extractvalue { i1, i8*, i64 } %2, 2
  %9 = trunc i64 %8 to i32
  %10 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 2
  store i32 %9, i32* %10, align 4
  store %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %11 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %11, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  %14 = call i1 @llvm.expect.i1(i1 %13, i1 true)
  br i1 %14, label %if.then, label %if.end

if.then:
  %15 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %16 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %15, i32 0, i32 1
  %17 = load %struct.nish_array*, %struct.nish_array** %16, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %18 = load i64, i64* %forof.idx, align 8
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %20 = load i64, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %21 = icmp ult i64 %18, %20
  br i1 %21, label %forof.body, label %forof.end

forof.body:
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %24 = bitcast i8* %23 to i8**
  %25 = getelementptr inbounds i8*, i8** %24, i64 %18
  %26 = load i8*, i8** %25, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store i8* %26, i8** %s.addr, align 8
  %27 = load i8*, i8** %s.addr, align 8
  store i8* %27, i8** %last.addr, align 8
  br label %forof.inc

forof.inc:
  %28 = load i64, i64* %forof.idx, align 8
  %29 = add i64 %28, 1
  store i64 %29, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  br label %if.end

if.end:
  %30 = call i32 @churn()
  br label %for.inc

for.inc:
  %31 = load i32, i32* %i.addr, align 4
  %32 = add nsw i32 %31, 1
  store i32 %32, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %33 = load i8*, i8** %last.addr, align 8
  %34 = call i8* @nish_str_concat(i8* %33, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  ret i8* %34
}

define internal noundef nonnull align 8 i8* @lastSliced(i8* noundef nonnull noalias readonly align 8 %dir) #1 {
entry:
  %last.addr = alloca i8*, align 8
  %i.addr = alloca i32, align 4
  %r.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %nish_result.arr.str.i32.obj = alloca %struct.nish_result.arr.str.i32, align 8
  %ys.addr = alloca %struct.nish_array*, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), i8** %last.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 3
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = call { i1, i8*, i64 } @ls(i8* %dir)
  %3 = extractvalue { i1, i8*, i64 } %2, 0
  %4 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 0
  store i1 %3, i1* %4, align 1
  %5 = extractvalue { i1, i8*, i64 } %2, 1
  %6 = bitcast i8* %5 to %struct.nish_array*
  %7 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 1
  store %struct.nish_array* %6, %struct.nish_array** %7, align 8
  %8 = extractvalue { i1, i8*, i64 } %2, 2
  %9 = trunc i64 %8 to i32
  %10 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 2
  store i32 %9, i32* %10, align 4
  store %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %11 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %11, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  %14 = call i1 @llvm.expect.i1(i1 %13, i1 true)
  br i1 %14, label %if.then, label %if.end

if.then:
  %15 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %16 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %15, i32 0, i32 1
  %17 = load %struct.nish_array*, %struct.nish_array** %16, align 8
  %18 = call %struct.nish_array* @nish.slice$str(%struct.nish_array* %17, i32 0, i32 1)
  store %struct.nish_array* %18, %struct.nish_array** %ys.addr, align 8
  %19 = load %struct.nish_array*, %struct.nish_array** %ys.addr, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %22 = trunc i64 %21 to i32
  %23 = icmp sgt i32 %22, 0
  br i1 %23, label %if.then.1, label %if.end.1

if.then.1:
  %24 = load %struct.nish_array*, %struct.nish_array** %ys.addr, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 2
  %26 = load i8*, i8** %25, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %27 = bitcast i8* %26 to i8**
  %28 = getelementptr inbounds i8*, i8** %27, i64 0
  %29 = load i8*, i8** %28, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store i8* %29, i8** %last.addr, align 8
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  %30 = call i32 @churn()
  br label %for.inc

for.inc:
  %31 = load i32, i32* %i.addr, align 4
  %32 = add nsw i32 %31, 1
  store i32 %32, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %33 = load i8*, i8** %last.addr, align 8
  %34 = call i8* @nish_str_concat(i8* %33, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  ret i8* %34
}

define internal noundef nonnull align 8 i8* @lastChosen(i8* noundef nonnull noalias readonly align 8 %dir) #1 {
entry:
  %last.addr = alloca i8*, align 8
  %none.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %r.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %nish_result.arr.str.i32.obj = alloca %struct.nish_result.arr.str.i32, align 8
  %xs.addr = alloca %struct.nish_array*, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), i8** %last.addr, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %none.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, 3
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = call { i1, i8*, i64 } @ls(i8* %dir)
  %6 = extractvalue { i1, i8*, i64 } %5, 0
  %7 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 0
  store i1 %6, i1* %7, align 1
  %8 = extractvalue { i1, i8*, i64 } %5, 1
  %9 = bitcast i8* %8 to %struct.nish_array*
  %10 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 1
  store %struct.nish_array* %9, %struct.nish_array** %10, align 8
  %11 = extractvalue { i1, i8*, i64 } %5, 2
  %12 = trunc i64 %11 to i32
  %13 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 2
  store i32 %12, i32* %13, align 4
  store %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %14 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %14, i32 0, i32 0
  %16 = load i1, i1* %15, align 1
  %17 = call i1 @llvm.expect.i1(i1 %16, i1 true)
  br i1 %17, label %if.then, label %if.end

if.then:
  %18 = load i32, i32* %i.addr, align 4
  %19 = icmp slt i32 %18, 9
  br i1 %19, label %cond.true, label %cond.false

cond.true:
  %20 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %r.addr, align 8
  %21 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %20, i32 0, i32 1
  %22 = load %struct.nish_array*, %struct.nish_array** %21, align 8
  br label %cond.end

cond.false:
  %23 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  br label %cond.end

cond.end:
  %24 = phi %struct.nish_array* [ %22, %cond.true ], [ %23, %cond.false ]
  store %struct.nish_array* %24, %struct.nish_array** %xs.addr, align 8
  %25 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 0
  %27 = load i64, i64* %26, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %28 = trunc i64 %27 to i32
  %29 = icmp sgt i32 %28, 0
  br i1 %29, label %if.then.1, label %if.end.1

if.then.1:
  %30 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %33 = bitcast i8* %32 to i8**
  %34 = getelementptr inbounds i8*, i8** %33, i64 0
  %35 = load i8*, i8** %34, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store i8* %35, i8** %last.addr, align 8
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  %36 = call i32 @churn()
  br label %for.inc

for.inc:
  %37 = load i32, i32* %i.addr, align 4
  %38 = add nsw i32 %37, 1
  store i32 %38, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %39 = load i8*, i8** %last.addr, align 8
  %40 = call i8* @nish_str_concat(i8* %39, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  ret i8* %40
}

define internal noundef nonnull align 8 i8* @lastError(i8* noundef nonnull noalias readonly align 8 %dir) #1 {
entry:
  %last.addr = alloca i8*, align 8
  %i.addr = alloca i32, align 4
  %r.addr = alloca %struct.nish_result.i32.arr.str*, align 8
  %nish_result.i32.arr.str.obj = alloca %struct.nish_result.i32.arr.str, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), i8** %last.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 3
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = call { i1, i64, i8* } @failed(i8* %dir)
  %3 = extractvalue { i1, i64, i8* } %2, 0
  %4 = getelementptr inbounds %struct.nish_result.i32.arr.str, %struct.nish_result.i32.arr.str* %nish_result.i32.arr.str.obj, i32 0, i32 0
  store i1 %3, i1* %4, align 1
  %5 = extractvalue { i1, i64, i8* } %2, 1
  %6 = trunc i64 %5 to i32
  %7 = getelementptr inbounds %struct.nish_result.i32.arr.str, %struct.nish_result.i32.arr.str* %nish_result.i32.arr.str.obj, i32 0, i32 1
  store i32 %6, i32* %7, align 4
  %8 = extractvalue { i1, i64, i8* } %2, 2
  %9 = bitcast i8* %8 to %struct.nish_array*
  %10 = getelementptr inbounds %struct.nish_result.i32.arr.str, %struct.nish_result.i32.arr.str* %nish_result.i32.arr.str.obj, i32 0, i32 2
  store %struct.nish_array* %9, %struct.nish_array** %10, align 8
  store %struct.nish_result.i32.arr.str* %nish_result.i32.arr.str.obj, %struct.nish_result.i32.arr.str** %r.addr, align 8
  %11 = load %struct.nish_result.i32.arr.str*, %struct.nish_result.i32.arr.str** %r.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.i32.arr.str, %struct.nish_result.i32.arr.str* %11, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  %14 = xor i1 %13, true
  %15 = call i1 @llvm.expect.i1(i1 %14, i1 false)
  br i1 %15, label %if.then, label %if.end

if.then:
  %16 = load %struct.nish_result.i32.arr.str*, %struct.nish_result.i32.arr.str** %r.addr, align 8
  %17 = getelementptr inbounds %struct.nish_result.i32.arr.str, %struct.nish_result.i32.arr.str* %16, i32 0, i32 2
  %18 = load %struct.nish_array*, %struct.nish_array** %17, align 8
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 0
  %20 = load i64, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %21 = trunc i64 %20 to i32
  %22 = icmp sgt i32 %21, 0
  br i1 %22, label %if.then.1, label %if.end.1

if.then.1:
  %23 = load %struct.nish_result.i32.arr.str*, %struct.nish_result.i32.arr.str** %r.addr, align 8
  %24 = getelementptr inbounds %struct.nish_result.i32.arr.str, %struct.nish_result.i32.arr.str* %23, i32 0, i32 2
  %25 = load %struct.nish_array*, %struct.nish_array** %24, align 8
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
  store i8* %33, i8** %last.addr, align 8
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  %34 = call i32 @churn()
  br label %for.inc

for.inc:
  %35 = load i32, i32* %i.addr, align 4
  %36 = add nsw i32 %35, 1
  store i32 %36, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %37 = load i8*, i8** %last.addr, align 8
  %38 = call i8* @nish_str_concat(i8* %37, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  ret i8* %38
}

define internal void @show(i8* noundef nonnull noalias readonly align 8 nocapture %text) #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @churn()
  call void @nish_print(i8* %text)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define void @nish_main() #1 {
entry:
  %dir.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %held.addr = alloca %struct.Named*, align 8
  %kept.addr = alloca %struct.Kept*, align 8
  %Kept.obj = alloca %struct.Kept, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [34 x i8] }* @.str.4 to i8*), i8** %dir.addr, align 8
  %0 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*))
  %1 = icmp eq i32 %0, 0
  %2 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %0, i32* %3, align 4
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  %6 = call i1 @llvm.expect.i1(i1 %5, i1 true)
  %7 = load i8*, i8** %dir.addr, align 8
  %8 = call i32 @nish_mkdir_status(i8* %7)
  %9 = icmp eq i32 %8, 0
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %9, i1* %10, align 1
  %11 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %8, i32* %11, align 4
  %12 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  %14 = call i1 @llvm.expect.i1(i1 %13, i1 true)
  %15 = load i8*, i8** %dir.addr, align 8
  %16 = call i8* @nish_str_concat(i8* %15, i8* bitcast ({ i64, [16 x i8] }* @.str.6 to i8*))
  %17 = call i32 @nish_write_file(i8* %16, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %18 = icmp eq i32 %17, 0
  %19 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %18, i1* %19, align 1
  %20 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %17, i32* %20, align 4
  %21 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %22 = load i1, i1* %21, align 1
  %23 = call i1 @llvm.expect.i1(i1 %22, i1 true)
  %24 = select i1 %23, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.9 to i8*)
  call void @nish_print(i8* %24)
  %25 = load i8*, i8** %dir.addr, align 8
  %26 = call i64 @nish_arena_mark()
  %27 = call i8* @first(i8* %25)
  %28 = call i8* @nish_arena_keep(i64 %26, i8* %27)
  call void @show(i8* %28)
  %29 = load i8*, i8** %dir.addr, align 8
  %30 = call i64 @nish_arena_mark()
  %31 = call i8* @firstOf(i8* %29)
  %32 = call i8* @nish_arena_keep(i64 %30, i8* %31)
  call void @show(i8* %32)
  %33 = load i8*, i8** %dir.addr, align 8
  %34 = call i8* @sliced(i8* %33)
  call void @show(i8* %34)
  %35 = load i8*, i8** %dir.addr, align 8
  %36 = call i8* @error(i8* %35)
  call void @show(i8* %36)
  %37 = call %struct.Named* @object(i32 3)
  store %struct.Named* %37, %struct.Named** %held.addr, align 8
  %38 = call i32 @churn()
  %39 = load %struct.Named*, %struct.Named** %held.addr, align 8
  %40 = getelementptr inbounds %struct.Named, %struct.Named* %39, i32 0, i32 0
  %41 = load i8*, i8** %40, align 8, !tbaa !4
  call void @nish_print(i8* %41)
  %42 = getelementptr inbounds %struct.Kept, %struct.Kept* %Kept.obj, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), i8** %42, align 8
  store %struct.Kept* %Kept.obj, %struct.Kept** %kept.addr, align 8
  %43 = load %struct.Kept*, %struct.Kept** %kept.addr, align 8
  %44 = load i8*, i8** %dir.addr, align 8
  call void @store(%struct.Kept* %43, i8* %44)
  %45 = call i32 @churn()
  %46 = load %struct.Kept*, %struct.Kept** %kept.addr, align 8
  %47 = getelementptr inbounds %struct.Kept, %struct.Kept* %46, i32 0, i32 0
  %48 = load i8*, i8** %47, align 8
  call void @nish_print(i8* %48)
  %49 = load i8*, i8** %dir.addr, align 8
  %50 = call i64 @nish_arena_mark()
  %51 = call i8* @lastIndexed(i8* %49)
  %52 = call i8* @nish_arena_keep(i64 %50, i8* %51)
  call void @show(i8* %52)
  %53 = load i8*, i8** %dir.addr, align 8
  %54 = call i64 @nish_arena_mark()
  %55 = call i8* @lastWalked(i8* %53)
  %56 = call i8* @nish_arena_keep(i64 %54, i8* %55)
  call void @show(i8* %56)
  %57 = load i8*, i8** %dir.addr, align 8
  %58 = call i8* @lastSliced(i8* %57)
  call void @show(i8* %58)
  %59 = load i8*, i8** %dir.addr, align 8
  %60 = call i64 @nish_arena_mark()
  %61 = call i8* @lastChosen(i8* %59)
  %62 = call i8* @nish_arena_keep(i64 %60, i8* %61)
  call void @show(i8* %62)
  %63 = load i8*, i8** %dir.addr, align 8
  %64 = call i8* @lastError(i8* %63)
  call void @show(i8* %64)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.slice$str(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %start, i32 noundef %end) #1 {
entry:
  %from.addr = alloca i64, align 8
  %to.addr = alloca i64, align 8
  %len.addr = alloca i64, align 8
  %out.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = sext i32 %start to i64
  store i64 %0, i64* %from.addr, align 8
  %1 = sext i32 %end to i64
  store i64 %1, i64* %to.addr, align 8
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %4 = trunc i64 %3 to i32
  %5 = sext i32 %4 to i64
  store i64 %5, i64* %len.addr, align 8
  %6 = load i64, i64* %from.addr, align 8
  %7 = icmp slt i64 %6, 0
  br i1 %7, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %8 = load i64, i64* %from.addr, align 8
  %9 = load i64, i64* %to.addr, align 8
  %10 = icmp sgt i64 %8, %9
  br label %lor.end.1

lor.end.1:
  %11 = phi i1 [ true, %entry ], [ %10, %lor.rhs.1 ]
  br i1 %11, label %lor.end, label %lor.rhs

lor.rhs:
  %12 = load i64, i64* %to.addr, align 8
  %13 = load i64, i64* %len.addr, align 8
  %14 = icmp sgt i64 %12, %13
  br label %lor.end

lor.end:
  %15 = phi i1 [ true, %lor.end.1 ], [ %14, %lor.rhs ]
  br i1 %15, label %if.then, label %if.end

if.then:
  %16 = load i64, i64* %from.addr, align 8
  %17 = call i8* @nish_str_from_i64(i64 %16)
  %18 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.10 to i8*), i8* %17)
  %19 = call i8* @nish_str_concat(i8* %18, i8* bitcast ({ i64, [3 x i8] }* @.str.11 to i8*))
  %20 = load i64, i64* %to.addr, align 8
  %21 = call i8* @nish_str_from_i64(i64 %20)
  %22 = call i8* @nish_str_concat(i8* %19, i8* %21)
  %23 = call i8* @nish_str_concat(i8* %22, i8* bitcast ({ i64, [13 x i8] }* @.str.12 to i8*))
  %24 = load i64, i64* %len.addr, align 8
  %25 = call i8* @nish_str_from_i64(i64 %24)
  %26 = call i8* @nish_str_concat(i8* %23, i8* %25)
  call void @nish_panic(i8* %26)
  unreachable

if.end:
  %27 = call i8* @nish_alloc_struct(i64 24)
  %28 = bitcast i8* %27 to %struct.nish_array*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  store i64 0, i64* %29, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  store i64 0, i64* %30, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  store i8* null, i8** %31, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %28, %struct.nish_array** %out.addr, align 8
  %32 = load i64, i64* %from.addr, align 8
  %33 = trunc i64 %32 to i32
  store i32 %33, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %34 = load i32, i32* %i.addr, align 4
  %35 = icmp sge i32 %34, 0
  br i1 %35, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %36 = load i32, i32* %i.addr, align 4
  %37 = load i64, i64* %to.addr, align 8
  %38 = trunc i64 %37 to i32
  %39 = icmp slt i32 %36, %38
  br label %land.end.1

land.end.1:
  %40 = phi i1 [ false, %for.cond ], [ %39, %land.rhs.1 ]
  br i1 %40, label %land.rhs, label %land.end

land.rhs:
  %41 = load i32, i32* %i.addr, align 4
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %43 = load i64, i64* %42, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %44 = trunc i64 %43 to i32
  %45 = icmp slt i32 %41, %44
  br label %land.end

land.end:
  %46 = phi i1 [ false, %land.end.1 ], [ %45, %land.rhs ]
  br i1 %46, label %for.body, label %for.end

for.body:
  %47 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %48 = load i32, i32* %i.addr, align 4
  %49 = sext i32 %48 to i64
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %51 = load i8*, i8** %50, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %52 = bitcast i8* %51 to i8**
  %53 = getelementptr inbounds i8*, i8** %52, i64 %49
  %54 = load i8*, i8** %53, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 0
  %56 = load i64, i64* %55, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 1
  %58 = load i64, i64* %57, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %59 = icmp eq i64 %56, %58
  br i1 %59, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %47, i64 8)
  br label %push.store

push.store:
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 2
  %61 = load i8*, i8** %60, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %62 = bitcast i8* %61 to i8**
  %63 = getelementptr inbounds i8*, i8** %62, i64 %56
  store i8* %54, i8** %63, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %64 = add i64 %56, 1
  store i64 %64, i64* %55, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %65 = trunc i64 %64 to i32
  br label %for.inc

for.inc:
  %66 = load i32, i32* %i.addr, align 4
  %67 = add nsw i32 %66, 1
  store i32 %67, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %68 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %68
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!18, !19, !20, !21, !22}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Named", !2, i64 0}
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
