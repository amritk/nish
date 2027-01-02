%struct.Req = type { i8* }
%struct.Lit = type { i8* }
%struct.Self = type { i8*, %struct.Self* }
%struct.Listing = type { %struct.nish_array* }
%struct.Kept = type { i8* }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_result.arr.str.i32 = type { i1, %struct.nish_array*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"overwrite the rewound arena \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"build/mem_result_payload_holder_kept.txt\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"the payload of the file\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"pushReturn\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"pushSave\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"pushHand\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"literalReturn\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"literalSave\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"literalHand\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"storeReturn\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"storeSave\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"storeHand\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"objectReturn\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"objectSave\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"objectHand\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"fieldReturn\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"fieldSave\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"fieldHand\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"newReturn\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"newSave\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"newHand\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"constReturn\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"forOfSave\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"popReturn\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"popHand\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"sliceReturn\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"sliceSave\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"wholeReturn\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"aliasSave\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"renamedSave\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"popSave\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"passedSave\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"wrapped\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"captured \00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"selfStored \00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"selfField \00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"build/mem_result_payload_holder_kept_list\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"listed \00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"slice out of range: [\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c") of length \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #0
declare noundef i32 @nish_read_file(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #1
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare noundef i32 @nish_mkdir_status(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_readdir_list(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array** noundef nonnull nocapture writeonly) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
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

define internal void @Req.constructor(%struct.Req* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i8* noundef nonnull noalias readonly align 8 %body) #0 {
entry:
  %0 = getelementptr inbounds %struct.Req, %struct.Req* %this, i32 0, i32 0
  store i8* %body, i8** %0, align 8, !tbaa !4
  ret void
}

define internal void @Self.constructor(%struct.Self* noundef nonnull noalias align 8 dereferenceable(16) %this, i8* noundef nonnull noalias readonly align 8 %body) #0 {
entry:
  %0 = getelementptr inbounds %struct.Self, %struct.Self* %this, i32 0, i32 0
  store i8* %body, i8** %0, align 8, !tbaa !6
  %1 = getelementptr inbounds %struct.Self, %struct.Self* %this, i32 0, i32 1
  store %struct.Self* null, %struct.Self** %1, align 8, !tbaa !7
  %2 = getelementptr inbounds %struct.Self, %struct.Self* %this, i32 0, i32 1
  store %struct.Self* %this, %struct.Self** %2, align 8, !tbaa !7
  ret void
}

define internal void @Kept.constructor(%struct.Kept* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Kept, %struct.Kept* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %0, align 8, !tbaa !9
  ret void
}

define internal noundef i32 @churn() #1 {
entry:
  %junk.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %junk.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, 64
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load %struct.nish_array*, %struct.nish_array** %junk.addr, align 8
  %6 = load i32, i32* %i.addr, align 4
  %7 = call i8* @nish_str_from_i32(i32 %6)
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [29 x i8] }* @.str.1 to i8*), i8* %7)
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %12 = load i64, i64* %11, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %13 = icmp eq i64 %10, %12
  br i1 %13, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 8)
  br label %push.store

push.store:
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %16 = bitcast i8* %15 to i8**
  %17 = getelementptr inbounds i8*, i8** %16, i64 %10
  store i8* %8, i8** %17, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %18 = add i64 %10, 1
  store i64 %18, i64* %9, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %19 = trunc i64 %18 to i32
  br label %for.inc

for.inc:
  %20 = load i32, i32* %i.addr, align 4
  %21 = add nsw i32 %20, 1
  store i32 %21, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %22 = load %struct.nish_array*, %struct.nish_array** %junk.addr, align 8
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %25 = trunc i64 %24 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %25
}

define internal noundef nonnull align 8 i8* @pushReturn(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #1 {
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
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*)

if.end:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %7 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %9, i8** %18, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %20 = trunc i64 %19 to i32
  %21 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %24 = icmp ult i64 0, %23
  br i1 %24, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %23)
  unreachable

bounds.ok:
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %26 = load i8*, i8** %25, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %27 = bitcast i8* %26 to i8**
  %28 = getelementptr inbounds i8*, i8** %27, i64 0
  %29 = load i8*, i8** %28, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  call void @nish_arena_release(i64 %arena.mark)
  ret i8* %29
}

define internal noundef i32 @pushSave(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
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
  store i64 0, i64* %4, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %7 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %9, i8** %18, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %20 = trunc i64 %19 to i32
  %21 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %24 = icmp ult i64 0, %23
  br i1 %24, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %23)
  unreachable

bounds.ok:
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %26 = load i8*, i8** %25, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %27 = bitcast i8* %26 to i8**
  %28 = getelementptr inbounds i8*, i8** %27, i64 0
  %29 = load i8*, i8** %28, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %30 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %29, i8** %30, align 8, !tbaa !9
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1
}

define internal noundef i32 @pushHand(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %into) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %7 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %9, i8** %18, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %20 = trunc i64 %19 to i32
  %21 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %24 = icmp ult i64 0, %23
  br i1 %24, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %23)
  unreachable

bounds.ok:
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %26 = load i8*, i8** %25, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %27 = bitcast i8* %26 to i8**
  %28 = getelementptr inbounds i8*, i8** %27, i64 0
  %29 = load i8*, i8** %28, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 0
  %31 = load i64, i64* %30, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 1
  %33 = load i64, i64* %32, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %34 = icmp eq i64 %31, %33
  br i1 %34, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %into, i64 8)
  br label %push.store.1

push.store.1:
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %37 = bitcast i8* %36 to i8**
  %38 = getelementptr inbounds i8*, i8** %37, i64 %31
  store i8* %29, i8** %38, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %39 = add i64 %31, 1
  store i64 %39, i64* %30, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %40 = trunc i64 %39 to i32
  ret i32 1
}

define internal noundef nonnull align 8 i8* @literalReturn(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #2 {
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
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*)

if.end:
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %6, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %7, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %8 = bitcast [1 x i8*]* %arr.data to i8*
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %8, i8** %9, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %10 = bitcast i8* %8 to i8**
  %11 = getelementptr inbounds i8*, i8** %10, i64 0
  store i8* %5, i8** %11, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %12 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %15 = bitcast i8* %14 to i8**
  %16 = getelementptr inbounds i8*, i8** %15, i64 0
  %17 = load i8*, i8** %16, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  ret i8* %17
}

define internal noundef i32 @literalSave(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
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
  store i64 1, i64* %6, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %7, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %8 = bitcast [1 x i8*]* %arr.data to i8*
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %8, i8** %9, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %10 = bitcast i8* %8 to i8**
  %11 = getelementptr inbounds i8*, i8** %10, i64 0
  store i8* %5, i8** %11, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %12 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %15 = bitcast i8* %14 to i8**
  %16 = getelementptr inbounds i8*, i8** %15, i64 0
  %17 = load i8*, i8** %16, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %18 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %17, i8** %18, align 8, !tbaa !9
  ret i32 1
}

define internal noundef i32 @literalHand(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %into) #0 {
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
  store i64 1, i64* %6, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %7, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %8 = bitcast [1 x i8*]* %arr.data to i8*
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %8, i8** %9, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %10 = bitcast i8* %8 to i8**
  %11 = getelementptr inbounds i8*, i8** %10, i64 0
  store i8* %5, i8** %11, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %12 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %15 = bitcast i8* %14 to i8**
  %16 = getelementptr inbounds i8*, i8** %15, i64 0
  %17 = load i8*, i8** %16, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 1
  %21 = load i64, i64* %20, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %22 = icmp eq i64 %19, %21
  br i1 %22, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %into, i64 8)
  br label %push.store

push.store:
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %25 = bitcast i8* %24 to i8**
  %26 = getelementptr inbounds i8*, i8** %25, i64 %19
  store i8* %17, i8** %26, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %27 = add i64 %19, 1
  store i64 %27, i64* %18, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %28 = trunc i64 %27 to i32
  ret i32 1
}

define internal noundef nonnull align 8 i8* @storeReturn(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #0 {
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
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*)

if.end:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %4, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %5, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %6 = bitcast [1 x i8*]* %arr.data to i8*
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %6, i8** %7, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %8 = bitcast i8* %6 to i8**
  %9 = getelementptr inbounds i8*, i8** %8, i64 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %9, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %10 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %12 = load i8*, i8** %11, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %15 = bitcast i8* %14 to i8**
  %16 = getelementptr inbounds i8*, i8** %15, i64 0
  store i8* %12, i8** %16, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %17 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %20 = bitcast i8* %19 to i8**
  %21 = getelementptr inbounds i8*, i8** %20, i64 0
  %22 = load i8*, i8** %21, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  ret i8* %22
}

define internal noundef i32 @storeSave(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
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
  store i64 1, i64* %4, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %5, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %6 = bitcast [1 x i8*]* %arr.data to i8*
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %6, i8** %7, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %8 = bitcast i8* %6 to i8**
  %9 = getelementptr inbounds i8*, i8** %8, i64 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %9, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %10 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %12 = load i8*, i8** %11, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %15 = bitcast i8* %14 to i8**
  %16 = getelementptr inbounds i8*, i8** %15, i64 0
  store i8* %12, i8** %16, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %17 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %20 = bitcast i8* %19 to i8**
  %21 = getelementptr inbounds i8*, i8** %20, i64 0
  %22 = load i8*, i8** %21, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %23 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %22, i8** %23, align 8, !tbaa !9
  ret i32 1
}

define internal noundef i32 @storeHand(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %into) #0 {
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
  store i64 1, i64* %4, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %5, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %6 = bitcast [1 x i8*]* %arr.data to i8*
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %6, i8** %7, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %8 = bitcast i8* %6 to i8**
  %9 = getelementptr inbounds i8*, i8** %8, i64 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %9, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %10 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %12 = load i8*, i8** %11, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %15 = bitcast i8* %14 to i8**
  %16 = getelementptr inbounds i8*, i8** %15, i64 0
  store i8* %12, i8** %16, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %17 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %20 = bitcast i8* %19 to i8**
  %21 = getelementptr inbounds i8*, i8** %20, i64 0
  %22 = load i8*, i8** %21, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 1
  %26 = load i64, i64* %25, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %27 = icmp eq i64 %24, %26
  br i1 %27, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %into, i64 8)
  br label %push.store

push.store:
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 2
  %29 = load i8*, i8** %28, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %30 = bitcast i8* %29 to i8**
  %31 = getelementptr inbounds i8*, i8** %30, i64 %24
  store i8* %22, i8** %31, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %32 = add i64 %24, 1
  store i64 %32, i64* %23, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %33 = trunc i64 %32 to i32
  ret i32 1
}

define internal noundef nonnull align 8 i8* @objectReturn(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #2 {
entry:
  %o.addr = alloca %struct.Lit*, align 8
  %Lit.obj = alloca %struct.Lit, align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*)

if.end:
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.Lit, %struct.Lit* %Lit.obj, i32 0, i32 0
  store i8* %5, i8** %6, align 8
  store %struct.Lit* %Lit.obj, %struct.Lit** %o.addr, align 8
  %7 = load %struct.Lit*, %struct.Lit** %o.addr, align 8
  %8 = getelementptr inbounds %struct.Lit, %struct.Lit* %7, i32 0, i32 0
  %9 = load i8*, i8** %8, align 8
  ret i8* %9
}

define internal noundef i32 @objectSave(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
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
  %10 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %9, i8** %10, align 8, !tbaa !9
  ret i32 1
}

define internal noundef i32 @objectHand(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %into) #0 {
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
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %into, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %9, i8** %18, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %20 = trunc i64 %19 to i32
  ret i32 1
}

define internal noundef nonnull align 8 i8* @fieldReturn(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #2 {
entry:
  %o.addr = alloca %struct.Lit*, align 8
  %Lit.obj = alloca %struct.Lit, align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*)

if.end:
  %4 = getelementptr inbounds %struct.Lit, %struct.Lit* %Lit.obj, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %4, align 8
  store %struct.Lit* %Lit.obj, %struct.Lit** %o.addr, align 8
  %5 = load %struct.Lit*, %struct.Lit** %o.addr, align 8
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %7 = load i8*, i8** %6, align 8
  %8 = getelementptr inbounds %struct.Lit, %struct.Lit* %5, i32 0, i32 0
  store i8* %7, i8** %8, align 8
  %9 = load %struct.Lit*, %struct.Lit** %o.addr, align 8
  %10 = getelementptr inbounds %struct.Lit, %struct.Lit* %9, i32 0, i32 0
  %11 = load i8*, i8** %10, align 8
  ret i8* %11
}

define internal noundef i32 @fieldSave(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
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
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %4, align 8
  store %struct.Lit* %Lit.obj, %struct.Lit** %o.addr, align 8
  %5 = load %struct.Lit*, %struct.Lit** %o.addr, align 8
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %7 = load i8*, i8** %6, align 8
  %8 = getelementptr inbounds %struct.Lit, %struct.Lit* %5, i32 0, i32 0
  store i8* %7, i8** %8, align 8
  %9 = load %struct.Lit*, %struct.Lit** %o.addr, align 8
  %10 = getelementptr inbounds %struct.Lit, %struct.Lit* %9, i32 0, i32 0
  %11 = load i8*, i8** %10, align 8
  %12 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %11, i8** %12, align 8, !tbaa !9
  ret i32 1
}

define internal noundef i32 @fieldHand(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %into) #0 {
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
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %4, align 8
  store %struct.Lit* %Lit.obj, %struct.Lit** %o.addr, align 8
  %5 = load %struct.Lit*, %struct.Lit** %o.addr, align 8
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %7 = load i8*, i8** %6, align 8
  %8 = getelementptr inbounds %struct.Lit, %struct.Lit* %5, i32 0, i32 0
  store i8* %7, i8** %8, align 8
  %9 = load %struct.Lit*, %struct.Lit** %o.addr, align 8
  %10 = getelementptr inbounds %struct.Lit, %struct.Lit* %9, i32 0, i32 0
  %11 = load i8*, i8** %10, align 8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 1
  %15 = load i64, i64* %14, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %16 = icmp eq i64 %13, %15
  br i1 %16, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %into, i64 8)
  br label %push.store

push.store:
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %19 = bitcast i8* %18 to i8**
  %20 = getelementptr inbounds i8*, i8** %19, i64 %13
  store i8* %11, i8** %20, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %21 = add i64 %13, 1
  store i64 %21, i64* %12, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %22 = trunc i64 %21 to i32
  ret i32 1
}

define internal noundef nonnull align 8 i8* @newReturn(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #0 {
entry:
  %Req.obj = alloca %struct.Req, align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*)

if.end:
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %5 = load i8*, i8** %4, align 8
  call void @Req.constructor(%struct.Req* %Req.obj, i8* %5)
  %6 = getelementptr inbounds %struct.Req, %struct.Req* %Req.obj, i32 0, i32 0
  %7 = load i8*, i8** %6, align 8, !tbaa !4
  ret i8* %7
}

define internal noundef i32 @newSave(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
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
  %8 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %7, i8** %8, align 8, !tbaa !9
  ret i32 1
}

define internal noundef i32 @newHand(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %into) #0 {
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
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 1
  %11 = load i64, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %12 = icmp eq i64 %9, %11
  br i1 %12, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %into, i64 8)
  br label %push.store

push.store:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %15 = bitcast i8* %14 to i8**
  %16 = getelementptr inbounds i8*, i8** %15, i64 %9
  store i8* %7, i8** %16, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %17 = add i64 %9, 1
  store i64 %17, i64* %8, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %18 = trunc i64 %17 to i32
  ret i32 1
}

define internal noundef nonnull align 8 i8* @constReturn(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #1 {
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
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*)

if.end:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %7 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %9, i8** %18, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %20 = trunc i64 %19 to i32
  %21 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %24 = icmp ult i64 0, %23
  br i1 %24, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %23)
  unreachable

bounds.ok:
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %26 = load i8*, i8** %25, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %27 = bitcast i8* %26 to i8**
  %28 = getelementptr inbounds i8*, i8** %27, i64 0
  %29 = load i8*, i8** %28, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  store i8* %29, i8** %s.addr, align 8
  %30 = load i8*, i8** %s.addr, align 8
  call void @nish_arena_release(i64 %arena.mark)
  ret i8* %30
}

define internal noundef i32 @forOfSave(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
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
  store i64 0, i64* %4, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %7 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %9, i8** %18, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %20 = trunc i64 %19 to i32
  %21 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %22 = load i64, i64* %forof.idx, align 8
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %25 = icmp ult i64 %22, %24
  br i1 %25, label %forof.body, label %forof.end

forof.body:
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %28 = bitcast i8* %27 to i8**
  %29 = getelementptr inbounds i8*, i8** %28, i64 %22
  %30 = load i8*, i8** %29, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  store i8* %30, i8** %s.addr, align 8
  %31 = load i8*, i8** %s.addr, align 8
  %32 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %31, i8** %32, align 8, !tbaa !9
  br label %forof.inc

forof.inc:
  %33 = load i64, i64* %forof.idx, align 8
  %34 = add i64 %33, 1
  store i64 %34, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1
}

define internal noundef nonnull align 8 i8* @popReturn(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #1 {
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
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*)

if.end:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %7 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %9, i8** %18, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %20 = trunc i64 %19 to i32
  %21 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %24 = icmp eq i64 %23, 0
  br i1 %24, label %pop.empty, label %pop.ok

pop.empty:
  call void @nish_panic_index(i64 0, i64 0)
  unreachable

pop.ok:
  %25 = sub i64 %23, 1
  store i64 %25, i64* %22, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %28 = bitcast i8* %27 to i8**
  %29 = getelementptr inbounds i8*, i8** %28, i64 %25
  %30 = load i8*, i8** %29, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  store i8* %30, i8** %s.addr, align 8
  %31 = load i8*, i8** %s.addr, align 8
  call void @nish_arena_release(i64 %arena.mark)
  ret i8* %31
}

define internal noundef i32 @popHand(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %into) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %7 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %9, i8** %18, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %20 = trunc i64 %19 to i32
  %21 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %24 = icmp eq i64 %23, 0
  br i1 %24, label %pop.empty, label %pop.ok

pop.empty:
  call void @nish_panic_index(i64 0, i64 0)
  unreachable

pop.ok:
  %25 = sub i64 %23, 1
  store i64 %25, i64* %22, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %28 = bitcast i8* %27 to i8**
  %29 = getelementptr inbounds i8*, i8** %28, i64 %25
  %30 = load i8*, i8** %29, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 0
  %32 = load i64, i64* %31, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 1
  %34 = load i64, i64* %33, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %35 = icmp eq i64 %32, %34
  br i1 %35, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %into, i64 8)
  br label %push.store.1

push.store.1:
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 2
  %37 = load i8*, i8** %36, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %38 = bitcast i8* %37 to i8**
  %39 = getelementptr inbounds i8*, i8** %38, i64 %32
  store i8* %30, i8** %39, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %40 = add i64 %32, 1
  store i64 %40, i64* %31, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %41 = trunc i64 %40 to i32
  ret i32 1
}

define internal noundef nonnull align 8 i8* @sliceReturn(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %b.addr = alloca %struct.nish_array*, align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*)

if.end:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %7 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %9, i8** %18, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %20 = trunc i64 %19 to i32
  %21 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %22 = call %struct.nish_array* @nish.sliceFrom$str(%struct.nish_array* %21, i32 0)
  store %struct.nish_array* %22, %struct.nish_array** %b.addr, align 8
  %23 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  %25 = load i64, i64* %24, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %26 = icmp ult i64 0, %25
  br i1 %26, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %25)
  unreachable

bounds.ok:
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %28 = load i8*, i8** %27, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %29 = bitcast i8* %28 to i8**
  %30 = getelementptr inbounds i8*, i8** %29, i64 0
  %31 = load i8*, i8** %30, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  ret i8* %31
}

define internal noundef i32 @sliceSave(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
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
  store i64 0, i64* %4, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %7 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %9, i8** %18, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %20 = trunc i64 %19 to i32
  %21 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %22 = call %struct.nish_array* @nish.sliceFrom$str(%struct.nish_array* %21, i32 0)
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %25 = icmp ult i64 0, %24
  br i1 %25, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %24)
  unreachable

bounds.ok:
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %28 = bitcast i8* %27 to i8**
  %29 = getelementptr inbounds i8*, i8** %28, i64 0
  %30 = load i8*, i8** %29, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %31 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %30, i8** %31, align 8, !tbaa !9
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @wholeReturn(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #0 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_array*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 0, i64* %6, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  store i64 0, i64* %7, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  store i8* null, i8** %8, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  ret %struct.nish_array* %5

if.end:
  %9 = call i8* @nish_alloc_struct(i64 24)
  %10 = bitcast i8* %9 to %struct.nish_array*
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  store i64 0, i64* %11, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 1
  store i64 0, i64* %12, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  store i8* null, i8** %13, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  store %struct.nish_array* %10, %struct.nish_array** %a.addr, align 8
  %14 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %16 = load i8*, i8** %15, align 8
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  %18 = load i64, i64* %17, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 1
  %20 = load i64, i64* %19, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %21 = icmp eq i64 %18, %20
  br i1 %21, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %14, i64 8)
  br label %push.store

push.store:
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %24 = bitcast i8* %23 to i8**
  %25 = getelementptr inbounds i8*, i8** %24, i64 %18
  store i8* %16, i8** %25, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %26 = add i64 %18, 1
  store i64 %26, i64* %17, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %27 = trunc i64 %26 to i32
  %28 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  ret %struct.nish_array* %28
}

define internal noundef i32 @renamedSave(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull align 8 dereferenceable(8) %k) #0 {
entry:
  %to.addr = alloca %struct.Kept*, align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  store %struct.Kept* %k, %struct.Kept** %to.addr, align 8
  %4 = load %struct.Kept*, %struct.Kept** %to.addr, align 8
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %6 = load i8*, i8** %5, align 8
  %7 = getelementptr inbounds %struct.Kept, %struct.Kept* %4, i32 0, i32 0
  store i8* %6, i8** %7, align 8, !tbaa !9
  ret i32 1
}

define internal noundef i32 @aliasSave(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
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
  store i64 0, i64* %4, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %7 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %9, i8** %18, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %20 = trunc i64 %19 to i32
  %21 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  store %struct.nish_array* %21, %struct.nish_array** %b.addr, align 8
  %22 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %25 = icmp ult i64 0, %24
  br i1 %25, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %24)
  unreachable

bounds.ok:
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %28 = bitcast i8* %27 to i8**
  %29 = getelementptr inbounds i8*, i8** %28, i64 0
  %30 = load i8*, i8** %29, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %31 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %30, i8** %31, align 8, !tbaa !9
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1
}

define internal noundef nonnull align 8 i8* @byPushReturn(i8* noundef nonnull noalias readonly align 8 nocapture %path) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i64 @nish_arena_mark()
  %9 = call i8* @pushReturn(%struct.nish_result.str.i32* %3)
  %10 = call i8* @nish_arena_keep(i64 %8, i8* %9)
  ret i8* %10
}

define internal noundef i32 @byPushSave(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i32 @pushSave(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret i32 %8
}

define internal noundef i32 @byPushHand(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %into) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i32 @pushHand(%struct.nish_result.str.i32* %3, %struct.nish_array* %into)
  ret i32 %8
}

define internal noundef nonnull align 8 i8* @byLiteralReturn(i8* noundef nonnull noalias readonly align 8 nocapture %path) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i8* @literalReturn(%struct.nish_result.str.i32* %3)
  ret i8* %8
}

define internal noundef i32 @byLiteralSave(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i32 @literalSave(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret i32 %8
}

define internal noundef i32 @byLiteralHand(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %into) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i32 @literalHand(%struct.nish_result.str.i32* %3, %struct.nish_array* %into)
  ret i32 %8
}

define internal noundef nonnull align 8 i8* @byStoreReturn(i8* noundef nonnull noalias readonly align 8 nocapture %path) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i8* @storeReturn(%struct.nish_result.str.i32* %3)
  ret i8* %8
}

define internal noundef i32 @byStoreSave(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i32 @storeSave(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret i32 %8
}

define internal noundef i32 @byStoreHand(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %into) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i32 @storeHand(%struct.nish_result.str.i32* %3, %struct.nish_array* %into)
  ret i32 %8
}

define internal noundef nonnull align 8 i8* @byObjectReturn(i8* noundef nonnull noalias readonly align 8 nocapture %path) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i8* @objectReturn(%struct.nish_result.str.i32* %3)
  ret i8* %8
}

define internal noundef i32 @byObjectSave(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i32 @objectSave(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret i32 %8
}

define internal noundef i32 @byObjectHand(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %into) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i32 @objectHand(%struct.nish_result.str.i32* %3, %struct.nish_array* %into)
  ret i32 %8
}

define internal noundef nonnull align 8 i8* @byFieldReturn(i8* noundef nonnull noalias readonly align 8 nocapture %path) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i8* @fieldReturn(%struct.nish_result.str.i32* %3)
  ret i8* %8
}

define internal noundef i32 @byFieldSave(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i32 @fieldSave(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret i32 %8
}

define internal noundef i32 @byFieldHand(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %into) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i32 @fieldHand(%struct.nish_result.str.i32* %3, %struct.nish_array* %into)
  ret i32 %8
}

define internal noundef nonnull align 8 i8* @byNewReturn(i8* noundef nonnull noalias readonly align 8 nocapture %path) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i8* @newReturn(%struct.nish_result.str.i32* %3)
  ret i8* %8
}

define internal noundef i32 @byNewSave(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i32 @newSave(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret i32 %8
}

define internal noundef i32 @byNewHand(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %into) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i32 @newHand(%struct.nish_result.str.i32* %3, %struct.nish_array* %into)
  ret i32 %8
}

define internal noundef nonnull align 8 i8* @byConstReturn(i8* noundef nonnull noalias readonly align 8 nocapture %path) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i64 @nish_arena_mark()
  %9 = call i8* @constReturn(%struct.nish_result.str.i32* %3)
  %10 = call i8* @nish_arena_keep(i64 %8, i8* %9)
  ret i8* %10
}

define internal noundef i32 @byForOfSave(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i32 @forOfSave(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret i32 %8
}

define internal noundef nonnull align 8 i8* @byPopReturn(i8* noundef nonnull noalias readonly align 8 nocapture %path) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i64 @nish_arena_mark()
  %9 = call i8* @popReturn(%struct.nish_result.str.i32* %3)
  %10 = call i8* @nish_arena_keep(i64 %8, i8* %9)
  ret i8* %10
}

define internal noundef i32 @byPopHand(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %into) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i32 @popHand(%struct.nish_result.str.i32* %3, %struct.nish_array* %into)
  ret i32 %8
}

define internal noundef nonnull align 8 i8* @bySliceReturn(i8* noundef nonnull noalias readonly align 8 nocapture %path) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i64 @nish_arena_mark()
  %9 = call i8* @sliceReturn(%struct.nish_result.str.i32* %3)
  %10 = call i8* @nish_arena_keep(i64 %8, i8* %9)
  ret i8* %10
}

define internal noundef i32 @bySliceSave(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i32 @sliceSave(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret i32 %8
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @byWholeReturn(i8* noundef nonnull noalias readonly align 8 nocapture %path) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call %struct.nish_array* @wholeReturn(%struct.nish_result.str.i32* %3)
  ret %struct.nish_array* %8
}

define internal noundef i32 @byAliasSave(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i32 @aliasSave(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret i32 %8
}

define internal noundef i32 @byRenamedSave(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull align 8 dereferenceable(8) %k) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i32 @renamedSave(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret i32 %8
}

define internal noundef i32 @popSave(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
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
  store i64 0, i64* %4, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %7 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %9, i8** %18, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %20 = trunc i64 %19 to i32
  %21 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %24 = icmp eq i64 %23, 0
  br i1 %24, label %pop.empty, label %pop.ok

pop.empty:
  call void @nish_panic_index(i64 0, i64 0)
  unreachable

pop.ok:
  %25 = sub i64 %23, 1
  store i64 %25, i64* %22, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %28 = bitcast i8* %27 to i8**
  %29 = getelementptr inbounds i8*, i8** %28, i64 %25
  %30 = load i8*, i8** %29, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %31 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %30, i8** %31, align 8, !tbaa !9
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1
}

define internal noundef i32 @byPopSave(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i32 @popSave(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret i32 %8
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @stash(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %a, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %2 = icmp ult i64 0, %1
  br i1 %2, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %1)
  unreachable

bounds.ok:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %5 = bitcast i8* %4 to i8**
  %6 = getelementptr inbounds i8*, i8** %5, i64 0
  %7 = load i8*, i8** %6, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %8 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %7, i8** %8, align 8, !tbaa !9
  ret %struct.nish_array* %a
}

define internal noundef i32 @passedSave(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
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
  store i64 0, i64* %4, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %7 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %9, i8** %18, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %20 = trunc i64 %19 to i32
  %21 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %22 = call %struct.nish_array* @stash(%struct.nish_array* %21, %struct.Kept* %k)
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %25 = trunc i64 %24 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %25
}

define internal noundef i32 @byPassedSave(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i32 @passedSave(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret i32 %8
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @wrapped(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #1 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 1, i64* %2, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 1, i64* %3, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %4 = call i8* @nish_alloc_struct(i64 8)
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* %4, i8** %5, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %6 = bitcast i8* %4 to i8**
  %7 = getelementptr inbounds i8*, i8** %6, i64 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %7, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  store %struct.nish_array* %1, %struct.nish_array** %out.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 true)
  br i1 %10, label %if.then, label %if.end

if.then:
  %11 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %13 = load i8*, i8** %12, align 8
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 0
  %15 = load i64, i64* %14, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %16 = icmp ult i64 0, %15
  br i1 %16, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %15)
  unreachable

bounds.ok:
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %19 = bitcast i8* %18 to i8**
  %20 = getelementptr inbounds i8*, i8** %19, i64 0
  store i8* %13, i8** %20, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  br label %if.end

if.end:
  %21 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %21
}

define internal noundef i32 @byWrapped(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call %struct.nish_array* @wrapped(%struct.nish_result.str.i32* %3)
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %11 = icmp ult i64 0, %10
  br i1 %11, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %10)
  unreachable

bounds.ok:
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %14 = bitcast i8* %13 to i8**
  %15 = getelementptr inbounds i8*, i8** %14, i64 0
  %16 = load i8*, i8** %15, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %17 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %16, i8** %17, align 8, !tbaa !9
  ret i32 1
}

define internal noundef i32 @captured(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %size.addr = alloca { i32, [1 x i64] }, align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !9
  %6 = bitcast i8* %5 to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  ret i32 %8

if.end:
  %9 = call i8* @nish_alloc_struct(i64 24)
  %10 = bitcast i8* %9 to %struct.nish_array*
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  store i64 0, i64* %11, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 1
  store i64 0, i64* %12, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  store i8* null, i8** %13, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  store %struct.nish_array* %10, %struct.nish_array** %a.addr, align 8
  %14 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %16 = load i8*, i8** %15, align 8
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  %18 = load i64, i64* %17, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 1
  %20 = load i64, i64* %19, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %21 = icmp eq i64 %18, %20
  br i1 %21, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %14, i64 8)
  br label %push.store

push.store:
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %24 = bitcast i8* %23 to i8**
  %25 = getelementptr inbounds i8*, i8** %24, i64 %18
  store i8* %16, i8** %25, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %26 = add i64 %18, 1
  store i64 %26, i64* %17, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %27 = trunc i64 %26 to i32
  %28 = insertvalue { i32, [1 x i64] } zeroinitializer, i32 1, 0
  %29 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %30 = ptrtoint %struct.nish_array* %29 to i64
  %31 = insertvalue { i32, [1 x i64] } %28, i64 %30, 1, 0
  store { i32, [1 x i64] } %31, { i32, [1 x i64] }* %size.addr, align 8
  %32 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %size.addr, align 8
  %33 = call i32 @$ref.0.fr0.i32.0({ i32, [1 x i64] } %32)
  ret i32 %33
}

define internal noundef i32 @byCaptured(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i32 @captured(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret i32 %8
}

define internal noundef i32 @selfStored(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !9
  %6 = bitcast i8* %5 to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  ret i32 %8

if.end:
  %9 = call i8* @nish_alloc_struct(i64 16)
  %10 = bitcast i8* %9 to %struct.Self*
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %12 = load i8*, i8** %11, align 8
  call void @Self.constructor(%struct.Self* %10, i8* %12)
  %13 = getelementptr inbounds %struct.Self, %struct.Self* %10, i32 0, i32 1
  %14 = load %struct.Self*, %struct.Self** %13, align 8, !tbaa !7
  %15 = icmp eq %struct.Self* %14, null
  br i1 %15, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %16 = phi i32 [ 1, %cond.true ], [ 2, %cond.false ]
  ret i32 %16
}

define internal noundef i32 @bySelfStored(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i32 @selfStored(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret i32 %8
}

define internal noundef i32 @selfField(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %q.addr = alloca %struct.Self*, align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !9
  %6 = bitcast i8* %5 to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  ret i32 %8

if.end:
  %9 = call i8* @nish_alloc_struct(i64 16)
  %10 = bitcast i8* %9 to %struct.Self*
  call void @Self.constructor(%struct.Self* %10, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  store %struct.Self* %10, %struct.Self** %q.addr, align 8
  %11 = load %struct.Self*, %struct.Self** %q.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %13 = load i8*, i8** %12, align 8
  %14 = getelementptr inbounds %struct.Self, %struct.Self* %11, i32 0, i32 0
  store i8* %13, i8** %14, align 8, !tbaa !6
  %15 = load %struct.Self*, %struct.Self** %q.addr, align 8
  %16 = getelementptr inbounds %struct.Self, %struct.Self* %15, i32 0, i32 0
  %17 = load i8*, i8** %16, align 8, !tbaa !6
  %18 = bitcast i8* %17 to i64*
  %19 = load i64, i64* %18, align 8
  %20 = trunc i64 %19 to i32
  ret i32 %20
}

define internal noundef i32 @bySelfField(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #1 {
entry:
  %read.out = alloca i8*, align 8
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
  %8 = call i32 @selfField(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret i32 %8
}

define internal noundef i32 @listed(%struct.nish_result.arr.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #2 {
entry:
  %o.addr = alloca %struct.Listing*, align 8
  %Listing.obj = alloca %struct.Listing, align 8
  %0 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %r, i32 0, i32 1
  %5 = load %struct.nish_array*, %struct.nish_array** %4, align 8
  %6 = getelementptr inbounds %struct.Listing, %struct.Listing* %Listing.obj, i32 0, i32 0
  store %struct.nish_array* %5, %struct.nish_array** %6, align 8
  store %struct.Listing* %Listing.obj, %struct.Listing** %o.addr, align 8
  %7 = load %struct.Listing*, %struct.Listing** %o.addr, align 8
  %8 = getelementptr inbounds %struct.Listing, %struct.Listing* %7, i32 0, i32 0
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %12 = trunc i64 %11 to i32
  ret i32 %12
}

define internal noundef i32 @byListed(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %into) #1 {
entry:
  %read.out = alloca %struct.nish_array*, align 8
  %0 = call i32 @nish_readdir_list(i8* %path, %struct.nish_array** %read.out)
  %1 = load %struct.nish_array*, %struct.nish_array** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.arr.str.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 1
  store %struct.nish_array* %1, %struct.nish_array** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  %8 = call i32 @listed(%struct.nish_result.arr.str.i32* %3)
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %11 = trunc i64 %10 to i32
  %12 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %8, i32 %11)
  %13 = extractvalue { i32, i1 } %12, 0
  %14 = extractvalue { i32, i1 } %12, 1
  br i1 %14, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %13

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @show(i8* noundef nonnull noalias readonly align 8 nocapture %label, i8* noundef nonnull noalias readonly align 8 nocapture %text) #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @churn()
  %1 = call i8* @nish_str_concat(i8* %label, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %2 = call i8* @nish_str_concat(i8* %1, i8* %text)
  call void @nish_print(i8* %2)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define void @nish_main() #1 {
entry:
  %path.addr = alloca i8*, align 8
  %k.addr = alloca %struct.Kept*, align 8
  %into.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %whole.addr = alloca %struct.nish_array*, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [41 x i8] }* @.str.3 to i8*), i8** %path.addr, align 8
  %0 = call i8* @nish_alloc_struct(i64 8)
  %1 = bitcast i8* %0 to %struct.Kept*
  call void @Kept.constructor(%struct.Kept* %1)
  store %struct.Kept* %1, %struct.Kept** %k.addr, align 8
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %into.addr, align 8
  %5 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*))
  %6 = icmp eq i32 %5, 0
  %7 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %6, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %5, i32* %8, align 4
  %9 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = call i1 @llvm.expect.i1(i1 %10, i1 true)
  %12 = load i8*, i8** %path.addr, align 8
  %13 = call i32 @nish_write_file(i8* %12, i8* bitcast ({ i64, [24 x i8] }* @.str.5 to i8*))
  %14 = icmp eq i32 %13, 0
  %15 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %14, i1* %15, align 1
  %16 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %13, i32* %16, align 4
  %17 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %18 = load i1, i1* %17, align 1
  %19 = call i1 @llvm.expect.i1(i1 %18, i1 true)
  %20 = select i1 %19, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  call void @nish_print(i8* %20)
  %21 = load i8*, i8** %path.addr, align 8
  %22 = call i64 @nish_arena_mark()
  %23 = call i8* @byPushReturn(i8* %21)
  %24 = call i8* @nish_arena_keep(i64 %22, i8* %23)
  call void @show(i8* bitcast ({ i64, [11 x i8] }* @.str.8 to i8*), i8* %24)
  %25 = load i8*, i8** %path.addr, align 8
  %26 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %27 = call i32 @byPushSave(i8* %25, %struct.Kept* %26)
  %28 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %29 = getelementptr inbounds %struct.Kept, %struct.Kept* %28, i32 0, i32 0
  %30 = load i8*, i8** %29, align 8, !tbaa !9
  call void @show(i8* bitcast ({ i64, [9 x i8] }* @.str.9 to i8*), i8* %30)
  %31 = load i8*, i8** %path.addr, align 8
  %32 = load %struct.nish_array*, %struct.nish_array** %into.addr, align 8
  %33 = call i32 @byPushHand(i8* %31, %struct.nish_array* %32)
  %34 = load %struct.nish_array*, %struct.nish_array** %into.addr, align 8
  %35 = load %struct.nish_array*, %struct.nish_array** %into.addr, align 8
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 0
  %37 = load i64, i64* %36, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %38 = trunc i64 %37 to i32
  %39 = sub nsw i32 %38, 1
  %40 = sext i32 %39 to i64
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 0
  %42 = load i64, i64* %41, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %43 = icmp ult i64 %40, %42
  br i1 %43, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %40, i64 %42)
  unreachable

bounds.ok:
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 2
  %45 = load i8*, i8** %44, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %46 = bitcast i8* %45 to i8**
  %47 = getelementptr inbounds i8*, i8** %46, i64 %40
  %48 = load i8*, i8** %47, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  call void @show(i8* bitcast ({ i64, [9 x i8] }* @.str.10 to i8*), i8* %48)
  %49 = load i8*, i8** %path.addr, align 8
  %50 = call i64 @nish_arena_mark()
  %51 = call i8* @byLiteralReturn(i8* %49)
  %52 = call i8* @nish_arena_keep(i64 %50, i8* %51)
  call void @show(i8* bitcast ({ i64, [14 x i8] }* @.str.11 to i8*), i8* %52)
  %53 = load i8*, i8** %path.addr, align 8
  %54 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %55 = call i32 @byLiteralSave(i8* %53, %struct.Kept* %54)
  %56 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %57 = getelementptr inbounds %struct.Kept, %struct.Kept* %56, i32 0, i32 0
  %58 = load i8*, i8** %57, align 8, !tbaa !9
  call void @show(i8* bitcast ({ i64, [12 x i8] }* @.str.12 to i8*), i8* %58)
  %59 = load i8*, i8** %path.addr, align 8
  %60 = load %struct.nish_array*, %struct.nish_array** %into.addr, align 8
  %61 = call i32 @byLiteralHand(i8* %59, %struct.nish_array* %60)
  %62 = load %struct.nish_array*, %struct.nish_array** %into.addr, align 8
  %63 = load %struct.nish_array*, %struct.nish_array** %into.addr, align 8
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 0
  %65 = load i64, i64* %64, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %66 = trunc i64 %65 to i32
  %67 = sub nsw i32 %66, 1
  %68 = sext i32 %67 to i64
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %62, i64 0, i32 0
  %70 = load i64, i64* %69, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %71 = icmp ult i64 %68, %70
  br i1 %71, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %68, i64 %70)
  unreachable

bounds.ok.1:
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %62, i64 0, i32 2
  %73 = load i8*, i8** %72, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %74 = bitcast i8* %73 to i8**
  %75 = getelementptr inbounds i8*, i8** %74, i64 %68
  %76 = load i8*, i8** %75, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  call void @show(i8* bitcast ({ i64, [12 x i8] }* @.str.13 to i8*), i8* %76)
  %77 = load i8*, i8** %path.addr, align 8
  %78 = call i64 @nish_arena_mark()
  %79 = call i8* @byStoreReturn(i8* %77)
  %80 = call i8* @nish_arena_keep(i64 %78, i8* %79)
  call void @show(i8* bitcast ({ i64, [12 x i8] }* @.str.14 to i8*), i8* %80)
  %81 = load i8*, i8** %path.addr, align 8
  %82 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %83 = call i32 @byStoreSave(i8* %81, %struct.Kept* %82)
  %84 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %85 = getelementptr inbounds %struct.Kept, %struct.Kept* %84, i32 0, i32 0
  %86 = load i8*, i8** %85, align 8, !tbaa !9
  call void @show(i8* bitcast ({ i64, [10 x i8] }* @.str.15 to i8*), i8* %86)
  %87 = load i8*, i8** %path.addr, align 8
  %88 = load %struct.nish_array*, %struct.nish_array** %into.addr, align 8
  %89 = call i32 @byStoreHand(i8* %87, %struct.nish_array* %88)
  %90 = load %struct.nish_array*, %struct.nish_array** %into.addr, align 8
  %91 = load %struct.nish_array*, %struct.nish_array** %into.addr, align 8
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %91, i64 0, i32 0
  %93 = load i64, i64* %92, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %94 = trunc i64 %93 to i32
  %95 = sub nsw i32 %94, 1
  %96 = sext i32 %95 to i64
  %97 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %90, i64 0, i32 0
  %98 = load i64, i64* %97, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %99 = icmp ult i64 %96, %98
  br i1 %99, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 %96, i64 %98)
  unreachable

bounds.ok.2:
  %100 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %90, i64 0, i32 2
  %101 = load i8*, i8** %100, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %102 = bitcast i8* %101 to i8**
  %103 = getelementptr inbounds i8*, i8** %102, i64 %96
  %104 = load i8*, i8** %103, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  call void @show(i8* bitcast ({ i64, [10 x i8] }* @.str.16 to i8*), i8* %104)
  %105 = load i8*, i8** %path.addr, align 8
  %106 = call i64 @nish_arena_mark()
  %107 = call i8* @byObjectReturn(i8* %105)
  %108 = call i8* @nish_arena_keep(i64 %106, i8* %107)
  call void @show(i8* bitcast ({ i64, [13 x i8] }* @.str.17 to i8*), i8* %108)
  %109 = load i8*, i8** %path.addr, align 8
  %110 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %111 = call i32 @byObjectSave(i8* %109, %struct.Kept* %110)
  %112 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %113 = getelementptr inbounds %struct.Kept, %struct.Kept* %112, i32 0, i32 0
  %114 = load i8*, i8** %113, align 8, !tbaa !9
  call void @show(i8* bitcast ({ i64, [11 x i8] }* @.str.18 to i8*), i8* %114)
  %115 = load i8*, i8** %path.addr, align 8
  %116 = load %struct.nish_array*, %struct.nish_array** %into.addr, align 8
  %117 = call i32 @byObjectHand(i8* %115, %struct.nish_array* %116)
  %118 = load %struct.nish_array*, %struct.nish_array** %into.addr, align 8
  %119 = load %struct.nish_array*, %struct.nish_array** %into.addr, align 8
  %120 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %119, i64 0, i32 0
  %121 = load i64, i64* %120, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %122 = trunc i64 %121 to i32
  %123 = sub nsw i32 %122, 1
  %124 = sext i32 %123 to i64
  %125 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %118, i64 0, i32 0
  %126 = load i64, i64* %125, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %127 = icmp ult i64 %124, %126
  br i1 %127, label %bounds.ok.3, label %bounds.fail.3

bounds.fail.3:
  call void @nish_panic_index(i64 %124, i64 %126)
  unreachable

bounds.ok.3:
  %128 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %118, i64 0, i32 2
  %129 = load i8*, i8** %128, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %130 = bitcast i8* %129 to i8**
  %131 = getelementptr inbounds i8*, i8** %130, i64 %124
  %132 = load i8*, i8** %131, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  call void @show(i8* bitcast ({ i64, [11 x i8] }* @.str.19 to i8*), i8* %132)
  %133 = load i8*, i8** %path.addr, align 8
  %134 = call i64 @nish_arena_mark()
  %135 = call i8* @byFieldReturn(i8* %133)
  %136 = call i8* @nish_arena_keep(i64 %134, i8* %135)
  call void @show(i8* bitcast ({ i64, [12 x i8] }* @.str.20 to i8*), i8* %136)
  %137 = load i8*, i8** %path.addr, align 8
  %138 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %139 = call i32 @byFieldSave(i8* %137, %struct.Kept* %138)
  %140 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %141 = getelementptr inbounds %struct.Kept, %struct.Kept* %140, i32 0, i32 0
  %142 = load i8*, i8** %141, align 8, !tbaa !9
  call void @show(i8* bitcast ({ i64, [10 x i8] }* @.str.21 to i8*), i8* %142)
  %143 = load i8*, i8** %path.addr, align 8
  %144 = load %struct.nish_array*, %struct.nish_array** %into.addr, align 8
  %145 = call i32 @byFieldHand(i8* %143, %struct.nish_array* %144)
  %146 = load %struct.nish_array*, %struct.nish_array** %into.addr, align 8
  %147 = load %struct.nish_array*, %struct.nish_array** %into.addr, align 8
  %148 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %147, i64 0, i32 0
  %149 = load i64, i64* %148, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %150 = trunc i64 %149 to i32
  %151 = sub nsw i32 %150, 1
  %152 = sext i32 %151 to i64
  %153 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %146, i64 0, i32 0
  %154 = load i64, i64* %153, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %155 = icmp ult i64 %152, %154
  br i1 %155, label %bounds.ok.4, label %bounds.fail.4

bounds.fail.4:
  call void @nish_panic_index(i64 %152, i64 %154)
  unreachable

bounds.ok.4:
  %156 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %146, i64 0, i32 2
  %157 = load i8*, i8** %156, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %158 = bitcast i8* %157 to i8**
  %159 = getelementptr inbounds i8*, i8** %158, i64 %152
  %160 = load i8*, i8** %159, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  call void @show(i8* bitcast ({ i64, [10 x i8] }* @.str.22 to i8*), i8* %160)
  %161 = load i8*, i8** %path.addr, align 8
  %162 = call i64 @nish_arena_mark()
  %163 = call i8* @byNewReturn(i8* %161)
  %164 = call i8* @nish_arena_keep(i64 %162, i8* %163)
  call void @show(i8* bitcast ({ i64, [10 x i8] }* @.str.23 to i8*), i8* %164)
  %165 = load i8*, i8** %path.addr, align 8
  %166 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %167 = call i32 @byNewSave(i8* %165, %struct.Kept* %166)
  %168 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %169 = getelementptr inbounds %struct.Kept, %struct.Kept* %168, i32 0, i32 0
  %170 = load i8*, i8** %169, align 8, !tbaa !9
  call void @show(i8* bitcast ({ i64, [8 x i8] }* @.str.24 to i8*), i8* %170)
  %171 = load i8*, i8** %path.addr, align 8
  %172 = load %struct.nish_array*, %struct.nish_array** %into.addr, align 8
  %173 = call i32 @byNewHand(i8* %171, %struct.nish_array* %172)
  %174 = load %struct.nish_array*, %struct.nish_array** %into.addr, align 8
  %175 = load %struct.nish_array*, %struct.nish_array** %into.addr, align 8
  %176 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %175, i64 0, i32 0
  %177 = load i64, i64* %176, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %178 = trunc i64 %177 to i32
  %179 = sub nsw i32 %178, 1
  %180 = sext i32 %179 to i64
  %181 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %174, i64 0, i32 0
  %182 = load i64, i64* %181, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %183 = icmp ult i64 %180, %182
  br i1 %183, label %bounds.ok.5, label %bounds.fail.5

bounds.fail.5:
  call void @nish_panic_index(i64 %180, i64 %182)
  unreachable

bounds.ok.5:
  %184 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %174, i64 0, i32 2
  %185 = load i8*, i8** %184, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %186 = bitcast i8* %185 to i8**
  %187 = getelementptr inbounds i8*, i8** %186, i64 %180
  %188 = load i8*, i8** %187, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  call void @show(i8* bitcast ({ i64, [8 x i8] }* @.str.25 to i8*), i8* %188)
  %189 = load i8*, i8** %path.addr, align 8
  %190 = call i64 @nish_arena_mark()
  %191 = call i8* @byConstReturn(i8* %189)
  %192 = call i8* @nish_arena_keep(i64 %190, i8* %191)
  call void @show(i8* bitcast ({ i64, [12 x i8] }* @.str.26 to i8*), i8* %192)
  %193 = load i8*, i8** %path.addr, align 8
  %194 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %195 = call i32 @byForOfSave(i8* %193, %struct.Kept* %194)
  %196 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %197 = getelementptr inbounds %struct.Kept, %struct.Kept* %196, i32 0, i32 0
  %198 = load i8*, i8** %197, align 8, !tbaa !9
  call void @show(i8* bitcast ({ i64, [10 x i8] }* @.str.27 to i8*), i8* %198)
  %199 = load i8*, i8** %path.addr, align 8
  %200 = call i64 @nish_arena_mark()
  %201 = call i8* @byPopReturn(i8* %199)
  %202 = call i8* @nish_arena_keep(i64 %200, i8* %201)
  call void @show(i8* bitcast ({ i64, [10 x i8] }* @.str.28 to i8*), i8* %202)
  %203 = load i8*, i8** %path.addr, align 8
  %204 = load %struct.nish_array*, %struct.nish_array** %into.addr, align 8
  %205 = call i32 @byPopHand(i8* %203, %struct.nish_array* %204)
  %206 = load %struct.nish_array*, %struct.nish_array** %into.addr, align 8
  %207 = load %struct.nish_array*, %struct.nish_array** %into.addr, align 8
  %208 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %207, i64 0, i32 0
  %209 = load i64, i64* %208, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %210 = trunc i64 %209 to i32
  %211 = sub nsw i32 %210, 1
  %212 = sext i32 %211 to i64
  %213 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %206, i64 0, i32 0
  %214 = load i64, i64* %213, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %215 = icmp ult i64 %212, %214
  br i1 %215, label %bounds.ok.6, label %bounds.fail.6

bounds.fail.6:
  call void @nish_panic_index(i64 %212, i64 %214)
  unreachable

bounds.ok.6:
  %216 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %206, i64 0, i32 2
  %217 = load i8*, i8** %216, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %218 = bitcast i8* %217 to i8**
  %219 = getelementptr inbounds i8*, i8** %218, i64 %212
  %220 = load i8*, i8** %219, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  call void @show(i8* bitcast ({ i64, [8 x i8] }* @.str.29 to i8*), i8* %220)
  %221 = load i8*, i8** %path.addr, align 8
  %222 = call i64 @nish_arena_mark()
  %223 = call i8* @bySliceReturn(i8* %221)
  %224 = call i8* @nish_arena_keep(i64 %222, i8* %223)
  call void @show(i8* bitcast ({ i64, [12 x i8] }* @.str.30 to i8*), i8* %224)
  %225 = load i8*, i8** %path.addr, align 8
  %226 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %227 = call i32 @bySliceSave(i8* %225, %struct.Kept* %226)
  %228 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %229 = getelementptr inbounds %struct.Kept, %struct.Kept* %228, i32 0, i32 0
  %230 = load i8*, i8** %229, align 8, !tbaa !9
  call void @show(i8* bitcast ({ i64, [10 x i8] }* @.str.31 to i8*), i8* %230)
  %231 = load i8*, i8** %path.addr, align 8
  %232 = call %struct.nish_array* @byWholeReturn(i8* %231)
  store %struct.nish_array* %232, %struct.nish_array** %whole.addr, align 8
  %233 = load %struct.nish_array*, %struct.nish_array** %whole.addr, align 8
  %234 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %233, i64 0, i32 0
  %235 = load i64, i64* %234, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %236 = icmp ult i64 0, %235
  br i1 %236, label %bounds.ok.7, label %bounds.fail.7

bounds.fail.7:
  call void @nish_panic_index(i64 0, i64 %235)
  unreachable

bounds.ok.7:
  %237 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %233, i64 0, i32 2
  %238 = load i8*, i8** %237, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %239 = bitcast i8* %238 to i8**
  %240 = getelementptr inbounds i8*, i8** %239, i64 0
  %241 = load i8*, i8** %240, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  call void @show(i8* bitcast ({ i64, [12 x i8] }* @.str.32 to i8*), i8* %241)
  %242 = load i8*, i8** %path.addr, align 8
  %243 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %244 = call i32 @byAliasSave(i8* %242, %struct.Kept* %243)
  %245 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %246 = getelementptr inbounds %struct.Kept, %struct.Kept* %245, i32 0, i32 0
  %247 = load i8*, i8** %246, align 8, !tbaa !9
  call void @show(i8* bitcast ({ i64, [10 x i8] }* @.str.33 to i8*), i8* %247)
  %248 = load i8*, i8** %path.addr, align 8
  %249 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %250 = call i32 @byRenamedSave(i8* %248, %struct.Kept* %249)
  %251 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %252 = getelementptr inbounds %struct.Kept, %struct.Kept* %251, i32 0, i32 0
  %253 = load i8*, i8** %252, align 8, !tbaa !9
  call void @show(i8* bitcast ({ i64, [12 x i8] }* @.str.34 to i8*), i8* %253)
  %254 = load i8*, i8** %path.addr, align 8
  %255 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %256 = call i32 @byPopSave(i8* %254, %struct.Kept* %255)
  %257 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %258 = getelementptr inbounds %struct.Kept, %struct.Kept* %257, i32 0, i32 0
  %259 = load i8*, i8** %258, align 8, !tbaa !9
  call void @show(i8* bitcast ({ i64, [8 x i8] }* @.str.35 to i8*), i8* %259)
  %260 = load i8*, i8** %path.addr, align 8
  %261 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %262 = call i32 @byPassedSave(i8* %260, %struct.Kept* %261)
  %263 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %264 = getelementptr inbounds %struct.Kept, %struct.Kept* %263, i32 0, i32 0
  %265 = load i8*, i8** %264, align 8, !tbaa !9
  call void @show(i8* bitcast ({ i64, [11 x i8] }* @.str.36 to i8*), i8* %265)
  %266 = load i8*, i8** %path.addr, align 8
  %267 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %268 = call i32 @byWrapped(i8* %266, %struct.Kept* %267)
  %269 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %270 = getelementptr inbounds %struct.Kept, %struct.Kept* %269, i32 0, i32 0
  %271 = load i8*, i8** %270, align 8, !tbaa !9
  call void @show(i8* bitcast ({ i64, [8 x i8] }* @.str.37 to i8*), i8* %271)
  %272 = load i8*, i8** %path.addr, align 8
  %273 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %274 = call i32 @byCaptured(i8* %272, %struct.Kept* %273)
  %275 = call i8* @nish_str_from_i32(i32 %274)
  %276 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.38 to i8*), i8* %275)
  call void @nish_print(i8* %276)
  %277 = load i8*, i8** %path.addr, align 8
  %278 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %279 = call i32 @bySelfStored(i8* %277, %struct.Kept* %278)
  %280 = call i8* @nish_str_from_i32(i32 %279)
  %281 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.39 to i8*), i8* %280)
  call void @nish_print(i8* %281)
  %282 = load i8*, i8** %path.addr, align 8
  %283 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %284 = call i32 @bySelfField(i8* %282, %struct.Kept* %283)
  %285 = call i8* @nish_str_from_i32(i32 %284)
  %286 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.40 to i8*), i8* %285)
  call void @nish_print(i8* %286)
  %287 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [42 x i8] }* @.str.41 to i8*))
  %288 = icmp eq i32 %287, 0
  %289 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %288, i1* %289, align 1
  %290 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %287, i32* %290, align 4
  %291 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %292 = load i1, i1* %291, align 1
  %293 = call i1 @llvm.expect.i1(i1 %292, i1 true)
  %294 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %294, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %295 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %295, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %296 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %296, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %297 = call i32 @byListed(i8* bitcast ({ i64, [42 x i8] }* @.str.41 to i8*), %struct.nish_array* %arr.hdr.1)
  %298 = call i8* @nish_str_from_i32(i32 %297)
  %299 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.42 to i8*), i8* %298)
  call void @nish_print(i8* %299)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal noundef i32 @captured$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %a) #1 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %2 = icmp ult i64 0, %1
  br i1 %2, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %1)
  unreachable

bounds.ok:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %5 = bitcast i8* %4 to i8**
  %6 = getelementptr inbounds i8*, i8** %5, i64 0
  %7 = load i8*, i8** %6, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %8 = bitcast i8* %7 to i64*
  %9 = load i64, i64* %8, align 8
  %10 = trunc i64 %9 to i32
  ret i32 %10
}

define internal noundef i32 @$ref.0.fr0.i32.0({ i32, [1 x i64] } %$env) #1 {
entry:
  %$t = extractvalue { i32, [1 x i64] } %$env, 0
  %0 = extractvalue { i32, [1 x i64] } %$env, 1, 0
  %1 = inttoptr i64 %0 to %struct.nish_array*
  %2 = call i32 @captured$arrow0(%struct.nish_array* %1)
  ret i32 %2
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
  %1 = load i64, i64* %0, align 8, !alias.scope !13, !noalias !14, !tbaa !18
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
  %3 = load i64, i64* %2, align 8, !alias.scope !13, !noalias !14, !tbaa !18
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
  %18 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.43 to i8*), i8* %17)
  %19 = call i8* @nish_str_concat(i8* %18, i8* bitcast ({ i64, [3 x i8] }* @.str.44 to i8*))
  %20 = load i64, i64* %to.addr, align 8
  %21 = call i8* @nish_str_from_i64(i64 %20)
  %22 = call i8* @nish_str_concat(i8* %19, i8* %21)
  %23 = call i8* @nish_str_concat(i8* %22, i8* bitcast ({ i64, [13 x i8] }* @.str.45 to i8*))
  %24 = load i64, i64* %len.addr, align 8
  %25 = call i8* @nish_str_from_i64(i64 %24)
  %26 = call i8* @nish_str_concat(i8* %23, i8* %25)
  call void @nish_panic(i8* %26)
  unreachable

if.end:
  %27 = call i8* @nish_alloc_struct(i64 24)
  %28 = bitcast i8* %27 to %struct.nish_array*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  store i64 0, i64* %29, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  store i64 0, i64* %30, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  store i8* null, i8** %31, align 8, !alias.scope !13, !noalias !14, !tbaa !20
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
  %43 = load i64, i64* %42, align 8, !alias.scope !13, !noalias !14, !tbaa !18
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
  %51 = load i8*, i8** %50, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %52 = bitcast i8* %51 to i8**
  %53 = getelementptr inbounds i8*, i8** %52, i64 %49
  %54 = load i8*, i8** %53, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 0
  %56 = load i64, i64* %55, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 1
  %58 = load i64, i64* %57, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %59 = icmp eq i64 %56, %58
  br i1 %59, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %47, i64 8)
  br label %push.store

push.store:
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 2
  %61 = load i8*, i8** %60, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %62 = bitcast i8* %61 to i8**
  %63 = getelementptr inbounds i8*, i8** %62, i64 %56
  store i8* %54, i8** %63, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %64 = add i64 %56, 1
  store i64 %64, i64* %55, align 8, !alias.scope !13, !noalias !14, !tbaa !18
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
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!23, !24, !25, !26, !27}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Req", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"Self", !2, i64 0, !2, i64 8}
!6 = !{!5, !2, i64 0}
!7 = !{!5, !2, i64 8}
!8 = !{!"Kept", !2, i64 0}
!9 = !{!8, !2, i64 0}
!10 = !{!"nish array"}
!11 = !{!"header", !10}
!12 = !{!"elements", !10}
!13 = !{!11}
!14 = !{!12}
!15 = !{!"header i64", !1, i64 0}
!16 = !{!"header ptr", !1, i64 0}
!17 = !{!"array header", !15, i64 0, !15, i64 8, !16, i64 16}
!18 = !{!17, !15, i64 0}
!19 = !{!17, !15, i64 8}
!20 = !{!17, !16, i64 16}
!21 = !{!"element ptr", !1, i64 0}
!22 = !{!21, !21, i64 0}
!23 = !{i32 8, !"cf-protection-branch", i32 1}
!24 = !{i32 8, !"cf-protection-return", i32 1}
!25 = !{i32 8, !"branch-target-enforcement", i32 1}
!26 = !{i32 8, !"sign-return-address", i32 1}
!27 = !{i32 4, !"probe-stack", !"inline-asm"}
