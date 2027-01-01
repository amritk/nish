%struct.nish_result.i32.str = type { i1, i32, i8* }

@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"odd\00" }, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0

define internal { i1, i64, i8* } @half(i32 noundef %n) #0 {
entry:
  %0 = srem i32 %n, 2
  %1 = icmp ne i32 %0, 0
  br i1 %1, label %if.then, label %if.end

if.then:
  %2 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*), 2
  ret { i1, i64, i8* } %2

if.end:
  %3 = sdiv i32 %n, 2
  %4 = zext i32 %3 to i64
  %5 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %4, 1
  ret { i1, i64, i8* } %5
}

define noundef i32 @nish_main() #0 {
entry:
  %good.addr = alloca %struct.nish_result.i32.str*, align 8
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %bad.addr = alloca %struct.nish_result.i32.str*, align 8
  %nish_result.i32.str.obj.1 = alloca %struct.nish_result.i32.str, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call { i1, i64, i8* } @half(i32 8)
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
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj, %struct.nish_result.i32.str** %good.addr, align 8
  %8 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %good.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = xor i1 %10, true
  %12 = call i1 @llvm.expect.i1(i1 %11, i1 false)
  br i1 %12, label %if.then, label %if.end

if.then:
  %13 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %good.addr, align 8
  %14 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %13, i32 0, i32 2
  %15 = load i8*, i8** %14, align 8
  call void @nish_print(i8* %15)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %16 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %good.addr, align 8
  %17 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %16, i32 0, i32 1
  %18 = load i32, i32* %17, align 4
  %19 = call i8* @nish_str_from_i32(i32 %18)
  call void @nish_print(i8* %19)
  %20 = call { i1, i64, i8* } @half(i32 7)
  %21 = extractvalue { i1, i64, i8* } %20, 0
  %22 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 %21, i1* %22, align 1
  %23 = extractvalue { i1, i64, i8* } %20, 1
  %24 = trunc i64 %23 to i32
  %25 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  store i32 %24, i32* %25, align 4
  %26 = extractvalue { i1, i64, i8* } %20, 2
  %27 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  store i8* %26, i8** %27, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, %struct.nish_result.i32.str** %bad.addr, align 8
  %28 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %bad.addr, align 8
  %29 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %28, i32 0, i32 0
  %30 = load i1, i1* %29, align 1
  br i1 %30, label %if.then.1, label %if.end.1

if.then.1:
  %31 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %bad.addr, align 8
  %32 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %31, i32 0, i32 1
  %33 = load i32, i32* %32, align 4
  %34 = call i8* @nish_str_from_i32(i32 %33)
  call void @nish_print(i8* %34)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %35 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %bad.addr, align 8
  %36 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %35, i32 0, i32 2
  %37 = load i8*, i8** %36, align 8
  call void @nish_print(i8* %37)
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

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
