%struct.Item = type { i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #6
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #3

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

define internal void @Item.constructor(%struct.Item* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %cost) #0 {
entry:
  %0 = getelementptr inbounds %struct.Item, %struct.Item* %this, i32 0, i32 0
  store i32 %cost, i32* %0, align 4, !tbaa !4
  ret void
}

define internal noundef zeroext i1 @anyOver(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, i32 noundef %limit) #1 {
entry:
  %0 = call i1 @nish.some$i32$fn.14.anyOver$arrow0(%struct.nish_array* %xs, i32 %limit)
  ret i1 %0
}

define internal noundef i32 @firstCostly(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %items, i32 noundef %limit) #1 {
entry:
  %0 = call i32 @nish.findIndex$$Item$fn.18.firstCostly$arrow0(%struct.nish_array* %items, i32 %limit)
  ret i32 %0
}

define noundef i32 @nish_main() #2 {
entry:
  %xs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [6 x i32], align 8
  %items.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [4 x %struct.Item*], align 8
  %total.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %limit.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 6, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 6, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %2 = bitcast [6 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 1, i32* %5, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 9, i32* %6, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 2, i32* %7, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %8 = getelementptr inbounds i32, i32* %4, i64 3
  store i32 8, i32* %8, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %9 = getelementptr inbounds i32, i32* %4, i64 4
  store i32 3, i32* %9, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %10 = getelementptr inbounds i32, i32* %4, i64 5
  store i32 7, i32* %10, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %xs.addr, align 8
  %11 = call i8* @nish_alloc_struct(i64 4)
  %12 = bitcast i8* %11 to %struct.Item*
  call void @Item.constructor(%struct.Item* %12, i32 1)
  %13 = call i8* @nish_alloc_struct(i64 4)
  %14 = bitcast i8* %13 to %struct.Item*
  call void @Item.constructor(%struct.Item* %14, i32 4)
  %15 = call i8* @nish_alloc_struct(i64 4)
  %16 = bitcast i8* %15 to %struct.Item*
  call void @Item.constructor(%struct.Item* %16, i32 2)
  %17 = call i8* @nish_alloc_struct(i64 4)
  %18 = bitcast i8* %17 to %struct.Item*
  call void @Item.constructor(%struct.Item* %18, i32 7)
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 4, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 4, i64* %20, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %21 = bitcast [4 x %struct.Item*]* %arr.data.1 to i8*
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %21, i8** %22, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %23 = bitcast i8* %21 to %struct.Item**
  %24 = getelementptr inbounds %struct.Item*, %struct.Item** %23, i64 0
  store %struct.Item* %12, %struct.Item** %24, align 8, !alias.scope !9, !noalias !8, !tbaa !19
  %25 = getelementptr inbounds %struct.Item*, %struct.Item** %23, i64 1
  store %struct.Item* %14, %struct.Item** %25, align 8, !alias.scope !9, !noalias !8, !tbaa !19
  %26 = getelementptr inbounds %struct.Item*, %struct.Item** %23, i64 2
  store %struct.Item* %16, %struct.Item** %26, align 8, !alias.scope !9, !noalias !8, !tbaa !19
  %27 = getelementptr inbounds %struct.Item*, %struct.Item** %23, i64 3
  store %struct.Item* %18, %struct.Item** %27, align 8, !alias.scope !9, !noalias !8, !tbaa !19
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %items.addr, align 8
  store i32 0, i32* %total.addr, align 4
  store i32 0, i32* %k.addr, align 4
  br label %for.cond

for.cond:
  %28 = load i32, i32* %k.addr, align 4
  %29 = icmp slt i32 %28, 2000
  br i1 %29, label %for.body, label %for.end

for.body:
  %30 = load i32, i32* %k.addr, align 4
  %31 = srem i32 %30, 10
  store i32 %31, i32* %limit.addr, align 4
  %32 = load i32, i32* %total.addr, align 4
  %33 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %34 = load i32, i32* %limit.addr, align 4
  %35 = call i1 @anyOver(%struct.nish_array* %33, i32 %34)
  br i1 %35, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %36 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  %37 = load %struct.nish_array*, %struct.nish_array** %items.addr, align 8
  %38 = load i32, i32* %limit.addr, align 4
  %39 = call i32 @firstCostly(%struct.nish_array* %37, i32 %38)
  %40 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %36, i32 %39)
  %41 = extractvalue { i32, i1 } %40, 0
  %42 = extractvalue { i32, i1 } %40, 1
  br i1 %42, label %ovf.fail, label %ovf.ok

ovf.ok:
  %43 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %32, i32 %41)
  %44 = extractvalue { i32, i1 } %43, 0
  %45 = extractvalue { i32, i1 } %43, 1
  br i1 %45, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %44, i32* %total.addr, align 4
  br label %for.inc

for.inc:
  %46 = load i32, i32* %k.addr, align 4
  %47 = add nsw i32 %46, 1
  store i32 %47, i32* %k.addr, align 4
  br label %for.cond

for.end:
  %48 = load i32, i32* %total.addr, align 4
  %49 = call i8* @nish_str_from_i32(i32 %48)
  call void @nish_print(i8* %49)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define hidden noundef zeroext i1 @anyOver$arrow0(i32 noundef %x, i32 noundef %limit) #3 {
entry:
  %0 = icmp sgt i32 %x, %limit
  ret i1 %0
}

define hidden noundef zeroext i1 @firstCostly$arrow0(%struct.Item* noundef nonnull readonly align 8 dereferenceable(4) nocapture %it, i32 noundef %limit) #4 {
entry:
  %0 = getelementptr inbounds %struct.Item, %struct.Item* %it, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !4
  %2 = icmp sgt i32 %1, %limit
  ret i1 %2
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal noundef zeroext i1 @nish.some$i32$fn.14.anyOver$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, i32 noundef %cap.0) #1 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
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
  %18 = load i32, i32* %17, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %19 = call i1 @anyOver$arrow0(i32 %18, i32 %cap.0)
  br i1 %19, label %if.then, label %if.end

if.then:
  ret i1 true

if.end:
  br label %for.inc

for.inc:
  %20 = load i32, i32* %i.addr, align 4
  %21 = add nsw i32 %20, 1
  store i32 %21, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret i1 false
}

define internal noundef i32 @nish.findIndex$$Item$fn.18.firstCostly$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, i32 noundef %cap.0) #1 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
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
  %18 = load %struct.Item*, %struct.Item** %17, align 8, !alias.scope !9, !noalias !8, !tbaa !19
  %19 = call i1 @firstCostly$arrow0(%struct.Item* %18, i32 %cap.0)
  br i1 %19, label %if.then, label %if.end

if.then:
  %20 = load i32, i32* %i.addr, align 4
  ret i32 %20

if.end:
  br label %for.inc

for.inc:
  %21 = load i32, i32* %i.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret i32 -1
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!20, !21, !22, !23, !24}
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
!14 = !{!12, !10, i64 8}
!15 = !{!12, !11, i64 16}
!16 = !{!"element i32", !1, i64 0}
!17 = !{!16, !16, i64 0}
!18 = !{!"element ptr", !1, i64 0}
!19 = !{!18, !18, i64 0}
!20 = !{i32 8, !"cf-protection-branch", i32 1}
!21 = !{i32 8, !"cf-protection-return", i32 1}
!22 = !{i32 8, !"branch-target-enforcement", i32 1}
!23 = !{i32 8, !"sign-return-address", i32 1}
!24 = !{i32 4, !"probe-stack", !"inline-asm"}
