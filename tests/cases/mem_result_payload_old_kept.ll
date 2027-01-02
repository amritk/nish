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

define internal { i1, i8*, i64 } @Book.at(%struct.Book* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this, i32 noundef %i) #0 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.1 = alloca %struct.nish_result.str.i32, align 8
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
  %16 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 true, i1* %16, align 1
  %17 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %15, i8** %17, align 8
  br label %cond.end

cond.false:
  %18 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 0
  store i1 false, i1* %18, align 1
  %19 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 2
  store i32 1, i32* %19, align 4
  br label %cond.end

cond.end:
  %20 = phi %struct.nish_result.str.i32* [ %nish_result.str.i32.obj, %cond.true ], [ %nish_result.str.i32.obj.1, %cond.false ]
  %21 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %20, i32 0, i32 0
  %22 = load i1, i1* %21, align 1
  %23 = insertvalue { i1, i8*, i64 } undef, i1 %22, 0
  %24 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %20, i32 0, i32 2
  %25 = load i32, i32* %24, align 4
  %26 = zext i32 %25 to i64
  %27 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %20, i32 0, i32 1
  %28 = load i8*, i8** %27, align 8
  %29 = insertvalue { i1, i8*, i64 } %23, i8* %28, 1
  %30 = insertvalue { i1, i8*, i64 } %29, i64 %26, 2
  ret { i1, i8*, i64 } %30
}

define internal noundef i32 @churn() #1 {
entry:
  %junk.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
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
  ret i32 %25
}

define internal { i1, i8*, i64 } @find(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i) #0 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.1 = alloca %struct.nish_result.str.i32, align 8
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
  %12 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 true, i1* %12, align 1
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %11, i8** %13, align 8
  br label %cond.end

cond.false:
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 0
  store i1 false, i1* %14, align 1
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 2
  store i32 1, i32* %15, align 4
  br label %cond.end

cond.end:
  %16 = phi %struct.nish_result.str.i32* [ %nish_result.str.i32.obj, %cond.true ], [ %nish_result.str.i32.obj.1, %cond.false ]
  %17 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %16, i32 0, i32 0
  %18 = load i1, i1* %17, align 1
  %19 = insertvalue { i1, i8*, i64 } undef, i1 %18, 0
  %20 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %16, i32 0, i32 2
  %21 = load i32, i32* %20, align 4
  %22 = zext i32 %21 to i64
  %23 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %16, i32 0, i32 1
  %24 = load i8*, i8** %23, align 8
  %25 = insertvalue { i1, i8*, i64 } %19, i8* %24, 1
  %26 = insertvalue { i1, i8*, i64 } %25, i64 %22, 2
  ret { i1, i8*, i64 } %26
}

define internal { i1, i8*, i64 } @fresh(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i) #1 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.1 = alloca %struct.nish_result.str.i32, align 8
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
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 true, i1* %13, align 1
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %12, i8** %14, align 8
  br label %cond.end

cond.false:
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 0
  store i1 false, i1* %15, align 1
  %16 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 2
  store i32 1, i32* %16, align 4
  br label %cond.end

cond.end:
  %17 = phi %struct.nish_result.str.i32* [ %nish_result.str.i32.obj, %cond.true ], [ %nish_result.str.i32.obj.1, %cond.false ]
  %18 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %17, i32 0, i32 0
  %19 = load i1, i1* %18, align 1
  %20 = insertvalue { i1, i8*, i64 } undef, i1 %19, 0
  %21 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %17, i32 0, i32 2
  %22 = load i32, i32* %21, align 4
  %23 = zext i32 %22 to i64
  %24 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %17, i32 0, i32 1
  %25 = load i8*, i8** %24, align 8
  %26 = insertvalue { i1, i8*, i64 } %20, i8* %25, 1
  %27 = insertvalue { i1, i8*, i64 } %26, i64 %23, 2
  ret { i1, i8*, i64 } %27
}

define internal { i1, i8*, i64 } @echo(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i8* noundef nonnull noalias readonly align 8 %key) #0 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.1 = alloca %struct.nish_result.str.i32, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %names, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  %3 = icmp sgt i32 %2, 0
  br i1 %3, label %cond.true, label %cond.false

cond.true:
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 true, i1* %4, align 1
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %key, i8** %5, align 8
  br label %cond.end

cond.false:
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 0
  store i1 false, i1* %6, align 1
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 2
  store i32 1, i32* %7, align 4
  br label %cond.end

cond.end:
  %8 = phi %struct.nish_result.str.i32* [ %nish_result.str.i32.obj, %cond.true ], [ %nish_result.str.i32.obj.1, %cond.false ]
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = insertvalue { i1, i8*, i64 } undef, i1 %10, 0
  %12 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %8, i32 0, i32 2
  %13 = load i32, i32* %12, align 4
  %14 = zext i32 %13 to i64
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %8, i32 0, i32 1
  %16 = load i8*, i8** %15, align 8
  %17 = insertvalue { i1, i8*, i64 } %11, i8* %16, 1
  %18 = insertvalue { i1, i8*, i64 } %17, i64 %14, 2
  ret { i1, i8*, i64 } %18
}

define internal { i1, i8*, i64 } @forwardFresh(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i) #1 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %0 = call { i1, i8*, i64 } @fresh(%struct.nish_array* %names, i32 %i)
  %1 = extractvalue { i1, i8*, i64 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i8*, i64 } %0, 1
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %3, i8** %4, align 8
  %5 = extractvalue { i1, i8*, i64 } %0, 2
  %6 = trunc i64 %5 to i32
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %6, i32* %7, align 4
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
  ret { i1, i8*, i64 } %17
}

define internal { i1, i8*, i64 } @unpackFresh(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i) #1 {
entry:
  %r.addr = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.1 = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.2 = alloca %struct.nish_result.str.i32, align 8
  %0 = call { i1, i8*, i64 } @fresh(%struct.nish_array* %names, i32 %i)
  %1 = extractvalue { i1, i8*, i64 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i8*, i64 } %0, 1
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %3, i8** %4, align 8
  %5 = extractvalue { i1, i8*, i64 } %0, 2
  %6 = trunc i64 %5 to i32
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj, %struct.nish_result.str.i32** %r.addr, align 8
  %8 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = call i1 @llvm.expect.i1(i1 %10, i1 true)
  br i1 %11, label %cond.true, label %cond.false

cond.true:
  %12 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %12, i32 0, i32 1
  %14 = load i8*, i8** %13, align 8
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 0
  store i1 true, i1* %15, align 1
  %16 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 1
  store i8* %14, i8** %16, align 8
  br label %cond.end

cond.false:
  %17 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, i32 0, i32 0
  store i1 false, i1* %17, align 1
  %18 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, i32 0, i32 2
  store i32 2, i32* %18, align 4
  br label %cond.end

cond.end:
  %19 = phi %struct.nish_result.str.i32* [ %nish_result.str.i32.obj.1, %cond.true ], [ %nish_result.str.i32.obj.2, %cond.false ]
  %20 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %19, i32 0, i32 0
  %21 = load i1, i1* %20, align 1
  %22 = insertvalue { i1, i8*, i64 } undef, i1 %21, 0
  %23 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %19, i32 0, i32 2
  %24 = load i32, i32* %23, align 4
  %25 = zext i32 %24 to i64
  %26 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %19, i32 0, i32 1
  %27 = load i8*, i8** %26, align 8
  %28 = insertvalue { i1, i8*, i64 } %22, i8* %27, 1
  %29 = insertvalue { i1, i8*, i64 } %28, i64 %25, 2
  ret { i1, i8*, i64 } %29
}

define internal { i1, i8*, i64 } @passFresh(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i) #1 {
entry:
  %name.addr = alloca i8*, align 8
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %0 = call { i1, i8*, i64 } @fresh(%struct.nish_array* %names, i32 %i)
  %1 = extractvalue { i1, i8*, i64 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i8*, i64 } %0, 1
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %3, i8** %4, align 8
  %5 = extractvalue { i1, i8*, i64 } %0, 2
  %6 = trunc i64 %5 to i32
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  br i1 %9, label %res.ok, label %res.propagate

res.propagate:
  %10 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  %11 = load i32, i32* %10, align 4
  %12 = zext i32 %11 to i64
  %13 = insertvalue { i1, i8*, i64 } { i1 false, i8* undef, i64 undef }, i64 %12, 2
  ret { i1, i8*, i64 } %13

res.ok:
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %15 = load i8*, i8** %14, align 8
  store i8* %15, i8** %name.addr, align 8
  %16 = load i8*, i8** %name.addr, align 8
  %17 = insertvalue { i1, i8*, i64 } { i1 true, i8* undef, i64 undef }, i8* %16, 1
  ret { i1, i8*, i64 } %17
}

define internal { i1, i8*, i64 } @ping(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i, i32 noundef %d) #1 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.1 = alloca %struct.nish_result.str.i32, align 8
  %0 = icmp sgt i32 %d, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = sub nsw i32 %d, 1
  %2 = call { i1, i8*, i64 } @pong(%struct.nish_array* %names, i32 %i, i32 %1)
  %3 = extractvalue { i1, i8*, i64 } %2, 0
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %3, i1* %4, align 1
  %5 = extractvalue { i1, i8*, i64 } %2, 1
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %5, i8** %6, align 8
  %7 = extractvalue { i1, i8*, i64 } %2, 2
  %8 = trunc i64 %7 to i32
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %8, i32* %9, align 4
  br label %cond.end

cond.false:
  %10 = call { i1, i8*, i64 } @fresh(%struct.nish_array* %names, i32 %i)
  %11 = extractvalue { i1, i8*, i64 } %10, 0
  %12 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 0
  store i1 %11, i1* %12, align 1
  %13 = extractvalue { i1, i8*, i64 } %10, 1
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 1
  store i8* %13, i8** %14, align 8
  %15 = extractvalue { i1, i8*, i64 } %10, 2
  %16 = trunc i64 %15 to i32
  %17 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 2
  store i32 %16, i32* %17, align 4
  br label %cond.end

cond.end:
  %18 = phi %struct.nish_result.str.i32* [ %nish_result.str.i32.obj, %cond.true ], [ %nish_result.str.i32.obj.1, %cond.false ]
  %19 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %18, i32 0, i32 0
  %20 = load i1, i1* %19, align 1
  %21 = insertvalue { i1, i8*, i64 } undef, i1 %20, 0
  %22 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %18, i32 0, i32 2
  %23 = load i32, i32* %22, align 4
  %24 = zext i32 %23 to i64
  %25 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %18, i32 0, i32 1
  %26 = load i8*, i8** %25, align 8
  %27 = insertvalue { i1, i8*, i64 } %21, i8* %26, 1
  %28 = insertvalue { i1, i8*, i64 } %27, i64 %24, 2
  ret { i1, i8*, i64 } %28
}

define internal { i1, i8*, i64 } @pong(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i, i32 noundef %d) #1 {
entry:
  %r.addr = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.1 = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.2 = alloca %struct.nish_result.str.i32, align 8
  %0 = call { i1, i8*, i64 } @ping(%struct.nish_array* %names, i32 %i, i32 %d)
  %1 = extractvalue { i1, i8*, i64 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i8*, i64 } %0, 1
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %3, i8** %4, align 8
  %5 = extractvalue { i1, i8*, i64 } %0, 2
  %6 = trunc i64 %5 to i32
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj, %struct.nish_result.str.i32** %r.addr, align 8
  %8 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = call i1 @llvm.expect.i1(i1 %10, i1 true)
  br i1 %11, label %cond.true, label %cond.false

cond.true:
  %12 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %12, i32 0, i32 1
  %14 = load i8*, i8** %13, align 8
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 0
  store i1 true, i1* %15, align 1
  %16 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 1
  store i8* %14, i8** %16, align 8
  br label %cond.end

cond.false:
  %17 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, i32 0, i32 0
  store i1 false, i1* %17, align 1
  %18 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, i32 0, i32 2
  store i32 4, i32* %18, align 4
  br label %cond.end

cond.end:
  %19 = phi %struct.nish_result.str.i32* [ %nish_result.str.i32.obj.1, %cond.true ], [ %nish_result.str.i32.obj.2, %cond.false ]
  %20 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %19, i32 0, i32 0
  %21 = load i1, i1* %20, align 1
  %22 = insertvalue { i1, i8*, i64 } undef, i1 %21, 0
  %23 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %19, i32 0, i32 2
  %24 = load i32, i32* %23, align 4
  %25 = zext i32 %24 to i64
  %26 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %19, i32 0, i32 1
  %27 = load i8*, i8** %26, align 8
  %28 = insertvalue { i1, i8*, i64 } %22, i8* %27, 1
  %29 = insertvalue { i1, i8*, i64 } %28, i64 %25, 2
  ret { i1, i8*, i64 } %29
}

define internal { i1, i8*, i64 } @nested(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i, i32 noundef %d) #1 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i8*], align 8
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.1 = alloca %struct.nish_result.str.i32, align 8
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
  %10 = call { i1, i8*, i64 } @nested(%struct.nish_array* %arr.hdr, i32 0, i32 %9)
  %11 = extractvalue { i1, i8*, i64 } %10, 0
  %12 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %11, i1* %12, align 1
  %13 = extractvalue { i1, i8*, i64 } %10, 1
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %13, i8** %14, align 8
  %15 = extractvalue { i1, i8*, i64 } %10, 2
  %16 = trunc i64 %15 to i32
  %17 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %16, i32* %17, align 4
  br label %cond.end

cond.false:
  %18 = call { i1, i8*, i64 } @find(%struct.nish_array* %names, i32 %i)
  %19 = extractvalue { i1, i8*, i64 } %18, 0
  %20 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 0
  store i1 %19, i1* %20, align 1
  %21 = extractvalue { i1, i8*, i64 } %18, 1
  %22 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 1
  store i8* %21, i8** %22, align 8
  %23 = extractvalue { i1, i8*, i64 } %18, 2
  %24 = trunc i64 %23 to i32
  %25 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 2
  store i32 %24, i32* %25, align 4
  br label %cond.end

cond.end:
  %26 = phi %struct.nish_result.str.i32* [ %nish_result.str.i32.obj, %cond.true ], [ %nish_result.str.i32.obj.1, %cond.false ]
  %27 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %26, i32 0, i32 0
  %28 = load i1, i1* %27, align 1
  %29 = insertvalue { i1, i8*, i64 } undef, i1 %28, 0
  %30 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %26, i32 0, i32 2
  %31 = load i32, i32* %30, align 4
  %32 = zext i32 %31 to i64
  %33 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %26, i32 0, i32 1
  %34 = load i8*, i8** %33, align 8
  %35 = insertvalue { i1, i8*, i64 } %29, i8* %34, 1
  %36 = insertvalue { i1, i8*, i64 } %35, i64 %32, 2
  ret { i1, i8*, i64 } %36
}

define internal { i1, i8*, i64 } @put(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %names, i32 noundef %i) #1 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %names, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  %3 = icmp eq i32 %2, 0
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = zext i32 1 to i64
  %5 = insertvalue { i1, i8*, i64 } { i1 false, i8* undef, i64 undef }, i64 %4, 2
  ret { i1, i8*, i64 } %5

if.end:
  %6 = call i8* @nish_str_from_i32(i32 %i)
  %7 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.3 to i8*), i8* %6)
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %names, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %10 = bitcast i8* %9 to i8**
  %11 = getelementptr inbounds i8*, i8** %10, i64 0
  store i8* %7, i8** %11, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %names, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %14 = bitcast i8* %13 to i8**
  %15 = getelementptr inbounds i8*, i8** %14, i64 0
  %16 = load i8*, i8** %15, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %17 = insertvalue { i1, i8*, i64 } { i1 true, i8* undef, i64 undef }, i8* %16, 1
  ret { i1, i8*, i64 } %17
}

define internal { i1, i8*, i64 } @made(i32 noundef %i) #1 {
entry:
  %own.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i8*], align 8
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.1 = alloca %struct.nish_result.str.i32, align 8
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
  %19 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 true, i1* %19, align 1
  %20 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %18, i8** %20, align 8
  br label %cond.end

cond.false:
  %21 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 0
  store i1 false, i1* %21, align 1
  %22 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 2
  store i32 1, i32* %22, align 4
  br label %cond.end

cond.end:
  %23 = phi %struct.nish_result.str.i32* [ %nish_result.str.i32.obj, %cond.true ], [ %nish_result.str.i32.obj.1, %cond.false ]
  %24 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %23, i32 0, i32 0
  %25 = load i1, i1* %24, align 1
  %26 = insertvalue { i1, i8*, i64 } undef, i1 %25, 0
  %27 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %23, i32 0, i32 2
  %28 = load i32, i32* %27, align 4
  %29 = zext i32 %28 to i64
  %30 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %23, i32 0, i32 1
  %31 = load i8*, i8** %30, align 8
  %32 = insertvalue { i1, i8*, i64 } %26, i8* %31, 1
  %33 = insertvalue { i1, i8*, i64 } %32, i64 %29, 2
  ret { i1, i8*, i64 } %33
}

define internal { i1, i64, i8* } @complaint(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i) #1 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.1 = alloca %struct.nish_result.i32.str, align 8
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
  %6 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 true, i1* %6, align 1
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 1, i32* %7, align 4
  br label %cond.end

cond.false:
  %8 = call i8* @nish_str_from_i32(i32 %i)
  %9 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.5 to i8*), i8* %8)
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 false, i1* %10, align 1
  %11 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  store i8* %9, i8** %11, align 8
  br label %cond.end

cond.end:
  %12 = phi %struct.nish_result.i32.str* [ %nish_result.i32.str.obj, %cond.true ], [ %nish_result.i32.str.obj.1, %cond.false ]
  %13 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %12, i32 0, i32 0
  %14 = load i1, i1* %13, align 1
  %15 = insertvalue { i1, i64, i8* } undef, i1 %14, 0
  %16 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %12, i32 0, i32 2
  %17 = load i8*, i8** %16, align 8
  %18 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %12, i32 0, i32 1
  %19 = load i32, i32* %18, align 4
  %20 = zext i32 %19 to i64
  %21 = insertvalue { i1, i64, i8* } %15, i64 %20, 1
  %22 = insertvalue { i1, i64, i8* } %21, i8* %17, 2
  ret { i1, i64, i8* } %22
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
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %i.addr.1 = alloca i32, align 4
  %scratch.addr.1 = alloca i8*, align 8
  %r.addr.1 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.1 = alloca %struct.nish_result.str.i32, align 8
  %i.addr.2 = alloca i32, align 4
  %scratch.addr.2 = alloca i8*, align 8
  %r.addr.2 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.2 = alloca %struct.nish_result.str.i32, align 8
  %i.addr.3 = alloca i32, align 4
  %scratch.addr.3 = alloca i8*, align 8
  %r.addr.3 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.3 = alloca %struct.nish_result.str.i32, align 8
  %i.addr.4 = alloca i32, align 4
  %scratch.addr.4 = alloca i8*, align 8
  %r.addr.4 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.4 = alloca %struct.nish_result.str.i32, align 8
  %i.addr.5 = alloca i32, align 4
  %scratch.addr.5 = alloca i8*, align 8
  %r.addr.5 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.5 = alloca %struct.nish_result.str.i32, align 8
  %i.addr.6 = alloca i32, align 4
  %scratch.addr.6 = alloca i8*, align 8
  %r.addr.6 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.6 = alloca %struct.nish_result.str.i32, align 8
  %i.addr.7 = alloca i32, align 4
  %scratch.addr.7 = alloca i8*, align 8
  %r.addr.7 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.7 = alloca %struct.nish_result.str.i32, align 8
  %i.addr.8 = alloca i32, align 4
  %scratch.addr.8 = alloca i8*, align 8
  %r.addr.8 = alloca %struct.nish_result.str.i32*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [1 x i8*], align 8
  %nish_result.str.i32.obj.8 = alloca %struct.nish_result.str.i32, align 8
  %i.addr.9 = alloca i32, align 4
  %scratch.addr.9 = alloca i8*, align 8
  %r.addr.9 = alloca %struct.nish_result.str.i32*, align 8
  %Book.obj = alloca %struct.Book, align 8
  %nish_result.str.i32.obj.9 = alloca %struct.nish_result.str.i32, align 8
  %i.addr.10 = alloca i32, align 4
  %scratch.addr.10 = alloca i8*, align 8
  %r.addr.10 = alloca %struct.nish_result.i32.str*, align 8
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %i.addr.11 = alloca i32, align 4
  %scratch.addr.11 = alloca i8*, align 8
  %r.addr.11 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.10 = alloca %struct.nish_result.str.i32, align 8
  %i.addr.12 = alloca i32, align 4
  %scratch.addr.12 = alloca i8*, align 8
  %r.addr.12 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.11 = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.12 = alloca %struct.nish_result.str.i32, align 8
  %i.addr.13 = alloca i32, align 4
  %scratch.addr.13 = alloca i8*, align 8
  %r.addr.13 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.13 = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.14 = alloca %struct.nish_result.str.i32, align 8
  %i.addr.14 = alloca i32, align 4
  %scratch.addr.14 = alloca i8*, align 8
  %r.addr.14 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.15 = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.16 = alloca %struct.nish_result.str.i32, align 8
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
  %20 = call { i1, i8*, i64 } @fresh(%struct.nish_array* %19, i32 0)
  %21 = extractvalue { i1, i8*, i64 } %20, 0
  %22 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %21, i1* %22, align 1
  %23 = extractvalue { i1, i8*, i64 } %20, 1
  %24 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %23, i8** %24, align 8
  %25 = extractvalue { i1, i8*, i64 } %20, 2
  %26 = trunc i64 %25 to i32
  %27 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %26, i32* %27, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj, %struct.nish_result.str.i32** %r.addr, align 8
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
  br label %for.inc

for.inc:
  %35 = load i32, i32* %i.addr, align 4
  %36 = add nsw i32 %35, 1
  store i32 %36, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %37 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [6 x i8] }* @.str.11 to i8*), i8* %37)
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %38 = load i32, i32* %i.addr.1, align 4
  %39 = icmp slt i32 %38, 3
  br i1 %39, label %for.body.1, label %for.end.1

for.body.1:
  %40 = load i32, i32* %i.addr.1, align 4
  %41 = call i8* @nish_str_from_i32(i32 %40)
  %42 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %41)
  store i8* %42, i8** %scratch.addr.1, align 8
  %43 = load i8*, i8** %scratch.addr.1, align 8
  %44 = bitcast i8* %43 to i64*
  %45 = load i64, i64* %44, align 8
  %46 = trunc i64 %45 to i32
  store i32 %46, i32* %total.addr, align 4
  %47 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %48 = load i8*, i8** %scratch.addr.1, align 8
  %49 = call { i1, i8*, i64 } @echo(%struct.nish_array* %47, i8* %48)
  %50 = extractvalue { i1, i8*, i64 } %49, 0
  %51 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 0
  store i1 %50, i1* %51, align 1
  %52 = extractvalue { i1, i8*, i64 } %49, 1
  %53 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 1
  store i8* %52, i8** %53, align 8
  %54 = extractvalue { i1, i8*, i64 } %49, 2
  %55 = trunc i64 %54 to i32
  %56 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 2
  store i32 %55, i32* %56, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, %struct.nish_result.str.i32** %r.addr.1, align 8
  %57 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.1, align 8
  %58 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %57, i32 0, i32 0
  %59 = load i1, i1* %58, align 1
  %60 = call i1 @llvm.expect.i1(i1 %59, i1 true)
  br i1 %60, label %if.then.1, label %if.end.1

if.then.1:
  %61 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.1, align 8
  %62 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %61, i32 0, i32 1
  %63 = load i8*, i8** %62, align 8
  store i8* %63, i8** %last.addr, align 8
  br label %if.end.1

if.end.1:
  br label %for.inc.1

for.inc.1:
  %64 = load i32, i32* %i.addr.1, align 4
  %65 = add nsw i32 %64, 1
  store i32 %65, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %66 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [5 x i8] }* @.str.12 to i8*), i8* %66)
  store i32 0, i32* %i.addr.2, align 4
  br label %for.cond.2

for.cond.2:
  %67 = load i32, i32* %i.addr.2, align 4
  %68 = icmp slt i32 %67, 3
  br i1 %68, label %for.body.2, label %for.end.2

for.body.2:
  %69 = load i32, i32* %i.addr.2, align 4
  %70 = call i8* @nish_str_from_i32(i32 %69)
  %71 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %70)
  store i8* %71, i8** %scratch.addr.2, align 8
  %72 = load i8*, i8** %scratch.addr.2, align 8
  %73 = bitcast i8* %72 to i64*
  %74 = load i64, i64* %73, align 8
  %75 = trunc i64 %74 to i32
  store i32 %75, i32* %total.addr, align 4
  %76 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %77 = call { i1, i8*, i64 } @forwardFresh(%struct.nish_array* %76, i32 0)
  %78 = extractvalue { i1, i8*, i64 } %77, 0
  %79 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, i32 0, i32 0
  store i1 %78, i1* %79, align 1
  %80 = extractvalue { i1, i8*, i64 } %77, 1
  %81 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, i32 0, i32 1
  store i8* %80, i8** %81, align 8
  %82 = extractvalue { i1, i8*, i64 } %77, 2
  %83 = trunc i64 %82 to i32
  %84 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, i32 0, i32 2
  store i32 %83, i32* %84, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, %struct.nish_result.str.i32** %r.addr.2, align 8
  %85 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.2, align 8
  %86 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %85, i32 0, i32 0
  %87 = load i1, i1* %86, align 1
  %88 = call i1 @llvm.expect.i1(i1 %87, i1 true)
  br i1 %88, label %if.then.2, label %if.end.2

if.then.2:
  %89 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.2, align 8
  %90 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %89, i32 0, i32 1
  %91 = load i8*, i8** %90, align 8
  store i8* %91, i8** %last.addr, align 8
  br label %if.end.2

if.end.2:
  br label %for.inc.2

for.inc.2:
  %92 = load i32, i32* %i.addr.2, align 4
  %93 = add nsw i32 %92, 1
  store i32 %93, i32* %i.addr.2, align 4
  br label %for.cond.2

for.end.2:
  %94 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [13 x i8] }* @.str.13 to i8*), i8* %94)
  store i32 0, i32* %i.addr.3, align 4
  br label %for.cond.3

for.cond.3:
  %95 = load i32, i32* %i.addr.3, align 4
  %96 = icmp slt i32 %95, 3
  br i1 %96, label %for.body.3, label %for.end.3

for.body.3:
  %97 = load i32, i32* %i.addr.3, align 4
  %98 = call i8* @nish_str_from_i32(i32 %97)
  %99 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %98)
  store i8* %99, i8** %scratch.addr.3, align 8
  %100 = load i8*, i8** %scratch.addr.3, align 8
  %101 = bitcast i8* %100 to i64*
  %102 = load i64, i64* %101, align 8
  %103 = trunc i64 %102 to i32
  store i32 %103, i32* %total.addr, align 4
  %104 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %105 = call { i1, i8*, i64 } @unpackFresh(%struct.nish_array* %104, i32 0)
  %106 = extractvalue { i1, i8*, i64 } %105, 0
  %107 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.3, i32 0, i32 0
  store i1 %106, i1* %107, align 1
  %108 = extractvalue { i1, i8*, i64 } %105, 1
  %109 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.3, i32 0, i32 1
  store i8* %108, i8** %109, align 8
  %110 = extractvalue { i1, i8*, i64 } %105, 2
  %111 = trunc i64 %110 to i32
  %112 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.3, i32 0, i32 2
  store i32 %111, i32* %112, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.3, %struct.nish_result.str.i32** %r.addr.3, align 8
  %113 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.3, align 8
  %114 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %113, i32 0, i32 0
  %115 = load i1, i1* %114, align 1
  %116 = call i1 @llvm.expect.i1(i1 %115, i1 true)
  br i1 %116, label %if.then.3, label %if.end.3

if.then.3:
  %117 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.3, align 8
  %118 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %117, i32 0, i32 1
  %119 = load i8*, i8** %118, align 8
  store i8* %119, i8** %last.addr, align 8
  br label %if.end.3

if.end.3:
  br label %for.inc.3

for.inc.3:
  %120 = load i32, i32* %i.addr.3, align 4
  %121 = add nsw i32 %120, 1
  store i32 %121, i32* %i.addr.3, align 4
  br label %for.cond.3

for.end.3:
  %122 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [12 x i8] }* @.str.14 to i8*), i8* %122)
  store i32 0, i32* %i.addr.4, align 4
  br label %for.cond.4

for.cond.4:
  %123 = load i32, i32* %i.addr.4, align 4
  %124 = icmp slt i32 %123, 3
  br i1 %124, label %for.body.4, label %for.end.4

for.body.4:
  %125 = load i32, i32* %i.addr.4, align 4
  %126 = call i8* @nish_str_from_i32(i32 %125)
  %127 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %126)
  store i8* %127, i8** %scratch.addr.4, align 8
  %128 = load i8*, i8** %scratch.addr.4, align 8
  %129 = bitcast i8* %128 to i64*
  %130 = load i64, i64* %129, align 8
  %131 = trunc i64 %130 to i32
  store i32 %131, i32* %total.addr, align 4
  %132 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %133 = call { i1, i8*, i64 } @passFresh(%struct.nish_array* %132, i32 0)
  %134 = extractvalue { i1, i8*, i64 } %133, 0
  %135 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.4, i32 0, i32 0
  store i1 %134, i1* %135, align 1
  %136 = extractvalue { i1, i8*, i64 } %133, 1
  %137 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.4, i32 0, i32 1
  store i8* %136, i8** %137, align 8
  %138 = extractvalue { i1, i8*, i64 } %133, 2
  %139 = trunc i64 %138 to i32
  %140 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.4, i32 0, i32 2
  store i32 %139, i32* %140, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.4, %struct.nish_result.str.i32** %r.addr.4, align 8
  %141 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.4, align 8
  %142 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %141, i32 0, i32 0
  %143 = load i1, i1* %142, align 1
  %144 = call i1 @llvm.expect.i1(i1 %143, i1 true)
  br i1 %144, label %if.then.4, label %if.end.4

if.then.4:
  %145 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.4, align 8
  %146 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %145, i32 0, i32 1
  %147 = load i8*, i8** %146, align 8
  store i8* %147, i8** %last.addr, align 8
  br label %if.end.4

if.end.4:
  br label %for.inc.4

for.inc.4:
  %148 = load i32, i32* %i.addr.4, align 4
  %149 = add nsw i32 %148, 1
  store i32 %149, i32* %i.addr.4, align 4
  br label %for.cond.4

for.end.4:
  %150 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [10 x i8] }* @.str.15 to i8*), i8* %150)
  store i32 0, i32* %i.addr.5, align 4
  br label %for.cond.5

for.cond.5:
  %151 = load i32, i32* %i.addr.5, align 4
  %152 = icmp slt i32 %151, 3
  br i1 %152, label %for.body.5, label %for.end.5

for.body.5:
  %153 = load i32, i32* %i.addr.5, align 4
  %154 = call i8* @nish_str_from_i32(i32 %153)
  %155 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %154)
  store i8* %155, i8** %scratch.addr.5, align 8
  %156 = load i8*, i8** %scratch.addr.5, align 8
  %157 = bitcast i8* %156 to i64*
  %158 = load i64, i64* %157, align 8
  %159 = trunc i64 %158 to i32
  store i32 %159, i32* %total.addr, align 4
  %160 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %161 = call { i1, i8*, i64 } @ping(%struct.nish_array* %160, i32 0, i32 2)
  %162 = extractvalue { i1, i8*, i64 } %161, 0
  %163 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.5, i32 0, i32 0
  store i1 %162, i1* %163, align 1
  %164 = extractvalue { i1, i8*, i64 } %161, 1
  %165 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.5, i32 0, i32 1
  store i8* %164, i8** %165, align 8
  %166 = extractvalue { i1, i8*, i64 } %161, 2
  %167 = trunc i64 %166 to i32
  %168 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.5, i32 0, i32 2
  store i32 %167, i32* %168, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.5, %struct.nish_result.str.i32** %r.addr.5, align 8
  %169 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.5, align 8
  %170 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %169, i32 0, i32 0
  %171 = load i1, i1* %170, align 1
  %172 = call i1 @llvm.expect.i1(i1 %171, i1 true)
  br i1 %172, label %if.then.5, label %if.end.5

if.then.5:
  %173 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.5, align 8
  %174 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %173, i32 0, i32 1
  %175 = load i8*, i8** %174, align 8
  store i8* %175, i8** %last.addr, align 8
  br label %if.end.5

if.end.5:
  br label %for.inc.5

for.inc.5:
  %176 = load i32, i32* %i.addr.5, align 4
  %177 = add nsw i32 %176, 1
  store i32 %177, i32* %i.addr.5, align 4
  br label %for.cond.5

for.end.5:
  %178 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [5 x i8] }* @.str.16 to i8*), i8* %178)
  store i32 0, i32* %i.addr.6, align 4
  br label %for.cond.6

for.cond.6:
  %179 = load i32, i32* %i.addr.6, align 4
  %180 = icmp slt i32 %179, 3
  br i1 %180, label %for.body.6, label %for.end.6

for.body.6:
  %181 = load i32, i32* %i.addr.6, align 4
  %182 = call i8* @nish_str_from_i32(i32 %181)
  %183 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %182)
  store i8* %183, i8** %scratch.addr.6, align 8
  %184 = load i8*, i8** %scratch.addr.6, align 8
  %185 = bitcast i8* %184 to i64*
  %186 = load i64, i64* %185, align 8
  %187 = trunc i64 %186 to i32
  store i32 %187, i32* %total.addr, align 4
  %188 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %189 = call { i1, i8*, i64 } @nested(%struct.nish_array* %188, i32 0, i32 2)
  %190 = extractvalue { i1, i8*, i64 } %189, 0
  %191 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.6, i32 0, i32 0
  store i1 %190, i1* %191, align 1
  %192 = extractvalue { i1, i8*, i64 } %189, 1
  %193 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.6, i32 0, i32 1
  store i8* %192, i8** %193, align 8
  %194 = extractvalue { i1, i8*, i64 } %189, 2
  %195 = trunc i64 %194 to i32
  %196 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.6, i32 0, i32 2
  store i32 %195, i32* %196, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.6, %struct.nish_result.str.i32** %r.addr.6, align 8
  %197 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.6, align 8
  %198 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %197, i32 0, i32 0
  %199 = load i1, i1* %198, align 1
  %200 = call i1 @llvm.expect.i1(i1 %199, i1 true)
  br i1 %200, label %if.then.6, label %if.end.6

if.then.6:
  %201 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.6, align 8
  %202 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %201, i32 0, i32 1
  %203 = load i8*, i8** %202, align 8
  store i8* %203, i8** %last.addr, align 8
  br label %if.end.6

if.end.6:
  br label %for.inc.6

for.inc.6:
  %204 = load i32, i32* %i.addr.6, align 4
  %205 = add nsw i32 %204, 1
  store i32 %205, i32* %i.addr.6, align 4
  br label %for.cond.6

for.end.6:
  %206 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.17 to i8*), i8* %206)
  store i32 0, i32* %i.addr.7, align 4
  br label %for.cond.7

for.cond.7:
  %207 = load i32, i32* %i.addr.7, align 4
  %208 = icmp slt i32 %207, 3
  br i1 %208, label %for.body.7, label %for.end.7

for.body.7:
  %209 = load i32, i32* %i.addr.7, align 4
  %210 = call i8* @nish_str_from_i32(i32 %209)
  %211 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %210)
  store i8* %211, i8** %scratch.addr.7, align 8
  %212 = load i8*, i8** %scratch.addr.7, align 8
  %213 = bitcast i8* %212 to i64*
  %214 = load i64, i64* %213, align 8
  %215 = trunc i64 %214 to i32
  store i32 %215, i32* %total.addr, align 4
  %216 = load i32, i32* %i.addr.7, align 4
  %217 = call { i1, i8*, i64 } @made(i32 %216)
  %218 = extractvalue { i1, i8*, i64 } %217, 0
  %219 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.7, i32 0, i32 0
  store i1 %218, i1* %219, align 1
  %220 = extractvalue { i1, i8*, i64 } %217, 1
  %221 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.7, i32 0, i32 1
  store i8* %220, i8** %221, align 8
  %222 = extractvalue { i1, i8*, i64 } %217, 2
  %223 = trunc i64 %222 to i32
  %224 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.7, i32 0, i32 2
  store i32 %223, i32* %224, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.7, %struct.nish_result.str.i32** %r.addr.7, align 8
  %225 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.7, align 8
  %226 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %225, i32 0, i32 0
  %227 = load i1, i1* %226, align 1
  %228 = call i1 @llvm.expect.i1(i1 %227, i1 true)
  br i1 %228, label %if.then.7, label %if.end.7

if.then.7:
  %229 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.7, align 8
  %230 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %229, i32 0, i32 1
  %231 = load i8*, i8** %230, align 8
  store i8* %231, i8** %last.addr, align 8
  br label %if.end.7

if.end.7:
  br label %for.inc.7

for.inc.7:
  %232 = load i32, i32* %i.addr.7, align 4
  %233 = add nsw i32 %232, 1
  store i32 %233, i32* %i.addr.7, align 4
  br label %for.cond.7

for.end.7:
  %234 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [5 x i8] }* @.str.18 to i8*), i8* %234)
  store i32 0, i32* %i.addr.8, align 4
  br label %for.cond.8

for.cond.8:
  %235 = load i32, i32* %i.addr.8, align 4
  %236 = icmp slt i32 %235, 3
  br i1 %236, label %for.body.8, label %for.end.8

for.body.8:
  %237 = load i32, i32* %i.addr.8, align 4
  %238 = call i8* @nish_str_from_i32(i32 %237)
  %239 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %238)
  store i8* %239, i8** %scratch.addr.8, align 8
  %240 = load i8*, i8** %scratch.addr.8, align 8
  %241 = bitcast i8* %240 to i64*
  %242 = load i64, i64* %241, align 8
  %243 = trunc i64 %242 to i32
  store i32 %243, i32* %total.addr, align 4
  %244 = load i8*, i8** %scratch.addr.8, align 8
  %245 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 1, i64* %245, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %246 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 1, i64* %246, align 8, !alias.scope !8, !noalias !9, !tbaa !17
  %247 = bitcast [1 x i8*]* %arr.data.1 to i8*
  %248 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %247, i8** %248, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %249 = bitcast i8* %247 to i8**
  %250 = getelementptr inbounds i8*, i8** %249, i64 0
  store i8* %244, i8** %250, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %251 = call { i1, i8*, i64 } @find(%struct.nish_array* %arr.hdr.1, i32 0)
  %252 = extractvalue { i1, i8*, i64 } %251, 0
  %253 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.8, i32 0, i32 0
  store i1 %252, i1* %253, align 1
  %254 = extractvalue { i1, i8*, i64 } %251, 1
  %255 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.8, i32 0, i32 1
  store i8* %254, i8** %255, align 8
  %256 = extractvalue { i1, i8*, i64 } %251, 2
  %257 = trunc i64 %256 to i32
  %258 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.8, i32 0, i32 2
  store i32 %257, i32* %258, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.8, %struct.nish_result.str.i32** %r.addr.8, align 8
  %259 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.8, align 8
  %260 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %259, i32 0, i32 0
  %261 = load i1, i1* %260, align 1
  %262 = call i1 @llvm.expect.i1(i1 %261, i1 true)
  br i1 %262, label %if.then.8, label %if.end.8

if.then.8:
  %263 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.8, align 8
  %264 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %263, i32 0, i32 1
  %265 = load i8*, i8** %264, align 8
  store i8* %265, i8** %last.addr, align 8
  br label %if.end.8

if.end.8:
  br label %for.inc.8

for.inc.8:
  %266 = load i32, i32* %i.addr.8, align 4
  %267 = add nsw i32 %266, 1
  store i32 %267, i32* %i.addr.8, align 4
  br label %for.cond.8

for.end.8:
  %268 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [10 x i8] }* @.str.19 to i8*), i8* %268)
  store i32 0, i32* %i.addr.9, align 4
  br label %for.cond.9

for.cond.9:
  %269 = load i32, i32* %i.addr.9, align 4
  %270 = icmp slt i32 %269, 3
  br i1 %270, label %for.body.9, label %for.end.9

for.body.9:
  %271 = load i32, i32* %i.addr.9, align 4
  %272 = call i8* @nish_str_from_i32(i32 %271)
  %273 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %272)
  store i8* %273, i8** %scratch.addr.9, align 8
  %274 = load i8*, i8** %scratch.addr.9, align 8
  %275 = bitcast i8* %274 to i64*
  %276 = load i64, i64* %275, align 8
  %277 = trunc i64 %276 to i32
  store i32 %277, i32* %total.addr, align 4
  %278 = load i8*, i8** %scratch.addr.9, align 8
  %279 = call i8* @nish_alloc_struct(i64 24)
  %280 = bitcast i8* %279 to %struct.nish_array*
  %281 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %280, i64 0, i32 0
  store i64 1, i64* %281, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %282 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %280, i64 0, i32 1
  store i64 1, i64* %282, align 8, !alias.scope !8, !noalias !9, !tbaa !17
  %283 = call i8* @nish_alloc_struct(i64 8)
  %284 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %280, i64 0, i32 2
  store i8* %283, i8** %284, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %285 = bitcast i8* %283 to i8**
  %286 = getelementptr inbounds i8*, i8** %285, i64 0
  store i8* %278, i8** %286, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  call void @Book.constructor(%struct.Book* %Book.obj, %struct.nish_array* %280)
  %287 = call { i1, i8*, i64 } @Book.at(%struct.Book* %Book.obj, i32 0)
  %288 = extractvalue { i1, i8*, i64 } %287, 0
  %289 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.9, i32 0, i32 0
  store i1 %288, i1* %289, align 1
  %290 = extractvalue { i1, i8*, i64 } %287, 1
  %291 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.9, i32 0, i32 1
  store i8* %290, i8** %291, align 8
  %292 = extractvalue { i1, i8*, i64 } %287, 2
  %293 = trunc i64 %292 to i32
  %294 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.9, i32 0, i32 2
  store i32 %293, i32* %294, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.9, %struct.nish_result.str.i32** %r.addr.9, align 8
  %295 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.9, align 8
  %296 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %295, i32 0, i32 0
  %297 = load i1, i1* %296, align 1
  %298 = call i1 @llvm.expect.i1(i1 %297, i1 true)
  br i1 %298, label %if.then.9, label %if.end.9

if.then.9:
  %299 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.9, align 8
  %300 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %299, i32 0, i32 1
  %301 = load i8*, i8** %300, align 8
  store i8* %301, i8** %last.addr, align 8
  br label %if.end.9

if.end.9:
  br label %for.inc.9

for.inc.9:
  %302 = load i32, i32* %i.addr.9, align 4
  %303 = add nsw i32 %302, 1
  store i32 %303, i32* %i.addr.9, align 4
  br label %for.cond.9

for.end.9:
  %304 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [9 x i8] }* @.str.20 to i8*), i8* %304)
  store i32 0, i32* %i.addr.10, align 4
  br label %for.cond.10

for.cond.10:
  %305 = load i32, i32* %i.addr.10, align 4
  %306 = icmp slt i32 %305, 3
  br i1 %306, label %for.body.10, label %for.end.10

for.body.10:
  %307 = load i32, i32* %i.addr.10, align 4
  %308 = call i8* @nish_str_from_i32(i32 %307)
  %309 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %308)
  store i8* %309, i8** %scratch.addr.10, align 8
  %310 = load i8*, i8** %scratch.addr.10, align 8
  %311 = bitcast i8* %310 to i64*
  %312 = load i64, i64* %311, align 8
  %313 = trunc i64 %312 to i32
  store i32 %313, i32* %total.addr, align 4
  %314 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %315 = load i32, i32* %i.addr.10, align 4
  %316 = call { i1, i64, i8* } @complaint(%struct.nish_array* %314, i32 %315)
  %317 = extractvalue { i1, i64, i8* } %316, 0
  %318 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %317, i1* %318, align 1
  %319 = extractvalue { i1, i64, i8* } %316, 1
  %320 = trunc i64 %319 to i32
  %321 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %320, i32* %321, align 4
  %322 = extractvalue { i1, i64, i8* } %316, 2
  %323 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %322, i8** %323, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj, %struct.nish_result.i32.str** %r.addr.10, align 8
  %324 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr.10, align 8
  %325 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %324, i32 0, i32 0
  %326 = load i1, i1* %325, align 1
  %327 = xor i1 %326, true
  %328 = call i1 @llvm.expect.i1(i1 %327, i1 false)
  br i1 %328, label %if.then.10, label %if.end.10

if.then.10:
  %329 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr.10, align 8
  %330 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %329, i32 0, i32 2
  %331 = load i8*, i8** %330, align 8
  store i8* %331, i8** %last.addr, align 8
  br label %if.end.10

if.end.10:
  br label %for.inc.10

for.inc.10:
  %332 = load i32, i32* %i.addr.10, align 4
  %333 = add nsw i32 %332, 1
  store i32 %333, i32* %i.addr.10, align 4
  br label %for.cond.10

for.end.10:
  %334 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [10 x i8] }* @.str.21 to i8*), i8* %334)
  store i32 0, i32* %i.addr.11, align 4
  br label %for.cond.11

for.cond.11:
  %335 = load i32, i32* %i.addr.11, align 4
  %336 = icmp slt i32 %335, 3
  br i1 %336, label %for.body.11, label %for.end.11

for.body.11:
  %337 = load i32, i32* %i.addr.11, align 4
  %338 = call i8* @nish_str_from_i32(i32 %337)
  %339 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %338)
  store i8* %339, i8** %scratch.addr.11, align 8
  %340 = load i8*, i8** %scratch.addr.11, align 8
  %341 = bitcast i8* %340 to i64*
  %342 = load i64, i64* %341, align 8
  %343 = trunc i64 %342 to i32
  store i32 %343, i32* %total.addr, align 4
  %344 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %345 = load i32, i32* %i.addr.11, align 4
  %346 = call { i1, i8*, i64 } @put(%struct.nish_array* %344, i32 %345)
  %347 = extractvalue { i1, i8*, i64 } %346, 0
  %348 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.10, i32 0, i32 0
  store i1 %347, i1* %348, align 1
  %349 = extractvalue { i1, i8*, i64 } %346, 1
  %350 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.10, i32 0, i32 1
  store i8* %349, i8** %350, align 8
  %351 = extractvalue { i1, i8*, i64 } %346, 2
  %352 = trunc i64 %351 to i32
  %353 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.10, i32 0, i32 2
  store i32 %352, i32* %353, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.10, %struct.nish_result.str.i32** %r.addr.11, align 8
  %354 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.11, align 8
  %355 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %354, i32 0, i32 0
  %356 = load i1, i1* %355, align 1
  %357 = call i1 @llvm.expect.i1(i1 %356, i1 true)
  br i1 %357, label %if.then.11, label %if.end.11

if.then.11:
  %358 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.11, align 8
  %359 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %358, i32 0, i32 1
  %360 = load i8*, i8** %359, align 8
  store i8* %360, i8** %last.addr, align 8
  br label %if.end.11

if.end.11:
  br label %for.inc.11

for.inc.11:
  %361 = load i32, i32* %i.addr.11, align 4
  %362 = add nsw i32 %361, 1
  store i32 %362, i32* %i.addr.11, align 4
  br label %for.cond.11

for.end.11:
  %363 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [4 x i8] }* @.str.22 to i8*), i8* %363)
  store i32 0, i32* %i.addr.12, align 4
  br label %for.cond.12

for.cond.12:
  %364 = load i32, i32* %i.addr.12, align 4
  %365 = icmp slt i32 %364, 3
  br i1 %365, label %for.body.12, label %for.end.12

for.body.12:
  %366 = load i32, i32* %i.addr.12, align 4
  %367 = call i8* @nish_str_from_i32(i32 %366)
  %368 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %367)
  store i8* %368, i8** %scratch.addr.12, align 8
  %369 = load i8*, i8** %scratch.addr.12, align 8
  %370 = bitcast i8* %369 to i64*
  %371 = load i64, i64* %370, align 8
  %372 = trunc i64 %371 to i32
  store i32 %372, i32* %total.addr, align 4
  %373 = load i32, i32* %i.addr.12, align 4
  %374 = icmp eq i32 %373, 1
  br i1 %374, label %cond.true, label %cond.false

cond.true:
  %375 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %376 = call { i1, i8*, i64 } @find(%struct.nish_array* %375, i32 0)
  %377 = extractvalue { i1, i8*, i64 } %376, 0
  %378 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.11, i32 0, i32 0
  store i1 %377, i1* %378, align 1
  %379 = extractvalue { i1, i8*, i64 } %376, 1
  %380 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.11, i32 0, i32 1
  store i8* %379, i8** %380, align 8
  %381 = extractvalue { i1, i8*, i64 } %376, 2
  %382 = trunc i64 %381 to i32
  %383 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.11, i32 0, i32 2
  store i32 %382, i32* %383, align 4
  br label %cond.end

cond.false:
  %384 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %385 = call { i1, i8*, i64 } @fresh(%struct.nish_array* %384, i32 0)
  %386 = extractvalue { i1, i8*, i64 } %385, 0
  %387 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.12, i32 0, i32 0
  store i1 %386, i1* %387, align 1
  %388 = extractvalue { i1, i8*, i64 } %385, 1
  %389 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.12, i32 0, i32 1
  store i8* %388, i8** %389, align 8
  %390 = extractvalue { i1, i8*, i64 } %385, 2
  %391 = trunc i64 %390 to i32
  %392 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.12, i32 0, i32 2
  store i32 %391, i32* %392, align 4
  br label %cond.end

cond.end:
  %393 = phi %struct.nish_result.str.i32* [ %nish_result.str.i32.obj.11, %cond.true ], [ %nish_result.str.i32.obj.12, %cond.false ]
  store %struct.nish_result.str.i32* %393, %struct.nish_result.str.i32** %r.addr.12, align 8
  %394 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.12, align 8
  %395 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %394, i32 0, i32 0
  %396 = load i1, i1* %395, align 1
  %397 = call i1 @llvm.expect.i1(i1 %396, i1 true)
  br i1 %397, label %if.then.12, label %if.end.12

if.then.12:
  %398 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.12, align 8
  %399 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %398, i32 0, i32 1
  %400 = load i8*, i8** %399, align 8
  store i8* %400, i8** %last.addr, align 8
  br label %if.end.12

if.end.12:
  br label %for.inc.12

for.inc.12:
  %401 = load i32, i32* %i.addr.12, align 4
  %402 = add nsw i32 %401, 1
  store i32 %402, i32* %i.addr.12, align 4
  br label %for.cond.12

for.end.12:
  %403 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [13 x i8] }* @.str.23 to i8*), i8* %403)
  store i32 0, i32* %i.addr.13, align 4
  br label %for.cond.13

for.cond.13:
  %404 = load i32, i32* %i.addr.13, align 4
  %405 = icmp slt i32 %404, 3
  br i1 %405, label %for.body.13, label %for.end.13

for.body.13:
  %406 = load i32, i32* %i.addr.13, align 4
  %407 = call i8* @nish_str_from_i32(i32 %406)
  %408 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %407)
  store i8* %408, i8** %scratch.addr.13, align 8
  %409 = load i8*, i8** %scratch.addr.13, align 8
  %410 = bitcast i8* %409 to i64*
  %411 = load i64, i64* %410, align 8
  %412 = trunc i64 %411 to i32
  store i32 %412, i32* %total.addr, align 4
  %413 = load i32, i32* %i.addr.13, align 4
  %414 = icmp eq i32 %413, 2
  br i1 %414, label %cond.true.1, label %cond.false.1

cond.true.1:
  %415 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %416 = call { i1, i8*, i64 } @fresh(%struct.nish_array* %415, i32 0)
  %417 = extractvalue { i1, i8*, i64 } %416, 0
  %418 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.13, i32 0, i32 0
  store i1 %417, i1* %418, align 1
  %419 = extractvalue { i1, i8*, i64 } %416, 1
  %420 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.13, i32 0, i32 1
  store i8* %419, i8** %420, align 8
  %421 = extractvalue { i1, i8*, i64 } %416, 2
  %422 = trunc i64 %421 to i32
  %423 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.13, i32 0, i32 2
  store i32 %422, i32* %423, align 4
  br label %cond.end.1

cond.false.1:
  %424 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %425 = call { i1, i8*, i64 } @find(%struct.nish_array* %424, i32 0)
  %426 = extractvalue { i1, i8*, i64 } %425, 0
  %427 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.14, i32 0, i32 0
  store i1 %426, i1* %427, align 1
  %428 = extractvalue { i1, i8*, i64 } %425, 1
  %429 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.14, i32 0, i32 1
  store i8* %428, i8** %429, align 8
  %430 = extractvalue { i1, i8*, i64 } %425, 2
  %431 = trunc i64 %430 to i32
  %432 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.14, i32 0, i32 2
  store i32 %431, i32* %432, align 4
  br label %cond.end.1

cond.end.1:
  %433 = phi %struct.nish_result.str.i32* [ %nish_result.str.i32.obj.13, %cond.true.1 ], [ %nish_result.str.i32.obj.14, %cond.false.1 ]
  store %struct.nish_result.str.i32* %433, %struct.nish_result.str.i32** %r.addr.13, align 8
  %434 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.13, align 8
  %435 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %434, i32 0, i32 0
  %436 = load i1, i1* %435, align 1
  %437 = call i1 @llvm.expect.i1(i1 %436, i1 true)
  br i1 %437, label %if.then.13, label %if.end.13

if.then.13:
  %438 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.13, align 8
  %439 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %438, i32 0, i32 1
  %440 = load i8*, i8** %439, align 8
  store i8* %440, i8** %last.addr, align 8
  br label %if.end.13

if.end.13:
  br label %for.inc.13

for.inc.13:
  %441 = load i32, i32* %i.addr.13, align 4
  %442 = add nsw i32 %441, 1
  store i32 %442, i32* %i.addr.13, align 4
  br label %for.cond.13

for.end.13:
  %443 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [13 x i8] }* @.str.24 to i8*), i8* %443)
  store i32 0, i32* %i.addr.14, align 4
  br label %for.cond.14

for.cond.14:
  %444 = load i32, i32* %i.addr.14, align 4
  %445 = icmp slt i32 %444, 3
  br i1 %445, label %for.body.14, label %for.end.14

for.body.14:
  %446 = load i32, i32* %i.addr.14, align 4
  %447 = call i8* @nish_str_from_i32(i32 %446)
  %448 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.10 to i8*), i8* %447)
  store i8* %448, i8** %scratch.addr.14, align 8
  %449 = load i8*, i8** %scratch.addr.14, align 8
  %450 = bitcast i8* %449 to i64*
  %451 = load i64, i64* %450, align 8
  %452 = trunc i64 %451 to i32
  store i32 %452, i32* %total.addr, align 4
  %453 = load i32, i32* %i.addr.14, align 4
  %454 = icmp eq i32 %453, 0
  br i1 %454, label %cond.true.2, label %cond.false.2

cond.true.2:
  %455 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %456 = call { i1, i8*, i64 } @find(%struct.nish_array* %455, i32 0)
  %457 = extractvalue { i1, i8*, i64 } %456, 0
  %458 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.15, i32 0, i32 0
  store i1 %457, i1* %458, align 1
  %459 = extractvalue { i1, i8*, i64 } %456, 1
  %460 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.15, i32 0, i32 1
  store i8* %459, i8** %460, align 8
  %461 = extractvalue { i1, i8*, i64 } %456, 2
  %462 = trunc i64 %461 to i32
  %463 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.15, i32 0, i32 2
  store i32 %462, i32* %463, align 4
  br label %cond.end.2

cond.false.2:
  %464 = load i32, i32* %i.addr.14, align 4
  %465 = call i8* @nish_str_from_i32(i32 %464)
  %466 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.25 to i8*), i8* %465)
  %467 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.16, i32 0, i32 0
  store i1 true, i1* %467, align 1
  %468 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.16, i32 0, i32 1
  store i8* %466, i8** %468, align 8
  br label %cond.end.2

cond.end.2:
  %469 = phi %struct.nish_result.str.i32* [ %nish_result.str.i32.obj.15, %cond.true.2 ], [ %nish_result.str.i32.obj.16, %cond.false.2 ]
  store %struct.nish_result.str.i32* %469, %struct.nish_result.str.i32** %r.addr.14, align 8
  %470 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.14, align 8
  %471 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %470, i32 0, i32 0
  %472 = load i1, i1* %471, align 1
  %473 = call i1 @llvm.expect.i1(i1 %472, i1 true)
  br i1 %473, label %if.then.14, label %if.end.14

if.then.14:
  %474 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.14, align 8
  %475 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %474, i32 0, i32 1
  %476 = load i8*, i8** %475, align 8
  store i8* %476, i8** %last.addr, align 8
  br label %if.end.14

if.end.14:
  br label %for.inc.14

for.inc.14:
  %477 = load i32, i32* %i.addr.14, align 4
  %478 = add nsw i32 %477, 1
  store i32 %478, i32* %i.addr.14, align 4
  br label %for.cond.14

for.end.14:
  %479 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [12 x i8] }* @.str.26 to i8*), i8* %479)
  %480 = load i32, i32* %total.addr, align 4
  %481 = call i8* @nish_str_from_i32(i32 %480)
  call void @nish_print(i8* %481)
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
