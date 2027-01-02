%struct.Shape = type { i32, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #1
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #1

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

define internal void @Shape.constructor(%struct.Shape* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i32 noundef %kind, i32 noundef %size) #0 {
entry:
  %0 = getelementptr inbounds %struct.Shape, %struct.Shape* %this, i32 0, i32 0
  store i32 %kind, i32* %0, align 4, !tbaa !4
  %1 = getelementptr inbounds %struct.Shape, %struct.Shape* %this, i32 0, i32 1
  store i32 %size, i32* %1, align 4, !tbaa !5
  ret void
}

define internal noundef i32 @sides(i32 noundef %k) #1 {
entry:
  switch i32 %k, label %sw.default [
    i32 0, label %sw.case
    i32 1, label %sw.case.1
  ]

sw.case:
  ret i32 0

sw.case.1:
  ret i32 4

sw.default:
  ret i32 3
}

define internal noundef i32 @rank(i32 noundef %k) #1 {
entry:
  %0 = icmp eq i32 %k, 2
  br i1 %0, label %if.then, label %if.else

if.then:
  ret i32 1

if.else:
  %1 = icmp eq i32 %k, 1
  br i1 %1, label %if.then.1, label %if.end.1

if.then.1:
  ret i32 2

if.end.1:
  br label %if.end

if.end:
  ret i32 3
}

define noundef i32 @nish_main() #2 {
entry:
  %kinds.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [3 x i32], align 8
  %shapes.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [2 x %struct.Shape*], align 8
  %total.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %s.addr = alloca %struct.Shape*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 3, i64* %0, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 3, i64* %1, align 8, !alias.scope !9, !noalias !10, !tbaa !15
  %2 = bitcast [3 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 0, i32* %5, align 4, !alias.scope !10, !noalias !9, !tbaa !18
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 1, i32* %6, align 4, !alias.scope !10, !noalias !9, !tbaa !18
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 2, i32* %7, align 4, !alias.scope !10, !noalias !9, !tbaa !18
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %kinds.addr, align 8
  %8 = call i8* @nish_alloc_struct(i64 8)
  %9 = bitcast i8* %8 to %struct.Shape*
  call void @Shape.constructor(%struct.Shape* %9, i32 1, i32 2)
  %10 = call i8* @nish_alloc_struct(i64 8)
  %11 = bitcast i8* %10 to %struct.Shape*
  call void @Shape.constructor(%struct.Shape* %11, i32 2, i32 5)
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 2, i64* %12, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 2, i64* %13, align 8, !alias.scope !9, !noalias !10, !tbaa !15
  %14 = bitcast [2 x %struct.Shape*]* %arr.data.1 to i8*
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %14, i8** %15, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %16 = bitcast i8* %14 to %struct.Shape**
  %17 = getelementptr inbounds %struct.Shape*, %struct.Shape** %16, i64 0
  store %struct.Shape* %9, %struct.Shape** %17, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  %18 = getelementptr inbounds %struct.Shape*, %struct.Shape** %16, i64 1
  store %struct.Shape* %11, %struct.Shape** %18, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %shapes.addr, align 8
  store i32 0, i32* %total.addr, align 4
  store i32 0, i32* %k.addr, align 4
  %19 = load %struct.nish_array*, %struct.nish_array** %shapes.addr, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %22 = load %struct.nish_array*, %struct.nish_array** %kinds.addr, align 8
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  br label %for.cond

for.cond:
  %25 = load i32, i32* %k.addr, align 4
  %26 = icmp slt i32 %25, 2000
  br i1 %26, label %for.body, label %for.end

for.body:
  %27 = load i32, i32* %k.addr, align 4
  %28 = srem i32 %27, 2
  %29 = sext i32 %28 to i64
  %30 = bitcast i8* %21 to %struct.Shape**
  %31 = getelementptr inbounds %struct.Shape*, %struct.Shape** %30, i64 %29
  %32 = load %struct.Shape*, %struct.Shape** %31, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  store %struct.Shape* %32, %struct.Shape** %s.addr, align 8
  %33 = load i32, i32* %total.addr, align 4
  %34 = load i32, i32* %k.addr, align 4
  %35 = srem i32 %34, 3
  %36 = sext i32 %35 to i64
  %37 = bitcast i8* %24 to i32*
  %38 = getelementptr inbounds i32, i32* %37, i64 %36
  %39 = load i32, i32* %38, align 4, !alias.scope !10, !noalias !9, !tbaa !18
  %40 = call i32 @sides(i32 %39)
  %41 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %42 = getelementptr inbounds %struct.Shape, %struct.Shape* %41, i32 0, i32 0
  %43 = load i32, i32* %42, align 4, !tbaa !4
  %44 = call i32 @rank(i32 %43)
  %45 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %46 = getelementptr inbounds %struct.Shape, %struct.Shape* %45, i32 0, i32 1
  %47 = load i32, i32* %46, align 4, !tbaa !5
  %48 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %44, i32 %47)
  %49 = extractvalue { i32, i1 } %48, 0
  %50 = extractvalue { i32, i1 } %48, 1
  br i1 %50, label %ovf.fail, label %ovf.ok

ovf.ok:
  %51 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %40, i32 %49)
  %52 = extractvalue { i32, i1 } %51, 0
  %53 = extractvalue { i32, i1 } %51, 1
  br i1 %53, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %54 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %33, i32 %52)
  %55 = extractvalue { i32, i1 } %54, 0
  %56 = extractvalue { i32, i1 } %54, 1
  br i1 %56, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %55, i32* %total.addr, align 4
  br label %for.inc

for.inc:
  %57 = load i32, i32* %k.addr, align 4
  %58 = add nsw i32 %57, 1
  store i32 %58, i32* %k.addr, align 4
  br label %for.cond

for.end:
  %59 = load i32, i32* %total.addr, align 4
  %60 = call i8* @nish_str_from_i32(i32 %59)
  call void @nish_print(i8* %60)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

ovf.fail:
  %ovf.op = phi i32 [ 2, %for.body ], [ 0, %ovf.ok ], [ 0, %ovf.ok.1 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!21, !22, !23, !24, !25}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"Shape", !2, i64 0, !2, i64 4}
!4 = !{!3, !2, i64 0}
!5 = !{!3, !2, i64 4}
!6 = !{!"nish array"}
!7 = !{!"header", !6}
!8 = !{!"elements", !6}
!9 = !{!7}
!10 = !{!8}
!11 = !{!"header i64", !1, i64 0}
!12 = !{!"header ptr", !1, i64 0}
!13 = !{!"array header", !11, i64 0, !11, i64 8, !12, i64 16}
!14 = !{!13, !11, i64 0}
!15 = !{!13, !11, i64 8}
!16 = !{!13, !12, i64 16}
!17 = !{!"element i32", !1, i64 0}
!18 = !{!17, !17, i64 0}
!19 = !{!"element ptr", !1, i64 0}
!20 = !{!19, !19, i64 0}
!21 = !{i32 8, !"cf-protection-branch", i32 1}
!22 = !{i32 8, !"cf-protection-return", i32 1}
!23 = !{i32 8, !"branch-target-enforcement", i32 1}
!24 = !{i32 8, !"sign-return-address", i32 1}
!25 = !{i32 4, !"probe-stack", !"inline-asm"}
