%struct.Item = type { i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"bc\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"def\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #5 {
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

define internal void @Item.constructor(%struct.Item* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %cost) #0 {
entry:
  %0 = getelementptr inbounds %struct.Item, %struct.Item* %this, i32 0, i32 0
  store i32 %cost, i32* %0, align 4, !tbaa !4
  ret void
}

define internal noundef i32 @sumNumbers(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #1 {
entry:
  %s.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  store i32 0, i32* %s.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  br label %for.cond

for.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = trunc i64 %1 to i32
  %6 = icmp slt i32 %4, %5
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load i32, i32* %s.addr, align 4
  %8 = load i32, i32* %i.addr, align 4
  %9 = sext i32 %8 to i64
  %10 = bitcast i8* %3 to i32*
  %11 = getelementptr inbounds i32, i32* %10, i64 %9
  %12 = load i32, i32* %11, align 4, !alias.scope !9, !noalias !8, !tbaa !16
  %13 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %7, i32 %12)
  %14 = extractvalue { i32, i1 } %13, 0
  %15 = extractvalue { i32, i1 } %13, 1
  br i1 %15, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %14, i32* %s.addr, align 4
  br label %for.inc

for.inc:
  %16 = load i32, i32* %i.addr, align 4
  %17 = add nsw i32 %16, 1
  store i32 %17, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %18 = load i32, i32* %s.addr, align 4
  ret i32 %18

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @sumBytesTo(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i8 noundef %stop) #1 {
entry:
  %s.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %b.addr = alloca i8, align 1
  store i32 0, i32* %s.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  br label %for.cond

for.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = trunc i64 %1 to i32
  %6 = icmp slt i32 %4, %5
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load i32, i32* %i.addr, align 4
  %8 = sext i32 %7 to i64
  %9 = bitcast i8* %3 to i8*
  %10 = getelementptr inbounds i8, i8* %9, i64 %8
  %11 = load i8, i8* %10, align 1, !alias.scope !9, !noalias !8, !tbaa !18
  store i8 %11, i8* %b.addr, align 1
  %12 = load i8, i8* %b.addr, align 1
  %13 = icmp eq i8 %12, %stop
  br i1 %13, label %if.then, label %if.end

if.then:
  br label %for.end

if.end:
  %14 = load i32, i32* %s.addr, align 4
  %15 = load i8, i8* %b.addr, align 1
  %16 = zext i8 %15 to i32
  %17 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %14, i32 %16)
  %18 = extractvalue { i32, i1 } %17, 0
  %19 = extractvalue { i32, i1 } %17, 1
  br i1 %19, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %18, i32* %s.addr, align 4
  br label %for.inc

for.inc:
  %20 = load i32, i32* %i.addr, align 4
  %21 = add nsw i32 %20, 1
  store i32 %21, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %22 = load i32, i32* %s.addr, align 4
  ret i32 %22

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @costOfOdd(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %items) #1 {
entry:
  %s.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %it.addr = alloca %struct.Item*, align 8
  store i32 0, i32* %s.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  br label %for.cond

for.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = trunc i64 %1 to i32
  %6 = icmp slt i32 %4, %5
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load i32, i32* %i.addr, align 4
  %8 = sext i32 %7 to i64
  %9 = bitcast i8* %3 to %struct.Item**
  %10 = getelementptr inbounds %struct.Item*, %struct.Item** %9, i64 %8
  %11 = load %struct.Item*, %struct.Item** %10, align 8, !alias.scope !9, !noalias !8, !tbaa !20
  store %struct.Item* %11, %struct.Item** %it.addr, align 8
  %12 = load %struct.Item*, %struct.Item** %it.addr, align 8
  %13 = getelementptr inbounds %struct.Item, %struct.Item* %12, i32 0, i32 0
  %14 = load i32, i32* %13, align 4, !tbaa !4
  %15 = srem i32 %14, 2
  %16 = icmp eq i32 %15, 0
  br i1 %16, label %if.then, label %if.end

if.then:
  br label %for.inc

if.end:
  %17 = load i32, i32* %s.addr, align 4
  %18 = load %struct.Item*, %struct.Item** %it.addr, align 8
  %19 = getelementptr inbounds %struct.Item, %struct.Item* %18, i32 0, i32 0
  %20 = load i32, i32* %19, align 4, !tbaa !4
  %21 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %17, i32 %20)
  %22 = extractvalue { i32, i1 } %21, 0
  %23 = extractvalue { i32, i1 } %21, 1
  br i1 %23, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %22, i32* %s.addr, align 4
  br label %for.inc

for.inc:
  %24 = load i32, i32* %i.addr, align 4
  %25 = add nsw i32 %24, 1
  store i32 %25, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %26 = load i32, i32* %s.addr, align 4
  ret i32 %26

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @totalLength(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %words) #1 {
entry:
  %s.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  store i32 0, i32* %s.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %words, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %words, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  br label %for.cond

for.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = trunc i64 %1 to i32
  %6 = icmp slt i32 %4, %5
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load i32, i32* %s.addr, align 4
  %8 = load i32, i32* %i.addr, align 4
  %9 = sext i32 %8 to i64
  %10 = bitcast i8* %3 to i8**
  %11 = getelementptr inbounds i8*, i8** %10, i64 %9
  %12 = load i8*, i8** %11, align 8, !alias.scope !9, !noalias !8, !tbaa !20
  %13 = bitcast i8* %12 to i64*
  %14 = load i64, i64* %13, align 8
  %15 = trunc i64 %14 to i32
  %16 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %7, i32 %15)
  %17 = extractvalue { i32, i1 } %16, 0
  %18 = extractvalue { i32, i1 } %16, 1
  br i1 %18, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %17, i32* %s.addr, align 4
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %21 = load i32, i32* %s.addr, align 4
  ret i32 %21

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @nish_main() #1 {
entry:
  %nums.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [4 x i32], align 8
  %bytes.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [5 x i8], align 8
  %items.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [4 x %struct.Item*], align 8
  %words.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [3 x i8*], align 8
  %f.addr = alloca i32, align 4
  %total.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 4, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 4, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !21
  %2 = bitcast [4 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 15, i32* %5, align 4, !alias.scope !9, !noalias !8, !tbaa !16
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 25, i32* %6, align 4, !alias.scope !9, !noalias !8, !tbaa !16
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 3, i32* %7, align 4, !alias.scope !9, !noalias !8, !tbaa !16
  %8 = getelementptr inbounds i32, i32* %4, i64 3
  store i32 4, i32* %8, align 4, !alias.scope !9, !noalias !8, !tbaa !16
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %nums.addr, align 8
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 5, i64* %9, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 5, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !21
  %11 = bitcast [5 x i8]* %arr.data.1 to i8*
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %11, i8** %12, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %13 = bitcast i8* %11 to i8*
  %14 = getelementptr inbounds i8, i8* %13, i64 0
  store i8 3, i8* %14, align 1, !alias.scope !9, !noalias !8, !tbaa !18
  %15 = getelementptr inbounds i8, i8* %13, i64 1
  store i8 4, i8* %15, align 1, !alias.scope !9, !noalias !8, !tbaa !18
  %16 = getelementptr inbounds i8, i8* %13, i64 2
  store i8 5, i8* %16, align 1, !alias.scope !9, !noalias !8, !tbaa !18
  %17 = getelementptr inbounds i8, i8* %13, i64 3
  store i8 0, i8* %17, align 1, !alias.scope !9, !noalias !8, !tbaa !18
  %18 = getelementptr inbounds i8, i8* %13, i64 4
  store i8 9, i8* %18, align 1, !alias.scope !9, !noalias !8, !tbaa !18
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %bytes.addr, align 8
  %19 = call i8* @nish_alloc_struct(i64 4)
  %20 = bitcast i8* %19 to %struct.Item*
  call void @Item.constructor(%struct.Item* %20, i32 1)
  %21 = call i8* @nish_alloc_struct(i64 4)
  %22 = bitcast i8* %21 to %struct.Item*
  call void @Item.constructor(%struct.Item* %22, i32 2)
  %23 = call i8* @nish_alloc_struct(i64 4)
  %24 = bitcast i8* %23 to %struct.Item*
  call void @Item.constructor(%struct.Item* %24, i32 3)
  %25 = call i8* @nish_alloc_struct(i64 4)
  %26 = bitcast i8* %25 to %struct.Item*
  call void @Item.constructor(%struct.Item* %26, i32 5)
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 4, i64* %27, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 4, i64* %28, align 8, !alias.scope !8, !noalias !9, !tbaa !21
  %29 = bitcast [4 x %struct.Item*]* %arr.data.2 to i8*
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %29, i8** %30, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %31 = bitcast i8* %29 to %struct.Item**
  %32 = getelementptr inbounds %struct.Item*, %struct.Item** %31, i64 0
  store %struct.Item* %20, %struct.Item** %32, align 8, !alias.scope !9, !noalias !8, !tbaa !20
  %33 = getelementptr inbounds %struct.Item*, %struct.Item** %31, i64 1
  store %struct.Item* %22, %struct.Item** %33, align 8, !alias.scope !9, !noalias !8, !tbaa !20
  %34 = getelementptr inbounds %struct.Item*, %struct.Item** %31, i64 2
  store %struct.Item* %24, %struct.Item** %34, align 8, !alias.scope !9, !noalias !8, !tbaa !20
  %35 = getelementptr inbounds %struct.Item*, %struct.Item** %31, i64 3
  store %struct.Item* %26, %struct.Item** %35, align 8, !alias.scope !9, !noalias !8, !tbaa !20
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %items.addr, align 8
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 3, i64* %36, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 3, i64* %37, align 8, !alias.scope !8, !noalias !9, !tbaa !21
  %38 = bitcast [3 x i8*]* %arr.data.3 to i8*
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %38, i8** %39, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %40 = bitcast i8* %38 to i8**
  %41 = getelementptr inbounds i8*, i8** %40, i64 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*), i8** %41, align 8, !alias.scope !9, !noalias !8, !tbaa !20
  %42 = getelementptr inbounds i8*, i8** %40, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.1 to i8*), i8** %42, align 8, !alias.scope !9, !noalias !8, !tbaa !20
  %43 = getelementptr inbounds i8*, i8** %40, i64 2
  store i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*), i8** %43, align 8, !alias.scope !9, !noalias !8, !tbaa !20
  store %struct.nish_array* %arr.hdr.3, %struct.nish_array** %words.addr, align 8
  store i32 0, i32* %f.addr, align 4
  store i32 0, i32* %total.addr, align 4
  store i32 0, i32* %k.addr, align 4
  br label %for.cond

for.cond:
  %44 = load i32, i32* %k.addr, align 4
  %45 = icmp slt i32 %44, 2000
  br i1 %45, label %for.body, label %for.end

for.body:
  %46 = load i32, i32* %f.addr, align 4
  %47 = load %struct.nish_array*, %struct.nish_array** %nums.addr, align 8
  %48 = call i32 @sumNumbers(%struct.nish_array* %47)
  %49 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %46, i32 %48)
  %50 = extractvalue { i32, i1 } %49, 0
  %51 = extractvalue { i32, i1 } %49, 1
  br i1 %51, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %50, i32* %f.addr, align 4
  %52 = load i32, i32* %total.addr, align 4
  %53 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %54 = call i32 @sumBytesTo(%struct.nish_array* %53, i8 0)
  %55 = load %struct.nish_array*, %struct.nish_array** %items.addr, align 8
  %56 = call i32 @costOfOdd(%struct.nish_array* %55)
  %57 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %54, i32 %56)
  %58 = extractvalue { i32, i1 } %57, 0
  %59 = extractvalue { i32, i1 } %57, 1
  br i1 %59, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %60 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  %61 = call i32 @totalLength(%struct.nish_array* %60)
  %62 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %58, i32 %61)
  %63 = extractvalue { i32, i1 } %62, 0
  %64 = extractvalue { i32, i1 } %62, 1
  br i1 %64, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %65 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %52, i32 %63)
  %66 = extractvalue { i32, i1 } %65, 0
  %67 = extractvalue { i32, i1 } %65, 1
  br i1 %67, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  store i32 %66, i32* %total.addr, align 4
  br label %for.inc

for.inc:
  %68 = load i32, i32* %k.addr, align 4
  %69 = add nsw i32 %68, 1
  store i32 %69, i32* %k.addr, align 4
  br label %for.cond

for.end:
  %70 = load i32, i32* %f.addr, align 4
  %71 = call i8* @nish_str_from_i32(i32 %70)
  %72 = call i8* @nish_str_concat(i8* %71, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %73 = load i32, i32* %total.addr, align 4
  %74 = call i8* @nish_str_from_i32(i32 %73)
  %75 = call i8* @nish_str_concat(i8* %72, i8* %74)
  call void @nish_print(i8* %75)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!22, !23, !24, !25, !26}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"Item", !2, i64 0}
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
!15 = !{!"element i32", !1, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{!"element i8", !1, i64 0}
!18 = !{!17, !17, i64 0}
!19 = !{!"element ptr", !1, i64 0}
!20 = !{!19, !19, i64 0}
!21 = !{!12, !10, i64 8}
!22 = !{i32 8, !"cf-protection-branch", i32 1}
!23 = !{i32 8, !"cf-protection-return", i32 1}
!24 = !{i32 8, !"branch-target-enforcement", i32 1}
!25 = !{i32 8, !"sign-return-address", i32 1}
!26 = !{i32 4, !"probe-stack", !"inline-asm"}
