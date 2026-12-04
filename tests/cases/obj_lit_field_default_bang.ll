%struct.Opts = type { i8*, i32, i1, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"s\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"many\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"one\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"day\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"year\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8

declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1

define internal noundef nonnull align 8 i8* @describe(%struct.Opts* noundef nonnull readonly align 8 dereferenceable(24) nocapture %o) #0 {
entry:
  %0 = getelementptr inbounds %struct.Opts, %struct.Opts* %o, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8, !tbaa !6
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %3 = call i8* @nish_str_concat(i8* %2, i8* bitcast ({ i64, [3 x i8] }* @.str.1 to i8*))
  %4 = getelementptr inbounds %struct.Opts, %struct.Opts* %o, i32 0, i32 1
  %5 = load i32, i32* %4, align 4, !tbaa !7
  %6 = icmp sgt i32 %5, 1
  br i1 %6, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %7 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), %cond.true ], [ bitcast ({ i64, [4 x i8] }* @.str.3 to i8*), %cond.false ]
  %8 = call i8* @nish_str_concat(i8* %3, i8* %7)
  ret i8* %8
}

define void @nish_main() #0 {
entry:
  %a.addr = alloca %struct.Opts*, align 8
  %Opts.obj = alloca %struct.Opts, align 8
  %b.addr = alloca %struct.Opts*, align 8
  %Opts.obj.1 = alloca %struct.Opts, align 8
  %flag.addr = alloca i1, align 1
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj, i32 0, i32 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*), i8** %0, align 8, !tbaa !8
  %1 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj, i32 0, i32 0
  store i8* bitcast ({ i64, [4 x i8] }* @.str.5 to i8*), i8** %1, align 8, !tbaa !6
  %2 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj, i32 0, i32 1
  store i32 2, i32* %2, align 4, !tbaa !7
  %3 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj, i32 0, i32 2
  store i1 false, i1* %3, align 1, !tbaa !9
  store %struct.Opts* %Opts.obj, %struct.Opts** %a.addr, align 8
  %4 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.1, i32 0, i32 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*), i8** %4, align 8, !tbaa !8
  %5 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.1, i32 0, i32 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*), i8** %5, align 8, !tbaa !6
  %6 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.1, i32 0, i32 1
  store i32 1, i32* %6, align 4, !tbaa !7
  %7 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.1, i32 0, i32 2
  store i1 false, i1* %7, align 1, !tbaa !9
  store %struct.Opts* %Opts.obj.1, %struct.Opts** %b.addr, align 8
  %8 = load %struct.Opts*, %struct.Opts** %a.addr, align 8
  %9 = call i64 @nish_arena_mark()
  %10 = call i8* @describe(%struct.Opts* %8)
  %11 = call i8* @nish_arena_keep(i64 %9, i8* %10)
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*))
  %13 = load %struct.Opts*, %struct.Opts** %b.addr, align 8
  %14 = call i64 @nish_arena_mark()
  %15 = call i8* @describe(%struct.Opts* %13)
  %16 = call i8* @nish_arena_keep(i64 %14, i8* %15)
  %17 = call i8* @nish_str_concat(i8* %12, i8* %16)
  call void @nish_print(i8* %17)
  %18 = load %struct.Opts*, %struct.Opts** %a.addr, align 8
  %19 = getelementptr inbounds %struct.Opts, %struct.Opts* %18, i32 0, i32 0
  %20 = load i8*, i8** %19, align 8, !tbaa !6
  %21 = call i8* @nish_str_concat(i8* %20, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  %22 = load %struct.Opts*, %struct.Opts** %b.addr, align 8
  %23 = getelementptr inbounds %struct.Opts, %struct.Opts* %22, i32 0, i32 0
  %24 = load i8*, i8** %23, align 8, !tbaa !6
  %25 = call i8* @nish_str_concat(i8* %21, i8* %24)
  %26 = call i8* @nish_str_concat(i8* %25, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  %27 = load %struct.Opts*, %struct.Opts** %a.addr, align 8
  %28 = getelementptr inbounds %struct.Opts, %struct.Opts* %27, i32 0, i32 2
  %29 = load i1, i1* %28, align 1, !tbaa !9
  %30 = select i1 %29, i8* bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.11 to i8*)
  %31 = call i8* @nish_str_concat(i8* %26, i8* %30)
  call void @nish_print(i8* %31)
  %32 = load %struct.Opts*, %struct.Opts** %a.addr, align 8
  %33 = getelementptr inbounds %struct.Opts, %struct.Opts* %32, i32 0, i32 2
  %34 = load i1, i1* %33, align 1, !tbaa !9
  store i1 %34, i1* %flag.addr, align 1
  %35 = load i1, i1* %flag.addr, align 1
  %36 = xor i1 %35, true
  store i1 %36, i1* %flag.addr, align 1
  %37 = load i1, i1* %flag.addr, align 1
  %38 = select i1 %37, i8* bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.11 to i8*)
  call void @nish_print(i8* %38)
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

!llvm.module.flags = !{!10, !11, !12, !13, !14}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"i32", !1, i64 0}
!4 = !{!"i1", !1, i64 0}
!5 = !{!"Opts", !2, i64 0, !3, i64 8, !4, i64 12, !2, i64 16}
!6 = !{!5, !2, i64 0}
!7 = !{!5, !3, i64 8}
!8 = !{!5, !2, i64 16}
!9 = !{!5, !4, i64 12}
!10 = !{i32 8, !"cf-protection-branch", i32 1}
!11 = !{i32 8, !"cf-protection-return", i32 1}
!12 = !{i32 8, !"branch-target-enforcement", i32 1}
!13 = !{i32 8, !"sign-return-address", i32 1}
!14 = !{i32 4, !"probe-stack", !"inline-asm"}
