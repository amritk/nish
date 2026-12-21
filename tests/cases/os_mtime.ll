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

declare i1 @llvm.expect.i1(i1, i1)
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
  %12 = call i1 @llvm.expect.i1(i1 %11, i1 false)
  br i1 %12, label %land.rhs, label %land.end

land.rhs:
  %13 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %missing.addr, align 8
  %14 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %13, i32 0, i32 2
  %15 = load i32, i32* %14, align 4
  %16 = icmp eq i32 %15, 2
  br label %land.end

land.end:
  %17 = phi i1 [ false, %entry ], [ %16, %land.rhs ]
  %18 = select i1 %17, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
  call void @nish_print(i8* %18)
  %19 = call i32 @nish_stat_mtime_into(i8* bitcast ({ i64, [12 x i8] }* @.str.3 to i8*), double* %stat.out.1)
  %20 = load double, double* %stat.out.1, align 8
  %21 = call i8* @nish_alloc_struct(i64 24)
  %22 = bitcast i8* %21 to %struct.nish_result.f64.i32*
  %23 = icmp eq i32 %19, 0
  %24 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %22, i32 0, i32 0
  store i1 %23, i1* %24, align 1
  %25 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %22, i32 0, i32 1
  store double %20, double* %25, align 8
  %26 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %22, i32 0, i32 2
  store i32 %19, i32* %26, align 4
  store %struct.nish_result.f64.i32* %22, %struct.nish_result.f64.i32** %dir.addr, align 8
  %27 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %dir.addr, align 8
  %28 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %27, i32 0, i32 0
  %29 = load i1, i1* %28, align 1
  %30 = call i1 @llvm.expect.i1(i1 %29, i1 true)
  br i1 %30, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %31 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %dir.addr, align 8
  %32 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %31, i32 0, i32 1
  %33 = load double, double* %32, align 8
  %34 = fcmp ogt double %33, 0x0000000000000000
  br label %land.end.1

land.end.1:
  %35 = phi i1 [ false, %land.end ], [ %34, %land.rhs.1 ]
  %36 = select i1 %35, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
  call void @nish_print(i8* %36)
  %37 = load %struct.nish_array*, %struct.nish_array** @nish_argv, align 8
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 0
  %39 = load i64, i64* %38, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %40 = sitofp i64 %39 to double
  %41 = fcmp ogt double %40, 0x3FF0000000000000
  br i1 %41, label %if.then, label %if.end

if.then:
  %42 = load %struct.nish_array*, %struct.nish_array** @nish_argv, align 8
  %43 = fptosi double 0x3FF0000000000000 to i64
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 0
  %45 = load i64, i64* %44, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %46 = icmp ult i64 %43, %45
  br i1 %46, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %43, i64 %45)
  unreachable

bounds.ok:
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 2
  %48 = load i8*, i8** %47, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %49 = bitcast i8* %48 to i8**
  %50 = getelementptr inbounds i8*, i8** %49, i64 %43
  %51 = load i8*, i8** %50, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %52 = call i32 @nish_stat_mtime_into(i8* %51, double* %stat.out.2)
  %53 = load double, double* %stat.out.2, align 8
  %54 = call i8* @nish_alloc_struct(i64 24)
  %55 = bitcast i8* %54 to %struct.nish_result.f64.i32*
  %56 = icmp eq i32 %52, 0
  %57 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %55, i32 0, i32 0
  store i1 %56, i1* %57, align 1
  %58 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %55, i32 0, i32 1
  store double %53, double* %58, align 8
  %59 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %55, i32 0, i32 2
  store i32 %52, i32* %59, align 4
  store %struct.nish_result.f64.i32* %55, %struct.nish_result.f64.i32** %mtime.addr, align 8
  %60 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtime.addr, align 8
  %61 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %60, i32 0, i32 0
  %62 = load i1, i1* %61, align 1
  br i1 %62, label %cond.true, label %cond.false

cond.true:
  %63 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtime.addr, align 8
  %64 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %63, i32 0, i32 1
  %65 = load double, double* %64, align 8
  %66 = call i8* @nish_str_from_f64(double %65)
  br label %cond.end

cond.false:
  %67 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %mtime.addr, align 8
  %68 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %67, i32 0, i32 2
  %69 = load i32, i32* %68, align 4
  %70 = call i8* @nish_str_from_i32(i32 %69)
  %71 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* %70)
  br label %cond.end

cond.end:
  %72 = phi i8* [ %66, %cond.true ], [ %71, %cond.false ]
  call void @nish_print(i8* %72)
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
