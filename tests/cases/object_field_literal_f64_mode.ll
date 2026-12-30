%struct.Grade = type { double, i8, i64 }
%struct.Curve = type { %struct.nish_array*, %struct.Grade* }
%struct.Look = type { %struct.Grade* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare void @nish_panic_index(i64 noundef, i64 noundef) #3

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #4 {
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

define internal void @Look.constructor(%struct.Look* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.Grade*
  %2 = getelementptr inbounds %struct.Grade, %struct.Grade* %1, i32 0, i32 0
  store double 0x3FF0000000000000, double* %2, align 8
  %3 = getelementptr inbounds %struct.Grade, %struct.Grade* %1, i32 0, i32 1
  store i8 255, i8* %3, align 1
  %4 = getelementptr inbounds %struct.Grade, %struct.Grade* %1, i32 0, i32 2
  store i64 5000000000, i64* %4, align 8
  %5 = getelementptr inbounds %struct.Look, %struct.Look* %this, i32 0, i32 0
  store %struct.Grade* %1, %struct.Grade** %5, align 8, !tbaa !4
  ret void
}

define internal noundef nonnull align 8 i8* @show(%struct.Grade* noundef nonnull readonly align 8 dereferenceable(24) nocapture %g) #1 {
entry:
  %0 = getelementptr inbounds %struct.Grade, %struct.Grade* %g, i32 0, i32 0
  %1 = load double, double* %0, align 8
  %2 = call i8* @nish_str_from_f64(double %1)
  %3 = call i8* @nish_str_concat(i8* %2, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %4 = getelementptr inbounds %struct.Grade, %struct.Grade* %g, i32 0, i32 1
  %5 = load i8, i8* %4, align 1
  %6 = zext i8 %5 to i64
  %7 = call i8* @nish_str_from_u64(i64 %6)
  %8 = call i8* @nish_str_concat(i8* %3, i8* %7)
  %9 = call i8* @nish_str_concat(i8* %8, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %10 = getelementptr inbounds %struct.Grade, %struct.Grade* %g, i32 0, i32 2
  %11 = load i64, i64* %10, align 8
  %12 = call i8* @nish_str_from_i64(i64 %11)
  %13 = call i8* @nish_str_concat(i8* %9, i8* %12)
  ret i8* %13
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Grade* @build(i1 noundef zeroext %warm) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.Grade*
  br i1 %warm, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %2 = fneg double 0x4000000000000000
  br label %cond.end

cond.end:
  %3 = phi double [ 0x3FF8000000000000, %cond.true ], [ %2, %cond.false ]
  %4 = getelementptr inbounds %struct.Grade, %struct.Grade* %1, i32 0, i32 0
  store double %3, double* %4, align 8
  %5 = getelementptr inbounds %struct.Grade, %struct.Grade* %1, i32 0, i32 1
  store i8 7, i8* %5, align 1
  %6 = getelementptr inbounds %struct.Grade, %struct.Grade* %1, i32 0, i32 2
  store i64 -1, i64* %6, align 8
  ret %struct.Grade* %1
}

define noundef i32 @nish_main() #1 {
entry:
  %Grade.obj = alloca %struct.Grade, align 8
  %Look.obj = alloca %struct.Look, align 8
  %flat.addr = alloca %struct.Curve*, align 8
  %Curve.obj = alloca %struct.Curve, align 8
  %bent.addr = alloca %struct.Curve*, align 8
  %Curve.obj.1 = alloca %struct.Curve, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Grade, %struct.Grade* %Grade.obj, i32 0, i32 0
  store double 0x3FF2E147AE147AE1, double* %0, align 8
  %1 = getelementptr inbounds %struct.Grade, %struct.Grade* %Grade.obj, i32 0, i32 1
  store i8 0, i8* %1, align 1
  %2 = getelementptr inbounds %struct.Grade, %struct.Grade* %Grade.obj, i32 0, i32 2
  store i64 3, i64* %2, align 8
  %3 = call i64 @nish_arena_mark()
  %4 = call i8* @show(%struct.Grade* %Grade.obj)
  %5 = call i8* @nish_arena_keep(i64 %3, i8* %4)
  call void @nish_print(i8* %5)
  call void @Look.constructor(%struct.Look* %Look.obj)
  %6 = getelementptr inbounds %struct.Look, %struct.Look* %Look.obj, i32 0, i32 0
  %7 = load %struct.Grade*, %struct.Grade** %6, align 8, !tbaa !4
  %8 = call i64 @nish_arena_mark()
  %9 = call i8* @show(%struct.Grade* %7)
  %10 = call i8* @nish_arena_keep(i64 %8, i8* %9)
  call void @nish_print(i8* %10)
  %11 = call %struct.Grade* @build(i1 true)
  %12 = call i64 @nish_arena_mark()
  %13 = call i8* @show(%struct.Grade* %11)
  %14 = call i8* @nish_arena_keep(i64 %12, i8* %13)
  call void @nish_print(i8* %14)
  %15 = call %struct.Grade* @build(i1 false)
  %16 = call i64 @nish_arena_mark()
  %17 = call i8* @show(%struct.Grade* %15)
  %18 = call i8* @nish_arena_keep(i64 %16, i8* %17)
  call void @nish_print(i8* %18)
  %19 = call i8* @nish_alloc_struct(i64 24)
  %20 = bitcast i8* %19 to %struct.nish_array*
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 0
  store i64 0, i64* %21, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 1
  store i64 0, i64* %22, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 2
  store i8* null, i8** %23, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %24 = getelementptr inbounds %struct.Curve, %struct.Curve* %Curve.obj, i32 0, i32 0
  store %struct.nish_array* %20, %struct.nish_array** %24, align 8
  %25 = call i8* @nish_alloc_struct(i64 24)
  %26 = bitcast i8* %25 to %struct.Grade*
  %27 = getelementptr inbounds %struct.Grade, %struct.Grade* %26, i32 0, i32 0
  store double 0x3FD0000000000000, double* %27, align 8
  %28 = getelementptr inbounds %struct.Grade, %struct.Grade* %26, i32 0, i32 1
  store i8 1, i8* %28, align 1
  %29 = getelementptr inbounds %struct.Grade, %struct.Grade* %26, i32 0, i32 2
  store i64 2, i64* %29, align 8
  %30 = getelementptr inbounds %struct.Curve, %struct.Curve* %Curve.obj, i32 0, i32 1
  store %struct.Grade* %26, %struct.Grade** %30, align 8
  store %struct.Curve* %Curve.obj, %struct.Curve** %flat.addr, align 8
  %31 = call i8* @nish_alloc_struct(i64 24)
  %32 = bitcast i8* %31 to %struct.nish_array*
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 0
  store i64 2, i64* %33, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 1
  store i64 2, i64* %34, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %35 = call i8* @nish_alloc_struct(i64 16)
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 2
  store i8* %35, i8** %36, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %37 = bitcast i8* %35 to double*
  %38 = getelementptr inbounds double, double* %37, i64 0
  store double 0x3FE0000000000000, double* %38, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %39 = getelementptr inbounds double, double* %37, i64 1
  store double 0x3FF0000000000000, double* %39, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %40 = getelementptr inbounds %struct.Curve, %struct.Curve* %Curve.obj.1, i32 0, i32 0
  store %struct.nish_array* %32, %struct.nish_array** %40, align 8
  %41 = load %struct.Curve*, %struct.Curve** %flat.addr, align 8
  %42 = getelementptr inbounds %struct.Curve, %struct.Curve* %41, i32 0, i32 1
  %43 = load %struct.Grade*, %struct.Grade** %42, align 8
  %44 = getelementptr inbounds %struct.Curve, %struct.Curve* %Curve.obj.1, i32 0, i32 1
  store %struct.Grade* %43, %struct.Grade** %44, align 8
  store %struct.Curve* %Curve.obj.1, %struct.Curve** %bent.addr, align 8
  %45 = load %struct.Curve*, %struct.Curve** %flat.addr, align 8
  %46 = getelementptr inbounds %struct.Curve, %struct.Curve* %45, i32 0, i32 0
  %47 = load %struct.nish_array*, %struct.nish_array** %46, align 8
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 0
  %49 = load i64, i64* %48, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 1
  %51 = load i64, i64* %50, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %52 = icmp eq i64 %49, %51
  br i1 %52, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %47, i64 8)
  br label %push.store

push.store:
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 2
  %54 = load i8*, i8** %53, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %55 = bitcast i8* %54 to double*
  %56 = getelementptr inbounds double, double* %55, i64 %49
  store double 0x4012000000000000, double* %56, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %57 = add i64 %49, 1
  store i64 %57, i64* %48, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %58 = sitofp i64 %57 to double
  %59 = load %struct.Curve*, %struct.Curve** %flat.addr, align 8
  %60 = getelementptr inbounds %struct.Curve, %struct.Curve* %59, i32 0, i32 0
  %61 = load %struct.nish_array*, %struct.nish_array** %60, align 8
  %62 = fptosi double 0x0000000000000000 to i64
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 0
  %64 = load i64, i64* %63, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %65 = icmp ult i64 %62, %64
  br i1 %65, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %62, i64 %64)
  unreachable

bounds.ok:
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 2
  %67 = load i8*, i8** %66, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %68 = bitcast i8* %67 to double*
  %69 = getelementptr inbounds double, double* %68, i64 %62
  %70 = load double, double* %69, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %71 = call i8* @nish_str_from_f64(double %70)
  %72 = call i8* @nish_str_concat(i8* %71, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %73 = load %struct.Curve*, %struct.Curve** %bent.addr, align 8
  %74 = getelementptr inbounds %struct.Curve, %struct.Curve* %73, i32 0, i32 0
  %75 = load %struct.nish_array*, %struct.nish_array** %74, align 8
  %76 = fptosi double 0x0000000000000000 to i64
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 0
  %78 = load i64, i64* %77, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %79 = icmp ult i64 %76, %78
  br i1 %79, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %76, i64 %78)
  unreachable

bounds.ok.1:
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 2
  %81 = load i8*, i8** %80, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %82 = bitcast i8* %81 to double*
  %83 = getelementptr inbounds double, double* %82, i64 %76
  %84 = load double, double* %83, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %85 = call i8* @nish_str_from_f64(double %84)
  %86 = call i8* @nish_str_concat(i8* %72, i8* %85)
  %87 = call i8* @nish_str_concat(i8* %86, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %88 = load %struct.Curve*, %struct.Curve** %bent.addr, align 8
  %89 = getelementptr inbounds %struct.Curve, %struct.Curve* %88, i32 0, i32 0
  %90 = load %struct.nish_array*, %struct.nish_array** %89, align 8
  %91 = fptosi double 0x3FF0000000000000 to i64
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %90, i64 0, i32 0
  %93 = load i64, i64* %92, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %94 = icmp ult i64 %91, %93
  br i1 %94, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 %91, i64 %93)
  unreachable

bounds.ok.2:
  %95 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %90, i64 0, i32 2
  %96 = load i8*, i8** %95, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %97 = bitcast i8* %96 to double*
  %98 = getelementptr inbounds double, double* %97, i64 %91
  %99 = load double, double* %98, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %100 = call i8* @nish_str_from_f64(double %99)
  %101 = call i8* @nish_str_concat(i8* %87, i8* %100)
  %102 = call i8* @nish_str_concat(i8* %101, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %103 = load %struct.Curve*, %struct.Curve** %bent.addr, align 8
  %104 = getelementptr inbounds %struct.Curve, %struct.Curve* %103, i32 0, i32 1
  %105 = load %struct.Grade*, %struct.Grade** %104, align 8
  %106 = getelementptr inbounds %struct.Grade, %struct.Grade* %105, i32 0, i32 0
  %107 = load double, double* %106, align 8
  %108 = call i8* @nish_str_from_f64(double %107)
  %109 = call i8* @nish_str_concat(i8* %102, i8* %108)
  call void @nish_print(i8* %109)
  call void @nish_arena_release(i64 %arena.mark)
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
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!18, !19, !20, !21, !22}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Look", !2, i64 0}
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
!16 = !{!"element double", !1, i64 0}
!17 = !{!16, !16, i64 0}
!18 = !{i32 8, !"cf-protection-branch", i32 1}
!19 = !{i32 8, !"cf-protection-return", i32 1}
!20 = !{i32 8, !"branch-target-enforcement", i32 1}
!21 = !{i32 8, !"sign-return-address", i32 1}
!22 = !{i32 4, !"probe-stack", !"inline-asm"}
