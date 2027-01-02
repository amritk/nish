%struct.KeyInfo = type { i32, i32 }
%struct.EvKey = type { i32, %struct.KeyInfo* }
%struct.EvTxt = type { i32, i64 }
%struct.Event = type { [16 x i8] }
%struct.NumShort = type { i32, i32 }
%struct.NumLong = type { i32, i64 }
%struct.Reading = type { [16 x i8] }
%struct.Held = type { i8* }
%struct.PtrHeld = type { i32, %struct.Held* }
%struct.PtrNone = type { i32, i64 }
%struct.Handle = type { [16 x i8] }
%struct.Link = type { i32, %struct.Link* }
%struct.nish_array = type { i64, i64, i8* }
%union.tagged = type { i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"`Event.data` was read while `type` names no member of the union\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [66 x i8] } { i64 65, [66 x i8] c"`Reading.data` was read while `type` names no member of the union\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"`Handle.data` was read while `type` names no member of the union\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"total \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c", named \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"zero\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"one\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"two\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"kept \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c", later \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"last \00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c", last key \00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"narrowed \00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c", last of \00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"held \00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"walked \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @ev_key(%struct.Event*, i32)
declare void @handle_set(%struct.Handle*, i32)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #4
declare void @nish_panic_index(i64 noundef, i64 noundef) #4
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

define internal void @Link.constructor(%struct.Link* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, i32 noundef %code, %struct.Link* noundef align 8 %next) #0 {
entry:
  %0 = getelementptr inbounds %struct.Link, %struct.Link* %this, i32 0, i32 0
  store i32 %code, i32* %0, align 4, !tbaa !5
  %1 = getelementptr inbounds %struct.Link, %struct.Link* %this, i32 0, i32 1
  store %struct.Link* %next, %struct.Link** %1, align 8, !tbaa !6
  ret void
}

define internal noundef i32 @total(%struct.Event* noundef nonnull readonly align 8 dereferenceable(16) nocapture %ev) #1 {
entry:
  %e.addr = alloca %union.tagged*, align 8
  %known.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 0
  %1 = bitcast i8* %0 to i32*
  %2 = load i32, i32* %1, align 4
  switch i32 %2, label %union.unknown [
    i32 1, label %union.member
    i32 2, label %union.member.1
  ]

union.unknown:
  call void @nish_panic(i8* bitcast ({ i64, [64 x i8] }* @.str.0 to i8*))
  unreachable

union.member:
  %3 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 8
  %4 = bitcast i8* %3 to %struct.KeyInfo*
  %5 = bitcast %struct.KeyInfo* %4 to i8*
  %6 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %6, i8* align 8 %5, i64 8, i1 false)
  %7 = bitcast i8* %6 to %struct.KeyInfo*
  %8 = call i8* @nish_alloc_struct(i64 16)
  %9 = bitcast i8* %8 to %struct.EvKey*
  %10 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %9, i32 0, i32 0
  store i32 1, i32* %10, align 4
  %11 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %9, i32 0, i32 1
  store %struct.KeyInfo* %7, %struct.KeyInfo** %11, align 8
  %12 = bitcast %struct.EvKey* %9 to %union.tagged*
  br label %union.read

union.member.1:
  %13 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 8
  %14 = bitcast i8* %13 to i64*
  %15 = load i64, i64* %14, align 8
  %16 = call i8* @nish_alloc_struct(i64 16)
  %17 = bitcast i8* %16 to %struct.EvTxt*
  %18 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %17, i32 0, i32 0
  store i32 2, i32* %18, align 4
  %19 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %17, i32 0, i32 1
  store i64 %15, i64* %19, align 8
  %20 = bitcast %struct.EvTxt* %17 to %union.tagged*
  br label %union.read

union.read:
  %21 = phi %union.tagged* [ %12, %union.member ], [ %20, %union.member.1 ]
  store %union.tagged* %21, %union.tagged** %e.addr, align 8
  %22 = load %union.tagged*, %union.tagged** %e.addr, align 8
  %23 = getelementptr inbounds %union.tagged, %union.tagged* %22, i32 0, i32 0
  %24 = load i32, i32* %23, align 4
  %25 = icmp eq i32 %24, 1
  br i1 %25, label %if.then, label %if.end

if.then:
  %26 = load %union.tagged*, %union.tagged** %e.addr, align 8
  %27 = bitcast %union.tagged* %26 to %struct.EvKey*
  %28 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %27, i32 0, i32 0
  %29 = load i32, i32* %28, align 4
  store i32 %29, i32* %known.addr, align 4
  %30 = load %union.tagged*, %union.tagged** %e.addr, align 8
  %31 = bitcast %union.tagged* %30 to %struct.EvKey*
  %32 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %31, i32 0, i32 1
  %33 = load %struct.KeyInfo*, %struct.KeyInfo** %32, align 8
  %34 = getelementptr inbounds %struct.KeyInfo, %struct.KeyInfo* %33, i32 0, i32 0
  %35 = load i32, i32* %34, align 4
  %36 = load %union.tagged*, %union.tagged** %e.addr, align 8
  %37 = bitcast %union.tagged* %36 to %struct.EvKey*
  %38 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %37, i32 0, i32 1
  %39 = load %struct.KeyInfo*, %struct.KeyInfo** %38, align 8
  %40 = getelementptr inbounds %struct.KeyInfo, %struct.KeyInfo* %39, i32 0, i32 1
  %41 = load i32, i32* %40, align 4
  %42 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %35, i32 %41)
  %43 = extractvalue { i32, i1 } %42, 0
  %44 = extractvalue { i32, i1 } %42, 1
  br i1 %44, label %ovf.fail, label %ovf.ok

ovf.ok:
  %45 = load i32, i32* %known.addr, align 4
  %46 = icmp eq i32 %45, 1
  br i1 %46, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %47 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  %48 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %43, i32 %47)
  %49 = extractvalue { i32, i1 } %48, 0
  %50 = extractvalue { i32, i1 } %48, 1
  br i1 %50, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %49

if.end:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @narrowed(%struct.Event* noundef nonnull readonly align 8 dereferenceable(16) nocapture %ev) #1 {
entry:
  %e.addr = alloca %union.tagged*, align 8
  %kept.addr = alloca i32, align 4
  %known.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 0
  %1 = bitcast i8* %0 to i32*
  %2 = load i32, i32* %1, align 4
  switch i32 %2, label %union.unknown [
    i32 1, label %union.member
    i32 2, label %union.member.1
  ]

union.unknown:
  call void @nish_panic(i8* bitcast ({ i64, [64 x i8] }* @.str.0 to i8*))
  unreachable

union.member:
  %3 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 8
  %4 = bitcast i8* %3 to %struct.KeyInfo*
  %5 = bitcast %struct.KeyInfo* %4 to i8*
  %6 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %6, i8* align 8 %5, i64 8, i1 false)
  %7 = bitcast i8* %6 to %struct.KeyInfo*
  %8 = call i8* @nish_alloc_struct(i64 16)
  %9 = bitcast i8* %8 to %struct.EvKey*
  %10 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %9, i32 0, i32 0
  store i32 1, i32* %10, align 4
  %11 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %9, i32 0, i32 1
  store %struct.KeyInfo* %7, %struct.KeyInfo** %11, align 8
  %12 = bitcast %struct.EvKey* %9 to %union.tagged*
  br label %union.read

union.member.1:
  %13 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 8
  %14 = bitcast i8* %13 to i64*
  %15 = load i64, i64* %14, align 8
  %16 = call i8* @nish_alloc_struct(i64 16)
  %17 = bitcast i8* %16 to %struct.EvTxt*
  %18 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %17, i32 0, i32 0
  store i32 2, i32* %18, align 4
  %19 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %17, i32 0, i32 1
  store i64 %15, i64* %19, align 8
  %20 = bitcast %struct.EvTxt* %17 to %union.tagged*
  br label %union.read

union.read:
  %21 = phi %union.tagged* [ %12, %union.member ], [ %20, %union.member.1 ]
  store %union.tagged* %21, %union.tagged** %e.addr, align 8
  %22 = load %union.tagged*, %union.tagged** %e.addr, align 8
  %23 = getelementptr inbounds %union.tagged, %union.tagged* %22, i32 0, i32 0
  %24 = load i32, i32* %23, align 4
  %25 = icmp eq i32 %24, 1
  br i1 %25, label %if.then, label %if.end

if.then:
  %26 = load %union.tagged*, %union.tagged** %e.addr, align 8
  %27 = bitcast %union.tagged* %26 to %struct.EvKey*
  %28 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %27, i32 0, i32 0
  %29 = load i32, i32* %28, align 4
  store i32 %29, i32* %kept.addr, align 4
  %30 = load i32, i32* %kept.addr, align 4
  store i32 %30, i32* %known.addr, align 4
  %31 = load i32, i32* %known.addr, align 4
  %32 = icmp eq i32 %31, 1
  br i1 %32, label %cond.true, label %cond.false

cond.true:
  %33 = load %union.tagged*, %union.tagged** %e.addr, align 8
  %34 = bitcast %union.tagged* %33 to %struct.EvKey*
  %35 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %34, i32 0, i32 1
  %36 = load %struct.KeyInfo*, %struct.KeyInfo** %35, align 8
  %37 = getelementptr inbounds %struct.KeyInfo, %struct.KeyInfo* %36, i32 0, i32 0
  %38 = load i32, i32* %37, align 4
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %39 = phi i32 [ %38, %cond.true ], [ 0, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %39

if.end:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal noundef nonnull align 8 i8* @named(%struct.Event* noundef nonnull readonly align 8 dereferenceable(16) nocapture %ev, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names) #1 {
entry:
  %e.addr = alloca %union.tagged*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 0
  %1 = bitcast i8* %0 to i32*
  %2 = load i32, i32* %1, align 4
  switch i32 %2, label %union.unknown [
    i32 1, label %union.member
    i32 2, label %union.member.1
  ]

union.unknown:
  call void @nish_panic(i8* bitcast ({ i64, [64 x i8] }* @.str.0 to i8*))
  unreachable

union.member:
  %3 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 8
  %4 = bitcast i8* %3 to %struct.KeyInfo*
  %5 = bitcast %struct.KeyInfo* %4 to i8*
  %6 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %6, i8* align 8 %5, i64 8, i1 false)
  %7 = bitcast i8* %6 to %struct.KeyInfo*
  %8 = call i8* @nish_alloc_struct(i64 16)
  %9 = bitcast i8* %8 to %struct.EvKey*
  %10 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %9, i32 0, i32 0
  store i32 1, i32* %10, align 4
  %11 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %9, i32 0, i32 1
  store %struct.KeyInfo* %7, %struct.KeyInfo** %11, align 8
  %12 = bitcast %struct.EvKey* %9 to %union.tagged*
  br label %union.read

union.member.1:
  %13 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 8
  %14 = bitcast i8* %13 to i64*
  %15 = load i64, i64* %14, align 8
  %16 = call i8* @nish_alloc_struct(i64 16)
  %17 = bitcast i8* %16 to %struct.EvTxt*
  %18 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %17, i32 0, i32 0
  store i32 2, i32* %18, align 4
  %19 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %17, i32 0, i32 1
  store i64 %15, i64* %19, align 8
  %20 = bitcast %struct.EvTxt* %17 to %union.tagged*
  br label %union.read

union.read:
  %21 = phi %union.tagged* [ %12, %union.member ], [ %20, %union.member.1 ]
  store %union.tagged* %21, %union.tagged** %e.addr, align 8
  %22 = load %union.tagged*, %union.tagged** %e.addr, align 8
  %23 = getelementptr inbounds %union.tagged, %union.tagged* %22, i32 0, i32 0
  %24 = load i32, i32* %23, align 4
  %25 = icmp eq i32 %24, 1
  br i1 %25, label %cond.true, label %cond.false

cond.true:
  %26 = load %union.tagged*, %union.tagged** %e.addr, align 8
  %27 = bitcast %union.tagged* %26 to %struct.EvKey*
  %28 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %27, i32 0, i32 1
  %29 = load %struct.KeyInfo*, %struct.KeyInfo** %28, align 8
  %30 = getelementptr inbounds %struct.KeyInfo, %struct.KeyInfo* %29, i32 0, i32 0
  %31 = load i32, i32* %30, align 4
  %32 = sext i32 %31 to i64
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %names, i64 0, i32 0
  %34 = load i64, i64* %33, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %35 = icmp ult i64 %32, %34
  br i1 %35, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %32, i64 %34)
  unreachable

bounds.ok:
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %names, i64 0, i32 2
  %37 = load i8*, i8** %36, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %38 = bitcast i8* %37 to i8**
  %39 = getelementptr inbounds i8*, i8** %38, i64 %32
  %40 = load i8*, i8** %39, align 8, !alias.scope !11, !noalias !10, !tbaa !18
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %41 = phi i8* [ %40, %bounds.ok ], [ bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i8* %41
}

define internal noundef align 8 %struct.KeyInfo* @keyOf(%struct.Event* noundef nonnull readonly align 8 dereferenceable(16) nocapture %ev) #1 {
entry:
  %e.addr = alloca %union.tagged*, align 8
  %0 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 0
  %1 = bitcast i8* %0 to i32*
  %2 = load i32, i32* %1, align 4
  switch i32 %2, label %union.unknown [
    i32 1, label %union.member
    i32 2, label %union.member.1
  ]

union.unknown:
  call void @nish_panic(i8* bitcast ({ i64, [64 x i8] }* @.str.0 to i8*))
  unreachable

union.member:
  %3 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 8
  %4 = bitcast i8* %3 to %struct.KeyInfo*
  %5 = bitcast %struct.KeyInfo* %4 to i8*
  %6 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %6, i8* align 8 %5, i64 8, i1 false)
  %7 = bitcast i8* %6 to %struct.KeyInfo*
  %8 = call i8* @nish_alloc_struct(i64 16)
  %9 = bitcast i8* %8 to %struct.EvKey*
  %10 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %9, i32 0, i32 0
  store i32 1, i32* %10, align 4
  %11 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %9, i32 0, i32 1
  store %struct.KeyInfo* %7, %struct.KeyInfo** %11, align 8
  %12 = bitcast %struct.EvKey* %9 to %union.tagged*
  br label %union.read

union.member.1:
  %13 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 8
  %14 = bitcast i8* %13 to i64*
  %15 = load i64, i64* %14, align 8
  %16 = call i8* @nish_alloc_struct(i64 16)
  %17 = bitcast i8* %16 to %struct.EvTxt*
  %18 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %17, i32 0, i32 0
  store i32 2, i32* %18, align 4
  %19 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %17, i32 0, i32 1
  store i64 %15, i64* %19, align 8
  %20 = bitcast %struct.EvTxt* %17 to %union.tagged*
  br label %union.read

union.read:
  %21 = phi %union.tagged* [ %12, %union.member ], [ %20, %union.member.1 ]
  store %union.tagged* %21, %union.tagged** %e.addr, align 8
  %22 = load %union.tagged*, %union.tagged** %e.addr, align 8
  %23 = getelementptr inbounds %union.tagged, %union.tagged* %22, i32 0, i32 0
  %24 = load i32, i32* %23, align 4
  %25 = icmp eq i32 %24, 1
  br i1 %25, label %cond.true, label %cond.false

cond.true:
  %26 = load %union.tagged*, %union.tagged** %e.addr, align 8
  %27 = bitcast %union.tagged* %26 to %struct.EvKey*
  %28 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %27, i32 0, i32 1
  %29 = load %struct.KeyInfo*, %struct.KeyInfo** %28, align 8
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %30 = phi %struct.KeyInfo* [ %29, %cond.true ], [ null, %cond.false ]
  ret %struct.KeyInfo* %30
}

define internal noundef { i32, [1 x i64] } @later(%struct.Event* noundef nonnull align 8 dereferenceable(16) %ev) #1 {
entry:
  %e.addr = alloca %union.tagged*, align 8
  %0 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 0
  %1 = bitcast i8* %0 to i32*
  %2 = load i32, i32* %1, align 4
  switch i32 %2, label %union.unknown [
    i32 1, label %union.member
    i32 2, label %union.member.1
  ]

union.unknown:
  call void @nish_panic(i8* bitcast ({ i64, [64 x i8] }* @.str.0 to i8*))
  unreachable

union.member:
  %3 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 8
  %4 = bitcast i8* %3 to %struct.KeyInfo*
  %5 = bitcast %struct.KeyInfo* %4 to i8*
  %6 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %6, i8* align 8 %5, i64 8, i1 false)
  %7 = bitcast i8* %6 to %struct.KeyInfo*
  %8 = call i8* @nish_alloc_struct(i64 16)
  %9 = bitcast i8* %8 to %struct.EvKey*
  %10 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %9, i32 0, i32 0
  store i32 1, i32* %10, align 4
  %11 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %9, i32 0, i32 1
  store %struct.KeyInfo* %7, %struct.KeyInfo** %11, align 8
  %12 = bitcast %struct.EvKey* %9 to %union.tagged*
  br label %union.read

union.member.1:
  %13 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 8
  %14 = bitcast i8* %13 to i64*
  %15 = load i64, i64* %14, align 8
  %16 = call i8* @nish_alloc_struct(i64 16)
  %17 = bitcast i8* %16 to %struct.EvTxt*
  %18 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %17, i32 0, i32 0
  store i32 2, i32* %18, align 4
  %19 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %17, i32 0, i32 1
  store i64 %15, i64* %19, align 8
  %20 = bitcast %struct.EvTxt* %17 to %union.tagged*
  br label %union.read

union.read:
  %21 = phi %union.tagged* [ %12, %union.member ], [ %20, %union.member.1 ]
  store %union.tagged* %21, %union.tagged** %e.addr, align 8
  %22 = insertvalue { i32, [1 x i64] } zeroinitializer, i32 1, 0
  %23 = load %union.tagged*, %union.tagged** %e.addr, align 8
  %24 = ptrtoint %union.tagged* %23 to i64
  %25 = insertvalue { i32, [1 x i64] } %22, i64 %24, 1, 0
  ret { i32, [1 x i64] } %25
}

define internal noundef i32 @lastRead(%struct.Event* noundef nonnull align 8 dereferenceable(16) nocapture %ev, i32 noundef %passes) #1 {
entry:
  %last.addr = alloca %union.tagged*, align 8
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 0
  %1 = bitcast i8* %0 to i32*
  %2 = load i32, i32* %1, align 4
  switch i32 %2, label %union.unknown [
    i32 1, label %union.member
    i32 2, label %union.member.1
  ]

union.unknown:
  call void @nish_panic(i8* bitcast ({ i64, [64 x i8] }* @.str.0 to i8*))
  unreachable

union.member:
  %3 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 8
  %4 = bitcast i8* %3 to %struct.KeyInfo*
  %5 = bitcast %struct.KeyInfo* %4 to i8*
  %6 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %6, i8* align 8 %5, i64 8, i1 false)
  %7 = bitcast i8* %6 to %struct.KeyInfo*
  %8 = call i8* @nish_alloc_struct(i64 16)
  %9 = bitcast i8* %8 to %struct.EvKey*
  %10 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %9, i32 0, i32 0
  store i32 1, i32* %10, align 4
  %11 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %9, i32 0, i32 1
  store %struct.KeyInfo* %7, %struct.KeyInfo** %11, align 8
  %12 = bitcast %struct.EvKey* %9 to %union.tagged*
  br label %union.read

union.member.1:
  %13 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 8
  %14 = bitcast i8* %13 to i64*
  %15 = load i64, i64* %14, align 8
  %16 = call i8* @nish_alloc_struct(i64 16)
  %17 = bitcast i8* %16 to %struct.EvTxt*
  %18 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %17, i32 0, i32 0
  store i32 2, i32* %18, align 4
  %19 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %17, i32 0, i32 1
  store i64 %15, i64* %19, align 8
  %20 = bitcast %struct.EvTxt* %17 to %union.tagged*
  br label %union.read

union.read:
  %21 = phi %union.tagged* [ %12, %union.member ], [ %20, %union.member.1 ]
  store %union.tagged* %21, %union.tagged** %last.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %22 = load i32, i32* %i.addr, align 4
  %23 = icmp slt i32 %22, %passes
  br i1 %23, label %for.body, label %for.end

for.body:
  %24 = load i32, i32* %i.addr, align 4
  call void @ev_key(%struct.Event* %ev, i32 %24)
  %25 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 0
  %26 = bitcast i8* %25 to i32*
  %27 = load i32, i32* %26, align 4
  switch i32 %27, label %union.unknown.1 [
    i32 1, label %union.member.2
    i32 2, label %union.member.3
  ]

union.unknown.1:
  call void @nish_panic(i8* bitcast ({ i64, [64 x i8] }* @.str.0 to i8*))
  unreachable

union.member.2:
  %28 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 8
  %29 = bitcast i8* %28 to %struct.KeyInfo*
  %30 = bitcast %struct.KeyInfo* %29 to i8*
  %31 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %31, i8* align 8 %30, i64 8, i1 false)
  %32 = bitcast i8* %31 to %struct.KeyInfo*
  %33 = call i8* @nish_alloc_struct(i64 16)
  %34 = bitcast i8* %33 to %struct.EvKey*
  %35 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %34, i32 0, i32 0
  store i32 1, i32* %35, align 4
  %36 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %34, i32 0, i32 1
  store %struct.KeyInfo* %32, %struct.KeyInfo** %36, align 8
  %37 = bitcast %struct.EvKey* %34 to %union.tagged*
  br label %union.read.1

union.member.3:
  %38 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 8
  %39 = bitcast i8* %38 to i64*
  %40 = load i64, i64* %39, align 8
  %41 = call i8* @nish_alloc_struct(i64 16)
  %42 = bitcast i8* %41 to %struct.EvTxt*
  %43 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %42, i32 0, i32 0
  store i32 2, i32* %43, align 4
  %44 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %42, i32 0, i32 1
  store i64 %40, i64* %44, align 8
  %45 = bitcast %struct.EvTxt* %42 to %union.tagged*
  br label %union.read.1

union.read.1:
  %46 = phi %union.tagged* [ %37, %union.member.2 ], [ %45, %union.member.3 ]
  store %union.tagged* %46, %union.tagged** %last.addr, align 8
  br label %for.inc

for.inc:
  %47 = load i32, i32* %i.addr, align 4
  %48 = add nsw i32 %47, 1
  store i32 %48, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %49 = load %union.tagged*, %union.tagged** %last.addr, align 8
  %50 = getelementptr inbounds %union.tagged, %union.tagged* %49, i32 0, i32 0
  %51 = load i32, i32* %50, align 4
  %52 = icmp eq i32 %51, 1
  br i1 %52, label %cond.true, label %cond.false

cond.true:
  %53 = load %union.tagged*, %union.tagged** %last.addr, align 8
  %54 = bitcast %union.tagged* %53 to %struct.EvKey*
  %55 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %54, i32 0, i32 1
  %56 = load %struct.KeyInfo*, %struct.KeyInfo** %55, align 8
  %57 = getelementptr inbounds %struct.KeyInfo, %struct.KeyInfo* %56, i32 0, i32 0
  %58 = load i32, i32* %57, align 4
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %59 = phi i32 [ %58, %cond.true ], [ 0, %cond.false ]
  ret i32 %59
}

define internal noundef i32 @lastOf(%struct.Reading* noundef nonnull readonly align 8 dereferenceable(16) nocapture %r, i32 noundef %passes) #1 {
entry:
  %last.addr = alloca %union.tagged*, align 8
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Reading, %struct.Reading* %r, i32 0, i32 0, i64 0
  %1 = bitcast i8* %0 to i32*
  %2 = load i32, i32* %1, align 4
  switch i32 %2, label %union.unknown [
    i32 1, label %union.member
    i32 2, label %union.member.1
  ]

union.unknown:
  call void @nish_panic(i8* bitcast ({ i64, [66 x i8] }* @.str.2 to i8*))
  unreachable

union.member:
  %3 = getelementptr inbounds %struct.Reading, %struct.Reading* %r, i32 0, i32 0, i64 8
  %4 = bitcast i8* %3 to i32*
  %5 = load i32, i32* %4, align 4
  %6 = call i8* @nish_alloc_struct(i64 8)
  %7 = bitcast i8* %6 to %struct.NumShort*
  %8 = getelementptr inbounds %struct.NumShort, %struct.NumShort* %7, i32 0, i32 0
  store i32 1, i32* %8, align 4
  %9 = getelementptr inbounds %struct.NumShort, %struct.NumShort* %7, i32 0, i32 1
  store i32 %5, i32* %9, align 4
  %10 = bitcast %struct.NumShort* %7 to %union.tagged*
  br label %union.read

union.member.1:
  %11 = getelementptr inbounds %struct.Reading, %struct.Reading* %r, i32 0, i32 0, i64 8
  %12 = bitcast i8* %11 to i64*
  %13 = load i64, i64* %12, align 8
  %14 = call i8* @nish_alloc_struct(i64 16)
  %15 = bitcast i8* %14 to %struct.NumLong*
  %16 = getelementptr inbounds %struct.NumLong, %struct.NumLong* %15, i32 0, i32 0
  store i32 2, i32* %16, align 4
  %17 = getelementptr inbounds %struct.NumLong, %struct.NumLong* %15, i32 0, i32 1
  store i64 %13, i64* %17, align 8
  %18 = bitcast %struct.NumLong* %15 to %union.tagged*
  br label %union.read

union.read:
  %19 = phi %union.tagged* [ %10, %union.member ], [ %18, %union.member.1 ]
  store %union.tagged* %19, %union.tagged** %last.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %20 = load i32, i32* %i.addr, align 4
  %21 = icmp slt i32 %20, %passes
  br i1 %21, label %for.body, label %for.end

for.body:
  %22 = getelementptr inbounds %struct.Reading, %struct.Reading* %r, i32 0, i32 0, i64 0
  %23 = bitcast i8* %22 to i32*
  %24 = load i32, i32* %23, align 4
  switch i32 %24, label %union.unknown.1 [
    i32 1, label %union.member.2
    i32 2, label %union.member.3
  ]

union.unknown.1:
  call void @nish_panic(i8* bitcast ({ i64, [66 x i8] }* @.str.2 to i8*))
  unreachable

union.member.2:
  %25 = getelementptr inbounds %struct.Reading, %struct.Reading* %r, i32 0, i32 0, i64 8
  %26 = bitcast i8* %25 to i32*
  %27 = load i32, i32* %26, align 4
  %28 = call i8* @nish_alloc_struct(i64 8)
  %29 = bitcast i8* %28 to %struct.NumShort*
  %30 = getelementptr inbounds %struct.NumShort, %struct.NumShort* %29, i32 0, i32 0
  store i32 1, i32* %30, align 4
  %31 = getelementptr inbounds %struct.NumShort, %struct.NumShort* %29, i32 0, i32 1
  store i32 %27, i32* %31, align 4
  %32 = bitcast %struct.NumShort* %29 to %union.tagged*
  br label %union.read.1

union.member.3:
  %33 = getelementptr inbounds %struct.Reading, %struct.Reading* %r, i32 0, i32 0, i64 8
  %34 = bitcast i8* %33 to i64*
  %35 = load i64, i64* %34, align 8
  %36 = call i8* @nish_alloc_struct(i64 16)
  %37 = bitcast i8* %36 to %struct.NumLong*
  %38 = getelementptr inbounds %struct.NumLong, %struct.NumLong* %37, i32 0, i32 0
  store i32 2, i32* %38, align 4
  %39 = getelementptr inbounds %struct.NumLong, %struct.NumLong* %37, i32 0, i32 1
  store i64 %35, i64* %39, align 8
  %40 = bitcast %struct.NumLong* %37 to %union.tagged*
  br label %union.read.1

union.read.1:
  %41 = phi %union.tagged* [ %32, %union.member.2 ], [ %40, %union.member.3 ]
  store %union.tagged* %41, %union.tagged** %last.addr, align 8
  br label %for.inc

for.inc:
  %42 = load i32, i32* %i.addr, align 4
  %43 = add nsw i32 %42, 1
  store i32 %43, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %44 = load %union.tagged*, %union.tagged** %last.addr, align 8
  %45 = getelementptr inbounds %union.tagged, %union.tagged* %44, i32 0, i32 0
  %46 = load i32, i32* %45, align 4
  %47 = icmp eq i32 %46, 1
  br i1 %47, label %cond.true, label %cond.false

cond.true:
  %48 = load %union.tagged*, %union.tagged** %last.addr, align 8
  %49 = bitcast %union.tagged* %48 to %struct.NumShort*
  %50 = getelementptr inbounds %struct.NumShort, %struct.NumShort* %49, i32 0, i32 1
  %51 = load i32, i32* %50, align 4
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %52 = phi i32 [ %51, %cond.true ], [ 0, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %52
}

define internal noundef i32 @lastKey(%struct.Event* noundef nonnull align 8 dereferenceable(16) nocapture %ev, i32 noundef %passes) #1 {
entry:
  %last.addr = alloca %struct.KeyInfo*, align 8
  %i.addr = alloca i32, align 4
  %e.addr = alloca %union.tagged*, align 8
  %0 = call i8* @nish_alloc_struct(i64 8)
  %1 = bitcast i8* %0 to %struct.KeyInfo*
  %2 = bitcast %struct.KeyInfo* %1 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %2, i8 0, i64 8, i1 false)
  store %struct.KeyInfo* %1, %struct.KeyInfo** %last.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, %passes
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load i32, i32* %i.addr, align 4
  call void @ev_key(%struct.Event* %ev, i32 %5)
  %6 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 0
  %7 = bitcast i8* %6 to i32*
  %8 = load i32, i32* %7, align 4
  switch i32 %8, label %union.unknown [
    i32 1, label %union.member
    i32 2, label %union.member.1
  ]

union.unknown:
  call void @nish_panic(i8* bitcast ({ i64, [64 x i8] }* @.str.0 to i8*))
  unreachable

union.member:
  %9 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 8
  %10 = bitcast i8* %9 to %struct.KeyInfo*
  %11 = bitcast %struct.KeyInfo* %10 to i8*
  %12 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %12, i8* align 8 %11, i64 8, i1 false)
  %13 = bitcast i8* %12 to %struct.KeyInfo*
  %14 = call i8* @nish_alloc_struct(i64 16)
  %15 = bitcast i8* %14 to %struct.EvKey*
  %16 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %15, i32 0, i32 0
  store i32 1, i32* %16, align 4
  %17 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %15, i32 0, i32 1
  store %struct.KeyInfo* %13, %struct.KeyInfo** %17, align 8
  %18 = bitcast %struct.EvKey* %15 to %union.tagged*
  br label %union.read

union.member.1:
  %19 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 8
  %20 = bitcast i8* %19 to i64*
  %21 = load i64, i64* %20, align 8
  %22 = call i8* @nish_alloc_struct(i64 16)
  %23 = bitcast i8* %22 to %struct.EvTxt*
  %24 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %23, i32 0, i32 0
  store i32 2, i32* %24, align 4
  %25 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %23, i32 0, i32 1
  store i64 %21, i64* %25, align 8
  %26 = bitcast %struct.EvTxt* %23 to %union.tagged*
  br label %union.read

union.read:
  %27 = phi %union.tagged* [ %18, %union.member ], [ %26, %union.member.1 ]
  store %union.tagged* %27, %union.tagged** %e.addr, align 8
  %28 = load %union.tagged*, %union.tagged** %e.addr, align 8
  %29 = getelementptr inbounds %union.tagged, %union.tagged* %28, i32 0, i32 0
  %30 = load i32, i32* %29, align 4
  %31 = icmp eq i32 %30, 1
  br i1 %31, label %if.then, label %if.end

if.then:
  %32 = load %union.tagged*, %union.tagged** %e.addr, align 8
  %33 = bitcast %union.tagged* %32 to %struct.EvKey*
  %34 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %33, i32 0, i32 1
  %35 = load %struct.KeyInfo*, %struct.KeyInfo** %34, align 8
  store %struct.KeyInfo* %35, %struct.KeyInfo** %last.addr, align 8
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %36 = load i32, i32* %i.addr, align 4
  %37 = add nsw i32 %36, 1
  store i32 %37, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %38 = load %struct.KeyInfo*, %struct.KeyInfo** %last.addr, align 8
  %39 = getelementptr inbounds %struct.KeyInfo, %struct.KeyInfo* %38, i32 0, i32 0
  %40 = load i32, i32* %39, align 4
  ret i32 %40
}

define internal noundef i32 @walk(%struct.Event* noundef nonnull readonly align 8 dereferenceable(16) nocapture %ev, %struct.Link* noundef nonnull align 8 dereferenceable(16) %head) #1 {
entry:
  %at.addr = alloca %struct.Link*, align 8
  %keys.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %next.addr = alloca %struct.Link*, align 8
  store %struct.Link* %head, %struct.Link** %at.addr, align 8
  store i32 0, i32* %keys.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 3
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = load %struct.Link*, %struct.Link** %at.addr, align 8
  %3 = getelementptr inbounds %struct.Link, %struct.Link* %2, i32 0, i32 1
  %4 = load %struct.Link*, %struct.Link** %3, align 8, !tbaa !6
  store %struct.Link* %4, %struct.Link** %next.addr, align 8
  %5 = load %struct.Link*, %struct.Link** %next.addr, align 8
  %6 = icmp ne %struct.Link* %5, null
  br i1 %6, label %land.rhs, label %land.end

land.rhs:
  %7 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 0
  %8 = bitcast i8* %7 to i32*
  %9 = load i32, i32* %8, align 4
  switch i32 %9, label %union.unknown [
    i32 1, label %union.member
    i32 2, label %union.member.1
  ]

union.unknown:
  call void @nish_panic(i8* bitcast ({ i64, [64 x i8] }* @.str.0 to i8*))
  unreachable

union.member:
  %10 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 8
  %11 = bitcast i8* %10 to %struct.KeyInfo*
  %12 = bitcast %struct.KeyInfo* %11 to i8*
  %13 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %13, i8* align 8 %12, i64 8, i1 false)
  %14 = bitcast i8* %13 to %struct.KeyInfo*
  %15 = call i8* @nish_alloc_struct(i64 16)
  %16 = bitcast i8* %15 to %struct.EvKey*
  %17 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %16, i32 0, i32 0
  store i32 1, i32* %17, align 4
  %18 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %16, i32 0, i32 1
  store %struct.KeyInfo* %14, %struct.KeyInfo** %18, align 8
  %19 = bitcast %struct.EvKey* %16 to %union.tagged*
  br label %union.read

union.member.1:
  %20 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 8
  %21 = bitcast i8* %20 to i64*
  %22 = load i64, i64* %21, align 8
  %23 = call i8* @nish_alloc_struct(i64 16)
  %24 = bitcast i8* %23 to %struct.EvTxt*
  %25 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %24, i32 0, i32 0
  store i32 2, i32* %25, align 4
  %26 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %24, i32 0, i32 1
  store i64 %22, i64* %26, align 8
  %27 = bitcast %struct.EvTxt* %24 to %union.tagged*
  br label %union.read

union.read:
  %28 = phi %union.tagged* [ %19, %union.member ], [ %27, %union.member.1 ]
  %29 = getelementptr inbounds %union.tagged, %union.tagged* %28, i32 0, i32 0
  %30 = load i32, i32* %29, align 4
  %31 = icmp eq i32 %30, 1
  br label %land.end

land.end:
  %32 = phi i1 [ false, %for.body ], [ %31, %union.read ]
  br i1 %32, label %if.then, label %if.end

if.then:
  %33 = load %struct.Link*, %struct.Link** %next.addr, align 8
  store %struct.Link* %33, %struct.Link** %at.addr, align 8
  %34 = load i32, i32* %keys.addr, align 4
  %35 = load %struct.Link*, %struct.Link** %next.addr, align 8
  %36 = getelementptr inbounds %struct.Link, %struct.Link* %35, i32 0, i32 0
  %37 = load i32, i32* %36, align 4, !tbaa !5
  %38 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %34, i32 %37)
  %39 = extractvalue { i32, i1 } %38, 0
  %40 = extractvalue { i32, i1 } %38, 1
  br i1 %40, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %39, i32* %keys.addr, align 4
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %41 = load i32, i32* %i.addr, align 4
  %42 = add nsw i32 %41, 1
  store i32 %42, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %43 = load i32, i32* %keys.addr, align 4
  %44 = load %struct.Link*, %struct.Link** %at.addr, align 8
  %45 = getelementptr inbounds %struct.Link, %struct.Link* %44, i32 0, i32 0
  %46 = load i32, i32* %45, align 4, !tbaa !5
  %47 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %43, i32 %46)
  %48 = extractvalue { i32, i1 } %47, 0
  %49 = extractvalue { i32, i1 } %47, 1
  br i1 %49, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  ret i32 %48

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @held(%struct.Handle* noundef nonnull align 8 dereferenceable(16) nocapture %h, i32 noundef %passes) #1 {
entry:
  %set.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %d.addr = alloca %union.tagged*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i32 0, i32* %set.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %passes
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %3 = load i8*, i8** %2, align 8
  %4 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %5 = load i64, i64* %4, align 8
  %6 = load i32, i32* %i.addr, align 4
  call void @handle_set(%struct.Handle* %h, i32 %6)
  %7 = getelementptr inbounds %struct.Handle, %struct.Handle* %h, i32 0, i32 0, i64 0
  %8 = bitcast i8* %7 to i32*
  %9 = load i32, i32* %8, align 4
  switch i32 %9, label %union.unknown [
    i32 1, label %union.member
    i32 2, label %union.member.1
  ]

union.unknown:
  call void @nish_panic(i8* bitcast ({ i64, [65 x i8] }* @.str.3 to i8*))
  unreachable

union.member:
  %10 = getelementptr inbounds %struct.Handle, %struct.Handle* %h, i32 0, i32 0, i64 8
  %11 = bitcast i8* %10 to %struct.Held*
  %12 = bitcast %struct.Held* %11 to i8*
  %13 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %13, i8* align 8 %12, i64 8, i1 false)
  %14 = bitcast i8* %13 to %struct.Held*
  %15 = call i8* @nish_alloc_struct(i64 16)
  %16 = bitcast i8* %15 to %struct.PtrHeld*
  %17 = getelementptr inbounds %struct.PtrHeld, %struct.PtrHeld* %16, i32 0, i32 0
  store i32 1, i32* %17, align 4
  %18 = getelementptr inbounds %struct.PtrHeld, %struct.PtrHeld* %16, i32 0, i32 1
  store %struct.Held* %14, %struct.Held** %18, align 8
  %19 = bitcast %struct.PtrHeld* %16 to %union.tagged*
  br label %union.read

union.member.1:
  %20 = getelementptr inbounds %struct.Handle, %struct.Handle* %h, i32 0, i32 0, i64 8
  %21 = bitcast i8* %20 to i64*
  %22 = load i64, i64* %21, align 8
  %23 = call i8* @nish_alloc_struct(i64 16)
  %24 = bitcast i8* %23 to %struct.PtrNone*
  %25 = getelementptr inbounds %struct.PtrNone, %struct.PtrNone* %24, i32 0, i32 0
  store i32 2, i32* %25, align 4
  %26 = getelementptr inbounds %struct.PtrNone, %struct.PtrNone* %24, i32 0, i32 1
  store i64 %22, i64* %26, align 8
  %27 = bitcast %struct.PtrNone* %24 to %union.tagged*
  br label %union.read

union.read:
  %28 = phi %union.tagged* [ %19, %union.member ], [ %27, %union.member.1 ]
  store %union.tagged* %28, %union.tagged** %d.addr, align 8
  %29 = load %union.tagged*, %union.tagged** %d.addr, align 8
  %30 = getelementptr inbounds %union.tagged, %union.tagged* %29, i32 0, i32 0
  %31 = load i32, i32* %30, align 4
  %32 = icmp eq i32 %31, 1
  br i1 %32, label %land.rhs, label %land.end

land.rhs:
  %33 = load %union.tagged*, %union.tagged** %d.addr, align 8
  %34 = bitcast %union.tagged* %33 to %struct.PtrHeld*
  %35 = getelementptr inbounds %struct.PtrHeld, %struct.PtrHeld* %34, i32 0, i32 1
  %36 = load %struct.Held*, %struct.Held** %35, align 8
  %37 = getelementptr inbounds %struct.Held, %struct.Held* %36, i32 0, i32 0
  %38 = load i8*, i8** %37, align 8
  %39 = icmp ne i8* %38, null
  br label %land.end

land.end:
  %40 = phi i1 [ false, %union.read ], [ %39, %land.rhs ]
  br i1 %40, label %if.then, label %if.end

if.then:
  %41 = load i32, i32* %set.addr, align 4
  %42 = add nsw i32 %41, 1
  store i32 %42, i32* %set.addr, align 4
  br label %if.end

if.end:
  %43 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %44 = load i8*, i8** %43, align 8
  %45 = icmp eq i8* %44, %3
  br i1 %45, label %pass.rewind, label %pass.free

pass.rewind:
  %46 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %5, i64* %46, align 8
  br label %pass.done

pass.free:
  %47 = ptrtoint i8* %3 to i64
  %48 = add i64 %47, %5
  call void @nish_arena_release(i64 %48)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %49 = load i32, i32* %i.addr, align 4
  %50 = add nsw i32 %49, 1
  store i32 %50, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %51 = load i32, i32* %set.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %51
}

define internal void @put(%struct.Reading* noundef nonnull align 8 dereferenceable(16) nocapture %r, %union.tagged* noundef %d) #0 {
entry:
  %0 = getelementptr inbounds %union.tagged, %union.tagged* %d, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  switch i32 %1, label %union.none [
    i32 1, label %union.store
    i32 2, label %union.store.1
  ]

union.none:
  unreachable

union.store:
  %2 = bitcast %union.tagged* %d to %struct.NumShort*
  %3 = getelementptr inbounds %struct.NumShort, %struct.NumShort* %2, i32 0, i32 1
  %4 = load i32, i32* %3, align 4
  %5 = getelementptr inbounds %struct.Reading, %struct.Reading* %r, i32 0, i32 0, i64 8
  %6 = bitcast i8* %5 to i32*
  store i32 %4, i32* %6, align 4
  %7 = getelementptr inbounds %struct.Reading, %struct.Reading* %r, i32 0, i32 0, i64 0
  %8 = bitcast i8* %7 to i32*
  store i32 1, i32* %8, align 4
  br label %union.written

union.store.1:
  %9 = bitcast %union.tagged* %d to %struct.NumLong*
  %10 = getelementptr inbounds %struct.NumLong, %struct.NumLong* %9, i32 0, i32 1
  %11 = load i64, i64* %10, align 8
  %12 = getelementptr inbounds %struct.Reading, %struct.Reading* %r, i32 0, i32 0, i64 8
  %13 = bitcast i8* %12 to i64*
  store i64 %11, i64* %13, align 8
  %14 = getelementptr inbounds %struct.Reading, %struct.Reading* %r, i32 0, i32 0, i64 0
  %15 = bitcast i8* %14 to i32*
  store i32 2, i32* %15, align 4
  br label %union.written

union.written:
  ret void
}

define noundef i32 @run() #1 {
entry:
  %ev.addr = alloca %struct.Event*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [3 x i8*], align 8
  %key.addr = alloca %struct.KeyInfo*, align 8
  %read.addr = alloca { i32, [1 x i64] }, align 8
  %r.addr = alloca %struct.Reading*, align 8
  %Reading.obj = alloca %struct.Reading, align 8
  %short.addr = alloca %struct.NumShort*, align 8
  %Handle.obj = alloca %struct.Handle, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.Event*
  %2 = bitcast %struct.Event* %1 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %2, i8 0, i64 16, i1 false)
  store %struct.Event* %1, %struct.Event** %ev.addr, align 8
  %3 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  call void @ev_key(%struct.Event* %3, i32 2)
  %4 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  %5 = call i32 @total(%struct.Event* %4)
  %6 = call i8* @nish_str_from_i32(i32 %5)
  %7 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.4 to i8*), i8* %6)
  %8 = call i8* @nish_str_concat(i8* %7, i8* bitcast ({ i64, [9 x i8] }* @.str.5 to i8*))
  %9 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 3, i64* %10, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 3, i64* %11, align 8, !alias.scope !10, !noalias !11, !tbaa !19
  %12 = bitcast [3 x i8*]* %arr.data to i8*
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %12, i8** %13, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %14 = bitcast i8* %12 to i8**
  %15 = getelementptr inbounds i8*, i8** %14, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8** %15, align 8, !alias.scope !11, !noalias !10, !tbaa !18
  %16 = getelementptr inbounds i8*, i8** %14, i64 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.7 to i8*), i8** %16, align 8, !alias.scope !11, !noalias !10, !tbaa !18
  %17 = getelementptr inbounds i8*, i8** %14, i64 2
  store i8* bitcast ({ i64, [4 x i8] }* @.str.8 to i8*), i8** %17, align 8, !alias.scope !11, !noalias !10, !tbaa !18
  %18 = call i64 @nish_arena_mark()
  %19 = call i8* @named(%struct.Event* %9, %struct.nish_array* %arr.hdr)
  %20 = call i8* @nish_arena_keep(i64 %18, i8* %19)
  %21 = call i8* @nish_str_concat(i8* %8, i8* %20)
  call void @nish_print(i8* %21)
  %22 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  %23 = call %struct.KeyInfo* @keyOf(%struct.Event* %22)
  store %struct.KeyInfo* %23, %struct.KeyInfo** %key.addr, align 8
  %24 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  %25 = call { i32, [1 x i64] } @later(%struct.Event* %24)
  store { i32, [1 x i64] } %25, { i32, [1 x i64] }* %read.addr, align 8
  %26 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  call void @ev_key(%struct.Event* %26, i32 1)
  %27 = load %struct.KeyInfo*, %struct.KeyInfo** %key.addr, align 8
  %28 = icmp eq %struct.KeyInfo* %27, null
  br i1 %28, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %29 = load %struct.KeyInfo*, %struct.KeyInfo** %key.addr, align 8
  %30 = getelementptr inbounds %struct.KeyInfo, %struct.KeyInfo* %29, i32 0, i32 0
  %31 = load i32, i32* %30, align 4
  br label %cond.end

cond.end:
  %32 = phi i32 [ 0, %cond.true ], [ %31, %cond.false ]
  %33 = call i8* @nish_str_from_i32(i32 %32)
  %34 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.9 to i8*), i8* %33)
  %35 = call i8* @nish_str_concat(i8* %34, i8* bitcast ({ i64, [9 x i8] }* @.str.10 to i8*))
  %36 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %read.addr, align 8
  %37 = call i32 @$ref.0.fr0.i32.0({ i32, [1 x i64] } %36)
  %38 = call i8* @nish_str_from_i32(i32 %37)
  %39 = call i8* @nish_str_concat(i8* %35, i8* %38)
  call void @nish_print(i8* %39)
  %40 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  %41 = call i32 @lastRead(%struct.Event* %40, i32 5)
  %42 = call i8* @nish_str_from_i32(i32 %41)
  %43 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.11 to i8*), i8* %42)
  %44 = call i8* @nish_str_concat(i8* %43, i8* bitcast ({ i64, [12 x i8] }* @.str.12 to i8*))
  %45 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  %46 = call i32 @lastKey(%struct.Event* %45, i32 7)
  %47 = call i8* @nish_str_from_i32(i32 %46)
  %48 = call i8* @nish_str_concat(i8* %44, i8* %47)
  call void @nish_print(i8* %48)
  %49 = bitcast %struct.Reading* %Reading.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %49, i8 0, i64 16, i1 false)
  store %struct.Reading* %Reading.obj, %struct.Reading** %r.addr, align 8
  %50 = call i8* @nish_alloc_struct(i64 8)
  %51 = bitcast i8* %50 to %struct.NumShort*
  %52 = getelementptr inbounds %struct.NumShort, %struct.NumShort* %51, i32 0, i32 0
  store i32 1, i32* %52, align 4
  %53 = getelementptr inbounds %struct.NumShort, %struct.NumShort* %51, i32 0, i32 1
  store i32 9, i32* %53, align 4
  store %struct.NumShort* %51, %struct.NumShort** %short.addr, align 8
  %54 = load %struct.Reading*, %struct.Reading** %r.addr, align 8
  %55 = load %struct.NumShort*, %struct.NumShort** %short.addr, align 8
  %56 = bitcast %struct.NumShort* %55 to %union.tagged*
  call void @put(%struct.Reading* %54, %union.tagged* %56)
  %57 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  %58 = call i32 @narrowed(%struct.Event* %57)
  %59 = call i8* @nish_str_from_i32(i32 %58)
  %60 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.13 to i8*), i8* %59)
  %61 = call i8* @nish_str_concat(i8* %60, i8* bitcast ({ i64, [11 x i8] }* @.str.14 to i8*))
  %62 = load %struct.Reading*, %struct.Reading** %r.addr, align 8
  %63 = call i32 @lastOf(%struct.Reading* %62, i32 3)
  %64 = call i8* @nish_str_from_i32(i32 %63)
  %65 = call i8* @nish_str_concat(i8* %61, i8* %64)
  call void @nish_print(i8* %65)
  %66 = bitcast %struct.Handle* %Handle.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %66, i8 0, i64 16, i1 false)
  %67 = call i32 @held(%struct.Handle* %Handle.obj, i32 5)
  %68 = call i8* @nish_str_from_i32(i32 %67)
  %69 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.15 to i8*), i8* %68)
  call void @nish_print(i8* %69)
  %70 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  %71 = call i8* @nish_alloc_struct(i64 16)
  %72 = bitcast i8* %71 to %struct.Link*
  %73 = call i8* @nish_alloc_struct(i64 16)
  %74 = bitcast i8* %73 to %struct.Link*
  %75 = call i8* @nish_alloc_struct(i64 16)
  %76 = bitcast i8* %75 to %struct.Link*
  call void @Link.constructor(%struct.Link* %76, i32 3, %struct.Link* null)
  call void @Link.constructor(%struct.Link* %74, i32 2, %struct.Link* %76)
  call void @Link.constructor(%struct.Link* %72, i32 1, %struct.Link* %74)
  %77 = call i32 @walk(%struct.Event* %70, %struct.Link* %72)
  %78 = call i8* @nish_str_from_i32(i32 %77)
  %79 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.16 to i8*), i8* %78)
  call void @nish_print(i8* %79)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal noundef i32 @later$arrow0(%union.tagged* noundef %e) #2 {
entry:
  %0 = getelementptr inbounds %union.tagged, %union.tagged* %e, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  %2 = icmp eq i32 %1, 1
  br i1 %2, label %cond.true, label %cond.false

cond.true:
  %3 = bitcast %union.tagged* %e to %struct.EvKey*
  %4 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %3, i32 0, i32 1
  %5 = load %struct.KeyInfo*, %struct.KeyInfo** %4, align 8
  %6 = getelementptr inbounds %struct.KeyInfo, %struct.KeyInfo* %5, i32 0, i32 0
  %7 = load i32, i32* %6, align 4
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %8 = phi i32 [ %7, %cond.true ], [ 0, %cond.false ]
  ret i32 %8
}

define internal noundef i32 @$ref.0.fr0.i32.0({ i32, [1 x i64] } %$env) #2 {
entry:
  %$t = extractvalue { i32, [1 x i64] } %$env, 0
  %0 = extractvalue { i32, [1 x i64] } %$env, 1, 0
  %1 = inttoptr i64 %0 to %union.tagged*
  %2 = call i32 @later$arrow0(%union.tagged* %1)
  ret i32 %2
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!20, !21, !22, !23, !24}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"ptr", !1, i64 0}
!4 = !{!"Link", !2, i64 0, !3, i64 8}
!5 = !{!4, !2, i64 0}
!6 = !{!4, !3, i64 8}
!7 = !{!"nish array"}
!8 = !{!"header", !7}
!9 = !{!"elements", !7}
!10 = !{!8}
!11 = !{!9}
!12 = !{!"header i64", !1, i64 0}
!13 = !{!"header ptr", !1, i64 0}
!14 = !{!"array header", !12, i64 0, !12, i64 8, !13, i64 16}
!15 = !{!14, !12, i64 0}
!16 = !{!14, !13, i64 16}
!17 = !{!"element ptr", !1, i64 0}
!18 = !{!17, !17, i64 0}
!19 = !{!14, !12, i64 8}
!20 = !{i32 8, !"cf-protection-branch", i32 1}
!21 = !{i32 8, !"cf-protection-return", i32 1}
!22 = !{i32 8, !"branch-target-enforcement", i32 1}
!23 = !{i32 8, !"sign-return-address", i32 1}
!24 = !{i32 4, !"probe-stack", !"inline-asm"}
