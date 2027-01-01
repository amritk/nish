%struct.nish_result.u32.str = type { i1, i32, i8* }

@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"odd\00" }, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #0

define internal { i1, i64, i8* } @half(i32 noundef %n) #0 {
entry:
  %0 = urem i32 %n, 2
  %1 = icmp ne i32 %0, 0
  br i1 %1, label %if.then, label %if.end

if.then:
  %2 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*), 2
  ret { i1, i64, i8* } %2

if.end:
  %3 = udiv i32 %n, 2
  %4 = zext i32 %3 to i64
  %5 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %4, 1
  ret { i1, i64, i8* } %5
}

define internal noundef i32 @sumHalves(i32 noundef %limit) #1 {
entry:
  %total.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %r.addr = alloca %struct.nish_result.u32.str*, align 8
  %nish_result.u32.str.obj = alloca %struct.nish_result.u32.str, align 8
  store i32 0, i32* %total.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp ult i32 %0, %limit
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = load i32, i32* %i.addr, align 4
  %3 = call { i1, i64, i8* } @half(i32 %2)
  %4 = extractvalue { i1, i64, i8* } %3, 0
  %5 = getelementptr inbounds %struct.nish_result.u32.str, %struct.nish_result.u32.str* %nish_result.u32.str.obj, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = extractvalue { i1, i64, i8* } %3, 1
  %7 = trunc i64 %6 to i32
  %8 = getelementptr inbounds %struct.nish_result.u32.str, %struct.nish_result.u32.str* %nish_result.u32.str.obj, i32 0, i32 1
  store i32 %7, i32* %8, align 4
  %9 = extractvalue { i1, i64, i8* } %3, 2
  %10 = getelementptr inbounds %struct.nish_result.u32.str, %struct.nish_result.u32.str* %nish_result.u32.str.obj, i32 0, i32 2
  store i8* %9, i8** %10, align 8
  store %struct.nish_result.u32.str* %nish_result.u32.str.obj, %struct.nish_result.u32.str** %r.addr, align 8
  %11 = load %struct.nish_result.u32.str*, %struct.nish_result.u32.str** %r.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.u32.str, %struct.nish_result.u32.str* %11, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  %14 = call i1 @llvm.expect.i1(i1 %13, i1 true)
  br i1 %14, label %if.then, label %if.end

if.then:
  %15 = load i32, i32* %total.addr, align 4
  %16 = load %struct.nish_result.u32.str*, %struct.nish_result.u32.str** %r.addr, align 8
  %17 = getelementptr inbounds %struct.nish_result.u32.str, %struct.nish_result.u32.str* %16, i32 0, i32 1
  %18 = load i32, i32* %17, align 4
  %19 = add i32 %15, %18
  store i32 %19, i32* %total.addr, align 4
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %20 = load i32, i32* %i.addr, align 4
  %21 = add i32 %20, 1
  store i32 %21, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %22 = load i32, i32* %total.addr, align 4
  ret i32 %22
}

define internal noundef i32 @countOdd(i32 noundef %limit) #1 {
entry:
  %odd.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %nish_result.u32.str.obj = alloca %struct.nish_result.u32.str, align 8
  store i32 0, i32* %odd.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp ult i32 %0, %limit
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = load i32, i32* %i.addr, align 4
  %3 = call { i1, i64, i8* } @half(i32 %2)
  %4 = extractvalue { i1, i64, i8* } %3, 0
  %5 = getelementptr inbounds %struct.nish_result.u32.str, %struct.nish_result.u32.str* %nish_result.u32.str.obj, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = extractvalue { i1, i64, i8* } %3, 1
  %7 = trunc i64 %6 to i32
  %8 = getelementptr inbounds %struct.nish_result.u32.str, %struct.nish_result.u32.str* %nish_result.u32.str.obj, i32 0, i32 1
  store i32 %7, i32* %8, align 4
  %9 = extractvalue { i1, i64, i8* } %3, 2
  %10 = getelementptr inbounds %struct.nish_result.u32.str, %struct.nish_result.u32.str* %nish_result.u32.str.obj, i32 0, i32 2
  store i8* %9, i8** %10, align 8
  %11 = getelementptr inbounds %struct.nish_result.u32.str, %struct.nish_result.u32.str* %nish_result.u32.str.obj, i32 0, i32 0
  %12 = load i1, i1* %11, align 1
  %13 = xor i1 %12, true
  %14 = call i1 @llvm.expect.i1(i1 %13, i1 false)
  br i1 %14, label %if.then, label %if.end

if.then:
  %15 = load i32, i32* %odd.addr, align 4
  %16 = add i32 %15, 1
  store i32 %16, i32* %odd.addr, align 4
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %17 = load i32, i32* %i.addr, align 4
  %18 = add i32 %17, 1
  store i32 %18, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %19 = load i32, i32* %odd.addr, align 4
  ret i32 %19
}

define noundef i32 @nish_main() #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @sumHalves(i32 10)
  %1 = zext i32 %0 to i64
  %2 = call i8* @nish_str_from_u64(i64 %1)
  call void @nish_print(i8* %2)
  %3 = call i32 @countOdd(i32 10)
  %4 = zext i32 %3 to i64
  %5 = call i8* @nish_str_from_u64(i64 %4)
  call void @nish_print(i8* %5)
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
