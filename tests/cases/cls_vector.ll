%struct.Vec3 = type { double, double, double }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #0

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

define internal void @Vec3.constructor(%struct.Vec3* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, double noundef %x, double noundef %y, double noundef %z) #0 {
entry:
  %0 = getelementptr inbounds %struct.Vec3, %struct.Vec3* %this, i32 0, i32 0
  store double %x, double* %0, align 8, !tbaa !4
  %1 = getelementptr inbounds %struct.Vec3, %struct.Vec3* %this, i32 0, i32 1
  store double %y, double* %1, align 8, !tbaa !5
  %2 = getelementptr inbounds %struct.Vec3, %struct.Vec3* %this, i32 0, i32 2
  store double %z, double* %2, align 8, !tbaa !6
  ret void
}

define internal noundef double @Vec3.dot(%struct.Vec3* noundef nonnull readonly align 8 dereferenceable(24) nocapture %this, %struct.Vec3* noundef nonnull readonly align 8 dereferenceable(24) nocapture %o) #1 {
entry:
  %0 = getelementptr inbounds %struct.Vec3, %struct.Vec3* %this, i32 0, i32 0
  %1 = load double, double* %0, align 8, !tbaa !4
  %2 = getelementptr inbounds %struct.Vec3, %struct.Vec3* %o, i32 0, i32 0
  %3 = load double, double* %2, align 8, !tbaa !4
  %4 = fmul double %1, %3
  %5 = getelementptr inbounds %struct.Vec3, %struct.Vec3* %this, i32 0, i32 1
  %6 = load double, double* %5, align 8, !tbaa !5
  %7 = getelementptr inbounds %struct.Vec3, %struct.Vec3* %o, i32 0, i32 1
  %8 = load double, double* %7, align 8, !tbaa !5
  %9 = fmul double %6, %8
  %10 = fadd double %4, %9
  %11 = getelementptr inbounds %struct.Vec3, %struct.Vec3* %this, i32 0, i32 2
  %12 = load double, double* %11, align 8, !tbaa !6
  %13 = getelementptr inbounds %struct.Vec3, %struct.Vec3* %o, i32 0, i32 2
  %14 = load double, double* %13, align 8, !tbaa !6
  %15 = fmul double %12, %14
  %16 = fadd double %10, %15
  ret double %16
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Vec3* @Vec3.scaled(%struct.Vec3* noundef nonnull readonly align 8 dereferenceable(24) nocapture %this, double noundef %k) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.Vec3*
  %2 = getelementptr inbounds %struct.Vec3, %struct.Vec3* %this, i32 0, i32 0
  %3 = load double, double* %2, align 8, !tbaa !4
  %4 = fmul double %3, %k
  %5 = getelementptr inbounds %struct.Vec3, %struct.Vec3* %this, i32 0, i32 1
  %6 = load double, double* %5, align 8, !tbaa !5
  %7 = fmul double %6, %k
  %8 = getelementptr inbounds %struct.Vec3, %struct.Vec3* %this, i32 0, i32 2
  %9 = load double, double* %8, align 8, !tbaa !6
  %10 = fmul double %9, %k
  call void @Vec3.constructor(%struct.Vec3* %1, double %4, double %7, double %10)
  ret %struct.Vec3* %1
}

define internal void @Vec3.addInPlace(%struct.Vec3* noundef nonnull align 8 dereferenceable(24) nocapture %this, %struct.Vec3* noundef nonnull readonly align 8 dereferenceable(24) nocapture %o) #0 {
entry:
  %0 = getelementptr inbounds %struct.Vec3, %struct.Vec3* %this, i32 0, i32 0
  %1 = load double, double* %0, align 8, !tbaa !4
  %2 = getelementptr inbounds %struct.Vec3, %struct.Vec3* %o, i32 0, i32 0
  %3 = load double, double* %2, align 8, !tbaa !4
  %4 = fadd double %1, %3
  store double %4, double* %0, align 8, !tbaa !4
  %5 = getelementptr inbounds %struct.Vec3, %struct.Vec3* %this, i32 0, i32 1
  %6 = load double, double* %5, align 8, !tbaa !5
  %7 = getelementptr inbounds %struct.Vec3, %struct.Vec3* %o, i32 0, i32 1
  %8 = load double, double* %7, align 8, !tbaa !5
  %9 = fadd double %6, %8
  store double %9, double* %5, align 8, !tbaa !5
  %10 = getelementptr inbounds %struct.Vec3, %struct.Vec3* %this, i32 0, i32 2
  %11 = load double, double* %10, align 8, !tbaa !6
  %12 = getelementptr inbounds %struct.Vec3, %struct.Vec3* %o, i32 0, i32 2
  %13 = load double, double* %12, align 8, !tbaa !6
  %14 = fadd double %11, %13
  store double %14, double* %10, align 8, !tbaa !6
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Vec3* @centroid(double noundef %count) #2 {
entry:
  %acc.addr = alloca %struct.Vec3*, align 8
  %i.addr = alloca double, align 8
  %Vec3.obj = alloca %struct.Vec3, align 8
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.Vec3*
  call void @Vec3.constructor(%struct.Vec3* %1, double 0x0000000000000000, double 0x0000000000000000, double 0x0000000000000000)
  store %struct.Vec3* %1, %struct.Vec3** %acc.addr, align 8
  store double 0x0000000000000000, double* %i.addr, align 8
  br label %for.cond

for.cond:
  %2 = load double, double* %i.addr, align 8
  %3 = fcmp olt double %2, %count
  br i1 %3, label %for.body, label %for.end

for.body:
  %4 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %7 = load i64, i64* %6, align 8
  %8 = load %struct.Vec3*, %struct.Vec3** %acc.addr, align 8
  call void @Vec3.constructor(%struct.Vec3* %Vec3.obj, double 0x3FF0000000000000, double 0x4000000000000000, double 0x4008000000000000)
  %9 = call %struct.Vec3* @Vec3.scaled(%struct.Vec3* %Vec3.obj, double 0x3FE0000000000000)
  call void @Vec3.addInPlace(%struct.Vec3* %8, %struct.Vec3* %9)
  %10 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %11 = load i8*, i8** %10, align 8
  %12 = icmp eq i8* %11, %5
  br i1 %12, label %pass.rewind, label %pass.free

pass.rewind:
  %13 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %7, i64* %13, align 8
  br label %pass.done

pass.free:
  %14 = ptrtoint i8* %5 to i64
  %15 = add i64 %14, %7
  call void @nish_arena_release(i64 %15)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %16 = load double, double* %i.addr, align 8
  %17 = fadd double %16, 0x3FF0000000000000
  store double %17, double* %i.addr, align 8
  br label %for.cond

for.end:
  %18 = load %struct.Vec3*, %struct.Vec3** %acc.addr, align 8
  ret %struct.Vec3* %18
}

define void @nish_main() #2 {
entry:
  %c.addr = alloca %struct.Vec3*, align 8
  %Vec3.obj = alloca %struct.Vec3, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.Vec3* @centroid(double 0x4010000000000000)
  store %struct.Vec3* %0, %struct.Vec3** %c.addr, align 8
  %1 = load %struct.Vec3*, %struct.Vec3** %c.addr, align 8
  %2 = getelementptr inbounds %struct.Vec3, %struct.Vec3* %1, i32 0, i32 0
  %3 = load double, double* %2, align 8, !tbaa !4
  %4 = call i8* @nish_str_from_f64(double %3)
  call void @nish_print(i8* %4)
  %5 = load %struct.Vec3*, %struct.Vec3** %c.addr, align 8
  %6 = getelementptr inbounds %struct.Vec3, %struct.Vec3* %5, i32 0, i32 1
  %7 = load double, double* %6, align 8, !tbaa !5
  %8 = call i8* @nish_str_from_f64(double %7)
  call void @nish_print(i8* %8)
  %9 = load %struct.Vec3*, %struct.Vec3** %c.addr, align 8
  %10 = getelementptr inbounds %struct.Vec3, %struct.Vec3* %9, i32 0, i32 2
  %11 = load double, double* %10, align 8, !tbaa !6
  %12 = call i8* @nish_str_from_f64(double %11)
  call void @nish_print(i8* %12)
  %13 = load %struct.Vec3*, %struct.Vec3** %c.addr, align 8
  call void @Vec3.constructor(%struct.Vec3* %Vec3.obj, double 0x3FF0000000000000, double 0x3FF0000000000000, double 0x3FF0000000000000)
  %14 = call double @Vec3.dot(%struct.Vec3* %13, %struct.Vec3* %Vec3.obj)
  %15 = call i8* @nish_str_from_f64(double %14)
  call void @nish_print(i8* %15)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!7, !8, !9, !10, !11}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"double", !1, i64 0}
!3 = !{!"Vec3", !2, i64 0, !2, i64 8, !2, i64 16}
!4 = !{!3, !2, i64 0}
!5 = !{!3, !2, i64 8}
!6 = !{!3, !2, i64 16}
!7 = !{i32 8, !"cf-protection-branch", i32 1}
!8 = !{i32 8, !"cf-protection-return", i32 1}
!9 = !{i32 8, !"branch-target-enforcement", i32 1}
!10 = !{i32 8, !"sign-return-address", i32 1}
!11 = !{i32 4, !"probe-stack", !"inline-asm"}
