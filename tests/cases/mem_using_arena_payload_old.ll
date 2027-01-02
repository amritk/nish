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
  %a.addr = alloca i64, align 8
  %scratch.addr = alloca i8*, align 8
  %r.addr = alloca %struct.nish_result.str.i32*, align 8
  %i.addr.1 = alloca i32, align 4
  %a.addr.1 = alloca i64, align 8
  %scratch.addr.1 = alloca i8*, align 8
  %r.addr.1 = alloca %struct.nish_result.str.i32*, align 8
  %i.addr.2 = alloca i32, align 4
  %a.addr.2 = alloca i64, align 8
  %scratch.addr.2 = alloca i8*, align 8
  %r.addr.2 = alloca %struct.nish_result.str.i32*, align 8
  %i.addr.3 = alloca i32, align 4
  %a.addr.3 = alloca i64, align 8
  %scratch.addr.3 = alloca i8*, align 8
  %r.addr.3 = alloca %struct.nish_result.str.i32*, align 8
  %i.addr.4 = alloca i32, align 4
  %a.addr.4 = alloca i64, align 8
  %scratch.addr.4 = alloca i8*, align 8
  %r.addr.4 = alloca %struct.nish_result.str.i32*, align 8
  %i.addr.5 = alloca i32, align 4
  %a.addr.5 = alloca i64, align 8
  %scratch.addr.5 = alloca i8*, align 8
  %r.addr.5 = alloca %struct.nish_result.str.i32*, align 8
  %i.addr.6 = alloca i32, align 4
  %a.addr.6 = alloca i64, align 8
  %scratch.addr.6 = alloca i8*, align 8
  %r.addr.6 = alloca %struct.nish_result.str.i32*, align 8
  %i.addr.7 = alloca i32, align 4
  %a.addr.7 = alloca i64, align 8
  %scratch.addr.7 = alloca i8*, align 8
  %r.addr.7 = alloca %struct.nish_result.i32.str*, align 8
  %i.addr.8 = alloca i32, align 4
  %a.addr.8 = alloca i64, align 8
  %scratch.addr.8 = alloca i8*, align 8
  %r.addr.8 = alloca %struct.nish_result.str.i32*, align 8
  %i.addr.9 = alloca i32, align 4
  %a.addr.9 = alloca i64, align 8
  %scratch.addr.9 = alloca i8*, align 8
  %r.addr.9 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %i.addr.10 = alloca i32, align 4
  %a.addr.10 = alloca i64, align 8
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
  %19 = call i64 @nish_arena_mark()
  store i64 %19, i64* %a.addr, align 8
  %20 = load i64, i64* %a.addr, align 8
  %21 = load i32, i32* %i.addr, align 4
  %22 = call i8* @nish_str_from_i32(i32 %21)
  %23 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %22)
  store i8* %23, i8** %scratch.addr, align 8
  %24 = load i8*, i8** %scratch.addr, align 8
  %25 = bitcast i8* %24 to i64*
  %26 = load i64, i64* %25, align 8
  %27 = trunc i64 %26 to i32
  store i32 %27, i32* %total.addr, align 4
  %28 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %29 = call %struct.nish_result.str.i32* @find(%struct.nish_array* %28, i32 0)
  store %struct.nish_result.str.i32* %29, %struct.nish_result.str.i32** %r.addr, align 8
  %30 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %31 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %30, i32 0, i32 0
  %32 = load i1, i1* %31, align 1
  %33 = call i1 @llvm.expect.i1(i1 %32, i1 true)
  br i1 %33, label %if.then, label %if.end

if.then:
  %34 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %35 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %34, i32 0, i32 1
  %36 = load i8*, i8** %35, align 8
  store i8* %36, i8** %last.addr, align 8
  br label %if.end

if.end:
  call void @nish_arena_release(i64 %20)
  %37 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %38 = load i8*, i8** %37, align 8
  %39 = icmp eq i8* %38, %16
  br i1 %39, label %pass.rewind, label %pass.free

pass.rewind:
  %40 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %18, i64* %40, align 8
  br label %pass.done

pass.free:
  %41 = ptrtoint i8* %16 to i64
  %42 = add i64 %41, %18
  call void @nish_arena_release(i64 %42)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %43 = load i32, i32* %i.addr, align 4
  %44 = add nsw i32 %43, 1
  store i32 %44, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %45 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* %45)
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %46 = load i32, i32* %i.addr.1, align 4
  %47 = icmp slt i32 %46, 3
  br i1 %47, label %for.body.1, label %for.end.1

for.body.1:
  %48 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %49 = load i8*, i8** %48, align 8
  %50 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %51 = load i64, i64* %50, align 8
  %52 = call i64 @nish_arena_mark()
  store i64 %52, i64* %a.addr.1, align 8
  %53 = load i64, i64* %a.addr.1, align 8
  %54 = load i32, i32* %i.addr.1, align 4
  %55 = call i8* @nish_str_from_i32(i32 %54)
  %56 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %55)
  store i8* %56, i8** %scratch.addr.1, align 8
  %57 = load i8*, i8** %scratch.addr.1, align 8
  %58 = bitcast i8* %57 to i64*
  %59 = load i64, i64* %58, align 8
  %60 = trunc i64 %59 to i32
  store i32 %60, i32* %total.addr, align 4
  %61 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %62 = call %struct.nish_result.str.i32* @findIn(%struct.nish_array* %61, i32 0)
  store %struct.nish_result.str.i32* %62, %struct.nish_result.str.i32** %r.addr.1, align 8
  %63 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.1, align 8
  %64 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %63, i32 0, i32 0
  %65 = load i1, i1* %64, align 1
  %66 = call i1 @llvm.expect.i1(i1 %65, i1 true)
  br i1 %66, label %if.then.1, label %if.end.1

if.then.1:
  %67 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.1, align 8
  %68 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %67, i32 0, i32 1
  %69 = load i8*, i8** %68, align 8
  store i8* %69, i8** %last.addr, align 8
  br label %if.end.1

if.end.1:
  call void @nish_arena_release(i64 %53)
  %70 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %71 = load i8*, i8** %70, align 8
  %72 = icmp eq i8* %71, %49
  br i1 %72, label %pass.rewind.1, label %pass.free.1

pass.rewind.1:
  %73 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %51, i64* %73, align 8
  br label %pass.done.1

pass.free.1:
  %74 = ptrtoint i8* %49 to i64
  %75 = add i64 %74, %51
  call void @nish_arena_release(i64 %75)
  br label %pass.done.1

pass.done.1:
  br label %for.inc.1

for.inc.1:
  %76 = load i32, i32* %i.addr.1, align 4
  %77 = add nsw i32 %76, 1
  store i32 %77, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %78 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*), i8* %78)
  store i32 0, i32* %i.addr.2, align 4
  br label %for.cond.2

for.cond.2:
  %79 = load i32, i32* %i.addr.2, align 4
  %80 = icmp slt i32 %79, 3
  br i1 %80, label %for.body.2, label %for.end.2

for.body.2:
  %81 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %82 = load i8*, i8** %81, align 8
  %83 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %84 = load i64, i64* %83, align 8
  %85 = call i64 @nish_arena_mark()
  store i64 %85, i64* %a.addr.2, align 8
  %86 = load i64, i64* %a.addr.2, align 8
  %87 = load i32, i32* %i.addr.2, align 4
  %88 = call i8* @nish_str_from_i32(i32 %87)
  %89 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %88)
  store i8* %89, i8** %scratch.addr.2, align 8
  %90 = load i8*, i8** %scratch.addr.2, align 8
  %91 = bitcast i8* %90 to i64*
  %92 = load i64, i64* %91, align 8
  %93 = trunc i64 %92 to i32
  store i32 %93, i32* %total.addr, align 4
  %94 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %95 = call %struct.nish_result.str.i32* @forward(%struct.nish_array* %94, i32 0)
  store %struct.nish_result.str.i32* %95, %struct.nish_result.str.i32** %r.addr.2, align 8
  %96 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.2, align 8
  %97 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %96, i32 0, i32 0
  %98 = load i1, i1* %97, align 1
  %99 = call i1 @llvm.expect.i1(i1 %98, i1 true)
  br i1 %99, label %if.then.2, label %if.end.2

if.then.2:
  %100 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.2, align 8
  %101 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %100, i32 0, i32 1
  %102 = load i8*, i8** %101, align 8
  store i8* %102, i8** %last.addr, align 8
  br label %if.end.2

if.end.2:
  call void @nish_arena_release(i64 %86)
  %103 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %104 = load i8*, i8** %103, align 8
  %105 = icmp eq i8* %104, %82
  br i1 %105, label %pass.rewind.2, label %pass.free.2

pass.rewind.2:
  %106 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %84, i64* %106, align 8
  br label %pass.done.2

pass.free.2:
  %107 = ptrtoint i8* %82 to i64
  %108 = add i64 %107, %84
  call void @nish_arena_release(i64 %108)
  br label %pass.done.2

pass.done.2:
  br label %for.inc.2

for.inc.2:
  %109 = load i32, i32* %i.addr.2, align 4
  %110 = add nsw i32 %109, 1
  store i32 %110, i32* %i.addr.2, align 4
  br label %for.cond.2

for.end.2:
  %111 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [8 x i8] }* @.str.8 to i8*), i8* %111)
  store i32 0, i32* %i.addr.3, align 4
  br label %for.cond.3

for.cond.3:
  %112 = load i32, i32* %i.addr.3, align 4
  %113 = icmp slt i32 %112, 3
  br i1 %113, label %for.body.3, label %for.end.3

for.body.3:
  %114 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %115 = load i8*, i8** %114, align 8
  %116 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %117 = load i64, i64* %116, align 8
  %118 = call i64 @nish_arena_mark()
  store i64 %118, i64* %a.addr.3, align 8
  %119 = load i64, i64* %a.addr.3, align 8
  %120 = load i32, i32* %i.addr.3, align 4
  %121 = call i8* @nish_str_from_i32(i32 %120)
  %122 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %121)
  store i8* %122, i8** %scratch.addr.3, align 8
  %123 = load i8*, i8** %scratch.addr.3, align 8
  %124 = bitcast i8* %123 to i64*
  %125 = load i64, i64* %124, align 8
  %126 = trunc i64 %125 to i32
  store i32 %126, i32* %total.addr, align 4
  %127 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %128 = call %struct.nish_result.str.i32* @unpack(%struct.nish_array* %127, i32 0)
  store %struct.nish_result.str.i32* %128, %struct.nish_result.str.i32** %r.addr.3, align 8
  %129 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.3, align 8
  %130 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %129, i32 0, i32 0
  %131 = load i1, i1* %130, align 1
  %132 = call i1 @llvm.expect.i1(i1 %131, i1 true)
  br i1 %132, label %if.then.3, label %if.end.3

if.then.3:
  %133 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.3, align 8
  %134 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %133, i32 0, i32 1
  %135 = load i8*, i8** %134, align 8
  store i8* %135, i8** %last.addr, align 8
  br label %if.end.3

if.end.3:
  call void @nish_arena_release(i64 %119)
  %136 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %137 = load i8*, i8** %136, align 8
  %138 = icmp eq i8* %137, %115
  br i1 %138, label %pass.rewind.3, label %pass.free.3

pass.rewind.3:
  %139 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %117, i64* %139, align 8
  br label %pass.done.3

pass.free.3:
  %140 = ptrtoint i8* %115 to i64
  %141 = add i64 %140, %117
  call void @nish_arena_release(i64 %141)
  br label %pass.done.3

pass.done.3:
  br label %for.inc.3

for.inc.3:
  %142 = load i32, i32* %i.addr.3, align 4
  %143 = add nsw i32 %142, 1
  store i32 %143, i32* %i.addr.3, align 4
  br label %for.cond.3

for.end.3:
  %144 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.9 to i8*), i8* %144)
  store i32 0, i32* %i.addr.4, align 4
  br label %for.cond.4

for.cond.4:
  %145 = load i32, i32* %i.addr.4, align 4
  %146 = icmp slt i32 %145, 3
  br i1 %146, label %for.body.4, label %for.end.4

for.body.4:
  %147 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %148 = load i8*, i8** %147, align 8
  %149 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %150 = load i64, i64* %149, align 8
  %151 = call i64 @nish_arena_mark()
  store i64 %151, i64* %a.addr.4, align 8
  %152 = load i64, i64* %a.addr.4, align 8
  %153 = load i32, i32* %i.addr.4, align 4
  %154 = call i8* @nish_str_from_i32(i32 %153)
  %155 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %154)
  store i8* %155, i8** %scratch.addr.4, align 8
  %156 = load i8*, i8** %scratch.addr.4, align 8
  %157 = bitcast i8* %156 to i64*
  %158 = load i64, i64* %157, align 8
  %159 = trunc i64 %158 to i32
  store i32 %159, i32* %total.addr, align 4
  %160 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %161 = call %struct.nish_result.str.i32* @pass(%struct.nish_array* %160, i32 0)
  store %struct.nish_result.str.i32* %161, %struct.nish_result.str.i32** %r.addr.4, align 8
  %162 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.4, align 8
  %163 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %162, i32 0, i32 0
  %164 = load i1, i1* %163, align 1
  %165 = call i1 @llvm.expect.i1(i1 %164, i1 true)
  br i1 %165, label %if.then.4, label %if.end.4

if.then.4:
  %166 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.4, align 8
  %167 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %166, i32 0, i32 1
  %168 = load i8*, i8** %167, align 8
  store i8* %168, i8** %last.addr, align 8
  br label %if.end.4

if.end.4:
  call void @nish_arena_release(i64 %152)
  %169 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %170 = load i8*, i8** %169, align 8
  %171 = icmp eq i8* %170, %148
  br i1 %171, label %pass.rewind.4, label %pass.free.4

pass.rewind.4:
  %172 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %150, i64* %172, align 8
  br label %pass.done.4

pass.free.4:
  %173 = ptrtoint i8* %148 to i64
  %174 = add i64 %173, %150
  call void @nish_arena_release(i64 %174)
  br label %pass.done.4

pass.done.4:
  br label %for.inc.4

for.inc.4:
  %175 = load i32, i32* %i.addr.4, align 4
  %176 = add nsw i32 %175, 1
  store i32 %176, i32* %i.addr.4, align 4
  br label %for.cond.4

for.end.4:
  %177 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), i8* %177)
  store i32 0, i32* %i.addr.5, align 4
  br label %for.cond.5

for.cond.5:
  %178 = load i32, i32* %i.addr.5, align 4
  %179 = icmp slt i32 %178, 3
  br i1 %179, label %for.body.5, label %for.end.5

for.body.5:
  %180 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %181 = load i8*, i8** %180, align 8
  %182 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %183 = load i64, i64* %182, align 8
  %184 = call i64 @nish_arena_mark()
  store i64 %184, i64* %a.addr.5, align 8
  %185 = load i64, i64* %a.addr.5, align 8
  %186 = load i32, i32* %i.addr.5, align 4
  %187 = call i8* @nish_str_from_i32(i32 %186)
  %188 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %187)
  store i8* %188, i8** %scratch.addr.5, align 8
  %189 = load i8*, i8** %scratch.addr.5, align 8
  %190 = bitcast i8* %189 to i64*
  %191 = load i64, i64* %190, align 8
  %192 = trunc i64 %191 to i32
  store i32 %192, i32* %total.addr, align 4
  %193 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %194 = call %struct.nish_result.str.i32* @again(%struct.nish_array* %193, i32 0, i32 2)
  store %struct.nish_result.str.i32* %194, %struct.nish_result.str.i32** %r.addr.5, align 8
  %195 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.5, align 8
  %196 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %195, i32 0, i32 0
  %197 = load i1, i1* %196, align 1
  %198 = call i1 @llvm.expect.i1(i1 %197, i1 true)
  br i1 %198, label %if.then.5, label %if.end.5

if.then.5:
  %199 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.5, align 8
  %200 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %199, i32 0, i32 1
  %201 = load i8*, i8** %200, align 8
  store i8* %201, i8** %last.addr, align 8
  br label %if.end.5

if.end.5:
  call void @nish_arena_release(i64 %185)
  %202 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %203 = load i8*, i8** %202, align 8
  %204 = icmp eq i8* %203, %181
  br i1 %204, label %pass.rewind.5, label %pass.free.5

pass.rewind.5:
  %205 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %183, i64* %205, align 8
  br label %pass.done.5

pass.free.5:
  %206 = ptrtoint i8* %181 to i64
  %207 = add i64 %206, %183
  call void @nish_arena_release(i64 %207)
  br label %pass.done.5

pass.done.5:
  br label %for.inc.5

for.inc.5:
  %208 = load i32, i32* %i.addr.5, align 4
  %209 = add nsw i32 %208, 1
  store i32 %209, i32* %i.addr.5, align 4
  br label %for.cond.5

for.end.5:
  %210 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [6 x i8] }* @.str.11 to i8*), i8* %210)
  store i32 0, i32* %i.addr.6, align 4
  br label %for.cond.6

for.cond.6:
  %211 = load i32, i32* %i.addr.6, align 4
  %212 = icmp slt i32 %211, 3
  br i1 %212, label %for.body.6, label %for.end.6

for.body.6:
  %213 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %214 = load i8*, i8** %213, align 8
  %215 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %216 = load i64, i64* %215, align 8
  %217 = call i64 @nish_arena_mark()
  store i64 %217, i64* %a.addr.6, align 8
  %218 = load i64, i64* %a.addr.6, align 8
  %219 = load i32, i32* %i.addr.6, align 4
  %220 = call i8* @nish_str_from_i32(i32 %219)
  %221 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %220)
  store i8* %221, i8** %scratch.addr.6, align 8
  %222 = load i8*, i8** %scratch.addr.6, align 8
  %223 = bitcast i8* %222 to i64*
  %224 = load i64, i64* %223, align 8
  %225 = trunc i64 %224 to i32
  store i32 %225, i32* %total.addr, align 4
  %226 = load %struct.Book*, %struct.Book** %book.addr, align 8
  %227 = call %struct.nish_result.str.i32* @Book.at(%struct.Book* %226, i32 0)
  store %struct.nish_result.str.i32* %227, %struct.nish_result.str.i32** %r.addr.6, align 8
  %228 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.6, align 8
  %229 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %228, i32 0, i32 0
  %230 = load i1, i1* %229, align 1
  %231 = call i1 @llvm.expect.i1(i1 %230, i1 true)
  br i1 %231, label %if.then.6, label %if.end.6

if.then.6:
  %232 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.6, align 8
  %233 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %232, i32 0, i32 1
  %234 = load i8*, i8** %233, align 8
  store i8* %234, i8** %last.addr, align 8
  br label %if.end.6

if.end.6:
  call void @nish_arena_release(i64 %218)
  %235 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %236 = load i8*, i8** %235, align 8
  %237 = icmp eq i8* %236, %214
  br i1 %237, label %pass.rewind.6, label %pass.free.6

pass.rewind.6:
  %238 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %216, i64* %238, align 8
  br label %pass.done.6

pass.free.6:
  %239 = ptrtoint i8* %214 to i64
  %240 = add i64 %239, %216
  call void @nish_arena_release(i64 %240)
  br label %pass.done.6

pass.done.6:
  br label %for.inc.6

for.inc.6:
  %241 = load i32, i32* %i.addr.6, align 4
  %242 = add nsw i32 %241, 1
  store i32 %242, i32* %i.addr.6, align 4
  br label %for.cond.6

for.end.6:
  %243 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.12 to i8*), i8* %243)
  store i32 0, i32* %i.addr.7, align 4
  br label %for.cond.7

for.cond.7:
  %244 = load i32, i32* %i.addr.7, align 4
  %245 = icmp slt i32 %244, 3
  br i1 %245, label %for.body.7, label %for.end.7

for.body.7:
  %246 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %247 = load i8*, i8** %246, align 8
  %248 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %249 = load i64, i64* %248, align 8
  %250 = call i64 @nish_arena_mark()
  store i64 %250, i64* %a.addr.7, align 8
  %251 = load i64, i64* %a.addr.7, align 8
  %252 = load i32, i32* %i.addr.7, align 4
  %253 = call i8* @nish_str_from_i32(i32 %252)
  %254 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %253)
  store i8* %254, i8** %scratch.addr.7, align 8
  %255 = load i8*, i8** %scratch.addr.7, align 8
  %256 = bitcast i8* %255 to i64*
  %257 = load i64, i64* %256, align 8
  %258 = trunc i64 %257 to i32
  store i32 %258, i32* %total.addr, align 4
  %259 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %260 = call %struct.nish_result.i32.str* @refusal(%struct.nish_array* %259, i32 0)
  store %struct.nish_result.i32.str* %260, %struct.nish_result.i32.str** %r.addr.7, align 8
  %261 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr.7, align 8
  %262 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %261, i32 0, i32 0
  %263 = load i1, i1* %262, align 1
  %264 = xor i1 %263, true
  %265 = call i1 @llvm.expect.i1(i1 %264, i1 false)
  br i1 %265, label %if.then.7, label %if.end.7

if.then.7:
  %266 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr.7, align 8
  %267 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %266, i32 0, i32 2
  %268 = load i8*, i8** %267, align 8
  store i8* %268, i8** %last.addr, align 8
  br label %if.end.7

if.end.7:
  call void @nish_arena_release(i64 %251)
  %269 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %270 = load i8*, i8** %269, align 8
  %271 = icmp eq i8* %270, %247
  br i1 %271, label %pass.rewind.7, label %pass.free.7

pass.rewind.7:
  %272 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %249, i64* %272, align 8
  br label %pass.done.7

pass.free.7:
  %273 = ptrtoint i8* %247 to i64
  %274 = add i64 %273, %249
  call void @nish_arena_release(i64 %274)
  br label %pass.done.7

pass.done.7:
  br label %for.inc.7

for.inc.7:
  %275 = load i32, i32* %i.addr.7, align 4
  %276 = add nsw i32 %275, 1
  store i32 %276, i32* %i.addr.7, align 4
  br label %for.cond.7

for.end.7:
  %277 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [8 x i8] }* @.str.13 to i8*), i8* %277)
  store i32 0, i32* %i.addr.8, align 4
  br label %for.cond.8

for.cond.8:
  %278 = load i32, i32* %i.addr.8, align 4
  %279 = icmp slt i32 %278, 3
  br i1 %279, label %for.body.8, label %for.end.8

for.body.8:
  %280 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %281 = load i8*, i8** %280, align 8
  %282 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %283 = load i64, i64* %282, align 8
  %284 = call i64 @nish_arena_mark()
  store i64 %284, i64* %a.addr.8, align 8
  %285 = load i64, i64* %a.addr.8, align 8
  %286 = load i32, i32* %i.addr.8, align 4
  %287 = call i8* @nish_str_from_i32(i32 %286)
  %288 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %287)
  store i8* %288, i8** %scratch.addr.8, align 8
  %289 = load i8*, i8** %scratch.addr.8, align 8
  %290 = bitcast i8* %289 to i64*
  %291 = load i64, i64* %290, align 8
  %292 = trunc i64 %291 to i32
  store i32 %292, i32* %total.addr, align 4
  %293 = load i32, i32* %i.addr.8, align 4
  %294 = icmp eq i32 %293, 1
  br i1 %294, label %cond.true, label %cond.false

cond.true:
  %295 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %296 = call %struct.nish_result.str.i32* @find(%struct.nish_array* %295, i32 0)
  br label %cond.end

cond.false:
  %297 = load %struct.Book*, %struct.Book** %book.addr, align 8
  %298 = call %struct.nish_result.str.i32* @Book.at(%struct.Book* %297, i32 1)
  br label %cond.end

cond.end:
  %299 = phi %struct.nish_result.str.i32* [ %296, %cond.true ], [ %298, %cond.false ]
  store %struct.nish_result.str.i32* %299, %struct.nish_result.str.i32** %r.addr.8, align 8
  %300 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.8, align 8
  %301 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %300, i32 0, i32 0
  %302 = load i1, i1* %301, align 1
  %303 = call i1 @llvm.expect.i1(i1 %302, i1 true)
  br i1 %303, label %if.then.8, label %if.end.8

if.then.8:
  %304 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.8, align 8
  %305 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %304, i32 0, i32 1
  %306 = load i8*, i8** %305, align 8
  store i8* %306, i8** %last.addr, align 8
  br label %if.end.8

if.end.8:
  call void @nish_arena_release(i64 %285)
  %307 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %308 = load i8*, i8** %307, align 8
  %309 = icmp eq i8* %308, %281
  br i1 %309, label %pass.rewind.8, label %pass.free.8

pass.rewind.8:
  %310 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %283, i64* %310, align 8
  br label %pass.done.8

pass.free.8:
  %311 = ptrtoint i8* %281 to i64
  %312 = add i64 %311, %283
  call void @nish_arena_release(i64 %312)
  br label %pass.done.8

pass.done.8:
  br label %for.inc.8

for.inc.8:
  %313 = load i32, i32* %i.addr.8, align 4
  %314 = add nsw i32 %313, 1
  store i32 %314, i32* %i.addr.8, align 4
  br label %for.cond.8

for.end.8:
  %315 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*), i8* %315)
  store i32 0, i32* %i.addr.9, align 4
  br label %for.cond.9

for.cond.9:
  %316 = load i32, i32* %i.addr.9, align 4
  %317 = icmp slt i32 %316, 3
  br i1 %317, label %for.body.9, label %for.end.9

for.body.9:
  %318 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %319 = load i8*, i8** %318, align 8
  %320 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %321 = load i64, i64* %320, align 8
  %322 = call i64 @nish_arena_mark()
  store i64 %322, i64* %a.addr.9, align 8
  %323 = load i64, i64* %a.addr.9, align 8
  %324 = load i32, i32* %i.addr.9, align 4
  %325 = call i8* @nish_str_from_i32(i32 %324)
  %326 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %325)
  store i8* %326, i8** %scratch.addr.9, align 8
  %327 = load i8*, i8** %scratch.addr.9, align 8
  %328 = bitcast i8* %327 to i64*
  %329 = load i64, i64* %328, align 8
  %330 = trunc i64 %329 to i32
  store i32 %330, i32* %total.addr, align 4
  %331 = load i32, i32* %i.addr.9, align 4
  %332 = icmp ne i32 %331, 1
  br i1 %332, label %cond.true.1, label %cond.false.1

cond.true.1:
  %333 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %334 = call %struct.nish_result.str.i32* @find(%struct.nish_array* %333, i32 0)
  br label %cond.end.1

cond.false.1:
  %335 = load i32, i32* %i.addr.9, align 4
  %336 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 false, i1* %336, align 1
  %337 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %335, i32* %337, align 4
  br label %cond.end.1

cond.end.1:
  %338 = phi %struct.nish_result.str.i32* [ %334, %cond.true.1 ], [ %nish_result.str.i32.obj, %cond.false.1 ]
  store %struct.nish_result.str.i32* %338, %struct.nish_result.str.i32** %r.addr.9, align 8
  %339 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.9, align 8
  %340 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %339, i32 0, i32 0
  %341 = load i1, i1* %340, align 1
  %342 = call i1 @llvm.expect.i1(i1 %341, i1 true)
  br i1 %342, label %if.then.9, label %if.end.9

if.then.9:
  %343 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.9, align 8
  %344 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %343, i32 0, i32 1
  %345 = load i8*, i8** %344, align 8
  store i8* %345, i8** %last.addr, align 8
  br label %if.end.9

if.end.9:
  call void @nish_arena_release(i64 %323)
  %346 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %347 = load i8*, i8** %346, align 8
  %348 = icmp eq i8* %347, %319
  br i1 %348, label %pass.rewind.9, label %pass.free.9

pass.rewind.9:
  %349 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %321, i64* %349, align 8
  br label %pass.done.9

pass.free.9:
  %350 = ptrtoint i8* %319 to i64
  %351 = add i64 %350, %321
  call void @nish_arena_release(i64 %351)
  br label %pass.done.9

pass.done.9:
  br label %for.inc.9

for.inc.9:
  %352 = load i32, i32* %i.addr.9, align 4
  %353 = add nsw i32 %352, 1
  store i32 %353, i32* %i.addr.9, align 4
  br label %for.cond.9

for.end.9:
  %354 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.15 to i8*), i8* %354)
  store i32 0, i32* %i.addr.10, align 4
  %355 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %356 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %355, i64 0, i32 0
  %357 = load i64, i64* %356, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %358 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %355, i64 0, i32 2
  %359 = load i8*, i8** %358, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  br label %for.cond.10

for.cond.10:
  %360 = load i32, i32* %i.addr.10, align 4
  %361 = icmp slt i32 %360, 3
  br i1 %361, label %for.body.10, label %for.end.10

for.body.10:
  %362 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %363 = load i8*, i8** %362, align 8
  %364 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %365 = load i64, i64* %364, align 8
  %366 = call i64 @nish_arena_mark()
  store i64 %366, i64* %a.addr.10, align 8
  %367 = load i64, i64* %a.addr.10, align 8
  %368 = load i32, i32* %i.addr.10, align 4
  %369 = call i8* @nish_str_from_i32(i32 %368)
  %370 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %369)
  store i8* %370, i8** %scratch.addr.10, align 8
  %371 = load i8*, i8** %scratch.addr.10, align 8
  %372 = bitcast i8* %371 to i64*
  %373 = load i64, i64* %372, align 8
  %374 = trunc i64 %373 to i32
  store i32 %374, i32* %total.addr, align 4
  %375 = load i32, i32* %i.addr.10, align 4
  %376 = icmp eq i32 %375, 1
  br i1 %376, label %cond.true.2, label %cond.false.2

cond.true.2:
  %377 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %378 = call %struct.nish_result.str.i32* @find(%struct.nish_array* %377, i32 0)
  br label %cond.end.2

cond.false.2:
  %379 = icmp ult i64 1, %357
  br i1 %379, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 1, i64 %357)
  unreachable

bounds.ok:
  %380 = bitcast i8* %359 to i8**
  %381 = getelementptr inbounds i8*, i8** %380, i64 1
  %382 = load i8*, i8** %381, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %383 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 0
  store i1 true, i1* %383, align 1
  %384 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 1
  store i8* %382, i8** %384, align 8
  br label %cond.end.2

cond.end.2:
  %385 = phi %struct.nish_result.str.i32* [ %378, %cond.true.2 ], [ %nish_result.str.i32.obj.1, %bounds.ok ]
  store %struct.nish_result.str.i32* %385, %struct.nish_result.str.i32** %r.addr.10, align 8
  %386 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.10, align 8
  %387 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %386, i32 0, i32 0
  %388 = load i1, i1* %387, align 1
  %389 = call i1 @llvm.expect.i1(i1 %388, i1 true)
  br i1 %389, label %if.then.10, label %if.end.10

if.then.10:
  %390 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.10, align 8
  %391 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %390, i32 0, i32 1
  %392 = load i8*, i8** %391, align 8
  store i8* %392, i8** %last.addr, align 8
  br label %if.end.10

if.end.10:
  call void @nish_arena_release(i64 %367)
  %393 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %394 = load i8*, i8** %393, align 8
  %395 = icmp eq i8* %394, %363
  br i1 %395, label %pass.rewind.10, label %pass.free.10

pass.rewind.10:
  %396 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %365, i64* %396, align 8
  br label %pass.done.10

pass.free.10:
  %397 = ptrtoint i8* %363 to i64
  %398 = add i64 %397, %365
  call void @nish_arena_release(i64 %398)
  br label %pass.done.10

pass.done.10:
  br label %for.inc.10

for.inc.10:
  %399 = load i32, i32* %i.addr.10, align 4
  %400 = add nsw i32 %399, 1
  store i32 %400, i32* %i.addr.10, align 4
  br label %for.cond.10

for.end.10:
  %401 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [6 x i8] }* @.str.16 to i8*), i8* %401)
  %402 = load i32, i32* %total.addr, align 4
  %403 = call i8* @nish_str_from_i32(i32 %402)
  call void @nish_print(i8* %403)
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
