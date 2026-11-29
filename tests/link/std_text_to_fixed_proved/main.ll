@.str.0 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"Mixed Case\00" }, align 8

declare noundef nonnull align 8 i8* @nish.asciiLower(i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 i8* @nish.asciiUpper(i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 i8* @nish.toFixed(double noundef, i32 noundef) #0
declare noundef nonnull align 8 i8* @done() #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2

define void @nish_main() #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish.toFixed(double 0x3FF8000000000000, i32 2)
  call void @nish_print(i8* %0)
  %1 = call i8* @nish.toFixed(double 0x4004000000000000, i32 0)
  call void @nish_print(i8* %1)
  %2 = call i8* @nish.toFixed(double 0x3FF8000000000000, i32 100)
  %3 = bitcast i8* %2 to i64*
  %4 = load i64, i64* %3, align 8
  %5 = trunc i64 %4 to i32
  %6 = call i8* @nish_str_from_i32(i32 %5)
  call void @nish_print(i8* %6)
  %7 = call i64 @nish_arena_mark()
  %8 = call i8* @nish.asciiUpper(i8* bitcast ({ i64, [11 x i8] }* @.str.0 to i8*))
  %9 = call i8* @nish_arena_keep(i64 %7, i8* %8)
  call void @nish_print(i8* %9)
  %10 = call i64 @nish_arena_mark()
  %11 = call i8* @nish.asciiLower(i8* bitcast ({ i64, [11 x i8] }* @.str.0 to i8*))
  %12 = call i8* @nish_arena_keep(i64 %10, i8* %11)
  call void @nish_print(i8* %12)
  %13 = call i8* @done()
  call void @nish_print(i8* %13)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
