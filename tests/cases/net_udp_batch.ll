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
  %890 = call i32 @nish_udp_recv_batch(i32 %885, %struct.nish_array* %886, i32 %887, i32 2, %struct.nish_array* %888, %struct.nish_array* %889)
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
  %910 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.16 to i8*), i8* %909)
  %911 = call i8* @nish_str_concat(i8* %910, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %912 = load i32, i32* %c.addr, align 4
  %913 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %914 = load i32, i32* %stride.addr, align 4
  %915 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %916 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %917 = call i32 @nish_udp_recv_batch(i32 %912, %struct.nish_array* %913, i32 %914, i32 2, %struct.nish_array* %915, %struct.nish_array* %916)
  %918 = call i8* @nish_alloc_struct(i64 12)
  %919 = bitcast i8* %918 to %struct.nish_result.i32.i32*
  %920 = icmp sge i32 %917, 0
  %921 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %919, i32 0, i32 0
  store i1 %920, i1* %921, align 1
  %922 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %919, i32 0, i32 1
  store i32 %917, i32* %922, align 4
  %923 = sub i32 0, %917
  %924 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %919, i32 0, i32 2
  store i32 %923, i32* %924, align 4
  %925 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %919, i32 0, i32 0
  %926 = load i1, i1* %925, align 1
  %927 = insertvalue { i1, i32, i32 } undef, i1 %926, 0
  %928 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %919, i32 0, i32 2
  %929 = load i32, i32* %928, align 4
  %930 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %919, i32 0, i32 1
  %931 = load i32, i32* %930, align 4
  %932 = insertvalue { i1, i32, i32 } %927, i32 %931, 1
  %933 = insertvalue { i1, i32, i32 } %932, i32 %929, 2
  %934 = call i64 @nish_arena_mark()
  %935 = call i8* @show({ i1, i32, i32 } %933)
  %936 = call i8* @nish_arena_keep(i64 %934, i8* %935)
  %937 = call i8* @nish_str_concat(i8* %911, i8* %936)
  call void @nish_print(i8* %937)
  %938 = load i32, i32* %a.addr, align 4
  %939 = load %struct.nish_array*, %struct.nish_array** %ten.addr, align 8
  %940 = load %struct.nish_array*, %struct.nish_array** %toB.addr, align 8
  %941 = add i64 0, 5
  %942 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %939, i64 0, i32 0
  %943 = load i64, i64* %942, align 8
  %944 = icmp ule i64 0, %941
  %945 = icmp ule i64 %941, %943
  %946 = and i1 %944, %945
  br i1 %946, label %net.ok.1, label %net.fail.1

net.fail.1:
  call void @nish_panic_slice(i64 0, i64 %941, i64 %943)
  unreachable

net.ok.1:
  %947 = call i32 @nish_udp_send_to(i32 %938, %struct.nish_array* %939, i64 0, i64 5, %struct.nish_array* %940, i32 0, i32 0)
  %948 = load i32, i32* %b.addr, align 4
  %949 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %950 = load i32, i32* %stride.addr, align 4
  %951 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %952 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %953 = call i32 @nish_udp_recv_batch(i32 %948, %struct.nish_array* %949, i32 %950, i32 -1, %struct.nish_array* %951, %struct.nish_array* %952)
  %954 = call i8* @nish_alloc_struct(i64 12)
  %955 = bitcast i8* %954 to %struct.nish_result.i32.i32*
  %956 = icmp sge i32 %953, 0
  %957 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %955, i32 0, i32 0
  store i1 %956, i1* %957, align 1
  %958 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %955, i32 0, i32 1
  store i32 %953, i32* %958, align 4
  %959 = sub i32 0, %953
  %960 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %955, i32 0, i32 2
  store i32 %959, i32* %960, align 4
  %961 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %955, i32 0, i32 0
  %962 = load i1, i1* %961, align 1
  %963 = insertvalue { i1, i32, i32 } undef, i1 %962, 0
  %964 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %955, i32 0, i32 2
  %965 = load i32, i32* %964, align 4
  %966 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %955, i32 0, i32 1
  %967 = load i32, i32* %966, align 4
  %968 = insertvalue { i1, i32, i32 } %963, i32 %967, 1
  %969 = insertvalue { i1, i32, i32 } %968, i32 %965, 2
  %970 = call i64 @nish_arena_mark()
  %971 = call i8* @show({ i1, i32, i32 } %969)
  %972 = call i8* @nish_arena_keep(i64 %970, i8* %971)
  call void @nish_print(i8* %972)
  %973 = load i32, i32* %b.addr, align 4
  %974 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %975 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %976 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %977 = call i32 @nish_udp_recv_batch(i32 %973, %struct.nish_array* %974, i32 -1, i32 2, %struct.nish_array* %975, %struct.nish_array* %976)
  %978 = call i8* @nish_alloc_struct(i64 12)
  %979 = bitcast i8* %978 to %struct.nish_result.i32.i32*
  %980 = icmp sge i32 %977, 0
  %981 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %979, i32 0, i32 0
  store i1 %980, i1* %981, align 1
  %982 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %979, i32 0, i32 1
  store i32 %977, i32* %982, align 4
  %983 = sub i32 0, %977
  %984 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %979, i32 0, i32 2
  store i32 %983, i32* %984, align 4
  %985 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %979, i32 0, i32 0
  %986 = load i1, i1* %985, align 1
  %987 = insertvalue { i1, i32, i32 } undef, i1 %986, 0
  %988 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %979, i32 0, i32 2
  %989 = load i32, i32* %988, align 4
  %990 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %979, i32 0, i32 1
  %991 = load i32, i32* %990, align 4
  %992 = insertvalue { i1, i32, i32 } %987, i32 %991, 1
  %993 = insertvalue { i1, i32, i32 } %992, i32 %989, 2
  %994 = call i64 @nish_arena_mark()
  %995 = call i8* @show({ i1, i32, i32 } %993)
  %996 = call i8* @nish_arena_keep(i64 %994, i8* %995)
  call void @nish_print(i8* %996)
  %997 = load i32, i32* %b.addr, align 4
  %998 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %999 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1000 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1001 = call i32 @nish_udp_recv_batch(i32 %997, %struct.nish_array* %998, i32 0, i32 2, %struct.nish_array* %999, %struct.nish_array* %1000)
  %1002 = call i8* @nish_alloc_struct(i64 12)
  %1003 = bitcast i8* %1002 to %struct.nish_result.i32.i32*
  %1004 = icmp sge i32 %1001, 0
  %1005 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1003, i32 0, i32 0
  store i1 %1004, i1* %1005, align 1
  %1006 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1003, i32 0, i32 1
  store i32 %1001, i32* %1006, align 4
  %1007 = sub i32 0, %1001
  %1008 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1003, i32 0, i32 2
  store i32 %1007, i32* %1008, align 4
  %1009 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1003, i32 0, i32 0
  %1010 = load i1, i1* %1009, align 1
  %1011 = insertvalue { i1, i32, i32 } undef, i1 %1010, 0
  %1012 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1003, i32 0, i32 2
  %1013 = load i32, i32* %1012, align 4
  %1014 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1003, i32 0, i32 1
  %1015 = load i32, i32* %1014, align 4
  %1016 = insertvalue { i1, i32, i32 } %1011, i32 %1015, 1
  %1017 = insertvalue { i1, i32, i32 } %1016, i32 %1013, 2
  %1018 = call i64 @nish_arena_mark()
  %1019 = call i8* @show({ i1, i32, i32 } %1017)
  %1020 = call i8* @nish_arena_keep(i64 %1018, i8* %1019)
  call void @nish_print(i8* %1020)
  %1021 = load i32, i32* %b.addr, align 4
  %1022 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1023 = load i32, i32* %stride.addr, align 4
  %1024 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1025 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1026 = call i32 @nish_udp_recv_batch(i32 %1021, %struct.nish_array* %1022, i32 %1023, i32 201, %struct.nish_array* %1024, %struct.nish_array* %1025)
  %1027 = call i8* @nish_alloc_struct(i64 12)
  %1028 = bitcast i8* %1027 to %struct.nish_result.i32.i32*
  %1029 = icmp sge i32 %1026, 0
  %1030 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1028, i32 0, i32 0
  store i1 %1029, i1* %1030, align 1
  %1031 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1028, i32 0, i32 1
  store i32 %1026, i32* %1031, align 4
  %1032 = sub i32 0, %1026
  %1033 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1028, i32 0, i32 2
  store i32 %1032, i32* %1033, align 4
  %1034 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1028, i32 0, i32 0
  %1035 = load i1, i1* %1034, align 1
  %1036 = insertvalue { i1, i32, i32 } undef, i1 %1035, 0
  %1037 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1028, i32 0, i32 2
  %1038 = load i32, i32* %1037, align 4
  %1039 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1028, i32 0, i32 1
  %1040 = load i32, i32* %1039, align 4
  %1041 = insertvalue { i1, i32, i32 } %1036, i32 %1040, 1
  %1042 = insertvalue { i1, i32, i32 } %1041, i32 %1038, 2
  %1043 = call i64 @nish_arena_mark()
  %1044 = call i8* @show({ i1, i32, i32 } %1042)
  %1045 = call i8* @nish_arena_keep(i64 %1043, i8* %1044)
  call void @nish_print(i8* %1045)
  %1046 = load i32, i32* %b.addr, align 4
  %1047 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1048 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1049 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1050 = call i32 @nish_udp_recv_batch(i32 %1046, %struct.nish_array* %1047, i32 1073741824, i32 4, %struct.nish_array* %1048, %struct.nish_array* %1049)
  %1051 = call i8* @nish_alloc_struct(i64 12)
  %1052 = bitcast i8* %1051 to %struct.nish_result.i32.i32*
  %1053 = icmp sge i32 %1050, 0
  %1054 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1052, i32 0, i32 0
  store i1 %1053, i1* %1054, align 1
  %1055 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1052, i32 0, i32 1
  store i32 %1050, i32* %1055, align 4
  %1056 = sub i32 0, %1050
  %1057 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1052, i32 0, i32 2
  store i32 %1056, i32* %1057, align 4
  %1058 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1052, i32 0, i32 0
  %1059 = load i1, i1* %1058, align 1
  %1060 = insertvalue { i1, i32, i32 } undef, i1 %1059, 0
  %1061 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1052, i32 0, i32 2
  %1062 = load i32, i32* %1061, align 4
  %1063 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1052, i32 0, i32 1
  %1064 = load i32, i32* %1063, align 4
  %1065 = insertvalue { i1, i32, i32 } %1060, i32 %1064, 1
  %1066 = insertvalue { i1, i32, i32 } %1065, i32 %1062, 2
  %1067 = call i64 @nish_arena_mark()
  %1068 = call i8* @show({ i1, i32, i32 } %1066)
  %1069 = call i8* @nish_arena_keep(i64 %1067, i8* %1068)
  call void @nish_print(i8* %1069)
  %1070 = load i32, i32* %b.addr, align 4
  %1071 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1072 = load i32, i32* %stride.addr, align 4
  %1073 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %1074 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1075 = call i32 @nish_udp_recv_batch(i32 %1070, %struct.nish_array* %1071, i32 %1072, i32 2, %struct.nish_array* %1073, %struct.nish_array* %1074)
  %1076 = call i8* @nish_alloc_struct(i64 12)
  %1077 = bitcast i8* %1076 to %struct.nish_result.i32.i32*
  %1078 = icmp sge i32 %1075, 0
  %1079 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1077, i32 0, i32 0
  store i1 %1078, i1* %1079, align 1
  %1080 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1077, i32 0, i32 1
  store i32 %1075, i32* %1080, align 4
  %1081 = sub i32 0, %1075
  %1082 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1077, i32 0, i32 2
  store i32 %1081, i32* %1082, align 4
  %1083 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1077, i32 0, i32 0
  %1084 = load i1, i1* %1083, align 1
  %1085 = insertvalue { i1, i32, i32 } undef, i1 %1084, 0
  %1086 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1077, i32 0, i32 2
  %1087 = load i32, i32* %1086, align 4
  %1088 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1077, i32 0, i32 1
  %1089 = load i32, i32* %1088, align 4
  %1090 = insertvalue { i1, i32, i32 } %1085, i32 %1089, 1
  %1091 = insertvalue { i1, i32, i32 } %1090, i32 %1087, 2
  %1092 = call i64 @nish_arena_mark()
  %1093 = call i8* @show({ i1, i32, i32 } %1091)
  %1094 = call i8* @nish_arena_keep(i64 %1092, i8* %1093)
  call void @nish_print(i8* %1094)
  %1095 = load i32, i32* %b.addr, align 4
  %1096 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1097 = load i32, i32* %stride.addr, align 4
  %1098 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1099 = load %struct.nish_array*, %struct.nish_array** %toB.addr, align 8
  %1100 = call i32 @nish_udp_recv_batch(i32 %1095, %struct.nish_array* %1096, i32 %1097, i32 2, %struct.nish_array* %1098, %struct.nish_array* %1099)
  %1101 = call i8* @nish_alloc_struct(i64 12)
  %1102 = bitcast i8* %1101 to %struct.nish_result.i32.i32*
  %1103 = icmp sge i32 %1100, 0
  %1104 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1102, i32 0, i32 0
  store i1 %1103, i1* %1104, align 1
  %1105 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1102, i32 0, i32 1
  store i32 %1100, i32* %1105, align 4
  %1106 = sub i32 0, %1100
  %1107 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1102, i32 0, i32 2
  store i32 %1106, i32* %1107, align 4
  %1108 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1102, i32 0, i32 0
  %1109 = load i1, i1* %1108, align 1
  %1110 = insertvalue { i1, i32, i32 } undef, i1 %1109, 0
  %1111 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1102, i32 0, i32 2
  %1112 = load i32, i32* %1111, align 4
  %1113 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1102, i32 0, i32 1
  %1114 = load i32, i32* %1113, align 4
  %1115 = insertvalue { i1, i32, i32 } %1110, i32 %1114, 1
  %1116 = insertvalue { i1, i32, i32 } %1115, i32 %1112, 2
  %1117 = call i64 @nish_arena_mark()
  %1118 = call i8* @show({ i1, i32, i32 } %1116)
  %1119 = call i8* @nish_arena_keep(i64 %1117, i8* %1118)
  call void @nish_print(i8* %1119)
  %1120 = load i32, i32* %b.addr, align 4
  %1121 = load %struct.nish_array*, %struct.nish_array** %many.addr, align 8
  %1122 = load i32, i32* %stride.addr, align 4
  %1123 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1124 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %1125 = call i32 @nish_udp_recv_batch(i32 %1120, %struct.nish_array* %1121, i32 %1122, i32 2, %struct.nish_array* %1123, %struct.nish_array* %1124)
  %1126 = call i8* @nish_alloc_struct(i64 12)
  %1127 = bitcast i8* %1126 to %struct.nish_result.i32.i32*
  %1128 = icmp sge i32 %1125, 0
  %1129 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1127, i32 0, i32 0
  store i1 %1128, i1* %1129, align 1
  %1130 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1127, i32 0, i32 1
  store i32 %1125, i32* %1130, align 4
  %1131 = sub i32 0, %1125
  %1132 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1127, i32 0, i32 2
  store i32 %1131, i32* %1132, align 4
  %1133 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1127, i32 0, i32 0
  %1134 = load i1, i1* %1133, align 1
  %1135 = insertvalue { i1, i32, i32 } undef, i1 %1134, 0
  %1136 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1127, i32 0, i32 2
  %1137 = load i32, i32* %1136, align 4
  %1138 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1127, i32 0, i32 1
  %1139 = load i32, i32* %1138, align 4
  %1140 = insertvalue { i1, i32, i32 } %1135, i32 %1139, 1
  %1141 = insertvalue { i1, i32, i32 } %1140, i32 %1137, 2
  %1142 = call i64 @nish_arena_mark()
  %1143 = call i8* @show({ i1, i32, i32 } %1141)
  %1144 = call i8* @nish_arena_keep(i64 %1142, i8* %1143)
  %1145 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.17 to i8*), i8* %1144)
  %1146 = call i8* @nish_str_concat(i8* %1145, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %1147 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %1148 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1147, i64 0, i32 0
  %1149 = load i64, i64* %1148, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1150 = icmp ult i64 0, %1149
  br i1 %1150, label %bounds.ok.6, label %bounds.fail.6

bounds.fail.6:
  call void @nish_panic_index(i64 0, i64 %1149)
  unreachable

bounds.ok.6:
  %1151 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1147, i64 0, i32 2
  %1152 = load i8*, i8** %1151, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1153 = bitcast i8* %1152 to i32*
  %1154 = getelementptr inbounds i32, i32* %1153, i64 0
  %1155 = load i32, i32* %1154, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %1156 = call i8* @nish_str_from_i32(i32 %1155)
  %1157 = call i8* @nish_str_concat(i8* %1146, i8* %1156)
  call void @nish_print(i8* %1157)
  %1158 = call i8* @nish_alloc_struct(i64 24)
  %1159 = bitcast i8* %1158 to %struct.nish_array*
  %1160 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1159, i64 0, i32 0
  store i64 0, i64* %1160, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1161 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1159, i64 0, i32 1
  store i64 0, i64* %1161, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1162 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1159, i64 0, i32 2
  store i8* null, i8** %1162, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1159, %struct.nish_array** %empty.addr, align 8
  %1163 = call i8* @nish_alloc_struct(i64 24)
  %1164 = bitcast i8* %1163 to %struct.nish_array*
  %1165 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1164, i64 0, i32 0
  store i64 0, i64* %1165, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1166 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1164, i64 0, i32 1
  store i64 0, i64* %1166, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1167 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1164, i64 0, i32 2
  store i8* null, i8** %1167, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1164, %struct.nish_array** %none.addr, align 8
  %1168 = load i32, i32* %a.addr, align 4
  %1169 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %1170 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1171 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1172 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %1173 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1174 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1175 = call i32 @nish_udp_send_batch(i32 %1168, %struct.nish_array* %1169, %struct.nish_array* %1170, %struct.nish_array* %1171, %struct.nish_array* %1172, %struct.nish_array* %1173, %struct.nish_array* %1174, i32 0)
  %1176 = call i8* @nish_alloc_struct(i64 12)
  %1177 = bitcast i8* %1176 to %struct.nish_result.i32.i32*
  %1178 = icmp sge i32 %1175, 0
  %1179 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1177, i32 0, i32 0
  store i1 %1178, i1* %1179, align 1
  %1180 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1177, i32 0, i32 1
  store i32 %1175, i32* %1180, align 4
  %1181 = sub i32 0, %1175
  %1182 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1177, i32 0, i32 2
  store i32 %1181, i32* %1182, align 4
  %1183 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1177, i32 0, i32 0
  %1184 = load i1, i1* %1183, align 1
  %1185 = insertvalue { i1, i32, i32 } undef, i1 %1184, 0
  %1186 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1177, i32 0, i32 2
  %1187 = load i32, i32* %1186, align 4
  %1188 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1177, i32 0, i32 1
  %1189 = load i32, i32* %1188, align 4
  %1190 = insertvalue { i1, i32, i32 } %1185, i32 %1189, 1
  %1191 = insertvalue { i1, i32, i32 } %1190, i32 %1187, 2
  %1192 = call i64 @nish_arena_mark()
  %1193 = call i8* @show({ i1, i32, i32 } %1191)
  %1194 = call i8* @nish_arena_keep(i64 %1192, i8* %1193)
  %1195 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.18 to i8*), i8* %1194)
  %1196 = call i8* @nish_str_concat(i8* %1195, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %1197 = load i32, i32* %b.addr, align 4
  %1198 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %1199 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %1200 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %1201 = call i32 @nish_udp_recv_batch(i32 %1197, %struct.nish_array* %1198, i32 0, i32 0, %struct.nish_array* %1199, %struct.nish_array* %1200)
  %1202 = call i8* @nish_alloc_struct(i64 12)
  %1203 = bitcast i8* %1202 to %struct.nish_result.i32.i32*
  %1204 = icmp sge i32 %1201, 0
  %1205 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1203, i32 0, i32 0
  store i1 %1204, i1* %1205, align 1
  %1206 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1203, i32 0, i32 1
  store i32 %1201, i32* %1206, align 4
  %1207 = sub i32 0, %1201
  %1208 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1203, i32 0, i32 2
  store i32 %1207, i32* %1208, align 4
  %1209 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1203, i32 0, i32 0
  %1210 = load i1, i1* %1209, align 1
  %1211 = insertvalue { i1, i32, i32 } undef, i1 %1210, 0
  %1212 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1203, i32 0, i32 2
  %1213 = load i32, i32* %1212, align 4
  %1214 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1203, i32 0, i32 1
  %1215 = load i32, i32* %1214, align 4
  %1216 = insertvalue { i1, i32, i32 } %1211, i32 %1215, 1
  %1217 = insertvalue { i1, i32, i32 } %1216, i32 %1213, 2
  %1218 = call i64 @nish_arena_mark()
  %1219 = call i8* @show({ i1, i32, i32 } %1217)
  %1220 = call i8* @nish_arena_keep(i64 %1218, i8* %1219)
  %1221 = call i8* @nish_str_concat(i8* %1196, i8* %1220)
  call void @nish_print(i8* %1221)
  %1222 = call i8* @nish_alloc_struct(i64 24)
  %1223 = bitcast i8* %1222 to %struct.nish_array*
  %1224 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1223, i64 0, i32 0
  store i64 1024, i64* %1224, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1225 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1223, i64 0, i32 1
  store i64 1024, i64* %1225, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1226 = call i8* @nish_alloc_struct(i64 1024)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1226, i8 0, i64 1024, i1 false), !alias.scope !4, !noalias !3
  %1227 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1223, i64 0, i32 2
  store i8* %1226, i8** %1227, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1223, %struct.nish_array** %wide.addr, align 8
  %1228 = call i8* @nish_alloc_struct(i64 24)
  %1229 = bitcast i8* %1228 to %struct.nish_array*
  %1230 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1229, i64 0, i32 0
  store i64 1023, i64* %1230, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1231 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1229, i64 0, i32 1
  store i64 1023, i64* %1231, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1232 = call i8* @nish_alloc_struct(i64 1023)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1232, i8 0, i64 1023, i1 false), !alias.scope !4, !noalias !3
  %1233 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1229, i64 0, i32 2
  store i8* %1232, i8** %1233, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1229, %struct.nish_array** %narrow.addr, align 8
  %1234 = call i8* @nish_alloc_struct(i64 24)
  %1235 = bitcast i8* %1234 to %struct.nish_array*
  %1236 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1235, i64 0, i32 0
  store i64 1024, i64* %1236, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1237 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1235, i64 0, i32 1
  store i64 1024, i64* %1237, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1238 = mul i64 1024, 4
  %1239 = call i8* @nish_alloc_struct(i64 %1238)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1239, i8 0, i64 %1238, i1 false), !alias.scope !4, !noalias !3
  %1240 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1235, i64 0, i32 2
  store i8* %1239, i8** %1240, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1235, %struct.nish_array** %wideLens.addr, align 8
  %1241 = mul nsw i32 1024, 18
  %1242 = sext i32 %1241 to i64
  %1243 = icmp ule i64 %1242, 2147483647
  br i1 %1243, label %len.ok.2, label %len.fail.2

len.fail.2:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.9 to i8*))
  unreachable

len.ok.2:
  %1244 = call i8* @nish_alloc_struct(i64 24)
  %1245 = bitcast i8* %1244 to %struct.nish_array*
  %1246 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1245, i64 0, i32 0
  store i64 %1242, i64* %1246, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1247 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1245, i64 0, i32 1
  store i64 %1242, i64* %1247, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1248 = call i8* @nish_alloc_struct(i64 %1242)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1248, i8 0, i64 %1242, i1 false), !alias.scope !4, !noalias !3
  %1249 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1245, i64 0, i32 2
  store i8* %1248, i8** %1249, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1245, %struct.nish_array** %wideFrom.addr, align 8
  %1250 = load i32, i32* %b.addr, align 4
  %1251 = load %struct.nish_array*, %struct.nish_array** %wide.addr, align 8
  %1252 = load %struct.nish_array*, %struct.nish_array** %wideLens.addr, align 8
  %1253 = load %struct.nish_array*, %struct.nish_array** %wideFrom.addr, align 8
  %1254 = call i32 @nish_udp_recv_batch(i32 %1250, %struct.nish_array* %1251, i32 1, i32 2000, %struct.nish_array* %1252, %struct.nish_array* %1253)
  %1255 = call i8* @nish_alloc_struct(i64 12)
  %1256 = bitcast i8* %1255 to %struct.nish_result.i32.i32*
  %1257 = icmp sge i32 %1254, 0
  %1258 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1256, i32 0, i32 0
  store i1 %1257, i1* %1258, align 1
  %1259 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1256, i32 0, i32 1
  store i32 %1254, i32* %1259, align 4
  %1260 = sub i32 0, %1254
  %1261 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1256, i32 0, i32 2
  store i32 %1260, i32* %1261, align 4
  %1262 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1256, i32 0, i32 0
  %1263 = load i1, i1* %1262, align 1
  %1264 = insertvalue { i1, i32, i32 } undef, i1 %1263, 0
  %1265 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1256, i32 0, i32 2
  %1266 = load i32, i32* %1265, align 4
  %1267 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1256, i32 0, i32 1
  %1268 = load i32, i32* %1267, align 4
  %1269 = insertvalue { i1, i32, i32 } %1264, i32 %1268, 1
  %1270 = insertvalue { i1, i32, i32 } %1269, i32 %1266, 2
  %1271 = call i64 @nish_arena_mark()
  %1272 = call i8* @show({ i1, i32, i32 } %1270)
  %1273 = call i8* @nish_arena_keep(i64 %1271, i8* %1272)
  %1274 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.19 to i8*), i8* %1273)
  %1275 = call i8* @nish_str_concat(i8* %1274, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %1276 = load i32, i32* %b.addr, align 4
  %1277 = load %struct.nish_array*, %struct.nish_array** %narrow.addr, align 8
  %1278 = load %struct.nish_array*, %struct.nish_array** %wideLens.addr, align 8
  %1279 = load %struct.nish_array*, %struct.nish_array** %wideFrom.addr, align 8
  %1280 = call i32 @nish_udp_recv_batch(i32 %1276, %struct.nish_array* %1277, i32 1, i32 2000, %struct.nish_array* %1278, %struct.nish_array* %1279)
  %1281 = call i8* @nish_alloc_struct(i64 12)
  %1282 = bitcast i8* %1281 to %struct.nish_result.i32.i32*
  %1283 = icmp sge i32 %1280, 0
  %1284 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1282, i32 0, i32 0
  store i1 %1283, i1* %1284, align 1
  %1285 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1282, i32 0, i32 1
  store i32 %1280, i32* %1285, align 4
  %1286 = sub i32 0, %1280
  %1287 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1282, i32 0, i32 2
  store i32 %1286, i32* %1287, align 4
  %1288 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1282, i32 0, i32 0
  %1289 = load i1, i1* %1288, align 1
  %1290 = insertvalue { i1, i32, i32 } undef, i1 %1289, 0
  %1291 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1282, i32 0, i32 2
  %1292 = load i32, i32* %1291, align 4
  %1293 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1282, i32 0, i32 1
  %1294 = load i32, i32* %1293, align 4
  %1295 = insertvalue { i1, i32, i32 } %1290, i32 %1294, 1
  %1296 = insertvalue { i1, i32, i32 } %1295, i32 %1292, 2
  %1297 = call i64 @nish_arena_mark()
  %1298 = call i8* @show({ i1, i32, i32 } %1296)
  %1299 = call i8* @nish_arena_keep(i64 %1297, i8* %1298)
  %1300 = call i8* @nish_str_concat(i8* %1275, i8* %1299)
  call void @nish_print(i8* %1300)
  %1301 = call i32 @nish_udp_bind(i8* bitcast ({ i64, [10 x i8] }* @.str.2 to i8*), i32 0, i32 0)
  store i32 %1301, i32* %d.addr, align 4
  %1302 = sext i32 18 to i64
  %1303 = call i8* @nish_alloc_struct(i64 24)
  %1304 = bitcast i8* %1303 to %struct.nish_array*
  %1305 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1304, i64 0, i32 0
  store i64 %1302, i64* %1305, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1306 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1304, i64 0, i32 1
  store i64 %1302, i64* %1306, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1307 = call i8* @nish_alloc_struct(i64 %1302)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1307, i8 0, i64 %1302, i1 false), !alias.scope !4, !noalias !3
  %1308 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1304, i64 0, i32 2
  store i8* %1307, i8** %1308, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1304, %struct.nish_array** %toD.addr, align 8
  %1309 = sext i32 18 to i64
  %1310 = call i8* @nish_alloc_struct(i64 24)
  %1311 = bitcast i8* %1310 to %struct.nish_array*
  %1312 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1311, i64 0, i32 0
  store i64 %1309, i64* %1312, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1313 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1311, i64 0, i32 1
  store i64 %1309, i64* %1313, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1314 = call i8* @nish_alloc_struct(i64 %1309)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1314, i8 0, i64 %1309, i1 false), !alias.scope !4, !noalias !3
  %1315 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1311, i64 0, i32 2
  store i8* %1314, i8** %1315, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1311, %struct.nish_array** %v6.addr, align 8
  %1316 = load %struct.nish_array*, %struct.nish_array** %toD.addr, align 8
  %1317 = load i32, i32* %d.addr, align 4
  %1318 = call i32 @nish_net_local_port(i32 %1317)
  %1319 = call i32 @nish_net_address(%struct.nish_array* %1316, i8* bitcast ({ i64, [10 x i8] }* @.str.2 to i8*), i32 %1318)
  %1320 = load %struct.nish_array*, %struct.nish_array** %v6.addr, align 8
  %1321 = load i32, i32* %d.addr, align 4
  %1322 = call i32 @nish_net_local_port(i32 %1321)
  %1323 = call i32 @nish_net_address(%struct.nish_array* %1320, i8* bitcast ({ i64, [4 x i8] }* @.str.20 to i8*), i32 %1322)
  %1324 = call i8* @nish_alloc_struct(i64 24)
  %1325 = bitcast i8* %1324 to %struct.nish_array*
  %1326 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1325, i64 0, i32 0
  store i64 1100, i64* %1326, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1327 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1325, i64 0, i32 1
  store i64 1100, i64* %1327, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1328 = mul i64 1100, 4
  %1329 = call i8* @nish_alloc_struct(i64 %1328)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1329, i8 0, i64 %1328, i1 false), !alias.scope !4, !noalias !3
  %1330 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1325, i64 0, i32 2
  store i8* %1329, i8** %1330, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1325, %struct.nish_array** %zeros.addr, align 8
  %1331 = call i8* @nish_alloc_struct(i64 24)
  %1332 = bitcast i8* %1331 to %struct.nish_array*
  %1333 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1332, i64 0, i32 0
  store i64 1100, i64* %1333, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1334 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1332, i64 0, i32 1
  store i64 1100, i64* %1334, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1335 = mul i64 1100, 4
  %1336 = call i8* @nish_alloc_struct(i64 %1335)
  call void @llvm.memset.p0i8.i64(i8* align 8 %1336, i8 0, i64 %1335, i1 false), !alias.scope !4, !noalias !3
  %1337 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1332, i64 0, i32 2
  store i8* %1336, i8** %1337, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1332, %struct.nish_array** %ones.addr, align 8
  store i32 0, i32* %i.addr.3, align 4
  %1338 = load %struct.nish_array*, %struct.nish_array** %ones.addr, align 8
  %1339 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1338, i64 0, i32 2
  %1340 = load i8*, i8** %1339, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.3

for.cond.3:
  %1341 = load i32, i32* %i.addr.3, align 4
  %1342 = icmp slt i32 %1341, 1100
  br i1 %1342, label %for.body.3, label %for.end.3

for.body.3:
  %1343 = load i32, i32* %i.addr.3, align 4
  %1344 = sext i32 %1343 to i64
  %1345 = bitcast i8* %1340 to i32*
  %1346 = getelementptr inbounds i32, i32* %1345, i64 %1344
  store i32 1, i32* %1346, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  br label %for.inc.3

for.inc.3:
  %1347 = load i32, i32* %i.addr.3, align 4
  %1348 = add nsw i32 %1347, 1
  store i32 %1348, i32* %i.addr.3, align 4
  br label %for.cond.3

for.end.3:
  %1349 = load i32, i32* %a.addr, align 4
  %1350 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %1351 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1352 = load %struct.nish_array*, %struct.nish_array** %ones.addr, align 8
  %1353 = load %struct.nish_array*, %struct.nish_array** %toD.addr, align 8
  %1354 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1355 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1356 = call i32 @nish_udp_send_batch(i32 %1349, %struct.nish_array* %1350, %struct.nish_array* %1351, %struct.nish_array* %1352, %struct.nish_array* %1353, %struct.nish_array* %1354, %struct.nish_array* %1355, i32 1100)
  %1357 = call i8* @nish_alloc_struct(i64 12)
  %1358 = bitcast i8* %1357 to %struct.nish_result.i32.i32*
  %1359 = icmp sge i32 %1356, 0
  %1360 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1358, i32 0, i32 0
  store i1 %1359, i1* %1360, align 1
  %1361 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1358, i32 0, i32 1
  store i32 %1356, i32* %1361, align 4
  %1362 = sub i32 0, %1356
  %1363 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1358, i32 0, i32 2
  store i32 %1362, i32* %1363, align 4
  %1364 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1358, i32 0, i32 0
  %1365 = load i1, i1* %1364, align 1
  %1366 = insertvalue { i1, i32, i32 } undef, i1 %1365, 0
  %1367 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1358, i32 0, i32 2
  %1368 = load i32, i32* %1367, align 4
  %1369 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1358, i32 0, i32 1
  %1370 = load i32, i32* %1369, align 4
  %1371 = insertvalue { i1, i32, i32 } %1366, i32 %1370, 1
  %1372 = insertvalue { i1, i32, i32 } %1371, i32 %1368, 2
  %1373 = call i64 @nish_arena_mark()
  %1374 = call i8* @show({ i1, i32, i32 } %1372)
  %1375 = call i8* @nish_arena_keep(i64 %1373, i8* %1374)
  %1376 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.21 to i8*), i8* %1375)
  call void @nish_print(i8* %1376)
  %1377 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.19, i64 0, i32 0
  store i64 36, i64* %1377, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1378 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.19, i64 0, i32 1
  store i64 36, i64* %1378, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1379 = bitcast [36 x i8]* %arr.data.19 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %1379, i8 0, i64 36, i1 false), !alias.scope !4, !noalias !3
  %1380 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.19, i64 0, i32 2
  store i8* %1379, i8** %1380, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.19, %struct.nish_array** %mixed.addr, align 8
  %1381 = load %struct.nish_array*, %struct.nish_array** %mixed.addr, align 8
  %1382 = load %struct.nish_array*, %struct.nish_array** %toD.addr, align 8
  %1383 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1382, i64 0, i32 0
  %1384 = load i64, i64* %1383, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1385 = add i64 0, %1384
  %1386 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1381, i64 0, i32 0
  %1387 = load i64, i64* %1386, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1388 = icmp ule i64 0, %1385
  %1389 = icmp ule i64 %1385, %1387
  %1390 = and i1 %1388, %1389
  br i1 %1390, label %set.ok, label %set.fail

set.fail:
  call void @nish_panic_slice(i64 0, i64 %1385, i64 %1387)
  unreachable

set.ok:
  %1391 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1381, i64 0, i32 2
  %1392 = load i8*, i8** %1391, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1393 = bitcast i8* %1392 to i8*
  %1394 = getelementptr inbounds i8, i8* %1393, i64 0
  %1395 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1382, i64 0, i32 2
  %1396 = load i8*, i8** %1395, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1397 = bitcast i8* %1396 to i8*
  %1398 = getelementptr inbounds i8, i8* %1397, i64 0
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %1394, i8* %1398, i64 %1384, i1 false), !alias.scope !4, !noalias !3
  %1399 = load %struct.nish_array*, %struct.nish_array** %mixed.addr, align 8
  %1400 = load %struct.nish_array*, %struct.nish_array** %v6.addr, align 8
  %1401 = sext i32 18 to i64
  %1402 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1400, i64 0, i32 0
  %1403 = load i64, i64* %1402, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1404 = add i64 %1401, %1403
  %1405 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1399, i64 0, i32 0
  %1406 = load i64, i64* %1405, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1407 = icmp ule i64 %1401, %1404
  %1408 = icmp ule i64 %1404, %1406
  %1409 = and i1 %1407, %1408
  br i1 %1409, label %set.ok.1, label %set.fail.1

set.fail.1:
  call void @nish_panic_slice(i64 %1401, i64 %1404, i64 %1406)
  unreachable

set.ok.1:
  %1410 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1399, i64 0, i32 2
  %1411 = load i8*, i8** %1410, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1412 = bitcast i8* %1411 to i8*
  %1413 = getelementptr inbounds i8, i8* %1412, i64 %1401
  %1414 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1400, i64 0, i32 2
  %1415 = load i8*, i8** %1414, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1416 = bitcast i8* %1415 to i8*
  %1417 = getelementptr inbounds i8, i8* %1416, i64 0
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %1413, i8* %1417, i64 %1403, i1 false), !alias.scope !4, !noalias !3
  %1418 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.20, i64 0, i32 0
  store i64 70, i64* %1418, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1419 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.20, i64 0, i32 1
  store i64 70, i64* %1419, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %1420 = mul i64 70, 4
  %1421 = bitcast [70 x i32]* %arr.data.20 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %1421, i8 0, i64 %1420, i1 false), !alias.scope !4, !noalias !3
  %1422 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.20, i64 0, i32 2
  store i8* %1421, i8** %1422, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.20, %struct.nish_array** %at.addr, align 8
  %1423 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1424 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1423, i64 0, i32 2
  %1425 = load i8*, i8** %1424, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1426 = bitcast i8* %1425 to i32*
  %1427 = getelementptr inbounds i32, i32* %1426, i64 0
  store i32 18, i32* %1427, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %1428 = load i32, i32* %a.addr, align 4
  %1429 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %1430 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1431 = load %struct.nish_array*, %struct.nish_array** %ones.addr, align 8
  %1432 = load %struct.nish_array*, %struct.nish_array** %mixed.addr, align 8
  %1433 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1434 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1435 = call i32 @nish_udp_send_batch(i32 %1428, %struct.nish_array* %1429, %struct.nish_array* %1430, %struct.nish_array* %1431, %struct.nish_array* %1432, %struct.nish_array* %1433, %struct.nish_array* %1434, i32 70)
  %1436 = call i8* @nish_alloc_struct(i64 12)
  %1437 = bitcast i8* %1436 to %struct.nish_result.i32.i32*
  %1438 = icmp sge i32 %1435, 0
  %1439 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1437, i32 0, i32 0
  store i1 %1438, i1* %1439, align 1
  %1440 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1437, i32 0, i32 1
  store i32 %1435, i32* %1440, align 4
  %1441 = sub i32 0, %1435
  %1442 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1437, i32 0, i32 2
  store i32 %1441, i32* %1442, align 4
  %1443 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1437, i32 0, i32 0
  %1444 = load i1, i1* %1443, align 1
  %1445 = insertvalue { i1, i32, i32 } undef, i1 %1444, 0
  %1446 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1437, i32 0, i32 2
  %1447 = load i32, i32* %1446, align 4
  %1448 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1437, i32 0, i32 1
  %1449 = load i32, i32* %1448, align 4
  %1450 = insertvalue { i1, i32, i32 } %1445, i32 %1449, 1
  %1451 = insertvalue { i1, i32, i32 } %1450, i32 %1447, 2
  %1452 = call i64 @nish_arena_mark()
  %1453 = call i8* @show({ i1, i32, i32 } %1451)
  %1454 = call i8* @nish_arena_keep(i64 %1452, i8* %1453)
  %1455 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.22 to i8*), i8* %1454)
  call void @nish_print(i8* %1455)
  %1456 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1457 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1456, i64 0, i32 0
  %1458 = load i64, i64* %1457, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1459 = icmp ult i64 0, %1458
  br i1 %1459, label %bounds.ok.7, label %bounds.fail.7

bounds.fail.7:
  call void @nish_panic_index(i64 0, i64 %1458)
  unreachable

bounds.ok.7:
  %1460 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1456, i64 0, i32 2
  %1461 = load i8*, i8** %1460, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1462 = bitcast i8* %1461 to i32*
  %1463 = getelementptr inbounds i32, i32* %1462, i64 0
  store i32 0, i32* %1463, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %1464 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1465 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1464, i64 0, i32 0
  %1466 = load i64, i64* %1465, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1467 = icmp ult i64 64, %1466
  br i1 %1467, label %bounds.ok.8, label %bounds.fail.8

bounds.fail.8:
  call void @nish_panic_index(i64 64, i64 %1466)
  unreachable

bounds.ok.8:
  %1468 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1464, i64 0, i32 2
  %1469 = load i8*, i8** %1468, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1470 = bitcast i8* %1469 to i32*
  %1471 = getelementptr inbounds i32, i32* %1470, i64 64
  store i32 18, i32* %1471, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %1472 = load i32, i32* %a.addr, align 4
  %1473 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %1474 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1475 = load %struct.nish_array*, %struct.nish_array** %ones.addr, align 8
  %1476 = load %struct.nish_array*, %struct.nish_array** %mixed.addr, align 8
  %1477 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1478 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1479 = call i32 @nish_udp_send_batch(i32 %1472, %struct.nish_array* %1473, %struct.nish_array* %1474, %struct.nish_array* %1475, %struct.nish_array* %1476, %struct.nish_array* %1477, %struct.nish_array* %1478, i32 70)
  %1480 = call i8* @nish_alloc_struct(i64 12)
  %1481 = bitcast i8* %1480 to %struct.nish_result.i32.i32*
  %1482 = icmp sge i32 %1479, 0
  %1483 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1481, i32 0, i32 0
  store i1 %1482, i1* %1483, align 1
  %1484 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1481, i32 0, i32 1
  store i32 %1479, i32* %1484, align 4
  %1485 = sub i32 0, %1479
  %1486 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1481, i32 0, i32 2
  store i32 %1485, i32* %1486, align 4
  %1487 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1481, i32 0, i32 0
  %1488 = load i1, i1* %1487, align 1
  %1489 = insertvalue { i1, i32, i32 } undef, i1 %1488, 0
  %1490 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1481, i32 0, i32 2
  %1491 = load i32, i32* %1490, align 4
  %1492 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1481, i32 0, i32 1
  %1493 = load i32, i32* %1492, align 4
  %1494 = insertvalue { i1, i32, i32 } %1489, i32 %1493, 1
  %1495 = insertvalue { i1, i32, i32 } %1494, i32 %1491, 2
  %1496 = call i64 @nish_arena_mark()
  %1497 = call i8* @show({ i1, i32, i32 } %1495)
  %1498 = call i8* @nish_arena_keep(i64 %1496, i8* %1497)
  %1499 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.23 to i8*), i8* %1498)
  call void @nish_print(i8* %1499)
  %1500 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1501 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1500, i64 0, i32 0
  %1502 = load i64, i64* %1501, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1503 = icmp ult i64 64, %1502
  br i1 %1503, label %bounds.ok.9, label %bounds.fail.9

bounds.fail.9:
  call void @nish_panic_index(i64 64, i64 %1502)
  unreachable

bounds.ok.9:
  %1504 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1500, i64 0, i32 2
  %1505 = load i8*, i8** %1504, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1506 = bitcast i8* %1505 to i32*
  %1507 = getelementptr inbounds i32, i32* %1506, i64 64
  store i32 0, i32* %1507, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %1508 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1509 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1508, i64 0, i32 0
  %1510 = load i64, i64* %1509, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1511 = icmp ult i64 66, %1510
  br i1 %1511, label %bounds.ok.10, label %bounds.fail.10

bounds.fail.10:
  call void @nish_panic_index(i64 66, i64 %1510)
  unreachable

bounds.ok.10:
  %1512 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1508, i64 0, i32 2
  %1513 = load i8*, i8** %1512, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %1514 = bitcast i8* %1513 to i32*
  %1515 = getelementptr inbounds i32, i32* %1514, i64 66
  store i32 18, i32* %1515, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %1516 = load i32, i32* %a.addr, align 4
  %1517 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %1518 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1519 = load %struct.nish_array*, %struct.nish_array** %ones.addr, align 8
  %1520 = load %struct.nish_array*, %struct.nish_array** %mixed.addr, align 8
  %1521 = load %struct.nish_array*, %struct.nish_array** %at.addr, align 8
  %1522 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %1523 = call i32 @nish_udp_send_batch(i32 %1516, %struct.nish_array* %1517, %struct.nish_array* %1518, %struct.nish_array* %1519, %struct.nish_array* %1520, %struct.nish_array* %1521, %struct.nish_array* %1522, i32 70)
  %1524 = call i8* @nish_alloc_struct(i64 12)
  %1525 = bitcast i8* %1524 to %struct.nish_result.i32.i32*
  %1526 = icmp sge i32 %1523, 0
  %1527 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1525, i32 0, i32 0
  store i1 %1526, i1* %1527, align 1
  %1528 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1525, i32 0, i32 1
  store i32 %1523, i32* %1528, align 4
  %1529 = sub i32 0, %1523
  %1530 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1525, i32 0, i32 2
  store i32 %1529, i32* %1530, align 4
  %1531 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1525, i32 0, i32 0
  %1532 = load i1, i1* %1531, align 1
  %1533 = insertvalue { i1, i32, i32 } undef, i1 %1532, 0
  %1534 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1525, i32 0, i32 2
  %1535 = load i32, i32* %1534, align 4
  %1536 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1525, i32 0, i32 1
  %1537 = load i32, i32* %1536, align 4
  %1538 = insertvalue { i1, i32, i32 } %1533, i32 %1537, 1
  %1539 = insertvalue { i1, i32, i32 } %1538, i32 %1535, 2
  %1540 = call i64 @nish_arena_mark()
  %1541 = call i8* @show({ i1, i32, i32 } %1539)
  %1542 = call i8* @nish_arena_keep(i64 %1540, i8* %1541)
  %1543 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.24 to i8*), i8* %1542)
  call void @nish_print(i8* %1543)
  %1544 = load i32, i32* %a.addr, align 4
  %1545 = call i32 @nish_net_close(i32 %1544)
  %1546 = load i32, i32* %b.addr, align 4
  %1547 = call i32 @nish_net_close(i32 %1546)
  %1548 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1545, i32 %1547)
  %1549 = extractvalue { i32, i1 } %1548, 0
  %1550 = extractvalue { i32, i1 } %1548, 1
  br i1 %1550, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %1551 = load i32, i32* %c.addr, align 4
  %1552 = call i32 @nish_net_close(i32 %1551)
  %1553 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1549, i32 %1552)
  %1554 = extractvalue { i32, i1 } %1553, 0
  %1555 = extractvalue { i32, i1 } %1553, 1
  br i1 %1555, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %1556 = load i32, i32* %d.addr, align 4
  %1557 = call i32 @nish_net_close(i32 %1556)
  %1558 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1554, i32 %1557)
  %1559 = extractvalue { i32, i1 } %1558, 0
  %1560 = extractvalue { i32, i1 } %1558, 1
  br i1 %1560, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  %1561 = call i8* @nish_str_from_i32(i32 %1559)
  call void @nish_print(i8* %1561)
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
