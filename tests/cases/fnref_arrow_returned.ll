declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #0
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #0
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #0

define internal noundef i32 @make(i1 noundef zeroext %big) #0 {
entry:
  br i1 %big, label %if.then, label %if.end

if.then:
  ret i32 1

if.end:
  ret i32 2
}

define internal noundef i32 @twice(i32 noundef %f, i32 noundef %x) #1 {
entry:
  %0 = call i32 @$ref.0.fr1.i32.i32.0(i32 %f, i32 %x)
  %1 = call i32 @$ref.0.fr1.i32.i32.0(i32 %f, i32 %0)
  ret i32 %1
}

define internal noundef i32 @maker() #0 {
entry:
  ret i32 1
}

define void @nish_main() #1 {
entry:
  %g.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @make(i1 true)
  %1 = call i32 @$ref.0.fr1.i32.i32.1(i32 %0, i32 2)
  %2 = call i8* @nish_str_from_i32(i32 %1)
  call void @nish_print(i8* %2)
  %3 = call i32 @make(i1 false)
  %4 = call i32 @$ref.0.fr1.i32.i32.1(i32 %3, i32 2)
  %5 = call i8* @nish_str_from_i32(i32 %4)
  call void @nish_print(i8* %5)
  %6 = call i32 @make(i1 false)
  store i32 %6, i32* %g.addr, align 4
  %7 = load i32, i32* %g.addr, align 4
  %8 = call i32 @twice(i32 %7, i32 5)
  %9 = call i8* @nish_str_from_i32(i32 %8)
  call void @nish_print(i8* %9)
  %10 = call i32 @twice(i32 4, i32 5)
  %11 = call i8* @nish_str_from_i32(i32 %10)
  call void @nish_print(i8* %11)
  %12 = call i32 @maker()
  %13 = call i32 @$ref.0.fr0.fr1.i32.i32.2(i32 %12)
  %14 = call i32 @$ref.0.fr1.i32.i32.3(i32 %13, i32 10)
  %15 = call i8* @nish_str_from_i32(i32 %14)
  call void @nish_print(i8* %15)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal noundef i32 @make$arrow0(i32 noundef %x) #1 {
entry:
  %0 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %x, i32 100)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define internal noundef i32 @make$arrow1(i32 noundef %x) #1 {
entry:
  %0 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %x, i32 1)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @maker$arrow0$arrow0(i32 noundef %x) #1 {
entry:
  %0 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %x, i32 3)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define internal noundef i32 @maker$arrow0() #0 {
entry:
  ret i32 3
}

define internal noundef i32 @nish_main$arrow0(i32 noundef %x) #1 {
entry:
  %0 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %x, i32 2)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define internal noundef i32 @$ref.0.fr1.i32.i32.0(i32 noundef %$t, i32 noundef %$a0) #1 {
entry:
  switch i32 %$t, label %sw.default [
    i32 1, label %sw.case
    i32 2, label %sw.case.1
  ]

sw.case:
  %0 = tail call i32 @make$arrow0(i32 %$a0)
  ret i32 %0

sw.case.1:
  %1 = tail call i32 @make$arrow1(i32 %$a0)
  ret i32 %1

sw.default:
  %2 = tail call i32 @nish_main$arrow0(i32 %$a0)
  ret i32 %2
}

define internal noundef i32 @$ref.0.fr1.i32.i32.1(i32 noundef %$t, i32 noundef %$a0) #1 {
entry:
  switch i32 %$t, label %sw.default [
    i32 1, label %sw.case
  ]

sw.case:
  %0 = tail call i32 @make$arrow0(i32 %$a0)
  ret i32 %0

sw.default:
  %1 = tail call i32 @make$arrow1(i32 %$a0)
  ret i32 %1
}

define internal noundef i32 @$ref.0.fr0.fr1.i32.i32.2(i32 noundef %$t) #0 {
entry:
  %0 = tail call i32 @maker$arrow0()
  ret i32 %0
}

define internal noundef i32 @$ref.0.fr1.i32.i32.3(i32 noundef %$t, i32 noundef %$a0) #1 {
entry:
  switch i32 %$t, label %sw.default [
    i32 1, label %sw.case
    i32 2, label %sw.case.1
    i32 3, label %sw.case.2
  ]

sw.case:
  %0 = tail call i32 @make$arrow0(i32 %$a0)
  ret i32 %0

sw.case.1:
  %1 = tail call i32 @make$arrow1(i32 %$a0)
  ret i32 %1

sw.case.2:
  %2 = tail call i32 @maker$arrow0$arrow0(i32 %$a0)
  ret i32 %2

sw.default:
  %3 = tail call i32 @nish_main$arrow0(i32 %$a0)
  ret i32 %3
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
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
