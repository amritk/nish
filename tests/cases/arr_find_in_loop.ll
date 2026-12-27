%struct.Item = type { i32, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.i64.bool = type { i1, i64, i1 }
%struct.nish_result.i32.bool = type { i1, i32, i1 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"item \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare void @nish_panic_index(i64 noundef, i64 noundef) #6
declare extern_weak void @nish_panic_overflow(i32 noundef) #6
declare { i64, i1 } @llvm.sadd.with.overflow.i64(i64, i64) #3

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #7 {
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

define internal void @Item.constructor(%struct.Item* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, i32 noundef %id, i8* noundef nonnull noalias readonly align 8 %label) #0 {
entry:
  %0 = getelementptr inbounds %struct.Item, %struct.Item* %this, i32 0, i32 0
  store i32 %id, i32* %0, align 4, !tbaa !5
  %1 = getelementptr inbounds %struct.Item, %struct.Item* %this, i32 0, i32 1
  store i8* %label, i8** %1, align 8, !tbaa !6
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @build(i32 noundef %n) #1 {
entry:
  %items.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  store %struct.nish_array* %1, %struct.nish_array** %items.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %5 = load i32, i32* %i.addr, align 4
  %6 = icmp slt i32 %5, 4
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load %struct.nish_array*, %struct.nish_array** %items.addr, align 8
  %8 = call i8* @nish_alloc_struct(i64 16)
  %9 = bitcast i8* %8 to %struct.Item*
  %10 = load i32, i32* %i.addr, align 4
  %11 = add nsw i32 %n, %10
  %12 = load i32, i32* %i.addr, align 4
  %13 = add nsw i32 %n, %12
  %14 = call i8* @nish_str_from_i32(i32 %13)
  %15 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i8* %14)
  call void @Item.constructor(%struct.Item* %9, i32 %11, i8* %15)
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %17 = load i64, i64* %16, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %19 = load i64, i64* %18, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %20 = icmp eq i64 %17, %19
  br i1 %20, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %23 = bitcast i8* %22 to %struct.Item**
  %24 = getelementptr inbounds %struct.Item*, %struct.Item** %23, i64 %17
  store %struct.Item* %9, %struct.Item** %24, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %25 = add i64 %17, 1
  store i64 %25, i64* %16, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %26 = trunc i64 %25 to i32
  br label %for.inc

for.inc:
  %27 = load i32, i32* %i.addr, align 4
  %28 = add nsw i32 %27, 1
  store i32 %28, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %29 = load %struct.nish_array*, %struct.nish_array** %items.addr, align 8
  ret %struct.nish_array* %29
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.Item* @lastBound(i32 noundef %passes) #1 {
entry:
  %kept.addr = alloca %struct.Item*, align 8
  %n.addr = alloca i32, align 4
  %items.addr = alloca %struct.nish_array*, align 8
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.Item*
  call void @Item.constructor(%struct.Item* %1, i32 -1, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*))
  store %struct.Item* %1, %struct.Item** %kept.addr, align 8
  store i32 0, i32* %n.addr, align 4
  br label %for.cond

for.cond:
  %2 = load i32, i32* %n.addr, align 4
  %3 = icmp slt i32 %2, %passes
  br i1 %3, label %for.body, label %for.end

for.body:
  %4 = load i32, i32* %n.addr, align 4
  %5 = call %struct.nish_array* @build(i32 %4)
  store %struct.nish_array* %5, %struct.nish_array** %items.addr, align 8
  %6 = load %struct.nish_array*, %struct.nish_array** %items.addr, align 8
  %7 = call %struct.Item* @nish.find$$Item$fn.16.lastBound$arrow0(%struct.nish_array* %6)
  %8 = icmp ne %struct.Item* %7, null
  %9 = load %struct.Item*, %struct.Item** %kept.addr, align 8
  %10 = select i1 %8, %struct.Item* %7, %struct.Item* %9
  store %struct.Item* %10, %struct.Item** %kept.addr, align 8
  br label %for.inc

for.inc:
  %11 = load i32, i32* %n.addr, align 4
  %12 = add nsw i32 %11, 1
  store i32 %12, i32* %n.addr, align 4
  br label %for.cond

for.end:
  %13 = load %struct.Item*, %struct.Item** %kept.addr, align 8
  ret %struct.Item* %13
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.Item* @lastDirect(i32 noundef %passes) #1 {
entry:
  %kept.addr = alloca %struct.Item*, align 8
  %n.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.Item*
  call void @Item.constructor(%struct.Item* %1, i32 -1, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*))
  store %struct.Item* %1, %struct.Item** %kept.addr, align 8
  store i32 0, i32* %n.addr, align 4
  br label %for.cond

for.cond:
  %2 = load i32, i32* %n.addr, align 4
  %3 = icmp slt i32 %2, %passes
  br i1 %3, label %for.body, label %for.end

for.body:
  %4 = load i32, i32* %n.addr, align 4
  %5 = call %struct.nish_array* @build(i32 %4)
  %6 = call %struct.Item* @nish.findIndexed$$Item$fn.17.lastDirect$arrow0(%struct.nish_array* %5)
  %7 = icmp ne %struct.Item* %6, null
  %8 = load %struct.Item*, %struct.Item** %kept.addr, align 8
  %9 = select i1 %7, %struct.Item* %6, %struct.Item* %8
  store %struct.Item* %9, %struct.Item** %kept.addr, align 8
  br label %for.inc

for.inc:
  %10 = load i32, i32* %n.addr, align 4
  %11 = add nsw i32 %10, 1
  store i32 %11, i32* %n.addr, align 4
  br label %for.cond

for.end:
  %12 = load %struct.Item*, %struct.Item** %kept.addr, align 8
  ret %struct.Item* %12
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.Item* @lastNarrowed(i32 noundef %passes) #1 {
entry:
  %kept.addr = alloca %struct.Item*, align 8
  %n.addr = alloca i32, align 4
  %items.addr = alloca %struct.nish_array*, align 8
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.Item*
  call void @Item.constructor(%struct.Item* %1, i32 -1, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*))
  store %struct.Item* %1, %struct.Item** %kept.addr, align 8
  store i32 0, i32* %n.addr, align 4
  br label %for.cond

for.cond:
  %2 = load i32, i32* %n.addr, align 4
  %3 = icmp slt i32 %2, %passes
  br i1 %3, label %for.body, label %for.end

for.body:
  %4 = load i32, i32* %n.addr, align 4
  %5 = call %struct.nish_array* @build(i32 %4)
  store %struct.nish_array* %5, %struct.nish_array** %items.addr, align 8
  %6 = load %struct.nish_array*, %struct.nish_array** %items.addr, align 8
  %7 = call %struct.Item* @nish.find$$Item$fn.19.lastNarrowed$arrow0(%struct.nish_array* %6)
  %8 = icmp ne %struct.Item* %7, null
  br i1 %8, label %if.then, label %if.end

if.then:
  store %struct.Item* %7, %struct.Item** %kept.addr, align 8
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %9 = load i32, i32* %n.addr, align 4
  %10 = add nsw i32 %9, 1
  store i32 %10, i32* %n.addr, align 4
  br label %for.cond

for.end:
  %11 = load %struct.Item*, %struct.Item** %kept.addr, align 8
  ret %struct.Item* %11
}

define internal noundef i64 @sumOfHits(i32 noundef %passes) #1 {
entry:
  %sum.addr = alloca i64, align 8
  %n.addr = alloca i32, align 4
  %wide.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [3 x i64], align 8
  %narrow.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [3 x i32], align 8
  store i64 0, i64* %sum.addr, align 8
  store i32 0, i32* %n.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %n.addr, align 4
  %1 = icmp slt i32 %0, %passes
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = load i32, i32* %n.addr, align 4
  %3 = sext i32 %2 to i64
  %4 = load i32, i32* %n.addr, align 4
  %5 = sext i32 %4 to i64
  %6 = add nsw i64 %5, 1
  %7 = load i32, i32* %n.addr, align 4
  %8 = sext i32 %7 to i64
  %9 = add nsw i64 %8, 2
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 3, i64* %10, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 3, i64* %11, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %12 = bitcast [3 x i64]* %arr.data to i8*
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %12, i8** %13, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %14 = bitcast i8* %12 to i64*
  %15 = getelementptr inbounds i64, i64* %14, i64 0
  store i64 %3, i64* %15, align 8, !alias.scope !11, !noalias !10, !tbaa !21
  %16 = getelementptr inbounds i64, i64* %14, i64 1
  store i64 %6, i64* %16, align 8, !alias.scope !11, !noalias !10, !tbaa !21
  %17 = getelementptr inbounds i64, i64* %14, i64 2
  store i64 %9, i64* %17, align 8, !alias.scope !11, !noalias !10, !tbaa !21
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %wide.addr, align 8
  %18 = load i32, i32* %n.addr, align 4
  %19 = load i32, i32* %n.addr, align 4
  %20 = add nsw i32 %19, 1
  %21 = load i32, i32* %n.addr, align 4
  %22 = add nsw i32 %21, 2
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 3, i64* %23, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 3, i64* %24, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %25 = bitcast [3 x i32]* %arr.data.1 to i8*
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %25, i8** %26, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %27 = bitcast i8* %25 to i32*
  %28 = getelementptr inbounds i32, i32* %27, i64 0
  store i32 %18, i32* %28, align 4, !alias.scope !11, !noalias !10, !tbaa !23
  %29 = getelementptr inbounds i32, i32* %27, i64 1
  store i32 %20, i32* %29, align 4, !alias.scope !11, !noalias !10, !tbaa !23
  %30 = getelementptr inbounds i32, i32* %27, i64 2
  store i32 %22, i32* %30, align 4, !alias.scope !11, !noalias !10, !tbaa !23
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %narrow.addr, align 8
  %31 = load %struct.nish_array*, %struct.nish_array** %wide.addr, align 8
  %32 = call { i1, i64, i64 } @nish.findScalar$i64$fn.16.sumOfHits$arrow0(%struct.nish_array* %31)
  %33 = extractvalue { i1, i64, i64 } %32, 0
  %34 = extractvalue { i1, i64, i64 } %32, 1
  br i1 %33, label %if.then, label %if.end

if.then:
  %35 = load i64, i64* %sum.addr, align 8
  %36 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %35, i64 %34)
  %37 = extractvalue { i64, i1 } %36, 0
  %38 = extractvalue { i64, i1 } %36, 1
  br i1 %38, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i64 %37, i64* %sum.addr, align 8
  br label %if.end

if.end:
  %39 = load i64, i64* %sum.addr, align 8
  %40 = load %struct.nish_array*, %struct.nish_array** %narrow.addr, align 8
  %41 = call { i1, i32, i32 } @nish.findScalar$i32$fn.16.sumOfHits$arrow1(%struct.nish_array* %40)
  %42 = extractvalue { i1, i32, i32 } %41, 0
  %43 = extractvalue { i1, i32, i32 } %41, 1
  %44 = select i1 %42, i32 %43, i32 0
  %45 = sext i32 %44 to i64
  %46 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %39, i64 %45)
  %47 = extractvalue { i64, i1 } %46, 0
  %48 = extractvalue { i64, i1 } %46, 1
  br i1 %48, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i64 %47, i64* %sum.addr, align 8
  br label %for.inc

for.inc:
  %49 = load i32, i32* %n.addr, align 4
  %50 = add nsw i32 %49, 1
  store i32 %50, i32* %n.addr, align 4
  br label %for.cond

for.end:
  %51 = load i64, i64* %sum.addr, align 8
  ret i64 %51

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @nish_main() #1 {
entry:
  %bound.addr = alloca %struct.Item*, align 8
  %direct.addr = alloca %struct.Item*, align 8
  %narrowed.addr = alloca %struct.Item*, align 8
  %over.addr = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.Item* @lastBound(i32 200)
  store %struct.Item* %0, %struct.Item** %bound.addr, align 8
  %1 = call %struct.Item* @lastDirect(i32 200)
  store %struct.Item* %1, %struct.Item** %direct.addr, align 8
  %2 = call %struct.Item* @lastNarrowed(i32 200)
  store %struct.Item* %2, %struct.Item** %narrowed.addr, align 8
  %3 = call %struct.nish_array* @build(i32 1000)
  store %struct.nish_array* %3, %struct.nish_array** %over.addr, align 8
  %4 = load %struct.Item*, %struct.Item** %bound.addr, align 8
  %5 = getelementptr inbounds %struct.Item, %struct.Item* %4, i32 0, i32 0
  %6 = load i32, i32* %5, align 4, !tbaa !5
  %7 = call i8* @nish_str_from_i32(i32 %6)
  %8 = call i8* @nish_str_concat(i8* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %9 = load %struct.Item*, %struct.Item** %bound.addr, align 8
  %10 = getelementptr inbounds %struct.Item, %struct.Item* %9, i32 0, i32 1
  %11 = load i8*, i8** %10, align 8, !tbaa !6
  %12 = call i8* @nish_str_concat(i8* %8, i8* %11)
  call void @nish_print(i8* %12)
  %13 = load %struct.Item*, %struct.Item** %direct.addr, align 8
  %14 = getelementptr inbounds %struct.Item, %struct.Item* %13, i32 0, i32 0
  %15 = load i32, i32* %14, align 4, !tbaa !5
  %16 = call i8* @nish_str_from_i32(i32 %15)
  %17 = call i8* @nish_str_concat(i8* %16, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %18 = load %struct.Item*, %struct.Item** %direct.addr, align 8
  %19 = getelementptr inbounds %struct.Item, %struct.Item* %18, i32 0, i32 1
  %20 = load i8*, i8** %19, align 8, !tbaa !6
  %21 = call i8* @nish_str_concat(i8* %17, i8* %20)
  call void @nish_print(i8* %21)
  %22 = load %struct.Item*, %struct.Item** %narrowed.addr, align 8
  %23 = getelementptr inbounds %struct.Item, %struct.Item* %22, i32 0, i32 0
  %24 = load i32, i32* %23, align 4, !tbaa !5
  %25 = call i8* @nish_str_from_i32(i32 %24)
  %26 = call i8* @nish_str_concat(i8* %25, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %27 = load %struct.Item*, %struct.Item** %narrowed.addr, align 8
  %28 = getelementptr inbounds %struct.Item, %struct.Item* %27, i32 0, i32 1
  %29 = load i8*, i8** %28, align 8, !tbaa !6
  %30 = call i8* @nish_str_concat(i8* %26, i8* %29)
  call void @nish_print(i8* %30)
  %31 = load %struct.nish_array*, %struct.nish_array** %over.addr, align 8
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  %33 = load i64, i64* %32, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %34 = icmp ult i64 0, %33
  br i1 %34, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %33)
  unreachable

bounds.ok:
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %37 = bitcast i8* %36 to %struct.Item**
  %38 = getelementptr inbounds %struct.Item*, %struct.Item** %37, i64 0
  %39 = load %struct.Item*, %struct.Item** %38, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  %40 = getelementptr inbounds %struct.Item, %struct.Item* %39, i32 0, i32 1
  %41 = load i8*, i8** %40, align 8, !tbaa !6
  %42 = call i8* @nish_str_concat(i8* %41, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %43 = call i64 @sumOfHits(i32 100)
  %44 = call i8* @nish_str_from_i64(i64 %43)
  %45 = call i8* @nish_str_concat(i8* %42, i8* %44)
  call void @nish_print(i8* %45)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define hidden noundef zeroext i1 @lastBound$arrow0(%struct.Item* noundef nonnull readonly align 8 dereferenceable(16) nocapture %item) #2 {
entry:
  %0 = getelementptr inbounds %struct.Item, %struct.Item* %item, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !5
  %2 = srem i32 %1, 3
  %3 = icmp eq i32 %2, 2
  ret i1 %3
}

define hidden noundef zeroext i1 @lastDirect$arrow0(%struct.Item* noundef nonnull readonly align 8 dereferenceable(16) nocapture %item, i32 noundef %i) #2 {
entry:
  %0 = getelementptr inbounds %struct.Item, %struct.Item* %item, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !5
  %2 = srem i32 %1, 5
  %3 = icmp eq i32 %2, 4
  br i1 %3, label %land.rhs, label %land.end

land.rhs:
  %4 = icmp sgt i32 %i, 0
  br label %land.end

land.end:
  %5 = phi i1 [ false, %entry ], [ %4, %land.rhs ]
  ret i1 %5
}

define hidden noundef zeroext i1 @lastNarrowed$arrow0(%struct.Item* noundef nonnull readonly align 8 dereferenceable(16) nocapture %item) #2 {
entry:
  %0 = getelementptr inbounds %struct.Item, %struct.Item* %item, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !5
  %2 = srem i32 %1, 7
  %3 = icmp eq i32 %2, 6
  ret i1 %3
}

define hidden noundef zeroext i1 @sumOfHits$arrow0(i64 noundef %x) #3 {
entry:
  %0 = srem i64 %x, 3
  %1 = icmp eq i64 %0, 0
  ret i1 %1
}

define hidden noundef zeroext i1 @sumOfHits$arrow1(i32 noundef %x) #3 {
entry:
  %0 = icmp sgt i32 %x, 50
  ret i1 %0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal noundef align 8 %struct.Item* @nish.find$$Item$fn.16.lastBound$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #4 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca %struct.Item*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !10, !noalias !11, !tbaa !17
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
  %16 = bitcast i8* %6 to %struct.Item**
  %17 = getelementptr inbounds %struct.Item*, %struct.Item** %16, i64 %15
  %18 = load %struct.Item*, %struct.Item** %17, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  store %struct.Item* %18, %struct.Item** %x.addr, align 8
  %19 = load %struct.Item*, %struct.Item** %x.addr, align 8
  %20 = call i1 @lastBound$arrow0(%struct.Item* %19)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load %struct.Item*, %struct.Item** %x.addr, align 8
  ret %struct.Item* %21

if.end:
  br label %for.inc

for.inc:
  %22 = load i32, i32* %i.addr, align 4
  %23 = add nsw i32 %22, 1
  store i32 %23, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret %struct.Item* null
}

define internal noundef align 8 %struct.Item* @nish.findIndexed$$Item$fn.17.lastDirect$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #4 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca %struct.Item*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !10, !noalias !11, !tbaa !17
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
  %16 = bitcast i8* %6 to %struct.Item**
  %17 = getelementptr inbounds %struct.Item*, %struct.Item** %16, i64 %15
  %18 = load %struct.Item*, %struct.Item** %17, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  store %struct.Item* %18, %struct.Item** %x.addr, align 8
  %19 = load %struct.Item*, %struct.Item** %x.addr, align 8
  %20 = load i32, i32* %i.addr, align 4
  %21 = call i1 @lastDirect$arrow0(%struct.Item* %19, i32 %20)
  br i1 %21, label %if.then, label %if.end

if.then:
  %22 = load %struct.Item*, %struct.Item** %x.addr, align 8
  ret %struct.Item* %22

if.end:
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret %struct.Item* null
}

define internal noundef align 8 %struct.Item* @nish.find$$Item$fn.19.lastNarrowed$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #4 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca %struct.Item*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !10, !noalias !11, !tbaa !17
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
  %16 = bitcast i8* %6 to %struct.Item**
  %17 = getelementptr inbounds %struct.Item*, %struct.Item** %16, i64 %15
  %18 = load %struct.Item*, %struct.Item** %17, align 8, !alias.scope !11, !noalias !10, !tbaa !19
  store %struct.Item* %18, %struct.Item** %x.addr, align 8
  %19 = load %struct.Item*, %struct.Item** %x.addr, align 8
  %20 = call i1 @lastNarrowed$arrow0(%struct.Item* %19)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load %struct.Item*, %struct.Item** %x.addr, align 8
  ret %struct.Item* %21

if.end:
  br label %for.inc

for.inc:
  %22 = load i32, i32* %i.addr, align 4
  %23 = add nsw i32 %22, 1
  store i32 %23, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret %struct.Item* null
}

define internal { i1, i64, i64 } @nish.findScalar$i64$fn.16.sumOfHits$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #1 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca i64, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !10, !noalias !11, !tbaa !17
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
  %16 = bitcast i8* %6 to i64*
  %17 = getelementptr inbounds i64, i64* %16, i64 %15
  %18 = load i64, i64* %17, align 8, !alias.scope !11, !noalias !10, !tbaa !21
  store i64 %18, i64* %x.addr, align 8
  %19 = load i64, i64* %x.addr, align 8
  %20 = call i1 @sumOfHits$arrow0(i64 %19)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load i64, i64* %x.addr, align 8
  %22 = insertvalue { i1, i64, i64 } { i1 true, i64 undef, i64 undef }, i64 %21, 1
  ret { i1, i64, i64 } %22

if.end:
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %25 = zext i1 false to i64
  %26 = insertvalue { i1, i64, i64 } { i1 false, i64 undef, i64 undef }, i64 %25, 2
  ret { i1, i64, i64 } %26
}

define internal { i1, i32, i32 } @nish.findScalar$i32$fn.16.sumOfHits$arrow1(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #1 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !10, !noalias !11, !tbaa !17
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
  %18 = load i32, i32* %17, align 4, !alias.scope !11, !noalias !10, !tbaa !23
  store i32 %18, i32* %x.addr, align 4
  %19 = load i32, i32* %x.addr, align 4
  %20 = call i1 @sumOfHits$arrow1(i32 %19)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load i32, i32* %x.addr, align 4
  %22 = insertvalue { i1, i32, i32 } { i1 true, i32 undef, i32 undef }, i32 %21, 1
  ret { i1, i32, i32 } %22

if.end:
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %25 = zext i1 false to i32
  %26 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %25, 2
  ret { i1, i32, i32 } %26
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #4 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!24, !25, !26, !27, !28}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"ptr", !1, i64 0}
!4 = !{!"Item", !2, i64 0, !3, i64 8}
!5 = !{!4, !2, i64 0}
!6 = !{!4, !3, i64 8}
!7 = !{!"nish array"}
!8 = !{!"header", !7}
!9 = !{!"elements", !7}
!10 = !{!8}
!11 = !{!9}
!12 = !{!"header i64", !1, i64 0}
!13 = !{!"header ptr", !1, i64 0}
!14 = !{!"array header", !12, i64 0, !12, i64 8, !13, i64 16}
!15 = !{!14, !12, i64 0}
!16 = !{!14, !12, i64 8}
!17 = !{!14, !13, i64 16}
!18 = !{!"element ptr", !1, i64 0}
!19 = !{!18, !18, i64 0}
!20 = !{!"element i64", !1, i64 0}
!21 = !{!20, !20, i64 0}
!22 = !{!"element i32", !1, i64 0}
!23 = !{!22, !22, i64 0}
!24 = !{i32 8, !"cf-protection-branch", i32 1}
!25 = !{i32 8, !"cf-protection-return", i32 1}
!26 = !{i32 8, !"branch-target-enforcement", i32 1}
!27 = !{i32 8, !"sign-return-address", i32 1}
!28 = !{i32 4, !"probe-stack", !"inline-asm"}
