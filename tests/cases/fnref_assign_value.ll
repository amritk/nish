@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2

define internal noundef i32 @sq(i32 noundef %x) #0 {
entry:
  %0 = mul nsw i32 %x, %x
  ret i32 %0
}

define internal noundef i32 @plus1(i32 noundef %x) #0 {
entry:
  %0 = add nsw i32 %x, 1
  ret i32 %0
}

define internal noundef i32 @dbl(i32 noundef %x) #0 {
entry:
  %0 = mul nsw i32 %x, 2
  ret i32 %0
}

define internal noundef i32 @k(i32 noundef %f) #0 {
entry:
  %0 = call i32 @$ref.0.fr1.i32.i32.0(i32 %f, i32 1)
  ret i32 %0
}

define internal noundef i32 @pick(i32 noundef %n) #0 {
entry:
  %r.addr = alloca i32, align 4
  store i32 1, i32* %r.addr, align 4
  %0 = icmp sgt i32 %n, 0
  br i1 %0, label %if.then, label %if.end

if.then:
  store i32 3, i32* %r.addr, align 4
  %1 = load i32, i32* %r.addr, align 4
  ret i32 %1

if.end:
  %2 = load i32, i32* %r.addr, align 4
  ret i32 %2
}

define void @nish_main() #1 {
entry:
  %r.addr = alloca i32, align 4
  %x.addr = alloca i32, align 4
  %h.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  store i32 1, i32* %r.addr, align 4
  store i32 2, i32* %r.addr, align 4
  %0 = load i32, i32* %r.addr, align 4
  %1 = call i32 @k(i32 %0)
  store i32 %1, i32* %x.addr, align 4
  store i32 3, i32* %r.addr, align 4
  %2 = load i32, i32* %r.addr, align 4
  store i32 %2, i32* %h.addr, align 4
  %3 = load i32, i32* %x.addr, align 4
  %4 = call i8* @nish_str_from_i32(i32 %3)
  %5 = call i8* @nish_str_concat(i8* %4, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %6 = load i32, i32* %r.addr, align 4
  %7 = call i32 @$ref.0.fr1.i32.i32.0(i32 %6, i32 3)
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* %5, i8* %8)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %11 = load i32, i32* %h.addr, align 4
  %12 = call i32 @$ref.0.fr1.i32.i32.0(i32 %11, i32 5)
  %13 = call i8* @nish_str_from_i32(i32 %12)
  %14 = call i8* @nish_str_concat(i8* %10, i8* %13)
  %15 = call i8* @nish_str_concat(i8* %14, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %16 = call i32 @pick(i32 1)
  %17 = call i32 @$ref.0.fr1.i32.i32.1(i32 %16, i32 7)
  %18 = call i8* @nish_str_from_i32(i32 %17)
  %19 = call i8* @nish_str_concat(i8* %15, i8* %18)
  %20 = call i8* @nish_str_concat(i8* %19, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %21 = call i32 @pick(i32 0)
  %22 = call i32 @$ref.0.fr1.i32.i32.1(i32 %21, i32 7)
  %23 = call i8* @nish_str_from_i32(i32 %22)
  %24 = call i8* @nish_str_concat(i8* %20, i8* %23)
  call void @nish_print(i8* %24)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal noundef i32 @$ref.0.fr1.i32.i32.0(i32 noundef %$t, i32 noundef %$a0) #0 {
entry:
  switch i32 %$t, label %sw.default [
    i32 1, label %sw.case
    i32 2, label %sw.case.1
  ]

sw.case:
  %0 = tail call i32 @sq(i32 %$a0)
  ret i32 %0

sw.case.1:
  %1 = tail call i32 @plus1(i32 %$a0)
  ret i32 %1

sw.default:
  %2 = tail call i32 @dbl(i32 %$a0)
  ret i32 %2
}

define internal noundef i32 @$ref.0.fr1.i32.i32.1(i32 noundef %$t, i32 noundef %$a0) #0 {
entry:
  switch i32 %$t, label %sw.default [
    i32 1, label %sw.case
  ]

sw.case:
  %0 = tail call i32 @sq(i32 %$a0)
  ret i32 %0

sw.default:
  %1 = tail call i32 @dbl(i32 %$a0)
  ret i32 %1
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
