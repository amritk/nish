%struct.nish_result.void.i32 = type { i1, i32 }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"build/test\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"build/test/owner_checks.txt\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"build/test/owner_checks.missing\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"build/test/owner_checks.txt\00x\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"/bin/sh\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"/bin/sh\00x\00" }, align 8

declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #2
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_mkdir(i8* noundef nonnull readonly align 8 nocapture) #2
declare i64 @nish_lstat_owner_mode(i8* noundef nonnull readonly align 8 nocapture) #2
declare i64 @nish_euid() #2
declare zeroext i1 @nish_is_executable(i8* noundef nonnull readonly align 8 nocapture) #2
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i64, i1 } @llvm.ssub.with.overflow.i64(i64, i64) #1

define internal noundef i64 @ownerOf(i64 noundef %ownerMode) #0 {
entry:
  %0 = sext i32 32 to i64
  %1 = and i64 %0, 63
  %2 = ashr i64 %ownerMode, %1
  %3 = sext i32 1 to i64
  %4 = sext i32 32 to i64
  %5 = and i64 %4, 63
  %6 = shl i64 %3, %5
  %7 = sext i32 1 to i64
  %8 = call { i64, i1 } @llvm.ssub.with.overflow.i64(i64 %6, i64 %7)
  %9 = extractvalue { i64, i1 } %8, 0
  %10 = extractvalue { i64, i1 } %8, 1
  br i1 %10, label %ovf.fail, label %ovf.ok

ovf.ok:
  %11 = and i64 %2, %9
  ret i64 %11

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define internal noundef i64 @typeOf(i64 noundef %ownerMode) #1 {
entry:
  %0 = sext i32 61440 to i64
  %1 = and i64 %ownerMode, %0
  ret i64 %1
}

define noundef i32 @nish_main() #0 {
entry:
  %file.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %me.addr = alloca i64, align 8
  %om.addr = alloca i64, align 8
  %highUid.addr = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call zeroext i1 @nish_mkdir(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*))
  %1 = call zeroext i1 @nish_mkdir(i8* bitcast ({ i64, [11 x i8] }* @.str.1 to i8*))
  store i8* bitcast ({ i64, [28 x i8] }* @.str.2 to i8*), i8** %file.addr, align 8
  %2 = load i8*, i8** %file.addr, align 8
  %3 = call i32 @nish_write_file(i8* %2, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %4 = icmp eq i32 %3, 0
  %5 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %3, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = xor i1 %8, true
  br i1 %9, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %10 = call i64 @nish_euid()
  store i64 %10, i64* %me.addr, align 8
  %11 = load i64, i64* %me.addr, align 8
  %12 = sext i32 0 to i64
  %13 = icmp sge i64 %11, %12
  %14 = select i1 %13, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  call void @nish_print(i8* %14)
  %15 = load i8*, i8** %file.addr, align 8
  %16 = call i64 @nish_lstat_owner_mode(i8* %15)
  store i64 %16, i64* %om.addr, align 8
  %17 = load i64, i64* %om.addr, align 8
  %18 = sext i32 -1 to i64
  %19 = icmp ne i64 %17, %18
  %20 = select i1 %19, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  call void @nish_print(i8* %20)
  %21 = load i64, i64* %om.addr, align 8
  %22 = call i64 @ownerOf(i64 %21)
  %23 = load i64, i64* %me.addr, align 8
  %24 = icmp eq i64 %22, %23
  %25 = select i1 %24, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  call void @nish_print(i8* %25)
  %26 = load i64, i64* %om.addr, align 8
  %27 = call i64 @typeOf(i64 %26)
  %28 = sext i32 32768 to i64
  %29 = icmp eq i64 %27, %28
  %30 = select i1 %29, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  call void @nish_print(i8* %30)
  %31 = call i64 @nish_lstat_owner_mode(i8* bitcast ({ i64, [11 x i8] }* @.str.1 to i8*))
  %32 = call i64 @typeOf(i64 %31)
  %33 = sext i32 16384 to i64
  %34 = icmp eq i64 %32, %33
  %35 = select i1 %34, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  call void @nish_print(i8* %35)
  %36 = sext i32 1 to i64
  %37 = sext i32 31 to i64
  %38 = and i64 %37, 63
  %39 = shl i64 %36, %38
  store i64 %39, i64* %highUid.addr, align 8
  %40 = load i64, i64* %highUid.addr, align 8
  %41 = sext i32 32 to i64
  %42 = and i64 %41, 63
  %43 = shl i64 %40, %42
  %44 = sext i32 33188 to i64
  %45 = or i64 %43, %44
  %46 = call i64 @ownerOf(i64 %45)
  %47 = load i64, i64* %highUid.addr, align 8
  %48 = icmp eq i64 %46, %47
  %49 = select i1 %48, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  call void @nish_print(i8* %49)
  %50 = call i64 @nish_lstat_owner_mode(i8* bitcast ({ i64, [32 x i8] }* @.str.6 to i8*))
  %51 = call i8* @nish_str_from_i64(i64 %50)
  call void @nish_print(i8* %51)
  %52 = call i64 @nish_lstat_owner_mode(i8* bitcast ({ i64, [30 x i8] }* @.str.7 to i8*))
  %53 = call i8* @nish_str_from_i64(i64 %52)
  call void @nish_print(i8* %53)
  %54 = load i8*, i8** %file.addr, align 8
  %55 = call zeroext i1 @nish_is_executable(i8* %54)
  %56 = select i1 %55, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  call void @nish_print(i8* %56)
  %57 = call zeroext i1 @nish_is_executable(i8* bitcast ({ i64, [8 x i8] }* @.str.8 to i8*))
  %58 = select i1 %57, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  call void @nish_print(i8* %58)
  %59 = call zeroext i1 @nish_is_executable(i8* bitcast ({ i64, [10 x i8] }* @.str.9 to i8*))
  %60 = select i1 %59, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  call void @nish_print(i8* %60)
  %61 = call zeroext i1 @nish_is_executable(i8* bitcast ({ i64, [32 x i8] }* @.str.6 to i8*))
  %62 = select i1 %61, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  call void @nish_print(i8* %62)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
