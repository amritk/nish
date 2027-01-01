@halve$.cb.depth = linkonce_odr hidden thread_local(initialexec) global i32 0, align 4
@halve$.cb.live = linkonce_odr hidden global i32 0, align 4
@.str.0 = private unnamed_addr constant { i64, [80 x i8] } { i64 79, [80 x i8] c"C called the callback `halve` on a thread other than the one that registered it\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [73 x i8] } { i64 72, [73 x i8] c"C called the callback `halve` after the call that registered it returned\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@add$.cb.depth = linkonce_odr hidden thread_local(initialexec) global i32 0, align 4
@add$.cb.live = linkonce_odr hidden global i32 0, align 4
@.str.3 = private unnamed_addr constant { i64, [78 x i8] } { i64 77, [78 x i8] c"C called the callback `add` on a thread other than the one that registered it\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [71 x i8] } { i64 70, [71 x i8] c"C called the callback `add` after the call that registered it returned\00" }, align 8

declare i32 @sb_bytes(i8*)
declare i32 @sb_shorts(i8*)
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i16, i1 } @llvm.sadd.with.overflow.i16(i16, i16) #0

define linkonce_odr hidden signext i8 @halve$.cb.entry(i8 signext %p0) {
entry:
  %depth = load i32, i32* @halve$.cb.depth, align 4
  %inside = icmp ne i32 %depth, 0
  br i1 %inside, label %call, label %refuse
call:
  %r = tail call i8 @halve$(i8 %p0)
  ret i8 %r
refuse:
  %live = load atomic i32, i32* @halve$.cb.live monotonic, align 4
  %elsewhere = icmp ne i32 %live, 0
  br i1 %elsewhere, label %thread, label %after
thread:
  call void @nish_panic(i8* bitcast ({ i64, [80 x i8] }* @.str.0 to i8*))
  unreachable
after:
  call void @nish_panic(i8* bitcast ({ i64, [73 x i8] }* @.str.1 to i8*))
  unreachable
}

define linkonce_odr hidden signext i16 @add$.cb.entry(i16 signext %p0, i8 signext %p1) {
entry:
  %depth = load i32, i32* @add$.cb.depth, align 4
  %inside = icmp ne i32 %depth, 0
  br i1 %inside, label %call, label %refuse
call:
  %r = tail call i16 @add$(i16 %p0, i8 %p1)
  ret i16 %r
refuse:
  %live = load atomic i32, i32* @add$.cb.live monotonic, align 4
  %elsewhere = icmp ne i32 %live, 0
  br i1 %elsewhere, label %thread, label %after
thread:
  call void @nish_panic(i8* bitcast ({ i64, [78 x i8] }* @.str.3 to i8*))
  unreachable
after:
  call void @nish_panic(i8* bitcast ({ i64, [71 x i8] }* @.str.4 to i8*))
  unreachable
}

define hidden noundef signext i8 @halve$(i8 noundef %x) #0 {
entry:
  %0 = sdiv i8 %x, 2
  ret i8 %0
}

define hidden noundef signext i16 @add$(i16 noundef %x, i8 noundef %y) #1 {
entry:
  %0 = sext i8 %y to i16
  %1 = call { i16, i1 } @llvm.sadd.with.overflow.i16(i16 %x, i16 %0)
  %2 = extractvalue { i16, i1 } %1, 0
  %3 = extractvalue { i16, i1 } %1, 1
  br i1 %3, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i16 %2

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @run() #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = load i32, i32* @halve$.cb.depth, align 4
  %1 = add i32 %0, 1
  store i32 %1, i32* @halve$.cb.depth, align 4
  %2 = atomicrmw add i32* @halve$.cb.live, i32 1 monotonic
  %3 = call i32 @sb_bytes(i8* @halve$.cb.entry)
  %4 = load i32, i32* @halve$.cb.depth, align 4
  %5 = add i32 %4, -1
  store i32 %5, i32* @halve$.cb.depth, align 4
  %6 = atomicrmw add i32* @halve$.cb.live, i32 -1 monotonic
  %7 = call i8* @nish_str_from_i32(i32 %3)
  %8 = call i8* @nish_str_concat(i8* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %9 = load i32, i32* @add$.cb.depth, align 4
  %10 = add i32 %9, 1
  store i32 %10, i32* @add$.cb.depth, align 4
  %11 = atomicrmw add i32* @add$.cb.live, i32 1 monotonic
  %12 = call i32 @sb_shorts(i8* @add$.cb.entry)
  %13 = load i32, i32* @add$.cb.depth, align 4
  %14 = add i32 %13, -1
  store i32 %14, i32* @add$.cb.depth, align 4
  %15 = atomicrmw add i32* @add$.cb.live, i32 -1 monotonic
  %16 = call i8* @nish_str_from_i32(i32 %12)
  %17 = call i8* @nish_str_concat(i8* %8, i8* %16)
  call void @nish_print(i8* %17)
  call void @nish_arena_release(i64 %arena.mark)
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
