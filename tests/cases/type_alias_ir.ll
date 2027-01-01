%struct.Sample = type { i32, i8* }
%struct.nish_result.i32.str = type { i1, i32, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"sample\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"negative\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare noundef i64 @nish_arena_mark() #3
declare void @nish_arena_release(i64 noundef) #3
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #5
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #0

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

define internal noundef i32 @widen(i8 noundef %b) #0 {
entry:
  %0 = zext i8 %b to i32
  ret i32 %0
}

define internal noundef i32 @sum(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %data) #1 {
entry:
  %total.addr = alloca i32, align 4
  %b.addr = alloca i8, align 1
  %forof.idx = alloca i64, align 8
  store i32 0, i32* %total.addr, align 4
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %0 = load i64, i64* %forof.idx, align 8
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %data, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = icmp ult i64 %0, %2
  br i1 %3, label %forof.body, label %forof.end

forof.body:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %data, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = bitcast i8* %5 to i8*
  %7 = getelementptr inbounds i8, i8* %6, i64 %0
  %8 = load i8, i8* %7, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  store i8 %8, i8* %b.addr, align 1
  %9 = load i32, i32* %total.addr, align 4
  %10 = load i8, i8* %b.addr, align 1
  %11 = call i32 @widen(i8 %10)
  %12 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %9, i32 %11)
  %13 = extractvalue { i32, i1 } %12, 0
  %14 = extractvalue { i32, i1 } %12, 1
  br i1 %14, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %13, i32* %total.addr, align 4
  br label %forof.inc

forof.inc:
  %15 = load i64, i64* %forof.idx, align 8
  %16 = add i64 %15, 1
  store i64 %16, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %17 = load i32, i32* %total.addr, align 4
  ret i32 %17

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @first(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %view) #2 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %view, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = icmp sgt i32 %2, 0
  br i1 %3, label %cond.true, label %cond.false

cond.true:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %view, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = bitcast i8* %5 to i32*
  %7 = getelementptr inbounds i32, i32* %6, i64 0
  %8 = load i32, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !15
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %9 = phi i32 [ %8, %cond.true ], [ 0, %cond.false ]
  ret i32 %9
}

define internal noundef nonnull align 8 i8* @labelOf(%struct.Sample* noundef readonly align 8 nocapture %r) #2 {
entry:
  %0 = icmp eq %struct.Sample* %r, null
  br i1 %0, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*)

if.end:
  %1 = getelementptr inbounds %struct.Sample, %struct.Sample* %r, i32 0, i32 1
  %2 = load i8*, i8** %1, align 8, !tbaa !19
  ret i8* %2
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.Sample* @reading(i32 noundef %value) #3 {
entry:
  %s.addr = alloca %struct.Sample*, align 8
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.Sample*
  %2 = getelementptr inbounds %struct.Sample, %struct.Sample* %1, i32 0, i32 0
  store i32 0, i32* %2, align 4, !tbaa !20
  %3 = getelementptr inbounds %struct.Sample, %struct.Sample* %1, i32 0, i32 1
  store i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*), i8** %3, align 8, !tbaa !19
  store %struct.Sample* %1, %struct.Sample** %s.addr, align 8
  %4 = load %struct.Sample*, %struct.Sample** %s.addr, align 8
  %5 = getelementptr inbounds %struct.Sample, %struct.Sample* %4, i32 0, i32 0
  store i32 %value, i32* %5, align 4, !tbaa !20
  %6 = load %struct.Sample*, %struct.Sample** %s.addr, align 8
  %7 = getelementptr inbounds %struct.Sample, %struct.Sample* %6, i32 0, i32 1
  store i8* bitcast ({ i64, [7 x i8] }* @.str.2 to i8*), i8** %7, align 8, !tbaa !19
  %8 = load %struct.Sample*, %struct.Sample** %s.addr, align 8
  ret %struct.Sample* %8
}

define internal { i1, i64, i8* } @parsed(i32 noundef %n) #3 {
entry:
  %0 = icmp slt i32 %n, 0
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* bitcast ({ i64, [9 x i8] }* @.str.3 to i8*), 2
  ret { i1, i64, i8* } %1

if.end:
  %2 = zext i32 %n to i64
  %3 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %2, 1
  ret { i1, i64, i8* } %3
}

define noundef i32 @test() #1 {
entry:
  %data.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [3 x i8], align 8
  %view.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [2 x i32], align 8
  %r.addr = alloca %struct.Sample*, align 8
  %p.addr = alloca %struct.nish_result.i32.str*, align 8
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = trunc i32 1 to i8
  %1 = trunc i32 2 to i8
  %2 = trunc i32 3 to i8
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 3, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 3, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !21
  %5 = bitcast [3 x i8]* %arr.data to i8*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %5, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %7 = bitcast i8* %5 to i8*
  %8 = getelementptr inbounds i8, i8* %7, i64 0
  store i8 %0, i8* %8, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %9 = getelementptr inbounds i8, i8* %7, i64 1
  store i8 %1, i8* %9, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %10 = getelementptr inbounds i8, i8* %7, i64 2
  store i8 %2, i8* %10, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %data.addr, align 8
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 2, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 2, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !21
  %13 = bitcast [2 x i32]* %arr.data.1 to i8*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %13, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %15 = bitcast i8* %13 to i32*
  %16 = getelementptr inbounds i32, i32* %15, i64 0
  store i32 10, i32* %16, align 4, !alias.scope !4, !noalias !3, !tbaa !15
  %17 = getelementptr inbounds i32, i32* %15, i64 1
  store i32 20, i32* %17, align 4, !alias.scope !4, !noalias !3, !tbaa !15
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %view.addr, align 8
  %18 = load %struct.nish_array*, %struct.nish_array** %data.addr, align 8
  %19 = call i32 @sum(%struct.nish_array* %18)
  %20 = call %struct.Sample* @reading(i32 %19)
  store %struct.Sample* %20, %struct.Sample** %r.addr, align 8
  %21 = load %struct.Sample*, %struct.Sample** %r.addr, align 8
  %22 = call i8* @labelOf(%struct.Sample* %21)
  call void @nish_print(i8* %22)
  %23 = call i8* @labelOf(%struct.Sample* null)
  call void @nish_print(i8* %23)
  %24 = load %struct.nish_array*, %struct.nish_array** %view.addr, align 8
  %25 = call i32 @first(%struct.nish_array* %24)
  %26 = call { i1, i64, i8* } @parsed(i32 %25)
  %27 = extractvalue { i1, i64, i8* } %26, 0
  %28 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %27, i1* %28, align 1
  %29 = extractvalue { i1, i64, i8* } %26, 1
  %30 = trunc i64 %29 to i32
  %31 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %30, i32* %31, align 4
  %32 = extractvalue { i1, i64, i8* } %26, 2
  %33 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %32, i8** %33, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj, %struct.nish_result.i32.str** %p.addr, align 8
  %34 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %p.addr, align 8
  %35 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %34, i32 0, i32 0
  %36 = load i1, i1* %35, align 1
  br i1 %36, label %cond.true, label %cond.false

cond.true:
  %37 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %p.addr, align 8
  %38 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %37, i32 0, i32 1
  %39 = load i32, i32* %38, align 4
  %40 = load %struct.Sample*, %struct.Sample** %r.addr, align 8
  %41 = getelementptr inbounds %struct.Sample, %struct.Sample* %40, i32 0, i32 0
  %42 = load i32, i32* %41, align 4, !tbaa !20
  %43 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %39, i32 %42)
  %44 = extractvalue { i32, i1 } %43, 0
  %45 = extractvalue { i32, i1 } %43, 1
  br i1 %45, label %ovf.fail, label %ovf.ok

ovf.ok:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %46 = phi i32 [ %44, %ovf.ok ], [ -1, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %46

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!22, !23, !24, !25, !26}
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
!12 = !{!"element i8", !6, i64 0}
!13 = !{!12, !12, i64 0}
!14 = !{!"element i32", !6, i64 0}
!15 = !{!14, !14, i64 0}
!16 = !{!"i32", !6, i64 0}
!17 = !{!"ptr", !6, i64 0}
!18 = !{!"Sample", !16, i64 0, !17, i64 8}
!19 = !{!18, !17, i64 8}
!20 = !{!18, !16, i64 0}
!21 = !{!9, !7, i64 8}
!22 = !{i32 8, !"cf-protection-branch", i32 1}
!23 = !{i32 8, !"cf-protection-return", i32 1}
!24 = !{i32 8, !"branch-target-enforcement", i32 1}
!25 = !{i32 8, !"sign-return-address", i32 1}
!26 = !{i32 4, !"probe-stack", !"inline-asm"}
