%struct.Wide = type { i64, i64, i64, i64 }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #1

define void @nish_main() #0 {
entry:
  %w.addr = alloca %struct.Wide*, align 8
  %Wide.obj = alloca %struct.Wide, align 8
  %v.addr = alloca %struct.Wide*, align 8
  %Wide.obj.1 = alloca %struct.Wide, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Wide, %struct.Wide* %Wide.obj, i32 0, i32 0
  store i64 1000, i64* %0, align 8, !tbaa !4
  %1 = getelementptr inbounds %struct.Wide, %struct.Wide* %Wide.obj, i32 0, i32 1
  store i64 2, i64* %1, align 8, !tbaa !5
  %2 = getelementptr inbounds %struct.Wide, %struct.Wide* %Wide.obj, i32 0, i32 2
  store i64 -1500, i64* %2, align 8, !tbaa !6
  %3 = getelementptr inbounds %struct.Wide, %struct.Wide* %Wide.obj, i32 0, i32 3
  store i64 7, i64* %3, align 8, !tbaa !7
  store %struct.Wide* %Wide.obj, %struct.Wide** %w.addr, align 8
  %4 = load %struct.Wide*, %struct.Wide** %w.addr, align 8
  %5 = getelementptr inbounds %struct.Wide, %struct.Wide* %4, i32 0, i32 0
  %6 = load i64, i64* %5, align 8, !tbaa !4
  %7 = call i8* @nish_str_from_i64(i64 %6)
  %8 = call i8* @nish_str_concat(i8* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %9 = load %struct.Wide*, %struct.Wide** %w.addr, align 8
  %10 = getelementptr inbounds %struct.Wide, %struct.Wide* %9, i32 0, i32 1
  %11 = load i64, i64* %10, align 8, !tbaa !5
  %12 = call i8* @nish_str_from_u64(i64 %11)
  %13 = call i8* @nish_str_concat(i8* %8, i8* %12)
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %15 = load %struct.Wide*, %struct.Wide** %w.addr, align 8
  %16 = getelementptr inbounds %struct.Wide, %struct.Wide* %15, i32 0, i32 2
  %17 = load i64, i64* %16, align 8, !tbaa !6
  %18 = call i8* @nish_str_from_i64(i64 %17)
  %19 = call i8* @nish_str_concat(i8* %14, i8* %18)
  %20 = call i8* @nish_str_concat(i8* %19, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %21 = load %struct.Wide*, %struct.Wide** %w.addr, align 8
  %22 = getelementptr inbounds %struct.Wide, %struct.Wide* %21, i32 0, i32 3
  %23 = load i64, i64* %22, align 8, !tbaa !7
  %24 = call i8* @nish_str_from_i64(i64 %23)
  %25 = call i8* @nish_str_concat(i8* %20, i8* %24)
  call void @nish_print(i8* %25)
  %26 = sext i32 9 to i64
  %27 = getelementptr inbounds %struct.Wide, %struct.Wide* %Wide.obj.1, i32 0, i32 0
  store i64 %26, i64* %27, align 8, !tbaa !4
  %28 = getelementptr inbounds %struct.Wide, %struct.Wide* %Wide.obj.1, i32 0, i32 1
  store i64 2, i64* %28, align 8, !tbaa !5
  %29 = getelementptr inbounds %struct.Wide, %struct.Wide* %Wide.obj.1, i32 0, i32 2
  store i64 -1500, i64* %29, align 8, !tbaa !6
  %30 = getelementptr inbounds %struct.Wide, %struct.Wide* %Wide.obj.1, i32 0, i32 3
  store i64 7, i64* %30, align 8, !tbaa !7
  store %struct.Wide* %Wide.obj.1, %struct.Wide** %v.addr, align 8
  %31 = load %struct.Wide*, %struct.Wide** %v.addr, align 8
  %32 = getelementptr inbounds %struct.Wide, %struct.Wide* %31, i32 0, i32 0
  %33 = load i64, i64* %32, align 8, !tbaa !4
  %34 = call i8* @nish_str_from_i64(i64 %33)
  %35 = call i8* @nish_str_concat(i8* %34, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %36 = load %struct.Wide*, %struct.Wide** %v.addr, align 8
  %37 = getelementptr inbounds %struct.Wide, %struct.Wide* %36, i32 0, i32 1
  %38 = load i64, i64* %37, align 8, !tbaa !5
  %39 = call i8* @nish_str_from_u64(i64 %38)
  %40 = call i8* @nish_str_concat(i8* %35, i8* %39)
  %41 = call i8* @nish_str_concat(i8* %40, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %42 = load %struct.Wide*, %struct.Wide** %v.addr, align 8
  %43 = getelementptr inbounds %struct.Wide, %struct.Wide* %42, i32 0, i32 2
  %44 = load i64, i64* %43, align 8, !tbaa !6
  %45 = call i8* @nish_str_from_i64(i64 %44)
  %46 = call i8* @nish_str_concat(i8* %41, i8* %45)
  call void @nish_print(i8* %46)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }

!llvm.module.flags = !{!8, !9, !10, !11, !12}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i64", !1, i64 0}
!3 = !{!"Wide", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24}
!4 = !{!3, !2, i64 0}
!5 = !{!3, !2, i64 8}
!6 = !{!3, !2, i64 16}
!7 = !{!3, !2, i64 24}
!8 = !{i32 8, !"cf-protection-branch", i32 1}
!9 = !{i32 8, !"cf-protection-return", i32 1}
!10 = !{i32 8, !"branch-target-enforcement", i32 1}
!11 = !{i32 8, !"sign-return-address", i32 1}
!12 = !{i32 4, !"probe-stack", !"inline-asm"}
