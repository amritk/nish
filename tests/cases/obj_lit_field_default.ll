%struct.Opts = type { double, i8*, i8*, i8*, i32, i1 }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"-\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"day\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"year\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"c\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"d\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"n\00" }, align 8

declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #1

define internal noundef nonnull align 8 i8* @show(%struct.Opts* noundef nonnull readonly align 8 dereferenceable(40) nocapture %o) #0 {
entry:
  %0 = getelementptr inbounds %struct.Opts, %struct.Opts* %o, i32 0, i32 3
  %1 = load i8*, i8** %0, align 8
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %3 = getelementptr inbounds %struct.Opts, %struct.Opts* %o, i32 0, i32 2
  %4 = load i8*, i8** %3, align 8
  %5 = call i8* @nish_str_concat(i8* %2, i8* %4)
  %6 = call i8* @nish_str_concat(i8* %5, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %7 = getelementptr inbounds %struct.Opts, %struct.Opts* %o, i32 0, i32 4
  %8 = load i32, i32* %7, align 4
  %9 = call i8* @nish_str_from_i32(i32 %8)
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  %11 = call i8* @nish_str_concat(i8* %10, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %12 = getelementptr inbounds %struct.Opts, %struct.Opts* %o, i32 0, i32 0
  %13 = load double, double* %12, align 8
  %14 = call i8* @nish_str_from_f64(double %13)
  %15 = call i8* @nish_str_concat(i8* %11, i8* %14)
  %16 = call i8* @nish_str_concat(i8* %15, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %17 = getelementptr inbounds %struct.Opts, %struct.Opts* %o, i32 0, i32 1
  %18 = load i8*, i8** %17, align 8
  %19 = icmp ne i8* %18, null
  %20 = select i1 %19, i8* %18, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*)
  %21 = call i8* @nish_str_concat(i8* %16, i8* %20)
  %22 = call i8* @nish_str_concat(i8* %21, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %23 = getelementptr inbounds %struct.Opts, %struct.Opts* %o, i32 0, i32 5
  %24 = load i1, i1* %23, align 1
  %25 = select i1 %24, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*)
  %26 = call i8* @nish_str_concat(i8* %22, i8* %25)
  ret i8* %26
}

define void @nish_main() #0 {
entry:
  %a.addr = alloca %struct.Opts*, align 8
  %Opts.obj = alloca %struct.Opts, align 8
  %b.addr = alloca %struct.Opts*, align 8
  %Opts.obj.1 = alloca %struct.Opts, align 8
  %c.addr = alloca %struct.Opts*, align 8
  %Opts.obj.2 = alloca %struct.Opts, align 8
  %Opts.obj.3 = alloca %struct.Opts, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj, i32 0, i32 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj, i32 0, i32 0
  store double 0xBFE0000000000000, double* %1, align 8
  %2 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj, i32 0, i32 1
  store i8* null, i8** %2, align 8
  %3 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj, i32 0, i32 2
  store i8* bitcast ({ i64, [4 x i8] }* @.str.5 to i8*), i8** %3, align 8
  %4 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj, i32 0, i32 4
  store i32 1, i32* %4, align 4
  %5 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj, i32 0, i32 5
  store i1 false, i1* %5, align 1
  store %struct.Opts* %Opts.obj, %struct.Opts** %a.addr, align 8
  %6 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.1, i32 0, i32 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*), i8** %6, align 8
  %7 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.1, i32 0, i32 2
  store i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*), i8** %7, align 8
  %8 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.1, i32 0, i32 4
  store i32 3, i32* %8, align 4
  %9 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.1, i32 0, i32 0
  store double 0xBFE0000000000000, double* %9, align 8
  %10 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.1, i32 0, i32 1
  store i8* null, i8** %10, align 8
  %11 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.1, i32 0, i32 5
  store i1 false, i1* %11, align 1
  store %struct.Opts* %Opts.obj.1, %struct.Opts** %b.addr, align 8
  %12 = load %struct.Opts*, %struct.Opts** %b.addr, align 8
  %13 = getelementptr inbounds %struct.Opts, %struct.Opts* %12, i32 0, i32 0
  %14 = load double, double* %13, align 8
  %15 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.2, i32 0, i32 0
  store double %14, double* %15, align 8
  %16 = load %struct.Opts*, %struct.Opts** %b.addr, align 8
  %17 = getelementptr inbounds %struct.Opts, %struct.Opts* %16, i32 0, i32 1
  %18 = load i8*, i8** %17, align 8
  %19 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.2, i32 0, i32 1
  store i8* %18, i8** %19, align 8
  %20 = load %struct.Opts*, %struct.Opts** %b.addr, align 8
  %21 = getelementptr inbounds %struct.Opts, %struct.Opts* %20, i32 0, i32 2
  %22 = load i8*, i8** %21, align 8
  %23 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.2, i32 0, i32 2
  store i8* %22, i8** %23, align 8
  %24 = load %struct.Opts*, %struct.Opts** %b.addr, align 8
  %25 = getelementptr inbounds %struct.Opts, %struct.Opts* %24, i32 0, i32 4
  %26 = load i32, i32* %25, align 4
  %27 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.2, i32 0, i32 4
  store i32 %26, i32* %27, align 4
  %28 = load %struct.Opts*, %struct.Opts** %b.addr, align 8
  %29 = getelementptr inbounds %struct.Opts, %struct.Opts* %28, i32 0, i32 5
  %30 = load i1, i1* %29, align 1
  %31 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.2, i32 0, i32 5
  store i1 %30, i1* %31, align 1
  %32 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.2, i32 0, i32 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*), i8** %32, align 8
  store %struct.Opts* %Opts.obj.2, %struct.Opts** %c.addr, align 8
  %33 = load %struct.Opts*, %struct.Opts** %a.addr, align 8
  %34 = call i64 @nish_arena_mark()
  %35 = call i8* @show(%struct.Opts* %33)
  %36 = call i8* @nish_arena_keep(i64 %34, i8* %35)
  call void @nish_print(i8* %36)
  %37 = load %struct.Opts*, %struct.Opts** %b.addr, align 8
  %38 = call i64 @nish_arena_mark()
  %39 = call i8* @show(%struct.Opts* %37)
  %40 = call i8* @nish_arena_keep(i64 %38, i8* %39)
  call void @nish_print(i8* %40)
  %41 = load %struct.Opts*, %struct.Opts** %c.addr, align 8
  %42 = call i64 @nish_arena_mark()
  %43 = call i8* @show(%struct.Opts* %41)
  %44 = call i8* @nish_arena_keep(i64 %42, i8* %43)
  call void @nish_print(i8* %44)
  %45 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.3, i32 0, i32 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*), i8** %45, align 8
  %46 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.3, i32 0, i32 5
  store i1 true, i1* %46, align 1
  %47 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.3, i32 0, i32 1
  store i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*), i8** %47, align 8
  %48 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.3, i32 0, i32 0
  store double 0xBFE0000000000000, double* %48, align 8
  %49 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.3, i32 0, i32 2
  store i8* bitcast ({ i64, [4 x i8] }* @.str.5 to i8*), i8** %49, align 8
  %50 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.3, i32 0, i32 4
  store i32 1, i32* %50, align 4
  %51 = call i64 @nish_arena_mark()
  %52 = call i8* @show(%struct.Opts* %Opts.obj.3)
  %53 = call i8* @nish_arena_keep(i64 %51, i8* %52)
  call void @nish_print(i8* %53)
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

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
