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
@.str.17 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"nothing taken \00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"zero \00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"clamped \00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"::1\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"send clamped \00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"fails first \00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"fails at 64 \00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"fails at 66 \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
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
declare noundef i32 @nish_udp_send_batch(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture readonly, %struct.nish_array* noundef nonnull align 8 nocapture readonly, %struct.nish_array* noundef nonnull align 8 nocapture readonly, %struct.nish_array* noundef nonnull align 8 nocapture readonly, %struct.nish_array* noundef nonnull align 8 nocapture readonly, %struct.nish_array* noundef nonnull align 8 nocapture readonly, %struct.nish_array* noundef nonnull align 8 nocapture readonly, i32 noundef) #0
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
  %8 = call i1 @llvm.expect.i1(i1 %7, i1 true)
  br i1 %8, label %if.then, label %if.end

if.then:
  %9 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  %10 = load i32, i32* %9, align 4
  %11 = call i8* @nish_str_from_i32(i32 %10)
  %12 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*), i8* %11)
  ret i8* %12

if.end:
  %13 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  %14 = load i32, i32* %13, align 4
  %15 = call i8* @nish_str_from_i32(i32 %14)
  %16 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* %15)
  ret i8* %16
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
  %arr.data.6 = alloca [200 x i8], align 8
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
  %arr.hdr.19 = alloca %struct.nish_array, align 8
  %arr.data.19 = alloca [2 x i32], align 8
  %arr.hdr.20 = alloca %struct.nish_array, align 8
  %arr.data.20 = alloca [2 x i32], align 8
  %empty.addr = alloca %struct.nish_array*, align 8
  %none.addr = alloca %struct.nish_array*, align 8
  %wide.addr = alloca %struct.nish_array*, align 8
  %narrow.addr = alloca %struct.nish_array*, align 8
  %wideLens.addr = alloca %struct.nish_array*, align 8
  %wideFrom.addr = alloca %struct.nish_array*, align 8
  %d.addr = alloca i32, align 4
  %toD.addr = alloca %struct.nish_array*, align 8
  %v6.addr = alloca %struct.nish_array*, align 8
  %zeros.addr = alloca %struct.nish_array*, align 8
  %ones.addr = alloca %struct.nish_array*, align 8
  %i.addr.3 = alloca i32, align 4
  %mixed.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.21 = alloca %struct.nish_array, align 8
  %arr.data.21 = alloca [36 x i8], align 8
  %at.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.22 = alloca %struct.nish_array, align 8
  %arr.data.22 = alloca [70 x i32], align 8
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
  %77 = load %struct.nish_array*, %struct.nish_array** %segs.addr, align 8
  %78 = call i32 @nish_udp_send_batch(i32 %70, %struct.nish_array* %71, %struct.nish_array* %72, %struct.nish_array* %73, %struct.nish_array* %74, %struct.nish_array* %75, %struct.nish_array* %76, %struct.nish_array* %77, i32 6)
  %79 = call i8* @nish_alloc_struct(i64 12)
  %80 = bitcast i8* %79 to %struct.nish_result.i32.i32*
  %81 = icmp sge i32 %78, 0
  %82 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %80, i32 0, i32 0
  store i1 %81, i1* %82, align 1
  %83 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %80, i32 0, i32 1
  store i32 %78, i32* %83, align 4
  %84 = sub i32 0, %78
  %85 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %80, i32 0, i32 2
  store i32 %84, i32* %85, align 4
  %86 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %80, i32 0, i32 0
  %87 = load i1, i1* %86, align 1
  %88 = insertvalue { i1, i32, i32 } undef, i1 %87, 0
  %89 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %80, i32 0, i32 2
  %90 = load i32, i32* %89, align 4
  %91 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %80, i32 0, i32 1
  %92 = load i32, i32* %91, align 4
  %93 = insertvalue { i1, i32, i32 } %88, i32 %92, 1
  %94 = insertvalue { i1, i32, i32 } %93, i32 %90, 2
  %95 = call i64 @nish_arena_mark()
  %96 = call i8* @show({ i1, i32, i32 } %94)
  %97 = call i8* @nish_arena_keep(i64 %95, i8* %96)
  %98 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*), i8* %97)
  call void @nish_print(i8* %98)
  %99 = load i32, i32* %b.addr, align 4
  %100 = load i32, i32* %a.addr, align 4
  %101 = call i32 @nish_net_local_port(i32 %100)
  %102 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %103 = load %struct.nish_array*, %struct.nish_array** %offs.addr, align 8
  %104 = load %struct.nish_array*, %struct.nish_array** %lens.addr, align 8
  %105 = call i64 @nish_arena_mark()
  %106 = call i8* @readBack(i32 %99, i32 %101, %struct.nish_array* %102, %struct.nish_array* %103, %struct.nish_array* %104, i32 0)
  %107 = call i8* @nish_arena_keep(i64 %105, i8* %106)
  %108 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.7 to i8*), i8* %107)
  call void @nish_print(i8* %108)
  %109 = load i32, i32* %c.addr, align 4
  %110 = load i32, i32* %a.addr, align 4
  %111 = call i32 @nish_net_local_port(i32 %110)
  %112 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %113 = load %struct.nish_array*, %struct.nish_array** %offs.addr, align 8
  %114 = load %struct.nish_array*, %struct.nish_array** %lens.addr, align 8
  %115 = call i64 @nish_arena_mark()
  %116 = call i8* @readBack(i32 %109, i32 %111, %struct.nish_array* %112, %struct.nish_array* %113, %struct.nish_array* %114, i32 1)
  %117 = call i8* @nish_arena_keep(i64 %115, i8* %116)
  %118 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*), i8* %117)
  call void @nish_print(i8* %118)
  %119 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 9, i64* %119, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %120 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 9, i64* %120, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %121 = bitcast [9 x i8]* %arr.data.5 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %121, i8 0, i64 9, i1 false), !alias.scope !4, !noalias !3
  %122 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %121, i8** %122, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.5, %struct.nish_array** %one.addr, align 8
  %123 = sext i32 18 to i64
  %124 = call i8* @nish_alloc_struct(i64 24)
  %125 = bitcast i8* %124 to %struct.nish_array*
  %126 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %125, i64 0, i32 0
  store i64 %123, i64* %126, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %127 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %125, i64 0, i32 1
  store i64 %123, i64* %127, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %128 = call i8* @nish_alloc_struct(i64 %123)
  call void @llvm.memset.p0i8.i64(i8* align 8 %128, i8 0, i64 %123, i1 false), !alias.scope !4, !noalias !3
  %129 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %125, i64 0, i32 2
  store i8* %128, i8** %129, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %125, %struct.nish_array** %toB.addr, align 8
  %130 = load %struct.nish_array*, %struct.nish_array** %toB.addr, align 8
  %131 = load i32, i32* %b.addr, align 4
  %132 = call i32 @nish_net_local_port(i32 %131)
  %133 = call i32 @nish_net_address(%struct.nish_array* %130, i8* bitcast ({ i64, [10 x i8] }* @.str.2 to i8*), i32 %132)
  store i32 0, i32* %i.addr.1, align 4
  %134 = load %struct.nish_array*, %struct.nish_array** %one.addr, align 8
  %135 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %134, i64 0, i32 0
  %136 = load i64, i64* %135, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %137 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %134, i64 0, i32 2
  %138 = load i8*, i8** %137, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.1

for.cond.1:
  %139 = load i32, i32* %i.addr.1, align 4
  %140 = icmp slt i32 %139, 200
  br i1 %140, label %for.body.1, label %for.end.1

for.body.1:
  %141 = load i32, i32* %i.addr.1, align 4
  %142 = trunc i32 %141 to i8
  %143 = icmp ult i64 0, %136
  br i1 %143, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %136)
  unreachable

bounds.ok:
  %144 = bitcast i8* %138 to i8*
  %145 = getelementptr inbounds i8, i8* %144, i64 0
  store i8 %142, i8* %145, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %146 = load i32, i32* %i.addr.1, align 4
  %147 = srem i32 %146, 2
  %148 = icmp eq i32 %147, 0
  br i1 %148, label %cond.true, label %cond.false

cond.true:
  %149 = load i32, i32* %a.addr, align 4
  br label %cond.end

cond.false:
  %150 = load i32, i32* %c.addr, align 4
  br label %cond.end

cond.end:
  %151 = phi i32 [ %149, %cond.true ], [ %150, %cond.false ]
  %152 = load %struct.nish_array*, %struct.nish_array** %one.addr, align 8
  %153 = load i32, i32* %i.addr.1, align 4
  %154 = srem i32 %153, 9
  %155 = add nsw i32 %154, 1
  %156 = sext i32 %155 to i64
  %157 = load %struct.nish_array*, %struct.nish_array** %toB.addr, align 8
  %158 = add i64 0, %156
  %159 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %152, i64 0, i32 0
  %160 = load i64, i64* %159, align 8
  %161 = icmp ule i64 0, %158
  %162 = icmp ule i64 %158, %160
  %163 = and i1 %161, %162
  br i1 %163, label %net.ok, label %net.fail

net.fail:
  call void @nish_panic_slice(i64 0, i64 %158, i64 %160)
  unreachable

net.ok:
  %164 = call i32 @nish_udp_send_to(i32 %151, %struct.nish_array* %152, i64 0, i64 %156, %struct.nish_array* %157, i32 0, i32 0)
  br label %for.inc.1

for.inc.1:
  %165 = load i32, i32* %i.addr.1, align 4
  %166 = add nsw i32 %165, 1
  store i32 %166, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  store i32 16, i32* %stride.addr, align 4
  %167 = load i32, i32* %stride.addr, align 4
  %168 = mul nsw i32 200, %167
  %169 = sext i32 %168 to i64
  %170 = icmp ule i64 %169, 2147483647
  br i1 %170, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.9 to i8*))
  unreachable

len.ok:
  %171 = call i8* @nish_alloc_struct(i64 24)
  %172 = bitcast i8* %171 to %struct.nish_array*
  %173 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %172, i64 0, i32 0
  store i64 %169, i64* %173, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %174 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %172, i64 0, i32 1
  store i64 %169, i64* %174, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %175 = call i8* @nish_alloc_struct(i64 %169)
  call void @llvm.memset.p0i8.i64(i8* align 8 %175, i8 0, i64 %169, i1 false), !alias.scope !4, !noalias !3
  %176 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %172, i64 0, i32 2
  store i8* %175, i8** %176, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %172, %struct.nish_array** %many.addr, align 8
  %177 = call i8* @nish_alloc_struct(i64 24)
  %178 = bitcast i8* %177 to %struct.nish_array*
  %179 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %178, i64 0, i32 0
  store i64 200, i64* %179, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %180 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %178, i64 0, i32 1
  store i64 200, i64* %180, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %181 = mul i64 200, 4
  %182 = call i8* @nish_alloc_struct(i64 %181)
  call void @llvm.memset.p0i8.i64(i8* align 8 %182, i8 0, i64 %181, i1 false), !alias.scope !4, !noalias !3
  %183 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %178, i64 0, i32 2
  store i8* %182, i8** %183, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %178, %struct.nish_array** %got.addr, align 8
  %184 = mul nsw i32 200, 18
  %185 = sext i32 %184 to i64
  %186 = icmp ule i64 %185, 2147483647
  br i1 %186, label %len.ok.1, label %len.fail.1

len.fail.1:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.9 to i8*))
  unreachable

len.ok.1:
  %187 = call i8* @nish_alloc_struct(i64 24)
  %188 = bitcast i8* %187 to %struct.nish_array*
  %189 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %188, i64 0, i32 0
  store i64 %185, i64* %189, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %190 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %188, i64 0, i32 1
  store i64 %185, i64* %190, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %191 = call i8* @nish_alloc_struct(i64 %185)
  call void @llvm.memset.p0i8.i64(i8* align 8 %191, i8 0, i64 %185, i1 false), !alias.scope !4, !noalias !3
  %192 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %188, i64 0, i32 2
  store i8* %191, i8** %192, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %188, %struct.nish_array** %from.addr, align 8
  %193 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 200, i64* %193, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %194 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 200, i64* %194, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %195 = bitcast [200 x i8]* %arr.data.6 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %195, i8 0, i64 200, i1 false), !alias.scope !4, !noalias !3
  %196 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %195, i8** %196, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.6, %struct.nish_array** %seen.addr, align 8
  store i32 0, i32* %total.addr, align 4
  store i32 0, i32* %calls.addr, align 4
  store i1 true, i1* %intact.addr, align 1
  %197 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %198 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %197, i64 0, i32 0
  %199 = load i64, i64* %198, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %200 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %197, i64 0, i32 2
  %201 = load i8*, i8** %200, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %202 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %203 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %202, i64 0, i32 0
  %204 = load i64, i64* %203, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %205 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %202, i64 0, i32 2
  %206 = load i8*, i8** %205, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %207 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %208 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %207, i64 0, i32 0
  %209 = load i64, i64* %208, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %210 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %207, i64 0, i32 2
  %211 = load i8*, i8** %210, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %while.cond

while.cond:
  %212 = load i32, i32* %total.addr, align 4
  %213 = icmp slt i32 %212, 200
  br i1 %213, label %land.rhs, label %land.end

land.rhs:
  %214 = load i1, i1* %intact.addr, align 1
  br label %land.end

land.end:
  %215 = phi i1 [ false, %while.cond ], [ %214, %land.rhs ]
  br i1 %215, label %while.body, label %while.end

while.body:
  %216 = load i32, i32* %b.addr, align 4
  %217 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %218 = load i32, i32* %stride.addr, align 4
  %219 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %220 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %221 = call i32 @nish_udp_recv_batch(i32 %216, %struct.nish_array* %217, i32 %218, i32 200, %struct.nish_array* %219, %struct.nish_array* %220)
  %222 = call i8* @nish_alloc_struct(i64 12)
  %223 = bitcast i8* %222 to %struct.nish_result.i32.i32*
  %224 = icmp sge i32 %221, 0
  %225 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %223, i32 0, i32 0
  store i1 %224, i1* %225, align 1
  %226 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %223, i32 0, i32 1
  store i32 %221, i32* %226, align 4
  %227 = sub i32 0, %221
  %228 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %223, i32 0, i32 2
  store i32 %227, i32* %228, align 4
  store %struct.nish_result.i32.i32* %223, %struct.nish_result.i32.i32** %r.addr, align 8
  %229 = load i32, i32* %calls.addr, align 4
  %230 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %229, i32 1)
  %231 = extractvalue { i32, i1 } %230, 0
  %232 = extractvalue { i32, i1 } %230, 1
  br i1 %232, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %231, i32* %calls.addr, align 4
  %233 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %234 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %233, i32 0, i32 0
  %235 = load i1, i1* %234, align 1
  %236 = call i1 @llvm.expect.i1(i1 %235, i1 true)
  br i1 %236, label %if.then, label %if.else

if.then:
  store i32 0, i32* %k.addr, align 4
  %237 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %238 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %237, i64 0, i32 0
  %239 = load i64, i64* %238, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %240 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %237, i64 0, i32 2
  %241 = load i8*, i8** %240, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %242 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %243 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %242, i64 0, i32 0
  %244 = load i64, i64* %243, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %245 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %242, i64 0, i32 2
  %246 = load i8*, i8** %245, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %247 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %248 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %247, i64 0, i32 0
  %249 = load i64, i64* %248, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %250 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %247, i64 0, i32 2
  %251 = load i8*, i8** %250, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.2

for.cond.2:
  %252 = load i32, i32* %k.addr, align 4
  %253 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %254 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %253, i32 0, i32 1
  %255 = load i32, i32* %254, align 4
  %256 = icmp slt i32 %252, %255
  br i1 %256, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %257 = load i32, i32* %k.addr, align 4
  %258 = trunc i64 %239 to i32
  %259 = icmp slt i32 %257, %258
  br label %land.end.2

land.end.2:
  %260 = phi i1 [ false, %for.cond.2 ], [ %259, %land.rhs.2 ]
  br i1 %260, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %261 = load i32, i32* %k.addr, align 4
  %262 = icmp slt i32 %261, 200
  br label %land.end.1

land.end.1:
  %263 = phi i1 [ false, %land.end.2 ], [ %262, %land.rhs.1 ]
  br i1 %263, label %for.body.2, label %for.end.2

for.body.2:
  %264 = load i32, i32* %k.addr, align 4
  %265 = load i32, i32* %stride.addr, align 4
  %266 = mul nsw i32 %264, %265
  %267 = sext i32 %266 to i64
  %268 = icmp ult i64 %267, %244
  br i1 %268, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %267, i64 %244)
  unreachable

bounds.ok.1:
  %269 = bitcast i8* %246 to i8*
  %270 = getelementptr inbounds i8, i8* %269, i64 %267
  %271 = load i8, i8* %270, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %272 = zext i8 %271 to i32
  store i32 %272, i32* %i.addr.2, align 4
  %273 = load i32, i32* %i.addr.2, align 4
  %274 = srem i32 %273, 2
  %275 = icmp eq i32 %274, 0
  br i1 %275, label %cond.true.1, label %cond.false.1

cond.true.1:
  %276 = load i32, i32* %a.addr, align 4
  %277 = call i32 @nish_net_local_port(i32 %276)
  br label %cond.end.1

cond.false.1:
  %278 = load i32, i32* %c.addr, align 4
  %279 = call i32 @nish_net_local_port(i32 %278)
  br label %cond.end.1

cond.end.1:
  %280 = phi i32 [ %277, %cond.true.1 ], [ %279, %cond.false.1 ]
  store i32 %280, i32* %sender.addr, align 4
  %281 = load i1, i1* %intact.addr, align 1
  br i1 %281, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %282 = load i32, i32* %i.addr.2, align 4
  %283 = trunc i64 %249 to i32
  %284 = icmp slt i32 %282, %283
  br label %land.end.6

land.end.6:
  %285 = phi i1 [ false, %cond.end.1 ], [ %284, %land.rhs.6 ]
  br i1 %285, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %286 = load i32, i32* %i.addr.2, align 4
  %287 = sext i32 %286 to i64
  %288 = bitcast i8* %251 to i8*
  %289 = getelementptr inbounds i8, i8* %288, i64 %287
  %290 = load i8, i8* %289, align 1, !alias.scope !4, !noalias !3, !tbaa !20, !range !21
  %291 = trunc i8 %290 to i1
  %292 = xor i1 %291, true
  br label %land.end.5

land.end.5:
  %293 = phi i1 [ false, %land.end.6 ], [ %292, %land.rhs.5 ]
  br i1 %293, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %294 = load i32, i32* %k.addr, align 4
  %295 = sext i32 %294 to i64
  %296 = bitcast i8* %241 to i32*
  %297 = getelementptr inbounds i32, i32* %296, i64 %295
  %298 = load i32, i32* %297, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %299 = load i32, i32* %i.addr.2, align 4
  %300 = srem i32 %299, 9
  %301 = add nsw i32 %300, 1
  %302 = icmp eq i32 %298, %301
  br label %land.end.4

land.end.4:
  %303 = phi i1 [ false, %land.end.5 ], [ %302, %land.rhs.4 ]
  br i1 %303, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %304 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %305 = load i32, i32* %k.addr, align 4
  %306 = mul nsw i32 %305, 18
  %307 = call i32 @portOf(%struct.nish_array* %304, i32 %306)
  %308 = load i32, i32* %sender.addr, align 4
  %309 = icmp eq i32 %307, %308
  br label %land.end.3

land.end.3:
  %310 = phi i1 [ false, %land.end.4 ], [ %309, %land.rhs.3 ]
  store i1 %310, i1* %intact.addr, align 1
  %311 = load i32, i32* %i.addr.2, align 4
  %312 = trunc i64 %249 to i32
  %313 = icmp slt i32 %311, %312
  br i1 %313, label %if.then.1, label %if.end.1

if.then.1:
  %314 = load i32, i32* %i.addr.2, align 4
  %315 = sext i32 %314 to i64
  %316 = bitcast i8* %251 to i8*
  %317 = getelementptr inbounds i8, i8* %316, i64 %315
  %318 = zext i1 true to i8
  store i8 %318, i8* %317, align 1, !alias.scope !4, !noalias !3, !tbaa !20
  br label %if.end.1

if.end.1:
  br label %for.inc.2

for.inc.2:
  %319 = load i32, i32* %k.addr, align 4
  %320 = add nsw i32 %319, 1
  store i32 %320, i32* %k.addr, align 4
  br label %for.cond.2

for.end.2:
  %321 = load i32, i32* %total.addr, align 4
  %322 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %323 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %322, i32 0, i32 1
  %324 = load i32, i32* %323, align 4
  %325 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %321, i32 %324)
  %326 = extractvalue { i32, i1 } %325, 0
  %327 = extractvalue { i32, i1 } %325, 1
  br i1 %327, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %326, i32* %total.addr, align 4
  br label %if.end

if.else:
  %328 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %329 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %328, i32 0, i32 2
  %330 = load i32, i32* %329, align 4
  %331 = icmp eq i32 %330, 11
  store i1 %331, i1* %intact.addr, align 1
  br label %if.end

if.end:
  br label %while.cond

while.end:
  %332 = load i32, i32* %total.addr, align 4
  %333 = icmp eq i32 %332, 200
  br i1 %333, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %334 = load i1, i1* %intact.addr, align 1
  br label %land.end.7

land.end.7:
  %335 = phi i1 [ false, %while.end ], [ %334, %land.rhs.7 ]
  %336 = select i1 %335, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*)
  %337 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.10 to i8*), i8* %336)
  %338 = call i8* @nish_str_concat(i8* %337, i8* bitcast ({ i64, [14 x i8] }* @.str.13 to i8*))
  %339 = load i32, i32* %calls.addr, align 4
  %340 = icmp eq i32 %339, 1
  %341 = select i1 %340, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*)
  %342 = call i8* @nish_str_concat(i8* %338, i8* %341)
  call void @nish_print(i8* %342)
  %343 = load i32, i32* %b.addr, align 4
  %344 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %345 = load i32, i32* %stride.addr, align 4
  %346 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %347 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %348 = call i32 @nish_udp_recv_batch(i32 %343, %struct.nish_array* %344, i32 %345, i32 200, %struct.nish_array* %346, %struct.nish_array* %347)
  %349 = call i8* @nish_alloc_struct(i64 12)
  %350 = bitcast i8* %349 to %struct.nish_result.i32.i32*
  %351 = icmp sge i32 %348, 0
  %352 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %350, i32 0, i32 0
  store i1 %351, i1* %352, align 1
  %353 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %350, i32 0, i32 1
  store i32 %348, i32* %353, align 4
  %354 = sub i32 0, %348
  %355 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %350, i32 0, i32 2
  store i32 %354, i32* %355, align 4
  %356 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %350, i32 0, i32 0
  %357 = load i1, i1* %356, align 1
  %358 = insertvalue { i1, i32, i32 } undef, i1 %357, 0
  %359 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %350, i32 0, i32 2
  %360 = load i32, i32* %359, align 4
  %361 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %350, i32 0, i32 1
  %362 = load i32, i32* %361, align 4
  %363 = insertvalue { i1, i32, i32 } %358, i32 %362, 1
  %364 = insertvalue { i1, i32, i32 } %363, i32 %360, 2
  %365 = call i64 @nish_arena_mark()
  %366 = call i8* @show({ i1, i32, i32 } %364)
  %367 = call i8* @nish_arena_keep(i64 %365, i8* %366)
  %368 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*), i8* %367)
  call void @nish_print(i8* %368)
  %369 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 10, i64* %369, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %370 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 10, i64* %370, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %371 = bitcast [10 x i8]* %arr.data.7 to i8*
  %372 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %371, i8** %372, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %373 = bitcast i8* %371 to i8*
  %374 = getelementptr inbounds i8, i8* %373, i64 0
  store i8 9, i8* %374, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %375 = getelementptr inbounds i8, i8* %373, i64 1
  store i8 8, i8* %375, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %376 = getelementptr inbounds i8, i8* %373, i64 2
  store i8 7, i8* %376, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %377 = getelementptr inbounds i8, i8* %373, i64 3
  store i8 6, i8* %377, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %378 = getelementptr inbounds i8, i8* %373, i64 4
  store i8 5, i8* %378, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %379 = getelementptr inbounds i8, i8* %373, i64 5
  store i8 4, i8* %379, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %380 = getelementptr inbounds i8, i8* %373, i64 6
  store i8 3, i8* %380, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %381 = getelementptr inbounds i8, i8* %373, i64 7
  store i8 2, i8* %381, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %382 = getelementptr inbounds i8, i8* %373, i64 8
  store i8 1, i8* %382, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %383 = getelementptr inbounds i8, i8* %373, i64 9
  store i8 0, i8* %383, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  store %struct.nish_array* %arr.hdr.7, %struct.nish_array** %ten.addr, align 8
  %384 = load i32, i32* %a.addr, align 4
  %385 = load %struct.nish_array*, %struct.nish_array** %ten.addr, align 8
  %386 = load %struct.nish_array*, %struct.nish_array** %toB.addr, align 8
  %387 = call i32 @nish_udp_send_to(i32 %384, %struct.nish_array* %385, i64 0, i64 10, %struct.nish_array* %386, i32 0, i32 0)
  %388 = load i32, i32* %b.addr, align 4
  %389 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %390 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %391 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %392 = call i32 @nish_udp_recv_batch(i32 %388, %struct.nish_array* %389, i32 4, i32 1, %struct.nish_array* %390, %struct.nish_array* %391)
  %393 = call i8* @nish_alloc_struct(i64 12)
  %394 = bitcast i8* %393 to %struct.nish_result.i32.i32*
  %395 = icmp sge i32 %392, 0
  %396 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %394, i32 0, i32 0
  store i1 %395, i1* %396, align 1
  %397 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %394, i32 0, i32 1
  store i32 %392, i32* %397, align 4
  %398 = sub i32 0, %392
  %399 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %394, i32 0, i32 2
  store i32 %398, i32* %399, align 4
  store %struct.nish_result.i32.i32* %394, %struct.nish_result.i32.i32** %cut.addr, align 8
  br label %while.cond.1

while.cond.1:
  %400 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %cut.addr, align 8
  %401 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %400, i32 0, i32 0
  %402 = load i1, i1* %401, align 1
  %403 = xor i1 %402, true
  %404 = call i1 @llvm.expect.i1(i1 %403, i1 false)
  br i1 %404, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %405 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %cut.addr, align 8
  %406 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %405, i32 0, i32 2
  %407 = load i32, i32* %406, align 4
  %408 = icmp eq i32 %407, 11
  br label %land.end.8

land.end.8:
  %409 = phi i1 [ false, %while.cond.1 ], [ %408, %land.rhs.8 ]
  br i1 %409, label %while.body.1, label %while.end.1

while.body.1:
  %410 = load i32, i32* %b.addr, align 4
  %411 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %412 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %413 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %414 = call i32 @nish_udp_recv_batch(i32 %410, %struct.nish_array* %411, i32 4, i32 1, %struct.nish_array* %412, %struct.nish_array* %413)
  %415 = call i8* @nish_alloc_struct(i64 12)
  %416 = bitcast i8* %415 to %struct.nish_result.i32.i32*
  %417 = icmp sge i32 %414, 0
  %418 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %416, i32 0, i32 0
  store i1 %417, i1* %418, align 1
  %419 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %416, i32 0, i32 1
  store i32 %414, i32* %419, align 4
  %420 = sub i32 0, %414
  %421 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %416, i32 0, i32 2
  store i32 %420, i32* %421, align 4
  store %struct.nish_result.i32.i32* %416, %struct.nish_result.i32.i32** %cut.addr, align 8
  br label %while.cond.1

while.end.1:
  %422 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %cut.addr, align 8
  %423 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %422, i32 0, i32 0
  %424 = load i1, i1* %423, align 1
  %425 = insertvalue { i1, i32, i32 } undef, i1 %424, 0
  %426 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %422, i32 0, i32 2
  %427 = load i32, i32* %426, align 4
  %428 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %422, i32 0, i32 1
  %429 = load i32, i32* %428, align 4
  %430 = insertvalue { i1, i32, i32 } %425, i32 %429, 1
  %431 = insertvalue { i1, i32, i32 } %430, i32 %427, 2
  %432 = call i64 @nish_arena_mark()
  %433 = call i8* @show({ i1, i32, i32 } %431)
  %434 = call i8* @nish_arena_keep(i64 %432, i8* %433)
  %435 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.15 to i8*), i8* %434)
  %436 = call i8* @nish_str_concat(i8* %435, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %437 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %438 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %437, i64 0, i32 0
  %439 = load i64, i64* %438, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %440 = icmp ult i64 0, %439
  br i1 %440, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 0, i64 %439)
  unreachable

bounds.ok.2:
  %441 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %437, i64 0, i32 2
  %442 = load i8*, i8** %441, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %443 = bitcast i8* %442 to i32*
  %444 = getelementptr inbounds i32, i32* %443, i64 0
  %445 = load i32, i32* %444, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %446 = call i8* @nish_str_from_i32(i32 %445)
  %447 = call i8* @nish_str_concat(i8* %436, i8* %446)
  %448 = call i8* @nish_str_concat(i8* %447, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %449 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %450 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %449, i64 0, i32 0
  %451 = load i64, i64* %450, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %452 = icmp ult i64 0, %451
  br i1 %452, label %bounds.ok.3, label %bounds.fail.3

bounds.fail.3:
  call void @nish_panic_index(i64 0, i64 %451)
  unreachable

bounds.ok.3:
  %453 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %449, i64 0, i32 2
  %454 = load i8*, i8** %453, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %455 = bitcast i8* %454 to i8*
  %456 = getelementptr inbounds i8, i8* %455, i64 0
  %457 = load i8, i8* %456, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %458 = zext i8 %457 to i64
  %459 = call i8* @nish_str_from_u64(i64 %458)
  %460 = call i8* @nish_str_concat(i8* %448, i8* %459)
  %461 = call i8* @nish_str_concat(i8* %460, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %462 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %463 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %462, i64 0, i32 0
  %464 = load i64, i64* %463, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %465 = icmp ult i64 3, %464
  br i1 %465, label %bounds.ok.4, label %bounds.fail.4

bounds.fail.4:
  call void @nish_panic_index(i64 3, i64 %464)
  unreachable

bounds.ok.4:
  %466 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %462, i64 0, i32 2
  %467 = load i8*, i8** %466, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %468 = bitcast i8* %467 to i8*
  %469 = getelementptr inbounds i8, i8* %468, i64 3
  %470 = load i8, i8* %469, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %471 = zext i8 %470 to i64
  %472 = call i8* @nish_str_from_u64(i64 %471)
  %473 = call i8* @nish_str_concat(i8* %461, i8* %472)
  %474 = call i8* @nish_str_concat(i8* %473, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %475 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %476 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %475, i64 0, i32 0
  %477 = load i64, i64* %476, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %478 = icmp ult i64 4, %477
  br i1 %478, label %bounds.ok.5, label %bounds.fail.5

bounds.fail.5:
  call void @nish_panic_index(i64 4, i64 %477)
  unreachable

bounds.ok.5:
  %479 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %475, i64 0, i32 2
  %480 = load i8*, i8** %479, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %481 = bitcast i8* %480 to i8*
  %482 = getelementptr inbounds i8, i8* %481, i64 4
  %483 = load i8, i8* %482, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %484 = zext i8 %483 to i64
  %485 = call i8* @nish_str_from_u64(i64 %484)
  %486 = call i8* @nish_str_concat(i8* %474, i8* %485)
  call void @nish_print(i8* %486)
  %487 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 2, i64* %487, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %488 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 2, i64* %488, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %489 = bitcast [2 x i32]* %arr.data.8 to i8*
  %490 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %489, i8** %490, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %491 = bitcast i8* %489 to i32*
  %492 = getelementptr inbounds i32, i32* %491, i64 0
  store i32 0, i32* %492, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %493 = getelementptr inbounds i32, i32* %491, i64 1
  store i32 3, i32* %493, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.8, %struct.nish_array** %two.addr, align 8
  %494 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 2, i64* %494, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %495 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 2, i64* %495, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %496 = bitcast [2 x i32]* %arr.data.9 to i8*
  %497 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %496, i8** %497, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %498 = bitcast i8* %496 to i32*
  %499 = getelementptr inbounds i32, i32* %498, i64 0
  store i32 3, i32* %499, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %500 = getelementptr inbounds i32, i32* %498, i64 1
  store i32 3, i32* %500, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.9, %struct.nish_array** %twoLens.addr, align 8
  %501 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 0
  store i64 2, i64* %501, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %502 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 1
  store i64 2, i64* %502, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %503 = bitcast [2 x i32]* %arr.data.10 to i8*
  %504 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 2
  store i8* %503, i8** %504, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %505 = bitcast i8* %503 to i32*
  %506 = getelementptr inbounds i32, i32* %505, i64 0
  store i32 0, i32* %506, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %507 = getelementptr inbounds i32, i32* %505, i64 1
  store i32 18, i32* %507, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.10, %struct.nish_array** %twoTo.addr, align 8
  %508 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 0
  store i64 2, i64* %508, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %509 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 1
  store i64 2, i64* %509, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %510 = bitcast [2 x i32]* %arr.data.11 to i8*
  %511 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 2
  store i8* %510, i8** %511, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %512 = bitcast i8* %510 to i32*
  %513 = getelementptr inbounds i32, i32* %512, i64 0
  store i32 0, i32* %513, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %514 = getelementptr inbounds i32, i32* %512, i64 1
  store i32 0, i32* %514, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.11, %struct.nish_array** %twoSegs.addr, align 8
  %515 = call i8* @nish_alloc_struct(i64 24)
  %516 = bitcast i8* %515 to %struct.nish_array*
  %517 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %516, i64 0, i32 0
  store i64 1, i64* %517, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %518 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %516, i64 0, i32 1
  store i64 1, i64* %518, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %519 = call i8* @nish_alloc_struct(i64 4)
  %520 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %516, i64 0, i32 2
  store i8* %519, i8** %520, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %521 = bitcast i8* %519 to i32*
  %522 = getelementptr inbounds i32, i32* %521, i64 0
  store i32 0, i32* %522, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %516, %struct.nish_array** %short.addr, align 8
  %523 = load i32, i32* %a.addr, align 4
  %524 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %525 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %526 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %527 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %528 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %529 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %530 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %531 = call i32 @nish_udp_send_batch(i32 %523, %struct.nish_array* %524, %struct.nish_array* %525, %struct.nish_array* %526, %struct.nish_array* %527, %struct.nish_array* %528, %struct.nish_array* %529, %struct.nish_array* %530, i32 -1)
  %532 = call i8* @nish_alloc_struct(i64 12)
  %533 = bitcast i8* %532 to %struct.nish_result.i32.i32*
  %534 = icmp sge i32 %531, 0
  %535 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %533, i32 0, i32 0
  store i1 %534, i1* %535, align 1
  %536 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %533, i32 0, i32 1
  store i32 %531, i32* %536, align 4
  %537 = sub i32 0, %531
  %538 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %533, i32 0, i32 2
  store i32 %537, i32* %538, align 4
  %539 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %533, i32 0, i32 0
  %540 = load i1, i1* %539, align 1
  %541 = insertvalue { i1, i32, i32 } undef, i1 %540, 0
  %542 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %533, i32 0, i32 2
  %543 = load i32, i32* %542, align 4
  %544 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %533, i32 0, i32 1
  %545 = load i32, i32* %544, align 4
  %546 = insertvalue { i1, i32, i32 } %541, i32 %545, 1
  %547 = insertvalue { i1, i32, i32 } %546, i32 %543, 2
  %548 = call i64 @nish_arena_mark()
  %549 = call i8* @show({ i1, i32, i32 } %547)
  %550 = call i8* @nish_arena_keep(i64 %548, i8* %549)
  call void @nish_print(i8* %550)
  %551 = load i32, i32* %a.addr, align 4
  %552 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %553 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %554 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %555 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %556 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %557 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %558 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %559 = call i32 @nish_udp_send_batch(i32 %551, %struct.nish_array* %552, %struct.nish_array* %553, %struct.nish_array* %554, %struct.nish_array* %555, %struct.nish_array* %556, %struct.nish_array* %557, %struct.nish_array* %558, i32 2)
  %560 = call i8* @nish_alloc_struct(i64 12)
  %561 = bitcast i8* %560 to %struct.nish_result.i32.i32*
  %562 = icmp sge i32 %559, 0
  %563 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %561, i32 0, i32 0
  store i1 %562, i1* %563, align 1
  %564 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %561, i32 0, i32 1
  store i32 %559, i32* %564, align 4
  %565 = sub i32 0, %559
  %566 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %561, i32 0, i32 2
  store i32 %565, i32* %566, align 4
  %567 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %561, i32 0, i32 0
  %568 = load i1, i1* %567, align 1
  %569 = insertvalue { i1, i32, i32 } undef, i1 %568, 0
  %570 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %561, i32 0, i32 2
  %571 = load i32, i32* %570, align 4
  %572 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %561, i32 0, i32 1
  %573 = load i32, i32* %572, align 4
  %574 = insertvalue { i1, i32, i32 } %569, i32 %573, 1
  %575 = insertvalue { i1, i32, i32 } %574, i32 %571, 2
  %576 = call i64 @nish_arena_mark()
  %577 = call i8* @show({ i1, i32, i32 } %575)
  %578 = call i8* @nish_arena_keep(i64 %576, i8* %577)
  call void @nish_print(i8* %578)
  %579 = load i32, i32* %a.addr, align 4
  %580 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %581 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %582 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %583 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %584 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %585 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %586 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %587 = call i32 @nish_udp_send_batch(i32 %579, %struct.nish_array* %580, %struct.nish_array* %581, %struct.nish_array* %582, %struct.nish_array* %583, %struct.nish_array* %584, %struct.nish_array* %585, %struct.nish_array* %586, i32 2)
  %588 = call i8* @nish_alloc_struct(i64 12)
  %589 = bitcast i8* %588 to %struct.nish_result.i32.i32*
  %590 = icmp sge i32 %587, 0
  %591 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %589, i32 0, i32 0
  store i1 %590, i1* %591, align 1
  %592 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %589, i32 0, i32 1
  store i32 %587, i32* %592, align 4
  %593 = sub i32 0, %587
  %594 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %589, i32 0, i32 2
  store i32 %593, i32* %594, align 4
  %595 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %589, i32 0, i32 0
  %596 = load i1, i1* %595, align 1
  %597 = insertvalue { i1, i32, i32 } undef, i1 %596, 0
  %598 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %589, i32 0, i32 2
  %599 = load i32, i32* %598, align 4
  %600 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %589, i32 0, i32 1
  %601 = load i32, i32* %600, align 4
  %602 = insertvalue { i1, i32, i32 } %597, i32 %601, 1
  %603 = insertvalue { i1, i32, i32 } %602, i32 %599, 2
  %604 = call i64 @nish_arena_mark()
  %605 = call i8* @show({ i1, i32, i32 } %603)
  %606 = call i8* @nish_arena_keep(i64 %604, i8* %605)
  call void @nish_print(i8* %606)
  %607 = load i32, i32* %a.addr, align 4
  %608 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %609 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %610 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %611 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %612 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %613 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %614 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %615 = call i32 @nish_udp_send_batch(i32 %607, %struct.nish_array* %608, %struct.nish_array* %609, %struct.nish_array* %610, %struct.nish_array* %611, %struct.nish_array* %612, %struct.nish_array* %613, %struct.nish_array* %614, i32 2)
  %616 = call i8* @nish_alloc_struct(i64 12)
  %617 = bitcast i8* %616 to %struct.nish_result.i32.i32*
  %618 = icmp sge i32 %615, 0
  %619 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %617, i32 0, i32 0
  store i1 %618, i1* %619, align 1
  %620 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %617, i32 0, i32 1
  store i32 %615, i32* %620, align 4
  %621 = sub i32 0, %615
  %622 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %617, i32 0, i32 2
  store i32 %621, i32* %622, align 4
  %623 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %617, i32 0, i32 0
  %624 = load i1, i1* %623, align 1
  %625 = insertvalue { i1, i32, i32 } undef, i1 %624, 0
  %626 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %617, i32 0, i32 2
  %627 = load i32, i32* %626, align 4
  %628 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %617, i32 0, i32 1
  %629 = load i32, i32* %628, align 4
  %630 = insertvalue { i1, i32, i32 } %625, i32 %629, 1
  %631 = insertvalue { i1, i32, i32 } %630, i32 %627, 2
  %632 = call i64 @nish_arena_mark()
  %633 = call i8* @show({ i1, i32, i32 } %631)
  %634 = call i8* @nish_arena_keep(i64 %632, i8* %633)
  call void @nish_print(i8* %634)
  %635 = load i32, i32* %a.addr, align 4
  %636 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %637 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %638 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %639 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %640 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %641 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %642 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %643 = call i32 @nish_udp_send_batch(i32 %635, %struct.nish_array* %636, %struct.nish_array* %637, %struct.nish_array* %638, %struct.nish_array* %639, %struct.nish_array* %640, %struct.nish_array* %641, %struct.nish_array* %642, i32 2)
  %644 = call i8* @nish_alloc_struct(i64 12)
  %645 = bitcast i8* %644 to %struct.nish_result.i32.i32*
  %646 = icmp sge i32 %643, 0
  %647 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %645, i32 0, i32 0
  store i1 %646, i1* %647, align 1
  %648 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %645, i32 0, i32 1
  store i32 %643, i32* %648, align 4
  %649 = sub i32 0, %643
  %650 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %645, i32 0, i32 2
  store i32 %649, i32* %650, align 4
  %651 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %645, i32 0, i32 0
  %652 = load i1, i1* %651, align 1
  %653 = insertvalue { i1, i32, i32 } undef, i1 %652, 0
  %654 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %645, i32 0, i32 2
  %655 = load i32, i32* %654, align 4
  %656 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %645, i32 0, i32 1
  %657 = load i32, i32* %656, align 4
  %658 = insertvalue { i1, i32, i32 } %653, i32 %657, 1
  %659 = insertvalue { i1, i32, i32 } %658, i32 %655, 2
  %660 = call i64 @nish_arena_mark()
  %661 = call i8* @show({ i1, i32, i32 } %659)
  %662 = call i8* @nish_arena_keep(i64 %660, i8* %661)
  call void @nish_print(i8* %662)
  %663 = load i32, i32* %a.addr, align 4
  %664 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %665 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 0
  store i64 2, i64* %665, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %666 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 1
  store i64 2, i64* %666, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %667 = bitcast [2 x i32]* %arr.data.12 to i8*
  %668 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 2
  store i8* %667, i8** %668, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %669 = bitcast i8* %667 to i32*
  %670 = getelementptr inbounds i32, i32* %669, i64 0
  store i32 0, i32* %670, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %671 = getelementptr inbounds i32, i32* %669, i64 1
  store i32 -1, i32* %671, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %672 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %673 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %674 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %675 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %676 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %677 = call i32 @nish_udp_send_batch(i32 %663, %struct.nish_array* %664, %struct.nish_array* %arr.hdr.12, %struct.nish_array* %672, %struct.nish_array* %673, %struct.nish_array* %674, %struct.nish_array* %675, %struct.nish_array* %676, i32 2)
  %678 = call i8* @nish_alloc_struct(i64 12)
  %679 = bitcast i8* %678 to %struct.nish_result.i32.i32*
  %680 = icmp sge i32 %677, 0
  %681 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %679, i32 0, i32 0
  store i1 %680, i1* %681, align 1
  %682 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %679, i32 0, i32 1
  store i32 %677, i32* %682, align 4
  %683 = sub i32 0, %677
  %684 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %679, i32 0, i32 2
  store i32 %683, i32* %684, align 4
  %685 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %679, i32 0, i32 0
  %686 = load i1, i1* %685, align 1
  %687 = insertvalue { i1, i32, i32 } undef, i1 %686, 0
  %688 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %679, i32 0, i32 2
  %689 = load i32, i32* %688, align 4
  %690 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %679, i32 0, i32 1
  %691 = load i32, i32* %690, align 4
  %692 = insertvalue { i1, i32, i32 } %687, i32 %691, 1
  %693 = insertvalue { i1, i32, i32 } %692, i32 %689, 2
  %694 = call i64 @nish_arena_mark()
  %695 = call i8* @show({ i1, i32, i32 } %693)
  %696 = call i8* @nish_arena_keep(i64 %694, i8* %695)
  call void @nish_print(i8* %696)
  %697 = load i32, i32* %a.addr, align 4
  %698 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %699 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %700 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 0
  store i64 2, i64* %700, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %701 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 1
  store i64 2, i64* %701, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %702 = bitcast [2 x i32]* %arr.data.13 to i8*
  %703 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 2
  store i8* %702, i8** %703, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %704 = bitcast i8* %702 to i32*
  %705 = getelementptr inbounds i32, i32* %704, i64 0
  store i32 3, i32* %705, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %706 = getelementptr inbounds i32, i32* %704, i64 1
  store i32 -1, i32* %706, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %707 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %708 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %709 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %710 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %711 = call i32 @nish_udp_send_batch(i32 %697, %struct.nish_array* %698, %struct.nish_array* %699, %struct.nish_array* %arr.hdr.13, %struct.nish_array* %707, %struct.nish_array* %708, %struct.nish_array* %709, %struct.nish_array* %710, i32 2)
  %712 = call i8* @nish_alloc_struct(i64 12)
  %713 = bitcast i8* %712 to %struct.nish_result.i32.i32*
  %714 = icmp sge i32 %711, 0
  %715 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %713, i32 0, i32 0
  store i1 %714, i1* %715, align 1
  %716 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %713, i32 0, i32 1
  store i32 %711, i32* %716, align 4
  %717 = sub i32 0, %711
  %718 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %713, i32 0, i32 2
  store i32 %717, i32* %718, align 4
  %719 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %713, i32 0, i32 0
  %720 = load i1, i1* %719, align 1
  %721 = insertvalue { i1, i32, i32 } undef, i1 %720, 0
  %722 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %713, i32 0, i32 2
  %723 = load i32, i32* %722, align 4
  %724 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %713, i32 0, i32 1
  %725 = load i32, i32* %724, align 4
  %726 = insertvalue { i1, i32, i32 } %721, i32 %725, 1
  %727 = insertvalue { i1, i32, i32 } %726, i32 %723, 2
  %728 = call i64 @nish_arena_mark()
  %729 = call i8* @show({ i1, i32, i32 } %727)
  %730 = call i8* @nish_arena_keep(i64 %728, i8* %729)
  call void @nish_print(i8* %730)
  %731 = load i32, i32* %a.addr, align 4
  %732 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %733 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %734 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 0
  store i64 2, i64* %734, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %735 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 1
  store i64 2, i64* %735, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %736 = bitcast [2 x i32]* %arr.data.14 to i8*
  %737 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 2
  store i8* %736, i8** %737, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %738 = bitcast i8* %736 to i32*
  %739 = getelementptr inbounds i32, i32* %738, i64 0
  store i32 3, i32* %739, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %740 = getelementptr inbounds i32, i32* %738, i64 1
  store i32 20, i32* %740, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %741 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %742 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %743 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %744 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %745 = call i32 @nish_udp_send_batch(i32 %731, %struct.nish_array* %732, %struct.nish_array* %733, %struct.nish_array* %arr.hdr.14, %struct.nish_array* %741, %struct.nish_array* %742, %struct.nish_array* %743, %struct.nish_array* %744, i32 2)
  %746 = call i8* @nish_alloc_struct(i64 12)
  %747 = bitcast i8* %746 to %struct.nish_result.i32.i32*
  %748 = icmp sge i32 %745, 0
  %749 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %747, i32 0, i32 0
  store i1 %748, i1* %749, align 1
  %750 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %747, i32 0, i32 1
  store i32 %745, i32* %750, align 4
  %751 = sub i32 0, %745
  %752 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %747, i32 0, i32 2
  store i32 %751, i32* %752, align 4
  %753 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %747, i32 0, i32 0
  %754 = load i1, i1* %753, align 1
  %755 = insertvalue { i1, i32, i32 } undef, i1 %754, 0
  %756 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %747, i32 0, i32 2
  %757 = load i32, i32* %756, align 4
  %758 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %747, i32 0, i32 1
  %759 = load i32, i32* %758, align 4
  %760 = insertvalue { i1, i32, i32 } %755, i32 %759, 1
  %761 = insertvalue { i1, i32, i32 } %760, i32 %757, 2
  %762 = call i64 @nish_arena_mark()
  %763 = call i8* @show({ i1, i32, i32 } %761)
  %764 = call i8* @nish_arena_keep(i64 %762, i8* %763)
  call void @nish_print(i8* %764)
  %765 = load i32, i32* %a.addr, align 4
  %766 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %767 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %768 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %769 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %770 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 0
  store i64 2, i64* %770, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %771 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 1
  store i64 2, i64* %771, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %772 = bitcast [2 x i32]* %arr.data.15 to i8*
  %773 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 2
  store i8* %772, i8** %773, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %774 = bitcast i8* %772 to i32*
  %775 = getelementptr inbounds i32, i32* %774, i64 0
  store i32 0, i32* %775, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %776 = getelementptr inbounds i32, i32* %774, i64 1
  store i32 -1, i32* %776, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %777 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %778 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %779 = call i32 @nish_udp_send_batch(i32 %765, %struct.nish_array* %766, %struct.nish_array* %767, %struct.nish_array* %768, %struct.nish_array* %769, %struct.nish_array* %arr.hdr.15, %struct.nish_array* %777, %struct.nish_array* %778, i32 2)
  %780 = call i8* @nish_alloc_struct(i64 12)
  %781 = bitcast i8* %780 to %struct.nish_result.i32.i32*
  %782 = icmp sge i32 %779, 0
  %783 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %781, i32 0, i32 0
  store i1 %782, i1* %783, align 1
  %784 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %781, i32 0, i32 1
  store i32 %779, i32* %784, align 4
  %785 = sub i32 0, %779
  %786 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %781, i32 0, i32 2
  store i32 %785, i32* %786, align 4
  %787 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %781, i32 0, i32 0
  %788 = load i1, i1* %787, align 1
  %789 = insertvalue { i1, i32, i32 } undef, i1 %788, 0
  %790 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %781, i32 0, i32 2
  %791 = load i32, i32* %790, align 4
  %792 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %781, i32 0, i32 1
  %793 = load i32, i32* %792, align 4
  %794 = insertvalue { i1, i32, i32 } %789, i32 %793, 1
  %795 = insertvalue { i1, i32, i32 } %794, i32 %791, 2
  %796 = call i64 @nish_arena_mark()
  %797 = call i8* @show({ i1, i32, i32 } %795)
  %798 = call i8* @nish_arena_keep(i64 %796, i8* %797)
  call void @nish_print(i8* %798)
  %799 = load i32, i32* %a.addr, align 4
  %800 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %801 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %802 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %803 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %804 = add nsw i32 18, 1
  %805 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 0
  store i64 2, i64* %805, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %806 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 1
  store i64 2, i64* %806, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %807 = bitcast [2 x i32]* %arr.data.16 to i8*
  %808 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 2
  store i8* %807, i8** %808, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %809 = bitcast i8* %807 to i32*
  %810 = getelementptr inbounds i32, i32* %809, i64 0
  store i32 0, i32* %810, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %811 = getelementptr inbounds i32, i32* %809, i64 1
  store i32 %804, i32* %811, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %812 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %813 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %814 = call i32 @nish_udp_send_batch(i32 %799, %struct.nish_array* %800, %struct.nish_array* %801, %struct.nish_array* %802, %struct.nish_array* %803, %struct.nish_array* %arr.hdr.16, %struct.nish_array* %812, %struct.nish_array* %813, i32 2)
  %815 = call i8* @nish_alloc_struct(i64 12)
  %816 = bitcast i8* %815 to %struct.nish_result.i32.i32*
  %817 = icmp sge i32 %814, 0
  %818 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %816, i32 0, i32 0
  store i1 %817, i1* %818, align 1
  %819 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %816, i32 0, i32 1
  store i32 %814, i32* %819, align 4
  %820 = sub i32 0, %814
  %821 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %816, i32 0, i32 2
  store i32 %820, i32* %821, align 4
  %822 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %816, i32 0, i32 0
  %823 = load i1, i1* %822, align 1
  %824 = insertvalue { i1, i32, i32 } undef, i1 %823, 0
  %825 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %816, i32 0, i32 2
  %826 = load i32, i32* %825, align 4
  %827 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %816, i32 0, i32 1
  %828 = load i32, i32* %827, align 4
  %829 = insertvalue { i1, i32, i32 } %824, i32 %828, 1
  %830 = insertvalue { i1, i32, i32 } %829, i32 %826, 2
  %831 = call i64 @nish_arena_mark()
  %832 = call i8* @show({ i1, i32, i32 } %830)
  %833 = call i8* @nish_arena_keep(i64 %831, i8* %832)
  call void @nish_print(i8* %833)
  %834 = load i32, i32* %a.addr, align 4
  %835 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %836 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %837 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %838 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %839 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %840 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 0
  store i64 2, i64* %840, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %841 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 1
  store i64 2, i64* %841, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %842 = bitcast [2 x i32]* %arr.data.17 to i8*
  %843 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 2
  store i8* %842, i8** %843, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %844 = bitcast i8* %842 to i32*
  %845 = getelementptr inbounds i32, i32* %844, i64 0
  store i32 0, i32* %845, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %846 = getelementptr inbounds i32, i32* %844, i64 1
  store i32 -1, i32* %846, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %847 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %848 = call i32 @nish_udp_send_batch(i32 %834, %struct.nish_array* %835, %struct.nish_array* %836, %struct.nish_array* %837, %struct.nish_array* %838, %struct.nish_array* %839, %struct.nish_array* %arr.hdr.17, %struct.nish_array* %847, i32 2)
  %849 = call i8* @nish_alloc_struct(i64 12)
  %850 = bitcast i8* %849 to %struct.nish_result.i32.i32*
  %851 = icmp sge i32 %848, 0
  %852 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %850, i32 0, i32 0
  store i1 %851, i1* %852, align 1
  %853 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %850, i32 0, i32 1
  store i32 %848, i32* %853, align 4
  %854 = sub i32 0, %848
  %855 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %850, i32 0, i32 2
  store i32 %854, i32* %855, align 4
  %856 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %850, i32 0, i32 0
  %857 = load i1, i1* %856, align 1
  %858 = insertvalue { i1, i32, i32 } undef, i1 %857, 0
  %859 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %850, i32 0, i32 2
  %860 = load i32, i32* %859, align 4
  %861 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %850, i32 0, i32 1
  %862 = load i32, i32* %861, align 4
  %863 = insertvalue { i1, i32, i32 } %858, i32 %862, 1
  %864 = insertvalue { i1, i32, i32 } %863, i32 %860, 2
  %865 = call i64 @nish_arena_mark()
  %866 = call i8* @show({ i1, i32, i32 } %864)
  %867 = call i8* @nish_arena_keep(i64 %865, i8* %866)
  call void @nish_print(i8* %867)
  %868 = load i32, i32* %a.addr, align 4
  %869 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %870 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %871 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %872 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %873 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %874 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.18, i64 0, i32 0
  store i64 2, i64* %874, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %875 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.18, i64 0, i32 1
  store i64 2, i64* %875, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %876 = bitcast [2 x i32]* %arr.data.18 to i8*
  %877 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.18, i64 0, i32 2
  store i8* %876, i8** %877, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %878 = bitcast i8* %876 to i32*
  %879 = getelementptr inbounds i32, i32* %878, i64 0
  store i32 0, i32* %879, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %880 = getelementptr inbounds i32, i32* %878, i64 1
  store i32 65536, i32* %880, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %881 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %882 = call i32 @nish_udp_send_batch(i32 %868, %struct.nish_array* %869, %struct.nish_array* %870, %struct.nish_array* %871, %struct.nish_array* %872, %struct.nish_array* %873, %struct.nish_array* %arr.hdr.18, %struct.nish_array* %881, i32 2)
  %883 = call i8* @nish_alloc_struct(i64 12)
  %884 = bitcast i8* %883 to %struct.nish_result.i32.i32*
  %885 = icmp sge i32 %882, 0
  %886 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %884, i32 0, i32 0
  store i1 %885, i1* %886, align 1
  %887 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %884, i32 0, i32 1
  store i32 %882, i32* %887, align 4
  %888 = sub i32 0, %882
  %889 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %884, i32 0, i32 2
  store i32 %888, i32* %889, align 4
  %890 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %884, i32 0, i32 0
  %891 = load i1, i1* %890, align 1
  %892 = insertvalue { i1, i32, i32 } undef, i1 %891, 0
  %893 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %884, i32 0, i32 2
  %894 = load i32, i32* %893, align 4
  %895 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %884, i32 0, i32 1
  %896 = load i32, i32* %895, align 4
  %897 = insertvalue { i1, i32, i32 } %892, i32 %896, 1
  %898 = insertvalue { i1, i32, i32 } %897, i32 %894, 2
  %899 = call i64 @nish_arena_mark()
  %900 = call i8* @show({ i1, i32, i32 } %898)
  %901 = call i8* @nish_arena_keep(i64 %899, i8* %900)
  call void @nish_print(i8* %901)
  %902 = load i32, i32* %a.addr, align 4
  %903 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %904 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %905 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %906 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %907 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %908 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %909 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %910 = call i32 @nish_udp_send_batch(i32 %902, %struct.nish_array* %903, %struct.nish_array* %904, %struct.nish_array* %905, %struct.nish_array* %906, %struct.nish_array* %907, %struct.nish_array* %908, %struct.nish_array* %909, i32 2)
  %911 = call i8* @nish_alloc_struct(i64 12)
  %912 = bitcast i8* %911 to %struct.nish_result.i32.i32*
  %913 = icmp sge i32 %910, 0
  %914 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %912, i32 0, i32 0
  store i1 %913, i1* %914, align 1
  %915 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %912, i32 0, i32 1
  store i32 %910, i32* %915, align 4
  %916 = sub i32 0, %910
  %917 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %912, i32 0, i32 2
  store i32 %916, i32* %917, align 4
  %918 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %912, i32 0, i32 0
  %919 = load i1, i1* %918, align 1
  %920 = insertvalue { i1, i32, i32 } undef, i1 %919, 0
  %921 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %912, i32 0, i32 2
  %922 = load i32, i32* %921, align 4
  %923 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %912, i32 0, i32 1
  %924 = load i32, i32* %923, align 4
  %925 = insertvalue { i1, i32, i32 } %920, i32 %924, 1
  %926 = insertvalue { i1, i32, i32 } %925, i32 %922, 2
  %927 = call i64 @nish_arena_mark()
  %928 = call i8* @show({ i1, i32, i32 } %926)
  %929 = call i8* @nish_arena_keep(i64 %927, i8* %928)
  call void @nish_print(i8* %929)
  %930 = load i32, i32* %a.addr, align 4
  %931 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %932 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %933 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %934 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %935 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %936 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %937 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.19, i64 0, i32 0
  store i64 2, i64* %937, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %938 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.19, i64 0, i32 1
  store i64 2, i64* %938, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %939 = bitcast [2 x i32]* %arr.data.19 to i8*
  %940 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.19, i64 0, i32 2
  store i8* %939, i8** %940, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %941 = bitcast i8* %939 to i32*
  %942 = getelementptr inbounds i32, i32* %941, i64 0
  store i32 0, i32* %942, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %943 = getelementptr inbounds i32, i32* %941, i64 1
  store i32 -1, i32* %943, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %944 = call i32 @nish_udp_send_batch(i32 %930, %struct.nish_array* %931, %struct.nish_array* %932, %struct.nish_array* %933, %struct.nish_array* %934, %struct.nish_array* %935, %struct.nish_array* %936, %struct.nish_array* %arr.hdr.19, i32 2)
  %945 = call i8* @nish_alloc_struct(i64 12)
  %946 = bitcast i8* %945 to %struct.nish_result.i32.i32*
  %947 = icmp sge i32 %944, 0
  %948 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %946, i32 0, i32 0
  store i1 %947, i1* %948, align 1
  %949 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %946, i32 0, i32 1
  store i32 %944, i32* %949, align 4
  %950 = sub i32 0, %944
  %951 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %946, i32 0, i32 2
  store i32 %950, i32* %951, align 4
  %952 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %946, i32 0, i32 0
  %953 = load i1, i1* %952, align 1
  %954 = insertvalue { i1, i32, i32 } undef, i1 %953, 0
  %955 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %946, i32 0, i32 2
  %956 = load i32, i32* %955, align 4
  %957 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %946, i32 0, i32 1
  %958 = load i32, i32* %957, align 4
  %959 = insertvalue { i1, i32, i32 } %954, i32 %958, 1
  %960 = insertvalue { i1, i32, i32 } %959, i32 %956, 2
  %961 = call i64 @nish_arena_mark()
  %962 = call i8* @show({ i1, i32, i32 } %960)
  %963 = call i8* @nish_arena_keep(i64 %961, i8* %962)
  call void @nish_print(i8* %963)
  %964 = load i32, i32* %a.addr, align 4
  %965 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %966 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %967 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %968 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %969 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %970 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %971 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.20, i64 0, i32 0
  store i64 2, i64* %971, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %972 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.20, i64 0, i32 1
  store i64 2, i64* %972, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %973 = bitcast [2 x i32]* %arr.data.20 to i8*
  %974 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.20, i64 0, i32 2
  store i8* %973, i8** %974, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %975 = bitcast i8* %973 to i32*
  %976 = getelementptr inbounds i32, i32* %975, i64 0
  store i32 0, i32* %976, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %977 = getelementptr inbounds i32, i32* %975, i64 1
  store i32 4, i32* %977, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %978 = call i32 @nish_udp_send_batch(i32 %964, %struct.nish_array* %965, %struct.nish_array* %966, %struct.nish_array* %967, %struct.nish_array* %968, %struct.nish_array* %969, %struct.nish_array* %970, %struct.nish_array* %arr.hdr.20, i32 2)
  %979 = call i8* @nish_alloc_struct(i64 12)
  %980 = bitcast i8* %979 to %struct.nish_result.i32.i32*
  %981 = icmp sge i32 %978, 0
  %982 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %980, i32 0, i32 0
  store i1 %981, i1* %982, align 1
  %983 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %980, i32 0, i32 1
  store i32 %978, i32* %983, align 4
  %984 = sub i32 0, %978
  %985 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %980, i32 0, i32 2
  store i32 %984, i32* %985, align 4
  %986 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %980, i32 0, i32 0
  %987 = load i1, i1* %986, align 1
  %988 = insertvalue { i1, i32, i32 } undef, i1 %987, 0
  %989 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %980, i32 0, i32 2
  %990 = load i32, i32* %989, align 4
  %991 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %980, i32 0, i32 1
  %992 = load i32, i32* %991, align 4
  %993 = insertvalue { i1, i32, i32 } %988, i32 %992, 1
  %994 = insertvalue { i1, i32, i32 } %993, i32 %990, 2
  %995 = call i64 @nish_arena_mark()
  %996 = call i8* @show({ i1, i32, i32 } %994)
  %997 = call i8* @nish_arena_keep(i64 %995, i8* %996)
  call void @nish_print(i8* %997)
  %998 = load i32, i32* %b.addr, align 4
  %999 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1000 = load i32, i32* %stride.addr, align 4
  %1001 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1002 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1003 = call i32 @nish_udp_recv_batch(i32 %998, %struct.nish_array* %999, i32 %1000, i32 2, %struct.nish_array* %1001, %struct.nish_array* %1002)
  %1004 = call i8* @nish_alloc_struct(i64 12)
  %1005 = bitcast i8* %1004 to %struct.nish_result.i32.i32*
  %1006 = icmp sge i32 %1003, 0
  %1007 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1005, i32 0, i32 0
  store i1 %1006, i1* %1007, align 1
  %1008 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1005, i32 0, i32 1
  store i32 %1003, i32* %1008, align 4
  %1009 = sub i32 0, %1003
  %1010 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1005, i32 0, i32 2
  store i32 %1009, i32* %1010, align 4
  %1011 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1005, i32 0, i32 0
  %1012 = load i1, i1* %1011, align 1
  %1013 = insertvalue { i1, i32, i32 } undef, i1 %1012, 0
  %1014 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1005, i32 0, i32 2
  %1015 = load i32, i32* %1014, align 4
  %1016 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1005, i32 0, i32 1
  %1017 = load i32, i32* %1016, align 4
  %1018 = insertvalue { i1, i32, i32 } %1013, i32 %1017, 1
  %1019 = insertvalue { i1, i32, i32 } %1018, i32 %1015, 2
  %1020 = call i64 @nish_arena_mark()
  %1021 = call i8* @show({ i1, i32, i32 } %1019)
  %1022 = call i8* @nish_arena_keep(i64 %1020, i8* %1021)
  %1023 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.16 to i8*), i8* %1022)
  %1024 = call i8* @nish_str_concat(i8* %1023, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %1025 = load i32, i32* %c.addr, align 4
  %1026 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1027 = load i32, i32* %stride.addr, align 4
  %1028 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1029 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1030 = call i32 @nish_udp_recv_batch(i32 %1025, %struct.nish_array* %1026, i32 %1027, i32 2, %struct.nish_array* %1028, %struct.nish_array* %1029)
  %1031 = call i8* @nish_alloc_struct(i64 12)
  %1032 = bitcast i8* %1031 to %struct.nish_result.i32.i32*
  %1033 = icmp sge i32 %1030, 0
  %1034 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1032, i32 0, i32 0
  store i1 %1033, i1* %1034, align 1
  %1035 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1032, i32 0, i32 1
  store i32 %1030, i32* %1035, align 4
  %1036 = sub i32 0, %1030
  %1037 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1032, i32 0, i32 2
  store i32 %1036, i32* %1037, align 4
  %1038 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1032, i32 0, i32 0
  %1039 = load i1, i1* %1038, align 1
  %1040 = insertvalue { i1, i32, i32 } undef, i1 %1039, 0
  %1041 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1032, i32 0, i32 2
  %1042 = load i32, i32* %1041, align 4
  %1043 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1032, i32 0, i32 1
  %1044 = load i32, i32* %1043, align 4
  %1045 = insertvalue { i1, i32, i32 } %1040, i32 %1044, 1
  %1046 = insertvalue { i1, i32, i32 } %1045, i32 %1042, 2
  %1047 = call i64 @nish_arena_mark()
  %1048 = call i8* @show({ i1, i32, i32 } %1046)
  %1049 = call i8* @nish_arena_keep(i64 %1047, i8* %1048)
  %1050 = call i8* @nish_str_concat(i8* %1024, i8* %1049)
  call void @nish_print(i8* %1050)
  %1051 = load i32, i32* %a.addr, align 4
  %1052 = load %struct.nish_array*, %struct.nish_array** %ten.addr, align 8
  %1053 = load %struct.nish_array*, %struct.nish_array** %toB.addr, align 8
  %1054 = add i64 0, 5
  %1055 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1052, i64 0, i32 0
  %1056 = load i64, i64* %1055, align 8
  %1057 = icmp ule i64 0, %1054
  %1058 = icmp ule i64 %1054, %1056
  %1059 = and i1 %1057, %1058
  br i1 %1059, label %net.ok.1, label %net.fail.1

net.fail.1:
  call void @nish_panic_slice(i64 0, i64 %1054, i64 %1056)
  unreachable

net.ok.1:
  %1060 = call i32 @nish_udp_send_to(i32 %1051, %struct.nish_array* %1052, i64 0, i64 5, %struct.nish_array* %1053, i32 0, i32 0)
  %1061 = load i32, i32* %b.addr, align 4
  %1062 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1063 = load i32, i32* %stride.addr, align 4
  %1064 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1065 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1066 = call i32 @nish_udp_recv_batch(i32 %1061, %struct.nish_array* %1062, i32 %1063, i32 -1, %struct.nish_array* %1064, %struct.nish_array* %1065)
  %1067 = call i8* @nish_alloc_struct(i64 12)
  %1068 = bitcast i8* %1067 to %struct.nish_result.i32.i32*
  %1069 = icmp sge i32 %1066, 0
  %1070 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1068, i32 0, i32 0
  store i1 %1069, i1* %1070, align 1
  %1071 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1068, i32 0, i32 1
  store i32 %1066, i32* %1071, align 4
  %1072 = sub i32 0, %1066
  %1073 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1068, i32 0, i32 2
  store i32 %1072, i32* %1073, align 4
  %1074 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1068, i32 0, i32 0
  %1075 = load i1, i1* %1074, align 1
  %1076 = insertvalue { i1, i32, i32 } undef, i1 %1075, 0
  %1077 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1068, i32 0, i32 2
  %1078 = load i32, i32* %1077, align 4
  %1079 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1068, i32 0, i32 1
  %1080 = load i32, i32* %1079, align 4
  %1081 = insertvalue { i1, i32, i32 } %1076, i32 %1080, 1
  %1082 = insertvalue { i1, i32, i32 } %1081, i32 %1078, 2
  %1083 = call i64 @nish_arena_mark()
  %1084 = call i8* @show({ i1, i32, i32 } %1082)
  %1085 = call i8* @nish_arena_keep(i64 %1083, i8* %1084)
  call void @nish_print(i8* %1085)
  %1086 = load i32, i32* %b.addr, align 4
  %1087 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1088 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1089 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1090 = call i32 @nish_udp_recv_batch(i32 %1086, %struct.nish_array* %1087, i32 -1, i32 2, %struct.nish_array* %1088, %struct.nish_array* %1089)
  %1091 = call i8* @nish_alloc_struct(i64 12)
  %1092 = bitcast i8* %1091 to %struct.nish_result.i32.i32*
  %1093 = icmp sge i32 %1090, 0
  %1094 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1092, i32 0, i32 0
  store i1 %1093, i1* %1094, align 1
  %1095 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1092, i32 0, i32 1
  store i32 %1090, i32* %1095, align 4
  %1096 = sub i32 0, %1090
  %1097 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1092, i32 0, i32 2
  store i32 %1096, i32* %1097, align 4
  %1098 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1092, i32 0, i32 0
  %1099 = load i1, i1* %1098, align 1
  %1100 = insertvalue { i1, i32, i32 } undef, i1 %1099, 0
  %1101 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1092, i32 0, i32 2
  %1102 = load i32, i32* %1101, align 4
  %1103 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1092, i32 0, i32 1
  %1104 = load i32, i32* %1103, align 4
  %1105 = insertvalue { i1, i32, i32 } %1100, i32 %1104, 1
  %1106 = insertvalue { i1, i32, i32 } %1105, i32 %1102, 2
  %1107 = call i64 @nish_arena_mark()
  %1108 = call i8* @show({ i1, i32, i32 } %1106)
  %1109 = call i8* @nish_arena_keep(i64 %1107, i8* %1108)
  call void @nish_print(i8* %1109)
  %1110 = load i32, i32* %b.addr, align 4
  %1111 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1112 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1113 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1114 = call i32 @nish_udp_recv_batch(i32 %1110, %struct.nish_array* %1111, i32 0, i32 2, %struct.nish_array* %1112, %struct.nish_array* %1113)
  %1115 = call i8* @nish_alloc_struct(i64 12)
  %1116 = bitcast i8* %1115 to %struct.nish_result.i32.i32*
  %1117 = icmp sge i32 %1114, 0
  %1118 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1116, i32 0, i32 0
  store i1 %1117, i1* %1118, align 1
  %1119 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1116, i32 0, i32 1
  store i32 %1114, i32* %1119, align 4
  %1120 = sub i32 0, %1114
  %1121 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1116, i32 0, i32 2
  store i32 %1120, i32* %1121, align 4
  %1122 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1116, i32 0, i32 0
  %1123 = load i1, i1* %1122, align 1
  %1124 = insertvalue { i1, i32, i32 } undef, i1 %1123, 0
  %1125 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1116, i32 0, i32 2
  %1126 = load i32, i32* %1125, align 4
  %1127 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1116, i32 0, i32 1
  %1128 = load i32, i32* %1127, align 4
  %1129 = insertvalue { i1, i32, i32 } %1124, i32 %1128, 1
  %1130 = insertvalue { i1, i32, i32 } %1129, i32 %1126, 2
  %1131 = call i64 @nish_arena_mark()
  %1132 = call i8* @show({ i1, i32, i32 } %1130)
  %1133 = call i8* @nish_arena_keep(i64 %1131, i8* %1132)
  call void @nish_print(i8* %1133)
  %1134 = load i32, i32* %b.addr, align 4
  %1135 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1136 = load i32, i32* %stride.addr, align 4
  %1137 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1138 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1139 = call i32 @nish_udp_recv_batch(i32 %1134, %struct.nish_array* %1135, i32 %1136, i32 201, %struct.nish_array* %1137, %struct.nish_array* %1138)
  %1140 = call i8* @nish_alloc_struct(i64 12)
  %1141 = bitcast i8* %1140 to %struct.nish_result.i32.i32*
  %1142 = icmp sge i32 %1139, 0
  %1143 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1141, i32 0, i32 0
  store i1 %1142, i1* %1143, align 1
  %1144 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1141, i32 0, i32 1
  store i32 %1139, i32* %1144, align 4
  %1145 = sub i32 0, %1139
  %1146 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1141, i32 0, i32 2
  store i32 %1145, i32* %1146, align 4
  %1147 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1141, i32 0, i32 0
  %1148 = load i1, i1* %1147, align 1
  %1149 = insertvalue { i1, i32, i32 } undef, i1 %1148, 0
  %1150 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1141, i32 0, i32 2
  %1151 = load i32, i32* %1150, align 4
  %1152 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1141, i32 0, i32 1
  %1153 = load i32, i32* %1152, align 4
  %1154 = insertvalue { i1, i32, i32 } %1149, i32 %1153, 1
  %1155 = insertvalue { i1, i32, i32 } %1154, i32 %1151, 2
  %1156 = call i64 @nish_arena_mark()
  %1157 = call i8* @show({ i1, i32, i32 } %1155)
  %1158 = call i8* @nish_arena_keep(i64 %1156, i8* %1157)
  call void @nish_print(i8* %1158)
  %1159 = load i32, i32* %b.addr, align 4
  %1160 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1161 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1162 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1163 = call i32 @nish_udp_recv_batch(i32 %1159, %struct.nish_array* %1160, i32 1073741824, i32 4, %struct.nish_array* %1161, %struct.nish_array* %1162)
  %1164 = call i8* @nish_alloc_struct(i64 12)
  %1165 = bitcast i8* %1164 to %struct.nish_result.i32.i32*
  %1166 = icmp sge i32 %1163, 0
  %1167 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1165, i32 0, i32 0
  store i1 %1166, i1* %1167, align 1
  %1168 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1165, i32 0, i32 1
  store i32 %1163, i32* %1168, align 4
  %1169 = sub i32 0, %1163
  %1170 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1165, i32 0, i32 2
  store i32 %1169, i32* %1170, align 4
  %1171 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1165, i32 0, i32 0
  %1172 = load i1, i1* %1171, align 1
  %1173 = insertvalue { i1, i32, i32 } undef, i1 %1172, 0
  %1174 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1165, i32 0, i32 2
  %1175 = load i32, i32* %1174, align 4
  %1176 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1165, i32 0, i32 1
  %1177 = load i32, i32* %1176, align 4
  %1178 = insertvalue { i1, i32, i32 } %1173, i32 %1177, 1
  %1179 = insertvalue { i1, i32, i32 } %1178, i32 %1175, 2
  %1180 = call i64 @nish_arena_mark()
  %1181 = call i8* @show({ i1, i32, i32 } %1179)
  %1182 = call i8* @nish_arena_keep(i64 %1180, i8* %1181)
  call void @nish_print(i8* %1182)
  %1183 = load i32, i32* %b.addr, align 4
  %1184 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1185 = load i32, i32* %stride.addr, align 4
  %1186 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %1187 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1188 = call i32 @nish_udp_recv_batch(i32 %1183, %struct.nish_array* %1184, i32 %1185, i32 2, %struct.nish_array* %1186, %struct.nish_array* %1187)
  %1189 = call i8* @nish_alloc_struct(i64 12)
  %1190 = bitcast i8* %1189 to %struct.nish_result.i32.i32*
  %1191 = icmp sge i32 %1188, 0
  %1192 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1190, i32 0, i32 0
  store i1 %1191, i1* %1192, align 1
  %1193 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1190, i32 0, i32 1
  store i32 %1188, i32* %1193, align 4
  %1194 = sub i32 0, %1188
  %1195 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1190, i32 0, i32 2
  store i32 %1194, i32* %1195, align 4
  %1196 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1190, i32 0, i32 0
  %1197 = load i1, i1* %1196, align 1
  %1198 = insertvalue { i1, i32, i32 } undef, i1 %1197, 0
  %1199 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1190, i32 0, i32 2
  %1200 = load i32, i32* %1199, align 4
  %1201 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1190, i32 0, i32 1
  %1202 = load i32, i32* %1201, align 4
  %1203 = insertvalue { i1, i32, i32 } %1198, i32 %1202, 1
  %1204 = insertvalue { i1, i32, i32 } %1203, i32 %1200, 2
  %1205 = call i64 @nish_arena_mark()
  %1206 = call i8* @show({ i1, i32, i32 } %1204)
  %1207 = call i8* @nish_arena_keep(i64 %1205, i8* %1206)
  call void @nish_print(i8* %1207)
  %1208 = load i32, i32* %b.addr, align 4
  %1209 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1210 = load i32, i32* %stride.addr, align 4
  %1211 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1212 = load %struct.nish_array*, %struct.nish_array** %toB.addr, align 8
  %1213 = call i32 @nish_udp_recv_batch(i32 %1208, %struct.nish_array* %1209, i32 %1210, i32 2, %struct.nish_array* %1211, %struct.nish_array* %1212)
  %1214 = call i8* @nish_alloc_struct(i64 12)
  %1215 = bitcast i8* %1214 to %struct.nish_result.i32.i32*
  %1216 = icmp sge i32 %1213, 0
  %1217 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1215, i32 0, i32 0
  store i1 %1216, i1* %1217, align 1
  %1218 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1215, i32 0, i32 1
  store i32 %1213, i32* %1218, align 4
  %1219 = sub i32 0, %1213
  %1220 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1215, i32 0, i32 2
  store i32 %1219, i32* %1220, align 4
  %1221 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1215, i32 0, i32 0
  %1222 = load i1, i1* %1221, align 1
  %1223 = insertvalue { i1, i32, i32 } undef, i1 %1222, 0
  %1224 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1215, i32 0, i32 2
  %1225 = load i32, i32* %1224, align 4
  %1226 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1215, i32 0, i32 1
  %1227 = load i32, i32* %1226, align 4
  %1228 = insertvalue { i1, i32, i32 } %1223, i32 %1227, 1
  %1229 = insertvalue { i1, i32, i32 } %1228, i32 %1225, 2
  %1230 = call i64 @nish_arena_mark()
  %1231 = call i8* @show({ i1, i32, i32 } %1229)
  %1232 = call i8* @nish_arena_keep(i64 %1230, i8* %1231)
  call void @nish_print(i8* %1232)
  %1233 = load i32, i32* %b.addr, align 4
  %1234 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1235 = load i32, i32* %stride.addr, align 4
  %1236 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1237 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1238 = call i32 @nish_udp_recv_batch(i32 %1233, %struct.nish_array* %1234, i32 %1235, i32 2, %struct.nish_array* %1236, %struct.nish_array* %1237)
  %1239 = call i8* @nish_alloc_struct(i64 12)
  %1240 = bitcast i8* %1239 to %struct.nish_result.i32.i32*
  %1241 = icmp sge i32 %1238, 0
  %1242 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1240, i32 0, i32 0
  store i1 %1241, i1* %1242, align 1
  %1243 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1240, i32 0, i32 1
  store i32 %1238, i32* %1243, align 4
  %1244 = sub i32 0, %1238
  %1245 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1240, i32 0, i32 2
  store i32 %1244, i32* %1245, align 4
  %1246 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1240, i32 0, i32 0
  %1247 = load i1, i1* %1246, align 1
  %1248 = insertvalue { i1, i32, i32 } undef, i1 %1247, 0
  %1249 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1240, i32 0, i32 2
  %1250 = load i32, i32* %1249, align 4
  %1251 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1240, i32 0, i32 1
  %1252 = load i32, i32* %1251, align 4
  %1253 = insertvalue { i1, i32, i32 } %1248, i32 %1252, 1
  %1254 = insertvalue { i1, i32, i32 } %1253, i32 %1250, 2
  %1255 = call i64 @nish_arena_mark()
  %1256 = call i8* @show({ i1, i32, i32 } %1254)
  %1257 = call i8* @nish_arena_keep(i64 %1255, i8* %1256)
  %1258 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.17 to i8*), i8* %1257)
  %1259 = call i8* @nish_str_concat(i8* %1258, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %1260 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1261 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1260, i64 0, i32 0
  %1262 = load i64, i64* %1261, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1263 = icmp ult i64 0, %1262
  br i1 %1263, label %bounds.ok.6, label %bounds.fail.6

bounds.fail.6:
  call void @nish_panic_index(i64 0, i64 %1262)
  unreachable

bounds.ok.6:
  %1264 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1260, i64 0, i32 2
  %1265 = load i8*, i8** %1264, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1266 = bitcast i8* %1265 to i32*
  %1267 = getelementptr inbounds i32, i32* %1266, i64 0
  %1268 = load i32, i32* %1267, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %1269 = call i8* @nish_str_from_i32(i32 %1268)
  %1270 = call i8* @nish_str_concat(i8* %1259, i8* %1269)
  call void @nish_print(i8* %1270)
  %1271 = call i8* @nish_alloc_struct(i64 24)
  %1272 = bitcast i8* %1271 to %struct.nish_array*
  %1273 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1272, i64 0, i32 0
  store i64 0, i64* %1273, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1274 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1272, i64 0, i32 1
  store i64 0, i64* %1274, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1275 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1272, i64 0, i32 2
  store i8* null, i8** %1275, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1272, %struct.nish_array** %empty.addr, align 8
  %1276 = call i8* @nish_alloc_struct(i64 24)
  %1277 = bitcast i8* %1276 to %struct.nish_array*
  %1278 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1277, i64 0, i32 0
  store i64 0, i64* %1278, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1279 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1277, i64 0, i32 1
  store i64 0, i64* %1279, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1280 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1277, i64 0, i32 2
  store i8* null, i8** %1280, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1277, %struct.nish_array** %none.addr, align 8
  %1281 = load i32, i32* %a.addr, align 4
  %1282 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %1283 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1284 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1285 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %1286 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1287 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1288 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1289 = call i32 @nish_udp_send_batch(i32 %1281, %struct.nish_array* %1282, %struct.nish_array* %1283, %struct.nish_array* %1284, %struct.nish_array* %1285, %struct.nish_array* %1286, %struct.nish_array* %1287, %struct.nish_array* %1288, i32 0)
  %1290 = call i8* @nish_alloc_struct(i64 12)
  %1291 = bitcast i8* %1290 to %struct.nish_result.i32.i32*
  %1292 = icmp sge i32 %1289, 0
  %1293 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1291, i32 0, i32 0
  store i1 %1292, i1* %1293, align 1
  %1294 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1291, i32 0, i32 1
  store i32 %1289, i32* %1294, align 4
  %1295 = sub i32 0, %1289
  %1296 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1291, i32 0, i32 2
  store i32 %1295, i32* %1296, align 4
  %1297 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1291, i32 0, i32 0
  %1298 = load i1, i1* %1297, align 1
  %1299 = insertvalue { i1, i32, i32 } undef, i1 %1298, 0
  %1300 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1291, i32 0, i32 2
  %1301 = load i32, i32* %1300, align 4
  %1302 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1291, i32 0, i32 1
  %1303 = load i32, i32* %1302, align 4
  %1304 = insertvalue { i1, i32, i32 } %1299, i32 %1303, 1
  %1305 = insertvalue { i1, i32, i32 } %1304, i32 %1301, 2
  %1306 = call i64 @nish_arena_mark()
  %1307 = call i8* @show({ i1, i32, i32 } %1305)
  %1308 = call i8* @nish_arena_keep(i64 %1306, i8* %1307)
  %1309 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.18 to i8*), i8* %1308)
  %1310 = call i8* @nish_str_concat(i8* %1309, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %1311 = load i32, i32* %b.addr, align 4
  %1312 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %1313 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1314 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %1315 = call i32 @nish_udp_recv_batch(i32 %1311, %struct.nish_array* %1312, i32 0, i32 0, %struct.nish_array* %1313, %struct.nish_array* %1314)
  %1316 = call i8* @nish_alloc_struct(i64 12)
  %1317 = bitcast i8* %1316 to %struct.nish_result.i32.i32*
  %1318 = icmp sge i32 %1315, 0
  %1319 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1317, i32 0, i32 0
  store i1 %1318, i1* %1319, align 1
  %1320 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1317, i32 0, i32 1
  store i32 %1315, i32* %1320, align 4
  %1321 = sub i32 0, %1315
  %1322 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1317, i32 0, i32 2
  store i32 %1321, i32* %1322, align 4
  %1323 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1317, i32 0, i32 0
  %1324 = load i1, i1* %1323, align 1
  %1325 = insertvalue { i1, i32, i32 } undef, i1 %1324, 0
  %1326 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1317, i32 0, i32 2
  %1327 = load i32, i32* %1326, align 4
  %1328 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1317, i32 0, i32 1
  %1329 = load i32, i32* %1328, align 4
  %1330 = insertvalue { i1, i32, i32 } %1325, i32 %1329, 1
  %1331 = insertvalue { i1, i32, i32 } %1330, i32 %1327, 2
  %1332 = call i64 @nish_arena_mark()
  %1333 = call i8* @show({ i1, i32, i32 } %1331)
  %1334 = call i8* @nish_arena_keep(i64 %1332, i8* %1333)
  %1335 = call i8* @nish_str_concat(i8* %1310, i8* %1334)
  call void @nish_print(i8* %1335)
  %1336 = call i8* @nish_alloc_struct(i64 24)
  %1337 = bitcast i8* %1336 to %struct.nish_array*
  %1338 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1337, i64 0, i32 0
  store i64 1024, i64* %1338, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1339 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1337, i64 0, i32 1
  store i64 1024, i64* %1339, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1340 = call i8* @nish_alloc_struct(i64 1024)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1340, i8 0, i64 1024, i1 false), !alias.scope !4, !noalias !3
  %1341 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1337, i64 0, i32 2
  store i8* %1340, i8** %1341, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1337, %struct.nish_array** %wide.addr, align 8
  %1342 = call i8* @nish_alloc_struct(i64 24)
  %1343 = bitcast i8* %1342 to %struct.nish_array*
  %1344 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1343, i64 0, i32 0
  store i64 1023, i64* %1344, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1345 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1343, i64 0, i32 1
  store i64 1023, i64* %1345, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1346 = call i8* @nish_alloc_struct(i64 1023)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1346, i8 0, i64 1023, i1 false), !alias.scope !4, !noalias !3
  %1347 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1343, i64 0, i32 2
  store i8* %1346, i8** %1347, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1343, %struct.nish_array** %narrow.addr, align 8
  %1348 = call i8* @nish_alloc_struct(i64 24)
  %1349 = bitcast i8* %1348 to %struct.nish_array*
  %1350 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1349, i64 0, i32 0
  store i64 1024, i64* %1350, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1351 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1349, i64 0, i32 1
  store i64 1024, i64* %1351, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1352 = mul i64 1024, 4
  %1353 = call i8* @nish_alloc_struct(i64 %1352)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1353, i8 0, i64 %1352, i1 false), !alias.scope !4, !noalias !3
  %1354 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1349, i64 0, i32 2
  store i8* %1353, i8** %1354, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1349, %struct.nish_array** %wideLens.addr, align 8
  %1355 = mul nsw i32 1024, 18
  %1356 = sext i32 %1355 to i64
  %1357 = icmp ule i64 %1356, 2147483647
  br i1 %1357, label %len.ok.2, label %len.fail.2

len.fail.2:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.9 to i8*))
  unreachable

len.ok.2:
  %1358 = call i8* @nish_alloc_struct(i64 24)
  %1359 = bitcast i8* %1358 to %struct.nish_array*
  %1360 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1359, i64 0, i32 0
  store i64 %1356, i64* %1360, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1361 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1359, i64 0, i32 1
  store i64 %1356, i64* %1361, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1362 = call i8* @nish_alloc_struct(i64 %1356)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1362, i8 0, i64 %1356, i1 false), !alias.scope !4, !noalias !3
  %1363 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1359, i64 0, i32 2
  store i8* %1362, i8** %1363, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1359, %struct.nish_array** %wideFrom.addr, align 8
  %1364 = load i32, i32* %b.addr, align 4
  %1365 = load %struct.nish_array*, %struct.nish_array** %wide.addr, align 8
  %1366 = load %struct.nish_array*, %struct.nish_array** %wideLens.addr, align 8
  %1367 = load %struct.nish_array*, %struct.nish_array** %wideFrom.addr, align 8
  %1368 = call i32 @nish_udp_recv_batch(i32 %1364, %struct.nish_array* %1365, i32 1, i32 2000, %struct.nish_array* %1366, %struct.nish_array* %1367)
  %1369 = call i8* @nish_alloc_struct(i64 12)
  %1370 = bitcast i8* %1369 to %struct.nish_result.i32.i32*
  %1371 = icmp sge i32 %1368, 0
  %1372 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1370, i32 0, i32 0
  store i1 %1371, i1* %1372, align 1
  %1373 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1370, i32 0, i32 1
  store i32 %1368, i32* %1373, align 4
  %1374 = sub i32 0, %1368
  %1375 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1370, i32 0, i32 2
  store i32 %1374, i32* %1375, align 4
  %1376 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1370, i32 0, i32 0
  %1377 = load i1, i1* %1376, align 1
  %1378 = insertvalue { i1, i32, i32 } undef, i1 %1377, 0
  %1379 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1370, i32 0, i32 2
  %1380 = load i32, i32* %1379, align 4
  %1381 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1370, i32 0, i32 1
  %1382 = load i32, i32* %1381, align 4
  %1383 = insertvalue { i1, i32, i32 } %1378, i32 %1382, 1
  %1384 = insertvalue { i1, i32, i32 } %1383, i32 %1380, 2
  %1385 = call i64 @nish_arena_mark()
  %1386 = call i8* @show({ i1, i32, i32 } %1384)
  %1387 = call i8* @nish_arena_keep(i64 %1385, i8* %1386)
  %1388 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.19 to i8*), i8* %1387)
  %1389 = call i8* @nish_str_concat(i8* %1388, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %1390 = load i32, i32* %b.addr, align 4
  %1391 = load %struct.nish_array*, %struct.nish_array** %narrow.addr, align 8
  %1392 = load %struct.nish_array*, %struct.nish_array** %wideLens.addr, align 8
  %1393 = load %struct.nish_array*, %struct.nish_array** %wideFrom.addr, align 8
  %1394 = call i32 @nish_udp_recv_batch(i32 %1390, %struct.nish_array* %1391, i32 1, i32 2000, %struct.nish_array* %1392, %struct.nish_array* %1393)
  %1395 = call i8* @nish_alloc_struct(i64 12)
  %1396 = bitcast i8* %1395 to %struct.nish_result.i32.i32*
  %1397 = icmp sge i32 %1394, 0
  %1398 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1396, i32 0, i32 0
  store i1 %1397, i1* %1398, align 1
  %1399 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1396, i32 0, i32 1
  store i32 %1394, i32* %1399, align 4
  %1400 = sub i32 0, %1394
  %1401 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1396, i32 0, i32 2
  store i32 %1400, i32* %1401, align 4
  %1402 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1396, i32 0, i32 0
  %1403 = load i1, i1* %1402, align 1
  %1404 = insertvalue { i1, i32, i32 } undef, i1 %1403, 0
  %1405 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1396, i32 0, i32 2
  %1406 = load i32, i32* %1405, align 4
  %1407 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1396, i32 0, i32 1
  %1408 = load i32, i32* %1407, align 4
  %1409 = insertvalue { i1, i32, i32 } %1404, i32 %1408, 1
  %1410 = insertvalue { i1, i32, i32 } %1409, i32 %1406, 2
  %1411 = call i64 @nish_arena_mark()
  %1412 = call i8* @show({ i1, i32, i32 } %1410)
  %1413 = call i8* @nish_arena_keep(i64 %1411, i8* %1412)
  %1414 = call i8* @nish_str_concat(i8* %1389, i8* %1413)
  call void @nish_print(i8* %1414)
  %1415 = call i32 @nish_udp_bind(i8* bitcast ({ i64, [10 x i8] }* @.str.2 to i8*), i32 0, i32 0)
  store i32 %1415, i32* %d.addr, align 4
  %1416 = sext i32 18 to i64
  %1417 = call i8* @nish_alloc_struct(i64 24)
  %1418 = bitcast i8* %1417 to %struct.nish_array*
  %1419 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1418, i64 0, i32 0
  store i64 %1416, i64* %1419, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1420 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1418, i64 0, i32 1
  store i64 %1416, i64* %1420, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1421 = call i8* @nish_alloc_struct(i64 %1416)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1421, i8 0, i64 %1416, i1 false), !alias.scope !4, !noalias !3
  %1422 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1418, i64 0, i32 2
  store i8* %1421, i8** %1422, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1418, %struct.nish_array** %toD.addr, align 8
  %1423 = sext i32 18 to i64
  %1424 = call i8* @nish_alloc_struct(i64 24)
  %1425 = bitcast i8* %1424 to %struct.nish_array*
  %1426 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1425, i64 0, i32 0
  store i64 %1423, i64* %1426, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1427 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1425, i64 0, i32 1
  store i64 %1423, i64* %1427, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1428 = call i8* @nish_alloc_struct(i64 %1423)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1428, i8 0, i64 %1423, i1 false), !alias.scope !4, !noalias !3
  %1429 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1425, i64 0, i32 2
  store i8* %1428, i8** %1429, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1425, %struct.nish_array** %v6.addr, align 8
  %1430 = load %struct.nish_array*, %struct.nish_array** %toD.addr, align 8
  %1431 = load i32, i32* %d.addr, align 4
  %1432 = call i32 @nish_net_local_port(i32 %1431)
  %1433 = call i32 @nish_net_address(%struct.nish_array* %1430, i8* bitcast ({ i64, [10 x i8] }* @.str.2 to i8*), i32 %1432)
  %1434 = load %struct.nish_array*, %struct.nish_array** %v6.addr, align 8
  %1435 = load i32, i32* %d.addr, align 4
  %1436 = call i32 @nish_net_local_port(i32 %1435)
  %1437 = call i32 @nish_net_address(%struct.nish_array* %1434, i8* bitcast ({ i64, [4 x i8] }* @.str.20 to i8*), i32 %1436)
  %1438 = call i8* @nish_alloc_struct(i64 24)
  %1439 = bitcast i8* %1438 to %struct.nish_array*
  %1440 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1439, i64 0, i32 0
  store i64 1100, i64* %1440, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1441 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1439, i64 0, i32 1
  store i64 1100, i64* %1441, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1442 = mul i64 1100, 4
  %1443 = call i8* @nish_alloc_struct(i64 %1442)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1443, i8 0, i64 %1442, i1 false), !alias.scope !4, !noalias !3
  %1444 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1439, i64 0, i32 2
  store i8* %1443, i8** %1444, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1439, %struct.nish_array** %zeros.addr, align 8
  %1445 = call i8* @nish_alloc_struct(i64 24)
  %1446 = bitcast i8* %1445 to %struct.nish_array*
  %1447 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1446, i64 0, i32 0
  store i64 1100, i64* %1447, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1448 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1446, i64 0, i32 1
  store i64 1100, i64* %1448, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1449 = mul i64 1100, 4
  %1450 = call i8* @nish_alloc_struct(i64 %1449)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1450, i8 0, i64 %1449, i1 false), !alias.scope !4, !noalias !3
  %1451 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1446, i64 0, i32 2
  store i8* %1450, i8** %1451, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1446, %struct.nish_array** %ones.addr, align 8
  store i32 0, i32* %i.addr.3, align 4
  %1452 = load %struct.nish_array*, %struct.nish_array** %ones.addr, align 8
  %1453 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1452, i64 0, i32 2
  %1454 = load i8*, i8** %1453, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.3

for.cond.3:
  %1455 = load i32, i32* %i.addr.3, align 4
  %1456 = icmp slt i32 %1455, 1100
  br i1 %1456, label %for.body.3, label %for.end.3

for.body.3:
  %1457 = load i32, i32* %i.addr.3, align 4
  %1458 = sext i32 %1457 to i64
  %1459 = bitcast i8* %1454 to i32*
  %1460 = getelementptr inbounds i32, i32* %1459, i64 %1458
  store i32 1, i32* %1460, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  br label %for.inc.3

for.inc.3:
  %1461 = load i32, i32* %i.addr.3, align 4
  %1462 = add nsw i32 %1461, 1
  store i32 %1462, i32* %i.addr.3, align 4
  br label %for.cond.3

for.end.3:
  %1463 = load i32, i32* %a.addr, align 4
  %1464 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %1465 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1466 = load %struct.nish_array*, %struct.nish_array** %ones.addr, align 8
  %1467 = load %struct.nish_array*, %struct.nish_array** %toD.addr, align 8
  %1468 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1469 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1470 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1471 = call i32 @nish_udp_send_batch(i32 %1463, %struct.nish_array* %1464, %struct.nish_array* %1465, %struct.nish_array* %1466, %struct.nish_array* %1467, %struct.nish_array* %1468, %struct.nish_array* %1469, %struct.nish_array* %1470, i32 1100)
  %1472 = call i8* @nish_alloc_struct(i64 12)
  %1473 = bitcast i8* %1472 to %struct.nish_result.i32.i32*
  %1474 = icmp sge i32 %1471, 0
  %1475 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1473, i32 0, i32 0
  store i1 %1474, i1* %1475, align 1
  %1476 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1473, i32 0, i32 1
  store i32 %1471, i32* %1476, align 4
  %1477 = sub i32 0, %1471
  %1478 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1473, i32 0, i32 2
  store i32 %1477, i32* %1478, align 4
  %1479 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1473, i32 0, i32 0
  %1480 = load i1, i1* %1479, align 1
  %1481 = insertvalue { i1, i32, i32 } undef, i1 %1480, 0
  %1482 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1473, i32 0, i32 2
  %1483 = load i32, i32* %1482, align 4
  %1484 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1473, i32 0, i32 1
  %1485 = load i32, i32* %1484, align 4
  %1486 = insertvalue { i1, i32, i32 } %1481, i32 %1485, 1
  %1487 = insertvalue { i1, i32, i32 } %1486, i32 %1483, 2
  %1488 = call i64 @nish_arena_mark()
  %1489 = call i8* @show({ i1, i32, i32 } %1487)
  %1490 = call i8* @nish_arena_keep(i64 %1488, i8* %1489)
  %1491 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.21 to i8*), i8* %1490)
  call void @nish_print(i8* %1491)
  %1492 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.21, i64 0, i32 0
  store i64 36, i64* %1492, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1493 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.21, i64 0, i32 1
  store i64 36, i64* %1493, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1494 = bitcast [36 x i8]* %arr.data.21 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %1494, i8 0, i64 36, i1 false), !alias.scope !4, !noalias !3
  %1495 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.21, i64 0, i32 2
  store i8* %1494, i8** %1495, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.21, %struct.nish_array** %mixed.addr, align 8
  %1496 = load %struct.nish_array*, %struct.nish_array** %mixed.addr, align 8
  %1497 = load %struct.nish_array*, %struct.nish_array** %toD.addr, align 8
  %1498 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1497, i64 0, i32 0
  %1499 = load i64, i64* %1498, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1500 = add i64 0, %1499
  %1501 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1496, i64 0, i32 0
  %1502 = load i64, i64* %1501, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1503 = icmp ule i64 0, %1500
  %1504 = icmp ule i64 %1500, %1502
  %1505 = and i1 %1503, %1504
  br i1 %1505, label %set.ok, label %set.fail

set.fail:
  call void @nish_panic_slice(i64 0, i64 %1500, i64 %1502)
  unreachable

set.ok:
  %1506 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1496, i64 0, i32 2
  %1507 = load i8*, i8** %1506, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1508 = bitcast i8* %1507 to i8*
  %1509 = getelementptr inbounds i8, i8* %1508, i64 0
  %1510 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1497, i64 0, i32 2
  %1511 = load i8*, i8** %1510, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1512 = bitcast i8* %1511 to i8*
  %1513 = getelementptr inbounds i8, i8* %1512, i64 0
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %1509, i8* %1513, i64 %1499, i1 false), !alias.scope !4, !noalias !3
  %1514 = load %struct.nish_array*, %struct.nish_array** %mixed.addr, align 8
  %1515 = load %struct.nish_array*, %struct.nish_array** %v6.addr, align 8
  %1516 = sext i32 18 to i64
  %1517 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1515, i64 0, i32 0
  %1518 = load i64, i64* %1517, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1519 = add i64 %1516, %1518
  %1520 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1514, i64 0, i32 0
  %1521 = load i64, i64* %1520, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1522 = icmp ule i64 %1516, %1519
  %1523 = icmp ule i64 %1519, %1521
  %1524 = and i1 %1522, %1523
  br i1 %1524, label %set.ok.1, label %set.fail.1

set.fail.1:
  call void @nish_panic_slice(i64 %1516, i64 %1519, i64 %1521)
  unreachable

set.ok.1:
  %1525 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1514, i64 0, i32 2
  %1526 = load i8*, i8** %1525, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1527 = bitcast i8* %1526 to i8*
  %1528 = getelementptr inbounds i8, i8* %1527, i64 %1516
  %1529 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1515, i64 0, i32 2
  %1530 = load i8*, i8** %1529, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1531 = bitcast i8* %1530 to i8*
  %1532 = getelementptr inbounds i8, i8* %1531, i64 0
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %1528, i8* %1532, i64 %1518, i1 false), !alias.scope !4, !noalias !3
  %1533 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.22, i64 0, i32 0
  store i64 70, i64* %1533, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1534 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.22, i64 0, i32 1
  store i64 70, i64* %1534, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1535 = mul i64 70, 4
  %1536 = bitcast [70 x i32]* %arr.data.22 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %1536, i8 0, i64 %1535, i1 false), !alias.scope !4, !noalias !3
  %1537 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.22, i64 0, i32 2
  store i8* %1536, i8** %1537, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.22, %struct.nish_array** %at.addr, align 8
  %1538 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1539 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1538, i64 0, i32 2
  %1540 = load i8*, i8** %1539, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1541 = bitcast i8* %1540 to i32*
  %1542 = getelementptr inbounds i32, i32* %1541, i64 0
  store i32 18, i32* %1542, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %1543 = load i32, i32* %a.addr, align 4
  %1544 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %1545 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1546 = load %struct.nish_array*, %struct.nish_array** %ones.addr, align 8
  %1547 = load %struct.nish_array*, %struct.nish_array** %mixed.addr, align 8
  %1548 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1549 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1550 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1551 = call i32 @nish_udp_send_batch(i32 %1543, %struct.nish_array* %1544, %struct.nish_array* %1545, %struct.nish_array* %1546, %struct.nish_array* %1547, %struct.nish_array* %1548, %struct.nish_array* %1549, %struct.nish_array* %1550, i32 70)
  %1552 = call i8* @nish_alloc_struct(i64 12)
  %1553 = bitcast i8* %1552 to %struct.nish_result.i32.i32*
  %1554 = icmp sge i32 %1551, 0
  %1555 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1553, i32 0, i32 0
  store i1 %1554, i1* %1555, align 1
  %1556 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1553, i32 0, i32 1
  store i32 %1551, i32* %1556, align 4
  %1557 = sub i32 0, %1551
  %1558 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1553, i32 0, i32 2
  store i32 %1557, i32* %1558, align 4
  %1559 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1553, i32 0, i32 0
  %1560 = load i1, i1* %1559, align 1
  %1561 = insertvalue { i1, i32, i32 } undef, i1 %1560, 0
  %1562 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1553, i32 0, i32 2
  %1563 = load i32, i32* %1562, align 4
  %1564 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1553, i32 0, i32 1
  %1565 = load i32, i32* %1564, align 4
  %1566 = insertvalue { i1, i32, i32 } %1561, i32 %1565, 1
  %1567 = insertvalue { i1, i32, i32 } %1566, i32 %1563, 2
  %1568 = call i64 @nish_arena_mark()
  %1569 = call i8* @show({ i1, i32, i32 } %1567)
  %1570 = call i8* @nish_arena_keep(i64 %1568, i8* %1569)
  %1571 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.22 to i8*), i8* %1570)
  call void @nish_print(i8* %1571)
  %1572 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1573 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1572, i64 0, i32 0
  %1574 = load i64, i64* %1573, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1575 = icmp ult i64 0, %1574
  br i1 %1575, label %bounds.ok.7, label %bounds.fail.7

bounds.fail.7:
  call void @nish_panic_index(i64 0, i64 %1574)
  unreachable

bounds.ok.7:
  %1576 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1572, i64 0, i32 2
  %1577 = load i8*, i8** %1576, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1578 = bitcast i8* %1577 to i32*
  %1579 = getelementptr inbounds i32, i32* %1578, i64 0
  store i32 0, i32* %1579, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %1580 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1581 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1580, i64 0, i32 0
  %1582 = load i64, i64* %1581, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1583 = icmp ult i64 64, %1582
  br i1 %1583, label %bounds.ok.8, label %bounds.fail.8

bounds.fail.8:
  call void @nish_panic_index(i64 64, i64 %1582)
  unreachable

bounds.ok.8:
  %1584 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1580, i64 0, i32 2
  %1585 = load i8*, i8** %1584, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1586 = bitcast i8* %1585 to i32*
  %1587 = getelementptr inbounds i32, i32* %1586, i64 64
  store i32 18, i32* %1587, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %1588 = load i32, i32* %a.addr, align 4
  %1589 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %1590 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1591 = load %struct.nish_array*, %struct.nish_array** %ones.addr, align 8
  %1592 = load %struct.nish_array*, %struct.nish_array** %mixed.addr, align 8
  %1593 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1594 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1595 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1596 = call i32 @nish_udp_send_batch(i32 %1588, %struct.nish_array* %1589, %struct.nish_array* %1590, %struct.nish_array* %1591, %struct.nish_array* %1592, %struct.nish_array* %1593, %struct.nish_array* %1594, %struct.nish_array* %1595, i32 70)
  %1597 = call i8* @nish_alloc_struct(i64 12)
  %1598 = bitcast i8* %1597 to %struct.nish_result.i32.i32*
  %1599 = icmp sge i32 %1596, 0
  %1600 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1598, i32 0, i32 0
  store i1 %1599, i1* %1600, align 1
  %1601 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1598, i32 0, i32 1
  store i32 %1596, i32* %1601, align 4
  %1602 = sub i32 0, %1596
  %1603 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1598, i32 0, i32 2
  store i32 %1602, i32* %1603, align 4
  %1604 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1598, i32 0, i32 0
  %1605 = load i1, i1* %1604, align 1
  %1606 = insertvalue { i1, i32, i32 } undef, i1 %1605, 0
  %1607 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1598, i32 0, i32 2
  %1608 = load i32, i32* %1607, align 4
  %1609 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1598, i32 0, i32 1
  %1610 = load i32, i32* %1609, align 4
  %1611 = insertvalue { i1, i32, i32 } %1606, i32 %1610, 1
  %1612 = insertvalue { i1, i32, i32 } %1611, i32 %1608, 2
  %1613 = call i64 @nish_arena_mark()
  %1614 = call i8* @show({ i1, i32, i32 } %1612)
  %1615 = call i8* @nish_arena_keep(i64 %1613, i8* %1614)
  %1616 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.23 to i8*), i8* %1615)
  call void @nish_print(i8* %1616)
  %1617 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1618 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1617, i64 0, i32 0
  %1619 = load i64, i64* %1618, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1620 = icmp ult i64 64, %1619
  br i1 %1620, label %bounds.ok.9, label %bounds.fail.9

bounds.fail.9:
  call void @nish_panic_index(i64 64, i64 %1619)
  unreachable

bounds.ok.9:
  %1621 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1617, i64 0, i32 2
  %1622 = load i8*, i8** %1621, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1623 = bitcast i8* %1622 to i32*
  %1624 = getelementptr inbounds i32, i32* %1623, i64 64
  store i32 0, i32* %1624, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %1625 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1626 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1625, i64 0, i32 0
  %1627 = load i64, i64* %1626, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1628 = icmp ult i64 66, %1627
  br i1 %1628, label %bounds.ok.10, label %bounds.fail.10

bounds.fail.10:
  call void @nish_panic_index(i64 66, i64 %1627)
  unreachable

bounds.ok.10:
  %1629 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1625, i64 0, i32 2
  %1630 = load i8*, i8** %1629, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1631 = bitcast i8* %1630 to i32*
  %1632 = getelementptr inbounds i32, i32* %1631, i64 66
  store i32 18, i32* %1632, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %1633 = load i32, i32* %a.addr, align 4
  %1634 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %1635 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1636 = load %struct.nish_array*, %struct.nish_array** %ones.addr, align 8
  %1637 = load %struct.nish_array*, %struct.nish_array** %mixed.addr, align 8
  %1638 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1639 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1640 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1641 = call i32 @nish_udp_send_batch(i32 %1633, %struct.nish_array* %1634, %struct.nish_array* %1635, %struct.nish_array* %1636, %struct.nish_array* %1637, %struct.nish_array* %1638, %struct.nish_array* %1639, %struct.nish_array* %1640, i32 70)
  %1642 = call i8* @nish_alloc_struct(i64 12)
  %1643 = bitcast i8* %1642 to %struct.nish_result.i32.i32*
  %1644 = icmp sge i32 %1641, 0
  %1645 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1643, i32 0, i32 0
  store i1 %1644, i1* %1645, align 1
  %1646 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1643, i32 0, i32 1
  store i32 %1641, i32* %1646, align 4
  %1647 = sub i32 0, %1641
  %1648 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1643, i32 0, i32 2
  store i32 %1647, i32* %1648, align 4
  %1649 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1643, i32 0, i32 0
  %1650 = load i1, i1* %1649, align 1
  %1651 = insertvalue { i1, i32, i32 } undef, i1 %1650, 0
  %1652 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1643, i32 0, i32 2
  %1653 = load i32, i32* %1652, align 4
  %1654 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1643, i32 0, i32 1
  %1655 = load i32, i32* %1654, align 4
  %1656 = insertvalue { i1, i32, i32 } %1651, i32 %1655, 1
  %1657 = insertvalue { i1, i32, i32 } %1656, i32 %1653, 2
  %1658 = call i64 @nish_arena_mark()
  %1659 = call i8* @show({ i1, i32, i32 } %1657)
  %1660 = call i8* @nish_arena_keep(i64 %1658, i8* %1659)
  %1661 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.24 to i8*), i8* %1660)
  call void @nish_print(i8* %1661)
  %1662 = load i32, i32* %a.addr, align 4
  %1663 = call i32 @nish_net_close(i32 %1662)
  %1664 = load i32, i32* %b.addr, align 4
  %1665 = call i32 @nish_net_close(i32 %1664)
  %1666 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1663, i32 %1665)
  %1667 = extractvalue { i32, i1 } %1666, 0
  %1668 = extractvalue { i32, i1 } %1666, 1
  br i1 %1668, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %1669 = load i32, i32* %c.addr, align 4
  %1670 = call i32 @nish_net_close(i32 %1669)
  %1671 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1667, i32 %1670)
  %1672 = extractvalue { i32, i1 } %1671, 0
  %1673 = extractvalue { i32, i1 } %1671, 1
  br i1 %1673, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %1674 = load i32, i32* %d.addr, align 4
  %1675 = call i32 @nish_net_close(i32 %1674)
  %1676 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1672, i32 %1675)
  %1677 = extractvalue { i32, i1 } %1676, 0
  %1678 = extractvalue { i32, i1 } %1676, 1
  br i1 %1678, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  %1679 = call i8* @nish_str_from_i32(i32 %1677)
  call void @nish_print(i8* %1679)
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

!llvm.module.flags = !{!22, !23, !24, !25, !26}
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
!21 = !{i8 0, i8 2}
!22 = !{i32 8, !"cf-protection-branch", i32 1}
!23 = !{i32 8, !"cf-protection-return", i32 1}
!24 = !{i32 8, !"branch-target-enforcement", i32 1}
!25 = !{i32 8, !"sign-return-address", i32 1}
!26 = !{i32 4, !"probe-stack", !"inline-asm"}
