%struct.Req = type { i8* }
%struct.Kept = type { i8* }
%struct.Lit = type { i8* }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"the pad of pass \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"build/hx1.txt\00" }, align 8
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
@.str.15 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"joinOnly \00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"pushPop \00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"pushSlice \00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"arrayLiteral \00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"elementStore \00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"objectLiteral \00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"fieldStore \00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"unnamedNew \00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"olderPayload \00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"slice out of range: [\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c") of length \00" }, align 8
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

define internal void @Kept.constructor(%struct.Kept* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Kept, %struct.Kept* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %0, align 8, !tbaa !6
  ret void
}

define internal noundef i32 @pushAt(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #1 {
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
  %4 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !6
  %6 = bitcast i8* %5 to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %8

if.end:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %9, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %10, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %11, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %12 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %14 = load i8*, i8** %13, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  %16 = load i64, i64* %15, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 1
  %18 = load i64, i64* %17, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %19 = icmp eq i64 %16, %18
  br i1 %19, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %12, i64 8)
  br label %push.store

push.store:
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %22 = bitcast i8* %21 to i8**
  %23 = getelementptr inbounds i8*, i8** %22, i64 %16
  store i8* %14, i8** %23, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %24 = add i64 %16, 1
  store i64 %24, i64* %15, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %25 = trunc i64 %24 to i32
  %26 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 0
  %28 = load i64, i64* %27, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %29 = icmp ult i64 0, %28
  br i1 %29, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %28)
  unreachable

bounds.ok:
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %32 = bitcast i8* %31 to i8**
  %33 = getelementptr inbounds i8*, i8** %32, i64 0
  %34 = load i8*, i8** %33, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %35 = bitcast i8* %34 to i64*
  %36 = load i64, i64* %35, align 8
  %37 = trunc i64 %36 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %37
}

define internal noundef i32 @pushConst(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #1 {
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
  %4 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !6
  %6 = bitcast i8* %5 to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %8

if.end:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %9, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %10, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %11, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %12 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %14 = load i8*, i8** %13, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  %16 = load i64, i64* %15, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 1
  %18 = load i64, i64* %17, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %19 = icmp eq i64 %16, %18
  br i1 %19, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %12, i64 8)
  br label %push.store

push.store:
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %22 = bitcast i8* %21 to i8**
  %23 = getelementptr inbounds i8*, i8** %22, i64 %16
  store i8* %14, i8** %23, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %24 = add i64 %16, 1
  store i64 %24, i64* %15, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %25 = trunc i64 %24 to i32
  %26 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 0
  %28 = load i64, i64* %27, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %29 = icmp ult i64 0, %28
  br i1 %29, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %28)
  unreachable

bounds.ok:
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %32 = bitcast i8* %31 to i8**
  %33 = getelementptr inbounds i8*, i8** %32, i64 0
  %34 = load i8*, i8** %33, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  store i8* %34, i8** %s.addr, align 8
  %35 = load i8*, i8** %s.addr, align 8
  %36 = bitcast i8* %35 to i64*
  %37 = load i64, i64* %36, align 8
  %38 = trunc i64 %37 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %38
}

define internal noundef i32 @pushForOf(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #1 {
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
  %4 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !6
  %6 = bitcast i8* %5 to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %8

if.end:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %9, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %10, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %11, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %12 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %14 = load i8*, i8** %13, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  %16 = load i64, i64* %15, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 1
  %18 = load i64, i64* %17, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %19 = icmp eq i64 %16, %18
  br i1 %19, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %12, i64 8)
  br label %push.store

push.store:
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %22 = bitcast i8* %21 to i8**
  %23 = getelementptr inbounds i8*, i8** %22, i64 %16
  store i8* %14, i8** %23, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %24 = add i64 %16, 1
  store i64 %24, i64* %15, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %25 = trunc i64 %24 to i32
  store i32 0, i32* %n.addr, align 4
  %26 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %27 = load i64, i64* %forof.idx, align 8
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 0
  %29 = load i64, i64* %28, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %30 = icmp ult i64 %27, %29
  br i1 %30, label %forof.body, label %forof.end

forof.body:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %33 = bitcast i8* %32 to i8**
  %34 = getelementptr inbounds i8*, i8** %33, i64 %27
  %35 = load i8*, i8** %34, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  store i8* %35, i8** %s.addr, align 8
  %36 = load i32, i32* %n.addr, align 4
  %37 = load i8*, i8** %s.addr, align 8
  %38 = bitcast i8* %37 to i64*
  %39 = load i64, i64* %38, align 8
  %40 = trunc i64 %39 to i32
  %41 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %36, i32 %40)
  %42 = extractvalue { i32, i1 } %41, 0
  %43 = extractvalue { i32, i1 } %41, 1
  br i1 %43, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %42, i32* %n.addr, align 4
  br label %forof.inc

forof.inc:
  %44 = load i64, i64* %forof.idx, align 8
  %45 = add i64 %44, 1
  store i64 %45, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %46 = load i32, i32* %n.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %46

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @pushIndexOf(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #0 {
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
  %4 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !6
  %6 = bitcast i8* %5 to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %8

if.end:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %9, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %10, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %11, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %12 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %14 = load i8*, i8** %13, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  %16 = load i64, i64* %15, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 1
  %18 = load i64, i64* %17, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %19 = icmp eq i64 %16, %18
  br i1 %19, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %12, i64 8)
  br label %push.store

push.store:
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %22 = bitcast i8* %21 to i8**
  %23 = getelementptr inbounds i8*, i8** %22, i64 %16
  store i8* %14, i8** %23, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %24 = add i64 %16, 1
  store i64 %24, i64* %15, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %25 = trunc i64 %24 to i32
  %26 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 0
  %28 = load i64, i64* %27, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %29 = load i64, i64* %idx.at, align 8
  %30 = icmp ult i64 %29, %28
  br i1 %30, label %idx.test, label %idx.miss

idx.test:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %33 = bitcast i8* %32 to i8**
  %34 = getelementptr inbounds i8*, i8** %33, i64 %29
  %35 = load i8*, i8** %34, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %36 = call zeroext i1 @nish_str_eq(i8* %35, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  br i1 %36, label %idx.found, label %idx.next

idx.next:
  %37 = add i64 %29, 1
  store i64 %37, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %38 = phi i64 [ %29, %idx.test ], [ -1, %idx.miss ]
  %39 = trunc i64 %38 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %39
}

define internal noundef i32 @pushIncludes(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #0 {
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
  %4 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !6
  %6 = bitcast i8* %5 to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %8

if.end:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %9, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %10, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %11, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %12 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %14 = load i8*, i8** %13, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  %16 = load i64, i64* %15, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 1
  %18 = load i64, i64* %17, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %19 = icmp eq i64 %16, %18
  br i1 %19, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %12, i64 8)
  br label %push.store

push.store:
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %22 = bitcast i8* %21 to i8**
  %23 = getelementptr inbounds i8*, i8** %22, i64 %16
  store i8* %14, i8** %23, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %24 = add i64 %16, 1
  store i64 %24, i64* %15, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %25 = trunc i64 %24 to i32
  %26 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 0
  %28 = load i64, i64* %27, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %29 = load i64, i64* %idx.at, align 8
  %30 = icmp ult i64 %29, %28
  br i1 %30, label %idx.test, label %idx.miss

idx.test:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %33 = bitcast i8* %32 to i8**
  %34 = getelementptr inbounds i8*, i8** %33, i64 %29
  %35 = load i8*, i8** %34, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %36 = call zeroext i1 @nish_str_eq(i8* %35, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  br i1 %36, label %idx.found, label %idx.next

idx.next:
  %37 = add i64 %29, 1
  store i64 %37, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %38 = phi i1 [ true, %idx.test ], [ false, %idx.miss ]
  br i1 %38, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %39 = phi i32 [ 1, %cond.true ], [ 2, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %39
}

define internal noundef i32 @pushJoin(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #1 {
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
  %4 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !6
  %6 = bitcast i8* %5 to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %8

if.end:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %9, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %10, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %11, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %12 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %14 = load i8*, i8** %13, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  %16 = load i64, i64* %15, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 1
  %18 = load i64, i64* %17, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %19 = icmp eq i64 %16, %18
  br i1 %19, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %12, i64 8)
  br label %push.store

push.store:
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %22 = bitcast i8* %21 to i8**
  %23 = getelementptr inbounds i8*, i8** %22, i64 %16
  store i8* %14, i8** %23, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %24 = add i64 %16, 1
  store i64 %24, i64* %15, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %25 = trunc i64 %24 to i32
  %26 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 0
  %28 = load i64, i64* %27, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %29 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*) to i64*
  %30 = load i64, i64* %29, align 8
  %31 = sub i64 %28, 1
  %32 = mul i64 %30, %31
  %33 = icmp eq i64 %28, 0
  %34 = select i1 %33, i64 0, i64 %32
  store i64 %34, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %35 = load i64, i64* %join.at, align 8
  %36 = icmp ult i64 %35, %28
  br i1 %36, label %join.sum.body, label %join.copy

join.sum.body:
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  %38 = load i8*, i8** %37, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %39 = bitcast i8* %38 to i8**
  %40 = getelementptr inbounds i8*, i8** %39, i64 %35
  %41 = load i8*, i8** %40, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %42 = load i64, i64* %join.total, align 8
  %43 = bitcast i8* %41 to i64*
  %44 = load i64, i64* %43, align 8
  %45 = add i64 %42, %44
  store i64 %45, i64* %join.total, align 8
  %46 = add i64 %35, 1
  store i64 %46, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %47 = load i64, i64* %join.total, align 8
  %48 = icmp ugt i64 %47, 2147483647
  %49 = add i64 %47, 9
  %50 = select i1 %48, i64 4611686018427387904, i64 %49
  %51 = call i8* @nish_alloc_struct(i64 %50)
  %52 = bitcast i8* %51 to i64*
  store i64 %47, i64* %52, align 8
  %53 = getelementptr inbounds i8, i8* %51, i64 8
  store i8* %53, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %54 = load i64, i64* %join.at, align 8
  %55 = icmp ult i64 %54, %28
  br i1 %55, label %join.part, label %join.end

join.part:
  %56 = load i8*, i8** %join.p, align 8
  %57 = icmp eq i64 %54, 0
  %58 = select i1 %57, i64 0, i64 %30
  %59 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %56, i8* %59, i64 %58, i1 false)
  %60 = getelementptr inbounds i8, i8* %56, i64 %58
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  %62 = load i8*, i8** %61, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %63 = bitcast i8* %62 to i8**
  %64 = getelementptr inbounds i8*, i8** %63, i64 %54
  %65 = load i8*, i8** %64, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %66 = bitcast i8* %65 to i64*
  %67 = load i64, i64* %66, align 8
  %68 = getelementptr inbounds i8, i8* %65, i64 8
  %69 = icmp eq i64 %67, 1
  br i1 %69, label %join.byte, label %join.bulk

join.byte:
  %70 = load i8, i8* %68, align 1
  store i8 %70, i8* %60, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %60, i8* %68, i64 %67, i1 false)
  br label %join.next

join.next:
  %71 = getelementptr inbounds i8, i8* %60, i64 %67
  store i8* %71, i8** %join.p, align 8
  %72 = add i64 %54, 1
  store i64 %72, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %73 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %73, align 1
  %74 = bitcast i8* %51 to i64*
  %75 = load i64, i64* %74, align 8
  %76 = trunc i64 %75 to i32
  %77 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %77, i64 0, i32 0
  %79 = load i64, i64* %78, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %80 = icmp ult i64 0, %79
  br i1 %80, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %79)
  unreachable

bounds.ok:
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %77, i64 0, i32 2
  %82 = load i8*, i8** %81, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %83 = bitcast i8* %82 to i8**
  %84 = getelementptr inbounds i8*, i8** %83, i64 0
  %85 = load i8*, i8** %84, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %86 = bitcast i8* %85 to i64*
  %87 = load i64, i64* %86, align 8
  %88 = trunc i64 %87 to i32
  %89 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %76, i32 %88)
  %90 = extractvalue { i32, i1 } %89, 0
  %91 = extractvalue { i32, i1 } %89, 1
  br i1 %91, label %ovf.fail, label %ovf.ok

ovf.ok:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %90

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @joinOnly(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #0 {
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
  %4 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !6
  %6 = bitcast i8* %5 to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %8

if.end:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %9, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %10, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %11, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %12 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %14 = load i8*, i8** %13, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  %16 = load i64, i64* %15, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 1
  %18 = load i64, i64* %17, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %19 = icmp eq i64 %16, %18
  br i1 %19, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %12, i64 8)
  br label %push.store

push.store:
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %22 = bitcast i8* %21 to i8**
  %23 = getelementptr inbounds i8*, i8** %22, i64 %16
  store i8* %14, i8** %23, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %24 = add i64 %16, 1
  store i64 %24, i64* %15, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %25 = trunc i64 %24 to i32
  %26 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 0
  %28 = load i64, i64* %27, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %29 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*) to i64*
  %30 = load i64, i64* %29, align 8
  %31 = sub i64 %28, 1
  %32 = mul i64 %30, %31
  %33 = icmp eq i64 %28, 0
  %34 = select i1 %33, i64 0, i64 %32
  store i64 %34, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %35 = load i64, i64* %join.at, align 8
  %36 = icmp ult i64 %35, %28
  br i1 %36, label %join.sum.body, label %join.copy

join.sum.body:
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  %38 = load i8*, i8** %37, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %39 = bitcast i8* %38 to i8**
  %40 = getelementptr inbounds i8*, i8** %39, i64 %35
  %41 = load i8*, i8** %40, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %42 = load i64, i64* %join.total, align 8
  %43 = bitcast i8* %41 to i64*
  %44 = load i64, i64* %43, align 8
  %45 = add i64 %42, %44
  store i64 %45, i64* %join.total, align 8
  %46 = add i64 %35, 1
  store i64 %46, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %47 = load i64, i64* %join.total, align 8
  %48 = icmp ugt i64 %47, 2147483647
  %49 = add i64 %47, 9
  %50 = select i1 %48, i64 4611686018427387904, i64 %49
  %51 = call i8* @nish_alloc_struct(i64 %50)
  %52 = bitcast i8* %51 to i64*
  store i64 %47, i64* %52, align 8
  %53 = getelementptr inbounds i8, i8* %51, i64 8
  store i8* %53, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %54 = load i64, i64* %join.at, align 8
  %55 = icmp ult i64 %54, %28
  br i1 %55, label %join.part, label %join.end

join.part:
  %56 = load i8*, i8** %join.p, align 8
  %57 = icmp eq i64 %54, 0
  %58 = select i1 %57, i64 0, i64 %30
  %59 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %56, i8* %59, i64 %58, i1 false)
  %60 = getelementptr inbounds i8, i8* %56, i64 %58
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  %62 = load i8*, i8** %61, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %63 = bitcast i8* %62 to i8**
  %64 = getelementptr inbounds i8*, i8** %63, i64 %54
  %65 = load i8*, i8** %64, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %66 = bitcast i8* %65 to i64*
  %67 = load i64, i64* %66, align 8
  %68 = getelementptr inbounds i8, i8* %65, i64 8
  %69 = icmp eq i64 %67, 1
  br i1 %69, label %join.byte, label %join.bulk

join.byte:
  %70 = load i8, i8* %68, align 1
  store i8 %70, i8* %60, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %60, i8* %68, i64 %67, i1 false)
  br label %join.next

join.next:
  %71 = getelementptr inbounds i8, i8* %60, i64 %67
  store i8* %71, i8** %join.p, align 8
  %72 = add i64 %54, 1
  store i64 %72, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %73 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %73, align 1
  %74 = bitcast i8* %51 to i64*
  %75 = load i64, i64* %74, align 8
  %76 = trunc i64 %75 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %76
}

define internal noundef i32 @pushPop(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #1 {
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
  %4 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !6
  %6 = bitcast i8* %5 to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %8

if.end:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %9, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %10, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %11, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %12 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %14 = load i8*, i8** %13, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  %16 = load i64, i64* %15, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 1
  %18 = load i64, i64* %17, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %19 = icmp eq i64 %16, %18
  br i1 %19, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %12, i64 8)
  br label %push.store

push.store:
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %22 = bitcast i8* %21 to i8**
  %23 = getelementptr inbounds i8*, i8** %22, i64 %16
  store i8* %14, i8** %23, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %24 = add i64 %16, 1
  store i64 %24, i64* %15, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %25 = trunc i64 %24 to i32
  %26 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 0
  %28 = load i64, i64* %27, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %29 = icmp eq i64 %28, 0
  br i1 %29, label %pop.empty, label %pop.ok

pop.empty:
  call void @nish_panic_index(i64 0, i64 0)
  unreachable

pop.ok:
  %30 = sub i64 %28, 1
  store i64 %30, i64* %27, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %33 = bitcast i8* %32 to i8**
  %34 = getelementptr inbounds i8*, i8** %33, i64 %30
  %35 = load i8*, i8** %34, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  store i8* %35, i8** %s.addr, align 8
  %36 = load i8*, i8** %s.addr, align 8
  %37 = bitcast i8* %36 to i64*
  %38 = load i64, i64* %37, align 8
  %39 = trunc i64 %38 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %39
}

define internal noundef i32 @pushSlice(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #1 {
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
  %4 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !6
  %6 = bitcast i8* %5 to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %8

if.end:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %9, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %10, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %11, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %12 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %14 = load i8*, i8** %13, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  %16 = load i64, i64* %15, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 1
  %18 = load i64, i64* %17, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %19 = icmp eq i64 %16, %18
  br i1 %19, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %12, i64 8)
  br label %push.store

push.store:
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %22 = bitcast i8* %21 to i8**
  %23 = getelementptr inbounds i8*, i8** %22, i64 %16
  store i8* %14, i8** %23, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %24 = add i64 %16, 1
  store i64 %24, i64* %15, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %25 = trunc i64 %24 to i32
  %26 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %27 = call %struct.nish_array* @nish.sliceFrom$str(%struct.nish_array* %26, i32 0)
  store %struct.nish_array* %27, %struct.nish_array** %b.addr, align 8
  %28 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %30 = load i64, i64* %29, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %31 = icmp ult i64 0, %30
  br i1 %31, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %30)
  unreachable

bounds.ok:
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %34 = bitcast i8* %33 to i8**
  %35 = getelementptr inbounds i8*, i8** %34, i64 0
  %36 = load i8*, i8** %35, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %37 = bitcast i8* %36 to i64*
  %38 = load i64, i64* %37, align 8
  %39 = trunc i64 %38 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %39
}

define internal noundef i32 @arrayLiteral(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #2 {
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
  %4 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !6
  %6 = bitcast i8* %5 to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  ret i32 %8

if.end:
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %10 = load i8*, i8** %9, align 8
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %11, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %12, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %13 = bitcast [1 x i8*]* %arr.data to i8*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %13, i8** %14, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %15 = bitcast i8* %13 to i8**
  %16 = getelementptr inbounds i8*, i8** %15, i64 0
  store i8* %10, i8** %16, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %17 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %20 = bitcast i8* %19 to i8**
  %21 = getelementptr inbounds i8*, i8** %20, i64 0
  %22 = load i8*, i8** %21, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %23 = bitcast i8* %22 to i64*
  %24 = load i64, i64* %23, align 8
  %25 = trunc i64 %24 to i32
  ret i32 %25
}

define internal noundef i32 @elementStore(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #0 {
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
  %4 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !6
  %6 = bitcast i8* %5 to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  ret i32 %8

if.end:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %9, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %10, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %11 = bitcast [1 x i8*]* %arr.data to i8*
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %11, i8** %12, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %13 = bitcast i8* %11 to i8**
  %14 = getelementptr inbounds i8*, i8** %13, i64 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %14, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %15 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %16 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %17 = load i8*, i8** %16, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %20 = bitcast i8* %19 to i8**
  %21 = getelementptr inbounds i8*, i8** %20, i64 0
  store i8* %17, i8** %21, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %22 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %25 = bitcast i8* %24 to i8**
  %26 = getelementptr inbounds i8*, i8** %25, i64 0
  %27 = load i8*, i8** %26, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %28 = bitcast i8* %27 to i64*
  %29 = load i64, i64* %28, align 8
  %30 = trunc i64 %29 to i32
  ret i32 %30
}

define internal noundef i32 @objectLiteral(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #2 {
entry:
  %o.addr = alloca %struct.Lit*, align 8
  %Lit.obj = alloca %struct.Lit, align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !6
  %6 = bitcast i8* %5 to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  ret i32 %8

if.end:
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %10 = load i8*, i8** %9, align 8
  %11 = getelementptr inbounds %struct.Lit, %struct.Lit* %Lit.obj, i32 0, i32 0
  store i8* %10, i8** %11, align 8
  store %struct.Lit* %Lit.obj, %struct.Lit** %o.addr, align 8
  %12 = load %struct.Lit*, %struct.Lit** %o.addr, align 8
  %13 = getelementptr inbounds %struct.Lit, %struct.Lit* %12, i32 0, i32 0
  %14 = load i8*, i8** %13, align 8
  %15 = bitcast i8* %14 to i64*
  %16 = load i64, i64* %15, align 8
  %17 = trunc i64 %16 to i32
  ret i32 %17
}

define internal noundef i32 @fieldStore(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #2 {
entry:
  %o.addr = alloca %struct.Lit*, align 8
  %Lit.obj = alloca %struct.Lit, align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !6
  %6 = bitcast i8* %5 to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  ret i32 %8

if.end:
  %9 = getelementptr inbounds %struct.Lit, %struct.Lit* %Lit.obj, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %9, align 8
  store %struct.Lit* %Lit.obj, %struct.Lit** %o.addr, align 8
  %10 = load %struct.Lit*, %struct.Lit** %o.addr, align 8
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %12 = load i8*, i8** %11, align 8
  %13 = getelementptr inbounds %struct.Lit, %struct.Lit* %10, i32 0, i32 0
  store i8* %12, i8** %13, align 8
  %14 = load %struct.Lit*, %struct.Lit** %o.addr, align 8
  %15 = getelementptr inbounds %struct.Lit, %struct.Lit* %14, i32 0, i32 0
  %16 = load i8*, i8** %15, align 8
  %17 = bitcast i8* %16 to i64*
  %18 = load i64, i64* %17, align 8
  %19 = trunc i64 %18 to i32
  ret i32 %19
}

define internal noundef i32 @unnamedNew(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %Req.obj = alloca %struct.Req, align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !6
  %6 = bitcast i8* %5 to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  ret i32 %8

if.end:
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %10 = load i8*, i8** %9, align 8
  call void @Req.constructor(%struct.Req* %Req.obj, i8* %10)
  %11 = getelementptr inbounds %struct.Req, %struct.Req* %Req.obj, i32 0, i32 0
  %12 = load i8*, i8** %11, align 8, !tbaa !4
  %13 = bitcast i8* %12 to i64*
  %14 = load i64, i64* %13, align 8
  %15 = trunc i64 %14 to i32
  ret i32 %15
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
  store i64 1, i64* %8, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %9, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %10 = bitcast [1 x i8*]* %arr.data to i8*
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %10, i8** %11, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %12 = bitcast i8* %10 to i8**
  %13 = getelementptr inbounds i8*, i8** %12, i64 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %13, align 8, !alias.scope !11, !noalias !10, !tbaa !19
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
  %21 = load i64, i64* %20, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !10, !noalias !11, !tbaa !17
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
  store i8* %35, i8** %38, align 8, !alias.scope !11, !noalias !10, !tbaa !19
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
  %58 = load i64, i64* %57, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %59 = icmp ult i64 0, %58
  br i1 %59, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 0, i64 %58)
  unreachable

bounds.ok.1:
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 2
  %61 = load i8*, i8** %60, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %62 = bitcast i8* %61 to i8**
  %63 = getelementptr inbounds i8*, i8** %62, i64 0
  %64 = load i8*, i8** %63, align 8, !alias.scope !11, !noalias !10, !tbaa !19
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
  %k.addr = alloca %struct.Kept*, align 8
  %Kept.obj = alloca %struct.Kept, align 8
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
  %i.addr.13 = alloca i32, align 4
  %read.out.13 = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [14 x i8] }* @.str.4 to i8*), i8** %path.addr, align 8
  call void @Kept.constructor(%struct.Kept* %Kept.obj)
  store %struct.Kept* %Kept.obj, %struct.Kept** %k.addr, align 8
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
  %31 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %32 = call i32 @pushAt(%struct.nish_result.str.i32* %26, %struct.Kept* %31)
  %33 = call i8* @nish_str_from_i32(i32 %32)
  %34 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.9 to i8*), i8* %33)
  call void @nish_print(i8* %34)
  %35 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %36 = load i8*, i8** %35, align 8
  %37 = icmp eq i8* %36, %19
  br i1 %37, label %pass.rewind, label %pass.free

pass.rewind:
  %38 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %21, i64* %38, align 8
  br label %pass.done

pass.free:
  %39 = ptrtoint i8* %19 to i64
  %40 = add i64 %39, %21
  call void @nish_arena_release(i64 %40)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %41 = load i32, i32* %i.addr, align 4
  %42 = add nsw i32 %41, 1
  store i32 %42, i32* %i.addr, align 4
  br label %for.cond

for.end:
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %43 = load i32, i32* %i.addr.1, align 4
  %44 = icmp slt i32 %43, 3
  br i1 %44, label %for.body.1, label %for.end.1

for.body.1:
  %45 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %46 = load i8*, i8** %45, align 8
  %47 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %48 = load i64, i64* %47, align 8
  %49 = load i8*, i8** %path.addr, align 8
  %50 = call i32 @nish_read_file(i8* %49, i8** %read.out.1)
  %51 = load i8*, i8** %read.out.1, align 8
  %52 = call i8* @nish_alloc_struct(i64 24)
  %53 = bitcast i8* %52 to %struct.nish_result.str.i32*
  %54 = icmp eq i32 %50, 0
  %55 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %53, i32 0, i32 0
  store i1 %54, i1* %55, align 1
  %56 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %53, i32 0, i32 1
  store i8* %51, i8** %56, align 8
  %57 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %53, i32 0, i32 2
  store i32 %50, i32* %57, align 4
  %58 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %59 = call i32 @pushConst(%struct.nish_result.str.i32* %53, %struct.Kept* %58)
  %60 = call i8* @nish_str_from_i32(i32 %59)
  %61 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.10 to i8*), i8* %60)
  call void @nish_print(i8* %61)
  %62 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %63 = load i8*, i8** %62, align 8
  %64 = icmp eq i8* %63, %46
  br i1 %64, label %pass.rewind.1, label %pass.free.1

pass.rewind.1:
  %65 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %48, i64* %65, align 8
  br label %pass.done.1

pass.free.1:
  %66 = ptrtoint i8* %46 to i64
  %67 = add i64 %66, %48
  call void @nish_arena_release(i64 %67)
  br label %pass.done.1

pass.done.1:
  br label %for.inc.1

for.inc.1:
  %68 = load i32, i32* %i.addr.1, align 4
  %69 = add nsw i32 %68, 1
  store i32 %69, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  store i32 0, i32* %i.addr.2, align 4
  br label %for.cond.2

for.cond.2:
  %70 = load i32, i32* %i.addr.2, align 4
  %71 = icmp slt i32 %70, 3
  br i1 %71, label %for.body.2, label %for.end.2

for.body.2:
  %72 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %73 = load i8*, i8** %72, align 8
  %74 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %75 = load i64, i64* %74, align 8
  %76 = load i8*, i8** %path.addr, align 8
  %77 = call i32 @nish_read_file(i8* %76, i8** %read.out.2)
  %78 = load i8*, i8** %read.out.2, align 8
  %79 = call i8* @nish_alloc_struct(i64 24)
  %80 = bitcast i8* %79 to %struct.nish_result.str.i32*
  %81 = icmp eq i32 %77, 0
  %82 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %80, i32 0, i32 0
  store i1 %81, i1* %82, align 1
  %83 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %80, i32 0, i32 1
  store i8* %78, i8** %83, align 8
  %84 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %80, i32 0, i32 2
  store i32 %77, i32* %84, align 4
  %85 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %86 = call i32 @pushForOf(%struct.nish_result.str.i32* %80, %struct.Kept* %85)
  %87 = call i8* @nish_str_from_i32(i32 %86)
  %88 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.11 to i8*), i8* %87)
  call void @nish_print(i8* %88)
  %89 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %90 = load i8*, i8** %89, align 8
  %91 = icmp eq i8* %90, %73
  br i1 %91, label %pass.rewind.2, label %pass.free.2

pass.rewind.2:
  %92 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %75, i64* %92, align 8
  br label %pass.done.2

pass.free.2:
  %93 = ptrtoint i8* %73 to i64
  %94 = add i64 %93, %75
  call void @nish_arena_release(i64 %94)
  br label %pass.done.2

pass.done.2:
  br label %for.inc.2

for.inc.2:
  %95 = load i32, i32* %i.addr.2, align 4
  %96 = add nsw i32 %95, 1
  store i32 %96, i32* %i.addr.2, align 4
  br label %for.cond.2

for.end.2:
  store i32 0, i32* %i.addr.3, align 4
  br label %for.cond.3

for.cond.3:
  %97 = load i32, i32* %i.addr.3, align 4
  %98 = icmp slt i32 %97, 3
  br i1 %98, label %for.body.3, label %for.end.3

for.body.3:
  %99 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %100 = load i8*, i8** %99, align 8
  %101 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %102 = load i64, i64* %101, align 8
  %103 = load i8*, i8** %path.addr, align 8
  %104 = call i32 @nish_read_file(i8* %103, i8** %read.out.3)
  %105 = load i8*, i8** %read.out.3, align 8
  %106 = call i8* @nish_alloc_struct(i64 24)
  %107 = bitcast i8* %106 to %struct.nish_result.str.i32*
  %108 = icmp eq i32 %104, 0
  %109 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %107, i32 0, i32 0
  store i1 %108, i1* %109, align 1
  %110 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %107, i32 0, i32 1
  store i8* %105, i8** %110, align 8
  %111 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %107, i32 0, i32 2
  store i32 %104, i32* %111, align 4
  %112 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %113 = call i32 @pushIndexOf(%struct.nish_result.str.i32* %107, %struct.Kept* %112)
  %114 = call i8* @nish_str_from_i32(i32 %113)
  %115 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.12 to i8*), i8* %114)
  call void @nish_print(i8* %115)
  %116 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %117 = load i8*, i8** %116, align 8
  %118 = icmp eq i8* %117, %100
  br i1 %118, label %pass.rewind.3, label %pass.free.3

pass.rewind.3:
  %119 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %102, i64* %119, align 8
  br label %pass.done.3

pass.free.3:
  %120 = ptrtoint i8* %100 to i64
  %121 = add i64 %120, %102
  call void @nish_arena_release(i64 %121)
  br label %pass.done.3

pass.done.3:
  br label %for.inc.3

for.inc.3:
  %122 = load i32, i32* %i.addr.3, align 4
  %123 = add nsw i32 %122, 1
  store i32 %123, i32* %i.addr.3, align 4
  br label %for.cond.3

for.end.3:
  store i32 0, i32* %i.addr.4, align 4
  br label %for.cond.4

for.cond.4:
  %124 = load i32, i32* %i.addr.4, align 4
  %125 = icmp slt i32 %124, 3
  br i1 %125, label %for.body.4, label %for.end.4

for.body.4:
  %126 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %127 = load i8*, i8** %126, align 8
  %128 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %129 = load i64, i64* %128, align 8
  %130 = load i8*, i8** %path.addr, align 8
  %131 = call i32 @nish_read_file(i8* %130, i8** %read.out.4)
  %132 = load i8*, i8** %read.out.4, align 8
  %133 = call i8* @nish_alloc_struct(i64 24)
  %134 = bitcast i8* %133 to %struct.nish_result.str.i32*
  %135 = icmp eq i32 %131, 0
  %136 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %134, i32 0, i32 0
  store i1 %135, i1* %136, align 1
  %137 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %134, i32 0, i32 1
  store i8* %132, i8** %137, align 8
  %138 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %134, i32 0, i32 2
  store i32 %131, i32* %138, align 4
  %139 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %140 = call i32 @pushIncludes(%struct.nish_result.str.i32* %134, %struct.Kept* %139)
  %141 = call i8* @nish_str_from_i32(i32 %140)
  %142 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.13 to i8*), i8* %141)
  call void @nish_print(i8* %142)
  %143 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %144 = load i8*, i8** %143, align 8
  %145 = icmp eq i8* %144, %127
  br i1 %145, label %pass.rewind.4, label %pass.free.4

pass.rewind.4:
  %146 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %129, i64* %146, align 8
  br label %pass.done.4

pass.free.4:
  %147 = ptrtoint i8* %127 to i64
  %148 = add i64 %147, %129
  call void @nish_arena_release(i64 %148)
  br label %pass.done.4

pass.done.4:
  br label %for.inc.4

for.inc.4:
  %149 = load i32, i32* %i.addr.4, align 4
  %150 = add nsw i32 %149, 1
  store i32 %150, i32* %i.addr.4, align 4
  br label %for.cond.4

for.end.4:
  store i32 0, i32* %i.addr.5, align 4
  br label %for.cond.5

for.cond.5:
  %151 = load i32, i32* %i.addr.5, align 4
  %152 = icmp slt i32 %151, 3
  br i1 %152, label %for.body.5, label %for.end.5

for.body.5:
  %153 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %154 = load i8*, i8** %153, align 8
  %155 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %156 = load i64, i64* %155, align 8
  %157 = load i8*, i8** %path.addr, align 8
  %158 = call i32 @nish_read_file(i8* %157, i8** %read.out.5)
  %159 = load i8*, i8** %read.out.5, align 8
  %160 = call i8* @nish_alloc_struct(i64 24)
  %161 = bitcast i8* %160 to %struct.nish_result.str.i32*
  %162 = icmp eq i32 %158, 0
  %163 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %161, i32 0, i32 0
  store i1 %162, i1* %163, align 1
  %164 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %161, i32 0, i32 1
  store i8* %159, i8** %164, align 8
  %165 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %161, i32 0, i32 2
  store i32 %158, i32* %165, align 4
  %166 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %167 = call i32 @pushJoin(%struct.nish_result.str.i32* %161, %struct.Kept* %166)
  %168 = call i8* @nish_str_from_i32(i32 %167)
  %169 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.14 to i8*), i8* %168)
  call void @nish_print(i8* %169)
  %170 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %171 = load i8*, i8** %170, align 8
  %172 = icmp eq i8* %171, %154
  br i1 %172, label %pass.rewind.5, label %pass.free.5

pass.rewind.5:
  %173 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %156, i64* %173, align 8
  br label %pass.done.5

pass.free.5:
  %174 = ptrtoint i8* %154 to i64
  %175 = add i64 %174, %156
  call void @nish_arena_release(i64 %175)
  br label %pass.done.5

pass.done.5:
  br label %for.inc.5

for.inc.5:
  %176 = load i32, i32* %i.addr.5, align 4
  %177 = add nsw i32 %176, 1
  store i32 %177, i32* %i.addr.5, align 4
  br label %for.cond.5

for.end.5:
  store i32 0, i32* %i.addr.6, align 4
  br label %for.cond.6

for.cond.6:
  %178 = load i32, i32* %i.addr.6, align 4
  %179 = icmp slt i32 %178, 3
  br i1 %179, label %for.body.6, label %for.end.6

for.body.6:
  %180 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %181 = load i8*, i8** %180, align 8
  %182 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %183 = load i64, i64* %182, align 8
  %184 = load i8*, i8** %path.addr, align 8
  %185 = call i32 @nish_read_file(i8* %184, i8** %read.out.6)
  %186 = load i8*, i8** %read.out.6, align 8
  %187 = call i8* @nish_alloc_struct(i64 24)
  %188 = bitcast i8* %187 to %struct.nish_result.str.i32*
  %189 = icmp eq i32 %185, 0
  %190 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %188, i32 0, i32 0
  store i1 %189, i1* %190, align 1
  %191 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %188, i32 0, i32 1
  store i8* %186, i8** %191, align 8
  %192 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %188, i32 0, i32 2
  store i32 %185, i32* %192, align 4
  %193 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %194 = call i32 @joinOnly(%struct.nish_result.str.i32* %188, %struct.Kept* %193)
  %195 = call i8* @nish_str_from_i32(i32 %194)
  %196 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.15 to i8*), i8* %195)
  call void @nish_print(i8* %196)
  %197 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %198 = load i8*, i8** %197, align 8
  %199 = icmp eq i8* %198, %181
  br i1 %199, label %pass.rewind.6, label %pass.free.6

pass.rewind.6:
  %200 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %183, i64* %200, align 8
  br label %pass.done.6

pass.free.6:
  %201 = ptrtoint i8* %181 to i64
  %202 = add i64 %201, %183
  call void @nish_arena_release(i64 %202)
  br label %pass.done.6

pass.done.6:
  br label %for.inc.6

for.inc.6:
  %203 = load i32, i32* %i.addr.6, align 4
  %204 = add nsw i32 %203, 1
  store i32 %204, i32* %i.addr.6, align 4
  br label %for.cond.6

for.end.6:
  store i32 0, i32* %i.addr.7, align 4
  br label %for.cond.7

for.cond.7:
  %205 = load i32, i32* %i.addr.7, align 4
  %206 = icmp slt i32 %205, 3
  br i1 %206, label %for.body.7, label %for.end.7

for.body.7:
  %207 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %208 = load i8*, i8** %207, align 8
  %209 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %210 = load i64, i64* %209, align 8
  %211 = load i8*, i8** %path.addr, align 8
  %212 = call i32 @nish_read_file(i8* %211, i8** %read.out.7)
  %213 = load i8*, i8** %read.out.7, align 8
  %214 = call i8* @nish_alloc_struct(i64 24)
  %215 = bitcast i8* %214 to %struct.nish_result.str.i32*
  %216 = icmp eq i32 %212, 0
  %217 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %215, i32 0, i32 0
  store i1 %216, i1* %217, align 1
  %218 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %215, i32 0, i32 1
  store i8* %213, i8** %218, align 8
  %219 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %215, i32 0, i32 2
  store i32 %212, i32* %219, align 4
  %220 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %221 = call i32 @pushPop(%struct.nish_result.str.i32* %215, %struct.Kept* %220)
  %222 = call i8* @nish_str_from_i32(i32 %221)
  %223 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.16 to i8*), i8* %222)
  call void @nish_print(i8* %223)
  %224 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %225 = load i8*, i8** %224, align 8
  %226 = icmp eq i8* %225, %208
  br i1 %226, label %pass.rewind.7, label %pass.free.7

pass.rewind.7:
  %227 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %210, i64* %227, align 8
  br label %pass.done.7

pass.free.7:
  %228 = ptrtoint i8* %208 to i64
  %229 = add i64 %228, %210
  call void @nish_arena_release(i64 %229)
  br label %pass.done.7

pass.done.7:
  br label %for.inc.7

for.inc.7:
  %230 = load i32, i32* %i.addr.7, align 4
  %231 = add nsw i32 %230, 1
  store i32 %231, i32* %i.addr.7, align 4
  br label %for.cond.7

for.end.7:
  store i32 0, i32* %i.addr.8, align 4
  br label %for.cond.8

for.cond.8:
  %232 = load i32, i32* %i.addr.8, align 4
  %233 = icmp slt i32 %232, 3
  br i1 %233, label %for.body.8, label %for.end.8

for.body.8:
  %234 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %235 = load i8*, i8** %234, align 8
  %236 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %237 = load i64, i64* %236, align 8
  %238 = load i8*, i8** %path.addr, align 8
  %239 = call i32 @nish_read_file(i8* %238, i8** %read.out.8)
  %240 = load i8*, i8** %read.out.8, align 8
  %241 = call i8* @nish_alloc_struct(i64 24)
  %242 = bitcast i8* %241 to %struct.nish_result.str.i32*
  %243 = icmp eq i32 %239, 0
  %244 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %242, i32 0, i32 0
  store i1 %243, i1* %244, align 1
  %245 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %242, i32 0, i32 1
  store i8* %240, i8** %245, align 8
  %246 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %242, i32 0, i32 2
  store i32 %239, i32* %246, align 4
  %247 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %248 = call i32 @pushSlice(%struct.nish_result.str.i32* %242, %struct.Kept* %247)
  %249 = call i8* @nish_str_from_i32(i32 %248)
  %250 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.17 to i8*), i8* %249)
  call void @nish_print(i8* %250)
  %251 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %252 = load i8*, i8** %251, align 8
  %253 = icmp eq i8* %252, %235
  br i1 %253, label %pass.rewind.8, label %pass.free.8

pass.rewind.8:
  %254 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %237, i64* %254, align 8
  br label %pass.done.8

pass.free.8:
  %255 = ptrtoint i8* %235 to i64
  %256 = add i64 %255, %237
  call void @nish_arena_release(i64 %256)
  br label %pass.done.8

pass.done.8:
  br label %for.inc.8

for.inc.8:
  %257 = load i32, i32* %i.addr.8, align 4
  %258 = add nsw i32 %257, 1
  store i32 %258, i32* %i.addr.8, align 4
  br label %for.cond.8

for.end.8:
  store i32 0, i32* %i.addr.9, align 4
  br label %for.cond.9

for.cond.9:
  %259 = load i32, i32* %i.addr.9, align 4
  %260 = icmp slt i32 %259, 3
  br i1 %260, label %for.body.9, label %for.end.9

for.body.9:
  %261 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %262 = load i8*, i8** %261, align 8
  %263 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %264 = load i64, i64* %263, align 8
  %265 = load i8*, i8** %path.addr, align 8
  %266 = call i32 @nish_read_file(i8* %265, i8** %read.out.9)
  %267 = load i8*, i8** %read.out.9, align 8
  %268 = call i8* @nish_alloc_struct(i64 24)
  %269 = bitcast i8* %268 to %struct.nish_result.str.i32*
  %270 = icmp eq i32 %266, 0
  %271 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %269, i32 0, i32 0
  store i1 %270, i1* %271, align 1
  %272 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %269, i32 0, i32 1
  store i8* %267, i8** %272, align 8
  %273 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %269, i32 0, i32 2
  store i32 %266, i32* %273, align 4
  %274 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %275 = call i32 @arrayLiteral(%struct.nish_result.str.i32* %269, %struct.Kept* %274)
  %276 = call i8* @nish_str_from_i32(i32 %275)
  %277 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.18 to i8*), i8* %276)
  call void @nish_print(i8* %277)
  %278 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %279 = load i8*, i8** %278, align 8
  %280 = icmp eq i8* %279, %262
  br i1 %280, label %pass.rewind.9, label %pass.free.9

pass.rewind.9:
  %281 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %264, i64* %281, align 8
  br label %pass.done.9

pass.free.9:
  %282 = ptrtoint i8* %262 to i64
  %283 = add i64 %282, %264
  call void @nish_arena_release(i64 %283)
  br label %pass.done.9

pass.done.9:
  br label %for.inc.9

for.inc.9:
  %284 = load i32, i32* %i.addr.9, align 4
  %285 = add nsw i32 %284, 1
  store i32 %285, i32* %i.addr.9, align 4
  br label %for.cond.9

for.end.9:
  store i32 0, i32* %i.addr.10, align 4
  br label %for.cond.10

for.cond.10:
  %286 = load i32, i32* %i.addr.10, align 4
  %287 = icmp slt i32 %286, 3
  br i1 %287, label %for.body.10, label %for.end.10

for.body.10:
  %288 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %289 = load i8*, i8** %288, align 8
  %290 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %291 = load i64, i64* %290, align 8
  %292 = load i8*, i8** %path.addr, align 8
  %293 = call i32 @nish_read_file(i8* %292, i8** %read.out.10)
  %294 = load i8*, i8** %read.out.10, align 8
  %295 = call i8* @nish_alloc_struct(i64 24)
  %296 = bitcast i8* %295 to %struct.nish_result.str.i32*
  %297 = icmp eq i32 %293, 0
  %298 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %296, i32 0, i32 0
  store i1 %297, i1* %298, align 1
  %299 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %296, i32 0, i32 1
  store i8* %294, i8** %299, align 8
  %300 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %296, i32 0, i32 2
  store i32 %293, i32* %300, align 4
  %301 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %302 = call i32 @elementStore(%struct.nish_result.str.i32* %296, %struct.Kept* %301)
  %303 = call i8* @nish_str_from_i32(i32 %302)
  %304 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.19 to i8*), i8* %303)
  call void @nish_print(i8* %304)
  %305 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %306 = load i8*, i8** %305, align 8
  %307 = icmp eq i8* %306, %289
  br i1 %307, label %pass.rewind.10, label %pass.free.10

pass.rewind.10:
  %308 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %291, i64* %308, align 8
  br label %pass.done.10

pass.free.10:
  %309 = ptrtoint i8* %289 to i64
  %310 = add i64 %309, %291
  call void @nish_arena_release(i64 %310)
  br label %pass.done.10

pass.done.10:
  br label %for.inc.10

for.inc.10:
  %311 = load i32, i32* %i.addr.10, align 4
  %312 = add nsw i32 %311, 1
  store i32 %312, i32* %i.addr.10, align 4
  br label %for.cond.10

for.end.10:
  store i32 0, i32* %i.addr.11, align 4
  br label %for.cond.11

for.cond.11:
  %313 = load i32, i32* %i.addr.11, align 4
  %314 = icmp slt i32 %313, 3
  br i1 %314, label %for.body.11, label %for.end.11

for.body.11:
  %315 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %316 = load i8*, i8** %315, align 8
  %317 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %318 = load i64, i64* %317, align 8
  %319 = load i8*, i8** %path.addr, align 8
  %320 = call i32 @nish_read_file(i8* %319, i8** %read.out.11)
  %321 = load i8*, i8** %read.out.11, align 8
  %322 = call i8* @nish_alloc_struct(i64 24)
  %323 = bitcast i8* %322 to %struct.nish_result.str.i32*
  %324 = icmp eq i32 %320, 0
  %325 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %323, i32 0, i32 0
  store i1 %324, i1* %325, align 1
  %326 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %323, i32 0, i32 1
  store i8* %321, i8** %326, align 8
  %327 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %323, i32 0, i32 2
  store i32 %320, i32* %327, align 4
  %328 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %329 = call i32 @objectLiteral(%struct.nish_result.str.i32* %323, %struct.Kept* %328)
  %330 = call i8* @nish_str_from_i32(i32 %329)
  %331 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.20 to i8*), i8* %330)
  call void @nish_print(i8* %331)
  %332 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %333 = load i8*, i8** %332, align 8
  %334 = icmp eq i8* %333, %316
  br i1 %334, label %pass.rewind.11, label %pass.free.11

pass.rewind.11:
  %335 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %318, i64* %335, align 8
  br label %pass.done.11

pass.free.11:
  %336 = ptrtoint i8* %316 to i64
  %337 = add i64 %336, %318
  call void @nish_arena_release(i64 %337)
  br label %pass.done.11

pass.done.11:
  br label %for.inc.11

for.inc.11:
  %338 = load i32, i32* %i.addr.11, align 4
  %339 = add nsw i32 %338, 1
  store i32 %339, i32* %i.addr.11, align 4
  br label %for.cond.11

for.end.11:
  store i32 0, i32* %i.addr.12, align 4
  br label %for.cond.12

for.cond.12:
  %340 = load i32, i32* %i.addr.12, align 4
  %341 = icmp slt i32 %340, 3
  br i1 %341, label %for.body.12, label %for.end.12

for.body.12:
  %342 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %343 = load i8*, i8** %342, align 8
  %344 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %345 = load i64, i64* %344, align 8
  %346 = load i8*, i8** %path.addr, align 8
  %347 = call i32 @nish_read_file(i8* %346, i8** %read.out.12)
  %348 = load i8*, i8** %read.out.12, align 8
  %349 = call i8* @nish_alloc_struct(i64 24)
  %350 = bitcast i8* %349 to %struct.nish_result.str.i32*
  %351 = icmp eq i32 %347, 0
  %352 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %350, i32 0, i32 0
  store i1 %351, i1* %352, align 1
  %353 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %350, i32 0, i32 1
  store i8* %348, i8** %353, align 8
  %354 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %350, i32 0, i32 2
  store i32 %347, i32* %354, align 4
  %355 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %356 = call i32 @fieldStore(%struct.nish_result.str.i32* %350, %struct.Kept* %355)
  %357 = call i8* @nish_str_from_i32(i32 %356)
  %358 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.21 to i8*), i8* %357)
  call void @nish_print(i8* %358)
  %359 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %360 = load i8*, i8** %359, align 8
  %361 = icmp eq i8* %360, %343
  br i1 %361, label %pass.rewind.12, label %pass.free.12

pass.rewind.12:
  %362 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %345, i64* %362, align 8
  br label %pass.done.12

pass.free.12:
  %363 = ptrtoint i8* %343 to i64
  %364 = add i64 %363, %345
  call void @nish_arena_release(i64 %364)
  br label %pass.done.12

pass.done.12:
  br label %for.inc.12

for.inc.12:
  %365 = load i32, i32* %i.addr.12, align 4
  %366 = add nsw i32 %365, 1
  store i32 %366, i32* %i.addr.12, align 4
  br label %for.cond.12

for.end.12:
  store i32 0, i32* %i.addr.13, align 4
  br label %for.cond.13

for.cond.13:
  %367 = load i32, i32* %i.addr.13, align 4
  %368 = icmp slt i32 %367, 3
  br i1 %368, label %for.body.13, label %for.end.13

for.body.13:
  %369 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %370 = load i8*, i8** %369, align 8
  %371 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %372 = load i64, i64* %371, align 8
  %373 = load i8*, i8** %path.addr, align 8
  %374 = call i32 @nish_read_file(i8* %373, i8** %read.out.13)
  %375 = load i8*, i8** %read.out.13, align 8
  %376 = call i8* @nish_alloc_struct(i64 24)
  %377 = bitcast i8* %376 to %struct.nish_result.str.i32*
  %378 = icmp eq i32 %374, 0
  %379 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %377, i32 0, i32 0
  store i1 %378, i1* %379, align 1
  %380 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %377, i32 0, i32 1
  store i8* %375, i8** %380, align 8
  %381 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %377, i32 0, i32 2
  store i32 %374, i32* %381, align 4
  %382 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %383 = call i32 @unnamedNew(%struct.nish_result.str.i32* %377, %struct.Kept* %382)
  %384 = call i8* @nish_str_from_i32(i32 %383)
  %385 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.22 to i8*), i8* %384)
  call void @nish_print(i8* %385)
  %386 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %387 = load i8*, i8** %386, align 8
  %388 = icmp eq i8* %387, %370
  br i1 %388, label %pass.rewind.13, label %pass.free.13

pass.rewind.13:
  %389 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %372, i64* %389, align 8
  br label %pass.done.13

pass.free.13:
  %390 = ptrtoint i8* %370 to i64
  %391 = add i64 %390, %372
  call void @nish_arena_release(i64 %391)
  br label %pass.done.13

pass.done.13:
  br label %for.inc.13

for.inc.13:
  %392 = load i32, i32* %i.addr.13, align 4
  %393 = add nsw i32 %392, 1
  store i32 %393, i32* %i.addr.13, align 4
  br label %for.cond.13

for.end.13:
  %394 = load i8*, i8** %path.addr, align 8
  %395 = call i32 @olderPayload(i8* %394)
  %396 = call i8* @nish_str_from_i32(i32 %395)
  %397 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.23 to i8*), i8* %396)
  call void @nish_print(i8* %397)
  call void @nish_arena_release(i64 %arena.mark)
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
  %1 = load i64, i64* %0, align 8, !alias.scope !10, !noalias !11, !tbaa !15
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
  %3 = load i64, i64* %2, align 8, !alias.scope !10, !noalias !11, !tbaa !15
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
  %18 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.24 to i8*), i8* %17)
  %19 = call i8* @nish_str_concat(i8* %18, i8* bitcast ({ i64, [3 x i8] }* @.str.25 to i8*))
  %20 = load i64, i64* %to.addr, align 8
  %21 = call i8* @nish_str_from_i64(i64 %20)
  %22 = call i8* @nish_str_concat(i8* %19, i8* %21)
  %23 = call i8* @nish_str_concat(i8* %22, i8* bitcast ({ i64, [13 x i8] }* @.str.26 to i8*))
  %24 = load i64, i64* %len.addr, align 8
  %25 = call i8* @nish_str_from_i64(i64 %24)
  %26 = call i8* @nish_str_concat(i8* %23, i8* %25)
  call void @nish_panic(i8* %26)
  unreachable

if.end:
  %27 = call i8* @nish_alloc_struct(i64 24)
  %28 = bitcast i8* %27 to %struct.nish_array*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  store i64 0, i64* %29, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  store i64 0, i64* %30, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  store i8* null, i8** %31, align 8, !alias.scope !10, !noalias !11, !tbaa !17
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
  %43 = load i64, i64* %42, align 8, !alias.scope !10, !noalias !11, !tbaa !15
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
  %51 = load i8*, i8** %50, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %52 = bitcast i8* %51 to i8**
  %53 = getelementptr inbounds i8*, i8** %52, i64 %49
  %54 = load i8*, i8** %53, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 0
  %56 = load i64, i64* %55, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 1
  %58 = load i64, i64* %57, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %59 = icmp eq i64 %56, %58
  br i1 %59, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %47, i64 8)
  br label %push.store

push.store:
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 2
  %61 = load i8*, i8** %60, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %62 = bitcast i8* %61 to i8**
  %63 = getelementptr inbounds i8*, i8** %62, i64 %56
  store i8* %54, i8** %63, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %64 = add i64 %56, 1
  store i64 %64, i64* %55, align 8, !alias.scope !10, !noalias !11, !tbaa !15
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

!llvm.module.flags = !{!20, !21, !22, !23, !24}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Req", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"Kept", !2, i64 0}
!6 = !{!5, !2, i64 0}
!7 = !{!"nish array"}
!8 = !{!"header", !7}
!9 = !{!"elements", !7}
!10 = !{!8}
!11 = !{!9}
!12 = !{!"header i64", !1, i64 0}
!13 = !{!"header ptr", !1, i64 0}
!14 = !{!"array header", !12, i64 0, !12, i64 8, !13, i64 16}
!15 = !{!14, !12, i64 0}
!16 = !{!14, !12, i64 8}
!17 = !{!14, !13, i64 16}
!18 = !{!"element ptr", !1, i64 0}
!19 = !{!18, !18, i64 0}
!20 = !{i32 8, !"cf-protection-branch", i32 1}
!21 = !{i32 8, !"cf-protection-return", i32 1}
!22 = !{i32 8, !"branch-target-enforcement", i32 1}
!23 = !{i32 8, !"sign-return-address", i32 1}
!24 = !{i32 4, !"probe-stack", !"inline-asm"}
