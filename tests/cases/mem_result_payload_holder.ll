%struct.Req = type { i8* }
%struct.Lit = type { i8* }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"the pad of pass \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"build/mem_result_payload_holder.txt\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"the payload of the file\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"pushAt \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"pushConst \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"pushForOf \00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"pushIndexOf \00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"pushIncludes \00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"pushJoin \00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"pushPop \00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"pushSlice \00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"arrayLiteral \00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"elementStore \00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"objectLiteral \00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"fieldStore \00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"unnamedNew \00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"olderPayload \00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"slice out of range: [\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c") of length \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #4
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #0
declare noundef i32 @nish_read_file(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #1
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare noundef i32 @nish_mkdir_status(i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #5
declare void @nish_panic_index(i64 noundef, i64 noundef) #5
declare extern_weak void @nish_panic_overflow(i32 noundef) #5
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #6

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #7 {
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

define internal void @Req.constructor(%struct.Req* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i8* noundef nonnull noalias readonly align 8 %body) #0 {
entry:
  %0 = getelementptr inbounds %struct.Req, %struct.Req* %this, i32 0, i32 0
  store i8* %body, i8** %0, align 8, !tbaa !4
  ret void
}

define internal noundef i32 @pushAt(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %7 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %9, i8** %18, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %20 = trunc i64 %19 to i32
  %21 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %24 = icmp ult i64 0, %23
  br i1 %24, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %23)
  unreachable

bounds.ok:
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %26 = load i8*, i8** %25, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %27 = bitcast i8* %26 to i8**
  %28 = getelementptr inbounds i8*, i8** %27, i64 0
  %29 = load i8*, i8** %28, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %30 = bitcast i8* %29 to i64*
  %31 = load i64, i64* %30, align 8
  %32 = trunc i64 %31 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %32
}

define internal noundef i32 @pushConst(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %s.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %7 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %9, i8** %18, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %20 = trunc i64 %19 to i32
  %21 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %24 = icmp ult i64 0, %23
  br i1 %24, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %23)
  unreachable

bounds.ok:
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %26 = load i8*, i8** %25, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %27 = bitcast i8* %26 to i8**
  %28 = getelementptr inbounds i8*, i8** %27, i64 0
  %29 = load i8*, i8** %28, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store i8* %29, i8** %s.addr, align 8
  %30 = load i8*, i8** %s.addr, align 8
  %31 = bitcast i8* %30 to i64*
  %32 = load i64, i64* %31, align 8
  %33 = trunc i64 %32 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %33
}

define internal noundef i32 @pushForOf(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %n.addr = alloca i32, align 4
  %s.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %7 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %9, i8** %18, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %20 = trunc i64 %19 to i32
  store i32 0, i32* %n.addr, align 4
  %21 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %22 = load i64, i64* %forof.idx, align 8
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %25 = icmp ult i64 %22, %24
  br i1 %25, label %forof.body, label %forof.end

forof.body:
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %28 = bitcast i8* %27 to i8**
  %29 = getelementptr inbounds i8*, i8** %28, i64 %22
  %30 = load i8*, i8** %29, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store i8* %30, i8** %s.addr, align 8
  %31 = load i32, i32* %n.addr, align 4
  %32 = load i8*, i8** %s.addr, align 8
  %33 = bitcast i8* %32 to i64*
  %34 = load i64, i64* %33, align 8
  %35 = trunc i64 %34 to i32
  %36 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %31, i32 %35)
  %37 = extractvalue { i32, i1 } %36, 0
  %38 = extractvalue { i32, i1 } %36, 1
  br i1 %38, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %37, i32* %n.addr, align 4
  br label %forof.inc

forof.inc:
  %39 = load i64, i64* %forof.idx, align 8
  %40 = add i64 %39, 1
  store i64 %40, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %41 = load i32, i32* %n.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %41

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @pushIndexOf(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #0 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %idx.at = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %7 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %9, i8** %18, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %20 = trunc i64 %19 to i32
  %21 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %24 = load i64, i64* %idx.at, align 8
  %25 = icmp ult i64 %24, %23
  br i1 %25, label %idx.test, label %idx.miss

idx.test:
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %28 = bitcast i8* %27 to i8**
  %29 = getelementptr inbounds i8*, i8** %28, i64 %24
  %30 = load i8*, i8** %29, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %31 = call zeroext i1 @nish_str_eq(i8* %30, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  br i1 %31, label %idx.found, label %idx.next

idx.next:
  %32 = add i64 %24, 1
  store i64 %32, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %33 = phi i64 [ %24, %idx.test ], [ -1, %idx.miss ]
  %34 = trunc i64 %33 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %34
}

define internal noundef i32 @pushIncludes(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #0 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %idx.at = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %7 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %9, i8** %18, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %20 = trunc i64 %19 to i32
  %21 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %24 = load i64, i64* %idx.at, align 8
  %25 = icmp ult i64 %24, %23
  br i1 %25, label %idx.test, label %idx.miss

idx.test:
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %28 = bitcast i8* %27 to i8**
  %29 = getelementptr inbounds i8*, i8** %28, i64 %24
  %30 = load i8*, i8** %29, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %31 = call zeroext i1 @nish_str_eq(i8* %30, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  br i1 %31, label %idx.found, label %idx.next

idx.next:
  %32 = add i64 %24, 1
  store i64 %32, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %33 = phi i1 [ true, %idx.test ], [ false, %idx.miss ]
  br i1 %33, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %34 = phi i32 [ 1, %cond.true ], [ 2, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %34
}

define internal noundef i32 @pushJoin(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %7 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %9, i8** %18, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %20 = trunc i64 %19 to i32
  %21 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %24 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*) to i64*
  %25 = load i64, i64* %24, align 8
  %26 = sub i64 %23, 1
  %27 = mul i64 %25, %26
  %28 = icmp eq i64 %23, 0
  %29 = select i1 %28, i64 0, i64 %27
  store i64 %29, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %30 = load i64, i64* %join.at, align 8
  %31 = icmp ult i64 %30, %23
  br i1 %31, label %join.sum.body, label %join.copy

join.sum.body:
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %34 = bitcast i8* %33 to i8**
  %35 = getelementptr inbounds i8*, i8** %34, i64 %30
  %36 = load i8*, i8** %35, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %37 = load i64, i64* %join.total, align 8
  %38 = bitcast i8* %36 to i64*
  %39 = load i64, i64* %38, align 8
  %40 = add i64 %37, %39
  store i64 %40, i64* %join.total, align 8
  %41 = add i64 %30, 1
  store i64 %41, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %42 = load i64, i64* %join.total, align 8
  %43 = icmp ugt i64 %42, 2147483647
  %44 = add i64 %42, 9
  %45 = select i1 %43, i64 4611686018427387904, i64 %44
  %46 = call i8* @nish_alloc_struct(i64 %45)
  %47 = bitcast i8* %46 to i64*
  store i64 %42, i64* %47, align 8
  %48 = getelementptr inbounds i8, i8* %46, i64 8
  store i8* %48, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %49 = load i64, i64* %join.at, align 8
  %50 = icmp ult i64 %49, %23
  br i1 %50, label %join.part, label %join.end

join.part:
  %51 = load i8*, i8** %join.p, align 8
  %52 = icmp eq i64 %49, 0
  %53 = select i1 %52, i64 0, i64 %25
  %54 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %51, i8* %54, i64 %53, i1 false)
  %55 = getelementptr inbounds i8, i8* %51, i64 %53
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %57 = load i8*, i8** %56, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %58 = bitcast i8* %57 to i8**
  %59 = getelementptr inbounds i8*, i8** %58, i64 %49
  %60 = load i8*, i8** %59, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %61 = bitcast i8* %60 to i64*
  %62 = load i64, i64* %61, align 8
  %63 = getelementptr inbounds i8, i8* %60, i64 8
  %64 = icmp eq i64 %62, 1
  br i1 %64, label %join.byte, label %join.bulk

join.byte:
  %65 = load i8, i8* %63, align 1
  store i8 %65, i8* %55, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %55, i8* %63, i64 %62, i1 false)
  br label %join.next

join.next:
  %66 = getelementptr inbounds i8, i8* %55, i64 %62
  store i8* %66, i8** %join.p, align 8
  %67 = add i64 %49, 1
  store i64 %67, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %68 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %68, align 1
  %69 = bitcast i8* %46 to i64*
  %70 = load i64, i64* %69, align 8
  %71 = trunc i64 %70 to i32
  %72 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %72, i64 0, i32 0
  %74 = load i64, i64* %73, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %75 = icmp ult i64 0, %74
  br i1 %75, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %74)
  unreachable

bounds.ok:
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %72, i64 0, i32 2
  %77 = load i8*, i8** %76, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %78 = bitcast i8* %77 to i8**
  %79 = getelementptr inbounds i8*, i8** %78, i64 0
  %80 = load i8*, i8** %79, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %81 = bitcast i8* %80 to i64*
  %82 = load i64, i64* %81, align 8
  %83 = trunc i64 %82 to i32
  %84 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %71, i32 %83)
  %85 = extractvalue { i32, i1 } %84, 0
  %86 = extractvalue { i32, i1 } %84, 1
  br i1 %86, label %ovf.fail, label %ovf.ok

ovf.ok:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %85

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @pushPop(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %s.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %7 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %9, i8** %18, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %20 = trunc i64 %19 to i32
  %21 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %24 = icmp eq i64 %23, 0
  br i1 %24, label %pop.empty, label %pop.ok

pop.empty:
  call void @nish_panic_index(i64 0, i64 0)
  unreachable

pop.ok:
  %25 = sub i64 %23, 1
  store i64 %25, i64* %22, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %28 = bitcast i8* %27 to i8**
  %29 = getelementptr inbounds i8*, i8** %28, i64 %25
  %30 = load i8*, i8** %29, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store i8* %30, i8** %s.addr, align 8
  %31 = load i8*, i8** %s.addr, align 8
  %32 = bitcast i8* %31 to i64*
  %33 = load i64, i64* %32, align 8
  %34 = trunc i64 %33 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %34
}

define internal noundef i32 @pushSlice(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %b.addr = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %7 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %9, i8** %18, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %20 = trunc i64 %19 to i32
  %21 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %22 = call %struct.nish_array* @nish.sliceFrom$str(%struct.nish_array* %21, i32 0)
  store %struct.nish_array* %22, %struct.nish_array** %b.addr, align 8
  %23 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  %25 = load i64, i64* %24, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %26 = icmp ult i64 0, %25
  br i1 %26, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %25)
  unreachable

bounds.ok:
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %28 = load i8*, i8** %27, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %29 = bitcast i8* %28 to i8**
  %30 = getelementptr inbounds i8*, i8** %29, i64 0
  %31 = load i8*, i8** %30, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %32 = bitcast i8* %31 to i64*
  %33 = load i64, i64* %32, align 8
  %34 = trunc i64 %33 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %34
}

define internal noundef i32 @arrayLiteral(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #2 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i8*], align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %6, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %7, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %8 = bitcast [1 x i8*]* %arr.data to i8*
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %8, i8** %9, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %10 = bitcast i8* %8 to i8**
  %11 = getelementptr inbounds i8*, i8** %10, i64 0
  store i8* %5, i8** %11, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %12 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %15 = bitcast i8* %14 to i8**
  %16 = getelementptr inbounds i8*, i8** %15, i64 0
  %17 = load i8*, i8** %16, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %18 = bitcast i8* %17 to i64*
  %19 = load i64, i64* %18, align 8
  %20 = trunc i64 %19 to i32
  ret i32 %20
}

define internal noundef i32 @elementStore(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #0 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i8*], align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %6 = bitcast [1 x i8*]* %arr.data to i8*
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %6, i8** %7, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %8 = bitcast i8* %6 to i8**
  %9 = getelementptr inbounds i8*, i8** %8, i64 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), i8** %9, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %10 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %12 = load i8*, i8** %11, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %15 = bitcast i8* %14 to i8**
  %16 = getelementptr inbounds i8*, i8** %15, i64 0
  store i8* %12, i8** %16, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %17 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %20 = bitcast i8* %19 to i8**
  %21 = getelementptr inbounds i8*, i8** %20, i64 0
  %22 = load i8*, i8** %21, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %23 = bitcast i8* %22 to i64*
  %24 = load i64, i64* %23, align 8
  %25 = trunc i64 %24 to i32
  ret i32 %25
}

define internal noundef i32 @objectLiteral(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #2 {
entry:
  %o.addr = alloca %struct.Lit*, align 8
  %Lit.obj = alloca %struct.Lit, align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.Lit, %struct.Lit* %Lit.obj, i32 0, i32 0
  store i8* %5, i8** %6, align 8
  store %struct.Lit* %Lit.obj, %struct.Lit** %o.addr, align 8
  %7 = load %struct.Lit*, %struct.Lit** %o.addr, align 8
  %8 = getelementptr inbounds %struct.Lit, %struct.Lit* %7, i32 0, i32 0
  %9 = load i8*, i8** %8, align 8
  %10 = bitcast i8* %9 to i64*
  %11 = load i64, i64* %10, align 8
  %12 = trunc i64 %11 to i32
  ret i32 %12
}

define internal noundef i32 @fieldStore(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #2 {
entry:
  %o.addr = alloca %struct.Lit*, align 8
  %Lit.obj = alloca %struct.Lit, align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.Lit, %struct.Lit* %Lit.obj, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), i8** %4, align 8
  store %struct.Lit* %Lit.obj, %struct.Lit** %o.addr, align 8
  %5 = load %struct.Lit*, %struct.Lit** %o.addr, align 8
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %7 = load i8*, i8** %6, align 8
  %8 = getelementptr inbounds %struct.Lit, %struct.Lit* %5, i32 0, i32 0
  store i8* %7, i8** %8, align 8
  %9 = load %struct.Lit*, %struct.Lit** %o.addr, align 8
  %10 = getelementptr inbounds %struct.Lit, %struct.Lit* %9, i32 0, i32 0
  %11 = load i8*, i8** %10, align 8
  %12 = bitcast i8* %11 to i64*
  %13 = load i64, i64* %12, align 8
  %14 = trunc i64 %13 to i32
  ret i32 %14
}

define internal noundef i32 @unnamedNew(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #0 {
entry:
  %Req.obj = alloca %struct.Req, align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %5 = load i8*, i8** %4, align 8
  call void @Req.constructor(%struct.Req* %Req.obj, i8* %5)
  %6 = getelementptr inbounds %struct.Req, %struct.Req* %Req.obj, i32 0, i32 0
  %7 = load i8*, i8** %6, align 8, !tbaa !4
  %8 = bitcast i8* %7 to i64*
  %9 = load i64, i64* %8, align 8
  %10 = trunc i64 %9 to i32
  ret i32 %10
}

define internal noundef i32 @olderPayload(i8* noundef nonnull noalias readonly align 8 nocapture %path) #1 {
entry:
  %r.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %keep.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i8*], align 8
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %pad.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_read_file(i8* %path, i8** %read.out)
  %1 = load i8*, i8** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.str.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  store i8* %1, i8** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  store %struct.nish_result.str.i32* %3, %struct.nish_result.str.i32** %r.addr, align 8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %8, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %9, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %10 = bitcast [1 x i8*]* %arr.data to i8*
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %10, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %12 = bitcast i8* %10 to i8**
  %13 = getelementptr inbounds i8*, i8** %12, i64 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), i8** %13, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %keep.addr, align 8
  store i32 0, i32* %n.addr, align 4
  %14 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %14, i32 0, i32 0
  %16 = load i1, i1* %15, align 1
  %17 = xor i1 %16, true
  %18 = call i1 @llvm.expect.i1(i1 %17, i1 false)
  br i1 %18, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

if.end:
  store i32 0, i32* %i.addr, align 4
  %19 = load %struct.nish_array*, %struct.nish_array** %keep.addr, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  br label %for.cond

for.cond:
  %24 = load i32, i32* %i.addr, align 4
  %25 = icmp slt i32 %24, 3
  br i1 %25, label %for.body, label %for.end

for.body:
  %26 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %27 = load i8*, i8** %26, align 8
  %28 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %29 = load i64, i64* %28, align 8
  %30 = load i32, i32* %i.addr, align 4
  %31 = call i8* @nish_str_from_i32(i32 %30)
  %32 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.3 to i8*), i8* %31)
  store i8* %32, i8** %pad.addr, align 8
  %33 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %34 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %33, i32 0, i32 1
  %35 = load i8*, i8** %34, align 8
  %36 = icmp ult i64 0, %21
  br i1 %36, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %21)
  unreachable

bounds.ok:
  %37 = bitcast i8* %23 to i8**
  %38 = getelementptr inbounds i8*, i8** %37, i64 0
  store i8* %35, i8** %38, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %39 = load i32, i32* %n.addr, align 4
  %40 = load i8*, i8** %pad.addr, align 8
  %41 = bitcast i8* %40 to i64*
  %42 = load i64, i64* %41, align 8
  %43 = trunc i64 %42 to i32
  %44 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %39, i32 %43)
  %45 = extractvalue { i32, i1 } %44, 0
  %46 = extractvalue { i32, i1 } %44, 1
  br i1 %46, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %45, i32* %n.addr, align 4
  %47 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %48 = load i8*, i8** %47, align 8
  %49 = icmp eq i8* %48, %27
  br i1 %49, label %pass.rewind, label %pass.free

pass.rewind:
  %50 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %29, i64* %50, align 8
  br label %pass.done

pass.free:
  %51 = ptrtoint i8* %27 to i64
  %52 = add i64 %51, %29
  call void @nish_arena_release(i64 %52)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %53 = load i32, i32* %i.addr, align 4
  %54 = add nsw i32 %53, 1
  store i32 %54, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %55 = load i32, i32* %n.addr, align 4
  %56 = load %struct.nish_array*, %struct.nish_array** %keep.addr, align 8
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 0
  %58 = load i64, i64* %57, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %59 = icmp ult i64 0, %58
  br i1 %59, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 0, i64 %58)
  unreachable

bounds.ok.1:
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 2
  %61 = load i8*, i8** %60, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %62 = bitcast i8* %61 to i8**
  %63 = getelementptr inbounds i8*, i8** %62, i64 0
  %64 = load i8*, i8** %63, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %65 = bitcast i8* %64 to i64*
  %66 = load i64, i64* %65, align 8
  %67 = trunc i64 %66 to i32
  %68 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %55, i32 %67)
  %69 = extractvalue { i32, i1 } %68, 0
  %70 = extractvalue { i32, i1 } %68, 1
  br i1 %70, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %69

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define void @nish_main() #1 {
entry:
  %path.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %i.addr = alloca i32, align 4
  %read.out = alloca i8*, align 8
  %i.addr.1 = alloca i32, align 4
  %read.out.1 = alloca i8*, align 8
  %i.addr.2 = alloca i32, align 4
  %read.out.2 = alloca i8*, align 8
  %i.addr.3 = alloca i32, align 4
  %read.out.3 = alloca i8*, align 8
  %i.addr.4 = alloca i32, align 4
  %read.out.4 = alloca i8*, align 8
  %i.addr.5 = alloca i32, align 4
  %read.out.5 = alloca i8*, align 8
  %i.addr.6 = alloca i32, align 4
  %read.out.6 = alloca i8*, align 8
  %i.addr.7 = alloca i32, align 4
  %read.out.7 = alloca i8*, align 8
  %i.addr.8 = alloca i32, align 4
  %read.out.8 = alloca i8*, align 8
  %i.addr.9 = alloca i32, align 4
  %read.out.9 = alloca i8*, align 8
  %i.addr.10 = alloca i32, align 4
  %read.out.10 = alloca i8*, align 8
  %i.addr.11 = alloca i32, align 4
  %read.out.11 = alloca i8*, align 8
  %i.addr.12 = alloca i32, align 4
  %read.out.12 = alloca i8*, align 8
  store i8* bitcast ({ i64, [36 x i8] }* @.str.4 to i8*), i8** %path.addr, align 8
  %0 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*))
  %1 = icmp eq i32 %0, 0
  %2 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %0, i32* %3, align 4
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  %6 = call i1 @llvm.expect.i1(i1 %5, i1 true)
  %7 = load i8*, i8** %path.addr, align 8
  %8 = call i32 @nish_write_file(i8* %7, i8* bitcast ({ i64, [24 x i8] }* @.str.6 to i8*))
  %9 = icmp eq i32 %8, 0
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %9, i1* %10, align 1
  %11 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %8, i32* %11, align 4
  %12 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  %14 = call i1 @llvm.expect.i1(i1 %13, i1 true)
  %15 = select i1 %14, i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.8 to i8*)
  call void @nish_print(i8* %15)
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %16 = load i32, i32* %i.addr, align 4
  %17 = icmp slt i32 %16, 3
  br i1 %17, label %for.body, label %for.end

for.body:
  %18 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %19 = load i8*, i8** %18, align 8
  %20 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %21 = load i64, i64* %20, align 8
  %22 = load i8*, i8** %path.addr, align 8
  %23 = call i32 @nish_read_file(i8* %22, i8** %read.out)
  %24 = load i8*, i8** %read.out, align 8
  %25 = call i8* @nish_alloc_struct(i64 24)
  %26 = bitcast i8* %25 to %struct.nish_result.str.i32*
  %27 = icmp eq i32 %23, 0
  %28 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %26, i32 0, i32 0
  store i1 %27, i1* %28, align 1
  %29 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %26, i32 0, i32 1
  store i8* %24, i8** %29, align 8
  %30 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %26, i32 0, i32 2
  store i32 %23, i32* %30, align 4
  %31 = call i32 @pushAt(%struct.nish_result.str.i32* %26)
  %32 = call i8* @nish_str_from_i32(i32 %31)
  %33 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.9 to i8*), i8* %32)
  call void @nish_print(i8* %33)
  %34 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %35 = load i8*, i8** %34, align 8
  %36 = icmp eq i8* %35, %19
  br i1 %36, label %pass.rewind, label %pass.free

pass.rewind:
  %37 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %21, i64* %37, align 8
  br label %pass.done

pass.free:
  %38 = ptrtoint i8* %19 to i64
  %39 = add i64 %38, %21
  call void @nish_arena_release(i64 %39)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %40 = load i32, i32* %i.addr, align 4
  %41 = add nsw i32 %40, 1
  store i32 %41, i32* %i.addr, align 4
  br label %for.cond

for.end:
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %42 = load i32, i32* %i.addr.1, align 4
  %43 = icmp slt i32 %42, 3
  br i1 %43, label %for.body.1, label %for.end.1

for.body.1:
  %44 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %45 = load i8*, i8** %44, align 8
  %46 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %47 = load i64, i64* %46, align 8
  %48 = load i8*, i8** %path.addr, align 8
  %49 = call i32 @nish_read_file(i8* %48, i8** %read.out.1)
  %50 = load i8*, i8** %read.out.1, align 8
  %51 = call i8* @nish_alloc_struct(i64 24)
  %52 = bitcast i8* %51 to %struct.nish_result.str.i32*
  %53 = icmp eq i32 %49, 0
  %54 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %52, i32 0, i32 0
  store i1 %53, i1* %54, align 1
  %55 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %52, i32 0, i32 1
  store i8* %50, i8** %55, align 8
  %56 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %52, i32 0, i32 2
  store i32 %49, i32* %56, align 4
  %57 = call i32 @pushConst(%struct.nish_result.str.i32* %52)
  %58 = call i8* @nish_str_from_i32(i32 %57)
  %59 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.10 to i8*), i8* %58)
  call void @nish_print(i8* %59)
  %60 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %61 = load i8*, i8** %60, align 8
  %62 = icmp eq i8* %61, %45
  br i1 %62, label %pass.rewind.1, label %pass.free.1

pass.rewind.1:
  %63 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %47, i64* %63, align 8
  br label %pass.done.1

pass.free.1:
  %64 = ptrtoint i8* %45 to i64
  %65 = add i64 %64, %47
  call void @nish_arena_release(i64 %65)
  br label %pass.done.1

pass.done.1:
  br label %for.inc.1

for.inc.1:
  %66 = load i32, i32* %i.addr.1, align 4
  %67 = add nsw i32 %66, 1
  store i32 %67, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  store i32 0, i32* %i.addr.2, align 4
  br label %for.cond.2

for.cond.2:
  %68 = load i32, i32* %i.addr.2, align 4
  %69 = icmp slt i32 %68, 3
  br i1 %69, label %for.body.2, label %for.end.2

for.body.2:
  %70 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %71 = load i8*, i8** %70, align 8
  %72 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %73 = load i64, i64* %72, align 8
  %74 = load i8*, i8** %path.addr, align 8
  %75 = call i32 @nish_read_file(i8* %74, i8** %read.out.2)
  %76 = load i8*, i8** %read.out.2, align 8
  %77 = call i8* @nish_alloc_struct(i64 24)
  %78 = bitcast i8* %77 to %struct.nish_result.str.i32*
  %79 = icmp eq i32 %75, 0
  %80 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %78, i32 0, i32 0
  store i1 %79, i1* %80, align 1
  %81 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %78, i32 0, i32 1
  store i8* %76, i8** %81, align 8
  %82 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %78, i32 0, i32 2
  store i32 %75, i32* %82, align 4
  %83 = call i32 @pushForOf(%struct.nish_result.str.i32* %78)
  %84 = call i8* @nish_str_from_i32(i32 %83)
  %85 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.11 to i8*), i8* %84)
  call void @nish_print(i8* %85)
  %86 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %87 = load i8*, i8** %86, align 8
  %88 = icmp eq i8* %87, %71
  br i1 %88, label %pass.rewind.2, label %pass.free.2

pass.rewind.2:
  %89 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %73, i64* %89, align 8
  br label %pass.done.2

pass.free.2:
  %90 = ptrtoint i8* %71 to i64
  %91 = add i64 %90, %73
  call void @nish_arena_release(i64 %91)
  br label %pass.done.2

pass.done.2:
  br label %for.inc.2

for.inc.2:
  %92 = load i32, i32* %i.addr.2, align 4
  %93 = add nsw i32 %92, 1
  store i32 %93, i32* %i.addr.2, align 4
  br label %for.cond.2

for.end.2:
  store i32 0, i32* %i.addr.3, align 4
  br label %for.cond.3

for.cond.3:
  %94 = load i32, i32* %i.addr.3, align 4
  %95 = icmp slt i32 %94, 3
  br i1 %95, label %for.body.3, label %for.end.3

for.body.3:
  %96 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %97 = load i8*, i8** %96, align 8
  %98 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %99 = load i64, i64* %98, align 8
  %100 = load i8*, i8** %path.addr, align 8
  %101 = call i32 @nish_read_file(i8* %100, i8** %read.out.3)
  %102 = load i8*, i8** %read.out.3, align 8
  %103 = call i8* @nish_alloc_struct(i64 24)
  %104 = bitcast i8* %103 to %struct.nish_result.str.i32*
  %105 = icmp eq i32 %101, 0
  %106 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %104, i32 0, i32 0
  store i1 %105, i1* %106, align 1
  %107 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %104, i32 0, i32 1
  store i8* %102, i8** %107, align 8
  %108 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %104, i32 0, i32 2
  store i32 %101, i32* %108, align 4
  %109 = call i32 @pushIndexOf(%struct.nish_result.str.i32* %104)
  %110 = call i8* @nish_str_from_i32(i32 %109)
  %111 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.12 to i8*), i8* %110)
  call void @nish_print(i8* %111)
  %112 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %113 = load i8*, i8** %112, align 8
  %114 = icmp eq i8* %113, %97
  br i1 %114, label %pass.rewind.3, label %pass.free.3

pass.rewind.3:
  %115 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %99, i64* %115, align 8
  br label %pass.done.3

pass.free.3:
  %116 = ptrtoint i8* %97 to i64
  %117 = add i64 %116, %99
  call void @nish_arena_release(i64 %117)
  br label %pass.done.3

pass.done.3:
  br label %for.inc.3

for.inc.3:
  %118 = load i32, i32* %i.addr.3, align 4
  %119 = add nsw i32 %118, 1
  store i32 %119, i32* %i.addr.3, align 4
  br label %for.cond.3

for.end.3:
  store i32 0, i32* %i.addr.4, align 4
  br label %for.cond.4

for.cond.4:
  %120 = load i32, i32* %i.addr.4, align 4
  %121 = icmp slt i32 %120, 3
  br i1 %121, label %for.body.4, label %for.end.4

for.body.4:
  %122 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %123 = load i8*, i8** %122, align 8
  %124 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %125 = load i64, i64* %124, align 8
  %126 = load i8*, i8** %path.addr, align 8
  %127 = call i32 @nish_read_file(i8* %126, i8** %read.out.4)
  %128 = load i8*, i8** %read.out.4, align 8
  %129 = call i8* @nish_alloc_struct(i64 24)
  %130 = bitcast i8* %129 to %struct.nish_result.str.i32*
  %131 = icmp eq i32 %127, 0
  %132 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %130, i32 0, i32 0
  store i1 %131, i1* %132, align 1
  %133 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %130, i32 0, i32 1
  store i8* %128, i8** %133, align 8
  %134 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %130, i32 0, i32 2
  store i32 %127, i32* %134, align 4
  %135 = call i32 @pushIncludes(%struct.nish_result.str.i32* %130)
  %136 = call i8* @nish_str_from_i32(i32 %135)
  %137 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.13 to i8*), i8* %136)
  call void @nish_print(i8* %137)
  %138 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %139 = load i8*, i8** %138, align 8
  %140 = icmp eq i8* %139, %123
  br i1 %140, label %pass.rewind.4, label %pass.free.4

pass.rewind.4:
  %141 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %125, i64* %141, align 8
  br label %pass.done.4

pass.free.4:
  %142 = ptrtoint i8* %123 to i64
  %143 = add i64 %142, %125
  call void @nish_arena_release(i64 %143)
  br label %pass.done.4

pass.done.4:
  br label %for.inc.4

for.inc.4:
  %144 = load i32, i32* %i.addr.4, align 4
  %145 = add nsw i32 %144, 1
  store i32 %145, i32* %i.addr.4, align 4
  br label %for.cond.4

for.end.4:
  store i32 0, i32* %i.addr.5, align 4
  br label %for.cond.5

for.cond.5:
  %146 = load i32, i32* %i.addr.5, align 4
  %147 = icmp slt i32 %146, 3
  br i1 %147, label %for.body.5, label %for.end.5

for.body.5:
  %148 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %149 = load i8*, i8** %148, align 8
  %150 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %151 = load i64, i64* %150, align 8
  %152 = load i8*, i8** %path.addr, align 8
  %153 = call i32 @nish_read_file(i8* %152, i8** %read.out.5)
  %154 = load i8*, i8** %read.out.5, align 8
  %155 = call i8* @nish_alloc_struct(i64 24)
  %156 = bitcast i8* %155 to %struct.nish_result.str.i32*
  %157 = icmp eq i32 %153, 0
  %158 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %156, i32 0, i32 0
  store i1 %157, i1* %158, align 1
  %159 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %156, i32 0, i32 1
  store i8* %154, i8** %159, align 8
  %160 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %156, i32 0, i32 2
  store i32 %153, i32* %160, align 4
  %161 = call i32 @pushJoin(%struct.nish_result.str.i32* %156)
  %162 = call i8* @nish_str_from_i32(i32 %161)
  %163 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.14 to i8*), i8* %162)
  call void @nish_print(i8* %163)
  %164 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %165 = load i8*, i8** %164, align 8
  %166 = icmp eq i8* %165, %149
  br i1 %166, label %pass.rewind.5, label %pass.free.5

pass.rewind.5:
  %167 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %151, i64* %167, align 8
  br label %pass.done.5

pass.free.5:
  %168 = ptrtoint i8* %149 to i64
  %169 = add i64 %168, %151
  call void @nish_arena_release(i64 %169)
  br label %pass.done.5

pass.done.5:
  br label %for.inc.5

for.inc.5:
  %170 = load i32, i32* %i.addr.5, align 4
  %171 = add nsw i32 %170, 1
  store i32 %171, i32* %i.addr.5, align 4
  br label %for.cond.5

for.end.5:
  store i32 0, i32* %i.addr.6, align 4
  br label %for.cond.6

for.cond.6:
  %172 = load i32, i32* %i.addr.6, align 4
  %173 = icmp slt i32 %172, 3
  br i1 %173, label %for.body.6, label %for.end.6

for.body.6:
  %174 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %175 = load i8*, i8** %174, align 8
  %176 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %177 = load i64, i64* %176, align 8
  %178 = load i8*, i8** %path.addr, align 8
  %179 = call i32 @nish_read_file(i8* %178, i8** %read.out.6)
  %180 = load i8*, i8** %read.out.6, align 8
  %181 = call i8* @nish_alloc_struct(i64 24)
  %182 = bitcast i8* %181 to %struct.nish_result.str.i32*
  %183 = icmp eq i32 %179, 0
  %184 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %182, i32 0, i32 0
  store i1 %183, i1* %184, align 1
  %185 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %182, i32 0, i32 1
  store i8* %180, i8** %185, align 8
  %186 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %182, i32 0, i32 2
  store i32 %179, i32* %186, align 4
  %187 = call i32 @pushPop(%struct.nish_result.str.i32* %182)
  %188 = call i8* @nish_str_from_i32(i32 %187)
  %189 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.15 to i8*), i8* %188)
  call void @nish_print(i8* %189)
  %190 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %191 = load i8*, i8** %190, align 8
  %192 = icmp eq i8* %191, %175
  br i1 %192, label %pass.rewind.6, label %pass.free.6

pass.rewind.6:
  %193 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %177, i64* %193, align 8
  br label %pass.done.6

pass.free.6:
  %194 = ptrtoint i8* %175 to i64
  %195 = add i64 %194, %177
  call void @nish_arena_release(i64 %195)
  br label %pass.done.6

pass.done.6:
  br label %for.inc.6

for.inc.6:
  %196 = load i32, i32* %i.addr.6, align 4
  %197 = add nsw i32 %196, 1
  store i32 %197, i32* %i.addr.6, align 4
  br label %for.cond.6

for.end.6:
  store i32 0, i32* %i.addr.7, align 4
  br label %for.cond.7

for.cond.7:
  %198 = load i32, i32* %i.addr.7, align 4
  %199 = icmp slt i32 %198, 3
  br i1 %199, label %for.body.7, label %for.end.7

for.body.7:
  %200 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %201 = load i8*, i8** %200, align 8
  %202 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %203 = load i64, i64* %202, align 8
  %204 = load i8*, i8** %path.addr, align 8
  %205 = call i32 @nish_read_file(i8* %204, i8** %read.out.7)
  %206 = load i8*, i8** %read.out.7, align 8
  %207 = call i8* @nish_alloc_struct(i64 24)
  %208 = bitcast i8* %207 to %struct.nish_result.str.i32*
  %209 = icmp eq i32 %205, 0
  %210 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %208, i32 0, i32 0
  store i1 %209, i1* %210, align 1
  %211 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %208, i32 0, i32 1
  store i8* %206, i8** %211, align 8
  %212 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %208, i32 0, i32 2
  store i32 %205, i32* %212, align 4
  %213 = call i32 @pushSlice(%struct.nish_result.str.i32* %208)
  %214 = call i8* @nish_str_from_i32(i32 %213)
  %215 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.16 to i8*), i8* %214)
  call void @nish_print(i8* %215)
  %216 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %217 = load i8*, i8** %216, align 8
  %218 = icmp eq i8* %217, %201
  br i1 %218, label %pass.rewind.7, label %pass.free.7

pass.rewind.7:
  %219 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %203, i64* %219, align 8
  br label %pass.done.7

pass.free.7:
  %220 = ptrtoint i8* %201 to i64
  %221 = add i64 %220, %203
  call void @nish_arena_release(i64 %221)
  br label %pass.done.7

pass.done.7:
  br label %for.inc.7

for.inc.7:
  %222 = load i32, i32* %i.addr.7, align 4
  %223 = add nsw i32 %222, 1
  store i32 %223, i32* %i.addr.7, align 4
  br label %for.cond.7

for.end.7:
  store i32 0, i32* %i.addr.8, align 4
  br label %for.cond.8

for.cond.8:
  %224 = load i32, i32* %i.addr.8, align 4
  %225 = icmp slt i32 %224, 3
  br i1 %225, label %for.body.8, label %for.end.8

for.body.8:
  %226 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %227 = load i8*, i8** %226, align 8
  %228 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %229 = load i64, i64* %228, align 8
  %230 = load i8*, i8** %path.addr, align 8
  %231 = call i32 @nish_read_file(i8* %230, i8** %read.out.8)
  %232 = load i8*, i8** %read.out.8, align 8
  %233 = call i8* @nish_alloc_struct(i64 24)
  %234 = bitcast i8* %233 to %struct.nish_result.str.i32*
  %235 = icmp eq i32 %231, 0
  %236 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %234, i32 0, i32 0
  store i1 %235, i1* %236, align 1
  %237 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %234, i32 0, i32 1
  store i8* %232, i8** %237, align 8
  %238 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %234, i32 0, i32 2
  store i32 %231, i32* %238, align 4
  %239 = call i32 @arrayLiteral(%struct.nish_result.str.i32* %234)
  %240 = call i8* @nish_str_from_i32(i32 %239)
  %241 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.17 to i8*), i8* %240)
  call void @nish_print(i8* %241)
  %242 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %243 = load i8*, i8** %242, align 8
  %244 = icmp eq i8* %243, %227
  br i1 %244, label %pass.rewind.8, label %pass.free.8

pass.rewind.8:
  %245 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %229, i64* %245, align 8
  br label %pass.done.8

pass.free.8:
  %246 = ptrtoint i8* %227 to i64
  %247 = add i64 %246, %229
  call void @nish_arena_release(i64 %247)
  br label %pass.done.8

pass.done.8:
  br label %for.inc.8

for.inc.8:
  %248 = load i32, i32* %i.addr.8, align 4
  %249 = add nsw i32 %248, 1
  store i32 %249, i32* %i.addr.8, align 4
  br label %for.cond.8

for.end.8:
  store i32 0, i32* %i.addr.9, align 4
  br label %for.cond.9

for.cond.9:
  %250 = load i32, i32* %i.addr.9, align 4
  %251 = icmp slt i32 %250, 3
  br i1 %251, label %for.body.9, label %for.end.9

for.body.9:
  %252 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %253 = load i8*, i8** %252, align 8
  %254 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %255 = load i64, i64* %254, align 8
  %256 = load i8*, i8** %path.addr, align 8
  %257 = call i32 @nish_read_file(i8* %256, i8** %read.out.9)
  %258 = load i8*, i8** %read.out.9, align 8
  %259 = call i8* @nish_alloc_struct(i64 24)
  %260 = bitcast i8* %259 to %struct.nish_result.str.i32*
  %261 = icmp eq i32 %257, 0
  %262 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %260, i32 0, i32 0
  store i1 %261, i1* %262, align 1
  %263 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %260, i32 0, i32 1
  store i8* %258, i8** %263, align 8
  %264 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %260, i32 0, i32 2
  store i32 %257, i32* %264, align 4
  %265 = call i32 @elementStore(%struct.nish_result.str.i32* %260)
  %266 = call i8* @nish_str_from_i32(i32 %265)
  %267 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.18 to i8*), i8* %266)
  call void @nish_print(i8* %267)
  %268 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %269 = load i8*, i8** %268, align 8
  %270 = icmp eq i8* %269, %253
  br i1 %270, label %pass.rewind.9, label %pass.free.9

pass.rewind.9:
  %271 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %255, i64* %271, align 8
  br label %pass.done.9

pass.free.9:
  %272 = ptrtoint i8* %253 to i64
  %273 = add i64 %272, %255
  call void @nish_arena_release(i64 %273)
  br label %pass.done.9

pass.done.9:
  br label %for.inc.9

for.inc.9:
  %274 = load i32, i32* %i.addr.9, align 4
  %275 = add nsw i32 %274, 1
  store i32 %275, i32* %i.addr.9, align 4
  br label %for.cond.9

for.end.9:
  store i32 0, i32* %i.addr.10, align 4
  br label %for.cond.10

for.cond.10:
  %276 = load i32, i32* %i.addr.10, align 4
  %277 = icmp slt i32 %276, 3
  br i1 %277, label %for.body.10, label %for.end.10

for.body.10:
  %278 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %279 = load i8*, i8** %278, align 8
  %280 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %281 = load i64, i64* %280, align 8
  %282 = load i8*, i8** %path.addr, align 8
  %283 = call i32 @nish_read_file(i8* %282, i8** %read.out.10)
  %284 = load i8*, i8** %read.out.10, align 8
  %285 = call i8* @nish_alloc_struct(i64 24)
  %286 = bitcast i8* %285 to %struct.nish_result.str.i32*
  %287 = icmp eq i32 %283, 0
  %288 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %286, i32 0, i32 0
  store i1 %287, i1* %288, align 1
  %289 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %286, i32 0, i32 1
  store i8* %284, i8** %289, align 8
  %290 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %286, i32 0, i32 2
  store i32 %283, i32* %290, align 4
  %291 = call i32 @objectLiteral(%struct.nish_result.str.i32* %286)
  %292 = call i8* @nish_str_from_i32(i32 %291)
  %293 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.19 to i8*), i8* %292)
  call void @nish_print(i8* %293)
  %294 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %295 = load i8*, i8** %294, align 8
  %296 = icmp eq i8* %295, %279
  br i1 %296, label %pass.rewind.10, label %pass.free.10

pass.rewind.10:
  %297 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %281, i64* %297, align 8
  br label %pass.done.10

pass.free.10:
  %298 = ptrtoint i8* %279 to i64
  %299 = add i64 %298, %281
  call void @nish_arena_release(i64 %299)
  br label %pass.done.10

pass.done.10:
  br label %for.inc.10

for.inc.10:
  %300 = load i32, i32* %i.addr.10, align 4
  %301 = add nsw i32 %300, 1
  store i32 %301, i32* %i.addr.10, align 4
  br label %for.cond.10

for.end.10:
  store i32 0, i32* %i.addr.11, align 4
  br label %for.cond.11

for.cond.11:
  %302 = load i32, i32* %i.addr.11, align 4
  %303 = icmp slt i32 %302, 3
  br i1 %303, label %for.body.11, label %for.end.11

for.body.11:
  %304 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %305 = load i8*, i8** %304, align 8
  %306 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %307 = load i64, i64* %306, align 8
  %308 = load i8*, i8** %path.addr, align 8
  %309 = call i32 @nish_read_file(i8* %308, i8** %read.out.11)
  %310 = load i8*, i8** %read.out.11, align 8
  %311 = call i8* @nish_alloc_struct(i64 24)
  %312 = bitcast i8* %311 to %struct.nish_result.str.i32*
  %313 = icmp eq i32 %309, 0
  %314 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %312, i32 0, i32 0
  store i1 %313, i1* %314, align 1
  %315 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %312, i32 0, i32 1
  store i8* %310, i8** %315, align 8
  %316 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %312, i32 0, i32 2
  store i32 %309, i32* %316, align 4
  %317 = call i32 @fieldStore(%struct.nish_result.str.i32* %312)
  %318 = call i8* @nish_str_from_i32(i32 %317)
  %319 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.20 to i8*), i8* %318)
  call void @nish_print(i8* %319)
  %320 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %321 = load i8*, i8** %320, align 8
  %322 = icmp eq i8* %321, %305
  br i1 %322, label %pass.rewind.11, label %pass.free.11

pass.rewind.11:
  %323 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %307, i64* %323, align 8
  br label %pass.done.11

pass.free.11:
  %324 = ptrtoint i8* %305 to i64
  %325 = add i64 %324, %307
  call void @nish_arena_release(i64 %325)
  br label %pass.done.11

pass.done.11:
  br label %for.inc.11

for.inc.11:
  %326 = load i32, i32* %i.addr.11, align 4
  %327 = add nsw i32 %326, 1
  store i32 %327, i32* %i.addr.11, align 4
  br label %for.cond.11

for.end.11:
  store i32 0, i32* %i.addr.12, align 4
  br label %for.cond.12

for.cond.12:
  %328 = load i32, i32* %i.addr.12, align 4
  %329 = icmp slt i32 %328, 3
  br i1 %329, label %for.body.12, label %for.end.12

for.body.12:
  %330 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %331 = load i8*, i8** %330, align 8
  %332 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %333 = load i64, i64* %332, align 8
  %334 = load i8*, i8** %path.addr, align 8
  %335 = call i32 @nish_read_file(i8* %334, i8** %read.out.12)
  %336 = load i8*, i8** %read.out.12, align 8
  %337 = call i8* @nish_alloc_struct(i64 24)
  %338 = bitcast i8* %337 to %struct.nish_result.str.i32*
  %339 = icmp eq i32 %335, 0
  %340 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %338, i32 0, i32 0
  store i1 %339, i1* %340, align 1
  %341 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %338, i32 0, i32 1
  store i8* %336, i8** %341, align 8
  %342 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %338, i32 0, i32 2
  store i32 %335, i32* %342, align 4
  %343 = call i32 @unnamedNew(%struct.nish_result.str.i32* %338)
  %344 = call i8* @nish_str_from_i32(i32 %343)
  %345 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.21 to i8*), i8* %344)
  call void @nish_print(i8* %345)
  %346 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %347 = load i8*, i8** %346, align 8
  %348 = icmp eq i8* %347, %331
  br i1 %348, label %pass.rewind.12, label %pass.free.12

pass.rewind.12:
  %349 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %333, i64* %349, align 8
  br label %pass.done.12

pass.free.12:
  %350 = ptrtoint i8* %331 to i64
  %351 = add i64 %350, %333
  call void @nish_arena_release(i64 %351)
  br label %pass.done.12

pass.done.12:
  br label %for.inc.12

for.inc.12:
  %352 = load i32, i32* %i.addr.12, align 4
  %353 = add nsw i32 %352, 1
  store i32 %353, i32* %i.addr.12, align 4
  br label %for.cond.12

for.end.12:
  %354 = load i8*, i8** %path.addr, align 8
  %355 = call i32 @olderPayload(i8* %354)
  %356 = call i8* @nish_str_from_i32(i32 %355)
  %357 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.22 to i8*), i8* %356)
  call void @nish_print(i8* %357)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.sliceFrom$str(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %start) #1 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  %3 = call %struct.nish_array* @nish.slice$str(%struct.nish_array* %xs, i32 %start, i32 %2)
  ret %struct.nish_array* %3
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.slice$str(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %start, i32 noundef %end) #1 {
entry:
  %from.addr = alloca i64, align 8
  %to.addr = alloca i64, align 8
  %len.addr = alloca i64, align 8
  %out.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = sext i32 %start to i64
  store i64 %0, i64* %from.addr, align 8
  %1 = sext i32 %end to i64
  store i64 %1, i64* %to.addr, align 8
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %4 = trunc i64 %3 to i32
  %5 = sext i32 %4 to i64
  store i64 %5, i64* %len.addr, align 8
  %6 = load i64, i64* %from.addr, align 8
  %7 = icmp slt i64 %6, 0
  br i1 %7, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %8 = load i64, i64* %from.addr, align 8
  %9 = load i64, i64* %to.addr, align 8
  %10 = icmp sgt i64 %8, %9
  br label %lor.end.1

lor.end.1:
  %11 = phi i1 [ true, %entry ], [ %10, %lor.rhs.1 ]
  br i1 %11, label %lor.end, label %lor.rhs

lor.rhs:
  %12 = load i64, i64* %to.addr, align 8
  %13 = load i64, i64* %len.addr, align 8
  %14 = icmp sgt i64 %12, %13
  br label %lor.end

lor.end:
  %15 = phi i1 [ true, %lor.end.1 ], [ %14, %lor.rhs ]
  br i1 %15, label %if.then, label %if.end

if.then:
  %16 = load i64, i64* %from.addr, align 8
  %17 = call i8* @nish_str_from_i64(i64 %16)
  %18 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.23 to i8*), i8* %17)
  %19 = call i8* @nish_str_concat(i8* %18, i8* bitcast ({ i64, [3 x i8] }* @.str.24 to i8*))
  %20 = load i64, i64* %to.addr, align 8
  %21 = call i8* @nish_str_from_i64(i64 %20)
  %22 = call i8* @nish_str_concat(i8* %19, i8* %21)
  %23 = call i8* @nish_str_concat(i8* %22, i8* bitcast ({ i64, [13 x i8] }* @.str.25 to i8*))
  %24 = load i64, i64* %len.addr, align 8
  %25 = call i8* @nish_str_from_i64(i64 %24)
  %26 = call i8* @nish_str_concat(i8* %23, i8* %25)
  call void @nish_panic(i8* %26)
  unreachable

if.end:
  %27 = call i8* @nish_alloc_struct(i64 24)
  %28 = bitcast i8* %27 to %struct.nish_array*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  store i64 0, i64* %29, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  store i64 0, i64* %30, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  store i8* null, i8** %31, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %28, %struct.nish_array** %out.addr, align 8
  %32 = load i64, i64* %from.addr, align 8
  %33 = trunc i64 %32 to i32
  store i32 %33, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %34 = load i32, i32* %i.addr, align 4
  %35 = icmp sge i32 %34, 0
  br i1 %35, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %36 = load i32, i32* %i.addr, align 4
  %37 = load i64, i64* %to.addr, align 8
  %38 = trunc i64 %37 to i32
  %39 = icmp slt i32 %36, %38
  br label %land.end.1

land.end.1:
  %40 = phi i1 [ false, %for.cond ], [ %39, %land.rhs.1 ]
  br i1 %40, label %land.rhs, label %land.end

land.rhs:
  %41 = load i32, i32* %i.addr, align 4
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %43 = load i64, i64* %42, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %44 = trunc i64 %43 to i32
  %45 = icmp slt i32 %41, %44
  br label %land.end

land.end:
  %46 = phi i1 [ false, %land.end.1 ], [ %45, %land.rhs ]
  br i1 %46, label %for.body, label %for.end

for.body:
  %47 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %48 = load i32, i32* %i.addr, align 4
  %49 = sext i32 %48 to i64
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %51 = load i8*, i8** %50, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %52 = bitcast i8* %51 to i8**
  %53 = getelementptr inbounds i8*, i8** %52, i64 %49
  %54 = load i8*, i8** %53, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 0
  %56 = load i64, i64* %55, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 1
  %58 = load i64, i64* %57, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %59 = icmp eq i64 %56, %58
  br i1 %59, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %47, i64 8)
  br label %push.store

push.store:
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 2
  %61 = load i8*, i8** %60, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %62 = bitcast i8* %61 to i8**
  %63 = getelementptr inbounds i8*, i8** %62, i64 %56
  store i8* %54, i8** %63, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %64 = add i64 %56, 1
  store i64 %64, i64* %55, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %65 = trunc i64 %64 to i32
  br label %for.inc

for.inc:
  %66 = load i32, i32* %i.addr, align 4
  %67 = add nsw i32 %66, 1
  store i32 %67, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %68 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %68
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #5 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #6 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!18, !19, !20, !21, !22}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Req", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"nish array"}
!6 = !{!"header", !5}
!7 = !{!"elements", !5}
!8 = !{!6}
!9 = !{!7}
!10 = !{!"header i64", !1, i64 0}
!11 = !{!"header ptr", !1, i64 0}
!12 = !{!"array header", !10, i64 0, !10, i64 8, !11, i64 16}
!13 = !{!12, !10, i64 0}
!14 = !{!12, !10, i64 8}
!15 = !{!12, !11, i64 16}
!16 = !{!"element ptr", !1, i64 0}
!17 = !{!16, !16, i64 0}
!18 = !{i32 8, !"cf-protection-branch", i32 1}
!19 = !{i32 8, !"cf-protection-return", i32 1}
!20 = !{i32 8, !"branch-target-enforcement", i32 1}
!21 = !{i32 8, !"sign-return-address", i32 1}
!22 = !{i32 4, !"probe-stack", !"inline-asm"}
