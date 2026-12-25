%struct.nish_result.i32.i32 = type { i1, i32, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ok \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"!\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"/\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"::1\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"127.0.0.1\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"array length out of range\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"send \00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"b \00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"c \00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"six \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #3
declare noundef i64 @nish_arena_mark() #3
declare void @nish_arena_release(i64 noundef) #3
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #3
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #3
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #3
declare noundef i32 @nish_net_address(%struct.nish_array* noundef nonnull align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture, i32 noundef) #3
declare noundef i32 @nish_net_local_port(i32 noundef) #3
declare noundef i32 @nish_net_close(i32 noundef) #0
declare noundef i32 @nish_udp_bind(i8* noundef nonnull readonly align 8 nocapture, i32 noundef, i32 noundef) #3
declare noundef i32 @nish_udp_recv_from(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef, i64 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, %struct.nish_array* noundef nonnull align 8 nocapture) #0
declare noundef i32 @nish_udp_send_batch(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture readonly, %struct.nish_array* noundef nonnull align 8 nocapture readonly, %struct.nish_array* noundef nonnull align 8 nocapture readonly, %struct.nish_array* noundef nonnull align 8 nocapture readonly, %struct.nish_array* noundef nonnull align 8 nocapture readonly, %struct.nish_array* noundef nonnull align 8 nocapture readonly, %struct.nish_array* noundef nonnull align 8 nocapture readonly, i32 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #3
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #4
declare void @nish_panic_index(i64 noundef, i64 noundef) #4
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #4
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #5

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

define internal noundef i32 @portOf(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %from) #1 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %from, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = icmp slt i32 %2, 18
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i32 -1

if.end:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %from, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = bitcast i8* %5 to i8*
  %7 = getelementptr inbounds i8, i8* %6, i64 16
  %8 = load i8, i8* %7, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %9 = zext i8 %8 to i32
  %10 = shl i32 %9, 8
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %from, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %13 = bitcast i8* %12 to i8*
  %14 = getelementptr inbounds i8, i8* %13, i64 17
  %15 = load i8, i8* %14, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %16 = zext i8 %15 to i32
  %17 = or i32 %10, %16
  ret i32 %17
}

define internal noundef nonnull align 8 i8* @readAll(i32 noundef %fd, i32 noundef %sender, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %data, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %starts, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %lens) #0 {
entry:
  %buf.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2048 x i8], align 8
  %from.addr = alloca %struct.nish_array*, align 8
  %meta.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [2 x i32], align 8
  %line.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %k.addr = alloca i32, align 4
  %start.addr = alloca i32, align 4
  %want.addr = alloca i32, align 4
  %n.addr = alloca i32, align 4
  %intact.addr = alloca i1, align 1
  %j.addr = alloca i32, align 4
  %at.addr = alloca i32, align 4
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2048, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2048, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = bitcast [2048 x i8]* %arr.data to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %2, i8 0, i64 2048, i1 false), !alias.scope !4, !noalias !3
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
  store %struct.nish_array* %6, %struct.nish_array** %from.addr, align 8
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
  store i32 0, i32* %k.addr, align 4
  br label %for.cond

for.cond:
  %21 = load i32, i32* %k.addr, align 4
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %starts, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %24 = trunc i64 %23 to i32
  %25 = icmp slt i32 %21, %24
  br i1 %25, label %land.rhs, label %land.end

land.rhs:
  %26 = load i32, i32* %k.addr, align 4
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lens, i64 0, i32 0
  %28 = load i64, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %29 = trunc i64 %28 to i32
  %30 = icmp slt i32 %26, %29
  br label %land.end

land.end:
  %31 = phi i1 [ false, %for.cond ], [ %30, %land.rhs ]
  br i1 %31, label %for.body, label %for.end

for.body:
  %32 = load i32, i32* %k.addr, align 4
  %33 = sext i32 %32 to i64
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %starts, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %36 = bitcast i8* %35 to i32*
  %37 = getelementptr inbounds i32, i32* %36, i64 %33
  %38 = load i32, i32* %37, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store i32 %38, i32* %start.addr, align 4
  %39 = load i32, i32* %k.addr, align 4
  %40 = sext i32 %39 to i64
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lens, i64 0, i32 2
  %42 = load i8*, i8** %41, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %43 = bitcast i8* %42 to i32*
  %44 = getelementptr inbounds i32, i32* %43, i64 %40
  %45 = load i32, i32* %44, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store i32 %45, i32* %want.addr, align 4
  %46 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %47 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 0
  %49 = load i64, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %50 = trunc i64 %49 to i32
  %51 = sext i32 %50 to i64
  %52 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %53 = load %struct.nish_array*, %struct.nish_array** %meta.addr, align 8
  %54 = call i32 @nish_udp_recv_from(i32 %fd, %struct.nish_array* %46, i64 0, i64 %51, %struct.nish_array* %52, %struct.nish_array* %53)
  store i32 %54, i32* %n.addr, align 4
  %55 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 0
  %57 = load i64, i64* %56, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %while.cond

while.cond:
  %58 = load i32, i32* %n.addr, align 4
  %59 = icmp eq i32 %58, -11
  br i1 %59, label %while.body, label %while.end

while.body:
  %60 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %61 = trunc i64 %57 to i32
  %62 = sext i32 %61 to i64
  %63 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %64 = load %struct.nish_array*, %struct.nish_array** %meta.addr, align 8
  %65 = call i32 @nish_udp_recv_from(i32 %fd, %struct.nish_array* %60, i64 0, i64 %62, %struct.nish_array* %63, %struct.nish_array* %64)
  store i32 %65, i32* %n.addr, align 4
  br label %while.cond

while.end:
  %66 = load i32, i32* %n.addr, align 4
  %67 = load i32, i32* %want.addr, align 4
  %68 = icmp eq i32 %66, %67
  br i1 %68, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %69 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %70 = call i32 @portOf(%struct.nish_array* %69)
  %71 = icmp eq i32 %70, %sender
  br label %land.end.1

land.end.1:
  %72 = phi i1 [ false, %while.end ], [ %71, %land.rhs.1 ]
  store i1 %72, i1* %intact.addr, align 1
  store i32 0, i32* %j.addr, align 4
  %73 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 0
  %75 = load i64, i64* %74, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 2
  %77 = load i8*, i8** %76, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %data, i64 0, i32 0
  %79 = load i64, i64* %78, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %data, i64 0, i32 2
  %81 = load i8*, i8** %80, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.1

for.cond.1:
  %82 = load i1, i1* %intact.addr, align 1
  br i1 %82, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %83 = load i32, i32* %j.addr, align 4
  %84 = load i32, i32* %n.addr, align 4
  %85 = icmp slt i32 %83, %84
  br label %land.end.3

land.end.3:
  %86 = phi i1 [ false, %for.cond.1 ], [ %85, %land.rhs.3 ]
  br i1 %86, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %87 = load i32, i32* %j.addr, align 4
  %88 = trunc i64 %75 to i32
  %89 = icmp slt i32 %87, %88
  br label %land.end.2

land.end.2:
  %90 = phi i1 [ false, %land.end.3 ], [ %89, %land.rhs.2 ]
  br i1 %90, label %for.body.1, label %for.end.1

for.body.1:
  %91 = load i32, i32* %start.addr, align 4
  %92 = load i32, i32* %j.addr, align 4
  %93 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %91, i32 %92)
  %94 = extractvalue { i32, i1 } %93, 0
  %95 = extractvalue { i32, i1 } %93, 1
  br i1 %95, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %94, i32* %at.addr, align 4
  %96 = load i32, i32* %at.addr, align 4
  %97 = icmp sge i32 %96, 0
  br i1 %97, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %98 = load i32, i32* %at.addr, align 4
  %99 = trunc i64 %79 to i32
  %100 = icmp slt i32 %98, %99
  br label %land.end.5

land.end.5:
  %101 = phi i1 [ false, %ovf.ok ], [ %100, %land.rhs.5 ]
  br i1 %101, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %102 = load i32, i32* %j.addr, align 4
  %103 = sext i32 %102 to i64
  %104 = bitcast i8* %77 to i8*
  %105 = getelementptr inbounds i8, i8* %104, i64 %103
  %106 = load i8, i8* %105, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %107 = load i32, i32* %at.addr, align 4
  %108 = sext i32 %107 to i64
  %109 = bitcast i8* %81 to i8*
  %110 = getelementptr inbounds i8, i8* %109, i64 %108
  %111 = load i8, i8* %110, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %112 = icmp eq i8 %106, %111
  br label %land.end.4

land.end.4:
  %113 = phi i1 [ false, %land.end.5 ], [ %112, %land.rhs.4 ]
  store i1 %113, i1* %intact.addr, align 1
  br label %for.inc.1

for.inc.1:
  %114 = load i32, i32* %j.addr, align 4
  %115 = add nsw i32 %114, 1
  store i32 %115, i32* %j.addr, align 4
  br label %for.cond.1

for.end.1:
  %116 = load %struct.nish_array*, %struct.nish_array** %line.addr, align 8
  %117 = load i32, i32* %n.addr, align 4
  %118 = call i8* @nish_str_from_i32(i32 %117)
  %119 = load i1, i1* %intact.addr, align 1
  br i1 %119, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %120 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), %cond.true ], [ bitcast ({ i64, [2 x i8] }* @.str.3 to i8*), %cond.false ]
  %121 = call i8* @nish_str_concat(i8* %118, i8* %120)
  %122 = call i8* @nish_str_concat(i8* %121, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %123 = load %struct.nish_array*, %struct.nish_array** %meta.addr, align 8
  %124 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %123, i64 0, i32 0
  %125 = load i64, i64* %124, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %126 = icmp ult i64 1, %125
  br i1 %126, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 1, i64 %125)
  unreachable

bounds.ok:
  %127 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %123, i64 0, i32 2
  %128 = load i8*, i8** %127, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %129 = bitcast i8* %128 to i32*
  %130 = getelementptr inbounds i32, i32* %129, i64 1
  %131 = load i32, i32* %130, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %132 = call i8* @nish_str_from_i32(i32 %131)
  %133 = call i8* @nish_str_concat(i8* %122, i8* %132)
  %134 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %116, i64 0, i32 0
  %135 = load i64, i64* %134, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %136 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %116, i64 0, i32 1
  %137 = load i64, i64* %136, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %138 = icmp eq i64 %135, %137
  br i1 %138, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %116, i64 8)
  br label %push.store

push.store:
  %139 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %116, i64 0, i32 2
  %140 = load i8*, i8** %139, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %141 = bitcast i8* %140 to i8**
  %142 = getelementptr inbounds i8*, i8** %141, i64 %135
  store i8* %133, i8** %142, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %143 = add i64 %135, 1
  store i64 %143, i64* %134, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %144 = trunc i64 %143 to i32
  br label %for.inc

for.inc:
  %145 = load i32, i32* %k.addr, align 4
  %146 = add nsw i32 %145, 1
  store i32 %146, i32* %k.addr, align 4
  br label %for.cond

for.end:
  %147 = load %struct.nish_array*, %struct.nish_array** %line.addr, align 8
  %148 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %149 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %150 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %149, i64 0, i32 0
  %151 = load i64, i64* %150, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %152 = trunc i64 %151 to i32
  %153 = sext i32 %152 to i64
  %154 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %155 = load %struct.nish_array*, %struct.nish_array** %meta.addr, align 8
  %156 = call i32 @nish_udp_recv_from(i32 %fd, %struct.nish_array* %148, i64 0, i64 %153, %struct.nish_array* %154, %struct.nish_array* %155)
  %157 = call i8* @nish_str_from_i32(i32 %156)
  %158 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %147, i64 0, i32 0
  %159 = load i64, i64* %158, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %160 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %147, i64 0, i32 1
  %161 = load i64, i64* %160, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %162 = icmp eq i64 %159, %161
  br i1 %162, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %147, i64 8)
  br label %push.store.1

push.store.1:
  %163 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %147, i64 0, i32 2
  %164 = load i8*, i8** %163, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %165 = bitcast i8* %164 to i8**
  %166 = getelementptr inbounds i8*, i8** %165, i64 %159
  store i8* %157, i8** %166, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %167 = add i64 %159, 1
  store i64 %167, i64* %158, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %168 = trunc i64 %167 to i32
  %169 = load %struct.nish_array*, %struct.nish_array** %line.addr, align 8
  %170 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %169, i64 0, i32 0
  %171 = load i64, i64* %170, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %172 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*) to i64*
  %173 = load i64, i64* %172, align 8
  %174 = sub i64 %171, 1
  %175 = mul i64 %173, %174
  %176 = icmp eq i64 %171, 0
  %177 = select i1 %176, i64 0, i64 %175
  store i64 %177, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %178 = load i64, i64* %join.at, align 8
  %179 = icmp ult i64 %178, %171
  br i1 %179, label %join.sum.body, label %join.copy

join.sum.body:
  %180 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %169, i64 0, i32 2
  %181 = load i8*, i8** %180, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %182 = bitcast i8* %181 to i8**
  %183 = getelementptr inbounds i8*, i8** %182, i64 %178
  %184 = load i8*, i8** %183, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %185 = load i64, i64* %join.total, align 8
  %186 = bitcast i8* %184 to i64*
  %187 = load i64, i64* %186, align 8
  %188 = add i64 %185, %187
  store i64 %188, i64* %join.total, align 8
  %189 = add i64 %178, 1
  store i64 %189, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %190 = load i64, i64* %join.total, align 8
  %191 = icmp ugt i64 %190, 2147483647
  %192 = add i64 %190, 9
  %193 = select i1 %191, i64 4611686018427387904, i64 %192
  %194 = call i8* @nish_alloc_struct(i64 %193)
  %195 = bitcast i8* %194 to i64*
  store i64 %190, i64* %195, align 8
  %196 = getelementptr inbounds i8, i8* %194, i64 8
  store i8* %196, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %197 = load i64, i64* %join.at, align 8
  %198 = icmp ult i64 %197, %171
  br i1 %198, label %join.part, label %join.end

join.part:
  %199 = load i8*, i8** %join.p, align 8
  %200 = icmp eq i64 %197, 0
  %201 = select i1 %200, i64 0, i64 %173
  %202 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %199, i8* %202, i64 %201, i1 false)
  %203 = getelementptr inbounds i8, i8* %199, i64 %201
  %204 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %169, i64 0, i32 2
  %205 = load i8*, i8** %204, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %206 = bitcast i8* %205 to i8**
  %207 = getelementptr inbounds i8*, i8** %206, i64 %197
  %208 = load i8*, i8** %207, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %209 = bitcast i8* %208 to i64*
  %210 = load i64, i64* %209, align 8
  %211 = getelementptr inbounds i8, i8* %208, i64 8
  %212 = icmp eq i64 %210, 1
  br i1 %212, label %join.byte, label %join.bulk

join.byte:
  %213 = load i8, i8* %211, align 1
  store i8 %213, i8* %203, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %203, i8* %211, i64 %210, i1 false)
  br label %join.next

join.next:
  %214 = getelementptr inbounds i8, i8* %203, i64 %210
  store i8* %214, i8** %join.p, align 8
  %215 = add i64 %197, 1
  store i64 %215, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %216 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %216, align 1
  ret i8* %194

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef nonnull align 8 i8* @six(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %data) #0 {
entry:
  %s.addr = alloca i32, align 4
  %r.addr = alloca i32, align 4
  %to.addr = alloca %struct.nish_array*, align 8
  %zeros.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i32], align 8
  %sent.addr = alloca %struct.nish_result.i32.i32*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [2 x i32], align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [2 x i32], align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [2 x i32], align 8
  %none.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %got.addr = alloca i8*, align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [2 x i32], align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [2 x i32], align 8
  %0 = call i32 @nish_udp_bind(i8* bitcast ({ i64, [4 x i8] }* @.str.6 to i8*), i32 0, i32 0)
  store i32 %0, i32* %s.addr, align 4
  %1 = call i32 @nish_udp_bind(i8* bitcast ({ i64, [4 x i8] }* @.str.6 to i8*), i32 0, i32 0)
  store i32 %1, i32* %r.addr, align 4
  %2 = load i32, i32* %s.addr, align 4
  %3 = icmp slt i32 %2, 0
  br i1 %3, label %lor.end, label %lor.rhs

lor.rhs:
  %4 = load i32, i32* %r.addr, align 4
  %5 = icmp slt i32 %4, 0
  br label %lor.end

lor.end:
  %6 = phi i1 [ true, %entry ], [ %5, %lor.rhs ]
  br i1 %6, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*)

if.end:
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
  store %struct.nish_array* %9, %struct.nish_array** %to.addr, align 8
  %14 = load %struct.nish_array*, %struct.nish_array** %to.addr, align 8
  %15 = load i32, i32* %r.addr, align 4
  %16 = call i32 @nish_net_local_port(i32 %15)
  %17 = call i32 @nish_net_address(%struct.nish_array* %14, i8* bitcast ({ i64, [4 x i8] }* @.str.6 to i8*), i32 %16)
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %20 = bitcast [2 x i32]* %arr.data to i8*
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %20, i8** %21, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %22 = bitcast i8* %20 to i32*
  %23 = getelementptr inbounds i32, i32* %22, i64 0
  store i32 0, i32* %23, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %24 = getelementptr inbounds i32, i32* %22, i64 1
  store i32 0, i32* %24, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %zeros.addr, align 8
  %25 = load i32, i32* %s.addr, align 4
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 2, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 2, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %28 = bitcast [2 x i32]* %arr.data.1 to i8*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %28, i8** %29, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %30 = bitcast i8* %28 to i32*
  %31 = getelementptr inbounds i32, i32* %30, i64 0
  store i32 0, i32* %31, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %32 = getelementptr inbounds i32, i32* %30, i64 1
  store i32 5, i32* %32, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 2, i64* %33, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 2, i64* %34, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %35 = bitcast [2 x i32]* %arr.data.2 to i8*
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %35, i8** %36, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %37 = bitcast i8* %35 to i32*
  %38 = getelementptr inbounds i32, i32* %37, i64 0
  store i32 5, i32* %38, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %39 = getelementptr inbounds i32, i32* %37, i64 1
  store i32 9, i32* %39, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %40 = load %struct.nish_array*, %struct.nish_array** %to.addr, align 8
  %41 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %42 = load %struct.nish_array*, %struct.nish_array** %zeros.addr, align 8
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 2, i64* %43, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 2, i64* %44, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %45 = bitcast [2 x i32]* %arr.data.3 to i8*
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %45, i8** %46, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %47 = bitcast i8* %45 to i32*
  %48 = getelementptr inbounds i32, i32* %47, i64 0
  store i32 1, i32* %48, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %49 = getelementptr inbounds i32, i32* %47, i64 1
  store i32 2, i32* %49, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %50 = call i32 @nish_udp_send_batch(i32 %25, %struct.nish_array* %data, %struct.nish_array* %arr.hdr.1, %struct.nish_array* %arr.hdr.2, %struct.nish_array* %40, %struct.nish_array* %41, %struct.nish_array* %42, %struct.nish_array* %arr.hdr.3, i32 2)
  %51 = call i8* @nish_alloc_struct(i64 12)
  %52 = bitcast i8* %51 to %struct.nish_result.i32.i32*
  %53 = icmp sge i32 %50, 0
  %54 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %52, i32 0, i32 0
  store i1 %53, i1* %54, align 1
  %55 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %52, i32 0, i32 1
  store i32 %50, i32* %55, align 4
  %56 = sub i32 0, %50
  %57 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %52, i32 0, i32 2
  store i32 %56, i32* %57, align 4
  store %struct.nish_result.i32.i32* %52, %struct.nish_result.i32.i32** %sent.addr, align 8
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 0, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 0, i64* %59, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* null, i8** %60, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.4, %struct.nish_array** %none.addr, align 8
  %61 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %sent.addr, align 8
  %62 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %61, i32 0, i32 0
  %63 = load i1, i1* %62, align 1
  %64 = call i1 @llvm.expect.i1(i1 %63, i1 true)
  br i1 %64, label %cond.true, label %cond.false

cond.true:
  %65 = load i32, i32* %r.addr, align 4
  %66 = load i32, i32* %s.addr, align 4
  %67 = call i32 @nish_net_local_port(i32 %66)
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 2, i64* %68, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 2, i64* %69, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %70 = bitcast [2 x i32]* %arr.data.4 to i8*
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %70, i8** %71, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %72 = bitcast i8* %70 to i32*
  %73 = getelementptr inbounds i32, i32* %72, i64 0
  store i32 0, i32* %73, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %74 = getelementptr inbounds i32, i32* %72, i64 1
  store i32 5, i32* %74, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 2, i64* %75, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 2, i64* %76, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %77 = bitcast [2 x i32]* %arr.data.5 to i8*
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %77, i8** %78, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %79 = bitcast i8* %77 to i32*
  %80 = getelementptr inbounds i32, i32* %79, i64 0
  store i32 5, i32* %80, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %81 = getelementptr inbounds i32, i32* %79, i64 1
  store i32 9, i32* %81, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %82 = call i64 @nish_arena_mark()
  %83 = call i8* @readAll(i32 %65, i32 %67, %struct.nish_array* %data, %struct.nish_array* %arr.hdr.5, %struct.nish_array* %arr.hdr.6)
  %84 = call i8* @nish_arena_keep(i64 %82, i8* %83)
  br label %cond.end

cond.false:
  %85 = load i32, i32* %r.addr, align 4
  %86 = load i32, i32* %s.addr, align 4
  %87 = call i32 @nish_net_local_port(i32 %86)
  %88 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %89 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %90 = call i64 @nish_arena_mark()
  %91 = call i8* @readAll(i32 %85, i32 %87, %struct.nish_array* %data, %struct.nish_array* %88, %struct.nish_array* %89)
  %92 = call i8* @nish_arena_keep(i64 %90, i8* %91)
  br label %cond.end

cond.end:
  %93 = phi i8* [ %84, %cond.true ], [ %92, %cond.false ]
  store i8* %93, i8** %got.addr, align 8
  %94 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %sent.addr, align 8
  %95 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %94, i32 0, i32 0
  %96 = load i1, i1* %95, align 1
  %97 = insertvalue { i1, i32, i32 } undef, i1 %96, 0
  %98 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %94, i32 0, i32 2
  %99 = load i32, i32* %98, align 4
  %100 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %94, i32 0, i32 1
  %101 = load i32, i32* %100, align 4
  %102 = insertvalue { i1, i32, i32 } %97, i32 %101, 1
  %103 = insertvalue { i1, i32, i32 } %102, i32 %99, 2
  %104 = call i64 @nish_arena_mark()
  %105 = call i8* @show({ i1, i32, i32 } %103)
  %106 = call i8* @nish_arena_keep(i64 %104, i8* %105)
  %107 = call i8* @nish_str_concat(i8* %106, i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*))
  %108 = load i8*, i8** %got.addr, align 8
  %109 = call i8* @nish_str_concat(i8* %107, i8* %108)
  %110 = call i8* @nish_str_concat(i8* %109, i8* bitcast ({ i64, [3 x i8] }* @.str.9 to i8*))
  %111 = load i32, i32* %s.addr, align 4
  %112 = call i32 @nish_net_close(i32 %111)
  %113 = load i32, i32* %r.addr, align 4
  %114 = call i32 @nish_net_close(i32 %113)
  %115 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %112, i32 %114)
  %116 = extractvalue { i32, i1 } %115, 0
  %117 = extractvalue { i32, i1 } %115, 1
  br i1 %117, label %ovf.fail, label %ovf.ok

ovf.ok:
  %118 = call i8* @nish_str_from_i32(i32 %116)
  %119 = call i8* @nish_str_concat(i8* %110, i8* %118)
  ret i8* %119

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
  %one.addr = alloca %struct.nish_array*, align 8
  %data.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %offs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [6 x i32], align 8
  %lens.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [6 x i32], align 8
  %to.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [6 x i32], align 8
  %segs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [6 x i32], align 8
  %ecns.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [6 x i32], align 8
  %sent.addr = alloca %struct.nish_result.i32.i32*, align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [5 x i32], align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [5 x i32], align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [5 x i32], align 8
  %arr.hdr.8 = alloca %struct.nish_array, align 8
  %arr.data.8 = alloca [5 x i32], align 8
  %none.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.9 = alloca %struct.nish_array, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_udp_bind(i8* bitcast ({ i64, [10 x i8] }* @.str.10 to i8*), i32 0, i32 0)
  store i32 %0, i32* %a.addr, align 4
  %1 = call i32 @nish_udp_bind(i8* bitcast ({ i64, [10 x i8] }* @.str.10 to i8*), i32 0, i32 0)
  store i32 %1, i32* %b.addr, align 4
  %2 = call i32 @nish_udp_bind(i8* bitcast ({ i64, [10 x i8] }* @.str.10 to i8*), i32 0, i32 0)
  store i32 %2, i32* %c.addr, align 4
  %3 = mul nsw i32 2, 18
  %4 = sext i32 %3 to i64
  %5 = icmp ule i64 %4, 2147483647
  br i1 %5, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.11 to i8*))
  unreachable

len.ok:
  %6 = call i8* @nish_alloc_struct(i64 24)
  %7 = bitcast i8* %6 to %struct.nish_array*
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  store i64 %4, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  store i64 %4, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %10 = call i8* @nish_alloc_struct(i64 %4)
  call void @llvm.memset.p0i8.i64(i8* align 8 %10, i8 0, i64 %4, i1 false), !alias.scope !4, !noalias !3
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  store i8* %10, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %7, %struct.nish_array** %addrs.addr, align 8
  %12 = sext i32 18 to i64
  %13 = call i8* @nish_alloc_struct(i64 24)
  %14 = bitcast i8* %13 to %struct.nish_array*
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  store i64 %12, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 1
  store i64 %12, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %17 = call i8* @nish_alloc_struct(i64 %12)
  call void @llvm.memset.p0i8.i64(i8* align 8 %17, i8 0, i64 %12, i1 false), !alias.scope !4, !noalias !3
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  store i8* %17, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %14, %struct.nish_array** %one.addr, align 8
  %19 = load %struct.nish_array*, %struct.nish_array** %one.addr, align 8
  %20 = load i32, i32* %b.addr, align 4
  %21 = call i32 @nish_net_local_port(i32 %20)
  %22 = call i32 @nish_net_address(%struct.nish_array* %19, i8* bitcast ({ i64, [10 x i8] }* @.str.10 to i8*), i32 %21)
  %23 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %24 = load %struct.nish_array*, %struct.nish_array** %one.addr, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 0
  %26 = load i64, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = add i64 0, %26
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  %29 = load i64, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = icmp ule i64 0, %27
  %31 = icmp ule i64 %27, %29
  %32 = and i1 %30, %31
  br i1 %32, label %set.ok, label %set.fail

set.fail:
  call void @nish_panic_slice(i64 0, i64 %27, i64 %29)
  unreachable

set.ok:
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %35 = bitcast i8* %34 to i8*
  %36 = getelementptr inbounds i8, i8* %35, i64 0
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 2
  %38 = load i8*, i8** %37, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %39 = bitcast i8* %38 to i8*
  %40 = getelementptr inbounds i8, i8* %39, i64 0
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %36, i8* %40, i64 %26, i1 false), !alias.scope !4, !noalias !3
  %41 = load %struct.nish_array*, %struct.nish_array** %one.addr, align 8
  %42 = load i32, i32* %c.addr, align 4
  %43 = call i32 @nish_net_local_port(i32 %42)
  %44 = call i32 @nish_net_address(%struct.nish_array* %41, i8* bitcast ({ i64, [10 x i8] }* @.str.10 to i8*), i32 %43)
  %45 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %46 = load %struct.nish_array*, %struct.nish_array** %one.addr, align 8
  %47 = sext i32 18 to i64
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 0
  %49 = load i64, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %50 = add i64 %47, %49
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 0
  %52 = load i64, i64* %51, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %53 = icmp ule i64 %47, %50
  %54 = icmp ule i64 %50, %52
  %55 = and i1 %53, %54
  br i1 %55, label %set.ok.1, label %set.fail.1

set.fail.1:
  call void @nish_panic_slice(i64 %47, i64 %50, i64 %52)
  unreachable

set.ok.1:
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 2
  %57 = load i8*, i8** %56, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %58 = bitcast i8* %57 to i8*
  %59 = getelementptr inbounds i8, i8* %58, i64 %47
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 2
  %61 = load i8*, i8** %60, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %62 = bitcast i8* %61 to i8*
  %63 = getelementptr inbounds i8, i8* %62, i64 0
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %59, i8* %63, i64 %49, i1 false), !alias.scope !4, !noalias !3
  %64 = call i8* @nish_alloc_struct(i64 24)
  %65 = bitcast i8* %64 to %struct.nish_array*
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %65, i64 0, i32 0
  store i64 4615, i64* %66, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %65, i64 0, i32 1
  store i64 4615, i64* %67, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %68 = call i8* @nish_alloc_struct(i64 4615)
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %65, i64 0, i32 2
  store i8* %68, i8** %69, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %65, %struct.nish_array** %data.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %70 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %70, i64 0, i32 0
  %72 = load i64, i64* %71, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %70, i64 0, i32 2
  %74 = load i8*, i8** %73, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %75 = load i32, i32* %i.addr, align 4
  %76 = trunc i64 %72 to i32
  %77 = icmp slt i32 %75, %76
  br i1 %77, label %for.body, label %for.end

for.body:
  %78 = load i32, i32* %i.addr, align 4
  %79 = sext i32 %78 to i64
  %80 = load i32, i32* %i.addr, align 4
  %81 = srem i32 %80, 251
  %82 = trunc i32 %81 to i8
  %83 = bitcast i8* %74 to i8*
  %84 = getelementptr inbounds i8, i8* %83, i64 %79
  store i8 %82, i8* %84, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  br label %for.inc

for.inc:
  %85 = load i32, i32* %i.addr, align 4
  %86 = add nsw i32 %85, 1
  store i32 %86, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 6, i64* %87, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %88 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 6, i64* %88, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %89 = bitcast [6 x i32]* %arr.data to i8*
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %89, i8** %90, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %91 = bitcast i8* %89 to i32*
  %92 = getelementptr inbounds i32, i32* %91, i64 0
  store i32 0, i32* %92, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %93 = getelementptr inbounds i32, i32* %91, i64 1
  store i32 3, i32* %93, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %94 = getelementptr inbounds i32, i32* %91, i64 2
  store i32 2403, i32* %94, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %95 = getelementptr inbounds i32, i32* %91, i64 3
  store i32 3403, i32* %95, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %96 = getelementptr inbounds i32, i32* %91, i64 4
  store i32 3408, i32* %96, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %97 = getelementptr inbounds i32, i32* %91, i64 5
  store i32 3415, i32* %97, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %offs.addr, align 8
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 6, i64* %98, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %99 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 6, i64* %99, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %100 = bitcast [6 x i32]* %arr.data.1 to i8*
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %100, i8** %101, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %102 = bitcast i8* %100 to i32*
  %103 = getelementptr inbounds i32, i32* %102, i64 0
  store i32 3, i32* %103, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %104 = getelementptr inbounds i32, i32* %102, i64 1
  store i32 2400, i32* %104, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %105 = getelementptr inbounds i32, i32* %102, i64 2
  store i32 1000, i32* %105, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %106 = getelementptr inbounds i32, i32* %102, i64 3
  store i32 5, i32* %106, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %107 = getelementptr inbounds i32, i32* %102, i64 4
  store i32 7, i32* %107, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %108 = getelementptr inbounds i32, i32* %102, i64 5
  store i32 1200, i32* %108, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %lens.addr, align 8
  %109 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 6, i64* %109, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %110 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 6, i64* %110, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %111 = bitcast [6 x i32]* %arr.data.2 to i8*
  %112 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %111, i8** %112, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %113 = bitcast i8* %111 to i32*
  %114 = getelementptr inbounds i32, i32* %113, i64 0
  store i32 0, i32* %114, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %115 = getelementptr inbounds i32, i32* %113, i64 1
  store i32 18, i32* %115, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %116 = getelementptr inbounds i32, i32* %113, i64 2
  store i32 0, i32* %116, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %117 = getelementptr inbounds i32, i32* %113, i64 3
  store i32 18, i32* %117, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %118 = getelementptr inbounds i32, i32* %113, i64 4
  store i32 0, i32* %118, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %119 = getelementptr inbounds i32, i32* %113, i64 5
  store i32 18, i32* %119, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %to.addr, align 8
  %120 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 6, i64* %120, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %121 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 6, i64* %121, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %122 = bitcast [6 x i32]* %arr.data.3 to i8*
  %123 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %122, i8** %123, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %124 = bitcast i8* %122 to i32*
  %125 = getelementptr inbounds i32, i32* %124, i64 0
  store i32 0, i32* %125, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %126 = getelementptr inbounds i32, i32* %124, i64 1
  store i32 1200, i32* %126, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %127 = getelementptr inbounds i32, i32* %124, i64 2
  store i32 400, i32* %127, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %128 = getelementptr inbounds i32, i32* %124, i64 3
  store i32 0, i32* %128, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %129 = getelementptr inbounds i32, i32* %124, i64 4
  store i32 0, i32* %129, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %130 = getelementptr inbounds i32, i32* %124, i64 5
  store i32 600, i32* %130, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.3, %struct.nish_array** %segs.addr, align 8
  %131 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 6, i64* %131, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %132 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 6, i64* %132, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %133 = bitcast [6 x i32]* %arr.data.4 to i8*
  %134 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %133, i8** %134, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %135 = bitcast i8* %133 to i32*
  %136 = getelementptr inbounds i32, i32* %135, i64 0
  store i32 1, i32* %136, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %137 = getelementptr inbounds i32, i32* %135, i64 1
  store i32 2, i32* %137, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %138 = getelementptr inbounds i32, i32* %135, i64 2
  store i32 3, i32* %138, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %139 = getelementptr inbounds i32, i32* %135, i64 3
  store i32 0, i32* %139, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %140 = getelementptr inbounds i32, i32* %135, i64 4
  store i32 2, i32* %140, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %141 = getelementptr inbounds i32, i32* %135, i64 5
  store i32 1, i32* %141, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.4, %struct.nish_array** %ecns.addr, align 8
  %142 = load i32, i32* %a.addr, align 4
  %143 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %144 = load %struct.nish_array*, %struct.nish_array** %offs.addr, align 8
  %145 = load %struct.nish_array*, %struct.nish_array** %lens.addr, align 8
  %146 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %147 = load %struct.nish_array*, %struct.nish_array** %to.addr, align 8
  %148 = load %struct.nish_array*, %struct.nish_array** %segs.addr, align 8
  %149 = load %struct.nish_array*, %struct.nish_array** %ecns.addr, align 8
  %150 = call i32 @nish_udp_send_batch(i32 %142, %struct.nish_array* %143, %struct.nish_array* %144, %struct.nish_array* %145, %struct.nish_array* %146, %struct.nish_array* %147, %struct.nish_array* %148, %struct.nish_array* %149, i32 6)
  %151 = call i8* @nish_alloc_struct(i64 12)
  %152 = bitcast i8* %151 to %struct.nish_result.i32.i32*
  %153 = icmp sge i32 %150, 0
  %154 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %152, i32 0, i32 0
  store i1 %153, i1* %154, align 1
  %155 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %152, i32 0, i32 1
  store i32 %150, i32* %155, align 4
  %156 = sub i32 0, %150
  %157 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %152, i32 0, i32 2
  store i32 %156, i32* %157, align 4
  store %struct.nish_result.i32.i32* %152, %struct.nish_result.i32.i32** %sent.addr, align 8
  %158 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %sent.addr, align 8
  %159 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %158, i32 0, i32 0
  %160 = load i1, i1* %159, align 1
  %161 = insertvalue { i1, i32, i32 } undef, i1 %160, 0
  %162 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %158, i32 0, i32 2
  %163 = load i32, i32* %162, align 4
  %164 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %158, i32 0, i32 1
  %165 = load i32, i32* %164, align 4
  %166 = insertvalue { i1, i32, i32 } %161, i32 %165, 1
  %167 = insertvalue { i1, i32, i32 } %166, i32 %163, 2
  %168 = call i64 @nish_arena_mark()
  %169 = call i8* @show({ i1, i32, i32 } %167)
  %170 = call i8* @nish_arena_keep(i64 %168, i8* %169)
  %171 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*), i8* %170)
  call void @nish_print(i8* %171)
  %172 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %sent.addr, align 8
  %173 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %172, i32 0, i32 0
  %174 = load i1, i1* %173, align 1
  %175 = call i1 @llvm.expect.i1(i1 %174, i1 true)
  br i1 %175, label %if.then, label %if.else

if.then:
  %176 = load i32, i32* %b.addr, align 4
  %177 = load i32, i32* %a.addr, align 4
  %178 = call i32 @nish_net_local_port(i32 %177)
  %179 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %180 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 5, i64* %180, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %181 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 5, i64* %181, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %182 = bitcast [5 x i32]* %arr.data.5 to i8*
  %183 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %182, i8** %183, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %184 = bitcast i8* %182 to i32*
  %185 = getelementptr inbounds i32, i32* %184, i64 0
  store i32 0, i32* %185, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %186 = getelementptr inbounds i32, i32* %184, i64 1
  store i32 2403, i32* %186, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %187 = getelementptr inbounds i32, i32* %184, i64 2
  store i32 2803, i32* %187, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %188 = getelementptr inbounds i32, i32* %184, i64 3
  store i32 3203, i32* %188, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %189 = getelementptr inbounds i32, i32* %184, i64 4
  store i32 3408, i32* %189, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %190 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 5, i64* %190, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %191 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 5, i64* %191, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %192 = bitcast [5 x i32]* %arr.data.6 to i8*
  %193 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %192, i8** %193, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %194 = bitcast i8* %192 to i32*
  %195 = getelementptr inbounds i32, i32* %194, i64 0
  store i32 3, i32* %195, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %196 = getelementptr inbounds i32, i32* %194, i64 1
  store i32 400, i32* %196, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %197 = getelementptr inbounds i32, i32* %194, i64 2
  store i32 400, i32* %197, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %198 = getelementptr inbounds i32, i32* %194, i64 3
  store i32 200, i32* %198, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %199 = getelementptr inbounds i32, i32* %194, i64 4
  store i32 7, i32* %199, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %200 = call i64 @nish_arena_mark()
  %201 = call i8* @readAll(i32 %176, i32 %178, %struct.nish_array* %179, %struct.nish_array* %arr.hdr.5, %struct.nish_array* %arr.hdr.6)
  %202 = call i8* @nish_arena_keep(i64 %200, i8* %201)
  %203 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.13 to i8*), i8* %202)
  call void @nish_print(i8* %203)
  %204 = load i32, i32* %c.addr, align 4
  %205 = load i32, i32* %a.addr, align 4
  %206 = call i32 @nish_net_local_port(i32 %205)
  %207 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %208 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 5, i64* %208, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %209 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 5, i64* %209, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %210 = bitcast [5 x i32]* %arr.data.7 to i8*
  %211 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %210, i8** %211, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %212 = bitcast i8* %210 to i32*
  %213 = getelementptr inbounds i32, i32* %212, i64 0
  store i32 3, i32* %213, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %214 = getelementptr inbounds i32, i32* %212, i64 1
  store i32 1203, i32* %214, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %215 = getelementptr inbounds i32, i32* %212, i64 2
  store i32 3403, i32* %215, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %216 = getelementptr inbounds i32, i32* %212, i64 3
  store i32 3415, i32* %216, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %217 = getelementptr inbounds i32, i32* %212, i64 4
  store i32 4015, i32* %217, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %218 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 5, i64* %218, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %219 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 5, i64* %219, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %220 = bitcast [5 x i32]* %arr.data.8 to i8*
  %221 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %220, i8** %221, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %222 = bitcast i8* %220 to i32*
  %223 = getelementptr inbounds i32, i32* %222, i64 0
  store i32 1200, i32* %223, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %224 = getelementptr inbounds i32, i32* %222, i64 1
  store i32 1200, i32* %224, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %225 = getelementptr inbounds i32, i32* %222, i64 2
  store i32 5, i32* %225, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %226 = getelementptr inbounds i32, i32* %222, i64 3
  store i32 600, i32* %226, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %227 = getelementptr inbounds i32, i32* %222, i64 4
  store i32 600, i32* %227, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %228 = call i64 @nish_arena_mark()
  %229 = call i8* @readAll(i32 %204, i32 %206, %struct.nish_array* %207, %struct.nish_array* %arr.hdr.7, %struct.nish_array* %arr.hdr.8)
  %230 = call i8* @nish_arena_keep(i64 %228, i8* %229)
  %231 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.14 to i8*), i8* %230)
  call void @nish_print(i8* %231)
  br label %if.end

if.else:
  %232 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 0, i64* %232, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %233 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 0, i64* %233, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %234 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* null, i8** %234, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.9, %struct.nish_array** %none.addr, align 8
  %235 = load i32, i32* %b.addr, align 4
  %236 = load i32, i32* %a.addr, align 4
  %237 = call i32 @nish_net_local_port(i32 %236)
  %238 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %239 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %240 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %241 = call i64 @nish_arena_mark()
  %242 = call i8* @readAll(i32 %235, i32 %237, %struct.nish_array* %238, %struct.nish_array* %239, %struct.nish_array* %240)
  %243 = call i8* @nish_arena_keep(i64 %241, i8* %242)
  %244 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.13 to i8*), i8* %243)
  call void @nish_print(i8* %244)
  %245 = load i32, i32* %c.addr, align 4
  %246 = load i32, i32* %a.addr, align 4
  %247 = call i32 @nish_net_local_port(i32 %246)
  %248 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %249 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %250 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %251 = call i64 @nish_arena_mark()
  %252 = call i8* @readAll(i32 %245, i32 %247, %struct.nish_array* %248, %struct.nish_array* %249, %struct.nish_array* %250)
  %253 = call i8* @nish_arena_keep(i64 %251, i8* %252)
  %254 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.14 to i8*), i8* %253)
  call void @nish_print(i8* %254)
  br label %if.end

if.end:
  %255 = load i32, i32* %a.addr, align 4
  %256 = call i32 @nish_net_close(i32 %255)
  %257 = load i32, i32* %b.addr, align 4
  %258 = call i32 @nish_net_close(i32 %257)
  %259 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %256, i32 %258)
  %260 = extractvalue { i32, i1 } %259, 0
  %261 = extractvalue { i32, i1 } %259, 1
  br i1 %261, label %ovf.fail, label %ovf.ok

ovf.ok:
  %262 = load i32, i32* %c.addr, align 4
  %263 = call i32 @nish_net_close(i32 %262)
  %264 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %260, i32 %263)
  %265 = extractvalue { i32, i1 } %264, 0
  %266 = extractvalue { i32, i1 } %264, 1
  br i1 %266, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %267 = call i8* @nish_str_from_i32(i32 %265)
  call void @nish_print(i8* %267)
  %268 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %269 = call i64 @nish_arena_mark()
  %270 = call i8* @six(%struct.nish_array* %268)
  %271 = call i8* @nish_arena_keep(i64 %269, i8* %270)
  %272 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.15 to i8*), i8* %271)
  call void @nish_print(i8* %272)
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
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!19, !20, !21, !22, !23}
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
!19 = !{i32 8, !"cf-protection-branch", i32 1}
!20 = !{i32 8, !"cf-protection-return", i32 1}
!21 = !{i32 8, !"branch-target-enforcement", i32 1}
!22 = !{i32 8, !"sign-return-address", i32 1}
!23 = !{i32 4, !"probe-stack", !"inline-asm"}
