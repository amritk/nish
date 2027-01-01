%struct.nish_result.void.str = type { i1, i8* }

@.str.0 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"port must be positive\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"443 is a port\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"done\00" }, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @nish_free_arena() #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_panic_chain(i8* noundef nonnull readonly align 8 nocapture, i8* readonly nocapture, i8* readonly nocapture, i8* readonly nocapture) #2

define internal { i1, i64, i8* } @checkPort(i32 noundef %port) #0 {
entry:
  %0 = icmp sle i32 %port, 0
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* bitcast ({ i64, [22 x i8] }* @.str.0 to i8*), 2
  ret { i1, i64, i8* } %1

if.end:
  ret { i1, i64, i8* } { i1 true, i64 undef, i8* undef }
}

define noundef i32 @nish_main() #0 {
entry:
  %bad.addr = alloca %struct.nish_result.void.str*, align 8
  %nish_result.void.str.obj = alloca %struct.nish_result.void.str, align 8
  %nish_result.void.str.obj.1 = alloca %struct.nish_result.void.str, align 8
  %0 = call { i1, i64, i8* } @checkPort(i32 0)
  %1 = extractvalue { i1, i64, i8* } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i64, i8* } %0, 2
  %4 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj, i32 0, i32 1
  store i8* %3, i8** %4, align 8
  store %struct.nish_result.void.str* %nish_result.void.str.obj, %struct.nish_result.void.str** %bad.addr, align 8
  %5 = load %struct.nish_result.void.str*, %struct.nish_result.void.str** %bad.addr, align 8
  %6 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %5, i32 0, i32 0
  %7 = load i1, i1* %6, align 1
  %8 = xor i1 %7, true
  %9 = call i1 @llvm.expect.i1(i1 %8, i1 false)
  br i1 %9, label %if.then, label %if.end

if.then:
  %10 = load %struct.nish_result.void.str*, %struct.nish_result.void.str** %bad.addr, align 8
  %11 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %10, i32 0, i32 1
  %12 = load i8*, i8** %11, align 8
  call void @nish_print(i8* %12)
  br label %if.end

if.end:
  %13 = call { i1, i64, i8* } @checkPort(i32 443)
  %14 = extractvalue { i1, i64, i8* } %13, 0
  %15 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj.1, i32 0, i32 0
  store i1 %14, i1* %15, align 1
  %16 = extractvalue { i1, i64, i8* } %13, 2
  %17 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj.1, i32 0, i32 1
  store i8* %16, i8** %17, align 8
  %18 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj.1, i32 0, i32 0
  %19 = load i1, i1* %18, align 1
  br i1 %19, label %res.ok, label %res.panic

res.panic:
  %20 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj.1, i32 0, i32 1
  %21 = load i8*, i8** %20, align 8
  call void @nish_panic_chain(i8* bitcast ({ i64, [14 x i8] }* @.str.1 to i8*), i8* %21, i8* null, i8* null)
  unreachable

res.ok:
  call void @nish_print(i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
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
attributes #2 = { nounwind noreturn cold "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
