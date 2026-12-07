@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8

declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #1

define internal noundef i64 @clamp(i64 noundef %x) #0 {
entry:
  %0 = add nsw i64 -9223372036854775808, 1
  %1 = icmp slt i64 %x, %0
  br i1 %1, label %cond.true, label %cond.false

cond.true:
  %2 = add nsw i64 -9223372036854775808, 1
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %3 = phi i64 [ %2, %cond.true ], [ %x, %cond.false ]
  ret i64 %3
}

define noundef i32 @nish_main() #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_from_i64(i64 -9223372036854775808)
  call void @nish_print(i8* %0)
  %1 = call i8* @nish_str_from_i64(i64 9223372036854775807)
  call void @nish_print(i8* %1)
  %2 = icmp eq i64 9223372036854775807, 9223372036854775807
  %3 = select i1 %2, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %3)
  %4 = call i64 @clamp(i64 -9223372036854775808)
  %5 = call i8* @nish_str_from_i64(i64 %4)
  call void @nish_print(i8* %5)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
