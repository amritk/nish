declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #0
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #0
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #0

define internal noundef i32 @double(i32 noundef %x) #0 {
entry:
  %0 = mul nsw i32 %x, 2
  ret i32 %0
}

define void @nish_main() #1 {
entry:
  %inc.addr = alloca i32, align 4
  %sq.addr = alloca i32, align 4
  %op.addr = alloca i32, align 4
  %pick.addr = alloca i32, align 4
  %clamp.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  store i32 2, i32* %inc.addr, align 4
  %0 = load i32, i32* %inc.addr, align 4
  %1 = call i32 @$ref.0.fr1.i32.i32.0(i32 %0, i32 1)
  %2 = call i8* @nish_str_from_i32(i32 %1)
  call void @nish_print(i8* %2)
  store i32 3, i32* %sq.addr, align 4
  %3 = load i32, i32* %sq.addr, align 4
  %4 = call i32 @$ref.0.fr1.i32.i32.1(i32 %3, i32 5)
  %5 = call i8* @nish_str_from_i32(i32 %4)
  call void @nish_print(i8* %5)
  store i32 1, i32* %op.addr, align 4
  %6 = load i32, i32* %op.addr, align 4
  %7 = call i32 @$ref.0.fr1.i32.i32.2(i32 %6, i32 4)
  %8 = call i8* @nish_str_from_i32(i32 %7)
  call void @nish_print(i8* %8)
  %9 = load i32, i32* %sq.addr, align 4
  %10 = call i32 @$ref.0.fr1.i32.i32.1(i32 %9, i32 2)
  %11 = icmp sgt i32 %10, 3
  br i1 %11, label %if.then, label %if.end

if.then:
  store i32 4, i32* %op.addr, align 4
  br label %if.end

if.end:
  %12 = load i32, i32* %op.addr, align 4
  %13 = call i32 @$ref.0.fr1.i32.i32.2(i32 %12, i32 4)
  %14 = call i8* @nish_str_from_i32(i32 %13)
  call void @nish_print(i8* %14)
  %15 = call i32 @$ref.0.fr1.i32.i32.3(i32 5, i32 3)
  %16 = call i8* @nish_str_from_i32(i32 %15)
  call void @nish_print(i8* %16)
  %17 = load i32, i32* %sq.addr, align 4
  %18 = call i32 @$ref.0.fr1.i32.i32.1(i32 %17, i32 1)
  %19 = icmp sgt i32 %18, 0
  br i1 %19, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %20 = phi i32 [ 6, %cond.true ], [ 1, %cond.false ]
  store i32 %20, i32* %pick.addr, align 4
  %21 = load i32, i32* %pick.addr, align 4
  %22 = call i32 @$ref.0.fr1.i32.i32.4(i32 %21, i32 1)
  %23 = call i8* @nish_str_from_i32(i32 %22)
  call void @nish_print(i8* %23)
  store i32 7, i32* %clamp.addr, align 4
  %24 = load i32, i32* %clamp.addr, align 4
  %25 = call i32 @$ref.0.fr1.i32.i32.5(i32 %24, i32 12)
  %26 = call i8* @nish_str_from_i32(i32 %25)
  call void @nish_print(i8* %26)
  %27 = load i32, i32* %clamp.addr, align 4
  %28 = call i32 @$ref.0.fr1.i32.i32.5(i32 %27, i32 4)
  %29 = call i8* @nish_str_from_i32(i32 %28)
  call void @nish_print(i8* %29)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal noundef i32 @nish_main$arrow0(i32 noundef %x) #1 {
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

define internal noundef i32 @nish_main$arrow1(i32 noundef %x) #1 {
entry:
  %0 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %x, i32 %x)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define internal noundef i32 @nish_main$arrow2(i32 noundef %x) #1 {
entry:
  %0 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %x, i32 10)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define internal noundef i32 @nish_main$arrow3(i32 noundef %x) #1 {
entry:
  %0 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %x, i32 7)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define internal noundef i32 @nish_main$arrow4(i32 noundef %x) #1 {
entry:
  %0 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %x, i32 100)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @nish_main$arrow5(i32 noundef %x) #0 {
entry:
  %0 = icmp sgt i32 %x, 9
  br i1 %0, label %if.then, label %if.end

if.then:
  ret i32 9

if.end:
  ret i32 %x
}

define internal noundef i32 @$ref.0.fr1.i32.i32.0(i32 noundef %$t, i32 noundef %$a0) #1 {
entry:
  %0 = tail call i32 @nish_main$arrow0(i32 %$a0)
  ret i32 %0
}

define internal noundef i32 @$ref.0.fr1.i32.i32.1(i32 noundef %$t, i32 noundef %$a0) #1 {
entry:
  %0 = tail call i32 @nish_main$arrow1(i32 %$a0)
  ret i32 %0
}

define internal noundef i32 @$ref.0.fr1.i32.i32.2(i32 noundef %$t, i32 noundef %$a0) #1 {
entry:
  switch i32 %$t, label %sw.default [
    i32 1, label %sw.case
  ]

sw.case:
  %0 = tail call i32 @double(i32 %$a0)
  ret i32 %0

sw.default:
  %1 = tail call i32 @nish_main$arrow2(i32 %$a0)
  ret i32 %1
}

define internal noundef i32 @$ref.0.fr1.i32.i32.3(i32 noundef %$t, i32 noundef %$a0) #1 {
entry:
  %0 = tail call i32 @nish_main$arrow3(i32 %$a0)
  ret i32 %0
}

define internal noundef i32 @$ref.0.fr1.i32.i32.4(i32 noundef %$t, i32 noundef %$a0) #1 {
entry:
  switch i32 %$t, label %sw.default [
    i32 1, label %sw.case
  ]

sw.case:
  %0 = tail call i32 @double(i32 %$a0)
  ret i32 %0

sw.default:
  %1 = tail call i32 @nish_main$arrow4(i32 %$a0)
  ret i32 %1
}

define internal noundef i32 @$ref.0.fr1.i32.i32.5(i32 noundef %$t, i32 noundef %$a0) #0 {
entry:
  %0 = tail call i32 @nish_main$arrow5(i32 %$a0)
  ret i32 %0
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
