@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8

declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #2

define internal void @show(i64 noundef %lo, i64 noundef %hi) #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_from_i64(i64 %lo)
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %2 = call i8* @nish_str_from_i64(i64 %hi)
  %3 = call i8* @nish_str_concat(i8* %1, i8* %2)
  call void @nish_print(i8* %3)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal noundef i64 @least() #1 {
entry:
  ret i64 -9223372036854775808
}

define internal noundef i64 @above(i64 noundef %k) #1 {
entry:
  %0 = icmp sge i64 %k, 0
  br i1 %0, label %land.rhs, label %land.end

land.rhs:
  %1 = icmp slt i64 %k, 10
  br label %land.end

land.end:
  %2 = phi i1 [ false, %entry ], [ %1, %land.rhs ]
  br i1 %2, label %if.then, label %if.end

if.then:
  %3 = add nsw i64 -9223372036854775808, %k
  ret i64 %3

if.end:
  ret i64 0
}

define noundef i32 @nish_main() #0 {
entry:
  %lo.addr = alloca i64, align 8
  %hi.addr = alloca i64, align 8
  %odd.addr = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i64 -9223372036854775808, i64* %lo.addr, align 8
  store i64 9223372036854775807, i64* %hi.addr, align 8
  store i64 9007199254740993, i64* %odd.addr, align 8
  %0 = load i64, i64* %lo.addr, align 8
  %1 = call i8* @nish_str_from_i64(i64 %0)
  call void @nish_print(i8* %1)
  %2 = load i64, i64* %hi.addr, align 8
  %3 = call i8* @nish_str_from_i64(i64 %2)
  call void @nish_print(i8* %3)
  %4 = load i64, i64* %odd.addr, align 8
  %5 = call i8* @nish_str_from_i64(i64 %4)
  call void @nish_print(i8* %5)
  %6 = load i64, i64* %odd.addr, align 8
  %7 = icmp eq i64 %6, 9007199254740992
  %8 = select i1 %7, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
  call void @nish_print(i8* %8)
  call void @show(i64 -9223372036854775808, i64 9223372036854775807)
  call void @show(i64 -9223372036854775807, i64 9223372036854775807)
  call void @show(i64 -9223372036854775807, i64 9223372036854775807)
  %9 = call i64 @least()
  %10 = load i64, i64* %lo.addr, align 8
  %11 = icmp eq i64 %9, %10
  %12 = select i1 %11, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
  call void @nish_print(i8* %12)
  %13 = call i64 @above(i64 7)
  %14 = call i8* @nish_str_from_i64(i64 %13)
  call void @nish_print(i8* %14)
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

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
