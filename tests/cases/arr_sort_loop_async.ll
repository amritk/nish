%struct.Shelf = type { %struct.nish_array* }
%struct.nish_array = type { i64, i64, i8* }
%frame.stored = type { i32, %struct.Shelf*, i32, %frame.stored.rest }
%frame.stored.rest = type { [0 x <2 x i64>], i32, i32, %struct.nish_array*, %struct.nish_array* }
%frame.storedDirectly = type { i32, %struct.Shelf*, i32, %frame.storedDirectly.rest }
%frame.storedDirectly.rest = type { [0 x <2 x i64>], i32, i32, %struct.nish_array* }
%frame.pick = type { i32, i32, %struct.nish_array*, %frame.pick.rest }
%frame.pick.rest = type { [0 x <2 x i64>], i32, %struct.nish_array* }
%frame.nish_main = type { i32, i32, %frame.nish_main.rest }
%frame.nish_main.rest = type { [4 x <2 x i64>], i32, i32, %struct.nish_array*, %struct.nish_array*, i64 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.trap()
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #3
declare noundef i64 @nish_arena_mark() #3
declare void @nish_arena_release(i64 noundef) #3
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #3
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #3
declare void @nish_panic_index(i64 noundef, i64 noundef) #4
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #0
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #0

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

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @same(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs) #0 {
entry:
  ret %struct.nish_array* %xs
}

define internal i1 @stored.resume(i8* %async.raw) #1 {
async.entry:
  %async.frame = bitcast i8* %async.raw to %frame.stored*
  %async.state = getelementptr inbounds %frame.stored, %frame.stored* %async.frame, i32 0, i32 0
  %shelf.at = getelementptr inbounds %frame.stored, %frame.stored* %async.frame, i32 0, i32 1
  %shelf = load %struct.Shelf*, %struct.Shelf** %shelf.at
  %async.answer = getelementptr inbounds %frame.stored, %frame.stored* %async.frame, i32 0, i32 2
  %async.rest = getelementptr inbounds %frame.stored, %frame.stored* %async.frame, i32 0, i32 3
  %async.kids = bitcast %frame.stored.rest* %async.rest to i8*
  %sum.addr = getelementptr inbounds %frame.stored.rest, %frame.stored.rest* %async.rest, i32 0, i32 1
  %i.addr = getelementptr inbounds %frame.stored.rest, %frame.stored.rest* %async.rest, i32 0, i32 2
  %xs.addr = getelementptr inbounds %frame.stored.rest, %frame.stored.rest* %async.rest, i32 0, i32 3
  %got.addr = getelementptr inbounds %frame.stored.rest, %frame.stored.rest* %async.rest, i32 0, i32 4
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished ]

entry:
  store i32 0, i32* %sum.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 4
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = load i32, i32* %i.addr, align 4
  %3 = add nsw i32 %2, 5
  %4 = load i32, i32* %i.addr, align 4
  %5 = call i8* @nish_alloc_struct(i64 24)
  %6 = bitcast i8* %5 to %struct.nish_array*
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 0
  store i64 2, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 1
  store i64 2, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %9 = call i8* @nish_alloc_struct(i64 8)
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 2
  store i8* %9, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %11 = bitcast i8* %9 to i32*
  %12 = getelementptr inbounds i32, i32* %11, i64 0
  store i32 %3, i32* %12, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %13 = getelementptr inbounds i32, i32* %11, i64 1
  store i32 %4, i32* %13, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %6, %struct.nish_array** %xs.addr, align 8
  %14 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %15 = call %struct.nish_array* @same(%struct.nish_array* %14)
  store %struct.nish_array* %15, %struct.nish_array** %got.addr, align 8
  %16 = load i32, i32* %i.addr, align 4
  %17 = icmp eq i32 %16, 1
  br i1 %17, label %if.then, label %if.end

if.then:
  %18 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %19 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %shelf, i32 0, i32 0
  store %struct.nish_array* %18, %struct.nish_array** %19, align 8, !tbaa !17
  br label %if.end

if.end:
  %20 = load i32, i32* %sum.addr, align 4
  %21 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %24 = icmp ult i64 0, %23
  br i1 %24, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %23)
  unreachable

bounds.ok:
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %26 = load i8*, i8** %25, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %27 = bitcast i8* %26 to i32*
  %28 = getelementptr inbounds i32, i32* %27, i64 0
  %29 = load i32, i32* %28, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %30 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %20, i32 %29)
  %31 = extractvalue { i32, i1 } %30, 0
  %32 = extractvalue { i32, i1 } %30, 1
  br i1 %32, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %31, i32* %sum.addr, align 4
  br label %for.inc

for.inc:
  %33 = load i32, i32* %i.addr, align 4
  %34 = add nsw i32 %33, 1
  store i32 %34, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %35 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %shelf, i32 0, i32 0
  %36 = load %struct.nish_array*, %struct.nish_array** %35, align 8, !tbaa !17
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 0
  %38 = load i64, i64* %37, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %39 = icmp ult i64 0, %38
  br i1 %39, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 0, i64 %38)
  unreachable

bounds.ok.1:
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 2
  %41 = load i8*, i8** %40, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %42 = bitcast i8* %41 to i32*
  %43 = getelementptr inbounds i32, i32* %42, i64 0
  %44 = load i32, i32* %43, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %45 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %44, i32 1000)
  %46 = extractvalue { i32, i1 } %45, 0
  %47 = extractvalue { i32, i1 } %45, 1
  br i1 %47, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %48 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %shelf, i32 0, i32 0
  %49 = load %struct.nish_array*, %struct.nish_array** %48, align 8, !tbaa !17
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 0
  %51 = load i64, i64* %50, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %52 = icmp ult i64 1, %51
  br i1 %52, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 1, i64 %51)
  unreachable

bounds.ok.2:
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 2
  %54 = load i8*, i8** %53, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %55 = bitcast i8* %54 to i32*
  %56 = getelementptr inbounds i32, i32* %55, i64 1
  %57 = load i32, i32* %56, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %58 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %57, i32 100)
  %59 = extractvalue { i32, i1 } %58, 0
  %60 = extractvalue { i32, i1 } %58, 1
  br i1 %60, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %61 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %46, i32 %59)
  %62 = extractvalue { i32, i1 } %61, 0
  %63 = extractvalue { i32, i1 } %61, 1
  br i1 %63, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %64 = load i32, i32* %sum.addr, align 4
  %65 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %62, i32 %64)
  %66 = extractvalue { i32, i1 } %65, 0
  %67 = extractvalue { i32, i1 } %65, 1
  br i1 %67, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  store i32 %66, i32* %async.answer
  store i32 -1, i32* %async.state
  ret i1 true

async.bad:
  unreachable

async.finished:
  ret i1 true

async.suspend:
  ret i1 false

ovf.fail:
  %ovf.op = phi i32 [ 0, %bounds.ok ], [ 2, %bounds.ok.1 ], [ 2, %bounds.ok.2 ], [ 0, %ovf.ok.2 ], [ 0, %ovf.ok.3 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal i1 @storedDirectly.resume(i8* %async.raw) #1 {
async.entry:
  %async.frame = bitcast i8* %async.raw to %frame.storedDirectly*
  %async.state = getelementptr inbounds %frame.storedDirectly, %frame.storedDirectly* %async.frame, i32 0, i32 0
  %shelf.at = getelementptr inbounds %frame.storedDirectly, %frame.storedDirectly* %async.frame, i32 0, i32 1
  %shelf = load %struct.Shelf*, %struct.Shelf** %shelf.at
  %async.answer = getelementptr inbounds %frame.storedDirectly, %frame.storedDirectly* %async.frame, i32 0, i32 2
  %async.rest = getelementptr inbounds %frame.storedDirectly, %frame.storedDirectly* %async.frame, i32 0, i32 3
  %async.kids = bitcast %frame.storedDirectly.rest* %async.rest to i8*
  %sum.addr = getelementptr inbounds %frame.storedDirectly.rest, %frame.storedDirectly.rest* %async.rest, i32 0, i32 1
  %i.addr = getelementptr inbounds %frame.storedDirectly.rest, %frame.storedDirectly.rest* %async.rest, i32 0, i32 2
  %xs.addr = getelementptr inbounds %frame.storedDirectly.rest, %frame.storedDirectly.rest* %async.rest, i32 0, i32 3
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished ]

entry:
  store i32 0, i32* %sum.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 4
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = load i32, i32* %i.addr, align 4
  %3 = add nsw i32 %2, 5
  %4 = load i32, i32* %i.addr, align 4
  %5 = call i8* @nish_alloc_struct(i64 24)
  %6 = bitcast i8* %5 to %struct.nish_array*
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 0
  store i64 2, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 1
  store i64 2, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %9 = call i8* @nish_alloc_struct(i64 8)
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 2
  store i8* %9, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %11 = bitcast i8* %9 to i32*
  %12 = getelementptr inbounds i32, i32* %11, i64 0
  store i32 %3, i32* %12, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %13 = getelementptr inbounds i32, i32* %11, i64 1
  store i32 %4, i32* %13, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %6, %struct.nish_array** %xs.addr, align 8
  %14 = load i32, i32* %i.addr, align 4
  %15 = icmp eq i32 %14, 1
  br i1 %15, label %if.then, label %if.end

if.then:
  %16 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %17 = call %struct.nish_array* @same(%struct.nish_array* %16)
  %18 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %shelf, i32 0, i32 0
  store %struct.nish_array* %17, %struct.nish_array** %18, align 8, !tbaa !17
  br label %if.end

if.end:
  %19 = load i32, i32* %sum.addr, align 4
  %20 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 0
  %22 = load i64, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %23 = icmp ult i64 0, %22
  br i1 %23, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %22)
  unreachable

bounds.ok:
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %26 = bitcast i8* %25 to i32*
  %27 = getelementptr inbounds i32, i32* %26, i64 0
  %28 = load i32, i32* %27, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %29 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %19, i32 %28)
  %30 = extractvalue { i32, i1 } %29, 0
  %31 = extractvalue { i32, i1 } %29, 1
  br i1 %31, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %30, i32* %sum.addr, align 4
  br label %for.inc

for.inc:
  %32 = load i32, i32* %i.addr, align 4
  %33 = add nsw i32 %32, 1
  store i32 %33, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %34 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %shelf, i32 0, i32 0
  %35 = load %struct.nish_array*, %struct.nish_array** %34, align 8, !tbaa !17
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 0
  %37 = load i64, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %38 = icmp ult i64 0, %37
  br i1 %38, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 0, i64 %37)
  unreachable

bounds.ok.1:
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 2
  %40 = load i8*, i8** %39, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %41 = bitcast i8* %40 to i32*
  %42 = getelementptr inbounds i32, i32* %41, i64 0
  %43 = load i32, i32* %42, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %44 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %43, i32 1000)
  %45 = extractvalue { i32, i1 } %44, 0
  %46 = extractvalue { i32, i1 } %44, 1
  br i1 %46, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %47 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %shelf, i32 0, i32 0
  %48 = load %struct.nish_array*, %struct.nish_array** %47, align 8, !tbaa !17
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 0
  %50 = load i64, i64* %49, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %51 = icmp ult i64 1, %50
  br i1 %51, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 1, i64 %50)
  unreachable

bounds.ok.2:
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 2
  %53 = load i8*, i8** %52, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %54 = bitcast i8* %53 to i32*
  %55 = getelementptr inbounds i32, i32* %54, i64 1
  %56 = load i32, i32* %55, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %57 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %56, i32 100)
  %58 = extractvalue { i32, i1 } %57, 0
  %59 = extractvalue { i32, i1 } %57, 1
  br i1 %59, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %60 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %45, i32 %58)
  %61 = extractvalue { i32, i1 } %60, 0
  %62 = extractvalue { i32, i1 } %60, 1
  br i1 %62, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %63 = load i32, i32* %sum.addr, align 4
  %64 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %61, i32 %63)
  %65 = extractvalue { i32, i1 } %64, 0
  %66 = extractvalue { i32, i1 } %64, 1
  br i1 %66, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  store i32 %65, i32* %async.answer
  store i32 -1, i32* %async.state
  ret i1 true

async.bad:
  unreachable

async.finished:
  ret i1 true

async.suspend:
  ret i1 false

ovf.fail:
  %ovf.op = phi i32 [ 0, %bounds.ok ], [ 2, %bounds.ok.1 ], [ 2, %bounds.ok.2 ], [ 0, %ovf.ok.2 ], [ 0, %ovf.ok.3 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal i1 @pick.resume(i8* %async.raw) #1 {
async.entry:
  %async.frame = bitcast i8* %async.raw to %frame.pick*
  %async.state = getelementptr inbounds %frame.pick, %frame.pick* %async.frame, i32 0, i32 0
  %want.at = getelementptr inbounds %frame.pick, %frame.pick* %async.frame, i32 0, i32 1
  %want = load i32, i32* %want.at
  %async.answer = getelementptr inbounds %frame.pick, %frame.pick* %async.frame, i32 0, i32 2
  %async.rest = getelementptr inbounds %frame.pick, %frame.pick* %async.frame, i32 0, i32 3
  %async.kids = bitcast %frame.pick.rest* %async.rest to i8*
  %i.addr = getelementptr inbounds %frame.pick.rest, %frame.pick.rest* %async.rest, i32 0, i32 1
  %xs.addr = getelementptr inbounds %frame.pick.rest, %frame.pick.rest* %async.rest, i32 0, i32 2
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished ]

entry:
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 4
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = load i32, i32* %i.addr, align 4
  %3 = add nsw i32 %2, 5
  %4 = load i32, i32* %i.addr, align 4
  %5 = call i8* @nish_alloc_struct(i64 24)
  %6 = bitcast i8* %5 to %struct.nish_array*
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 0
  store i64 2, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 1
  store i64 2, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %9 = call i8* @nish_alloc_struct(i64 8)
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 2
  store i8* %9, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %11 = bitcast i8* %9 to i32*
  %12 = getelementptr inbounds i32, i32* %11, i64 0
  store i32 %3, i32* %12, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %13 = getelementptr inbounds i32, i32* %11, i64 1
  store i32 %4, i32* %13, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %6, %struct.nish_array** %xs.addr, align 8
  %14 = load i32, i32* %i.addr, align 4
  %15 = icmp eq i32 %14, %want
  br i1 %15, label %if.then, label %if.end

if.then:
  %16 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %17 = call %struct.nish_array* @same(%struct.nish_array* %16)
  store %struct.nish_array* %17, %struct.nish_array** %async.answer
  store i32 -1, i32* %async.state
  ret i1 true

if.end:
  br label %for.inc

for.inc:
  %18 = load i32, i32* %i.addr, align 4
  %19 = add nsw i32 %18, 1
  store i32 %19, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %20 = call i8* @nish_alloc_struct(i64 24)
  %21 = bitcast i8* %20 to %struct.nish_array*
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  store i64 2, i64* %22, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 1
  store i64 2, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %24 = call i8* @nish_alloc_struct(i64 8)
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  store i8* %24, i8** %25, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %26 = bitcast i8* %24 to i32*
  %27 = getelementptr inbounds i32, i32* %26, i64 0
  store i32 0, i32* %27, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %28 = getelementptr inbounds i32, i32* %26, i64 1
  store i32 0, i32* %28, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %21, %struct.nish_array** %async.answer
  store i32 -1, i32* %async.state
  ret i1 true

async.bad:
  unreachable

async.finished:
  ret i1 true

async.suspend:
  ret i1 false
}

define i1 @nish_main.resume(i8* %async.raw) #1 {
async.entry:
  %async.frame = bitcast i8* %async.raw to %frame.nish_main*
  %async.state = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 0
  %async.answer = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 1
  %async.rest = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 2
  %async.kids = bitcast %frame.nish_main.rest* %async.rest to i8*
  %named.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 1
  %direct.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 2
  %first.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 3
  %second.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 4
  %async.spill.0 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 5
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished i32 1, label %await.poll i32 2, label %await.poll.1 i32 3, label %await.poll.2 i32 4, label %await.poll.3 ]

entry:
  %arena.mark = call i64 @nish_arena_mark()
  store i64 %arena.mark, i64* %async.spill.0
  %0 = call i8* @nish_alloc_struct(i64 8)
  %1 = bitcast i8* %0 to %struct.Shelf*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %7 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %1, i32 0, i32 0
  store %struct.nish_array* %3, %struct.nish_array** %7, align 8, !tbaa !17
  %8 = bitcast i8* %async.kids to { i32, %struct.Shelf*, i32 }*
  %9 = getelementptr inbounds { i32, %struct.Shelf*, i32 }, { i32, %struct.Shelf*, i32 }* %8, i32 0, i32 0
  store i32 0, i32* %9
  %10 = getelementptr inbounds { i32, %struct.Shelf*, i32 }, { i32, %struct.Shelf*, i32 }* %8, i32 0, i32 1
  store %struct.Shelf* %1, %struct.Shelf** %10
  br label %await.poll

await.poll:
  %11 = call i1 @stored.resume(i8* %async.kids)
  br i1 %11, label %await.ready, label %await.pending

await.pending:
  store i32 1, i32* %async.state
  br label %async.suspend

await.ready:
  %12 = bitcast i8* %async.kids to { i32, %struct.Shelf*, i32 }*
  %13 = getelementptr inbounds { i32, %struct.Shelf*, i32 }, { i32, %struct.Shelf*, i32 }* %12, i32 0, i32 2
  %14 = load i32, i32* %13
  store i32 %14, i32* %named.addr, align 4
  %15 = load i32, i32* %named.addr, align 4
  %16 = call i8* @nish_str_from_i32(i32 %15)
  call void @nish_print(i8* %16)
  %17 = call i8* @nish_alloc_struct(i64 8)
  %18 = bitcast i8* %17 to %struct.Shelf*
  %19 = call i8* @nish_alloc_struct(i64 24)
  %20 = bitcast i8* %19 to %struct.nish_array*
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 0
  store i64 0, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 1
  store i64 0, i64* %22, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 2
  store i8* null, i8** %23, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %24 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %18, i32 0, i32 0
  store %struct.nish_array* %20, %struct.nish_array** %24, align 8, !tbaa !17
  %25 = bitcast i8* %async.kids to { i32, %struct.Shelf*, i32 }*
  %26 = getelementptr inbounds { i32, %struct.Shelf*, i32 }, { i32, %struct.Shelf*, i32 }* %25, i32 0, i32 0
  store i32 0, i32* %26
  %27 = getelementptr inbounds { i32, %struct.Shelf*, i32 }, { i32, %struct.Shelf*, i32 }* %25, i32 0, i32 1
  store %struct.Shelf* %18, %struct.Shelf** %27
  br label %await.poll.1

await.poll.1:
  %28 = call i1 @storedDirectly.resume(i8* %async.kids)
  br i1 %28, label %await.ready.1, label %await.pending.1

await.pending.1:
  store i32 2, i32* %async.state
  br label %async.suspend

await.ready.1:
  %29 = bitcast i8* %async.kids to { i32, %struct.Shelf*, i32 }*
  %30 = getelementptr inbounds { i32, %struct.Shelf*, i32 }, { i32, %struct.Shelf*, i32 }* %29, i32 0, i32 2
  %31 = load i32, i32* %30
  store i32 %31, i32* %direct.addr, align 4
  %32 = load i32, i32* %direct.addr, align 4
  %33 = call i8* @nish_str_from_i32(i32 %32)
  call void @nish_print(i8* %33)
  %34 = bitcast i8* %async.kids to { i32, i32, %struct.nish_array* }*
  %35 = getelementptr inbounds { i32, i32, %struct.nish_array* }, { i32, i32, %struct.nish_array* }* %34, i32 0, i32 0
  store i32 0, i32* %35
  %36 = getelementptr inbounds { i32, i32, %struct.nish_array* }, { i32, i32, %struct.nish_array* }* %34, i32 0, i32 1
  store i32 1, i32* %36
  br label %await.poll.2

await.poll.2:
  %37 = call i1 @pick.resume(i8* %async.kids)
  br i1 %37, label %await.ready.2, label %await.pending.2

await.pending.2:
  store i32 3, i32* %async.state
  br label %async.suspend

await.ready.2:
  %38 = bitcast i8* %async.kids to { i32, i32, %struct.nish_array* }*
  %39 = getelementptr inbounds { i32, i32, %struct.nish_array* }, { i32, i32, %struct.nish_array* }* %38, i32 0, i32 2
  %40 = load %struct.nish_array*, %struct.nish_array** %39
  store %struct.nish_array* %40, %struct.nish_array** %first.addr, align 8
  %41 = bitcast i8* %async.kids to { i32, i32, %struct.nish_array* }*
  %42 = getelementptr inbounds { i32, i32, %struct.nish_array* }, { i32, i32, %struct.nish_array* }* %41, i32 0, i32 0
  store i32 0, i32* %42
  %43 = getelementptr inbounds { i32, i32, %struct.nish_array* }, { i32, i32, %struct.nish_array* }* %41, i32 0, i32 1
  store i32 2, i32* %43
  br label %await.poll.3

await.poll.3:
  %44 = call i1 @pick.resume(i8* %async.kids)
  br i1 %44, label %await.ready.3, label %await.pending.3

await.pending.3:
  store i32 4, i32* %async.state
  br label %async.suspend

await.ready.3:
  %45 = bitcast i8* %async.kids to { i32, i32, %struct.nish_array* }*
  %46 = getelementptr inbounds { i32, i32, %struct.nish_array* }, { i32, i32, %struct.nish_array* }* %45, i32 0, i32 2
  %47 = load %struct.nish_array*, %struct.nish_array** %46
  store %struct.nish_array* %47, %struct.nish_array** %second.addr, align 8
  %48 = load %struct.nish_array*, %struct.nish_array** %first.addr, align 8
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 0
  %50 = load i64, i64* %49, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %51 = icmp ult i64 0, %50
  br i1 %51, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %50)
  unreachable

bounds.ok:
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 2
  %53 = load i8*, i8** %52, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %54 = bitcast i8* %53 to i32*
  %55 = getelementptr inbounds i32, i32* %54, i64 0
  %56 = load i32, i32* %55, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %57 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %56, i32 1000)
  %58 = extractvalue { i32, i1 } %57, 0
  %59 = extractvalue { i32, i1 } %57, 1
  br i1 %59, label %ovf.fail, label %ovf.ok

ovf.ok:
  %60 = load %struct.nish_array*, %struct.nish_array** %first.addr, align 8
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 0
  %62 = load i64, i64* %61, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %63 = icmp ult i64 1, %62
  br i1 %63, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 1, i64 %62)
  unreachable

bounds.ok.1:
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 2
  %65 = load i8*, i8** %64, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %66 = bitcast i8* %65 to i32*
  %67 = getelementptr inbounds i32, i32* %66, i64 1
  %68 = load i32, i32* %67, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %69 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %68, i32 100)
  %70 = extractvalue { i32, i1 } %69, 0
  %71 = extractvalue { i32, i1 } %69, 1
  br i1 %71, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %72 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %58, i32 %70)
  %73 = extractvalue { i32, i1 } %72, 0
  %74 = extractvalue { i32, i1 } %72, 1
  br i1 %74, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %75 = load %struct.nish_array*, %struct.nish_array** %second.addr, align 8
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 0
  %77 = load i64, i64* %76, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %78 = icmp ult i64 0, %77
  br i1 %78, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 0, i64 %77)
  unreachable

bounds.ok.2:
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 2
  %80 = load i8*, i8** %79, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %81 = bitcast i8* %80 to i32*
  %82 = getelementptr inbounds i32, i32* %81, i64 0
  %83 = load i32, i32* %82, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %84 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %83, i32 10)
  %85 = extractvalue { i32, i1 } %84, 0
  %86 = extractvalue { i32, i1 } %84, 1
  br i1 %86, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %87 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %73, i32 %85)
  %88 = extractvalue { i32, i1 } %87, 0
  %89 = extractvalue { i32, i1 } %87, 1
  br i1 %89, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  %90 = load %struct.nish_array*, %struct.nish_array** %second.addr, align 8
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %90, i64 0, i32 0
  %92 = load i64, i64* %91, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %93 = icmp ult i64 1, %92
  br i1 %93, label %bounds.ok.3, label %bounds.fail.3

bounds.fail.3:
  call void @nish_panic_index(i64 1, i64 %92)
  unreachable

bounds.ok.3:
  %94 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %90, i64 0, i32 2
  %95 = load i8*, i8** %94, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %96 = bitcast i8* %95 to i32*
  %97 = getelementptr inbounds i32, i32* %96, i64 1
  %98 = load i32, i32* %97, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %99 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %88, i32 %98)
  %100 = extractvalue { i32, i1 } %99, 0
  %101 = extractvalue { i32, i1 } %99, 1
  br i1 %101, label %ovf.fail, label %ovf.ok.5

ovf.ok.5:
  %102 = call i8* @nish_str_from_i32(i32 %100)
  call void @nish_print(i8* %102)
  %async.reload.0 = load i64, i64* %async.spill.0
  call void @nish_arena_release(i64 %async.reload.0)
  store i32 0, i32* %async.answer
  store i32 -1, i32* %async.state
  ret i1 true

async.bad:
  unreachable

async.finished:
  ret i1 true

async.suspend:
  ret i1 false

ovf.fail:
  %ovf.op = phi i32 [ 2, %bounds.ok ], [ 2, %bounds.ok.1 ], [ 0, %ovf.ok.1 ], [ 2, %bounds.ok.2 ], [ 0, %ovf.ok.3 ], [ 0, %bounds.ok.3 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %async.main = alloca %frame.nish_main, align 16
  %0 = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.main, i32 0, i32 0
  store i32 0, i32* %0
  %1 = bitcast %frame.nish_main* %async.main to i8*
  br label %async.poll

async.poll:
  %2 = call i1 @nish_main.resume(i8* %1)
  br i1 %2, label %async.done, label %async.wait

async.wait:
  %3 = call i1 @nish.async.run()
  br i1 %3, label %async.poll, label %async.stuck

async.stuck:
  call void @llvm.trap()
  unreachable

async.done:
  call void @nish.async.drain()
  %4 = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.main, i32 0, i32 1
  %5 = load i32, i32* %4
  call void @nish_free_arena()
  ret i32 %5
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!18, !19, !20, !21, !22}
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
!11 = !{!9, !7, i64 8}
!12 = !{!9, !8, i64 16}
!13 = !{!"element i32", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{!"ptr", !6, i64 0}
!16 = !{!"Shelf", !15, i64 0}
!17 = !{!16, !15, i64 0}
!18 = !{i32 8, !"cf-protection-branch", i32 1}
!19 = !{i32 8, !"cf-protection-return", i32 1}
!20 = !{i32 8, !"branch-target-enforcement", i32 1}
!21 = !{i32 8, !"sign-return-address", i32 1}
!22 = !{i32 4, !"probe-stack", !"inline-asm"}

declare i8* @nish_async_next()
declare i8* @nish_async_enter(i8* nonnull)
declare void @nish_async_leave(i8* nonnull, i8*)
declare void @nish_async_done(i8* nonnull)

define hidden i1 @nish.async.run() nounwind "probe-stack"="inline-asm" {
entry:
  br label %loop

loop:
  %node = call i8* @nish_async_next()
  %idle = icmp eq i8* %node, null
  br i1 %idle, label %idle.out, label %got

idle.out:
  ret i1 false

got:
  %kind.at = getelementptr inbounds i8, i8* %node, i64 8
  %kind.ptr = bitcast i8* %kind.at to i32*
  %kind = load i32, i32* %kind.ptr, align 8
  %main = icmp slt i32 %kind, 0
  br i1 %main, label %main.out, label %task

main.out:
  ret i1 true

task:
  %prev = call i8* @nish_async_enter(i8* %node)
  %frame = getelementptr inbounds i8, i8* %node, i64 32
  %finished = call i1 @nish.async.resume(i32 %kind, i8* %frame)
  call void @nish_async_leave(i8* %node, i8* %prev)
  br i1 %finished, label %release, label %loop

release:
  call void @nish_async_done(i8* %node)
  br label %loop
}

define hidden void @nish.async.drain() nounwind "probe-stack"="inline-asm" {
entry:
  br label %loop

loop:
  %woke = call i1 @nish.async.run()
  br i1 %woke, label %loop, label %done

done:
  ret void
}

define internal i1 @nish.async.resume(i32 %kind, i8* %frame) nounwind "probe-stack"="inline-asm" {
entry:
  switch i32 %kind, label %bad [  ]

bad:
  call void @llvm.trap()
  unreachable
}
