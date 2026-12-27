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
  %k = sub i64 %n, 16
  %mid = icmp ult i64 %k, 17
  br i1 %mid, label %vec, label %rest

vec:
  %ap = bitcast i8* %p to <16 x i8>*
  %a = load <16 x i8>, <16 x i8>* %ap, align 1
  %zp = getelementptr inbounds i8, i8* %p, i64 %k
  %zq = bitcast i8* %zp to <16 x i8>*
  %z = load <16 x i8>, <16 x i8>* %zq, align 1
  %am = icmp eq <16 x i8> %a, zeroinitializer
  %zm = icmp eq <16 x i8> %z, zeroinitializer
  %m = or <16 x i1> %am, %zm
  %x = sext <16 x i1> %m to <16 x i8>
  %q = bitcast <16 x i8> %x to i128
  %hit = icmp ne i128 %q, 0
  ret i1 %hit

rest:
  %tiny = icmp ult i64 %n, 16
  br i1 %tiny, label %small, label %libc

libc:
  %nul = call i8* @strchr(i8* %p, i32 0)
  %end = getelementptr inbounds i8, i8* %p, i64 %n
  %early = icmp ne i8* %nul, %end
  ret i1 %early

small:
  %e = icmp ult i64 %n, 8
  br i1 %e, label %byte, label %two

two:
  %last = sub i64 %n, 8
  %aq = bitcast i8* %p to i64*
  %wa = load i64, i64* %aq, align 1
  %aless = sub i64 %wa, 72340172838076673
  %aflip = xor i64 %wa, -1
  %aboth = and i64 %aless, %aflip
  %wzp = getelementptr inbounds i8, i8* %p, i64 %last
  %wzq = bitcast i8* %wzp to i64*
  %wz = load i64, i64* %wzq, align 1
  %zless = sub i64 %wz, 72340172838076673
  %zflip = xor i64 %wz, -1
  %zboth = and i64 %zless, %zflip
  %o = or i64 %aboth, %zboth
  %az = and i64 %o, -9187201950435737472
  %twohit = icmp ne i64 %az, 0
  ret i1 %twohit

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
  %39 = call i32 @modeOf(i8* %38)
  %40 = call i8* @nish_str_from_i32(i32 %39)
  %41 = call i8* @nish_str_concat(i8* bitcast ({ i64, [18 x i8] }* @.str.12 to i8*), i8* %40)
  call void @nish_print(i8* %41)
  %42 = load i8*, i8** %plain.addr, align 8
  %43 = call i32 @nish_unix_connect(i8* %42)
  %44 = call i8* @nish_str_from_i32(i32 %43)
  %45 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.13 to i8*), i8* %44)
  call void @nish_print(i8* %45)
  %46 = load i8*, i8** %plain.addr, align 8
  %47 = call i32 @nish_unix_listen(i8* %46, i32 4, i32 0)
  %48 = call i8* @nish_str_from_i32(i32 %47)
  %49 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.14 to i8*), i8* %48)
  call void @nish_print(i8* %49)
  %50 = load i8*, i8** %plain.addr, align 8
  %51 = call i32 @nish_unix_listen(i8* %50, i32 4, i32 1)
  store i32 %51, i32* %again.addr, align 4
  %52 = load i32, i32* %again.addr, align 4
  %53 = icmp sge i32 %52, 0
  %54 = select i1 %53, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %55 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.15 to i8*), i8* %54)
  %56 = call i8* @nish_str_concat(i8* %55, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  %57 = load i8*, i8** %plain.addr, align 8
  %58 = getelementptr inbounds i8, i8* %57, i64 8
  %59 = call i32 @modeOf(i8* %58)
  %60 = call i8* @nish_str_from_i32(i32 %59)
  %61 = call i8* @nish_str_concat(i8* %56, i8* %60)
  call void @nish_print(i8* %61)
  %62 = load i32, i32* %again.addr, align 4
  %63 = call i32 @nish_net_close(i32 %62)
  %64 = load i8*, i8** %plain.addr, align 8
  %65 = call i32 @nish_unlink(i8* %64)
  %66 = icmp slt i32 %65, 0
  %67 = sub i32 0, %65
  %68 = select i1 %66, i32 %67, i32 0
  %69 = icmp eq i32 %68, 0
  %70 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %69, i1* %70, align 1
  %71 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %68, i32* %71, align 4
  %72 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %73 = load i1, i1* %72, align 1
  %74 = call i1 @llvm.expect.i1(i1 %73, i1 true)
  %75 = call i64 @nish_arena_mark()
  %76 = call i8* @fresh(i8* bitcast ({ i64, [16 x i8] }* @.str.16 to i8*))
  %77 = call i8* @nish_arena_keep(i64 %75, i8* %76)
  store i8* %77, i8** %shared.addr, align 8
  %78 = load i8*, i8** %shared.addr, align 8
  %79 = call i32 @nish_unix_listen_mode(i8* %78, i32 4, i32 0, i32 432)
  store i32 %79, i32* %group.addr, align 4
  %80 = load i32, i32* %group.addr, align 4
  %81 = icmp sge i32 %80, 0
  %82 = select i1 %81, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %83 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.17 to i8*), i8* %82)
  %84 = call i8* @nish_str_concat(i8* %83, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  %85 = load i8*, i8** %shared.addr, align 8
  %86 = getelementptr inbounds i8, i8* %85, i64 8
  %87 = bitcast i8* %85 to i64*
  %88 = load i64, i64* %87, align 8
  %89 = call i1 @nish.ffi.nul(i8* %86, i64 %88)
  br i1 %89, label %ffi.nul.1, label %ffi.ok.1

ffi.nul.1:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.8 to i8*))
  unreachable

ffi.ok.1:
  %90 = getelementptr inbounds i8, i8* %85, i64 8
  %91 = call i32 @modeOf(i8* %90)
  %92 = call i8* @nish_str_from_i32(i32 %91)
  %93 = call i8* @nish_str_concat(i8* %84, i8* %92)
  call void @nish_print(i8* %93)
  %94 = load i8*, i8** %shared.addr, align 8
  %95 = call i32 @nish_unix_connect(i8* %94)
  store i32 %95, i32* %peer.addr, align 4
  %96 = load i32, i32* %peer.addr, align 4
  %97 = icmp sge i32 %96, 0
  %98 = select i1 %97, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %99 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.9 to i8*), i8* %98)
  call void @nish_print(i8* %99)
  %100 = load i32, i32* %peer.addr, align 4
  %101 = call i32 @nish_net_close(i32 %100)
  %102 = load i32, i32* %group.addr, align 4
  %103 = call i32 @nish_net_close(i32 %102)
  %104 = load i8*, i8** %shared.addr, align 8
  %105 = call i32 @nish_unlink(i8* %104)
  %106 = icmp slt i32 %105, 0
  %107 = sub i32 0, %105
  %108 = select i1 %106, i32 %107, i32 0
  %109 = icmp eq i32 %108, 0
  %110 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %109, i1* %110, align 1
  %111 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %108, i32* %111, align 4
  %112 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %113 = load i1, i1* %112, align 1
  %114 = call i1 @llvm.expect.i1(i1 %113, i1 true)
  %115 = call i64 @nish_arena_mark()
  %116 = call i8* @fresh(i8* bitcast ({ i64, [17 x i8] }* @.str.18 to i8*))
  %117 = call i8* @nish_arena_keep(i64 %115, i8* %116)
  store i8* %117, i8** %regular.addr, align 8
  %118 = load i8*, i8** %regular.addr, align 8
  %119 = call i32 @nish_write_file(i8* %118, i8* bitcast ({ i64, [5 x i8] }* @.str.20 to i8*))
  %120 = icmp eq i32 %119, 0
  %121 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %120, i1* %121, align 1
  %122 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %119, i32* %122, align 4
  %123 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %124 = load i1, i1* %123, align 1
  %125 = call i1 @llvm.expect.i1(i1 %124, i1 true)
  %126 = select i1 %125, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %127 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.19 to i8*), i8* %126)
  call void @nish_print(i8* %127)
  %128 = load i8*, i8** %regular.addr, align 8
  %129 = call i32 @nish_unix_listen(i8* %128, i32 4, i32 1)
  %130 = call i8* @nish_str_from_i32(i32 %129)
  %131 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.21 to i8*), i8* %130)
  %132 = call i8* @nish_str_concat(i8* %131, i8* bitcast ({ i64, [7 x i8] }* @.str.22 to i8*))
  %133 = load i8*, i8** %regular.addr, align 8
  %134 = getelementptr inbounds i8, i8* %133, i64 8
  %135 = bitcast i8* %133 to i64*
  %136 = load i64, i64* %135, align 8
  %137 = call i1 @nish.ffi.nul(i8* %134, i64 %136)
  br i1 %137, label %ffi.nul.2, label %ffi.ok.2

ffi.nul.2:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.23 to i8*))
  unreachable

ffi.ok.2:
  %138 = getelementptr inbounds i8, i8* %133, i64 8
  %139 = call i32 @sizeOf(i8* %138)
  %140 = call i8* @nish_str_from_i32(i32 %139)
  %141 = call i8* @nish_str_concat(i8* %132, i8* %140)
  call void @nish_print(i8* %141)
  %142 = load i8*, i8** %regular.addr, align 8
  %143 = call i32 @nish_unlink(i8* %142)
  %144 = icmp slt i32 %143, 0
  %145 = sub i32 0, %143
  %146 = select i1 %144, i32 %145, i32 0
  %147 = icmp eq i32 %146, 0
  %148 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %147, i1* %148, align 1
  %149 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %146, i32* %149, align 4
  %150 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  %151 = load i1, i1* %150, align 1
  %152 = call i1 @llvm.expect.i1(i1 %151, i1 true)
  %153 = call i64 @nish_arena_mark()
  %154 = call i8* @fresh(i8* bitcast ({ i64, [17 x i8] }* @.str.24 to i8*))
  %155 = call i8* @nish_arena_keep(i64 %153, i8* %154)
  store i8* %155, i8** %missing.addr, align 8
  %156 = load i8*, i8** %missing.addr, align 8
  %157 = call i32 @nish_unix_connect(i8* %156)
  %158 = call i8* @nish_str_from_i32(i32 %157)
  %159 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.25 to i8*), i8* %158)
  call void @nish_print(i8* %159)
  %160 = call i64 @nish_arena_mark()
  %161 = call i8* @longPath(i32 107)
  %162 = call i8* @nish_arena_keep(i64 %160, i8* %161)
  store i8* %162, i8** %fits.addr, align 8
  %163 = load i8*, i8** %fits.addr, align 8
  %164 = call i32 @nish_unlink(i8* %163)
  %165 = icmp slt i32 %164, 0
  %166 = sub i32 0, %164
  %167 = select i1 %165, i32 %166, i32 0
  %168 = icmp eq i32 %167, 0
  %169 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  store i1 %168, i1* %169, align 1
  %170 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  store i32 %167, i32* %170, align 4
  %171 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  %172 = load i1, i1* %171, align 1
  %173 = call i1 @llvm.expect.i1(i1 %172, i1 true)
  %174 = load i8*, i8** %fits.addr, align 8
  %175 = call i32 @nish_unix_listen(i8* %174, i32 4, i32 0)
  store i32 %175, i32* %edge.addr, align 4
  %176 = load i32, i32* %edge.addr, align 4
  %177 = icmp sge i32 %176, 0
  %178 = select i1 %177, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %179 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.26 to i8*), i8* %178)
  %180 = call i8* @nish_str_concat(i8* %179, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  %181 = load i8*, i8** %fits.addr, align 8
  %182 = getelementptr inbounds i8, i8* %181, i64 8
  %183 = bitcast i8* %181 to i64*
  %184 = load i64, i64* %183, align 8
  %185 = call i1 @nish.ffi.nul(i8* %182, i64 %184)
  br i1 %185, label %ffi.nul.3, label %ffi.ok.3

ffi.nul.3:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.8 to i8*))
  unreachable

ffi.ok.3:
  %186 = getelementptr inbounds i8, i8* %181, i64 8
  %187 = call i32 @modeOf(i8* %186)
  %188 = call i8* @nish_str_from_i32(i32 %187)
  %189 = call i8* @nish_str_concat(i8* %180, i8* %188)
  call void @nish_print(i8* %189)
  %190 = load i32, i32* %edge.addr, align 4
  %191 = call i32 @nish_net_close(i32 %190)
  %192 = load i8*, i8** %fits.addr, align 8
  %193 = call i32 @nish_unlink(i8* %192)
  %194 = icmp slt i32 %193, 0
  %195 = sub i32 0, %193
  %196 = select i1 %194, i32 %195, i32 0
  %197 = icmp eq i32 %196, 0
  %198 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  store i1 %197, i1* %198, align 1
  %199 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  store i32 %196, i32* %199, align 4
  %200 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  %201 = load i1, i1* %200, align 1
  %202 = call i1 @llvm.expect.i1(i1 %201, i1 true)
  %203 = call i64 @nish_arena_mark()
  %204 = call i8* @longPath(i32 108)
  %205 = call i8* @nish_arena_keep(i64 %203, i8* %204)
  store i8* %205, i8** %long.addr, align 8
  %206 = load i8*, i8** %long.addr, align 8
  %207 = call i32 @nish_unix_listen(i8* %206, i32 4, i32 0)
  %208 = call i8* @nish_str_from_i32(i32 %207)
  %209 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.27 to i8*), i8* %208)
  %210 = call i8* @nish_str_concat(i8* %209, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  %211 = load i8*, i8** %long.addr, align 8
  %212 = getelementptr inbounds i8, i8* %211, i64 8
  %213 = bitcast i8* %211 to i64*
  %214 = load i64, i64* %213, align 8
  %215 = call i1 @nish.ffi.nul(i8* %212, i64 %214)
  br i1 %215, label %ffi.nul.4, label %ffi.ok.4

ffi.nul.4:
  call void @nish_panic(i8* bitcast ({ i64, [90 x i8] }* @.str.8 to i8*))
  unreachable

ffi.ok.4:
  %216 = getelementptr inbounds i8, i8* %211, i64 8
  %217 = call i32 @modeOf(i8* %216)
  %218 = call i8* @nish_str_from_i32(i32 %217)
  %219 = call i8* @nish_str_concat(i8* %210, i8* %218)
  call void @nish_print(i8* %219)
  %220 = load i8*, i8** %long.addr, align 8
  %221 = call i32 @nish_unix_listen_mode(i8* %220, i32 4, i32 0, i32 384)
  %222 = call i8* @nish_str_from_i32(i32 %221)
  %223 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.27 to i8*), i8* %222)
  %224 = call i8* @nish_str_concat(i8* %223, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*))
  %225 = load i8*, i8** %long.addr, align 8
  %226 = getelementptr inbounds i8, i8* %225, i64 8
  %227 = call i32 @modeOf(i8* %226)
  %228 = call i8* @nish_str_from_i32(i32 %227)
  %229 = call i8* @nish_str_concat(i8* %224, i8* %228)
  call void @nish_print(i8* %229)
  %230 = load i8*, i8** %fits.addr, align 8
  %231 = getelementptr inbounds i8, i8* %230, i64 8
  %232 = call i32 @modeOf(i8* %231)
  %233 = call i8* @nish_str_from_i32(i32 %232)
  %234 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.28 to i8*), i8* %233)
  call void @nish_print(i8* %234)
  %235 = call i32 @listenedFirst()
  %236 = call i8* @nish_str_from_i32(i32 %235)
  %237 = call i8* @nish_str_concat(i8* bitcast ({ i64, [20 x i8] }* @.str.29 to i8*), i8* %236)
  call void @nish_print(i8* %237)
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
