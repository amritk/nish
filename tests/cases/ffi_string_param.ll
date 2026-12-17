@.str.0 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"hello, world\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ab\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [87 x i8] } { i64 86, [87 x i8] c"`strlen`: argument 1 (s) holds a NUL byte, which C would read as the end of the string\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [85 x i8] } { i64 84, [85 x i8] c"`atoi`: argument 1 (s) holds a NUL byte, which C would read as the end of the string\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"  -12x\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"NISH_FFI_STRING_PARAM\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"v=\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [91 x i8] } { i64 90, [91 x i8] c"`setenv`: argument 2 (value) holds a NUL byte, which C would read as the end of the string\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"unset\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"still set\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"ab42\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [87 x i8] } { i64 86, [87 x i8] c"`strcmp`: argument 2 (b) holds a NUL byte, which C would read as the end of the string\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"hello from puts\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [85 x i8] } { i64 84, [85 x i8] c"`puts`: argument 1 (s) holds a NUL byte, which C would read as the end of the string\00" }, align 8

declare i64 @strlen(i8*)
declare i32 @atoi(i8*)
declare i32 @setenv(i8*, i8*, i32)
declare i32 @unsetenv(i8*)
declare i32 @puts(i8*)
declare i32 @strcmp(i8*, i8*)
declare i8* @memchr(i8*, i32, i64)
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #0
declare noalias noundef align 8 i8* @nish_getenv(i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #2

define internal noundef nonnull align 8 i8* @digits(i32 noundef %n) #0 {
entry:
  %0 = mul nsw i32 %n, 7
  %1 = call i8* @nish_str_from_i32(i32 %0)
  ret i8* %1
}

define noundef i32 @nish_main() #1 {
entry:
  %built.addr = alloca i8*, align 8
  %name.addr = alloca i8*, align 8
  %back.addr = alloca i8*, align 8
  %other.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds i8, i8* bitcast ({ i64, [13 x i8] }* @.str.0 to i8*), i64 8
  %1 = call i64 @strlen(i8* %0)
  %2 = call i8* @nish_str_from_u64(i64 %1)
  call void @nish_print(i8* %2)
  %3 = call i64 @nish_arena_mark()
  %4 = call i8* @digits(i32 6)
  %5 = call i8* @nish_arena_keep(i64 %3, i8* %4)
  %6 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.1 to i8*), i8* %5)
  store i8* %6, i8** %built.addr, align 8
  %7 = load i8*, i8** %built.addr, align 8
  %8 = getelementptr inbounds i8, i8* %7, i64 8
  %9 = bitcast i8* %7 to i64*
  %10 = load i64, i64* %9, align 8
  %11 = call i8* @memchr(i8* %8, i32 0, i64 %10)
  %12 = icmp ne i8* %11, null
  br i1 %12, label %ffi.nul, label %ffi.ok

ffi.nul:
  call void @nish_panic(i8* bitcast ({ i64, [87 x i8] }* @.str.2 to i8*))
  unreachable

ffi.ok:
  %13 = getelementptr inbounds i8, i8* %7, i64 8
  %14 = call i64 @strlen(i8* %13)
  %15 = call i8* @nish_str_from_u64(i64 %14)
  call void @nish_print(i8* %15)
  %16 = call i64 @nish_arena_mark()
  %17 = call i8* @digits(i32 11)
  %18 = call i8* @nish_arena_keep(i64 %16, i8* %17)
  %19 = getelementptr inbounds i8, i8* %18, i64 8
  %20 = bitcast i8* %18 to i64*
  %21 = load i64, i64* %20, align 8
  %22 = call i8* @memchr(i8* %19, i32 0, i64 %21)
  %23 = icmp ne i8* %22, null
  br i1 %23, label %ffi.nul.1, label %ffi.ok.1

ffi.nul.1:
  call void @nish_panic(i8* bitcast ({ i64, [85 x i8] }* @.str.3 to i8*))
  unreachable

ffi.ok.1:
  %24 = getelementptr inbounds i8, i8* %18, i64 8
  %25 = call i32 @atoi(i8* %24)
  %26 = call i8* @nish_str_from_i32(i32 %25)
  call void @nish_print(i8* %26)
  %27 = getelementptr inbounds i8, i8* bitcast ({ i64, [7 x i8] }* @.str.4 to i8*), i64 8
  %28 = call i32 @atoi(i8* %27)
  %29 = call i8* @nish_str_from_i32(i32 %28)
  call void @nish_print(i8* %29)
  store i8* bitcast ({ i64, [22 x i8] }* @.str.5 to i8*), i8** %name.addr, align 8
  %30 = load i8*, i8** %name.addr, align 8
  %31 = getelementptr inbounds i8, i8* %30, i64 8
  %32 = call i64 @nish_arena_mark()
  %33 = call i8* @digits(i32 3)
  %34 = call i8* @nish_arena_keep(i64 %32, i8* %33)
  %35 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.6 to i8*), i8* %34)
  %36 = getelementptr inbounds i8, i8* %35, i64 8
  %37 = bitcast i8* %35 to i64*
  %38 = load i64, i64* %37, align 8
  %39 = call i8* @memchr(i8* %36, i32 0, i64 %38)
  %40 = icmp ne i8* %39, null
  br i1 %40, label %ffi.nul.2, label %ffi.ok.2

ffi.nul.2:
  call void @nish_panic(i8* bitcast ({ i64, [91 x i8] }* @.str.7 to i8*))
  unreachable

ffi.ok.2:
  %41 = getelementptr inbounds i8, i8* %35, i64 8
  %42 = call i32 @setenv(i8* %31, i8* %41, i32 1)
  %43 = icmp ne i32 %42, 0
  br i1 %43, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %44 = load i8*, i8** %name.addr, align 8
  %45 = call i8* @nish_getenv(i8* %44)
  store i8* %45, i8** %back.addr, align 8
  %46 = load i8*, i8** %back.addr, align 8
  %47 = icmp eq i8* %46, null
  br i1 %47, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %48 = load i8*, i8** %back.addr, align 8
  br label %cond.end

cond.end:
  %49 = phi i8* [ bitcast ({ i64, [6 x i8] }* @.str.8 to i8*), %cond.true ], [ %48, %cond.false ]
  call void @nish_print(i8* %49)
  %50 = load i8*, i8** %name.addr, align 8
  %51 = getelementptr inbounds i8, i8* %50, i64 8
  %52 = call i32 @unsetenv(i8* %51)
  %53 = call i8* @nish_str_from_i32(i32 %52)
  call void @nish_print(i8* %53)
  %54 = load i8*, i8** %name.addr, align 8
  %55 = call i8* @nish_getenv(i8* %54)
  %56 = icmp eq i8* %55, null
  br i1 %56, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %57 = phi i8* [ bitcast ({ i64, [6 x i8] }* @.str.8 to i8*), %cond.true.1 ], [ bitcast ({ i64, [10 x i8] }* @.str.9 to i8*), %cond.false.1 ]
  call void @nish_print(i8* %57)
  %58 = load i8*, i8** %built.addr, align 8
  %59 = bitcast i8* %58 to i64*
  %60 = load i64, i64* %59, align 8
  %61 = trunc i64 %60 to i32
  %62 = icmp sgt i32 %61, 0
  br i1 %62, label %cond.true.2, label %cond.false.2

cond.true.2:
  %63 = load i8*, i8** %built.addr, align 8
  br label %cond.end.2

cond.false.2:
  br label %cond.end.2

cond.end.2:
  %64 = phi i8* [ %63, %cond.true.2 ], [ null, %cond.false.2 ]
  store i8* %64, i8** %other.addr, align 8
  %65 = getelementptr inbounds i8, i8* bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), i64 8
  %66 = load i8*, i8** %other.addr, align 8
  %67 = icmp eq i8* %66, null
  br i1 %67, label %ffi.join, label %ffi.some

ffi.some:
  %68 = getelementptr inbounds i8, i8* %66, i64 8
  %69 = bitcast i8* %66 to i64*
  %70 = load i64, i64* %69, align 8
  %71 = call i8* @memchr(i8* %68, i32 0, i64 %70)
  %72 = icmp ne i8* %71, null
  br i1 %72, label %ffi.nul.3, label %ffi.ok.3

ffi.nul.3:
  call void @nish_panic(i8* bitcast ({ i64, [87 x i8] }* @.str.11 to i8*))
  unreachable

ffi.ok.3:
  %73 = getelementptr inbounds i8, i8* %66, i64 8
  br label %ffi.join

ffi.join:
  %74 = phi i8* [ null, %cond.end.2 ], [ %73, %ffi.ok.3 ]
  %75 = call i32 @strcmp(i8* %65, i8* %74)
  %76 = call i8* @nish_str_from_i32(i32 %75)
  call void @nish_print(i8* %76)
  %77 = getelementptr inbounds i8, i8* bitcast ({ i64, [16 x i8] }* @.str.12 to i8*), i64 8
  %78 = call i32 @puts(i8* %77)
  %79 = load i8*, i8** %built.addr, align 8
  %80 = getelementptr inbounds i8, i8* %79, i64 8
  %81 = bitcast i8* %79 to i64*
  %82 = load i64, i64* %81, align 8
  %83 = call i8* @memchr(i8* %80, i32 0, i64 %82)
  %84 = icmp ne i8* %83, null
  br i1 %84, label %ffi.nul.4, label %ffi.ok.4

ffi.nul.4:
  call void @nish_panic(i8* bitcast ({ i64, [85 x i8] }* @.str.13 to i8*))
  unreachable

ffi.ok.4:
  %85 = getelementptr inbounds i8, i8* %79, i64 8
  %86 = call i32 @puts(i8* %85)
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
attributes #2 = { nounwind noreturn cold "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
