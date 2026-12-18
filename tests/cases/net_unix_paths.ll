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
  %82 = call i64 @nish_arena_mark()
  %83 = call i8* @fresh(i8* bitcast ({ i64, [16 x i8] }* @.str.16 to i8*))
  %84 = call i8* @nish_arena_keep(i64 %82, i8* %83)
  store i8* %84, i8** %shared.addr, align 8
  %85 = load i8*, i8** %shared.addr, align 8
  %86 = call i32 @nish_unix_listen_mode(i8* %85, i32 4, i32 0, i32 432)
  store i32 %86, i32* %group.addr, align 4
  %87 = load i32, i32* %group.addr, align 4
  %88 = icmp sge i32 %87, 0
  %89 = select i1 %88, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %90 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.17 to i8*), i8* %89)
  %91 = call i8* @nish_str_concat(i8* %90, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  %92 = load i8*, i8** %shared.addr, align 8
  %93 = getelementptr inbounds i8, i8* %92, i64 8
  %94 = bitcast i8* %92 to i64*
  %95 = load i64, i64* %94, align 8
  %96 = call i1 @nish.ffi.nul(i8* %93, i64 %95)
  br i1 %96, label %ffi.nul.3, label %ffi.ok.3

ffi.nul.3:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.8 to i8*))
  unreachable

ffi.ok.3:
  %97 = getelementptr inbounds i8, i8* %92, i64 8
  %98 = call i32 @modeOf(i8* %97)
  %99 = call i8* @nish_str_from_i32(i32 %98)
  %100 = call i8* @nish_str_concat(i8* %91, i8* %99)
  call void @nish_print(i8* %100)
  %101 = load i8*, i8** %shared.addr, align 8
  %102 = call i32 @nish_unix_connect(i8* %101)
  store i32 %102, i32* %peer.addr, align 4
  %103 = load i32, i32* %peer.addr, align 4
  %104 = icmp sge i32 %103, 0
  %105 = select i1 %104, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %106 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.9 to i8*), i8* %105)
  call void @nish_print(i8* %106)
  %107 = load i32, i32* %peer.addr, align 4
  %108 = call i32 @nish_net_close(i32 %107)
  %109 = load i32, i32* %group.addr, align 4
  %110 = call i32 @nish_net_close(i32 %109)
  %111 = load i8*, i8** %shared.addr, align 8
  %112 = call i32 @nish_unlink(i8* %111)
  %113 = icmp slt i32 %112, 0
  %114 = sub i32 0, %112
  %115 = select i1 %113, i32 %114, i32 0
  %116 = icmp eq i32 %115, 0
  %117 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %116, i1* %117, align 1
  %118 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %115, i32* %118, align 4
  %119 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %120 = load i1, i1* %119, align 1
  %121 = call i64 @nish_arena_mark()
  %122 = call i8* @fresh(i8* bitcast ({ i64, [17 x i8] }* @.str.18 to i8*))
  %123 = call i8* @nish_arena_keep(i64 %121, i8* %122)
  store i8* %123, i8** %regular.addr, align 8
  %124 = load i8*, i8** %regular.addr, align 8
  %125 = call i32 @nish_write_file(i8* %124, i8* bitcast ({ i64, [5 x i8] }* @.str.20 to i8*))
  %126 = icmp eq i32 %125, 0
  %127 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %126, i1* %127, align 1
  %128 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %125, i32* %128, align 4
  %129 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %130 = load i1, i1* %129, align 1
  %131 = select i1 %130, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %132 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.19 to i8*), i8* %131)
  call void @nish_print(i8* %132)
  %133 = load i8*, i8** %regular.addr, align 8
  %134 = call i32 @nish_unix_listen(i8* %133, i32 4, i32 1)
  %135 = call i8* @nish_str_from_i32(i32 %134)
  %136 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.21 to i8*), i8* %135)
  %137 = call i8* @nish_str_concat(i8* %136, i8* bitcast ({ i64, [7 x i8] }* @.str.22 to i8*))
  %138 = load i8*, i8** %regular.addr, align 8
  %139 = getelementptr inbounds i8, i8* %138, i64 8
  %140 = bitcast i8* %138 to i64*
  %141 = load i64, i64* %140, align 8
  %142 = call i1 @nish.ffi.nul(i8* %139, i64 %141)
  br i1 %142, label %ffi.nul.4, label %ffi.ok.4

ffi.nul.4:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.23 to i8*))
  unreachable

ffi.ok.4:
  %143 = getelementptr inbounds i8, i8* %138, i64 8
  %144 = call i32 @sizeOf(i8* %143)
  %145 = call i8* @nish_str_from_i32(i32 %144)
  %146 = call i8* @nish_str_concat(i8* %137, i8* %145)
  call void @nish_print(i8* %146)
  %147 = load i8*, i8** %regular.addr, align 8
  %148 = call i32 @nish_unlink(i8* %147)
  %149 = icmp slt i32 %148, 0
  %150 = sub i32 0, %148
  %151 = select i1 %149, i32 %150, i32 0
  %152 = icmp eq i32 %151, 0
  %153 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %152, i1* %153, align 1
  %154 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %151, i32* %154, align 4
  %155 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  %156 = load i1, i1* %155, align 1
  %157 = call i64 @nish_arena_mark()
  %158 = call i8* @fresh(i8* bitcast ({ i64, [17 x i8] }* @.str.24 to i8*))
  %159 = call i8* @nish_arena_keep(i64 %157, i8* %158)
  store i8* %159, i8** %missing.addr, align 8
  %160 = load i8*, i8** %missing.addr, align 8
  %161 = call i32 @nish_unix_connect(i8* %160)
  %162 = call i8* @nish_str_from_i32(i32 %161)
  %163 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.25 to i8*), i8* %162)
  call void @nish_print(i8* %163)
  %164 = call i64 @nish_arena_mark()
  %165 = call i8* @longPath(i32 107)
  %166 = call i8* @nish_arena_keep(i64 %164, i8* %165)
  store i8* %166, i8** %fits.addr, align 8
  %167 = load i8*, i8** %fits.addr, align 8
  %168 = call i32 @nish_unlink(i8* %167)
  %169 = icmp slt i32 %168, 0
  %170 = sub i32 0, %168
  %171 = select i1 %169, i32 %170, i32 0
  %172 = icmp eq i32 %171, 0
  %173 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  store i1 %172, i1* %173, align 1
  %174 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  store i32 %171, i32* %174, align 4
  %175 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  %176 = load i1, i1* %175, align 1
  %177 = load i8*, i8** %fits.addr, align 8
  %178 = call i32 @nish_unix_listen(i8* %177, i32 4, i32 0)
  store i32 %178, i32* %edge.addr, align 4
  %179 = load i32, i32* %edge.addr, align 4
  %180 = icmp sge i32 %179, 0
  %181 = select i1 %180, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %182 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.26 to i8*), i8* %181)
  %183 = call i8* @nish_str_concat(i8* %182, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  %184 = load i8*, i8** %fits.addr, align 8
  %185 = getelementptr inbounds i8, i8* %184, i64 8
  %186 = bitcast i8* %184 to i64*
  %187 = load i64, i64* %186, align 8
  %188 = call i1 @nish.ffi.nul(i8* %185, i64 %187)
  br i1 %188, label %ffi.nul.5, label %ffi.ok.5

ffi.nul.5:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.8 to i8*))
  unreachable

ffi.ok.5:
  %189 = getelementptr inbounds i8, i8* %184, i64 8
  %190 = call i32 @modeOf(i8* %189)
  %191 = call i8* @nish_str_from_i32(i32 %190)
  %192 = call i8* @nish_str_concat(i8* %183, i8* %191)
  call void @nish_print(i8* %192)
  %193 = load i32, i32* %edge.addr, align 4
  %194 = call i32 @nish_net_close(i32 %193)
  %195 = load i8*, i8** %fits.addr, align 8
  %196 = call i32 @nish_unlink(i8* %195)
  %197 = icmp slt i32 %196, 0
  %198 = sub i32 0, %196
  %199 = select i1 %197, i32 %198, i32 0
  %200 = icmp eq i32 %199, 0
  %201 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  store i1 %200, i1* %201, align 1
  %202 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  store i32 %199, i32* %202, align 4
  %203 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  %204 = load i1, i1* %203, align 1
  %205 = call i64 @nish_arena_mark()
  %206 = call i8* @longPath(i32 108)
  %207 = call i8* @nish_arena_keep(i64 %205, i8* %206)
  store i8* %207, i8** %long.addr, align 8
  %208 = load i8*, i8** %long.addr, align 8
  %209 = call i32 @nish_unix_listen(i8* %208, i32 4, i32 0)
  %210 = call i8* @nish_str_from_i32(i32 %209)
  %211 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.27 to i8*), i8* %210)
  %212 = call i8* @nish_str_concat(i8* %211, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  %213 = load i8*, i8** %long.addr, align 8
  %214 = getelementptr inbounds i8, i8* %213, i64 8
  %215 = bitcast i8* %213 to i64*
  %216 = load i64, i64* %215, align 8
  %217 = call i1 @nish.ffi.nul(i8* %214, i64 %216)
  br i1 %217, label %ffi.nul.6, label %ffi.ok.6

ffi.nul.6:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.8 to i8*))
  unreachable

ffi.ok.6:
  %218 = getelementptr inbounds i8, i8* %213, i64 8
  %219 = call i32 @modeOf(i8* %218)
  %220 = call i8* @nish_str_from_i32(i32 %219)
  %221 = call i8* @nish_str_concat(i8* %212, i8* %220)
  call void @nish_print(i8* %221)
  %222 = load i8*, i8** %long.addr, align 8
  %223 = call i32 @nish_unix_listen_mode(i8* %222, i32 4, i32 0, i32 384)
  %224 = call i8* @nish_str_from_i32(i32 %223)
  %225 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.27 to i8*), i8* %224)
  %226 = call i8* @nish_str_concat(i8* %225, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  %227 = load i8*, i8** %long.addr, align 8
  %228 = getelementptr inbounds i8, i8* %227, i64 8
  %229 = bitcast i8* %227 to i64*
  %230 = load i64, i64* %229, align 8
  %231 = call i1 @nish.ffi.nul(i8* %228, i64 %230)
  br i1 %231, label %ffi.nul.7, label %ffi.ok.7

ffi.nul.7:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.8 to i8*))
  unreachable

ffi.ok.7:
  %232 = getelementptr inbounds i8, i8* %227, i64 8
  %233 = call i32 @modeOf(i8* %232)
  %234 = call i8* @nish_str_from_i32(i32 %233)
  %235 = call i8* @nish_str_concat(i8* %226, i8* %234)
  call void @nish_print(i8* %235)
  %236 = load i8*, i8** %fits.addr, align 8
  %237 = getelementptr inbounds i8, i8* %236, i64 8
  %238 = bitcast i8* %236 to i64*
  %239 = load i64, i64* %238, align 8
  %240 = call i1 @nish.ffi.nul(i8* %237, i64 %239)
  br i1 %240, label %ffi.nul.8, label %ffi.ok.8

ffi.nul.8:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.8 to i8*))
  unreachable

ffi.ok.8:
  %241 = getelementptr inbounds i8, i8* %236, i64 8
  %242 = call i32 @modeOf(i8* %241)
  %243 = call i8* @nish_str_from_i32(i32 %242)
  %244 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.28 to i8*), i8* %243)
  call void @nish_print(i8* %244)
  %245 = call i32 @listenedFirst()
  %246 = call i8* @nish_str_from_i32(i32 %245)
  %247 = call i8* @nish_str_concat(i8* bitcast ({ i64, [20 x i8] }* @.str.29 to i8*), i8* %246)
  call void @nish_print(i8* %247)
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
