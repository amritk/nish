%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare void @nish_panic_index(i64 noundef, i64 noundef) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #4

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

define internal void @append(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %src, i32 noundef %at, i32 noundef %n) #0 {
entry:
  %j.addr = alloca i32, align 4
  store i32 0, i32* %j.addr, align 4
  %0 = load i32, i32* %j.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %append.check, label %append.slow

append.check:
  %2 = sub nsw i32 %n, 1
  %3 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %at, i32 %0)
  %4 = extractvalue { i32, i1 } %3, 0
  %5 = extractvalue { i32, i1 } %3, 1
  %6 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %at, i32 %2)
  %7 = extractvalue { i32, i1 } %6, 0
  %8 = extractvalue { i32, i1 } %6, 1
  %9 = or i1 %5, %8
  br i1 %9, label %append.slow, label %append.range

append.range:
  %10 = sext i32 %4 to i64
  %11 = sext i32 %7 to i64
  %12 = icmp slt i64 %10, 0
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %14 = load i64, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = icmp uge i64 %11, %14
  %16 = or i1 %12, %15
  br i1 %16, label %append.slow, label %append.room

append.room:
  %17 = sext i32 %n to i64
  %18 = sext i32 %0 to i64
  %19 = sub nsw i64 %17, %18
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = add i64 %21, %19
  %23 = icmp ugt i64 %22, 2147483647
  br i1 %23, label %append.slow, label %append.cap

append.cap:
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 1
  %25 = load i64, i64* %24, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %26 = icmp ult i64 %25, %22
  br i1 %26, label %append.empty, label %append.copy

append.empty:
  %27 = icmp eq i64 %21, 0
  br i1 %27, label %append.exact, label %append.grow

append.exact:
  %28 = call i8* @nish_alloc_struct(i64 %19)
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  store i8* %28, i8** %29, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 1
  store i64 %22, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %append.copy

append.grow:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  store i64 %25, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  call void @nish_array_grow(%struct.nish_array* %dst, i64 1)
  br label %append.cap

append.copy:
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %34 = bitcast i8* %33 to i8*
  %35 = getelementptr inbounds i8, i8* %34, i64 %21
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %37 = load i8*, i8** %36, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %38 = bitcast i8* %37 to i8*
  %39 = getelementptr inbounds i8, i8* %38, i64 %10
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %35, i8* %39, i64 %19, i1 false), !alias.scope !4, !noalias !3
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  store i64 %22, i64* %40, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.end

append.slow:
  br label %for.cond

for.cond:
  %41 = load i32, i32* %j.addr, align 4
  %42 = icmp slt i32 %41, %n
  br i1 %42, label %for.body, label %for.end

for.body:
  %43 = load i32, i32* %j.addr, align 4
  %44 = add nsw i32 %at, %43
  %45 = sext i32 %44 to i64
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %47 = load i64, i64* %46, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %48 = icmp ult i64 %45, %47
  br i1 %48, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %45, i64 %47)
  unreachable

bounds.ok:
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %50 = load i8*, i8** %49, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %51 = bitcast i8* %50 to i8*
  %52 = getelementptr inbounds i8, i8* %51, i64 %45
  %53 = load i8, i8* %52, align 1, !alias.scope !4, !noalias !3, !tbaa !14, !range !15
  %54 = trunc i8 %53 to i1
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %56 = load i64, i64* %55, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 1
  %58 = load i64, i64* %57, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %59 = icmp eq i64 %56, %58
  br i1 %59, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %dst, i64 1)
  br label %push.store

push.store:
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %61 = load i8*, i8** %60, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %62 = bitcast i8* %61 to i8*
  %63 = getelementptr inbounds i8, i8* %62, i64 %56
  %64 = zext i1 %54 to i8
  store i8 %64, i8* %63, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %65 = add i64 %56, 1
  store i64 %65, i64* %55, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %66 = trunc i64 %65 to i32
  br label %for.inc

for.inc:
  %67 = load i32, i32* %j.addr, align 4
  %68 = add nsw i32 %67, 1
  store i32 %68, i32* %j.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define noundef i32 @test() #0 {
entry:
  %src.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [6 x i8], align 8
  %dst.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [1 x i8], align 8
  %bits.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 6, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 6, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [6 x i8]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i8*
  %5 = getelementptr inbounds i8, i8* %4, i64 0
  %6 = zext i1 true to i8
  store i8 %6, i8* %5, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %7 = getelementptr inbounds i8, i8* %4, i64 1
  %8 = zext i1 false to i8
  store i8 %8, i8* %7, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %9 = getelementptr inbounds i8, i8* %4, i64 2
  %10 = zext i1 true to i8
  store i8 %10, i8* %9, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %11 = getelementptr inbounds i8, i8* %4, i64 3
  %12 = zext i1 true to i8
  store i8 %12, i8* %11, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %13 = getelementptr inbounds i8, i8* %4, i64 4
  %14 = zext i1 false to i8
  store i8 %14, i8* %13, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %15 = getelementptr inbounds i8, i8* %4, i64 5
  %16 = zext i1 true to i8
  store i8 %16, i8* %15, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %src.addr, align 8
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 1, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 1, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %19 = bitcast [1 x i8]* %arr.data.1 to i8*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %19, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %21 = bitcast i8* %19 to i8*
  %22 = getelementptr inbounds i8, i8* %21, i64 0
  %23 = zext i1 false to i8
  store i8 %23, i8* %22, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %dst.addr, align 8
  %24 = load %struct.nish_array*, %struct.nish_array** %dst.addr, align 8
  %25 = load %struct.nish_array*, %struct.nish_array** %src.addr, align 8
  call void @append(%struct.nish_array* %24, %struct.nish_array* %25, i32 1, i32 4)
  %26 = load %struct.nish_array*, %struct.nish_array** %dst.addr, align 8
  %27 = load %struct.nish_array*, %struct.nish_array** %dst.addr, align 8
  call void @append(%struct.nish_array* %26, %struct.nish_array* %27, i32 2, i32 3)
  store i32 0, i32* %bits.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %28 = load %struct.nish_array*, %struct.nish_array** %dst.addr, align 8
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %30 = load i64, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %33 = load i32, i32* %i.addr, align 4
  %34 = trunc i64 %30 to i32
  %35 = icmp slt i32 %33, %34
  br i1 %35, label %for.body, label %for.end

for.body:
  %36 = load i32, i32* %bits.addr, align 4
  %37 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %36, i32 2)
  %38 = extractvalue { i32, i1 } %37, 0
  %39 = extractvalue { i32, i1 } %37, 1
  br i1 %39, label %ovf.fail, label %ovf.ok

ovf.ok:
  %40 = load i32, i32* %i.addr, align 4
  %41 = sext i32 %40 to i64
  %42 = bitcast i8* %32 to i8*
  %43 = getelementptr inbounds i8, i8* %42, i64 %41
  %44 = load i8, i8* %43, align 1, !alias.scope !4, !noalias !3, !tbaa !14, !range !15
  %45 = trunc i8 %44 to i1
  br i1 %45, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %46 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  %47 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %38, i32 %46)
  %48 = extractvalue { i32, i1 } %47, 0
  %49 = extractvalue { i32, i1 } %47, 1
  br i1 %49, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %48, i32* %bits.addr, align 4
  br label %for.inc

for.inc:
  %50 = load i32, i32* %i.addr, align 4
  %51 = add nsw i32 %50, 1
  store i32 %51, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %52 = load %struct.nish_array*, %struct.nish_array** %dst.addr, align 8
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 0
  %54 = load i64, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %55 = trunc i64 %54 to i32
  %56 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %55, i32 1000)
  %57 = extractvalue { i32, i1 } %56, 0
  %58 = extractvalue { i32, i1 } %56, 1
  br i1 %58, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %59 = load i32, i32* %bits.addr, align 4
  %60 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %57, i32 %59)
  %61 = extractvalue { i32, i1 } %60, 0
  %62 = extractvalue { i32, i1 } %60, 1
  br i1 %62, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %61

ovf.fail:
  %ovf.op = phi i32 [ 2, %for.body ], [ 0, %cond.end ], [ 2, %for.end ], [ 0, %ovf.ok.2 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!16, !17, !18, !19, !20}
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
!13 = !{!"element i1", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{i8 0, i8 2}
!16 = !{i32 8, !"cf-protection-branch", i32 1}
!17 = !{i32 8, !"cf-protection-return", i32 1}
!18 = !{i32 8, !"branch-target-enforcement", i32 1}
!19 = !{i32 8, !"sign-return-address", i32 1}
!20 = !{i32 4, !"probe-stack", !"inline-asm"}
