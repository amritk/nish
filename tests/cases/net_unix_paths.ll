%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"build/test/\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"p\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"nup-plain.sock\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"listen \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" mode \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [90 x i8] } { i64 89, [90 x i8] c"`modeOf`: argument 1 (path) holds a NUL byte, which C would read as the end of the string\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"connect \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"live default \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"live stale \00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"after close mode \00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"dead connect \00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"dead default \00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"dead stale \00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"nup-shared.sock\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"mode 0660 \00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"nup-regular.sock\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"regular written \00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"keep\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"regular stale \00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" size \00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [90 x i8] } { i64 89, [90 x i8] c"`sizeOf`: argument 1 (path) holds a NUL byte, which C would read as the end of the string\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"nup-missing.sock\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"missing connect \00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"107 bytes \00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"108 bytes \00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"107 bytes after \00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"chmod after listen \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i32 @modeOf(i8*)
declare i32 @sizeOf(i8*)
declare i32 @listenedFirst()
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare i8* @memchr(i8*, i32, i64)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_unlink(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_net_close(i32 noundef) #0
declare noundef i32 @nish_unix_listen(i8* noundef nonnull readonly align 8 nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish_unix_listen_mode(i8* noundef nonnull readonly align 8 nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish_unix_connect(i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #3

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

define internal noundef nonnull align 8 i8* @fresh(i8* noundef nonnull noalias readonly align 8 nocapture %name) #0 {
entry:
  %path.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.0 to i8*), i8* %name)
  store i8* %0, i8** %path.addr, align 8
  %1 = load i8*, i8** %path.addr, align 8
  %2 = call i32 @nish_unlink(i8* %1)
  %3 = icmp slt i32 %2, 0
  %4 = sub i32 0, %2
  %5 = select i1 %3, i32 %4, i32 0
  %6 = icmp eq i32 %5, 0
  %7 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %6, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %5, i32* %8, align 4
  %9 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = load i8*, i8** %path.addr, align 8
  ret i8* %11
}

define internal noundef nonnull align 8 i8* @longPath(i32 noundef %n) #1 {
entry:
  %parts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i8*], align 8
  %i.addr = alloca i32, align 4
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [1 x i8*]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i8**
  %5 = getelementptr inbounds i8*, i8** %4, i64 0
  store i8* bitcast ({ i64, [12 x i8] }* @.str.0 to i8*), i8** %5, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %parts.addr, align 8
  %6 = bitcast i8* bitcast ({ i64, [12 x i8] }* @.str.0 to i8*) to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  store i32 %8, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %9 = load i32, i32* %i.addr, align 4
  %10 = icmp slt i32 %9, %n
  br i1 %10, label %for.body, label %for.end

for.body:
  %11 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 1
  %15 = load i64, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = icmp eq i64 %13, %15
  br i1 %16, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %11, i64 8)
  br label %push.store

push.store:
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %19 = bitcast i8* %18 to i8**
  %20 = getelementptr inbounds i8*, i8** %19, i64 %13
  store i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i8** %20, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %21 = add i64 %13, 1
  store i64 %21, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = trunc i64 %21 to i32
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %25 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 0
  %27 = load i64, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %28 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*) to i64*
  %29 = load i64, i64* %28, align 8
  %30 = sub i64 %27, 1
  %31 = mul i64 %29, %30
  %32 = icmp eq i64 %27, 0
  %33 = select i1 %32, i64 0, i64 %31
  store i64 %33, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %34 = load i64, i64* %join.at, align 8
  %35 = icmp ult i64 %34, %27
  br i1 %35, label %join.sum.body, label %join.copy

join.sum.body:
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 2
  %37 = load i8*, i8** %36, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %38 = bitcast i8* %37 to i8**
  %39 = getelementptr inbounds i8*, i8** %38, i64 %34
  %40 = load i8*, i8** %39, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %41 = load i64, i64* %join.total, align 8
  %42 = bitcast i8* %40 to i64*
  %43 = load i64, i64* %42, align 8
  %44 = add i64 %41, %43
  store i64 %44, i64* %join.total, align 8
  %45 = add i64 %34, 1
  store i64 %45, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %46 = load i64, i64* %join.total, align 8
  %47 = icmp ugt i64 %46, 2147483647
  %48 = add i64 %46, 9
  %49 = select i1 %47, i64 4611686018427387904, i64 %48
  %50 = call i8* @nish_alloc_struct(i64 %49)
  %51 = bitcast i8* %50 to i64*
  store i64 %46, i64* %51, align 8
  %52 = getelementptr inbounds i8, i8* %50, i64 8
  store i8* %52, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %53 = load i64, i64* %join.at, align 8
  %54 = icmp ult i64 %53, %27
  br i1 %54, label %join.part, label %join.end

join.part:
  %55 = load i8*, i8** %join.p, align 8
  %56 = icmp eq i64 %53, 0
  %57 = select i1 %56, i64 0, i64 %29
  %58 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %55, i8* %58, i64 %57, i1 false)
  %59 = getelementptr inbounds i8, i8* %55, i64 %57
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 2
  %61 = load i8*, i8** %60, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %62 = bitcast i8* %61 to i8**
  %63 = getelementptr inbounds i8*, i8** %62, i64 %53
  %64 = load i8*, i8** %63, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %65 = bitcast i8* %64 to i64*
  %66 = load i64, i64* %65, align 8
  %67 = getelementptr inbounds i8, i8* %64, i64 8
  %68 = icmp eq i64 %66, 1
  br i1 %68, label %join.byte, label %join.bulk

join.byte:
  %69 = load i8, i8* %67, align 1
  store i8 %69, i8* %59, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %59, i8* %67, i64 %66, i1 false)
  br label %join.next

join.next:
  %70 = getelementptr inbounds i8, i8* %59, i64 %66
  store i8* %70, i8** %join.p, align 8
  %71 = add i64 %53, 1
  store i64 %71, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %72 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %72, align 1
  ret i8* %50
}

define noundef i32 @run() #0 {
entry:
  %plain.addr = alloca i8*, align 8
  %listener.addr = alloca i32, align 4
  %client.addr = alloca i32, align 4
  %again.addr = alloca i32, align 4
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %shared.addr = alloca i8*, align 8
  %group.addr = alloca i32, align 4
  %peer.addr = alloca i32, align 4
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %regular.addr = alloca i8*, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.3 = alloca %struct.nish_result.void.i32, align 8
  %missing.addr = alloca i8*, align 8
  %fits.addr = alloca i8*, align 8
  %nish_result.void.i32.obj.4 = alloca %struct.nish_result.void.i32, align 8
  %edge.addr = alloca i32, align 4
  %nish_result.void.i32.obj.5 = alloca %struct.nish_result.void.i32, align 8
  %long.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @fresh(i8* bitcast ({ i64, [15 x i8] }* @.str.3 to i8*))
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  store i8* %2, i8** %plain.addr, align 8
  %3 = load i8*, i8** %plain.addr, align 8
  %4 = call i32 @nish_unix_listen(i8* %3, i32 4, i32 0)
  store i32 %4, i32* %listener.addr, align 4
  %5 = load i32, i32* %listener.addr, align 4
  %6 = icmp sge i32 %5, 0
  %7 = select i1 %6, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.4 to i8*), i8* %7)
  %9 = call i8* @nish_str_concat(i8* %8, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  %10 = load i8*, i8** %plain.addr, align 8
  %11 = getelementptr inbounds i8, i8* %10, i64 8
  %12 = bitcast i8* %10 to i64*
  %13 = load i64, i64* %12, align 8
  %14 = call i8* @memchr(i8* %11, i32 0, i64 %13)
  %15 = icmp ne i8* %14, null
  br i1 %15, label %ffi.nul, label %ffi.ok

ffi.nul:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.8 to i8*))
  unreachable

ffi.ok:
  %16 = getelementptr inbounds i8, i8* %10, i64 8
  %17 = call i32 @modeOf(i8* %16)
  %18 = call i8* @nish_str_from_i32(i32 %17)
  %19 = call i8* @nish_str_concat(i8* %9, i8* %18)
  call void @nish_print(i8* %19)
  %20 = load i8*, i8** %plain.addr, align 8
  %21 = call i32 @nish_unix_connect(i8* %20)
  store i32 %21, i32* %client.addr, align 4
  %22 = load i32, i32* %client.addr, align 4
  %23 = icmp sge i32 %22, 0
  %24 = select i1 %23, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %25 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.9 to i8*), i8* %24)
  call void @nish_print(i8* %25)
  %26 = load i8*, i8** %plain.addr, align 8
  %27 = call i32 @nish_unix_listen(i8* %26, i32 4, i32 0)
  %28 = call i8* @nish_str_from_i32(i32 %27)
  %29 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.10 to i8*), i8* %28)
  call void @nish_print(i8* %29)
  %30 = load i8*, i8** %plain.addr, align 8
  %31 = call i32 @nish_unix_listen(i8* %30, i32 4, i32 1)
  %32 = call i8* @nish_str_from_i32(i32 %31)
  %33 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.11 to i8*), i8* %32)
  call void @nish_print(i8* %33)
  %34 = load i32, i32* %client.addr, align 4
  %35 = call i32 @nish_net_close(i32 %34)
  %36 = load i32, i32* %listener.addr, align 4
  %37 = call i32 @nish_net_close(i32 %36)
  %38 = load i8*, i8** %plain.addr, align 8
  %39 = getelementptr inbounds i8, i8* %38, i64 8
  %40 = bitcast i8* %38 to i64*
  %41 = load i64, i64* %40, align 8
  %42 = call i8* @memchr(i8* %39, i32 0, i64 %41)
  %43 = icmp ne i8* %42, null
  br i1 %43, label %ffi.nul.1, label %ffi.ok.1

ffi.nul.1:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.8 to i8*))
  unreachable

ffi.ok.1:
  %44 = getelementptr inbounds i8, i8* %38, i64 8
  %45 = call i32 @modeOf(i8* %44)
  %46 = call i8* @nish_str_from_i32(i32 %45)
  %47 = call i8* @nish_str_concat(i8* bitcast ({ i64, [18 x i8] }* @.str.12 to i8*), i8* %46)
  call void @nish_print(i8* %47)
  %48 = load i8*, i8** %plain.addr, align 8
  %49 = call i32 @nish_unix_connect(i8* %48)
  %50 = call i8* @nish_str_from_i32(i32 %49)
  %51 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.13 to i8*), i8* %50)
  call void @nish_print(i8* %51)
  %52 = load i8*, i8** %plain.addr, align 8
  %53 = call i32 @nish_unix_listen(i8* %52, i32 4, i32 0)
  %54 = call i8* @nish_str_from_i32(i32 %53)
  %55 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.14 to i8*), i8* %54)
  call void @nish_print(i8* %55)
  %56 = load i8*, i8** %plain.addr, align 8
  %57 = call i32 @nish_unix_listen(i8* %56, i32 4, i32 1)
  store i32 %57, i32* %again.addr, align 4
  %58 = load i32, i32* %again.addr, align 4
  %59 = icmp sge i32 %58, 0
  %60 = select i1 %59, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %61 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.15 to i8*), i8* %60)
  %62 = call i8* @nish_str_concat(i8* %61, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  %63 = load i8*, i8** %plain.addr, align 8
  %64 = getelementptr inbounds i8, i8* %63, i64 8
  %65 = bitcast i8* %63 to i64*
  %66 = load i64, i64* %65, align 8
  %67 = call i8* @memchr(i8* %64, i32 0, i64 %66)
  %68 = icmp ne i8* %67, null
  br i1 %68, label %ffi.nul.2, label %ffi.ok.2

ffi.nul.2:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.8 to i8*))
  unreachable

ffi.ok.2:
  %69 = getelementptr inbounds i8, i8* %63, i64 8
  %70 = call i32 @modeOf(i8* %69)
  %71 = call i8* @nish_str_from_i32(i32 %70)
  %72 = call i8* @nish_str_concat(i8* %62, i8* %71)
  call void @nish_print(i8* %72)
  %73 = load i32, i32* %again.addr, align 4
  %74 = call i32 @nish_net_close(i32 %73)
  %75 = load i8*, i8** %plain.addr, align 8
  %76 = call i32 @nish_unlink(i8* %75)
  %77 = icmp slt i32 %76, 0
  %78 = sub i32 0, %76
  %79 = select i1 %77, i32 %78, i32 0
  %80 = icmp eq i32 %79, 0
  %81 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %80, i1* %81, align 1
  %82 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %79, i32* %82, align 4
  %83 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %84 = load i1, i1* %83, align 1
  %85 = call i64 @nish_arena_mark()
  %86 = call i8* @fresh(i8* bitcast ({ i64, [16 x i8] }* @.str.16 to i8*))
  %87 = call i8* @nish_arena_keep(i64 %85, i8* %86)
  store i8* %87, i8** %shared.addr, align 8
  %88 = load i8*, i8** %shared.addr, align 8
  %89 = call i32 @nish_unix_listen_mode(i8* %88, i32 4, i32 0, i32 432)
  store i32 %89, i32* %group.addr, align 4
  %90 = load i32, i32* %group.addr, align 4
  %91 = icmp sge i32 %90, 0
  %92 = select i1 %91, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %93 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.17 to i8*), i8* %92)
  %94 = call i8* @nish_str_concat(i8* %93, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  %95 = load i8*, i8** %shared.addr, align 8
  %96 = getelementptr inbounds i8, i8* %95, i64 8
  %97 = bitcast i8* %95 to i64*
  %98 = load i64, i64* %97, align 8
  %99 = call i8* @memchr(i8* %96, i32 0, i64 %98)
  %100 = icmp ne i8* %99, null
  br i1 %100, label %ffi.nul.3, label %ffi.ok.3

ffi.nul.3:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.8 to i8*))
  unreachable

ffi.ok.3:
  %101 = getelementptr inbounds i8, i8* %95, i64 8
  %102 = call i32 @modeOf(i8* %101)
  %103 = call i8* @nish_str_from_i32(i32 %102)
  %104 = call i8* @nish_str_concat(i8* %94, i8* %103)
  call void @nish_print(i8* %104)
  %105 = load i8*, i8** %shared.addr, align 8
  %106 = call i32 @nish_unix_connect(i8* %105)
  store i32 %106, i32* %peer.addr, align 4
  %107 = load i32, i32* %peer.addr, align 4
  %108 = icmp sge i32 %107, 0
  %109 = select i1 %108, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %110 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.9 to i8*), i8* %109)
  call void @nish_print(i8* %110)
  %111 = load i32, i32* %peer.addr, align 4
  %112 = call i32 @nish_net_close(i32 %111)
  %113 = load i32, i32* %group.addr, align 4
  %114 = call i32 @nish_net_close(i32 %113)
  %115 = load i8*, i8** %shared.addr, align 8
  %116 = call i32 @nish_unlink(i8* %115)
  %117 = icmp slt i32 %116, 0
  %118 = sub i32 0, %116
  %119 = select i1 %117, i32 %118, i32 0
  %120 = icmp eq i32 %119, 0
  %121 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %120, i1* %121, align 1
  %122 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %119, i32* %122, align 4
  %123 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %124 = load i1, i1* %123, align 1
  %125 = call i64 @nish_arena_mark()
  %126 = call i8* @fresh(i8* bitcast ({ i64, [17 x i8] }* @.str.18 to i8*))
  %127 = call i8* @nish_arena_keep(i64 %125, i8* %126)
  store i8* %127, i8** %regular.addr, align 8
  %128 = load i8*, i8** %regular.addr, align 8
  %129 = call i32 @nish_write_file(i8* %128, i8* bitcast ({ i64, [5 x i8] }* @.str.20 to i8*))
  %130 = icmp eq i32 %129, 0
  %131 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %130, i1* %131, align 1
  %132 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %129, i32* %132, align 4
  %133 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %134 = load i1, i1* %133, align 1
  %135 = select i1 %134, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %136 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.19 to i8*), i8* %135)
  call void @nish_print(i8* %136)
  %137 = load i8*, i8** %regular.addr, align 8
  %138 = call i32 @nish_unix_listen(i8* %137, i32 4, i32 1)
  %139 = call i8* @nish_str_from_i32(i32 %138)
  %140 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.21 to i8*), i8* %139)
  %141 = call i8* @nish_str_concat(i8* %140, i8* bitcast ({ i64, [7 x i8] }* @.str.22 to i8*))
  %142 = load i8*, i8** %regular.addr, align 8
  %143 = getelementptr inbounds i8, i8* %142, i64 8
  %144 = bitcast i8* %142 to i64*
  %145 = load i64, i64* %144, align 8
  %146 = call i8* @memchr(i8* %143, i32 0, i64 %145)
  %147 = icmp ne i8* %146, null
  br i1 %147, label %ffi.nul.4, label %ffi.ok.4

ffi.nul.4:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.23 to i8*))
  unreachable

ffi.ok.4:
  %148 = getelementptr inbounds i8, i8* %142, i64 8
  %149 = call i32 @sizeOf(i8* %148)
  %150 = call i8* @nish_str_from_i32(i32 %149)
  %151 = call i8* @nish_str_concat(i8* %141, i8* %150)
  call void @nish_print(i8* %151)
  %152 = load i8*, i8** %regular.addr, align 8
  %153 = call i32 @nish_unlink(i8* %152)
  %154 = icmp slt i32 %153, 0
  %155 = sub i32 0, %153
  %156 = select i1 %154, i32 %155, i32 0
  %157 = icmp eq i32 %156, 0
  %158 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %157, i1* %158, align 1
  %159 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %156, i32* %159, align 4
  %160 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  %161 = load i1, i1* %160, align 1
  %162 = call i64 @nish_arena_mark()
  %163 = call i8* @fresh(i8* bitcast ({ i64, [17 x i8] }* @.str.24 to i8*))
  %164 = call i8* @nish_arena_keep(i64 %162, i8* %163)
  store i8* %164, i8** %missing.addr, align 8
  %165 = load i8*, i8** %missing.addr, align 8
  %166 = call i32 @nish_unix_connect(i8* %165)
  %167 = call i8* @nish_str_from_i32(i32 %166)
  %168 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.25 to i8*), i8* %167)
  call void @nish_print(i8* %168)
  %169 = call i64 @nish_arena_mark()
  %170 = call i8* @longPath(i32 107)
  %171 = call i8* @nish_arena_keep(i64 %169, i8* %170)
  store i8* %171, i8** %fits.addr, align 8
  %172 = load i8*, i8** %fits.addr, align 8
  %173 = call i32 @nish_unlink(i8* %172)
  %174 = icmp slt i32 %173, 0
  %175 = sub i32 0, %173
  %176 = select i1 %174, i32 %175, i32 0
  %177 = icmp eq i32 %176, 0
  %178 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  store i1 %177, i1* %178, align 1
  %179 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  store i32 %176, i32* %179, align 4
  %180 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  %181 = load i1, i1* %180, align 1
  %182 = load i8*, i8** %fits.addr, align 8
  %183 = call i32 @nish_unix_listen(i8* %182, i32 4, i32 0)
  store i32 %183, i32* %edge.addr, align 4
  %184 = load i32, i32* %edge.addr, align 4
  %185 = icmp sge i32 %184, 0
  %186 = select i1 %185, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %187 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.26 to i8*), i8* %186)
  %188 = call i8* @nish_str_concat(i8* %187, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  %189 = load i8*, i8** %fits.addr, align 8
  %190 = getelementptr inbounds i8, i8* %189, i64 8
  %191 = bitcast i8* %189 to i64*
  %192 = load i64, i64* %191, align 8
  %193 = call i8* @memchr(i8* %190, i32 0, i64 %192)
  %194 = icmp ne i8* %193, null
  br i1 %194, label %ffi.nul.5, label %ffi.ok.5

ffi.nul.5:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.8 to i8*))
  unreachable

ffi.ok.5:
  %195 = getelementptr inbounds i8, i8* %189, i64 8
  %196 = call i32 @modeOf(i8* %195)
  %197 = call i8* @nish_str_from_i32(i32 %196)
  %198 = call i8* @nish_str_concat(i8* %188, i8* %197)
  call void @nish_print(i8* %198)
  %199 = load i32, i32* %edge.addr, align 4
  %200 = call i32 @nish_net_close(i32 %199)
  %201 = load i8*, i8** %fits.addr, align 8
  %202 = call i32 @nish_unlink(i8* %201)
  %203 = icmp slt i32 %202, 0
  %204 = sub i32 0, %202
  %205 = select i1 %203, i32 %204, i32 0
  %206 = icmp eq i32 %205, 0
  %207 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  store i1 %206, i1* %207, align 1
  %208 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  store i32 %205, i32* %208, align 4
  %209 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  %210 = load i1, i1* %209, align 1
  %211 = call i64 @nish_arena_mark()
  %212 = call i8* @longPath(i32 108)
  %213 = call i8* @nish_arena_keep(i64 %211, i8* %212)
  store i8* %213, i8** %long.addr, align 8
  %214 = load i8*, i8** %long.addr, align 8
  %215 = call i32 @nish_unix_listen(i8* %214, i32 4, i32 0)
  %216 = call i8* @nish_str_from_i32(i32 %215)
  %217 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.27 to i8*), i8* %216)
  %218 = call i8* @nish_str_concat(i8* %217, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  %219 = load i8*, i8** %long.addr, align 8
  %220 = getelementptr inbounds i8, i8* %219, i64 8
  %221 = bitcast i8* %219 to i64*
  %222 = load i64, i64* %221, align 8
  %223 = call i8* @memchr(i8* %220, i32 0, i64 %222)
  %224 = icmp ne i8* %223, null
  br i1 %224, label %ffi.nul.6, label %ffi.ok.6

ffi.nul.6:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.8 to i8*))
  unreachable

ffi.ok.6:
  %225 = getelementptr inbounds i8, i8* %219, i64 8
  %226 = call i32 @modeOf(i8* %225)
  %227 = call i8* @nish_str_from_i32(i32 %226)
  %228 = call i8* @nish_str_concat(i8* %218, i8* %227)
  call void @nish_print(i8* %228)
  %229 = load i8*, i8** %long.addr, align 8
  %230 = call i32 @nish_unix_listen_mode(i8* %229, i32 4, i32 0, i32 384)
  %231 = call i8* @nish_str_from_i32(i32 %230)
  %232 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.27 to i8*), i8* %231)
  %233 = call i8* @nish_str_concat(i8* %232, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  %234 = load i8*, i8** %long.addr, align 8
  %235 = getelementptr inbounds i8, i8* %234, i64 8
  %236 = bitcast i8* %234 to i64*
  %237 = load i64, i64* %236, align 8
  %238 = call i8* @memchr(i8* %235, i32 0, i64 %237)
  %239 = icmp ne i8* %238, null
  br i1 %239, label %ffi.nul.7, label %ffi.ok.7

ffi.nul.7:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.8 to i8*))
  unreachable

ffi.ok.7:
  %240 = getelementptr inbounds i8, i8* %234, i64 8
  %241 = call i32 @modeOf(i8* %240)
  %242 = call i8* @nish_str_from_i32(i32 %241)
  %243 = call i8* @nish_str_concat(i8* %233, i8* %242)
  call void @nish_print(i8* %243)
  %244 = load i8*, i8** %fits.addr, align 8
  %245 = getelementptr inbounds i8, i8* %244, i64 8
  %246 = bitcast i8* %244 to i64*
  %247 = load i64, i64* %246, align 8
  %248 = call i8* @memchr(i8* %245, i32 0, i64 %247)
  %249 = icmp ne i8* %248, null
  br i1 %249, label %ffi.nul.8, label %ffi.ok.8

ffi.nul.8:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.8 to i8*))
  unreachable

ffi.ok.8:
  %250 = getelementptr inbounds i8, i8* %244, i64 8
  %251 = call i32 @modeOf(i8* %250)
  %252 = call i8* @nish_str_from_i32(i32 %251)
  %253 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.28 to i8*), i8* %252)
  call void @nish_print(i8* %253)
  %254 = call i32 @listenedFirst()
  %255 = call i8* @nish_str_from_i32(i32 %254)
  %256 = call i8* @nish_str_concat(i8* bitcast ({ i64, [20 x i8] }* @.str.29 to i8*), i8* %255)
  call void @nish_print(i8* %256)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!15, !16, !17, !18, !19}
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
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
