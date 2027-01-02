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

define internal { i1, i8*, i64 } @findIn(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i) #0 {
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
  %6 = zext i32 1 to i64
  %7 = insertvalue { i1, i8*, i64 } { i1 false, i8* undef, i64 undef }, i64 %6, 2
  ret { i1, i8*, i64 } %7

if.end:
  %8 = sext i32 %i to i64
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %names, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %11 = bitcast i8* %10 to i8**
  %12 = getelementptr inbounds i8*, i8** %11, i64 %8
  %13 = load i8*, i8** %12, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  store i8* %13, i8** %name.addr, align 8
  %14 = load i8*, i8** %name.addr, align 8
  %15 = insertvalue { i1, i8*, i64 } { i1 true, i8* undef, i64 undef }, i8* %14, 1
  ret { i1, i8*, i64 } %15
}

define internal { i1, i8*, i64 } @forward(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i) #0 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %0 = call { i1, i8*, i64 } @find(%struct.nish_array* %names, i32 %i)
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

define internal { i1, i8*, i64 } @unpack(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i) #0 {
entry:
  %r.addr = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.1 = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.2 = alloca %struct.nish_result.str.i32, align 8
  %0 = call { i1, i8*, i64 } @find(%struct.nish_array* %names, i32 %i)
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

define internal { i1, i8*, i64 } @pass(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i) #0 {
entry:
  %name.addr = alloca i8*, align 8
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %0 = call { i1, i8*, i64 } @find(%struct.nish_array* %names, i32 %i)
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

define internal { i1, i8*, i64 } @again(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i, i32 noundef %d) #1 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.1 = alloca %struct.nish_result.str.i32, align 8
  %0 = icmp sgt i32 %d, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = sub nsw i32 %d, 1
  %2 = call { i1, i8*, i64 } @again(%struct.nish_array* %names, i32 %i, i32 %1)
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
  %10 = call { i1, i8*, i64 } @find(%struct.nish_array* %names, i32 %i)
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

define internal { i1, i64, i8* } @refusal(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i) #0 {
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
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %names, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %10 = bitcast i8* %9 to i8**
  %11 = getelementptr inbounds i8*, i8** %10, i64 0
  %12 = load i8*, i8** %11, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %13 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 false, i1* %13, align 1
  %14 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  store i8* %12, i8** %14, align 8
  br label %cond.end

cond.end:
  %15 = phi %struct.nish_result.i32.str* [ %nish_result.i32.str.obj, %cond.true ], [ %nish_result.i32.str.obj.1, %cond.false ]
  %16 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %15, i32 0, i32 0
  %17 = load i1, i1* %16, align 1
  %18 = insertvalue { i1, i64, i8* } undef, i1 %17, 0
  %19 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %15, i32 0, i32 2
  %20 = load i8*, i8** %19, align 8
  %21 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %15, i32 0, i32 1
  %22 = load i32, i32* %21, align 4
  %23 = zext i32 %22 to i64
  %24 = insertvalue { i1, i64, i8* } %18, i64 %23, 1
  %25 = insertvalue { i1, i64, i8* } %24, i8* %20, 2
  ret { i1, i64, i8* } %25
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
  %r.addr.7 = alloca %struct.nish_result.i32.str*, align 8
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %i.addr.8 = alloca i32, align 4
  %scratch.addr.8 = alloca i8*, align 8
  %r.addr.8 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.7 = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.8 = alloca %struct.nish_result.str.i32, align 8
  %i.addr.9 = alloca i32, align 4
  %scratch.addr.9 = alloca i8*, align 8
  %r.addr.9 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.9 = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.10 = alloca %struct.nish_result.str.i32, align 8
  %i.addr.10 = alloca i32, align 4
  %scratch.addr.10 = alloca i8*, align 8
  %r.addr.10 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.11 = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.12 = alloca %struct.nish_result.str.i32, align 8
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
  %27 = call { i1, i8*, i64 } @find(%struct.nish_array* %26, i32 0)
  %28 = extractvalue { i1, i8*, i64 } %27, 0
  %29 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %28, i1* %29, align 1
  %30 = extractvalue { i1, i8*, i64 } %27, 1
  %31 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %30, i8** %31, align 8
  %32 = extractvalue { i1, i8*, i64 } %27, 2
  %33 = trunc i64 %32 to i32
  %34 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %33, i32* %34, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj, %struct.nish_result.str.i32** %r.addr, align 8
  %35 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %36 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %35, i32 0, i32 0
  %37 = load i1, i1* %36, align 1
  %38 = call i1 @llvm.expect.i1(i1 %37, i1 true)
  br i1 %38, label %if.then, label %if.end

if.then:
  %39 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %40 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %39, i32 0, i32 1
  %41 = load i8*, i8** %40, align 8
  store i8* %41, i8** %last.addr, align 8
  br label %if.end

if.end:
  %42 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %43 = load i8*, i8** %42, align 8
  %44 = icmp eq i8* %43, %16
  br i1 %44, label %pass.rewind, label %pass.free

pass.rewind:
  %45 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %18, i64* %45, align 8
  br label %pass.done

pass.free:
  %46 = ptrtoint i8* %16 to i64
  %47 = add i64 %46, %18
  call void @nish_arena_release(i64 %47)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %48 = load i32, i32* %i.addr, align 4
  %49 = add nsw i32 %48, 1
  store i32 %49, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %50 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* %50)
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %51 = load i32, i32* %i.addr.1, align 4
  %52 = icmp slt i32 %51, 3
  br i1 %52, label %for.body.1, label %for.end.1

for.body.1:
  %53 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %54 = load i8*, i8** %53, align 8
  %55 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %56 = load i64, i64* %55, align 8
  %57 = load i32, i32* %i.addr.1, align 4
  %58 = call i8* @nish_str_from_i32(i32 %57)
  %59 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %58)
  store i8* %59, i8** %scratch.addr.1, align 8
  %60 = load i8*, i8** %scratch.addr.1, align 8
  %61 = bitcast i8* %60 to i64*
  %62 = load i64, i64* %61, align 8
  %63 = trunc i64 %62 to i32
  store i32 %63, i32* %total.addr, align 4
  %64 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %65 = call { i1, i8*, i64 } @findIn(%struct.nish_array* %64, i32 0)
  %66 = extractvalue { i1, i8*, i64 } %65, 0
  %67 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 0
  store i1 %66, i1* %67, align 1
  %68 = extractvalue { i1, i8*, i64 } %65, 1
  %69 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 1
  store i8* %68, i8** %69, align 8
  %70 = extractvalue { i1, i8*, i64 } %65, 2
  %71 = trunc i64 %70 to i32
  %72 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 2
  store i32 %71, i32* %72, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, %struct.nish_result.str.i32** %r.addr.1, align 8
  %73 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.1, align 8
  %74 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %73, i32 0, i32 0
  %75 = load i1, i1* %74, align 1
  %76 = call i1 @llvm.expect.i1(i1 %75, i1 true)
  br i1 %76, label %if.then.1, label %if.end.1

if.then.1:
  %77 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.1, align 8
  %78 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %77, i32 0, i32 1
  %79 = load i8*, i8** %78, align 8
  store i8* %79, i8** %last.addr, align 8
  br label %if.end.1

if.end.1:
  %80 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %81 = load i8*, i8** %80, align 8
  %82 = icmp eq i8* %81, %54
  br i1 %82, label %pass.rewind.1, label %pass.free.1

pass.rewind.1:
  %83 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %56, i64* %83, align 8
  br label %pass.done.1

pass.free.1:
  %84 = ptrtoint i8* %54 to i64
  %85 = add i64 %84, %56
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
  %88 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*), i8* %88)
  store i32 0, i32* %i.addr.2, align 4
  br label %for.cond.2

for.cond.2:
  %89 = load i32, i32* %i.addr.2, align 4
  %90 = icmp slt i32 %89, 3
  br i1 %90, label %for.body.2, label %for.end.2

for.body.2:
  %91 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %92 = load i8*, i8** %91, align 8
  %93 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %94 = load i64, i64* %93, align 8
  %95 = load i32, i32* %i.addr.2, align 4
  %96 = call i8* @nish_str_from_i32(i32 %95)
  %97 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %96)
  store i8* %97, i8** %scratch.addr.2, align 8
  %98 = load i8*, i8** %scratch.addr.2, align 8
  %99 = bitcast i8* %98 to i64*
  %100 = load i64, i64* %99, align 8
  %101 = trunc i64 %100 to i32
  store i32 %101, i32* %total.addr, align 4
  %102 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %103 = call { i1, i8*, i64 } @forward(%struct.nish_array* %102, i32 0)
  %104 = extractvalue { i1, i8*, i64 } %103, 0
  %105 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, i32 0, i32 0
  store i1 %104, i1* %105, align 1
  %106 = extractvalue { i1, i8*, i64 } %103, 1
  %107 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, i32 0, i32 1
  store i8* %106, i8** %107, align 8
  %108 = extractvalue { i1, i8*, i64 } %103, 2
  %109 = trunc i64 %108 to i32
  %110 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, i32 0, i32 2
  store i32 %109, i32* %110, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, %struct.nish_result.str.i32** %r.addr.2, align 8
  %111 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.2, align 8
  %112 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %111, i32 0, i32 0
  %113 = load i1, i1* %112, align 1
  %114 = call i1 @llvm.expect.i1(i1 %113, i1 true)
  br i1 %114, label %if.then.2, label %if.end.2

if.then.2:
  %115 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.2, align 8
  %116 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %115, i32 0, i32 1
  %117 = load i8*, i8** %116, align 8
  store i8* %117, i8** %last.addr, align 8
  br label %if.end.2

if.end.2:
  %118 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %119 = load i8*, i8** %118, align 8
  %120 = icmp eq i8* %119, %92
  br i1 %120, label %pass.rewind.2, label %pass.free.2

pass.rewind.2:
  %121 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %94, i64* %121, align 8
  br label %pass.done.2

pass.free.2:
  %122 = ptrtoint i8* %92 to i64
  %123 = add i64 %122, %94
  call void @nish_arena_release(i64 %123)
  br label %pass.done.2

pass.done.2:
  br label %for.inc.2

for.inc.2:
  %124 = load i32, i32* %i.addr.2, align 4
  %125 = add nsw i32 %124, 1
  store i32 %125, i32* %i.addr.2, align 4
  br label %for.cond.2

for.end.2:
  %126 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [8 x i8] }* @.str.8 to i8*), i8* %126)
  store i32 0, i32* %i.addr.3, align 4
  br label %for.cond.3

for.cond.3:
  %127 = load i32, i32* %i.addr.3, align 4
  %128 = icmp slt i32 %127, 3
  br i1 %128, label %for.body.3, label %for.end.3

for.body.3:
  %129 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %130 = load i8*, i8** %129, align 8
  %131 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %132 = load i64, i64* %131, align 8
  %133 = load i32, i32* %i.addr.3, align 4
  %134 = call i8* @nish_str_from_i32(i32 %133)
  %135 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %134)
  store i8* %135, i8** %scratch.addr.3, align 8
  %136 = load i8*, i8** %scratch.addr.3, align 8
  %137 = bitcast i8* %136 to i64*
  %138 = load i64, i64* %137, align 8
  %139 = trunc i64 %138 to i32
  store i32 %139, i32* %total.addr, align 4
  %140 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %141 = call { i1, i8*, i64 } @unpack(%struct.nish_array* %140, i32 0)
  %142 = extractvalue { i1, i8*, i64 } %141, 0
  %143 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.3, i32 0, i32 0
  store i1 %142, i1* %143, align 1
  %144 = extractvalue { i1, i8*, i64 } %141, 1
  %145 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.3, i32 0, i32 1
  store i8* %144, i8** %145, align 8
  %146 = extractvalue { i1, i8*, i64 } %141, 2
  %147 = trunc i64 %146 to i32
  %148 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.3, i32 0, i32 2
  store i32 %147, i32* %148, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.3, %struct.nish_result.str.i32** %r.addr.3, align 8
  %149 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.3, align 8
  %150 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %149, i32 0, i32 0
  %151 = load i1, i1* %150, align 1
  %152 = call i1 @llvm.expect.i1(i1 %151, i1 true)
  br i1 %152, label %if.then.3, label %if.end.3

if.then.3:
  %153 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.3, align 8
  %154 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %153, i32 0, i32 1
  %155 = load i8*, i8** %154, align 8
  store i8* %155, i8** %last.addr, align 8
  br label %if.end.3

if.end.3:
  %156 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %157 = load i8*, i8** %156, align 8
  %158 = icmp eq i8* %157, %130
  br i1 %158, label %pass.rewind.3, label %pass.free.3

pass.rewind.3:
  %159 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %132, i64* %159, align 8
  br label %pass.done.3

pass.free.3:
  %160 = ptrtoint i8* %130 to i64
  %161 = add i64 %160, %132
  call void @nish_arena_release(i64 %161)
  br label %pass.done.3

pass.done.3:
  br label %for.inc.3

for.inc.3:
  %162 = load i32, i32* %i.addr.3, align 4
  %163 = add nsw i32 %162, 1
  store i32 %163, i32* %i.addr.3, align 4
  br label %for.cond.3

for.end.3:
  %164 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.9 to i8*), i8* %164)
  store i32 0, i32* %i.addr.4, align 4
  br label %for.cond.4

for.cond.4:
  %165 = load i32, i32* %i.addr.4, align 4
  %166 = icmp slt i32 %165, 3
  br i1 %166, label %for.body.4, label %for.end.4

for.body.4:
  %167 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %168 = load i8*, i8** %167, align 8
  %169 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %170 = load i64, i64* %169, align 8
  %171 = load i32, i32* %i.addr.4, align 4
  %172 = call i8* @nish_str_from_i32(i32 %171)
  %173 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %172)
  store i8* %173, i8** %scratch.addr.4, align 8
  %174 = load i8*, i8** %scratch.addr.4, align 8
  %175 = bitcast i8* %174 to i64*
  %176 = load i64, i64* %175, align 8
  %177 = trunc i64 %176 to i32
  store i32 %177, i32* %total.addr, align 4
  %178 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %179 = call { i1, i8*, i64 } @pass(%struct.nish_array* %178, i32 0)
  %180 = extractvalue { i1, i8*, i64 } %179, 0
  %181 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.4, i32 0, i32 0
  store i1 %180, i1* %181, align 1
  %182 = extractvalue { i1, i8*, i64 } %179, 1
  %183 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.4, i32 0, i32 1
  store i8* %182, i8** %183, align 8
  %184 = extractvalue { i1, i8*, i64 } %179, 2
  %185 = trunc i64 %184 to i32
  %186 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.4, i32 0, i32 2
  store i32 %185, i32* %186, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.4, %struct.nish_result.str.i32** %r.addr.4, align 8
  %187 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.4, align 8
  %188 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %187, i32 0, i32 0
  %189 = load i1, i1* %188, align 1
  %190 = call i1 @llvm.expect.i1(i1 %189, i1 true)
  br i1 %190, label %if.then.4, label %if.end.4

if.then.4:
  %191 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.4, align 8
  %192 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %191, i32 0, i32 1
  %193 = load i8*, i8** %192, align 8
  store i8* %193, i8** %last.addr, align 8
  br label %if.end.4

if.end.4:
  %194 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %195 = load i8*, i8** %194, align 8
  %196 = icmp eq i8* %195, %168
  br i1 %196, label %pass.rewind.4, label %pass.free.4

pass.rewind.4:
  %197 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %170, i64* %197, align 8
  br label %pass.done.4

pass.free.4:
  %198 = ptrtoint i8* %168 to i64
  %199 = add i64 %198, %170
  call void @nish_arena_release(i64 %199)
  br label %pass.done.4

pass.done.4:
  br label %for.inc.4

for.inc.4:
  %200 = load i32, i32* %i.addr.4, align 4
  %201 = add nsw i32 %200, 1
  store i32 %201, i32* %i.addr.4, align 4
  br label %for.cond.4

for.end.4:
  %202 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), i8* %202)
  store i32 0, i32* %i.addr.5, align 4
  br label %for.cond.5

for.cond.5:
  %203 = load i32, i32* %i.addr.5, align 4
  %204 = icmp slt i32 %203, 3
  br i1 %204, label %for.body.5, label %for.end.5

for.body.5:
  %205 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %206 = load i8*, i8** %205, align 8
  %207 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %208 = load i64, i64* %207, align 8
  %209 = load i32, i32* %i.addr.5, align 4
  %210 = call i8* @nish_str_from_i32(i32 %209)
  %211 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %210)
  store i8* %211, i8** %scratch.addr.5, align 8
  %212 = load i8*, i8** %scratch.addr.5, align 8
  %213 = bitcast i8* %212 to i64*
  %214 = load i64, i64* %213, align 8
  %215 = trunc i64 %214 to i32
  store i32 %215, i32* %total.addr, align 4
  %216 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %217 = call { i1, i8*, i64 } @again(%struct.nish_array* %216, i32 0, i32 2)
  %218 = extractvalue { i1, i8*, i64 } %217, 0
  %219 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.5, i32 0, i32 0
  store i1 %218, i1* %219, align 1
  %220 = extractvalue { i1, i8*, i64 } %217, 1
  %221 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.5, i32 0, i32 1
  store i8* %220, i8** %221, align 8
  %222 = extractvalue { i1, i8*, i64 } %217, 2
  %223 = trunc i64 %222 to i32
  %224 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.5, i32 0, i32 2
  store i32 %223, i32* %224, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.5, %struct.nish_result.str.i32** %r.addr.5, align 8
  %225 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.5, align 8
  %226 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %225, i32 0, i32 0
  %227 = load i1, i1* %226, align 1
  %228 = call i1 @llvm.expect.i1(i1 %227, i1 true)
  br i1 %228, label %if.then.5, label %if.end.5

if.then.5:
  %229 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.5, align 8
  %230 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %229, i32 0, i32 1
  %231 = load i8*, i8** %230, align 8
  store i8* %231, i8** %last.addr, align 8
  br label %if.end.5

if.end.5:
  %232 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %233 = load i8*, i8** %232, align 8
  %234 = icmp eq i8* %233, %206
  br i1 %234, label %pass.rewind.5, label %pass.free.5

pass.rewind.5:
  %235 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %208, i64* %235, align 8
  br label %pass.done.5

pass.free.5:
  %236 = ptrtoint i8* %206 to i64
  %237 = add i64 %236, %208
  call void @nish_arena_release(i64 %237)
  br label %pass.done.5

pass.done.5:
  br label %for.inc.5

for.inc.5:
  %238 = load i32, i32* %i.addr.5, align 4
  %239 = add nsw i32 %238, 1
  store i32 %239, i32* %i.addr.5, align 4
  br label %for.cond.5

for.end.5:
  %240 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [6 x i8] }* @.str.11 to i8*), i8* %240)
  store i32 0, i32* %i.addr.6, align 4
  br label %for.cond.6

for.cond.6:
  %241 = load i32, i32* %i.addr.6, align 4
  %242 = icmp slt i32 %241, 3
  br i1 %242, label %for.body.6, label %for.end.6

for.body.6:
  %243 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %244 = load i8*, i8** %243, align 8
  %245 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %246 = load i64, i64* %245, align 8
  %247 = load i32, i32* %i.addr.6, align 4
  %248 = call i8* @nish_str_from_i32(i32 %247)
  %249 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %248)
  store i8* %249, i8** %scratch.addr.6, align 8
  %250 = load i8*, i8** %scratch.addr.6, align 8
  %251 = bitcast i8* %250 to i64*
  %252 = load i64, i64* %251, align 8
  %253 = trunc i64 %252 to i32
  store i32 %253, i32* %total.addr, align 4
  %254 = load %struct.Book*, %struct.Book** %book.addr, align 8
  %255 = call { i1, i8*, i64 } @Book.at(%struct.Book* %254, i32 0)
  %256 = extractvalue { i1, i8*, i64 } %255, 0
  %257 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.6, i32 0, i32 0
  store i1 %256, i1* %257, align 1
  %258 = extractvalue { i1, i8*, i64 } %255, 1
  %259 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.6, i32 0, i32 1
  store i8* %258, i8** %259, align 8
  %260 = extractvalue { i1, i8*, i64 } %255, 2
  %261 = trunc i64 %260 to i32
  %262 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.6, i32 0, i32 2
  store i32 %261, i32* %262, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.6, %struct.nish_result.str.i32** %r.addr.6, align 8
  %263 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.6, align 8
  %264 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %263, i32 0, i32 0
  %265 = load i1, i1* %264, align 1
  %266 = call i1 @llvm.expect.i1(i1 %265, i1 true)
  br i1 %266, label %if.then.6, label %if.end.6

if.then.6:
  %267 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.6, align 8
  %268 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %267, i32 0, i32 1
  %269 = load i8*, i8** %268, align 8
  store i8* %269, i8** %last.addr, align 8
  br label %if.end.6

if.end.6:
  %270 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %271 = load i8*, i8** %270, align 8
  %272 = icmp eq i8* %271, %244
  br i1 %272, label %pass.rewind.6, label %pass.free.6

pass.rewind.6:
  %273 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %246, i64* %273, align 8
  br label %pass.done.6

pass.free.6:
  %274 = ptrtoint i8* %244 to i64
  %275 = add i64 %274, %246
  call void @nish_arena_release(i64 %275)
  br label %pass.done.6

pass.done.6:
  br label %for.inc.6

for.inc.6:
  %276 = load i32, i32* %i.addr.6, align 4
  %277 = add nsw i32 %276, 1
  store i32 %277, i32* %i.addr.6, align 4
  br label %for.cond.6

for.end.6:
  %278 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.12 to i8*), i8* %278)
  store i32 0, i32* %i.addr.7, align 4
  br label %for.cond.7

for.cond.7:
  %279 = load i32, i32* %i.addr.7, align 4
  %280 = icmp slt i32 %279, 3
  br i1 %280, label %for.body.7, label %for.end.7

for.body.7:
  %281 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %282 = load i8*, i8** %281, align 8
  %283 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %284 = load i64, i64* %283, align 8
  %285 = load i32, i32* %i.addr.7, align 4
  %286 = call i8* @nish_str_from_i32(i32 %285)
  %287 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %286)
  store i8* %287, i8** %scratch.addr.7, align 8
  %288 = load i8*, i8** %scratch.addr.7, align 8
  %289 = bitcast i8* %288 to i64*
  %290 = load i64, i64* %289, align 8
  %291 = trunc i64 %290 to i32
  store i32 %291, i32* %total.addr, align 4
  %292 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %293 = call { i1, i64, i8* } @refusal(%struct.nish_array* %292, i32 0)
  %294 = extractvalue { i1, i64, i8* } %293, 0
  %295 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %294, i1* %295, align 1
  %296 = extractvalue { i1, i64, i8* } %293, 1
  %297 = trunc i64 %296 to i32
  %298 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %297, i32* %298, align 4
  %299 = extractvalue { i1, i64, i8* } %293, 2
  %300 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %299, i8** %300, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj, %struct.nish_result.i32.str** %r.addr.7, align 8
  %301 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr.7, align 8
  %302 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %301, i32 0, i32 0
  %303 = load i1, i1* %302, align 1
  %304 = xor i1 %303, true
  %305 = call i1 @llvm.expect.i1(i1 %304, i1 false)
  br i1 %305, label %if.then.7, label %if.end.7

if.then.7:
  %306 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr.7, align 8
  %307 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %306, i32 0, i32 2
  %308 = load i8*, i8** %307, align 8
  store i8* %308, i8** %last.addr, align 8
  br label %if.end.7

if.end.7:
  %309 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %310 = load i8*, i8** %309, align 8
  %311 = icmp eq i8* %310, %282
  br i1 %311, label %pass.rewind.7, label %pass.free.7

pass.rewind.7:
  %312 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %284, i64* %312, align 8
  br label %pass.done.7

pass.free.7:
  %313 = ptrtoint i8* %282 to i64
  %314 = add i64 %313, %284
  call void @nish_arena_release(i64 %314)
  br label %pass.done.7

pass.done.7:
  br label %for.inc.7

for.inc.7:
  %315 = load i32, i32* %i.addr.7, align 4
  %316 = add nsw i32 %315, 1
  store i32 %316, i32* %i.addr.7, align 4
  br label %for.cond.7

for.end.7:
  %317 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [8 x i8] }* @.str.13 to i8*), i8* %317)
  store i32 0, i32* %i.addr.8, align 4
  br label %for.cond.8

for.cond.8:
  %318 = load i32, i32* %i.addr.8, align 4
  %319 = icmp slt i32 %318, 3
  br i1 %319, label %for.body.8, label %for.end.8

for.body.8:
  %320 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %321 = load i8*, i8** %320, align 8
  %322 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %323 = load i64, i64* %322, align 8
  %324 = load i32, i32* %i.addr.8, align 4
  %325 = call i8* @nish_str_from_i32(i32 %324)
  %326 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %325)
  store i8* %326, i8** %scratch.addr.8, align 8
  %327 = load i8*, i8** %scratch.addr.8, align 8
  %328 = bitcast i8* %327 to i64*
  %329 = load i64, i64* %328, align 8
  %330 = trunc i64 %329 to i32
  store i32 %330, i32* %total.addr, align 4
  %331 = load i32, i32* %i.addr.8, align 4
  %332 = icmp eq i32 %331, 1
  br i1 %332, label %cond.true, label %cond.false

cond.true:
  %333 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %334 = call { i1, i8*, i64 } @find(%struct.nish_array* %333, i32 0)
  %335 = extractvalue { i1, i8*, i64 } %334, 0
  %336 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.7, i32 0, i32 0
  store i1 %335, i1* %336, align 1
  %337 = extractvalue { i1, i8*, i64 } %334, 1
  %338 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.7, i32 0, i32 1
  store i8* %337, i8** %338, align 8
  %339 = extractvalue { i1, i8*, i64 } %334, 2
  %340 = trunc i64 %339 to i32
  %341 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.7, i32 0, i32 2
  store i32 %340, i32* %341, align 4
  br label %cond.end

cond.false:
  %342 = load %struct.Book*, %struct.Book** %book.addr, align 8
  %343 = call { i1, i8*, i64 } @Book.at(%struct.Book* %342, i32 1)
  %344 = extractvalue { i1, i8*, i64 } %343, 0
  %345 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.8, i32 0, i32 0
  store i1 %344, i1* %345, align 1
  %346 = extractvalue { i1, i8*, i64 } %343, 1
  %347 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.8, i32 0, i32 1
  store i8* %346, i8** %347, align 8
  %348 = extractvalue { i1, i8*, i64 } %343, 2
  %349 = trunc i64 %348 to i32
  %350 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.8, i32 0, i32 2
  store i32 %349, i32* %350, align 4
  br label %cond.end

cond.end:
  %351 = phi %struct.nish_result.str.i32* [ %nish_result.str.i32.obj.7, %cond.true ], [ %nish_result.str.i32.obj.8, %cond.false ]
  store %struct.nish_result.str.i32* %351, %struct.nish_result.str.i32** %r.addr.8, align 8
  %352 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.8, align 8
  %353 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %352, i32 0, i32 0
  %354 = load i1, i1* %353, align 1
  %355 = call i1 @llvm.expect.i1(i1 %354, i1 true)
  br i1 %355, label %if.then.8, label %if.end.8

if.then.8:
  %356 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.8, align 8
  %357 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %356, i32 0, i32 1
  %358 = load i8*, i8** %357, align 8
  store i8* %358, i8** %last.addr, align 8
  br label %if.end.8

if.end.8:
  %359 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %360 = load i8*, i8** %359, align 8
  %361 = icmp eq i8* %360, %321
  br i1 %361, label %pass.rewind.8, label %pass.free.8

pass.rewind.8:
  %362 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %323, i64* %362, align 8
  br label %pass.done.8

pass.free.8:
  %363 = ptrtoint i8* %321 to i64
  %364 = add i64 %363, %323
  call void @nish_arena_release(i64 %364)
  br label %pass.done.8

pass.done.8:
  br label %for.inc.8

for.inc.8:
  %365 = load i32, i32* %i.addr.8, align 4
  %366 = add nsw i32 %365, 1
  store i32 %366, i32* %i.addr.8, align 4
  br label %for.cond.8

for.end.8:
  %367 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*), i8* %367)
  store i32 0, i32* %i.addr.9, align 4
  br label %for.cond.9

for.cond.9:
  %368 = load i32, i32* %i.addr.9, align 4
  %369 = icmp slt i32 %368, 3
  br i1 %369, label %for.body.9, label %for.end.9

for.body.9:
  %370 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %371 = load i8*, i8** %370, align 8
  %372 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %373 = load i64, i64* %372, align 8
  %374 = load i32, i32* %i.addr.9, align 4
  %375 = call i8* @nish_str_from_i32(i32 %374)
  %376 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %375)
  store i8* %376, i8** %scratch.addr.9, align 8
  %377 = load i8*, i8** %scratch.addr.9, align 8
  %378 = bitcast i8* %377 to i64*
  %379 = load i64, i64* %378, align 8
  %380 = trunc i64 %379 to i32
  store i32 %380, i32* %total.addr, align 4
  %381 = load i32, i32* %i.addr.9, align 4
  %382 = icmp ne i32 %381, 1
  br i1 %382, label %cond.true.1, label %cond.false.1

cond.true.1:
  %383 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %384 = call { i1, i8*, i64 } @find(%struct.nish_array* %383, i32 0)
  %385 = extractvalue { i1, i8*, i64 } %384, 0
  %386 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.9, i32 0, i32 0
  store i1 %385, i1* %386, align 1
  %387 = extractvalue { i1, i8*, i64 } %384, 1
  %388 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.9, i32 0, i32 1
  store i8* %387, i8** %388, align 8
  %389 = extractvalue { i1, i8*, i64 } %384, 2
  %390 = trunc i64 %389 to i32
  %391 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.9, i32 0, i32 2
  store i32 %390, i32* %391, align 4
  br label %cond.end.1

cond.false.1:
  %392 = load i32, i32* %i.addr.9, align 4
  %393 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.10, i32 0, i32 0
  store i1 false, i1* %393, align 1
  %394 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.10, i32 0, i32 2
  store i32 %392, i32* %394, align 4
  br label %cond.end.1

cond.end.1:
  %395 = phi %struct.nish_result.str.i32* [ %nish_result.str.i32.obj.9, %cond.true.1 ], [ %nish_result.str.i32.obj.10, %cond.false.1 ]
  store %struct.nish_result.str.i32* %395, %struct.nish_result.str.i32** %r.addr.9, align 8
  %396 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.9, align 8
  %397 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %396, i32 0, i32 0
  %398 = load i1, i1* %397, align 1
  %399 = call i1 @llvm.expect.i1(i1 %398, i1 true)
  br i1 %399, label %if.then.9, label %if.end.9

if.then.9:
  %400 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.9, align 8
  %401 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %400, i32 0, i32 1
  %402 = load i8*, i8** %401, align 8
  store i8* %402, i8** %last.addr, align 8
  br label %if.end.9

if.end.9:
  %403 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %404 = load i8*, i8** %403, align 8
  %405 = icmp eq i8* %404, %371
  br i1 %405, label %pass.rewind.9, label %pass.free.9

pass.rewind.9:
  %406 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %373, i64* %406, align 8
  br label %pass.done.9

pass.free.9:
  %407 = ptrtoint i8* %371 to i64
  %408 = add i64 %407, %373
  call void @nish_arena_release(i64 %408)
  br label %pass.done.9

pass.done.9:
  br label %for.inc.9

for.inc.9:
  %409 = load i32, i32* %i.addr.9, align 4
  %410 = add nsw i32 %409, 1
  store i32 %410, i32* %i.addr.9, align 4
  br label %for.cond.9

for.end.9:
  %411 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.15 to i8*), i8* %411)
  store i32 0, i32* %i.addr.10, align 4
  %412 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %413 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %412, i64 0, i32 0
  %414 = load i64, i64* %413, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %415 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %412, i64 0, i32 2
  %416 = load i8*, i8** %415, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  br label %for.cond.10

for.cond.10:
  %417 = load i32, i32* %i.addr.10, align 4
  %418 = icmp slt i32 %417, 3
  br i1 %418, label %for.body.10, label %for.end.10

for.body.10:
  %419 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %420 = load i8*, i8** %419, align 8
  %421 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %422 = load i64, i64* %421, align 8
  %423 = load i32, i32* %i.addr.10, align 4
  %424 = call i8* @nish_str_from_i32(i32 %423)
  %425 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %424)
  store i8* %425, i8** %scratch.addr.10, align 8
  %426 = load i8*, i8** %scratch.addr.10, align 8
  %427 = bitcast i8* %426 to i64*
  %428 = load i64, i64* %427, align 8
  %429 = trunc i64 %428 to i32
  store i32 %429, i32* %total.addr, align 4
  %430 = load i32, i32* %i.addr.10, align 4
  %431 = icmp eq i32 %430, 1
  br i1 %431, label %cond.true.2, label %cond.false.2

cond.true.2:
  %432 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %433 = call { i1, i8*, i64 } @find(%struct.nish_array* %432, i32 0)
  %434 = extractvalue { i1, i8*, i64 } %433, 0
  %435 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.11, i32 0, i32 0
  store i1 %434, i1* %435, align 1
  %436 = extractvalue { i1, i8*, i64 } %433, 1
  %437 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.11, i32 0, i32 1
  store i8* %436, i8** %437, align 8
  %438 = extractvalue { i1, i8*, i64 } %433, 2
  %439 = trunc i64 %438 to i32
  %440 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.11, i32 0, i32 2
  store i32 %439, i32* %440, align 4
  br label %cond.end.2

cond.false.2:
  %441 = icmp ult i64 1, %414
  br i1 %441, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 1, i64 %414)
  unreachable

bounds.ok:
  %442 = bitcast i8* %416 to i8**
  %443 = getelementptr inbounds i8*, i8** %442, i64 1
  %444 = load i8*, i8** %443, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %445 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.12, i32 0, i32 0
  store i1 true, i1* %445, align 1
  %446 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.12, i32 0, i32 1
  store i8* %444, i8** %446, align 8
  br label %cond.end.2

cond.end.2:
  %447 = phi %struct.nish_result.str.i32* [ %nish_result.str.i32.obj.11, %cond.true.2 ], [ %nish_result.str.i32.obj.12, %bounds.ok ]
  store %struct.nish_result.str.i32* %447, %struct.nish_result.str.i32** %r.addr.10, align 8
  %448 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.10, align 8
  %449 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %448, i32 0, i32 0
  %450 = load i1, i1* %449, align 1
  %451 = call i1 @llvm.expect.i1(i1 %450, i1 true)
  br i1 %451, label %if.then.10, label %if.end.10

if.then.10:
  %452 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.10, align 8
  %453 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %452, i32 0, i32 1
  %454 = load i8*, i8** %453, align 8
  store i8* %454, i8** %last.addr, align 8
  br label %if.end.10

if.end.10:
  %455 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %456 = load i8*, i8** %455, align 8
  %457 = icmp eq i8* %456, %420
  br i1 %457, label %pass.rewind.10, label %pass.free.10

pass.rewind.10:
  %458 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %422, i64* %458, align 8
  br label %pass.done.10

pass.free.10:
  %459 = ptrtoint i8* %420 to i64
  %460 = add i64 %459, %422
  call void @nish_arena_release(i64 %460)
  br label %pass.done.10

pass.done.10:
  br label %for.inc.10

for.inc.10:
  %461 = load i32, i32* %i.addr.10, align 4
  %462 = add nsw i32 %461, 1
  store i32 %462, i32* %i.addr.10, align 4
  br label %for.cond.10

for.end.10:
  %463 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [6 x i8] }* @.str.16 to i8*), i8* %463)
  %464 = load i32, i32* %total.addr, align 4
  %465 = call i8* @nish_str_from_i32(i32 %464)
  call void @nish_print(i8* %465)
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
