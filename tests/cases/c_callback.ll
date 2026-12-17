@visit$.cb.depth = linkonce_odr hidden thread_local(initialexec) global i32 0, align 4
@visit$.cb.live = linkonce_odr hidden global i32 0, align 4
@.str.0 = private unnamed_addr constant { i64, [80 x i8] } { i64 79, [80 x i8] c"C called the callback `visit` on a thread other than the one that registered it\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [73 x i8] } { i64 72, [73 x i8] c"C called the callback `visit` after the call that registered it returned\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"each: \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"fold: \00" }, align 8
@add$.cb.depth = linkonce_odr hidden thread_local(initialexec) global i32 0, align 4
@add$.cb.live = linkonce_odr hidden global i32 0, align 4
@.str.4 = private unnamed_addr constant { i64, [78 x i8] } { i64 77, [78 x i8] c"C called the callback `add` on a thread other than the one that registered it\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [71 x i8] } { i64 70, [71 x i8] c"C called the callback `add` after the call that registered it returned\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"scale: \00" }, align 8
@half$.cb.depth = linkonce_odr hidden thread_local(initialexec) global i32 0, align 4
@half$.cb.live = linkonce_odr hidden global i32 0, align 4
@.str.7 = private unnamed_addr constant { i64, [79 x i8] } { i64 78, [79 x i8] c"C called the callback `half` on a thread other than the one that registered it\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [72 x i8] } { i64 71, [72 x i8] c"C called the callback `half` after the call that registered it returned\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"count: \00" }, align 8
@even$.cb.depth = linkonce_odr hidden thread_local(initialexec) global i32 0, align 4
@even$.cb.live = linkonce_odr hidden global i32 0, align 4
@.str.10 = private unnamed_addr constant { i64, [79 x i8] } { i64 78, [79 x i8] c"C called the callback `even` on a thread other than the one that registered it\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [72 x i8] } { i64 71, [72 x i8] c"C called the callback `even` after the call that registered it returned\00" }, align 8
@nested$.cb.depth = linkonce_odr hidden thread_local(initialexec) global i32 0, align 4
@nested$.cb.live = linkonce_odr hidden global i32 0, align 4
@.str.12 = private unnamed_addr constant { i64, [81 x i8] } { i64 80, [81 x i8] c"C called the callback `nested` on a thread other than the one that registered it\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [74 x i8] } { i64 73, [74 x i8] c"C called the callback `nested` after the call that registered it returned\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"nested: \00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"box: \00" }, align 8
@readBox$.cb.depth = linkonce_odr hidden thread_local(initialexec) global i32 0, align 4
@readBox$.cb.live = linkonce_odr hidden global i32 0, align 4
@.str.16 = private unnamed_addr constant { i64, [82 x i8] } { i64 81, [82 x i8] c"C called the callback `readBox` on a thread other than the one that registered it\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [75 x i8] } { i64 74, [75 x i8] c"C called the callback `readBox` after the call that registered it returned\00" }, align 8

declare void @cb_each(i32, i8*)
declare i32 @cb_fold(i32, i8*)
declare double @cb_scale(double, i8*)
declare i32 @cb_count(i32, i8*)
declare i32 @cb_with_box(i8*)
declare void @cb_note(i32)
declare i32 @cb_noted()
declare void @cb_reset()
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #2
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #1
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #1

define linkonce_odr hidden void @visit$.cb.entry(i32 %p0) {
entry:
  %depth = load i32, i32* @visit$.cb.depth, align 4
  %inside = icmp ne i32 %depth, 0
  br i1 %inside, label %call, label %refuse
call:
  tail call void @visit$(i32 %p0)
  ret void
refuse:
  %live = load atomic i32, i32* @visit$.cb.live monotonic, align 4
  %elsewhere = icmp ne i32 %live, 0
  br i1 %elsewhere, label %thread, label %after
thread:
  call void @nish_panic(i8* bitcast ({ i64, [80 x i8] }* @.str.0 to i8*))
  unreachable
after:
  call void @nish_panic(i8* bitcast ({ i64, [73 x i8] }* @.str.1 to i8*))
  unreachable
}

define linkonce_odr hidden i32 @add$.cb.entry(i32 %p0, i32 %p1) {
entry:
  %depth = load i32, i32* @add$.cb.depth, align 4
  %inside = icmp ne i32 %depth, 0
  br i1 %inside, label %call, label %refuse
call:
  %r = tail call i32 @add$(i32 %p0, i32 %p1)
  ret i32 %r
refuse:
  %live = load atomic i32, i32* @add$.cb.live monotonic, align 4
  %elsewhere = icmp ne i32 %live, 0
  br i1 %elsewhere, label %thread, label %after
thread:
  call void @nish_panic(i8* bitcast ({ i64, [78 x i8] }* @.str.4 to i8*))
  unreachable
after:
  call void @nish_panic(i8* bitcast ({ i64, [71 x i8] }* @.str.5 to i8*))
  unreachable
}

define linkonce_odr hidden double @half$.cb.entry(double %p0) {
entry:
  %depth = load i32, i32* @half$.cb.depth, align 4
  %inside = icmp ne i32 %depth, 0
  br i1 %inside, label %call, label %refuse
call:
  %r = tail call double @half$(double %p0)
  ret double %r
refuse:
  %live = load atomic i32, i32* @half$.cb.live monotonic, align 4
  %elsewhere = icmp ne i32 %live, 0
  br i1 %elsewhere, label %thread, label %after
thread:
  call void @nish_panic(i8* bitcast ({ i64, [79 x i8] }* @.str.7 to i8*))
  unreachable
after:
  call void @nish_panic(i8* bitcast ({ i64, [72 x i8] }* @.str.8 to i8*))
  unreachable
}

define linkonce_odr hidden zeroext i1 @even$.cb.entry(i32 %p0) {
entry:
  %depth = load i32, i32* @even$.cb.depth, align 4
  %inside = icmp ne i32 %depth, 0
  br i1 %inside, label %call, label %refuse
call:
  %r = tail call i1 @even$(i32 %p0)
  ret i1 %r
refuse:
  %live = load atomic i32, i32* @even$.cb.live monotonic, align 4
  %elsewhere = icmp ne i32 %live, 0
  br i1 %elsewhere, label %thread, label %after
thread:
  call void @nish_panic(i8* bitcast ({ i64, [79 x i8] }* @.str.10 to i8*))
  unreachable
after:
  call void @nish_panic(i8* bitcast ({ i64, [72 x i8] }* @.str.11 to i8*))
  unreachable
}

define linkonce_odr hidden void @nested$.cb.entry(i32 %p0) {
entry:
  %depth = load i32, i32* @nested$.cb.depth, align 4
  %inside = icmp ne i32 %depth, 0
  br i1 %inside, label %call, label %refuse
call:
  tail call void @nested$(i32 %p0)
  ret void
refuse:
  %live = load atomic i32, i32* @nested$.cb.live monotonic, align 4
  %elsewhere = icmp ne i32 %live, 0
  br i1 %elsewhere, label %thread, label %after
thread:
  call void @nish_panic(i8* bitcast ({ i64, [81 x i8] }* @.str.12 to i8*))
  unreachable
after:
  call void @nish_panic(i8* bitcast ({ i64, [74 x i8] }* @.str.13 to i8*))
  unreachable
}

define linkonce_odr hidden i32 @readBox$.cb.entry(i8* %p0) {
entry:
  %depth = load i32, i32* @readBox$.cb.depth, align 4
  %inside = icmp ne i32 %depth, 0
  br i1 %inside, label %call, label %refuse
call:
  %r = tail call i32 @readBox$(i8* %p0)
  ret i32 %r
refuse:
  %live = load atomic i32, i32* @readBox$.cb.live monotonic, align 4
  %elsewhere = icmp ne i32 %live, 0
  br i1 %elsewhere, label %thread, label %after
thread:
  call void @nish_panic(i8* bitcast ({ i64, [82 x i8] }* @.str.16 to i8*))
  unreachable
after:
  call void @nish_panic(i8* bitcast ({ i64, [75 x i8] }* @.str.17 to i8*))
  unreachable
}

define hidden void @visit$(i32 noundef %i) #0 {
entry:
  call void @cb_note(i32 %i)
  ret void
}

define hidden noundef i32 @add$(i32 noundef %acc, i32 noundef %i) #0 {
entry:
  %0 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %i, i32 %i)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  %3 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %acc, i32 %1)
  %4 = extractvalue { i32, i1 } %3, 0
  %5 = extractvalue { i32, i1 } %3, 1
  br i1 %5, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  ret i32 %4

ovf.fail:
  %ovf.op = phi i32 [ 2, %entry ], [ 0, %ovf.ok ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define hidden noundef double @half$(double noundef %x) #1 {
entry:
  %0 = fdiv double %x, 0x4000000000000000
  ret double %0
}

define hidden noundef zeroext i1 @even$(i32 noundef %i) #1 {
entry:
  %0 = srem i32 %i, 2
  %1 = icmp eq i32 %0, 0
  ret i1 %1
}

define hidden void @nested$(i32 noundef %i) #0 {
entry:
  %0 = load i32, i32* @visit$.cb.depth, align 4
  %1 = add i32 %0, 1
  store i32 %1, i32* @visit$.cb.depth, align 4
  %2 = atomicrmw add i32* @visit$.cb.live, i32 1 monotonic
  call void @cb_each(i32 %i, i8* @visit$.cb.entry)
  %3 = load i32, i32* @visit$.cb.depth, align 4
  %4 = add i32 %3, -1
  store i32 %4, i32* @visit$.cb.depth, align 4
  %5 = atomicrmw add i32* @visit$.cb.live, i32 -1 monotonic
  ret void
}

define hidden noundef i32 @readBox$(i8* noundef align 8 nocapture %box) #1 {
entry:
  %0 = icmp eq i8* %box, null
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %1 = phi i32 [ -1, %cond.true ], [ 1, %cond.false ]
  ret i32 %1
}

define noundef i32 @run() #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = load i32, i32* @visit$.cb.depth, align 4
  %1 = add i32 %0, 1
  store i32 %1, i32* @visit$.cb.depth, align 4
  %2 = atomicrmw add i32* @visit$.cb.live, i32 1 monotonic
  call void @cb_each(i32 4, i8* @visit$.cb.entry)
  %3 = load i32, i32* @visit$.cb.depth, align 4
  %4 = add i32 %3, -1
  store i32 %4, i32* @visit$.cb.depth, align 4
  %5 = atomicrmw add i32* @visit$.cb.live, i32 -1 monotonic
  %6 = call i32 @cb_noted()
  %7 = call i8* @nish_str_from_i32(i32 %6)
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.2 to i8*), i8* %7)
  call void @nish_print(i8* %8)
  %9 = load i32, i32* @add$.cb.depth, align 4
  %10 = add i32 %9, 1
  store i32 %10, i32* @add$.cb.depth, align 4
  %11 = atomicrmw add i32* @add$.cb.live, i32 1 monotonic
  %12 = call i32 @cb_fold(i32 4, i8* @add$.cb.entry)
  %13 = load i32, i32* @add$.cb.depth, align 4
  %14 = add i32 %13, -1
  store i32 %14, i32* @add$.cb.depth, align 4
  %15 = atomicrmw add i32* @add$.cb.live, i32 -1 monotonic
  %16 = call i8* @nish_str_from_i32(i32 %12)
  %17 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.3 to i8*), i8* %16)
  call void @nish_print(i8* %17)
  %18 = load i32, i32* @half$.cb.depth, align 4
  %19 = add i32 %18, 1
  store i32 %19, i32* @half$.cb.depth, align 4
  %20 = atomicrmw add i32* @half$.cb.live, i32 1 monotonic
  %21 = call double @cb_scale(double 0x4022000000000000, i8* @half$.cb.entry)
  %22 = load i32, i32* @half$.cb.depth, align 4
  %23 = add i32 %22, -1
  store i32 %23, i32* @half$.cb.depth, align 4
  %24 = atomicrmw add i32* @half$.cb.live, i32 -1 monotonic
  %25 = call i8* @nish_str_from_f64(double %21)
  %26 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.6 to i8*), i8* %25)
  call void @nish_print(i8* %26)
  %27 = load i32, i32* @even$.cb.depth, align 4
  %28 = add i32 %27, 1
  store i32 %28, i32* @even$.cb.depth, align 4
  %29 = atomicrmw add i32* @even$.cb.live, i32 1 monotonic
  %30 = call i32 @cb_count(i32 10, i8* @even$.cb.entry)
  %31 = load i32, i32* @even$.cb.depth, align 4
  %32 = add i32 %31, -1
  store i32 %32, i32* @even$.cb.depth, align 4
  %33 = atomicrmw add i32* @even$.cb.live, i32 -1 monotonic
  %34 = call i8* @nish_str_from_i32(i32 %30)
  %35 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.9 to i8*), i8* %34)
  call void @nish_print(i8* %35)
  call void @cb_reset()
  %36 = load i32, i32* @nested$.cb.depth, align 4
  %37 = add i32 %36, 1
  store i32 %37, i32* @nested$.cb.depth, align 4
  %38 = atomicrmw add i32* @nested$.cb.live, i32 1 monotonic
  call void @cb_each(i32 4, i8* @nested$.cb.entry)
  %39 = load i32, i32* @nested$.cb.depth, align 4
  %40 = add i32 %39, -1
  store i32 %40, i32* @nested$.cb.depth, align 4
  %41 = atomicrmw add i32* @nested$.cb.live, i32 -1 monotonic
  %42 = call i32 @cb_noted()
  %43 = call i8* @nish_str_from_i32(i32 %42)
  %44 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.14 to i8*), i8* %43)
  call void @nish_print(i8* %44)
  %45 = load i32, i32* @readBox$.cb.depth, align 4
  %46 = add i32 %45, 1
  store i32 %46, i32* @readBox$.cb.depth, align 4
  %47 = atomicrmw add i32* @readBox$.cb.live, i32 1 monotonic
  %48 = call i32 @cb_with_box(i8* @readBox$.cb.entry)
  %49 = load i32, i32* @readBox$.cb.depth, align 4
  %50 = add i32 %49, -1
  store i32 %50, i32* @readBox$.cb.depth, align 4
  %51 = atomicrmw add i32* @readBox$.cb.live, i32 -1 monotonic
  %52 = call i8* @nish_str_from_i32(i32 %48)
  %53 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.15 to i8*), i8* %52)
  call void @nish_print(i8* %53)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
