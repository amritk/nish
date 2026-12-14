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
@.str.8 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\00\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [90 x i8] } { i64 89, [90 x i8] c"`modeOf`: argument 1 (path) holds a NUL byte, which C would read as the end of the string\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"connect \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"live default \00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"live stale \00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"after close mode \00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"dead connect \00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"dead default \00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"dead stale \00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"nup-shared.sock\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"mode 0660 \00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"nup-regular.sock\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"regular written \00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"keep\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"regular stale \00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" size \00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [90 x i8] } { i64 89, [90 x i8] c"`sizeOf`: argument 1 (path) holds a NUL byte, which C would read as the end of the string\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"nup-missing.sock\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"missing connect \00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"107 bytes \00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"108 bytes \00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"107 bytes after \00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"chmod after listen \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i32 @modeOf(i8*)
declare i32 @sizeOf(i8*)
declare i32 @listenedFirst()
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare i64 @nish_str_index_of(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_unlink(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_net_close(i32 noundef) #0
declare noundef i32 @nish_unix_listen(i8* noundef nonnull readonly align 8 nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish_unix_listen_mode(i8* noundef nonnull readonly align 8 nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish_unix_connect(i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #4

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
  %11 = call i64 @nish_str_index_of(i8* %10, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %12 = icmp sge i64 %11, 0
  br i1 %12, label %ffi.nul, label %ffi.ok

ffi.nul:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.9 to i8*))
  unreachable

ffi.ok:
  %13 = getelementptr inbounds i8, i8* %10, i64 8
  %14 = call i32 @modeOf(i8* %13)
  %15 = call i8* @nish_str_from_i32(i32 %14)
  %16 = call i8* @nish_str_concat(i8* %9, i8* %15)
  call void @nish_print(i8* %16)
  %17 = load i8*, i8** %plain.addr, align 8
  %18 = call i32 @nish_unix_connect(i8* %17)
  store i32 %18, i32* %client.addr, align 4
  %19 = load i32, i32* %client.addr, align 4
  %20 = icmp sge i32 %19, 0
  %21 = select i1 %20, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %22 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.10 to i8*), i8* %21)
  call void @nish_print(i8* %22)
  %23 = load i8*, i8** %plain.addr, align 8
  %24 = call i32 @nish_unix_listen(i8* %23, i32 4, i32 0)
  %25 = call i8* @nish_str_from_i32(i32 %24)
  %26 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.11 to i8*), i8* %25)
  call void @nish_print(i8* %26)
  %27 = load i8*, i8** %plain.addr, align 8
  %28 = call i32 @nish_unix_listen(i8* %27, i32 4, i32 1)
  %29 = call i8* @nish_str_from_i32(i32 %28)
  %30 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.12 to i8*), i8* %29)
  call void @nish_print(i8* %30)
  %31 = load i32, i32* %client.addr, align 4
  %32 = call i32 @nish_net_close(i32 %31)
  %33 = load i32, i32* %listener.addr, align 4
  %34 = call i32 @nish_net_close(i32 %33)
  %35 = load i8*, i8** %plain.addr, align 8
  %36 = call i64 @nish_str_index_of(i8* %35, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %37 = icmp sge i64 %36, 0
  br i1 %37, label %ffi.nul.1, label %ffi.ok.1

ffi.nul.1:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.9 to i8*))
  unreachable

ffi.ok.1:
  %38 = getelementptr inbounds i8, i8* %35, i64 8
  %39 = call i32 @modeOf(i8* %38)
  %40 = call i8* @nish_str_from_i32(i32 %39)
  %41 = call i8* @nish_str_concat(i8* bitcast ({ i64, [18 x i8] }* @.str.13 to i8*), i8* %40)
  call void @nish_print(i8* %41)
  %42 = load i8*, i8** %plain.addr, align 8
  %43 = call i32 @nish_unix_connect(i8* %42)
  %44 = call i8* @nish_str_from_i32(i32 %43)
  %45 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.14 to i8*), i8* %44)
  call void @nish_print(i8* %45)
  %46 = load i8*, i8** %plain.addr, align 8
  %47 = call i32 @nish_unix_listen(i8* %46, i32 4, i32 0)
  %48 = call i8* @nish_str_from_i32(i32 %47)
  %49 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.15 to i8*), i8* %48)
  call void @nish_print(i8* %49)
  %50 = load i8*, i8** %plain.addr, align 8
  %51 = call i32 @nish_unix_listen(i8* %50, i32 4, i32 1)
  store i32 %51, i32* %again.addr, align 4
  %52 = load i32, i32* %again.addr, align 4
  %53 = icmp sge i32 %52, 0
  %54 = select i1 %53, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %55 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.16 to i8*), i8* %54)
  %56 = call i8* @nish_str_concat(i8* %55, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  %57 = load i8*, i8** %plain.addr, align 8
  %58 = call i64 @nish_str_index_of(i8* %57, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %59 = icmp sge i64 %58, 0
  br i1 %59, label %ffi.nul.2, label %ffi.ok.2

ffi.nul.2:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.9 to i8*))
  unreachable

ffi.ok.2:
  %60 = getelementptr inbounds i8, i8* %57, i64 8
  %61 = call i32 @modeOf(i8* %60)
  %62 = call i8* @nish_str_from_i32(i32 %61)
  %63 = call i8* @nish_str_concat(i8* %56, i8* %62)
  call void @nish_print(i8* %63)
  %64 = load i32, i32* %again.addr, align 4
  %65 = call i32 @nish_net_close(i32 %64)
  %66 = load i8*, i8** %plain.addr, align 8
  %67 = call i32 @nish_unlink(i8* %66)
  %68 = icmp slt i32 %67, 0
  %69 = sub i32 0, %67
  %70 = select i1 %68, i32 %69, i32 0
  %71 = icmp eq i32 %70, 0
  %72 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %71, i1* %72, align 1
  %73 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %70, i32* %73, align 4
  %74 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %75 = load i1, i1* %74, align 1
  %76 = call i64 @nish_arena_mark()
  %77 = call i8* @fresh(i8* bitcast ({ i64, [16 x i8] }* @.str.17 to i8*))
  %78 = call i8* @nish_arena_keep(i64 %76, i8* %77)
  store i8* %78, i8** %shared.addr, align 8
  %79 = load i8*, i8** %shared.addr, align 8
  %80 = call i32 @nish_unix_listen_mode(i8* %79, i32 4, i32 0, i32 432)
  store i32 %80, i32* %group.addr, align 4
  %81 = load i32, i32* %group.addr, align 4
  %82 = icmp sge i32 %81, 0
  %83 = select i1 %82, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %84 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.18 to i8*), i8* %83)
  %85 = call i8* @nish_str_concat(i8* %84, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  %86 = load i8*, i8** %shared.addr, align 8
  %87 = call i64 @nish_str_index_of(i8* %86, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %88 = icmp sge i64 %87, 0
  br i1 %88, label %ffi.nul.3, label %ffi.ok.3

ffi.nul.3:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.9 to i8*))
  unreachable

ffi.ok.3:
  %89 = getelementptr inbounds i8, i8* %86, i64 8
  %90 = call i32 @modeOf(i8* %89)
  %91 = call i8* @nish_str_from_i32(i32 %90)
  %92 = call i8* @nish_str_concat(i8* %85, i8* %91)
  call void @nish_print(i8* %92)
  %93 = load i8*, i8** %shared.addr, align 8
  %94 = call i32 @nish_unix_connect(i8* %93)
  store i32 %94, i32* %peer.addr, align 4
  %95 = load i32, i32* %peer.addr, align 4
  %96 = icmp sge i32 %95, 0
  %97 = select i1 %96, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %98 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.10 to i8*), i8* %97)
  call void @nish_print(i8* %98)
  %99 = load i32, i32* %peer.addr, align 4
  %100 = call i32 @nish_net_close(i32 %99)
  %101 = load i32, i32* %group.addr, align 4
  %102 = call i32 @nish_net_close(i32 %101)
  %103 = load i8*, i8** %shared.addr, align 8
  %104 = call i32 @nish_unlink(i8* %103)
  %105 = icmp slt i32 %104, 0
  %106 = sub i32 0, %104
  %107 = select i1 %105, i32 %106, i32 0
  %108 = icmp eq i32 %107, 0
  %109 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %108, i1* %109, align 1
  %110 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %107, i32* %110, align 4
  %111 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %112 = load i1, i1* %111, align 1
  %113 = call i64 @nish_arena_mark()
  %114 = call i8* @fresh(i8* bitcast ({ i64, [17 x i8] }* @.str.19 to i8*))
  %115 = call i8* @nish_arena_keep(i64 %113, i8* %114)
  store i8* %115, i8** %regular.addr, align 8
  %116 = load i8*, i8** %regular.addr, align 8
  %117 = call i32 @nish_write_file(i8* %116, i8* bitcast ({ i64, [5 x i8] }* @.str.21 to i8*))
  %118 = icmp eq i32 %117, 0
  %119 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %118, i1* %119, align 1
  %120 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %117, i32* %120, align 4
  %121 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %122 = load i1, i1* %121, align 1
  %123 = select i1 %122, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %124 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.20 to i8*), i8* %123)
  call void @nish_print(i8* %124)
  %125 = load i8*, i8** %regular.addr, align 8
  %126 = call i32 @nish_unix_listen(i8* %125, i32 4, i32 1)
  %127 = call i8* @nish_str_from_i32(i32 %126)
  %128 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.22 to i8*), i8* %127)
  %129 = call i8* @nish_str_concat(i8* %128, i8* bitcast ({ i64, [7 x i8] }* @.str.23 to i8*))
  %130 = load i8*, i8** %regular.addr, align 8
  %131 = call i64 @nish_str_index_of(i8* %130, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %132 = icmp sge i64 %131, 0
  br i1 %132, label %ffi.nul.4, label %ffi.ok.4

ffi.nul.4:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.24 to i8*))
  unreachable

ffi.ok.4:
  %133 = getelementptr inbounds i8, i8* %130, i64 8
  %134 = call i32 @sizeOf(i8* %133)
  %135 = call i8* @nish_str_from_i32(i32 %134)
  %136 = call i8* @nish_str_concat(i8* %129, i8* %135)
  call void @nish_print(i8* %136)
  %137 = load i8*, i8** %regular.addr, align 8
  %138 = call i32 @nish_unlink(i8* %137)
  %139 = icmp slt i32 %138, 0
  %140 = sub i32 0, %138
  %141 = select i1 %139, i32 %140, i32 0
  %142 = icmp eq i32 %141, 0
  %143 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %142, i1* %143, align 1
  %144 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %141, i32* %144, align 4
  %145 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  %146 = load i1, i1* %145, align 1
  %147 = call i64 @nish_arena_mark()
  %148 = call i8* @fresh(i8* bitcast ({ i64, [17 x i8] }* @.str.25 to i8*))
  %149 = call i8* @nish_arena_keep(i64 %147, i8* %148)
  store i8* %149, i8** %missing.addr, align 8
  %150 = load i8*, i8** %missing.addr, align 8
  %151 = call i32 @nish_unix_connect(i8* %150)
  %152 = call i8* @nish_str_from_i32(i32 %151)
  %153 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.26 to i8*), i8* %152)
  call void @nish_print(i8* %153)
  %154 = call i64 @nish_arena_mark()
  %155 = call i8* @longPath(i32 107)
  %156 = call i8* @nish_arena_keep(i64 %154, i8* %155)
  store i8* %156, i8** %fits.addr, align 8
  %157 = load i8*, i8** %fits.addr, align 8
  %158 = call i32 @nish_unlink(i8* %157)
  %159 = icmp slt i32 %158, 0
  %160 = sub i32 0, %158
  %161 = select i1 %159, i32 %160, i32 0
  %162 = icmp eq i32 %161, 0
  %163 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  store i1 %162, i1* %163, align 1
  %164 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  store i32 %161, i32* %164, align 4
  %165 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  %166 = load i1, i1* %165, align 1
  %167 = load i8*, i8** %fits.addr, align 8
  %168 = call i32 @nish_unix_listen(i8* %167, i32 4, i32 0)
  store i32 %168, i32* %edge.addr, align 4
  %169 = load i32, i32* %edge.addr, align 4
  %170 = icmp sge i32 %169, 0
  %171 = select i1 %170, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %172 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.27 to i8*), i8* %171)
  %173 = call i8* @nish_str_concat(i8* %172, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  %174 = load i8*, i8** %fits.addr, align 8
  %175 = call i64 @nish_str_index_of(i8* %174, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %176 = icmp sge i64 %175, 0
  br i1 %176, label %ffi.nul.5, label %ffi.ok.5

ffi.nul.5:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.9 to i8*))
  unreachable

ffi.ok.5:
  %177 = getelementptr inbounds i8, i8* %174, i64 8
  %178 = call i32 @modeOf(i8* %177)
  %179 = call i8* @nish_str_from_i32(i32 %178)
  %180 = call i8* @nish_str_concat(i8* %173, i8* %179)
  call void @nish_print(i8* %180)
  %181 = load i32, i32* %edge.addr, align 4
  %182 = call i32 @nish_net_close(i32 %181)
  %183 = load i8*, i8** %fits.addr, align 8
  %184 = call i32 @nish_unlink(i8* %183)
  %185 = icmp slt i32 %184, 0
  %186 = sub i32 0, %184
  %187 = select i1 %185, i32 %186, i32 0
  %188 = icmp eq i32 %187, 0
  %189 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  store i1 %188, i1* %189, align 1
  %190 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  store i32 %187, i32* %190, align 4
  %191 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  %192 = load i1, i1* %191, align 1
  %193 = call i64 @nish_arena_mark()
  %194 = call i8* @longPath(i32 108)
  %195 = call i8* @nish_arena_keep(i64 %193, i8* %194)
  store i8* %195, i8** %long.addr, align 8
  %196 = load i8*, i8** %long.addr, align 8
  %197 = call i32 @nish_unix_listen(i8* %196, i32 4, i32 0)
  %198 = call i8* @nish_str_from_i32(i32 %197)
  %199 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.28 to i8*), i8* %198)
  %200 = call i8* @nish_str_concat(i8* %199, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  %201 = load i8*, i8** %long.addr, align 8
  %202 = call i64 @nish_str_index_of(i8* %201, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %203 = icmp sge i64 %202, 0
  br i1 %203, label %ffi.nul.6, label %ffi.ok.6

ffi.nul.6:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.9 to i8*))
  unreachable

ffi.ok.6:
  %204 = getelementptr inbounds i8, i8* %201, i64 8
  %205 = call i32 @modeOf(i8* %204)
  %206 = call i8* @nish_str_from_i32(i32 %205)
  %207 = call i8* @nish_str_concat(i8* %200, i8* %206)
  call void @nish_print(i8* %207)
  %208 = load i8*, i8** %long.addr, align 8
  %209 = call i32 @nish_unix_listen_mode(i8* %208, i32 4, i32 0, i32 384)
  %210 = call i8* @nish_str_from_i32(i32 %209)
  %211 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.28 to i8*), i8* %210)
  %212 = call i8* @nish_str_concat(i8* %211, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  %213 = load i8*, i8** %long.addr, align 8
  %214 = call i64 @nish_str_index_of(i8* %213, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %215 = icmp sge i64 %214, 0
  br i1 %215, label %ffi.nul.7, label %ffi.ok.7

ffi.nul.7:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.9 to i8*))
  unreachable

ffi.ok.7:
  %216 = getelementptr inbounds i8, i8* %213, i64 8
  %217 = call i32 @modeOf(i8* %216)
  %218 = call i8* @nish_str_from_i32(i32 %217)
  %219 = call i8* @nish_str_concat(i8* %212, i8* %218)
  call void @nish_print(i8* %219)
  %220 = load i8*, i8** %fits.addr, align 8
  %221 = call i64 @nish_str_index_of(i8* %220, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %222 = icmp sge i64 %221, 0
  br i1 %222, label %ffi.nul.8, label %ffi.ok.8

ffi.nul.8:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.9 to i8*))
  unreachable

ffi.ok.8:
  %223 = getelementptr inbounds i8, i8* %220, i64 8
  %224 = call i32 @modeOf(i8* %223)
  %225 = call i8* @nish_str_from_i32(i32 %224)
  %226 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.29 to i8*), i8* %225)
  call void @nish_print(i8* %226)
  %227 = call i32 @listenedFirst()
  %228 = call i8* @nish_str_from_i32(i32 %227)
  %229 = call i8* @nish_str_concat(i8* bitcast ({ i64, [20 x i8] }* @.str.30 to i8*), i8* %228)
  call void @nish_print(i8* %229)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
