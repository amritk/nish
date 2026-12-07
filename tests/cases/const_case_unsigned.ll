@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"small\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"big\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"other\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"top\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"low\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"byte\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"half\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2

define internal noundef nonnull align 8 i8* @word(i32 noundef %x) #0 {
entry:
  switch i32 %x, label %sw.default [
    i32 5, label %sw.case
    i32 4294967295, label %sw.case.1
  ]

sw.case:
  ret i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*)

sw.case.1:
  ret i8* bitcast ({ i64, [4 x i8] }* @.str.1 to i8*)

sw.default:
  ret i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
}

define internal noundef nonnull align 8 i8* @wide(i64 noundef %x) #0 {
entry:
  switch i64 %x, label %sw.default [
    i64 -9223372036854775807, label %sw.case
    i64 7, label %sw.case.1
  ]

sw.case:
  ret i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*)

sw.case.1:
  ret i8* bitcast ({ i64, [4 x i8] }* @.str.4 to i8*)

sw.default:
  ret i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
}

define internal noundef nonnull align 8 i8* @narrow(i8 noundef %x) #0 {
entry:
  switch i8 %x, label %sw.default [
    i8 200, label %sw.case
  ]

sw.case:
  ret i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*)

sw.default:
  ret i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
}

define internal noundef nonnull align 8 i8* @half(i16 noundef %x) #0 {
entry:
  switch i16 %x, label %sw.default [
    i16 32768, label %sw.case
  ]

sw.case:
  ret i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*)

sw.default:
  ret i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
}

define void @nish_main() #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @word(i32 5)
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %2 = call i8* @word(i32 4294967295)
  %3 = call i8* @nish_str_concat(i8* %1, i8* %2)
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %5 = call i8* @word(i32 6)
  %6 = call i8* @nish_str_concat(i8* %4, i8* %5)
  call void @nish_print(i8* %6)
  %7 = sext i32 1 to i64
  %8 = sext i32 63 to i64
  %9 = and i64 %8, 63
  %10 = shl i64 %7, %9
  %11 = sext i32 1 to i64
  %12 = or i64 %10, %11
  %13 = call i8* @wide(i64 %12)
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %15 = sext i32 1 to i64
  %16 = sext i32 63 to i64
  %17 = and i64 %16, 63
  %18 = shl i64 %15, %17
  %19 = call i8* @wide(i64 %18)
  %20 = call i8* @nish_str_concat(i8* %14, i8* %19)
  %21 = call i8* @nish_str_concat(i8* %20, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %22 = call i8* @wide(i64 7)
  %23 = call i8* @nish_str_concat(i8* %21, i8* %22)
  %24 = call i8* @nish_str_concat(i8* %23, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %25 = call i8* @wide(i64 1)
  %26 = call i8* @nish_str_concat(i8* %24, i8* %25)
  call void @nish_print(i8* %26)
  %27 = call i8* @narrow(i8 200)
  %28 = call i8* @nish_str_concat(i8* %27, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %29 = call i8* @narrow(i8 8)
  %30 = call i8* @nish_str_concat(i8* %28, i8* %29)
  %31 = call i8* @nish_str_concat(i8* %30, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %32 = call i8* @half(i16 32768)
  %33 = call i8* @nish_str_concat(i8* %31, i8* %32)
  %34 = call i8* @nish_str_concat(i8* %33, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %35 = call i8* @half(i16 1)
  %36 = call i8* @nish_str_concat(i8* %34, i8* %35)
  call void @nish_print(i8* %36)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
