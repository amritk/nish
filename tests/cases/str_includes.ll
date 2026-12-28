@.str.0 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"h\C3\A9llo\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"llo\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"lol\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"h\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"\C3\A9\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"h\C3\A9llo!\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"a\00b\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\00\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ab\00" }, align 8

declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef i64 @nish_arena_used() #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare i64 @nish_str_index_of(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #2
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i64, i1 } @llvm.ssub.with.overflow.i64(i64, i64) #5

define internal noundef zeroext i1 @holds(i8* noundef nonnull noalias readonly align 8 nocapture %s, i8* noundef nonnull noalias readonly align 8 nocapture %sub) #0 {
entry:
  %0 = call i64 @nish_str_index_of(i8* %s, i8* %sub)
  %1 = icmp sge i64 %0, 0
  ret i1 %1
}

define void @nish_main() #1 {
entry:
  %s.addr = alloca i8*, align 8
  %before.addr = alloca i64, align 8
  %found.addr = alloca i1, align 1
  %missing.addr = alloca i1, align 1
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [7 x i8] }* @.str.0 to i8*), i8** %s.addr, align 8
  %0 = call i64 @nish_arena_used()
  store i64 %0, i64* %before.addr, align 8
  %1 = load i8*, i8** %s.addr, align 8
  %2 = call i1 @holds(i8* %1, i8* bitcast ({ i64, [4 x i8] }* @.str.1 to i8*))
  store i1 %2, i1* %found.addr, align 1
  %3 = load i8*, i8** %s.addr, align 8
  %4 = call i1 @holds(i8* %3, i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*))
  store i1 %4, i1* %missing.addr, align 1
  %5 = call i64 @nish_arena_used()
  %6 = load i64, i64* %before.addr, align 8
  %7 = call { i64, i1 } @llvm.ssub.with.overflow.i64(i64 %5, i64 %6)
  %8 = extractvalue { i64, i1 } %7, 0
  %9 = extractvalue { i64, i1 } %7, 1
  br i1 %9, label %ovf.fail, label %ovf.ok

ovf.ok:
  %10 = call i8* @nish_str_from_i64(i64 %8)
  call void @nish_print(i8* %10)
  %11 = load i1, i1* %found.addr, align 1
  %12 = select i1 %11, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %13 = call i8* @nish_str_concat(i8* %12, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %14 = load i1, i1* %missing.addr, align 1
  %15 = select i1 %14, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %16 = call i8* @nish_str_concat(i8* %13, i8* %15)
  call void @nish_print(i8* %16)
  %17 = load i8*, i8** %s.addr, align 8
  %18 = call i1 @holds(i8* %17, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  %19 = select i1 %18, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %20 = call i8* @nish_str_concat(i8* %19, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %21 = load i8*, i8** %s.addr, align 8
  %22 = call i1 @holds(i8* %21, i8* bitcast ({ i64, [3 x i8] }* @.str.7 to i8*))
  %23 = select i1 %22, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %24 = call i8* @nish_str_concat(i8* %20, i8* %23)
  %25 = call i8* @nish_str_concat(i8* %24, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %26 = load i8*, i8** %s.addr, align 8
  %27 = call i1 @holds(i8* %26, i8* bitcast ({ i64, [8 x i8] }* @.str.8 to i8*))
  %28 = select i1 %27, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %29 = call i8* @nish_str_concat(i8* %25, i8* %28)
  call void @nish_print(i8* %29)
  %30 = load i8*, i8** %s.addr, align 8
  %31 = call i1 @holds(i8* %30, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  %32 = select i1 %31, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %33 = call i8* @nish_str_concat(i8* %32, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %34 = call i1 @holds(i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*), i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  %35 = select i1 %34, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %36 = call i8* @nish_str_concat(i8* %33, i8* %35)
  %37 = call i8* @nish_str_concat(i8* %36, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %38 = call i1 @holds(i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*))
  %39 = select i1 %38, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %40 = call i8* @nish_str_concat(i8* %37, i8* %39)
  call void @nish_print(i8* %40)
  %41 = call i1 @holds(i8* bitcast ({ i64, [4 x i8] }* @.str.11 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*))
  %42 = select i1 %41, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %43 = call i8* @nish_str_concat(i8* %42, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %44 = call i1 @holds(i8* bitcast ({ i64, [3 x i8] }* @.str.13 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*))
  %45 = select i1 %44, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %46 = call i8* @nish_str_concat(i8* %43, i8* %45)
  call void @nish_print(i8* %46)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
