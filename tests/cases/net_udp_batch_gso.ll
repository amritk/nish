%struct.nish_result.i32.i32 = type { i1, i32, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ok \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"!\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"127.0.0.1\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"array length out of range\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"send \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"b \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"c \00" }, align 8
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
declare noundef i32 @nish_udp_send_batch(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture readonly, %struct.nish_array* noundef nonnull align 8 nocapture readonly, %struct.nish_array* noundef nonnull align 8 nocapture readonly, %struct.nish_array* noundef nonnull align 8 nocapture readonly, %struct.nish_array* noundef nonnull align 8 nocapture readonly, %struct.nish_array* noundef nonnull align 8 nocapture readonly, i32 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #3
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #4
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
  %122 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %116, i64 0, i32 0
  %123 = load i64, i64* %122, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %124 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %116, i64 0, i32 1
  %125 = load i64, i64* %124, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %126 = icmp eq i64 %123, %125
  br i1 %126, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %116, i64 8)
  br label %push.store

push.store:
  %127 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %116, i64 0, i32 2
  %128 = load i8*, i8** %127, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %129 = bitcast i8* %128 to i8**
  %130 = getelementptr inbounds i8*, i8** %129, i64 %123
  store i8* %121, i8** %130, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %131 = add i64 %123, 1
  store i64 %131, i64* %122, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %132 = trunc i64 %131 to i32
  br label %for.inc

for.inc:
  %133 = load i32, i32* %k.addr, align 4
  %134 = add nsw i32 %133, 1
  store i32 %134, i32* %k.addr, align 4
  br label %for.cond

for.end:
  %135 = load %struct.nish_array*, %struct.nish_array** %line.addr, align 8
  %136 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %137 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %138 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %137, i64 0, i32 0
  %139 = load i64, i64* %138, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %140 = trunc i64 %139 to i32
  %141 = sext i32 %140 to i64
  %142 = load %struct.nish_array*, %struct.nish_array** %from.addr, align 8
  %143 = load %struct.nish_array*, %struct.nish_array** %meta.addr, align 8
  %144 = call i32 @nish_udp_recv_from(i32 %fd, %struct.nish_array* %136, i64 0, i64 %141, %struct.nish_array* %142, %struct.nish_array* %143)
  %145 = call i8* @nish_str_from_i32(i32 %144)
  %146 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %135, i64 0, i32 0
  %147 = load i64, i64* %146, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %148 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %135, i64 0, i32 1
  %149 = load i64, i64* %148, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %150 = icmp eq i64 %147, %149
  br i1 %150, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %135, i64 8)
  br label %push.store.1

push.store.1:
  %151 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %135, i64 0, i32 2
  %152 = load i8*, i8** %151, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %153 = bitcast i8* %152 to i8**
  %154 = getelementptr inbounds i8*, i8** %153, i64 %147
  store i8* %145, i8** %154, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %155 = add i64 %147, 1
  store i64 %155, i64* %146, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %156 = trunc i64 %155 to i32
  %157 = load %struct.nish_array*, %struct.nish_array** %line.addr, align 8
  %158 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %157, i64 0, i32 0
  %159 = load i64, i64* %158, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %160 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*) to i64*
  %161 = load i64, i64* %160, align 8
  %162 = sub i64 %159, 1
  %163 = mul i64 %161, %162
  %164 = icmp eq i64 %159, 0
  %165 = select i1 %164, i64 0, i64 %163
  store i64 %165, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %166 = load i64, i64* %join.at, align 8
  %167 = icmp ult i64 %166, %159
  br i1 %167, label %join.sum.body, label %join.copy

join.sum.body:
  %168 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %157, i64 0, i32 2
  %169 = load i8*, i8** %168, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %170 = bitcast i8* %169 to i8**
  %171 = getelementptr inbounds i8*, i8** %170, i64 %166
  %172 = load i8*, i8** %171, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %173 = load i64, i64* %join.total, align 8
  %174 = bitcast i8* %172 to i64*
  %175 = load i64, i64* %174, align 8
  %176 = add i64 %173, %175
  store i64 %176, i64* %join.total, align 8
  %177 = add i64 %166, 1
  store i64 %177, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %178 = load i64, i64* %join.total, align 8
  %179 = icmp ugt i64 %178, 2147483647
  %180 = add i64 %178, 9
  %181 = select i1 %179, i64 4611686018427387904, i64 %180
  %182 = call i8* @nish_alloc_struct(i64 %181)
  %183 = bitcast i8* %182 to i64*
  store i64 %178, i64* %183, align 8
  %184 = getelementptr inbounds i8, i8* %182, i64 8
  store i8* %184, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %185 = load i64, i64* %join.at, align 8
  %186 = icmp ult i64 %185, %159
  br i1 %186, label %join.part, label %join.end

join.part:
  %187 = load i8*, i8** %join.p, align 8
  %188 = icmp eq i64 %185, 0
  %189 = select i1 %188, i64 0, i64 %161
  %190 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %187, i8* %190, i64 %189, i1 false)
  %191 = getelementptr inbounds i8, i8* %187, i64 %189
  %192 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %157, i64 0, i32 2
  %193 = load i8*, i8** %192, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %194 = bitcast i8* %193 to i8**
  %195 = getelementptr inbounds i8*, i8** %194, i64 %185
  %196 = load i8*, i8** %195, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %197 = bitcast i8* %196 to i64*
  %198 = load i64, i64* %197, align 8
  %199 = getelementptr inbounds i8, i8* %196, i64 8
  %200 = icmp eq i64 %198, 1
  br i1 %200, label %join.byte, label %join.bulk

join.byte:
  %201 = load i8, i8* %199, align 1
  store i8 %201, i8* %191, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %191, i8* %199, i64 %198, i1 false)
  br label %join.next

join.next:
  %202 = getelementptr inbounds i8, i8* %191, i64 %198
  store i8* %202, i8** %join.p, align 8
  %203 = add i64 %185, 1
  store i64 %203, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %204 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %204, align 1
  ret i8* %182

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
  %sent.addr = alloca %struct.nish_result.i32.i32*, align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [5 x i32], align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [5 x i32], align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [5 x i32], align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [5 x i32], align 8
  %none.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.8 = alloca %struct.nish_array, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_udp_bind(i8* bitcast ({ i64, [10 x i8] }* @.str.5 to i8*), i32 0, i32 0)
  store i32 %0, i32* %a.addr, align 4
  %1 = call i32 @nish_udp_bind(i8* bitcast ({ i64, [10 x i8] }* @.str.5 to i8*), i32 0, i32 0)
  store i32 %1, i32* %b.addr, align 4
  %2 = call i32 @nish_udp_bind(i8* bitcast ({ i64, [10 x i8] }* @.str.5 to i8*), i32 0, i32 0)
  store i32 %2, i32* %c.addr, align 4
  %3 = mul nsw i32 2, 18
  %4 = sext i32 %3 to i64
  %5 = icmp ule i64 %4, 2147483647
  br i1 %5, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.6 to i8*))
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
  %22 = call i32 @nish_net_address(%struct.nish_array* %19, i8* bitcast ({ i64, [10 x i8] }* @.str.5 to i8*), i32 %21)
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
  %44 = call i32 @nish_net_address(%struct.nish_array* %41, i8* bitcast ({ i64, [10 x i8] }* @.str.5 to i8*), i32 %43)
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
  call void @llvm.memset.p0i8.i64(i8* align 8 %68, i8 0, i64 4615, i1 false), !alias.scope !4, !noalias !3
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
  %131 = load i32, i32* %a.addr, align 4
  %132 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %133 = load %struct.nish_array*, %struct.nish_array** %offs.addr, align 8
  %134 = load %struct.nish_array*, %struct.nish_array** %lens.addr, align 8
  %135 = load %struct.nish_array*, %struct.nish_array** %addrs.addr, align 8
  %136 = load %struct.nish_array*, %struct.nish_array** %to.addr, align 8
  %137 = load %struct.nish_array*, %struct.nish_array** %segs.addr, align 8
  %138 = call i32 @nish_udp_send_batch(i32 %131, %struct.nish_array* %132, %struct.nish_array* %133, %struct.nish_array* %134, %struct.nish_array* %135, %struct.nish_array* %136, %struct.nish_array* %137, i32 6)
  %139 = call i8* @nish_alloc_struct(i64 12)
  %140 = bitcast i8* %139 to %struct.nish_result.i32.i32*
  %141 = icmp sge i32 %138, 0
  %142 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %140, i32 0, i32 0
  store i1 %141, i1* %142, align 1
  %143 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %140, i32 0, i32 1
  store i32 %138, i32* %143, align 4
  %144 = sub i32 0, %138
  %145 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %140, i32 0, i32 2
  store i32 %144, i32* %145, align 4
  store %struct.nish_result.i32.i32* %140, %struct.nish_result.i32.i32** %sent.addr, align 8
  %146 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %sent.addr, align 8
  %147 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %146, i32 0, i32 0
  %148 = load i1, i1* %147, align 1
  %149 = insertvalue { i1, i32, i32 } undef, i1 %148, 0
  %150 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %146, i32 0, i32 2
  %151 = load i32, i32* %150, align 4
  %152 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %146, i32 0, i32 1
  %153 = load i32, i32* %152, align 4
  %154 = insertvalue { i1, i32, i32 } %149, i32 %153, 1
  %155 = insertvalue { i1, i32, i32 } %154, i32 %151, 2
  %156 = call i64 @nish_arena_mark()
  %157 = call i8* @show({ i1, i32, i32 } %155)
  %158 = call i8* @nish_arena_keep(i64 %156, i8* %157)
  %159 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*), i8* %158)
  call void @nish_print(i8* %159)
  %160 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %sent.addr, align 8
  %161 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %160, i32 0, i32 0
  %162 = load i1, i1* %161, align 1
  %163 = call i1 @llvm.expect.i1(i1 %162, i1 true)
  br i1 %163, label %if.then, label %if.else

if.then:
  %164 = load i32, i32* %b.addr, align 4
  %165 = load i32, i32* %a.addr, align 4
  %166 = call i32 @nish_net_local_port(i32 %165)
  %167 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %168 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 5, i64* %168, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %169 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 5, i64* %169, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %170 = bitcast [5 x i32]* %arr.data.4 to i8*
  %171 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %170, i8** %171, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %172 = bitcast i8* %170 to i32*
  %173 = getelementptr inbounds i32, i32* %172, i64 0
  store i32 0, i32* %173, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %174 = getelementptr inbounds i32, i32* %172, i64 1
  store i32 2403, i32* %174, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %175 = getelementptr inbounds i32, i32* %172, i64 2
  store i32 2803, i32* %175, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %176 = getelementptr inbounds i32, i32* %172, i64 3
  store i32 3203, i32* %176, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %177 = getelementptr inbounds i32, i32* %172, i64 4
  store i32 3408, i32* %177, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %178 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 5, i64* %178, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %179 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 5, i64* %179, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %180 = bitcast [5 x i32]* %arr.data.5 to i8*
  %181 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %180, i8** %181, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %182 = bitcast i8* %180 to i32*
  %183 = getelementptr inbounds i32, i32* %182, i64 0
  store i32 3, i32* %183, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %184 = getelementptr inbounds i32, i32* %182, i64 1
  store i32 400, i32* %184, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %185 = getelementptr inbounds i32, i32* %182, i64 2
  store i32 400, i32* %185, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %186 = getelementptr inbounds i32, i32* %182, i64 3
  store i32 200, i32* %186, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %187 = getelementptr inbounds i32, i32* %182, i64 4
  store i32 7, i32* %187, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %188 = call i64 @nish_arena_mark()
  %189 = call i8* @readAll(i32 %164, i32 %166, %struct.nish_array* %167, %struct.nish_array* %arr.hdr.4, %struct.nish_array* %arr.hdr.5)
  %190 = call i8* @nish_arena_keep(i64 %188, i8* %189)
  %191 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*), i8* %190)
  call void @nish_print(i8* %191)
  %192 = load i32, i32* %c.addr, align 4
  %193 = load i32, i32* %a.addr, align 4
  %194 = call i32 @nish_net_local_port(i32 %193)
  %195 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %196 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 5, i64* %196, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %197 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 5, i64* %197, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %198 = bitcast [5 x i32]* %arr.data.6 to i8*
  %199 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %198, i8** %199, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %200 = bitcast i8* %198 to i32*
  %201 = getelementptr inbounds i32, i32* %200, i64 0
  store i32 3, i32* %201, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %202 = getelementptr inbounds i32, i32* %200, i64 1
  store i32 1203, i32* %202, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %203 = getelementptr inbounds i32, i32* %200, i64 2
  store i32 3403, i32* %203, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %204 = getelementptr inbounds i32, i32* %200, i64 3
  store i32 3415, i32* %204, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %205 = getelementptr inbounds i32, i32* %200, i64 4
  store i32 4015, i32* %205, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %206 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 5, i64* %206, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %207 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 5, i64* %207, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %208 = bitcast [5 x i32]* %arr.data.7 to i8*
  %209 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %208, i8** %209, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %210 = bitcast i8* %208 to i32*
  %211 = getelementptr inbounds i32, i32* %210, i64 0
  store i32 1200, i32* %211, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %212 = getelementptr inbounds i32, i32* %210, i64 1
  store i32 1200, i32* %212, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %213 = getelementptr inbounds i32, i32* %210, i64 2
  store i32 5, i32* %213, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %214 = getelementptr inbounds i32, i32* %210, i64 3
  store i32 600, i32* %214, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %215 = getelementptr inbounds i32, i32* %210, i64 4
  store i32 600, i32* %215, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %216 = call i64 @nish_arena_mark()
  %217 = call i8* @readAll(i32 %192, i32 %194, %struct.nish_array* %195, %struct.nish_array* %arr.hdr.6, %struct.nish_array* %arr.hdr.7)
  %218 = call i8* @nish_arena_keep(i64 %216, i8* %217)
  %219 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.9 to i8*), i8* %218)
  call void @nish_print(i8* %219)
  br label %if.end

if.else:
  %220 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 0, i64* %220, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %221 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 0, i64* %221, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %222 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* null, i8** %222, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.8, %struct.nish_array** %none.addr, align 8
  %223 = load i32, i32* %b.addr, align 4
  %224 = load i32, i32* %a.addr, align 4
  %225 = call i32 @nish_net_local_port(i32 %224)
  %226 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %227 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %228 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %229 = call i64 @nish_arena_mark()
  %230 = call i8* @readAll(i32 %223, i32 %225, %struct.nish_array* %226, %struct.nish_array* %227, %struct.nish_array* %228)
  %231 = call i8* @nish_arena_keep(i64 %229, i8* %230)
  %232 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*), i8* %231)
  call void @nish_print(i8* %232)
  %233 = load i32, i32* %c.addr, align 4
  %234 = load i32, i32* %a.addr, align 4
  %235 = call i32 @nish_net_local_port(i32 %234)
  %236 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %237 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %238 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %239 = call i64 @nish_arena_mark()
  %240 = call i8* @readAll(i32 %233, i32 %235, %struct.nish_array* %236, %struct.nish_array* %237, %struct.nish_array* %238)
  %241 = call i8* @nish_arena_keep(i64 %239, i8* %240)
  %242 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.9 to i8*), i8* %241)
  call void @nish_print(i8* %242)
  br label %if.end

if.end:
  %243 = load i32, i32* %a.addr, align 4
  %244 = call i32 @nish_net_close(i32 %243)
  %245 = load i32, i32* %b.addr, align 4
  %246 = call i32 @nish_net_close(i32 %245)
  %247 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %244, i32 %246)
  %248 = extractvalue { i32, i1 } %247, 0
  %249 = extractvalue { i32, i1 } %247, 1
  br i1 %249, label %ovf.fail, label %ovf.ok

ovf.ok:
  %250 = load i32, i32* %c.addr, align 4
  %251 = call i32 @nish_net_close(i32 %250)
  %252 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %248, i32 %251)
  %253 = extractvalue { i32, i1 } %252, 0
  %254 = extractvalue { i32, i1 } %252, 1
  br i1 %254, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %255 = call i8* @nish_str_from_i32(i32 %253)
  call void @nish_print(i8* %255)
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
