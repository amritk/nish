@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1

define noundef i32 @nish_main() #0 {
entry:
  %byte.addr = alloca i8, align 1
  %half.addr = alloca i16, align 2
  %same.addr = alloca i8, align 1
  %less.addr = alloca i8, align 1
  %y.addr = alloca i16, align 2
  %arena.mark = call i64 @nish_arena_mark()
  %0 = trunc i32 -1 to i8
  store i8 %0, i8* %byte.addr, align 1
  %1 = trunc i32 -2 to i16
  store i16 %1, i16* %half.addr, align 2
  %2 = load i8, i8* %byte.addr, align 1
  %3 = lshr i8 %2, 0
  store i8 %3, i8* %same.addr, align 1
  %4 = load i8, i8* %byte.addr, align 1
  %5 = lshr i8 %4, 1
  store i8 %5, i8* %less.addr, align 1
  %6 = load i16, i16* %half.addr, align 2
  store i16 %6, i16* %y.addr, align 2
  %7 = load i16, i16* %y.addr, align 2
  %8 = lshr i16 %7, 4
  store i16 %8, i16* %y.addr, align 2
  %9 = load i8, i8* %same.addr, align 1
  %10 = sext i8 %9 to i32
  %11 = call i8* @nish_str_from_i32(i32 %10)
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %13 = load i8, i8* %less.addr, align 1
  %14 = sext i8 %13 to i32
  %15 = call i8* @nish_str_from_i32(i32 %14)
  %16 = call i8* @nish_str_concat(i8* %12, i8* %15)
  %17 = call i8* @nish_str_concat(i8* %16, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %18 = load i16, i16* %y.addr, align 2
  %19 = sext i16 %18 to i32
  %20 = call i8* @nish_str_from_i32(i32 %19)
  %21 = call i8* @nish_str_concat(i8* %17, i8* %20)
  call void @nish_print(i8* %21)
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
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
