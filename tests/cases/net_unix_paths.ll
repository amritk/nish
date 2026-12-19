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
declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare i8* @strchr(i8*, i32)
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

define private i1 @nish.ffi.nul(i8* %p, i64 %n) {
entry:
  %short = icmp ult i64 %n, 32
  br i1 %short, label %small, label %libc

libc:
  %nul = call i8* @strchr(i8* %p, i32 0)
  %end = getelementptr inbounds i8, i8* %p, i64 %n
  %early = icmp ne i8* %nul, %end
  ret i1 %early

small:
  %tiny = icmp ult i64 %n, 8
  br i1 %tiny, label %byte, label %two

two:
  %last = sub i64 %n, 8
  %ap = getelementptr inbounds i8, i8* %p, i64 0
  %aq = bitcast i8* %ap to i64*
  %a = load i64, i64* %aq, align 1
  %aless = sub i64 %a, 72340172838076673
  %aflip = xor i64 %a, -1
  %aboth = and i64 %aless, %aflip
  %am = and i64 %aboth, -9187201950435737472
  %zp = getelementptr inbounds i8, i8* %p, i64 %last
  %zq = bitcast i8* %zp to i64*
  %z = load i64, i64* %zq, align 1
  %zless = sub i64 %z, 72340172838076673
  %zflip = xor i64 %z, -1
  %zboth = and i64 %zless, %zflip
  %zm = and i64 %zboth, -9187201950435737472
  %az = or i64 %am, %zm
  %wide = icmp ugt i64 %n, 16
  br i1 %wide, label %four, label %two.done

two.done:
  %twohit = icmp ne i64 %az, 0
  ret i1 %twohit

four:
  %mid = sub i64 %n, 16
  %w8p = getelementptr inbounds i8, i8* %p, i64 8
  %bq = bitcast i8* %w8p to i64*
  %b = load i64, i64* %bq, align 1
  %bless = sub i64 %b, 72340172838076673
  %bflip = xor i64 %b, -1
  %bboth = and i64 %bless, %bflip
  %bm = and i64 %bboth, -9187201950435737472
  %yp = getelementptr inbounds i8, i8* %p, i64 %mid
  %yq = bitcast i8* %yp to i64*
  %y = load i64, i64* %yq, align 1
  %yless = sub i64 %y, 72340172838076673
  %yflip = xor i64 %y, -1
  %yboth = and i64 %yless, %yflip
  %ym = and i64 %yboth, -9187201950435737472
  %by = or i64 %bm, %ym
  %all = or i64 %az, %by
  %fourhit = icmp ne i64 %all, 0
  ret i1 %fourhit

byte:
  %j = phi i64 [ 0, %small ], [ %jnext, %bytenext ]
  %bmore = icmp ult i64 %j, %n
  br i1 %bmore, label %byteload, label %clean

byteload:
  %byp = getelementptr inbounds i8, i8* %p, i64 %j
  %byv = load i8, i8* %byp, align 1
  %jnext = add i64 %j, 1
  %bzero = icmp eq i8 %byv, 0
  br i1 %bzero, label %found, label %bytenext

bytenext:
  br label %byte

found:
  ret i1 true

clean:
  ret i1 false
}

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
  %11 = call i1 @llvm.expect.i1(i1 %10, i1 true)
  %12 = load i8*, i8** %path.addr, align 8
  ret i8* %12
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
  %14 = call i1 @nish.ffi.nul(i8* %11, i64 %13)
  br i1 %14, label %ffi.nul, label %ffi.ok

ffi.nul:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.8 to i8*))
  unreachable

ffi.ok:
  %15 = getelementptr inbounds i8, i8* %10, i64 8
  %16 = call i32 @modeOf(i8* %15)
  %17 = call i8* @nish_str_from_i32(i32 %16)
  %18 = call i8* @nish_str_concat(i8* %9, i8* %17)
  call void @nish_print(i8* %18)
  %19 = load i8*, i8** %plain.addr, align 8
  %20 = call i32 @nish_unix_connect(i8* %19)
  store i32 %20, i32* %client.addr, align 4
  %21 = load i32, i32* %client.addr, align 4
  %22 = icmp sge i32 %21, 0
  %23 = select i1 %22, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %24 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.9 to i8*), i8* %23)
  call void @nish_print(i8* %24)
  %25 = load i8*, i8** %plain.addr, align 8
  %26 = call i32 @nish_unix_listen(i8* %25, i32 4, i32 0)
  %27 = call i8* @nish_str_from_i32(i32 %26)
  %28 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.10 to i8*), i8* %27)
  call void @nish_print(i8* %28)
  %29 = load i8*, i8** %plain.addr, align 8
  %30 = call i32 @nish_unix_listen(i8* %29, i32 4, i32 1)
  %31 = call i8* @nish_str_from_i32(i32 %30)
  %32 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.11 to i8*), i8* %31)
  call void @nish_print(i8* %32)
  %33 = load i32, i32* %client.addr, align 4
  %34 = call i32 @nish_net_close(i32 %33)
  %35 = load i32, i32* %listener.addr, align 4
  %36 = call i32 @nish_net_close(i32 %35)
  %37 = load i8*, i8** %plain.addr, align 8
  %38 = getelementptr inbounds i8, i8* %37, i64 8
  %39 = bitcast i8* %37 to i64*
  %40 = load i64, i64* %39, align 8
  %41 = call i1 @nish.ffi.nul(i8* %38, i64 %40)
  br i1 %41, label %ffi.nul.1, label %ffi.ok.1

ffi.nul.1:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.8 to i8*))
  unreachable

ffi.ok.1:
  %42 = getelementptr inbounds i8, i8* %37, i64 8
  %43 = call i32 @modeOf(i8* %42)
  %44 = call i8* @nish_str_from_i32(i32 %43)
  %45 = call i8* @nish_str_concat(i8* bitcast ({ i64, [18 x i8] }* @.str.12 to i8*), i8* %44)
  call void @nish_print(i8* %45)
  %46 = load i8*, i8** %plain.addr, align 8
  %47 = call i32 @nish_unix_connect(i8* %46)
  %48 = call i8* @nish_str_from_i32(i32 %47)
  %49 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.13 to i8*), i8* %48)
  call void @nish_print(i8* %49)
  %50 = load i8*, i8** %plain.addr, align 8
  %51 = call i32 @nish_unix_listen(i8* %50, i32 4, i32 0)
  %52 = call i8* @nish_str_from_i32(i32 %51)
  %53 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.14 to i8*), i8* %52)
  call void @nish_print(i8* %53)
  %54 = load i8*, i8** %plain.addr, align 8
  %55 = call i32 @nish_unix_listen(i8* %54, i32 4, i32 1)
  store i32 %55, i32* %again.addr, align 4
  %56 = load i32, i32* %again.addr, align 4
  %57 = icmp sge i32 %56, 0
  %58 = select i1 %57, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %59 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.15 to i8*), i8* %58)
  %60 = call i8* @nish_str_concat(i8* %59, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  %61 = load i8*, i8** %plain.addr, align 8
  %62 = getelementptr inbounds i8, i8* %61, i64 8
  %63 = bitcast i8* %61 to i64*
  %64 = load i64, i64* %63, align 8
  %65 = call i1 @nish.ffi.nul(i8* %62, i64 %64)
  br i1 %65, label %ffi.nul.2, label %ffi.ok.2

ffi.nul.2:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.8 to i8*))
  unreachable

ffi.ok.2:
  %66 = getelementptr inbounds i8, i8* %61, i64 8
  %67 = call i32 @modeOf(i8* %66)
  %68 = call i8* @nish_str_from_i32(i32 %67)
  %69 = call i8* @nish_str_concat(i8* %60, i8* %68)
  call void @nish_print(i8* %69)
  %70 = load i32, i32* %again.addr, align 4
  %71 = call i32 @nish_net_close(i32 %70)
  %72 = load i8*, i8** %plain.addr, align 8
  %73 = call i32 @nish_unlink(i8* %72)
  %74 = icmp slt i32 %73, 0
  %75 = sub i32 0, %73
  %76 = select i1 %74, i32 %75, i32 0
  %77 = icmp eq i32 %76, 0
  %78 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %77, i1* %78, align 1
  %79 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %76, i32* %79, align 4
  %80 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %81 = load i1, i1* %80, align 1
  %82 = call i1 @llvm.expect.i1(i1 %81, i1 true)
  %83 = call i64 @nish_arena_mark()
  %84 = call i8* @fresh(i8* bitcast ({ i64, [16 x i8] }* @.str.16 to i8*))
  %85 = call i8* @nish_arena_keep(i64 %83, i8* %84)
  store i8* %85, i8** %shared.addr, align 8
  %86 = load i8*, i8** %shared.addr, align 8
  %87 = call i32 @nish_unix_listen_mode(i8* %86, i32 4, i32 0, i32 432)
  store i32 %87, i32* %group.addr, align 4
  %88 = load i32, i32* %group.addr, align 4
  %89 = icmp sge i32 %88, 0
  %90 = select i1 %89, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %91 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.17 to i8*), i8* %90)
  %92 = call i8* @nish_str_concat(i8* %91, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  %93 = load i8*, i8** %shared.addr, align 8
  %94 = getelementptr inbounds i8, i8* %93, i64 8
  %95 = bitcast i8* %93 to i64*
  %96 = load i64, i64* %95, align 8
  %97 = call i1 @nish.ffi.nul(i8* %94, i64 %96)
  br i1 %97, label %ffi.nul.3, label %ffi.ok.3

ffi.nul.3:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.8 to i8*))
  unreachable

ffi.ok.3:
  %98 = getelementptr inbounds i8, i8* %93, i64 8
  %99 = call i32 @modeOf(i8* %98)
  %100 = call i8* @nish_str_from_i32(i32 %99)
  %101 = call i8* @nish_str_concat(i8* %92, i8* %100)
  call void @nish_print(i8* %101)
  %102 = load i8*, i8** %shared.addr, align 8
  %103 = call i32 @nish_unix_connect(i8* %102)
  store i32 %103, i32* %peer.addr, align 4
  %104 = load i32, i32* %peer.addr, align 4
  %105 = icmp sge i32 %104, 0
  %106 = select i1 %105, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %107 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.9 to i8*), i8* %106)
  call void @nish_print(i8* %107)
  %108 = load i32, i32* %peer.addr, align 4
  %109 = call i32 @nish_net_close(i32 %108)
  %110 = load i32, i32* %group.addr, align 4
  %111 = call i32 @nish_net_close(i32 %110)
  %112 = load i8*, i8** %shared.addr, align 8
  %113 = call i32 @nish_unlink(i8* %112)
  %114 = icmp slt i32 %113, 0
  %115 = sub i32 0, %113
  %116 = select i1 %114, i32 %115, i32 0
  %117 = icmp eq i32 %116, 0
  %118 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %117, i1* %118, align 1
  %119 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %116, i32* %119, align 4
  %120 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %121 = load i1, i1* %120, align 1
  %122 = call i1 @llvm.expect.i1(i1 %121, i1 true)
  %123 = call i64 @nish_arena_mark()
  %124 = call i8* @fresh(i8* bitcast ({ i64, [17 x i8] }* @.str.18 to i8*))
  %125 = call i8* @nish_arena_keep(i64 %123, i8* %124)
  store i8* %125, i8** %regular.addr, align 8
  %126 = load i8*, i8** %regular.addr, align 8
  %127 = call i32 @nish_write_file(i8* %126, i8* bitcast ({ i64, [5 x i8] }* @.str.20 to i8*))
  %128 = icmp eq i32 %127, 0
  %129 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %128, i1* %129, align 1
  %130 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %127, i32* %130, align 4
  %131 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %132 = load i1, i1* %131, align 1
  %133 = call i1 @llvm.expect.i1(i1 %132, i1 true)
  %134 = select i1 %133, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %135 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.19 to i8*), i8* %134)
  call void @nish_print(i8* %135)
  %136 = load i8*, i8** %regular.addr, align 8
  %137 = call i32 @nish_unix_listen(i8* %136, i32 4, i32 1)
  %138 = call i8* @nish_str_from_i32(i32 %137)
  %139 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.21 to i8*), i8* %138)
  %140 = call i8* @nish_str_concat(i8* %139, i8* bitcast ({ i64, [7 x i8] }* @.str.22 to i8*))
  %141 = load i8*, i8** %regular.addr, align 8
  %142 = getelementptr inbounds i8, i8* %141, i64 8
  %143 = bitcast i8* %141 to i64*
  %144 = load i64, i64* %143, align 8
  %145 = call i1 @nish.ffi.nul(i8* %142, i64 %144)
  br i1 %145, label %ffi.nul.4, label %ffi.ok.4

ffi.nul.4:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.23 to i8*))
  unreachable

ffi.ok.4:
  %146 = getelementptr inbounds i8, i8* %141, i64 8
  %147 = call i32 @sizeOf(i8* %146)
  %148 = call i8* @nish_str_from_i32(i32 %147)
  %149 = call i8* @nish_str_concat(i8* %140, i8* %148)
  call void @nish_print(i8* %149)
  %150 = load i8*, i8** %regular.addr, align 8
  %151 = call i32 @nish_unlink(i8* %150)
  %152 = icmp slt i32 %151, 0
  %153 = sub i32 0, %151
  %154 = select i1 %152, i32 %153, i32 0
  %155 = icmp eq i32 %154, 0
  %156 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %155, i1* %156, align 1
  %157 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %154, i32* %157, align 4
  %158 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  %159 = load i1, i1* %158, align 1
  %160 = call i1 @llvm.expect.i1(i1 %159, i1 true)
  %161 = call i64 @nish_arena_mark()
  %162 = call i8* @fresh(i8* bitcast ({ i64, [17 x i8] }* @.str.24 to i8*))
  %163 = call i8* @nish_arena_keep(i64 %161, i8* %162)
  store i8* %163, i8** %missing.addr, align 8
  %164 = load i8*, i8** %missing.addr, align 8
  %165 = call i32 @nish_unix_connect(i8* %164)
  %166 = call i8* @nish_str_from_i32(i32 %165)
  %167 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.25 to i8*), i8* %166)
  call void @nish_print(i8* %167)
  %168 = call i64 @nish_arena_mark()
  %169 = call i8* @longPath(i32 107)
  %170 = call i8* @nish_arena_keep(i64 %168, i8* %169)
  store i8* %170, i8** %fits.addr, align 8
  %171 = load i8*, i8** %fits.addr, align 8
  %172 = call i32 @nish_unlink(i8* %171)
  %173 = icmp slt i32 %172, 0
  %174 = sub i32 0, %172
  %175 = select i1 %173, i32 %174, i32 0
  %176 = icmp eq i32 %175, 0
  %177 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  store i1 %176, i1* %177, align 1
  %178 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  store i32 %175, i32* %178, align 4
  %179 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  %180 = load i1, i1* %179, align 1
  %181 = call i1 @llvm.expect.i1(i1 %180, i1 true)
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
  %193 = call i1 @nish.ffi.nul(i8* %190, i64 %192)
  br i1 %193, label %ffi.nul.5, label %ffi.ok.5

ffi.nul.5:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.8 to i8*))
  unreachable

ffi.ok.5:
  %194 = getelementptr inbounds i8, i8* %189, i64 8
  %195 = call i32 @modeOf(i8* %194)
  %196 = call i8* @nish_str_from_i32(i32 %195)
  %197 = call i8* @nish_str_concat(i8* %188, i8* %196)
  call void @nish_print(i8* %197)
  %198 = load i32, i32* %edge.addr, align 4
  %199 = call i32 @nish_net_close(i32 %198)
  %200 = load i8*, i8** %fits.addr, align 8
  %201 = call i32 @nish_unlink(i8* %200)
  %202 = icmp slt i32 %201, 0
  %203 = sub i32 0, %201
  %204 = select i1 %202, i32 %203, i32 0
  %205 = icmp eq i32 %204, 0
  %206 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  store i1 %205, i1* %206, align 1
  %207 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  store i32 %204, i32* %207, align 4
  %208 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  %209 = load i1, i1* %208, align 1
  %210 = call i1 @llvm.expect.i1(i1 %209, i1 true)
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
  %223 = call i1 @nish.ffi.nul(i8* %220, i64 %222)
  br i1 %223, label %ffi.nul.6, label %ffi.ok.6

ffi.nul.6:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.8 to i8*))
  unreachable

ffi.ok.6:
  %224 = getelementptr inbounds i8, i8* %219, i64 8
  %225 = call i32 @modeOf(i8* %224)
  %226 = call i8* @nish_str_from_i32(i32 %225)
  %227 = call i8* @nish_str_concat(i8* %218, i8* %226)
  call void @nish_print(i8* %227)
  %228 = load i8*, i8** %long.addr, align 8
  %229 = call i32 @nish_unix_listen_mode(i8* %228, i32 4, i32 0, i32 384)
  %230 = call i8* @nish_str_from_i32(i32 %229)
  %231 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.27 to i8*), i8* %230)
  %232 = call i8* @nish_str_concat(i8* %231, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  %233 = load i8*, i8** %long.addr, align 8
  %234 = getelementptr inbounds i8, i8* %233, i64 8
  %235 = bitcast i8* %233 to i64*
  %236 = load i64, i64* %235, align 8
  %237 = call i1 @nish.ffi.nul(i8* %234, i64 %236)
  br i1 %237, label %ffi.nul.7, label %ffi.ok.7

ffi.nul.7:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.8 to i8*))
  unreachable

ffi.ok.7:
  %238 = getelementptr inbounds i8, i8* %233, i64 8
  %239 = call i32 @modeOf(i8* %238)
  %240 = call i8* @nish_str_from_i32(i32 %239)
  %241 = call i8* @nish_str_concat(i8* %232, i8* %240)
  call void @nish_print(i8* %241)
  %242 = load i8*, i8** %fits.addr, align 8
  %243 = getelementptr inbounds i8, i8* %242, i64 8
  %244 = bitcast i8* %242 to i64*
  %245 = load i64, i64* %244, align 8
  %246 = call i1 @nish.ffi.nul(i8* %243, i64 %245)
  br i1 %246, label %ffi.nul.8, label %ffi.ok.8

ffi.nul.8:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.8 to i8*))
  unreachable

ffi.ok.8:
  %247 = getelementptr inbounds i8, i8* %242, i64 8
  %248 = call i32 @modeOf(i8* %247)
  %249 = call i8* @nish_str_from_i32(i32 %248)
  %250 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.28 to i8*), i8* %249)
  call void @nish_print(i8* %250)
  %251 = call i32 @listenedFirst()
  %252 = call i8* @nish_str_from_i32(i32 %251)
  %253 = call i8* @nish_str_concat(i8* bitcast ({ i64, [20 x i8] }* @.str.29 to i8*), i8* %252)
  call void @nish_print(i8* %253)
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
