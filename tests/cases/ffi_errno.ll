@nish_errno_slot = external global i32, align 4
@.str.0 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"before any call: \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"/nonexistent/nish-errno\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"open: \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c" errno \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [72 x i8] } { i64 71, [72 x i8] c"`quiet` returned NULL for a `string` result; declare it `string | null`\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"quiet: \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"99999999999999999999999\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"strtol out of range: \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"42\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"strtol in range: \00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [77 x i8] } { i64 76, [77 x i8] c"`errno_says` returned NULL for a `string` result; declare it `string | null`\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"errno_says: \00" }, align 8

declare i32 @open(i8*, i32)
declare i64 @strtol(i8*, i8*, i32)
declare i8* @errno_says(i32)
declare i8* @quiet()
declare i64 @strlen(i8*)
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare nonnull i32* @nish_errno_ptr() #2
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #2
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #3

define internal noundef i32 @lastErrno() #0 {
entry:
  %0 = load i32, i32* @nish_errno_slot, align 4
  ret i32 %0
}

define noundef i32 @run() #1 {
entry:
  %fd.addr = alloca i32, align 4
  %q.addr = alloca i8*, align 8
  %big.addr = alloca i64, align 8
  %small.addr = alloca i64, align 8
  %said.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @lastErrno()
  %1 = call i8* @nish_str_from_i32(i32 %0)
  %2 = call i8* @nish_str_concat(i8* bitcast ({ i64, [18 x i8] }* @.str.0 to i8*), i8* %1)
  call void @nish_print(i8* %2)
  %3 = getelementptr inbounds i8, i8* bitcast ({ i64, [24 x i8] }* @.str.1 to i8*), i64 8
  %4 = call i32* @nish_errno_ptr()
  store i32 0, i32* %4, align 4
  %5 = call i32 @open(i8* %3, i32 0)
  %6 = load i32, i32* %4, align 4
  store i32 %6, i32* @nish_errno_slot, align 4
  store i32 %5, i32* %fd.addr, align 4
  %7 = load i32, i32* %fd.addr, align 4
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.2 to i8*), i8* %8)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [8 x i8] }* @.str.3 to i8*))
  %11 = call i32 @lastErrno()
  %12 = call i8* @nish_str_from_i32(i32 %11)
  %13 = call i8* @nish_str_concat(i8* %10, i8* %12)
  call void @nish_print(i8* %13)
  %14 = call i32* @nish_errno_ptr()
  store i32 0, i32* %14, align 4
  %15 = call i8* @quiet()
  %16 = load i32, i32* %14, align 4
  store i32 %16, i32* @nish_errno_slot, align 4
  %17 = icmp eq i8* %15, null
  br i1 %17, label %ffi.null, label %ffi.copy

ffi.null:
  call void @nish_panic(i8* bitcast ({ i64, [72 x i8] }* @.str.4 to i8*))
  unreachable

ffi.copy:
  %18 = call i64 @strlen(i8* %15)
  %19 = call i8* @nish_str_new(i8* %15, i64 %18)
  store i8* %19, i8** %q.addr, align 8
  %20 = load i8*, i8** %q.addr, align 8
  %21 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.5 to i8*), i8* %20)
  %22 = call i8* @nish_str_concat(i8* %21, i8* bitcast ({ i64, [8 x i8] }* @.str.3 to i8*))
  %23 = load i32, i32* @nish_errno_slot, align 4
  %24 = call i8* @nish_str_from_i32(i32 %23)
  %25 = call i8* @nish_str_concat(i8* %22, i8* %24)
  call void @nish_print(i8* %25)
  %26 = getelementptr inbounds i8, i8* bitcast ({ i64, [24 x i8] }* @.str.6 to i8*), i64 8
  %27 = call i32* @nish_errno_ptr()
  store i32 0, i32* %27, align 4
  %28 = call i64 @strtol(i8* %26, i8* null, i32 10)
  %29 = load i32, i32* %27, align 4
  store i32 %29, i32* @nish_errno_slot, align 4
  store i64 %28, i64* %big.addr, align 8
  %30 = load i64, i64* %big.addr, align 8
  %31 = icmp sgt i64 %30, 4000000000000000
  %32 = select i1 %31, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.9 to i8*)
  %33 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.7 to i8*), i8* %32)
  %34 = call i8* @nish_str_concat(i8* %33, i8* bitcast ({ i64, [8 x i8] }* @.str.3 to i8*))
  %35 = load i32, i32* @nish_errno_slot, align 4
  %36 = call i8* @nish_str_from_i32(i32 %35)
  %37 = call i8* @nish_str_concat(i8* %34, i8* %36)
  call void @nish_print(i8* %37)
  %38 = getelementptr inbounds i8, i8* bitcast ({ i64, [3 x i8] }* @.str.10 to i8*), i64 8
  %39 = call i32* @nish_errno_ptr()
  store i32 0, i32* %39, align 4
  %40 = call i64 @strtol(i8* %38, i8* null, i32 10)
  %41 = load i32, i32* %39, align 4
  store i32 %41, i32* @nish_errno_slot, align 4
  store i64 %40, i64* %small.addr, align 8
  %42 = load i64, i64* %small.addr, align 8
  %43 = call i8* @nish_str_from_i64(i64 %42)
  %44 = call i8* @nish_str_concat(i8* bitcast ({ i64, [18 x i8] }* @.str.11 to i8*), i8* %43)
  %45 = call i8* @nish_str_concat(i8* %44, i8* bitcast ({ i64, [8 x i8] }* @.str.3 to i8*))
  %46 = load i32, i32* @nish_errno_slot, align 4
  %47 = call i8* @nish_str_from_i32(i32 %46)
  %48 = call i8* @nish_str_concat(i8* %45, i8* %47)
  call void @nish_print(i8* %48)
  %49 = call i32* @nish_errno_ptr()
  store i32 0, i32* %49, align 4
  %50 = call i8* @errno_says(i32 5)
  %51 = load i32, i32* %49, align 4
  store i32 %51, i32* @nish_errno_slot, align 4
  %52 = icmp eq i8* %50, null
  br i1 %52, label %ffi.null.1, label %ffi.copy.1

ffi.null.1:
  call void @nish_panic(i8* bitcast ({ i64, [77 x i8] }* @.str.12 to i8*))
  unreachable

ffi.copy.1:
  %53 = call i64 @strlen(i8* %50)
  %54 = call i8* @nish_str_new(i8* %50, i64 %53)
  store i8* %54, i8** %said.addr, align 8
  %55 = load i8*, i8** %said.addr, align 8
  %56 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.13 to i8*), i8* %55)
  %57 = call i8* @nish_str_concat(i8* %56, i8* bitcast ({ i64, [8 x i8] }* @.str.3 to i8*))
  %58 = load i32, i32* @nish_errno_slot, align 4
  %59 = call i8* @nish_str_from_i32(i32 %58)
  %60 = call i8* @nish_str_concat(i8* %57, i8* %59)
  call void @nish_print(i8* %60)
  %61 = load i32, i32* @nish_errno_slot, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %61
}

attributes #0 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
