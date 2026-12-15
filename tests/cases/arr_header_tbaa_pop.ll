%struct.Stack = type { %struct.nish_array*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_panic_index(i64 noundef, i64 noundef) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #4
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

define internal void @Stack.constructor(%struct.Stack* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %items) #0 {
entry:
  %0 = getelementptr inbounds %struct.Stack, %struct.Stack* %this, i32 0, i32 1
  store i32 0, i32* %0, align 4, !tbaa !5
  %1 = getelementptr inbounds %struct.Stack, %struct.Stack* %this, i32 0, i32 0
  store %struct.nish_array* %items, %struct.nish_array** %1, align 8, !tbaa !6
  ret void
}

define internal noundef i32 @drop(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %a, %struct.Stack* noundef nonnull align 8 dereferenceable(16) nocapture %s) #1 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %2 = icmp eq i64 %1, 0
  br i1 %2, label %pop.empty, label %pop.ok

pop.empty:
  call void @nish_panic_index(i64 0, i64 0)
  unreachable

pop.ok:
  %3 = sub i64 %1, 1
  store i64 %3, i64* %0, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %6 = bitcast i8* %5 to i32*
  %7 = getelementptr inbounds i32, i32* %6, i64 %3
  %8 = load i32, i32* %7, align 4, !alias.scope !11, !noalias !10, !tbaa !18
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %11 = trunc i64 %10 to i32
  %12 = getelementptr inbounds %struct.Stack, %struct.Stack* %s, i32 0, i32 1
  store i32 %11, i32* %12, align 4, !tbaa !5
  %13 = getelementptr inbounds %struct.Stack, %struct.Stack* %s, i32 0, i32 1
  %14 = load i32, i32* %13, align 4, !tbaa !5
  ret i32 %14
}

define noundef i32 @test() #1 {
entry:
  %s.addr = alloca %struct.Stack*, align 8
  %Stack.obj = alloca %struct.Stack, align 8
  %alias.addr = alloca %struct.nish_array*, align 8
  %n0.addr = alloca i32, align 4
  %n1.addr = alloca i32, align 4
  %popped.addr = alloca i32, align 4
  %n2.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 3, i64* %2, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 3, i64* %3, align 8, !alias.scope !10, !noalias !11, !tbaa !19
  %4 = call i8* @nish_alloc_struct(i64 12)
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* %4, i8** %5, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %6 = bitcast i8* %4 to i32*
  %7 = getelementptr inbounds i32, i32* %6, i64 0
  store i32 4, i32* %7, align 4, !alias.scope !11, !noalias !10, !tbaa !18
  %8 = getelementptr inbounds i32, i32* %6, i64 1
  store i32 5, i32* %8, align 4, !alias.scope !11, !noalias !10, !tbaa !18
  %9 = getelementptr inbounds i32, i32* %6, i64 2
  store i32 6, i32* %9, align 4, !alias.scope !11, !noalias !10, !tbaa !18
  call void @Stack.constructor(%struct.Stack* %Stack.obj, %struct.nish_array* %1)
  store %struct.Stack* %Stack.obj, %struct.Stack** %s.addr, align 8
  %10 = load %struct.Stack*, %struct.Stack** %s.addr, align 8
  %11 = getelementptr inbounds %struct.Stack, %struct.Stack* %10, i32 0, i32 0
  %12 = load %struct.nish_array*, %struct.nish_array** %11, align 8, !tbaa !6, !nonnull !20, !dereferenceable !21, !align !22
  store %struct.nish_array* %12, %struct.nish_array** %alias.addr, align 8
  %13 = load %struct.Stack*, %struct.Stack** %s.addr, align 8
  %14 = getelementptr inbounds %struct.Stack, %struct.Stack* %13, i32 0, i32 0
  %15 = load %struct.nish_array*, %struct.nish_array** %14, align 8, !tbaa !6, !nonnull !20, !dereferenceable !21, !align !22
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  %17 = load i64, i64* %16, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %18 = trunc i64 %17 to i32
  store i32 %18, i32* %n0.addr, align 4
  %19 = load %struct.Stack*, %struct.Stack** %s.addr, align 8
  %20 = getelementptr inbounds %struct.Stack, %struct.Stack* %19, i32 0, i32 1
  store i32 9, i32* %20, align 4, !tbaa !5
  %21 = load %struct.nish_array*, %struct.nish_array** %alias.addr, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %24 = icmp eq i64 %23, 0
  br i1 %24, label %pop.empty, label %pop.ok

pop.empty:
  call void @nish_panic_index(i64 0, i64 0)
  unreachable

pop.ok:
  %25 = sub i64 %23, 1
  store i64 %25, i64* %22, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %28 = bitcast i8* %27 to i32*
  %29 = getelementptr inbounds i32, i32* %28, i64 %25
  %30 = load i32, i32* %29, align 4, !alias.scope !11, !noalias !10, !tbaa !18
  %31 = load %struct.Stack*, %struct.Stack** %s.addr, align 8
  %32 = getelementptr inbounds %struct.Stack, %struct.Stack* %31, i32 0, i32 1
  store i32 8, i32* %32, align 4, !tbaa !5
  %33 = load %struct.Stack*, %struct.Stack** %s.addr, align 8
  %34 = getelementptr inbounds %struct.Stack, %struct.Stack* %33, i32 0, i32 0
  %35 = load %struct.nish_array*, %struct.nish_array** %34, align 8, !tbaa !6, !nonnull !20, !dereferenceable !21, !align !22
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 0
  %37 = load i64, i64* %36, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %38 = trunc i64 %37 to i32
  store i32 %38, i32* %n1.addr, align 4
  %39 = load %struct.nish_array*, %struct.nish_array** %alias.addr, align 8
  %40 = load %struct.Stack*, %struct.Stack** %s.addr, align 8
  %41 = call i32 @drop(%struct.nish_array* %39, %struct.Stack* %40)
  store i32 %41, i32* %popped.addr, align 4
  %42 = load %struct.Stack*, %struct.Stack** %s.addr, align 8
  %43 = getelementptr inbounds %struct.Stack, %struct.Stack* %42, i32 0, i32 0
  %44 = load %struct.nish_array*, %struct.nish_array** %43, align 8, !tbaa !6, !nonnull !20, !dereferenceable !21, !align !22
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 0
  %46 = load i64, i64* %45, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %47 = trunc i64 %46 to i32
  store i32 %47, i32* %n2.addr, align 4
  %48 = load i32, i32* %n0.addr, align 4
  %49 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %48, i32 1000)
  %50 = extractvalue { i32, i1 } %49, 0
  %51 = extractvalue { i32, i1 } %49, 1
  br i1 %51, label %ovf.fail, label %ovf.ok

ovf.ok:
  %52 = load i32, i32* %n1.addr, align 4
  %53 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %52, i32 100)
  %54 = extractvalue { i32, i1 } %53, 0
  %55 = extractvalue { i32, i1 } %53, 1
  br i1 %55, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %56 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %50, i32 %54)
  %57 = extractvalue { i32, i1 } %56, 0
  %58 = extractvalue { i32, i1 } %56, 1
  br i1 %58, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %59 = load i32, i32* %n2.addr, align 4
  %60 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %59, i32 10)
  %61 = extractvalue { i32, i1 } %60, 0
  %62 = extractvalue { i32, i1 } %60, 1
  br i1 %62, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %63 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %57, i32 %61)
  %64 = extractvalue { i32, i1 } %63, 0
  %65 = extractvalue { i32, i1 } %63, 1
  br i1 %65, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  %66 = load i32, i32* %popped.addr, align 4
  %67 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %64, i32 %66)
  %68 = extractvalue { i32, i1 } %67, 0
  %69 = extractvalue { i32, i1 } %67, 1
  br i1 %69, label %ovf.fail, label %ovf.ok.5

ovf.ok.5:
  %70 = load %struct.Stack*, %struct.Stack** %s.addr, align 8
  %71 = getelementptr inbounds %struct.Stack, %struct.Stack* %70, i32 0, i32 1
  %72 = load i32, i32* %71, align 4, !tbaa !5
  %73 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %68, i32 %72)
  %74 = extractvalue { i32, i1 } %73, 0
  %75 = extractvalue { i32, i1 } %73, 1
  br i1 %75, label %ovf.fail, label %ovf.ok.6

ovf.ok.6:
  %76 = load %struct.Stack*, %struct.Stack** %s.addr, align 8
  %77 = getelementptr inbounds %struct.Stack, %struct.Stack* %76, i32 0, i32 0
  %78 = load %struct.nish_array*, %struct.nish_array** %77, align 8, !tbaa !6, !nonnull !20, !dereferenceable !21, !align !22
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 0
  %80 = load i64, i64* %79, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %81 = icmp ult i64 0, %80
  br i1 %81, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %80)
  unreachable

bounds.ok:
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 2
  %83 = load i8*, i8** %82, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %84 = bitcast i8* %83 to i32*
  %85 = getelementptr inbounds i32, i32* %84, i64 0
  %86 = load i32, i32* %85, align 4, !alias.scope !11, !noalias !10, !tbaa !18
  %87 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %74, i32 %86)
  %88 = extractvalue { i32, i1 } %87, 0
  %89 = extractvalue { i32, i1 } %87, 1
  br i1 %89, label %ovf.fail, label %ovf.ok.7

ovf.ok.7:
  ret i32 %88

ovf.fail:
  %ovf.op = phi i32 [ 2, %pop.ok ], [ 2, %ovf.ok ], [ 0, %ovf.ok.1 ], [ 2, %ovf.ok.2 ], [ 0, %ovf.ok.3 ], [ 0, %ovf.ok.4 ], [ 1, %ovf.ok.5 ], [ 0, %bounds.ok ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!23, !24, !25, !26, !27}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"i32", !1, i64 0}
!4 = !{!"Stack", !2, i64 0, !3, i64 8}
!5 = !{!4, !3, i64 8}
!6 = !{!4, !2, i64 0}
!7 = !{!"nish array"}
!8 = !{!"header", !7}
!9 = !{!"elements", !7}
!10 = !{!8}
!11 = !{!9}
!12 = !{!"header i64", !1, i64 0}
!13 = !{!"header ptr", !1, i64 0}
!14 = !{!"array header", !12, i64 0, !12, i64 8, !13, i64 16}
!15 = !{!14, !12, i64 0}
!16 = !{!14, !13, i64 16}
!17 = !{!"element i32", !1, i64 0}
!18 = !{!17, !17, i64 0}
!19 = !{!14, !12, i64 8}
!20 = !{}
!21 = !{i64 24}
!22 = !{i64 8}
!23 = !{i32 8, !"cf-protection-branch", i32 1}
!24 = !{i32 8, !"cf-protection-return", i32 1}
!25 = !{i32 8, !"branch-target-enforcement", i32 1}
!26 = !{i32 8, !"sign-return-address", i32 1}
!27 = !{i32 4, !"probe-stack", !"inline-asm"}
