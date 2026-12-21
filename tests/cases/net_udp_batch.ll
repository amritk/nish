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
  %194 = bitcast [200 x i8]* %arr.data.6 to i8*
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
  %287 = bitcast i8* %250 to i8*
  %288 = getelementptr inbounds i8, i8* %287, i64 %286
  %289 = load i8, i8* %288, align 1, !alias.scope !4, !noalias !3, !tbaa !20, !range !21
  %290 = trunc i8 %289 to i1
  %291 = xor i1 %290, true
  br label %land.end.5

land.end.5:
  %292 = phi i1 [ false, %land.end.6 ], [ %291, %land.rhs.5 ]
  br i1 %292, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %293 = load i32, i32* %k.addr, align 4
  %294 = sext i32 %293 to i64
  %295 = bitcast i8* %240 to i32*
  %296 = getelementptr inbounds i32, i32* %295, i64 %294
  %297 = load i32, i32* %296, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %298 = load i32, i32* %i.addr.2, align 4
  %299 = srem i32 %298, 9
  %300 = add nsw i32 %299, 1
  %301 = icmp eq i32 %297, %300
  br label %land.end.4

land.end.4:
  %302 = phi i1 [ false, %land.end.5 ], [ %301, %land.rhs.4 ]
  br i1 %302, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %303 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %304 = load i32, i32* %k.addr, align 4
  %305 = mul nsw i32 %304, 18
  %306 = call i32 @portOf(%struct.nish_array* %303, i32 %305)
  %307 = load i32, i32* %sender.addr, align 4
  %308 = icmp eq i32 %306, %307
  br label %land.end.3

land.end.3:
  %309 = phi i1 [ false, %land.end.4 ], [ %308, %land.rhs.3 ]
  store i1 %309, i1* %intact.addr, align 1
  %310 = load i32, i32* %i.addr.2, align 4
  %311 = trunc i64 %248 to i32
  %312 = icmp slt i32 %310, %311
  br i1 %312, label %if.then.1, label %if.end.1

if.then.1:
  %313 = load i32, i32* %i.addr.2, align 4
  %314 = sext i32 %313 to i64
  %315 = bitcast i8* %250 to i8*
  %316 = getelementptr inbounds i8, i8* %315, i64 %314
  %317 = zext i1 true to i8
  store i8 %317, i8* %316, align 1, !alias.scope !4, !noalias !3, !tbaa !20
  br label %if.end.1

if.end.1:
  br label %for.inc.2

for.inc.2:
  %318 = load i32, i32* %k.addr, align 4
  %319 = add nsw i32 %318, 1
  store i32 %319, i32* %k.addr, align 4
  br label %for.cond.2

for.end.2:
  %320 = load i32, i32* %total.addr, align 4
  %321 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %322 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %321, i32 0, i32 1
  %323 = load i32, i32* %322, align 4
  %324 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %320, i32 %323)
  %325 = extractvalue { i32, i1 } %324, 0
  %326 = extractvalue { i32, i1 } %324, 1
  br i1 %326, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %325, i32* %total.addr, align 4
  br label %if.end

if.else:
  %327 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %328 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %327, i32 0, i32 2
  %329 = load i32, i32* %328, align 4
  %330 = icmp eq i32 %329, 11
  store i1 %330, i1* %intact.addr, align 1
  br label %if.end

if.end:
  br label %while.cond

while.end:
  %331 = load i32, i32* %total.addr, align 4
  %332 = icmp eq i32 %331, 200
  br i1 %332, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %333 = load i1, i1* %intact.addr, align 1
  br label %land.end.7

land.end.7:
  %334 = phi i1 [ false, %while.end ], [ %333, %land.rhs.7 ]
  %335 = select i1 %334, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*)
  %336 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.10 to i8*), i8* %335)
  %337 = call i8* @nish_str_concat(i8* %336, i8* bitcast ({ i64, [14 x i8] }* @.str.13 to i8*))
  %338 = load i32, i32* %calls.addr, align 4
  %339 = icmp eq i32 %338, 1
  %340 = select i1 %339, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*)
  %341 = call i8* @nish_str_concat(i8* %337, i8* %340)
  call void @nish_print(i8* %341)
  %342 = load i32, i32* %b.addr, align 4
  %343 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %344 = load i32, i32* %stride.addr, align 4
  %345 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %346 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %347 = call i32 @nish_udp_recv_batch(i32 %342, %struct.nish_array* %343, i32 %344, i32 200, %struct.nish_array* %345, %struct.nish_array* %346)
  %348 = call i8* @nish_alloc_struct(i64 12)
  %349 = bitcast i8* %348 to %struct.nish_result.i32.i32*
  %350 = icmp sge i32 %347, 0
  %351 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %349, i32 0, i32 0
  store i1 %350, i1* %351, align 1
  %352 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %349, i32 0, i32 1
  store i32 %347, i32* %352, align 4
  %353 = sub i32 0, %347
  %354 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %349, i32 0, i32 2
  store i32 %353, i32* %354, align 4
  %355 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %349, i32 0, i32 0
  %356 = load i1, i1* %355, align 1
  %357 = insertvalue { i1, i32, i32 } undef, i1 %356, 0
  %358 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %349, i32 0, i32 2
  %359 = load i32, i32* %358, align 4
  %360 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %349, i32 0, i32 1
  %361 = load i32, i32* %360, align 4
  %362 = insertvalue { i1, i32, i32 } %357, i32 %361, 1
  %363 = insertvalue { i1, i32, i32 } %362, i32 %359, 2
  %364 = call i64 @nish_arena_mark()
  %365 = call i8* @show({ i1, i32, i32 } %363)
  %366 = call i8* @nish_arena_keep(i64 %364, i8* %365)
  %367 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*), i8* %366)
  call void @nish_print(i8* %367)
  %368 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 10, i64* %368, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %369 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 10, i64* %369, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %370 = bitcast [10 x i8]* %arr.data.7 to i8*
  %371 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %370, i8** %371, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %372 = bitcast i8* %370 to i8*
  %373 = getelementptr inbounds i8, i8* %372, i64 0
  store i8 9, i8* %373, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %374 = getelementptr inbounds i8, i8* %372, i64 1
  store i8 8, i8* %374, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %375 = getelementptr inbounds i8, i8* %372, i64 2
  store i8 7, i8* %375, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %376 = getelementptr inbounds i8, i8* %372, i64 3
  store i8 6, i8* %376, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %377 = getelementptr inbounds i8, i8* %372, i64 4
  store i8 5, i8* %377, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %378 = getelementptr inbounds i8, i8* %372, i64 5
  store i8 4, i8* %378, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %379 = getelementptr inbounds i8, i8* %372, i64 6
  store i8 3, i8* %379, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %380 = getelementptr inbounds i8, i8* %372, i64 7
  store i8 2, i8* %380, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %381 = getelementptr inbounds i8, i8* %372, i64 8
  store i8 1, i8* %381, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %382 = getelementptr inbounds i8, i8* %372, i64 9
  store i8 0, i8* %382, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  store %struct.nish_array* %arr.hdr.7, %struct.nish_array** %ten.addr, align 8
  %383 = load i32, i32* %a.addr, align 4
  %384 = load %struct.nish_array*, %struct.nish_array** %ten.addr, align 8
  %385 = load %struct.nish_array*, %struct.nish_array** %toB.addr, align 8
  %386 = call i32 @nish_udp_send_to(i32 %383, %struct.nish_array* %384, i64 0, i64 10, %struct.nish_array* %385, i32 0, i32 0)
  %387 = load i32, i32* %b.addr, align 4
  %388 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %389 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %390 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %391 = call i32 @nish_udp_recv_batch(i32 %387, %struct.nish_array* %388, i32 4, i32 1, %struct.nish_array* %389, %struct.nish_array* %390)
  %392 = call i8* @nish_alloc_struct(i64 12)
  %393 = bitcast i8* %392 to %struct.nish_result.i32.i32*
  %394 = icmp sge i32 %391, 0
  %395 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %393, i32 0, i32 0
  store i1 %394, i1* %395, align 1
  %396 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %393, i32 0, i32 1
  store i32 %391, i32* %396, align 4
  %397 = sub i32 0, %391
  %398 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %393, i32 0, i32 2
  store i32 %397, i32* %398, align 4
  store %struct.nish_result.i32.i32* %393, %struct.nish_result.i32.i32** %cut.addr, align 8
  br label %while.cond.1

while.cond.1:
  %399 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %cut.addr, align 8
  %400 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %399, i32 0, i32 0
  %401 = load i1, i1* %400, align 1
  %402 = xor i1 %401, true
  %403 = call i1 @llvm.expect.i1(i1 %402, i1 false)
  br i1 %403, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %404 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %cut.addr, align 8
  %405 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %404, i32 0, i32 2
  %406 = load i32, i32* %405, align 4
  %407 = icmp eq i32 %406, 11
  br label %land.end.8

land.end.8:
  %408 = phi i1 [ false, %while.cond.1 ], [ %407, %land.rhs.8 ]
  br i1 %408, label %while.body.1, label %while.end.1

while.body.1:
  %409 = load i32, i32* %b.addr, align 4
  %410 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %411 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %412 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %413 = call i32 @nish_udp_recv_batch(i32 %409, %struct.nish_array* %410, i32 4, i32 1, %struct.nish_array* %411, %struct.nish_array* %412)
  %414 = call i8* @nish_alloc_struct(i64 12)
  %415 = bitcast i8* %414 to %struct.nish_result.i32.i32*
  %416 = icmp sge i32 %413, 0
  %417 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %415, i32 0, i32 0
  store i1 %416, i1* %417, align 1
  %418 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %415, i32 0, i32 1
  store i32 %413, i32* %418, align 4
  %419 = sub i32 0, %413
  %420 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %415, i32 0, i32 2
  store i32 %419, i32* %420, align 4
  store %struct.nish_result.i32.i32* %415, %struct.nish_result.i32.i32** %cut.addr, align 8
  br label %while.cond.1

while.end.1:
  %421 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %cut.addr, align 8
  %422 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %421, i32 0, i32 0
  %423 = load i1, i1* %422, align 1
  %424 = insertvalue { i1, i32, i32 } undef, i1 %423, 0
  %425 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %421, i32 0, i32 2
  %426 = load i32, i32* %425, align 4
  %427 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %421, i32 0, i32 1
  %428 = load i32, i32* %427, align 4
  %429 = insertvalue { i1, i32, i32 } %424, i32 %428, 1
  %430 = insertvalue { i1, i32, i32 } %429, i32 %426, 2
  %431 = call i64 @nish_arena_mark()
  %432 = call i8* @show({ i1, i32, i32 } %430)
  %433 = call i8* @nish_arena_keep(i64 %431, i8* %432)
  %434 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.15 to i8*), i8* %433)
  %435 = call i8* @nish_str_concat(i8* %434, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %436 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %437 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %436, i64 0, i32 0
  %438 = load i64, i64* %437, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %439 = icmp ult i64 0, %438
  br i1 %439, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 0, i64 %438)
  unreachable

bounds.ok.2:
  %440 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %436, i64 0, i32 2
  %441 = load i8*, i8** %440, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %442 = bitcast i8* %441 to i32*
  %443 = getelementptr inbounds i32, i32* %442, i64 0
  %444 = load i32, i32* %443, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %445 = call i8* @nish_str_from_i32(i32 %444)
  %446 = call i8* @nish_str_concat(i8* %435, i8* %445)
  %447 = call i8* @nish_str_concat(i8* %446, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %448 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %449 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %448, i64 0, i32 0
  %450 = load i64, i64* %449, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %451 = icmp ult i64 0, %450
  br i1 %451, label %bounds.ok.3, label %bounds.fail.3

bounds.fail.3:
  call void @nish_panic_index(i64 0, i64 %450)
  unreachable

bounds.ok.3:
  %452 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %448, i64 0, i32 2
  %453 = load i8*, i8** %452, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %454 = bitcast i8* %453 to i8*
  %455 = getelementptr inbounds i8, i8* %454, i64 0
  %456 = load i8, i8* %455, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %457 = zext i8 %456 to i64
  %458 = call i8* @nish_str_from_u64(i64 %457)
  %459 = call i8* @nish_str_concat(i8* %447, i8* %458)
  %460 = call i8* @nish_str_concat(i8* %459, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %461 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %462 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %461, i64 0, i32 0
  %463 = load i64, i64* %462, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %464 = icmp ult i64 3, %463
  br i1 %464, label %bounds.ok.4, label %bounds.fail.4

bounds.fail.4:
  call void @nish_panic_index(i64 3, i64 %463)
  unreachable

bounds.ok.4:
  %465 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %461, i64 0, i32 2
  %466 = load i8*, i8** %465, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %467 = bitcast i8* %466 to i8*
  %468 = getelementptr inbounds i8, i8* %467, i64 3
  %469 = load i8, i8* %468, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %470 = zext i8 %469 to i64
  %471 = call i8* @nish_str_from_u64(i64 %470)
  %472 = call i8* @nish_str_concat(i8* %460, i8* %471)
  %473 = call i8* @nish_str_concat(i8* %472, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %474 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %475 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %474, i64 0, i32 0
  %476 = load i64, i64* %475, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %477 = icmp ult i64 4, %476
  br i1 %477, label %bounds.ok.5, label %bounds.fail.5

bounds.fail.5:
  call void @nish_panic_index(i64 4, i64 %476)
  unreachable

bounds.ok.5:
  %478 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %474, i64 0, i32 2
  %479 = load i8*, i8** %478, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %480 = bitcast i8* %479 to i8*
  %481 = getelementptr inbounds i8, i8* %480, i64 4
  %482 = load i8, i8* %481, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %483 = zext i8 %482 to i64
  %484 = call i8* @nish_str_from_u64(i64 %483)
  %485 = call i8* @nish_str_concat(i8* %473, i8* %484)
  call void @nish_print(i8* %485)
  %486 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 2, i64* %486, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %487 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 2, i64* %487, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %488 = bitcast [2 x i32]* %arr.data.8 to i8*
  %489 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %488, i8** %489, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %490 = bitcast i8* %488 to i32*
  %491 = getelementptr inbounds i32, i32* %490, i64 0
  store i32 0, i32* %491, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %492 = getelementptr inbounds i32, i32* %490, i64 1
  store i32 3, i32* %492, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.8, %struct.nish_array** %two.addr, align 8
  %493 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 2, i64* %493, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %494 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 2, i64* %494, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %495 = bitcast [2 x i32]* %arr.data.9 to i8*
  %496 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %495, i8** %496, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %497 = bitcast i8* %495 to i32*
  %498 = getelementptr inbounds i32, i32* %497, i64 0
  store i32 3, i32* %498, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %499 = getelementptr inbounds i32, i32* %497, i64 1
  store i32 3, i32* %499, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.9, %struct.nish_array** %twoLens.addr, align 8
  %500 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 0
  store i64 2, i64* %500, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %501 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 1
  store i64 2, i64* %501, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %502 = bitcast [2 x i32]* %arr.data.10 to i8*
  %503 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 2
  store i8* %502, i8** %503, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %504 = bitcast i8* %502 to i32*
  %505 = getelementptr inbounds i32, i32* %504, i64 0
  store i32 0, i32* %505, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %506 = getelementptr inbounds i32, i32* %504, i64 1
  store i32 18, i32* %506, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.10, %struct.nish_array** %twoTo.addr, align 8
  %507 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 0
  store i64 2, i64* %507, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %508 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 1
  store i64 2, i64* %508, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %509 = bitcast [2 x i32]* %arr.data.11 to i8*
  %510 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 2
  store i8* %509, i8** %510, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %511 = bitcast i8* %509 to i32*
  %512 = getelementptr inbounds i32, i32* %511, i64 0
  store i32 0, i32* %512, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %513 = getelementptr inbounds i32, i32* %511, i64 1
  store i32 0, i32* %513, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.11, %struct.nish_array** %twoSegs.addr, align 8
  %514 = call i8* @nish_alloc_struct(i64 24)
  %515 = bitcast i8* %514 to %struct.nish_array*
  %516 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %515, i64 0, i32 0
  store i64 1, i64* %516, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %517 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %515, i64 0, i32 1
  store i64 1, i64* %517, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %518 = call i8* @nish_alloc_struct(i64 4)
  %519 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %515, i64 0, i32 2
  store i8* %518, i8** %519, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %520 = bitcast i8* %518 to i32*
  %521 = getelementptr inbounds i32, i32* %520, i64 0
  store i32 0, i32* %521, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %515, %struct.nish_array** %short.addr, align 8
  %522 = load i32, i32* %a.addr, align 4
  %523 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %524 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %525 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %526 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %527 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %528 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %529 = call i32 @nish_udp_send_batch(i32 %522, %struct.nish_array* %523, %struct.nish_array* %524, %struct.nish_array* %525, %struct.nish_array* %526, %struct.nish_array* %527, %struct.nish_array* %528, i32 -1)
  %530 = call i8* @nish_alloc_struct(i64 12)
  %531 = bitcast i8* %530 to %struct.nish_result.i32.i32*
  %532 = icmp sge i32 %529, 0
  %533 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %531, i32 0, i32 0
  store i1 %532, i1* %533, align 1
  %534 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %531, i32 0, i32 1
  store i32 %529, i32* %534, align 4
  %535 = sub i32 0, %529
  %536 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %531, i32 0, i32 2
  store i32 %535, i32* %536, align 4
  %537 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %531, i32 0, i32 0
  %538 = load i1, i1* %537, align 1
  %539 = insertvalue { i1, i32, i32 } undef, i1 %538, 0
  %540 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %531, i32 0, i32 2
  %541 = load i32, i32* %540, align 4
  %542 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %531, i32 0, i32 1
  %543 = load i32, i32* %542, align 4
  %544 = insertvalue { i1, i32, i32 } %539, i32 %543, 1
  %545 = insertvalue { i1, i32, i32 } %544, i32 %541, 2
  %546 = call i64 @nish_arena_mark()
  %547 = call i8* @show({ i1, i32, i32 } %545)
  %548 = call i8* @nish_arena_keep(i64 %546, i8* %547)
  call void @nish_print(i8* %548)
  %549 = load i32, i32* %a.addr, align 4
  %550 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %551 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %552 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %553 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %554 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %555 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %556 = call i32 @nish_udp_send_batch(i32 %549, %struct.nish_array* %550, %struct.nish_array* %551, %struct.nish_array* %552, %struct.nish_array* %553, %struct.nish_array* %554, %struct.nish_array* %555, i32 2)
  %557 = call i8* @nish_alloc_struct(i64 12)
  %558 = bitcast i8* %557 to %struct.nish_result.i32.i32*
  %559 = icmp sge i32 %556, 0
  %560 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %558, i32 0, i32 0
  store i1 %559, i1* %560, align 1
  %561 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %558, i32 0, i32 1
  store i32 %556, i32* %561, align 4
  %562 = sub i32 0, %556
  %563 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %558, i32 0, i32 2
  store i32 %562, i32* %563, align 4
  %564 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %558, i32 0, i32 0
  %565 = load i1, i1* %564, align 1
  %566 = insertvalue { i1, i32, i32 } undef, i1 %565, 0
  %567 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %558, i32 0, i32 2
  %568 = load i32, i32* %567, align 4
  %569 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %558, i32 0, i32 1
  %570 = load i32, i32* %569, align 4
  %571 = insertvalue { i1, i32, i32 } %566, i32 %570, 1
  %572 = insertvalue { i1, i32, i32 } %571, i32 %568, 2
  %573 = call i64 @nish_arena_mark()
  %574 = call i8* @show({ i1, i32, i32 } %572)
  %575 = call i8* @nish_arena_keep(i64 %573, i8* %574)
  call void @nish_print(i8* %575)
  %576 = load i32, i32* %a.addr, align 4
  %577 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %578 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %579 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %580 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %581 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %582 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %583 = call i32 @nish_udp_send_batch(i32 %576, %struct.nish_array* %577, %struct.nish_array* %578, %struct.nish_array* %579, %struct.nish_array* %580, %struct.nish_array* %581, %struct.nish_array* %582, i32 2)
  %584 = call i8* @nish_alloc_struct(i64 12)
  %585 = bitcast i8* %584 to %struct.nish_result.i32.i32*
  %586 = icmp sge i32 %583, 0
  %587 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %585, i32 0, i32 0
  store i1 %586, i1* %587, align 1
  %588 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %585, i32 0, i32 1
  store i32 %583, i32* %588, align 4
  %589 = sub i32 0, %583
  %590 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %585, i32 0, i32 2
  store i32 %589, i32* %590, align 4
  %591 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %585, i32 0, i32 0
  %592 = load i1, i1* %591, align 1
  %593 = insertvalue { i1, i32, i32 } undef, i1 %592, 0
  %594 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %585, i32 0, i32 2
  %595 = load i32, i32* %594, align 4
  %596 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %585, i32 0, i32 1
  %597 = load i32, i32* %596, align 4
  %598 = insertvalue { i1, i32, i32 } %593, i32 %597, 1
  %599 = insertvalue { i1, i32, i32 } %598, i32 %595, 2
  %600 = call i64 @nish_arena_mark()
  %601 = call i8* @show({ i1, i32, i32 } %599)
  %602 = call i8* @nish_arena_keep(i64 %600, i8* %601)
  call void @nish_print(i8* %602)
  %603 = load i32, i32* %a.addr, align 4
  %604 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %605 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %606 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %607 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %608 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %609 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %610 = call i32 @nish_udp_send_batch(i32 %603, %struct.nish_array* %604, %struct.nish_array* %605, %struct.nish_array* %606, %struct.nish_array* %607, %struct.nish_array* %608, %struct.nish_array* %609, i32 2)
  %611 = call i8* @nish_alloc_struct(i64 12)
  %612 = bitcast i8* %611 to %struct.nish_result.i32.i32*
  %613 = icmp sge i32 %610, 0
  %614 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %612, i32 0, i32 0
  store i1 %613, i1* %614, align 1
  %615 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %612, i32 0, i32 1
  store i32 %610, i32* %615, align 4
  %616 = sub i32 0, %610
  %617 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %612, i32 0, i32 2
  store i32 %616, i32* %617, align 4
  %618 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %612, i32 0, i32 0
  %619 = load i1, i1* %618, align 1
  %620 = insertvalue { i1, i32, i32 } undef, i1 %619, 0
  %621 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %612, i32 0, i32 2
  %622 = load i32, i32* %621, align 4
  %623 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %612, i32 0, i32 1
  %624 = load i32, i32* %623, align 4
  %625 = insertvalue { i1, i32, i32 } %620, i32 %624, 1
  %626 = insertvalue { i1, i32, i32 } %625, i32 %622, 2
  %627 = call i64 @nish_arena_mark()
  %628 = call i8* @show({ i1, i32, i32 } %626)
  %629 = call i8* @nish_arena_keep(i64 %627, i8* %628)
  call void @nish_print(i8* %629)
  %630 = load i32, i32* %a.addr, align 4
  %631 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %632 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %633 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %634 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %635 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %636 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %637 = call i32 @nish_udp_send_batch(i32 %630, %struct.nish_array* %631, %struct.nish_array* %632, %struct.nish_array* %633, %struct.nish_array* %634, %struct.nish_array* %635, %struct.nish_array* %636, i32 2)
  %638 = call i8* @nish_alloc_struct(i64 12)
  %639 = bitcast i8* %638 to %struct.nish_result.i32.i32*
  %640 = icmp sge i32 %637, 0
  %641 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %639, i32 0, i32 0
  store i1 %640, i1* %641, align 1
  %642 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %639, i32 0, i32 1
  store i32 %637, i32* %642, align 4
  %643 = sub i32 0, %637
  %644 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %639, i32 0, i32 2
  store i32 %643, i32* %644, align 4
  %645 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %639, i32 0, i32 0
  %646 = load i1, i1* %645, align 1
  %647 = insertvalue { i1, i32, i32 } undef, i1 %646, 0
  %648 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %639, i32 0, i32 2
  %649 = load i32, i32* %648, align 4
  %650 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %639, i32 0, i32 1
  %651 = load i32, i32* %650, align 4
  %652 = insertvalue { i1, i32, i32 } %647, i32 %651, 1
  %653 = insertvalue { i1, i32, i32 } %652, i32 %649, 2
  %654 = call i64 @nish_arena_mark()
  %655 = call i8* @show({ i1, i32, i32 } %653)
  %656 = call i8* @nish_arena_keep(i64 %654, i8* %655)
  call void @nish_print(i8* %656)
  %657 = load i32, i32* %a.addr, align 4
  %658 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %659 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 0
  store i64 2, i64* %659, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %660 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 1
  store i64 2, i64* %660, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %661 = bitcast [2 x i32]* %arr.data.12 to i8*
  %662 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 2
  store i8* %661, i8** %662, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %663 = bitcast i8* %661 to i32*
  %664 = getelementptr inbounds i32, i32* %663, i64 0
  store i32 0, i32* %664, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %665 = getelementptr inbounds i32, i32* %663, i64 1
  store i32 -1, i32* %665, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %666 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %667 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %668 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %669 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %670 = call i32 @nish_udp_send_batch(i32 %657, %struct.nish_array* %658, %struct.nish_array* %arr.hdr.12, %struct.nish_array* %666, %struct.nish_array* %667, %struct.nish_array* %668, %struct.nish_array* %669, i32 2)
  %671 = call i8* @nish_alloc_struct(i64 12)
  %672 = bitcast i8* %671 to %struct.nish_result.i32.i32*
  %673 = icmp sge i32 %670, 0
  %674 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %672, i32 0, i32 0
  store i1 %673, i1* %674, align 1
  %675 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %672, i32 0, i32 1
  store i32 %670, i32* %675, align 4
  %676 = sub i32 0, %670
  %677 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %672, i32 0, i32 2
  store i32 %676, i32* %677, align 4
  %678 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %672, i32 0, i32 0
  %679 = load i1, i1* %678, align 1
  %680 = insertvalue { i1, i32, i32 } undef, i1 %679, 0
  %681 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %672, i32 0, i32 2
  %682 = load i32, i32* %681, align 4
  %683 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %672, i32 0, i32 1
  %684 = load i32, i32* %683, align 4
  %685 = insertvalue { i1, i32, i32 } %680, i32 %684, 1
  %686 = insertvalue { i1, i32, i32 } %685, i32 %682, 2
  %687 = call i64 @nish_arena_mark()
  %688 = call i8* @show({ i1, i32, i32 } %686)
  %689 = call i8* @nish_arena_keep(i64 %687, i8* %688)
  call void @nish_print(i8* %689)
  %690 = load i32, i32* %a.addr, align 4
  %691 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %692 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %693 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 0
  store i64 2, i64* %693, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %694 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 1
  store i64 2, i64* %694, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %695 = bitcast [2 x i32]* %arr.data.13 to i8*
  %696 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 2
  store i8* %695, i8** %696, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %697 = bitcast i8* %695 to i32*
  %698 = getelementptr inbounds i32, i32* %697, i64 0
  store i32 3, i32* %698, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %699 = getelementptr inbounds i32, i32* %697, i64 1
  store i32 -1, i32* %699, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %700 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %701 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %702 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %703 = call i32 @nish_udp_send_batch(i32 %690, %struct.nish_array* %691, %struct.nish_array* %692, %struct.nish_array* %arr.hdr.13, %struct.nish_array* %700, %struct.nish_array* %701, %struct.nish_array* %702, i32 2)
  %704 = call i8* @nish_alloc_struct(i64 12)
  %705 = bitcast i8* %704 to %struct.nish_result.i32.i32*
  %706 = icmp sge i32 %703, 0
  %707 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %705, i32 0, i32 0
  store i1 %706, i1* %707, align 1
  %708 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %705, i32 0, i32 1
  store i32 %703, i32* %708, align 4
  %709 = sub i32 0, %703
  %710 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %705, i32 0, i32 2
  store i32 %709, i32* %710, align 4
  %711 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %705, i32 0, i32 0
  %712 = load i1, i1* %711, align 1
  %713 = insertvalue { i1, i32, i32 } undef, i1 %712, 0
  %714 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %705, i32 0, i32 2
  %715 = load i32, i32* %714, align 4
  %716 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %705, i32 0, i32 1
  %717 = load i32, i32* %716, align 4
  %718 = insertvalue { i1, i32, i32 } %713, i32 %717, 1
  %719 = insertvalue { i1, i32, i32 } %718, i32 %715, 2
  %720 = call i64 @nish_arena_mark()
  %721 = call i8* @show({ i1, i32, i32 } %719)
  %722 = call i8* @nish_arena_keep(i64 %720, i8* %721)
  call void @nish_print(i8* %722)
  %723 = load i32, i32* %a.addr, align 4
  %724 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %725 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %726 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 0
  store i64 2, i64* %726, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %727 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 1
  store i64 2, i64* %727, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %728 = bitcast [2 x i32]* %arr.data.14 to i8*
  %729 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 2
  store i8* %728, i8** %729, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %730 = bitcast i8* %728 to i32*
  %731 = getelementptr inbounds i32, i32* %730, i64 0
  store i32 3, i32* %731, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %732 = getelementptr inbounds i32, i32* %730, i64 1
  store i32 20, i32* %732, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %733 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %734 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %735 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %736 = call i32 @nish_udp_send_batch(i32 %723, %struct.nish_array* %724, %struct.nish_array* %725, %struct.nish_array* %arr.hdr.14, %struct.nish_array* %733, %struct.nish_array* %734, %struct.nish_array* %735, i32 2)
  %737 = call i8* @nish_alloc_struct(i64 12)
  %738 = bitcast i8* %737 to %struct.nish_result.i32.i32*
  %739 = icmp sge i32 %736, 0
  %740 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %738, i32 0, i32 0
  store i1 %739, i1* %740, align 1
  %741 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %738, i32 0, i32 1
  store i32 %736, i32* %741, align 4
  %742 = sub i32 0, %736
  %743 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %738, i32 0, i32 2
  store i32 %742, i32* %743, align 4
  %744 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %738, i32 0, i32 0
  %745 = load i1, i1* %744, align 1
  %746 = insertvalue { i1, i32, i32 } undef, i1 %745, 0
  %747 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %738, i32 0, i32 2
  %748 = load i32, i32* %747, align 4
  %749 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %738, i32 0, i32 1
  %750 = load i32, i32* %749, align 4
  %751 = insertvalue { i1, i32, i32 } %746, i32 %750, 1
  %752 = insertvalue { i1, i32, i32 } %751, i32 %748, 2
  %753 = call i64 @nish_arena_mark()
  %754 = call i8* @show({ i1, i32, i32 } %752)
  %755 = call i8* @nish_arena_keep(i64 %753, i8* %754)
  call void @nish_print(i8* %755)
  %756 = load i32, i32* %a.addr, align 4
  %757 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %758 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %759 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %760 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %761 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 0
  store i64 2, i64* %761, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %762 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 1
  store i64 2, i64* %762, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %763 = bitcast [2 x i32]* %arr.data.15 to i8*
  %764 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 2
  store i8* %763, i8** %764, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %765 = bitcast i8* %763 to i32*
  %766 = getelementptr inbounds i32, i32* %765, i64 0
  store i32 0, i32* %766, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %767 = getelementptr inbounds i32, i32* %765, i64 1
  store i32 -1, i32* %767, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %768 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %769 = call i32 @nish_udp_send_batch(i32 %756, %struct.nish_array* %757, %struct.nish_array* %758, %struct.nish_array* %759, %struct.nish_array* %760, %struct.nish_array* %arr.hdr.15, %struct.nish_array* %768, i32 2)
  %770 = call i8* @nish_alloc_struct(i64 12)
  %771 = bitcast i8* %770 to %struct.nish_result.i32.i32*
  %772 = icmp sge i32 %769, 0
  %773 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %771, i32 0, i32 0
  store i1 %772, i1* %773, align 1
  %774 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %771, i32 0, i32 1
  store i32 %769, i32* %774, align 4
  %775 = sub i32 0, %769
  %776 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %771, i32 0, i32 2
  store i32 %775, i32* %776, align 4
  %777 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %771, i32 0, i32 0
  %778 = load i1, i1* %777, align 1
  %779 = insertvalue { i1, i32, i32 } undef, i1 %778, 0
  %780 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %771, i32 0, i32 2
  %781 = load i32, i32* %780, align 4
  %782 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %771, i32 0, i32 1
  %783 = load i32, i32* %782, align 4
  %784 = insertvalue { i1, i32, i32 } %779, i32 %783, 1
  %785 = insertvalue { i1, i32, i32 } %784, i32 %781, 2
  %786 = call i64 @nish_arena_mark()
  %787 = call i8* @show({ i1, i32, i32 } %785)
  %788 = call i8* @nish_arena_keep(i64 %786, i8* %787)
  call void @nish_print(i8* %788)
  %789 = load i32, i32* %a.addr, align 4
  %790 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %791 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %792 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %793 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %794 = add nsw i32 18, 1
  %795 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 0
  store i64 2, i64* %795, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %796 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 1
  store i64 2, i64* %796, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %797 = bitcast [2 x i32]* %arr.data.16 to i8*
  %798 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 2
  store i8* %797, i8** %798, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %799 = bitcast i8* %797 to i32*
  %800 = getelementptr inbounds i32, i32* %799, i64 0
  store i32 0, i32* %800, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %801 = getelementptr inbounds i32, i32* %799, i64 1
  store i32 %794, i32* %801, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %802 = load %struct.nish_array*, %struct.nish_array** %twoSegs.addr, align 8
  %803 = call i32 @nish_udp_send_batch(i32 %789, %struct.nish_array* %790, %struct.nish_array* %791, %struct.nish_array* %792, %struct.nish_array* %793, %struct.nish_array* %arr.hdr.16, %struct.nish_array* %802, i32 2)
  %804 = call i8* @nish_alloc_struct(i64 12)
  %805 = bitcast i8* %804 to %struct.nish_result.i32.i32*
  %806 = icmp sge i32 %803, 0
  %807 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %805, i32 0, i32 0
  store i1 %806, i1* %807, align 1
  %808 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %805, i32 0, i32 1
  store i32 %803, i32* %808, align 4
  %809 = sub i32 0, %803
  %810 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %805, i32 0, i32 2
  store i32 %809, i32* %810, align 4
  %811 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %805, i32 0, i32 0
  %812 = load i1, i1* %811, align 1
  %813 = insertvalue { i1, i32, i32 } undef, i1 %812, 0
  %814 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %805, i32 0, i32 2
  %815 = load i32, i32* %814, align 4
  %816 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %805, i32 0, i32 1
  %817 = load i32, i32* %816, align 4
  %818 = insertvalue { i1, i32, i32 } %813, i32 %817, 1
  %819 = insertvalue { i1, i32, i32 } %818, i32 %815, 2
  %820 = call i64 @nish_arena_mark()
  %821 = call i8* @show({ i1, i32, i32 } %819)
  %822 = call i8* @nish_arena_keep(i64 %820, i8* %821)
  call void @nish_print(i8* %822)
  %823 = load i32, i32* %a.addr, align 4
  %824 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %825 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %826 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %827 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %828 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %829 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 0
  store i64 2, i64* %829, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %830 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 1
  store i64 2, i64* %830, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %831 = bitcast [2 x i32]* %arr.data.17 to i8*
  %832 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 2
  store i8* %831, i8** %832, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %833 = bitcast i8* %831 to i32*
  %834 = getelementptr inbounds i32, i32* %833, i64 0
  store i32 0, i32* %834, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %835 = getelementptr inbounds i32, i32* %833, i64 1
  store i32 -1, i32* %835, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %836 = call i32 @nish_udp_send_batch(i32 %823, %struct.nish_array* %824, %struct.nish_array* %825, %struct.nish_array* %826, %struct.nish_array* %827, %struct.nish_array* %828, %struct.nish_array* %arr.hdr.17, i32 2)
  %837 = call i8* @nish_alloc_struct(i64 12)
  %838 = bitcast i8* %837 to %struct.nish_result.i32.i32*
  %839 = icmp sge i32 %836, 0
  %840 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %838, i32 0, i32 0
  store i1 %839, i1* %840, align 1
  %841 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %838, i32 0, i32 1
  store i32 %836, i32* %841, align 4
  %842 = sub i32 0, %836
  %843 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %838, i32 0, i32 2
  store i32 %842, i32* %843, align 4
  %844 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %838, i32 0, i32 0
  %845 = load i1, i1* %844, align 1
  %846 = insertvalue { i1, i32, i32 } undef, i1 %845, 0
  %847 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %838, i32 0, i32 2
  %848 = load i32, i32* %847, align 4
  %849 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %838, i32 0, i32 1
  %850 = load i32, i32* %849, align 4
  %851 = insertvalue { i1, i32, i32 } %846, i32 %850, 1
  %852 = insertvalue { i1, i32, i32 } %851, i32 %848, 2
  %853 = call i64 @nish_arena_mark()
  %854 = call i8* @show({ i1, i32, i32 } %852)
  %855 = call i8* @nish_arena_keep(i64 %853, i8* %854)
  call void @nish_print(i8* %855)
  %856 = load i32, i32* %a.addr, align 4
  %857 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %858 = load %struct.nish_array*, %struct.nish_array** %two.addr, align 8
  %859 = load %struct.nish_array*, %struct.nish_array** %twoLens.addr, align 8
  %860 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %861 = load %struct.nish_array*, %struct.nish_array** %twoTo.addr, align 8
  %862 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.18, i64 0, i32 0
  store i64 2, i64* %862, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %863 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.18, i64 0, i32 1
  store i64 2, i64* %863, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %864 = bitcast [2 x i32]* %arr.data.18 to i8*
  %865 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.18, i64 0, i32 2
  store i8* %864, i8** %865, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %866 = bitcast i8* %864 to i32*
  %867 = getelementptr inbounds i32, i32* %866, i64 0
  store i32 0, i32* %867, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %868 = getelementptr inbounds i32, i32* %866, i64 1
  store i32 65536, i32* %868, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %869 = call i32 @nish_udp_send_batch(i32 %856, %struct.nish_array* %857, %struct.nish_array* %858, %struct.nish_array* %859, %struct.nish_array* %860, %struct.nish_array* %861, %struct.nish_array* %arr.hdr.18, i32 2)
  %870 = call i8* @nish_alloc_struct(i64 12)
  %871 = bitcast i8* %870 to %struct.nish_result.i32.i32*
  %872 = icmp sge i32 %869, 0
  %873 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %871, i32 0, i32 0
  store i1 %872, i1* %873, align 1
  %874 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %871, i32 0, i32 1
  store i32 %869, i32* %874, align 4
  %875 = sub i32 0, %869
  %876 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %871, i32 0, i32 2
  store i32 %875, i32* %876, align 4
  %877 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %871, i32 0, i32 0
  %878 = load i1, i1* %877, align 1
  %879 = insertvalue { i1, i32, i32 } undef, i1 %878, 0
  %880 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %871, i32 0, i32 2
  %881 = load i32, i32* %880, align 4
  %882 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %871, i32 0, i32 1
  %883 = load i32, i32* %882, align 4
  %884 = insertvalue { i1, i32, i32 } %879, i32 %883, 1
  %885 = insertvalue { i1, i32, i32 } %884, i32 %881, 2
  %886 = call i64 @nish_arena_mark()
  %887 = call i8* @show({ i1, i32, i32 } %885)
  %888 = call i8* @nish_arena_keep(i64 %886, i8* %887)
  call void @nish_print(i8* %888)
  %889 = load i32, i32* %b.addr, align 4
  %890 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %891 = load i32, i32* %stride.addr, align 4
  %892 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %893 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %894 = call i32 @nish_udp_recv_batch(i32 %889, %struct.nish_array* %890, i32 %891, i32 2, %struct.nish_array* %892, %struct.nish_array* %893)
  %895 = call i8* @nish_alloc_struct(i64 12)
  %896 = bitcast i8* %895 to %struct.nish_result.i32.i32*
  %897 = icmp sge i32 %894, 0
  %898 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %896, i32 0, i32 0
  store i1 %897, i1* %898, align 1
  %899 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %896, i32 0, i32 1
  store i32 %894, i32* %899, align 4
  %900 = sub i32 0, %894
  %901 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %896, i32 0, i32 2
  store i32 %900, i32* %901, align 4
  %902 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %896, i32 0, i32 0
  %903 = load i1, i1* %902, align 1
  %904 = insertvalue { i1, i32, i32 } undef, i1 %903, 0
  %905 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %896, i32 0, i32 2
  %906 = load i32, i32* %905, align 4
  %907 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %896, i32 0, i32 1
  %908 = load i32, i32* %907, align 4
  %909 = insertvalue { i1, i32, i32 } %904, i32 %908, 1
  %910 = insertvalue { i1, i32, i32 } %909, i32 %906, 2
  %911 = call i64 @nish_arena_mark()
  %912 = call i8* @show({ i1, i32, i32 } %910)
  %913 = call i8* @nish_arena_keep(i64 %911, i8* %912)
  %914 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.16 to i8*), i8* %913)
  %915 = call i8* @nish_str_concat(i8* %914, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %916 = load i32, i32* %c.addr, align 4
  %917 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %918 = load i32, i32* %stride.addr, align 4
  %919 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %920 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %921 = call i32 @nish_udp_recv_batch(i32 %916, %struct.nish_array* %917, i32 %918, i32 2, %struct.nish_array* %919, %struct.nish_array* %920)
  %922 = call i8* @nish_alloc_struct(i64 12)
  %923 = bitcast i8* %922 to %struct.nish_result.i32.i32*
  %924 = icmp sge i32 %921, 0
  %925 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %923, i32 0, i32 0
  store i1 %924, i1* %925, align 1
  %926 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %923, i32 0, i32 1
  store i32 %921, i32* %926, align 4
  %927 = sub i32 0, %921
  %928 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %923, i32 0, i32 2
  store i32 %927, i32* %928, align 4
  %929 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %923, i32 0, i32 0
  %930 = load i1, i1* %929, align 1
  %931 = insertvalue { i1, i32, i32 } undef, i1 %930, 0
  %932 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %923, i32 0, i32 2
  %933 = load i32, i32* %932, align 4
  %934 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %923, i32 0, i32 1
  %935 = load i32, i32* %934, align 4
  %936 = insertvalue { i1, i32, i32 } %931, i32 %935, 1
  %937 = insertvalue { i1, i32, i32 } %936, i32 %933, 2
  %938 = call i64 @nish_arena_mark()
  %939 = call i8* @show({ i1, i32, i32 } %937)
  %940 = call i8* @nish_arena_keep(i64 %938, i8* %939)
  %941 = call i8* @nish_str_concat(i8* %915, i8* %940)
  call void @nish_print(i8* %941)
  %942 = load i32, i32* %a.addr, align 4
  %943 = load %struct.nish_array*, %struct.nish_array** %ten.addr, align 8
  %944 = load %struct.nish_array*, %struct.nish_array** %toB.addr, align 8
  %945 = add i64 0, 5
  %946 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %943, i64 0, i32 0
  %947 = load i64, i64* %946, align 8
  %948 = icmp ule i64 0, %945
  %949 = icmp ule i64 %945, %947
  %950 = and i1 %948, %949
  br i1 %950, label %net.ok.1, label %net.fail.1

net.fail.1:
  call void @nish_panic_slice(i64 0, i64 %945, i64 %947)
  unreachable

net.ok.1:
  %951 = call i32 @nish_udp_send_to(i32 %942, %struct.nish_array* %943, i64 0, i64 5, %struct.nish_array* %944, i32 0, i32 0)
  %952 = load i32, i32* %b.addr, align 4
  %953 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %954 = load i32, i32* %stride.addr, align 4
  %955 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %956 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %957 = call i32 @nish_udp_recv_batch(i32 %952, %struct.nish_array* %953, i32 %954, i32 -1, %struct.nish_array* %955, %struct.nish_array* %956)
  %958 = call i8* @nish_alloc_struct(i64 12)
  %959 = bitcast i8* %958 to %struct.nish_result.i32.i32*
  %960 = icmp sge i32 %957, 0
  %961 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %959, i32 0, i32 0
  store i1 %960, i1* %961, align 1
  %962 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %959, i32 0, i32 1
  store i32 %957, i32* %962, align 4
  %963 = sub i32 0, %957
  %964 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %959, i32 0, i32 2
  store i32 %963, i32* %964, align 4
  %965 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %959, i32 0, i32 0
  %966 = load i1, i1* %965, align 1
  %967 = insertvalue { i1, i32, i32 } undef, i1 %966, 0
  %968 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %959, i32 0, i32 2
  %969 = load i32, i32* %968, align 4
  %970 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %959, i32 0, i32 1
  %971 = load i32, i32* %970, align 4
  %972 = insertvalue { i1, i32, i32 } %967, i32 %971, 1
  %973 = insertvalue { i1, i32, i32 } %972, i32 %969, 2
  %974 = call i64 @nish_arena_mark()
  %975 = call i8* @show({ i1, i32, i32 } %973)
  %976 = call i8* @nish_arena_keep(i64 %974, i8* %975)
  call void @nish_print(i8* %976)
  %977 = load i32, i32* %b.addr, align 4
  %978 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %979 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %980 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %981 = call i32 @nish_udp_recv_batch(i32 %977, %struct.nish_array* %978, i32 -1, i32 2, %struct.nish_array* %979, %struct.nish_array* %980)
  %982 = call i8* @nish_alloc_struct(i64 12)
  %983 = bitcast i8* %982 to %struct.nish_result.i32.i32*
  %984 = icmp sge i32 %981, 0
  %985 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %983, i32 0, i32 0
  store i1 %984, i1* %985, align 1
  %986 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %983, i32 0, i32 1
  store i32 %981, i32* %986, align 4
  %987 = sub i32 0, %981
  %988 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %983, i32 0, i32 2
  store i32 %987, i32* %988, align 4
  %989 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %983, i32 0, i32 0
  %990 = load i1, i1* %989, align 1
  %991 = insertvalue { i1, i32, i32 } undef, i1 %990, 0
  %992 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %983, i32 0, i32 2
  %993 = load i32, i32* %992, align 4
  %994 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %983, i32 0, i32 1
  %995 = load i32, i32* %994, align 4
  %996 = insertvalue { i1, i32, i32 } %991, i32 %995, 1
  %997 = insertvalue { i1, i32, i32 } %996, i32 %993, 2
  %998 = call i64 @nish_arena_mark()
  %999 = call i8* @show({ i1, i32, i32 } %997)
  %1000 = call i8* @nish_arena_keep(i64 %998, i8* %999)
  call void @nish_print(i8* %1000)
  %1001 = load i32, i32* %b.addr, align 4
  %1002 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1003 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1004 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1005 = call i32 @nish_udp_recv_batch(i32 %1001, %struct.nish_array* %1002, i32 0, i32 2, %struct.nish_array* %1003, %struct.nish_array* %1004)
  %1006 = call i8* @nish_alloc_struct(i64 12)
  %1007 = bitcast i8* %1006 to %struct.nish_result.i32.i32*
  %1008 = icmp sge i32 %1005, 0
  %1009 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1007, i32 0, i32 0
  store i1 %1008, i1* %1009, align 1
  %1010 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1007, i32 0, i32 1
  store i32 %1005, i32* %1010, align 4
  %1011 = sub i32 0, %1005
  %1012 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1007, i32 0, i32 2
  store i32 %1011, i32* %1012, align 4
  %1013 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1007, i32 0, i32 0
  %1014 = load i1, i1* %1013, align 1
  %1015 = insertvalue { i1, i32, i32 } undef, i1 %1014, 0
  %1016 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1007, i32 0, i32 2
  %1017 = load i32, i32* %1016, align 4
  %1018 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1007, i32 0, i32 1
  %1019 = load i32, i32* %1018, align 4
  %1020 = insertvalue { i1, i32, i32 } %1015, i32 %1019, 1
  %1021 = insertvalue { i1, i32, i32 } %1020, i32 %1017, 2
  %1022 = call i64 @nish_arena_mark()
  %1023 = call i8* @show({ i1, i32, i32 } %1021)
  %1024 = call i8* @nish_arena_keep(i64 %1022, i8* %1023)
  call void @nish_print(i8* %1024)
  %1025 = load i32, i32* %b.addr, align 4
  %1026 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1027 = load i32, i32* %stride.addr, align 4
  %1028 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1029 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1030 = call i32 @nish_udp_recv_batch(i32 %1025, %struct.nish_array* %1026, i32 %1027, i32 201, %struct.nish_array* %1028, %struct.nish_array* %1029)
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
  call void @nish_print(i8* %1049)
  %1050 = load i32, i32* %b.addr, align 4
  %1051 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1052 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1053 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1054 = call i32 @nish_udp_recv_batch(i32 %1050, %struct.nish_array* %1051, i32 1073741824, i32 4, %struct.nish_array* %1052, %struct.nish_array* %1053)
  %1055 = call i8* @nish_alloc_struct(i64 12)
  %1056 = bitcast i8* %1055 to %struct.nish_result.i32.i32*
  %1057 = icmp sge i32 %1054, 0
  %1058 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1056, i32 0, i32 0
  store i1 %1057, i1* %1058, align 1
  %1059 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1056, i32 0, i32 1
  store i32 %1054, i32* %1059, align 4
  %1060 = sub i32 0, %1054
  %1061 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1056, i32 0, i32 2
  store i32 %1060, i32* %1061, align 4
  %1062 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1056, i32 0, i32 0
  %1063 = load i1, i1* %1062, align 1
  %1064 = insertvalue { i1, i32, i32 } undef, i1 %1063, 0
  %1065 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1056, i32 0, i32 2
  %1066 = load i32, i32* %1065, align 4
  %1067 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1056, i32 0, i32 1
  %1068 = load i32, i32* %1067, align 4
  %1069 = insertvalue { i1, i32, i32 } %1064, i32 %1068, 1
  %1070 = insertvalue { i1, i32, i32 } %1069, i32 %1066, 2
  %1071 = call i64 @nish_arena_mark()
  %1072 = call i8* @show({ i1, i32, i32 } %1070)
  %1073 = call i8* @nish_arena_keep(i64 %1071, i8* %1072)
  call void @nish_print(i8* %1073)
  %1074 = load i32, i32* %b.addr, align 4
  %1075 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1076 = load i32, i32* %stride.addr, align 4
  %1077 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %1078 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1079 = call i32 @nish_udp_recv_batch(i32 %1074, %struct.nish_array* %1075, i32 %1076, i32 2, %struct.nish_array* %1077, %struct.nish_array* %1078)
  %1080 = call i8* @nish_alloc_struct(i64 12)
  %1081 = bitcast i8* %1080 to %struct.nish_result.i32.i32*
  %1082 = icmp sge i32 %1079, 0
  %1083 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1081, i32 0, i32 0
  store i1 %1082, i1* %1083, align 1
  %1084 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1081, i32 0, i32 1
  store i32 %1079, i32* %1084, align 4
  %1085 = sub i32 0, %1079
  %1086 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1081, i32 0, i32 2
  store i32 %1085, i32* %1086, align 4
  %1087 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1081, i32 0, i32 0
  %1088 = load i1, i1* %1087, align 1
  %1089 = insertvalue { i1, i32, i32 } undef, i1 %1088, 0
  %1090 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1081, i32 0, i32 2
  %1091 = load i32, i32* %1090, align 4
  %1092 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1081, i32 0, i32 1
  %1093 = load i32, i32* %1092, align 4
  %1094 = insertvalue { i1, i32, i32 } %1089, i32 %1093, 1
  %1095 = insertvalue { i1, i32, i32 } %1094, i32 %1091, 2
  %1096 = call i64 @nish_arena_mark()
  %1097 = call i8* @show({ i1, i32, i32 } %1095)
  %1098 = call i8* @nish_arena_keep(i64 %1096, i8* %1097)
  call void @nish_print(i8* %1098)
  %1099 = load i32, i32* %b.addr, align 4
  %1100 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1101 = load i32, i32* %stride.addr, align 4
  %1102 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1103 = load %struct.nish_array*, %struct.nish_array** %toB.addr, align 8
  %1104 = call i32 @nish_udp_recv_batch(i32 %1099, %struct.nish_array* %1100, i32 %1101, i32 2, %struct.nish_array* %1102, %struct.nish_array* %1103)
  %1105 = call i8* @nish_alloc_struct(i64 12)
  %1106 = bitcast i8* %1105 to %struct.nish_result.i32.i32*
  %1107 = icmp sge i32 %1104, 0
  %1108 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1106, i32 0, i32 0
  store i1 %1107, i1* %1108, align 1
  %1109 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1106, i32 0, i32 1
  store i32 %1104, i32* %1109, align 4
  %1110 = sub i32 0, %1104
  %1111 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1106, i32 0, i32 2
  store i32 %1110, i32* %1111, align 4
  %1112 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1106, i32 0, i32 0
  %1113 = load i1, i1* %1112, align 1
  %1114 = insertvalue { i1, i32, i32 } undef, i1 %1113, 0
  %1115 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1106, i32 0, i32 2
  %1116 = load i32, i32* %1115, align 4
  %1117 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1106, i32 0, i32 1
  %1118 = load i32, i32* %1117, align 4
  %1119 = insertvalue { i1, i32, i32 } %1114, i32 %1118, 1
  %1120 = insertvalue { i1, i32, i32 } %1119, i32 %1116, 2
  %1121 = call i64 @nish_arena_mark()
  %1122 = call i8* @show({ i1, i32, i32 } %1120)
  %1123 = call i8* @nish_arena_keep(i64 %1121, i8* %1122)
  call void @nish_print(i8* %1123)
  %1124 = load i32, i32* %b.addr, align 4
  %1125 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1126 = load i32, i32* %stride.addr, align 4
  %1127 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1128 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1129 = call i32 @nish_udp_recv_batch(i32 %1124, %struct.nish_array* %1125, i32 %1126, i32 2, %struct.nish_array* %1127, %struct.nish_array* %1128)
  %1130 = call i8* @nish_alloc_struct(i64 12)
  %1131 = bitcast i8* %1130 to %struct.nish_result.i32.i32*
  %1132 = icmp sge i32 %1129, 0
  %1133 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1131, i32 0, i32 0
  store i1 %1132, i1* %1133, align 1
  %1134 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1131, i32 0, i32 1
  store i32 %1129, i32* %1134, align 4
  %1135 = sub i32 0, %1129
  %1136 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1131, i32 0, i32 2
  store i32 %1135, i32* %1136, align 4
  %1137 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1131, i32 0, i32 0
  %1138 = load i1, i1* %1137, align 1
  %1139 = insertvalue { i1, i32, i32 } undef, i1 %1138, 0
  %1140 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1131, i32 0, i32 2
  %1141 = load i32, i32* %1140, align 4
  %1142 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1131, i32 0, i32 1
  %1143 = load i32, i32* %1142, align 4
  %1144 = insertvalue { i1, i32, i32 } %1139, i32 %1143, 1
  %1145 = insertvalue { i1, i32, i32 } %1144, i32 %1141, 2
  %1146 = call i64 @nish_arena_mark()
  %1147 = call i8* @show({ i1, i32, i32 } %1145)
  %1148 = call i8* @nish_arena_keep(i64 %1146, i8* %1147)
  %1149 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.17 to i8*), i8* %1148)
  %1150 = call i8* @nish_str_concat(i8* %1149, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %1151 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1152 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1151, i64 0, i32 0
  %1153 = load i64, i64* %1152, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1154 = icmp ult i64 0, %1153
  br i1 %1154, label %bounds.ok.6, label %bounds.fail.6

bounds.fail.6:
  call void @nish_panic_index(i64 0, i64 %1153)
  unreachable

bounds.ok.6:
  %1155 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1151, i64 0, i32 2
  %1156 = load i8*, i8** %1155, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1157 = bitcast i8* %1156 to i32*
  %1158 = getelementptr inbounds i32, i32* %1157, i64 0
  %1159 = load i32, i32* %1158, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %1160 = call i8* @nish_str_from_i32(i32 %1159)
  %1161 = call i8* @nish_str_concat(i8* %1150, i8* %1160)
  call void @nish_print(i8* %1161)
  %1162 = call i8* @nish_alloc_struct(i64 24)
  %1163 = bitcast i8* %1162 to %struct.nish_array*
  %1164 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1163, i64 0, i32 0
  store i64 0, i64* %1164, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1165 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1163, i64 0, i32 1
  store i64 0, i64* %1165, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1166 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1163, i64 0, i32 2
  store i8* null, i8** %1166, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1163, %struct.nish_array** %empty.addr, align 8
  %1167 = call i8* @nish_alloc_struct(i64 24)
  %1168 = bitcast i8* %1167 to %struct.nish_array*
  %1169 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1168, i64 0, i32 0
  store i64 0, i64* %1169, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1170 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1168, i64 0, i32 1
  store i64 0, i64* %1170, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1171 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1168, i64 0, i32 2
  store i8* null, i8** %1171, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1168, %struct.nish_array** %none.addr, align 8
  %1172 = load i32, i32* %a.addr, align 4
  %1173 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %1174 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1175 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1176 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %1177 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1178 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1179 = call i32 @nish_udp_send_batch(i32 %1172, %struct.nish_array* %1173, %struct.nish_array* %1174, %struct.nish_array* %1175, %struct.nish_array* %1176, %struct.nish_array* %1177, %struct.nish_array* %1178, i32 0)
  %1180 = call i8* @nish_alloc_struct(i64 12)
  %1181 = bitcast i8* %1180 to %struct.nish_result.i32.i32*
  %1182 = icmp sge i32 %1179, 0
  %1183 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1181, i32 0, i32 0
  store i1 %1182, i1* %1183, align 1
  %1184 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1181, i32 0, i32 1
  store i32 %1179, i32* %1184, align 4
  %1185 = sub i32 0, %1179
  %1186 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1181, i32 0, i32 2
  store i32 %1185, i32* %1186, align 4
  %1187 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1181, i32 0, i32 0
  %1188 = load i1, i1* %1187, align 1
  %1189 = insertvalue { i1, i32, i32 } undef, i1 %1188, 0
  %1190 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1181, i32 0, i32 2
  %1191 = load i32, i32* %1190, align 4
  %1192 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1181, i32 0, i32 1
  %1193 = load i32, i32* %1192, align 4
  %1194 = insertvalue { i1, i32, i32 } %1189, i32 %1193, 1
  %1195 = insertvalue { i1, i32, i32 } %1194, i32 %1191, 2
  %1196 = call i64 @nish_arena_mark()
  %1197 = call i8* @show({ i1, i32, i32 } %1195)
  %1198 = call i8* @nish_arena_keep(i64 %1196, i8* %1197)
  %1199 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.18 to i8*), i8* %1198)
  %1200 = call i8* @nish_str_concat(i8* %1199, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %1201 = load i32, i32* %b.addr, align 4
  %1202 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %1203 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1204 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %1205 = call i32 @nish_udp_recv_batch(i32 %1201, %struct.nish_array* %1202, i32 0, i32 0, %struct.nish_array* %1203, %struct.nish_array* %1204)
  %1206 = call i8* @nish_alloc_struct(i64 12)
  %1207 = bitcast i8* %1206 to %struct.nish_result.i32.i32*
  %1208 = icmp sge i32 %1205, 0
  %1209 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1207, i32 0, i32 0
  store i1 %1208, i1* %1209, align 1
  %1210 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1207, i32 0, i32 1
  store i32 %1205, i32* %1210, align 4
  %1211 = sub i32 0, %1205
  %1212 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1207, i32 0, i32 2
  store i32 %1211, i32* %1212, align 4
  %1213 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1207, i32 0, i32 0
  %1214 = load i1, i1* %1213, align 1
  %1215 = insertvalue { i1, i32, i32 } undef, i1 %1214, 0
  %1216 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1207, i32 0, i32 2
  %1217 = load i32, i32* %1216, align 4
  %1218 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1207, i32 0, i32 1
  %1219 = load i32, i32* %1218, align 4
  %1220 = insertvalue { i1, i32, i32 } %1215, i32 %1219, 1
  %1221 = insertvalue { i1, i32, i32 } %1220, i32 %1217, 2
  %1222 = call i64 @nish_arena_mark()
  %1223 = call i8* @show({ i1, i32, i32 } %1221)
  %1224 = call i8* @nish_arena_keep(i64 %1222, i8* %1223)
  %1225 = call i8* @nish_str_concat(i8* %1200, i8* %1224)
  call void @nish_print(i8* %1225)
  %1226 = call i8* @nish_alloc_struct(i64 24)
  %1227 = bitcast i8* %1226 to %struct.nish_array*
  %1228 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1227, i64 0, i32 0
  store i64 1024, i64* %1228, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1229 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1227, i64 0, i32 1
  store i64 1024, i64* %1229, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1230 = call i8* @nish_alloc_struct(i64 1024)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1230, i8 0, i64 1024, i1 false), !alias.scope !4, !noalias !3
  %1231 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1227, i64 0, i32 2
  store i8* %1230, i8** %1231, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1227, %struct.nish_array** %wide.addr, align 8
  %1232 = call i8* @nish_alloc_struct(i64 24)
  %1233 = bitcast i8* %1232 to %struct.nish_array*
  %1234 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1233, i64 0, i32 0
  store i64 1023, i64* %1234, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1235 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1233, i64 0, i32 1
  store i64 1023, i64* %1235, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1236 = call i8* @nish_alloc_struct(i64 1023)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1236, i8 0, i64 1023, i1 false), !alias.scope !4, !noalias !3
  %1237 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1233, i64 0, i32 2
  store i8* %1236, i8** %1237, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1233, %struct.nish_array** %narrow.addr, align 8
  %1238 = call i8* @nish_alloc_struct(i64 24)
  %1239 = bitcast i8* %1238 to %struct.nish_array*
  %1240 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1239, i64 0, i32 0
  store i64 1024, i64* %1240, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1241 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1239, i64 0, i32 1
  store i64 1024, i64* %1241, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1242 = mul i64 1024, 4
  %1243 = call i8* @nish_alloc_struct(i64 %1242)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1243, i8 0, i64 %1242, i1 false), !alias.scope !4, !noalias !3
  %1244 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1239, i64 0, i32 2
  store i8* %1243, i8** %1244, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1239, %struct.nish_array** %wideLens.addr, align 8
  %1245 = mul nsw i32 1024, 18
  %1246 = sext i32 %1245 to i64
  %1247 = icmp ule i64 %1246, 2147483647
  br i1 %1247, label %len.ok.2, label %len.fail.2

len.fail.2:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.9 to i8*))
  unreachable

len.ok.2:
  %1248 = call i8* @nish_alloc_struct(i64 24)
  %1249 = bitcast i8* %1248 to %struct.nish_array*
  %1250 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1249, i64 0, i32 0
  store i64 %1246, i64* %1250, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1251 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1249, i64 0, i32 1
  store i64 %1246, i64* %1251, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1252 = call i8* @nish_alloc_struct(i64 %1246)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1252, i8 0, i64 %1246, i1 false), !alias.scope !4, !noalias !3
  %1253 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1249, i64 0, i32 2
  store i8* %1252, i8** %1253, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1249, %struct.nish_array** %wideFrom.addr, align 8
  %1254 = load i32, i32* %b.addr, align 4
  %1255 = load %struct.nish_array*, %struct.nish_array** %wide.addr, align 8
  %1256 = load %struct.nish_array*, %struct.nish_array** %wideLens.addr, align 8
  %1257 = load %struct.nish_array*, %struct.nish_array** %wideFrom.addr, align 8
  %1258 = call i32 @nish_udp_recv_batch(i32 %1254, %struct.nish_array* %1255, i32 1, i32 2000, %struct.nish_array* %1256, %struct.nish_array* %1257)
  %1259 = call i8* @nish_alloc_struct(i64 12)
  %1260 = bitcast i8* %1259 to %struct.nish_result.i32.i32*
  %1261 = icmp sge i32 %1258, 0
  %1262 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1260, i32 0, i32 0
  store i1 %1261, i1* %1262, align 1
  %1263 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1260, i32 0, i32 1
  store i32 %1258, i32* %1263, align 4
  %1264 = sub i32 0, %1258
  %1265 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1260, i32 0, i32 2
  store i32 %1264, i32* %1265, align 4
  %1266 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1260, i32 0, i32 0
  %1267 = load i1, i1* %1266, align 1
  %1268 = insertvalue { i1, i32, i32 } undef, i1 %1267, 0
  %1269 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1260, i32 0, i32 2
  %1270 = load i32, i32* %1269, align 4
  %1271 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1260, i32 0, i32 1
  %1272 = load i32, i32* %1271, align 4
  %1273 = insertvalue { i1, i32, i32 } %1268, i32 %1272, 1
  %1274 = insertvalue { i1, i32, i32 } %1273, i32 %1270, 2
  %1275 = call i64 @nish_arena_mark()
  %1276 = call i8* @show({ i1, i32, i32 } %1274)
  %1277 = call i8* @nish_arena_keep(i64 %1275, i8* %1276)
  %1278 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.19 to i8*), i8* %1277)
  %1279 = call i8* @nish_str_concat(i8* %1278, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %1280 = load i32, i32* %b.addr, align 4
  %1281 = load %struct.nish_array*, %struct.nish_array** %narrow.addr, align 8
  %1282 = load %struct.nish_array*, %struct.nish_array** %wideLens.addr, align 8
  %1283 = load %struct.nish_array*, %struct.nish_array** %wideFrom.addr, align 8
  %1284 = call i32 @nish_udp_recv_batch(i32 %1280, %struct.nish_array* %1281, i32 1, i32 2000, %struct.nish_array* %1282, %struct.nish_array* %1283)
  %1285 = call i8* @nish_alloc_struct(i64 12)
  %1286 = bitcast i8* %1285 to %struct.nish_result.i32.i32*
  %1287 = icmp sge i32 %1284, 0
  %1288 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1286, i32 0, i32 0
  store i1 %1287, i1* %1288, align 1
  %1289 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1286, i32 0, i32 1
  store i32 %1284, i32* %1289, align 4
  %1290 = sub i32 0, %1284
  %1291 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1286, i32 0, i32 2
  store i32 %1290, i32* %1291, align 4
  %1292 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1286, i32 0, i32 0
  %1293 = load i1, i1* %1292, align 1
  %1294 = insertvalue { i1, i32, i32 } undef, i1 %1293, 0
  %1295 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1286, i32 0, i32 2
  %1296 = load i32, i32* %1295, align 4
  %1297 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1286, i32 0, i32 1
  %1298 = load i32, i32* %1297, align 4
  %1299 = insertvalue { i1, i32, i32 } %1294, i32 %1298, 1
  %1300 = insertvalue { i1, i32, i32 } %1299, i32 %1296, 2
  %1301 = call i64 @nish_arena_mark()
  %1302 = call i8* @show({ i1, i32, i32 } %1300)
  %1303 = call i8* @nish_arena_keep(i64 %1301, i8* %1302)
  %1304 = call i8* @nish_str_concat(i8* %1279, i8* %1303)
  call void @nish_print(i8* %1304)
  %1305 = call i32 @nish_udp_bind(i8* bitcast ({ i64, [10 x i8] }* @.str.2 to i8*), i32 0, i32 0)
  store i32 %1305, i32* %d.addr, align 4
  %1306 = sext i32 18 to i64
  %1307 = call i8* @nish_alloc_struct(i64 24)
  %1308 = bitcast i8* %1307 to %struct.nish_array*
  %1309 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1308, i64 0, i32 0
  store i64 %1306, i64* %1309, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1310 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1308, i64 0, i32 1
  store i64 %1306, i64* %1310, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1311 = call i8* @nish_alloc_struct(i64 %1306)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1311, i8 0, i64 %1306, i1 false), !alias.scope !4, !noalias !3
  %1312 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1308, i64 0, i32 2
  store i8* %1311, i8** %1312, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1308, %struct.nish_array** %toD.addr, align 8
  %1313 = sext i32 18 to i64
  %1314 = call i8* @nish_alloc_struct(i64 24)
  %1315 = bitcast i8* %1314 to %struct.nish_array*
  %1316 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1315, i64 0, i32 0
  store i64 %1313, i64* %1316, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1317 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1315, i64 0, i32 1
  store i64 %1313, i64* %1317, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1318 = call i8* @nish_alloc_struct(i64 %1313)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1318, i8 0, i64 %1313, i1 false), !alias.scope !4, !noalias !3
  %1319 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1315, i64 0, i32 2
  store i8* %1318, i8** %1319, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1315, %struct.nish_array** %v6.addr, align 8
  %1320 = load %struct.nish_array*, %struct.nish_array** %toD.addr, align 8
  %1321 = load i32, i32* %d.addr, align 4
  %1322 = call i32 @nish_net_local_port(i32 %1321)
  %1323 = call i32 @nish_net_address(%struct.nish_array* %1320, i8* bitcast ({ i64, [10 x i8] }* @.str.2 to i8*), i32 %1322)
  %1324 = load %struct.nish_array*, %struct.nish_array** %v6.addr, align 8
  %1325 = load i32, i32* %d.addr, align 4
  %1326 = call i32 @nish_net_local_port(i32 %1325)
  %1327 = call i32 @nish_net_address(%struct.nish_array* %1324, i8* bitcast ({ i64, [4 x i8] }* @.str.20 to i8*), i32 %1326)
  %1328 = call i8* @nish_alloc_struct(i64 24)
  %1329 = bitcast i8* %1328 to %struct.nish_array*
  %1330 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1329, i64 0, i32 0
  store i64 1100, i64* %1330, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1331 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1329, i64 0, i32 1
  store i64 1100, i64* %1331, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1332 = mul i64 1100, 4
  %1333 = call i8* @nish_alloc_struct(i64 %1332)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1333, i8 0, i64 %1332, i1 false), !alias.scope !4, !noalias !3
  %1334 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1329, i64 0, i32 2
  store i8* %1333, i8** %1334, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1329, %struct.nish_array** %zeros.addr, align 8
  %1335 = call i8* @nish_alloc_struct(i64 24)
  %1336 = bitcast i8* %1335 to %struct.nish_array*
  %1337 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1336, i64 0, i32 0
  store i64 1100, i64* %1337, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1338 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1336, i64 0, i32 1
  store i64 1100, i64* %1338, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1339 = mul i64 1100, 4
  %1340 = call i8* @nish_alloc_struct(i64 %1339)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1340, i8 0, i64 %1339, i1 false), !alias.scope !4, !noalias !3
  %1341 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1336, i64 0, i32 2
  store i8* %1340, i8** %1341, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1336, %struct.nish_array** %ones.addr, align 8
  store i32 0, i32* %i.addr.3, align 4
  %1342 = load %struct.nish_array*, %struct.nish_array** %ones.addr, align 8
  %1343 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1342, i64 0, i32 2
  %1344 = load i8*, i8** %1343, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.3

for.cond.3:
  %1345 = load i32, i32* %i.addr.3, align 4
  %1346 = icmp slt i32 %1345, 1100
  br i1 %1346, label %for.body.3, label %for.end.3

for.body.3:
  %1347 = load i32, i32* %i.addr.3, align 4
  %1348 = sext i32 %1347 to i64
  %1349 = bitcast i8* %1344 to i32*
  %1350 = getelementptr inbounds i32, i32* %1349, i64 %1348
  store i32 1, i32* %1350, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  br label %for.inc.3

for.inc.3:
  %1351 = load i32, i32* %i.addr.3, align 4
  %1352 = add nsw i32 %1351, 1
  store i32 %1352, i32* %i.addr.3, align 4
  br label %for.cond.3

for.end.3:
  %1353 = load i32, i32* %a.addr, align 4
  %1354 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %1355 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1356 = load %struct.nish_array*, %struct.nish_array** %ones.addr, align 8
  %1357 = load %struct.nish_array*, %struct.nish_array** %toD.addr, align 8
  %1358 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1359 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1360 = call i32 @nish_udp_send_batch(i32 %1353, %struct.nish_array* %1354, %struct.nish_array* %1355, %struct.nish_array* %1356, %struct.nish_array* %1357, %struct.nish_array* %1358, %struct.nish_array* %1359, i32 1100)
  %1361 = call i8* @nish_alloc_struct(i64 12)
  %1362 = bitcast i8* %1361 to %struct.nish_result.i32.i32*
  %1363 = icmp sge i32 %1360, 0
  %1364 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1362, i32 0, i32 0
  store i1 %1363, i1* %1364, align 1
  %1365 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1362, i32 0, i32 1
  store i32 %1360, i32* %1365, align 4
  %1366 = sub i32 0, %1360
  %1367 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1362, i32 0, i32 2
  store i32 %1366, i32* %1367, align 4
  %1368 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1362, i32 0, i32 0
  %1369 = load i1, i1* %1368, align 1
  %1370 = insertvalue { i1, i32, i32 } undef, i1 %1369, 0
  %1371 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1362, i32 0, i32 2
  %1372 = load i32, i32* %1371, align 4
  %1373 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1362, i32 0, i32 1
  %1374 = load i32, i32* %1373, align 4
  %1375 = insertvalue { i1, i32, i32 } %1370, i32 %1374, 1
  %1376 = insertvalue { i1, i32, i32 } %1375, i32 %1372, 2
  %1377 = call i64 @nish_arena_mark()
  %1378 = call i8* @show({ i1, i32, i32 } %1376)
  %1379 = call i8* @nish_arena_keep(i64 %1377, i8* %1378)
  %1380 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.21 to i8*), i8* %1379)
  call void @nish_print(i8* %1380)
  %1381 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.19, i64 0, i32 0
  store i64 36, i64* %1381, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1382 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.19, i64 0, i32 1
  store i64 36, i64* %1382, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1383 = bitcast [36 x i8]* %arr.data.19 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %1383, i8 0, i64 36, i1 false), !alias.scope !4, !noalias !3
  %1384 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.19, i64 0, i32 2
  store i8* %1383, i8** %1384, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.19, %struct.nish_array** %mixed.addr, align 8
  %1385 = load %struct.nish_array*, %struct.nish_array** %mixed.addr, align 8
  %1386 = load %struct.nish_array*, %struct.nish_array** %toD.addr, align 8
  %1387 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1386, i64 0, i32 0
  %1388 = load i64, i64* %1387, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1389 = add i64 0, %1388
  %1390 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1385, i64 0, i32 0
  %1391 = load i64, i64* %1390, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1392 = icmp ule i64 0, %1389
  %1393 = icmp ule i64 %1389, %1391
  %1394 = and i1 %1392, %1393
  br i1 %1394, label %set.ok, label %set.fail

set.fail:
  call void @nish_panic_slice(i64 0, i64 %1389, i64 %1391)
  unreachable

set.ok:
  %1395 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1385, i64 0, i32 2
  %1396 = load i8*, i8** %1395, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1397 = bitcast i8* %1396 to i8*
  %1398 = getelementptr inbounds i8, i8* %1397, i64 0
  %1399 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1386, i64 0, i32 2
  %1400 = load i8*, i8** %1399, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1401 = bitcast i8* %1400 to i8*
  %1402 = getelementptr inbounds i8, i8* %1401, i64 0
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %1398, i8* %1402, i64 %1388, i1 false), !alias.scope !4, !noalias !3
  %1403 = load %struct.nish_array*, %struct.nish_array** %mixed.addr, align 8
  %1404 = load %struct.nish_array*, %struct.nish_array** %v6.addr, align 8
  %1405 = sext i32 18 to i64
  %1406 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1404, i64 0, i32 0
  %1407 = load i64, i64* %1406, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1408 = add i64 %1405, %1407
  %1409 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1403, i64 0, i32 0
  %1410 = load i64, i64* %1409, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1411 = icmp ule i64 %1405, %1408
  %1412 = icmp ule i64 %1408, %1410
  %1413 = and i1 %1411, %1412
  br i1 %1413, label %set.ok.1, label %set.fail.1

set.fail.1:
  call void @nish_panic_slice(i64 %1405, i64 %1408, i64 %1410)
  unreachable

set.ok.1:
  %1414 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1403, i64 0, i32 2
  %1415 = load i8*, i8** %1414, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1416 = bitcast i8* %1415 to i8*
  %1417 = getelementptr inbounds i8, i8* %1416, i64 %1405
  %1418 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1404, i64 0, i32 2
  %1419 = load i8*, i8** %1418, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1420 = bitcast i8* %1419 to i8*
  %1421 = getelementptr inbounds i8, i8* %1420, i64 0
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %1417, i8* %1421, i64 %1407, i1 false), !alias.scope !4, !noalias !3
  %1422 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.20, i64 0, i32 0
  store i64 70, i64* %1422, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1423 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.20, i64 0, i32 1
  store i64 70, i64* %1423, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1424 = mul i64 70, 4
  %1425 = bitcast [70 x i32]* %arr.data.20 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %1425, i8 0, i64 %1424, i1 false), !alias.scope !4, !noalias !3
  %1426 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.20, i64 0, i32 2
  store i8* %1425, i8** %1426, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.20, %struct.nish_array** %at.addr, align 8
  %1427 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1428 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1427, i64 0, i32 2
  %1429 = load i8*, i8** %1428, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1430 = bitcast i8* %1429 to i32*
  %1431 = getelementptr inbounds i32, i32* %1430, i64 0
  store i32 18, i32* %1431, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %1432 = load i32, i32* %a.addr, align 4
  %1433 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %1434 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1435 = load %struct.nish_array*, %struct.nish_array** %ones.addr, align 8
  %1436 = load %struct.nish_array*, %struct.nish_array** %mixed.addr, align 8
  %1437 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1438 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1439 = call i32 @nish_udp_send_batch(i32 %1432, %struct.nish_array* %1433, %struct.nish_array* %1434, %struct.nish_array* %1435, %struct.nish_array* %1436, %struct.nish_array* %1437, %struct.nish_array* %1438, i32 70)
  %1440 = call i8* @nish_alloc_struct(i64 12)
  %1441 = bitcast i8* %1440 to %struct.nish_result.i32.i32*
  %1442 = icmp sge i32 %1439, 0
  %1443 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1441, i32 0, i32 0
  store i1 %1442, i1* %1443, align 1
  %1444 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1441, i32 0, i32 1
  store i32 %1439, i32* %1444, align 4
  %1445 = sub i32 0, %1439
  %1446 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1441, i32 0, i32 2
  store i32 %1445, i32* %1446, align 4
  %1447 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1441, i32 0, i32 0
  %1448 = load i1, i1* %1447, align 1
  %1449 = insertvalue { i1, i32, i32 } undef, i1 %1448, 0
  %1450 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1441, i32 0, i32 2
  %1451 = load i32, i32* %1450, align 4
  %1452 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1441, i32 0, i32 1
  %1453 = load i32, i32* %1452, align 4
  %1454 = insertvalue { i1, i32, i32 } %1449, i32 %1453, 1
  %1455 = insertvalue { i1, i32, i32 } %1454, i32 %1451, 2
  %1456 = call i64 @nish_arena_mark()
  %1457 = call i8* @show({ i1, i32, i32 } %1455)
  %1458 = call i8* @nish_arena_keep(i64 %1456, i8* %1457)
  %1459 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.22 to i8*), i8* %1458)
  call void @nish_print(i8* %1459)
  %1460 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1461 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1460, i64 0, i32 0
  %1462 = load i64, i64* %1461, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1463 = icmp ult i64 0, %1462
  br i1 %1463, label %bounds.ok.7, label %bounds.fail.7

bounds.fail.7:
  call void @nish_panic_index(i64 0, i64 %1462)
  unreachable

bounds.ok.7:
  %1464 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1460, i64 0, i32 2
  %1465 = load i8*, i8** %1464, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1466 = bitcast i8* %1465 to i32*
  %1467 = getelementptr inbounds i32, i32* %1466, i64 0
  store i32 0, i32* %1467, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %1468 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1469 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1468, i64 0, i32 0
  %1470 = load i64, i64* %1469, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1471 = icmp ult i64 64, %1470
  br i1 %1471, label %bounds.ok.8, label %bounds.fail.8

bounds.fail.8:
  call void @nish_panic_index(i64 64, i64 %1470)
  unreachable

bounds.ok.8:
  %1472 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1468, i64 0, i32 2
  %1473 = load i8*, i8** %1472, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1474 = bitcast i8* %1473 to i32*
  %1475 = getelementptr inbounds i32, i32* %1474, i64 64
  store i32 18, i32* %1475, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %1476 = load i32, i32* %a.addr, align 4
  %1477 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %1478 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1479 = load %struct.nish_array*, %struct.nish_array** %ones.addr, align 8
  %1480 = load %struct.nish_array*, %struct.nish_array** %mixed.addr, align 8
  %1481 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1482 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1483 = call i32 @nish_udp_send_batch(i32 %1476, %struct.nish_array* %1477, %struct.nish_array* %1478, %struct.nish_array* %1479, %struct.nish_array* %1480, %struct.nish_array* %1481, %struct.nish_array* %1482, i32 70)
  %1484 = call i8* @nish_alloc_struct(i64 12)
  %1485 = bitcast i8* %1484 to %struct.nish_result.i32.i32*
  %1486 = icmp sge i32 %1483, 0
  %1487 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1485, i32 0, i32 0
  store i1 %1486, i1* %1487, align 1
  %1488 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1485, i32 0, i32 1
  store i32 %1483, i32* %1488, align 4
  %1489 = sub i32 0, %1483
  %1490 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1485, i32 0, i32 2
  store i32 %1489, i32* %1490, align 4
  %1491 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1485, i32 0, i32 0
  %1492 = load i1, i1* %1491, align 1
  %1493 = insertvalue { i1, i32, i32 } undef, i1 %1492, 0
  %1494 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1485, i32 0, i32 2
  %1495 = load i32, i32* %1494, align 4
  %1496 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1485, i32 0, i32 1
  %1497 = load i32, i32* %1496, align 4
  %1498 = insertvalue { i1, i32, i32 } %1493, i32 %1497, 1
  %1499 = insertvalue { i1, i32, i32 } %1498, i32 %1495, 2
  %1500 = call i64 @nish_arena_mark()
  %1501 = call i8* @show({ i1, i32, i32 } %1499)
  %1502 = call i8* @nish_arena_keep(i64 %1500, i8* %1501)
  %1503 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.23 to i8*), i8* %1502)
  call void @nish_print(i8* %1503)
  %1504 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1505 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1504, i64 0, i32 0
  %1506 = load i64, i64* %1505, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1507 = icmp ult i64 64, %1506
  br i1 %1507, label %bounds.ok.9, label %bounds.fail.9

bounds.fail.9:
  call void @nish_panic_index(i64 64, i64 %1506)
  unreachable

bounds.ok.9:
  %1508 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1504, i64 0, i32 2
  %1509 = load i8*, i8** %1508, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1510 = bitcast i8* %1509 to i32*
  %1511 = getelementptr inbounds i32, i32* %1510, i64 64
  store i32 0, i32* %1511, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %1512 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1513 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1512, i64 0, i32 0
  %1514 = load i64, i64* %1513, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1515 = icmp ult i64 66, %1514
  br i1 %1515, label %bounds.ok.10, label %bounds.fail.10

bounds.fail.10:
  call void @nish_panic_index(i64 66, i64 %1514)
  unreachable

bounds.ok.10:
  %1516 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1512, i64 0, i32 2
  %1517 = load i8*, i8** %1516, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1518 = bitcast i8* %1517 to i32*
  %1519 = getelementptr inbounds i32, i32* %1518, i64 66
  store i32 18, i32* %1519, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %1520 = load i32, i32* %a.addr, align 4
  %1521 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %1522 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1523 = load %struct.nish_array*, %struct.nish_array** %ones.addr, align 8
  %1524 = load %struct.nish_array*, %struct.nish_array** %mixed.addr, align 8
  %1525 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1526 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1527 = call i32 @nish_udp_send_batch(i32 %1520, %struct.nish_array* %1521, %struct.nish_array* %1522, %struct.nish_array* %1523, %struct.nish_array* %1524, %struct.nish_array* %1525, %struct.nish_array* %1526, i32 70)
  %1528 = call i8* @nish_alloc_struct(i64 12)
  %1529 = bitcast i8* %1528 to %struct.nish_result.i32.i32*
  %1530 = icmp sge i32 %1527, 0
  %1531 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1529, i32 0, i32 0
  store i1 %1530, i1* %1531, align 1
  %1532 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1529, i32 0, i32 1
  store i32 %1527, i32* %1532, align 4
  %1533 = sub i32 0, %1527
  %1534 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1529, i32 0, i32 2
  store i32 %1533, i32* %1534, align 4
  %1535 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1529, i32 0, i32 0
  %1536 = load i1, i1* %1535, align 1
  %1537 = insertvalue { i1, i32, i32 } undef, i1 %1536, 0
  %1538 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1529, i32 0, i32 2
  %1539 = load i32, i32* %1538, align 4
  %1540 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1529, i32 0, i32 1
  %1541 = load i32, i32* %1540, align 4
  %1542 = insertvalue { i1, i32, i32 } %1537, i32 %1541, 1
  %1543 = insertvalue { i1, i32, i32 } %1542, i32 %1539, 2
  %1544 = call i64 @nish_arena_mark()
  %1545 = call i8* @show({ i1, i32, i32 } %1543)
  %1546 = call i8* @nish_arena_keep(i64 %1544, i8* %1545)
  %1547 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.24 to i8*), i8* %1546)
  call void @nish_print(i8* %1547)
  %1548 = load i32, i32* %a.addr, align 4
  %1549 = call i32 @nish_net_close(i32 %1548)
  %1550 = load i32, i32* %b.addr, align 4
  %1551 = call i32 @nish_net_close(i32 %1550)
  %1552 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1549, i32 %1551)
  %1553 = extractvalue { i32, i1 } %1552, 0
  %1554 = extractvalue { i32, i1 } %1552, 1
  br i1 %1554, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %1555 = load i32, i32* %c.addr, align 4
  %1556 = call i32 @nish_net_close(i32 %1555)
  %1557 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1553, i32 %1556)
  %1558 = extractvalue { i32, i1 } %1557, 0
  %1559 = extractvalue { i32, i1 } %1557, 1
  br i1 %1559, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %1560 = load i32, i32* %d.addr, align 4
  %1561 = call i32 @nish_net_close(i32 %1560)
  %1562 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1558, i32 %1561)
  %1563 = extractvalue { i32, i1 } %1562, 0
  %1564 = extractvalue { i32, i1 } %1562, 1
  br i1 %1564, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  %1565 = call i8* @nish_str_from_i32(i32 %1563)
  call void @nish_print(i8* %1565)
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
