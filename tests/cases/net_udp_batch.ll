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
  %arr.hdr.19 = alloca %struct.nish_array, align 8
  %arr.data.19 = alloca [36 x i8], align 8
  %at.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.20 = alloca %struct.nish_array, align 8
  %arr.data.20 = alloca [70 x i32], align 8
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
  %235 = call i1 @llvm.expect.i1(i1 %234, i1 true)
  br i1 %235, label %if.then, label %if.else

if.then:
  store i32 0, i32* %k.addr, align 4
  %236 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %237 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %236, i64 0, i32 0
  %238 = load i64, i64* %237, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %239 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %236, i64 0, i32 2
  %240 = load i8*, i8** %239, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %241 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %242 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %241, i64 0, i32 0
  %243 = load i64, i64* %242, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %244 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %241, i64 0, i32 2
  %245 = load i8*, i8** %244, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %246 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %247 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %246, i64 0, i32 0
  %248 = load i64, i64* %247, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %249 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %246, i64 0, i32 2
  %250 = load i8*, i8** %249, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.2

for.cond.2:
  %251 = load i32, i32* %k.addr, align 4
  %252 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %253 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %252, i32 0, i32 1
  %254 = load i32, i32* %253, align 4
  %255 = icmp slt i32 %251, %254
  br i1 %255, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %256 = load i32, i32* %k.addr, align 4
  %257 = trunc i64 %238 to i32
  %258 = icmp slt i32 %256, %257
  br label %land.end.2

land.end.2:
  %259 = phi i1 [ false, %for.cond.2 ], [ %258, %land.rhs.2 ]
  br i1 %259, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %260 = load i32, i32* %k.addr, align 4
  %261 = icmp slt i32 %260, 200
  br label %land.end.1

land.end.1:
  %262 = phi i1 [ false, %land.end.2 ], [ %261, %land.rhs.1 ]
  br i1 %262, label %for.body.2, label %for.end.2

for.body.2:
  %263 = load i32, i32* %k.addr, align 4
  %264 = load i32, i32* %stride.addr, align 4
  %265 = mul nsw i32 %263, %264
  %266 = sext i32 %265 to i64
  %267 = icmp ult i64 %266, %243
  br i1 %267, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %266, i64 %243)
  unreachable

bounds.ok.1:
  %268 = bitcast i8* %245 to i8*
  %269 = getelementptr inbounds i8, i8* %268, i64 %266
  %270 = load i8, i8* %269, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %271 = zext i8 %270 to i32
  store i32 %271, i32* %i.addr.2, align 4
  %272 = load i32, i32* %i.addr.2, align 4
  %273 = srem i32 %272, 2
  %274 = icmp eq i32 %273, 0
  br i1 %274, label %cond.true.1, label %cond.false.1

cond.true.1:
  %275 = load i32, i32* %a.addr, align 4
  %276 = call i32 @nish_net_local_port(i32 %275)
  br label %cond.end.1

cond.false.1:
  %277 = load i32, i32* %c.addr, align 4
  %278 = call i32 @nish_net_local_port(i32 %277)
  br label %cond.end.1

cond.end.1:
  %279 = phi i32 [ %276, %cond.true.1 ], [ %278, %cond.false.1 ]
  store i32 %279, i32* %sender.addr, align 4
  %280 = load i1, i1* %intact.addr, align 1
  br i1 %280, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %281 = load i32, i32* %i.addr.2, align 4
  %282 = trunc i64 %248 to i32
  %283 = icmp slt i32 %281, %282
  br label %land.end.6

land.end.6:
  %284 = phi i1 [ false, %cond.end.1 ], [ %283, %land.rhs.6 ]
  br i1 %284, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %285 = load i32, i32* %i.addr.2, align 4
  %286 = sext i32 %285 to i64
  %287 = bitcast i8* %250 to i1*
  %288 = getelementptr inbounds i1, i1* %287, i64 %286
  %289 = load i1, i1* %288, align 1, !alias.scope !4, !noalias !3, !tbaa !20
  %290 = xor i1 %289, true
  br label %land.end.5

land.end.5:
  %291 = phi i1 [ false, %land.end.6 ], [ %290, %land.rhs.5 ]
  br i1 %291, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %292 = load i32, i32* %k.addr, align 4
  %293 = sext i32 %292 to i64
  %294 = bitcast i8* %240 to i32*
  %295 = getelementptr inbounds i32, i32* %294, i64 %293
  %296 = load i32, i32* %295, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %297 = load i32, i32* %i.addr.2, align 4
  %298 = srem i32 %297, 9
  %299 = add nsw i32 %298, 1
  %300 = icmp eq i32 %296, %299
  br label %land.end.4

land.end.4:
  %301 = phi i1 [ false, %land.end.5 ], [ %300, %land.rhs.4 ]
  br i1 %301, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %302 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %303 = load i32, i32* %k.addr, align 4
  %304 = mul nsw i32 %303, 18
  %305 = call i32 @portOf(%struct.nish_array* %302, i32 %304)
  %306 = load i32, i32* %sender.addr, align 4
  %307 = icmp eq i32 %305, %306
  br label %land.end.3

land.end.3:
  %308 = phi i1 [ false, %land.end.4 ], [ %307, %land.rhs.3 ]
  store i1 %308, i1* %intact.addr, align 1
  %309 = load i32, i32* %i.addr.2, align 4
  %310 = trunc i64 %248 to i32
  %311 = icmp slt i32 %309, %310
  br i1 %311, label %if.then.1, label %if.end.1

if.then.1:
  %312 = load i32, i32* %i.addr.2, align 4
  %313 = sext i32 %312 to i64
  %314 = bitcast i8* %250 to i1*
  %315 = getelementptr inbounds i1, i1* %314, i64 %313
  store i1 true, i1* %315, align 1, !alias.scope !4, !noalias !3, !tbaa !20
  br label %if.end.1

if.end.1:
  br label %for.inc.2

for.inc.2:
  %316 = load i32, i32* %k.addr, align 4
  %317 = add nsw i32 %316, 1
  store i32 %317, i32* %k.addr, align 4
  br label %for.cond.2

for.end.2:
  %318 = load i32, i32* %total.addr, align 4
  %319 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %320 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %319, i32 0, i32 1
  %321 = load i32, i32* %320, align 4
  %322 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %318, i32 %321)
  %323 = extractvalue { i32, i1 } %322, 0
  %324 = extractvalue { i32, i1 } %322, 1
  br i1 %324, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %323, i32* %total.addr, align 4
  br label %if.end

if.else:
  %325 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %326 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %325, i32 0, i32 2
  %327 = load i32, i32* %326, align 4
  %328 = icmp eq i32 %327, 11
  store i1 %328, i1* %intact.addr, align 1
  br label %if.end

if.end:
  br label %while.cond

while.end:
  %329 = load i32, i32* %total.addr, align 4
  %330 = icmp eq i32 %329, 200
  br i1 %330, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %331 = load i1, i1* %intact.addr, align 1
  br label %land.end.7

land.end.7:
  %332 = phi i1 [ false, %while.end ], [ %331, %land.rhs.7 ]
  %333 = select i1 %332, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*)
  %334 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.10 to i8*), i8* %333)
  %335 = call i8* @nish_str_concat(i8* %334, i8* bitcast ({ i64, [14 x i8] }* @.str.13 to i8*))
  %336 = load i32, i32* %calls.addr, align 4
  %337 = icmp eq i32 %336, 1
  %338 = select i1 %337, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*)
  %339 = call i8* @nish_str_concat(i8* %335, i8* %338)
  call void @nish_print(i8* %339)
  %340 = load i32, i32* %b.addr, align 4
  %341 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %342 = load i32, i32* %stride.addr, align 4
  %343 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %344 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %345 = call i32 @nish_udp_recv_batch(i32 %340, %struct.nish_array* %341, i32 %342, i32 200, %struct.nish_array* %343, %struct.nish_array* %344)
  %346 = call i8* @nish_alloc_struct(i64 12)
  %347 = bitcast i8* %346 to %struct.nish_result.i32.i32*
  %348 = icmp sge i32 %345, 0
  %349 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %347, i32 0, i32 0
  store i1 %348, i1* %349, align 1
  %350 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %347, i32 0, i32 1
  store i32 %345, i32* %350, align 4
  %351 = sub i32 0, %345
  %352 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %347, i32 0, i32 2
  store i32 %351, i32* %352, align 4
  %353 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %347, i32 0, i32 0
  %354 = load i1, i1* %353, align 1
  %355 = insertvalue { i1, i32, i32 } undef, i1 %354, 0
  %356 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %347, i32 0, i32 2
  %357 = load i32, i32* %356, align 4
  %358 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %347, i32 0, i32 1
  %359 = load i32, i32* %358, align 4
  %360 = insertvalue { i1, i32, i32 } %355, i32 %359, 1
  %361 = insertvalue { i1, i32, i32 } %360, i32 %357, 2
  %362 = call i64 @nish_arena_mark()
  %363 = call i8* @show({ i1, i32, i32 } %361)
  %364 = call i8* @nish_arena_keep(i64 %362, i8* %363)
  %365 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*), i8* %364)
  call void @nish_print(i8* %365)
  %366 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 10, i64* %366, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %367 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 10, i64* %367, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %368 = bitcast [10 x i8]* %arr.data.7 to i8*
  %369 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %368, i8** %369, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %370 = bitcast i8* %368 to i8*
  %371 = getelementptr inbounds i8, i8* %370, i64 0
  store i8 9, i8* %371, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %372 = getelementptr inbounds i8, i8* %370, i64 1
  store i8 8, i8* %372, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %373 = getelementptr inbounds i8, i8* %370, i64 2
  store i8 7, i8* %373, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %374 = getelementptr inbounds i8, i8* %370, i64 3
  store i8 6, i8* %374, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %375 = getelementptr inbounds i8, i8* %370, i64 4
  store i8 5, i8* %375, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %376 = getelementptr inbounds i8, i8* %370, i64 5
  store i8 4, i8* %376, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %377 = getelementptr inbounds i8, i8* %370, i64 6
  store i8 3, i8* %377, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %378 = getelementptr inbounds i8, i8* %370, i64 7
  store i8 2, i8* %378, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %379 = getelementptr inbounds i8, i8* %370, i64 8
  store i8 1, i8* %379, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %380 = getelementptr inbounds i8, i8* %370, i64 9
  store i8 0, i8* %380, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  store %struct.nish_array* %arr.hdr.7, %struct.nish_array** %ten.addr, align 8
  %381 = load i32, i32* %a.addr, align 4
  %382 = load %struct.nish_array*, %struct.nish_array** %ten.addr, align 8
  %383 = load %struct.nish_array*, %struct.nish_array** %toB.addr, align 8
  %384 = call i32 @nish_udp_send_to(i32 %381, %struct.nish_array* %382, i64 0, i64 10, %struct.nish_array* %383, i32 0, i32 0)
  %385 = load i32, i32* %b.addr, align 4
  %386 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %387 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %388 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %389 = call i32 @nish_udp_recv_batch(i32 %385, %struct.nish_array* %386, i32 4, i32 1, %struct.nish_array* %387, %struct.nish_array* %388)
  %390 = call i8* @nish_alloc_struct(i64 12)
  %391 = bitcast i8* %390 to %struct.nish_result.i32.i32*
  %392 = icmp sge i32 %389, 0
  %393 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %391, i32 0, i32 0
  store i1 %392, i1* %393, align 1
  %394 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %391, i32 0, i32 1
  store i32 %389, i32* %394, align 4
  %395 = sub i32 0, %389
  %396 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %391, i32 0, i32 2
  store i32 %395, i32* %396, align 4
  store %struct.nish_result.i32.i32* %391, %struct.nish_result.i32.i32** %cut.addr, align 8
  br label %while.cond.1

while.cond.1:
  %397 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %cut.addr, align 8
  %398 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %397, i32 0, i32 0
  %399 = load i1, i1* %398, align 1
  %400 = xor i1 %399, true
  %401 = call i1 @llvm.expect.i1(i1 %400, i1 false)
  br i1 %401, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %402 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %cut.addr, align 8
  %403 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %402, i32 0, i32 2
  %404 = load i32, i32* %403, align 4
  %405 = icmp eq i32 %404, 11
  br label %land.end.8

land.end.8:
  %406 = phi i1 [ false, %while.cond.1 ], [ %405, %land.rhs.8 ]
  br i1 %406, label %while.body.1, label %while.end.1

while.body.1:
  %407 = load i32, i32* %b.addr, align 4
  %408 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %409 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %410 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %411 = call i32 @nish_udp_recv_batch(i32 %407, %struct.nish_array* %408, i32 4, i32 1, %struct.nish_array* %409, %struct.nish_array* %410)
  %412 = call i8* @nish_alloc_struct(i64 12)
  %413 = bitcast i8* %412 to %struct.nish_result.i32.i32*
  %414 = icmp sge i32 %411, 0
  %415 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %413, i32 0, i32 0
  store i1 %414, i1* %415, align 1
  %416 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %413, i32 0, i32 1
  store i32 %411, i32* %416, align 4
  %417 = sub i32 0, %411
  %418 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %413, i32 0, i32 2
  store i32 %417, i32* %418, align 4
  store %struct.nish_result.i32.i32* %413, %struct.nish_result.i32.i32** %cut.addr, align 8
  br label %while.cond.1

while.end.1:
  %419 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %cut.addr, align 8
  %420 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %419, i32 0, i32 0
  %421 = load i1, i1* %420, align 1
  %422 = insertvalue { i1, i32, i32 } undef, i1 %421, 0
  %423 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %419, i32 0, i32 2
  %424 = load i32, i32* %423, align 4
  %425 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %419, i32 0, i32 1
  %426 = load i32, i32* %425, align 4
  %427 = insertvalue { i1, i32, i32 } %422, i32 %426, 1
  %428 = insertvalue { i1, i32, i32 } %427, i32 %424, 2
  %429 = call i64 @nish_arena_mark()
  %430 = call i8* @show({ i1, i32, i32 } %428)
  %431 = call i8* @nish_arena_keep(i64 %429, i8* %430)
  %432 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.15 to i8*), i8* %431)
  %433 = call i8* @nish_str_concat(i8* %432, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %434 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %435 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %434, i64 0, i32 0
  %436 = load i64, i64* %435, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %437 = icmp ult i64 0, %436
  br i1 %437, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 0, i64 %436)
  unreachable

bounds.ok.2:
  %438 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %434, i64 0, i32 2
  %439 = load i8*, i8** %438, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %440 = bitcast i8* %439 to i32*
  %441 = getelementptr inbounds i32, i32* %440, i64 0
  %442 = load i32, i32* %441, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %443 = call i8* @nish_str_from_i32(i32 %442)
  %444 = call i8* @nish_str_concat(i8* %433, i8* %443)
  %445 = call i8* @nish_str_concat(i8* %444, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %446 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %447 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %446, i64 0, i32 0
  %448 = load i64, i64* %447, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %449 = icmp ult i64 0, %448
  br i1 %449, label %bounds.ok.3, label %bounds.fail.3

bounds.fail.3:
  call void @nish_panic_index(i64 0, i64 %448)
  unreachable

bounds.ok.3:
  %450 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %446, i64 0, i32 2
  %451 = load i8*, i8** %450, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %452 = bitcast i8* %451 to i8*
  %453 = getelementptr inbounds i8, i8* %452, i64 0
  %454 = load i8, i8* %453, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %455 = zext i8 %454 to i64
  %456 = call i8* @nish_str_from_u64(i64 %455)
  %457 = call i8* @nish_str_concat(i8* %445, i8* %456)
  %458 = call i8* @nish_str_concat(i8* %457, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %459 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %460 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %459, i64 0, i32 0
  %461 = load i64, i64* %460, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %462 = icmp ult i64 3, %461
  br i1 %462, label %bounds.ok.4, label %bounds.fail.4

bounds.fail.4:
  call void @nish_panic_index(i64 3, i64 %461)
  unreachable

bounds.ok.4:
  %463 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %459, i64 0, i32 2
  %464 = load i8*, i8** %463, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %465 = bitcast i8* %464 to i8*
  %466 = getelementptr inbounds i8, i8* %465, i64 3
  %467 = load i8, i8* %466, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %468 = zext i8 %467 to i64
  %469 = call i8* @nish_str_from_u64(i64 %468)
  %470 = call i8* @nish_str_concat(i8* %458, i8* %469)
  %471 = call i8* @nish_str_concat(i8* %470, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %472 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %473 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %472, i64 0, i32 0
  %474 = load i64, i64* %473, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %475 = icmp ult i64 4, %474
  br i1 %475, label %bounds.ok.5, label %bounds.fail.5

bounds.fail.5:
  call void @nish_panic_index(i64 4, i64 %474)
  unreachable

bounds.ok.5:
  %476 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %472, i64 0, i32 2
  %477 = load i8*, i8** %476, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %478 = bitcast i8* %477 to i8*
  %479 = getelementptr inbounds i8, i8* %478, i64 4
  %480 = load i8, i8* %479, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %481 = zext i8 %480 to i64
  %482 = call i8* @nish_str_from_u64(i64 %481)
  %483 = call i8* @nish_str_concat(i8* %471, i8* %482)
  call void @nish_print(i8* %483)
  %484 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 2, i64* %484, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %485 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 2, i64* %485, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %486 = bitcast [2 x i32]* %arr.data.8 to i8*
  %487 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %486, i8** %487, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %488 = bitcast i8* %486 to i32*
  %489 = getelementptr inbounds i32, i32* %488, i64 0
  store i32 0, i32* %489, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %490 = getelementptr inbounds i32, i32* %488, i64 1
  store i32 3, i32* %490, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.8, %struct.nish_array** %two.addr, align 8
  %491 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 2, i64* %491, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %492 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 2, i64* %492, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %493 = bitcast [2 x i32]* %arr.data.9 to i8*
  %494 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %493, i8** %494, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %495 = bitcast i8* %493 to i32*
  %496 = getelementptr inbounds i32, i32* %495, i64 0
  store i32 3, i32* %496, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %497 = getelementptr inbounds i32, i32* %495, i64 1
  store i32 3, i32* %497, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.9, %struct.nish_array** %twoLens.addr, align 8
  %498 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 0
  store i64 2, i64* %498, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %499 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 1
  store i64 2, i64* %499, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %500 = bitcast [2 x i32]* %arr.data.10 to i8*
  %501 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 2
  store i8* %500, i8** %501, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %502 = bitcast i8* %500 to i32*
  %503 = getelementptr inbounds i32, i32* %502, i64 0
  store i32 0, i32* %503, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %504 = getelementptr inbounds i32, i32* %502, i64 1
  store i32 18, i32* %504, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.10, %struct.nish_array** %twoTo.addr, align 8
  %505 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 0
  store i64 2, i64* %505, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %506 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 1
  store i64 2, i64* %506, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %507 = bitcast [2 x i32]* %arr.data.11 to i8*
  %508 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 2
  store i8* %507, i8** %508, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %509 = bitcast i8* %507 to i32*
  %510 = getelementptr inbounds i32, i32* %509, i64 0
  store i32 0, i32* %510, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %511 = getelementptr inbounds i32, i32* %509, i64 1
  store i32 0, i32* %511, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.11, %struct.nish_array** %twoSegs.addr, align 8
  %512 = call i8* @nish_alloc_struct(i64 24)
  %513 = bitcast i8* %512 to %struct.nish_array*
  %514 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %513, i64 0, i32 0
  store i64 1, i64* %514, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %515 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %513, i64 0, i32 1
  store i64 1, i64* %515, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %516 = call i8* @nish_alloc_struct(i64 4)
  %517 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %513, i64 0, i32 2
  store i8* %516, i8** %517, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %518 = bitcast i8* %516 to i32*
  %519 = getelementptr inbounds i32, i32* %518, i64 0
  store i32 0, i32* %519, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %513, %struct.nish_array** %short.addr, align 8
  %520 = load i32, i32* %a.addr, align 4
  %521 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %522 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %523 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %524 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %525 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %526 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %527 = call i32 @nish_udp_send_batch(i32 %520, %struct.nish_array* %521, %struct.nish_array* %522, %struct.nish_array* %523, %struct.nish_array* %524, %struct.nish_array* %525, %struct.nish_array* %526, i32 -1)
  %528 = call i8* @nish_alloc_struct(i64 12)
  %529 = bitcast i8* %528 to %struct.nish_result.i32.i32*
  %530 = icmp sge i32 %527, 0
  %531 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %529, i32 0, i32 0
  store i1 %530, i1* %531, align 1
  %532 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %529, i32 0, i32 1
  store i32 %527, i32* %532, align 4
  %533 = sub i32 0, %527
  %534 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %529, i32 0, i32 2
  store i32 %533, i32* %534, align 4
  %535 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %529, i32 0, i32 0
  %536 = load i1, i1* %535, align 1
  %537 = insertvalue { i1, i32, i32 } undef, i1 %536, 0
  %538 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %529, i32 0, i32 2
  %539 = load i32, i32* %538, align 4
  %540 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %529, i32 0, i32 1
  %541 = load i32, i32* %540, align 4
  %542 = insertvalue { i1, i32, i32 } %537, i32 %541, 1
  %543 = insertvalue { i1, i32, i32 } %542, i32 %539, 2
  %544 = call i64 @nish_arena_mark()
  %545 = call i8* @show({ i1, i32, i32 } %543)
  %546 = call i8* @nish_arena_keep(i64 %544, i8* %545)
  call void @nish_print(i8* %546)
  %547 = load i32, i32* %a.addr, align 4
  %548 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %549 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %550 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %551 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %552 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %553 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %554 = call i32 @nish_udp_send_batch(i32 %547, %struct.nish_array* %548, %struct.nish_array* %549, %struct.nish_array* %550, %struct.nish_array* %551, %struct.nish_array* %552, %struct.nish_array* %553, i32 2)
  %555 = call i8* @nish_alloc_struct(i64 12)
  %556 = bitcast i8* %555 to %struct.nish_result.i32.i32*
  %557 = icmp sge i32 %554, 0
  %558 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %556, i32 0, i32 0
  store i1 %557, i1* %558, align 1
  %559 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %556, i32 0, i32 1
  store i32 %554, i32* %559, align 4
  %560 = sub i32 0, %554
  %561 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %556, i32 0, i32 2
  store i32 %560, i32* %561, align 4
  %562 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %556, i32 0, i32 0
  %563 = load i1, i1* %562, align 1
  %564 = insertvalue { i1, i32, i32 } undef, i1 %563, 0
  %565 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %556, i32 0, i32 2
  %566 = load i32, i32* %565, align 4
  %567 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %556, i32 0, i32 1
  %568 = load i32, i32* %567, align 4
  %569 = insertvalue { i1, i32, i32 } %564, i32 %568, 1
  %570 = insertvalue { i1, i32, i32 } %569, i32 %566, 2
  %571 = call i64 @nish_arena_mark()
  %572 = call i8* @show({ i1, i32, i32 } %570)
  %573 = call i8* @nish_arena_keep(i64 %571, i8* %572)
  call void @nish_print(i8* %573)
  %574 = load i32, i32* %a.addr, align 4
  %575 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %576 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %577 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %578 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %579 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %580 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %581 = call i32 @nish_udp_send_batch(i32 %574, %struct.nish_array* %575, %struct.nish_array* %576, %struct.nish_array* %577, %struct.nish_array* %578, %struct.nish_array* %579, %struct.nish_array* %580, i32 2)
  %582 = call i8* @nish_alloc_struct(i64 12)
  %583 = bitcast i8* %582 to %struct.nish_result.i32.i32*
  %584 = icmp sge i32 %581, 0
  %585 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %583, i32 0, i32 0
  store i1 %584, i1* %585, align 1
  %586 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %583, i32 0, i32 1
  store i32 %581, i32* %586, align 4
  %587 = sub i32 0, %581
  %588 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %583, i32 0, i32 2
  store i32 %587, i32* %588, align 4
  %589 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %583, i32 0, i32 0
  %590 = load i1, i1* %589, align 1
  %591 = insertvalue { i1, i32, i32 } undef, i1 %590, 0
  %592 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %583, i32 0, i32 2
  %593 = load i32, i32* %592, align 4
  %594 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %583, i32 0, i32 1
  %595 = load i32, i32* %594, align 4
  %596 = insertvalue { i1, i32, i32 } %591, i32 %595, 1
  %597 = insertvalue { i1, i32, i32 } %596, i32 %593, 2
  %598 = call i64 @nish_arena_mark()
  %599 = call i8* @show({ i1, i32, i32 } %597)
  %600 = call i8* @nish_arena_keep(i64 %598, i8* %599)
  call void @nish_print(i8* %600)
  %601 = load i32, i32* %a.addr, align 4
  %602 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %603 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %604 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %605 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %606 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %607 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %608 = call i32 @nish_udp_send_batch(i32 %601, %struct.nish_array* %602, %struct.nish_array* %603, %struct.nish_array* %604, %struct.nish_array* %605, %struct.nish_array* %606, %struct.nish_array* %607, i32 2)
  %609 = call i8* @nish_alloc_struct(i64 12)
  %610 = bitcast i8* %609 to %struct.nish_result.i32.i32*
  %611 = icmp sge i32 %608, 0
  %612 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %610, i32 0, i32 0
  store i1 %611, i1* %612, align 1
  %613 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %610, i32 0, i32 1
  store i32 %608, i32* %613, align 4
  %614 = sub i32 0, %608
  %615 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %610, i32 0, i32 2
  store i32 %614, i32* %615, align 4
  %616 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %610, i32 0, i32 0
  %617 = load i1, i1* %616, align 1
  %618 = insertvalue { i1, i32, i32 } undef, i1 %617, 0
  %619 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %610, i32 0, i32 2
  %620 = load i32, i32* %619, align 4
  %621 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %610, i32 0, i32 1
  %622 = load i32, i32* %621, align 4
  %623 = insertvalue { i1, i32, i32 } %618, i32 %622, 1
  %624 = insertvalue { i1, i32, i32 } %623, i32 %620, 2
  %625 = call i64 @nish_arena_mark()
  %626 = call i8* @show({ i1, i32, i32 } %624)
  %627 = call i8* @nish_arena_keep(i64 %625, i8* %626)
  call void @nish_print(i8* %627)
  %628 = load i32, i32* %a.addr, align 4
  %629 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %630 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %631 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %632 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %633 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %634 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %635 = call i32 @nish_udp_send_batch(i32 %628, %struct.nish_array* %629, %struct.nish_array* %630, %struct.nish_array* %631, %struct.nish_array* %632, %struct.nish_array* %633, %struct.nish_array* %634, i32 2)
  %636 = call i8* @nish_alloc_struct(i64 12)
  %637 = bitcast i8* %636 to %struct.nish_result.i32.i32*
  %638 = icmp sge i32 %635, 0
  %639 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %637, i32 0, i32 0
  store i1 %638, i1* %639, align 1
  %640 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %637, i32 0, i32 1
  store i32 %635, i32* %640, align 4
  %641 = sub i32 0, %635
  %642 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %637, i32 0, i32 2
  store i32 %641, i32* %642, align 4
  %643 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %637, i32 0, i32 0
  %644 = load i1, i1* %643, align 1
  %645 = insertvalue { i1, i32, i32 } undef, i1 %644, 0
  %646 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %637, i32 0, i32 2
  %647 = load i32, i32* %646, align 4
  %648 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %637, i32 0, i32 1
  %649 = load i32, i32* %648, align 4
  %650 = insertvalue { i1, i32, i32 } %645, i32 %649, 1
  %651 = insertvalue { i1, i32, i32 } %650, i32 %647, 2
  %652 = call i64 @nish_arena_mark()
  %653 = call i8* @show({ i1, i32, i32 } %651)
  %654 = call i8* @nish_arena_keep(i64 %652, i8* %653)
  call void @nish_print(i8* %654)
  %655 = load i32, i32* %a.addr, align 4
  %656 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %657 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 0
  store i64 2, i64* %657, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %658 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 1
  store i64 2, i64* %658, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %659 = bitcast [2 x i32]* %arr.data.12 to i8*
  %660 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 2
  store i8* %659, i8** %660, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %661 = bitcast i8* %659 to i32*
  %662 = getelementptr inbounds i32, i32* %661, i64 0
  store i32 0, i32* %662, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %663 = getelementptr inbounds i32, i32* %661, i64 1
  store i32 -1, i32* %663, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %664 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %665 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %666 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %667 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %668 = call i32 @nish_udp_send_batch(i32 %655, %struct.nish_array* %656, %struct.nish_array* %arr.hdr.12, %struct.nish_array* %664, %struct.nish_array* %665, %struct.nish_array* %666, %struct.nish_array* %667, i32 2)
  %669 = call i8* @nish_alloc_struct(i64 12)
  %670 = bitcast i8* %669 to %struct.nish_result.i32.i32*
  %671 = icmp sge i32 %668, 0
  %672 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %670, i32 0, i32 0
  store i1 %671, i1* %672, align 1
  %673 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %670, i32 0, i32 1
  store i32 %668, i32* %673, align 4
  %674 = sub i32 0, %668
  %675 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %670, i32 0, i32 2
  store i32 %674, i32* %675, align 4
  %676 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %670, i32 0, i32 0
  %677 = load i1, i1* %676, align 1
  %678 = insertvalue { i1, i32, i32 } undef, i1 %677, 0
  %679 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %670, i32 0, i32 2
  %680 = load i32, i32* %679, align 4
  %681 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %670, i32 0, i32 1
  %682 = load i32, i32* %681, align 4
  %683 = insertvalue { i1, i32, i32 } %678, i32 %682, 1
  %684 = insertvalue { i1, i32, i32 } %683, i32 %680, 2
  %685 = call i64 @nish_arena_mark()
  %686 = call i8* @show({ i1, i32, i32 } %684)
  %687 = call i8* @nish_arena_keep(i64 %685, i8* %686)
  call void @nish_print(i8* %687)
  %688 = load i32, i32* %a.addr, align 4
  %689 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %690 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %691 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 0
  store i64 2, i64* %691, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %692 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 1
  store i64 2, i64* %692, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %693 = bitcast [2 x i32]* %arr.data.13 to i8*
  %694 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 2
  store i8* %693, i8** %694, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %695 = bitcast i8* %693 to i32*
  %696 = getelementptr inbounds i32, i32* %695, i64 0
  store i32 3, i32* %696, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %697 = getelementptr inbounds i32, i32* %695, i64 1
  store i32 -1, i32* %697, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %698 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %699 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %700 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %701 = call i32 @nish_udp_send_batch(i32 %688, %struct.nish_array* %689, %struct.nish_array* %690, %struct.nish_array* %arr.hdr.13, %struct.nish_array* %698, %struct.nish_array* %699, %struct.nish_array* %700, i32 2)
  %702 = call i8* @nish_alloc_struct(i64 12)
  %703 = bitcast i8* %702 to %struct.nish_result.i32.i32*
  %704 = icmp sge i32 %701, 0
  %705 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %703, i32 0, i32 0
  store i1 %704, i1* %705, align 1
  %706 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %703, i32 0, i32 1
  store i32 %701, i32* %706, align 4
  %707 = sub i32 0, %701
  %708 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %703, i32 0, i32 2
  store i32 %707, i32* %708, align 4
  %709 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %703, i32 0, i32 0
  %710 = load i1, i1* %709, align 1
  %711 = insertvalue { i1, i32, i32 } undef, i1 %710, 0
  %712 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %703, i32 0, i32 2
  %713 = load i32, i32* %712, align 4
  %714 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %703, i32 0, i32 1
  %715 = load i32, i32* %714, align 4
  %716 = insertvalue { i1, i32, i32 } %711, i32 %715, 1
  %717 = insertvalue { i1, i32, i32 } %716, i32 %713, 2
  %718 = call i64 @nish_arena_mark()
  %719 = call i8* @show({ i1, i32, i32 } %717)
  %720 = call i8* @nish_arena_keep(i64 %718, i8* %719)
  call void @nish_print(i8* %720)
  %721 = load i32, i32* %a.addr, align 4
  %722 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %723 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %724 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 0
  store i64 2, i64* %724, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %725 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 1
  store i64 2, i64* %725, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %726 = bitcast [2 x i32]* %arr.data.14 to i8*
  %727 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 2
  store i8* %726, i8** %727, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %728 = bitcast i8* %726 to i32*
  %729 = getelementptr inbounds i32, i32* %728, i64 0
  store i32 3, i32* %729, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %730 = getelementptr inbounds i32, i32* %728, i64 1
  store i32 20, i32* %730, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %731 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %732 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %733 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %734 = call i32 @nish_udp_send_batch(i32 %721, %struct.nish_array* %722, %struct.nish_array* %723, %struct.nish_array* %arr.hdr.14, %struct.nish_array* %731, %struct.nish_array* %732, %struct.nish_array* %733, i32 2)
  %735 = call i8* @nish_alloc_struct(i64 12)
  %736 = bitcast i8* %735 to %struct.nish_result.i32.i32*
  %737 = icmp sge i32 %734, 0
  %738 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %736, i32 0, i32 0
  store i1 %737, i1* %738, align 1
  %739 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %736, i32 0, i32 1
  store i32 %734, i32* %739, align 4
  %740 = sub i32 0, %734
  %741 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %736, i32 0, i32 2
  store i32 %740, i32* %741, align 4
  %742 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %736, i32 0, i32 0
  %743 = load i1, i1* %742, align 1
  %744 = insertvalue { i1, i32, i32 } undef, i1 %743, 0
  %745 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %736, i32 0, i32 2
  %746 = load i32, i32* %745, align 4
  %747 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %736, i32 0, i32 1
  %748 = load i32, i32* %747, align 4
  %749 = insertvalue { i1, i32, i32 } %744, i32 %748, 1
  %750 = insertvalue { i1, i32, i32 } %749, i32 %746, 2
  %751 = call i64 @nish_arena_mark()
  %752 = call i8* @show({ i1, i32, i32 } %750)
  %753 = call i8* @nish_arena_keep(i64 %751, i8* %752)
  call void @nish_print(i8* %753)
  %754 = load i32, i32* %a.addr, align 4
  %755 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %756 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %757 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %758 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %759 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 0
  store i64 2, i64* %759, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %760 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 1
  store i64 2, i64* %760, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %761 = bitcast [2 x i32]* %arr.data.15 to i8*
  %762 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 2
  store i8* %761, i8** %762, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %763 = bitcast i8* %761 to i32*
  %764 = getelementptr inbounds i32, i32* %763, i64 0
  store i32 0, i32* %764, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %765 = getelementptr inbounds i32, i32* %763, i64 1
  store i32 -1, i32* %765, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %766 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %767 = call i32 @nish_udp_send_batch(i32 %754, %struct.nish_array* %755, %struct.nish_array* %756, %struct.nish_array* %757, %struct.nish_array* %758, %struct.nish_array* %arr.hdr.15, %struct.nish_array* %766, i32 2)
  %768 = call i8* @nish_alloc_struct(i64 12)
  %769 = bitcast i8* %768 to %struct.nish_result.i32.i32*
  %770 = icmp sge i32 %767, 0
  %771 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %769, i32 0, i32 0
  store i1 %770, i1* %771, align 1
  %772 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %769, i32 0, i32 1
  store i32 %767, i32* %772, align 4
  %773 = sub i32 0, %767
  %774 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %769, i32 0, i32 2
  store i32 %773, i32* %774, align 4
  %775 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %769, i32 0, i32 0
  %776 = load i1, i1* %775, align 1
  %777 = insertvalue { i1, i32, i32 } undef, i1 %776, 0
  %778 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %769, i32 0, i32 2
  %779 = load i32, i32* %778, align 4
  %780 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %769, i32 0, i32 1
  %781 = load i32, i32* %780, align 4
  %782 = insertvalue { i1, i32, i32 } %777, i32 %781, 1
  %783 = insertvalue { i1, i32, i32 } %782, i32 %779, 2
  %784 = call i64 @nish_arena_mark()
  %785 = call i8* @show({ i1, i32, i32 } %783)
  %786 = call i8* @nish_arena_keep(i64 %784, i8* %785)
  call void @nish_print(i8* %786)
  %787 = load i32, i32* %a.addr, align 4
  %788 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %789 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %790 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %791 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %792 = add nsw i32 18, 1
  %793 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 0
  store i64 2, i64* %793, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %794 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 1
  store i64 2, i64* %794, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %795 = bitcast [2 x i32]* %arr.data.16 to i8*
  %796 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 2
  store i8* %795, i8** %796, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %797 = bitcast i8* %795 to i32*
  %798 = getelementptr inbounds i32, i32* %797, i64 0
  store i32 0, i32* %798, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %799 = getelementptr inbounds i32, i32* %797, i64 1
  store i32 %792, i32* %799, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %800 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %801 = call i32 @nish_udp_send_batch(i32 %787, %struct.nish_array* %788, %struct.nish_array* %789, %struct.nish_array* %790, %struct.nish_array* %791, %struct.nish_array* %arr.hdr.16, %struct.nish_array* %800, i32 2)
  %802 = call i8* @nish_alloc_struct(i64 12)
  %803 = bitcast i8* %802 to %struct.nish_result.i32.i32*
  %804 = icmp sge i32 %801, 0
  %805 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %803, i32 0, i32 0
  store i1 %804, i1* %805, align 1
  %806 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %803, i32 0, i32 1
  store i32 %801, i32* %806, align 4
  %807 = sub i32 0, %801
  %808 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %803, i32 0, i32 2
  store i32 %807, i32* %808, align 4
  %809 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %803, i32 0, i32 0
  %810 = load i1, i1* %809, align 1
  %811 = insertvalue { i1, i32, i32 } undef, i1 %810, 0
  %812 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %803, i32 0, i32 2
  %813 = load i32, i32* %812, align 4
  %814 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %803, i32 0, i32 1
  %815 = load i32, i32* %814, align 4
  %816 = insertvalue { i1, i32, i32 } %811, i32 %815, 1
  %817 = insertvalue { i1, i32, i32 } %816, i32 %813, 2
  %818 = call i64 @nish_arena_mark()
  %819 = call i8* @show({ i1, i32, i32 } %817)
  %820 = call i8* @nish_arena_keep(i64 %818, i8* %819)
  call void @nish_print(i8* %820)
  %821 = load i32, i32* %a.addr, align 4
  %822 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %823 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %824 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %825 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %826 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %827 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 0
  store i64 2, i64* %827, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %828 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 1
  store i64 2, i64* %828, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %829 = bitcast [2 x i32]* %arr.data.17 to i8*
  %830 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 2
  store i8* %829, i8** %830, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %831 = bitcast i8* %829 to i32*
  %832 = getelementptr inbounds i32, i32* %831, i64 0
  store i32 0, i32* %832, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %833 = getelementptr inbounds i32, i32* %831, i64 1
  store i32 -1, i32* %833, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %834 = call i32 @nish_udp_send_batch(i32 %821, %struct.nish_array* %822, %struct.nish_array* %823, %struct.nish_array* %824, %struct.nish_array* %825, %struct.nish_array* %826, %struct.nish_array* %arr.hdr.17, i32 2)
  %835 = call i8* @nish_alloc_struct(i64 12)
  %836 = bitcast i8* %835 to %struct.nish_result.i32.i32*
  %837 = icmp sge i32 %834, 0
  %838 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %836, i32 0, i32 0
  store i1 %837, i1* %838, align 1
  %839 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %836, i32 0, i32 1
  store i32 %834, i32* %839, align 4
  %840 = sub i32 0, %834
  %841 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %836, i32 0, i32 2
  store i32 %840, i32* %841, align 4
  %842 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %836, i32 0, i32 0
  %843 = load i1, i1* %842, align 1
  %844 = insertvalue { i1, i32, i32 } undef, i1 %843, 0
  %845 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %836, i32 0, i32 2
  %846 = load i32, i32* %845, align 4
  %847 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %836, i32 0, i32 1
  %848 = load i32, i32* %847, align 4
  %849 = insertvalue { i1, i32, i32 } %844, i32 %848, 1
  %850 = insertvalue { i1, i32, i32 } %849, i32 %846, 2
  %851 = call i64 @nish_arena_mark()
  %852 = call i8* @show({ i1, i32, i32 } %850)
  %853 = call i8* @nish_arena_keep(i64 %851, i8* %852)
  call void @nish_print(i8* %853)
  %854 = load i32, i32* %a.addr, align 4
  %855 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %856 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %857 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %858 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %859 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %860 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.18, i64 0, i32 0
  store i64 2, i64* %860, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %861 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.18, i64 0, i32 1
  store i64 2, i64* %861, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %862 = bitcast [2 x i32]* %arr.data.18 to i8*
  %863 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.18, i64 0, i32 2
  store i8* %862, i8** %863, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %864 = bitcast i8* %862 to i32*
  %865 = getelementptr inbounds i32, i32* %864, i64 0
  store i32 0, i32* %865, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %866 = getelementptr inbounds i32, i32* %864, i64 1
  store i32 65536, i32* %866, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %867 = call i32 @nish_udp_send_batch(i32 %854, %struct.nish_array* %855, %struct.nish_array* %856, %struct.nish_array* %857, %struct.nish_array* %858, %struct.nish_array* %859, %struct.nish_array* %arr.hdr.18, i32 2)
  %868 = call i8* @nish_alloc_struct(i64 12)
  %869 = bitcast i8* %868 to %struct.nish_result.i32.i32*
  %870 = icmp sge i32 %867, 0
  %871 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %869, i32 0, i32 0
  store i1 %870, i1* %871, align 1
  %872 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %869, i32 0, i32 1
  store i32 %867, i32* %872, align 4
  %873 = sub i32 0, %867
  %874 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %869, i32 0, i32 2
  store i32 %873, i32* %874, align 4
  %875 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %869, i32 0, i32 0
  %876 = load i1, i1* %875, align 1
  %877 = insertvalue { i1, i32, i32 } undef, i1 %876, 0
  %878 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %869, i32 0, i32 2
  %879 = load i32, i32* %878, align 4
  %880 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %869, i32 0, i32 1
  %881 = load i32, i32* %880, align 4
  %882 = insertvalue { i1, i32, i32 } %877, i32 %881, 1
  %883 = insertvalue { i1, i32, i32 } %882, i32 %879, 2
  %884 = call i64 @nish_arena_mark()
  %885 = call i8* @show({ i1, i32, i32 } %883)
  %886 = call i8* @nish_arena_keep(i64 %884, i8* %885)
  call void @nish_print(i8* %886)
  %887 = load i32, i32* %b.addr, align 4
  %888 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %889 = load i32, i32* %stride.addr, align 4
  %890 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %891 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %892 = call i32 @nish_udp_recv_batch(i32 %887, %struct.nish_array* %888, i32 %889, i32 2, %struct.nish_array* %890, %struct.nish_array* %891)
  %893 = call i8* @nish_alloc_struct(i64 12)
  %894 = bitcast i8* %893 to %struct.nish_result.i32.i32*
  %895 = icmp sge i32 %892, 0
  %896 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %894, i32 0, i32 0
  store i1 %895, i1* %896, align 1
  %897 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %894, i32 0, i32 1
  store i32 %892, i32* %897, align 4
  %898 = sub i32 0, %892
  %899 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %894, i32 0, i32 2
  store i32 %898, i32* %899, align 4
  %900 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %894, i32 0, i32 0
  %901 = load i1, i1* %900, align 1
  %902 = insertvalue { i1, i32, i32 } undef, i1 %901, 0
  %903 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %894, i32 0, i32 2
  %904 = load i32, i32* %903, align 4
  %905 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %894, i32 0, i32 1
  %906 = load i32, i32* %905, align 4
  %907 = insertvalue { i1, i32, i32 } %902, i32 %906, 1
  %908 = insertvalue { i1, i32, i32 } %907, i32 %904, 2
  %909 = call i64 @nish_arena_mark()
  %910 = call i8* @show({ i1, i32, i32 } %908)
  %911 = call i8* @nish_arena_keep(i64 %909, i8* %910)
  %912 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.16 to i8*), i8* %911)
  %913 = call i8* @nish_str_concat(i8* %912, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %914 = load i32, i32* %c.addr, align 4
  %915 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %916 = load i32, i32* %stride.addr, align 4
  %917 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %918 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %919 = call i32 @nish_udp_recv_batch(i32 %914, %struct.nish_array* %915, i32 %916, i32 2, %struct.nish_array* %917, %struct.nish_array* %918)
  %920 = call i8* @nish_alloc_struct(i64 12)
  %921 = bitcast i8* %920 to %struct.nish_result.i32.i32*
  %922 = icmp sge i32 %919, 0
  %923 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %921, i32 0, i32 0
  store i1 %922, i1* %923, align 1
  %924 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %921, i32 0, i32 1
  store i32 %919, i32* %924, align 4
  %925 = sub i32 0, %919
  %926 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %921, i32 0, i32 2
  store i32 %925, i32* %926, align 4
  %927 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %921, i32 0, i32 0
  %928 = load i1, i1* %927, align 1
  %929 = insertvalue { i1, i32, i32 } undef, i1 %928, 0
  %930 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %921, i32 0, i32 2
  %931 = load i32, i32* %930, align 4
  %932 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %921, i32 0, i32 1
  %933 = load i32, i32* %932, align 4
  %934 = insertvalue { i1, i32, i32 } %929, i32 %933, 1
  %935 = insertvalue { i1, i32, i32 } %934, i32 %931, 2
  %936 = call i64 @nish_arena_mark()
  %937 = call i8* @show({ i1, i32, i32 } %935)
  %938 = call i8* @nish_arena_keep(i64 %936, i8* %937)
  %939 = call i8* @nish_str_concat(i8* %913, i8* %938)
  call void @nish_print(i8* %939)
  %940 = load i32, i32* %a.addr, align 4
  %941 = load %struct.nish_array*, %struct.nish_array** %ten.addr, align 8
  %942 = load %struct.nish_array*, %struct.nish_array** %toB.addr, align 8
  %943 = add i64 0, 5
  %944 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %941, i64 0, i32 0
  %945 = load i64, i64* %944, align 8
  %946 = icmp ule i64 0, %943
  %947 = icmp ule i64 %943, %945
  %948 = and i1 %946, %947
  br i1 %948, label %net.ok.1, label %net.fail.1

net.fail.1:
  call void @nish_panic_slice(i64 0, i64 %943, i64 %945)
  unreachable

net.ok.1:
  %949 = call i32 @nish_udp_send_to(i32 %940, %struct.nish_array* %941, i64 0, i64 5, %struct.nish_array* %942, i32 0, i32 0)
  %950 = load i32, i32* %b.addr, align 4
  %951 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %952 = load i32, i32* %stride.addr, align 4
  %953 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %954 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %955 = call i32 @nish_udp_recv_batch(i32 %950, %struct.nish_array* %951, i32 %952, i32 -1, %struct.nish_array* %953, %struct.nish_array* %954)
  %956 = call i8* @nish_alloc_struct(i64 12)
  %957 = bitcast i8* %956 to %struct.nish_result.i32.i32*
  %958 = icmp sge i32 %955, 0
  %959 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %957, i32 0, i32 0
  store i1 %958, i1* %959, align 1
  %960 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %957, i32 0, i32 1
  store i32 %955, i32* %960, align 4
  %961 = sub i32 0, %955
  %962 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %957, i32 0, i32 2
  store i32 %961, i32* %962, align 4
  %963 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %957, i32 0, i32 0
  %964 = load i1, i1* %963, align 1
  %965 = insertvalue { i1, i32, i32 } undef, i1 %964, 0
  %966 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %957, i32 0, i32 2
  %967 = load i32, i32* %966, align 4
  %968 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %957, i32 0, i32 1
  %969 = load i32, i32* %968, align 4
  %970 = insertvalue { i1, i32, i32 } %965, i32 %969, 1
  %971 = insertvalue { i1, i32, i32 } %970, i32 %967, 2
  %972 = call i64 @nish_arena_mark()
  %973 = call i8* @show({ i1, i32, i32 } %971)
  %974 = call i8* @nish_arena_keep(i64 %972, i8* %973)
  call void @nish_print(i8* %974)
  %975 = load i32, i32* %b.addr, align 4
  %976 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %977 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %978 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %979 = call i32 @nish_udp_recv_batch(i32 %975, %struct.nish_array* %976, i32 -1, i32 2, %struct.nish_array* %977, %struct.nish_array* %978)
  %980 = call i8* @nish_alloc_struct(i64 12)
  %981 = bitcast i8* %980 to %struct.nish_result.i32.i32*
  %982 = icmp sge i32 %979, 0
  %983 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %981, i32 0, i32 0
  store i1 %982, i1* %983, align 1
  %984 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %981, i32 0, i32 1
  store i32 %979, i32* %984, align 4
  %985 = sub i32 0, %979
  %986 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %981, i32 0, i32 2
  store i32 %985, i32* %986, align 4
  %987 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %981, i32 0, i32 0
  %988 = load i1, i1* %987, align 1
  %989 = insertvalue { i1, i32, i32 } undef, i1 %988, 0
  %990 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %981, i32 0, i32 2
  %991 = load i32, i32* %990, align 4
  %992 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %981, i32 0, i32 1
  %993 = load i32, i32* %992, align 4
  %994 = insertvalue { i1, i32, i32 } %989, i32 %993, 1
  %995 = insertvalue { i1, i32, i32 } %994, i32 %991, 2
  %996 = call i64 @nish_arena_mark()
  %997 = call i8* @show({ i1, i32, i32 } %995)
  %998 = call i8* @nish_arena_keep(i64 %996, i8* %997)
  call void @nish_print(i8* %998)
  %999 = load i32, i32* %b.addr, align 4
  %1000 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1001 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1002 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1003 = call i32 @nish_udp_recv_batch(i32 %999, %struct.nish_array* %1000, i32 0, i32 2, %struct.nish_array* %1001, %struct.nish_array* %1002)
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
  call void @nish_print(i8* %1022)
  %1023 = load i32, i32* %b.addr, align 4
  %1024 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1025 = load i32, i32* %stride.addr, align 4
  %1026 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1027 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1028 = call i32 @nish_udp_recv_batch(i32 %1023, %struct.nish_array* %1024, i32 %1025, i32 201, %struct.nish_array* %1026, %struct.nish_array* %1027)
  %1029 = call i8* @nish_alloc_struct(i64 12)
  %1030 = bitcast i8* %1029 to %struct.nish_result.i32.i32*
  %1031 = icmp sge i32 %1028, 0
  %1032 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1030, i32 0, i32 0
  store i1 %1031, i1* %1032, align 1
  %1033 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1030, i32 0, i32 1
  store i32 %1028, i32* %1033, align 4
  %1034 = sub i32 0, %1028
  %1035 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1030, i32 0, i32 2
  store i32 %1034, i32* %1035, align 4
  %1036 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1030, i32 0, i32 0
  %1037 = load i1, i1* %1036, align 1
  %1038 = insertvalue { i1, i32, i32 } undef, i1 %1037, 0
  %1039 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1030, i32 0, i32 2
  %1040 = load i32, i32* %1039, align 4
  %1041 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1030, i32 0, i32 1
  %1042 = load i32, i32* %1041, align 4
  %1043 = insertvalue { i1, i32, i32 } %1038, i32 %1042, 1
  %1044 = insertvalue { i1, i32, i32 } %1043, i32 %1040, 2
  %1045 = call i64 @nish_arena_mark()
  %1046 = call i8* @show({ i1, i32, i32 } %1044)
  %1047 = call i8* @nish_arena_keep(i64 %1045, i8* %1046)
  call void @nish_print(i8* %1047)
  %1048 = load i32, i32* %b.addr, align 4
  %1049 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1050 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1051 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1052 = call i32 @nish_udp_recv_batch(i32 %1048, %struct.nish_array* %1049, i32 1073741824, i32 4, %struct.nish_array* %1050, %struct.nish_array* %1051)
  %1053 = call i8* @nish_alloc_struct(i64 12)
  %1054 = bitcast i8* %1053 to %struct.nish_result.i32.i32*
  %1055 = icmp sge i32 %1052, 0
  %1056 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1054, i32 0, i32 0
  store i1 %1055, i1* %1056, align 1
  %1057 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1054, i32 0, i32 1
  store i32 %1052, i32* %1057, align 4
  %1058 = sub i32 0, %1052
  %1059 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1054, i32 0, i32 2
  store i32 %1058, i32* %1059, align 4
  %1060 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1054, i32 0, i32 0
  %1061 = load i1, i1* %1060, align 1
  %1062 = insertvalue { i1, i32, i32 } undef, i1 %1061, 0
  %1063 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1054, i32 0, i32 2
  %1064 = load i32, i32* %1063, align 4
  %1065 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1054, i32 0, i32 1
  %1066 = load i32, i32* %1065, align 4
  %1067 = insertvalue { i1, i32, i32 } %1062, i32 %1066, 1
  %1068 = insertvalue { i1, i32, i32 } %1067, i32 %1064, 2
  %1069 = call i64 @nish_arena_mark()
  %1070 = call i8* @show({ i1, i32, i32 } %1068)
  %1071 = call i8* @nish_arena_keep(i64 %1069, i8* %1070)
  call void @nish_print(i8* %1071)
  %1072 = load i32, i32* %b.addr, align 4
  %1073 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1074 = load i32, i32* %stride.addr, align 4
  %1075 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %1076 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1077 = call i32 @nish_udp_recv_batch(i32 %1072, %struct.nish_array* %1073, i32 %1074, i32 2, %struct.nish_array* %1075, %struct.nish_array* %1076)
  %1078 = call i8* @nish_alloc_struct(i64 12)
  %1079 = bitcast i8* %1078 to %struct.nish_result.i32.i32*
  %1080 = icmp sge i32 %1077, 0
  %1081 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1079, i32 0, i32 0
  store i1 %1080, i1* %1081, align 1
  %1082 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1079, i32 0, i32 1
  store i32 %1077, i32* %1082, align 4
  %1083 = sub i32 0, %1077
  %1084 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1079, i32 0, i32 2
  store i32 %1083, i32* %1084, align 4
  %1085 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1079, i32 0, i32 0
  %1086 = load i1, i1* %1085, align 1
  %1087 = insertvalue { i1, i32, i32 } undef, i1 %1086, 0
  %1088 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1079, i32 0, i32 2
  %1089 = load i32, i32* %1088, align 4
  %1090 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1079, i32 0, i32 1
  %1091 = load i32, i32* %1090, align 4
  %1092 = insertvalue { i1, i32, i32 } %1087, i32 %1091, 1
  %1093 = insertvalue { i1, i32, i32 } %1092, i32 %1089, 2
  %1094 = call i64 @nish_arena_mark()
  %1095 = call i8* @show({ i1, i32, i32 } %1093)
  %1096 = call i8* @nish_arena_keep(i64 %1094, i8* %1095)
  call void @nish_print(i8* %1096)
  %1097 = load i32, i32* %b.addr, align 4
  %1098 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1099 = load i32, i32* %stride.addr, align 4
  %1100 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1101 = load %struct.nish_array*, %struct.nish_array** %toB.addr, align 8
  %1102 = call i32 @nish_udp_recv_batch(i32 %1097, %struct.nish_array* %1098, i32 %1099, i32 2, %struct.nish_array* %1100, %struct.nish_array* %1101)
  %1103 = call i8* @nish_alloc_struct(i64 12)
  %1104 = bitcast i8* %1103 to %struct.nish_result.i32.i32*
  %1105 = icmp sge i32 %1102, 0
  %1106 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1104, i32 0, i32 0
  store i1 %1105, i1* %1106, align 1
  %1107 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1104, i32 0, i32 1
  store i32 %1102, i32* %1107, align 4
  %1108 = sub i32 0, %1102
  %1109 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1104, i32 0, i32 2
  store i32 %1108, i32* %1109, align 4
  %1110 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1104, i32 0, i32 0
  %1111 = load i1, i1* %1110, align 1
  %1112 = insertvalue { i1, i32, i32 } undef, i1 %1111, 0
  %1113 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1104, i32 0, i32 2
  %1114 = load i32, i32* %1113, align 4
  %1115 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1104, i32 0, i32 1
  %1116 = load i32, i32* %1115, align 4
  %1117 = insertvalue { i1, i32, i32 } %1112, i32 %1116, 1
  %1118 = insertvalue { i1, i32, i32 } %1117, i32 %1114, 2
  %1119 = call i64 @nish_arena_mark()
  %1120 = call i8* @show({ i1, i32, i32 } %1118)
  %1121 = call i8* @nish_arena_keep(i64 %1119, i8* %1120)
  call void @nish_print(i8* %1121)
  %1122 = load i32, i32* %b.addr, align 4
  %1123 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1124 = load i32, i32* %stride.addr, align 4
  %1125 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1126 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1127 = call i32 @nish_udp_recv_batch(i32 %1122, %struct.nish_array* %1123, i32 %1124, i32 2, %struct.nish_array* %1125, %struct.nish_array* %1126)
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
  %1147 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.17 to i8*), i8* %1146)
  %1148 = call i8* @nish_str_concat(i8* %1147, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %1149 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1150 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1149, i64 0, i32 0
  %1151 = load i64, i64* %1150, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1152 = icmp ult i64 0, %1151
  br i1 %1152, label %bounds.ok.6, label %bounds.fail.6

bounds.fail.6:
  call void @nish_panic_index(i64 0, i64 %1151)
  unreachable

bounds.ok.6:
  %1153 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1149, i64 0, i32 2
  %1154 = load i8*, i8** %1153, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1155 = bitcast i8* %1154 to i32*
  %1156 = getelementptr inbounds i32, i32* %1155, i64 0
  %1157 = load i32, i32* %1156, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %1158 = call i8* @nish_str_from_i32(i32 %1157)
  %1159 = call i8* @nish_str_concat(i8* %1148, i8* %1158)
  call void @nish_print(i8* %1159)
  %1160 = call i8* @nish_alloc_struct(i64 24)
  %1161 = bitcast i8* %1160 to %struct.nish_array*
  %1162 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1161, i64 0, i32 0
  store i64 0, i64* %1162, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1163 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1161, i64 0, i32 1
  store i64 0, i64* %1163, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1164 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1161, i64 0, i32 2
  store i8* null, i8** %1164, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1161, %struct.nish_array** %empty.addr, align 8
  %1165 = call i8* @nish_alloc_struct(i64 24)
  %1166 = bitcast i8* %1165 to %struct.nish_array*
  %1167 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1166, i64 0, i32 0
  store i64 0, i64* %1167, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1168 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1166, i64 0, i32 1
  store i64 0, i64* %1168, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1169 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1166, i64 0, i32 2
  store i8* null, i8** %1169, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1166, %struct.nish_array** %none.addr, align 8
  %1170 = load i32, i32* %a.addr, align 4
  %1171 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %1172 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1173 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1174 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %1175 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1176 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1177 = call i32 @nish_udp_send_batch(i32 %1170, %struct.nish_array* %1171, %struct.nish_array* %1172, %struct.nish_array* %1173, %struct.nish_array* %1174, %struct.nish_array* %1175, %struct.nish_array* %1176, i32 0)
  %1178 = call i8* @nish_alloc_struct(i64 12)
  %1179 = bitcast i8* %1178 to %struct.nish_result.i32.i32*
  %1180 = icmp sge i32 %1177, 0
  %1181 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1179, i32 0, i32 0
  store i1 %1180, i1* %1181, align 1
  %1182 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1179, i32 0, i32 1
  store i32 %1177, i32* %1182, align 4
  %1183 = sub i32 0, %1177
  %1184 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1179, i32 0, i32 2
  store i32 %1183, i32* %1184, align 4
  %1185 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1179, i32 0, i32 0
  %1186 = load i1, i1* %1185, align 1
  %1187 = insertvalue { i1, i32, i32 } undef, i1 %1186, 0
  %1188 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1179, i32 0, i32 2
  %1189 = load i32, i32* %1188, align 4
  %1190 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1179, i32 0, i32 1
  %1191 = load i32, i32* %1190, align 4
  %1192 = insertvalue { i1, i32, i32 } %1187, i32 %1191, 1
  %1193 = insertvalue { i1, i32, i32 } %1192, i32 %1189, 2
  %1194 = call i64 @nish_arena_mark()
  %1195 = call i8* @show({ i1, i32, i32 } %1193)
  %1196 = call i8* @nish_arena_keep(i64 %1194, i8* %1195)
  %1197 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.18 to i8*), i8* %1196)
  %1198 = call i8* @nish_str_concat(i8* %1197, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %1199 = load i32, i32* %b.addr, align 4
  %1200 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %1201 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1202 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %1203 = call i32 @nish_udp_recv_batch(i32 %1199, %struct.nish_array* %1200, i32 0, i32 0, %struct.nish_array* %1201, %struct.nish_array* %1202)
  %1204 = call i8* @nish_alloc_struct(i64 12)
  %1205 = bitcast i8* %1204 to %struct.nish_result.i32.i32*
  %1206 = icmp sge i32 %1203, 0
  %1207 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1205, i32 0, i32 0
  store i1 %1206, i1* %1207, align 1
  %1208 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1205, i32 0, i32 1
  store i32 %1203, i32* %1208, align 4
  %1209 = sub i32 0, %1203
  %1210 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1205, i32 0, i32 2
  store i32 %1209, i32* %1210, align 4
  %1211 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1205, i32 0, i32 0
  %1212 = load i1, i1* %1211, align 1
  %1213 = insertvalue { i1, i32, i32 } undef, i1 %1212, 0
  %1214 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1205, i32 0, i32 2
  %1215 = load i32, i32* %1214, align 4
  %1216 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1205, i32 0, i32 1
  %1217 = load i32, i32* %1216, align 4
  %1218 = insertvalue { i1, i32, i32 } %1213, i32 %1217, 1
  %1219 = insertvalue { i1, i32, i32 } %1218, i32 %1215, 2
  %1220 = call i64 @nish_arena_mark()
  %1221 = call i8* @show({ i1, i32, i32 } %1219)
  %1222 = call i8* @nish_arena_keep(i64 %1220, i8* %1221)
  %1223 = call i8* @nish_str_concat(i8* %1198, i8* %1222)
  call void @nish_print(i8* %1223)
  %1224 = call i8* @nish_alloc_struct(i64 24)
  %1225 = bitcast i8* %1224 to %struct.nish_array*
  %1226 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1225, i64 0, i32 0
  store i64 1024, i64* %1226, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1227 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1225, i64 0, i32 1
  store i64 1024, i64* %1227, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1228 = call i8* @nish_alloc_struct(i64 1024)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1228, i8 0, i64 1024, i1 false), !alias.scope !4, !noalias !3
  %1229 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1225, i64 0, i32 2
  store i8* %1228, i8** %1229, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1225, %struct.nish_array** %wide.addr, align 8
  %1230 = call i8* @nish_alloc_struct(i64 24)
  %1231 = bitcast i8* %1230 to %struct.nish_array*
  %1232 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1231, i64 0, i32 0
  store i64 1023, i64* %1232, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1233 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1231, i64 0, i32 1
  store i64 1023, i64* %1233, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1234 = call i8* @nish_alloc_struct(i64 1023)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1234, i8 0, i64 1023, i1 false), !alias.scope !4, !noalias !3
  %1235 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1231, i64 0, i32 2
  store i8* %1234, i8** %1235, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1231, %struct.nish_array** %narrow.addr, align 8
  %1236 = call i8* @nish_alloc_struct(i64 24)
  %1237 = bitcast i8* %1236 to %struct.nish_array*
  %1238 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1237, i64 0, i32 0
  store i64 1024, i64* %1238, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1239 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1237, i64 0, i32 1
  store i64 1024, i64* %1239, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1240 = mul i64 1024, 4
  %1241 = call i8* @nish_alloc_struct(i64 %1240)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1241, i8 0, i64 %1240, i1 false), !alias.scope !4, !noalias !3
  %1242 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1237, i64 0, i32 2
  store i8* %1241, i8** %1242, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1237, %struct.nish_array** %wideLens.addr, align 8
  %1243 = mul nsw i32 1024, 18
  %1244 = sext i32 %1243 to i64
  %1245 = icmp ule i64 %1244, 2147483647
  br i1 %1245, label %len.ok.2, label %len.fail.2

len.fail.2:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.9 to i8*))
  unreachable

len.ok.2:
  %1246 = call i8* @nish_alloc_struct(i64 24)
  %1247 = bitcast i8* %1246 to %struct.nish_array*
  %1248 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1247, i64 0, i32 0
  store i64 %1244, i64* %1248, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1249 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1247, i64 0, i32 1
  store i64 %1244, i64* %1249, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1250 = call i8* @nish_alloc_struct(i64 %1244)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1250, i8 0, i64 %1244, i1 false), !alias.scope !4, !noalias !3
  %1251 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1247, i64 0, i32 2
  store i8* %1250, i8** %1251, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1247, %struct.nish_array** %wideFrom.addr, align 8
  %1252 = load i32, i32* %b.addr, align 4
  %1253 = load %struct.nish_array*, %struct.nish_array** %wide.addr, align 8
  %1254 = load %struct.nish_array*, %struct.nish_array** %wideLens.addr, align 8
  %1255 = load %struct.nish_array*, %struct.nish_array** %wideFrom.addr, align 8
  %1256 = call i32 @nish_udp_recv_batch(i32 %1252, %struct.nish_array* %1253, i32 1, i32 2000, %struct.nish_array* %1254, %struct.nish_array* %1255)
  %1257 = call i8* @nish_alloc_struct(i64 12)
  %1258 = bitcast i8* %1257 to %struct.nish_result.i32.i32*
  %1259 = icmp sge i32 %1256, 0
  %1260 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1258, i32 0, i32 0
  store i1 %1259, i1* %1260, align 1
  %1261 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1258, i32 0, i32 1
  store i32 %1256, i32* %1261, align 4
  %1262 = sub i32 0, %1256
  %1263 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1258, i32 0, i32 2
  store i32 %1262, i32* %1263, align 4
  %1264 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1258, i32 0, i32 0
  %1265 = load i1, i1* %1264, align 1
  %1266 = insertvalue { i1, i32, i32 } undef, i1 %1265, 0
  %1267 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1258, i32 0, i32 2
  %1268 = load i32, i32* %1267, align 4
  %1269 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1258, i32 0, i32 1
  %1270 = load i32, i32* %1269, align 4
  %1271 = insertvalue { i1, i32, i32 } %1266, i32 %1270, 1
  %1272 = insertvalue { i1, i32, i32 } %1271, i32 %1268, 2
  %1273 = call i64 @nish_arena_mark()
  %1274 = call i8* @show({ i1, i32, i32 } %1272)
  %1275 = call i8* @nish_arena_keep(i64 %1273, i8* %1274)
  %1276 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.19 to i8*), i8* %1275)
  %1277 = call i8* @nish_str_concat(i8* %1276, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %1278 = load i32, i32* %b.addr, align 4
  %1279 = load %struct.nish_array*, %struct.nish_array** %narrow.addr, align 8
  %1280 = load %struct.nish_array*, %struct.nish_array** %wideLens.addr, align 8
  %1281 = load %struct.nish_array*, %struct.nish_array** %wideFrom.addr, align 8
  %1282 = call i32 @nish_udp_recv_batch(i32 %1278, %struct.nish_array* %1279, i32 1, i32 2000, %struct.nish_array* %1280, %struct.nish_array* %1281)
  %1283 = call i8* @nish_alloc_struct(i64 12)
  %1284 = bitcast i8* %1283 to %struct.nish_result.i32.i32*
  %1285 = icmp sge i32 %1282, 0
  %1286 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1284, i32 0, i32 0
  store i1 %1285, i1* %1286, align 1
  %1287 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1284, i32 0, i32 1
  store i32 %1282, i32* %1287, align 4
  %1288 = sub i32 0, %1282
  %1289 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1284, i32 0, i32 2
  store i32 %1288, i32* %1289, align 4
  %1290 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1284, i32 0, i32 0
  %1291 = load i1, i1* %1290, align 1
  %1292 = insertvalue { i1, i32, i32 } undef, i1 %1291, 0
  %1293 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1284, i32 0, i32 2
  %1294 = load i32, i32* %1293, align 4
  %1295 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1284, i32 0, i32 1
  %1296 = load i32, i32* %1295, align 4
  %1297 = insertvalue { i1, i32, i32 } %1292, i32 %1296, 1
  %1298 = insertvalue { i1, i32, i32 } %1297, i32 %1294, 2
  %1299 = call i64 @nish_arena_mark()
  %1300 = call i8* @show({ i1, i32, i32 } %1298)
  %1301 = call i8* @nish_arena_keep(i64 %1299, i8* %1300)
  %1302 = call i8* @nish_str_concat(i8* %1277, i8* %1301)
  call void @nish_print(i8* %1302)
  %1303 = call i32 @nish_udp_bind(i8* bitcast ({ i64, [10 x i8] }* @.str.2 to i8*), i32 0, i32 0)
  store i32 %1303, i32* %d.addr, align 4
  %1304 = sext i32 18 to i64
  %1305 = call i8* @nish_alloc_struct(i64 24)
  %1306 = bitcast i8* %1305 to %struct.nish_array*
  %1307 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1306, i64 0, i32 0
  store i64 %1304, i64* %1307, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1308 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1306, i64 0, i32 1
  store i64 %1304, i64* %1308, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1309 = call i8* @nish_alloc_struct(i64 %1304)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1309, i8 0, i64 %1304, i1 false), !alias.scope !4, !noalias !3
  %1310 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1306, i64 0, i32 2
  store i8* %1309, i8** %1310, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1306, %struct.nish_array** %toD.addr, align 8
  %1311 = sext i32 18 to i64
  %1312 = call i8* @nish_alloc_struct(i64 24)
  %1313 = bitcast i8* %1312 to %struct.nish_array*
  %1314 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1313, i64 0, i32 0
  store i64 %1311, i64* %1314, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1315 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1313, i64 0, i32 1
  store i64 %1311, i64* %1315, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1316 = call i8* @nish_alloc_struct(i64 %1311)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1316, i8 0, i64 %1311, i1 false), !alias.scope !4, !noalias !3
  %1317 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1313, i64 0, i32 2
  store i8* %1316, i8** %1317, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1313, %struct.nish_array** %v6.addr, align 8
  %1318 = load %struct.nish_array*, %struct.nish_array** %toD.addr, align 8
  %1319 = load i32, i32* %d.addr, align 4
  %1320 = call i32 @nish_net_local_port(i32 %1319)
  %1321 = call i32 @nish_net_address(%struct.nish_array* %1318, i8* bitcast ({ i64, [10 x i8] }* @.str.2 to i8*), i32 %1320)
  %1322 = load %struct.nish_array*, %struct.nish_array** %v6.addr, align 8
  %1323 = load i32, i32* %d.addr, align 4
  %1324 = call i32 @nish_net_local_port(i32 %1323)
  %1325 = call i32 @nish_net_address(%struct.nish_array* %1322, i8* bitcast ({ i64, [4 x i8] }* @.str.20 to i8*), i32 %1324)
  %1326 = call i8* @nish_alloc_struct(i64 24)
  %1327 = bitcast i8* %1326 to %struct.nish_array*
  %1328 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1327, i64 0, i32 0
  store i64 1100, i64* %1328, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1329 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1327, i64 0, i32 1
  store i64 1100, i64* %1329, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1330 = mul i64 1100, 4
  %1331 = call i8* @nish_alloc_struct(i64 %1330)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1331, i8 0, i64 %1330, i1 false), !alias.scope !4, !noalias !3
  %1332 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1327, i64 0, i32 2
  store i8* %1331, i8** %1332, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1327, %struct.nish_array** %zeros.addr, align 8
  %1333 = call i8* @nish_alloc_struct(i64 24)
  %1334 = bitcast i8* %1333 to %struct.nish_array*
  %1335 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1334, i64 0, i32 0
  store i64 1100, i64* %1335, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1336 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1334, i64 0, i32 1
  store i64 1100, i64* %1336, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1337 = mul i64 1100, 4
  %1338 = call i8* @nish_alloc_struct(i64 %1337)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1338, i8 0, i64 %1337, i1 false), !alias.scope !4, !noalias !3
  %1339 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1334, i64 0, i32 2
  store i8* %1338, i8** %1339, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1334, %struct.nish_array** %ones.addr, align 8
  store i32 0, i32* %i.addr.3, align 4
  %1340 = load %struct.nish_array*, %struct.nish_array** %ones.addr, align 8
  %1341 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1340, i64 0, i32 2
  %1342 = load i8*, i8** %1341, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.3

for.cond.3:
  %1343 = load i32, i32* %i.addr.3, align 4
  %1344 = icmp slt i32 %1343, 1100
  br i1 %1344, label %for.body.3, label %for.end.3

for.body.3:
  %1345 = load i32, i32* %i.addr.3, align 4
  %1346 = sext i32 %1345 to i64
  %1347 = bitcast i8* %1342 to i32*
  %1348 = getelementptr inbounds i32, i32* %1347, i64 %1346
  store i32 1, i32* %1348, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  br label %for.inc.3

for.inc.3:
  %1349 = load i32, i32* %i.addr.3, align 4
  %1350 = add nsw i32 %1349, 1
  store i32 %1350, i32* %i.addr.3, align 4
  br label %for.cond.3

for.end.3:
  %1351 = load i32, i32* %a.addr, align 4
  %1352 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %1353 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1354 = load %struct.nish_array*, %struct.nish_array** %ones.addr, align 8
  %1355 = load %struct.nish_array*, %struct.nish_array** %toD.addr, align 8
  %1356 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1357 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1358 = call i32 @nish_udp_send_batch(i32 %1351, %struct.nish_array* %1352, %struct.nish_array* %1353, %struct.nish_array* %1354, %struct.nish_array* %1355, %struct.nish_array* %1356, %struct.nish_array* %1357, i32 1100)
  %1359 = call i8* @nish_alloc_struct(i64 12)
  %1360 = bitcast i8* %1359 to %struct.nish_result.i32.i32*
  %1361 = icmp sge i32 %1358, 0
  %1362 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1360, i32 0, i32 0
  store i1 %1361, i1* %1362, align 1
  %1363 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1360, i32 0, i32 1
  store i32 %1358, i32* %1363, align 4
  %1364 = sub i32 0, %1358
  %1365 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1360, i32 0, i32 2
  store i32 %1364, i32* %1365, align 4
  %1366 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1360, i32 0, i32 0
  %1367 = load i1, i1* %1366, align 1
  %1368 = insertvalue { i1, i32, i32 } undef, i1 %1367, 0
  %1369 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1360, i32 0, i32 2
  %1370 = load i32, i32* %1369, align 4
  %1371 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1360, i32 0, i32 1
  %1372 = load i32, i32* %1371, align 4
  %1373 = insertvalue { i1, i32, i32 } %1368, i32 %1372, 1
  %1374 = insertvalue { i1, i32, i32 } %1373, i32 %1370, 2
  %1375 = call i64 @nish_arena_mark()
  %1376 = call i8* @show({ i1, i32, i32 } %1374)
  %1377 = call i8* @nish_arena_keep(i64 %1375, i8* %1376)
  %1378 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.21 to i8*), i8* %1377)
  call void @nish_print(i8* %1378)
  %1379 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.19, i64 0, i32 0
  store i64 36, i64* %1379, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1380 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.19, i64 0, i32 1
  store i64 36, i64* %1380, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1381 = bitcast [36 x i8]* %arr.data.19 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %1381, i8 0, i64 36, i1 false), !alias.scope !4, !noalias !3
  %1382 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.19, i64 0, i32 2
  store i8* %1381, i8** %1382, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.19, %struct.nish_array** %mixed.addr, align 8
  %1383 = load %struct.nish_array*, %struct.nish_array** %mixed.addr, align 8
  %1384 = load %struct.nish_array*, %struct.nish_array** %toD.addr, align 8
  %1385 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1384, i64 0, i32 0
  %1386 = load i64, i64* %1385, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1387 = add i64 0, %1386
  %1388 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1383, i64 0, i32 0
  %1389 = load i64, i64* %1388, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1390 = icmp ule i64 0, %1387
  %1391 = icmp ule i64 %1387, %1389
  %1392 = and i1 %1390, %1391
  br i1 %1392, label %set.ok, label %set.fail

set.fail:
  call void @nish_panic_slice(i64 0, i64 %1387, i64 %1389)
  unreachable

set.ok:
  %1393 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1383, i64 0, i32 2
  %1394 = load i8*, i8** %1393, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1395 = bitcast i8* %1394 to i8*
  %1396 = getelementptr inbounds i8, i8* %1395, i64 0
  %1397 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1384, i64 0, i32 2
  %1398 = load i8*, i8** %1397, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1399 = bitcast i8* %1398 to i8*
  %1400 = getelementptr inbounds i8, i8* %1399, i64 0
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %1396, i8* %1400, i64 %1386, i1 false), !alias.scope !4, !noalias !3
  %1401 = load %struct.nish_array*, %struct.nish_array** %mixed.addr, align 8
  %1402 = load %struct.nish_array*, %struct.nish_array** %v6.addr, align 8
  %1403 = sext i32 18 to i64
  %1404 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1402, i64 0, i32 0
  %1405 = load i64, i64* %1404, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1406 = add i64 %1403, %1405
  %1407 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1401, i64 0, i32 0
  %1408 = load i64, i64* %1407, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1409 = icmp ule i64 %1403, %1406
  %1410 = icmp ule i64 %1406, %1408
  %1411 = and i1 %1409, %1410
  br i1 %1411, label %set.ok.1, label %set.fail.1

set.fail.1:
  call void @nish_panic_slice(i64 %1403, i64 %1406, i64 %1408)
  unreachable

set.ok.1:
  %1412 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1401, i64 0, i32 2
  %1413 = load i8*, i8** %1412, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1414 = bitcast i8* %1413 to i8*
  %1415 = getelementptr inbounds i8, i8* %1414, i64 %1403
  %1416 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1402, i64 0, i32 2
  %1417 = load i8*, i8** %1416, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1418 = bitcast i8* %1417 to i8*
  %1419 = getelementptr inbounds i8, i8* %1418, i64 0
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %1415, i8* %1419, i64 %1405, i1 false), !alias.scope !4, !noalias !3
  %1420 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.20, i64 0, i32 0
  store i64 70, i64* %1420, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1421 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.20, i64 0, i32 1
  store i64 70, i64* %1421, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1422 = mul i64 70, 4
  %1423 = bitcast [70 x i32]* %arr.data.20 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %1423, i8 0, i64 %1422, i1 false), !alias.scope !4, !noalias !3
  %1424 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.20, i64 0, i32 2
  store i8* %1423, i8** %1424, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.20, %struct.nish_array** %at.addr, align 8
  %1425 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1426 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1425, i64 0, i32 2
  %1427 = load i8*, i8** %1426, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1428 = bitcast i8* %1427 to i32*
  %1429 = getelementptr inbounds i32, i32* %1428, i64 0
  store i32 18, i32* %1429, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %1430 = load i32, i32* %a.addr, align 4
  %1431 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %1432 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1433 = load %struct.nish_array*, %struct.nish_array** %ones.addr, align 8
  %1434 = load %struct.nish_array*, %struct.nish_array** %mixed.addr, align 8
  %1435 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1436 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1437 = call i32 @nish_udp_send_batch(i32 %1430, %struct.nish_array* %1431, %struct.nish_array* %1432, %struct.nish_array* %1433, %struct.nish_array* %1434, %struct.nish_array* %1435, %struct.nish_array* %1436, i32 70)
  %1438 = call i8* @nish_alloc_struct(i64 12)
  %1439 = bitcast i8* %1438 to %struct.nish_result.i32.i32*
  %1440 = icmp sge i32 %1437, 0
  %1441 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1439, i32 0, i32 0
  store i1 %1440, i1* %1441, align 1
  %1442 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1439, i32 0, i32 1
  store i32 %1437, i32* %1442, align 4
  %1443 = sub i32 0, %1437
  %1444 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1439, i32 0, i32 2
  store i32 %1443, i32* %1444, align 4
  %1445 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1439, i32 0, i32 0
  %1446 = load i1, i1* %1445, align 1
  %1447 = insertvalue { i1, i32, i32 } undef, i1 %1446, 0
  %1448 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1439, i32 0, i32 2
  %1449 = load i32, i32* %1448, align 4
  %1450 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1439, i32 0, i32 1
  %1451 = load i32, i32* %1450, align 4
  %1452 = insertvalue { i1, i32, i32 } %1447, i32 %1451, 1
  %1453 = insertvalue { i1, i32, i32 } %1452, i32 %1449, 2
  %1454 = call i64 @nish_arena_mark()
  %1455 = call i8* @show({ i1, i32, i32 } %1453)
  %1456 = call i8* @nish_arena_keep(i64 %1454, i8* %1455)
  %1457 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.22 to i8*), i8* %1456)
  call void @nish_print(i8* %1457)
  %1458 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1459 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1458, i64 0, i32 0
  %1460 = load i64, i64* %1459, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1461 = icmp ult i64 0, %1460
  br i1 %1461, label %bounds.ok.7, label %bounds.fail.7

bounds.fail.7:
  call void @nish_panic_index(i64 0, i64 %1460)
  unreachable

bounds.ok.7:
  %1462 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1458, i64 0, i32 2
  %1463 = load i8*, i8** %1462, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1464 = bitcast i8* %1463 to i32*
  %1465 = getelementptr inbounds i32, i32* %1464, i64 0
  store i32 0, i32* %1465, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %1466 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1467 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1466, i64 0, i32 0
  %1468 = load i64, i64* %1467, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1469 = icmp ult i64 64, %1468
  br i1 %1469, label %bounds.ok.8, label %bounds.fail.8

bounds.fail.8:
  call void @nish_panic_index(i64 64, i64 %1468)
  unreachable

bounds.ok.8:
  %1470 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1466, i64 0, i32 2
  %1471 = load i8*, i8** %1470, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1472 = bitcast i8* %1471 to i32*
  %1473 = getelementptr inbounds i32, i32* %1472, i64 64
  store i32 18, i32* %1473, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %1474 = load i32, i32* %a.addr, align 4
  %1475 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %1476 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1477 = load %struct.nish_array*, %struct.nish_array** %ones.addr, align 8
  %1478 = load %struct.nish_array*, %struct.nish_array** %mixed.addr, align 8
  %1479 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1480 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1481 = call i32 @nish_udp_send_batch(i32 %1474, %struct.nish_array* %1475, %struct.nish_array* %1476, %struct.nish_array* %1477, %struct.nish_array* %1478, %struct.nish_array* %1479, %struct.nish_array* %1480, i32 70)
  %1482 = call i8* @nish_alloc_struct(i64 12)
  %1483 = bitcast i8* %1482 to %struct.nish_result.i32.i32*
  %1484 = icmp sge i32 %1481, 0
  %1485 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1483, i32 0, i32 0
  store i1 %1484, i1* %1485, align 1
  %1486 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1483, i32 0, i32 1
  store i32 %1481, i32* %1486, align 4
  %1487 = sub i32 0, %1481
  %1488 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1483, i32 0, i32 2
  store i32 %1487, i32* %1488, align 4
  %1489 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1483, i32 0, i32 0
  %1490 = load i1, i1* %1489, align 1
  %1491 = insertvalue { i1, i32, i32 } undef, i1 %1490, 0
  %1492 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1483, i32 0, i32 2
  %1493 = load i32, i32* %1492, align 4
  %1494 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1483, i32 0, i32 1
  %1495 = load i32, i32* %1494, align 4
  %1496 = insertvalue { i1, i32, i32 } %1491, i32 %1495, 1
  %1497 = insertvalue { i1, i32, i32 } %1496, i32 %1493, 2
  %1498 = call i64 @nish_arena_mark()
  %1499 = call i8* @show({ i1, i32, i32 } %1497)
  %1500 = call i8* @nish_arena_keep(i64 %1498, i8* %1499)
  %1501 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.23 to i8*), i8* %1500)
  call void @nish_print(i8* %1501)
  %1502 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1503 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1502, i64 0, i32 0
  %1504 = load i64, i64* %1503, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1505 = icmp ult i64 64, %1504
  br i1 %1505, label %bounds.ok.9, label %bounds.fail.9

bounds.fail.9:
  call void @nish_panic_index(i64 64, i64 %1504)
  unreachable

bounds.ok.9:
  %1506 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1502, i64 0, i32 2
  %1507 = load i8*, i8** %1506, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1508 = bitcast i8* %1507 to i32*
  %1509 = getelementptr inbounds i32, i32* %1508, i64 64
  store i32 0, i32* %1509, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %1510 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1511 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1510, i64 0, i32 0
  %1512 = load i64, i64* %1511, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1513 = icmp ult i64 66, %1512
  br i1 %1513, label %bounds.ok.10, label %bounds.fail.10

bounds.fail.10:
  call void @nish_panic_index(i64 66, i64 %1512)
  unreachable

bounds.ok.10:
  %1514 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1510, i64 0, i32 2
  %1515 = load i8*, i8** %1514, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1516 = bitcast i8* %1515 to i32*
  %1517 = getelementptr inbounds i32, i32* %1516, i64 66
  store i32 18, i32* %1517, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %1518 = load i32, i32* %a.addr, align 4
  %1519 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %1520 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1521 = load %struct.nish_array*, %struct.nish_array** %ones.addr, align 8
  %1522 = load %struct.nish_array*, %struct.nish_array** %mixed.addr, align 8
  %1523 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1524 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1525 = call i32 @nish_udp_send_batch(i32 %1518, %struct.nish_array* %1519, %struct.nish_array* %1520, %struct.nish_array* %1521, %struct.nish_array* %1522, %struct.nish_array* %1523, %struct.nish_array* %1524, i32 70)
  %1526 = call i8* @nish_alloc_struct(i64 12)
  %1527 = bitcast i8* %1526 to %struct.nish_result.i32.i32*
  %1528 = icmp sge i32 %1525, 0
  %1529 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1527, i32 0, i32 0
  store i1 %1528, i1* %1529, align 1
  %1530 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1527, i32 0, i32 1
  store i32 %1525, i32* %1530, align 4
  %1531 = sub i32 0, %1525
  %1532 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1527, i32 0, i32 2
  store i32 %1531, i32* %1532, align 4
  %1533 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1527, i32 0, i32 0
  %1534 = load i1, i1* %1533, align 1
  %1535 = insertvalue { i1, i32, i32 } undef, i1 %1534, 0
  %1536 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1527, i32 0, i32 2
  %1537 = load i32, i32* %1536, align 4
  %1538 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1527, i32 0, i32 1
  %1539 = load i32, i32* %1538, align 4
  %1540 = insertvalue { i1, i32, i32 } %1535, i32 %1539, 1
  %1541 = insertvalue { i1, i32, i32 } %1540, i32 %1537, 2
  %1542 = call i64 @nish_arena_mark()
  %1543 = call i8* @show({ i1, i32, i32 } %1541)
  %1544 = call i8* @nish_arena_keep(i64 %1542, i8* %1543)
  %1545 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.24 to i8*), i8* %1544)
  call void @nish_print(i8* %1545)
  %1546 = load i32, i32* %a.addr, align 4
  %1547 = call i32 @nish_net_close(i32 %1546)
  %1548 = load i32, i32* %b.addr, align 4
  %1549 = call i32 @nish_net_close(i32 %1548)
  %1550 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1547, i32 %1549)
  %1551 = extractvalue { i32, i1 } %1550, 0
  %1552 = extractvalue { i32, i1 } %1550, 1
  br i1 %1552, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %1553 = load i32, i32* %c.addr, align 4
  %1554 = call i32 @nish_net_close(i32 %1553)
  %1555 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1551, i32 %1554)
  %1556 = extractvalue { i32, i1 } %1555, 0
  %1557 = extractvalue { i32, i1 } %1555, 1
  br i1 %1557, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %1558 = load i32, i32* %d.addr, align 4
  %1559 = call i32 @nish_net_close(i32 %1558)
  %1560 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1556, i32 %1559)
  %1561 = extractvalue { i32, i1 } %1560, 0
  %1562 = extractvalue { i32, i1 } %1560, 1
  br i1 %1562, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  %1563 = call i8* @nish_str_from_i32(i32 %1561)
  call void @nish_print(i8* %1563)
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
