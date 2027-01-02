%struct.Kept = type { i8* }
%struct.nish_result.i32.str = type { i1, i32, i8* }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_result.arr.str.i32 = type { i1, %struct.nish_array*, i32 }
%struct.nish_result.res.arr.str.i32.i32 = type { i1, %struct.nish_result.arr.str.i32*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"overwrite the rewound arena \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"build/mem_result_payload_user_made\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"/a_long_file_name_to_read.txt\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"the payload of the file\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noundef i32 @nish_read_file(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #0
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_mkdir_status(i8* noundef nonnull readonly align 8 nocapture) #1
declare noundef i32 @nish_readdir_list(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array** noundef nonnull nocapture writeonly) #1
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1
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

define internal noundef i32 @churn() #0 {
entry:
  %junk.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !12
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
  %10 = load i64, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %13 = icmp eq i64 %10, %12
  br i1 %13, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 8)
  br label %push.store

push.store:
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %16 = bitcast i8* %15 to i8**
  %17 = getelementptr inbounds i8*, i8** %16, i64 %10
  store i8* %8, i8** %17, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %18 = add i64 %10, 1
  store i64 %18, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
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
  %24 = load i64, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %25 = trunc i64 %24 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %25
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.str* @asError(i8* noundef nonnull noalias readonly align 8 %text) #1 {
entry:
  %0 = bitcast i8* %text to i64*
  %1 = load i64, i64* %0, align 8
  %2 = trunc i64 %1 to i32
  %3 = icmp sgt i32 %2, 0
  br i1 %3, label %cond.true, label %cond.false

cond.true:
  %4 = call i8* @nish_alloc_struct(i64 16)
  %5 = bitcast i8* %4 to %struct.nish_result.i32.str*
  %6 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %5, i32 0, i32 0
  store i1 false, i1* %6, align 1
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %5, i32 0, i32 2
  store i8* %text, i8** %7, align 8
  br label %cond.end

cond.false:
  %8 = call i8* @nish_alloc_struct(i64 16)
  %9 = bitcast i8* %8 to %struct.nish_result.i32.str*
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %9, i32 0, i32 0
  store i1 true, i1* %10, align 1
  %11 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %9, i32 0, i32 1
  store i32 0, i32* %11, align 4
  br label %cond.end

cond.end:
  %12 = phi %struct.nish_result.i32.str* [ %5, %cond.true ], [ %9, %cond.false ]
  ret %struct.nish_result.i32.str* %12
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.str* @swapped(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #1 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = call i1 @llvm.expect.i1(i1 %1, i1 true)
  br i1 %2, label %cond.true, label %cond.false

cond.true:
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %4 = load i8*, i8** %3, align 8
  %5 = call i8* @nish_alloc_struct(i64 16)
  %6 = bitcast i8* %5 to %struct.nish_result.i32.str*
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %6, i32 0, i32 0
  store i1 false, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %6, i32 0, i32 2
  store i8* %4, i8** %8, align 8
  br label %cond.end

cond.false:
  %9 = call i8* @nish_alloc_struct(i64 16)
  %10 = bitcast i8* %9 to %struct.nish_result.i32.str*
  %11 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %10, i32 0, i32 0
  store i1 true, i1* %11, align 1
  %12 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %10, i32 0, i32 1
  store i32 0, i32* %12, align 4
  br label %cond.end

cond.end:
  %13 = phi %struct.nish_result.i32.str* [ %6, %cond.true ], [ %10, %cond.false ]
  ret %struct.nish_result.i32.str* %13
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.str* @passError(%struct.nish_result.i32.str* noundef nonnull align 8 dereferenceable(16) readonly nocapture %r) #0 {
entry:
  %n.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  br i1 %1, label %res.ok, label %res.propagate

res.propagate:
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %r, i32 0, i32 2
  %3 = load i8*, i8** %2, align 8
  %4 = call i8* @nish_alloc_struct(i64 16)
  %5 = bitcast i8* %4 to %struct.nish_result.i32.str*
  %6 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %5, i32 0, i32 0
  store i1 false, i1* %6, align 1
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %5, i32 0, i32 2
  store i8* %3, i8** %7, align 8
  ret %struct.nish_result.i32.str* %5

res.ok:
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %r, i32 0, i32 1
  %9 = load i32, i32* %8, align 4
  store i32 %9, i32* %n.addr, align 4
  %10 = load i32, i32* %n.addr, align 4
  %11 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %10, i32 1)
  %12 = extractvalue { i32, i1 } %11, 0
  %13 = extractvalue { i32, i1 } %11, 1
  br i1 %13, label %ovf.fail, label %ovf.ok

ovf.ok:
  %14 = call i8* @nish_alloc_struct(i64 16)
  %15 = bitcast i8* %14 to %struct.nish_result.i32.str*
  %16 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %15, i32 0, i32 0
  store i1 true, i1* %16, align 1
  %17 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %15, i32 0, i32 1
  store i32 %12, i32* %17, align 4
  ret %struct.nish_result.i32.str* %15

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.res.arr.str.i32.i32* @wrapped(%struct.nish_result.arr.str.i32* noundef nonnull align 8 dereferenceable(24) %r) #1 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = call i1 @llvm.expect.i1(i1 %1, i1 true)
  br i1 %2, label %cond.true, label %cond.false

cond.true:
  %3 = call i8* @nish_alloc_struct(i64 24)
  %4 = bitcast i8* %3 to %struct.nish_result.res.arr.str.i32.i32*
  %5 = getelementptr inbounds %struct.nish_result.res.arr.str.i32.i32, %struct.nish_result.res.arr.str.i32.i32* %4, i32 0, i32 0
  store i1 true, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.res.arr.str.i32.i32, %struct.nish_result.res.arr.str.i32.i32* %4, i32 0, i32 1
  store %struct.nish_result.arr.str.i32* %r, %struct.nish_result.arr.str.i32** %6, align 8
  br label %cond.end

cond.false:
  %7 = call i8* @nish_alloc_struct(i64 24)
  %8 = bitcast i8* %7 to %struct.nish_result.res.arr.str.i32.i32*
  %9 = getelementptr inbounds %struct.nish_result.res.arr.str.i32.i32, %struct.nish_result.res.arr.str.i32.i32* %8, i32 0, i32 0
  store i1 false, i1* %9, align 1
  %10 = getelementptr inbounds %struct.nish_result.res.arr.str.i32.i32, %struct.nish_result.res.arr.str.i32.i32* %8, i32 0, i32 2
  store i32 1, i32* %10, align 4
  br label %cond.end

cond.end:
  %11 = phi %struct.nish_result.res.arr.str.i32.i32* [ %4, %cond.true ], [ %8, %cond.false ]
  ret %struct.nish_result.res.arr.str.i32.i32* %11
}

define internal noundef i32 @keepFirst(%struct.nish_result.res.arr.str.i32.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %inner.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %0 = getelementptr inbounds %struct.nish_result.res.arr.str.i32.i32, %struct.nish_result.res.arr.str.i32.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_result.res.arr.str.i32.i32, %struct.nish_result.res.arr.str.i32.i32* %r, i32 0, i32 1
  %5 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %4, align 8
  store %struct.nish_result.arr.str.i32* %5, %struct.nish_result.arr.str.i32** %inner.addr, align 8
  %6 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %inner.addr, align 8
  %7 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %6, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = xor i1 %8, true
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 false)
  br i1 %10, label %if.then.1, label %if.end.1

if.then.1:
  ret i32 0

if.end.1:
  %11 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %inner.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %11, i32 0, i32 1
  %13 = load %struct.nish_array*, %struct.nish_array** %12, align 8
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  %15 = load i64, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %16 = icmp ult i64 0, %15
  br i1 %16, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %15)
  unreachable

bounds.ok:
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %19 = bitcast i8* %18 to i8**
  %20 = getelementptr inbounds i8*, i8** %19, i64 0
  %21 = load i8*, i8** %20, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %22 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %21, i8** %22, align 8, !tbaa !17
  ret i32 1
}

define internal noundef nonnull align 8 i8* @first(%struct.nish_result.res.arr.str.i32.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #0 {
entry:
  %inner.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %0 = getelementptr inbounds %struct.nish_result.res.arr.str.i32.i32, %struct.nish_result.res.arr.str.i32.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*)

if.end:
  %4 = getelementptr inbounds %struct.nish_result.res.arr.str.i32.i32, %struct.nish_result.res.arr.str.i32.i32* %r, i32 0, i32 1
  %5 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %4, align 8
  store %struct.nish_result.arr.str.i32* %5, %struct.nish_result.arr.str.i32** %inner.addr, align 8
  %6 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %inner.addr, align 8
  %7 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %6, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = xor i1 %8, true
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 false)
  br i1 %10, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %11 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %inner.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %11, i32 0, i32 1
  %13 = load %struct.nish_array*, %struct.nish_array** %12, align 8
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  %15 = load i64, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %16 = icmp ult i64 0, %15
  br i1 %16, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %15)
  unreachable

bounds.ok:
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %19 = bitcast i8* %18 to i8**
  %20 = getelementptr inbounds i8*, i8** %19, i64 0
  %21 = load i8*, i8** %20, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  br label %cond.end

cond.end:
  %22 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.1 to i8*), %cond.true ], [ %21, %bounds.ok ]
  ret i8* %22
}

define internal noundef i32 @viaError(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %read.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %r.addr = alloca %struct.nish_result.i32.str*, align 8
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
  ret i32 0

if.end:
  %13 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %13, i32 0, i32 1
  %15 = load i8*, i8** %14, align 8
  %16 = call %struct.nish_result.i32.str* @asError(i8* %15)
  %17 = call %struct.nish_result.i32.str* @passError(%struct.nish_result.i32.str* %16)
  store %struct.nish_result.i32.str* %17, %struct.nish_result.i32.str** %r.addr, align 8
  %18 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %19 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %18, i32 0, i32 0
  %20 = load i1, i1* %19, align 1
  %21 = xor i1 %20, true
  %22 = call i1 @llvm.expect.i1(i1 %21, i1 false)
  br i1 %22, label %if.then.1, label %if.end.1

if.then.1:
  %23 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %24 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %23, i32 0, i32 2
  %25 = load i8*, i8** %24, align 8
  %26 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %25, i8** %26, align 8, !tbaa !17
  br label %if.end.1

if.end.1:
  ret i32 1
}

define internal noundef i32 @viaSwapped(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %r.addr = alloca %struct.nish_result.i32.str*, align 8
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
  %8 = call %struct.nish_result.i32.str* @swapped(%struct.nish_result.str.i32* %3)
  %9 = call %struct.nish_result.i32.str* @passError(%struct.nish_result.i32.str* %8)
  store %struct.nish_result.i32.str* %9, %struct.nish_result.i32.str** %r.addr, align 8
  %10 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %11 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %10, i32 0, i32 0
  %12 = load i1, i1* %11, align 1
  %13 = xor i1 %12, true
  %14 = call i1 @llvm.expect.i1(i1 %13, i1 false)
  br i1 %14, label %if.then, label %if.end

if.then:
  %15 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %16 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %15, i32 0, i32 2
  %17 = load i8*, i8** %16, align 8
  %18 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %17, i8** %18, align 8, !tbaa !17
  br label %if.end

if.end:
  ret i32 1
}

define internal noundef i32 @viaNested(i8* noundef nonnull noalias readonly align 8 nocapture %dir, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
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
  %8 = call %struct.nish_result.res.arr.str.i32.i32* @wrapped(%struct.nish_result.arr.str.i32* %3)
  %9 = call i32 @keepFirst(%struct.nish_result.res.arr.str.i32.i32* %8, %struct.Kept* %k)
  ret i32 %9
}

define internal noundef i32 @viaNestedAnswer(i8* noundef nonnull noalias readonly align 8 nocapture %dir, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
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
  %8 = call %struct.nish_result.res.arr.str.i32.i32* @wrapped(%struct.nish_result.arr.str.i32* %3)
  %9 = call i8* @first(%struct.nish_result.res.arr.str.i32.i32* %8)
  %10 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %9, i8** %10, align 8, !tbaa !17
  ret i32 1
}

define noundef i32 @nish_main() #0 {
entry:
  %dir.addr = alloca i8*, align 8
  %path.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %a.addr = alloca %struct.Kept*, align 8
  %Kept.obj = alloca %struct.Kept, align 8
  %b.addr = alloca %struct.Kept*, align 8
  %Kept.obj.1 = alloca %struct.Kept, align 8
  %c.addr = alloca %struct.Kept*, align 8
  %Kept.obj.2 = alloca %struct.Kept, align 8
  %d.addr = alloca %struct.Kept*, align 8
  %Kept.obj.3 = alloca %struct.Kept, align 8
  %done.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [35 x i8] }* @.str.2 to i8*), i8** %dir.addr, align 8
  %0 = load i8*, i8** %dir.addr, align 8
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [30 x i8] }* @.str.3 to i8*))
  store i8* %1, i8** %path.addr, align 8
  %2 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*))
  %3 = icmp eq i32 %2, 0
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %3, i1* %4, align 1
  %5 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %2, i32* %5, align 4
  %6 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %7 = load i1, i1* %6, align 1
  %8 = call i1 @llvm.expect.i1(i1 %7, i1 true)
  %9 = load i8*, i8** %dir.addr, align 8
  %10 = call i32 @nish_mkdir_status(i8* %9)
  %11 = icmp eq i32 %10, 0
  %12 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %11, i1* %12, align 1
  %13 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %10, i32* %13, align 4
  %14 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %15 = load i1, i1* %14, align 1
  %16 = call i1 @llvm.expect.i1(i1 %15, i1 true)
  %17 = load i8*, i8** %path.addr, align 8
  %18 = call i32 @nish_write_file(i8* %17, i8* bitcast ({ i64, [24 x i8] }* @.str.5 to i8*))
  %19 = icmp eq i32 %18, 0
  %20 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %19, i1* %20, align 1
  %21 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %18, i32* %21, align 4
  %22 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %23 = load i1, i1* %22, align 1
  %24 = call i1 @llvm.expect.i1(i1 %23, i1 true)
  %25 = getelementptr inbounds %struct.Kept, %struct.Kept* %Kept.obj, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*), i8** %25, align 8, !tbaa !17
  store %struct.Kept* %Kept.obj, %struct.Kept** %a.addr, align 8
  %26 = getelementptr inbounds %struct.Kept, %struct.Kept* %Kept.obj.1, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*), i8** %26, align 8, !tbaa !17
  store %struct.Kept* %Kept.obj.1, %struct.Kept** %b.addr, align 8
  %27 = getelementptr inbounds %struct.Kept, %struct.Kept* %Kept.obj.2, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*), i8** %27, align 8, !tbaa !17
  store %struct.Kept* %Kept.obj.2, %struct.Kept** %c.addr, align 8
  %28 = getelementptr inbounds %struct.Kept, %struct.Kept* %Kept.obj.3, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*), i8** %28, align 8, !tbaa !17
  store %struct.Kept* %Kept.obj.3, %struct.Kept** %d.addr, align 8
  %29 = load i8*, i8** %path.addr, align 8
  %30 = load %struct.Kept*, %struct.Kept** %a.addr, align 8
  %31 = call i32 @viaError(i8* %29, %struct.Kept* %30)
  %32 = load i8*, i8** %path.addr, align 8
  %33 = load %struct.Kept*, %struct.Kept** %b.addr, align 8
  %34 = call i32 @viaSwapped(i8* %32, %struct.Kept* %33)
  %35 = add nsw i32 %31, %34
  %36 = load i8*, i8** %dir.addr, align 8
  %37 = load %struct.Kept*, %struct.Kept** %c.addr, align 8
  %38 = call i32 @viaNested(i8* %36, %struct.Kept* %37)
  %39 = add nsw i32 %35, %38
  %40 = load i8*, i8** %dir.addr, align 8
  %41 = load %struct.Kept*, %struct.Kept** %d.addr, align 8
  %42 = call i32 @viaNestedAnswer(i8* %40, %struct.Kept* %41)
  %43 = add nsw i32 %39, %42
  store i32 %43, i32* %done.addr, align 4
  %44 = call i32 @churn()
  %45 = call i8* @nish_str_from_i32(i32 %44)
  %46 = call i8* @nish_str_concat(i8* %45, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  %47 = load i32, i32* %done.addr, align 4
  %48 = call i8* @nish_str_from_i32(i32 %47)
  %49 = call i8* @nish_str_concat(i8* %46, i8* %48)
  call void @nish_print(i8* %49)
  %50 = load %struct.Kept*, %struct.Kept** %a.addr, align 8
  %51 = getelementptr inbounds %struct.Kept, %struct.Kept* %50, i32 0, i32 0
  %52 = load i8*, i8** %51, align 8, !tbaa !17
  call void @nish_print(i8* %52)
  %53 = load %struct.Kept*, %struct.Kept** %b.addr, align 8
  %54 = getelementptr inbounds %struct.Kept, %struct.Kept* %53, i32 0, i32 0
  %55 = load i8*, i8** %54, align 8, !tbaa !17
  call void @nish_print(i8* %55)
  %56 = load %struct.Kept*, %struct.Kept** %c.addr, align 8
  %57 = getelementptr inbounds %struct.Kept, %struct.Kept* %56, i32 0, i32 0
  %58 = load i8*, i8** %57, align 8, !tbaa !17
  call void @nish_print(i8* %58)
  %59 = load %struct.Kept*, %struct.Kept** %d.addr, align 8
  %60 = getelementptr inbounds %struct.Kept, %struct.Kept* %59, i32 0, i32 0
  %61 = load i8*, i8** %60, align 8, !tbaa !17
  call void @nish_print(i8* %61)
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
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!18, !19, !20, !21, !22}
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
!13 = !{!"element ptr", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{!"ptr", !6, i64 0}
!16 = !{!"Kept", !15, i64 0}
!17 = !{!16, !15, i64 0}
!18 = !{i32 8, !"cf-protection-branch", i32 1}
!19 = !{i32 8, !"cf-protection-return", i32 1}
!20 = !{i32 8, !"branch-target-enforcement", i32 1}
!21 = !{i32 8, !"sign-return-address", i32 1}
!22 = !{i32 4, !"probe-stack", !"inline-asm"}
