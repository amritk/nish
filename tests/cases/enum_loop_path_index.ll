%struct.H = type { i32 }
%struct.Row = type { { %struct.nish_array, [1 x %struct.H*] } }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_panic_index(i64 noundef, i64 noundef) #3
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

define internal void @Row.constructor(%struct.Row* noundef nonnull noalias align 8 dereferenceable(32) nocapture %this) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 4)
  %1 = bitcast i8* %0 to %struct.H*
  %2 = getelementptr inbounds %struct.H, %struct.H* %1, i32 0, i32 0
  store i32 0, i32* %2, align 4, !tbaa !4
  %3 = getelementptr inbounds %struct.Row, %struct.Row* %this, i32 0, i32 0, i32 0
  %4 = getelementptr inbounds %struct.Row, %struct.Row* %this, i32 0, i32 0, i32 1, i64 0
  %5 = bitcast %struct.H** %4 to i8*
  %6 = bitcast i8* %5 to %struct.H**
  %7 = getelementptr inbounds %struct.H*, %struct.H** %6, i64 0
  store %struct.H* %1, %struct.H** %7, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 1, i64* %8, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  ret void
}

define internal noundef zeroext i1 @declaredIndex(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #1 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %2 = icmp ult i64 0, %1
  br i1 %2, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %1)
  unreachable

bounds.ok:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %5 = bitcast i8* %4 to %struct.H**
  %6 = getelementptr inbounds %struct.H*, %struct.H** %5, i64 0
  %7 = load %struct.H*, %struct.H** %6, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %8 = getelementptr inbounds %struct.H, %struct.H* %7, i32 0, i32 0
  %9 = load i32, i32* %8, align 4, !tbaa !4
  %10 = icmp ne i32 %9, 0
  br i1 %10, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  store i32 0, i32* %n.addr, align 4
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  br label %while.cond

while.cond:
  %13 = load i32, i32* %n.addr, align 4
  %14 = icmp slt i32 %13, 1
  br i1 %14, label %while.body, label %while.end

while.body:
  store i32 0, i32* %i.addr, align 4
  %15 = load i32, i32* %i.addr, align 4
  %16 = sext i32 %15 to i64
  %17 = bitcast i8* %12 to %struct.H**
  %18 = getelementptr inbounds %struct.H*, %struct.H** %17, i64 %16
  %19 = load %struct.H*, %struct.H** %18, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %20 = getelementptr inbounds %struct.H, %struct.H* %19, i32 0, i32 0
  store i32 1, i32* %20, align 4, !tbaa !4
  %21 = load i32, i32* %n.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %n.addr, align 4
  br label %while.cond

while.end:
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %25 = bitcast i8* %24 to %struct.H**
  %26 = getelementptr inbounds %struct.H*, %struct.H** %25, i64 0
  %27 = load %struct.H*, %struct.H** %26, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %28 = getelementptr inbounds %struct.H, %struct.H* %27, i32 0, i32 0
  %29 = load i32, i32* %28, align 4, !tbaa !4
  %30 = icmp eq i32 %29, 1
  ret i1 %30
}

define internal noundef zeroext i1 @declaredElement(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, %struct.H* noundef nonnull align 8 dereferenceable(4) %other) #1 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %2 = icmp ult i64 0, %1
  br i1 %2, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %1)
  unreachable

bounds.ok:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %5 = bitcast i8* %4 to %struct.H**
  %6 = getelementptr inbounds %struct.H*, %struct.H** %5, i64 0
  %7 = load %struct.H*, %struct.H** %6, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %8 = getelementptr inbounds %struct.H, %struct.H* %7, i32 0, i32 0
  %9 = load i32, i32* %8, align 4, !tbaa !4
  %10 = icmp ne i32 %9, 0
  br i1 %10, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  store i32 0, i32* %n.addr, align 4
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  br label %for.cond

for.cond:
  %13 = load i32, i32* %n.addr, align 4
  %14 = icmp slt i32 %13, 1
  br i1 %14, label %for.body, label %for.end

for.body:
  store i32 0, i32* %i.addr, align 4
  %15 = load i32, i32* %i.addr, align 4
  %16 = sext i32 %15 to i64
  %17 = bitcast i8* %12 to %struct.H**
  %18 = getelementptr inbounds %struct.H*, %struct.H** %17, i64 %16
  store %struct.H* %other, %struct.H** %18, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  br label %for.inc

for.inc:
  %19 = load i32, i32* %n.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %n.addr, align 4
  br label %for.cond

for.end:
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %23 = bitcast i8* %22 to %struct.H**
  %24 = getelementptr inbounds %struct.H*, %struct.H** %23, i64 0
  %25 = load %struct.H*, %struct.H** %24, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %26 = getelementptr inbounds %struct.H, %struct.H* %25, i32 0, i32 0
  %27 = load i32, i32* %26, align 4, !tbaa !4
  %28 = icmp eq i32 %27, 1
  ret i1 %28
}

define internal noundef zeroext i1 @shadowedIndex(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #1 {
entry:
  %n.addr = alloca i32, align 4
  %at.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %2 = icmp ult i64 0, %1
  br i1 %2, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %1)
  unreachable

bounds.ok:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %5 = bitcast i8* %4 to %struct.H**
  %6 = getelementptr inbounds %struct.H*, %struct.H** %5, i64 0
  %7 = load %struct.H*, %struct.H** %6, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %8 = getelementptr inbounds %struct.H, %struct.H* %7, i32 0, i32 0
  %9 = load i32, i32* %8, align 4, !tbaa !4
  %10 = icmp ne i32 %9, 0
  br i1 %10, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  store i32 0, i32* %n.addr, align 4
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  br label %while.cond

while.cond:
  %13 = load i32, i32* %n.addr, align 4
  %14 = icmp slt i32 %13, 1
  br i1 %14, label %while.body, label %while.end

while.body:
  store i32 0, i32* %at.addr, align 4
  %15 = load i32, i32* %at.addr, align 4
  %16 = sext i32 %15 to i64
  %17 = bitcast i8* %12 to %struct.H**
  %18 = getelementptr inbounds %struct.H*, %struct.H** %17, i64 %16
  %19 = load %struct.H*, %struct.H** %18, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %20 = getelementptr inbounds %struct.H, %struct.H* %19, i32 0, i32 0
  store i32 1, i32* %20, align 4, !tbaa !4
  %21 = load i32, i32* %n.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %n.addr, align 4
  br label %while.cond

while.end:
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %25 = bitcast i8* %24 to %struct.H**
  %26 = getelementptr inbounds %struct.H*, %struct.H** %25, i64 0
  %27 = load %struct.H*, %struct.H** %26, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %28 = getelementptr inbounds %struct.H, %struct.H* %27, i32 0, i32 0
  %29 = load i32, i32* %28, align 4, !tbaa !4
  %30 = icmp eq i32 %29, 1
  ret i1 %30
}

define internal noundef zeroext i1 @outerIndex(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #1 {
entry:
  %n.addr = alloca i32, align 4
  %z.addr = alloca i32, align 4
  %m.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %2 = icmp ult i64 0, %1
  br i1 %2, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %1)
  unreachable

bounds.ok:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %5 = bitcast i8* %4 to %struct.H**
  %6 = getelementptr inbounds %struct.H*, %struct.H** %5, i64 0
  %7 = load %struct.H*, %struct.H** %6, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %8 = getelementptr inbounds %struct.H, %struct.H* %7, i32 0, i32 0
  %9 = load i32, i32* %8, align 4, !tbaa !4
  %10 = icmp ne i32 %9, 0
  br i1 %10, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  store i32 0, i32* %n.addr, align 4
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  br label %do.body

do.body:
  store i32 0, i32* %z.addr, align 4
  store i32 0, i32* %m.addr, align 4
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  br label %while.cond

while.cond:
  %15 = load i32, i32* %m.addr, align 4
  %16 = icmp slt i32 %15, 1
  br i1 %16, label %while.body, label %while.end

while.body:
  %17 = load i32, i32* %z.addr, align 4
  %18 = sext i32 %17 to i64
  %19 = bitcast i8* %14 to %struct.H**
  %20 = getelementptr inbounds %struct.H*, %struct.H** %19, i64 %18
  %21 = load %struct.H*, %struct.H** %20, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %22 = getelementptr inbounds %struct.H, %struct.H* %21, i32 0, i32 0
  store i32 1, i32* %22, align 4, !tbaa !4
  %23 = load i32, i32* %m.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %m.addr, align 4
  br label %while.cond

while.end:
  %25 = load i32, i32* %n.addr, align 4
  %26 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %25, i32 1)
  %27 = extractvalue { i32, i1 } %26, 0
  %28 = extractvalue { i32, i1 } %26, 1
  br i1 %28, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %27, i32* %n.addr, align 4
  br label %do.cond

do.cond:
  %29 = load i32, i32* %n.addr, align 4
  %30 = icmp slt i32 %29, 1
  br i1 %30, label %do.body, label %do.end

do.end:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %33 = bitcast i8* %32 to %struct.H**
  %34 = getelementptr inbounds %struct.H*, %struct.H** %33, i64 0
  %35 = load %struct.H*, %struct.H** %34, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %36 = getelementptr inbounds %struct.H, %struct.H* %35, i32 0, i32 0
  %37 = load i32, i32* %36, align 4, !tbaa !4
  %38 = icmp eq i32 %37, 1
  ret i1 %38

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef zeroext i1 @copiedIndex(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #1 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %m.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %2 = icmp ult i64 0, %1
  br i1 %2, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %1)
  unreachable

bounds.ok:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %5 = bitcast i8* %4 to %struct.H**
  %6 = getelementptr inbounds %struct.H*, %struct.H** %5, i64 0
  %7 = load %struct.H*, %struct.H** %6, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %8 = getelementptr inbounds %struct.H, %struct.H* %7, i32 0, i32 0
  %9 = load i32, i32* %8, align 4, !tbaa !4
  %10 = icmp ne i32 %9, 0
  br i1 %10, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  store i32 0, i32* %n.addr, align 4
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  br label %while.cond

while.cond:
  %13 = load i32, i32* %n.addr, align 4
  %14 = icmp slt i32 %13, 1
  br i1 %14, label %while.body, label %while.end

while.body:
  store i32 0, i32* %i.addr, align 4
  %15 = load i32, i32* %i.addr, align 4
  store i32 %15, i32* %m.addr, align 4
  %16 = load i32, i32* %m.addr, align 4
  %17 = sext i32 %16 to i64
  %18 = bitcast i8* %12 to %struct.H**
  %19 = getelementptr inbounds %struct.H*, %struct.H** %18, i64 %17
  %20 = load %struct.H*, %struct.H** %19, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %21 = getelementptr inbounds %struct.H, %struct.H* %20, i32 0, i32 0
  store i32 1, i32* %21, align 4, !tbaa !4
  %22 = load i32, i32* %n.addr, align 4
  %23 = add nsw i32 %22, 1
  store i32 %23, i32* %n.addr, align 4
  br label %while.cond

while.end:
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %26 = bitcast i8* %25 to %struct.H**
  %27 = getelementptr inbounds %struct.H*, %struct.H** %26, i64 0
  %28 = load %struct.H*, %struct.H** %27, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %29 = getelementptr inbounds %struct.H, %struct.H* %28, i32 0, i32 0
  %30 = load i32, i32* %29, align 4, !tbaa !4
  %31 = icmp eq i32 %30, 1
  ret i1 %31
}

define internal noundef zeroext i1 @twoBlocks(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #1 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %i.addr.1 = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %2 = icmp ult i64 0, %1
  br i1 %2, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %1)
  unreachable

bounds.ok:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %5 = bitcast i8* %4 to %struct.H**
  %6 = getelementptr inbounds %struct.H*, %struct.H** %5, i64 0
  %7 = load %struct.H*, %struct.H** %6, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %8 = getelementptr inbounds %struct.H, %struct.H* %7, i32 0, i32 0
  %9 = load i32, i32* %8, align 4, !tbaa !4
  %10 = icmp ne i32 %9, 0
  br i1 %10, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  store i32 0, i32* %n.addr, align 4
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  br label %while.cond

while.cond:
  %15 = load i32, i32* %n.addr, align 4
  %16 = icmp slt i32 %15, 1
  br i1 %16, label %while.body, label %while.end

while.body:
  store i32 1, i32* %i.addr, align 4
  %17 = load i32, i32* %i.addr, align 4
  %18 = sext i32 %17 to i64
  %19 = icmp ult i64 %18, %12
  br i1 %19, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %18, i64 %12)
  unreachable

bounds.ok.1:
  %20 = bitcast i8* %14 to %struct.H**
  %21 = getelementptr inbounds %struct.H*, %struct.H** %20, i64 %18
  %22 = load %struct.H*, %struct.H** %21, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %23 = getelementptr inbounds %struct.H, %struct.H* %22, i32 0, i32 0
  store i32 2, i32* %23, align 4, !tbaa !4
  store i32 0, i32* %i.addr.1, align 4
  %24 = load i32, i32* %i.addr.1, align 4
  %25 = sext i32 %24 to i64
  %26 = bitcast i8* %14 to %struct.H**
  %27 = getelementptr inbounds %struct.H*, %struct.H** %26, i64 %25
  %28 = load %struct.H*, %struct.H** %27, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %29 = getelementptr inbounds %struct.H, %struct.H* %28, i32 0, i32 0
  store i32 1, i32* %29, align 4, !tbaa !4
  %30 = load i32, i32* %n.addr, align 4
  %31 = add nsw i32 %30, 1
  store i32 %31, i32* %n.addr, align 4
  br label %while.cond

while.end:
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %34 = bitcast i8* %33 to %struct.H**
  %35 = getelementptr inbounds %struct.H*, %struct.H** %34, i64 0
  %36 = load %struct.H*, %struct.H** %35, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %37 = getelementptr inbounds %struct.H, %struct.H* %36, i32 0, i32 0
  %38 = load i32, i32* %37, align 4, !tbaa !4
  %39 = icmp eq i32 %38, 1
  ret i1 %39
}

define internal noundef zeroext i1 @mixedIndexes(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %rows, i32 noundef %r) #1 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = sext i32 %r to i64
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %rows, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %3 = icmp ult i64 %0, %2
  br i1 %3, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %0, i64 %2)
  unreachable

bounds.ok:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %rows, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %6 = bitcast i8* %5 to %struct.Row**
  %7 = getelementptr inbounds %struct.Row*, %struct.Row** %6, i64 %0
  %8 = load %struct.Row*, %struct.Row** %7, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %9 = getelementptr inbounds %struct.Row, %struct.Row* %8, i32 0, i32 0, i32 0
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %12 = icmp ult i64 0, %11
  br i1 %12, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 0, i64 %11)
  unreachable

bounds.ok.1:
  %13 = getelementptr inbounds %struct.Row, %struct.Row* %8, i32 0, i32 0, i32 1, i64 0
  %14 = bitcast %struct.H** %13 to i8*
  %15 = bitcast i8* %14 to %struct.H**
  %16 = getelementptr inbounds %struct.H*, %struct.H** %15, i64 0
  %17 = load %struct.H*, %struct.H** %16, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %18 = getelementptr inbounds %struct.H, %struct.H* %17, i32 0, i32 0
  %19 = load i32, i32* %18, align 4, !tbaa !4
  %20 = icmp ne i32 %19, 0
  br i1 %20, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  store i32 0, i32* %n.addr, align 4
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %rows, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  br label %while.cond

while.cond:
  %23 = load i32, i32* %n.addr, align 4
  %24 = icmp slt i32 %23, 1
  br i1 %24, label %while.body, label %while.end

while.body:
  store i32 0, i32* %i.addr, align 4
  %25 = sext i32 %r to i64
  %26 = bitcast i8* %22 to %struct.Row**
  %27 = getelementptr inbounds %struct.Row*, %struct.Row** %26, i64 %25
  %28 = load %struct.Row*, %struct.Row** %27, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %29 = getelementptr inbounds %struct.Row, %struct.Row* %28, i32 0, i32 0, i32 0
  %30 = load i32, i32* %i.addr, align 4
  %31 = sext i32 %30 to i64
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 0
  %33 = load i64, i64* %32, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %34 = icmp ult i64 %31, %33
  br i1 %34, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 %31, i64 %33)
  unreachable

bounds.ok.2:
  %35 = getelementptr inbounds %struct.Row, %struct.Row* %28, i32 0, i32 0, i32 1, i64 0
  %36 = bitcast %struct.H** %35 to i8*
  %37 = bitcast i8* %36 to %struct.H**
  %38 = getelementptr inbounds %struct.H*, %struct.H** %37, i64 %31
  %39 = load %struct.H*, %struct.H** %38, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %40 = getelementptr inbounds %struct.H, %struct.H* %39, i32 0, i32 0
  store i32 1, i32* %40, align 4, !tbaa !4
  %41 = load i32, i32* %n.addr, align 4
  %42 = add nsw i32 %41, 1
  store i32 %42, i32* %n.addr, align 4
  br label %while.cond

while.end:
  %43 = sext i32 %r to i64
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %rows, i64 0, i32 2
  %45 = load i8*, i8** %44, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %46 = bitcast i8* %45 to %struct.Row**
  %47 = getelementptr inbounds %struct.Row*, %struct.Row** %46, i64 %43
  %48 = load %struct.Row*, %struct.Row** %47, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %49 = getelementptr inbounds %struct.Row, %struct.Row* %48, i32 0, i32 0, i32 0
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 0
  %51 = load i64, i64* %50, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %52 = icmp ult i64 0, %51
  br i1 %52, label %bounds.ok.3, label %bounds.fail.3

bounds.fail.3:
  call void @nish_panic_index(i64 0, i64 %51)
  unreachable

bounds.ok.3:
  %53 = getelementptr inbounds %struct.Row, %struct.Row* %48, i32 0, i32 0, i32 1, i64 0
  %54 = bitcast %struct.H** %53 to i8*
  %55 = bitcast i8* %54 to %struct.H**
  %56 = getelementptr inbounds %struct.H*, %struct.H** %55, i64 0
  %57 = load %struct.H*, %struct.H** %56, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %58 = getelementptr inbounds %struct.H, %struct.H* %57, i32 0, i32 0
  %59 = load i32, i32* %58, align 4, !tbaa !4
  %60 = icmp eq i32 %59, 1
  ret i1 %60
}

define internal noundef zeroext i1 @shadowedTest(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #1 {
entry:
  %n.addr = alloca i32, align 4
  %at.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %2 = icmp ult i64 1, %1
  br i1 %2, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 1, i64 %1)
  unreachable

bounds.ok:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %5 = bitcast i8* %4 to %struct.H**
  %6 = getelementptr inbounds %struct.H*, %struct.H** %5, i64 1
  %7 = load %struct.H*, %struct.H** %6, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %8 = getelementptr inbounds %struct.H, %struct.H* %7, i32 0, i32 0
  %9 = load i32, i32* %8, align 4, !tbaa !4
  %10 = icmp ne i32 %9, 0
  br i1 %10, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  store i32 0, i32* %n.addr, align 4
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  br label %while.cond

while.cond:
  %13 = load i32, i32* %n.addr, align 4
  %14 = icmp slt i32 %13, 2
  br i1 %14, label %while.body, label %while.end

while.body:
  store i32 0, i32* %at.addr, align 4
  %15 = load i32, i32* %at.addr, align 4
  %16 = sext i32 %15 to i64
  %17 = bitcast i8* %12 to %struct.H**
  %18 = getelementptr inbounds %struct.H*, %struct.H** %17, i64 %16
  %19 = load %struct.H*, %struct.H** %18, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %20 = getelementptr inbounds %struct.H, %struct.H* %19, i32 0, i32 0
  %21 = load i32, i32* %20, align 4, !tbaa !4
  %22 = icmp eq i32 %21, 1
  br i1 %22, label %if.then.1, label %if.end.1

if.then.1:
  br label %while.end

if.end.1:
  %23 = bitcast i8* %12 to %struct.H**
  %24 = getelementptr inbounds %struct.H*, %struct.H** %23, i64 1
  %25 = load %struct.H*, %struct.H** %24, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %26 = getelementptr inbounds %struct.H, %struct.H* %25, i32 0, i32 0
  store i32 2, i32* %26, align 4, !tbaa !4
  %27 = load i32, i32* %n.addr, align 4
  %28 = add nsw i32 %27, 1
  store i32 %28, i32* %n.addr, align 4
  br label %while.cond

while.end:
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %30 = load i8*, i8** %29, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %31 = bitcast i8* %30 to %struct.H**
  %32 = getelementptr inbounds %struct.H*, %struct.H** %31, i64 1
  %33 = load %struct.H*, %struct.H** %32, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %34 = getelementptr inbounds %struct.H, %struct.H* %33, i32 0, i32 0
  %35 = load i32, i32* %34, align 4, !tbaa !4
  %36 = icmp eq i32 %35, 0
  ret i1 %36
}

define internal noundef zeroext i1 @outerThenShadowed(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, i32 noundef %i) #1 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = sext i32 %i to i64
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %3 = icmp ult i64 %0, %2
  br i1 %3, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %0, i64 %2)
  unreachable

bounds.ok:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %6 = bitcast i8* %5 to %struct.H**
  %7 = getelementptr inbounds %struct.H*, %struct.H** %6, i64 %0
  %8 = load %struct.H*, %struct.H** %7, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %9 = getelementptr inbounds %struct.H, %struct.H* %8, i32 0, i32 0
  %10 = load i32, i32* %9, align 4, !tbaa !4
  %11 = icmp ne i32 %10, 0
  br i1 %11, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  store i32 0, i32* %n.addr, align 4
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  br label %while.cond

while.cond:
  %16 = load i32, i32* %n.addr, align 4
  %17 = icmp slt i32 %16, 1
  br i1 %17, label %while.body, label %while.end

while.body:
  %18 = sext i32 %i to i64
  %19 = bitcast i8* %15 to %struct.H**
  %20 = getelementptr inbounds %struct.H*, %struct.H** %19, i64 %18
  %21 = load %struct.H*, %struct.H** %20, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %22 = getelementptr inbounds %struct.H, %struct.H* %21, i32 0, i32 0
  store i32 1, i32* %22, align 4, !tbaa !4
  %23 = trunc i64 %13 to i32
  store i32 %23, i32* %i.addr, align 4
  %24 = load i32, i32* %n.addr, align 4
  %25 = load i32, i32* %i.addr, align 4
  %26 = add nsw i32 %24, %25
  store i32 %26, i32* %n.addr, align 4
  br label %while.cond

while.end:
  %27 = sext i32 %i to i64
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %29 = load i8*, i8** %28, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %30 = bitcast i8* %29 to %struct.H**
  %31 = getelementptr inbounds %struct.H*, %struct.H** %30, i64 %27
  %32 = load %struct.H*, %struct.H** %31, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %33 = getelementptr inbounds %struct.H, %struct.H* %32, i32 0, i32 0
  %34 = load i32, i32* %33, align 4, !tbaa !4
  %35 = icmp eq i32 %34, 1
  ret i1 %35
}

define internal noundef zeroext i1 @storeThenBreak(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, i1 noundef zeroext %store) #1 {
entry:
  %turns.addr = alloca i32, align 4
  %zero.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %2 = icmp ult i64 0, %1
  br i1 %2, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %1)
  unreachable

bounds.ok:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %5 = bitcast i8* %4 to %struct.H**
  %6 = getelementptr inbounds %struct.H*, %struct.H** %5, i64 0
  %7 = load %struct.H*, %struct.H** %6, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %8 = getelementptr inbounds %struct.H, %struct.H* %7, i32 0, i32 0
  %9 = load i32, i32* %8, align 4, !tbaa !4
  %10 = icmp ne i32 %9, 0
  br i1 %10, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  store i32 0, i32* %turns.addr, align 4
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  br label %while.cond

while.cond:
  %13 = load i32, i32* %turns.addr, align 4
  %14 = icmp slt i32 %13, 3
  br i1 %14, label %while.body, label %while.end

while.body:
  %15 = bitcast i8* %12 to %struct.H**
  %16 = getelementptr inbounds %struct.H*, %struct.H** %15, i64 0
  %17 = load %struct.H*, %struct.H** %16, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %18 = getelementptr inbounds %struct.H, %struct.H* %17, i32 0, i32 0
  %19 = load i32, i32* %18, align 4, !tbaa !4
  %20 = icmp eq i32 %19, 1
  br i1 %20, label %if.then.1, label %if.end.1

if.then.1:
  br label %while.end

if.end.1:
  br i1 %store, label %if.then.2, label %if.end.2

if.then.2:
  store i32 0, i32* %zero.addr, align 4
  %21 = load i32, i32* %zero.addr, align 4
  %22 = sext i32 %21 to i64
  %23 = bitcast i8* %12 to %struct.H**
  %24 = getelementptr inbounds %struct.H*, %struct.H** %23, i64 %22
  %25 = load %struct.H*, %struct.H** %24, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %26 = getelementptr inbounds %struct.H, %struct.H* %25, i32 0, i32 0
  store i32 1, i32* %26, align 4, !tbaa !4
  br label %if.end.2

if.end.2:
  %27 = load i32, i32* %turns.addr, align 4
  %28 = add nsw i32 %27, 1
  store i32 %28, i32* %turns.addr, align 4
  br label %while.cond

while.end:
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %30 = load i8*, i8** %29, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %31 = bitcast i8* %30 to %struct.H**
  %32 = getelementptr inbounds %struct.H*, %struct.H** %31, i64 0
  %33 = load %struct.H*, %struct.H** %32, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %34 = getelementptr inbounds %struct.H, %struct.H* %33, i32 0, i32 0
  %35 = load i32, i32* %34, align 4, !tbaa !4
  %36 = icmp eq i32 %35, 1
  br i1 %36, label %land.rhs, label %land.end

land.rhs:
  %37 = load i32, i32* %turns.addr, align 4
  %38 = icmp eq i32 %37, 1
  br label %land.end

land.end:
  %39 = phi i1 [ false, %while.end ], [ %38, %land.rhs ]
  ret i1 %39
}

define internal noundef zeroext i1 @parenthesised(%struct.H* noundef nonnull align 8 dereferenceable(4) nocapture %h) #1 {
entry:
  %n.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !4
  %2 = icmp ne i32 %1, 0
  br i1 %2, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  store i32 0, i32* %n.addr, align 4
  br label %while.cond

while.cond:
  %3 = load i32, i32* %n.addr, align 4
  %4 = icmp slt i32 %3, 1
  br i1 %4, label %while.body, label %while.end

while.body:
  %5 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  store i32 1, i32* %5, align 4, !tbaa !4
  %6 = load i32, i32* %n.addr, align 4
  %7 = add nsw i32 %6, 1
  store i32 %7, i32* %n.addr, align 4
  br label %while.cond

while.end:
  %8 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  %9 = load i32, i32* %8, align 4, !tbaa !4
  %10 = icmp eq i32 %9, 1
  ret i1 %10
}

define internal noundef zeroext i1 @parenthesisedUpdate(%struct.H* noundef nonnull align 8 dereferenceable(4) nocapture %h) #1 {
entry:
  %n.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !4
  %2 = icmp ne i32 %1, 0
  br i1 %2, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  store i32 0, i32* %n.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %n.addr, align 4
  %4 = icmp slt i32 %3, 1
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load i32, i32* %n.addr, align 4
  %6 = add nsw i32 %5, 1
  store i32 %6, i32* %n.addr, align 4
  br label %for.inc

for.inc:
  %7 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  store i32 1, i32* %7, align 4, !tbaa !4
  br label %for.cond

for.end:
  %8 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  %9 = load i32, i32* %8, align 4, !tbaa !4
  %10 = icmp eq i32 %9, 1
  ret i1 %10
}

define internal noundef zeroext i1 @parenthesisedInit(%struct.H* noundef nonnull align 8 dereferenceable(4) nocapture %h) #1 {
entry:
  %n.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !4
  %2 = icmp ne i32 %1, 0
  br i1 %2, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  store i32 0, i32* %n.addr, align 4
  %3 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  store i32 1, i32* %3, align 4, !tbaa !4
  br label %for.cond

for.cond:
  %4 = load i32, i32* %n.addr, align 4
  %5 = icmp slt i32 %4, 1
  br i1 %5, label %for.body, label %for.end

for.body:
  %6 = load i32, i32* %n.addr, align 4
  %7 = add nsw i32 %6, 1
  store i32 %7, i32* %n.addr, align 4
  br label %for.cond

for.end:
  %8 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  %9 = load i32, i32* %8, align 4, !tbaa !4
  %10 = icmp eq i32 %9, 1
  ret i1 %10
}

define internal noundef nonnull align 8 dereferenceable(4) %struct.H* @fresh(i32 noundef %k) #0 {
entry:
  %h.addr = alloca %struct.H*, align 8
  %0 = call i8* @nish_alloc_struct(i64 4)
  %1 = bitcast i8* %0 to %struct.H*
  %2 = getelementptr inbounds %struct.H, %struct.H* %1, i32 0, i32 0
  store i32 0, i32* %2, align 4, !tbaa !4
  store %struct.H* %1, %struct.H** %h.addr, align 8
  %3 = load %struct.H*, %struct.H** %h.addr, align 8
  %4 = getelementptr inbounds %struct.H, %struct.H* %3, i32 0, i32 0
  store i32 %k, i32* %4, align 4, !tbaa !4
  %5 = load %struct.H*, %struct.H** %h.addr, align 8
  ret %struct.H* %5
}

define internal noundef i32 @testedBefore(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #1 {
entry:
  %n.addr = alloca i32, align 4
  %q.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %2 = icmp ult i64 0, %1
  br i1 %2, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %1)
  unreachable

bounds.ok:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %5 = bitcast i8* %4 to %struct.H**
  %6 = getelementptr inbounds %struct.H*, %struct.H** %5, i64 0
  %7 = load %struct.H*, %struct.H** %6, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %8 = getelementptr inbounds %struct.H, %struct.H* %7, i32 0, i32 0
  store i32 0, i32* %8, align 4, !tbaa !4
  store i32 0, i32* %n.addr, align 4
  store i32 0, i32* %q.addr, align 4
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  br label %for.cond

for.cond:
  %11 = load i32, i32* %q.addr, align 4
  %12 = icmp slt i32 %11, 2
  br i1 %12, label %for.body, label %for.end

for.body:
  %13 = bitcast i8* %10 to %struct.H**
  %14 = getelementptr inbounds %struct.H*, %struct.H** %13, i64 0
  %15 = load %struct.H*, %struct.H** %14, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %16 = getelementptr inbounds %struct.H, %struct.H* %15, i32 0, i32 0
  %17 = load i32, i32* %16, align 4, !tbaa !4
  %18 = icmp ne i32 %17, 0
  br i1 %18, label %if.then, label %if.end

if.then:
  %19 = bitcast i8* %10 to %struct.H**
  %20 = getelementptr inbounds %struct.H*, %struct.H** %19, i64 0
  %21 = load %struct.H*, %struct.H** %20, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %22 = getelementptr inbounds %struct.H, %struct.H* %21, i32 0, i32 0
  %23 = load i32, i32* %22, align 4, !tbaa !4
  %24 = icmp eq i32 %23, 0
  br i1 %24, label %if.then.1, label %if.end.1

if.then.1:
  store i32 1, i32* %n.addr, align 4
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  store i32 0, i32* %i.addr, align 4
  %25 = load i32, i32* %i.addr, align 4
  %26 = sext i32 %25 to i64
  %27 = bitcast i8* %10 to %struct.H**
  %28 = getelementptr inbounds %struct.H*, %struct.H** %27, i64 %26
  %29 = load %struct.H*, %struct.H** %28, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %30 = getelementptr inbounds %struct.H, %struct.H* %29, i32 0, i32 0
  store i32 0, i32* %30, align 4, !tbaa !4
  br label %for.inc

for.inc:
  %31 = load i32, i32* %q.addr, align 4
  %32 = add nsw i32 %31, 1
  store i32 %32, i32* %q.addr, align 4
  br label %for.cond

for.end:
  %33 = load i32, i32* %n.addr, align 4
  ret i32 %33
}

define void @nish_main() #1 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x %struct.H*], align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [1 x %struct.H*], align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [2 x %struct.H*], align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [1 x %struct.H*], align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [1 x %struct.H*], align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [2 x %struct.H*], align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [1 x %struct.Row*], align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [2 x %struct.H*], align 8
  %arr.hdr.8 = alloca %struct.nish_array, align 8
  %arr.data.8 = alloca [1 x %struct.H*], align 8
  %arr.hdr.9 = alloca %struct.nish_array, align 8
  %arr.data.9 = alloca [1 x %struct.H*], align 8
  %arr.hdr.10 = alloca %struct.nish_array, align 8
  %arr.data.10 = alloca [1 x %struct.H*], align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.H* @fresh(i32 0)
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !17
  %3 = bitcast [1 x %struct.H*]* %arr.data to i8*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %5 = bitcast i8* %3 to %struct.H**
  %6 = getelementptr inbounds %struct.H*, %struct.H** %5, i64 0
  store %struct.H* %0, %struct.H** %6, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %7 = call i1 @declaredIndex(%struct.nish_array* %arr.hdr)
  %8 = select i1 %7, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %8)
  %9 = call %struct.H* @fresh(i32 0)
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 1, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 1, i64* %11, align 8, !alias.scope !8, !noalias !9, !tbaa !17
  %12 = bitcast [1 x %struct.H*]* %arr.data.1 to i8*
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %12, i8** %13, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %14 = bitcast i8* %12 to %struct.H**
  %15 = getelementptr inbounds %struct.H*, %struct.H** %14, i64 0
  store %struct.H* %9, %struct.H** %15, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %16 = call %struct.H* @fresh(i32 1)
  %17 = call i1 @declaredElement(%struct.nish_array* %arr.hdr.1, %struct.H* %16)
  %18 = select i1 %17, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %18)
  %19 = call %struct.H* @fresh(i32 0)
  %20 = call %struct.H* @fresh(i32 2)
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 2, i64* %21, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 2, i64* %22, align 8, !alias.scope !8, !noalias !9, !tbaa !17
  %23 = bitcast [2 x %struct.H*]* %arr.data.2 to i8*
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %23, i8** %24, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %25 = bitcast i8* %23 to %struct.H**
  %26 = getelementptr inbounds %struct.H*, %struct.H** %25, i64 0
  store %struct.H* %19, %struct.H** %26, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %27 = getelementptr inbounds %struct.H*, %struct.H** %25, i64 1
  store %struct.H* %20, %struct.H** %27, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %28 = call i1 @shadowedIndex(%struct.nish_array* %arr.hdr.2)
  br i1 %28, label %land.rhs, label %land.end

land.rhs:
  %29 = icmp eq i32 1, 1
  br label %land.end

land.end:
  %30 = phi i1 [ false, %entry ], [ %29, %land.rhs ]
  %31 = select i1 %30, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %31)
  %32 = call %struct.H* @fresh(i32 0)
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 1, i64* %33, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 1, i64* %34, align 8, !alias.scope !8, !noalias !9, !tbaa !17
  %35 = bitcast [1 x %struct.H*]* %arr.data.3 to i8*
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %35, i8** %36, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %37 = bitcast i8* %35 to %struct.H**
  %38 = getelementptr inbounds %struct.H*, %struct.H** %37, i64 0
  store %struct.H* %32, %struct.H** %38, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %39 = call i1 @outerIndex(%struct.nish_array* %arr.hdr.3)
  %40 = select i1 %39, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %40)
  %41 = call %struct.H* @fresh(i32 0)
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 1, i64* %42, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 1, i64* %43, align 8, !alias.scope !8, !noalias !9, !tbaa !17
  %44 = bitcast [1 x %struct.H*]* %arr.data.4 to i8*
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %44, i8** %45, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %46 = bitcast i8* %44 to %struct.H**
  %47 = getelementptr inbounds %struct.H*, %struct.H** %46, i64 0
  store %struct.H* %41, %struct.H** %47, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %48 = call i1 @copiedIndex(%struct.nish_array* %arr.hdr.4)
  %49 = select i1 %48, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %49)
  %50 = call %struct.H* @fresh(i32 0)
  %51 = call %struct.H* @fresh(i32 0)
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 2, i64* %52, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 2, i64* %53, align 8, !alias.scope !8, !noalias !9, !tbaa !17
  %54 = bitcast [2 x %struct.H*]* %arr.data.5 to i8*
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %54, i8** %55, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %56 = bitcast i8* %54 to %struct.H**
  %57 = getelementptr inbounds %struct.H*, %struct.H** %56, i64 0
  store %struct.H* %50, %struct.H** %57, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %58 = getelementptr inbounds %struct.H*, %struct.H** %56, i64 1
  store %struct.H* %51, %struct.H** %58, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %59 = call i1 @twoBlocks(%struct.nish_array* %arr.hdr.5)
  %60 = select i1 %59, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %60)
  %61 = call i8* @nish_alloc_struct(i64 32)
  %62 = bitcast i8* %61 to %struct.Row*
  %63 = getelementptr inbounds %struct.Row, %struct.Row* %62, i32 0, i32 0, i32 0
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 0
  store i64 0, i64* %64, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 1
  store i64 1, i64* %65, align 8, !alias.scope !8, !noalias !9, !tbaa !17
  %66 = getelementptr inbounds %struct.Row, %struct.Row* %62, i32 0, i32 0, i32 1, i64 0
  %67 = bitcast %struct.H** %66 to i8*
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 2
  store i8* %67, i8** %68, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  call void @Row.constructor(%struct.Row* %62)
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 1, i64* %69, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 1, i64* %70, align 8, !alias.scope !8, !noalias !9, !tbaa !17
  %71 = bitcast [1 x %struct.Row*]* %arr.data.6 to i8*
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %71, i8** %72, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %73 = bitcast i8* %71 to %struct.Row**
  %74 = getelementptr inbounds %struct.Row*, %struct.Row** %73, i64 0
  store %struct.Row* %62, %struct.Row** %74, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %75 = call i1 @mixedIndexes(%struct.nish_array* %arr.hdr.6, i32 0)
  %76 = select i1 %75, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %76)
  %77 = call %struct.H* @fresh(i32 1)
  %78 = call %struct.H* @fresh(i32 0)
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 2, i64* %79, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 2, i64* %80, align 8, !alias.scope !8, !noalias !9, !tbaa !17
  %81 = bitcast [2 x %struct.H*]* %arr.data.7 to i8*
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %81, i8** %82, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %83 = bitcast i8* %81 to %struct.H**
  %84 = getelementptr inbounds %struct.H*, %struct.H** %83, i64 0
  store %struct.H* %77, %struct.H** %84, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %85 = getelementptr inbounds %struct.H*, %struct.H** %83, i64 1
  store %struct.H* %78, %struct.H** %85, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %86 = call i1 @shadowedTest(%struct.nish_array* %arr.hdr.7)
  %87 = select i1 %86, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %87)
  %88 = call %struct.H* @fresh(i32 0)
  %89 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 1, i64* %89, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 1, i64* %90, align 8, !alias.scope !8, !noalias !9, !tbaa !17
  %91 = bitcast [1 x %struct.H*]* %arr.data.8 to i8*
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %91, i8** %92, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %93 = bitcast i8* %91 to %struct.H**
  %94 = getelementptr inbounds %struct.H*, %struct.H** %93, i64 0
  store %struct.H* %88, %struct.H** %94, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %95 = call i1 @outerThenShadowed(%struct.nish_array* %arr.hdr.8, i32 0)
  %96 = select i1 %95, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %96)
  %97 = call %struct.H* @fresh(i32 0)
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 1, i64* %98, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %99 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 1, i64* %99, align 8, !alias.scope !8, !noalias !9, !tbaa !17
  %100 = bitcast [1 x %struct.H*]* %arr.data.9 to i8*
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %100, i8** %101, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %102 = bitcast i8* %100 to %struct.H**
  %103 = getelementptr inbounds %struct.H*, %struct.H** %102, i64 0
  store %struct.H* %97, %struct.H** %103, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %104 = call i1 @storeThenBreak(%struct.nish_array* %arr.hdr.9, i1 true)
  %105 = select i1 %104, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %105)
  %106 = call %struct.H* @fresh(i32 0)
  %107 = call i1 @parenthesised(%struct.H* %106)
  %108 = select i1 %107, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %108)
  %109 = call %struct.H* @fresh(i32 0)
  %110 = call i1 @parenthesisedUpdate(%struct.H* %109)
  %111 = select i1 %110, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %111)
  %112 = call %struct.H* @fresh(i32 0)
  %113 = call i1 @parenthesisedInit(%struct.H* %112)
  %114 = select i1 %113, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %114)
  %115 = call %struct.H* @fresh(i32 0)
  %116 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 0
  store i64 1, i64* %116, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %117 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 1
  store i64 1, i64* %117, align 8, !alias.scope !8, !noalias !9, !tbaa !17
  %118 = bitcast [1 x %struct.H*]* %arr.data.10 to i8*
  %119 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 2
  store i8* %118, i8** %119, align 8, !alias.scope !8, !noalias !9, !tbaa !16
  %120 = bitcast i8* %118 to %struct.H**
  %121 = getelementptr inbounds %struct.H*, %struct.H** %120, i64 0
  store %struct.H* %115, %struct.H** %121, align 8, !alias.scope !9, !noalias !8, !tbaa !11
  %122 = call i32 @testedBefore(%struct.nish_array* %arr.hdr.10)
  %123 = call i8* @nish_str_from_i32(i32 %122)
  call void @nish_print(i8* %123)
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
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!18, !19, !20, !21, !22}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"H", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"nish array"}
!6 = !{!"header", !5}
!7 = !{!"elements", !5}
!8 = !{!6}
!9 = !{!7}
!10 = !{!"element ptr", !1, i64 0}
!11 = !{!10, !10, i64 0}
!12 = !{!"header i64", !1, i64 0}
!13 = !{!"header ptr", !1, i64 0}
!14 = !{!"array header", !12, i64 0, !12, i64 8, !13, i64 16}
!15 = !{!14, !12, i64 0}
!16 = !{!14, !13, i64 16}
!17 = !{!14, !12, i64 8}
!18 = !{i32 8, !"cf-protection-branch", i32 1}
!19 = !{i32 8, !"cf-protection-return", i32 1}
!20 = !{i32 8, !"branch-target-enforcement", i32 1}
!21 = !{i32 8, !"sign-return-address", i32 1}
!22 = !{i32 4, !"probe-stack", !"inline-asm"}
