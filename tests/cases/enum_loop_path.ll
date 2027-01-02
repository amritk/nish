%struct.H = type { i32, i32 }
%struct.Box = type { %struct.H* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_panic_index(i64 noundef, i64 noundef) #4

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

define internal void @H.constructor(%struct.H* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i32 noundef %k) #0 {
entry:
  %0 = getelementptr inbounds %struct.H, %struct.H* %this, i32 0, i32 1
  store i32 0, i32* %0, align 4, !tbaa !4
  %1 = getelementptr inbounds %struct.H, %struct.H* %this, i32 0, i32 0
  store i32 %k, i32* %1, align 4, !tbaa !5
  ret void
}

define internal noundef zeroext i1 @H.move(%struct.H* noundef nonnull align 8 dereferenceable(8) nocapture %this, %struct.H* noundef nonnull align 8 dereferenceable(8) nocapture %other, i32 noundef %n) #1 {
entry:
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.H, %struct.H* %this, i32 0, i32 0
  store i32 0, i32* %0, align 4, !tbaa !5
  store i32 0, i32* %i.addr, align 4
  br label %while.cond

while.cond:
  %1 = load i32, i32* %i.addr, align 4
  %2 = icmp slt i32 %1, %n
  br i1 %2, label %while.body, label %while.end

while.body:
  %3 = getelementptr inbounds %struct.H, %struct.H* %this, i32 0, i32 0
  %4 = load i32, i32* %3, align 4, !tbaa !5
  %5 = icmp eq i32 %4, 2
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = getelementptr inbounds %struct.H, %struct.H* %other, i32 0, i32 1
  store i32 7, i32* %6, align 4, !tbaa !4
  br label %if.end

if.end:
  %7 = load i32, i32* %i.addr, align 4
  %8 = icmp eq i32 %7, 0
  br i1 %8, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %9 = phi i32 [ 2, %cond.true ], [ 1, %cond.false ]
  %10 = getelementptr inbounds %struct.H, %struct.H* %this, i32 0, i32 0
  store i32 %9, i32* %10, align 4, !tbaa !5
  %11 = load i32, i32* %i.addr, align 4
  %12 = add nsw i32 %11, 1
  store i32 %12, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %13 = getelementptr inbounds %struct.H, %struct.H* %this, i32 0, i32 0
  %14 = load i32, i32* %13, align 4, !tbaa !5
  %15 = icmp eq i32 %14, 1
  ret i1 %15
}

define internal void @Box.constructor(%struct.Box* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, %struct.H* noundef nonnull align 8 dereferenceable(8) %h) #0 {
entry:
  %0 = getelementptr inbounds %struct.Box, %struct.Box* %this, i32 0, i32 0
  store %struct.H* %h, %struct.H** %0, align 8, !tbaa !8
  ret void
}

define internal noundef i32 @next(i32 noundef %n) #2 {
entry:
  %0 = icmp eq i32 %n, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %1 = phi i32 [ 2, %cond.true ], [ 1, %cond.false ]
  ret i32 %1
}

define internal noundef zeroext i1 @unknownStore(%struct.H* noundef nonnull align 8 dereferenceable(8) nocapture %h, i32 noundef %n) #1 {
entry:
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  store i32 0, i32* %0, align 4, !tbaa !5
  store i32 0, i32* %i.addr, align 4
  br label %while.cond

while.cond:
  %1 = load i32, i32* %i.addr, align 4
  %2 = icmp slt i32 %1, %n
  br i1 %2, label %while.body, label %while.end

while.body:
  %3 = load i32, i32* %i.addr, align 4
  %4 = call i32 @next(i32 %3)
  %5 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  store i32 %4, i32* %5, align 4, !tbaa !5
  %6 = load i32, i32* %i.addr, align 4
  %7 = add nsw i32 %6, 1
  store i32 %7, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %8 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  %9 = load i32, i32* %8, align 4, !tbaa !5
  %10 = icmp eq i32 %9, 1
  ret i1 %10
}

define internal noundef zeroext i1 @rootStore(%struct.H* noundef nonnull align 8 dereferenceable(8) %first, %struct.H* noundef nonnull align 8 dereferenceable(8) %other, i32 noundef %n) #1 {
entry:
  %h.addr = alloca %struct.H*, align 8
  %i.addr = alloca i32, align 4
  store %struct.H* %first, %struct.H** %h.addr, align 8
  %0 = load %struct.H*, %struct.H** %h.addr, align 8
  %1 = getelementptr inbounds %struct.H, %struct.H* %0, i32 0, i32 0
  store i32 0, i32* %1, align 4, !tbaa !5
  store i32 0, i32* %i.addr, align 4
  br label %while.cond

while.cond:
  %2 = load i32, i32* %i.addr, align 4
  %3 = icmp slt i32 %2, %n
  br i1 %3, label %while.body, label %while.end

while.body:
  %4 = load %struct.H*, %struct.H** %h.addr, align 8
  %5 = getelementptr inbounds %struct.H, %struct.H* %4, i32 0, i32 0
  store i32 2, i32* %5, align 4, !tbaa !5
  store %struct.H* %other, %struct.H** %h.addr, align 8
  %6 = load i32, i32* %i.addr, align 4
  %7 = add nsw i32 %6, 1
  store i32 %7, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %8 = load %struct.H*, %struct.H** %h.addr, align 8
  %9 = getelementptr inbounds %struct.H, %struct.H* %8, i32 0, i32 0
  %10 = load i32, i32* %9, align 4, !tbaa !5
  %11 = icmp eq i32 %10, 1
  ret i1 %11
}

define internal noundef zeroext i1 @middleStore(%struct.Box* noundef nonnull align 8 dereferenceable(8) nocapture %b, %struct.H* noundef nonnull align 8 dereferenceable(8) %other, i32 noundef %n) #1 {
entry:
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Box, %struct.Box* %b, i32 0, i32 0
  %1 = load %struct.H*, %struct.H** %0, align 8, !tbaa !8
  %2 = getelementptr inbounds %struct.H, %struct.H* %1, i32 0, i32 0
  store i32 0, i32* %2, align 4, !tbaa !5
  store i32 0, i32* %i.addr, align 4
  br label %while.cond

while.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, %n
  br i1 %4, label %while.body, label %while.end

while.body:
  %5 = getelementptr inbounds %struct.Box, %struct.Box* %b, i32 0, i32 0
  %6 = load %struct.H*, %struct.H** %5, align 8, !tbaa !8
  %7 = getelementptr inbounds %struct.H, %struct.H* %6, i32 0, i32 0
  store i32 2, i32* %7, align 4, !tbaa !5
  %8 = getelementptr inbounds %struct.Box, %struct.Box* %b, i32 0, i32 0
  store %struct.H* %other, %struct.H** %8, align 8, !tbaa !8
  %9 = load i32, i32* %i.addr, align 4
  %10 = add nsw i32 %9, 1
  store i32 %10, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %11 = getelementptr inbounds %struct.Box, %struct.Box* %b, i32 0, i32 0
  %12 = load %struct.H*, %struct.H** %11, align 8, !tbaa !8
  %13 = getelementptr inbounds %struct.H, %struct.H* %12, i32 0, i32 0
  %14 = load i32, i32* %13, align 4, !tbaa !5
  %15 = icmp eq i32 %14, 1
  ret i1 %15
}

define internal noundef zeroext i1 @nestedStore(%struct.Box* noundef nonnull align 8 dereferenceable(8) nocapture %b, %struct.H* noundef nonnull align 8 dereferenceable(8) %other, i32 noundef %n) #1 {
entry:
  %i.addr = alloca i32, align 4
  %j.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Box, %struct.Box* %b, i32 0, i32 0
  %1 = load %struct.H*, %struct.H** %0, align 8, !tbaa !8
  %2 = getelementptr inbounds %struct.H, %struct.H* %1, i32 0, i32 0
  store i32 0, i32* %2, align 4, !tbaa !5
  store i32 0, i32* %i.addr, align 4
  br label %while.cond

while.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, %n
  br i1 %4, label %while.body, label %while.end

while.body:
  store i32 0, i32* %j.addr, align 4
  br label %for.cond

for.cond:
  %5 = load i32, i32* %j.addr, align 4
  %6 = icmp slt i32 %5, 2
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = getelementptr inbounds %struct.Box, %struct.Box* %b, i32 0, i32 0
  store %struct.H* %other, %struct.H** %7, align 8, !tbaa !8
  br label %for.inc

for.inc:
  %8 = load i32, i32* %j.addr, align 4
  %9 = add nsw i32 %8, 1
  store i32 %9, i32* %j.addr, align 4
  br label %for.cond

for.end:
  %10 = load i32, i32* %i.addr, align 4
  %11 = add nsw i32 %10, 1
  store i32 %11, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %12 = getelementptr inbounds %struct.Box, %struct.Box* %b, i32 0, i32 0
  %13 = load %struct.H*, %struct.H** %12, align 8, !tbaa !8
  %14 = getelementptr inbounds %struct.H, %struct.H* %13, i32 0, i32 0
  %15 = load i32, i32* %14, align 4, !tbaa !5
  %16 = icmp eq i32 %15, 1
  ret i1 %16
}

define internal noundef zeroext i1 @elementStore(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %hs, %struct.H* noundef nonnull align 8 dereferenceable(8) %other, i32 noundef %n) #1 {
entry:
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %2 = icmp ult i64 0, %1
  br i1 %2, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %1)
  unreachable

bounds.ok:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hs, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !12, !noalias !13, !tbaa !18
  %5 = bitcast i8* %4 to %struct.H**
  %6 = getelementptr inbounds %struct.H*, %struct.H** %5, i64 0
  %7 = load %struct.H*, %struct.H** %6, align 8, !alias.scope !13, !noalias !12, !tbaa !20
  %8 = getelementptr inbounds %struct.H, %struct.H* %7, i32 0, i32 0
  store i32 0, i32* %8, align 4, !tbaa !5
  store i32 0, i32* %i.addr, align 4
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hs, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !12, !noalias !13, !tbaa !18
  br label %while.cond

while.cond:
  %11 = load i32, i32* %i.addr, align 4
  %12 = icmp slt i32 %11, %n
  br i1 %12, label %while.body, label %while.end

while.body:
  %13 = bitcast i8* %10 to %struct.H**
  %14 = getelementptr inbounds %struct.H*, %struct.H** %13, i64 0
  %15 = load %struct.H*, %struct.H** %14, align 8, !alias.scope !13, !noalias !12, !tbaa !20
  %16 = getelementptr inbounds %struct.H, %struct.H* %15, i32 0, i32 0
  store i32 2, i32* %16, align 4, !tbaa !5
  %17 = bitcast i8* %10 to %struct.H**
  %18 = getelementptr inbounds %struct.H*, %struct.H** %17, i64 0
  store %struct.H* %other, %struct.H** %18, align 8, !alias.scope !13, !noalias !12, !tbaa !20
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hs, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !12, !noalias !13, !tbaa !18
  %23 = bitcast i8* %22 to %struct.H**
  %24 = getelementptr inbounds %struct.H*, %struct.H** %23, i64 0
  %25 = load %struct.H*, %struct.H** %24, align 8, !alias.scope !13, !noalias !12, !tbaa !20
  %26 = getelementptr inbounds %struct.H, %struct.H* %25, i32 0, i32 0
  %27 = load i32, i32* %26, align 4, !tbaa !5
  %28 = icmp eq i32 %27, 1
  ret i1 %28
}

define internal noundef zeroext i1 @indexStep(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %hs, i32 noundef %n) #1 {
entry:
  %at.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  store i32 0, i32* %at.addr, align 4
  %0 = load i32, i32* %at.addr, align 4
  %1 = sext i32 %0 to i64
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hs, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %4 = icmp ult i64 %1, %3
  br i1 %4, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %1, i64 %3)
  unreachable

bounds.ok:
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !12, !noalias !13, !tbaa !18
  %7 = bitcast i8* %6 to %struct.H**
  %8 = getelementptr inbounds %struct.H*, %struct.H** %7, i64 %1
  %9 = load %struct.H*, %struct.H** %8, align 8, !alias.scope !13, !noalias !12, !tbaa !20
  %10 = getelementptr inbounds %struct.H, %struct.H* %9, i32 0, i32 0
  store i32 0, i32* %10, align 4, !tbaa !5
  store i32 0, i32* %i.addr, align 4
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hs, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hs, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !12, !noalias !13, !tbaa !18
  br label %while.cond

while.cond:
  %15 = load i32, i32* %i.addr, align 4
  %16 = icmp slt i32 %15, %n
  br i1 %16, label %while.body, label %while.end

while.body:
  %17 = load i32, i32* %at.addr, align 4
  %18 = sext i32 %17 to i64
  %19 = icmp ult i64 %18, %12
  br i1 %19, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %18, i64 %12)
  unreachable

bounds.ok.1:
  %20 = bitcast i8* %14 to %struct.H**
  %21 = getelementptr inbounds %struct.H*, %struct.H** %20, i64 %18
  %22 = load %struct.H*, %struct.H** %21, align 8, !alias.scope !13, !noalias !12, !tbaa !20
  %23 = getelementptr inbounds %struct.H, %struct.H* %22, i32 0, i32 0
  store i32 2, i32* %23, align 4, !tbaa !5
  %24 = load i32, i32* %at.addr, align 4
  %25 = add nsw i32 %24, 1
  store i32 %25, i32* %at.addr, align 4
  %26 = load i32, i32* %i.addr, align 4
  %27 = add nsw i32 %26, 1
  store i32 %27, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %28 = load i32, i32* %at.addr, align 4
  %29 = sext i32 %28 to i64
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hs, i64 0, i32 0
  %31 = load i64, i64* %30, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %32 = icmp ult i64 %29, %31
  br i1 %32, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 %29, i64 %31)
  unreachable

bounds.ok.2:
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hs, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !12, !noalias !13, !tbaa !18
  %35 = bitcast i8* %34 to %struct.H**
  %36 = getelementptr inbounds %struct.H*, %struct.H** %35, i64 %29
  %37 = load %struct.H*, %struct.H** %36, align 8, !alias.scope !13, !noalias !12, !tbaa !20
  %38 = getelementptr inbounds %struct.H, %struct.H* %37, i32 0, i32 0
  %39 = load i32, i32* %38, align 4, !tbaa !5
  %40 = icmp eq i32 %39, 1
  ret i1 %40
}

define internal noundef zeroext i1 @shadowed(%struct.H* noundef nonnull align 8 dereferenceable(8) nocapture %h, %struct.H* noundef nonnull align 8 dereferenceable(8) %other, i32 noundef %n) #1 {
entry:
  %i.addr = alloca i32, align 4
  %h.addr = alloca %struct.H*, align 8
  %0 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  store i32 1, i32* %0, align 4, !tbaa !5
  store i32 0, i32* %i.addr, align 4
  br label %while.cond

while.cond:
  %1 = load i32, i32* %i.addr, align 4
  %2 = icmp slt i32 %1, %n
  br i1 %2, label %while.body, label %while.end

while.body:
  store %struct.H* %other, %struct.H** %h.addr, align 8
  %3 = load %struct.H*, %struct.H** %h.addr, align 8
  %4 = getelementptr inbounds %struct.H, %struct.H* %3, i32 0, i32 0
  store i32 2, i32* %4, align 4, !tbaa !5
  %5 = load i32, i32* %i.addr, align 4
  %6 = add nsw i32 %5, 1
  store i32 %6, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %7 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  %8 = load i32, i32* %7, align 4, !tbaa !5
  %9 = icmp eq i32 %8, 1
  ret i1 %9
}

define internal noundef zeroext i1 @shadowedIndex(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %hs, i32 noundef %at) #1 {
entry:
  %at.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hs, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !12, !noalias !13, !tbaa !18
  br label %while.cond

while.cond:
  br i1 true, label %while.body, label %while.end

while.body:
  store i32 1, i32* %at.addr, align 4
  %4 = load i32, i32* %at.addr, align 4
  %5 = sext i32 %4 to i64
  %6 = icmp ult i64 %5, %1
  br i1 %6, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %5, i64 %1)
  unreachable

bounds.ok:
  %7 = bitcast i8* %3 to %struct.H**
  %8 = getelementptr inbounds %struct.H*, %struct.H** %7, i64 %5
  %9 = load %struct.H*, %struct.H** %8, align 8, !alias.scope !13, !noalias !12, !tbaa !20
  %10 = getelementptr inbounds %struct.H, %struct.H* %9, i32 0, i32 0
  %11 = load i32, i32* %10, align 4, !tbaa !5
  %12 = icmp eq i32 %11, 0
  br i1 %12, label %if.then, label %if.end

if.then:
  br label %while.end

if.end:
  br label %while.cond

while.end:
  %13 = sext i32 %at to i64
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hs, i64 0, i32 0
  %15 = load i64, i64* %14, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %16 = icmp ult i64 %13, %15
  br i1 %16, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %13, i64 %15)
  unreachable

bounds.ok.1:
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hs, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !12, !noalias !13, !tbaa !18
  %19 = bitcast i8* %18 to %struct.H**
  %20 = getelementptr inbounds %struct.H*, %struct.H** %19, i64 %13
  %21 = load %struct.H*, %struct.H** %20, align 8, !alias.scope !13, !noalias !12, !tbaa !20
  %22 = getelementptr inbounds %struct.H, %struct.H* %21, i32 0, i32 0
  %23 = load i32, i32* %22, align 4, !tbaa !5
  %24 = icmp eq i32 %23, 1
  ret i1 %24
}

define internal noundef zeroext i1 @copied(%struct.H* noundef nonnull align 8 dereferenceable(8) %first, %struct.H* noundef nonnull align 8 dereferenceable(8) %other, i32 noundef %n) #1 {
entry:
  %h.addr = alloca %struct.H*, align 8
  %k.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  store %struct.H* %first, %struct.H** %h.addr, align 8
  store i32 0, i32* %k.addr, align 4
  %0 = load %struct.H*, %struct.H** %h.addr, align 8
  %1 = getelementptr inbounds %struct.H, %struct.H* %0, i32 0, i32 0
  store i32 2, i32* %1, align 4, !tbaa !5
  store i32 0, i32* %i.addr, align 4
  br label %while.cond

while.cond:
  %2 = load i32, i32* %i.addr, align 4
  %3 = icmp slt i32 %2, %n
  br i1 %3, label %while.body, label %while.end

while.body:
  %4 = load %struct.H*, %struct.H** %h.addr, align 8
  %5 = getelementptr inbounds %struct.H, %struct.H* %4, i32 0, i32 0
  %6 = load i32, i32* %5, align 4, !tbaa !5
  store i32 %6, i32* %k.addr, align 4
  store %struct.H* %other, %struct.H** %h.addr, align 8
  %7 = load i32, i32* %i.addr, align 4
  %8 = add nsw i32 %7, 1
  store i32 %8, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %9 = load i32, i32* %k.addr, align 4
  %10 = icmp eq i32 %9, 1
  ret i1 %10
}

define void @nish_main() #1 {
entry:
  %H.obj = alloca %struct.H, align 8
  %H.obj.1 = alloca %struct.H, align 8
  %H.obj.2 = alloca %struct.H, align 8
  %Box.obj = alloca %struct.Box, align 8
  %Box.obj.1 = alloca %struct.Box, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x %struct.H*], align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [2 x %struct.H*], align 8
  %H.obj.3 = alloca %struct.H, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [2 x %struct.H*], align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @H.constructor(%struct.H* %H.obj, i32 0)
  call void @H.constructor(%struct.H* %H.obj.1, i32 0)
  %0 = call i1 @H.move(%struct.H* %H.obj, %struct.H* %H.obj.1, i32 2)
  %1 = select i1 %0, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %1)
  call void @H.constructor(%struct.H* %H.obj.2, i32 0)
  %2 = call i1 @unknownStore(%struct.H* %H.obj.2, i32 2)
  %3 = select i1 %2, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %3)
  %4 = call i8* @nish_alloc_struct(i64 8)
  %5 = bitcast i8* %4 to %struct.H*
  call void @H.constructor(%struct.H* %5, i32 0)
  %6 = call i8* @nish_alloc_struct(i64 8)
  %7 = bitcast i8* %6 to %struct.H*
  call void @H.constructor(%struct.H* %7, i32 1)
  %8 = call i1 @rootStore(%struct.H* %5, %struct.H* %7, i32 1)
  %9 = select i1 %8, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %9)
  %10 = call i8* @nish_alloc_struct(i64 8)
  %11 = bitcast i8* %10 to %struct.H*
  call void @H.constructor(%struct.H* %11, i32 0)
  call void @Box.constructor(%struct.Box* %Box.obj, %struct.H* %11)
  %12 = call i8* @nish_alloc_struct(i64 8)
  %13 = bitcast i8* %12 to %struct.H*
  call void @H.constructor(%struct.H* %13, i32 1)
  %14 = call i1 @middleStore(%struct.Box* %Box.obj, %struct.H* %13, i32 1)
  %15 = select i1 %14, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %15)
  %16 = call i8* @nish_alloc_struct(i64 8)
  %17 = bitcast i8* %16 to %struct.H*
  call void @H.constructor(%struct.H* %17, i32 0)
  call void @Box.constructor(%struct.Box* %Box.obj.1, %struct.H* %17)
  %18 = call i8* @nish_alloc_struct(i64 8)
  %19 = bitcast i8* %18 to %struct.H*
  call void @H.constructor(%struct.H* %19, i32 1)
  %20 = call i1 @nestedStore(%struct.Box* %Box.obj.1, %struct.H* %19, i32 1)
  %21 = select i1 %20, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %21)
  %22 = call i8* @nish_alloc_struct(i64 8)
  %23 = bitcast i8* %22 to %struct.H*
  call void @H.constructor(%struct.H* %23, i32 0)
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %24, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %25, align 8, !alias.scope !12, !noalias !13, !tbaa !21
  %26 = bitcast [1 x %struct.H*]* %arr.data to i8*
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %26, i8** %27, align 8, !alias.scope !12, !noalias !13, !tbaa !18
  %28 = bitcast i8* %26 to %struct.H**
  %29 = getelementptr inbounds %struct.H*, %struct.H** %28, i64 0
  store %struct.H* %23, %struct.H** %29, align 8, !alias.scope !13, !noalias !12, !tbaa !20
  %30 = call i8* @nish_alloc_struct(i64 8)
  %31 = bitcast i8* %30 to %struct.H*
  call void @H.constructor(%struct.H* %31, i32 1)
  %32 = call i1 @elementStore(%struct.nish_array* %arr.hdr, %struct.H* %31, i32 1)
  %33 = select i1 %32, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %33)
  %34 = call i8* @nish_alloc_struct(i64 8)
  %35 = bitcast i8* %34 to %struct.H*
  call void @H.constructor(%struct.H* %35, i32 0)
  %36 = call i8* @nish_alloc_struct(i64 8)
  %37 = bitcast i8* %36 to %struct.H*
  call void @H.constructor(%struct.H* %37, i32 1)
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 2, i64* %38, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 2, i64* %39, align 8, !alias.scope !12, !noalias !13, !tbaa !21
  %40 = bitcast [2 x %struct.H*]* %arr.data.1 to i8*
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %40, i8** %41, align 8, !alias.scope !12, !noalias !13, !tbaa !18
  %42 = bitcast i8* %40 to %struct.H**
  %43 = getelementptr inbounds %struct.H*, %struct.H** %42, i64 0
  store %struct.H* %35, %struct.H** %43, align 8, !alias.scope !13, !noalias !12, !tbaa !20
  %44 = getelementptr inbounds %struct.H*, %struct.H** %42, i64 1
  store %struct.H* %37, %struct.H** %44, align 8, !alias.scope !13, !noalias !12, !tbaa !20
  %45 = call i1 @indexStep(%struct.nish_array* %arr.hdr.1, i32 1)
  %46 = select i1 %45, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %46)
  call void @H.constructor(%struct.H* %H.obj.3, i32 0)
  %47 = call i8* @nish_alloc_struct(i64 8)
  %48 = bitcast i8* %47 to %struct.H*
  call void @H.constructor(%struct.H* %48, i32 0)
  %49 = call i1 @shadowed(%struct.H* %H.obj.3, %struct.H* %48, i32 1)
  %50 = select i1 %49, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %50)
  %51 = call i8* @nish_alloc_struct(i64 8)
  %52 = bitcast i8* %51 to %struct.H*
  call void @H.constructor(%struct.H* %52, i32 1)
  %53 = call i8* @nish_alloc_struct(i64 8)
  %54 = bitcast i8* %53 to %struct.H*
  call void @H.constructor(%struct.H* %54, i32 0)
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 2, i64* %55, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 2, i64* %56, align 8, !alias.scope !12, !noalias !13, !tbaa !21
  %57 = bitcast [2 x %struct.H*]* %arr.data.2 to i8*
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %57, i8** %58, align 8, !alias.scope !12, !noalias !13, !tbaa !18
  %59 = bitcast i8* %57 to %struct.H**
  %60 = getelementptr inbounds %struct.H*, %struct.H** %59, i64 0
  store %struct.H* %52, %struct.H** %60, align 8, !alias.scope !13, !noalias !12, !tbaa !20
  %61 = getelementptr inbounds %struct.H*, %struct.H** %59, i64 1
  store %struct.H* %54, %struct.H** %61, align 8, !alias.scope !13, !noalias !12, !tbaa !20
  %62 = call i1 @shadowedIndex(%struct.nish_array* %arr.hdr.2, i32 0)
  %63 = select i1 %62, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %63)
  %64 = call i8* @nish_alloc_struct(i64 8)
  %65 = bitcast i8* %64 to %struct.H*
  call void @H.constructor(%struct.H* %65, i32 0)
  %66 = call i8* @nish_alloc_struct(i64 8)
  %67 = bitcast i8* %66 to %struct.H*
  call void @H.constructor(%struct.H* %67, i32 1)
  %68 = call i1 @copied(%struct.H* %65, %struct.H* %67, i32 2)
  %69 = select i1 %68, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %69)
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
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!22, !23, !24, !25, !26}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"H", !2, i64 0, !2, i64 4}
!4 = !{!3, !2, i64 4}
!5 = !{!3, !2, i64 0}
!6 = !{!"ptr", !1, i64 0}
!7 = !{!"Box", !6, i64 0}
!8 = !{!7, !6, i64 0}
!9 = !{!"nish array"}
!10 = !{!"header", !9}
!11 = !{!"elements", !9}
!12 = !{!10}
!13 = !{!11}
!14 = !{!"header i64", !1, i64 0}
!15 = !{!"header ptr", !1, i64 0}
!16 = !{!"array header", !14, i64 0, !14, i64 8, !15, i64 16}
!17 = !{!16, !14, i64 0}
!18 = !{!16, !15, i64 16}
!19 = !{!"element ptr", !1, i64 0}
!20 = !{!19, !19, i64 0}
!21 = !{!16, !14, i64 8}
!22 = !{i32 8, !"cf-protection-branch", i32 1}
!23 = !{i32 8, !"cf-protection-return", i32 1}
!24 = !{i32 8, !"branch-target-enforcement", i32 1}
!25 = !{i32 8, !"sign-return-address", i32 1}
!26 = !{i32 4, !"probe-stack", !"inline-asm"}
