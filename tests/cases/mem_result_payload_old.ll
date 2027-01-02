%struct.Book = type { %struct.nish_array* }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_result.i32.str = type { i1, i32, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"overwrite the rewound arena \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"alpha \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"beta\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"the scratch text of pass \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"find\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"findIn\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"forward\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"unpack\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"pass\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"again\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"method\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"refusal\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"either\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"or Err\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"or Ok\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare void @nish_panic_index(i64 noundef, i64 noundef) #3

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

define internal void @Book.constructor(%struct.Book* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %names) #0 {
entry:
  %0 = getelementptr inbounds %struct.Book, %struct.Book* %this, i32 0, i32 0
  store %struct.nish_array* %names, %struct.nish_array** %0, align 8, !tbaa !4
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.i32* @Book.at(%struct.Book* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this, i32 noundef %i) #0 {
entry:
  %0 = icmp sge i32 %i, 0
  br i1 %0, label %land.rhs, label %land.end

land.rhs:
  %1 = getelementptr inbounds %struct.Book, %struct.Book* %this, i32 0, i32 0
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8, !tbaa !4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = trunc i64 %4 to i32
  %6 = icmp slt i32 %i, %5
  br label %land.end

land.end:
  %7 = phi i1 [ false, %entry ], [ %6, %land.rhs ]
  br i1 %7, label %cond.true, label %cond.false

cond.true:
  %8 = getelementptr inbounds %struct.Book, %struct.Book* %this, i32 0, i32 0
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8, !tbaa !4
  %10 = sext i32 %i to i64
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %13 = bitcast i8* %12 to i8**
  %14 = getelementptr inbounds i8*, i8** %13, i64 %10
  %15 = load i8*, i8** %14, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %16 = call i8* @nish_alloc_struct(i64 24)
  %17 = bitcast i8* %16 to %struct.nish_result.str.i32*
  %18 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %17, i32 0, i32 0
  store i1 true, i1* %18, align 1
  %19 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %17, i32 0, i32 1
  store i8* %15, i8** %19, align 8
  br label %cond.end

cond.false:
  %20 = call i8* @nish_alloc_struct(i64 24)
  %21 = bitcast i8* %20 to %struct.nish_result.str.i32*
  %22 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %21, i32 0, i32 0
  store i1 false, i1* %22, align 1
  %23 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %21, i32 0, i32 2
  store i32 1, i32* %23, align 4
  br label %cond.end

cond.end:
  %24 = phi %struct.nish_result.str.i32* [ %17, %cond.true ], [ %21, %cond.false ]
  ret %struct.nish_result.str.i32* %24
}

define internal noundef i32 @churn() #1 {
entry:
  %junk.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !17
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !8, !noalias !9, !tbaa !14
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
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [29 x i8] }* @.str.0 to i8*), i8* %7)
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %12 = load i64, i64* %11, align 8, !alias.scope !8, !noalias !9, !tbaa !17
  %13 = icmp eq i64 %10, %12
  br i1 %13, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 8)
  br label %push.store

push.store:
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %16 = bitcast i8* %15 to i8**
  %17 = getelementptr inbounds i8*, i8** %16, i64 %10
  store i8* %8, i8** %17, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %18 = add i64 %10, 1
  store i64 %18, i64* %9, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %24 = load i64, i64* %23, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %25 = trunc i64 %24 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %25
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.i32* @find(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i) #0 {
entry:
  %0 = icmp sge i32 %i, 0
  br i1 %0, label %land.rhs, label %land.end

land.rhs:
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %names, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %3 = trunc i64 %2 to i32
  %4 = icmp slt i32 %i, %3
  br label %land.end

land.end:
  %5 = phi i1 [ false, %entry ], [ %4, %land.rhs ]
  br i1 %5, label %cond.true, label %cond.false

cond.true:
  %6 = sext i32 %i to i64
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %names, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %9 = bitcast i8* %8 to i8**
  %10 = getelementptr inbounds i8*, i8** %9, i64 %6
  %11 = load i8*, i8** %10, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_result.str.i32*
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %13, i32 0, i32 0
  store i1 true, i1* %14, align 1
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %13, i32 0, i32 1
  store i8* %11, i8** %15, align 8
  br label %cond.end

cond.false:
  %16 = call i8* @nish_alloc_struct(i64 24)
  %17 = bitcast i8* %16 to %struct.nish_result.str.i32*
  %18 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %17, i32 0, i32 0
  store i1 false, i1* %18, align 1
  %19 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %17, i32 0, i32 2
  store i32 1, i32* %19, align 4
  br label %cond.end

cond.end:
  %20 = phi %struct.nish_result.str.i32* [ %13, %cond.true ], [ %17, %cond.false ]
  ret %struct.nish_result.str.i32* %20
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.i32* @findIn(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i) #0 {
entry:
  %name.addr = alloca i8*, align 8
  %0 = icmp slt i32 %i, 0
  br i1 %0, label %lor.end, label %lor.rhs

lor.rhs:
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %names, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %3 = trunc i64 %2 to i32
  %4 = icmp sge i32 %i, %3
  br label %lor.end

lor.end:
  %5 = phi i1 [ true, %entry ], [ %4, %lor.rhs ]
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = call i8* @nish_alloc_struct(i64 24)
  %7 = bitcast i8* %6 to %struct.nish_result.str.i32*
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %7, i32 0, i32 0
  store i1 false, i1* %8, align 1
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %7, i32 0, i32 2
  store i32 1, i32* %9, align 4
  ret %struct.nish_result.str.i32* %7

if.end:
  %10 = sext i32 %i to i64
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %names, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %13 = bitcast i8* %12 to i8**
  %14 = getelementptr inbounds i8*, i8** %13, i64 %10
  %15 = load i8*, i8** %14, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  store i8* %15, i8** %name.addr, align 8
  %16 = load i8*, i8** %name.addr, align 8
  %17 = call i8* @nish_alloc_struct(i64 24)
  %18 = bitcast i8* %17 to %struct.nish_result.str.i32*
  %19 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %18, i32 0, i32 0
  store i1 true, i1* %19, align 1
  %20 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %18, i32 0, i32 1
  store i8* %16, i8** %20, align 8
  ret %struct.nish_result.str.i32* %18
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.i32* @forward(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i) #0 {
entry:
  %0 = call %struct.nish_result.str.i32* @find(%struct.nish_array* %names, i32 %i)
  ret %struct.nish_result.str.i32* %0
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.i32* @unpack(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i) #0 {
entry:
  %r.addr = alloca %struct.nish_result.str.i32*, align 8
  %0 = call %struct.nish_result.str.i32* @find(%struct.nish_array* %names, i32 %i)
  store %struct.nish_result.str.i32* %0, %struct.nish_result.str.i32** %r.addr, align 8
  %1 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %2 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %1, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  %4 = call i1 @llvm.expect.i1(i1 %3, i1 true)
  br i1 %4, label %cond.true, label %cond.false

cond.true:
  %5 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 1
  %7 = load i8*, i8** %6, align 8
  %8 = call i8* @nish_alloc_struct(i64 24)
  %9 = bitcast i8* %8 to %struct.nish_result.str.i32*
  %10 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %9, i32 0, i32 0
  store i1 true, i1* %10, align 1
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %9, i32 0, i32 1
  store i8* %7, i8** %11, align 8
  br label %cond.end

cond.false:
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_result.str.i32*
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %13, i32 0, i32 0
  store i1 false, i1* %14, align 1
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %13, i32 0, i32 2
  store i32 2, i32* %15, align 4
  br label %cond.end

cond.end:
  %16 = phi %struct.nish_result.str.i32* [ %9, %cond.true ], [ %13, %cond.false ]
  ret %struct.nish_result.str.i32* %16
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.i32* @pass(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i) #0 {
entry:
  %name.addr = alloca i8*, align 8
  %0 = call %struct.nish_result.str.i32* @find(%struct.nish_array* %names, i32 %i)
  %1 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %0, i32 0, i32 0
  %2 = load i1, i1* %1, align 1
  br i1 %2, label %res.ok, label %res.propagate

res.propagate:
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %0, i32 0, i32 2
  %4 = load i32, i32* %3, align 4
  %5 = call i8* @nish_alloc_struct(i64 24)
  %6 = bitcast i8* %5 to %struct.nish_result.str.i32*
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %6, i32 0, i32 0
  store i1 false, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %6, i32 0, i32 2
  store i32 %4, i32* %8, align 4
  ret %struct.nish_result.str.i32* %6

res.ok:
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %0, i32 0, i32 1
  %10 = load i8*, i8** %9, align 8
  store i8* %10, i8** %name.addr, align 8
  %11 = load i8*, i8** %name.addr, align 8
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_result.str.i32*
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %13, i32 0, i32 0
  store i1 true, i1* %14, align 1
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %13, i32 0, i32 1
  store i8* %11, i8** %15, align 8
  ret %struct.nish_result.str.i32* %13
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.i32* @again(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i, i32 noundef %d) #1 {
entry:
  %0 = icmp sgt i32 %d, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = sub nsw i32 %d, 1
  %2 = call %struct.nish_result.str.i32* @again(%struct.nish_array* %names, i32 %i, i32 %1)
  br label %cond.end

cond.false:
  %3 = call %struct.nish_result.str.i32* @find(%struct.nish_array* %names, i32 %i)
  br label %cond.end

cond.end:
  %4 = phi %struct.nish_result.str.i32* [ %2, %cond.true ], [ %3, %cond.false ]
  ret %struct.nish_result.str.i32* %4
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.str* @refusal(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i) #0 {
entry:
  %0 = icmp slt i32 %i, 0
  br i1 %0, label %lor.end, label %lor.rhs

lor.rhs:
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %names, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %3 = trunc i64 %2 to i32
  %4 = icmp eq i32 %3, 0
  br label %lor.end

lor.end:
  %5 = phi i1 [ true, %entry ], [ %4, %lor.rhs ]
  br i1 %5, label %cond.true, label %cond.false

cond.true:
  %6 = call i8* @nish_alloc_struct(i64 16)
  %7 = bitcast i8* %6 to %struct.nish_result.i32.str*
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %7, i32 0, i32 0
  store i1 true, i1* %8, align 1
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %7, i32 0, i32 1
  store i32 1, i32* %9, align 4
  br label %cond.end

cond.false:
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %names, i64 0, i32 2
  %11 = load i8*, i8** %10, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %12 = bitcast i8* %11 to i8**
  %13 = getelementptr inbounds i8*, i8** %12, i64 0
  %14 = load i8*, i8** %13, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %15 = call i8* @nish_alloc_struct(i64 16)
  %16 = bitcast i8* %15 to %struct.nish_result.i32.str*
  %17 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %16, i32 0, i32 0
  store i1 false, i1* %17, align 1
  %18 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %16, i32 0, i32 2
  store i8* %14, i8** %18, align 8
  br label %cond.end

cond.end:
  %19 = phi %struct.nish_result.i32.str* [ %7, %cond.true ], [ %16, %cond.false ]
  ret %struct.nish_result.i32.str* %19
}

define internal void @show(i8* noundef nonnull noalias readonly align 8 nocapture %label, i8* noundef nonnull noalias readonly align 8 nocapture %text) #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @churn()
  %1 = call i8* @nish_str_concat(i8* %label, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %2 = call i8* @nish_str_concat(i8* %1, i8* %text)
  call void @nish_print(i8* %2)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define void @nish_main() #1 {
entry:
  %z.addr = alloca i32, align 4
  %names.addr = alloca %struct.nish_array*, align 8
  %book.addr = alloca %struct.Book*, align 8
  %Book.obj = alloca %struct.Book, align 8
  %last.addr = alloca i8*, align 8
  %total.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %scratch.addr = alloca i8*, align 8
  %r.addr = alloca %struct.nish_result.str.i32*, align 8
  %i.addr.1 = alloca i32, align 4
  %scratch.addr.1 = alloca i8*, align 8
  %r.addr.1 = alloca %struct.nish_result.str.i32*, align 8
  %i.addr.2 = alloca i32, align 4
  %scratch.addr.2 = alloca i8*, align 8
  %r.addr.2 = alloca %struct.nish_result.str.i32*, align 8
  %i.addr.3 = alloca i32, align 4
  %scratch.addr.3 = alloca i8*, align 8
  %r.addr.3 = alloca %struct.nish_result.str.i32*, align 8
  %i.addr.4 = alloca i32, align 4
  %scratch.addr.4 = alloca i8*, align 8
  %r.addr.4 = alloca %struct.nish_result.str.i32*, align 8
  %i.addr.5 = alloca i32, align 4
  %scratch.addr.5 = alloca i8*, align 8
  %r.addr.5 = alloca %struct.nish_result.str.i32*, align 8
  %i.addr.6 = alloca i32, align 4
  %scratch.addr.6 = alloca i8*, align 8
  %r.addr.6 = alloca %struct.nish_result.str.i32*, align 8
  %i.addr.7 = alloca i32, align 4
  %scratch.addr.7 = alloca i8*, align 8
  %r.addr.7 = alloca %struct.nish_result.i32.str*, align 8
  %i.addr.8 = alloca i32, align 4
  %scratch.addr.8 = alloca i8*, align 8
  %r.addr.8 = alloca %struct.nish_result.str.i32*, align 8
  %i.addr.9 = alloca i32, align 4
  %scratch.addr.9 = alloca i8*, align 8
  %r.addr.9 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %i.addr.10 = alloca i32, align 4
  %scratch.addr.10 = alloca i8*, align 8
  %r.addr.10 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.1 = alloca %struct.nish_result.str.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i32 3, i32* %z.addr, align 4
  %0 = load i32, i32* %z.addr, align 4
  %1 = call i8* @nish_str_from_i32(i32 %0)
  %2 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.2 to i8*), i8* %1)
  %3 = call i8* @nish_alloc_struct(i64 24)
  %4 = bitcast i8* %3 to %struct.nish_array*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  store i64 2, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 1
  store i64 2, i64* %6, align 8, !alias.scope !8, !noalias !9, !tbaa !17
  %7 = call i8* @nish_alloc_struct(i64 16)
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %9 = bitcast i8* %7 to i8**
  %10 = getelementptr inbounds i8*, i8** %9, i64 0
  store i8* %2, i8** %10, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %11 = getelementptr inbounds i8*, i8** %9, i64 1
  store i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8** %11, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  store %struct.nish_array* %4, %struct.nish_array** %names.addr, align 8
  %12 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  call void @Book.constructor(%struct.Book* %Book.obj, %struct.nish_array* %12)
  store %struct.Book* %Book.obj, %struct.Book** %book.addr, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.4 to i8*), i8** %last.addr, align 8
  store i32 0, i32* %total.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %13 = load i32, i32* %i.addr, align 4
  %14 = icmp slt i32 %13, 3
  br i1 %14, label %for.body, label %for.end

for.body:
  %15 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %16 = load i8*, i8** %15, align 8
  %17 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %18 = load i64, i64* %17, align 8
  %19 = load i32, i32* %i.addr, align 4
  %20 = call i8* @nish_str_from_i32(i32 %19)
  %21 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %20)
  store i8* %21, i8** %scratch.addr, align 8
  %22 = load i8*, i8** %scratch.addr, align 8
  %23 = bitcast i8* %22 to i64*
  %24 = load i64, i64* %23, align 8
  %25 = trunc i64 %24 to i32
  store i32 %25, i32* %total.addr, align 4
  %26 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %27 = call %struct.nish_result.str.i32* @find(%struct.nish_array* %26, i32 0)
  store %struct.nish_result.str.i32* %27, %struct.nish_result.str.i32** %r.addr, align 8
  %28 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %29 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %28, i32 0, i32 0
  %30 = load i1, i1* %29, align 1
  %31 = call i1 @llvm.expect.i1(i1 %30, i1 true)
  br i1 %31, label %if.then, label %if.end

if.then:
  %32 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %33 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %32, i32 0, i32 1
  %34 = load i8*, i8** %33, align 8
  store i8* %34, i8** %last.addr, align 8
  br label %if.end

if.end:
  %35 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %36 = load i8*, i8** %35, align 8
  %37 = icmp eq i8* %36, %16
  br i1 %37, label %pass.rewind, label %pass.free

pass.rewind:
  %38 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %18, i64* %38, align 8
  br label %pass.done

pass.free:
  %39 = ptrtoint i8* %16 to i64
  %40 = add i64 %39, %18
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
  %43 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* %43)
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %44 = load i32, i32* %i.addr.1, align 4
  %45 = icmp slt i32 %44, 3
  br i1 %45, label %for.body.1, label %for.end.1

for.body.1:
  %46 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %47 = load i8*, i8** %46, align 8
  %48 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %49 = load i64, i64* %48, align 8
  %50 = load i32, i32* %i.addr.1, align 4
  %51 = call i8* @nish_str_from_i32(i32 %50)
  %52 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %51)
  store i8* %52, i8** %scratch.addr.1, align 8
  %53 = load i8*, i8** %scratch.addr.1, align 8
  %54 = bitcast i8* %53 to i64*
  %55 = load i64, i64* %54, align 8
  %56 = trunc i64 %55 to i32
  store i32 %56, i32* %total.addr, align 4
  %57 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %58 = call %struct.nish_result.str.i32* @findIn(%struct.nish_array* %57, i32 0)
  store %struct.nish_result.str.i32* %58, %struct.nish_result.str.i32** %r.addr.1, align 8
  %59 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.1, align 8
  %60 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %59, i32 0, i32 0
  %61 = load i1, i1* %60, align 1
  %62 = call i1 @llvm.expect.i1(i1 %61, i1 true)
  br i1 %62, label %if.then.1, label %if.end.1

if.then.1:
  %63 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.1, align 8
  %64 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %63, i32 0, i32 1
  %65 = load i8*, i8** %64, align 8
  store i8* %65, i8** %last.addr, align 8
  br label %if.end.1

if.end.1:
  %66 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %67 = load i8*, i8** %66, align 8
  %68 = icmp eq i8* %67, %47
  br i1 %68, label %pass.rewind.1, label %pass.free.1

pass.rewind.1:
  %69 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %49, i64* %69, align 8
  br label %pass.done.1

pass.free.1:
  %70 = ptrtoint i8* %47 to i64
  %71 = add i64 %70, %49
  call void @nish_arena_release(i64 %71)
  br label %pass.done.1

pass.done.1:
  br label %for.inc.1

for.inc.1:
  %72 = load i32, i32* %i.addr.1, align 4
  %73 = add nsw i32 %72, 1
  store i32 %73, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %74 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*), i8* %74)
  store i32 0, i32* %i.addr.2, align 4
  br label %for.cond.2

for.cond.2:
  %75 = load i32, i32* %i.addr.2, align 4
  %76 = icmp slt i32 %75, 3
  br i1 %76, label %for.body.2, label %for.end.2

for.body.2:
  %77 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %78 = load i8*, i8** %77, align 8
  %79 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %80 = load i64, i64* %79, align 8
  %81 = load i32, i32* %i.addr.2, align 4
  %82 = call i8* @nish_str_from_i32(i32 %81)
  %83 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %82)
  store i8* %83, i8** %scratch.addr.2, align 8
  %84 = load i8*, i8** %scratch.addr.2, align 8
  %85 = bitcast i8* %84 to i64*
  %86 = load i64, i64* %85, align 8
  %87 = trunc i64 %86 to i32
  store i32 %87, i32* %total.addr, align 4
  %88 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %89 = call %struct.nish_result.str.i32* @forward(%struct.nish_array* %88, i32 0)
  store %struct.nish_result.str.i32* %89, %struct.nish_result.str.i32** %r.addr.2, align 8
  %90 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.2, align 8
  %91 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %90, i32 0, i32 0
  %92 = load i1, i1* %91, align 1
  %93 = call i1 @llvm.expect.i1(i1 %92, i1 true)
  br i1 %93, label %if.then.2, label %if.end.2

if.then.2:
  %94 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.2, align 8
  %95 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %94, i32 0, i32 1
  %96 = load i8*, i8** %95, align 8
  store i8* %96, i8** %last.addr, align 8
  br label %if.end.2

if.end.2:
  %97 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %98 = load i8*, i8** %97, align 8
  %99 = icmp eq i8* %98, %78
  br i1 %99, label %pass.rewind.2, label %pass.free.2

pass.rewind.2:
  %100 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %80, i64* %100, align 8
  br label %pass.done.2

pass.free.2:
  %101 = ptrtoint i8* %78 to i64
  %102 = add i64 %101, %80
  call void @nish_arena_release(i64 %102)
  br label %pass.done.2

pass.done.2:
  br label %for.inc.2

for.inc.2:
  %103 = load i32, i32* %i.addr.2, align 4
  %104 = add nsw i32 %103, 1
  store i32 %104, i32* %i.addr.2, align 4
  br label %for.cond.2

for.end.2:
  %105 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [8 x i8] }* @.str.8 to i8*), i8* %105)
  store i32 0, i32* %i.addr.3, align 4
  br label %for.cond.3

for.cond.3:
  %106 = load i32, i32* %i.addr.3, align 4
  %107 = icmp slt i32 %106, 3
  br i1 %107, label %for.body.3, label %for.end.3

for.body.3:
  %108 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %109 = load i8*, i8** %108, align 8
  %110 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %111 = load i64, i64* %110, align 8
  %112 = load i32, i32* %i.addr.3, align 4
  %113 = call i8* @nish_str_from_i32(i32 %112)
  %114 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %113)
  store i8* %114, i8** %scratch.addr.3, align 8
  %115 = load i8*, i8** %scratch.addr.3, align 8
  %116 = bitcast i8* %115 to i64*
  %117 = load i64, i64* %116, align 8
  %118 = trunc i64 %117 to i32
  store i32 %118, i32* %total.addr, align 4
  %119 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %120 = call %struct.nish_result.str.i32* @unpack(%struct.nish_array* %119, i32 0)
  store %struct.nish_result.str.i32* %120, %struct.nish_result.str.i32** %r.addr.3, align 8
  %121 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.3, align 8
  %122 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %121, i32 0, i32 0
  %123 = load i1, i1* %122, align 1
  %124 = call i1 @llvm.expect.i1(i1 %123, i1 true)
  br i1 %124, label %if.then.3, label %if.end.3

if.then.3:
  %125 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.3, align 8
  %126 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %125, i32 0, i32 1
  %127 = load i8*, i8** %126, align 8
  store i8* %127, i8** %last.addr, align 8
  br label %if.end.3

if.end.3:
  %128 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %129 = load i8*, i8** %128, align 8
  %130 = icmp eq i8* %129, %109
  br i1 %130, label %pass.rewind.3, label %pass.free.3

pass.rewind.3:
  %131 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %111, i64* %131, align 8
  br label %pass.done.3

pass.free.3:
  %132 = ptrtoint i8* %109 to i64
  %133 = add i64 %132, %111
  call void @nish_arena_release(i64 %133)
  br label %pass.done.3

pass.done.3:
  br label %for.inc.3

for.inc.3:
  %134 = load i32, i32* %i.addr.3, align 4
  %135 = add nsw i32 %134, 1
  store i32 %135, i32* %i.addr.3, align 4
  br label %for.cond.3

for.end.3:
  %136 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.9 to i8*), i8* %136)
  store i32 0, i32* %i.addr.4, align 4
  br label %for.cond.4

for.cond.4:
  %137 = load i32, i32* %i.addr.4, align 4
  %138 = icmp slt i32 %137, 3
  br i1 %138, label %for.body.4, label %for.end.4

for.body.4:
  %139 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %140 = load i8*, i8** %139, align 8
  %141 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %142 = load i64, i64* %141, align 8
  %143 = load i32, i32* %i.addr.4, align 4
  %144 = call i8* @nish_str_from_i32(i32 %143)
  %145 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %144)
  store i8* %145, i8** %scratch.addr.4, align 8
  %146 = load i8*, i8** %scratch.addr.4, align 8
  %147 = bitcast i8* %146 to i64*
  %148 = load i64, i64* %147, align 8
  %149 = trunc i64 %148 to i32
  store i32 %149, i32* %total.addr, align 4
  %150 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %151 = call %struct.nish_result.str.i32* @pass(%struct.nish_array* %150, i32 0)
  store %struct.nish_result.str.i32* %151, %struct.nish_result.str.i32** %r.addr.4, align 8
  %152 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.4, align 8
  %153 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %152, i32 0, i32 0
  %154 = load i1, i1* %153, align 1
  %155 = call i1 @llvm.expect.i1(i1 %154, i1 true)
  br i1 %155, label %if.then.4, label %if.end.4

if.then.4:
  %156 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.4, align 8
  %157 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %156, i32 0, i32 1
  %158 = load i8*, i8** %157, align 8
  store i8* %158, i8** %last.addr, align 8
  br label %if.end.4

if.end.4:
  %159 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %160 = load i8*, i8** %159, align 8
  %161 = icmp eq i8* %160, %140
  br i1 %161, label %pass.rewind.4, label %pass.free.4

pass.rewind.4:
  %162 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %142, i64* %162, align 8
  br label %pass.done.4

pass.free.4:
  %163 = ptrtoint i8* %140 to i64
  %164 = add i64 %163, %142
  call void @nish_arena_release(i64 %164)
  br label %pass.done.4

pass.done.4:
  br label %for.inc.4

for.inc.4:
  %165 = load i32, i32* %i.addr.4, align 4
  %166 = add nsw i32 %165, 1
  store i32 %166, i32* %i.addr.4, align 4
  br label %for.cond.4

for.end.4:
  %167 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), i8* %167)
  store i32 0, i32* %i.addr.5, align 4
  br label %for.cond.5

for.cond.5:
  %168 = load i32, i32* %i.addr.5, align 4
  %169 = icmp slt i32 %168, 3
  br i1 %169, label %for.body.5, label %for.end.5

for.body.5:
  %170 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %171 = load i8*, i8** %170, align 8
  %172 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %173 = load i64, i64* %172, align 8
  %174 = load i32, i32* %i.addr.5, align 4
  %175 = call i8* @nish_str_from_i32(i32 %174)
  %176 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %175)
  store i8* %176, i8** %scratch.addr.5, align 8
  %177 = load i8*, i8** %scratch.addr.5, align 8
  %178 = bitcast i8* %177 to i64*
  %179 = load i64, i64* %178, align 8
  %180 = trunc i64 %179 to i32
  store i32 %180, i32* %total.addr, align 4
  %181 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %182 = call %struct.nish_result.str.i32* @again(%struct.nish_array* %181, i32 0, i32 2)
  store %struct.nish_result.str.i32* %182, %struct.nish_result.str.i32** %r.addr.5, align 8
  %183 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.5, align 8
  %184 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %183, i32 0, i32 0
  %185 = load i1, i1* %184, align 1
  %186 = call i1 @llvm.expect.i1(i1 %185, i1 true)
  br i1 %186, label %if.then.5, label %if.end.5

if.then.5:
  %187 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.5, align 8
  %188 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %187, i32 0, i32 1
  %189 = load i8*, i8** %188, align 8
  store i8* %189, i8** %last.addr, align 8
  br label %if.end.5

if.end.5:
  %190 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %191 = load i8*, i8** %190, align 8
  %192 = icmp eq i8* %191, %171
  br i1 %192, label %pass.rewind.5, label %pass.free.5

pass.rewind.5:
  %193 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %173, i64* %193, align 8
  br label %pass.done.5

pass.free.5:
  %194 = ptrtoint i8* %171 to i64
  %195 = add i64 %194, %173
  call void @nish_arena_release(i64 %195)
  br label %pass.done.5

pass.done.5:
  br label %for.inc.5

for.inc.5:
  %196 = load i32, i32* %i.addr.5, align 4
  %197 = add nsw i32 %196, 1
  store i32 %197, i32* %i.addr.5, align 4
  br label %for.cond.5

for.end.5:
  %198 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [6 x i8] }* @.str.11 to i8*), i8* %198)
  store i32 0, i32* %i.addr.6, align 4
  br label %for.cond.6

for.cond.6:
  %199 = load i32, i32* %i.addr.6, align 4
  %200 = icmp slt i32 %199, 3
  br i1 %200, label %for.body.6, label %for.end.6

for.body.6:
  %201 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %202 = load i8*, i8** %201, align 8
  %203 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %204 = load i64, i64* %203, align 8
  %205 = load i32, i32* %i.addr.6, align 4
  %206 = call i8* @nish_str_from_i32(i32 %205)
  %207 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %206)
  store i8* %207, i8** %scratch.addr.6, align 8
  %208 = load i8*, i8** %scratch.addr.6, align 8
  %209 = bitcast i8* %208 to i64*
  %210 = load i64, i64* %209, align 8
  %211 = trunc i64 %210 to i32
  store i32 %211, i32* %total.addr, align 4
  %212 = load %struct.Book*, %struct.Book** %book.addr, align 8
  %213 = call %struct.nish_result.str.i32* @Book.at(%struct.Book* %212, i32 0)
  store %struct.nish_result.str.i32* %213, %struct.nish_result.str.i32** %r.addr.6, align 8
  %214 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.6, align 8
  %215 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %214, i32 0, i32 0
  %216 = load i1, i1* %215, align 1
  %217 = call i1 @llvm.expect.i1(i1 %216, i1 true)
  br i1 %217, label %if.then.6, label %if.end.6

if.then.6:
  %218 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.6, align 8
  %219 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %218, i32 0, i32 1
  %220 = load i8*, i8** %219, align 8
  store i8* %220, i8** %last.addr, align 8
  br label %if.end.6

if.end.6:
  %221 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %222 = load i8*, i8** %221, align 8
  %223 = icmp eq i8* %222, %202
  br i1 %223, label %pass.rewind.6, label %pass.free.6

pass.rewind.6:
  %224 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %204, i64* %224, align 8
  br label %pass.done.6

pass.free.6:
  %225 = ptrtoint i8* %202 to i64
  %226 = add i64 %225, %204
  call void @nish_arena_release(i64 %226)
  br label %pass.done.6

pass.done.6:
  br label %for.inc.6

for.inc.6:
  %227 = load i32, i32* %i.addr.6, align 4
  %228 = add nsw i32 %227, 1
  store i32 %228, i32* %i.addr.6, align 4
  br label %for.cond.6

for.end.6:
  %229 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.12 to i8*), i8* %229)
  store i32 0, i32* %i.addr.7, align 4
  br label %for.cond.7

for.cond.7:
  %230 = load i32, i32* %i.addr.7, align 4
  %231 = icmp slt i32 %230, 3
  br i1 %231, label %for.body.7, label %for.end.7

for.body.7:
  %232 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %233 = load i8*, i8** %232, align 8
  %234 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %235 = load i64, i64* %234, align 8
  %236 = load i32, i32* %i.addr.7, align 4
  %237 = call i8* @nish_str_from_i32(i32 %236)
  %238 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %237)
  store i8* %238, i8** %scratch.addr.7, align 8
  %239 = load i8*, i8** %scratch.addr.7, align 8
  %240 = bitcast i8* %239 to i64*
  %241 = load i64, i64* %240, align 8
  %242 = trunc i64 %241 to i32
  store i32 %242, i32* %total.addr, align 4
  %243 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %244 = call %struct.nish_result.i32.str* @refusal(%struct.nish_array* %243, i32 0)
  store %struct.nish_result.i32.str* %244, %struct.nish_result.i32.str** %r.addr.7, align 8
  %245 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr.7, align 8
  %246 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %245, i32 0, i32 0
  %247 = load i1, i1* %246, align 1
  %248 = xor i1 %247, true
  %249 = call i1 @llvm.expect.i1(i1 %248, i1 false)
  br i1 %249, label %if.then.7, label %if.end.7

if.then.7:
  %250 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr.7, align 8
  %251 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %250, i32 0, i32 2
  %252 = load i8*, i8** %251, align 8
  store i8* %252, i8** %last.addr, align 8
  br label %if.end.7

if.end.7:
  %253 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %254 = load i8*, i8** %253, align 8
  %255 = icmp eq i8* %254, %233
  br i1 %255, label %pass.rewind.7, label %pass.free.7

pass.rewind.7:
  %256 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %235, i64* %256, align 8
  br label %pass.done.7

pass.free.7:
  %257 = ptrtoint i8* %233 to i64
  %258 = add i64 %257, %235
  call void @nish_arena_release(i64 %258)
  br label %pass.done.7

pass.done.7:
  br label %for.inc.7

for.inc.7:
  %259 = load i32, i32* %i.addr.7, align 4
  %260 = add nsw i32 %259, 1
  store i32 %260, i32* %i.addr.7, align 4
  br label %for.cond.7

for.end.7:
  %261 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [8 x i8] }* @.str.13 to i8*), i8* %261)
  store i32 0, i32* %i.addr.8, align 4
  br label %for.cond.8

for.cond.8:
  %262 = load i32, i32* %i.addr.8, align 4
  %263 = icmp slt i32 %262, 3
  br i1 %263, label %for.body.8, label %for.end.8

for.body.8:
  %264 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %265 = load i8*, i8** %264, align 8
  %266 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %267 = load i64, i64* %266, align 8
  %268 = load i32, i32* %i.addr.8, align 4
  %269 = call i8* @nish_str_from_i32(i32 %268)
  %270 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %269)
  store i8* %270, i8** %scratch.addr.8, align 8
  %271 = load i8*, i8** %scratch.addr.8, align 8
  %272 = bitcast i8* %271 to i64*
  %273 = load i64, i64* %272, align 8
  %274 = trunc i64 %273 to i32
  store i32 %274, i32* %total.addr, align 4
  %275 = load i32, i32* %i.addr.8, align 4
  %276 = icmp eq i32 %275, 1
  br i1 %276, label %cond.true, label %cond.false

cond.true:
  %277 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %278 = call %struct.nish_result.str.i32* @find(%struct.nish_array* %277, i32 0)
  br label %cond.end

cond.false:
  %279 = load %struct.Book*, %struct.Book** %book.addr, align 8
  %280 = call %struct.nish_result.str.i32* @Book.at(%struct.Book* %279, i32 1)
  br label %cond.end

cond.end:
  %281 = phi %struct.nish_result.str.i32* [ %278, %cond.true ], [ %280, %cond.false ]
  store %struct.nish_result.str.i32* %281, %struct.nish_result.str.i32** %r.addr.8, align 8
  %282 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.8, align 8
  %283 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %282, i32 0, i32 0
  %284 = load i1, i1* %283, align 1
  %285 = call i1 @llvm.expect.i1(i1 %284, i1 true)
  br i1 %285, label %if.then.8, label %if.end.8

if.then.8:
  %286 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.8, align 8
  %287 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %286, i32 0, i32 1
  %288 = load i8*, i8** %287, align 8
  store i8* %288, i8** %last.addr, align 8
  br label %if.end.8

if.end.8:
  %289 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %290 = load i8*, i8** %289, align 8
  %291 = icmp eq i8* %290, %265
  br i1 %291, label %pass.rewind.8, label %pass.free.8

pass.rewind.8:
  %292 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %267, i64* %292, align 8
  br label %pass.done.8

pass.free.8:
  %293 = ptrtoint i8* %265 to i64
  %294 = add i64 %293, %267
  call void @nish_arena_release(i64 %294)
  br label %pass.done.8

pass.done.8:
  br label %for.inc.8

for.inc.8:
  %295 = load i32, i32* %i.addr.8, align 4
  %296 = add nsw i32 %295, 1
  store i32 %296, i32* %i.addr.8, align 4
  br label %for.cond.8

for.end.8:
  %297 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*), i8* %297)
  store i32 0, i32* %i.addr.9, align 4
  br label %for.cond.9

for.cond.9:
  %298 = load i32, i32* %i.addr.9, align 4
  %299 = icmp slt i32 %298, 3
  br i1 %299, label %for.body.9, label %for.end.9

for.body.9:
  %300 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %301 = load i8*, i8** %300, align 8
  %302 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %303 = load i64, i64* %302, align 8
  %304 = load i32, i32* %i.addr.9, align 4
  %305 = call i8* @nish_str_from_i32(i32 %304)
  %306 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %305)
  store i8* %306, i8** %scratch.addr.9, align 8
  %307 = load i8*, i8** %scratch.addr.9, align 8
  %308 = bitcast i8* %307 to i64*
  %309 = load i64, i64* %308, align 8
  %310 = trunc i64 %309 to i32
  store i32 %310, i32* %total.addr, align 4
  %311 = load i32, i32* %i.addr.9, align 4
  %312 = icmp ne i32 %311, 1
  br i1 %312, label %cond.true.1, label %cond.false.1

cond.true.1:
  %313 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %314 = call %struct.nish_result.str.i32* @find(%struct.nish_array* %313, i32 0)
  br label %cond.end.1

cond.false.1:
  %315 = load i32, i32* %i.addr.9, align 4
  %316 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 false, i1* %316, align 1
  %317 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %315, i32* %317, align 4
  br label %cond.end.1

cond.end.1:
  %318 = phi %struct.nish_result.str.i32* [ %314, %cond.true.1 ], [ %nish_result.str.i32.obj, %cond.false.1 ]
  store %struct.nish_result.str.i32* %318, %struct.nish_result.str.i32** %r.addr.9, align 8
  %319 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.9, align 8
  %320 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %319, i32 0, i32 0
  %321 = load i1, i1* %320, align 1
  %322 = call i1 @llvm.expect.i1(i1 %321, i1 true)
  br i1 %322, label %if.then.9, label %if.end.9

if.then.9:
  %323 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.9, align 8
  %324 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %323, i32 0, i32 1
  %325 = load i8*, i8** %324, align 8
  store i8* %325, i8** %last.addr, align 8
  br label %if.end.9

if.end.9:
  %326 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %327 = load i8*, i8** %326, align 8
  %328 = icmp eq i8* %327, %301
  br i1 %328, label %pass.rewind.9, label %pass.free.9

pass.rewind.9:
  %329 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %303, i64* %329, align 8
  br label %pass.done.9

pass.free.9:
  %330 = ptrtoint i8* %301 to i64
  %331 = add i64 %330, %303
  call void @nish_arena_release(i64 %331)
  br label %pass.done.9

pass.done.9:
  br label %for.inc.9

for.inc.9:
  %332 = load i32, i32* %i.addr.9, align 4
  %333 = add nsw i32 %332, 1
  store i32 %333, i32* %i.addr.9, align 4
  br label %for.cond.9

for.end.9:
  %334 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.15 to i8*), i8* %334)
  store i32 0, i32* %i.addr.10, align 4
  %335 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %336 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %335, i64 0, i32 0
  %337 = load i64, i64* %336, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %338 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %335, i64 0, i32 2
  %339 = load i8*, i8** %338, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  br label %for.cond.10

for.cond.10:
  %340 = load i32, i32* %i.addr.10, align 4
  %341 = icmp slt i32 %340, 3
  br i1 %341, label %for.body.10, label %for.end.10

for.body.10:
  %342 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %343 = load i8*, i8** %342, align 8
  %344 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %345 = load i64, i64* %344, align 8
  %346 = load i32, i32* %i.addr.10, align 4
  %347 = call i8* @nish_str_from_i32(i32 %346)
  %348 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %347)
  store i8* %348, i8** %scratch.addr.10, align 8
  %349 = load i8*, i8** %scratch.addr.10, align 8
  %350 = bitcast i8* %349 to i64*
  %351 = load i64, i64* %350, align 8
  %352 = trunc i64 %351 to i32
  store i32 %352, i32* %total.addr, align 4
  %353 = load i32, i32* %i.addr.10, align 4
  %354 = icmp eq i32 %353, 1
  br i1 %354, label %cond.true.2, label %cond.false.2

cond.true.2:
  %355 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %356 = call %struct.nish_result.str.i32* @find(%struct.nish_array* %355, i32 0)
  br label %cond.end.2

cond.false.2:
  %357 = icmp ult i64 1, %337
  br i1 %357, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 1, i64 %337)
  unreachable

bounds.ok:
  %358 = bitcast i8* %339 to i8**
  %359 = getelementptr inbounds i8*, i8** %358, i64 1
  %360 = load i8*, i8** %359, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %361 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 0
  store i1 true, i1* %361, align 1
  %362 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 1
  store i8* %360, i8** %362, align 8
  br label %cond.end.2

cond.end.2:
  %363 = phi %struct.nish_result.str.i32* [ %356, %cond.true.2 ], [ %nish_result.str.i32.obj.1, %bounds.ok ]
  store %struct.nish_result.str.i32* %363, %struct.nish_result.str.i32** %r.addr.10, align 8
  %364 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.10, align 8
  %365 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %364, i32 0, i32 0
  %366 = load i1, i1* %365, align 1
  %367 = call i1 @llvm.expect.i1(i1 %366, i1 true)
  br i1 %367, label %if.then.10, label %if.end.10

if.then.10:
  %368 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.10, align 8
  %369 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %368, i32 0, i32 1
  %370 = load i8*, i8** %369, align 8
  store i8* %370, i8** %last.addr, align 8
  br label %if.end.10

if.end.10:
  %371 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %372 = load i8*, i8** %371, align 8
  %373 = icmp eq i8* %372, %343
  br i1 %373, label %pass.rewind.10, label %pass.free.10

pass.rewind.10:
  %374 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %345, i64* %374, align 8
  br label %pass.done.10

pass.free.10:
  %375 = ptrtoint i8* %343 to i64
  %376 = add i64 %375, %345
  call void @nish_arena_release(i64 %376)
  br label %pass.done.10

pass.done.10:
  br label %for.inc.10

for.inc.10:
  %377 = load i32, i32* %i.addr.10, align 4
  %378 = add nsw i32 %377, 1
  store i32 %378, i32* %i.addr.10, align 4
  br label %for.cond.10

for.end.10:
  %379 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [6 x i8] }* @.str.16 to i8*), i8* %379)
  %380 = load i32, i32* %total.addr, align 4
  %381 = call i8* @nish_str_from_i32(i32 %380)
  call void @nish_print(i8* %381)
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
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!18, !19, !20, !21, !22}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Book", !2, i64 0}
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
!14 = !{!12, !11, i64 16}
!15 = !{!"element ptr", !1, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{!12, !10, i64 8}
!18 = !{i32 8, !"cf-protection-branch", i32 1}
!19 = !{i32 8, !"cf-protection-return", i32 1}
!20 = !{i32 8, !"branch-target-enforcement", i32 1}
!21 = !{i32 8, !"sign-return-address", i32 1}
!22 = !{i32 4, !"probe-stack", !"inline-asm"}
