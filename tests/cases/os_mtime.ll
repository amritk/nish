%struct.nish_result.f64.i32 = type { i1, double, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"tests/cases/os_mtime.missing\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"tests/cases\00" }, align 8
@nish_argv = external global %struct.nish_array*, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #2
declare void @nish_argv_init(i32 noundef, i8** noundef nocapture readonly) #2
declare noundef i32 @nish_stat_mtime_into(i8* noundef nonnull readonly align 8 nocapture, double* noundef nonnull nocapture writeonly) #2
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

define noundef i32 @nish_main() #0 {
entry:
  %missing.addr = alloca %struct.nish_result.f64.i32*, align 8
  %stat.out = alloca double, align 8
  %dir.addr = alloca %struct.nish_result.f64.i32*, align 8
  %stat.out.1 = alloca double, align 8
  %mtime.addr = alloca %struct.nish_result.f64.i32*, align 8
  %stat.out.2 = alloca double, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_stat_mtime_into(i8* bitcast ({ i64, [29 x i8] }* @.str.0 to i8*), double* %stat.out)
  %1 = load double, double* %stat.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.f64.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %3, i32 0, i32 1
  store double %1, double* %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  store %struct.nish_result.f64.i32* %3, %struct.nish_result.f64.i32** %missing.addr, align 8
  %8 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %missing.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = xor i1 %10, true
  br i1 %11, label %land.rhs, label %land.end

land.rhs:
  %12 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %missing.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %12, i32 0, i32 2
  %14 = load i32, i32* %13, align 4
  %15 = icmp eq i32 %14, 2
  br label %land.end

land.end:
  %16 = phi i1 [ false, %entry ], [ %15, %land.rhs ]
  %17 = select i1 %16, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
  call void @nish_print(i8* %17)
  %18 = call i32 @nish_stat_mtime_into(i8* bitcast ({ i64, [12 x i8] }* @.str.3 to i8*), double* %stat.out.1)
  %19 = load double, double* %stat.out.1, align 8
  %20 = call i8* @nish_alloc_struct(i64 24)
  %21 = bitcast i8* %20 to %struct.nish_result.f64.i32*
  %22 = icmp eq i32 %18, 0
  %23 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %21, i32 0, i32 0
  store i1 %22, i1* %23, align 1
  %24 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %21, i32 0, i32 1
  store double %19, double* %24, align 8
  %25 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %21, i32 0, i32 2
  store i32 %18, i32* %25, align 4
  store %struct.nish_result.f64.i32* %21, %struct.nish_result.f64.i32** %dir.addr, align 8
  %26 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %dir.addr, align 8
  %27 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %26, i32 0, i32 0
  %28 = load i1, i1* %27, align 1
  br i1 %28, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %29 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %dir.addr, align 8
  %30 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %29, i32 0, i32 1
  %31 = load double, double* %30, align 8
  %32 = fcmp ogt double %31, 0x0000000000000000
  br label %land.end.1

land.end.1:
  %33 = phi i1 [ false, %land.end ], [ %32, %land.rhs.1 ]
  %34 = select i1 %33, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
  call void @nish_print(i8* %34)
  %35 = load %struct.nish_array*, %struct.nish_array** @nish_argv, align 8
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 0
  %37 = load i64, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %38 = sitofp i64 %37 to double
  %39 = fcmp ogt double %38, 0x3FF0000000000000
  br i1 %39, label %if.then, label %if.end

if.then:
  %40 = load %struct.nish_array*, %struct.nish_array** @nish_argv, align 8
  %41 = fptosi double 0x3FF0000000000000 to i64
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 0
  %43 = load i64, i64* %42, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %44 = icmp ult i64 %41, %43
  br i1 %44, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %41, i64 %43)
  unreachable

bounds.ok:
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 2
  %46 = load i8*, i8** %45, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %47 = bitcast i8* %46 to i8**
  %48 = getelementptr inbounds i8*, i8** %47, i64 %41
  %49 = load i8*, i8** %48, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %50 = call i32 @nish_stat_mtime_into(i8* %49, double* %stat.out.2)
  %51 = load double, double* %stat.out.2, align 8
  %52 = call i8* @nish_alloc_struct(i64 24)
  %53 = bitcast i8* %52 to %struct.nish_result.f64.i32*
  %54 = icmp eq i32 %50, 0
  %55 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %53, i32 0, i32 0
  store i1 %54, i1* %55, align 1
  %56 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %53, i32 0, i32 1
  store double %51, double* %56, align 8
  %57 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %53, i32 0, i32 2
  store i32 %50, i32* %57, align 4
  store %struct.nish_result.f64.i32* %53, %struct.nish_result.f64.i32** %mtime.addr, align 8
  %58 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtime.addr, align 8
  %59 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %58, i32 0, i32 0
  %60 = load i1, i1* %59, align 1
  br i1 %60, label %cond.true, label %cond.false

cond.true:
  %61 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtime.addr, align 8
  %62 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %61, i32 0, i32 1
  %63 = load double, double* %62, align 8
  %64 = call i8* @nish_str_from_f64(double %63)
  br label %cond.end

cond.false:
  %65 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtime.addr, align 8
  %66 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %65, i32 0, i32 2
  %67 = load i32, i32* %66, align 4
  %68 = call i8* @nish_str_from_i32(i32 %67)
  %69 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* %68)
  br label %cond.end

cond.end:
  %70 = phi i8* [ %64, %cond.true ], [ %69, %cond.false ]
  call void @nish_print(i8* %70)
  br label %if.end

if.end:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  call void @nish_argv_init(i32 %argc, i8** %argv)
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!14, !15, !16, !17, !18}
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
!12 = !{!"element ptr", !6, i64 0}
!13 = !{!12, !12, i64 0}
!14 = !{i32 8, !"cf-protection-branch", i32 1}
!15 = !{i32 8, !"cf-protection-return", i32 1}
!16 = !{i32 8, !"branch-target-enforcement", i32 1}
!17 = !{i32 8, !"sign-return-address", i32 1}
!18 = !{i32 4, !"probe-stack", !"inline-asm"}
