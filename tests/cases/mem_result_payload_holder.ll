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

define internal noundef i32 @pushAt({ i1, i8*, i64 } %r) #1 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = extractvalue { i1, i8*, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i8*, i64 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %2, i8** %3, align 8
  %4 = extractvalue { i1, i8*, i64 } %r, 2
  %5 = trunc i64 %4 to i32
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = xor i1 %8, true
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 false)
  br i1 %10, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

if.end:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %11, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %13, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %14 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %16 = load i8*, i8** %15, align 8
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  %18 = load i64, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 1
  %20 = load i64, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %21 = icmp eq i64 %18, %20
  br i1 %21, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %14, i64 8)
  br label %push.store

push.store:
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %24 = bitcast i8* %23 to i8**
  %25 = getelementptr inbounds i8*, i8** %24, i64 %18
  store i8* %16, i8** %25, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %26 = add i64 %18, 1
  store i64 %26, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %27 = trunc i64 %26 to i32
  %28 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %30 = load i64, i64* %29, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %31 = icmp ult i64 0, %30
  br i1 %31, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %30)
  unreachable

bounds.ok:
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %34 = bitcast i8* %33 to i8**
  %35 = getelementptr inbounds i8*, i8** %34, i64 0
  %36 = load i8*, i8** %35, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %37 = bitcast i8* %36 to i64*
  %38 = load i64, i64* %37, align 8
  %39 = trunc i64 %38 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %39
}

define internal noundef i32 @pushConst({ i1, i8*, i64 } %r) #1 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %s.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = extractvalue { i1, i8*, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i8*, i64 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %2, i8** %3, align 8
  %4 = extractvalue { i1, i8*, i64 } %r, 2
  %5 = trunc i64 %4 to i32
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = xor i1 %8, true
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 false)
  br i1 %10, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

if.end:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %11, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %13, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %14 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %16 = load i8*, i8** %15, align 8
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  %18 = load i64, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 1
  %20 = load i64, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %21 = icmp eq i64 %18, %20
  br i1 %21, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %14, i64 8)
  br label %push.store

push.store:
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %24 = bitcast i8* %23 to i8**
  %25 = getelementptr inbounds i8*, i8** %24, i64 %18
  store i8* %16, i8** %25, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %26 = add i64 %18, 1
  store i64 %26, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %27 = trunc i64 %26 to i32
  %28 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %30 = load i64, i64* %29, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %31 = icmp ult i64 0, %30
  br i1 %31, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %30)
  unreachable

bounds.ok:
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %34 = bitcast i8* %33 to i8**
  %35 = getelementptr inbounds i8*, i8** %34, i64 0
  %36 = load i8*, i8** %35, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store i8* %36, i8** %s.addr, align 8
  %37 = load i8*, i8** %s.addr, align 8
  %38 = bitcast i8* %37 to i64*
  %39 = load i64, i64* %38, align 8
  %40 = trunc i64 %39 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %40
}

define internal noundef i32 @pushForOf({ i1, i8*, i64 } %r) #1 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %n.addr = alloca i32, align 4
  %s.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = extractvalue { i1, i8*, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i8*, i64 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %2, i8** %3, align 8
  %4 = extractvalue { i1, i8*, i64 } %r, 2
  %5 = trunc i64 %4 to i32
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = xor i1 %8, true
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 false)
  br i1 %10, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

if.end:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %11, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %13, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %14 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %16 = load i8*, i8** %15, align 8
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  %18 = load i64, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 1
  %20 = load i64, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %21 = icmp eq i64 %18, %20
  br i1 %21, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %14, i64 8)
  br label %push.store

push.store:
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %24 = bitcast i8* %23 to i8**
  %25 = getelementptr inbounds i8*, i8** %24, i64 %18
  store i8* %16, i8** %25, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %26 = add i64 %18, 1
  store i64 %26, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %27 = trunc i64 %26 to i32
  store i32 0, i32* %n.addr, align 4
  %28 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %29 = load i64, i64* %forof.idx, align 8
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %31 = load i64, i64* %30, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %32 = icmp ult i64 %29, %31
  br i1 %32, label %forof.body, label %forof.end

forof.body:
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %35 = bitcast i8* %34 to i8**
  %36 = getelementptr inbounds i8*, i8** %35, i64 %29
  %37 = load i8*, i8** %36, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store i8* %37, i8** %s.addr, align 8
  %38 = load i32, i32* %n.addr, align 4
  %39 = load i8*, i8** %s.addr, align 8
  %40 = bitcast i8* %39 to i64*
  %41 = load i64, i64* %40, align 8
  %42 = trunc i64 %41 to i32
  %43 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %38, i32 %42)
  %44 = extractvalue { i32, i1 } %43, 0
  %45 = extractvalue { i32, i1 } %43, 1
  br i1 %45, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %44, i32* %n.addr, align 4
  br label %forof.inc

forof.inc:
  %46 = load i64, i64* %forof.idx, align 8
  %47 = add i64 %46, 1
  store i64 %47, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %48 = load i32, i32* %n.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %48

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @pushIndexOf({ i1, i8*, i64 } %r) #0 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %idx.at = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = extractvalue { i1, i8*, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i8*, i64 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %2, i8** %3, align 8
  %4 = extractvalue { i1, i8*, i64 } %r, 2
  %5 = trunc i64 %4 to i32
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = xor i1 %8, true
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 false)
  br i1 %10, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

if.end:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %11, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %13, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %14 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %16 = load i8*, i8** %15, align 8
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  %18 = load i64, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 1
  %20 = load i64, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %21 = icmp eq i64 %18, %20
  br i1 %21, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %14, i64 8)
  br label %push.store

push.store:
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %24 = bitcast i8* %23 to i8**
  %25 = getelementptr inbounds i8*, i8** %24, i64 %18
  store i8* %16, i8** %25, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %26 = add i64 %18, 1
  store i64 %26, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %27 = trunc i64 %26 to i32
  %28 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %30 = load i64, i64* %29, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %31 = load i64, i64* %idx.at, align 8
  %32 = icmp ult i64 %31, %30
  br i1 %32, label %idx.test, label %idx.miss

idx.test:
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %35 = bitcast i8* %34 to i8**
  %36 = getelementptr inbounds i8*, i8** %35, i64 %31
  %37 = load i8*, i8** %36, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %38 = call zeroext i1 @nish_str_eq(i8* %37, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  br i1 %38, label %idx.found, label %idx.next

idx.next:
  %39 = add i64 %31, 1
  store i64 %39, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %40 = phi i64 [ %31, %idx.test ], [ -1, %idx.miss ]
  %41 = trunc i64 %40 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %41
}

define internal noundef i32 @pushIncludes({ i1, i8*, i64 } %r) #0 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %idx.at = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = extractvalue { i1, i8*, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i8*, i64 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %2, i8** %3, align 8
  %4 = extractvalue { i1, i8*, i64 } %r, 2
  %5 = trunc i64 %4 to i32
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = xor i1 %8, true
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 false)
  br i1 %10, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

if.end:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %11, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %13, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %14 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %16 = load i8*, i8** %15, align 8
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  %18 = load i64, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 1
  %20 = load i64, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %21 = icmp eq i64 %18, %20
  br i1 %21, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %14, i64 8)
  br label %push.store

push.store:
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %24 = bitcast i8* %23 to i8**
  %25 = getelementptr inbounds i8*, i8** %24, i64 %18
  store i8* %16, i8** %25, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %26 = add i64 %18, 1
  store i64 %26, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %27 = trunc i64 %26 to i32
  %28 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %30 = load i64, i64* %29, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %31 = load i64, i64* %idx.at, align 8
  %32 = icmp ult i64 %31, %30
  br i1 %32, label %idx.test, label %idx.miss

idx.test:
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %35 = bitcast i8* %34 to i8**
  %36 = getelementptr inbounds i8*, i8** %35, i64 %31
  %37 = load i8*, i8** %36, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %38 = call zeroext i1 @nish_str_eq(i8* %37, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  br i1 %38, label %idx.found, label %idx.next

idx.next:
  %39 = add i64 %31, 1
  store i64 %39, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %40 = phi i1 [ true, %idx.test ], [ false, %idx.miss ]
  br i1 %40, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %41 = phi i32 [ 1, %cond.true ], [ 2, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %41
}

define internal noundef i32 @pushJoin({ i1, i8*, i64 } %r) #1 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = extractvalue { i1, i8*, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i8*, i64 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %2, i8** %3, align 8
  %4 = extractvalue { i1, i8*, i64 } %r, 2
  %5 = trunc i64 %4 to i32
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = xor i1 %8, true
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 false)
  br i1 %10, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

if.end:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %11, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %13, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %14 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %16 = load i8*, i8** %15, align 8
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  %18 = load i64, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 1
  %20 = load i64, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %21 = icmp eq i64 %18, %20
  br i1 %21, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %14, i64 8)
  br label %push.store

push.store:
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %24 = bitcast i8* %23 to i8**
  %25 = getelementptr inbounds i8*, i8** %24, i64 %18
  store i8* %16, i8** %25, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %26 = add i64 %18, 1
  store i64 %26, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %27 = trunc i64 %26 to i32
  %28 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %30 = load i64, i64* %29, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %31 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*) to i64*
  %32 = load i64, i64* %31, align 8
  %33 = sub i64 %30, 1
  %34 = mul i64 %32, %33
  %35 = icmp eq i64 %30, 0
  %36 = select i1 %35, i64 0, i64 %34
  store i64 %36, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %37 = load i64, i64* %join.at, align 8
  %38 = icmp ult i64 %37, %30
  br i1 %38, label %join.sum.body, label %join.copy

join.sum.body:
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %40 = load i8*, i8** %39, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %41 = bitcast i8* %40 to i8**
  %42 = getelementptr inbounds i8*, i8** %41, i64 %37
  %43 = load i8*, i8** %42, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %44 = load i64, i64* %join.total, align 8
  %45 = bitcast i8* %43 to i64*
  %46 = load i64, i64* %45, align 8
  %47 = add i64 %44, %46
  store i64 %47, i64* %join.total, align 8
  %48 = add i64 %37, 1
  store i64 %48, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %49 = load i64, i64* %join.total, align 8
  %50 = icmp ugt i64 %49, 2147483647
  %51 = add i64 %49, 9
  %52 = select i1 %50, i64 4611686018427387904, i64 %51
  %53 = call i8* @nish_alloc_struct(i64 %52)
  %54 = bitcast i8* %53 to i64*
  store i64 %49, i64* %54, align 8
  %55 = getelementptr inbounds i8, i8* %53, i64 8
  store i8* %55, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %56 = load i64, i64* %join.at, align 8
  %57 = icmp ult i64 %56, %30
  br i1 %57, label %join.part, label %join.end

join.part:
  %58 = load i8*, i8** %join.p, align 8
  %59 = icmp eq i64 %56, 0
  %60 = select i1 %59, i64 0, i64 %32
  %61 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %58, i8* %61, i64 %60, i1 false)
  %62 = getelementptr inbounds i8, i8* %58, i64 %60
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %64 = load i8*, i8** %63, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %65 = bitcast i8* %64 to i8**
  %66 = getelementptr inbounds i8*, i8** %65, i64 %56
  %67 = load i8*, i8** %66, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %68 = bitcast i8* %67 to i64*
  %69 = load i64, i64* %68, align 8
  %70 = getelementptr inbounds i8, i8* %67, i64 8
  %71 = icmp eq i64 %69, 1
  br i1 %71, label %join.byte, label %join.bulk

join.byte:
  %72 = load i8, i8* %70, align 1
  store i8 %72, i8* %62, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %62, i8* %70, i64 %69, i1 false)
  br label %join.next

join.next:
  %73 = getelementptr inbounds i8, i8* %62, i64 %69
  store i8* %73, i8** %join.p, align 8
  %74 = add i64 %56, 1
  store i64 %74, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %75 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %75, align 1
  %76 = bitcast i8* %53 to i64*
  %77 = load i64, i64* %76, align 8
  %78 = trunc i64 %77 to i32
  %79 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %79, i64 0, i32 0
  %81 = load i64, i64* %80, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %82 = icmp ult i64 0, %81
  br i1 %82, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %81)
  unreachable

bounds.ok:
  %83 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %79, i64 0, i32 2
  %84 = load i8*, i8** %83, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %85 = bitcast i8* %84 to i8**
  %86 = getelementptr inbounds i8*, i8** %85, i64 0
  %87 = load i8*, i8** %86, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %88 = bitcast i8* %87 to i64*
  %89 = load i64, i64* %88, align 8
  %90 = trunc i64 %89 to i32
  %91 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %78, i32 %90)
  %92 = extractvalue { i32, i1 } %91, 0
  %93 = extractvalue { i32, i1 } %91, 1
  br i1 %93, label %ovf.fail, label %ovf.ok

ovf.ok:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %92

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @pushPop({ i1, i8*, i64 } %r) #1 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %s.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = extractvalue { i1, i8*, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i8*, i64 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %2, i8** %3, align 8
  %4 = extractvalue { i1, i8*, i64 } %r, 2
  %5 = trunc i64 %4 to i32
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = xor i1 %8, true
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 false)
  br i1 %10, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

if.end:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %11, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %13, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %14 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %16 = load i8*, i8** %15, align 8
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  %18 = load i64, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 1
  %20 = load i64, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %21 = icmp eq i64 %18, %20
  br i1 %21, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %14, i64 8)
  br label %push.store

push.store:
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %24 = bitcast i8* %23 to i8**
  %25 = getelementptr inbounds i8*, i8** %24, i64 %18
  store i8* %16, i8** %25, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %26 = add i64 %18, 1
  store i64 %26, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %27 = trunc i64 %26 to i32
  %28 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %30 = load i64, i64* %29, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %31 = icmp eq i64 %30, 0
  br i1 %31, label %pop.empty, label %pop.ok

pop.empty:
  call void @nish_panic_index(i64 0, i64 0)
  unreachable

pop.ok:
  %32 = sub i64 %30, 1
  store i64 %32, i64* %29, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %35 = bitcast i8* %34 to i8**
  %36 = getelementptr inbounds i8*, i8** %35, i64 %32
  %37 = load i8*, i8** %36, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store i8* %37, i8** %s.addr, align 8
  %38 = load i8*, i8** %s.addr, align 8
  %39 = bitcast i8* %38 to i64*
  %40 = load i64, i64* %39, align 8
  %41 = trunc i64 %40 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %41
}

define internal noundef i32 @pushSlice({ i1, i8*, i64 } %r) #1 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %b.addr = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = extractvalue { i1, i8*, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i8*, i64 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %2, i8** %3, align 8
  %4 = extractvalue { i1, i8*, i64 } %r, 2
  %5 = trunc i64 %4 to i32
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = xor i1 %8, true
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 false)
  br i1 %10, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

if.end:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %11, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %13, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %14 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %16 = load i8*, i8** %15, align 8
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  %18 = load i64, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 1
  %20 = load i64, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %21 = icmp eq i64 %18, %20
  br i1 %21, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %14, i64 8)
  br label %push.store

push.store:
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %24 = bitcast i8* %23 to i8**
  %25 = getelementptr inbounds i8*, i8** %24, i64 %18
  store i8* %16, i8** %25, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %26 = add i64 %18, 1
  store i64 %26, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %27 = trunc i64 %26 to i32
  %28 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %29 = call %struct.nish_array* @nish.sliceFrom$str(%struct.nish_array* %28, i32 0)
  store %struct.nish_array* %29, %struct.nish_array** %b.addr, align 8
  %30 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 0
  %32 = load i64, i64* %31, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %33 = icmp ult i64 0, %32
  br i1 %33, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %32)
  unreachable

bounds.ok:
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %36 = bitcast i8* %35 to i8**
  %37 = getelementptr inbounds i8*, i8** %36, i64 0
  %38 = load i8*, i8** %37, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %39 = bitcast i8* %38 to i64*
  %40 = load i64, i64* %39, align 8
  %41 = trunc i64 %40 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %41
}

define internal noundef i32 @arrayLiteral({ i1, i8*, i64 } %r) #2 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i8*], align 8
  %0 = extractvalue { i1, i8*, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i8*, i64 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %2, i8** %3, align 8
  %4 = extractvalue { i1, i8*, i64 } %r, 2
  %5 = trunc i64 %4 to i32
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = xor i1 %8, true
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 false)
  br i1 %10, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %12 = load i8*, i8** %11, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %14, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %15 = bitcast [1 x i8*]* %arr.data to i8*
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %15, i8** %16, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %17 = bitcast i8* %15 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 0
  store i8* %12, i8** %18, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %19 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %22 = bitcast i8* %21 to i8**
  %23 = getelementptr inbounds i8*, i8** %22, i64 0
  %24 = load i8*, i8** %23, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %25 = bitcast i8* %24 to i64*
  %26 = load i64, i64* %25, align 8
  %27 = trunc i64 %26 to i32
  ret i32 %27
}

define internal noundef i32 @elementStore({ i1, i8*, i64 } %r) #0 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i8*], align 8
  %0 = extractvalue { i1, i8*, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i8*, i64 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %2, i8** %3, align 8
  %4 = extractvalue { i1, i8*, i64 } %r, 2
  %5 = trunc i64 %4 to i32
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = xor i1 %8, true
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 false)
  br i1 %10, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %11, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %13 = bitcast [1 x i8*]* %arr.data to i8*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %13, i8** %14, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %15 = bitcast i8* %13 to i8**
  %16 = getelementptr inbounds i8*, i8** %15, i64 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), i8** %16, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %17 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %18 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %19 = load i8*, i8** %18, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %22 = bitcast i8* %21 to i8**
  %23 = getelementptr inbounds i8*, i8** %22, i64 0
  store i8* %19, i8** %23, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %24 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 2
  %26 = load i8*, i8** %25, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %27 = bitcast i8* %26 to i8**
  %28 = getelementptr inbounds i8*, i8** %27, i64 0
  %29 = load i8*, i8** %28, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %30 = bitcast i8* %29 to i64*
  %31 = load i64, i64* %30, align 8
  %32 = trunc i64 %31 to i32
  ret i32 %32
}

define internal noundef i32 @objectLiteral({ i1, i8*, i64 } %r) #2 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %o.addr = alloca %struct.Lit*, align 8
  %Lit.obj = alloca %struct.Lit, align 8
  %0 = extractvalue { i1, i8*, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i8*, i64 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %2, i8** %3, align 8
  %4 = extractvalue { i1, i8*, i64 } %r, 2
  %5 = trunc i64 %4 to i32
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = xor i1 %8, true
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 false)
  br i1 %10, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %12 = load i8*, i8** %11, align 8
  %13 = getelementptr inbounds %struct.Lit, %struct.Lit* %Lit.obj, i32 0, i32 0
  store i8* %12, i8** %13, align 8
  store %struct.Lit* %Lit.obj, %struct.Lit** %o.addr, align 8
  %14 = load %struct.Lit*, %struct.Lit** %o.addr, align 8
  %15 = getelementptr inbounds %struct.Lit, %struct.Lit* %14, i32 0, i32 0
  %16 = load i8*, i8** %15, align 8
  %17 = bitcast i8* %16 to i64*
  %18 = load i64, i64* %17, align 8
  %19 = trunc i64 %18 to i32
  ret i32 %19
}

define internal noundef i32 @fieldStore({ i1, i8*, i64 } %r) #2 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %o.addr = alloca %struct.Lit*, align 8
  %Lit.obj = alloca %struct.Lit, align 8
  %0 = extractvalue { i1, i8*, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i8*, i64 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %2, i8** %3, align 8
  %4 = extractvalue { i1, i8*, i64 } %r, 2
  %5 = trunc i64 %4 to i32
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = xor i1 %8, true
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 false)
  br i1 %10, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %11 = getelementptr inbounds %struct.Lit, %struct.Lit* %Lit.obj, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), i8** %11, align 8
  store %struct.Lit* %Lit.obj, %struct.Lit** %o.addr, align 8
  %12 = load %struct.Lit*, %struct.Lit** %o.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %14 = load i8*, i8** %13, align 8
  %15 = getelementptr inbounds %struct.Lit, %struct.Lit* %12, i32 0, i32 0
  store i8* %14, i8** %15, align 8
  %16 = load %struct.Lit*, %struct.Lit** %o.addr, align 8
  %17 = getelementptr inbounds %struct.Lit, %struct.Lit* %16, i32 0, i32 0
  %18 = load i8*, i8** %17, align 8
  %19 = bitcast i8* %18 to i64*
  %20 = load i64, i64* %19, align 8
  %21 = trunc i64 %20 to i32
  ret i32 %21
}

define internal noundef i32 @unnamedNew({ i1, i8*, i64 } %r) #0 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %Req.obj = alloca %struct.Req, align 8
  %0 = extractvalue { i1, i8*, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i8*, i64 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %2, i8** %3, align 8
  %4 = extractvalue { i1, i8*, i64 } %r, 2
  %5 = trunc i64 %4 to i32
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = xor i1 %8, true
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 false)
  br i1 %10, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %12 = load i8*, i8** %11, align 8
  call void @Req.constructor(%struct.Req* %Req.obj, i8* %12)
  %13 = getelementptr inbounds %struct.Req, %struct.Req* %Req.obj, i32 0, i32 0
  %14 = load i8*, i8** %13, align 8, !tbaa !4
  %15 = bitcast i8* %14 to i64*
  %16 = load i64, i64* %15, align 8
  %17 = trunc i64 %16 to i32
  ret i32 %17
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
  %31 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %26, i32 0, i32 0
  %32 = load i1, i1* %31, align 1
  %33 = insertvalue { i1, i8*, i64 } undef, i1 %32, 0
  %34 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %26, i32 0, i32 2
  %35 = load i32, i32* %34, align 4
  %36 = zext i32 %35 to i64
  %37 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %26, i32 0, i32 1
  %38 = load i8*, i8** %37, align 8
  %39 = insertvalue { i1, i8*, i64 } %33, i8* %38, 1
  %40 = insertvalue { i1, i8*, i64 } %39, i64 %36, 2
  %41 = call i32 @pushAt({ i1, i8*, i64 } %40)
  %42 = call i8* @nish_str_from_i32(i32 %41)
  %43 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.9 to i8*), i8* %42)
  call void @nish_print(i8* %43)
  %44 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %45 = load i8*, i8** %44, align 8
  %46 = icmp eq i8* %45, %19
  br i1 %46, label %pass.rewind, label %pass.free

pass.rewind:
  %47 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %21, i64* %47, align 8
  br label %pass.done

pass.free:
  %48 = ptrtoint i8* %19 to i64
  %49 = add i64 %48, %21
  call void @nish_arena_release(i64 %49)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %50 = load i32, i32* %i.addr, align 4
  %51 = add nsw i32 %50, 1
  store i32 %51, i32* %i.addr, align 4
  br label %for.cond

for.end:
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %52 = load i32, i32* %i.addr.1, align 4
  %53 = icmp slt i32 %52, 3
  br i1 %53, label %for.body.1, label %for.end.1

for.body.1:
  %54 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %55 = load i8*, i8** %54, align 8
  %56 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %57 = load i64, i64* %56, align 8
  %58 = load i8*, i8** %path.addr, align 8
  %59 = call i32 @nish_read_file(i8* %58, i8** %read.out.1)
  %60 = load i8*, i8** %read.out.1, align 8
  %61 = call i8* @nish_alloc_struct(i64 24)
  %62 = bitcast i8* %61 to %struct.nish_result.str.i32*
  %63 = icmp eq i32 %59, 0
  %64 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %62, i32 0, i32 0
  store i1 %63, i1* %64, align 1
  %65 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %62, i32 0, i32 1
  store i8* %60, i8** %65, align 8
  %66 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %62, i32 0, i32 2
  store i32 %59, i32* %66, align 4
  %67 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %62, i32 0, i32 0
  %68 = load i1, i1* %67, align 1
  %69 = insertvalue { i1, i8*, i64 } undef, i1 %68, 0
  %70 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %62, i32 0, i32 2
  %71 = load i32, i32* %70, align 4
  %72 = zext i32 %71 to i64
  %73 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %62, i32 0, i32 1
  %74 = load i8*, i8** %73, align 8
  %75 = insertvalue { i1, i8*, i64 } %69, i8* %74, 1
  %76 = insertvalue { i1, i8*, i64 } %75, i64 %72, 2
  %77 = call i32 @pushConst({ i1, i8*, i64 } %76)
  %78 = call i8* @nish_str_from_i32(i32 %77)
  %79 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.10 to i8*), i8* %78)
  call void @nish_print(i8* %79)
  %80 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %81 = load i8*, i8** %80, align 8
  %82 = icmp eq i8* %81, %55
  br i1 %82, label %pass.rewind.1, label %pass.free.1

pass.rewind.1:
  %83 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %57, i64* %83, align 8
  br label %pass.done.1

pass.free.1:
  %84 = ptrtoint i8* %55 to i64
  %85 = add i64 %84, %57
  call void @nish_arena_release(i64 %85)
  br label %pass.done.1

pass.done.1:
  br label %for.inc.1

for.inc.1:
  %86 = load i32, i32* %i.addr.1, align 4
  %87 = add nsw i32 %86, 1
  store i32 %87, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  store i32 0, i32* %i.addr.2, align 4
  br label %for.cond.2

for.cond.2:
  %88 = load i32, i32* %i.addr.2, align 4
  %89 = icmp slt i32 %88, 3
  br i1 %89, label %for.body.2, label %for.end.2

for.body.2:
  %90 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %91 = load i8*, i8** %90, align 8
  %92 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %93 = load i64, i64* %92, align 8
  %94 = load i8*, i8** %path.addr, align 8
  %95 = call i32 @nish_read_file(i8* %94, i8** %read.out.2)
  %96 = load i8*, i8** %read.out.2, align 8
  %97 = call i8* @nish_alloc_struct(i64 24)
  %98 = bitcast i8* %97 to %struct.nish_result.str.i32*
  %99 = icmp eq i32 %95, 0
  %100 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %98, i32 0, i32 0
  store i1 %99, i1* %100, align 1
  %101 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %98, i32 0, i32 1
  store i8* %96, i8** %101, align 8
  %102 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %98, i32 0, i32 2
  store i32 %95, i32* %102, align 4
  %103 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %98, i32 0, i32 0
  %104 = load i1, i1* %103, align 1
  %105 = insertvalue { i1, i8*, i64 } undef, i1 %104, 0
  %106 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %98, i32 0, i32 2
  %107 = load i32, i32* %106, align 4
  %108 = zext i32 %107 to i64
  %109 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %98, i32 0, i32 1
  %110 = load i8*, i8** %109, align 8
  %111 = insertvalue { i1, i8*, i64 } %105, i8* %110, 1
  %112 = insertvalue { i1, i8*, i64 } %111, i64 %108, 2
  %113 = call i32 @pushForOf({ i1, i8*, i64 } %112)
  %114 = call i8* @nish_str_from_i32(i32 %113)
  %115 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.11 to i8*), i8* %114)
  call void @nish_print(i8* %115)
  %116 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %117 = load i8*, i8** %116, align 8
  %118 = icmp eq i8* %117, %91
  br i1 %118, label %pass.rewind.2, label %pass.free.2

pass.rewind.2:
  %119 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %93, i64* %119, align 8
  br label %pass.done.2

pass.free.2:
  %120 = ptrtoint i8* %91 to i64
  %121 = add i64 %120, %93
  call void @nish_arena_release(i64 %121)
  br label %pass.done.2

pass.done.2:
  br label %for.inc.2

for.inc.2:
  %122 = load i32, i32* %i.addr.2, align 4
  %123 = add nsw i32 %122, 1
  store i32 %123, i32* %i.addr.2, align 4
  br label %for.cond.2

for.end.2:
  store i32 0, i32* %i.addr.3, align 4
  br label %for.cond.3

for.cond.3:
  %124 = load i32, i32* %i.addr.3, align 4
  %125 = icmp slt i32 %124, 3
  br i1 %125, label %for.body.3, label %for.end.3

for.body.3:
  %126 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %127 = load i8*, i8** %126, align 8
  %128 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %129 = load i64, i64* %128, align 8
  %130 = load i8*, i8** %path.addr, align 8
  %131 = call i32 @nish_read_file(i8* %130, i8** %read.out.3)
  %132 = load i8*, i8** %read.out.3, align 8
  %133 = call i8* @nish_alloc_struct(i64 24)
  %134 = bitcast i8* %133 to %struct.nish_result.str.i32*
  %135 = icmp eq i32 %131, 0
  %136 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %134, i32 0, i32 0
  store i1 %135, i1* %136, align 1
  %137 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %134, i32 0, i32 1
  store i8* %132, i8** %137, align 8
  %138 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %134, i32 0, i32 2
  store i32 %131, i32* %138, align 4
  %139 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %134, i32 0, i32 0
  %140 = load i1, i1* %139, align 1
  %141 = insertvalue { i1, i8*, i64 } undef, i1 %140, 0
  %142 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %134, i32 0, i32 2
  %143 = load i32, i32* %142, align 4
  %144 = zext i32 %143 to i64
  %145 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %134, i32 0, i32 1
  %146 = load i8*, i8** %145, align 8
  %147 = insertvalue { i1, i8*, i64 } %141, i8* %146, 1
  %148 = insertvalue { i1, i8*, i64 } %147, i64 %144, 2
  %149 = call i32 @pushIndexOf({ i1, i8*, i64 } %148)
  %150 = call i8* @nish_str_from_i32(i32 %149)
  %151 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.12 to i8*), i8* %150)
  call void @nish_print(i8* %151)
  %152 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %153 = load i8*, i8** %152, align 8
  %154 = icmp eq i8* %153, %127
  br i1 %154, label %pass.rewind.3, label %pass.free.3

pass.rewind.3:
  %155 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %129, i64* %155, align 8
  br label %pass.done.3

pass.free.3:
  %156 = ptrtoint i8* %127 to i64
  %157 = add i64 %156, %129
  call void @nish_arena_release(i64 %157)
  br label %pass.done.3

pass.done.3:
  br label %for.inc.3

for.inc.3:
  %158 = load i32, i32* %i.addr.3, align 4
  %159 = add nsw i32 %158, 1
  store i32 %159, i32* %i.addr.3, align 4
  br label %for.cond.3

for.end.3:
  store i32 0, i32* %i.addr.4, align 4
  br label %for.cond.4

for.cond.4:
  %160 = load i32, i32* %i.addr.4, align 4
  %161 = icmp slt i32 %160, 3
  br i1 %161, label %for.body.4, label %for.end.4

for.body.4:
  %162 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %163 = load i8*, i8** %162, align 8
  %164 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %165 = load i64, i64* %164, align 8
  %166 = load i8*, i8** %path.addr, align 8
  %167 = call i32 @nish_read_file(i8* %166, i8** %read.out.4)
  %168 = load i8*, i8** %read.out.4, align 8
  %169 = call i8* @nish_alloc_struct(i64 24)
  %170 = bitcast i8* %169 to %struct.nish_result.str.i32*
  %171 = icmp eq i32 %167, 0
  %172 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %170, i32 0, i32 0
  store i1 %171, i1* %172, align 1
  %173 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %170, i32 0, i32 1
  store i8* %168, i8** %173, align 8
  %174 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %170, i32 0, i32 2
  store i32 %167, i32* %174, align 4
  %175 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %170, i32 0, i32 0
  %176 = load i1, i1* %175, align 1
  %177 = insertvalue { i1, i8*, i64 } undef, i1 %176, 0
  %178 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %170, i32 0, i32 2
  %179 = load i32, i32* %178, align 4
  %180 = zext i32 %179 to i64
  %181 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %170, i32 0, i32 1
  %182 = load i8*, i8** %181, align 8
  %183 = insertvalue { i1, i8*, i64 } %177, i8* %182, 1
  %184 = insertvalue { i1, i8*, i64 } %183, i64 %180, 2
  %185 = call i32 @pushIncludes({ i1, i8*, i64 } %184)
  %186 = call i8* @nish_str_from_i32(i32 %185)
  %187 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.13 to i8*), i8* %186)
  call void @nish_print(i8* %187)
  %188 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %189 = load i8*, i8** %188, align 8
  %190 = icmp eq i8* %189, %163
  br i1 %190, label %pass.rewind.4, label %pass.free.4

pass.rewind.4:
  %191 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %165, i64* %191, align 8
  br label %pass.done.4

pass.free.4:
  %192 = ptrtoint i8* %163 to i64
  %193 = add i64 %192, %165
  call void @nish_arena_release(i64 %193)
  br label %pass.done.4

pass.done.4:
  br label %for.inc.4

for.inc.4:
  %194 = load i32, i32* %i.addr.4, align 4
  %195 = add nsw i32 %194, 1
  store i32 %195, i32* %i.addr.4, align 4
  br label %for.cond.4

for.end.4:
  store i32 0, i32* %i.addr.5, align 4
  br label %for.cond.5

for.cond.5:
  %196 = load i32, i32* %i.addr.5, align 4
  %197 = icmp slt i32 %196, 3
  br i1 %197, label %for.body.5, label %for.end.5

for.body.5:
  %198 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %199 = load i8*, i8** %198, align 8
  %200 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %201 = load i64, i64* %200, align 8
  %202 = load i8*, i8** %path.addr, align 8
  %203 = call i32 @nish_read_file(i8* %202, i8** %read.out.5)
  %204 = load i8*, i8** %read.out.5, align 8
  %205 = call i8* @nish_alloc_struct(i64 24)
  %206 = bitcast i8* %205 to %struct.nish_result.str.i32*
  %207 = icmp eq i32 %203, 0
  %208 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %206, i32 0, i32 0
  store i1 %207, i1* %208, align 1
  %209 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %206, i32 0, i32 1
  store i8* %204, i8** %209, align 8
  %210 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %206, i32 0, i32 2
  store i32 %203, i32* %210, align 4
  %211 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %206, i32 0, i32 0
  %212 = load i1, i1* %211, align 1
  %213 = insertvalue { i1, i8*, i64 } undef, i1 %212, 0
  %214 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %206, i32 0, i32 2
  %215 = load i32, i32* %214, align 4
  %216 = zext i32 %215 to i64
  %217 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %206, i32 0, i32 1
  %218 = load i8*, i8** %217, align 8
  %219 = insertvalue { i1, i8*, i64 } %213, i8* %218, 1
  %220 = insertvalue { i1, i8*, i64 } %219, i64 %216, 2
  %221 = call i32 @pushJoin({ i1, i8*, i64 } %220)
  %222 = call i8* @nish_str_from_i32(i32 %221)
  %223 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.14 to i8*), i8* %222)
  call void @nish_print(i8* %223)
  %224 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %225 = load i8*, i8** %224, align 8
  %226 = icmp eq i8* %225, %199
  br i1 %226, label %pass.rewind.5, label %pass.free.5

pass.rewind.5:
  %227 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %201, i64* %227, align 8
  br label %pass.done.5

pass.free.5:
  %228 = ptrtoint i8* %199 to i64
  %229 = add i64 %228, %201
  call void @nish_arena_release(i64 %229)
  br label %pass.done.5

pass.done.5:
  br label %for.inc.5

for.inc.5:
  %230 = load i32, i32* %i.addr.5, align 4
  %231 = add nsw i32 %230, 1
  store i32 %231, i32* %i.addr.5, align 4
  br label %for.cond.5

for.end.5:
  store i32 0, i32* %i.addr.6, align 4
  br label %for.cond.6

for.cond.6:
  %232 = load i32, i32* %i.addr.6, align 4
  %233 = icmp slt i32 %232, 3
  br i1 %233, label %for.body.6, label %for.end.6

for.body.6:
  %234 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %235 = load i8*, i8** %234, align 8
  %236 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %237 = load i64, i64* %236, align 8
  %238 = load i8*, i8** %path.addr, align 8
  %239 = call i32 @nish_read_file(i8* %238, i8** %read.out.6)
  %240 = load i8*, i8** %read.out.6, align 8
  %241 = call i8* @nish_alloc_struct(i64 24)
  %242 = bitcast i8* %241 to %struct.nish_result.str.i32*
  %243 = icmp eq i32 %239, 0
  %244 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %242, i32 0, i32 0
  store i1 %243, i1* %244, align 1
  %245 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %242, i32 0, i32 1
  store i8* %240, i8** %245, align 8
  %246 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %242, i32 0, i32 2
  store i32 %239, i32* %246, align 4
  %247 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %242, i32 0, i32 0
  %248 = load i1, i1* %247, align 1
  %249 = insertvalue { i1, i8*, i64 } undef, i1 %248, 0
  %250 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %242, i32 0, i32 2
  %251 = load i32, i32* %250, align 4
  %252 = zext i32 %251 to i64
  %253 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %242, i32 0, i32 1
  %254 = load i8*, i8** %253, align 8
  %255 = insertvalue { i1, i8*, i64 } %249, i8* %254, 1
  %256 = insertvalue { i1, i8*, i64 } %255, i64 %252, 2
  %257 = call i32 @pushPop({ i1, i8*, i64 } %256)
  %258 = call i8* @nish_str_from_i32(i32 %257)
  %259 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.15 to i8*), i8* %258)
  call void @nish_print(i8* %259)
  %260 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %261 = load i8*, i8** %260, align 8
  %262 = icmp eq i8* %261, %235
  br i1 %262, label %pass.rewind.6, label %pass.free.6

pass.rewind.6:
  %263 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %237, i64* %263, align 8
  br label %pass.done.6

pass.free.6:
  %264 = ptrtoint i8* %235 to i64
  %265 = add i64 %264, %237
  call void @nish_arena_release(i64 %265)
  br label %pass.done.6

pass.done.6:
  br label %for.inc.6

for.inc.6:
  %266 = load i32, i32* %i.addr.6, align 4
  %267 = add nsw i32 %266, 1
  store i32 %267, i32* %i.addr.6, align 4
  br label %for.cond.6

for.end.6:
  store i32 0, i32* %i.addr.7, align 4
  br label %for.cond.7

for.cond.7:
  %268 = load i32, i32* %i.addr.7, align 4
  %269 = icmp slt i32 %268, 3
  br i1 %269, label %for.body.7, label %for.end.7

for.body.7:
  %270 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %271 = load i8*, i8** %270, align 8
  %272 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %273 = load i64, i64* %272, align 8
  %274 = load i8*, i8** %path.addr, align 8
  %275 = call i32 @nish_read_file(i8* %274, i8** %read.out.7)
  %276 = load i8*, i8** %read.out.7, align 8
  %277 = call i8* @nish_alloc_struct(i64 24)
  %278 = bitcast i8* %277 to %struct.nish_result.str.i32*
  %279 = icmp eq i32 %275, 0
  %280 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %278, i32 0, i32 0
  store i1 %279, i1* %280, align 1
  %281 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %278, i32 0, i32 1
  store i8* %276, i8** %281, align 8
  %282 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %278, i32 0, i32 2
  store i32 %275, i32* %282, align 4
  %283 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %278, i32 0, i32 0
  %284 = load i1, i1* %283, align 1
  %285 = insertvalue { i1, i8*, i64 } undef, i1 %284, 0
  %286 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %278, i32 0, i32 2
  %287 = load i32, i32* %286, align 4
  %288 = zext i32 %287 to i64
  %289 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %278, i32 0, i32 1
  %290 = load i8*, i8** %289, align 8
  %291 = insertvalue { i1, i8*, i64 } %285, i8* %290, 1
  %292 = insertvalue { i1, i8*, i64 } %291, i64 %288, 2
  %293 = call i32 @pushSlice({ i1, i8*, i64 } %292)
  %294 = call i8* @nish_str_from_i32(i32 %293)
  %295 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.16 to i8*), i8* %294)
  call void @nish_print(i8* %295)
  %296 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %297 = load i8*, i8** %296, align 8
  %298 = icmp eq i8* %297, %271
  br i1 %298, label %pass.rewind.7, label %pass.free.7

pass.rewind.7:
  %299 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %273, i64* %299, align 8
  br label %pass.done.7

pass.free.7:
  %300 = ptrtoint i8* %271 to i64
  %301 = add i64 %300, %273
  call void @nish_arena_release(i64 %301)
  br label %pass.done.7

pass.done.7:
  br label %for.inc.7

for.inc.7:
  %302 = load i32, i32* %i.addr.7, align 4
  %303 = add nsw i32 %302, 1
  store i32 %303, i32* %i.addr.7, align 4
  br label %for.cond.7

for.end.7:
  store i32 0, i32* %i.addr.8, align 4
  br label %for.cond.8

for.cond.8:
  %304 = load i32, i32* %i.addr.8, align 4
  %305 = icmp slt i32 %304, 3
  br i1 %305, label %for.body.8, label %for.end.8

for.body.8:
  %306 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %307 = load i8*, i8** %306, align 8
  %308 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %309 = load i64, i64* %308, align 8
  %310 = load i8*, i8** %path.addr, align 8
  %311 = call i32 @nish_read_file(i8* %310, i8** %read.out.8)
  %312 = load i8*, i8** %read.out.8, align 8
  %313 = call i8* @nish_alloc_struct(i64 24)
  %314 = bitcast i8* %313 to %struct.nish_result.str.i32*
  %315 = icmp eq i32 %311, 0
  %316 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %314, i32 0, i32 0
  store i1 %315, i1* %316, align 1
  %317 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %314, i32 0, i32 1
  store i8* %312, i8** %317, align 8
  %318 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %314, i32 0, i32 2
  store i32 %311, i32* %318, align 4
  %319 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %314, i32 0, i32 0
  %320 = load i1, i1* %319, align 1
  %321 = insertvalue { i1, i8*, i64 } undef, i1 %320, 0
  %322 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %314, i32 0, i32 2
  %323 = load i32, i32* %322, align 4
  %324 = zext i32 %323 to i64
  %325 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %314, i32 0, i32 1
  %326 = load i8*, i8** %325, align 8
  %327 = insertvalue { i1, i8*, i64 } %321, i8* %326, 1
  %328 = insertvalue { i1, i8*, i64 } %327, i64 %324, 2
  %329 = call i32 @arrayLiteral({ i1, i8*, i64 } %328)
  %330 = call i8* @nish_str_from_i32(i32 %329)
  %331 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.17 to i8*), i8* %330)
  call void @nish_print(i8* %331)
  %332 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %333 = load i8*, i8** %332, align 8
  %334 = icmp eq i8* %333, %307
  br i1 %334, label %pass.rewind.8, label %pass.free.8

pass.rewind.8:
  %335 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %309, i64* %335, align 8
  br label %pass.done.8

pass.free.8:
  %336 = ptrtoint i8* %307 to i64
  %337 = add i64 %336, %309
  call void @nish_arena_release(i64 %337)
  br label %pass.done.8

pass.done.8:
  br label %for.inc.8

for.inc.8:
  %338 = load i32, i32* %i.addr.8, align 4
  %339 = add nsw i32 %338, 1
  store i32 %339, i32* %i.addr.8, align 4
  br label %for.cond.8

for.end.8:
  store i32 0, i32* %i.addr.9, align 4
  br label %for.cond.9

for.cond.9:
  %340 = load i32, i32* %i.addr.9, align 4
  %341 = icmp slt i32 %340, 3
  br i1 %341, label %for.body.9, label %for.end.9

for.body.9:
  %342 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %343 = load i8*, i8** %342, align 8
  %344 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %345 = load i64, i64* %344, align 8
  %346 = load i8*, i8** %path.addr, align 8
  %347 = call i32 @nish_read_file(i8* %346, i8** %read.out.9)
  %348 = load i8*, i8** %read.out.9, align 8
  %349 = call i8* @nish_alloc_struct(i64 24)
  %350 = bitcast i8* %349 to %struct.nish_result.str.i32*
  %351 = icmp eq i32 %347, 0
  %352 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %350, i32 0, i32 0
  store i1 %351, i1* %352, align 1
  %353 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %350, i32 0, i32 1
  store i8* %348, i8** %353, align 8
  %354 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %350, i32 0, i32 2
  store i32 %347, i32* %354, align 4
  %355 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %350, i32 0, i32 0
  %356 = load i1, i1* %355, align 1
  %357 = insertvalue { i1, i8*, i64 } undef, i1 %356, 0
  %358 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %350, i32 0, i32 2
  %359 = load i32, i32* %358, align 4
  %360 = zext i32 %359 to i64
  %361 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %350, i32 0, i32 1
  %362 = load i8*, i8** %361, align 8
  %363 = insertvalue { i1, i8*, i64 } %357, i8* %362, 1
  %364 = insertvalue { i1, i8*, i64 } %363, i64 %360, 2
  %365 = call i32 @elementStore({ i1, i8*, i64 } %364)
  %366 = call i8* @nish_str_from_i32(i32 %365)
  %367 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.18 to i8*), i8* %366)
  call void @nish_print(i8* %367)
  %368 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %369 = load i8*, i8** %368, align 8
  %370 = icmp eq i8* %369, %343
  br i1 %370, label %pass.rewind.9, label %pass.free.9

pass.rewind.9:
  %371 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %345, i64* %371, align 8
  br label %pass.done.9

pass.free.9:
  %372 = ptrtoint i8* %343 to i64
  %373 = add i64 %372, %345
  call void @nish_arena_release(i64 %373)
  br label %pass.done.9

pass.done.9:
  br label %for.inc.9

for.inc.9:
  %374 = load i32, i32* %i.addr.9, align 4
  %375 = add nsw i32 %374, 1
  store i32 %375, i32* %i.addr.9, align 4
  br label %for.cond.9

for.end.9:
  store i32 0, i32* %i.addr.10, align 4
  br label %for.cond.10

for.cond.10:
  %376 = load i32, i32* %i.addr.10, align 4
  %377 = icmp slt i32 %376, 3
  br i1 %377, label %for.body.10, label %for.end.10

for.body.10:
  %378 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %379 = load i8*, i8** %378, align 8
  %380 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %381 = load i64, i64* %380, align 8
  %382 = load i8*, i8** %path.addr, align 8
  %383 = call i32 @nish_read_file(i8* %382, i8** %read.out.10)
  %384 = load i8*, i8** %read.out.10, align 8
  %385 = call i8* @nish_alloc_struct(i64 24)
  %386 = bitcast i8* %385 to %struct.nish_result.str.i32*
  %387 = icmp eq i32 %383, 0
  %388 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %386, i32 0, i32 0
  store i1 %387, i1* %388, align 1
  %389 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %386, i32 0, i32 1
  store i8* %384, i8** %389, align 8
  %390 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %386, i32 0, i32 2
  store i32 %383, i32* %390, align 4
  %391 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %386, i32 0, i32 0
  %392 = load i1, i1* %391, align 1
  %393 = insertvalue { i1, i8*, i64 } undef, i1 %392, 0
  %394 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %386, i32 0, i32 2
  %395 = load i32, i32* %394, align 4
  %396 = zext i32 %395 to i64
  %397 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %386, i32 0, i32 1
  %398 = load i8*, i8** %397, align 8
  %399 = insertvalue { i1, i8*, i64 } %393, i8* %398, 1
  %400 = insertvalue { i1, i8*, i64 } %399, i64 %396, 2
  %401 = call i32 @objectLiteral({ i1, i8*, i64 } %400)
  %402 = call i8* @nish_str_from_i32(i32 %401)
  %403 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.19 to i8*), i8* %402)
  call void @nish_print(i8* %403)
  %404 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %405 = load i8*, i8** %404, align 8
  %406 = icmp eq i8* %405, %379
  br i1 %406, label %pass.rewind.10, label %pass.free.10

pass.rewind.10:
  %407 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %381, i64* %407, align 8
  br label %pass.done.10

pass.free.10:
  %408 = ptrtoint i8* %379 to i64
  %409 = add i64 %408, %381
  call void @nish_arena_release(i64 %409)
  br label %pass.done.10

pass.done.10:
  br label %for.inc.10

for.inc.10:
  %410 = load i32, i32* %i.addr.10, align 4
  %411 = add nsw i32 %410, 1
  store i32 %411, i32* %i.addr.10, align 4
  br label %for.cond.10

for.end.10:
  store i32 0, i32* %i.addr.11, align 4
  br label %for.cond.11

for.cond.11:
  %412 = load i32, i32* %i.addr.11, align 4
  %413 = icmp slt i32 %412, 3
  br i1 %413, label %for.body.11, label %for.end.11

for.body.11:
  %414 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %415 = load i8*, i8** %414, align 8
  %416 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %417 = load i64, i64* %416, align 8
  %418 = load i8*, i8** %path.addr, align 8
  %419 = call i32 @nish_read_file(i8* %418, i8** %read.out.11)
  %420 = load i8*, i8** %read.out.11, align 8
  %421 = call i8* @nish_alloc_struct(i64 24)
  %422 = bitcast i8* %421 to %struct.nish_result.str.i32*
  %423 = icmp eq i32 %419, 0
  %424 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %422, i32 0, i32 0
  store i1 %423, i1* %424, align 1
  %425 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %422, i32 0, i32 1
  store i8* %420, i8** %425, align 8
  %426 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %422, i32 0, i32 2
  store i32 %419, i32* %426, align 4
  %427 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %422, i32 0, i32 0
  %428 = load i1, i1* %427, align 1
  %429 = insertvalue { i1, i8*, i64 } undef, i1 %428, 0
  %430 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %422, i32 0, i32 2
  %431 = load i32, i32* %430, align 4
  %432 = zext i32 %431 to i64
  %433 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %422, i32 0, i32 1
  %434 = load i8*, i8** %433, align 8
  %435 = insertvalue { i1, i8*, i64 } %429, i8* %434, 1
  %436 = insertvalue { i1, i8*, i64 } %435, i64 %432, 2
  %437 = call i32 @fieldStore({ i1, i8*, i64 } %436)
  %438 = call i8* @nish_str_from_i32(i32 %437)
  %439 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.20 to i8*), i8* %438)
  call void @nish_print(i8* %439)
  %440 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %441 = load i8*, i8** %440, align 8
  %442 = icmp eq i8* %441, %415
  br i1 %442, label %pass.rewind.11, label %pass.free.11

pass.rewind.11:
  %443 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %417, i64* %443, align 8
  br label %pass.done.11

pass.free.11:
  %444 = ptrtoint i8* %415 to i64
  %445 = add i64 %444, %417
  call void @nish_arena_release(i64 %445)
  br label %pass.done.11

pass.done.11:
  br label %for.inc.11

for.inc.11:
  %446 = load i32, i32* %i.addr.11, align 4
  %447 = add nsw i32 %446, 1
  store i32 %447, i32* %i.addr.11, align 4
  br label %for.cond.11

for.end.11:
  store i32 0, i32* %i.addr.12, align 4
  br label %for.cond.12

for.cond.12:
  %448 = load i32, i32* %i.addr.12, align 4
  %449 = icmp slt i32 %448, 3
  br i1 %449, label %for.body.12, label %for.end.12

for.body.12:
  %450 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %451 = load i8*, i8** %450, align 8
  %452 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %453 = load i64, i64* %452, align 8
  %454 = load i8*, i8** %path.addr, align 8
  %455 = call i32 @nish_read_file(i8* %454, i8** %read.out.12)
  %456 = load i8*, i8** %read.out.12, align 8
  %457 = call i8* @nish_alloc_struct(i64 24)
  %458 = bitcast i8* %457 to %struct.nish_result.str.i32*
  %459 = icmp eq i32 %455, 0
  %460 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %458, i32 0, i32 0
  store i1 %459, i1* %460, align 1
  %461 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %458, i32 0, i32 1
  store i8* %456, i8** %461, align 8
  %462 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %458, i32 0, i32 2
  store i32 %455, i32* %462, align 4
  %463 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %458, i32 0, i32 0
  %464 = load i1, i1* %463, align 1
  %465 = insertvalue { i1, i8*, i64 } undef, i1 %464, 0
  %466 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %458, i32 0, i32 2
  %467 = load i32, i32* %466, align 4
  %468 = zext i32 %467 to i64
  %469 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %458, i32 0, i32 1
  %470 = load i8*, i8** %469, align 8
  %471 = insertvalue { i1, i8*, i64 } %465, i8* %470, 1
  %472 = insertvalue { i1, i8*, i64 } %471, i64 %468, 2
  %473 = call i32 @unnamedNew({ i1, i8*, i64 } %472)
  %474 = call i8* @nish_str_from_i32(i32 %473)
  %475 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.21 to i8*), i8* %474)
  call void @nish_print(i8* %475)
  %476 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %477 = load i8*, i8** %476, align 8
  %478 = icmp eq i8* %477, %451
  br i1 %478, label %pass.rewind.12, label %pass.free.12

pass.rewind.12:
  %479 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %453, i64* %479, align 8
  br label %pass.done.12

pass.free.12:
  %480 = ptrtoint i8* %451 to i64
  %481 = add i64 %480, %453
  call void @nish_arena_release(i64 %481)
  br label %pass.done.12

pass.done.12:
  br label %for.inc.12

for.inc.12:
  %482 = load i32, i32* %i.addr.12, align 4
  %483 = add nsw i32 %482, 1
  store i32 %483, i32* %i.addr.12, align 4
  br label %for.cond.12

for.end.12:
  %484 = load i8*, i8** %path.addr, align 8
  %485 = call i32 @olderPayload(i8* %484)
  %486 = call i8* @nish_str_from_i32(i32 %485)
  %487 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.22 to i8*), i8* %486)
  call void @nish_print(i8* %487)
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
