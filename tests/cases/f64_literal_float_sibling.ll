%struct.Rng = type { double }
%struct.Particle = type { %struct.Rng*, double }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #2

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

define internal noundef double @Rng.f64(%struct.Rng* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Rng, %struct.Rng* %this, i32 0, i32 0
  %1 = load double, double* %0, align 8, !tbaa !4
  ret double %1
}

define internal noundef i64 @Rng.seed(%struct.Rng* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this) #1 {
entry:
  %0 = sext i32 41 to i64
  ret i64 %0
}

define internal noundef double @Particle.spin(%struct.Particle* noundef nonnull align 8 dereferenceable(16) nocapture %this, double noundef %u) #2 {
entry:
  %angle.addr = alloca double, align 8
  %half.addr = alloca double, align 8
  %0 = getelementptr inbounds %struct.Particle, %struct.Particle* %this, i32 0, i32 0
  %1 = load %struct.Rng*, %struct.Rng** %0, align 8, !tbaa !7
  %2 = call double @Rng.f64(%struct.Rng* %1)
  %3 = fmul double 0x401921FB54442D18, %2
  store double %3, double* %angle.addr, align 8
  %4 = fmul double 0x40C1940000000000, %u
  %5 = fadd double 0x407F400000000000, %4
  %6 = getelementptr inbounds %struct.Particle, %struct.Particle* %this, i32 0, i32 1
  store double %5, double* %6, align 8, !tbaa !8
  %7 = getelementptr inbounds %struct.Particle, %struct.Particle* %this, i32 0, i32 0
  %8 = load %struct.Rng*, %struct.Rng** %7, align 8, !tbaa !7
  %9 = call double @Rng.f64(%struct.Rng* %8)
  %10 = fmul double %9, 0x4000000000000000
  store double %10, double* %half.addr, align 8
  %11 = load double, double* %angle.addr, align 8
  %12 = load double, double* %half.addr, align 8
  %13 = fadd double %11, %12
  ret double %13
}

define noundef i32 @nish_main() #3 {
entry:
  %p.addr = alloca %struct.Particle*, align 8
  %u.addr = alloca double, align 8
  %turned.addr = alloca double, align 8
  %f.addr = alloca double, align 8
  %g.addr = alloca float, align 4
  %h.addr = alloca double, align 8
  %w.addr = alloca i1, align 1
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.Particle*
  %2 = call i8* @nish_alloc_struct(i64 8)
  %3 = bitcast i8* %2 to %struct.Rng*
  %4 = getelementptr inbounds %struct.Rng, %struct.Rng* %3, i32 0, i32 0
  store double 0x3FD0000000000000, double* %4, align 8, !tbaa !4
  %5 = getelementptr inbounds %struct.Particle, %struct.Particle* %1, i32 0, i32 0
  store %struct.Rng* %3, %struct.Rng** %5, align 8, !tbaa !7
  %6 = getelementptr inbounds %struct.Particle, %struct.Particle* %1, i32 0, i32 1
  store double 0x0000000000000000, double* %6, align 8, !tbaa !8
  store %struct.Particle* %1, %struct.Particle** %p.addr, align 8
  store double 0x3FD0000000000000, double* %u.addr, align 8
  %7 = load %struct.Particle*, %struct.Particle** %p.addr, align 8
  %8 = load double, double* %u.addr, align 8
  %9 = call double @Particle.spin(%struct.Particle* %7, double %8)
  store double %9, double* %turned.addr, align 8
  %10 = fadd double 0x3FB999999999999A, 0x3FC999999999999A
  store double %10, double* %f.addr, align 8
  %11 = fmul float 0x3FE0000000000000, 0x4000000000000000
  store float %11, float* %g.addr, align 4
  %12 = fadd double 0x3FF0000000000000, 0x4000000000000000
  %13 = fneg double %12
  %14 = fdiv double %13, 0x4010000000000000
  store double %14, double* %h.addr, align 8
  %15 = load %struct.Particle*, %struct.Particle** %p.addr, align 8
  %16 = getelementptr inbounds %struct.Particle, %struct.Particle* %15, i32 0, i32 0
  %17 = load %struct.Rng*, %struct.Rng** %16, align 8, !tbaa !7
  %18 = call i64 @Rng.seed(%struct.Rng* %17)
  %19 = icmp eq i64 1, %18
  store i1 %19, i1* %w.addr, align 1
  %20 = load double, double* %turned.addr, align 8
  %21 = call i8* @nish_str_from_f64(double %20)
  %22 = call i8* @nish_str_concat(i8* %21, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %23 = load %struct.Particle*, %struct.Particle** %p.addr, align 8
  %24 = getelementptr inbounds %struct.Particle, %struct.Particle* %23, i32 0, i32 1
  %25 = load double, double* %24, align 8, !tbaa !8
  %26 = call i8* @nish_str_from_f64(double %25)
  %27 = call i8* @nish_str_concat(i8* %22, i8* %26)
  %28 = call i8* @nish_str_concat(i8* %27, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %29 = load double, double* %f.addr, align 8
  %30 = call i8* @nish_str_from_f64(double %29)
  %31 = call i8* @nish_str_concat(i8* %28, i8* %30)
  %32 = call i8* @nish_str_concat(i8* %31, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %33 = load float, float* %g.addr, align 4
  %34 = fpext float %33 to double
  %35 = call i8* @nish_str_from_f64(double %34)
  %36 = call i8* @nish_str_concat(i8* %32, i8* %35)
  %37 = call i8* @nish_str_concat(i8* %36, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %38 = load double, double* %h.addr, align 8
  %39 = call i8* @nish_str_from_f64(double %38)
  %40 = call i8* @nish_str_concat(i8* %37, i8* %39)
  %41 = call i8* @nish_str_concat(i8* %40, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %42 = load i1, i1* %w.addr, align 1
  %43 = select i1 %42, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
  %44 = call i8* @nish_str_concat(i8* %41, i8* %43)
  call void @nish_print(i8* %44)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #3 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!9, !10, !11, !12, !13}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"double", !1, i64 0}
!3 = !{!"Rng", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"ptr", !1, i64 0}
!6 = !{!"Particle", !5, i64 0, !2, i64 8}
!7 = !{!6, !5, i64 0}
!8 = !{!6, !2, i64 8}
!9 = !{i32 8, !"cf-protection-branch", i32 1}
!10 = !{i32 8, !"cf-protection-return", i32 1}
!11 = !{i32 8, !"branch-target-enforcement", i32 1}
!12 = !{i32 8, !"sign-return-address", i32 1}
!13 = !{i32 4, !"probe-stack", !"inline-asm"}
