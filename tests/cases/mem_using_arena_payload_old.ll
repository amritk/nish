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
  %a.addr = alloca i64, align 8
  %scratch.addr = alloca i8*, align 8
  %r.addr = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %i.addr.1 = alloca i32, align 4
  %a.addr.1 = alloca i64, align 8
  %scratch.addr.1 = alloca i8*, align 8
  %r.addr.1 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.1 = alloca %struct.nish_result.str.i32, align 8
  %i.addr.2 = alloca i32, align 4
  %a.addr.2 = alloca i64, align 8
  %scratch.addr.2 = alloca i8*, align 8
  %r.addr.2 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.2 = alloca %struct.nish_result.str.i32, align 8
  %i.addr.3 = alloca i32, align 4
  %a.addr.3 = alloca i64, align 8
  %scratch.addr.3 = alloca i8*, align 8
  %r.addr.3 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.3 = alloca %struct.nish_result.str.i32, align 8
  %i.addr.4 = alloca i32, align 4
  %a.addr.4 = alloca i64, align 8
  %scratch.addr.4 = alloca i8*, align 8
  %r.addr.4 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.4 = alloca %struct.nish_result.str.i32, align 8
  %i.addr.5 = alloca i32, align 4
  %a.addr.5 = alloca i64, align 8
  %scratch.addr.5 = alloca i8*, align 8
  %r.addr.5 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.5 = alloca %struct.nish_result.str.i32, align 8
  %i.addr.6 = alloca i32, align 4
  %a.addr.6 = alloca i64, align 8
  %scratch.addr.6 = alloca i8*, align 8
  %r.addr.6 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.6 = alloca %struct.nish_result.str.i32, align 8
  %i.addr.7 = alloca i32, align 4
  %a.addr.7 = alloca i64, align 8
  %scratch.addr.7 = alloca i8*, align 8
  %r.addr.7 = alloca %struct.nish_result.i32.str*, align 8
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %i.addr.8 = alloca i32, align 4
  %a.addr.8 = alloca i64, align 8
  %scratch.addr.8 = alloca i8*, align 8
  %r.addr.8 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.7 = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.8 = alloca %struct.nish_result.str.i32, align 8
  %i.addr.9 = alloca i32, align 4
  %a.addr.9 = alloca i64, align 8
  %scratch.addr.9 = alloca i8*, align 8
  %r.addr.9 = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.9 = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.10 = alloca %struct.nish_result.str.i32, align 8
  %i.addr.10 = alloca i32, align 4
  %a.addr.10 = alloca i64, align 8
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
  %29 = call { i1, i8*, i64 } @find(%struct.nish_array* %28, i32 0)
  %30 = extractvalue { i1, i8*, i64 } %29, 0
  %31 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %30, i1* %31, align 1
  %32 = extractvalue { i1, i8*, i64 } %29, 1
  %33 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %32, i8** %33, align 8
  %34 = extractvalue { i1, i8*, i64 } %29, 2
  %35 = trunc i64 %34 to i32
  %36 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %35, i32* %36, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj, %struct.nish_result.str.i32** %r.addr, align 8
  %37 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %38 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %37, i32 0, i32 0
  %39 = load i1, i1* %38, align 1
  %40 = call i1 @llvm.expect.i1(i1 %39, i1 true)
  br i1 %40, label %if.then, label %if.end

if.then:
  %41 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %42 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %41, i32 0, i32 1
  %43 = load i8*, i8** %42, align 8
  store i8* %43, i8** %last.addr, align 8
  br label %if.end

if.end:
  call void @nish_arena_release(i64 %20)
  %44 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %45 = load i8*, i8** %44, align 8
  %46 = icmp eq i8* %45, %16
  br i1 %46, label %pass.rewind, label %pass.free

pass.rewind:
  %47 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %18, i64* %47, align 8
  br label %pass.done

pass.free:
  %48 = ptrtoint i8* %16 to i64
  %49 = add i64 %48, %18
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
  %52 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* %52)
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %53 = load i32, i32* %i.addr.1, align 4
  %54 = icmp slt i32 %53, 3
  br i1 %54, label %for.body.1, label %for.end.1

for.body.1:
  %55 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %56 = load i8*, i8** %55, align 8
  %57 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %58 = load i64, i64* %57, align 8
  %59 = call i64 @nish_arena_mark()
  store i64 %59, i64* %a.addr.1, align 8
  %60 = load i64, i64* %a.addr.1, align 8
  %61 = load i32, i32* %i.addr.1, align 4
  %62 = call i8* @nish_str_from_i32(i32 %61)
  %63 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %62)
  store i8* %63, i8** %scratch.addr.1, align 8
  %64 = load i8*, i8** %scratch.addr.1, align 8
  %65 = bitcast i8* %64 to i64*
  %66 = load i64, i64* %65, align 8
  %67 = trunc i64 %66 to i32
  store i32 %67, i32* %total.addr, align 4
  %68 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %69 = call { i1, i8*, i64 } @findIn(%struct.nish_array* %68, i32 0)
  %70 = extractvalue { i1, i8*, i64 } %69, 0
  %71 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 0
  store i1 %70, i1* %71, align 1
  %72 = extractvalue { i1, i8*, i64 } %69, 1
  %73 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 1
  store i8* %72, i8** %73, align 8
  %74 = extractvalue { i1, i8*, i64 } %69, 2
  %75 = trunc i64 %74 to i32
  %76 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 2
  store i32 %75, i32* %76, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, %struct.nish_result.str.i32** %r.addr.1, align 8
  %77 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.1, align 8
  %78 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %77, i32 0, i32 0
  %79 = load i1, i1* %78, align 1
  %80 = call i1 @llvm.expect.i1(i1 %79, i1 true)
  br i1 %80, label %if.then.1, label %if.end.1

if.then.1:
  %81 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.1, align 8
  %82 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %81, i32 0, i32 1
  %83 = load i8*, i8** %82, align 8
  store i8* %83, i8** %last.addr, align 8
  br label %if.end.1

if.end.1:
  call void @nish_arena_release(i64 %60)
  %84 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %85 = load i8*, i8** %84, align 8
  %86 = icmp eq i8* %85, %56
  br i1 %86, label %pass.rewind.1, label %pass.free.1

pass.rewind.1:
  %87 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %58, i64* %87, align 8
  br label %pass.done.1

pass.free.1:
  %88 = ptrtoint i8* %56 to i64
  %89 = add i64 %88, %58
  call void @nish_arena_release(i64 %89)
  br label %pass.done.1

pass.done.1:
  br label %for.inc.1

for.inc.1:
  %90 = load i32, i32* %i.addr.1, align 4
  %91 = add nsw i32 %90, 1
  store i32 %91, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %92 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*), i8* %92)
  store i32 0, i32* %i.addr.2, align 4
  br label %for.cond.2

for.cond.2:
  %93 = load i32, i32* %i.addr.2, align 4
  %94 = icmp slt i32 %93, 3
  br i1 %94, label %for.body.2, label %for.end.2

for.body.2:
  %95 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %96 = load i8*, i8** %95, align 8
  %97 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %98 = load i64, i64* %97, align 8
  %99 = call i64 @nish_arena_mark()
  store i64 %99, i64* %a.addr.2, align 8
  %100 = load i64, i64* %a.addr.2, align 8
  %101 = load i32, i32* %i.addr.2, align 4
  %102 = call i8* @nish_str_from_i32(i32 %101)
  %103 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %102)
  store i8* %103, i8** %scratch.addr.2, align 8
  %104 = load i8*, i8** %scratch.addr.2, align 8
  %105 = bitcast i8* %104 to i64*
  %106 = load i64, i64* %105, align 8
  %107 = trunc i64 %106 to i32
  store i32 %107, i32* %total.addr, align 4
  %108 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %109 = call { i1, i8*, i64 } @forward(%struct.nish_array* %108, i32 0)
  %110 = extractvalue { i1, i8*, i64 } %109, 0
  %111 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, i32 0, i32 0
  store i1 %110, i1* %111, align 1
  %112 = extractvalue { i1, i8*, i64 } %109, 1
  %113 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, i32 0, i32 1
  store i8* %112, i8** %113, align 8
  %114 = extractvalue { i1, i8*, i64 } %109, 2
  %115 = trunc i64 %114 to i32
  %116 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, i32 0, i32 2
  store i32 %115, i32* %116, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, %struct.nish_result.str.i32** %r.addr.2, align 8
  %117 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.2, align 8
  %118 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %117, i32 0, i32 0
  %119 = load i1, i1* %118, align 1
  %120 = call i1 @llvm.expect.i1(i1 %119, i1 true)
  br i1 %120, label %if.then.2, label %if.end.2

if.then.2:
  %121 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.2, align 8
  %122 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %121, i32 0, i32 1
  %123 = load i8*, i8** %122, align 8
  store i8* %123, i8** %last.addr, align 8
  br label %if.end.2

if.end.2:
  call void @nish_arena_release(i64 %100)
  %124 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %125 = load i8*, i8** %124, align 8
  %126 = icmp eq i8* %125, %96
  br i1 %126, label %pass.rewind.2, label %pass.free.2

pass.rewind.2:
  %127 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %98, i64* %127, align 8
  br label %pass.done.2

pass.free.2:
  %128 = ptrtoint i8* %96 to i64
  %129 = add i64 %128, %98
  call void @nish_arena_release(i64 %129)
  br label %pass.done.2

pass.done.2:
  br label %for.inc.2

for.inc.2:
  %130 = load i32, i32* %i.addr.2, align 4
  %131 = add nsw i32 %130, 1
  store i32 %131, i32* %i.addr.2, align 4
  br label %for.cond.2

for.end.2:
  %132 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [8 x i8] }* @.str.8 to i8*), i8* %132)
  store i32 0, i32* %i.addr.3, align 4
  br label %for.cond.3

for.cond.3:
  %133 = load i32, i32* %i.addr.3, align 4
  %134 = icmp slt i32 %133, 3
  br i1 %134, label %for.body.3, label %for.end.3

for.body.3:
  %135 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %136 = load i8*, i8** %135, align 8
  %137 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %138 = load i64, i64* %137, align 8
  %139 = call i64 @nish_arena_mark()
  store i64 %139, i64* %a.addr.3, align 8
  %140 = load i64, i64* %a.addr.3, align 8
  %141 = load i32, i32* %i.addr.3, align 4
  %142 = call i8* @nish_str_from_i32(i32 %141)
  %143 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %142)
  store i8* %143, i8** %scratch.addr.3, align 8
  %144 = load i8*, i8** %scratch.addr.3, align 8
  %145 = bitcast i8* %144 to i64*
  %146 = load i64, i64* %145, align 8
  %147 = trunc i64 %146 to i32
  store i32 %147, i32* %total.addr, align 4
  %148 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %149 = call { i1, i8*, i64 } @unpack(%struct.nish_array* %148, i32 0)
  %150 = extractvalue { i1, i8*, i64 } %149, 0
  %151 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.3, i32 0, i32 0
  store i1 %150, i1* %151, align 1
  %152 = extractvalue { i1, i8*, i64 } %149, 1
  %153 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.3, i32 0, i32 1
  store i8* %152, i8** %153, align 8
  %154 = extractvalue { i1, i8*, i64 } %149, 2
  %155 = trunc i64 %154 to i32
  %156 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.3, i32 0, i32 2
  store i32 %155, i32* %156, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.3, %struct.nish_result.str.i32** %r.addr.3, align 8
  %157 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.3, align 8
  %158 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %157, i32 0, i32 0
  %159 = load i1, i1* %158, align 1
  %160 = call i1 @llvm.expect.i1(i1 %159, i1 true)
  br i1 %160, label %if.then.3, label %if.end.3

if.then.3:
  %161 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.3, align 8
  %162 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %161, i32 0, i32 1
  %163 = load i8*, i8** %162, align 8
  store i8* %163, i8** %last.addr, align 8
  br label %if.end.3

if.end.3:
  call void @nish_arena_release(i64 %140)
  %164 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %165 = load i8*, i8** %164, align 8
  %166 = icmp eq i8* %165, %136
  br i1 %166, label %pass.rewind.3, label %pass.free.3

pass.rewind.3:
  %167 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %138, i64* %167, align 8
  br label %pass.done.3

pass.free.3:
  %168 = ptrtoint i8* %136 to i64
  %169 = add i64 %168, %138
  call void @nish_arena_release(i64 %169)
  br label %pass.done.3

pass.done.3:
  br label %for.inc.3

for.inc.3:
  %170 = load i32, i32* %i.addr.3, align 4
  %171 = add nsw i32 %170, 1
  store i32 %171, i32* %i.addr.3, align 4
  br label %for.cond.3

for.end.3:
  %172 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.9 to i8*), i8* %172)
  store i32 0, i32* %i.addr.4, align 4
  br label %for.cond.4

for.cond.4:
  %173 = load i32, i32* %i.addr.4, align 4
  %174 = icmp slt i32 %173, 3
  br i1 %174, label %for.body.4, label %for.end.4

for.body.4:
  %175 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %176 = load i8*, i8** %175, align 8
  %177 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %178 = load i64, i64* %177, align 8
  %179 = call i64 @nish_arena_mark()
  store i64 %179, i64* %a.addr.4, align 8
  %180 = load i64, i64* %a.addr.4, align 8
  %181 = load i32, i32* %i.addr.4, align 4
  %182 = call i8* @nish_str_from_i32(i32 %181)
  %183 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %182)
  store i8* %183, i8** %scratch.addr.4, align 8
  %184 = load i8*, i8** %scratch.addr.4, align 8
  %185 = bitcast i8* %184 to i64*
  %186 = load i64, i64* %185, align 8
  %187 = trunc i64 %186 to i32
  store i32 %187, i32* %total.addr, align 4
  %188 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %189 = call { i1, i8*, i64 } @pass(%struct.nish_array* %188, i32 0)
  %190 = extractvalue { i1, i8*, i64 } %189, 0
  %191 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.4, i32 0, i32 0
  store i1 %190, i1* %191, align 1
  %192 = extractvalue { i1, i8*, i64 } %189, 1
  %193 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.4, i32 0, i32 1
  store i8* %192, i8** %193, align 8
  %194 = extractvalue { i1, i8*, i64 } %189, 2
  %195 = trunc i64 %194 to i32
  %196 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.4, i32 0, i32 2
  store i32 %195, i32* %196, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.4, %struct.nish_result.str.i32** %r.addr.4, align 8
  %197 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.4, align 8
  %198 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %197, i32 0, i32 0
  %199 = load i1, i1* %198, align 1
  %200 = call i1 @llvm.expect.i1(i1 %199, i1 true)
  br i1 %200, label %if.then.4, label %if.end.4

if.then.4:
  %201 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.4, align 8
  %202 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %201, i32 0, i32 1
  %203 = load i8*, i8** %202, align 8
  store i8* %203, i8** %last.addr, align 8
  br label %if.end.4

if.end.4:
  call void @nish_arena_release(i64 %180)
  %204 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %205 = load i8*, i8** %204, align 8
  %206 = icmp eq i8* %205, %176
  br i1 %206, label %pass.rewind.4, label %pass.free.4

pass.rewind.4:
  %207 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %178, i64* %207, align 8
  br label %pass.done.4

pass.free.4:
  %208 = ptrtoint i8* %176 to i64
  %209 = add i64 %208, %178
  call void @nish_arena_release(i64 %209)
  br label %pass.done.4

pass.done.4:
  br label %for.inc.4

for.inc.4:
  %210 = load i32, i32* %i.addr.4, align 4
  %211 = add nsw i32 %210, 1
  store i32 %211, i32* %i.addr.4, align 4
  br label %for.cond.4

for.end.4:
  %212 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), i8* %212)
  store i32 0, i32* %i.addr.5, align 4
  br label %for.cond.5

for.cond.5:
  %213 = load i32, i32* %i.addr.5, align 4
  %214 = icmp slt i32 %213, 3
  br i1 %214, label %for.body.5, label %for.end.5

for.body.5:
  %215 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %216 = load i8*, i8** %215, align 8
  %217 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %218 = load i64, i64* %217, align 8
  %219 = call i64 @nish_arena_mark()
  store i64 %219, i64* %a.addr.5, align 8
  %220 = load i64, i64* %a.addr.5, align 8
  %221 = load i32, i32* %i.addr.5, align 4
  %222 = call i8* @nish_str_from_i32(i32 %221)
  %223 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %222)
  store i8* %223, i8** %scratch.addr.5, align 8
  %224 = load i8*, i8** %scratch.addr.5, align 8
  %225 = bitcast i8* %224 to i64*
  %226 = load i64, i64* %225, align 8
  %227 = trunc i64 %226 to i32
  store i32 %227, i32* %total.addr, align 4
  %228 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %229 = call { i1, i8*, i64 } @again(%struct.nish_array* %228, i32 0, i32 2)
  %230 = extractvalue { i1, i8*, i64 } %229, 0
  %231 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.5, i32 0, i32 0
  store i1 %230, i1* %231, align 1
  %232 = extractvalue { i1, i8*, i64 } %229, 1
  %233 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.5, i32 0, i32 1
  store i8* %232, i8** %233, align 8
  %234 = extractvalue { i1, i8*, i64 } %229, 2
  %235 = trunc i64 %234 to i32
  %236 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.5, i32 0, i32 2
  store i32 %235, i32* %236, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.5, %struct.nish_result.str.i32** %r.addr.5, align 8
  %237 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.5, align 8
  %238 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %237, i32 0, i32 0
  %239 = load i1, i1* %238, align 1
  %240 = call i1 @llvm.expect.i1(i1 %239, i1 true)
  br i1 %240, label %if.then.5, label %if.end.5

if.then.5:
  %241 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.5, align 8
  %242 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %241, i32 0, i32 1
  %243 = load i8*, i8** %242, align 8
  store i8* %243, i8** %last.addr, align 8
  br label %if.end.5

if.end.5:
  call void @nish_arena_release(i64 %220)
  %244 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %245 = load i8*, i8** %244, align 8
  %246 = icmp eq i8* %245, %216
  br i1 %246, label %pass.rewind.5, label %pass.free.5

pass.rewind.5:
  %247 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %218, i64* %247, align 8
  br label %pass.done.5

pass.free.5:
  %248 = ptrtoint i8* %216 to i64
  %249 = add i64 %248, %218
  call void @nish_arena_release(i64 %249)
  br label %pass.done.5

pass.done.5:
  br label %for.inc.5

for.inc.5:
  %250 = load i32, i32* %i.addr.5, align 4
  %251 = add nsw i32 %250, 1
  store i32 %251, i32* %i.addr.5, align 4
  br label %for.cond.5

for.end.5:
  %252 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [6 x i8] }* @.str.11 to i8*), i8* %252)
  store i32 0, i32* %i.addr.6, align 4
  br label %for.cond.6

for.cond.6:
  %253 = load i32, i32* %i.addr.6, align 4
  %254 = icmp slt i32 %253, 3
  br i1 %254, label %for.body.6, label %for.end.6

for.body.6:
  %255 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %256 = load i8*, i8** %255, align 8
  %257 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %258 = load i64, i64* %257, align 8
  %259 = call i64 @nish_arena_mark()
  store i64 %259, i64* %a.addr.6, align 8
  %260 = load i64, i64* %a.addr.6, align 8
  %261 = load i32, i32* %i.addr.6, align 4
  %262 = call i8* @nish_str_from_i32(i32 %261)
  %263 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %262)
  store i8* %263, i8** %scratch.addr.6, align 8
  %264 = load i8*, i8** %scratch.addr.6, align 8
  %265 = bitcast i8* %264 to i64*
  %266 = load i64, i64* %265, align 8
  %267 = trunc i64 %266 to i32
  store i32 %267, i32* %total.addr, align 4
  %268 = load %struct.Book*, %struct.Book** %book.addr, align 8
  %269 = call { i1, i8*, i64 } @Book.at(%struct.Book* %268, i32 0)
  %270 = extractvalue { i1, i8*, i64 } %269, 0
  %271 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.6, i32 0, i32 0
  store i1 %270, i1* %271, align 1
  %272 = extractvalue { i1, i8*, i64 } %269, 1
  %273 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.6, i32 0, i32 1
  store i8* %272, i8** %273, align 8
  %274 = extractvalue { i1, i8*, i64 } %269, 2
  %275 = trunc i64 %274 to i32
  %276 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.6, i32 0, i32 2
  store i32 %275, i32* %276, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.6, %struct.nish_result.str.i32** %r.addr.6, align 8
  %277 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.6, align 8
  %278 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %277, i32 0, i32 0
  %279 = load i1, i1* %278, align 1
  %280 = call i1 @llvm.expect.i1(i1 %279, i1 true)
  br i1 %280, label %if.then.6, label %if.end.6

if.then.6:
  %281 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.6, align 8
  %282 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %281, i32 0, i32 1
  %283 = load i8*, i8** %282, align 8
  store i8* %283, i8** %last.addr, align 8
  br label %if.end.6

if.end.6:
  call void @nish_arena_release(i64 %260)
  %284 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %285 = load i8*, i8** %284, align 8
  %286 = icmp eq i8* %285, %256
  br i1 %286, label %pass.rewind.6, label %pass.free.6

pass.rewind.6:
  %287 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %258, i64* %287, align 8
  br label %pass.done.6

pass.free.6:
  %288 = ptrtoint i8* %256 to i64
  %289 = add i64 %288, %258
  call void @nish_arena_release(i64 %289)
  br label %pass.done.6

pass.done.6:
  br label %for.inc.6

for.inc.6:
  %290 = load i32, i32* %i.addr.6, align 4
  %291 = add nsw i32 %290, 1
  store i32 %291, i32* %i.addr.6, align 4
  br label %for.cond.6

for.end.6:
  %292 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.12 to i8*), i8* %292)
  store i32 0, i32* %i.addr.7, align 4
  br label %for.cond.7

for.cond.7:
  %293 = load i32, i32* %i.addr.7, align 4
  %294 = icmp slt i32 %293, 3
  br i1 %294, label %for.body.7, label %for.end.7

for.body.7:
  %295 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %296 = load i8*, i8** %295, align 8
  %297 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %298 = load i64, i64* %297, align 8
  %299 = call i64 @nish_arena_mark()
  store i64 %299, i64* %a.addr.7, align 8
  %300 = load i64, i64* %a.addr.7, align 8
  %301 = load i32, i32* %i.addr.7, align 4
  %302 = call i8* @nish_str_from_i32(i32 %301)
  %303 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %302)
  store i8* %303, i8** %scratch.addr.7, align 8
  %304 = load i8*, i8** %scratch.addr.7, align 8
  %305 = bitcast i8* %304 to i64*
  %306 = load i64, i64* %305, align 8
  %307 = trunc i64 %306 to i32
  store i32 %307, i32* %total.addr, align 4
  %308 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %309 = call { i1, i64, i8* } @refusal(%struct.nish_array* %308, i32 0)
  %310 = extractvalue { i1, i64, i8* } %309, 0
  %311 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %310, i1* %311, align 1
  %312 = extractvalue { i1, i64, i8* } %309, 1
  %313 = trunc i64 %312 to i32
  %314 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %313, i32* %314, align 4
  %315 = extractvalue { i1, i64, i8* } %309, 2
  %316 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %315, i8** %316, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj, %struct.nish_result.i32.str** %r.addr.7, align 8
  %317 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr.7, align 8
  %318 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %317, i32 0, i32 0
  %319 = load i1, i1* %318, align 1
  %320 = xor i1 %319, true
  %321 = call i1 @llvm.expect.i1(i1 %320, i1 false)
  br i1 %321, label %if.then.7, label %if.end.7

if.then.7:
  %322 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr.7, align 8
  %323 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %322, i32 0, i32 2
  %324 = load i8*, i8** %323, align 8
  store i8* %324, i8** %last.addr, align 8
  br label %if.end.7

if.end.7:
  call void @nish_arena_release(i64 %300)
  %325 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %326 = load i8*, i8** %325, align 8
  %327 = icmp eq i8* %326, %296
  br i1 %327, label %pass.rewind.7, label %pass.free.7

pass.rewind.7:
  %328 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %298, i64* %328, align 8
  br label %pass.done.7

pass.free.7:
  %329 = ptrtoint i8* %296 to i64
  %330 = add i64 %329, %298
  call void @nish_arena_release(i64 %330)
  br label %pass.done.7

pass.done.7:
  br label %for.inc.7

for.inc.7:
  %331 = load i32, i32* %i.addr.7, align 4
  %332 = add nsw i32 %331, 1
  store i32 %332, i32* %i.addr.7, align 4
  br label %for.cond.7

for.end.7:
  %333 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [8 x i8] }* @.str.13 to i8*), i8* %333)
  store i32 0, i32* %i.addr.8, align 4
  br label %for.cond.8

for.cond.8:
  %334 = load i32, i32* %i.addr.8, align 4
  %335 = icmp slt i32 %334, 3
  br i1 %335, label %for.body.8, label %for.end.8

for.body.8:
  %336 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %337 = load i8*, i8** %336, align 8
  %338 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %339 = load i64, i64* %338, align 8
  %340 = call i64 @nish_arena_mark()
  store i64 %340, i64* %a.addr.8, align 8
  %341 = load i64, i64* %a.addr.8, align 8
  %342 = load i32, i32* %i.addr.8, align 4
  %343 = call i8* @nish_str_from_i32(i32 %342)
  %344 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %343)
  store i8* %344, i8** %scratch.addr.8, align 8
  %345 = load i8*, i8** %scratch.addr.8, align 8
  %346 = bitcast i8* %345 to i64*
  %347 = load i64, i64* %346, align 8
  %348 = trunc i64 %347 to i32
  store i32 %348, i32* %total.addr, align 4
  %349 = load i32, i32* %i.addr.8, align 4
  %350 = icmp eq i32 %349, 1
  br i1 %350, label %cond.true, label %cond.false

cond.true:
  %351 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %352 = call { i1, i8*, i64 } @find(%struct.nish_array* %351, i32 0)
  %353 = extractvalue { i1, i8*, i64 } %352, 0
  %354 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.7, i32 0, i32 0
  store i1 %353, i1* %354, align 1
  %355 = extractvalue { i1, i8*, i64 } %352, 1
  %356 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.7, i32 0, i32 1
  store i8* %355, i8** %356, align 8
  %357 = extractvalue { i1, i8*, i64 } %352, 2
  %358 = trunc i64 %357 to i32
  %359 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.7, i32 0, i32 2
  store i32 %358, i32* %359, align 4
  br label %cond.end

cond.false:
  %360 = load %struct.Book*, %struct.Book** %book.addr, align 8
  %361 = call { i1, i8*, i64 } @Book.at(%struct.Book* %360, i32 1)
  %362 = extractvalue { i1, i8*, i64 } %361, 0
  %363 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.8, i32 0, i32 0
  store i1 %362, i1* %363, align 1
  %364 = extractvalue { i1, i8*, i64 } %361, 1
  %365 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.8, i32 0, i32 1
  store i8* %364, i8** %365, align 8
  %366 = extractvalue { i1, i8*, i64 } %361, 2
  %367 = trunc i64 %366 to i32
  %368 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.8, i32 0, i32 2
  store i32 %367, i32* %368, align 4
  br label %cond.end

cond.end:
  %369 = phi %struct.nish_result.str.i32* [ %nish_result.str.i32.obj.7, %cond.true ], [ %nish_result.str.i32.obj.8, %cond.false ]
  store %struct.nish_result.str.i32* %369, %struct.nish_result.str.i32** %r.addr.8, align 8
  %370 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.8, align 8
  %371 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %370, i32 0, i32 0
  %372 = load i1, i1* %371, align 1
  %373 = call i1 @llvm.expect.i1(i1 %372, i1 true)
  br i1 %373, label %if.then.8, label %if.end.8

if.then.8:
  %374 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.8, align 8
  %375 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %374, i32 0, i32 1
  %376 = load i8*, i8** %375, align 8
  store i8* %376, i8** %last.addr, align 8
  br label %if.end.8

if.end.8:
  call void @nish_arena_release(i64 %341)
  %377 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %378 = load i8*, i8** %377, align 8
  %379 = icmp eq i8* %378, %337
  br i1 %379, label %pass.rewind.8, label %pass.free.8

pass.rewind.8:
  %380 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %339, i64* %380, align 8
  br label %pass.done.8

pass.free.8:
  %381 = ptrtoint i8* %337 to i64
  %382 = add i64 %381, %339
  call void @nish_arena_release(i64 %382)
  br label %pass.done.8

pass.done.8:
  br label %for.inc.8

for.inc.8:
  %383 = load i32, i32* %i.addr.8, align 4
  %384 = add nsw i32 %383, 1
  store i32 %384, i32* %i.addr.8, align 4
  br label %for.cond.8

for.end.8:
  %385 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*), i8* %385)
  store i32 0, i32* %i.addr.9, align 4
  br label %for.cond.9

for.cond.9:
  %386 = load i32, i32* %i.addr.9, align 4
  %387 = icmp slt i32 %386, 3
  br i1 %387, label %for.body.9, label %for.end.9

for.body.9:
  %388 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %389 = load i8*, i8** %388, align 8
  %390 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %391 = load i64, i64* %390, align 8
  %392 = call i64 @nish_arena_mark()
  store i64 %392, i64* %a.addr.9, align 8
  %393 = load i64, i64* %a.addr.9, align 8
  %394 = load i32, i32* %i.addr.9, align 4
  %395 = call i8* @nish_str_from_i32(i32 %394)
  %396 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %395)
  store i8* %396, i8** %scratch.addr.9, align 8
  %397 = load i8*, i8** %scratch.addr.9, align 8
  %398 = bitcast i8* %397 to i64*
  %399 = load i64, i64* %398, align 8
  %400 = trunc i64 %399 to i32
  store i32 %400, i32* %total.addr, align 4
  %401 = load i32, i32* %i.addr.9, align 4
  %402 = icmp ne i32 %401, 1
  br i1 %402, label %cond.true.1, label %cond.false.1

cond.true.1:
  %403 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %404 = call { i1, i8*, i64 } @find(%struct.nish_array* %403, i32 0)
  %405 = extractvalue { i1, i8*, i64 } %404, 0
  %406 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.9, i32 0, i32 0
  store i1 %405, i1* %406, align 1
  %407 = extractvalue { i1, i8*, i64 } %404, 1
  %408 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.9, i32 0, i32 1
  store i8* %407, i8** %408, align 8
  %409 = extractvalue { i1, i8*, i64 } %404, 2
  %410 = trunc i64 %409 to i32
  %411 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.9, i32 0, i32 2
  store i32 %410, i32* %411, align 4
  br label %cond.end.1

cond.false.1:
  %412 = load i32, i32* %i.addr.9, align 4
  %413 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.10, i32 0, i32 0
  store i1 false, i1* %413, align 1
  %414 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.10, i32 0, i32 2
  store i32 %412, i32* %414, align 4
  br label %cond.end.1

cond.end.1:
  %415 = phi %struct.nish_result.str.i32* [ %nish_result.str.i32.obj.9, %cond.true.1 ], [ %nish_result.str.i32.obj.10, %cond.false.1 ]
  store %struct.nish_result.str.i32* %415, %struct.nish_result.str.i32** %r.addr.9, align 8
  %416 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.9, align 8
  %417 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %416, i32 0, i32 0
  %418 = load i1, i1* %417, align 1
  %419 = call i1 @llvm.expect.i1(i1 %418, i1 true)
  br i1 %419, label %if.then.9, label %if.end.9

if.then.9:
  %420 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.9, align 8
  %421 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %420, i32 0, i32 1
  %422 = load i8*, i8** %421, align 8
  store i8* %422, i8** %last.addr, align 8
  br label %if.end.9

if.end.9:
  call void @nish_arena_release(i64 %393)
  %423 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %424 = load i8*, i8** %423, align 8
  %425 = icmp eq i8* %424, %389
  br i1 %425, label %pass.rewind.9, label %pass.free.9

pass.rewind.9:
  %426 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %391, i64* %426, align 8
  br label %pass.done.9

pass.free.9:
  %427 = ptrtoint i8* %389 to i64
  %428 = add i64 %427, %391
  call void @nish_arena_release(i64 %428)
  br label %pass.done.9

pass.done.9:
  br label %for.inc.9

for.inc.9:
  %429 = load i32, i32* %i.addr.9, align 4
  %430 = add nsw i32 %429, 1
  store i32 %430, i32* %i.addr.9, align 4
  br label %for.cond.9

for.end.9:
  %431 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.15 to i8*), i8* %431)
  store i32 0, i32* %i.addr.10, align 4
  %432 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %433 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %432, i64 0, i32 0
  %434 = load i64, i64* %433, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %435 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %432, i64 0, i32 2
  %436 = load i8*, i8** %435, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  br label %for.cond.10

for.cond.10:
  %437 = load i32, i32* %i.addr.10, align 4
  %438 = icmp slt i32 %437, 3
  br i1 %438, label %for.body.10, label %for.end.10

for.body.10:
  %439 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %440 = load i8*, i8** %439, align 8
  %441 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %442 = load i64, i64* %441, align 8
  %443 = call i64 @nish_arena_mark()
  store i64 %443, i64* %a.addr.10, align 8
  %444 = load i64, i64* %a.addr.10, align 8
  %445 = load i32, i32* %i.addr.10, align 4
  %446 = call i8* @nish_str_from_i32(i32 %445)
  %447 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i8* %446)
  store i8* %447, i8** %scratch.addr.10, align 8
  %448 = load i8*, i8** %scratch.addr.10, align 8
  %449 = bitcast i8* %448 to i64*
  %450 = load i64, i64* %449, align 8
  %451 = trunc i64 %450 to i32
  store i32 %451, i32* %total.addr, align 4
  %452 = load i32, i32* %i.addr.10, align 4
  %453 = icmp eq i32 %452, 1
  br i1 %453, label %cond.true.2, label %cond.false.2

cond.true.2:
  %454 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %455 = call { i1, i8*, i64 } @find(%struct.nish_array* %454, i32 0)
  %456 = extractvalue { i1, i8*, i64 } %455, 0
  %457 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.11, i32 0, i32 0
  store i1 %456, i1* %457, align 1
  %458 = extractvalue { i1, i8*, i64 } %455, 1
  %459 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.11, i32 0, i32 1
  store i8* %458, i8** %459, align 8
  %460 = extractvalue { i1, i8*, i64 } %455, 2
  %461 = trunc i64 %460 to i32
  %462 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.11, i32 0, i32 2
  store i32 %461, i32* %462, align 4
  br label %cond.end.2

cond.false.2:
  %463 = icmp ult i64 1, %434
  br i1 %463, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 1, i64 %434)
  unreachable

bounds.ok:
  %464 = bitcast i8* %436 to i8**
  %465 = getelementptr inbounds i8*, i8** %464, i64 1
  %466 = load i8*, i8** %465, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %467 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.12, i32 0, i32 0
  store i1 true, i1* %467, align 1
  %468 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.12, i32 0, i32 1
  store i8* %466, i8** %468, align 8
  br label %cond.end.2

cond.end.2:
  %469 = phi %struct.nish_result.str.i32* [ %nish_result.str.i32.obj.11, %cond.true.2 ], [ %nish_result.str.i32.obj.12, %bounds.ok ]
  store %struct.nish_result.str.i32* %469, %struct.nish_result.str.i32** %r.addr.10, align 8
  %470 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.10, align 8
  %471 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %470, i32 0, i32 0
  %472 = load i1, i1* %471, align 1
  %473 = call i1 @llvm.expect.i1(i1 %472, i1 true)
  br i1 %473, label %if.then.10, label %if.end.10

if.then.10:
  %474 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr.10, align 8
  %475 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %474, i32 0, i32 1
  %476 = load i8*, i8** %475, align 8
  store i8* %476, i8** %last.addr, align 8
  br label %if.end.10

if.end.10:
  call void @nish_arena_release(i64 %444)
  %477 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %478 = load i8*, i8** %477, align 8
  %479 = icmp eq i8* %478, %440
  br i1 %479, label %pass.rewind.10, label %pass.free.10

pass.rewind.10:
  %480 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %442, i64* %480, align 8
  br label %pass.done.10

pass.free.10:
  %481 = ptrtoint i8* %440 to i64
  %482 = add i64 %481, %442
  call void @nish_arena_release(i64 %482)
  br label %pass.done.10

pass.done.10:
  br label %for.inc.10

for.inc.10:
  %483 = load i32, i32* %i.addr.10, align 4
  %484 = add nsw i32 %483, 1
  store i32 %484, i32* %i.addr.10, align 4
  br label %for.cond.10

for.end.10:
  %485 = load i8*, i8** %last.addr, align 8
  call void @show(i8* bitcast ({ i64, [6 x i8] }* @.str.16 to i8*), i8* %485)
  %486 = load i32, i32* %total.addr, align 4
  %487 = call i8* @nish_str_from_i32(i32 %486)
  call void @nish_print(i8* %487)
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
