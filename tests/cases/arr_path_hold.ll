%struct.State = type { %struct.nish_array*, %struct.nish_array*, i32 }
%struct.Finder = type { %struct.State*, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"abc\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_panic_index(i64 noundef, i64 noundef) #4
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #5

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #6 {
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

define internal void @State.constructor(%struct.State* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %idx, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %holder) #0 {
entry:
  %0 = getelementptr inbounds %struct.State, %struct.State* %this, i32 0, i32 0
  store %struct.nish_array* %idx, %struct.nish_array** %0, align 8, !tbaa !5
  %1 = getelementptr inbounds %struct.State, %struct.State* %this, i32 0, i32 1
  store %struct.nish_array* %holder, %struct.nish_array** %1, align 8, !tbaa !6
  %2 = getelementptr inbounds %struct.State, %struct.State* %this, i32 0, i32 2
  store i32 0, i32* %2, align 4, !tbaa !7
  ret void
}

define internal void @Finder.constructor(%struct.Finder* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, %struct.State* noundef nonnull align 8 dereferenceable(24) %state, i8* noundef nonnull noalias readonly align 8 %src) #0 {
entry:
  %0 = getelementptr inbounds %struct.Finder, %struct.Finder* %this, i32 0, i32 0
  store %struct.State* %state, %struct.State** %0, align 8, !tbaa !9
  %1 = getelementptr inbounds %struct.Finder, %struct.Finder* %this, i32 0, i32 1
  store i8* %src, i8** %1, align 8, !tbaa !10
  ret void
}

define internal noundef zeroext i1 @Finder.find(%struct.Finder* noundef nonnull readonly align 8 dereferenceable(16) nocapture %this, i32 noundef %v, i32 noundef %w) #1 {
entry:
  %k.addr = alloca i32, align 4
  store i32 0, i32* %k.addr, align 4
  %0 = getelementptr inbounds %struct.Finder, %struct.Finder* %this, i32 0, i32 0
  %1 = load %struct.State*, %struct.State** %0, align 8, !tbaa !9
  %2 = getelementptr inbounds %struct.State, %struct.State* %1, i32 0, i32 0
  %3 = load %struct.nish_array*, %struct.nish_array** %2, align 8, !tbaa !5, !nonnull !11, !dereferenceable !12, !align !13
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %8 = getelementptr inbounds %struct.Finder, %struct.Finder* %this, i32 0, i32 0
  %9 = load %struct.State*, %struct.State** %8, align 8, !tbaa !9
  %10 = getelementptr inbounds %struct.State, %struct.State* %9, i32 0, i32 1
  %11 = load %struct.nish_array*, %struct.nish_array** %10, align 8, !tbaa !6, !nonnull !11, !dereferenceable !12, !align !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  br label %while.cond

while.cond:
  %16 = load i32, i32* %k.addr, align 4
  %17 = trunc i64 %5 to i32
  %18 = icmp slt i32 %16, %17
  br i1 %18, label %while.body, label %while.end

while.body:
  %19 = load i32, i32* %k.addr, align 4
  %20 = sext i32 %19 to i64
  %21 = bitcast i8* %7 to i32*
  %22 = getelementptr inbounds i32, i32* %21, i64 %20
  %23 = load i32, i32* %22, align 4, !alias.scope !18, !noalias !17, !tbaa !25
  %24 = icmp eq i32 %23, %v
  br i1 %24, label %land.rhs, label %land.end

land.rhs:
  %25 = load i32, i32* %k.addr, align 4
  %26 = sext i32 %25 to i64
  %27 = icmp ult i64 %26, %13
  br i1 %27, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %26, i64 %13)
  unreachable

bounds.ok:
  %28 = bitcast i8* %15 to i32*
  %29 = getelementptr inbounds i32, i32* %28, i64 %26
  %30 = load i32, i32* %29, align 4, !alias.scope !18, !noalias !17, !tbaa !25
  %31 = icmp eq i32 %30, %w
  br label %land.end

land.end:
  %32 = phi i1 [ false, %while.body ], [ %31, %bounds.ok ]
  br i1 %32, label %if.then, label %if.end

if.then:
  ret i1 true

if.end:
  %33 = load i32, i32* %k.addr, align 4
  %34 = add nsw i32 %33, 1
  store i32 %34, i32* %k.addr, align 4
  br label %while.cond

while.end:
  ret i1 false
}

define internal noundef i32 @Finder.sumCodes(%struct.Finder* noundef nonnull readonly align 8 dereferenceable(16) nocapture %this) #1 {
entry:
  %s.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  store i32 0, i32* %s.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %while.cond

while.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = getelementptr inbounds %struct.Finder, %struct.Finder* %this, i32 0, i32 1
  %2 = load i8*, i8** %1, align 8, !tbaa !10
  %3 = bitcast i8* %2 to i64*
  %4 = load i64, i64* %3, align 8
  %5 = trunc i64 %4 to i32
  %6 = icmp slt i32 %0, %5
  br i1 %6, label %while.body, label %while.end

while.body:
  %7 = load i32, i32* %s.addr, align 4
  %8 = getelementptr inbounds %struct.Finder, %struct.Finder* %this, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8, !tbaa !10
  %10 = load i32, i32* %i.addr, align 4
  %11 = sext i32 %10 to i64
  %12 = getelementptr inbounds i8, i8* %9, i64 8
  %13 = getelementptr inbounds i8, i8* %12, i64 %11
  %14 = load i8, i8* %13, align 1
  %15 = zext i8 %14 to i32
  %16 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %7, i32 %15)
  %17 = extractvalue { i32, i1 } %16, 0
  %18 = extractvalue { i32, i1 } %16, 1
  br i1 %18, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %17, i32* %s.addr, align 4
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %21 = load i32, i32* %s.addr, align 4
  ret i32 %21

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @hoisted(%struct.State* noundef nonnull align 8 dereferenceable(24) nocapture %h) #1 {
entry:
  %n.addr = alloca i32, align 4
  %s.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.State, %struct.State* %h, i32 0, i32 0
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !5, !nonnull !11, !dereferenceable !12, !align !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %4 = trunc i64 %3 to i32
  store i32 %4, i32* %n.addr, align 4
  store i32 0, i32* %s.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %5 = getelementptr inbounds %struct.State, %struct.State* %h, i32 0, i32 0
  %6 = load %struct.nish_array*, %struct.nish_array** %5, align 8, !tbaa !5, !nonnull !11, !dereferenceable !12, !align !13
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  br label %while.cond

while.cond:
  %9 = load i32, i32* %i.addr, align 4
  %10 = load i32, i32* %n.addr, align 4
  %11 = icmp slt i32 %9, %10
  br i1 %11, label %while.body, label %while.end

while.body:
  %12 = getelementptr inbounds %struct.State, %struct.State* %h, i32 0, i32 2
  %13 = load i32, i32* %12, align 4, !tbaa !7
  %14 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %13, i32 1)
  %15 = extractvalue { i32, i1 } %14, 0
  %16 = extractvalue { i32, i1 } %14, 1
  br i1 %16, label %ovf.fail, label %ovf.ok

ovf.ok:
  %17 = getelementptr inbounds %struct.State, %struct.State* %h, i32 0, i32 2
  store i32 %15, i32* %17, align 4, !tbaa !7
  %18 = load i32, i32* %s.addr, align 4
  %19 = load i32, i32* %i.addr, align 4
  %20 = sext i32 %19 to i64
  %21 = bitcast i8* %8 to i32*
  %22 = getelementptr inbounds i32, i32* %21, i64 %20
  %23 = load i32, i32* %22, align 4, !alias.scope !18, !noalias !17, !tbaa !25
  %24 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %18, i32 %23)
  %25 = extractvalue { i32, i1 } %24, 0
  %26 = extractvalue { i32, i1 } %24, 1
  br i1 %26, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %25, i32* %s.addr, align 4
  %27 = load i32, i32* %i.addr, align 4
  %28 = add nsw i32 %27, 1
  store i32 %28, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %29 = load i32, i32* %s.addr, align 4
  ret i32 %29

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @third(%struct.State* noundef nonnull readonly align 8 dereferenceable(24) nocapture %h) #2 {
entry:
  %0 = getelementptr inbounds %struct.State, %struct.State* %h, i32 0, i32 0
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !5, !nonnull !11, !dereferenceable !12, !align !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %4 = trunc i64 %3 to i32
  %5 = icmp sgt i32 %4, 2
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = getelementptr inbounds %struct.State, %struct.State* %h, i32 0, i32 0
  %7 = load %struct.nish_array*, %struct.nish_array** %6, align 8, !tbaa !5, !nonnull !11, !dereferenceable !12, !align !13
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %10 = bitcast i8* %9 to i32*
  %11 = getelementptr inbounds i32, i32* %10, i64 2
  %12 = load i32, i32* %11, align 4, !alias.scope !18, !noalias !17, !tbaa !25
  ret i32 %12

if.end:
  ret i32 -1
}

define noundef i32 @nish_main() #1 {
entry:
  %st.addr = alloca %struct.State*, align 8
  %f.addr = alloca %struct.Finder*, align 8
  %Finder.obj = alloca %struct.Finder, align 8
  %State.obj = alloca %struct.State, align 8
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.State*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 3, i64* %4, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 3, i64* %5, align 8, !alias.scope !17, !noalias !18, !tbaa !26
  %6 = call i8* @nish_alloc_struct(i64 12)
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %6, i8** %7, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %8 = bitcast i8* %6 to i32*
  %9 = getelementptr inbounds i32, i32* %8, i64 0
  store i32 4, i32* %9, align 4, !alias.scope !18, !noalias !17, !tbaa !25
  %10 = getelementptr inbounds i32, i32* %8, i64 1
  store i32 5, i32* %10, align 4, !alias.scope !18, !noalias !17, !tbaa !25
  %11 = getelementptr inbounds i32, i32* %8, i64 2
  store i32 6, i32* %11, align 4, !alias.scope !18, !noalias !17, !tbaa !25
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 3, i64* %14, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 3, i64* %15, align 8, !alias.scope !17, !noalias !18, !tbaa !26
  %16 = call i8* @nish_alloc_struct(i64 12)
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* %16, i8** %17, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %18 = bitcast i8* %16 to i32*
  %19 = getelementptr inbounds i32, i32* %18, i64 0
  store i32 1, i32* %19, align 4, !alias.scope !18, !noalias !17, !tbaa !25
  %20 = getelementptr inbounds i32, i32* %18, i64 1
  store i32 2, i32* %20, align 4, !alias.scope !18, !noalias !17, !tbaa !25
  %21 = getelementptr inbounds i32, i32* %18, i64 2
  store i32 3, i32* %21, align 4, !alias.scope !18, !noalias !17, !tbaa !25
  call void @State.constructor(%struct.State* %1, %struct.nish_array* %3, %struct.nish_array* %13)
  store %struct.State* %1, %struct.State** %st.addr, align 8
  %22 = load %struct.State*, %struct.State** %st.addr, align 8
  call void @Finder.constructor(%struct.Finder* %Finder.obj, %struct.State* %22, i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*))
  store %struct.Finder* %Finder.obj, %struct.Finder** %f.addr, align 8
  %23 = load %struct.Finder*, %struct.Finder** %f.addr, align 8
  %24 = call i1 @Finder.find(%struct.Finder* %23, i32 5, i32 2)
  %25 = select i1 %24, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
  %26 = call i8* @nish_str_concat(i8* %25, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %27 = load %struct.Finder*, %struct.Finder** %f.addr, align 8
  %28 = call i1 @Finder.find(%struct.Finder* %27, i32 5, i32 3)
  %29 = select i1 %28, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
  %30 = call i8* @nish_str_concat(i8* %26, i8* %29)
  call void @nish_print(i8* %30)
  %31 = load %struct.Finder*, %struct.Finder** %f.addr, align 8
  %32 = call i32 @Finder.sumCodes(%struct.Finder* %31)
  %33 = call i8* @nish_str_from_i32(i32 %32)
  call void @nish_print(i8* %33)
  %34 = load %struct.State*, %struct.State** %st.addr, align 8
  %35 = call i32 @hoisted(%struct.State* %34)
  %36 = call i8* @nish_str_from_i32(i32 %35)
  %37 = call i8* @nish_str_concat(i8* %36, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %38 = load %struct.State*, %struct.State** %st.addr, align 8
  %39 = getelementptr inbounds %struct.State, %struct.State* %38, i32 0, i32 2
  %40 = load i32, i32* %39, align 4, !tbaa !7
  %41 = call i8* @nish_str_from_i32(i32 %40)
  %42 = call i8* @nish_str_concat(i8* %37, i8* %41)
  call void @nish_print(i8* %42)
  %43 = load %struct.State*, %struct.State** %st.addr, align 8
  %44 = call i32 @third(%struct.State* %43)
  %45 = call i8* @nish_str_from_i32(i32 %44)
  %46 = call i8* @nish_str_concat(i8* %45, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %47 = call i8* @nish_alloc_struct(i64 24)
  %48 = bitcast i8* %47 to %struct.nish_array*
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 0
  store i64 1, i64* %49, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 1
  store i64 1, i64* %50, align 8, !alias.scope !17, !noalias !18, !tbaa !26
  %51 = call i8* @nish_alloc_struct(i64 4)
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 2
  store i8* %51, i8** %52, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %53 = bitcast i8* %51 to i32*
  %54 = getelementptr inbounds i32, i32* %53, i64 0
  store i32 1, i32* %54, align 4, !alias.scope !18, !noalias !17, !tbaa !25
  %55 = call i8* @nish_alloc_struct(i64 24)
  %56 = bitcast i8* %55 to %struct.nish_array*
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 0
  store i64 1, i64* %57, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 1
  store i64 1, i64* %58, align 8, !alias.scope !17, !noalias !18, !tbaa !26
  %59 = call i8* @nish_alloc_struct(i64 4)
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 2
  store i8* %59, i8** %60, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %61 = bitcast i8* %59 to i32*
  %62 = getelementptr inbounds i32, i32* %61, i64 0
  store i32 1, i32* %62, align 4, !alias.scope !18, !noalias !17, !tbaa !25
  call void @State.constructor(%struct.State* %State.obj, %struct.nish_array* %48, %struct.nish_array* %56)
  %63 = call i32 @third(%struct.State* %State.obj)
  %64 = call i8* @nish_str_from_i32(i32 %63)
  %65 = call i8* @nish_str_concat(i8* %46, i8* %64)
  call void @nish_print(i8* %65)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!27, !28, !29, !30, !31}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"i32", !1, i64 0}
!4 = !{!"State", !2, i64 0, !2, i64 8, !3, i64 16}
!5 = !{!4, !2, i64 0}
!6 = !{!4, !2, i64 8}
!7 = !{!4, !3, i64 16}
!8 = !{!"Finder", !2, i64 0, !2, i64 8}
!9 = !{!8, !2, i64 0}
!10 = !{!8, !2, i64 8}
!11 = !{}
!12 = !{i64 24}
!13 = !{i64 8}
!14 = !{!"nish array"}
!15 = !{!"header", !14}
!16 = !{!"elements", !14}
!17 = !{!15}
!18 = !{!16}
!19 = !{!"header i64", !1, i64 0}
!20 = !{!"header ptr", !1, i64 0}
!21 = !{!"array header", !19, i64 0, !19, i64 8, !20, i64 16}
!22 = !{!21, !19, i64 0}
!23 = !{!21, !20, i64 16}
!24 = !{!"element i32", !1, i64 0}
!25 = !{!24, !24, i64 0}
!26 = !{!21, !19, i64 8}
!27 = !{i32 8, !"cf-protection-branch", i32 1}
!28 = !{i32 8, !"cf-protection-return", i32 1}
!29 = !{i32 8, !"branch-target-enforcement", i32 1}
!30 = !{i32 8, !"sign-return-address", i32 1}
!31 = !{i32 4, !"probe-stack", !"inline-asm"}
