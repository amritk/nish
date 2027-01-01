@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8

declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4

define internal noundef zeroext i1 @stored(i32 noundef %n) #0 {
entry:
  %w.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  store i32 0, i32* %w.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %while.cond

while.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %while.body, label %while.end

while.body:
  store i32 1, i32* %w.addr, align 4
  store i32 34, i32* %w.addr, align 4
  %2 = load i32, i32* %i.addr, align 4
  %3 = add nsw i32 %2, 1
  store i32 %3, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %4 = load i32, i32* %w.addr, align 4
  %5 = icmp eq i32 %4, 34
  ret i1 %5
}

define internal noundef i32 @carried(i32 noundef %n) #1 {
entry:
  %w.addr = alloca i32, align 4
  %seen.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  store i32 33, i32* %w.addr, align 4
  store i32 0, i32* %seen.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = load i32, i32* %w.addr, align 4
  switch i32 %2, label %sw.default [
    i32 33, label %sw.case
    i32 2, label %sw.case.1
  ]

sw.case:
  store i32 2, i32* %w.addr, align 4
  br label %sw.end

sw.case.1:
  store i32 34, i32* %w.addr, align 4
  br label %sw.end

sw.default:
  %3 = load i32, i32* %seen.addr, align 4
  %4 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %3, i32 1)
  %5 = extractvalue { i32, i1 } %4, 0
  %6 = extractvalue { i32, i1 } %4, 1
  br i1 %6, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %5, i32* %seen.addr, align 4
  store i32 33, i32* %w.addr, align 4
  br label %sw.end

sw.end:
  br label %for.inc

for.inc:
  %7 = load i32, i32* %i.addr, align 4
  %8 = add nsw i32 %7, 1
  store i32 %8, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %9 = load i32, i32* %w.addr, align 4
  %10 = icmp eq i32 %9, 2
  br i1 %10, label %cond.true, label %cond.false

cond.true:
  %11 = load i32, i32* %seen.addr, align 4
  %12 = add nsw i32 %11, 10
  br label %cond.end

cond.false:
  %13 = load i32, i32* %seen.addr, align 4
  br label %cond.end

cond.end:
  %14 = phi i32 [ %12, %cond.true ], [ %13, %cond.false ]
  ret i32 %14

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define void @nish_main() #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i1 @stored(i32 2)
  %1 = select i1 %0, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %1)
  %2 = call i32 @carried(i32 4)
  %3 = call i8* @nish_str_from_i32(i32 %2)
  call void @nish_print(i8* %3)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
