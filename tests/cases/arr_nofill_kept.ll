%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_storage_0_limit.data = global [1 x i32] zeroinitializer, align 16
@nish_storage_0_limit = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x i32]* @nish_storage_0_limit.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"array length out of range\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"w\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"-\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_panic_index(i64 noundef, i64 noundef) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #4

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

define internal noundef i32 @shrink(i32 noundef %k) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_limit, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to i32*
  %3 = getelementptr inbounds i32, i32* %2, i64 0
  store i32 2, i32* %3, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  ret i32 %k
}

define internal noundef i32 @readFirst(i32 noundef %n) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %first.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = sext i32 %n to i64
  %1 = icmp ule i64 %0, 2147483647
  br i1 %1, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.0 to i8*))
  unreachable

len.ok:
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 %0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 %0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = mul i64 %0, 4
  %7 = call i8* @nish_alloc_struct(i64 %6)
  call void @llvm.memset.p0i8.i64(i8* align 8 %7, i8 0, i64 %6, i1 false), !alias.scope !4, !noalias !3
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %3, %struct.nish_array** %a.addr, align 8
  %9 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %12 = icmp ult i64 0, %11
  br i1 %12, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %11)
  unreachable

bounds.ok:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = bitcast i8* %14 to i32*
  %16 = getelementptr inbounds i32, i32* %15, i64 0
  %17 = load i32, i32* %16, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  store i32 %17, i32* %first.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %18 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 0
  %20 = load i64, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %23 = load i32, i32* %i.addr, align 4
  %24 = icmp slt i32 %23, %n
  br i1 %24, label %for.body, label %for.end

for.body:
  %25 = load i32, i32* %i.addr, align 4
  %26 = sext i32 %25 to i64
  %27 = icmp ult i64 %26, %20
  br i1 %27, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %26, i64 %20)
  unreachable

bounds.ok.1:
  %28 = bitcast i8* %22 to i32*
  %29 = getelementptr inbounds i32, i32* %28, i64 %26
  store i32 7, i32* %29, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %30 = load i32, i32* %i.addr, align 4
  %31 = add nsw i32 %30, 1
  store i32 %31, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %32 = load i32, i32* %first.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %32
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @readsItself(i32 noundef %n) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = sext i32 %n to i64
  %1 = icmp ule i64 %0, 2147483647
  br i1 %1, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.0 to i8*))
  unreachable

len.ok:
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 %0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 %0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = mul i64 %0, 4
  %7 = call i8* @nish_alloc_struct(i64 %6)
  call void @llvm.memset.p0i8.i64(i8* align 8 %7, i8 0, i64 %6, i1 false), !alias.scope !4, !noalias !3
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %3, %struct.nish_array** %a.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %9 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %14 = load i32, i32* %i.addr, align 4
  %15 = icmp slt i32 %14, %n
  br i1 %15, label %for.body, label %for.end

for.body:
  %16 = load i32, i32* %i.addr, align 4
  %17 = sext i32 %16 to i64
  %18 = icmp ult i64 0, %11
  br i1 %18, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %11)
  unreachable

bounds.ok:
  %19 = bitcast i8* %13 to i32*
  %20 = getelementptr inbounds i32, i32* %19, i64 0
  %21 = load i32, i32* %20, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %22 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %21, i32 1)
  %23 = extractvalue { i32, i1 } %22, 0
  %24 = extractvalue { i32, i1 } %22, 1
  br i1 %24, label %ovf.fail, label %ovf.ok

ovf.ok:
  %25 = icmp ult i64 %17, %11
  br i1 %25, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %17, i64 %11)
  unreachable

bounds.ok.1:
  %26 = bitcast i8* %13 to i32*
  %27 = getelementptr inbounds i32, i32* %26, i64 %17
  store i32 %23, i32* %27, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %28 = load i32, i32* %i.addr, align 4
  %29 = add nsw i32 %28, 1
  store i32 %29, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %30 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  ret %struct.nish_array* %30

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @stopsShort(i32 noundef %n) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = sext i32 %n to i64
  %1 = icmp ule i64 %0, 2147483647
  br i1 %1, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.0 to i8*))
  unreachable

len.ok:
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 %0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 %0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = mul i64 %0, 4
  %7 = call i8* @nish_alloc_struct(i64 %6)
  call void @llvm.memset.p0i8.i64(i8* align 8 %7, i8 0, i64 %6, i1 false), !alias.scope !4, !noalias !3
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %3, %struct.nish_array** %a.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %9 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sub nsw i32 %n, 1
  %16 = icmp slt i32 %14, %15
  br i1 %16, label %for.body, label %for.end

for.body:
  %17 = load i32, i32* %i.addr, align 4
  %18 = sext i32 %17 to i64
  %19 = icmp ult i64 %18, %11
  br i1 %19, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %18, i64 %11)
  unreachable

bounds.ok:
  %20 = bitcast i8* %13 to i32*
  %21 = getelementptr inbounds i32, i32* %20, i64 %18
  store i32 5, i32* %21, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %22 = load i32, i32* %i.addr, align 4
  %23 = add nsw i32 %22, 1
  store i32 %23, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %24 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  ret %struct.nish_array* %24
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @stepsTwo(i32 noundef %n) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = sext i32 %n to i64
  %1 = icmp ule i64 %0, 2147483647
  br i1 %1, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.0 to i8*))
  unreachable

len.ok:
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 %0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 %0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = mul i64 %0, 4
  %7 = call i8* @nish_alloc_struct(i64 %6)
  call void @llvm.memset.p0i8.i64(i8* align 8 %7, i8 0, i64 %6, i1 false), !alias.scope !4, !noalias !3
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %3, %struct.nish_array** %a.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %9 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = icmp slt i64 %15, 0
  %17 = sext i32 2 to i64
  %18 = icmp slt i64 %17, 0
  %19 = or i1 %16, %18
  %20 = sext i32 %n to i64
  %21 = icmp sgt i64 %20, %11
  %22 = or i1 %19, %21
  br label %for.cond

for.cond:
  %23 = load i32, i32* %i.addr, align 4
  %24 = icmp slt i32 %23, %n
  br i1 %24, label %for.body, label %for.end

for.body:
  %25 = load i32, i32* %i.addr, align 4
  %26 = sext i32 %25 to i64
  br i1 %22, label %bounds.test, label %bounds.ok

bounds.test:
  %27 = icmp ult i64 %26, %11
  br i1 %27, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %26, i64 %11)
  unreachable

bounds.ok:
  %28 = bitcast i8* %13 to i32*
  %29 = getelementptr inbounds i32, i32* %28, i64 %26
  store i32 3, i32* %29, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %30 = load i32, i32* %i.addr, align 4
  %31 = add nsw i32 %30, 2
  store i32 %31, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %32 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  ret %struct.nish_array* %32
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @globalBound() #1 {
entry:
  %n.addr = alloca i32, align 4
  %a.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_limit, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to i32*
  %3 = getelementptr inbounds i32, i32* %2, i64 0
  store i32 4, i32* %3, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_limit, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = bitcast i8* %5 to i32*
  %7 = getelementptr inbounds i32, i32* %6, i64 0
  %8 = load i32, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  store i32 %8, i32* %n.addr, align 4
  %9 = load i32, i32* %n.addr, align 4
  %10 = sext i32 %9 to i64
  %11 = icmp ule i64 %10, 2147483647
  br i1 %11, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.0 to i8*))
  unreachable

len.ok:
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 %10, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 %10, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %16 = mul i64 %10, 4
  %17 = call i8* @nish_alloc_struct(i64 %16)
  call void @llvm.memset.p0i8.i64(i8* align 8 %17, i8 0, i64 %16, i1 false), !alias.scope !4, !noalias !3
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* %17, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %13, %struct.nish_array** %a.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %19 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %24 = load i32, i32* %i.addr, align 4
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_limit, i64 0, i32 2
  %26 = load i8*, i8** %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = bitcast i8* %26 to i32*
  %28 = getelementptr inbounds i32, i32* %27, i64 0
  %29 = load i32, i32* %28, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %30 = icmp slt i32 %24, %29
  br i1 %30, label %for.body, label %for.end

for.body:
  %31 = load i32, i32* %i.addr, align 4
  %32 = sext i32 %31 to i64
  %33 = call i32 @shrink(i32 9)
  %34 = icmp ult i64 %32, %21
  br i1 %34, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %32, i64 %21)
  unreachable

bounds.ok:
  %35 = bitcast i8* %23 to i32*
  %36 = getelementptr inbounds i32, i32* %35, i64 %32
  store i32 %33, i32* %36, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %37 = load i32, i32* %i.addr, align 4
  %38 = add nsw i32 %37, 1
  store i32 %38, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %39 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  ret %struct.nish_array* %39
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @words(i32 noundef %n) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = sext i32 %n to i64
  %1 = icmp ule i64 %0, 2147483647
  br i1 %1, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.0 to i8*))
  unreachable

len.ok:
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 %0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 %0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = mul i64 %0, 8
  %7 = call i8* @nish_alloc_struct(i64 %6)
  call void @llvm.memset.p0i8.i64(i8* align 8 %7, i8 0, i64 %6, i1 false), !alias.scope !4, !noalias !3
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %3, %struct.nish_array** %a.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %9 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %14 = load i32, i32* %i.addr, align 4
  %15 = icmp slt i32 %14, %n
  br i1 %15, label %for.body, label %for.end

for.body:
  %16 = load i32, i32* %i.addr, align 4
  %17 = sext i32 %16 to i64
  %18 = icmp ult i64 %17, %11
  br i1 %18, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %17, i64 %11)
  unreachable

bounds.ok:
  %19 = bitcast i8* %13 to i8**
  %20 = getelementptr inbounds i8*, i8** %19, i64 %17
  store i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i8** %20, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  br label %for.inc

for.inc:
  %21 = load i32, i32* %i.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %23 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  ret %struct.nish_array* %23
}

define internal noundef i32 @closes(i32 noundef %n) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %peek.addr = alloca { i32, [2 x i64] }, align 8
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = sext i32 %n to i64
  %1 = icmp ule i64 %0, 2147483647
  br i1 %1, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.0 to i8*))
  unreachable

len.ok:
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 %0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 %0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = mul i64 %0, 4
  %7 = call i8* @nish_alloc_struct(i64 %6)
  call void @llvm.memset.p0i8.i64(i8* align 8 %7, i8 0, i64 %6, i1 false), !alias.scope !4, !noalias !3
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %3, %struct.nish_array** %a.addr, align 8
  %9 = insertvalue { i32, [2 x i64] } zeroinitializer, i32 1, 0
  %10 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %11 = ptrtoint %struct.nish_array* %10 to i64
  %12 = insertvalue { i32, [2 x i64] } %9, i64 %11, 1, 0
  %13 = zext i32 %n to i64
  %14 = insertvalue { i32, [2 x i64] } %12, i64 %13, 1, 1
  store { i32, [2 x i64] } %14, { i32, [2 x i64] }* %peek.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %15 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  %17 = load i64, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %20 = load i32, i32* %i.addr, align 4
  %21 = icmp slt i32 %20, %n
  br i1 %21, label %for.body, label %for.end

for.body:
  %22 = load i32, i32* %i.addr, align 4
  %23 = sext i32 %22 to i64
  %24 = load { i32, [2 x i64] }, { i32, [2 x i64] }* %peek.addr, align 8
  %25 = call i32 @$ref.0.fr0.i32.0({ i32, [2 x i64] } %24)
  %26 = icmp ult i64 %23, %17
  br i1 %26, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %23, i64 %17)
  unreachable

bounds.ok:
  %27 = bitcast i8* %19 to i32*
  %28 = getelementptr inbounds i32, i32* %27, i64 %23
  store i32 %25, i32* %28, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %29 = load i32, i32* %i.addr, align 4
  %30 = add nsw i32 %29, 1
  store i32 %30, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %31 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  %33 = load i64, i64* %32, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %34 = icmp ult i64 0, %33
  br i1 %34, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 0, i64 %33)
  unreachable

bounds.ok.1:
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %37 = bitcast i8* %36 to i32*
  %38 = getelementptr inbounds i32, i32* %37, i64 0
  %39 = load i32, i32* %38, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %39
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @assignsBound(i32 noundef %n) #1 {
entry:
  %m.addr = alloca i32, align 4
  %a.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  store i32 %n, i32* %m.addr, align 4
  %0 = load i32, i32* %m.addr, align 4
  %1 = sext i32 %0 to i64
  %2 = icmp ule i64 %1, 2147483647
  br i1 %2, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.0 to i8*))
  unreachable

len.ok:
  %3 = call i8* @nish_alloc_struct(i64 24)
  %4 = bitcast i8* %3 to %struct.nish_array*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  store i64 %1, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 1
  store i64 %1, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %7 = mul i64 %1, 4
  %8 = call i8* @nish_alloc_struct(i64 %7)
  call void @llvm.memset.p0i8.i64(i8* align 8 %8, i8 0, i64 %7, i1 false), !alias.scope !4, !noalias !3
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 2
  store i8* %8, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %4, %struct.nish_array** %a.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %10 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %15 = load i32, i32* %i.addr, align 4
  %16 = load i32, i32* %m.addr, align 4
  %17 = icmp slt i32 %15, %16
  br i1 %17, label %for.body, label %for.end

for.body:
  %18 = load i32, i32* %i.addr, align 4
  %19 = sext i32 %18 to i64
  %20 = load i32, i32* %m.addr, align 4
  %21 = icmp ult i64 %19, %12
  br i1 %21, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %19, i64 %12)
  unreachable

bounds.ok:
  %22 = bitcast i8* %14 to i32*
  %23 = getelementptr inbounds i32, i32* %22, i64 %19
  store i32 %20, i32* %23, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %24 = load i32, i32* %m.addr, align 4
  %25 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %24, i32 1)
  %26 = extractvalue { i32, i1 } %25, 0
  %27 = extractvalue { i32, i1 } %25, 1
  br i1 %27, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %26, i32* %m.addr, align 4
  br label %for.inc

for.inc:
  %28 = load i32, i32* %i.addr, align 4
  %29 = add nsw i32 %28, 1
  store i32 %29, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %30 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  ret %struct.nish_array* %30

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @startsAtOne(i32 noundef %n) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = sext i32 %n to i64
  %1 = icmp ule i64 %0, 2147483647
  br i1 %1, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.0 to i8*))
  unreachable

len.ok:
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 %0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 %0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = mul i64 %0, 4
  %7 = call i8* @nish_alloc_struct(i64 %6)
  call void @llvm.memset.p0i8.i64(i8* align 8 %7, i8 0, i64 %6, i1 false), !alias.scope !4, !noalias !3
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %3, %struct.nish_array** %a.addr, align 8
  store i32 1, i32* %i.addr, align 4
  %9 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %14 = load i32, i32* %i.addr, align 4
  %15 = icmp slt i32 %14, %n
  br i1 %15, label %for.body, label %for.end

for.body:
  %16 = load i32, i32* %i.addr, align 4
  %17 = sext i32 %16 to i64
  %18 = icmp ult i64 %17, %11
  br i1 %18, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %17, i64 %11)
  unreachable

bounds.ok:
  %19 = bitcast i8* %13 to i32*
  %20 = getelementptr inbounds i32, i32* %19, i64 %17
  store i32 6, i32* %20, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %21 = load i32, i32* %i.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %23 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  ret %struct.nish_array* %23
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @twoStatements(i32 noundef %n) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = sext i32 %n to i64
  %1 = icmp ule i64 %0, 2147483647
  br i1 %1, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.0 to i8*))
  unreachable

len.ok:
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 %0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 %0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = mul i64 %0, 4
  %7 = call i8* @nish_alloc_struct(i64 %6)
  call void @llvm.memset.p0i8.i64(i8* align 8 %7, i8 0, i64 %6, i1 false), !alias.scope !4, !noalias !3
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %3, %struct.nish_array** %a.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %9 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %14 = load i32, i32* %i.addr, align 4
  %15 = icmp slt i32 %14, %n
  br i1 %15, label %for.body, label %for.end

for.body:
  %16 = load i32, i32* %i.addr, align 4
  %17 = icmp eq i32 %16, 0
  br i1 %17, label %if.then, label %if.end

if.then:
  br label %for.inc

if.end:
  %18 = load i32, i32* %i.addr, align 4
  %19 = sext i32 %18 to i64
  %20 = icmp ult i64 %19, %11
  br i1 %20, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %19, i64 %11)
  unreachable

bounds.ok:
  %21 = bitcast i8* %13 to i32*
  %22 = getelementptr inbounds i32, i32* %21, i64 %19
  store i32 8, i32* %22, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %25 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  ret %struct.nish_array* %25
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @statementBetween(i32 noundef %n) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %v.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = sext i32 %n to i64
  %1 = icmp ule i64 %0, 2147483647
  br i1 %1, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.0 to i8*))
  unreachable

len.ok:
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 %0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 %0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = mul i64 %0, 4
  %7 = call i8* @nish_alloc_struct(i64 %6)
  call void @llvm.memset.p0i8.i64(i8* align 8 %7, i8 0, i64 %6, i1 false), !alias.scope !4, !noalias !3
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %3, %struct.nish_array** %a.addr, align 8
  %9 = add nsw i32 %n, 1
  store i32 %9, i32* %v.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %10 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %15 = load i32, i32* %i.addr, align 4
  %16 = icmp slt i32 %15, %n
  br i1 %16, label %for.body, label %for.end

for.body:
  %17 = load i32, i32* %i.addr, align 4
  %18 = sext i32 %17 to i64
  %19 = load i32, i32* %v.addr, align 4
  %20 = icmp ult i64 %18, %12
  br i1 %20, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %18, i64 %12)
  unreachable

bounds.ok:
  %21 = bitcast i8* %14 to i32*
  %22 = getelementptr inbounds i32, i32* %21, i64 %18
  store i32 %19, i32* %22, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %25 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  ret %struct.nish_array* %25
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @otherBound(i32 noundef %n, i32 noundef %m) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = sext i32 %n to i64
  %1 = icmp ule i64 %0, 2147483647
  br i1 %1, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.0 to i8*))
  unreachable

len.ok:
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 %0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 %0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = mul i64 %0, 4
  %7 = call i8* @nish_alloc_struct(i64 %6)
  call void @llvm.memset.p0i8.i64(i8* align 8 %7, i8 0, i64 %6, i1 false), !alias.scope !4, !noalias !3
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %3, %struct.nish_array** %a.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %9 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %14 = load i32, i32* %i.addr, align 4
  %15 = icmp slt i32 %14, %m
  br i1 %15, label %for.body, label %for.end

for.body:
  %16 = load i32, i32* %i.addr, align 4
  %17 = sext i32 %16 to i64
  %18 = icmp ult i64 %17, %11
  br i1 %18, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %17, i64 %11)
  unreachable

bounds.ok:
  %19 = bitcast i8* %13 to i32*
  %20 = getelementptr inbounds i32, i32* %19, i64 %17
  store i32 4, i32* %20, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %21 = load i32, i32* %i.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %23 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  ret %struct.nish_array* %23
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @atMostBound(i32 noundef %n) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = sext i32 %n to i64
  %1 = icmp ule i64 %0, 2147483647
  br i1 %1, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.0 to i8*))
  unreachable

len.ok:
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 %0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 %0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = mul i64 %0, 4
  %7 = call i8* @nish_alloc_struct(i64 %6)
  call void @llvm.memset.p0i8.i64(i8* align 8 %7, i8 0, i64 %6, i1 false), !alias.scope !4, !noalias !3
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %3, %struct.nish_array** %a.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %9 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sub nsw i32 %n, 2
  %16 = icmp sle i32 %14, %15
  br i1 %16, label %for.body, label %for.end

for.body:
  %17 = load i32, i32* %i.addr, align 4
  %18 = sext i32 %17 to i64
  %19 = icmp ult i64 %18, %11
  br i1 %19, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %18, i64 %11)
  unreachable

bounds.ok:
  %20 = bitcast i8* %13 to i32*
  %21 = getelementptr inbounds i32, i32* %20, i64 %18
  store i32 2, i32* %21, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %22 = load i32, i32* %i.addr, align 4
  %23 = add nsw i32 %22, 1
  store i32 %23, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %24 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  ret %struct.nish_array* %24
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @compoundStore(i32 noundef %n) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = sext i32 %n to i64
  %1 = icmp ule i64 %0, 2147483647
  br i1 %1, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.0 to i8*))
  unreachable

len.ok:
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 %0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 %0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = mul i64 %0, 4
  %7 = call i8* @nish_alloc_struct(i64 %6)
  call void @llvm.memset.p0i8.i64(i8* align 8 %7, i8 0, i64 %6, i1 false), !alias.scope !4, !noalias !3
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %3, %struct.nish_array** %a.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %9 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %14 = load i32, i32* %i.addr, align 4
  %15 = icmp slt i32 %14, %n
  br i1 %15, label %for.body, label %for.end

for.body:
  %16 = load i32, i32* %i.addr, align 4
  %17 = sext i32 %16 to i64
  %18 = icmp ult i64 %17, %11
  br i1 %18, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %17, i64 %11)
  unreachable

bounds.ok:
  %19 = bitcast i8* %13 to i32*
  %20 = getelementptr inbounds i32, i32* %19, i64 %17
  %21 = load i32, i32* %20, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %22 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %21, i32 1)
  %23 = extractvalue { i32, i1 } %22, 0
  %24 = extractvalue { i32, i1 } %22, 1
  br i1 %24, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %23, i32* %20, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %25 = load i32, i32* %i.addr, align 4
  %26 = add nsw i32 %25, 1
  store i32 %26, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %27 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  ret %struct.nish_array* %27

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @otherArray(i32 noundef %n, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %b) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = sext i32 %n to i64
  %1 = icmp ule i64 %0, 2147483647
  br i1 %1, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.0 to i8*))
  unreachable

len.ok:
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 %0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 %0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = mul i64 %0, 4
  %7 = call i8* @nish_alloc_struct(i64 %6)
  call void @llvm.memset.p0i8.i64(i8* align 8 %7, i8 0, i64 %6, i1 false), !alias.scope !4, !noalias !3
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %3, %struct.nish_array** %a.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %13 = load i32, i32* %i.addr, align 4
  %14 = icmp slt i32 %13, %n
  br i1 %14, label %for.body, label %for.end

for.body:
  %15 = load i32, i32* %i.addr, align 4
  %16 = sext i32 %15 to i64
  %17 = icmp ult i64 %16, %10
  br i1 %17, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %16, i64 %10)
  unreachable

bounds.ok:
  %18 = bitcast i8* %12 to i32*
  %19 = getelementptr inbounds i32, i32* %18, i64 %16
  store i32 1, i32* %19, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %20 = load i32, i32* %i.addr, align 4
  %21 = add nsw i32 %20, 1
  store i32 %21, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %22 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  ret %struct.nish_array* %22
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @fixedSlot(i32 noundef %n) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = sext i32 %n to i64
  %1 = icmp ule i64 %0, 2147483647
  br i1 %1, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.0 to i8*))
  unreachable

len.ok:
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 %0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 %0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = mul i64 %0, 4
  %7 = call i8* @nish_alloc_struct(i64 %6)
  call void @llvm.memset.p0i8.i64(i8* align 8 %7, i8 0, i64 %6, i1 false), !alias.scope !4, !noalias !3
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %3, %struct.nish_array** %a.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %9 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %14 = load i32, i32* %i.addr, align 4
  %15 = icmp slt i32 %14, %n
  br i1 %15, label %for.body, label %for.end

for.body:
  %16 = icmp ult i64 0, %11
  br i1 %16, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %11)
  unreachable

bounds.ok:
  %17 = bitcast i8* %13 to i32*
  %18 = getelementptr inbounds i32, i32* %17, i64 0
  store i32 1, i32* %18, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %21 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  ret %struct.nish_array* %21
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @otherLength(i32 noundef %n, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = sext i32 %n to i64
  %1 = icmp ule i64 %0, 2147483647
  br i1 %1, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.0 to i8*))
  unreachable

len.ok:
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 %0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 %0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = mul i64 %0, 4
  %7 = call i8* @nish_alloc_struct(i64 %6)
  call void @llvm.memset.p0i8.i64(i8* align 8 %7, i8 0, i64 %6, i1 false), !alias.scope !4, !noalias !3
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %3, %struct.nish_array** %a.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %11 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %16 = load i32, i32* %i.addr, align 4
  %17 = trunc i64 %10 to i32
  %18 = icmp slt i32 %16, %17
  br i1 %18, label %for.body, label %for.end

for.body:
  %19 = load i32, i32* %i.addr, align 4
  %20 = sext i32 %19 to i64
  %21 = icmp ult i64 %20, %13
  br i1 %21, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %20, i64 %13)
  unreachable

bounds.ok:
  %22 = bitcast i8* %15 to i32*
  %23 = getelementptr inbounds i32, i32* %22, i64 %20
  store i32 1, i32* %23, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %24 = load i32, i32* %i.addr, align 4
  %25 = add nsw i32 %24, 1
  store i32 %25, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %26 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  ret %struct.nish_array* %26
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @neverRuns(i32 noundef %n) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = sext i32 %n to i64
  %1 = icmp ule i64 %0, 2147483647
  br i1 %1, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.0 to i8*))
  unreachable

len.ok:
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 %0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 %0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = mul i64 %0, 4
  %7 = call i8* @nish_alloc_struct(i64 %6)
  call void @llvm.memset.p0i8.i64(i8* align 8 %7, i8 0, i64 %6, i1 false), !alias.scope !4, !noalias !3
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %3, %struct.nish_array** %a.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %9 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %14 = load i32, i32* %i.addr, align 4
  %15 = icmp sgt i32 %14, %n
  br i1 %15, label %for.body, label %for.end

for.body:
  %16 = load i32, i32* %i.addr, align 4
  %17 = sext i32 %16 to i64
  %18 = icmp ult i64 %17, %11
  br i1 %18, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %17, i64 %11)
  unreachable

bounds.ok:
  %19 = bitcast i8* %13 to i32*
  %20 = getelementptr inbounds i32, i32* %19, i64 %17
  store i32 1, i32* %20, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %21 = load i32, i32* %i.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %23 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  ret %struct.nish_array* %23
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @otherCounter(i32 noundef %n, i32 noundef %j) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = sext i32 %n to i64
  %1 = icmp ule i64 %0, 2147483647
  br i1 %1, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.0 to i8*))
  unreachable

len.ok:
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 %0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 %0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = mul i64 %0, 4
  %7 = call i8* @nish_alloc_struct(i64 %6)
  call void @llvm.memset.p0i8.i64(i8* align 8 %7, i8 0, i64 %6, i1 false), !alias.scope !4, !noalias !3
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %3, %struct.nish_array** %a.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %9 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %14 = icmp slt i32 %j, %n
  br i1 %14, label %for.body, label %for.end

for.body:
  %15 = load i32, i32* %i.addr, align 4
  %16 = sext i32 %15 to i64
  %17 = icmp ult i64 %16, %11
  br i1 %17, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %16, i64 %11)
  unreachable

bounds.ok:
  %18 = bitcast i8* %13 to i32*
  %19 = getelementptr inbounds i32, i32* %18, i64 %16
  store i32 1, i32* %19, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %20 = load i32, i32* %i.addr, align 4
  %21 = add nsw i32 %20, 1
  store i32 %21, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %22 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  ret %struct.nish_array* %22
}

define void @nish_main() #1 {
entry:
  %r.addr = alloca %struct.nish_array*, align 8
  %s.addr = alloca %struct.nish_array*, align 8
  %t.addr = alloca %struct.nish_array*, align 8
  %g.addr = alloca %struct.nish_array*, align 8
  %w.addr = alloca %struct.nish_array*, align 8
  %w0.addr = alloca i8*, align 8
  %w1.addr = alloca i8*, align 8
  %b.addr = alloca %struct.nish_array*, align 8
  %o.addr = alloca %struct.nish_array*, align 8
  %d.addr = alloca %struct.nish_array*, align 8
  %sb.addr = alloca %struct.nish_array*, align 8
  %ob.addr = alloca %struct.nish_array*, align 8
  %ab.addr = alloca %struct.nish_array*, align 8
  %cs.addr = alloca %struct.nish_array*, align 8
  %oa.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [3 x i32], align 8
  %fs.addr = alloca %struct.nish_array*, align 8
  %ol.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [1 x i32], align 8
  %nr.addr = alloca %struct.nish_array*, align 8
  %oc.addr = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @readFirst(i32 3)
  %1 = call i8* @nish_str_from_i32(i32 %0)
  call void @nish_print(i8* %1)
  %2 = call %struct.nish_array* @readsItself(i32 3)
  store %struct.nish_array* %2, %struct.nish_array** %r.addr, align 8
  %3 = load %struct.nish_array*, %struct.nish_array** %r.addr, align 8
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = bitcast i8* %5 to i32*
  %7 = getelementptr inbounds i32, i32* %6, i64 0
  %8 = load i32, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %9 = call i8* @nish_str_from_i32(i32 %8)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %11 = load %struct.nish_array*, %struct.nish_array** %r.addr, align 8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = bitcast i8* %13 to i32*
  %15 = getelementptr inbounds i32, i32* %14, i64 1
  %16 = load i32, i32* %15, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %17 = call i8* @nish_str_from_i32(i32 %16)
  %18 = call i8* @nish_str_concat(i8* %10, i8* %17)
  %19 = call i8* @nish_str_concat(i8* %18, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %20 = load %struct.nish_array*, %struct.nish_array** %r.addr, align 8
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %23 = bitcast i8* %22 to i32*
  %24 = getelementptr inbounds i32, i32* %23, i64 2
  %25 = load i32, i32* %24, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %26 = call i8* @nish_str_from_i32(i32 %25)
  %27 = call i8* @nish_str_concat(i8* %19, i8* %26)
  call void @nish_print(i8* %27)
  %28 = call %struct.nish_array* @stopsShort(i32 3)
  store %struct.nish_array* %28, %struct.nish_array** %s.addr, align 8
  %29 = load %struct.nish_array*, %struct.nish_array** %s.addr, align 8
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %32 = bitcast i8* %31 to i32*
  %33 = getelementptr inbounds i32, i32* %32, i64 0
  %34 = load i32, i32* %33, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %35 = call i8* @nish_str_from_i32(i32 %34)
  %36 = call i8* @nish_str_concat(i8* %35, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %37 = load %struct.nish_array*, %struct.nish_array** %s.addr, align 8
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 2
  %39 = load i8*, i8** %38, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %40 = bitcast i8* %39 to i32*
  %41 = getelementptr inbounds i32, i32* %40, i64 2
  %42 = load i32, i32* %41, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %43 = call i8* @nish_str_from_i32(i32 %42)
  %44 = call i8* @nish_str_concat(i8* %36, i8* %43)
  call void @nish_print(i8* %44)
  %45 = call %struct.nish_array* @stepsTwo(i32 4)
  store %struct.nish_array* %45, %struct.nish_array** %t.addr, align 8
  %46 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 2
  %48 = load i8*, i8** %47, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %49 = bitcast i8* %48 to i32*
  %50 = getelementptr inbounds i32, i32* %49, i64 0
  %51 = load i32, i32* %50, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %52 = call i8* @nish_str_from_i32(i32 %51)
  %53 = call i8* @nish_str_concat(i8* %52, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %54 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %54, i64 0, i32 2
  %56 = load i8*, i8** %55, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %57 = bitcast i8* %56 to i32*
  %58 = getelementptr inbounds i32, i32* %57, i64 1
  %59 = load i32, i32* %58, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %60 = call i8* @nish_str_from_i32(i32 %59)
  %61 = call i8* @nish_str_concat(i8* %53, i8* %60)
  %62 = call i8* @nish_str_concat(i8* %61, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %63 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 2
  %65 = load i8*, i8** %64, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %66 = bitcast i8* %65 to i32*
  %67 = getelementptr inbounds i32, i32* %66, i64 2
  %68 = load i32, i32* %67, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %69 = call i8* @nish_str_from_i32(i32 %68)
  %70 = call i8* @nish_str_concat(i8* %62, i8* %69)
  %71 = call i8* @nish_str_concat(i8* %70, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %72 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %72, i64 0, i32 2
  %74 = load i8*, i8** %73, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %75 = bitcast i8* %74 to i32*
  %76 = getelementptr inbounds i32, i32* %75, i64 3
  %77 = load i32, i32* %76, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %78 = call i8* @nish_str_from_i32(i32 %77)
  %79 = call i8* @nish_str_concat(i8* %71, i8* %78)
  call void @nish_print(i8* %79)
  %80 = call %struct.nish_array* @globalBound()
  store %struct.nish_array* %80, %struct.nish_array** %g.addr, align 8
  %81 = load %struct.nish_array*, %struct.nish_array** %g.addr, align 8
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %81, i64 0, i32 0
  %83 = load i64, i64* %82, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %84 = trunc i64 %83 to i32
  %85 = call i8* @nish_str_from_i32(i32 %84)
  %86 = call i8* @nish_str_concat(i8* %85, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %87 = load %struct.nish_array*, %struct.nish_array** %g.addr, align 8
  %88 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %87, i64 0, i32 0
  %89 = load i64, i64* %88, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %90 = icmp ult i64 0, %89
  br i1 %90, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %89)
  unreachable

bounds.ok:
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %87, i64 0, i32 2
  %92 = load i8*, i8** %91, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %93 = bitcast i8* %92 to i32*
  %94 = getelementptr inbounds i32, i32* %93, i64 0
  %95 = load i32, i32* %94, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %96 = call i8* @nish_str_from_i32(i32 %95)
  %97 = call i8* @nish_str_concat(i8* %86, i8* %96)
  %98 = call i8* @nish_str_concat(i8* %97, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %99 = load %struct.nish_array*, %struct.nish_array** %g.addr, align 8
  %100 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %99, i64 0, i32 0
  %101 = load i64, i64* %100, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %102 = icmp ult i64 1, %101
  br i1 %102, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 1, i64 %101)
  unreachable

bounds.ok.1:
  %103 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %99, i64 0, i32 2
  %104 = load i8*, i8** %103, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %105 = bitcast i8* %104 to i32*
  %106 = getelementptr inbounds i32, i32* %105, i64 1
  %107 = load i32, i32* %106, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %108 = call i8* @nish_str_from_i32(i32 %107)
  %109 = call i8* @nish_str_concat(i8* %98, i8* %108)
  %110 = call i8* @nish_str_concat(i8* %109, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %111 = load %struct.nish_array*, %struct.nish_array** %g.addr, align 8
  %112 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %111, i64 0, i32 0
  %113 = load i64, i64* %112, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %114 = icmp ult i64 2, %113
  br i1 %114, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 2, i64 %113)
  unreachable

bounds.ok.2:
  %115 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %111, i64 0, i32 2
  %116 = load i8*, i8** %115, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %117 = bitcast i8* %116 to i32*
  %118 = getelementptr inbounds i32, i32* %117, i64 2
  %119 = load i32, i32* %118, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %120 = call i8* @nish_str_from_i32(i32 %119)
  %121 = call i8* @nish_str_concat(i8* %110, i8* %120)
  %122 = call i8* @nish_str_concat(i8* %121, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %123 = load %struct.nish_array*, %struct.nish_array** %g.addr, align 8
  %124 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %123, i64 0, i32 0
  %125 = load i64, i64* %124, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %126 = icmp ult i64 3, %125
  br i1 %126, label %bounds.ok.3, label %bounds.fail.3

bounds.fail.3:
  call void @nish_panic_index(i64 3, i64 %125)
  unreachable

bounds.ok.3:
  %127 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %123, i64 0, i32 2
  %128 = load i8*, i8** %127, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %129 = bitcast i8* %128 to i32*
  %130 = getelementptr inbounds i32, i32* %129, i64 3
  %131 = load i32, i32* %130, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %132 = call i8* @nish_str_from_i32(i32 %131)
  %133 = call i8* @nish_str_concat(i8* %122, i8* %132)
  call void @nish_print(i8* %133)
  %134 = call %struct.nish_array* @words(i32 2)
  store %struct.nish_array* %134, %struct.nish_array** %w.addr, align 8
  %135 = load %struct.nish_array*, %struct.nish_array** %w.addr, align 8
  %136 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %135, i64 0, i32 2
  %137 = load i8*, i8** %136, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %138 = bitcast i8* %137 to i8**
  %139 = getelementptr inbounds i8*, i8** %138, i64 0
  %140 = load i8*, i8** %139, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  store i8* %140, i8** %w0.addr, align 8
  %141 = load %struct.nish_array*, %struct.nish_array** %w.addr, align 8
  %142 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %141, i64 0, i32 2
  %143 = load i8*, i8** %142, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %144 = bitcast i8* %143 to i8**
  %145 = getelementptr inbounds i8*, i8** %144, i64 1
  %146 = load i8*, i8** %145, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  store i8* %146, i8** %w1.addr, align 8
  %147 = load i8*, i8** %w0.addr, align 8
  %148 = icmp ne i8* %147, null
  %149 = select i1 %148, i8* %147, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*)
  %150 = load i8*, i8** %w1.addr, align 8
  %151 = icmp ne i8* %150, null
  %152 = select i1 %151, i8* %150, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*)
  %153 = call i8* @nish_str_concat(i8* %149, i8* %152)
  call void @nish_print(i8* %153)
  %154 = call i32 @closes(i32 3)
  %155 = call i8* @nish_str_from_i32(i32 %154)
  call void @nish_print(i8* %155)
  %156 = call %struct.nish_array* @assignsBound(i32 4)
  store %struct.nish_array* %156, %struct.nish_array** %b.addr, align 8
  %157 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %158 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %157, i64 0, i32 0
  %159 = load i64, i64* %158, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %160 = icmp ult i64 0, %159
  br i1 %160, label %bounds.ok.4, label %bounds.fail.4

bounds.fail.4:
  call void @nish_panic_index(i64 0, i64 %159)
  unreachable

bounds.ok.4:
  %161 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %157, i64 0, i32 2
  %162 = load i8*, i8** %161, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %163 = bitcast i8* %162 to i32*
  %164 = getelementptr inbounds i32, i32* %163, i64 0
  %165 = load i32, i32* %164, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %166 = call i8* @nish_str_from_i32(i32 %165)
  %167 = call i8* @nish_str_concat(i8* %166, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %168 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %169 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %168, i64 0, i32 0
  %170 = load i64, i64* %169, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %171 = icmp ult i64 1, %170
  br i1 %171, label %bounds.ok.5, label %bounds.fail.5

bounds.fail.5:
  call void @nish_panic_index(i64 1, i64 %170)
  unreachable

bounds.ok.5:
  %172 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %168, i64 0, i32 2
  %173 = load i8*, i8** %172, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %174 = bitcast i8* %173 to i32*
  %175 = getelementptr inbounds i32, i32* %174, i64 1
  %176 = load i32, i32* %175, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %177 = call i8* @nish_str_from_i32(i32 %176)
  %178 = call i8* @nish_str_concat(i8* %167, i8* %177)
  %179 = call i8* @nish_str_concat(i8* %178, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %180 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %181 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %180, i64 0, i32 0
  %182 = load i64, i64* %181, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %183 = icmp ult i64 2, %182
  br i1 %183, label %bounds.ok.6, label %bounds.fail.6

bounds.fail.6:
  call void @nish_panic_index(i64 2, i64 %182)
  unreachable

bounds.ok.6:
  %184 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %180, i64 0, i32 2
  %185 = load i8*, i8** %184, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %186 = bitcast i8* %185 to i32*
  %187 = getelementptr inbounds i32, i32* %186, i64 2
  %188 = load i32, i32* %187, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %189 = call i8* @nish_str_from_i32(i32 %188)
  %190 = call i8* @nish_str_concat(i8* %179, i8* %189)
  %191 = call i8* @nish_str_concat(i8* %190, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %192 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %193 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %192, i64 0, i32 0
  %194 = load i64, i64* %193, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %195 = icmp ult i64 3, %194
  br i1 %195, label %bounds.ok.7, label %bounds.fail.7

bounds.fail.7:
  call void @nish_panic_index(i64 3, i64 %194)
  unreachable

bounds.ok.7:
  %196 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %192, i64 0, i32 2
  %197 = load i8*, i8** %196, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %198 = bitcast i8* %197 to i32*
  %199 = getelementptr inbounds i32, i32* %198, i64 3
  %200 = load i32, i32* %199, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %201 = call i8* @nish_str_from_i32(i32 %200)
  %202 = call i8* @nish_str_concat(i8* %191, i8* %201)
  call void @nish_print(i8* %202)
  %203 = call %struct.nish_array* @startsAtOne(i32 3)
  store %struct.nish_array* %203, %struct.nish_array** %o.addr, align 8
  %204 = load %struct.nish_array*, %struct.nish_array** %o.addr, align 8
  %205 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %204, i64 0, i32 2
  %206 = load i8*, i8** %205, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %207 = bitcast i8* %206 to i32*
  %208 = getelementptr inbounds i32, i32* %207, i64 0
  %209 = load i32, i32* %208, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %210 = call i8* @nish_str_from_i32(i32 %209)
  %211 = call i8* @nish_str_concat(i8* %210, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %212 = load %struct.nish_array*, %struct.nish_array** %o.addr, align 8
  %213 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %212, i64 0, i32 2
  %214 = load i8*, i8** %213, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %215 = bitcast i8* %214 to i32*
  %216 = getelementptr inbounds i32, i32* %215, i64 1
  %217 = load i32, i32* %216, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %218 = call i8* @nish_str_from_i32(i32 %217)
  %219 = call i8* @nish_str_concat(i8* %211, i8* %218)
  %220 = call i8* @nish_str_concat(i8* %219, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %221 = load %struct.nish_array*, %struct.nish_array** %o.addr, align 8
  %222 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %221, i64 0, i32 2
  %223 = load i8*, i8** %222, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %224 = bitcast i8* %223 to i32*
  %225 = getelementptr inbounds i32, i32* %224, i64 2
  %226 = load i32, i32* %225, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %227 = call i8* @nish_str_from_i32(i32 %226)
  %228 = call i8* @nish_str_concat(i8* %220, i8* %227)
  call void @nish_print(i8* %228)
  %229 = call %struct.nish_array* @twoStatements(i32 3)
  store %struct.nish_array* %229, %struct.nish_array** %d.addr, align 8
  %230 = load %struct.nish_array*, %struct.nish_array** %d.addr, align 8
  %231 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %230, i64 0, i32 2
  %232 = load i8*, i8** %231, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %233 = bitcast i8* %232 to i32*
  %234 = getelementptr inbounds i32, i32* %233, i64 0
  %235 = load i32, i32* %234, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %236 = call i8* @nish_str_from_i32(i32 %235)
  %237 = call i8* @nish_str_concat(i8* %236, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %238 = load %struct.nish_array*, %struct.nish_array** %d.addr, align 8
  %239 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %238, i64 0, i32 2
  %240 = load i8*, i8** %239, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %241 = bitcast i8* %240 to i32*
  %242 = getelementptr inbounds i32, i32* %241, i64 1
  %243 = load i32, i32* %242, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %244 = call i8* @nish_str_from_i32(i32 %243)
  %245 = call i8* @nish_str_concat(i8* %237, i8* %244)
  %246 = call i8* @nish_str_concat(i8* %245, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %247 = load %struct.nish_array*, %struct.nish_array** %d.addr, align 8
  %248 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %247, i64 0, i32 2
  %249 = load i8*, i8** %248, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %250 = bitcast i8* %249 to i32*
  %251 = getelementptr inbounds i32, i32* %250, i64 2
  %252 = load i32, i32* %251, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %253 = call i8* @nish_str_from_i32(i32 %252)
  %254 = call i8* @nish_str_concat(i8* %246, i8* %253)
  call void @nish_print(i8* %254)
  %255 = call %struct.nish_array* @statementBetween(i32 2)
  store %struct.nish_array* %255, %struct.nish_array** %sb.addr, align 8
  %256 = load %struct.nish_array*, %struct.nish_array** %sb.addr, align 8
  %257 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %256, i64 0, i32 2
  %258 = load i8*, i8** %257, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %259 = bitcast i8* %258 to i32*
  %260 = getelementptr inbounds i32, i32* %259, i64 0
  %261 = load i32, i32* %260, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %262 = call i8* @nish_str_from_i32(i32 %261)
  %263 = call i8* @nish_str_concat(i8* %262, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %264 = load %struct.nish_array*, %struct.nish_array** %sb.addr, align 8
  %265 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %264, i64 0, i32 2
  %266 = load i8*, i8** %265, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %267 = bitcast i8* %266 to i32*
  %268 = getelementptr inbounds i32, i32* %267, i64 1
  %269 = load i32, i32* %268, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %270 = call i8* @nish_str_from_i32(i32 %269)
  %271 = call i8* @nish_str_concat(i8* %263, i8* %270)
  call void @nish_print(i8* %271)
  %272 = call %struct.nish_array* @otherBound(i32 3, i32 2)
  store %struct.nish_array* %272, %struct.nish_array** %ob.addr, align 8
  %273 = load %struct.nish_array*, %struct.nish_array** %ob.addr, align 8
  %274 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %273, i64 0, i32 2
  %275 = load i8*, i8** %274, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %276 = bitcast i8* %275 to i32*
  %277 = getelementptr inbounds i32, i32* %276, i64 0
  %278 = load i32, i32* %277, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %279 = call i8* @nish_str_from_i32(i32 %278)
  %280 = call i8* @nish_str_concat(i8* %279, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %281 = load %struct.nish_array*, %struct.nish_array** %ob.addr, align 8
  %282 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %281, i64 0, i32 2
  %283 = load i8*, i8** %282, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %284 = bitcast i8* %283 to i32*
  %285 = getelementptr inbounds i32, i32* %284, i64 1
  %286 = load i32, i32* %285, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %287 = call i8* @nish_str_from_i32(i32 %286)
  %288 = call i8* @nish_str_concat(i8* %280, i8* %287)
  %289 = call i8* @nish_str_concat(i8* %288, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %290 = load %struct.nish_array*, %struct.nish_array** %ob.addr, align 8
  %291 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %290, i64 0, i32 2
  %292 = load i8*, i8** %291, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %293 = bitcast i8* %292 to i32*
  %294 = getelementptr inbounds i32, i32* %293, i64 2
  %295 = load i32, i32* %294, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %296 = call i8* @nish_str_from_i32(i32 %295)
  %297 = call i8* @nish_str_concat(i8* %289, i8* %296)
  call void @nish_print(i8* %297)
  %298 = call %struct.nish_array* @atMostBound(i32 3)
  store %struct.nish_array* %298, %struct.nish_array** %ab.addr, align 8
  %299 = load %struct.nish_array*, %struct.nish_array** %ab.addr, align 8
  %300 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %299, i64 0, i32 2
  %301 = load i8*, i8** %300, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %302 = bitcast i8* %301 to i32*
  %303 = getelementptr inbounds i32, i32* %302, i64 0
  %304 = load i32, i32* %303, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %305 = call i8* @nish_str_from_i32(i32 %304)
  %306 = call i8* @nish_str_concat(i8* %305, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %307 = load %struct.nish_array*, %struct.nish_array** %ab.addr, align 8
  %308 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %307, i64 0, i32 2
  %309 = load i8*, i8** %308, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %310 = bitcast i8* %309 to i32*
  %311 = getelementptr inbounds i32, i32* %310, i64 1
  %312 = load i32, i32* %311, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %313 = call i8* @nish_str_from_i32(i32 %312)
  %314 = call i8* @nish_str_concat(i8* %306, i8* %313)
  %315 = call i8* @nish_str_concat(i8* %314, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %316 = load %struct.nish_array*, %struct.nish_array** %ab.addr, align 8
  %317 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %316, i64 0, i32 2
  %318 = load i8*, i8** %317, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %319 = bitcast i8* %318 to i32*
  %320 = getelementptr inbounds i32, i32* %319, i64 2
  %321 = load i32, i32* %320, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %322 = call i8* @nish_str_from_i32(i32 %321)
  %323 = call i8* @nish_str_concat(i8* %315, i8* %322)
  call void @nish_print(i8* %323)
  %324 = call %struct.nish_array* @compoundStore(i32 3)
  store %struct.nish_array* %324, %struct.nish_array** %cs.addr, align 8
  %325 = load %struct.nish_array*, %struct.nish_array** %cs.addr, align 8
  %326 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %325, i64 0, i32 2
  %327 = load i8*, i8** %326, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %328 = bitcast i8* %327 to i32*
  %329 = getelementptr inbounds i32, i32* %328, i64 0
  %330 = load i32, i32* %329, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %331 = call i8* @nish_str_from_i32(i32 %330)
  %332 = call i8* @nish_str_concat(i8* %331, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %333 = load %struct.nish_array*, %struct.nish_array** %cs.addr, align 8
  %334 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %333, i64 0, i32 2
  %335 = load i8*, i8** %334, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %336 = bitcast i8* %335 to i32*
  %337 = getelementptr inbounds i32, i32* %336, i64 1
  %338 = load i32, i32* %337, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %339 = call i8* @nish_str_from_i32(i32 %338)
  %340 = call i8* @nish_str_concat(i8* %332, i8* %339)
  %341 = call i8* @nish_str_concat(i8* %340, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %342 = load %struct.nish_array*, %struct.nish_array** %cs.addr, align 8
  %343 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %342, i64 0, i32 2
  %344 = load i8*, i8** %343, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %345 = bitcast i8* %344 to i32*
  %346 = getelementptr inbounds i32, i32* %345, i64 2
  %347 = load i32, i32* %346, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %348 = call i8* @nish_str_from_i32(i32 %347)
  %349 = call i8* @nish_str_concat(i8* %341, i8* %348)
  call void @nish_print(i8* %349)
  %350 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 3, i64* %350, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %351 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 3, i64* %351, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %352 = bitcast [3 x i32]* %arr.data to i8*
  %353 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %352, i8** %353, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %354 = bitcast i8* %352 to i32*
  %355 = getelementptr inbounds i32, i32* %354, i64 0
  store i32 0, i32* %355, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %356 = getelementptr inbounds i32, i32* %354, i64 1
  store i32 0, i32* %356, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %357 = getelementptr inbounds i32, i32* %354, i64 2
  store i32 0, i32* %357, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %358 = call %struct.nish_array* @otherArray(i32 3, %struct.nish_array* %arr.hdr)
  store %struct.nish_array* %358, %struct.nish_array** %oa.addr, align 8
  %359 = load %struct.nish_array*, %struct.nish_array** %oa.addr, align 8
  %360 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %359, i64 0, i32 2
  %361 = load i8*, i8** %360, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %362 = bitcast i8* %361 to i32*
  %363 = getelementptr inbounds i32, i32* %362, i64 0
  %364 = load i32, i32* %363, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %365 = call i8* @nish_str_from_i32(i32 %364)
  %366 = call i8* @nish_str_concat(i8* %365, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %367 = load %struct.nish_array*, %struct.nish_array** %oa.addr, align 8
  %368 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %367, i64 0, i32 2
  %369 = load i8*, i8** %368, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %370 = bitcast i8* %369 to i32*
  %371 = getelementptr inbounds i32, i32* %370, i64 1
  %372 = load i32, i32* %371, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %373 = call i8* @nish_str_from_i32(i32 %372)
  %374 = call i8* @nish_str_concat(i8* %366, i8* %373)
  %375 = call i8* @nish_str_concat(i8* %374, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %376 = load %struct.nish_array*, %struct.nish_array** %oa.addr, align 8
  %377 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %376, i64 0, i32 2
  %378 = load i8*, i8** %377, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %379 = bitcast i8* %378 to i32*
  %380 = getelementptr inbounds i32, i32* %379, i64 2
  %381 = load i32, i32* %380, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %382 = call i8* @nish_str_from_i32(i32 %381)
  %383 = call i8* @nish_str_concat(i8* %375, i8* %382)
  call void @nish_print(i8* %383)
  %384 = call %struct.nish_array* @fixedSlot(i32 3)
  store %struct.nish_array* %384, %struct.nish_array** %fs.addr, align 8
  %385 = load %struct.nish_array*, %struct.nish_array** %fs.addr, align 8
  %386 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %385, i64 0, i32 2
  %387 = load i8*, i8** %386, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %388 = bitcast i8* %387 to i32*
  %389 = getelementptr inbounds i32, i32* %388, i64 0
  %390 = load i32, i32* %389, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %391 = call i8* @nish_str_from_i32(i32 %390)
  %392 = call i8* @nish_str_concat(i8* %391, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %393 = load %struct.nish_array*, %struct.nish_array** %fs.addr, align 8
  %394 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %393, i64 0, i32 2
  %395 = load i8*, i8** %394, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %396 = bitcast i8* %395 to i32*
  %397 = getelementptr inbounds i32, i32* %396, i64 1
  %398 = load i32, i32* %397, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %399 = call i8* @nish_str_from_i32(i32 %398)
  %400 = call i8* @nish_str_concat(i8* %392, i8* %399)
  %401 = call i8* @nish_str_concat(i8* %400, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %402 = load %struct.nish_array*, %struct.nish_array** %fs.addr, align 8
  %403 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %402, i64 0, i32 2
  %404 = load i8*, i8** %403, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %405 = bitcast i8* %404 to i32*
  %406 = getelementptr inbounds i32, i32* %405, i64 2
  %407 = load i32, i32* %406, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %408 = call i8* @nish_str_from_i32(i32 %407)
  %409 = call i8* @nish_str_concat(i8* %401, i8* %408)
  call void @nish_print(i8* %409)
  %410 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 1, i64* %410, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %411 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 1, i64* %411, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %412 = bitcast [1 x i32]* %arr.data.1 to i8*
  %413 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %412, i8** %413, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %414 = bitcast i8* %412 to i32*
  %415 = getelementptr inbounds i32, i32* %414, i64 0
  store i32 0, i32* %415, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %416 = call %struct.nish_array* @otherLength(i32 3, %struct.nish_array* %arr.hdr.1)
  store %struct.nish_array* %416, %struct.nish_array** %ol.addr, align 8
  %417 = load %struct.nish_array*, %struct.nish_array** %ol.addr, align 8
  %418 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %417, i64 0, i32 2
  %419 = load i8*, i8** %418, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %420 = bitcast i8* %419 to i32*
  %421 = getelementptr inbounds i32, i32* %420, i64 0
  %422 = load i32, i32* %421, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %423 = call i8* @nish_str_from_i32(i32 %422)
  %424 = call i8* @nish_str_concat(i8* %423, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %425 = load %struct.nish_array*, %struct.nish_array** %ol.addr, align 8
  %426 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %425, i64 0, i32 2
  %427 = load i8*, i8** %426, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %428 = bitcast i8* %427 to i32*
  %429 = getelementptr inbounds i32, i32* %428, i64 1
  %430 = load i32, i32* %429, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %431 = call i8* @nish_str_from_i32(i32 %430)
  %432 = call i8* @nish_str_concat(i8* %424, i8* %431)
  %433 = call i8* @nish_str_concat(i8* %432, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %434 = load %struct.nish_array*, %struct.nish_array** %ol.addr, align 8
  %435 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %434, i64 0, i32 2
  %436 = load i8*, i8** %435, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %437 = bitcast i8* %436 to i32*
  %438 = getelementptr inbounds i32, i32* %437, i64 2
  %439 = load i32, i32* %438, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %440 = call i8* @nish_str_from_i32(i32 %439)
  %441 = call i8* @nish_str_concat(i8* %433, i8* %440)
  call void @nish_print(i8* %441)
  %442 = call %struct.nish_array* @neverRuns(i32 3)
  store %struct.nish_array* %442, %struct.nish_array** %nr.addr, align 8
  %443 = load %struct.nish_array*, %struct.nish_array** %nr.addr, align 8
  %444 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %443, i64 0, i32 2
  %445 = load i8*, i8** %444, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %446 = bitcast i8* %445 to i32*
  %447 = getelementptr inbounds i32, i32* %446, i64 0
  %448 = load i32, i32* %447, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %449 = call i8* @nish_str_from_i32(i32 %448)
  %450 = call i8* @nish_str_concat(i8* %449, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %451 = load %struct.nish_array*, %struct.nish_array** %nr.addr, align 8
  %452 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %451, i64 0, i32 2
  %453 = load i8*, i8** %452, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %454 = bitcast i8* %453 to i32*
  %455 = getelementptr inbounds i32, i32* %454, i64 1
  %456 = load i32, i32* %455, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %457 = call i8* @nish_str_from_i32(i32 %456)
  %458 = call i8* @nish_str_concat(i8* %450, i8* %457)
  %459 = call i8* @nish_str_concat(i8* %458, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %460 = load %struct.nish_array*, %struct.nish_array** %nr.addr, align 8
  %461 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %460, i64 0, i32 2
  %462 = load i8*, i8** %461, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %463 = bitcast i8* %462 to i32*
  %464 = getelementptr inbounds i32, i32* %463, i64 2
  %465 = load i32, i32* %464, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %466 = call i8* @nish_str_from_i32(i32 %465)
  %467 = call i8* @nish_str_concat(i8* %459, i8* %466)
  call void @nish_print(i8* %467)
  %468 = call %struct.nish_array* @otherCounter(i32 3, i32 3)
  store %struct.nish_array* %468, %struct.nish_array** %oc.addr, align 8
  %469 = load %struct.nish_array*, %struct.nish_array** %oc.addr, align 8
  %470 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %469, i64 0, i32 2
  %471 = load i8*, i8** %470, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %472 = bitcast i8* %471 to i32*
  %473 = getelementptr inbounds i32, i32* %472, i64 0
  %474 = load i32, i32* %473, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %475 = call i8* @nish_str_from_i32(i32 %474)
  %476 = call i8* @nish_str_concat(i8* %475, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %477 = load %struct.nish_array*, %struct.nish_array** %oc.addr, align 8
  %478 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %477, i64 0, i32 2
  %479 = load i8*, i8** %478, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %480 = bitcast i8* %479 to i32*
  %481 = getelementptr inbounds i32, i32* %480, i64 1
  %482 = load i32, i32* %481, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %483 = call i8* @nish_str_from_i32(i32 %482)
  %484 = call i8* @nish_str_concat(i8* %476, i8* %483)
  %485 = call i8* @nish_str_concat(i8* %484, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %486 = load %struct.nish_array*, %struct.nish_array** %oc.addr, align 8
  %487 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %486, i64 0, i32 2
  %488 = load i8*, i8** %487, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %489 = bitcast i8* %488 to i32*
  %490 = getelementptr inbounds i32, i32* %489, i64 2
  %491 = load i32, i32* %490, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %492 = call i8* @nish_str_from_i32(i32 %491)
  %493 = call i8* @nish_str_concat(i8* %485, i8* %492)
  call void @nish_print(i8* %493)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal noundef i32 @closes$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %a, i32 noundef %n) #1 {
entry:
  %0 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %n, i32 1)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  %3 = sext i32 %1 to i64
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %6 = icmp ult i64 %3, %5
  br i1 %6, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %3, i64 %5)
  unreachable

bounds.ok:
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = bitcast i8* %8 to i32*
  %10 = getelementptr inbounds i32, i32* %9, i64 %3
  %11 = load i32, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %12 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %11, i32 1)
  %13 = extractvalue { i32, i1 } %12, 0
  %14 = extractvalue { i32, i1 } %12, 1
  br i1 %14, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  ret i32 %13

ovf.fail:
  %ovf.op = phi i32 [ 1, %entry ], [ 0, %bounds.ok ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal noundef i32 @$ref.0.fr0.i32.0({ i32, [2 x i64] } %$env) #1 {
entry:
  %$t = extractvalue { i32, [2 x i64] } %$env, 0
  %0 = extractvalue { i32, [2 x i64] } %$env, 1, 0
  %1 = inttoptr i64 %0 to %struct.nish_array*
  %2 = extractvalue { i32, [2 x i64] } %$env, 1, 1
  %3 = trunc i64 %2 to i32
  %4 = call i32 @closes$arrow0(%struct.nish_array* %1, i32 %3)
  ret i32 %4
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
!10 = !{!9, !8, i64 16}
!11 = !{!"element i32", !6, i64 0}
!12 = !{!11, !11, i64 0}
!13 = !{!9, !7, i64 0}
!14 = !{!9, !7, i64 8}
!15 = !{!"element ptr", !6, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{i32 8, !"cf-protection-branch", i32 1}
!18 = !{i32 8, !"cf-protection-return", i32 1}
!19 = !{i32 8, !"branch-target-enforcement", i32 1}
!20 = !{i32 8, !"sign-return-address", i32 1}
!21 = !{i32 4, !"probe-stack", !"inline-asm"}
