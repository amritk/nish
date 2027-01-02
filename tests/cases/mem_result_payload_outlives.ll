%struct.Req = type { i8* }
%struct.Lit = type { i8* }
%struct.Kept = type { i8* }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"overwrite the rewound arena \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"the pad that overwrites pass \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"payload\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"z\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"build/mem_result_payload_outlives.txt\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"the payload of the file\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"firstBody\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"firstPart\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"deep\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare i64 @nish_str_index_of(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare noundef i32 @nish_read_file(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #1
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare noundef i32 @nish_mkdir_status(i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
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

define internal void @Kept.constructor(%struct.Kept* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Kept, %struct.Kept* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %0, align 8, !tbaa !6
  ret void
}

define internal noundef i32 @churn() #1 {
entry:
  %junk.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !10, !noalias !11, !tbaa !17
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
  %10 = load i64, i64* %9, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %12 = load i64, i64* %11, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %13 = icmp eq i64 %10, %12
  br i1 %13, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 8)
  br label %push.store

push.store:
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %16 = bitcast i8* %15 to i8**
  %17 = getelementptr inbounds i8*, i8** %16, i64 %10
  store i8* %8, i8** %17, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %18 = add i64 %10, 1
  store i64 %18, i64* %9, align 8, !alias.scope !10, !noalias !11, !tbaa !15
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
  %24 = load i64, i64* %23, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %25 = trunc i64 %24 to i32
  ret i32 %25
}

define internal noundef nonnull align 8 i8* @firstBody(i8* noundef nonnull noalias readonly align 8 nocapture %path) #1 {
entry:
  %i.addr = alloca i32, align 4
  %r.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %q.addr = alloca %struct.Req*, align 8
  %Req.obj = alloca %struct.Req, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 3
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = call i32 @nish_read_file(i8* %path, i8** %read.out)
  %3 = load i8*, i8** %read.out, align 8
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_result.str.i32*
  %6 = icmp eq i32 %2, 0
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 0
  store i1 %6, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 1
  store i8* %3, i8** %8, align 8
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 2
  store i32 %2, i32* %9, align 4
  store %struct.nish_result.str.i32* %5, %struct.nish_result.str.i32** %r.addr, align 8
  %10 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %10, i32 0, i32 0
  %12 = load i1, i1* %11, align 1
  %13 = call i1 @llvm.expect.i1(i1 %12, i1 true)
  br i1 %13, label %if.then, label %if.end

if.then:
  %14 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %14, i32 0, i32 1
  %16 = load i8*, i8** %15, align 8
  call void @Req.constructor(%struct.Req* %Req.obj, i8* %16)
  store %struct.Req* %Req.obj, %struct.Req** %q.addr, align 8
  %17 = load %struct.Req*, %struct.Req** %q.addr, align 8
  %18 = getelementptr inbounds %struct.Req, %struct.Req* %17, i32 0, i32 0
  %19 = load i8*, i8** %18, align 8, !tbaa !4
  ret i8* %19

if.end:
  br label %for.inc

for.inc:
  %20 = load i32, i32* %i.addr, align 4
  %21 = add nsw i32 %20, 1
  store i32 %21, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*)
}

define internal noundef nonnull align 8 i8* @firstPart(i8* noundef nonnull noalias readonly align 8 nocapture %path) #1 {
entry:
  %i.addr = alloca i32, align 4
  %r.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i8*], align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 3
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = call i32 @nish_read_file(i8* %path, i8** %read.out)
  %3 = load i8*, i8** %read.out, align 8
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_result.str.i32*
  %6 = icmp eq i32 %2, 0
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 0
  store i1 %6, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 1
  store i8* %3, i8** %8, align 8
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 2
  store i32 %2, i32* %9, align 4
  store %struct.nish_result.str.i32* %5, %struct.nish_result.str.i32** %r.addr, align 8
  %10 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %10, i32 0, i32 0
  %12 = load i1, i1* %11, align 1
  %13 = call i1 @llvm.expect.i1(i1 %12, i1 true)
  br i1 %13, label %if.then, label %if.end

if.then:
  %14 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %14, i32 0, i32 1
  %16 = load i8*, i8** %15, align 8
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %17, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %18, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %19 = bitcast [1 x i8*]* %arr.data to i8*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %19, i8** %20, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %21 = bitcast i8* %19 to i8**
  %22 = getelementptr inbounds i8*, i8** %21, i64 0
  store i8* %16, i8** %22, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %23 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %26 = bitcast i8* %25 to i8**
  %27 = getelementptr inbounds i8*, i8** %26, i64 0
  %28 = load i8*, i8** %27, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  ret i8* %28

if.end:
  br label %for.inc

for.inc:
  %29 = load i32, i32* %i.addr, align 4
  %30 = add nsw i32 %29, 1
  store i32 %30, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*)
}

define internal noundef i32 @acrossPasses(i8* noundef nonnull noalias readonly align 8 nocapture %path) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i8*], align 8
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %r.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %pad.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %0, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %1, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %2 = bitcast [1 x i8*]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %4 = bitcast i8* %2 to i8**
  %5 = getelementptr inbounds i8*, i8** %4, i64 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %5, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  store i32 0, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %6 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  br label %for.cond

for.cond:
  %11 = load i32, i32* %i.addr, align 4
  %12 = icmp slt i32 %11, 3
  br i1 %12, label %for.body, label %for.end

for.body:
  %13 = call i32 @nish_read_file(i8* %path, i8** %read.out)
  %14 = load i8*, i8** %read.out, align 8
  %15 = call i8* @nish_alloc_struct(i64 24)
  %16 = bitcast i8* %15 to %struct.nish_result.str.i32*
  %17 = icmp eq i32 %13, 0
  %18 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %16, i32 0, i32 0
  store i1 %17, i1* %18, align 1
  %19 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %16, i32 0, i32 1
  store i8* %14, i8** %19, align 8
  %20 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %16, i32 0, i32 2
  store i32 %13, i32* %20, align 4
  store %struct.nish_result.str.i32* %16, %struct.nish_result.str.i32** %r.addr, align 8
  %21 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %22 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %21, i32 0, i32 0
  %23 = load i1, i1* %22, align 1
  %24 = call i1 @llvm.expect.i1(i1 %23, i1 true)
  br i1 %24, label %land.rhs, label %land.end

land.rhs:
  %25 = load i32, i32* %i.addr, align 4
  %26 = icmp eq i32 %25, 0
  br label %land.end

land.end:
  %27 = phi i1 [ false, %for.body ], [ %26, %land.rhs ]
  br i1 %27, label %if.then, label %if.end

if.then:
  %28 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %29 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %28, i32 0, i32 1
  %30 = load i8*, i8** %29, align 8
  %31 = icmp ult i64 0, %8
  br i1 %31, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %8)
  unreachable

bounds.ok:
  %32 = bitcast i8* %10 to i8**
  %33 = getelementptr inbounds i8*, i8** %32, i64 0
  store i8* %30, i8** %33, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  br label %if.end

if.end:
  %34 = load i32, i32* %i.addr, align 4
  %35 = call i8* @nish_str_from_i32(i32 %34)
  %36 = call i8* @nish_str_concat(i8* bitcast ({ i64, [30 x i8] }* @.str.2 to i8*), i8* %35)
  store i8* %36, i8** %pad.addr, align 8
  %37 = load i8*, i8** %pad.addr, align 8
  %38 = bitcast i8* %37 to i64*
  %39 = load i64, i64* %38, align 8
  %40 = trunc i64 %39 to i32
  store i32 %40, i32* %n.addr, align 4
  %41 = load i32, i32* %i.addr, align 4
  %42 = icmp eq i32 %41, 2
  br i1 %42, label %if.then.1, label %if.end.1

if.then.1:
  %43 = load i32, i32* %n.addr, align 4
  %44 = icmp ult i64 0, %8
  br i1 %44, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 0, i64 %8)
  unreachable

bounds.ok.1:
  %45 = bitcast i8* %10 to i8**
  %46 = getelementptr inbounds i8*, i8** %45, i64 0
  %47 = load i8*, i8** %46, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %48 = call i64 @nish_str_index_of(i8* %47, i8* bitcast ({ i64, [8 x i8] }* @.str.3 to i8*))
  %49 = trunc i64 %48 to i32
  %50 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %43, i32 %49)
  %51 = extractvalue { i32, i1 } %50, 0
  %52 = extractvalue { i32, i1 } %50, 1
  br i1 %52, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %51, i32* %n.addr, align 4
  br label %if.end.1

if.end.1:
  br label %for.inc

for.inc:
  %53 = load i32, i32* %i.addr, align 4
  %54 = add nsw i32 %53, 1
  store i32 %54, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %55 = load i32, i32* %n.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %55

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @acrossField(i8* noundef nonnull noalias readonly align 8 nocapture %path) #1 {
entry:
  %o.addr = alloca %struct.Lit*, align 8
  %Lit.obj = alloca %struct.Lit, align 8
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %r.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %pad.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Lit, %struct.Lit* %Lit.obj, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %0, align 8
  store %struct.Lit* %Lit.obj, %struct.Lit** %o.addr, align 8
  store i32 0, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %1 = load i32, i32* %i.addr, align 4
  %2 = icmp slt i32 %1, 3
  br i1 %2, label %for.body, label %for.end

for.body:
  %3 = call i32 @nish_read_file(i8* %path, i8** %read.out)
  %4 = load i8*, i8** %read.out, align 8
  %5 = call i8* @nish_alloc_struct(i64 24)
  %6 = bitcast i8* %5 to %struct.nish_result.str.i32*
  %7 = icmp eq i32 %3, 0
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %6, i32 0, i32 0
  store i1 %7, i1* %8, align 1
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %6, i32 0, i32 1
  store i8* %4, i8** %9, align 8
  %10 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %6, i32 0, i32 2
  store i32 %3, i32* %10, align 4
  store %struct.nish_result.str.i32* %6, %struct.nish_result.str.i32** %r.addr, align 8
  %11 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %11, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  %14 = call i1 @llvm.expect.i1(i1 %13, i1 true)
  br i1 %14, label %land.rhs, label %land.end

land.rhs:
  %15 = load i32, i32* %i.addr, align 4
  %16 = icmp eq i32 %15, 0
  br label %land.end

land.end:
  %17 = phi i1 [ false, %for.body ], [ %16, %land.rhs ]
  br i1 %17, label %if.then, label %if.end

if.then:
  %18 = load %struct.Lit*, %struct.Lit** %o.addr, align 8
  %19 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %20 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %19, i32 0, i32 1
  %21 = load i8*, i8** %20, align 8
  %22 = getelementptr inbounds %struct.Lit, %struct.Lit* %18, i32 0, i32 0
  store i8* %21, i8** %22, align 8
  br label %if.end

if.end:
  %23 = load i32, i32* %i.addr, align 4
  %24 = call i8* @nish_str_from_i32(i32 %23)
  %25 = call i8* @nish_str_concat(i8* bitcast ({ i64, [30 x i8] }* @.str.2 to i8*), i8* %24)
  store i8* %25, i8** %pad.addr, align 8
  %26 = load i8*, i8** %pad.addr, align 8
  %27 = bitcast i8* %26 to i64*
  %28 = load i64, i64* %27, align 8
  %29 = trunc i64 %28 to i32
  store i32 %29, i32* %n.addr, align 4
  %30 = load i32, i32* %i.addr, align 4
  %31 = icmp eq i32 %30, 2
  br i1 %31, label %if.then.1, label %if.end.1

if.then.1:
  %32 = load i32, i32* %n.addr, align 4
  %33 = load %struct.Lit*, %struct.Lit** %o.addr, align 8
  %34 = getelementptr inbounds %struct.Lit, %struct.Lit* %33, i32 0, i32 0
  %35 = load i8*, i8** %34, align 8
  %36 = call i64 @nish_str_index_of(i8* %35, i8* bitcast ({ i64, [8 x i8] }* @.str.3 to i8*))
  %37 = trunc i64 %36 to i32
  %38 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %32, i32 %37)
  %39 = extractvalue { i32, i1 } %38, 0
  %40 = extractvalue { i32, i1 } %38, 1
  br i1 %40, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %39, i32* %n.addr, align 4
  br label %if.end.1

if.end.1:
  br label %for.inc

for.inc:
  %41 = load i32, i32* %i.addr, align 4
  %42 = add nsw i32 %41, 1
  store i32 %42, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %43 = load i32, i32* %n.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %43

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @acrossPush(i8* noundef nonnull noalias readonly align 8 nocapture %path) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %r.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %pad.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  store i32 0, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, 3
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = call i32 @nish_read_file(i8* %path, i8** %read.out)
  %6 = load i8*, i8** %read.out, align 8
  %7 = call i8* @nish_alloc_struct(i64 24)
  %8 = bitcast i8* %7 to %struct.nish_result.str.i32*
  %9 = icmp eq i32 %5, 0
  %10 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %8, i32 0, i32 0
  store i1 %9, i1* %10, align 1
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %8, i32 0, i32 1
  store i8* %6, i8** %11, align 8
  %12 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %8, i32 0, i32 2
  store i32 %5, i32* %12, align 4
  store %struct.nish_result.str.i32* %8, %struct.nish_result.str.i32** %r.addr, align 8
  %13 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %13, i32 0, i32 0
  %15 = load i1, i1* %14, align 1
  %16 = call i1 @llvm.expect.i1(i1 %15, i1 true)
  br i1 %16, label %if.then, label %if.end

if.then:
  %17 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %18 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %19 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %18, i32 0, i32 1
  %20 = load i8*, i8** %19, align 8
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %22 = load i64, i64* %21, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  %24 = load i64, i64* %23, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %25 = icmp eq i64 %22, %24
  br i1 %25, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %17, i64 8)
  br label %push.store

push.store:
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %28 = bitcast i8* %27 to i8**
  %29 = getelementptr inbounds i8*, i8** %28, i64 %22
  store i8* %20, i8** %29, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %30 = add i64 %22, 1
  store i64 %30, i64* %21, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %31 = trunc i64 %30 to i32
  br label %if.end

if.end:
  %32 = load i32, i32* %i.addr, align 4
  %33 = call i8* @nish_str_from_i32(i32 %32)
  %34 = call i8* @nish_str_concat(i8* bitcast ({ i64, [30 x i8] }* @.str.2 to i8*), i8* %33)
  store i8* %34, i8** %pad.addr, align 8
  %35 = load i8*, i8** %pad.addr, align 8
  %36 = bitcast i8* %35 to i64*
  %37 = load i64, i64* %36, align 8
  %38 = trunc i64 %37 to i32
  store i32 %38, i32* %n.addr, align 4
  %39 = load i32, i32* %i.addr, align 4
  %40 = icmp eq i32 %39, 2
  br i1 %40, label %if.then.1, label %if.end.1

if.then.1:
  %41 = load i32, i32* %n.addr, align 4
  %42 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 0
  %44 = load i64, i64* %43, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %45 = icmp ult i64 0, %44
  br i1 %45, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %44)
  unreachable

bounds.ok:
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 2
  %47 = load i8*, i8** %46, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %48 = bitcast i8* %47 to i8**
  %49 = getelementptr inbounds i8*, i8** %48, i64 0
  %50 = load i8*, i8** %49, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %51 = call i64 @nish_str_index_of(i8* %50, i8* bitcast ({ i64, [8 x i8] }* @.str.3 to i8*))
  %52 = trunc i64 %51 to i32
  %53 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %41, i32 %52)
  %54 = extractvalue { i32, i1 } %53, 0
  %55 = extractvalue { i32, i1 } %53, 1
  br i1 %55, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %54, i32* %n.addr, align 4
  br label %if.end.1

if.end.1:
  br label %for.inc

for.inc:
  %56 = load i32, i32* %i.addr, align 4
  %57 = add nsw i32 %56, 1
  store i32 %57, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %58 = load i32, i32* %n.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %58

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef nonnull align 8 i8* @deep({ i1, i8*, i64 } %r, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k, i32 noundef %d) #1 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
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
  %7 = icmp sgt i32 %d, 0
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i8*, i64 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = zext i32 %12 to i64
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %15 = load i8*, i8** %14, align 8
  %16 = insertvalue { i1, i8*, i64 } %10, i8* %15, 1
  %17 = insertvalue { i1, i8*, i64 } %16, i64 %13, 2
  %18 = sub nsw i32 %d, 1
  %19 = call i8* @deep({ i1, i8*, i64 } %17, %struct.Kept* %k, i32 %18)
  %20 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %19, i8** %20, align 8, !tbaa !6
  ret i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*)

if.end:
  %21 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %22 = load i1, i1* %21, align 1
  %23 = call i1 @llvm.expect.i1(i1 %22, i1 true)
  br i1 %23, label %cond.true, label %cond.false

cond.true:
  %24 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %25 = load i8*, i8** %24, align 8
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %26 = phi i8* [ %25, %cond.true ], [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.false ]
  ret i8* %26
}

define internal noundef i32 @byDeep(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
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
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i8*, i64 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = zext i32 %12 to i64
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  %15 = load i8*, i8** %14, align 8
  %16 = insertvalue { i1, i8*, i64 } %10, i8* %15, 1
  %17 = insertvalue { i1, i8*, i64 } %16, i64 %13, 2
  %18 = call i8* @deep({ i1, i8*, i64 } %17, %struct.Kept* %k, i32 1)
  %19 = bitcast i8* %18 to i64*
  %20 = load i64, i64* %19, align 8
  %21 = trunc i64 %20 to i32
  ret i32 %21
}

define internal void @show(i8* noundef nonnull noalias readonly align 8 nocapture %label, i8* noundef nonnull noalias readonly align 8 nocapture %text) #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @churn()
  %1 = call i8* @nish_str_concat(i8* %label, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %2 = call i8* @nish_str_concat(i8* %1, i8* %text)
  call void @nish_print(i8* %2)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define void @nish_main() #1 {
entry:
  %path.addr = alloca i8*, align 8
  %k.addr = alloca %struct.Kept*, align 8
  %Kept.obj = alloca %struct.Kept, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [38 x i8] }* @.str.6 to i8*), i8** %path.addr, align 8
  call void @Kept.constructor(%struct.Kept* %Kept.obj)
  store %struct.Kept* %Kept.obj, %struct.Kept** %k.addr, align 8
  %0 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*))
  %1 = icmp eq i32 %0, 0
  %2 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %0, i32* %3, align 4
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  %6 = call i1 @llvm.expect.i1(i1 %5, i1 true)
  %7 = load i8*, i8** %path.addr, align 8
  %8 = call i32 @nish_write_file(i8* %7, i8* bitcast ({ i64, [24 x i8] }* @.str.8 to i8*))
  %9 = icmp eq i32 %8, 0
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %9, i1* %10, align 1
  %11 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %8, i32* %11, align 4
  %12 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  %14 = call i1 @llvm.expect.i1(i1 %13, i1 true)
  %15 = select i1 %14, i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.10 to i8*)
  call void @nish_print(i8* %15)
  %16 = load i8*, i8** %path.addr, align 8
  %17 = call i8* @firstBody(i8* %16)
  call void @show(i8* bitcast ({ i64, [10 x i8] }* @.str.11 to i8*), i8* %17)
  %18 = load i8*, i8** %path.addr, align 8
  %19 = call i8* @firstPart(i8* %18)
  call void @show(i8* bitcast ({ i64, [10 x i8] }* @.str.12 to i8*), i8* %19)
  %20 = load i8*, i8** %path.addr, align 8
  %21 = call i32 @acrossPasses(i8* %20)
  %22 = call i8* @nish_str_from_i32(i32 %21)
  call void @nish_print(i8* %22)
  %23 = load i8*, i8** %path.addr, align 8
  %24 = call i32 @acrossField(i8* %23)
  %25 = call i8* @nish_str_from_i32(i32 %24)
  call void @nish_print(i8* %25)
  %26 = load i8*, i8** %path.addr, align 8
  %27 = call i32 @acrossPush(i8* %26)
  %28 = call i8* @nish_str_from_i32(i32 %27)
  call void @nish_print(i8* %28)
  %29 = load i8*, i8** %path.addr, align 8
  %30 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %31 = call i32 @byDeep(i8* %29, %struct.Kept* %30)
  %32 = call i8* @nish_str_from_i32(i32 %31)
  call void @nish_print(i8* %32)
  %33 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %34 = getelementptr inbounds %struct.Kept, %struct.Kept* %33, i32 0, i32 0
  %35 = load i8*, i8** %34, align 8, !tbaa !6
  call void @show(i8* bitcast ({ i64, [5 x i8] }* @.str.13 to i8*), i8* %35)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
