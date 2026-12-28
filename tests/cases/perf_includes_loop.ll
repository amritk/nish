%struct.Spot = type { i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"c\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"abc\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"z\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #5
declare i64 @nish_str_index_of(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #5
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare void @nish_panic_index(i64 noundef, i64 noundef) #6
declare extern_weak void @nish_panic_overflow(i32 noundef) #6
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #7

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #8 {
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

define internal noundef i32 @shared(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %ys) #0 {
entry:
  %n.addr = alloca i32, align 4
  %y.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %idx.at = alloca i64, align 8
  store i32 0, i32* %n.addr, align 4
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %0 = load i64, i64* %forof.idx, align 8
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %ys, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = icmp ult i64 %0, %2
  br i1 %3, label %forof.body, label %forof.end

forof.body:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %ys, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = bitcast i8* %5 to i8**
  %7 = getelementptr inbounds i8*, i8** %6, i64 %0
  %8 = load i8*, i8** %7, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i8* %8, i8** %y.addr, align 8
  %9 = load i8*, i8** %y.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %12 = load i64, i64* %idx.at, align 8
  %13 = icmp ult i64 %12, %11
  br i1 %13, label %idx.test, label %idx.miss

idx.test:
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = bitcast i8* %15 to i8**
  %17 = getelementptr inbounds i8*, i8** %16, i64 %12
  %18 = load i8*, i8** %17, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %19 = call zeroext i1 @nish_str_eq(i8* %18, i8* %9)
  br i1 %19, label %idx.found, label %idx.next

idx.next:
  %20 = add i64 %12, 1
  store i64 %20, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %21 = phi i1 [ true, %idx.test ], [ false, %idx.miss ]
  br i1 %21, label %if.then, label %if.end

if.then:
  %22 = load i32, i32* %n.addr, align 4
  %23 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %22, i32 1)
  %24 = extractvalue { i32, i1 } %23, 0
  %25 = extractvalue { i32, i1 } %23, 1
  br i1 %25, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %24, i32* %n.addr, align 4
  br label %if.end

if.end:
  br label %forof.inc

forof.inc:
  %26 = load i64, i64* %forof.idx, align 8
  %27 = add i64 %26, 1
  store i64 %27, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %28 = load i32, i32* %n.addr, align 4
  ret i32 %28

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @unique(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %ys) #0 {
entry:
  %seen.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %y.addr = alloca i32, align 4
  %forof.idx = alloca i64, align 8
  %idx.at = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %seen.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %3 = load i64, i64* %forof.idx, align 8
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %ys, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = icmp ult i64 %3, %5
  br i1 %6, label %forof.body, label %forof.end

forof.body:
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %ys, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %9 = bitcast i8* %8 to i32*
  %10 = getelementptr inbounds i32, i32* %9, i64 %3
  %11 = load i32, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store i32 %11, i32* %y.addr, align 4
  %12 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %13 = load i32, i32* %y.addr, align 4
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  %15 = load i64, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %16 = load i64, i64* %idx.at, align 8
  %17 = icmp ult i64 %16, %15
  br i1 %17, label %idx.test, label %idx.miss

idx.test:
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %20 = bitcast i8* %19 to i32*
  %21 = getelementptr inbounds i32, i32* %20, i64 %16
  %22 = load i32, i32* %21, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %23 = icmp eq i32 %22, %13
  br i1 %23, label %idx.found, label %idx.next

idx.next:
  %24 = add i64 %16, 1
  store i64 %24, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %25 = phi i1 [ true, %idx.test ], [ false, %idx.miss ]
  %26 = xor i1 %25, true
  br i1 %26, label %if.then, label %if.end

if.then:
  %27 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %28 = load i32, i32* %y.addr, align 4
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 0
  %30 = load i64, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 1
  %32 = load i64, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %33 = icmp eq i64 %30, %32
  br i1 %33, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %27, i64 4)
  br label %push.store

push.store:
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %36 = bitcast i8* %35 to i32*
  %37 = getelementptr inbounds i32, i32* %36, i64 %30
  store i32 %28, i32* %37, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %38 = add i64 %30, 1
  store i64 %38, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %39 = trunc i64 %38 to i32
  br label %if.end

if.end:
  br label %forof.inc

forof.inc:
  %40 = load i64, i64* %forof.idx, align 8
  %41 = add i64 %40, 1
  store i64 %41, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %42 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 0
  %44 = load i64, i64* %43, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %45 = trunc i64 %44 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %45
}

define internal noundef i32 @repeats(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #1 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %idx.at = alloca i64, align 8
  store i32 0, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = trunc i64 %1 to i32
  %6 = icmp slt i32 %4, %5
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load i32, i32* %n.addr, align 4
  %8 = load i32, i32* %i.addr, align 4
  %9 = sext i32 %8 to i64
  %10 = bitcast i8* %3 to i32*
  %11 = getelementptr inbounds i32, i32* %10, i64 %9
  %12 = load i32, i32* %11, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %14 = load i64, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %15 = load i64, i64* %idx.at, align 8
  %16 = icmp ult i64 %15, %14
  br i1 %16, label %idx.test, label %idx.miss

idx.test:
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %19 = bitcast i8* %18 to i32*
  %20 = getelementptr inbounds i32, i32* %19, i64 %15
  %21 = load i32, i32* %20, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %22 = icmp eq i32 %21, %12
  br i1 %22, label %idx.found, label %idx.next

idx.next:
  %23 = add i64 %15, 1
  store i64 %23, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %24 = phi i1 [ true, %idx.test ], [ false, %idx.miss ]
  br i1 %24, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %25 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  %26 = add nsw i32 %7, %25
  store i32 %26, i32* %n.addr, align 4
  br label %for.inc

for.inc:
  %27 = load i32, i32* %i.addr, align 4
  %28 = add nsw i32 %27, 1
  store i32 %28, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %29 = load i32, i32* %n.addr, align 4
  ret i32 %29
}

define internal noundef i32 @ownPass(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %rows) #0 {
entry:
  %n.addr = alloca i32, align 4
  %row.addr = alloca %struct.nish_array*, align 8
  %forof.idx = alloca i64, align 8
  %idx.at = alloca i64, align 8
  store i32 0, i32* %n.addr, align 4
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %0 = load i64, i64* %forof.idx, align 8
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %rows, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = icmp ult i64 %0, %2
  br i1 %3, label %forof.body, label %forof.end

forof.body:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %rows, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = bitcast i8* %5 to %struct.nish_array**
  %7 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %6, i64 %0
  %8 = load %struct.nish_array*, %struct.nish_array** %7, align 8, !alias.scope !4, !noalias !3, !tbaa !13, !nonnull !17, !dereferenceable !18, !align !19
  store %struct.nish_array* %8, %struct.nish_array** %row.addr, align 8
  %9 = load i32, i32* %n.addr, align 4
  %10 = load %struct.nish_array*, %struct.nish_array** %row.addr, align 8
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %13 = load i64, i64* %idx.at, align 8
  %14 = icmp ult i64 %13, %12
  br i1 %14, label %idx.test, label %idx.miss

idx.test:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %17 = bitcast i8* %16 to i32*
  %18 = getelementptr inbounds i32, i32* %17, i64 %13
  %19 = load i32, i32* %18, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %20 = icmp eq i32 %19, 1
  br i1 %20, label %idx.found, label %idx.next

idx.next:
  %21 = add i64 %13, 1
  store i64 %21, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %22 = phi i1 [ true, %idx.test ], [ false, %idx.miss ]
  br i1 %22, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %23 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  %24 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %9, i32 %23)
  %25 = extractvalue { i32, i1 } %24, 0
  %26 = extractvalue { i32, i1 } %24, 1
  br i1 %26, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %25, i32* %n.addr, align 4
  br label %forof.inc

forof.inc:
  %27 = load i64, i64* %forof.idx, align 8
  %28 = add i64 %27, 1
  store i64 %28, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %29 = load i32, i32* %n.addr, align 4
  ret i32 %29

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @drained(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #0 {
entry:
  %n.addr = alloca i32, align 4
  %idx.at = alloca i64, align 8
  store i32 0, i32* %n.addr, align 4
  br label %while.cond

while.cond:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = icmp sgt i32 %2, 0
  br i1 %3, label %land.rhs, label %land.end

land.rhs:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %6 = load i64, i64* %idx.at, align 8
  %7 = icmp ult i64 %6, %5
  br i1 %7, label %idx.test, label %idx.miss

idx.test:
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %10 = bitcast i8* %9 to i32*
  %11 = getelementptr inbounds i32, i32* %10, i64 %6
  %12 = load i32, i32* %11, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %13 = icmp eq i32 %12, 1
  br i1 %13, label %idx.found, label %idx.next

idx.next:
  %14 = add i64 %6, 1
  store i64 %14, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %15 = phi i1 [ true, %idx.test ], [ false, %idx.miss ]
  br label %land.end

land.end:
  %16 = phi i1 [ false, %while.cond ], [ %15, %idx.found ]
  br i1 %16, label %while.body, label %while.end

while.body:
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %18 = load i64, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %19 = icmp eq i64 %18, 0
  br i1 %19, label %pop.empty, label %pop.ok

pop.empty:
  call void @nish_panic_index(i64 0, i64 0)
  unreachable

pop.ok:
  %20 = sub i64 %18, 1
  store i64 %20, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %23 = bitcast i8* %22 to i32*
  %24 = getelementptr inbounds i32, i32* %23, i64 %20
  %25 = load i32, i32* %24, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %26 = load i32, i32* %n.addr, align 4
  %27 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %26, i32 1)
  %28 = extractvalue { i32, i1 } %27, 0
  %29 = extractvalue { i32, i1 } %27, 1
  br i1 %29, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %28, i32* %n.addr, align 4
  br label %while.cond

while.end:
  %30 = load i32, i32* %n.addr, align 4
  ret i32 %30

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @stored(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #0 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %idx.at = alloca i64, align 8
  store i32 0, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = trunc i64 %1 to i32
  %6 = icmp slt i32 %4, %5
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load i32, i32* %i.addr, align 4
  %8 = sext i32 %7 to i64
  %9 = load i32, i32* %i.addr, align 4
  %10 = bitcast i8* %3 to i32*
  %11 = getelementptr inbounds i32, i32* %10, i64 %8
  store i32 %9, i32* %11, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %12 = load i32, i32* %n.addr, align 4
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %14 = load i64, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %15 = load i64, i64* %idx.at, align 8
  %16 = icmp ult i64 %15, %14
  br i1 %16, label %idx.test, label %idx.miss

idx.test:
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %19 = bitcast i8* %18 to i32*
  %20 = getelementptr inbounds i32, i32* %19, i64 %15
  %21 = load i32, i32* %20, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %22 = icmp eq i32 %21, 2
  br i1 %22, label %idx.found, label %idx.next

idx.next:
  %23 = add i64 %15, 1
  store i64 %23, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %24 = phi i1 [ true, %idx.test ], [ false, %idx.miss ]
  br i1 %24, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %25 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  %26 = add nsw i32 %12, %25
  store i32 %26, i32* %n.addr, align 4
  br label %for.inc

for.inc:
  %27 = load i32, i32* %i.addr, align 4
  %28 = add nsw i32 %27, 1
  store i32 %28, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %29 = load i32, i32* %n.addr, align 4
  ret i32 %29
}

define internal void @touch(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #2 {
entry:
  %fill.at = alloca i64, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %fill.at, align 8
  br label %fill.cond

fill.cond:
  %2 = load i64, i64* %fill.at, align 8
  %3 = icmp slt i64 %2, %1
  br i1 %3, label %fill.body, label %fill.end

fill.body:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = bitcast i8* %5 to i32*
  %7 = getelementptr inbounds i32, i32* %6, i64 %2
  store i32 4, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %8 = add i64 %2, 1
  store i64 %8, i64* %fill.at, align 8
  br label %fill.cond

fill.end:
  ret void
}

define internal noundef i32 @handed(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #2 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %idx.at = alloca i64, align 8
  store i32 0, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 3
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = load i32, i32* %n.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %5 = load i64, i64* %idx.at, align 8
  %6 = icmp ult i64 %5, %4
  br i1 %6, label %idx.test, label %idx.miss

idx.test:
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %9 = bitcast i8* %8 to i32*
  %10 = getelementptr inbounds i32, i32* %9, i64 %5
  %11 = load i32, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %12 = icmp eq i32 %11, 4
  br i1 %12, label %idx.found, label %idx.next

idx.next:
  %13 = add i64 %5, 1
  store i64 %13, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %14 = phi i1 [ true, %idx.test ], [ false, %idx.miss ]
  br i1 %14, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %15 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  %16 = add nsw i32 %2, %15
  store i32 %16, i32* %n.addr, align 4
  call void @touch(%struct.nish_array* %xs)
  br label %for.inc

for.inc:
  %17 = load i32, i32* %i.addr, align 4
  %18 = add nsw i32 %17, 1
  store i32 %18, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %19 = load i32, i32* %n.addr, align 4
  ret i32 %19
}

define internal noundef i32 @inline(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %spots, %struct.Spot* noundef nonnull readonly align 4 dereferenceable(4) nocapture %s) #3 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %idx.at = alloca i64, align 8
  store i32 0, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 3
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = load i32, i32* %n.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %spots, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %5 = load i64, i64* %idx.at, align 8
  %6 = icmp ult i64 %5, %4
  br i1 %6, label %idx.test, label %idx.miss

idx.test:
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %spots, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %9 = bitcast i8* %8 to %struct.Spot*
  %10 = getelementptr inbounds %struct.Spot, %struct.Spot* %9, i64 %5
  %11 = icmp eq %struct.Spot* %10, %s
  br i1 %11, label %idx.found, label %idx.next

idx.next:
  %12 = add i64 %5, 1
  store i64 %12, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %13 = phi i1 [ true, %idx.test ], [ false, %idx.miss ]
  br i1 %13, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %14 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  %15 = add nsw i32 %2, %14
  store i32 %15, i32* %n.addr, align 4
  br label %for.inc

for.inc:
  %16 = load i32, i32* %i.addr, align 4
  %17 = add nsw i32 %16, 1
  store i32 %17, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %18 = load i32, i32* %n.addr, align 4
  ret i32 %18
}

define internal noundef i32 @text(i8* noundef nonnull noalias readonly align 8 nocapture %s, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %parts) #0 {
entry:
  %n.addr = alloca i32, align 4
  %part.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  store i32 0, i32* %n.addr, align 4
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %0 = load i64, i64* %forof.idx, align 8
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %parts, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = icmp ult i64 %0, %2
  br i1 %3, label %forof.body, label %forof.end

forof.body:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %parts, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = bitcast i8* %5 to i8**
  %7 = getelementptr inbounds i8*, i8** %6, i64 %0
  %8 = load i8*, i8** %7, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i8* %8, i8** %part.addr, align 8
  %9 = load i32, i32* %n.addr, align 4
  %10 = load i8*, i8** %part.addr, align 8
  %11 = call i64 @nish_str_index_of(i8* %s, i8* %10)
  %12 = icmp sge i64 %11, 0
  br i1 %12, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %13 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  %14 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %9, i32 %13)
  %15 = extractvalue { i32, i1 } %14, 0
  %16 = extractvalue { i32, i1 } %14, 1
  br i1 %16, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %15, i32* %n.addr, align 4
  br label %forof.inc

forof.inc:
  %17 = load i64, i64* %forof.idx, align 8
  %18 = add i64 %17, 1
  store i64 %18, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %19 = load i32, i32* %n.addr, align 4
  ret i32 %19

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @keptRead(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %ys) #0 {
entry:
  call void @nish.forEach$i32$fn.15.keptRead$arrow0(%struct.nish_array* %ys, %struct.nish_array* %xs)
  ret void
}

define internal void @keptPush(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %ys) #0 {
entry:
  call void @nish.forEach$i32$fn.15.keptPush$arrow0(%struct.nish_array* %ys, %struct.nish_array* %xs)
  ret void
}

define internal void @keptDrained(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %ys) #0 {
entry:
  call void @nish.forEach$i32$fn.18.keptDrained$arrow0(%struct.nish_array* %ys, %struct.nish_array* %xs)
  ret void
}

define internal void @keptStored(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %ys) #0 {
entry:
  call void @nish.forEach$i32$fn.17.keptStored$arrow0(%struct.nish_array* %ys, %struct.nish_array* %xs)
  ret void
}

define internal void @keptHanded(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %ys) #0 {
entry:
  call void @nish.forEach$i32$fn.17.keptHanded$arrow0(%struct.nish_array* %ys, %struct.nish_array* %xs)
  ret void
}

define internal void @keptWalked(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %ys) #0 {
entry:
  call void @nish.forEach$i32$fn.17.keptWalked$arrow0(%struct.nish_array* %ys, %struct.nish_array* %xs)
  ret void
}

define void @nish_main() #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i8*], align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [2 x i8*], align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [3 x i32], align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [3 x i32], align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [2 x %struct.nish_array*], align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [3 x i32], align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [3 x i32], align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [2 x i32], align 8
  %spots.addr = alloca %struct.nish_array*, align 8
  %Spot.obj = alloca %struct.Spot, align 8
  %arr.hdr.8 = alloca %struct.nish_array, align 8
  %arr.data.8 = alloca [1 x %struct.Spot], align 8
  %Spot.obj.1 = alloca %struct.Spot, align 8
  %arr.hdr.9 = alloca %struct.nish_array, align 8
  %arr.data.9 = alloca [2 x i8*], align 8
  %once.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.10 = alloca %struct.nish_array, align 8
  %arr.data.10 = alloca [1 x i32], align 8
  %idx.at = alloca i64, align 8
  %arr.hdr.11 = alloca %struct.nish_array, align 8
  %arr.data.11 = alloca [2 x i32], align 8
  %arr.hdr.12 = alloca %struct.nish_array, align 8
  %arr.data.12 = alloca [1 x i32], align 8
  %grown.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.13 = alloca %struct.nish_array, align 8
  %arr.data.13 = alloca [1 x i32], align 8
  %arr.hdr.14 = alloca %struct.nish_array, align 8
  %arr.data.14 = alloca [2 x i32], align 8
  %arr.hdr.15 = alloca %struct.nish_array, align 8
  %arr.data.15 = alloca [3 x i32], align 8
  %arr.hdr.16 = alloca %struct.nish_array, align 8
  %arr.data.16 = alloca [2 x i32], align 8
  %arr.hdr.17 = alloca %struct.nish_array, align 8
  %arr.data.17 = alloca [2 x i32], align 8
  %arr.hdr.18 = alloca %struct.nish_array, align 8
  %arr.data.18 = alloca [1 x i32], align 8
  %arr.hdr.19 = alloca %struct.nish_array, align 8
  %arr.data.19 = alloca [2 x i32], align 8
  %arr.hdr.20 = alloca %struct.nish_array, align 8
  %arr.data.20 = alloca [1 x i32], align 8
  %arr.hdr.21 = alloca %struct.nish_array, align 8
  %arr.data.21 = alloca [1 x i32], align 8
  %arr.hdr.22 = alloca %struct.nish_array, align 8
  %arr.data.22 = alloca [1 x i32], align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = bitcast [2 x i8*]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = bitcast i8* %2 to i8**
  %5 = getelementptr inbounds i8*, i8** %4, i64 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*), i8** %5, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %6 = getelementptr inbounds i8*, i8** %4, i64 1
  store i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i8** %6, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 2, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 2, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %9 = bitcast [2 x i8*]* %arr.data.1 to i8*
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %9, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %11 = bitcast i8* %9 to i8**
  %12 = getelementptr inbounds i8*, i8** %11, i64 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i8** %12, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %13 = getelementptr inbounds i8*, i8** %11, i64 1
  store i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*), i8** %13, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %14 = call i32 @shared(%struct.nish_array* %arr.hdr, %struct.nish_array* %arr.hdr.1)
  %15 = call i8* @nish_str_from_i32(i32 %14)
  call void @nish_print(i8* %15)
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 3, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 3, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %18 = bitcast [3 x i32]* %arr.data.2 to i8*
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %18, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %20 = bitcast i8* %18 to i32*
  %21 = getelementptr inbounds i32, i32* %20, i64 0
  store i32 1, i32* %21, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %22 = getelementptr inbounds i32, i32* %20, i64 1
  store i32 2, i32* %22, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %23 = getelementptr inbounds i32, i32* %20, i64 2
  store i32 1, i32* %23, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %24 = call i32 @unique(%struct.nish_array* %arr.hdr.2)
  %25 = call i8* @nish_str_from_i32(i32 %24)
  call void @nish_print(i8* %25)
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 3, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 3, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %28 = bitcast [3 x i32]* %arr.data.3 to i8*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %28, i8** %29, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %30 = bitcast i8* %28 to i32*
  %31 = getelementptr inbounds i32, i32* %30, i64 0
  store i32 5, i32* %31, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %32 = getelementptr inbounds i32, i32* %30, i64 1
  store i32 6, i32* %32, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %33 = getelementptr inbounds i32, i32* %30, i64 2
  store i32 5, i32* %33, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %34 = call i32 @repeats(%struct.nish_array* %arr.hdr.3)
  %35 = call i8* @nish_str_from_i32(i32 %34)
  call void @nish_print(i8* %35)
  %36 = call i8* @nish_alloc_struct(i64 24)
  %37 = bitcast i8* %36 to %struct.nish_array*
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 0
  store i64 1, i64* %38, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 1
  store i64 1, i64* %39, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %40 = call i8* @nish_alloc_struct(i64 4)
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 2
  store i8* %40, i8** %41, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %42 = bitcast i8* %40 to i32*
  %43 = getelementptr inbounds i32, i32* %42, i64 0
  store i32 1, i32* %43, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %44 = call i8* @nish_alloc_struct(i64 24)
  %45 = bitcast i8* %44 to %struct.nish_array*
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 0
  store i64 1, i64* %46, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 1
  store i64 1, i64* %47, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %48 = call i8* @nish_alloc_struct(i64 4)
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 2
  store i8* %48, i8** %49, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %50 = bitcast i8* %48 to i32*
  %51 = getelementptr inbounds i32, i32* %50, i64 0
  store i32 2, i32* %51, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 2, i64* %52, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 2, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %54 = bitcast [2 x %struct.nish_array*]* %arr.data.4 to i8*
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %54, i8** %55, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %56 = bitcast i8* %54 to %struct.nish_array**
  %57 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %56, i64 0
  store %struct.nish_array* %37, %struct.nish_array** %57, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %58 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %56, i64 1
  store %struct.nish_array* %45, %struct.nish_array** %58, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %59 = call i32 @ownPass(%struct.nish_array* %arr.hdr.4)
  %60 = call i8* @nish_str_from_i32(i32 %59)
  call void @nish_print(i8* %60)
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 3, i64* %61, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 3, i64* %62, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %63 = bitcast [3 x i32]* %arr.data.5 to i8*
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %63, i8** %64, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %65 = bitcast i8* %63 to i32*
  %66 = getelementptr inbounds i32, i32* %65, i64 0
  store i32 1, i32* %66, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %67 = getelementptr inbounds i32, i32* %65, i64 1
  store i32 2, i32* %67, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %68 = getelementptr inbounds i32, i32* %65, i64 2
  store i32 3, i32* %68, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %69 = call i32 @drained(%struct.nish_array* %arr.hdr.5)
  %70 = call i8* @nish_str_from_i32(i32 %69)
  call void @nish_print(i8* %70)
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 3, i64* %71, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 3, i64* %72, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %73 = bitcast [3 x i32]* %arr.data.6 to i8*
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %73, i8** %74, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %75 = bitcast i8* %73 to i32*
  %76 = getelementptr inbounds i32, i32* %75, i64 0
  store i32 0, i32* %76, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %77 = getelementptr inbounds i32, i32* %75, i64 1
  store i32 0, i32* %77, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %78 = getelementptr inbounds i32, i32* %75, i64 2
  store i32 0, i32* %78, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %79 = call i32 @stored(%struct.nish_array* %arr.hdr.6)
  %80 = call i8* @nish_str_from_i32(i32 %79)
  call void @nish_print(i8* %80)
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 2, i64* %81, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 2, i64* %82, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %83 = bitcast [2 x i32]* %arr.data.7 to i8*
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %83, i8** %84, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %85 = bitcast i8* %83 to i32*
  %86 = getelementptr inbounds i32, i32* %85, i64 0
  store i32 1, i32* %86, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %87 = getelementptr inbounds i32, i32* %85, i64 1
  store i32 2, i32* %87, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %88 = call i32 @handed(%struct.nish_array* %arr.hdr.7)
  %89 = call i8* @nish_str_from_i32(i32 %88)
  call void @nish_print(i8* %89)
  %90 = getelementptr inbounds %struct.Spot, %struct.Spot* %Spot.obj, i32 0, i32 0
  store i32 1, i32* %90, align 4
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 1, i64* %91, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 1, i64* %92, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %93 = bitcast [1 x %struct.Spot]* %arr.data.8 to i8*
  %94 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %93, i8** %94, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %95 = bitcast i8* %93 to %struct.Spot*
  %96 = getelementptr inbounds %struct.Spot, %struct.Spot* %95, i64 0
  %97 = bitcast %struct.Spot* %96 to i8*
  %98 = bitcast %struct.Spot* %Spot.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %97, i8* align 4 %98, i64 4, i1 false), !alias.scope !4, !noalias !3
  store %struct.nish_array* %arr.hdr.8, %struct.nish_array** %spots.addr, align 8
  %99 = load %struct.nish_array*, %struct.nish_array** %spots.addr, align 8
  %100 = getelementptr inbounds %struct.Spot, %struct.Spot* %Spot.obj.1, i32 0, i32 0
  store i32 1, i32* %100, align 4
  %101 = call i32 @inline(%struct.nish_array* %99, %struct.Spot* %Spot.obj.1)
  %102 = call i8* @nish_str_from_i32(i32 %101)
  call void @nish_print(i8* %102)
  %103 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 2, i64* %103, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %104 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 2, i64* %104, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %105 = bitcast [2 x i8*]* %arr.data.9 to i8*
  %106 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %105, i8** %106, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %107 = bitcast i8* %105 to i8**
  %108 = getelementptr inbounds i8*, i8** %107, i64 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*), i8** %108, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %109 = getelementptr inbounds i8*, i8** %107, i64 1
  store i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*), i8** %109, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %110 = call i32 @text(i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*), %struct.nish_array* %arr.hdr.9)
  %111 = call i8* @nish_str_from_i32(i32 %110)
  call void @nish_print(i8* %111)
  %112 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 0
  store i64 1, i64* %112, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %113 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 1
  store i64 1, i64* %113, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %114 = bitcast [1 x i32]* %arr.data.10 to i8*
  %115 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 2
  store i8* %114, i8** %115, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %116 = bitcast i8* %114 to i32*
  %117 = getelementptr inbounds i32, i32* %116, i64 0
  store i32 1, i32* %117, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.10, %struct.nish_array** %once.addr, align 8
  %118 = load %struct.nish_array*, %struct.nish_array** %once.addr, align 8
  %119 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %118, i64 0, i32 0
  %120 = load i64, i64* %119, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %121 = load i64, i64* %idx.at, align 8
  %122 = icmp ult i64 %121, %120
  br i1 %122, label %idx.test, label %idx.miss

idx.test:
  %123 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %118, i64 0, i32 2
  %124 = load i8*, i8** %123, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %125 = bitcast i8* %124 to i32*
  %126 = getelementptr inbounds i32, i32* %125, i64 %121
  %127 = load i32, i32* %126, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %128 = icmp eq i32 %127, 1
  br i1 %128, label %idx.found, label %idx.next

idx.next:
  %129 = add i64 %121, 1
  store i64 %129, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %130 = phi i1 [ true, %idx.test ], [ false, %idx.miss ]
  %131 = select i1 %130, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  call void @nish_print(i8* %131)
  %132 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 0
  store i64 2, i64* %132, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %133 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 1
  store i64 2, i64* %133, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %134 = bitcast [2 x i32]* %arr.data.11 to i8*
  %135 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 2
  store i8* %134, i8** %135, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %136 = bitcast i8* %134 to i32*
  %137 = getelementptr inbounds i32, i32* %136, i64 0
  store i32 1, i32* %137, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %138 = getelementptr inbounds i32, i32* %136, i64 1
  store i32 2, i32* %138, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %139 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 0
  store i64 1, i64* %139, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %140 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 1
  store i64 1, i64* %140, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %141 = bitcast [1 x i32]* %arr.data.12 to i8*
  %142 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 2
  store i8* %141, i8** %142, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %143 = bitcast i8* %141 to i32*
  %144 = getelementptr inbounds i32, i32* %143, i64 0
  store i32 2, i32* %144, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  call void @keptRead(%struct.nish_array* %arr.hdr.11, %struct.nish_array* %arr.hdr.12)
  %145 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 0
  store i64 1, i64* %145, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %146 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 1
  store i64 1, i64* %146, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %147 = bitcast [1 x i32]* %arr.data.13 to i8*
  %148 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 2
  store i8* %147, i8** %148, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %149 = bitcast i8* %147 to i32*
  %150 = getelementptr inbounds i32, i32* %149, i64 0
  store i32 1, i32* %150, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.13, %struct.nish_array** %grown.addr, align 8
  %151 = load %struct.nish_array*, %struct.nish_array** %grown.addr, align 8
  %152 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 0
  store i64 2, i64* %152, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %153 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 1
  store i64 2, i64* %153, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %154 = bitcast [2 x i32]* %arr.data.14 to i8*
  %155 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 2
  store i8* %154, i8** %155, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %156 = bitcast i8* %154 to i32*
  %157 = getelementptr inbounds i32, i32* %156, i64 0
  store i32 2, i32* %157, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %158 = getelementptr inbounds i32, i32* %156, i64 1
  store i32 3, i32* %158, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  call void @keptPush(%struct.nish_array* %151, %struct.nish_array* %arr.hdr.14)
  %159 = load %struct.nish_array*, %struct.nish_array** %grown.addr, align 8
  %160 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %159, i64 0, i32 0
  %161 = load i64, i64* %160, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %162 = trunc i64 %161 to i32
  %163 = call i8* @nish_str_from_i32(i32 %162)
  call void @nish_print(i8* %163)
  %164 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 0
  store i64 3, i64* %164, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %165 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 1
  store i64 3, i64* %165, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %166 = bitcast [3 x i32]* %arr.data.15 to i8*
  %167 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 2
  store i8* %166, i8** %167, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %168 = bitcast i8* %166 to i32*
  %169 = getelementptr inbounds i32, i32* %168, i64 0
  store i32 1, i32* %169, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %170 = getelementptr inbounds i32, i32* %168, i64 1
  store i32 2, i32* %170, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %171 = getelementptr inbounds i32, i32* %168, i64 2
  store i32 3, i32* %171, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %172 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 0
  store i64 2, i64* %172, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %173 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 1
  store i64 2, i64* %173, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %174 = bitcast [2 x i32]* %arr.data.16 to i8*
  %175 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 2
  store i8* %174, i8** %175, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %176 = bitcast i8* %174 to i32*
  %177 = getelementptr inbounds i32, i32* %176, i64 0
  store i32 3, i32* %177, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %178 = getelementptr inbounds i32, i32* %176, i64 1
  store i32 2, i32* %178, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  call void @keptDrained(%struct.nish_array* %arr.hdr.15, %struct.nish_array* %arr.hdr.16)
  %179 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 0
  store i64 2, i64* %179, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %180 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 1
  store i64 2, i64* %180, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %181 = bitcast [2 x i32]* %arr.data.17 to i8*
  %182 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 2
  store i8* %181, i8** %182, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %183 = bitcast i8* %181 to i32*
  %184 = getelementptr inbounds i32, i32* %183, i64 0
  store i32 1, i32* %184, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %185 = getelementptr inbounds i32, i32* %183, i64 1
  store i32 2, i32* %185, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %186 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.18, i64 0, i32 0
  store i64 1, i64* %186, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %187 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.18, i64 0, i32 1
  store i64 1, i64* %187, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %188 = bitcast [1 x i32]* %arr.data.18 to i8*
  %189 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.18, i64 0, i32 2
  store i8* %188, i8** %189, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %190 = bitcast i8* %188 to i32*
  %191 = getelementptr inbounds i32, i32* %190, i64 0
  store i32 2, i32* %191, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  call void @keptStored(%struct.nish_array* %arr.hdr.17, %struct.nish_array* %arr.hdr.18)
  %192 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.19, i64 0, i32 0
  store i64 2, i64* %192, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %193 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.19, i64 0, i32 1
  store i64 2, i64* %193, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %194 = bitcast [2 x i32]* %arr.data.19 to i8*
  %195 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.19, i64 0, i32 2
  store i8* %194, i8** %195, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %196 = bitcast i8* %194 to i32*
  %197 = getelementptr inbounds i32, i32* %196, i64 0
  store i32 1, i32* %197, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %198 = getelementptr inbounds i32, i32* %196, i64 1
  store i32 2, i32* %198, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %199 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.20, i64 0, i32 0
  store i64 1, i64* %199, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %200 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.20, i64 0, i32 1
  store i64 1, i64* %200, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %201 = bitcast [1 x i32]* %arr.data.20 to i8*
  %202 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.20, i64 0, i32 2
  store i8* %201, i8** %202, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %203 = bitcast i8* %201 to i32*
  %204 = getelementptr inbounds i32, i32* %203, i64 0
  store i32 2, i32* %204, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  call void @keptHanded(%struct.nish_array* %arr.hdr.19, %struct.nish_array* %arr.hdr.20)
  %205 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.21, i64 0, i32 0
  store i64 1, i64* %205, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %206 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.21, i64 0, i32 1
  store i64 1, i64* %206, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %207 = bitcast [1 x i32]* %arr.data.21 to i8*
  %208 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.21, i64 0, i32 2
  store i8* %207, i8** %208, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %209 = bitcast i8* %207 to i32*
  %210 = getelementptr inbounds i32, i32* %209, i64 0
  store i32 7, i32* %210, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %211 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.22, i64 0, i32 0
  store i64 1, i64* %211, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %212 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.22, i64 0, i32 1
  store i64 1, i64* %212, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %213 = bitcast [1 x i32]* %arr.data.22 to i8*
  %214 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.22, i64 0, i32 2
  store i8* %213, i8** %214, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %215 = bitcast i8* %213 to i32*
  %216 = getelementptr inbounds i32, i32* %215, i64 0
  store i32 7, i32* %216, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  call void @keptWalked(%struct.nish_array* %arr.hdr.21, %struct.nish_array* %arr.hdr.22)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define hidden void @keptRead$arrow0(i32 noundef %y, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #0 {
entry:
  %i.addr = alloca i32, align 4
  %idx.at = alloca i64, align 8
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = trunc i64 %1 to i32
  %6 = icmp slt i32 %4, %5
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load i32, i32* %i.addr, align 4
  %8 = sext i32 %7 to i64
  %9 = bitcast i8* %3 to i32*
  %10 = getelementptr inbounds i32, i32* %9, i64 %8
  %11 = load i32, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %12 = icmp eq i32 %11, %y
  br i1 %12, label %land.rhs, label %land.end

land.rhs:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %14 = load i64, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %15 = load i64, i64* %idx.at, align 8
  %16 = icmp ult i64 %15, %14
  br i1 %16, label %idx.test, label %idx.miss

idx.test:
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %19 = bitcast i8* %18 to i32*
  %20 = getelementptr inbounds i32, i32* %19, i64 %15
  %21 = load i32, i32* %20, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %22 = icmp eq i32 %21, %y
  br i1 %22, label %idx.found, label %idx.next

idx.next:
  %23 = add i64 %15, 1
  store i64 %23, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %24 = phi i1 [ true, %idx.test ], [ false, %idx.miss ]
  br label %land.end

land.end:
  %25 = phi i1 [ false, %for.body ], [ %24, %idx.found ]
  %26 = select i1 %25, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  call void @nish_print(i8* %26)
  br label %for.inc

for.inc:
  %27 = load i32, i32* %i.addr, align 4
  %28 = add nsw i32 %27, 1
  store i32 %28, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define hidden void @keptPush$arrow0(i32 noundef %y, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #2 {
entry:
  %i.addr = alloca i32, align 4
  %idx.at = alloca i64, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 2
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %4 = load i64, i64* %idx.at, align 8
  %5 = icmp ult i64 %4, %3
  br i1 %5, label %idx.test, label %idx.miss

idx.test:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %8 = bitcast i8* %7 to i32*
  %9 = getelementptr inbounds i32, i32* %8, i64 %4
  %10 = load i32, i32* %9, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %11 = icmp eq i32 %10, %y
  br i1 %11, label %idx.found, label %idx.next

idx.next:
  %12 = add i64 %4, 1
  store i64 %12, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %13 = phi i1 [ true, %idx.test ], [ false, %idx.miss ]
  %14 = xor i1 %13, true
  br i1 %14, label %if.then, label %if.end

if.then:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %16 = load i64, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  %18 = load i64, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %19 = icmp eq i64 %16, %18
  br i1 %19, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %xs, i64 4)
  br label %push.store

push.store:
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %22 = bitcast i8* %21 to i32*
  %23 = getelementptr inbounds i32, i32* %22, i64 %16
  store i32 %y, i32* %23, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %24 = add i64 %16, 1
  store i64 %24, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %25 = trunc i64 %24 to i32
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %26 = load i32, i32* %i.addr, align 4
  %27 = add nsw i32 %26, 1
  store i32 %27, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define hidden void @keptDrained$arrow0(i32 noundef %y, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #2 {
entry:
  %i.addr = alloca i32, align 4
  %idx.at = alloca i64, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 2
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = trunc i64 %3 to i32
  %5 = icmp sgt i32 %4, 0
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = sub i64 %7, 1
  store i64 %8, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %11 = bitcast i8* %10 to i32*
  %12 = getelementptr inbounds i32, i32* %11, i64 %8
  %13 = load i32, i32* %12, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  br label %if.end

if.end:
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %15 = load i64, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %16 = load i64, i64* %idx.at, align 8
  %17 = icmp ult i64 %16, %15
  br i1 %17, label %idx.test, label %idx.miss

idx.test:
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %20 = bitcast i8* %19 to i32*
  %21 = getelementptr inbounds i32, i32* %20, i64 %16
  %22 = load i32, i32* %21, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %23 = icmp eq i32 %22, %y
  br i1 %23, label %idx.found, label %idx.next

idx.next:
  %24 = add i64 %16, 1
  store i64 %24, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %25 = phi i1 [ true, %idx.test ], [ false, %idx.miss ]
  %26 = select i1 %25, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  call void @nish_print(i8* %26)
  br label %for.inc

for.inc:
  %27 = load i32, i32* %i.addr, align 4
  %28 = add nsw i32 %27, 1
  store i32 %28, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define hidden void @keptStored$arrow0(i32 noundef %y, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #0 {
entry:
  %i.addr = alloca i32, align 4
  %idx.at = alloca i64, align 8
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = trunc i64 %1 to i32
  %6 = icmp slt i32 %4, %5
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load i32, i32* %i.addr, align 4
  %8 = sext i32 %7 to i64
  %9 = bitcast i8* %3 to i32*
  %10 = getelementptr inbounds i32, i32* %9, i64 %8
  store i32 9, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %13 = load i64, i64* %idx.at, align 8
  %14 = icmp ult i64 %13, %12
  br i1 %14, label %idx.test, label %idx.miss

idx.test:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %17 = bitcast i8* %16 to i32*
  %18 = getelementptr inbounds i32, i32* %17, i64 %13
  %19 = load i32, i32* %18, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %20 = icmp eq i32 %19, %y
  br i1 %20, label %idx.found, label %idx.next

idx.next:
  %21 = add i64 %13, 1
  store i64 %21, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %22 = phi i1 [ true, %idx.test ], [ false, %idx.miss ]
  %23 = select i1 %22, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  call void @nish_print(i8* %23)
  br label %for.inc

for.inc:
  %24 = load i32, i32* %i.addr, align 4
  %25 = add nsw i32 %24, 1
  store i32 %25, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define hidden void @keptHanded$arrow0(i32 noundef %y, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #2 {
entry:
  %i.addr = alloca i32, align 4
  %idx.at = alloca i64, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 2
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %4 = load i64, i64* %idx.at, align 8
  %5 = icmp ult i64 %4, %3
  br i1 %5, label %idx.test, label %idx.miss

idx.test:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %8 = bitcast i8* %7 to i32*
  %9 = getelementptr inbounds i32, i32* %8, i64 %4
  %10 = load i32, i32* %9, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %11 = icmp eq i32 %10, %y
  br i1 %11, label %idx.found, label %idx.next

idx.next:
  %12 = add i64 %4, 1
  store i64 %12, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %13 = phi i1 [ true, %idx.test ], [ false, %idx.miss ]
  %14 = select i1 %13, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  call void @nish_print(i8* %14)
  call void @touch(%struct.nish_array* %xs)
  br label %for.inc

for.inc:
  %15 = load i32, i32* %i.addr, align 4
  %16 = add nsw i32 %15, 1
  store i32 %16, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define hidden void @keptWalked$arrow0(i32 noundef %y, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #2 {
entry:
  %i.addr = alloca i32, align 4
  %x.addr = alloca i32, align 4
  %forof.idx = alloca i64, align 8
  %idx.at = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 2
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %3 = load i8*, i8** %2, align 8
  %4 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %5 = load i64, i64* %4, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %6 = load i64, i64* %forof.idx, align 8
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = icmp ult i64 %6, %8
  br i1 %9, label %forof.body, label %forof.end

forof.body:
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %11 = load i8*, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %12 = bitcast i8* %11 to i32*
  %13 = getelementptr inbounds i32, i32* %12, i64 %6
  %14 = load i32, i32* %13, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store i32 %14, i32* %x.addr, align 4
  %15 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %16 = load i8*, i8** %15, align 8
  %17 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %18 = load i64, i64* %17, align 8
  %19 = load i32, i32* %x.addr, align 4
  %20 = call i8* @nish_str_from_i32(i32 %19)
  call void @nish_print(i8* %20)
  %21 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %22 = load i8*, i8** %21, align 8
  %23 = icmp eq i8* %22, %16
  br i1 %23, label %pass.rewind, label %pass.free

pass.rewind:
  %24 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %18, i64* %24, align 8
  br label %pass.done

pass.free:
  %25 = ptrtoint i8* %16 to i64
  %26 = add i64 %25, %18
  call void @nish_arena_release(i64 %26)
  br label %pass.done

pass.done:
  br label %forof.inc

forof.inc:
  %27 = load i64, i64* %forof.idx, align 8
  %28 = add i64 %27, 1
  store i64 %28, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %30 = load i64, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %31 = load i64, i64* %idx.at, align 8
  %32 = icmp ult i64 %31, %30
  br i1 %32, label %idx.test, label %idx.miss

idx.test:
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %35 = bitcast i8* %34 to i32*
  %36 = getelementptr inbounds i32, i32* %35, i64 %31
  %37 = load i32, i32* %36, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %38 = icmp eq i32 %37, %y
  br i1 %38, label %idx.found, label %idx.next

idx.next:
  %39 = add i64 %31, 1
  store i64 %39, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %40 = phi i1 [ true, %idx.test ], [ false, %idx.miss ]
  %41 = select i1 %40, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  call void @nish_print(i8* %41)
  %42 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %43 = load i8*, i8** %42, align 8
  %44 = icmp eq i8* %43, %3
  br i1 %44, label %pass.rewind.1, label %pass.free.1

pass.rewind.1:
  %45 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %5, i64* %45, align 8
  br label %pass.done.1

pass.free.1:
  %46 = ptrtoint i8* %3 to i64
  %47 = add i64 %46, %5
  call void @nish_arena_release(i64 %47)
  br label %pass.done.1

pass.done.1:
  br label %for.inc

for.inc:
  %48 = load i32, i32* %i.addr, align 4
  %49 = add nsw i32 %48, 1
  store i32 %49, i32* %i.addr, align 4
  br label %for.cond

for.end:
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

define internal void @nish.forEach$i32$fn.15.keptRead$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %cap.0) #0 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to i32*
  %17 = getelementptr inbounds i32, i32* %16, i64 %15
  %18 = load i32, i32* %17, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  call void @keptRead$arrow0(i32 %18, %struct.nish_array* %cap.0)
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @nish.forEach$i32$fn.15.keptPush$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %cap.0) #0 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = load i32, i32* %n.addr, align 4
  %5 = icmp slt i32 %3, %4
  br i1 %5, label %land.rhs, label %land.end

land.rhs:
  %6 = load i32, i32* %i.addr, align 4
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = trunc i64 %8 to i32
  %10 = icmp slt i32 %6, %9
  br label %land.end

land.end:
  %11 = phi i1 [ false, %for.cond ], [ %10, %land.rhs ]
  br i1 %11, label %for.body, label %for.end

for.body:
  %12 = load i32, i32* %i.addr, align 4
  %13 = sext i32 %12 to i64
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = bitcast i8* %15 to i32*
  %17 = getelementptr inbounds i32, i32* %16, i64 %13
  %18 = load i32, i32* %17, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  call void @keptPush$arrow0(i32 %18, %struct.nish_array* %cap.0)
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @nish.forEach$i32$fn.18.keptDrained$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %cap.0) #0 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = load i32, i32* %n.addr, align 4
  %5 = icmp slt i32 %3, %4
  br i1 %5, label %land.rhs, label %land.end

land.rhs:
  %6 = load i32, i32* %i.addr, align 4
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = trunc i64 %8 to i32
  %10 = icmp slt i32 %6, %9
  br label %land.end

land.end:
  %11 = phi i1 [ false, %for.cond ], [ %10, %land.rhs ]
  br i1 %11, label %for.body, label %for.end

for.body:
  %12 = load i32, i32* %i.addr, align 4
  %13 = sext i32 %12 to i64
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = bitcast i8* %15 to i32*
  %17 = getelementptr inbounds i32, i32* %16, i64 %13
  %18 = load i32, i32* %17, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  call void @keptDrained$arrow0(i32 %18, %struct.nish_array* %cap.0)
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @nish.forEach$i32$fn.17.keptStored$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %cap.0) #0 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to i32*
  %17 = getelementptr inbounds i32, i32* %16, i64 %15
  %18 = load i32, i32* %17, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  call void @keptStored$arrow0(i32 %18, %struct.nish_array* %cap.0)
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @nish.forEach$i32$fn.17.keptHanded$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %cap.0) #0 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to i32*
  %17 = getelementptr inbounds i32, i32* %16, i64 %15
  %18 = load i32, i32* %17, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  call void @keptHanded$arrow0(i32 %18, %struct.nish_array* %cap.0)
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @nish.forEach$i32$fn.17.keptWalked$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %cap.0) #0 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to i32*
  %17 = getelementptr inbounds i32, i32* %16, i64 %15
  %18 = load i32, i32* %17, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  call void @keptWalked$arrow0(i32 %18, %struct.nish_array* %cap.0)
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #6 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #7 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #8 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!20, !21, !22, !23, !24}
!0 = !{!"nish array"}
!1 = !{!"header", !0}
!2 = !{!"elements", !0}
!3 = !{!1}
!4 = !{!2}
!5 = !{!"nish TBAA"}
!6 = !{!"omnipotent char", !5, i64 0}
!7 = !{!"header i64", !6, i64 0}
!8 = !{!"header ptr", !6, i64 0}
!9 = !{!"array header", !7, i64 0, !7, i64 8, !8, i64 16}
!10 = !{!9, !7, i64 0}
!11 = !{!9, !8, i64 16}
!12 = !{!"element ptr", !6, i64 0}
!13 = !{!12, !12, i64 0}
!14 = !{!9, !7, i64 8}
!15 = !{!"element i32", !6, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{}
!18 = !{i64 24}
!19 = !{i64 8}
!20 = !{i32 8, !"cf-protection-branch", i32 1}
!21 = !{i32 8, !"cf-protection-return", i32 1}
!22 = !{i32 8, !"branch-target-enforcement", i32 1}
!23 = !{i32 8, !"sign-return-address", i32 1}
!24 = !{i32 4, !"probe-stack", !"inline-asm"}
