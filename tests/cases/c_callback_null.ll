@.str.0 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"visit \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"called \00" }, align 8
@show$.cb.depth = linkonce_odr hidden thread_local(initialexec) global i32 0, align 4
@show$.cb.live = linkonce_odr hidden global i32 0, align 4
@.str.2 = private unnamed_addr constant { i64, [79 x i8] } { i64 78, [79 x i8] c"C called the callback `show` on a thread other than the one that registered it\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [72 x i8] } { i64 71, [72 x i8] c"C called the callback `show` after the call that registered it returned\00" }, align 8
@double$.cb.depth = linkonce_odr hidden thread_local(initialexec) global i32 0, align 4
@double$.cb.live = linkonce_odr hidden global i32 0, align 4
@.str.4 = private unnamed_addr constant { i64, [81 x i8] } { i64 80, [81 x i8] c"C called the callback `double` on a thread other than the one that registered it\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [74 x i8] } { i64 73, [74 x i8] c"C called the callback `double` after the call that registered it returned\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare i32 @cb_visit(i32, i8*)
declare i32 @cb_pair(i8*, i8*)
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #2
declare extern_weak void @nish_panic_overflow(i32 noundef) #2
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #3

define linkonce_odr hidden void @show$.cb.entry(i32 %p0) {
entry:
  %depth = load i32, i32* @show$.cb.depth, align 4
  %inside = icmp ne i32 %depth, 0
  br i1 %inside, label %call, label %refuse
call:
  tail call void @show$(i32 %p0)
  ret void
refuse:
  %live = load atomic i32, i32* @show$.cb.live monotonic, align 4
  %elsewhere = icmp ne i32 %live, 0
  br i1 %elsewhere, label %thread, label %after
thread:
  call void @nish_panic(i8* bitcast ({ i64, [79 x i8] }* @.str.2 to i8*))
  unreachable
after:
  call void @nish_panic(i8* bitcast ({ i64, [72 x i8] }* @.str.3 to i8*))
  unreachable
}

define linkonce_odr hidden i32 @double$.cb.entry(i32 %p0) {
entry:
  %depth = load i32, i32* @double$.cb.depth, align 4
  %inside = icmp ne i32 %depth, 0
  br i1 %inside, label %call, label %refuse
call:
  %r = tail call i32 @double$(i32 %p0)
  ret i32 %r
refuse:
  %live = load atomic i32, i32* @double$.cb.live monotonic, align 4
  %elsewhere = icmp ne i32 %live, 0
  br i1 %elsewhere, label %thread, label %after
thread:
  call void @nish_panic(i8* bitcast ({ i64, [81 x i8] }* @.str.4 to i8*))
  unreachable
after:
  call void @nish_panic(i8* bitcast ({ i64, [74 x i8] }* @.str.5 to i8*))
  unreachable
}

define hidden void @show$(i32 noundef %i) #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_from_i32(i32 %i)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.0 to i8*), i8* %0)
  call void @nish_print(i8* %1)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define hidden noundef i32 @double$(i32 noundef %i) #0 {
entry:
  %0 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %i, i32 2)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define internal noundef i32 @onlyNull() #0 {
entry:
  %0 = call i32 @cb_visit(i32 3, i8* null)
  ret i32 %0
}

define noundef i32 @run() #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = load i32, i32* @show$.cb.depth, align 4
  %1 = add i32 %0, 1
  store i32 %1, i32* @show$.cb.depth, align 4
  %2 = atomicrmw add i32* @show$.cb.live, i32 1 monotonic
  %3 = call i32 @cb_visit(i32 2, i8* @show$.cb.entry)
  %4 = load i32, i32* @show$.cb.depth, align 4
  %5 = add i32 %4, -1
  store i32 %5, i32* @show$.cb.depth, align 4
  %6 = atomicrmw add i32* @show$.cb.live, i32 -1 monotonic
  %7 = call i8* @nish_str_from_i32(i32 %3)
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.1 to i8*), i8* %7)
  call void @nish_print(i8* %8)
  %9 = call i32 @onlyNull()
  %10 = call i8* @nish_str_from_i32(i32 %9)
  %11 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.1 to i8*), i8* %10)
  call void @nish_print(i8* %11)
  %12 = load i32, i32* @double$.cb.depth, align 4
  %13 = add i32 %12, 1
  store i32 %13, i32* @double$.cb.depth, align 4
  %14 = atomicrmw add i32* @double$.cb.live, i32 1 monotonic
  %15 = call i32 @cb_pair(i8* @double$.cb.entry, i8* null)
  %16 = load i32, i32* @double$.cb.depth, align 4
  %17 = add i32 %16, -1
  store i32 %17, i32* @double$.cb.depth, align 4
  %18 = atomicrmw add i32* @double$.cb.live, i32 -1 monotonic
  %19 = call i8* @nish_str_from_i32(i32 %15)
  %20 = call i8* @nish_str_concat(i8* %19, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  %21 = load i32, i32* @double$.cb.depth, align 4
  %22 = add i32 %21, 1
  store i32 %22, i32* @double$.cb.depth, align 4
  %23 = atomicrmw add i32* @double$.cb.live, i32 1 monotonic
  %24 = call i32 @cb_pair(i8* null, i8* @double$.cb.entry)
  %25 = load i32, i32* @double$.cb.depth, align 4
  %26 = add i32 %25, -1
  store i32 %26, i32* @double$.cb.depth, align 4
  %27 = atomicrmw add i32* @double$.cb.live, i32 -1 monotonic
  %28 = call i8* @nish_str_from_i32(i32 %24)
  %29 = call i8* @nish_str_concat(i8* %20, i8* %28)
  %30 = call i8* @nish_str_concat(i8* %29, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  %31 = call i32 @cb_pair(i8* null, i8* null)
  %32 = call i8* @nish_str_from_i32(i32 %31)
  %33 = call i8* @nish_str_concat(i8* %30, i8* %32)
  %34 = call i8* @nish_str_concat(i8* %33, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  %35 = load i32, i32* @double$.cb.depth, align 4
  %36 = add i32 %35, 1
  store i32 %36, i32* @double$.cb.depth, align 4
  %37 = atomicrmw add i32* @double$.cb.live, i32 1 monotonic
  %38 = load i32, i32* @double$.cb.depth, align 4
  %39 = add i32 %38, 1
  store i32 %39, i32* @double$.cb.depth, align 4
  %40 = atomicrmw add i32* @double$.cb.live, i32 1 monotonic
  %41 = call i32 @cb_pair(i8* @double$.cb.entry, i8* @double$.cb.entry)
  %42 = load i32, i32* @double$.cb.depth, align 4
  %43 = add i32 %42, -1
  store i32 %43, i32* @double$.cb.depth, align 4
  %44 = atomicrmw add i32* @double$.cb.live, i32 -1 monotonic
  %45 = load i32, i32* @double$.cb.depth, align 4
  %46 = add i32 %45, -1
  store i32 %46, i32* @double$.cb.depth, align 4
  %47 = atomicrmw add i32* @double$.cb.live, i32 -1 monotonic
  %48 = call i8* @nish_str_from_i32(i32 %41)
  %49 = call i8* @nish_str_concat(i8* %34, i8* %48)
  call void @nish_print(i8* %49)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
