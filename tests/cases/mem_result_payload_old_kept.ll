%struct.Book = type { %struct.nish_array* }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_result.i32.str = type { i1, i32, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"overwrite the rewound arena \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"!\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"made at depth \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"put by pass \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"own text of pass \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"bad name \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"alpha \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"beta\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"the scratch text of pass \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"fresh\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"echo\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"forwardFresh\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"unpackFresh\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"passFresh\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"ping\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"nested\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"made\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"passArray\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"passBook\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"complaint\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"put\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"either fresh\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"fresh either\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"built in pass \00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"or Ok fresh\00" }, align 8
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

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #3 {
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

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.i32* @fresh(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i) #1 {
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
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %13 = call i8* @nish_alloc_struct(i64 24)
  %14 = bitcast i8* %13 to %struct.nish_result.str.i32*
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %14, i32 0, i32 0
  store i1 true, i1* %15, align 1
  %16 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %14, i32 0, i32 1
  store i8* %12, i8** %16, align 8
  br label %cond.end

cond.false:
  %17 = call i8* @nish_alloc_struct(i64 24)
  %18 = bitcast i8* %17 to %struct.nish_result.str.i32*
  %19 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %18, i32 0, i32 0
  store i1 false, i1* %19, align 1
  %20 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %18, i32 0, i32 2
  store i32 1, i32* %20, align 4
  br label %cond.end

cond.end:
  %21 = phi %struct.nish_result.str.i32* [ %14, %cond.true ], [ %18, %cond.false ]
  ret %struct.nish_result.str.i32* %21
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.i32* @echo(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i8* noundef nonnull noalias readonly align 8 %key) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %names, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  %3 = icmp sgt i32 %2, 0
  br i1 %3, label %cond.true, label %cond.false

cond.true:
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_result.str.i32*
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 0
  store i1 true, i1* %6, align 1
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 1
  store i8* %key, i8** %7, align 8
  br label %cond.end

cond.false:
  %8 = call i8* @nish_alloc_struct(i64 24)
  %9 = bitcast i8* %8 to %struct.nish_result.str.i32*
  %10 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %9, i32 0, i32 0
  store i1 false, i1* %10, align 1
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %9, i32 0, i32 2
  store i32 1, i32* %11, align 4
  br label %cond.end

cond.end:
  %12 = phi %struct.nish_result.str.i32* [ %5, %cond.true ], [ %9, %cond.false ]
  ret %struct.nish_result.str.i32* %12
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.i32* @forwardFresh(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i) #1 {
entry:
  %0 = call %struct.nish_result.str.i32* @fresh(%struct.nish_array* %names, i32 %i)
  ret %struct.nish_result.str.i32* %0
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.i32* @unpackFresh(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i) #1 {
entry:
  %r.addr = alloca %struct.nish_result.str.i32*, align 8
  %0 = call %struct.nish_result.str.i32* @fresh(%struct.nish_array* %names, i32 %i)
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

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.i32* @passFresh(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i) #1 {
entry:
  %name.addr = alloca i8*, align 8
  %0 = call %struct.nish_result.str.i32* @fresh(%struct.nish_array* %names, i32 %i)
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

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.i32* @ping(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i, i32 noundef %d) #1 {
entry:
  %0 = icmp sgt i32 %d, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = sub nsw i32 %d, 1
  %2 = call %struct.nish_result.str.i32* @pong(%struct.nish_array* %names, i32 %i, i32 %1)
  br label %cond.end

cond.false:
  %3 = call %struct.nish_result.str.i32* @fresh(%struct.nish_array* %names, i32 %i)
  br label %cond.end

cond.end:
  %4 = phi %struct.nish_result.str.i32* [ %2, %cond.true ], [ %3, %cond.false ]
  ret %struct.nish_result.str.i32* %4
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.i32* @pong(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i, i32 noundef %d) #1 {
entry:
  %r.addr = alloca %struct.nish_result.str.i32*, align 8
  %0 = call %struct.nish_result.str.i32* @ping(%struct.nish_array* %names, i32 %i, i32 %d)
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
  store i32 4, i32* %15, align 4
  br label %cond.end

cond.end:
  %16 = phi %struct.nish_result.str.i32* [ %9, %cond.true ], [ %13, %cond.false ]
  ret %struct.nish_result.str.i32* %16
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.i32* @nested(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i, i32 noundef %d) #1 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i8*], align 8
  %0 = icmp sgt i32 %d, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = call i8* @nish_str_from_i32(i32 %d)
  %2 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.2 to i8*), i8* %1)
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !17
  %5 = bitcast [1 x i8*]* %arr.data to i8*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %5, i8** %6, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %7 = bitcast i8* %5 to i8**
  %8 = getelementptr inbounds i8*, i8** %7, i64 0
  store i8* %2, i8** %8, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %9 = sub nsw i32 %d, 1
  %10 = call %struct.nish_result.str.i32* @nested(%struct.nish_array* %arr.hdr, i32 0, i32 %9)
  br label %cond.end

cond.false:
  %11 = call %struct.nish_result.str.i32* @find(%struct.nish_array* %names, i32 %i)
  br label %cond.end

cond.end:
  %12 = phi %struct.nish_result.str.i32* [ %10, %cond.true ], [ %11, %cond.false ]
  ret %struct.nish_result.str.i32* %12
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.i32* @put(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %names, i32 noundef %i) #1 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %names, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  %3 = icmp eq i32 %2, 0
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_result.str.i32*
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 0
  store i1 false, i1* %6, align 1
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 2
  store i32 1, i32* %7, align 4
  ret %struct.nish_result.str.i32* %5

if.end:
  %8 = call i8* @nish_str_from_i32(i32 %i)
  %9 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.3 to i8*), i8* %8)
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %names, i64 0, i32 2
  %11 = load i8*, i8** %10, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %12 = bitcast i8* %11 to i8**
  %13 = getelementptr inbounds i8*, i8** %12, i64 0
  store i8* %9, i8** %13, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %names, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %16 = bitcast i8* %15 to i8**
  %17 = getelementptr inbounds i8*, i8** %16, i64 0
  %18 = load i8*, i8** %17, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %19 = call i8* @nish_alloc_struct(i64 24)
  %20 = bitcast i8* %19 to %struct.nish_result.str.i32*
  %21 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %20, i32 0, i32 0
  store i1 true, i1* %21, align 1
  %22 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %20, i32 0, i32 1
  store i8* %18, i8** %22, align 8
  ret %struct.nish_result.str.i32* %20
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.i32* @made(i32 noundef %i) #1 {
entry:
  %own.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i8*], align 8
  %0 = call i8* @nish_str_from_i32(i32 %i)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [18 x i8] }* @.str.4 to i8*), i8* %0)
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !17
  %4 = bitcast [1 x i8*]* %arr.data to i8*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %4, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %6 = bitcast i8* %4 to i8**
  %7 = getelementptr inbounds i8*, i8** %6, i64 0
  store i8* %1, i8** %7, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %own.addr, align 8
  %8 = load %struct.nish_array*, %struct.nish_array** %own.addr, align 8
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %11 = trunc i64 %10 to i32
  %12 = icmp sgt i32 %11, 0
  br i1 %12, label %cond.true, label %cond.false

cond.true:
  %13 = load %struct.nish_array*, %struct.nish_array** %own.addr, align 8
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %16 = bitcast i8* %15 to i8**
  %17 = getelementptr inbounds i8*, i8** %16, i64 0
  %18 = load i8*, i8** %17, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %19 = call i8* @nish_alloc_struct(i64 24)
  %20 = bitcast i8* %19 to %struct.nish_result.str.i32*
  %21 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %20, i32 0, i32 0
  store i1 true, i1* %21, align 1
  %22 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %20, i32 0, i32 1
  store i8* %18, i8** %22, align 8
  br label %cond.end

cond.false:
  %23 = call i8* @nish_alloc_struct(i64 24)
  %24 = bitcast i8* %23 to %struct.nish_result.str.i32*
  %25 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %24, i32 0, i32 0
  store i1 false, i1* %25, align 1
  %26 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %24, i32 0, i32 2
  store i32 1, i32* %26, align 4
  br label %cond.end

cond.end:
  %27 = phi %struct.nish_result.str.i32* [ %20, %cond.true ], [ %24, %cond.false ]
  ret %struct.nish_result.str.i32* %27
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.str* @complaint(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i) #1 {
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
  %10 = call i8* @nish_str_from_i32(i32 %i)
  %11 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.5 to i8*), i8* %10)
  %12 = call i8* @nish_alloc_struct(i64 16)
  %13 = bitcast i8* %12 to %struct.nish_result.i32.str*
  %14 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %13, i32 0, i32 0
  store i1 false, i1* %14, align 1
  %15 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %13, i32 0, i32 2
  store i8* %11, i8** %15, align 8
  br label %cond.end

cond.end:
  %16 = phi %struct.nish_result.i32.str* [ %7, %cond.true ], [ %13, %cond.false ]
  ret %struct.nish_result.i32.str* %16
}

define internal void @show(i8* noundef nonnull noalias readonly align 8 nocapture %label, i8* noundef nonnull noalias readonly align 8 nocapture %text) #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @churn()
  %1 = call i8* @nish_str_concat(i8* %label, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  %2 = call i8* @nish_str_concat(i8* %1, i8* %text)
  call void @nish_print(i8* %2)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define void @nish_main() #1 {
entry:
  %z.addr = alloca i32, align 4
  %names.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i8*], align 8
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
  %r.addr.7 = alloca %struct.nish_result.str.i32*, align 8
  %i.addr.8 = alloca i32, align 4
  %scratch.addr.8 = alloca i8*, align 8
  %r.addr.8 = alloca %struct.nish_result.str.i32*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [1 x i8*], align 8
  %i.addr.9 = alloca i32, align 4
  %scratch.addr.9 = alloca i8*, align 8
  %r.addr.9 = alloca %struct.nish_result.str.i32*, align 8
  %Book.obj = alloca %struct.Book, align 8
  %i.addr.10 = alloca i32, align 4
  %scratch.addr.10 = alloca i8*, align 8
  %r.addr.10 = alloca %struct.nish_result.i32.str*, align 8
  %i.addr.11 = alloca i32, align 4
  %scratch.addr.11 = alloca i8*, align 8
  %r.addr.11 = alloca %struct.nish_result.str.i32*, align 8
  %i.addr.12 = alloca i32, align 4
  %scratch.addr.12 = alloca i8*, align 8
  %r.addr.12 = alloca %struct.nish_result.str.i32*, align 8
  %i.addr.13 = alloca i32, align 4
  %scratch.addr.13 = alloca i8*, align 8
  %r.addr.13 = alloca %struct.nish_result.str.i32*, align 8
  %i.addr.14 = alloca i32, align 4
  %scratch.addr.14 = alloca i8*, align 8
  %r.addr.14 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i32 3, i32* %z.addr, align 4
  %0 = load i32, i32* %z.addr, align 4
  %1 = call i8* @nish_str_from_i32(i32 %0)
  %2 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*), i8* %1)
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !17
  %5 = bitcast [2 x i8*]* %arr.data to i8*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %5, i8** %6, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %7 = bitcast i8* %5 to i8**
  %8 = getelementptr inbounds i8*, i8** %7, i64 0
  store i8* %2, i8** %8, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %9 = getelementptr inbounds i8*, i8** %7, i64 1
  store i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), i8** %9, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %names.addr, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*), i8** %last.addr, align 8
  store i32 0, i32* %total.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %10 = load i32, i32* %i.addr, align 4
  %11 = icmp slt i32 %10, 3
  br i1 %11, label %for.body, label %for.end

for.body:
  %12 = load i32, i32* %i.addr, align 4
  %13 = call i8* @nish_str_from_i32(i32 %12)
  %14 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %13)
  store i8* %14, i8** %scratch.addr, align 8
  %15 = load i8*, i8** %scratch.addr, align 8
  %16 = bitcast i8* %15 to i64*
  %17 = load i64, i64* %16, align 8
  %18 = trunc i64 %17 to i32
  store i32 %18, i32* %total.addr, align 4
  %19 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %20 = call %struct.nish_result.str.i32* @fresh(%struct.nish_array* %19, i32 0)
  store %struct.nish_result.str.i32* %20, %struct.nish_result.str.i32** %r.addr, align 8
  %21 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %22 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %21, i32 0, i32 0
  %23 = load i1, i1* %22, align 1
  %24 = call i1 @llvm.expect.i1(i1 %23, i1 true)
  br i1 %24, label %if.then, label %if.end

if.then:
  %25 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %26 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %25, i32 0, i32 1
  %27 = load i8*, i8** %26, align 8
  store i8* %27, i8** %last.addr, align 8
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %28 = load i32, i32* %i.addr, align 4
  %29 = add nsw i32 %28, 1
  store i32 %29, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %30 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [6 x i8] }* @.str.11 to i8*), i8* %30)
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %31 = load i32, i32* %i.addr.1, align 4
  %32 = icmp slt i32 %31, 3
  br i1 %32, label %for.body.1, label %for.end.1

for.body.1:
  %33 = load i32, i32* %i.addr.1, align 4
  %34 = call i8* @nish_str_from_i32(i32 %33)
  %35 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %34)
  store i8* %35, i8** %scratch.addr.1, align 8
  %36 = load i8*, i8** %scratch.addr.1, align 8
  %37 = bitcast i8* %36 to i64*
  %38 = load i64, i64* %37, align 8
  %39 = trunc i64 %38 to i32
  store i32 %39, i32* %total.addr, align 4
  %40 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %41 = load i8*, i8** %scratch.addr.1, align 8
  %42 = call %struct.nish_result.str.i32* @echo(%struct.nish_array* %40, i8* %41)
  store %struct.nish_result.str.i32* %42, %struct.nish_result.str.i32** %r.addr.1, align 8
  %43 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.1, align 8
  %44 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %43, i32 0, i32 0
  %45 = load i1, i1* %44, align 1
  %46 = call i1 @llvm.expect.i1(i1 %45, i1 true)
  br i1 %46, label %if.then.1, label %if.end.1

if.then.1:
  %47 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.1, align 8
  %48 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %47, i32 0, i32 1
  %49 = load i8*, i8** %48, align 8
  store i8* %49, i8** %last.addr, align 8
  br label %if.end.1

if.end.1:
  br label %for.inc.1

for.inc.1:
  %50 = load i32, i32* %i.addr.1, align 4
  %51 = add nsw i32 %50, 1
  store i32 %51, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %52 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [5 x i8] }* @.str.12 to i8*), i8* %52)
  store i32 0, i32* %i.addr.2, align 4
  br label %for.cond.2

for.cond.2:
  %53 = load i32, i32* %i.addr.2, align 4
  %54 = icmp slt i32 %53, 3
  br i1 %54, label %for.body.2, label %for.end.2

for.body.2:
  %55 = load i32, i32* %i.addr.2, align 4
  %56 = call i8* @nish_str_from_i32(i32 %55)
  %57 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %56)
  store i8* %57, i8** %scratch.addr.2, align 8
  %58 = load i8*, i8** %scratch.addr.2, align 8
  %59 = bitcast i8* %58 to i64*
  %60 = load i64, i64* %59, align 8
  %61 = trunc i64 %60 to i32
  store i32 %61, i32* %total.addr, align 4
  %62 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %63 = call %struct.nish_result.str.i32* @forwardFresh(%struct.nish_array* %62, i32 0)
  store %struct.nish_result.str.i32* %63, %struct.nish_result.str.i32** %r.addr.2, align 8
  %64 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.2, align 8
  %65 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %64, i32 0, i32 0
  %66 = load i1, i1* %65, align 1
  %67 = call i1 @llvm.expect.i1(i1 %66, i1 true)
  br i1 %67, label %if.then.2, label %if.end.2

if.then.2:
  %68 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.2, align 8
  %69 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %68, i32 0, i32 1
  %70 = load i8*, i8** %69, align 8
  store i8* %70, i8** %last.addr, align 8
  br label %if.end.2

if.end.2:
  br label %for.inc.2

for.inc.2:
  %71 = load i32, i32* %i.addr.2, align 4
  %72 = add nsw i32 %71, 1
  store i32 %72, i32* %i.addr.2, align 4
  br label %for.cond.2

for.end.2:
  %73 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [13 x i8] }* @.str.13 to i8*), i8* %73)
  store i32 0, i32* %i.addr.3, align 4
  br label %for.cond.3

for.cond.3:
  %74 = load i32, i32* %i.addr.3, align 4
  %75 = icmp slt i32 %74, 3
  br i1 %75, label %for.body.3, label %for.end.3

for.body.3:
  %76 = load i32, i32* %i.addr.3, align 4
  %77 = call i8* @nish_str_from_i32(i32 %76)
  %78 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %77)
  store i8* %78, i8** %scratch.addr.3, align 8
  %79 = load i8*, i8** %scratch.addr.3, align 8
  %80 = bitcast i8* %79 to i64*
  %81 = load i64, i64* %80, align 8
  %82 = trunc i64 %81 to i32
  store i32 %82, i32* %total.addr, align 4
  %83 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %84 = call %struct.nish_result.str.i32* @unpackFresh(%struct.nish_array* %83, i32 0)
  store %struct.nish_result.str.i32* %84, %struct.nish_result.str.i32** %r.addr.3, align 8
  %85 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.3, align 8
  %86 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %85, i32 0, i32 0
  %87 = load i1, i1* %86, align 1
  %88 = call i1 @llvm.expect.i1(i1 %87, i1 true)
  br i1 %88, label %if.then.3, label %if.end.3

if.then.3:
  %89 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.3, align 8
  %90 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %89, i32 0, i32 1
  %91 = load i8*, i8** %90, align 8
  store i8* %91, i8** %last.addr, align 8
  br label %if.end.3

if.end.3:
  br label %for.inc.3

for.inc.3:
  %92 = load i32, i32* %i.addr.3, align 4
  %93 = add nsw i32 %92, 1
  store i32 %93, i32* %i.addr.3, align 4
  br label %for.cond.3

for.end.3:
  %94 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [12 x i8] }* @.str.14 to i8*), i8* %94)
  store i32 0, i32* %i.addr.4, align 4
  br label %for.cond.4

for.cond.4:
  %95 = load i32, i32* %i.addr.4, align 4
  %96 = icmp slt i32 %95, 3
  br i1 %96, label %for.body.4, label %for.end.4

for.body.4:
  %97 = load i32, i32* %i.addr.4, align 4
  %98 = call i8* @nish_str_from_i32(i32 %97)
  %99 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %98)
  store i8* %99, i8** %scratch.addr.4, align 8
  %100 = load i8*, i8** %scratch.addr.4, align 8
  %101 = bitcast i8* %100 to i64*
  %102 = load i64, i64* %101, align 8
  %103 = trunc i64 %102 to i32
  store i32 %103, i32* %total.addr, align 4
  %104 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %105 = call %struct.nish_result.str.i32* @passFresh(%struct.nish_array* %104, i32 0)
  store %struct.nish_result.str.i32* %105, %struct.nish_result.str.i32** %r.addr.4, align 8
  %106 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.4, align 8
  %107 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %106, i32 0, i32 0
  %108 = load i1, i1* %107, align 1
  %109 = call i1 @llvm.expect.i1(i1 %108, i1 true)
  br i1 %109, label %if.then.4, label %if.end.4

if.then.4:
  %110 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.4, align 8
  %111 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %110, i32 0, i32 1
  %112 = load i8*, i8** %111, align 8
  store i8* %112, i8** %last.addr, align 8
  br label %if.end.4

if.end.4:
  br label %for.inc.4

for.inc.4:
  %113 = load i32, i32* %i.addr.4, align 4
  %114 = add nsw i32 %113, 1
  store i32 %114, i32* %i.addr.4, align 4
  br label %for.cond.4

for.end.4:
  %115 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [10 x i8] }* @.str.15 to i8*), i8* %115)
  store i32 0, i32* %i.addr.5, align 4
  br label %for.cond.5

for.cond.5:
  %116 = load i32, i32* %i.addr.5, align 4
  %117 = icmp slt i32 %116, 3
  br i1 %117, label %for.body.5, label %for.end.5

for.body.5:
  %118 = load i32, i32* %i.addr.5, align 4
  %119 = call i8* @nish_str_from_i32(i32 %118)
  %120 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %119)
  store i8* %120, i8** %scratch.addr.5, align 8
  %121 = load i8*, i8** %scratch.addr.5, align 8
  %122 = bitcast i8* %121 to i64*
  %123 = load i64, i64* %122, align 8
  %124 = trunc i64 %123 to i32
  store i32 %124, i32* %total.addr, align 4
  %125 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %126 = call %struct.nish_result.str.i32* @ping(%struct.nish_array* %125, i32 0, i32 2)
  store %struct.nish_result.str.i32* %126, %struct.nish_result.str.i32** %r.addr.5, align 8
  %127 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.5, align 8
  %128 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %127, i32 0, i32 0
  %129 = load i1, i1* %128, align 1
  %130 = call i1 @llvm.expect.i1(i1 %129, i1 true)
  br i1 %130, label %if.then.5, label %if.end.5

if.then.5:
  %131 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.5, align 8
  %132 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %131, i32 0, i32 1
  %133 = load i8*, i8** %132, align 8
  store i8* %133, i8** %last.addr, align 8
  br label %if.end.5

if.end.5:
  br label %for.inc.5

for.inc.5:
  %134 = load i32, i32* %i.addr.5, align 4
  %135 = add nsw i32 %134, 1
  store i32 %135, i32* %i.addr.5, align 4
  br label %for.cond.5

for.end.5:
  %136 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [5 x i8] }* @.str.16 to i8*), i8* %136)
  store i32 0, i32* %i.addr.6, align 4
  br label %for.cond.6

for.cond.6:
  %137 = load i32, i32* %i.addr.6, align 4
  %138 = icmp slt i32 %137, 3
  br i1 %138, label %for.body.6, label %for.end.6

for.body.6:
  %139 = load i32, i32* %i.addr.6, align 4
  %140 = call i8* @nish_str_from_i32(i32 %139)
  %141 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %140)
  store i8* %141, i8** %scratch.addr.6, align 8
  %142 = load i8*, i8** %scratch.addr.6, align 8
  %143 = bitcast i8* %142 to i64*
  %144 = load i64, i64* %143, align 8
  %145 = trunc i64 %144 to i32
  store i32 %145, i32* %total.addr, align 4
  %146 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %147 = call %struct.nish_result.str.i32* @nested(%struct.nish_array* %146, i32 0, i32 2)
  store %struct.nish_result.str.i32* %147, %struct.nish_result.str.i32** %r.addr.6, align 8
  %148 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.6, align 8
  %149 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %148, i32 0, i32 0
  %150 = load i1, i1* %149, align 1
  %151 = call i1 @llvm.expect.i1(i1 %150, i1 true)
  br i1 %151, label %if.then.6, label %if.end.6

if.then.6:
  %152 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.6, align 8
  %153 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %152, i32 0, i32 1
  %154 = load i8*, i8** %153, align 8
  store i8* %154, i8** %last.addr, align 8
  br label %if.end.6

if.end.6:
  br label %for.inc.6

for.inc.6:
  %155 = load i32, i32* %i.addr.6, align 4
  %156 = add nsw i32 %155, 1
  store i32 %156, i32* %i.addr.6, align 4
  br label %for.cond.6

for.end.6:
  %157 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.17 to i8*), i8* %157)
  store i32 0, i32* %i.addr.7, align 4
  br label %for.cond.7

for.cond.7:
  %158 = load i32, i32* %i.addr.7, align 4
  %159 = icmp slt i32 %158, 3
  br i1 %159, label %for.body.7, label %for.end.7

for.body.7:
  %160 = load i32, i32* %i.addr.7, align 4
  %161 = call i8* @nish_str_from_i32(i32 %160)
  %162 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %161)
  store i8* %162, i8** %scratch.addr.7, align 8
  %163 = load i8*, i8** %scratch.addr.7, align 8
  %164 = bitcast i8* %163 to i64*
  %165 = load i64, i64* %164, align 8
  %166 = trunc i64 %165 to i32
  store i32 %166, i32* %total.addr, align 4
  %167 = load i32, i32* %i.addr.7, align 4
  %168 = call %struct.nish_result.str.i32* @made(i32 %167)
  store %struct.nish_result.str.i32* %168, %struct.nish_result.str.i32** %r.addr.7, align 8
  %169 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.7, align 8
  %170 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %169, i32 0, i32 0
  %171 = load i1, i1* %170, align 1
  %172 = call i1 @llvm.expect.i1(i1 %171, i1 true)
  br i1 %172, label %if.then.7, label %if.end.7

if.then.7:
  %173 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.7, align 8
  %174 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %173, i32 0, i32 1
  %175 = load i8*, i8** %174, align 8
  store i8* %175, i8** %last.addr, align 8
  br label %if.end.7

if.end.7:
  br label %for.inc.7

for.inc.7:
  %176 = load i32, i32* %i.addr.7, align 4
  %177 = add nsw i32 %176, 1
  store i32 %177, i32* %i.addr.7, align 4
  br label %for.cond.7

for.end.7:
  %178 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [5 x i8] }* @.str.18 to i8*), i8* %178)
  store i32 0, i32* %i.addr.8, align 4
  br label %for.cond.8

for.cond.8:
  %179 = load i32, i32* %i.addr.8, align 4
  %180 = icmp slt i32 %179, 3
  br i1 %180, label %for.body.8, label %for.end.8

for.body.8:
  %181 = load i32, i32* %i.addr.8, align 4
  %182 = call i8* @nish_str_from_i32(i32 %181)
  %183 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %182)
  store i8* %183, i8** %scratch.addr.8, align 8
  %184 = load i8*, i8** %scratch.addr.8, align 8
  %185 = bitcast i8* %184 to i64*
  %186 = load i64, i64* %185, align 8
  %187 = trunc i64 %186 to i32
  store i32 %187, i32* %total.addr, align 4
  %188 = load i8*, i8** %scratch.addr.8, align 8
  %189 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 1, i64* %189, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %190 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 1, i64* %190, align 8, !alias.scope !8, !noalias !9, !tbaa !17
  %191 = bitcast [1 x i8*]* %arr.data.1 to i8*
  %192 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %191, i8** %192, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %193 = bitcast i8* %191 to i8**
  %194 = getelementptr inbounds i8*, i8** %193, i64 0
  store i8* %188, i8** %194, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %195 = call %struct.nish_result.str.i32* @find(%struct.nish_array* %arr.hdr.1, i32 0)
  store %struct.nish_result.str.i32* %195, %struct.nish_result.str.i32** %r.addr.8, align 8
  %196 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.8, align 8
  %197 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %196, i32 0, i32 0
  %198 = load i1, i1* %197, align 1
  %199 = call i1 @llvm.expect.i1(i1 %198, i1 true)
  br i1 %199, label %if.then.8, label %if.end.8

if.then.8:
  %200 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.8, align 8
  %201 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %200, i32 0, i32 1
  %202 = load i8*, i8** %201, align 8
  store i8* %202, i8** %last.addr, align 8
  br label %if.end.8

if.end.8:
  br label %for.inc.8

for.inc.8:
  %203 = load i32, i32* %i.addr.8, align 4
  %204 = add nsw i32 %203, 1
  store i32 %204, i32* %i.addr.8, align 4
  br label %for.cond.8

for.end.8:
  %205 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [10 x i8] }* @.str.19 to i8*), i8* %205)
  store i32 0, i32* %i.addr.9, align 4
  br label %for.cond.9

for.cond.9:
  %206 = load i32, i32* %i.addr.9, align 4
  %207 = icmp slt i32 %206, 3
  br i1 %207, label %for.body.9, label %for.end.9

for.body.9:
  %208 = load i32, i32* %i.addr.9, align 4
  %209 = call i8* @nish_str_from_i32(i32 %208)
  %210 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %209)
  store i8* %210, i8** %scratch.addr.9, align 8
  %211 = load i8*, i8** %scratch.addr.9, align 8
  %212 = bitcast i8* %211 to i64*
  %213 = load i64, i64* %212, align 8
  %214 = trunc i64 %213 to i32
  store i32 %214, i32* %total.addr, align 4
  %215 = load i8*, i8** %scratch.addr.9, align 8
  %216 = call i8* @nish_alloc_struct(i64 24)
  %217 = bitcast i8* %216 to %struct.nish_array*
  %218 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %217, i64 0, i32 0
  store i64 1, i64* %218, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %219 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %217, i64 0, i32 1
  store i64 1, i64* %219, align 8, !alias.scope !8, !noalias !9, !tbaa !17
  %220 = call i8* @nish_alloc_struct(i64 8)
  %221 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %217, i64 0, i32 2
  store i8* %220, i8** %221, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %222 = bitcast i8* %220 to i8**
  %223 = getelementptr inbounds i8*, i8** %222, i64 0
  store i8* %215, i8** %223, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  call void @Book.constructor(%struct.Book* %Book.obj, %struct.nish_array* %217)
  %224 = call %struct.nish_result.str.i32* @Book.at(%struct.Book* %Book.obj, i32 0)
  store %struct.nish_result.str.i32* %224, %struct.nish_result.str.i32** %r.addr.9, align 8
  %225 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.9, align 8
  %226 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %225, i32 0, i32 0
  %227 = load i1, i1* %226, align 1
  %228 = call i1 @llvm.expect.i1(i1 %227, i1 true)
  br i1 %228, label %if.then.9, label %if.end.9

if.then.9:
  %229 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.9, align 8
  %230 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %229, i32 0, i32 1
  %231 = load i8*, i8** %230, align 8
  store i8* %231, i8** %last.addr, align 8
  br label %if.end.9

if.end.9:
  br label %for.inc.9

for.inc.9:
  %232 = load i32, i32* %i.addr.9, align 4
  %233 = add nsw i32 %232, 1
  store i32 %233, i32* %i.addr.9, align 4
  br label %for.cond.9

for.end.9:
  %234 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [9 x i8] }* @.str.20 to i8*), i8* %234)
  store i32 0, i32* %i.addr.10, align 4
  br label %for.cond.10

for.cond.10:
  %235 = load i32, i32* %i.addr.10, align 4
  %236 = icmp slt i32 %235, 3
  br i1 %236, label %for.body.10, label %for.end.10

for.body.10:
  %237 = load i32, i32* %i.addr.10, align 4
  %238 = call i8* @nish_str_from_i32(i32 %237)
  %239 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %238)
  store i8* %239, i8** %scratch.addr.10, align 8
  %240 = load i8*, i8** %scratch.addr.10, align 8
  %241 = bitcast i8* %240 to i64*
  %242 = load i64, i64* %241, align 8
  %243 = trunc i64 %242 to i32
  store i32 %243, i32* %total.addr, align 4
  %244 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %245 = load i32, i32* %i.addr.10, align 4
  %246 = call %struct.nish_result.i32.str* @complaint(%struct.nish_array* %244, i32 %245)
  store %struct.nish_result.i32.str* %246, %struct.nish_result.i32.str** %r.addr.10, align 8
  %247 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr.10, align 8
  %248 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %247, i32 0, i32 0
  %249 = load i1, i1* %248, align 1
  %250 = xor i1 %249, true
  %251 = call i1 @llvm.expect.i1(i1 %250, i1 false)
  br i1 %251, label %if.then.10, label %if.end.10

if.then.10:
  %252 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr.10, align 8
  %253 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %252, i32 0, i32 2
  %254 = load i8*, i8** %253, align 8
  store i8* %254, i8** %last.addr, align 8
  br label %if.end.10

if.end.10:
  br label %for.inc.10

for.inc.10:
  %255 = load i32, i32* %i.addr.10, align 4
  %256 = add nsw i32 %255, 1
  store i32 %256, i32* %i.addr.10, align 4
  br label %for.cond.10

for.end.10:
  %257 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [10 x i8] }* @.str.21 to i8*), i8* %257)
  store i32 0, i32* %i.addr.11, align 4
  br label %for.cond.11

for.cond.11:
  %258 = load i32, i32* %i.addr.11, align 4
  %259 = icmp slt i32 %258, 3
  br i1 %259, label %for.body.11, label %for.end.11

for.body.11:
  %260 = load i32, i32* %i.addr.11, align 4
  %261 = call i8* @nish_str_from_i32(i32 %260)
  %262 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %261)
  store i8* %262, i8** %scratch.addr.11, align 8
  %263 = load i8*, i8** %scratch.addr.11, align 8
  %264 = bitcast i8* %263 to i64*
  %265 = load i64, i64* %264, align 8
  %266 = trunc i64 %265 to i32
  store i32 %266, i32* %total.addr, align 4
  %267 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %268 = load i32, i32* %i.addr.11, align 4
  %269 = call %struct.nish_result.str.i32* @put(%struct.nish_array* %267, i32 %268)
  store %struct.nish_result.str.i32* %269, %struct.nish_result.str.i32** %r.addr.11, align 8
  %270 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.11, align 8
  %271 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %270, i32 0, i32 0
  %272 = load i1, i1* %271, align 1
  %273 = call i1 @llvm.expect.i1(i1 %272, i1 true)
  br i1 %273, label %if.then.11, label %if.end.11

if.then.11:
  %274 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.11, align 8
  %275 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %274, i32 0, i32 1
  %276 = load i8*, i8** %275, align 8
  store i8* %276, i8** %last.addr, align 8
  br label %if.end.11

if.end.11:
  br label %for.inc.11

for.inc.11:
  %277 = load i32, i32* %i.addr.11, align 4
  %278 = add nsw i32 %277, 1
  store i32 %278, i32* %i.addr.11, align 4
  br label %for.cond.11

for.end.11:
  %279 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [4 x i8] }* @.str.22 to i8*), i8* %279)
  store i32 0, i32* %i.addr.12, align 4
  br label %for.cond.12

for.cond.12:
  %280 = load i32, i32* %i.addr.12, align 4
  %281 = icmp slt i32 %280, 3
  br i1 %281, label %for.body.12, label %for.end.12

for.body.12:
  %282 = load i32, i32* %i.addr.12, align 4
  %283 = call i8* @nish_str_from_i32(i32 %282)
  %284 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %283)
  store i8* %284, i8** %scratch.addr.12, align 8
  %285 = load i8*, i8** %scratch.addr.12, align 8
  %286 = bitcast i8* %285 to i64*
  %287 = load i64, i64* %286, align 8
  %288 = trunc i64 %287 to i32
  store i32 %288, i32* %total.addr, align 4
  %289 = load i32, i32* %i.addr.12, align 4
  %290 = icmp eq i32 %289, 1
  br i1 %290, label %cond.true, label %cond.false

cond.true:
  %291 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %292 = call %struct.nish_result.str.i32* @find(%struct.nish_array* %291, i32 0)
  br label %cond.end

cond.false:
  %293 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %294 = call %struct.nish_result.str.i32* @fresh(%struct.nish_array* %293, i32 0)
  br label %cond.end

cond.end:
  %295 = phi %struct.nish_result.str.i32* [ %292, %cond.true ], [ %294, %cond.false ]
  store %struct.nish_result.str.i32* %295, %struct.nish_result.str.i32** %r.addr.12, align 8
  %296 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.12, align 8
  %297 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %296, i32 0, i32 0
  %298 = load i1, i1* %297, align 1
  %299 = call i1 @llvm.expect.i1(i1 %298, i1 true)
  br i1 %299, label %if.then.12, label %if.end.12

if.then.12:
  %300 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.12, align 8
  %301 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %300, i32 0, i32 1
  %302 = load i8*, i8** %301, align 8
  store i8* %302, i8** %last.addr, align 8
  br label %if.end.12

if.end.12:
  br label %for.inc.12

for.inc.12:
  %303 = load i32, i32* %i.addr.12, align 4
  %304 = add nsw i32 %303, 1
  store i32 %304, i32* %i.addr.12, align 4
  br label %for.cond.12

for.end.12:
  %305 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [13 x i8] }* @.str.23 to i8*), i8* %305)
  store i32 0, i32* %i.addr.13, align 4
  br label %for.cond.13

for.cond.13:
  %306 = load i32, i32* %i.addr.13, align 4
  %307 = icmp slt i32 %306, 3
  br i1 %307, label %for.body.13, label %for.end.13

for.body.13:
  %308 = load i32, i32* %i.addr.13, align 4
  %309 = call i8* @nish_str_from_i32(i32 %308)
  %310 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %309)
  store i8* %310, i8** %scratch.addr.13, align 8
  %311 = load i8*, i8** %scratch.addr.13, align 8
  %312 = bitcast i8* %311 to i64*
  %313 = load i64, i64* %312, align 8
  %314 = trunc i64 %313 to i32
  store i32 %314, i32* %total.addr, align 4
  %315 = load i32, i32* %i.addr.13, align 4
  %316 = icmp eq i32 %315, 2
  br i1 %316, label %cond.true.1, label %cond.false.1

cond.true.1:
  %317 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %318 = call %struct.nish_result.str.i32* @fresh(%struct.nish_array* %317, i32 0)
  br label %cond.end.1

cond.false.1:
  %319 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %320 = call %struct.nish_result.str.i32* @find(%struct.nish_array* %319, i32 0)
  br label %cond.end.1

cond.end.1:
  %321 = phi %struct.nish_result.str.i32* [ %318, %cond.true.1 ], [ %320, %cond.false.1 ]
  store %struct.nish_result.str.i32* %321, %struct.nish_result.str.i32** %r.addr.13, align 8
  %322 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.13, align 8
  %323 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %322, i32 0, i32 0
  %324 = load i1, i1* %323, align 1
  %325 = call i1 @llvm.expect.i1(i1 %324, i1 true)
  br i1 %325, label %if.then.13, label %if.end.13

if.then.13:
  %326 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.13, align 8
  %327 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %326, i32 0, i32 1
  %328 = load i8*, i8** %327, align 8
  store i8* %328, i8** %last.addr, align 8
  br label %if.end.13

if.end.13:
  br label %for.inc.13

for.inc.13:
  %329 = load i32, i32* %i.addr.13, align 4
  %330 = add nsw i32 %329, 1
  store i32 %330, i32* %i.addr.13, align 4
  br label %for.cond.13

for.end.13:
  %331 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [13 x i8] }* @.str.24 to i8*), i8* %331)
  store i32 0, i32* %i.addr.14, align 4
  br label %for.cond.14

for.cond.14:
  %332 = load i32, i32* %i.addr.14, align 4
  %333 = icmp slt i32 %332, 3
  br i1 %333, label %for.body.14, label %for.end.14

for.body.14:
  %334 = load i32, i32* %i.addr.14, align 4
  %335 = call i8* @nish_str_from_i32(i32 %334)
  %336 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %335)
  store i8* %336, i8** %scratch.addr.14, align 8
  %337 = load i8*, i8** %scratch.addr.14, align 8
  %338 = bitcast i8* %337 to i64*
  %339 = load i64, i64* %338, align 8
  %340 = trunc i64 %339 to i32
  store i32 %340, i32* %total.addr, align 4
  %341 = load i32, i32* %i.addr.14, align 4
  %342 = icmp eq i32 %341, 0
  br i1 %342, label %cond.true.2, label %cond.false.2

cond.true.2:
  %343 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %344 = call %struct.nish_result.str.i32* @find(%struct.nish_array* %343, i32 0)
  br label %cond.end.2

cond.false.2:
  %345 = load i32, i32* %i.addr.14, align 4
  %346 = call i8* @nish_str_from_i32(i32 %345)
  %347 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.25 to i8*), i8* %346)
  %348 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 true, i1* %348, align 1
  %349 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %347, i8** %349, align 8
  br label %cond.end.2

cond.end.2:
  %350 = phi %struct.nish_result.str.i32* [ %344, %cond.true.2 ], [ %nish_result.str.i32.obj, %cond.false.2 ]
  store %struct.nish_result.str.i32* %350, %struct.nish_result.str.i32** %r.addr.14, align 8
  %351 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.14, align 8
  %352 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %351, i32 0, i32 0
  %353 = load i1, i1* %352, align 1
  %354 = call i1 @llvm.expect.i1(i1 %353, i1 true)
  br i1 %354, label %if.then.14, label %if.end.14

if.then.14:
  %355 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.14, align 8
  %356 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %355, i32 0, i32 1
  %357 = load i8*, i8** %356, align 8
  store i8* %357, i8** %last.addr, align 8
  br label %if.end.14

if.end.14:
  br label %for.inc.14

for.inc.14:
  %358 = load i32, i32* %i.addr.14, align 4
  %359 = add nsw i32 %358, 1
  store i32 %359, i32* %i.addr.14, align 4
  br label %for.cond.14

for.end.14:
  %360 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [12 x i8] }* @.str.26 to i8*), i8* %360)
  %361 = load i32, i32* %total.addr, align 4
  %362 = call i8* @nish_str_from_i32(i32 %361)
  call void @nish_print(i8* %362)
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
attributes #3 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
