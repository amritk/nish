%struct.nish_result.i32.i32 = type { i1, i32, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ok \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"127.0.0.1\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"!\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"send \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"b \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"c \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"array length out of range\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"200 back \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c" in one call \00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"empty \00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"cut \00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"nothing sent \00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"zero \00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"clamped \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #2
declare noundef i32 @nish_net_address(%struct.nish_array* noundef nonnull align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture, i32 noundef) #2
declare noundef i32 @nish_net_local_port(i32 noundef) #2
declare noundef i32 @nish_net_close(i32 noundef) #0
declare noundef i32 @nish_udp_bind(i8* noundef nonnull readonly align 8 nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish_udp_send_to(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture readonly, i64 noundef, i64 noundef, %struct.nish_array* noundef nonnull align 8 nocapture readonly, i32 noundef, i32 noundef) #0
declare noundef i32 @nish_udp_recv_from(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef, i64 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, %struct.nish_array* noundef nonnull align 8 nocapture) #0
declare noundef i32 @nish_udp_send_batch(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture readonly, %struct.nish_array* noundef nonnull align 8 nocapture readonly, %struct.nish_array* noundef nonnull align 8 nocapture readonly, %struct.nish_array* noundef nonnull align 8 nocapture readonly, %struct.nish_array* noundef nonnull align 8 nocapture readonly, %struct.nish_array* noundef nonnull align 8 nocapture readonly, i32 noundef) #0
declare noundef i32 @nish_udp_recv_batch(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, i32 noundef, i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, %struct.nish_array* noundef nonnull align 8 nocapture) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_panic_index(i64 noundef, i64 noundef) #3
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #3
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

define internal noundef nonnull align 8 i8* @show({ i1, i32, i32 } %r) #0 {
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
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  %9 = load i32, i32* %8, align 4
  %10 = call i8* @nish_str_from_i32(i32 %9)
  %11 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*), i8* %10)
  ret i8* %11

if.end:
  %12 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  %13 = load i32, i32* %12, align 4
  %14 = call i8* @nish_str_from_i32(i32 %13)
  %15 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* %14)
  ret i8* %15
}

define internal noundef i32 @receive(i32 noundef %fd, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %buf, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %from, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %meta) #0 {
entry:
  %n.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %buf, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = sext i32 %2 to i64
  %4 = call i32 @nish_udp_recv_from(i32 %fd, %struct.nish_array* %buf, i64 0, i64 %3, %struct.nish_array* %from, %struct.nish_array* %meta)
  store i32 %4, i32* %n.addr, align 4
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %buf, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %while.cond

while.cond:
  %7 = load i32, i32* %n.addr, align 4
  %8 = icmp eq i32 %7, -11
  br i1 %8, label %while.body, label %while.end

while.body:
  %9 = trunc i64 %6 to i32
  %10 = sext i32 %9 to i64
  %11 = call i32 @nish_udp_recv_from(i32 %fd, %struct.nish_array* %buf, i64 0, i64 %10, %struct.nish_array* %from, %struct.nish_array* %meta)
  store i32 %11, i32* %n.addr, align 4
  br label %while.cond

while.end:
  %12 = load i32, i32* %n.addr, align 4
  ret i32 %12
}

define internal noundef i32 @portOf(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %from, i32 noundef %at) #0 {
entry:
  %0 = icmp slt i32 %at, 0
  br i1 %0, label %lor.end, label %lor.rhs

lor.rhs:
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %from, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = trunc i64 %2 to i32
  %4 = sub nsw i32 %3, 18
  %5 = icmp sgt i32 %at, %4
  br label %lor.end

lor.end:
  %6 = phi i1 [ true, %entry ], [ %5, %lor.rhs ]
  br i1 %6, label %if.then, label %if.end

if.then:
  ret i32 -1

if.end:
  %7 = add nsw i32 %at, 16
  %8 = sext i32 %7 to i64
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %from, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %11 = icmp ult i64 %8, %10
  br i1 %11, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %8, i64 %10)
  unreachable

bounds.ok:
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %from, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %14 = bitcast i8* %13 to i8*
  %15 = getelementptr inbounds i8, i8* %14, i64 %8
  %16 = load i8, i8* %15, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %17 = zext i8 %16 to i32
  %18 = shl i32 %17, 8
  %19 = add nsw i32 %at, 17
  %20 = sext i32 %19 to i64
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %from, i64 0, i32 0
  %22 = load i64, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %23 = icmp ult i64 %20, %22
  br i1 %23, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %20, i64 %22)
  unreachable

bounds.ok.1:
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %from, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %26 = bitcast i8* %25 to i8*
  %27 = getelementptr inbounds i8, i8* %26, i64 %20
  %28 = load i8, i8* %27, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %29 = zext i8 %28 to i32
  %30 = or i32 %18, %29
  ret i32 %30
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @twoAddresses(i32 noundef %first, i32 noundef %second) #0 {
entry:
  %one.addr = alloca %struct.nish_array*, align 8
  %two.addr = alloca %struct.nish_array*, align 8
  %both.addr = alloca %struct.nish_array*, align 8
  %0 = sext i32 18 to i64
  %1 = call i8* @nish_alloc_struct(i64 24)
  %2 = bitcast i8* %1 to %struct.nish_array*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  store i64 %0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 1
  store i64 %0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %5 = call i8* @nish_alloc_struct(i64 %0)
  call void @llvm.memset.p0i8.i64(i8* align 8 %5, i8 0, i64 %0, i1 false), !alias.scope !4, !noalias !3
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 2
  store i8* %5, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %2, %struct.nish_array** %one.addr, align 8
  %7 = sext i32 18 to i64
  %8 = call i8* @nish_alloc_struct(i64 24)
  %9 = bitcast i8* %8 to %struct.nish_array*
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  store i64 %7, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 1
  store i64 %7, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %12 = call i8* @nish_alloc_struct(i64 %7)
  call void @llvm.memset.p0i8.i64(i8* align 8 %12, i8 0, i64 %7, i1 false), !alias.scope !4, !noalias !3
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  store i8* %12, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %9, %struct.nish_array** %two.addr, align 8
  %14 = load %struct.nish_array*, %struct.nish_array** %one.addr, align 8
  %15 = call i32 @nish_net_address(%struct.nish_array* %14, i8* bitcast ({ i64, [10 x i8] }* @.str.2 to i8*), i32 %first)
  %16 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %17 = call i32 @nish_net_address(%struct.nish_array* %16, i8* bitcast ({ i64, [10 x i8] }* @.str.2 to i8*), i32 %second)
  %18 = call i8* @nish_alloc_struct(i64 24)
  %19 = bitcast i8* %18 to %struct.nish_array*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  store i64 36, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  store i64 36, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %22 = call i8* @nish_alloc_struct(i64 36)
  call void @llvm.memset.p0i8.i64(i8* align 8 %22, i8 0, i64 36, i1 false), !alias.scope !4, !noalias !3
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  store i8* %22, i8** %23, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %19, %struct.nish_array** %both.addr, align 8
  %24 = load %struct.nish_array*, %struct.nish_array** %both.addr, align 8
  %25 = load %struct.nish_array*, %struct.nish_array** %one.addr, align 8
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 0
  %27 = load i64, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %28 = add i64 0, %27
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 0
  %30 = load i64, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %31 = icmp ule i64 0, %28
  %32 = icmp ule i64 %28, %30
  %33 = and i1 %31, %32
  br i1 %33, label %set.ok, label %set.fail

set.fail:
  call void @nish_panic_slice(i64 0, i64 %28, i64 %30)
  unreachable

set.ok:
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %36 = bitcast i8* %35 to i8*
  %37 = getelementptr inbounds i8, i8* %36, i64 0
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 2
  %39 = load i8*, i8** %38, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %40 = bitcast i8* %39 to i8*
  %41 = getelementptr inbounds i8, i8* %40, i64 0
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %37, i8* %41, i64 %27, i1 false), !alias.scope !4, !noalias !3
  %42 = load %struct.nish_array*, %struct.nish_array** %both.addr, align 8
  %43 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %44 = sext i32 18 to i64
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 0
  %46 = load i64, i64* %45, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %47 = add i64 %44, %46
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 0
  %49 = load i64, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %50 = icmp ule i64 %44, %47
  %51 = icmp ule i64 %47, %49
  %52 = and i1 %50, %51
  br i1 %52, label %set.ok.1, label %set.fail.1

set.fail.1:
  call void @nish_panic_slice(i64 %44, i64 %47, i64 %49)
  unreachable

set.ok.1:
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 2
  %54 = load i8*, i8** %53, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %55 = bitcast i8* %54 to i8*
  %56 = getelementptr inbounds i8, i8* %55, i64 %44
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 2
  %58 = load i8*, i8** %57, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %59 = bitcast i8* %58 to i8*
  %60 = getelementptr inbounds i8, i8* %59, i64 0
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %56, i8* %60, i64 %46, i1 false), !alias.scope !4, !noalias !3
  %61 = load %struct.nish_array*, %struct.nish_array** %both.addr, align 8
  ret %struct.nish_array* %61
}

define internal noundef nonnull align 8 i8* @readBack(i32 noundef %fd, i32 noundef %from, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %data, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %offs, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %lens, i32 noundef %parity) #0 {
entry:
  %buf.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [16 x i8], align 8
  %sender.addr = alloca %struct.nish_array*, align 8
  %meta.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [2 x i32], align 8
  %line.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %want.addr = alloca i32, align 4
  %off.addr = alloca i32, align 4
  %n.addr = alloca i32, align 4
  %intact.addr = alloca i1, align 1
  %j.addr = alloca i32, align 4
  %at.addr = alloca i32, align 4
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 16, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 16, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = bitcast [16 x i8]* %arr.data to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %2, i8 0, i64 16, i1 false), !alias.scope !4, !noalias !3
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %buf.addr, align 8
  %4 = sext i32 18 to i64
  %5 = call i8* @nish_alloc_struct(i64 24)
  %6 = bitcast i8* %5 to %struct.nish_array*
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 0
  store i64 %4, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 1
  store i64 %4, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %9 = call i8* @nish_alloc_struct(i64 %4)
  call void @llvm.memset.p0i8.i64(i8* align 8 %9, i8 0, i64 %4, i1 false), !alias.scope !4, !noalias !3
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 2
  store i8* %9, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %6, %struct.nish_array** %sender.addr, align 8
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 2, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 2, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %13 = bitcast [2 x i32]* %arr.data.1 to i8*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %13, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %15 = bitcast i8* %13 to i32*
  %16 = getelementptr inbounds i32, i32* %15, i64 0
  store i32 0, i32* %16, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %17 = getelementptr inbounds i32, i32* %15, i64 1
  store i32 0, i32* %17, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %meta.addr, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 0, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 0, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* null, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %line.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %21 = load i32, i32* %i.addr, align 4
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %offs, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %24 = trunc i64 %23 to i32
  %25 = icmp slt i32 %21, %24
  br i1 %25, label %land.rhs, label %land.end

land.rhs:
  %26 = load i32, i32* %i.addr, align 4
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lens, i64 0, i32 0
  %28 = load i64, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %29 = trunc i64 %28 to i32
  %30 = icmp slt i32 %26, %29
  br label %land.end

land.end:
  %31 = phi i1 [ false, %for.cond ], [ %30, %land.rhs ]
  br i1 %31, label %for.body, label %for.end

for.body:
  %32 = load i32, i32* %i.addr, align 4
  %33 = srem i32 %32, 2
  %34 = icmp eq i32 %33, %parity
  br i1 %34, label %if.then, label %if.end

if.then:
  %35 = load i32, i32* %i.addr, align 4
  %36 = sext i32 %35 to i64
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lens, i64 0, i32 2
  %38 = load i8*, i8** %37, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %39 = bitcast i8* %38 to i32*
  %40 = getelementptr inbounds i32, i32* %39, i64 %36
  %41 = load i32, i32* %40, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store i32 %41, i32* %want.addr, align 4
  %42 = load i32, i32* %i.addr, align 4
  %43 = sext i32 %42 to i64
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %offs, i64 0, i32 2
  %45 = load i8*, i8** %44, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %46 = bitcast i8* %45 to i32*
  %47 = getelementptr inbounds i32, i32* %46, i64 %43
  %48 = load i32, i32* %47, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store i32 %48, i32* %off.addr, align 4
  %49 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %50 = load %struct.nish_array*, %struct.nish_array** %sender.addr, align 8
  %51 = load %struct.nish_array*, %struct.nish_array** %meta.addr, align 8
  %52 = call i32 @receive(i32 %fd, %struct.nish_array* %49, %struct.nish_array* %50, %struct.nish_array* %51)
  store i32 %52, i32* %n.addr, align 4
  %53 = load i32, i32* %n.addr, align 4
  %54 = load i32, i32* %want.addr, align 4
  %55 = icmp eq i32 %53, %54
  br i1 %55, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %56 = load %struct.nish_array*, %struct.nish_array** %sender.addr, align 8
  %57 = call i32 @portOf(%struct.nish_array* %56, i32 0)
  %58 = icmp eq i32 %57, %from
  br label %land.end.1

land.end.1:
  %59 = phi i1 [ false, %if.then ], [ %58, %land.rhs.1 ]
  store i1 %59, i1* %intact.addr, align 1
  store i32 0, i32* %j.addr, align 4
  %60 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 0
  %62 = load i64, i64* %61, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 2
  %64 = load i8*, i8** %63, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %data, i64 0, i32 0
  %66 = load i64, i64* %65, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %data, i64 0, i32 2
  %68 = load i8*, i8** %67, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.1

for.cond.1:
  %69 = load i1, i1* %intact.addr, align 1
  br i1 %69, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %70 = load i32, i32* %j.addr, align 4
  %71 = load i32, i32* %n.addr, align 4
  %72 = icmp slt i32 %70, %71
  br label %land.end.3

land.end.3:
  %73 = phi i1 [ false, %for.cond.1 ], [ %72, %land.rhs.3 ]
  br i1 %73, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %74 = load i32, i32* %j.addr, align 4
  %75 = trunc i64 %62 to i32
  %76 = icmp slt i32 %74, %75
  br label %land.end.2

land.end.2:
  %77 = phi i1 [ false, %land.end.3 ], [ %76, %land.rhs.2 ]
  br i1 %77, label %for.body.1, label %for.end.1

for.body.1:
  %78 = load i32, i32* %off.addr, align 4
  %79 = load i32, i32* %j.addr, align 4
  %80 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %78, i32 %79)
  %81 = extractvalue { i32, i1 } %80, 0
  %82 = extractvalue { i32, i1 } %80, 1
  br i1 %82, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %81, i32* %at.addr, align 4
  %83 = load i32, i32* %at.addr, align 4
  %84 = icmp sge i32 %83, 0
  br i1 %84, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %85 = load i32, i32* %at.addr, align 4
  %86 = trunc i64 %66 to i32
  %87 = icmp slt i32 %85, %86
  br label %land.end.5

land.end.5:
  %88 = phi i1 [ false, %ovf.ok ], [ %87, %land.rhs.5 ]
  br i1 %88, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %89 = load i32, i32* %j.addr, align 4
  %90 = sext i32 %89 to i64
  %91 = bitcast i8* %64 to i8*
  %92 = getelementptr inbounds i8, i8* %91, i64 %90
  %93 = load i8, i8* %92, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %94 = load i32, i32* %at.addr, align 4
  %95 = sext i32 %94 to i64
  %96 = bitcast i8* %68 to i8*
  %97 = getelementptr inbounds i8, i8* %96, i64 %95
  %98 = load i8, i8* %97, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %99 = icmp eq i8 %93, %98
  br label %land.end.4

land.end.4:
  %100 = phi i1 [ false, %land.end.5 ], [ %99, %land.rhs.4 ]
  store i1 %100, i1* %intact.addr, align 1
  br label %for.inc.1

for.inc.1:
  %101 = load i32, i32* %j.addr, align 4
  %102 = add nsw i32 %101, 1
  store i32 %102, i32* %j.addr, align 4
  br label %for.cond.1

for.end.1:
  %103 = load %struct.nish_array*, %struct.nish_array** %line.addr, align 8
  %104 = load i32, i32* %n.addr, align 4
  %105 = call i8* @nish_str_from_i32(i32 %104)
  %106 = load i1, i1* %intact.addr, align 1
  br i1 %106, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %107 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.3 to i8*), %cond.true ], [ bitcast ({ i64, [2 x i8] }* @.str.4 to i8*), %cond.false ]
  %108 = call i8* @nish_str_concat(i8* %105, i8* %107)
  %109 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %103, i64 0, i32 0
  %110 = load i64, i64* %109, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %111 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %103, i64 0, i32 1
  %112 = load i64, i64* %111, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %113 = icmp eq i64 %110, %112
  br i1 %113, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %103, i64 8)
  br label %push.store

push.store:
  %114 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %103, i64 0, i32 2
  %115 = load i8*, i8** %114, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %116 = bitcast i8* %115 to i8**
  %117 = getelementptr inbounds i8*, i8** %116, i64 %110
  store i8* %108, i8** %117, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %118 = add i64 %110, 1
  store i64 %118, i64* %109, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %119 = trunc i64 %118 to i32
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %120 = load i32, i32* %i.addr, align 4
  %121 = add nsw i32 %120, 1
  store i32 %121, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %122 = load %struct.nish_array*, %struct.nish_array** %line.addr, align 8
  %123 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %122, i64 0, i32 0
  %124 = load i64, i64* %123, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %125 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*) to i64*
  %126 = load i64, i64* %125, align 8
  %127 = sub i64 %124, 1
  %128 = mul i64 %126, %127
  %129 = icmp eq i64 %124, 0
  %130 = select i1 %129, i64 0, i64 %128
  store i64 %130, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %131 = load i64, i64* %join.at, align 8
  %132 = icmp ult i64 %131, %124
  br i1 %132, label %join.sum.body, label %join.copy

join.sum.body:
  %133 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %122, i64 0, i32 2
  %134 = load i8*, i8** %133, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %135 = bitcast i8* %134 to i8**
  %136 = getelementptr inbounds i8*, i8** %135, i64 %131
  %137 = load i8*, i8** %136, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %138 = load i64, i64* %join.total, align 8
  %139 = bitcast i8* %137 to i64*
  %140 = load i64, i64* %139, align 8
  %141 = add i64 %138, %140
  store i64 %141, i64* %join.total, align 8
  %142 = add i64 %131, 1
  store i64 %142, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %143 = load i64, i64* %join.total, align 8
  %144 = icmp ugt i64 %143, 2147483647
  %145 = add i64 %143, 9
  %146 = select i1 %144, i64 4611686018427387904, i64 %145
  %147 = call i8* @nish_alloc_struct(i64 %146)
  %148 = bitcast i8* %147 to i64*
  store i64 %143, i64* %148, align 8
  %149 = getelementptr inbounds i8, i8* %147, i64 8
  store i8* %149, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %150 = load i64, i64* %join.at, align 8
  %151 = icmp ult i64 %150, %124
  br i1 %151, label %join.part, label %join.end

join.part:
  %152 = load i8*, i8** %join.p, align 8
  %153 = icmp eq i64 %150, 0
  %154 = select i1 %153, i64 0, i64 %126
  %155 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %152, i8* %155, i64 %154, i1 false)
  %156 = getelementptr inbounds i8, i8* %152, i64 %154
  %157 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %122, i64 0, i32 2
  %158 = load i8*, i8** %157, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %159 = bitcast i8* %158 to i8**
  %160 = getelementptr inbounds i8*, i8** %159, i64 %150
  %161 = load i8*, i8** %160, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %162 = bitcast i8* %161 to i64*
  %163 = load i64, i64* %162, align 8
  %164 = getelementptr inbounds i8, i8* %161, i64 8
  %165 = icmp eq i64 %163, 1
  br i1 %165, label %join.byte, label %join.bulk

join.byte:
  %166 = load i8, i8* %164, align 1
  store i8 %166, i8* %156, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %156, i8* %164, i64 %163, i1 false)
  br label %join.next

join.next:
  %167 = getelementptr inbounds i8, i8* %156, i64 %163
  store i8* %167, i8** %join.p, align 8
  %168 = add i64 %150, 1
  store i64 %168, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %169 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %169, align 1
  ret i8* %147

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @nish_main() #0 {
entry:
  %a.addr = alloca i32, align 4
  %b.addr = alloca i32, align 4
  %c.addr = alloca i32, align 4
  %addrs.addr = alloca %struct.nish_array*, align 8
  %data.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [22 x i8], align 8
  %i.addr = alloca i32, align 4
  %offs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [6 x i32], align 8
  %lens.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [6 x i32], align 8
  %to.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [6 x i32], align 8
  %segs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [6 x i32], align 8
  %one.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [9 x i8], align 8
  %toB.addr = alloca %struct.nish_array*, align 8
  %i.addr.1 = alloca i32, align 4
  %stride.addr = alloca i32, align 4
  %many.addr = alloca %struct.nish_array*, align 8
  %got.addr = alloca %struct.nish_array*, align 8
  %from.addr = alloca %struct.nish_array*, align 8
  %seen.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [200 x i1], align 8
  %total.addr = alloca i32, align 4
  %calls.addr = alloca i32, align 4
  %intact.addr = alloca i1, align 1
  %r.addr = alloca %struct.nish_result.i32.i32*, align 8
  %k.addr = alloca i32, align 4
  %i.addr.2 = alloca i32, align 4
  %sender.addr = alloca i32, align 4
  %ten.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [10 x i8], align 8
  %cut.addr = alloca %struct.nish_result.i32.i32*, align 8
  %two.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.8 = alloca %struct.nish_array, align 8
  %arr.data.8 = alloca [2 x i32], align 8
  %twoLens.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.9 = alloca %struct.nish_array, align 8
  %arr.data.9 = alloca [2 x i32], align 8
  %twoTo.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.10 = alloca %struct.nish_array, align 8
  %arr.data.10 = alloca [2 x i32], align 8
  %twoSegs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.11 = alloca %struct.nish_array, align 8
  %arr.data.11 = alloca [2 x i32], align 8
  %short.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.12 = alloca %struct.nish_array, align 8
  %arr.data.12 = alloca [2 x i32], align 8
  %arr.hdr.13 = alloca %struct.nish_array, align 8
  %arr.data.13 = alloca [2 x i32], align 8
  %arr.hdr.14 = alloca %struct.nish_array, align 8
  %arr.data.14 = alloca [2 x i32], align 8
  %arr.hdr.15 = alloca %struct.nish_array, align 8
  %arr.data.15 = alloca [2 x i32], align 8
  %arr.hdr.16 = alloca %struct.nish_array, align 8
  %arr.data.16 = alloca [2 x i32], align 8
  %arr.hdr.17 = alloca %struct.nish_array, align 8
  %arr.data.17 = alloca [2 x i32], align 8
  %arr.hdr.18 = alloca %struct.nish_array, align 8
  %arr.data.18 = alloca [2 x i32], align 8
  %empty.addr = alloca %struct.nish_array*, align 8
  %none.addr = alloca %struct.nish_array*, align 8
  %wide.addr = alloca %struct.nish_array*, align 8
  %wideLens.addr = alloca %struct.nish_array*, align 8
  %wideFrom.addr = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_udp_bind(i8* bitcast ({ i64, [10 x i8] }* @.str.2 to i8*), i32 0, i32 0)
  store i32 %0, i32* %a.addr, align 4
  %1 = call i32 @nish_udp_bind(i8* bitcast ({ i64, [10 x i8] }* @.str.2 to i8*), i32 0, i32 0)
  store i32 %1, i32* %b.addr, align 4
  %2 = call i32 @nish_udp_bind(i8* bitcast ({ i64, [10 x i8] }* @.str.2 to i8*), i32 0, i32 0)
  store i32 %2, i32* %c.addr, align 4
  %3 = load i32, i32* %b.addr, align 4
  %4 = call i32 @nish_net_local_port(i32 %3)
  %5 = load i32, i32* %c.addr, align 4
  %6 = call i32 @nish_net_local_port(i32 %5)
  %7 = call %struct.nish_array* @twoAddresses(i32 %4, i32 %6)
  store %struct.nish_array* %7, %struct.nish_array** %addrs.addr, align 8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 22, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 22, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %10 = bitcast [22 x i8]* %arr.data to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %10, i8 0, i64 22, i1 false), !alias.scope !4, !noalias !3
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %10, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %data.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %12 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %15 = load i32, i32* %i.addr, align 4
  %16 = icmp slt i32 %15, 22
  br i1 %16, label %for.body, label %for.end

for.body:
  %17 = load i32, i32* %i.addr, align 4
  %18 = sext i32 %17 to i64
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  %21 = trunc i32 %20 to i8
  %22 = bitcast i8* %14 to i8*
  %23 = getelementptr inbounds i8, i8* %22, i64 %18
  store i8 %21, i8* %23, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  br label %for.inc

for.inc:
  %24 = load i32, i32* %i.addr, align 4
  %25 = add nsw i32 %24, 1
  store i32 %25, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 6, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 6, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %28 = bitcast [6 x i32]* %arr.data.1 to i8*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %28, i8** %29, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %30 = bitcast i8* %28 to i32*
  %31 = getelementptr inbounds i32, i32* %30, i64 0
  store i32 0, i32* %31, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %32 = getelementptr inbounds i32, i32* %30, i64 1
  store i32 3, i32* %32, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %33 = getelementptr inbounds i32, i32* %30, i64 2
  store i32 8, i32* %33, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %34 = getelementptr inbounds i32, i32* %30, i64 3
  store i32 9, i32* %34, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %35 = getelementptr inbounds i32, i32* %30, i64 4
  store i32 16, i32* %35, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %36 = getelementptr inbounds i32, i32* %30, i64 5
  store i32 18, i32* %36, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %offs.addr, align 8
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 6, i64* %37, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 6, i64* %38, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %39 = bitcast [6 x i32]* %arr.data.2 to i8*
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %39, i8** %40, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %41 = bitcast i8* %39 to i32*
  %42 = getelementptr inbounds i32, i32* %41, i64 0
  store i32 3, i32* %42, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %43 = getelementptr inbounds i32, i32* %41, i64 1
  store i32 5, i32* %43, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %44 = getelementptr inbounds i32, i32* %41, i64 2
  store i32 1, i32* %44, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %45 = getelementptr inbounds i32, i32* %41, i64 3
  store i32 7, i32* %45, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %46 = getelementptr inbounds i32, i32* %41, i64 4
  store i32 2, i32* %46, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %47 = getelementptr inbounds i32, i32* %41, i64 5
  store i32 4, i32* %47, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %lens.addr, align 8
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 6, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 6, i64* %49, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %50 = bitcast [6 x i32]* %arr.data.3 to i8*
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %50, i8** %51, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %52 = bitcast i8* %50 to i32*
  %53 = getelementptr inbounds i32, i32* %52, i64 0
  store i32 0, i32* %53, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %54 = getelementptr inbounds i32, i32* %52, i64 1
  store i32 18, i32* %54, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %55 = getelementptr inbounds i32, i32* %52, i64 2
  store i32 0, i32* %55, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %56 = getelementptr inbounds i32, i32* %52, i64 3
  store i32 18, i32* %56, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %57 = getelementptr inbounds i32, i32* %52, i64 4
  store i32 0, i32* %57, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %58 = getelementptr inbounds i32, i32* %52, i64 5
  store i32 18, i32* %58, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.3, %struct.nish_array** %to.addr, align 8
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 6, i64* %59, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 6, i64* %60, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %61 = bitcast [6 x i32]* %arr.data.4 to i8*
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %61, i8** %62, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %63 = bitcast i8* %61 to i32*
  %64 = getelementptr inbounds i32, i32* %63, i64 0
  store i32 0, i32* %64, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %65 = getelementptr inbounds i32, i32* %63, i64 1
  store i32 0, i32* %65, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %66 = getelementptr inbounds i32, i32* %63, i64 2
  store i32 0, i32* %66, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %67 = getelementptr inbounds i32, i32* %63, i64 3
  store i32 0, i32* %67, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %68 = getelementptr inbounds i32, i32* %63, i64 4
  store i32 0, i32* %68, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %69 = getelementptr inbounds i32, i32* %63, i64 5
  store i32 0, i32* %69, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.4, %struct.nish_array** %segs.addr, align 8
  %70 = load i32, i32* %a.addr, align 4
  %71 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %72 = load %struct.nish_array*, %struct.nish_array** %offs.addr, align 8
  %73 = load %struct.nish_array*, %struct.nish_array** %lens.addr, align 8
  %74 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %75 = load %struct.nish_array*, %struct.nish_array** %to.addr, align 8
  %76 = load %struct.nish_array*, %struct.nish_array** %segs.addr, align 8
  %77 = call i32 @nish_udp_send_batch(i32 %70, %struct.nish_array* %71, %struct.nish_array* %72, %struct.nish_array* %73, %struct.nish_array* %74, %struct.nish_array* %75, %struct.nish_array* %76, i32 6)
  %78 = call i8* @nish_alloc_struct(i64 12)
  %79 = bitcast i8* %78 to %struct.nish_result.i32.i32*
  %80 = icmp sge i32 %77, 0
  %81 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %79, i32 0, i32 0
  store i1 %80, i1* %81, align 1
  %82 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %79, i32 0, i32 1
  store i32 %77, i32* %82, align 4
  %83 = sub i32 0, %77
  %84 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %79, i32 0, i32 2
  store i32 %83, i32* %84, align 4
  %85 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %79, i32 0, i32 0
  %86 = load i1, i1* %85, align 1
  %87 = insertvalue { i1, i32, i32 } undef, i1 %86, 0
  %88 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %79, i32 0, i32 2
  %89 = load i32, i32* %88, align 4
  %90 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %79, i32 0, i32 1
  %91 = load i32, i32* %90, align 4
  %92 = insertvalue { i1, i32, i32 } %87, i32 %91, 1
  %93 = insertvalue { i1, i32, i32 } %92, i32 %89, 2
  %94 = call i64 @nish_arena_mark()
  %95 = call i8* @show({ i1, i32, i32 } %93)
  %96 = call i8* @nish_arena_keep(i64 %94, i8* %95)
  %97 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*), i8* %96)
  call void @nish_print(i8* %97)
  %98 = load i32, i32* %b.addr, align 4
  %99 = load i32, i32* %a.addr, align 4
  %100 = call i32 @nish_net_local_port(i32 %99)
  %101 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %102 = load %struct.nish_array*, %struct.nish_array** %offs.addr, align 8
  %103 = load %struct.nish_array*, %struct.nish_array** %lens.addr, align 8
  %104 = call i64 @nish_arena_mark()
  %105 = call i8* @readBack(i32 %98, i32 %100, %struct.nish_array* %101, %struct.nish_array* %102, %struct.nish_array* %103, i32 0)
  %106 = call i8* @nish_arena_keep(i64 %104, i8* %105)
  %107 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.7 to i8*), i8* %106)
  call void @nish_print(i8* %107)
  %108 = load i32, i32* %c.addr, align 4
  %109 = load i32, i32* %a.addr, align 4
  %110 = call i32 @nish_net_local_port(i32 %109)
  %111 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %112 = load %struct.nish_array*, %struct.nish_array** %offs.addr, align 8
  %113 = load %struct.nish_array*, %struct.nish_array** %lens.addr, align 8
  %114 = call i64 @nish_arena_mark()
  %115 = call i8* @readBack(i32 %108, i32 %110, %struct.nish_array* %111, %struct.nish_array* %112, %struct.nish_array* %113, i32 1)
  %116 = call i8* @nish_arena_keep(i64 %114, i8* %115)
  %117 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*), i8* %116)
  call void @nish_print(i8* %117)
  %118 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 9, i64* %118, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %119 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 9, i64* %119, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %120 = bitcast [9 x i8]* %arr.data.5 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %120, i8 0, i64 9, i1 false), !alias.scope !4, !noalias !3
  %121 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %120, i8** %121, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.5, %struct.nish_array** %one.addr, align 8
  %122 = sext i32 18 to i64
  %123 = call i8* @nish_alloc_struct(i64 24)
  %124 = bitcast i8* %123 to %struct.nish_array*
  %125 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %124, i64 0, i32 0
  store i64 %122, i64* %125, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %126 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %124, i64 0, i32 1
  store i64 %122, i64* %126, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %127 = call i8* @nish_alloc_struct(i64 %122)
  call void @llvm.memset.p0i8.i64(i8* align 8 %127, i8 0, i64 %122, i1 false), !alias.scope !4, !noalias !3
  %128 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %124, i64 0, i32 2
  store i8* %127, i8** %128, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %124, %struct.nish_array** %toB.addr, align 8
  %129 = load %struct.nish_array*, %struct.nish_array** %toB.addr, align 8
  %130 = load i32, i32* %b.addr, align 4
  %131 = call i32 @nish_net_local_port(i32 %130)
  %132 = call i32 @nish_net_address(%struct.nish_array* %129, i8* bitcast ({ i64, [10 x i8] }* @.str.2 to i8*), i32 %131)
  store i32 0, i32* %i.addr.1, align 4
  %133 = load %struct.nish_array*, %struct.nish_array** %one.addr, align 8
  %134 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %133, i64 0, i32 0
  %135 = load i64, i64* %134, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %136 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %133, i64 0, i32 2
  %137 = load i8*, i8** %136, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.1

for.cond.1:
  %138 = load i32, i32* %i.addr.1, align 4
  %139 = icmp slt i32 %138, 200
  br i1 %139, label %for.body.1, label %for.end.1

for.body.1:
  %140 = load i32, i32* %i.addr.1, align 4
  %141 = trunc i32 %140 to i8
  %142 = icmp ult i64 0, %135
  br i1 %142, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %135)
  unreachable

bounds.ok:
  %143 = bitcast i8* %137 to i8*
  %144 = getelementptr inbounds i8, i8* %143, i64 0
  store i8 %141, i8* %144, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %145 = load i32, i32* %i.addr.1, align 4
  %146 = srem i32 %145, 2
  %147 = icmp eq i32 %146, 0
  br i1 %147, label %cond.true, label %cond.false

cond.true:
  %148 = load i32, i32* %a.addr, align 4
  br label %cond.end

cond.false:
  %149 = load i32, i32* %c.addr, align 4
  br label %cond.end

cond.end:
  %150 = phi i32 [ %148, %cond.true ], [ %149, %cond.false ]
  %151 = load %struct.nish_array*, %struct.nish_array** %one.addr, align 8
  %152 = load i32, i32* %i.addr.1, align 4
  %153 = srem i32 %152, 9
  %154 = add nsw i32 %153, 1
  %155 = sext i32 %154 to i64
  %156 = load %struct.nish_array*, %struct.nish_array** %toB.addr, align 8
  %157 = add i64 0, %155
  %158 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %151, i64 0, i32 0
  %159 = load i64, i64* %158, align 8
  %160 = icmp ule i64 0, %157
  %161 = icmp ule i64 %157, %159
  %162 = and i1 %160, %161
  br i1 %162, label %net.ok, label %net.fail

net.fail:
  call void @nish_panic_slice(i64 0, i64 %157, i64 %159)
  unreachable

net.ok:
  %163 = call i32 @nish_udp_send_to(i32 %150, %struct.nish_array* %151, i64 0, i64 %155, %struct.nish_array* %156, i32 0, i32 0)
  br label %for.inc.1

for.inc.1:
  %164 = load i32, i32* %i.addr.1, align 4
  %165 = add nsw i32 %164, 1
  store i32 %165, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  store i32 16, i32* %stride.addr, align 4
  %166 = load i32, i32* %stride.addr, align 4
  %167 = mul nsw i32 200, %166
  %168 = sext i32 %167 to i64
  %169 = icmp ule i64 %168, 2147483647
  br i1 %169, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.9 to i8*))
  unreachable

len.ok:
  %170 = call i8* @nish_alloc_struct(i64 24)
  %171 = bitcast i8* %170 to %struct.nish_array*
  %172 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %171, i64 0, i32 0
  store i64 %168, i64* %172, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %173 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %171, i64 0, i32 1
  store i64 %168, i64* %173, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %174 = call i8* @nish_alloc_struct(i64 %168)
  call void @llvm.memset.p0i8.i64(i8* align 8 %174, i8 0, i64 %168, i1 false), !alias.scope !4, !noalias !3
  %175 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %171, i64 0, i32 2
  store i8* %174, i8** %175, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %171, %struct.nish_array** %many.addr, align 8
  %176 = call i8* @nish_alloc_struct(i64 24)
  %177 = bitcast i8* %176 to %struct.nish_array*
  %178 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %177, i64 0, i32 0
  store i64 200, i64* %178, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %179 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %177, i64 0, i32 1
  store i64 200, i64* %179, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %180 = mul i64 200, 4
  %181 = call i8* @nish_alloc_struct(i64 %180)
  call void @llvm.memset.p0i8.i64(i8* align 8 %181, i8 0, i64 %180, i1 false), !alias.scope !4, !noalias !3
  %182 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %177, i64 0, i32 2
  store i8* %181, i8** %182, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %177, %struct.nish_array** %got.addr, align 8
  %183 = mul nsw i32 200, 18
  %184 = sext i32 %183 to i64
  %185 = icmp ule i64 %184, 2147483647
  br i1 %185, label %len.ok.1, label %len.fail.1

len.fail.1:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.9 to i8*))
  unreachable

len.ok.1:
  %186 = call i8* @nish_alloc_struct(i64 24)
  %187 = bitcast i8* %186 to %struct.nish_array*
  %188 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %187, i64 0, i32 0
  store i64 %184, i64* %188, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %189 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %187, i64 0, i32 1
  store i64 %184, i64* %189, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %190 = call i8* @nish_alloc_struct(i64 %184)
  call void @llvm.memset.p0i8.i64(i8* align 8 %190, i8 0, i64 %184, i1 false), !alias.scope !4, !noalias !3
  %191 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %187, i64 0, i32 2
  store i8* %190, i8** %191, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %187, %struct.nish_array** %from.addr, align 8
  %192 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 200, i64* %192, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %193 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 200, i64* %193, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %194 = bitcast [200 x i1]* %arr.data.6 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %194, i8 0, i64 200, i1 false), !alias.scope !4, !noalias !3
  %195 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %194, i8** %195, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.6, %struct.nish_array** %seen.addr, align 8
  store i32 0, i32* %total.addr, align 4
  store i32 0, i32* %calls.addr, align 4
  store i1 true, i1* %intact.addr, align 1
  %196 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %197 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %196, i64 0, i32 0
  %198 = load i64, i64* %197, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %199 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %196, i64 0, i32 2
  %200 = load i8*, i8** %199, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %201 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %202 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %201, i64 0, i32 0
  %203 = load i64, i64* %202, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %204 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %201, i64 0, i32 2
  %205 = load i8*, i8** %204, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %206 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %207 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %206, i64 0, i32 0
  %208 = load i64, i64* %207, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %209 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %206, i64 0, i32 2
  %210 = load i8*, i8** %209, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %while.cond

while.cond:
  %211 = load i32, i32* %total.addr, align 4
  %212 = icmp slt i32 %211, 200
  br i1 %212, label %land.rhs, label %land.end

land.rhs:
  %213 = load i1, i1* %intact.addr, align 1
  br label %land.end

land.end:
  %214 = phi i1 [ false, %while.cond ], [ %213, %land.rhs ]
  br i1 %214, label %while.body, label %while.end

while.body:
  %215 = load i32, i32* %b.addr, align 4
  %216 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %217 = load i32, i32* %stride.addr, align 4
  %218 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %219 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %220 = call i32 @nish_udp_recv_batch(i32 %215, %struct.nish_array* %216, i32 %217, i32 200, %struct.nish_array* %218, %struct.nish_array* %219)
  %221 = call i8* @nish_alloc_struct(i64 12)
  %222 = bitcast i8* %221 to %struct.nish_result.i32.i32*
  %223 = icmp sge i32 %220, 0
  %224 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %222, i32 0, i32 0
  store i1 %223, i1* %224, align 1
  %225 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %222, i32 0, i32 1
  store i32 %220, i32* %225, align 4
  %226 = sub i32 0, %220
  %227 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %222, i32 0, i32 2
  store i32 %226, i32* %227, align 4
  store %struct.nish_result.i32.i32* %222, %struct.nish_result.i32.i32** %r.addr, align 8
  %228 = load i32, i32* %calls.addr, align 4
  %229 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %228, i32 1)
  %230 = extractvalue { i32, i1 } %229, 0
  %231 = extractvalue { i32, i1 } %229, 1
  br i1 %231, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %230, i32* %calls.addr, align 4
  %232 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %233 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %232, i32 0, i32 0
  %234 = load i1, i1* %233, align 1
  br i1 %234, label %if.then, label %if.else

if.then:
  store i32 0, i32* %k.addr, align 4
  %235 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %236 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %235, i64 0, i32 0
  %237 = load i64, i64* %236, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %238 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %235, i64 0, i32 2
  %239 = load i8*, i8** %238, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %240 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %241 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %240, i64 0, i32 0
  %242 = load i64, i64* %241, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %243 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %240, i64 0, i32 2
  %244 = load i8*, i8** %243, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %245 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %246 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %245, i64 0, i32 0
  %247 = load i64, i64* %246, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %248 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %245, i64 0, i32 2
  %249 = load i8*, i8** %248, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.2

for.cond.2:
  %250 = load i32, i32* %k.addr, align 4
  %251 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %252 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %251, i32 0, i32 1
  %253 = load i32, i32* %252, align 4
  %254 = icmp slt i32 %250, %253
  br i1 %254, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %255 = load i32, i32* %k.addr, align 4
  %256 = trunc i64 %237 to i32
  %257 = icmp slt i32 %255, %256
  br label %land.end.2

land.end.2:
  %258 = phi i1 [ false, %for.cond.2 ], [ %257, %land.rhs.2 ]
  br i1 %258, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %259 = load i32, i32* %k.addr, align 4
  %260 = icmp slt i32 %259, 200
  br label %land.end.1

land.end.1:
  %261 = phi i1 [ false, %land.end.2 ], [ %260, %land.rhs.1 ]
  br i1 %261, label %for.body.2, label %for.end.2

for.body.2:
  %262 = load i32, i32* %k.addr, align 4
  %263 = load i32, i32* %stride.addr, align 4
  %264 = mul nsw i32 %262, %263
  %265 = sext i32 %264 to i64
  %266 = icmp ult i64 %265, %242
  br i1 %266, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %265, i64 %242)
  unreachable

bounds.ok.1:
  %267 = bitcast i8* %244 to i8*
  %268 = getelementptr inbounds i8, i8* %267, i64 %265
  %269 = load i8, i8* %268, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %270 = zext i8 %269 to i32
  store i32 %270, i32* %i.addr.2, align 4
  %271 = load i32, i32* %i.addr.2, align 4
  %272 = srem i32 %271, 2
  %273 = icmp eq i32 %272, 0
  br i1 %273, label %cond.true.1, label %cond.false.1

cond.true.1:
  %274 = load i32, i32* %a.addr, align 4
  %275 = call i32 @nish_net_local_port(i32 %274)
  br label %cond.end.1

cond.false.1:
  %276 = load i32, i32* %c.addr, align 4
  %277 = call i32 @nish_net_local_port(i32 %276)
  br label %cond.end.1

cond.end.1:
  %278 = phi i32 [ %275, %cond.true.1 ], [ %277, %cond.false.1 ]
  store i32 %278, i32* %sender.addr, align 4
  %279 = load i1, i1* %intact.addr, align 1
  br i1 %279, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %280 = load i32, i32* %i.addr.2, align 4
  %281 = trunc i64 %247 to i32
  %282 = icmp slt i32 %280, %281
  br label %land.end.6

land.end.6:
  %283 = phi i1 [ false, %cond.end.1 ], [ %282, %land.rhs.6 ]
  br i1 %283, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %284 = load i32, i32* %i.addr.2, align 4
  %285 = sext i32 %284 to i64
  %286 = bitcast i8* %249 to i1*
  %287 = getelementptr inbounds i1, i1* %286, i64 %285
  %288 = load i1, i1* %287, align 1, !alias.scope !4, !noalias !3, !tbaa !20
  %289 = xor i1 %288, true
  br label %land.end.5

land.end.5:
  %290 = phi i1 [ false, %land.end.6 ], [ %289, %land.rhs.5 ]
  br i1 %290, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %291 = load i32, i32* %k.addr, align 4
  %292 = sext i32 %291 to i64
  %293 = bitcast i8* %239 to i32*
  %294 = getelementptr inbounds i32, i32* %293, i64 %292
  %295 = load i32, i32* %294, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %296 = load i32, i32* %i.addr.2, align 4
  %297 = srem i32 %296, 9
  %298 = add nsw i32 %297, 1
  %299 = icmp eq i32 %295, %298
  br label %land.end.4

land.end.4:
  %300 = phi i1 [ false, %land.end.5 ], [ %299, %land.rhs.4 ]
  br i1 %300, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %301 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %302 = load i32, i32* %k.addr, align 4
  %303 = mul nsw i32 %302, 18
  %304 = call i32 @portOf(%struct.nish_array* %301, i32 %303)
  %305 = load i32, i32* %sender.addr, align 4
  %306 = icmp eq i32 %304, %305
  br label %land.end.3

land.end.3:
  %307 = phi i1 [ false, %land.end.4 ], [ %306, %land.rhs.3 ]
  store i1 %307, i1* %intact.addr, align 1
  %308 = load i32, i32* %i.addr.2, align 4
  %309 = trunc i64 %247 to i32
  %310 = icmp slt i32 %308, %309
  br i1 %310, label %if.then.1, label %if.end.1

if.then.1:
  %311 = load i32, i32* %i.addr.2, align 4
  %312 = sext i32 %311 to i64
  %313 = bitcast i8* %249 to i1*
  %314 = getelementptr inbounds i1, i1* %313, i64 %312
  store i1 true, i1* %314, align 1, !alias.scope !4, !noalias !3, !tbaa !20
  br label %if.end.1

if.end.1:
  br label %for.inc.2

for.inc.2:
  %315 = load i32, i32* %k.addr, align 4
  %316 = add nsw i32 %315, 1
  store i32 %316, i32* %k.addr, align 4
  br label %for.cond.2

for.end.2:
  %317 = load i32, i32* %total.addr, align 4
  %318 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %319 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %318, i32 0, i32 1
  %320 = load i32, i32* %319, align 4
  %321 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %317, i32 %320)
  %322 = extractvalue { i32, i1 } %321, 0
  %323 = extractvalue { i32, i1 } %321, 1
  br i1 %323, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %322, i32* %total.addr, align 4
  br label %if.end

if.else:
  %324 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %325 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %324, i32 0, i32 2
  %326 = load i32, i32* %325, align 4
  %327 = icmp eq i32 %326, 11
  store i1 %327, i1* %intact.addr, align 1
  br label %if.end

if.end:
  br label %while.cond

while.end:
  %328 = load i32, i32* %total.addr, align 4
  %329 = icmp eq i32 %328, 200
  br i1 %329, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %330 = load i1, i1* %intact.addr, align 1
  br label %land.end.7

land.end.7:
  %331 = phi i1 [ false, %while.end ], [ %330, %land.rhs.7 ]
  %332 = select i1 %331, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*)
  %333 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.10 to i8*), i8* %332)
  %334 = call i8* @nish_str_concat(i8* %333, i8* bitcast ({ i64, [14 x i8] }* @.str.13 to i8*))
  %335 = load i32, i32* %calls.addr, align 4
  %336 = icmp eq i32 %335, 1
  %337 = select i1 %336, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*)
  %338 = call i8* @nish_str_concat(i8* %334, i8* %337)
  call void @nish_print(i8* %338)
  %339 = load i32, i32* %b.addr, align 4
  %340 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %341 = load i32, i32* %stride.addr, align 4
  %342 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %343 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %344 = call i32 @nish_udp_recv_batch(i32 %339, %struct.nish_array* %340, i32 %341, i32 200, %struct.nish_array* %342, %struct.nish_array* %343)
  %345 = call i8* @nish_alloc_struct(i64 12)
  %346 = bitcast i8* %345 to %struct.nish_result.i32.i32*
  %347 = icmp sge i32 %344, 0
  %348 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %346, i32 0, i32 0
  store i1 %347, i1* %348, align 1
  %349 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %346, i32 0, i32 1
  store i32 %344, i32* %349, align 4
  %350 = sub i32 0, %344
  %351 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %346, i32 0, i32 2
  store i32 %350, i32* %351, align 4
  %352 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %346, i32 0, i32 0
  %353 = load i1, i1* %352, align 1
  %354 = insertvalue { i1, i32, i32 } undef, i1 %353, 0
  %355 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %346, i32 0, i32 2
  %356 = load i32, i32* %355, align 4
  %357 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %346, i32 0, i32 1
  %358 = load i32, i32* %357, align 4
  %359 = insertvalue { i1, i32, i32 } %354, i32 %358, 1
  %360 = insertvalue { i1, i32, i32 } %359, i32 %356, 2
  %361 = call i64 @nish_arena_mark()
  %362 = call i8* @show({ i1, i32, i32 } %360)
  %363 = call i8* @nish_arena_keep(i64 %361, i8* %362)
  %364 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*), i8* %363)
  call void @nish_print(i8* %364)
  %365 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 10, i64* %365, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %366 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 10, i64* %366, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %367 = bitcast [10 x i8]* %arr.data.7 to i8*
  %368 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %367, i8** %368, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %369 = bitcast i8* %367 to i8*
  %370 = getelementptr inbounds i8, i8* %369, i64 0
  store i8 9, i8* %370, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %371 = getelementptr inbounds i8, i8* %369, i64 1
  store i8 8, i8* %371, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %372 = getelementptr inbounds i8, i8* %369, i64 2
  store i8 7, i8* %372, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %373 = getelementptr inbounds i8, i8* %369, i64 3
  store i8 6, i8* %373, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %374 = getelementptr inbounds i8, i8* %369, i64 4
  store i8 5, i8* %374, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %375 = getelementptr inbounds i8, i8* %369, i64 5
  store i8 4, i8* %375, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %376 = getelementptr inbounds i8, i8* %369, i64 6
  store i8 3, i8* %376, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %377 = getelementptr inbounds i8, i8* %369, i64 7
  store i8 2, i8* %377, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %378 = getelementptr inbounds i8, i8* %369, i64 8
  store i8 1, i8* %378, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %379 = getelementptr inbounds i8, i8* %369, i64 9
  store i8 0, i8* %379, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  store %struct.nish_array* %arr.hdr.7, %struct.nish_array** %ten.addr, align 8
  %380 = load i32, i32* %a.addr, align 4
  %381 = load %struct.nish_array*, %struct.nish_array** %ten.addr, align 8
  %382 = load %struct.nish_array*, %struct.nish_array** %toB.addr, align 8
  %383 = call i32 @nish_udp_send_to(i32 %380, %struct.nish_array* %381, i64 0, i64 10, %struct.nish_array* %382, i32 0, i32 0)
  %384 = load i32, i32* %b.addr, align 4
  %385 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %386 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %387 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %388 = call i32 @nish_udp_recv_batch(i32 %384, %struct.nish_array* %385, i32 4, i32 1, %struct.nish_array* %386, %struct.nish_array* %387)
  %389 = call i8* @nish_alloc_struct(i64 12)
  %390 = bitcast i8* %389 to %struct.nish_result.i32.i32*
  %391 = icmp sge i32 %388, 0
  %392 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %390, i32 0, i32 0
  store i1 %391, i1* %392, align 1
  %393 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %390, i32 0, i32 1
  store i32 %388, i32* %393, align 4
  %394 = sub i32 0, %388
  %395 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %390, i32 0, i32 2
  store i32 %394, i32* %395, align 4
  store %struct.nish_result.i32.i32* %390, %struct.nish_result.i32.i32** %cut.addr, align 8
  br label %while.cond.1

while.cond.1:
  %396 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %cut.addr, align 8
  %397 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %396, i32 0, i32 0
  %398 = load i1, i1* %397, align 1
  %399 = xor i1 %398, true
  br i1 %399, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %400 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %cut.addr, align 8
  %401 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %400, i32 0, i32 2
  %402 = load i32, i32* %401, align 4
  %403 = icmp eq i32 %402, 11
  br label %land.end.8

land.end.8:
  %404 = phi i1 [ false, %while.cond.1 ], [ %403, %land.rhs.8 ]
  br i1 %404, label %while.body.1, label %while.end.1

while.body.1:
  %405 = load i32, i32* %b.addr, align 4
  %406 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %407 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %408 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %409 = call i32 @nish_udp_recv_batch(i32 %405, %struct.nish_array* %406, i32 4, i32 1, %struct.nish_array* %407, %struct.nish_array* %408)
  %410 = call i8* @nish_alloc_struct(i64 12)
  %411 = bitcast i8* %410 to %struct.nish_result.i32.i32*
  %412 = icmp sge i32 %409, 0
  %413 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %411, i32 0, i32 0
  store i1 %412, i1* %413, align 1
  %414 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %411, i32 0, i32 1
  store i32 %409, i32* %414, align 4
  %415 = sub i32 0, %409
  %416 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %411, i32 0, i32 2
  store i32 %415, i32* %416, align 4
  store %struct.nish_result.i32.i32* %411, %struct.nish_result.i32.i32** %cut.addr, align 8
  br label %while.cond.1

while.end.1:
  %417 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %cut.addr, align 8
  %418 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %417, i32 0, i32 0
  %419 = load i1, i1* %418, align 1
  %420 = insertvalue { i1, i32, i32 } undef, i1 %419, 0
  %421 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %417, i32 0, i32 2
  %422 = load i32, i32* %421, align 4
  %423 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %417, i32 0, i32 1
  %424 = load i32, i32* %423, align 4
  %425 = insertvalue { i1, i32, i32 } %420, i32 %424, 1
  %426 = insertvalue { i1, i32, i32 } %425, i32 %422, 2
  %427 = call i64 @nish_arena_mark()
  %428 = call i8* @show({ i1, i32, i32 } %426)
  %429 = call i8* @nish_arena_keep(i64 %427, i8* %428)
  %430 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.15 to i8*), i8* %429)
  %431 = call i8* @nish_str_concat(i8* %430, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %432 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %433 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %432, i64 0, i32 0
  %434 = load i64, i64* %433, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %435 = icmp ult i64 0, %434
  br i1 %435, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 0, i64 %434)
  unreachable

bounds.ok.2:
  %436 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %432, i64 0, i32 2
  %437 = load i8*, i8** %436, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %438 = bitcast i8* %437 to i32*
  %439 = getelementptr inbounds i32, i32* %438, i64 0
  %440 = load i32, i32* %439, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %441 = call i8* @nish_str_from_i32(i32 %440)
  %442 = call i8* @nish_str_concat(i8* %431, i8* %441)
  %443 = call i8* @nish_str_concat(i8* %442, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %444 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %445 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %444, i64 0, i32 0
  %446 = load i64, i64* %445, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %447 = icmp ult i64 0, %446
  br i1 %447, label %bounds.ok.3, label %bounds.fail.3

bounds.fail.3:
  call void @nish_panic_index(i64 0, i64 %446)
  unreachable

bounds.ok.3:
  %448 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %444, i64 0, i32 2
  %449 = load i8*, i8** %448, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %450 = bitcast i8* %449 to i8*
  %451 = getelementptr inbounds i8, i8* %450, i64 0
  %452 = load i8, i8* %451, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %453 = zext i8 %452 to i64
  %454 = call i8* @nish_str_from_u64(i64 %453)
  %455 = call i8* @nish_str_concat(i8* %443, i8* %454)
  %456 = call i8* @nish_str_concat(i8* %455, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %457 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %458 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %457, i64 0, i32 0
  %459 = load i64, i64* %458, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %460 = icmp ult i64 3, %459
  br i1 %460, label %bounds.ok.4, label %bounds.fail.4

bounds.fail.4:
  call void @nish_panic_index(i64 3, i64 %459)
  unreachable

bounds.ok.4:
  %461 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %457, i64 0, i32 2
  %462 = load i8*, i8** %461, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %463 = bitcast i8* %462 to i8*
  %464 = getelementptr inbounds i8, i8* %463, i64 3
  %465 = load i8, i8* %464, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %466 = zext i8 %465 to i64
  %467 = call i8* @nish_str_from_u64(i64 %466)
  %468 = call i8* @nish_str_concat(i8* %456, i8* %467)
  %469 = call i8* @nish_str_concat(i8* %468, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %470 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %471 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %470, i64 0, i32 0
  %472 = load i64, i64* %471, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %473 = icmp ult i64 4, %472
  br i1 %473, label %bounds.ok.5, label %bounds.fail.5

bounds.fail.5:
  call void @nish_panic_index(i64 4, i64 %472)
  unreachable

bounds.ok.5:
  %474 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %470, i64 0, i32 2
  %475 = load i8*, i8** %474, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %476 = bitcast i8* %475 to i8*
  %477 = getelementptr inbounds i8, i8* %476, i64 4
  %478 = load i8, i8* %477, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %479 = zext i8 %478 to i64
  %480 = call i8* @nish_str_from_u64(i64 %479)
  %481 = call i8* @nish_str_concat(i8* %469, i8* %480)
  call void @nish_print(i8* %481)
  %482 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 2, i64* %482, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %483 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 2, i64* %483, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %484 = bitcast [2 x i32]* %arr.data.8 to i8*
  %485 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %484, i8** %485, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %486 = bitcast i8* %484 to i32*
  %487 = getelementptr inbounds i32, i32* %486, i64 0
  store i32 0, i32* %487, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %488 = getelementptr inbounds i32, i32* %486, i64 1
  store i32 3, i32* %488, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.8, %struct.nish_array** %two.addr, align 8
  %489 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 2, i64* %489, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %490 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 2, i64* %490, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %491 = bitcast [2 x i32]* %arr.data.9 to i8*
  %492 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %491, i8** %492, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %493 = bitcast i8* %491 to i32*
  %494 = getelementptr inbounds i32, i32* %493, i64 0
  store i32 3, i32* %494, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %495 = getelementptr inbounds i32, i32* %493, i64 1
  store i32 3, i32* %495, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.9, %struct.nish_array** %twoLens.addr, align 8
  %496 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 0
  store i64 2, i64* %496, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %497 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 1
  store i64 2, i64* %497, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %498 = bitcast [2 x i32]* %arr.data.10 to i8*
  %499 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 2
  store i8* %498, i8** %499, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %500 = bitcast i8* %498 to i32*
  %501 = getelementptr inbounds i32, i32* %500, i64 0
  store i32 0, i32* %501, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %502 = getelementptr inbounds i32, i32* %500, i64 1
  store i32 18, i32* %502, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.10, %struct.nish_array** %twoTo.addr, align 8
  %503 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 0
  store i64 2, i64* %503, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %504 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 1
  store i64 2, i64* %504, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %505 = bitcast [2 x i32]* %arr.data.11 to i8*
  %506 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 2
  store i8* %505, i8** %506, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %507 = bitcast i8* %505 to i32*
  %508 = getelementptr inbounds i32, i32* %507, i64 0
  store i32 0, i32* %508, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %509 = getelementptr inbounds i32, i32* %507, i64 1
  store i32 0, i32* %509, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.11, %struct.nish_array** %twoSegs.addr, align 8
  %510 = call i8* @nish_alloc_struct(i64 24)
  %511 = bitcast i8* %510 to %struct.nish_array*
  %512 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %511, i64 0, i32 0
  store i64 1, i64* %512, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %513 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %511, i64 0, i32 1
  store i64 1, i64* %513, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %514 = call i8* @nish_alloc_struct(i64 4)
  %515 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %511, i64 0, i32 2
  store i8* %514, i8** %515, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %516 = bitcast i8* %514 to i32*
  %517 = getelementptr inbounds i32, i32* %516, i64 0
  store i32 0, i32* %517, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %511, %struct.nish_array** %short.addr, align 8
  %518 = load i32, i32* %a.addr, align 4
  %519 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %520 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %521 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %522 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %523 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %524 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %525 = call i32 @nish_udp_send_batch(i32 %518, %struct.nish_array* %519, %struct.nish_array* %520, %struct.nish_array* %521, %struct.nish_array* %522, %struct.nish_array* %523, %struct.nish_array* %524, i32 -1)
  %526 = call i8* @nish_alloc_struct(i64 12)
  %527 = bitcast i8* %526 to %struct.nish_result.i32.i32*
  %528 = icmp sge i32 %525, 0
  %529 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %527, i32 0, i32 0
  store i1 %528, i1* %529, align 1
  %530 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %527, i32 0, i32 1
  store i32 %525, i32* %530, align 4
  %531 = sub i32 0, %525
  %532 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %527, i32 0, i32 2
  store i32 %531, i32* %532, align 4
  %533 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %527, i32 0, i32 0
  %534 = load i1, i1* %533, align 1
  %535 = insertvalue { i1, i32, i32 } undef, i1 %534, 0
  %536 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %527, i32 0, i32 2
  %537 = load i32, i32* %536, align 4
  %538 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %527, i32 0, i32 1
  %539 = load i32, i32* %538, align 4
  %540 = insertvalue { i1, i32, i32 } %535, i32 %539, 1
  %541 = insertvalue { i1, i32, i32 } %540, i32 %537, 2
  %542 = call i64 @nish_arena_mark()
  %543 = call i8* @show({ i1, i32, i32 } %541)
  %544 = call i8* @nish_arena_keep(i64 %542, i8* %543)
  call void @nish_print(i8* %544)
  %545 = load i32, i32* %a.addr, align 4
  %546 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %547 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %548 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %549 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %550 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %551 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %552 = call i32 @nish_udp_send_batch(i32 %545, %struct.nish_array* %546, %struct.nish_array* %547, %struct.nish_array* %548, %struct.nish_array* %549, %struct.nish_array* %550, %struct.nish_array* %551, i32 2)
  %553 = call i8* @nish_alloc_struct(i64 12)
  %554 = bitcast i8* %553 to %struct.nish_result.i32.i32*
  %555 = icmp sge i32 %552, 0
  %556 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %554, i32 0, i32 0
  store i1 %555, i1* %556, align 1
  %557 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %554, i32 0, i32 1
  store i32 %552, i32* %557, align 4
  %558 = sub i32 0, %552
  %559 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %554, i32 0, i32 2
  store i32 %558, i32* %559, align 4
  %560 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %554, i32 0, i32 0
  %561 = load i1, i1* %560, align 1
  %562 = insertvalue { i1, i32, i32 } undef, i1 %561, 0
  %563 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %554, i32 0, i32 2
  %564 = load i32, i32* %563, align 4
  %565 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %554, i32 0, i32 1
  %566 = load i32, i32* %565, align 4
  %567 = insertvalue { i1, i32, i32 } %562, i32 %566, 1
  %568 = insertvalue { i1, i32, i32 } %567, i32 %564, 2
  %569 = call i64 @nish_arena_mark()
  %570 = call i8* @show({ i1, i32, i32 } %568)
  %571 = call i8* @nish_arena_keep(i64 %569, i8* %570)
  call void @nish_print(i8* %571)
  %572 = load i32, i32* %a.addr, align 4
  %573 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %574 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %575 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %576 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %577 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %578 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %579 = call i32 @nish_udp_send_batch(i32 %572, %struct.nish_array* %573, %struct.nish_array* %574, %struct.nish_array* %575, %struct.nish_array* %576, %struct.nish_array* %577, %struct.nish_array* %578, i32 2)
  %580 = call i8* @nish_alloc_struct(i64 12)
  %581 = bitcast i8* %580 to %struct.nish_result.i32.i32*
  %582 = icmp sge i32 %579, 0
  %583 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %581, i32 0, i32 0
  store i1 %582, i1* %583, align 1
  %584 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %581, i32 0, i32 1
  store i32 %579, i32* %584, align 4
  %585 = sub i32 0, %579
  %586 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %581, i32 0, i32 2
  store i32 %585, i32* %586, align 4
  %587 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %581, i32 0, i32 0
  %588 = load i1, i1* %587, align 1
  %589 = insertvalue { i1, i32, i32 } undef, i1 %588, 0
  %590 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %581, i32 0, i32 2
  %591 = load i32, i32* %590, align 4
  %592 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %581, i32 0, i32 1
  %593 = load i32, i32* %592, align 4
  %594 = insertvalue { i1, i32, i32 } %589, i32 %593, 1
  %595 = insertvalue { i1, i32, i32 } %594, i32 %591, 2
  %596 = call i64 @nish_arena_mark()
  %597 = call i8* @show({ i1, i32, i32 } %595)
  %598 = call i8* @nish_arena_keep(i64 %596, i8* %597)
  call void @nish_print(i8* %598)
  %599 = load i32, i32* %a.addr, align 4
  %600 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %601 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %602 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %603 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %604 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %605 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %606 = call i32 @nish_udp_send_batch(i32 %599, %struct.nish_array* %600, %struct.nish_array* %601, %struct.nish_array* %602, %struct.nish_array* %603, %struct.nish_array* %604, %struct.nish_array* %605, i32 2)
  %607 = call i8* @nish_alloc_struct(i64 12)
  %608 = bitcast i8* %607 to %struct.nish_result.i32.i32*
  %609 = icmp sge i32 %606, 0
  %610 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %608, i32 0, i32 0
  store i1 %609, i1* %610, align 1
  %611 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %608, i32 0, i32 1
  store i32 %606, i32* %611, align 4
  %612 = sub i32 0, %606
  %613 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %608, i32 0, i32 2
  store i32 %612, i32* %613, align 4
  %614 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %608, i32 0, i32 0
  %615 = load i1, i1* %614, align 1
  %616 = insertvalue { i1, i32, i32 } undef, i1 %615, 0
  %617 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %608, i32 0, i32 2
  %618 = load i32, i32* %617, align 4
  %619 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %608, i32 0, i32 1
  %620 = load i32, i32* %619, align 4
  %621 = insertvalue { i1, i32, i32 } %616, i32 %620, 1
  %622 = insertvalue { i1, i32, i32 } %621, i32 %618, 2
  %623 = call i64 @nish_arena_mark()
  %624 = call i8* @show({ i1, i32, i32 } %622)
  %625 = call i8* @nish_arena_keep(i64 %623, i8* %624)
  call void @nish_print(i8* %625)
  %626 = load i32, i32* %a.addr, align 4
  %627 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %628 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %629 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %630 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %631 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %632 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %633 = call i32 @nish_udp_send_batch(i32 %626, %struct.nish_array* %627, %struct.nish_array* %628, %struct.nish_array* %629, %struct.nish_array* %630, %struct.nish_array* %631, %struct.nish_array* %632, i32 2)
  %634 = call i8* @nish_alloc_struct(i64 12)
  %635 = bitcast i8* %634 to %struct.nish_result.i32.i32*
  %636 = icmp sge i32 %633, 0
  %637 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %635, i32 0, i32 0
  store i1 %636, i1* %637, align 1
  %638 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %635, i32 0, i32 1
  store i32 %633, i32* %638, align 4
  %639 = sub i32 0, %633
  %640 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %635, i32 0, i32 2
  store i32 %639, i32* %640, align 4
  %641 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %635, i32 0, i32 0
  %642 = load i1, i1* %641, align 1
  %643 = insertvalue { i1, i32, i32 } undef, i1 %642, 0
  %644 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %635, i32 0, i32 2
  %645 = load i32, i32* %644, align 4
  %646 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %635, i32 0, i32 1
  %647 = load i32, i32* %646, align 4
  %648 = insertvalue { i1, i32, i32 } %643, i32 %647, 1
  %649 = insertvalue { i1, i32, i32 } %648, i32 %645, 2
  %650 = call i64 @nish_arena_mark()
  %651 = call i8* @show({ i1, i32, i32 } %649)
  %652 = call i8* @nish_arena_keep(i64 %650, i8* %651)
  call void @nish_print(i8* %652)
  %653 = load i32, i32* %a.addr, align 4
  %654 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %655 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 0
  store i64 2, i64* %655, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %656 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 1
  store i64 2, i64* %656, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %657 = bitcast [2 x i32]* %arr.data.12 to i8*
  %658 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 2
  store i8* %657, i8** %658, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %659 = bitcast i8* %657 to i32*
  %660 = getelementptr inbounds i32, i32* %659, i64 0
  store i32 0, i32* %660, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %661 = getelementptr inbounds i32, i32* %659, i64 1
  store i32 -1, i32* %661, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %662 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %663 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %664 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %665 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %666 = call i32 @nish_udp_send_batch(i32 %653, %struct.nish_array* %654, %struct.nish_array* %arr.hdr.12, %struct.nish_array* %662, %struct.nish_array* %663, %struct.nish_array* %664, %struct.nish_array* %665, i32 2)
  %667 = call i8* @nish_alloc_struct(i64 12)
  %668 = bitcast i8* %667 to %struct.nish_result.i32.i32*
  %669 = icmp sge i32 %666, 0
  %670 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %668, i32 0, i32 0
  store i1 %669, i1* %670, align 1
  %671 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %668, i32 0, i32 1
  store i32 %666, i32* %671, align 4
  %672 = sub i32 0, %666
  %673 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %668, i32 0, i32 2
  store i32 %672, i32* %673, align 4
  %674 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %668, i32 0, i32 0
  %675 = load i1, i1* %674, align 1
  %676 = insertvalue { i1, i32, i32 } undef, i1 %675, 0
  %677 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %668, i32 0, i32 2
  %678 = load i32, i32* %677, align 4
  %679 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %668, i32 0, i32 1
  %680 = load i32, i32* %679, align 4
  %681 = insertvalue { i1, i32, i32 } %676, i32 %680, 1
  %682 = insertvalue { i1, i32, i32 } %681, i32 %678, 2
  %683 = call i64 @nish_arena_mark()
  %684 = call i8* @show({ i1, i32, i32 } %682)
  %685 = call i8* @nish_arena_keep(i64 %683, i8* %684)
  call void @nish_print(i8* %685)
  %686 = load i32, i32* %a.addr, align 4
  %687 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %688 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %689 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 0
  store i64 2, i64* %689, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %690 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 1
  store i64 2, i64* %690, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %691 = bitcast [2 x i32]* %arr.data.13 to i8*
  %692 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 2
  store i8* %691, i8** %692, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %693 = bitcast i8* %691 to i32*
  %694 = getelementptr inbounds i32, i32* %693, i64 0
  store i32 3, i32* %694, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %695 = getelementptr inbounds i32, i32* %693, i64 1
  store i32 -1, i32* %695, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %696 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %697 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %698 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %699 = call i32 @nish_udp_send_batch(i32 %686, %struct.nish_array* %687, %struct.nish_array* %688, %struct.nish_array* %arr.hdr.13, %struct.nish_array* %696, %struct.nish_array* %697, %struct.nish_array* %698, i32 2)
  %700 = call i8* @nish_alloc_struct(i64 12)
  %701 = bitcast i8* %700 to %struct.nish_result.i32.i32*
  %702 = icmp sge i32 %699, 0
  %703 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %701, i32 0, i32 0
  store i1 %702, i1* %703, align 1
  %704 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %701, i32 0, i32 1
  store i32 %699, i32* %704, align 4
  %705 = sub i32 0, %699
  %706 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %701, i32 0, i32 2
  store i32 %705, i32* %706, align 4
  %707 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %701, i32 0, i32 0
  %708 = load i1, i1* %707, align 1
  %709 = insertvalue { i1, i32, i32 } undef, i1 %708, 0
  %710 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %701, i32 0, i32 2
  %711 = load i32, i32* %710, align 4
  %712 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %701, i32 0, i32 1
  %713 = load i32, i32* %712, align 4
  %714 = insertvalue { i1, i32, i32 } %709, i32 %713, 1
  %715 = insertvalue { i1, i32, i32 } %714, i32 %711, 2
  %716 = call i64 @nish_arena_mark()
  %717 = call i8* @show({ i1, i32, i32 } %715)
  %718 = call i8* @nish_arena_keep(i64 %716, i8* %717)
  call void @nish_print(i8* %718)
  %719 = load i32, i32* %a.addr, align 4
  %720 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %721 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %722 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 0
  store i64 2, i64* %722, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %723 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 1
  store i64 2, i64* %723, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %724 = bitcast [2 x i32]* %arr.data.14 to i8*
  %725 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 2
  store i8* %724, i8** %725, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %726 = bitcast i8* %724 to i32*
  %727 = getelementptr inbounds i32, i32* %726, i64 0
  store i32 3, i32* %727, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %728 = getelementptr inbounds i32, i32* %726, i64 1
  store i32 20, i32* %728, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %729 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %730 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %731 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %732 = call i32 @nish_udp_send_batch(i32 %719, %struct.nish_array* %720, %struct.nish_array* %721, %struct.nish_array* %arr.hdr.14, %struct.nish_array* %729, %struct.nish_array* %730, %struct.nish_array* %731, i32 2)
  %733 = call i8* @nish_alloc_struct(i64 12)
  %734 = bitcast i8* %733 to %struct.nish_result.i32.i32*
  %735 = icmp sge i32 %732, 0
  %736 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %734, i32 0, i32 0
  store i1 %735, i1* %736, align 1
  %737 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %734, i32 0, i32 1
  store i32 %732, i32* %737, align 4
  %738 = sub i32 0, %732
  %739 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %734, i32 0, i32 2
  store i32 %738, i32* %739, align 4
  %740 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %734, i32 0, i32 0
  %741 = load i1, i1* %740, align 1
  %742 = insertvalue { i1, i32, i32 } undef, i1 %741, 0
  %743 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %734, i32 0, i32 2
  %744 = load i32, i32* %743, align 4
  %745 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %734, i32 0, i32 1
  %746 = load i32, i32* %745, align 4
  %747 = insertvalue { i1, i32, i32 } %742, i32 %746, 1
  %748 = insertvalue { i1, i32, i32 } %747, i32 %744, 2
  %749 = call i64 @nish_arena_mark()
  %750 = call i8* @show({ i1, i32, i32 } %748)
  %751 = call i8* @nish_arena_keep(i64 %749, i8* %750)
  call void @nish_print(i8* %751)
  %752 = load i32, i32* %a.addr, align 4
  %753 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %754 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %755 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %756 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %757 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 0
  store i64 2, i64* %757, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %758 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 1
  store i64 2, i64* %758, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %759 = bitcast [2 x i32]* %arr.data.15 to i8*
  %760 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 2
  store i8* %759, i8** %760, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %761 = bitcast i8* %759 to i32*
  %762 = getelementptr inbounds i32, i32* %761, i64 0
  store i32 0, i32* %762, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %763 = getelementptr inbounds i32, i32* %761, i64 1
  store i32 -1, i32* %763, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %764 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %765 = call i32 @nish_udp_send_batch(i32 %752, %struct.nish_array* %753, %struct.nish_array* %754, %struct.nish_array* %755, %struct.nish_array* %756, %struct.nish_array* %arr.hdr.15, %struct.nish_array* %764, i32 2)
  %766 = call i8* @nish_alloc_struct(i64 12)
  %767 = bitcast i8* %766 to %struct.nish_result.i32.i32*
  %768 = icmp sge i32 %765, 0
  %769 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %767, i32 0, i32 0
  store i1 %768, i1* %769, align 1
  %770 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %767, i32 0, i32 1
  store i32 %765, i32* %770, align 4
  %771 = sub i32 0, %765
  %772 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %767, i32 0, i32 2
  store i32 %771, i32* %772, align 4
  %773 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %767, i32 0, i32 0
  %774 = load i1, i1* %773, align 1
  %775 = insertvalue { i1, i32, i32 } undef, i1 %774, 0
  %776 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %767, i32 0, i32 2
  %777 = load i32, i32* %776, align 4
  %778 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %767, i32 0, i32 1
  %779 = load i32, i32* %778, align 4
  %780 = insertvalue { i1, i32, i32 } %775, i32 %779, 1
  %781 = insertvalue { i1, i32, i32 } %780, i32 %777, 2
  %782 = call i64 @nish_arena_mark()
  %783 = call i8* @show({ i1, i32, i32 } %781)
  %784 = call i8* @nish_arena_keep(i64 %782, i8* %783)
  call void @nish_print(i8* %784)
  %785 = load i32, i32* %a.addr, align 4
  %786 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %787 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %788 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %789 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %790 = add nsw i32 18, 1
  %791 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 0
  store i64 2, i64* %791, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %792 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 1
  store i64 2, i64* %792, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %793 = bitcast [2 x i32]* %arr.data.16 to i8*
  %794 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 2
  store i8* %793, i8** %794, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %795 = bitcast i8* %793 to i32*
  %796 = getelementptr inbounds i32, i32* %795, i64 0
  store i32 0, i32* %796, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %797 = getelementptr inbounds i32, i32* %795, i64 1
  store i32 %790, i32* %797, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %798 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %799 = call i32 @nish_udp_send_batch(i32 %785, %struct.nish_array* %786, %struct.nish_array* %787, %struct.nish_array* %788, %struct.nish_array* %789, %struct.nish_array* %arr.hdr.16, %struct.nish_array* %798, i32 2)
  %800 = call i8* @nish_alloc_struct(i64 12)
  %801 = bitcast i8* %800 to %struct.nish_result.i32.i32*
  %802 = icmp sge i32 %799, 0
  %803 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %801, i32 0, i32 0
  store i1 %802, i1* %803, align 1
  %804 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %801, i32 0, i32 1
  store i32 %799, i32* %804, align 4
  %805 = sub i32 0, %799
  %806 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %801, i32 0, i32 2
  store i32 %805, i32* %806, align 4
  %807 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %801, i32 0, i32 0
  %808 = load i1, i1* %807, align 1
  %809 = insertvalue { i1, i32, i32 } undef, i1 %808, 0
  %810 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %801, i32 0, i32 2
  %811 = load i32, i32* %810, align 4
  %812 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %801, i32 0, i32 1
  %813 = load i32, i32* %812, align 4
  %814 = insertvalue { i1, i32, i32 } %809, i32 %813, 1
  %815 = insertvalue { i1, i32, i32 } %814, i32 %811, 2
  %816 = call i64 @nish_arena_mark()
  %817 = call i8* @show({ i1, i32, i32 } %815)
  %818 = call i8* @nish_arena_keep(i64 %816, i8* %817)
  call void @nish_print(i8* %818)
  %819 = load i32, i32* %a.addr, align 4
  %820 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %821 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %822 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %823 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %824 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %825 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 0
  store i64 2, i64* %825, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %826 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 1
  store i64 2, i64* %826, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %827 = bitcast [2 x i32]* %arr.data.17 to i8*
  %828 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 2
  store i8* %827, i8** %828, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %829 = bitcast i8* %827 to i32*
  %830 = getelementptr inbounds i32, i32* %829, i64 0
  store i32 0, i32* %830, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %831 = getelementptr inbounds i32, i32* %829, i64 1
  store i32 -1, i32* %831, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %832 = call i32 @nish_udp_send_batch(i32 %819, %struct.nish_array* %820, %struct.nish_array* %821, %struct.nish_array* %822, %struct.nish_array* %823, %struct.nish_array* %824, %struct.nish_array* %arr.hdr.17, i32 2)
  %833 = call i8* @nish_alloc_struct(i64 12)
  %834 = bitcast i8* %833 to %struct.nish_result.i32.i32*
  %835 = icmp sge i32 %832, 0
  %836 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %834, i32 0, i32 0
  store i1 %835, i1* %836, align 1
  %837 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %834, i32 0, i32 1
  store i32 %832, i32* %837, align 4
  %838 = sub i32 0, %832
  %839 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %834, i32 0, i32 2
  store i32 %838, i32* %839, align 4
  %840 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %834, i32 0, i32 0
  %841 = load i1, i1* %840, align 1
  %842 = insertvalue { i1, i32, i32 } undef, i1 %841, 0
  %843 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %834, i32 0, i32 2
  %844 = load i32, i32* %843, align 4
  %845 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %834, i32 0, i32 1
  %846 = load i32, i32* %845, align 4
  %847 = insertvalue { i1, i32, i32 } %842, i32 %846, 1
  %848 = insertvalue { i1, i32, i32 } %847, i32 %844, 2
  %849 = call i64 @nish_arena_mark()
  %850 = call i8* @show({ i1, i32, i32 } %848)
  %851 = call i8* @nish_arena_keep(i64 %849, i8* %850)
  call void @nish_print(i8* %851)
  %852 = load i32, i32* %a.addr, align 4
  %853 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %854 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %855 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %856 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %857 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %858 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.18, i64 0, i32 0
  store i64 2, i64* %858, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %859 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.18, i64 0, i32 1
  store i64 2, i64* %859, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %860 = bitcast [2 x i32]* %arr.data.18 to i8*
  %861 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.18, i64 0, i32 2
  store i8* %860, i8** %861, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %862 = bitcast i8* %860 to i32*
  %863 = getelementptr inbounds i32, i32* %862, i64 0
  store i32 0, i32* %863, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %864 = getelementptr inbounds i32, i32* %862, i64 1
  store i32 65536, i32* %864, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %865 = call i32 @nish_udp_send_batch(i32 %852, %struct.nish_array* %853, %struct.nish_array* %854, %struct.nish_array* %855, %struct.nish_array* %856, %struct.nish_array* %857, %struct.nish_array* %arr.hdr.18, i32 2)
  %866 = call i8* @nish_alloc_struct(i64 12)
  %867 = bitcast i8* %866 to %struct.nish_result.i32.i32*
  %868 = icmp sge i32 %865, 0
  %869 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %867, i32 0, i32 0
  store i1 %868, i1* %869, align 1
  %870 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %867, i32 0, i32 1
  store i32 %865, i32* %870, align 4
  %871 = sub i32 0, %865
  %872 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %867, i32 0, i32 2
  store i32 %871, i32* %872, align 4
  %873 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %867, i32 0, i32 0
  %874 = load i1, i1* %873, align 1
  %875 = insertvalue { i1, i32, i32 } undef, i1 %874, 0
  %876 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %867, i32 0, i32 2
  %877 = load i32, i32* %876, align 4
  %878 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %867, i32 0, i32 1
  %879 = load i32, i32* %878, align 4
  %880 = insertvalue { i1, i32, i32 } %875, i32 %879, 1
  %881 = insertvalue { i1, i32, i32 } %880, i32 %877, 2
  %882 = call i64 @nish_arena_mark()
  %883 = call i8* @show({ i1, i32, i32 } %881)
  %884 = call i8* @nish_arena_keep(i64 %882, i8* %883)
  call void @nish_print(i8* %884)
  %885 = load i32, i32* %b.addr, align 4
  %886 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %887 = load i32, i32* %stride.addr, align 4
  %888 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %889 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %890 = call i32 @nish_udp_recv_batch(i32 %885, %struct.nish_array* %886, i32 %887, i32 -1, %struct.nish_array* %888, %struct.nish_array* %889)
  %891 = call i8* @nish_alloc_struct(i64 12)
  %892 = bitcast i8* %891 to %struct.nish_result.i32.i32*
  %893 = icmp sge i32 %890, 0
  %894 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %892, i32 0, i32 0
  store i1 %893, i1* %894, align 1
  %895 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %892, i32 0, i32 1
  store i32 %890, i32* %895, align 4
  %896 = sub i32 0, %890
  %897 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %892, i32 0, i32 2
  store i32 %896, i32* %897, align 4
  %898 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %892, i32 0, i32 0
  %899 = load i1, i1* %898, align 1
  %900 = insertvalue { i1, i32, i32 } undef, i1 %899, 0
  %901 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %892, i32 0, i32 2
  %902 = load i32, i32* %901, align 4
  %903 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %892, i32 0, i32 1
  %904 = load i32, i32* %903, align 4
  %905 = insertvalue { i1, i32, i32 } %900, i32 %904, 1
  %906 = insertvalue { i1, i32, i32 } %905, i32 %902, 2
  %907 = call i64 @nish_arena_mark()
  %908 = call i8* @show({ i1, i32, i32 } %906)
  %909 = call i8* @nish_arena_keep(i64 %907, i8* %908)
  call void @nish_print(i8* %909)
  %910 = load i32, i32* %b.addr, align 4
  %911 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %912 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %913 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %914 = call i32 @nish_udp_recv_batch(i32 %910, %struct.nish_array* %911, i32 -1, i32 2, %struct.nish_array* %912, %struct.nish_array* %913)
  %915 = call i8* @nish_alloc_struct(i64 12)
  %916 = bitcast i8* %915 to %struct.nish_result.i32.i32*
  %917 = icmp sge i32 %914, 0
  %918 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %916, i32 0, i32 0
  store i1 %917, i1* %918, align 1
  %919 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %916, i32 0, i32 1
  store i32 %914, i32* %919, align 4
  %920 = sub i32 0, %914
  %921 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %916, i32 0, i32 2
  store i32 %920, i32* %921, align 4
  %922 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %916, i32 0, i32 0
  %923 = load i1, i1* %922, align 1
  %924 = insertvalue { i1, i32, i32 } undef, i1 %923, 0
  %925 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %916, i32 0, i32 2
  %926 = load i32, i32* %925, align 4
  %927 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %916, i32 0, i32 1
  %928 = load i32, i32* %927, align 4
  %929 = insertvalue { i1, i32, i32 } %924, i32 %928, 1
  %930 = insertvalue { i1, i32, i32 } %929, i32 %926, 2
  %931 = call i64 @nish_arena_mark()
  %932 = call i8* @show({ i1, i32, i32 } %930)
  %933 = call i8* @nish_arena_keep(i64 %931, i8* %932)
  call void @nish_print(i8* %933)
  %934 = load i32, i32* %b.addr, align 4
  %935 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %936 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %937 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %938 = call i32 @nish_udp_recv_batch(i32 %934, %struct.nish_array* %935, i32 0, i32 2, %struct.nish_array* %936, %struct.nish_array* %937)
  %939 = call i8* @nish_alloc_struct(i64 12)
  %940 = bitcast i8* %939 to %struct.nish_result.i32.i32*
  %941 = icmp sge i32 %938, 0
  %942 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %940, i32 0, i32 0
  store i1 %941, i1* %942, align 1
  %943 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %940, i32 0, i32 1
  store i32 %938, i32* %943, align 4
  %944 = sub i32 0, %938
  %945 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %940, i32 0, i32 2
  store i32 %944, i32* %945, align 4
  %946 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %940, i32 0, i32 0
  %947 = load i1, i1* %946, align 1
  %948 = insertvalue { i1, i32, i32 } undef, i1 %947, 0
  %949 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %940, i32 0, i32 2
  %950 = load i32, i32* %949, align 4
  %951 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %940, i32 0, i32 1
  %952 = load i32, i32* %951, align 4
  %953 = insertvalue { i1, i32, i32 } %948, i32 %952, 1
  %954 = insertvalue { i1, i32, i32 } %953, i32 %950, 2
  %955 = call i64 @nish_arena_mark()
  %956 = call i8* @show({ i1, i32, i32 } %954)
  %957 = call i8* @nish_arena_keep(i64 %955, i8* %956)
  call void @nish_print(i8* %957)
  %958 = load i32, i32* %b.addr, align 4
  %959 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %960 = load i32, i32* %stride.addr, align 4
  %961 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %962 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %963 = call i32 @nish_udp_recv_batch(i32 %958, %struct.nish_array* %959, i32 %960, i32 201, %struct.nish_array* %961, %struct.nish_array* %962)
  %964 = call i8* @nish_alloc_struct(i64 12)
  %965 = bitcast i8* %964 to %struct.nish_result.i32.i32*
  %966 = icmp sge i32 %963, 0
  %967 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %965, i32 0, i32 0
  store i1 %966, i1* %967, align 1
  %968 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %965, i32 0, i32 1
  store i32 %963, i32* %968, align 4
  %969 = sub i32 0, %963
  %970 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %965, i32 0, i32 2
  store i32 %969, i32* %970, align 4
  %971 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %965, i32 0, i32 0
  %972 = load i1, i1* %971, align 1
  %973 = insertvalue { i1, i32, i32 } undef, i1 %972, 0
  %974 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %965, i32 0, i32 2
  %975 = load i32, i32* %974, align 4
  %976 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %965, i32 0, i32 1
  %977 = load i32, i32* %976, align 4
  %978 = insertvalue { i1, i32, i32 } %973, i32 %977, 1
  %979 = insertvalue { i1, i32, i32 } %978, i32 %975, 2
  %980 = call i64 @nish_arena_mark()
  %981 = call i8* @show({ i1, i32, i32 } %979)
  %982 = call i8* @nish_arena_keep(i64 %980, i8* %981)
  call void @nish_print(i8* %982)
  %983 = load i32, i32* %b.addr, align 4
  %984 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %985 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %986 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %987 = call i32 @nish_udp_recv_batch(i32 %983, %struct.nish_array* %984, i32 1073741824, i32 4, %struct.nish_array* %985, %struct.nish_array* %986)
  %988 = call i8* @nish_alloc_struct(i64 12)
  %989 = bitcast i8* %988 to %struct.nish_result.i32.i32*
  %990 = icmp sge i32 %987, 0
  %991 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %989, i32 0, i32 0
  store i1 %990, i1* %991, align 1
  %992 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %989, i32 0, i32 1
  store i32 %987, i32* %992, align 4
  %993 = sub i32 0, %987
  %994 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %989, i32 0, i32 2
  store i32 %993, i32* %994, align 4
  %995 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %989, i32 0, i32 0
  %996 = load i1, i1* %995, align 1
  %997 = insertvalue { i1, i32, i32 } undef, i1 %996, 0
  %998 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %989, i32 0, i32 2
  %999 = load i32, i32* %998, align 4
  %1000 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %989, i32 0, i32 1
  %1001 = load i32, i32* %1000, align 4
  %1002 = insertvalue { i1, i32, i32 } %997, i32 %1001, 1
  %1003 = insertvalue { i1, i32, i32 } %1002, i32 %999, 2
  %1004 = call i64 @nish_arena_mark()
  %1005 = call i8* @show({ i1, i32, i32 } %1003)
  %1006 = call i8* @nish_arena_keep(i64 %1004, i8* %1005)
  call void @nish_print(i8* %1006)
  %1007 = load i32, i32* %b.addr, align 4
  %1008 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1009 = load i32, i32* %stride.addr, align 4
  %1010 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %1011 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1012 = call i32 @nish_udp_recv_batch(i32 %1007, %struct.nish_array* %1008, i32 %1009, i32 2, %struct.nish_array* %1010, %struct.nish_array* %1011)
  %1013 = call i8* @nish_alloc_struct(i64 12)
  %1014 = bitcast i8* %1013 to %struct.nish_result.i32.i32*
  %1015 = icmp sge i32 %1012, 0
  %1016 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1014, i32 0, i32 0
  store i1 %1015, i1* %1016, align 1
  %1017 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1014, i32 0, i32 1
  store i32 %1012, i32* %1017, align 4
  %1018 = sub i32 0, %1012
  %1019 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1014, i32 0, i32 2
  store i32 %1018, i32* %1019, align 4
  %1020 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1014, i32 0, i32 0
  %1021 = load i1, i1* %1020, align 1
  %1022 = insertvalue { i1, i32, i32 } undef, i1 %1021, 0
  %1023 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1014, i32 0, i32 2
  %1024 = load i32, i32* %1023, align 4
  %1025 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1014, i32 0, i32 1
  %1026 = load i32, i32* %1025, align 4
  %1027 = insertvalue { i1, i32, i32 } %1022, i32 %1026, 1
  %1028 = insertvalue { i1, i32, i32 } %1027, i32 %1024, 2
  %1029 = call i64 @nish_arena_mark()
  %1030 = call i8* @show({ i1, i32, i32 } %1028)
  %1031 = call i8* @nish_arena_keep(i64 %1029, i8* %1030)
  call void @nish_print(i8* %1031)
  %1032 = load i32, i32* %b.addr, align 4
  %1033 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1034 = load i32, i32* %stride.addr, align 4
  %1035 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1036 = load %struct.nish_array*, %struct.nish_array** %toB.addr, align 8
  %1037 = call i32 @nish_udp_recv_batch(i32 %1032, %struct.nish_array* %1033, i32 %1034, i32 2, %struct.nish_array* %1035, %struct.nish_array* %1036)
  %1038 = call i8* @nish_alloc_struct(i64 12)
  %1039 = bitcast i8* %1038 to %struct.nish_result.i32.i32*
  %1040 = icmp sge i32 %1037, 0
  %1041 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1039, i32 0, i32 0
  store i1 %1040, i1* %1041, align 1
  %1042 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1039, i32 0, i32 1
  store i32 %1037, i32* %1042, align 4
  %1043 = sub i32 0, %1037
  %1044 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1039, i32 0, i32 2
  store i32 %1043, i32* %1044, align 4
  %1045 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1039, i32 0, i32 0
  %1046 = load i1, i1* %1045, align 1
  %1047 = insertvalue { i1, i32, i32 } undef, i1 %1046, 0
  %1048 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1039, i32 0, i32 2
  %1049 = load i32, i32* %1048, align 4
  %1050 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1039, i32 0, i32 1
  %1051 = load i32, i32* %1050, align 4
  %1052 = insertvalue { i1, i32, i32 } %1047, i32 %1051, 1
  %1053 = insertvalue { i1, i32, i32 } %1052, i32 %1049, 2
  %1054 = call i64 @nish_arena_mark()
  %1055 = call i8* @show({ i1, i32, i32 } %1053)
  %1056 = call i8* @nish_arena_keep(i64 %1054, i8* %1055)
  call void @nish_print(i8* %1056)
  %1057 = load i32, i32* %b.addr, align 4
  %1058 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1059 = load i32, i32* %stride.addr, align 4
  %1060 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1061 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1062 = call i32 @nish_udp_recv_batch(i32 %1057, %struct.nish_array* %1058, i32 %1059, i32 2, %struct.nish_array* %1060, %struct.nish_array* %1061)
  %1063 = call i8* @nish_alloc_struct(i64 12)
  %1064 = bitcast i8* %1063 to %struct.nish_result.i32.i32*
  %1065 = icmp sge i32 %1062, 0
  %1066 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1064, i32 0, i32 0
  store i1 %1065, i1* %1066, align 1
  %1067 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1064, i32 0, i32 1
  store i32 %1062, i32* %1067, align 4
  %1068 = sub i32 0, %1062
  %1069 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1064, i32 0, i32 2
  store i32 %1068, i32* %1069, align 4
  %1070 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1064, i32 0, i32 0
  %1071 = load i1, i1* %1070, align 1
  %1072 = insertvalue { i1, i32, i32 } undef, i1 %1071, 0
  %1073 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1064, i32 0, i32 2
  %1074 = load i32, i32* %1073, align 4
  %1075 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1064, i32 0, i32 1
  %1076 = load i32, i32* %1075, align 4
  %1077 = insertvalue { i1, i32, i32 } %1072, i32 %1076, 1
  %1078 = insertvalue { i1, i32, i32 } %1077, i32 %1074, 2
  %1079 = call i64 @nish_arena_mark()
  %1080 = call i8* @show({ i1, i32, i32 } %1078)
  %1081 = call i8* @nish_arena_keep(i64 %1079, i8* %1080)
  %1082 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.16 to i8*), i8* %1081)
  %1083 = call i8* @nish_str_concat(i8* %1082, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %1084 = load i32, i32* %c.addr, align 4
  %1085 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1086 = load i32, i32* %stride.addr, align 4
  %1087 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1088 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1089 = call i32 @nish_udp_recv_batch(i32 %1084, %struct.nish_array* %1085, i32 %1086, i32 2, %struct.nish_array* %1087, %struct.nish_array* %1088)
  %1090 = call i8* @nish_alloc_struct(i64 12)
  %1091 = bitcast i8* %1090 to %struct.nish_result.i32.i32*
  %1092 = icmp sge i32 %1089, 0
  %1093 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1091, i32 0, i32 0
  store i1 %1092, i1* %1093, align 1
  %1094 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1091, i32 0, i32 1
  store i32 %1089, i32* %1094, align 4
  %1095 = sub i32 0, %1089
  %1096 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1091, i32 0, i32 2
  store i32 %1095, i32* %1096, align 4
  %1097 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1091, i32 0, i32 0
  %1098 = load i1, i1* %1097, align 1
  %1099 = insertvalue { i1, i32, i32 } undef, i1 %1098, 0
  %1100 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1091, i32 0, i32 2
  %1101 = load i32, i32* %1100, align 4
  %1102 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1091, i32 0, i32 1
  %1103 = load i32, i32* %1102, align 4
  %1104 = insertvalue { i1, i32, i32 } %1099, i32 %1103, 1
  %1105 = insertvalue { i1, i32, i32 } %1104, i32 %1101, 2
  %1106 = call i64 @nish_arena_mark()
  %1107 = call i8* @show({ i1, i32, i32 } %1105)
  %1108 = call i8* @nish_arena_keep(i64 %1106, i8* %1107)
  %1109 = call i8* @nish_str_concat(i8* %1083, i8* %1108)
  call void @nish_print(i8* %1109)
  %1110 = call i8* @nish_alloc_struct(i64 24)
  %1111 = bitcast i8* %1110 to %struct.nish_array*
  %1112 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1111, i64 0, i32 0
  store i64 0, i64* %1112, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1113 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1111, i64 0, i32 1
  store i64 0, i64* %1113, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1114 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1111, i64 0, i32 2
  store i8* null, i8** %1114, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1111, %struct.nish_array** %empty.addr, align 8
  %1115 = call i8* @nish_alloc_struct(i64 24)
  %1116 = bitcast i8* %1115 to %struct.nish_array*
  %1117 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1116, i64 0, i32 0
  store i64 0, i64* %1117, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1118 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1116, i64 0, i32 1
  store i64 0, i64* %1118, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1119 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1116, i64 0, i32 2
  store i8* null, i8** %1119, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1116, %struct.nish_array** %none.addr, align 8
  %1120 = load i32, i32* %a.addr, align 4
  %1121 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %1122 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1123 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1124 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %1125 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1126 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1127 = call i32 @nish_udp_send_batch(i32 %1120, %struct.nish_array* %1121, %struct.nish_array* %1122, %struct.nish_array* %1123, %struct.nish_array* %1124, %struct.nish_array* %1125, %struct.nish_array* %1126, i32 0)
  %1128 = call i8* @nish_alloc_struct(i64 12)
  %1129 = bitcast i8* %1128 to %struct.nish_result.i32.i32*
  %1130 = icmp sge i32 %1127, 0
  %1131 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1129, i32 0, i32 0
  store i1 %1130, i1* %1131, align 1
  %1132 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1129, i32 0, i32 1
  store i32 %1127, i32* %1132, align 4
  %1133 = sub i32 0, %1127
  %1134 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1129, i32 0, i32 2
  store i32 %1133, i32* %1134, align 4
  %1135 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1129, i32 0, i32 0
  %1136 = load i1, i1* %1135, align 1
  %1137 = insertvalue { i1, i32, i32 } undef, i1 %1136, 0
  %1138 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1129, i32 0, i32 2
  %1139 = load i32, i32* %1138, align 4
  %1140 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1129, i32 0, i32 1
  %1141 = load i32, i32* %1140, align 4
  %1142 = insertvalue { i1, i32, i32 } %1137, i32 %1141, 1
  %1143 = insertvalue { i1, i32, i32 } %1142, i32 %1139, 2
  %1144 = call i64 @nish_arena_mark()
  %1145 = call i8* @show({ i1, i32, i32 } %1143)
  %1146 = call i8* @nish_arena_keep(i64 %1144, i8* %1145)
  %1147 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.17 to i8*), i8* %1146)
  %1148 = call i8* @nish_str_concat(i8* %1147, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %1149 = load i32, i32* %b.addr, align 4
  %1150 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %1151 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1152 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %1153 = call i32 @nish_udp_recv_batch(i32 %1149, %struct.nish_array* %1150, i32 0, i32 0, %struct.nish_array* %1151, %struct.nish_array* %1152)
  %1154 = call i8* @nish_alloc_struct(i64 12)
  %1155 = bitcast i8* %1154 to %struct.nish_result.i32.i32*
  %1156 = icmp sge i32 %1153, 0
  %1157 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1155, i32 0, i32 0
  store i1 %1156, i1* %1157, align 1
  %1158 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1155, i32 0, i32 1
  store i32 %1153, i32* %1158, align 4
  %1159 = sub i32 0, %1153
  %1160 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1155, i32 0, i32 2
  store i32 %1159, i32* %1160, align 4
  %1161 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1155, i32 0, i32 0
  %1162 = load i1, i1* %1161, align 1
  %1163 = insertvalue { i1, i32, i32 } undef, i1 %1162, 0
  %1164 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1155, i32 0, i32 2
  %1165 = load i32, i32* %1164, align 4
  %1166 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1155, i32 0, i32 1
  %1167 = load i32, i32* %1166, align 4
  %1168 = insertvalue { i1, i32, i32 } %1163, i32 %1167, 1
  %1169 = insertvalue { i1, i32, i32 } %1168, i32 %1165, 2
  %1170 = call i64 @nish_arena_mark()
  %1171 = call i8* @show({ i1, i32, i32 } %1169)
  %1172 = call i8* @nish_arena_keep(i64 %1170, i8* %1171)
  %1173 = call i8* @nish_str_concat(i8* %1148, i8* %1172)
  call void @nish_print(i8* %1173)
  %1174 = call i8* @nish_alloc_struct(i64 24)
  %1175 = bitcast i8* %1174 to %struct.nish_array*
  %1176 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1175, i64 0, i32 0
  store i64 1024, i64* %1176, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1177 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1175, i64 0, i32 1
  store i64 1024, i64* %1177, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1178 = call i8* @nish_alloc_struct(i64 1024)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1178, i8 0, i64 1024, i1 false), !alias.scope !4, !noalias !3
  %1179 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1175, i64 0, i32 2
  store i8* %1178, i8** %1179, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1175, %struct.nish_array** %wide.addr, align 8
  %1180 = call i8* @nish_alloc_struct(i64 24)
  %1181 = bitcast i8* %1180 to %struct.nish_array*
  %1182 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1181, i64 0, i32 0
  store i64 1024, i64* %1182, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1183 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1181, i64 0, i32 1
  store i64 1024, i64* %1183, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1184 = mul i64 1024, 4
  %1185 = call i8* @nish_alloc_struct(i64 %1184)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1185, i8 0, i64 %1184, i1 false), !alias.scope !4, !noalias !3
  %1186 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1181, i64 0, i32 2
  store i8* %1185, i8** %1186, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1181, %struct.nish_array** %wideLens.addr, align 8
  %1187 = mul nsw i32 1024, 18
  %1188 = sext i32 %1187 to i64
  %1189 = icmp ule i64 %1188, 2147483647
  br i1 %1189, label %len.ok.2, label %len.fail.2

len.fail.2:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.9 to i8*))
  unreachable

len.ok.2:
  %1190 = call i8* @nish_alloc_struct(i64 24)
  %1191 = bitcast i8* %1190 to %struct.nish_array*
  %1192 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1191, i64 0, i32 0
  store i64 %1188, i64* %1192, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1193 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1191, i64 0, i32 1
  store i64 %1188, i64* %1193, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1194 = call i8* @nish_alloc_struct(i64 %1188)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1194, i8 0, i64 %1188, i1 false), !alias.scope !4, !noalias !3
  %1195 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1191, i64 0, i32 2
  store i8* %1194, i8** %1195, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1191, %struct.nish_array** %wideFrom.addr, align 8
  %1196 = load i32, i32* %b.addr, align 4
  %1197 = load %struct.nish_array*, %struct.nish_array** %wide.addr, align 8
  %1198 = load %struct.nish_array*, %struct.nish_array** %wideLens.addr, align 8
  %1199 = load %struct.nish_array*, %struct.nish_array** %wideFrom.addr, align 8
  %1200 = call i32 @nish_udp_recv_batch(i32 %1196, %struct.nish_array* %1197, i32 1, i32 2000, %struct.nish_array* %1198, %struct.nish_array* %1199)
  %1201 = call i8* @nish_alloc_struct(i64 12)
  %1202 = bitcast i8* %1201 to %struct.nish_result.i32.i32*
  %1203 = icmp sge i32 %1200, 0
  %1204 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1202, i32 0, i32 0
  store i1 %1203, i1* %1204, align 1
  %1205 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1202, i32 0, i32 1
  store i32 %1200, i32* %1205, align 4
  %1206 = sub i32 0, %1200
  %1207 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1202, i32 0, i32 2
  store i32 %1206, i32* %1207, align 4
  %1208 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1202, i32 0, i32 0
  %1209 = load i1, i1* %1208, align 1
  %1210 = insertvalue { i1, i32, i32 } undef, i1 %1209, 0
  %1211 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1202, i32 0, i32 2
  %1212 = load i32, i32* %1211, align 4
  %1213 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1202, i32 0, i32 1
  %1214 = load i32, i32* %1213, align 4
  %1215 = insertvalue { i1, i32, i32 } %1210, i32 %1214, 1
  %1216 = insertvalue { i1, i32, i32 } %1215, i32 %1212, 2
  %1217 = call i64 @nish_arena_mark()
  %1218 = call i8* @show({ i1, i32, i32 } %1216)
  %1219 = call i8* @nish_arena_keep(i64 %1217, i8* %1218)
  %1220 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.18 to i8*), i8* %1219)
  call void @nish_print(i8* %1220)
  %1221 = load i32, i32* %a.addr, align 4
  %1222 = call i32 @nish_net_close(i32 %1221)
  %1223 = load i32, i32* %b.addr, align 4
  %1224 = call i32 @nish_net_close(i32 %1223)
  %1225 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1222, i32 %1224)
  %1226 = extractvalue { i32, i1 } %1225, 0
  %1227 = extractvalue { i32, i1 } %1225, 1
  br i1 %1227, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %1228 = load i32, i32* %c.addr, align 4
  %1229 = call i32 @nish_net_close(i32 %1228)
  %1230 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1226, i32 %1229)
  %1231 = extractvalue { i32, i1 } %1230, 0
  %1232 = extractvalue { i32, i1 } %1230, 1
  br i1 %1232, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %1233 = call i8* @nish_str_from_i32(i32 %1231)
  call void @nish_print(i8* %1233)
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

!llvm.module.flags = !{!21, !22, !23, !24, !25}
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
!11 = !{!9, !8, i64 16}
!12 = !{!"element i8", !6, i64 0}
!13 = !{!12, !12, i64 0}
!14 = !{!9, !7, i64 8}
!15 = !{!"element i32", !6, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{!"element ptr", !6, i64 0}
!18 = !{!17, !17, i64 0}
!19 = !{!"element i1", !6, i64 0}
!20 = !{!19, !19, i64 0}
!21 = !{i32 8, !"cf-protection-branch", i32 1}
!22 = !{i32 8, !"cf-protection-return", i32 1}
!23 = !{i32 8, !"branch-target-enforcement", i32 1}
!24 = !{i32 8, !"sign-return-address", i32 1}
!25 = !{i32 4, !"probe-stack", !"inline-asm"}
