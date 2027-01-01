%struct.nish_result.i32.str = type { i1, i32, i8* }

@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"odd\00" }, align 8

declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0

define internal { i1, i64, i8* } @halve(i32 noundef %n) #0 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.1 = alloca %struct.nish_result.i32.str, align 8
  %0 = srem i32 %n, 2
  %1 = icmp eq i32 %0, 0
  br i1 %1, label %cond.true, label %cond.false

cond.true:
  %2 = sdiv i32 %n, 2
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 true, i1* %3, align 1
  %4 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %2, i32* %4, align 4
  br label %cond.end

cond.false:
  %5 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 false, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  store i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*), i8** %6, align 8
  br label %cond.end

cond.end:
  %7 = phi %struct.nish_result.i32.str* [ %nish_result.i32.str.obj, %cond.true ], [ %nish_result.i32.str.obj.1, %cond.false ]
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %7, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i64, i8* } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %7, i32 0, i32 2
  %12 = load i8*, i8** %11, align 8
  %13 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %7, i32 0, i32 1
  %14 = load i32, i32* %13, align 4
  %15 = zext i32 %14 to i64
  %16 = insertvalue { i1, i64, i8* } %10, i64 %15, 1
  %17 = insertvalue { i1, i64, i8* } %16, i8* %12, 2
  ret { i1, i64, i8* } %17
}

define noundef i32 @test() #0 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.1 = alloca %struct.nish_result.i32.str, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call { i1, i64, i8* } @halve(i32 8)
  %1 = extractvalue { i1, i64, i8* } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i64, i8* } %0, 1
  %4 = trunc i64 %3 to i32
  %5 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %4, i32* %5, align 4
  %6 = extractvalue { i1, i64, i8* } %0, 2
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %6, i8** %7, align 8
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i64, i8* } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  %12 = load i8*, i8** %11, align 8
  %13 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  %14 = load i32, i32* %13, align 4
  %15 = zext i32 %14 to i64
  %16 = insertvalue { i1, i64, i8* } %10, i64 %15, 1
  %17 = insertvalue { i1, i64, i8* } %16, i8* %12, 2
  %18 = sub nsw i32 0, 1
  %19 = call i32 @orElse$i32({ i1, i64, i8* } %17, i32 %18)
  %20 = call i8* @nish_str_from_i32(i32 %19)
  call void @nish_print(i8* %20)
  %21 = call { i1, i64, i8* } @halve(i32 7)
  %22 = extractvalue { i1, i64, i8* } %21, 0
  %23 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 %22, i1* %23, align 1
  %24 = extractvalue { i1, i64, i8* } %21, 1
  %25 = trunc i64 %24 to i32
  %26 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  store i32 %25, i32* %26, align 4
  %27 = extractvalue { i1, i64, i8* } %21, 2
  %28 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  store i8* %27, i8** %28, align 8
  %29 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  %30 = load i1, i1* %29, align 1
  %31 = insertvalue { i1, i64, i8* } undef, i1 %30, 0
  %32 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  %33 = load i8*, i8** %32, align 8
  %34 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  %35 = load i32, i32* %34, align 4
  %36 = zext i32 %35 to i64
  %37 = insertvalue { i1, i64, i8* } %31, i64 %36, 1
  %38 = insertvalue { i1, i64, i8* } %37, i8* %33, 2
  %39 = sub nsw i32 0, 1
  %40 = call i32 @orElse$i32({ i1, i64, i8* } %38, i32 %39)
  %41 = call i8* @nish_str_from_i32(i32 %40)
  call void @nish_print(i8* %41)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal noundef i32 @orElse$i32({ i1, i64, i8* } %r, i32 noundef %fallback) #1 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %0 = extractvalue { i1, i64, i8* } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i64, i8* } %r, 1
  %3 = trunc i64 %2 to i32
  %4 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %3, i32* %4, align 4
  %5 = extractvalue { i1, i64, i8* } %r, 2
  %6 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %5, i8** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  br i1 %8, label %if.then, label %if.end

if.then:
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  %10 = load i32, i32* %9, align 4
  ret i32 %10

if.end:
  ret i32 %fallback
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
