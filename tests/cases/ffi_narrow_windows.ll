target datalayout = "e-m:w-p270:32:32-p271:32:32-p272:64:64-i64:64-i128:128-f80:128-n8:16:32:64-S128"
target triple = "x86_64-w64-windows-gnu"

@first$.cb.depth = linkonce_odr hidden thread_local(initialexec) global i32 0, align 4
@first$.cb.live = linkonce_odr hidden global i32 0, align 4
@.str.0 = private unnamed_addr constant { i64, [80 x i8] } { i64 79, [80 x i8] c"C called the callback `first` on a thread other than the one that registered it\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [73 x i8] } { i64 72, [73 x i8] c"C called the callback `first` after the call that registered it returned\00" }, align 8

declare i8 @byte_of(i32)
declare i16 @short_of(i32)
declare i8 @ubyte_of(i32)
declare i16 @ushort_of(i32)
declare i1 @flag_of(i32)
declare i32 @each_narrow(i8*)
declare void @take_narrow(i8 signext, i16 signext, i8 zeroext, i16 zeroext, i1 zeroext)
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #1

define linkonce_odr hidden signext i8 @first$.cb.entry(i8 %p0, i16 %p1, i8 %p2, i16 %p3, i1 %p4) {
entry:
  %depth = load i32, i32* @first$.cb.depth, align 4
  %inside = icmp ne i32 %depth, 0
  br i1 %inside, label %call, label %refuse
call:
  %r = tail call i8 @first$(i8 %p0, i16 %p1, i8 %p2, i16 %p3, i1 %p4)
  ret i8 %r
refuse:
  %live = load atomic i32, i32* @first$.cb.live monotonic, align 4
  %elsewhere = icmp ne i32 %live, 0
  br i1 %elsewhere, label %thread, label %after
thread:
  call void @nish_panic(i8* bitcast ({ i64, [80 x i8] }* @.str.0 to i8*))
  unreachable
after:
  call void @nish_panic(i8* bitcast ({ i64, [73 x i8] }* @.str.1 to i8*))
  unreachable
}

define hidden noundef signext i8 @first$(i8 noundef %a, i16 noundef %b, i8 noundef %c, i16 noundef %d, i1 noundef zeroext %e) #0 {
entry:
  call void @take_narrow(i8 signext %a, i16 signext %b, i8 zeroext %c, i16 zeroext %d, i1 zeroext %e)
  ret i8 %a
}

define noundef i32 @signed(i32 noundef %x) #0 {
entry:
  %0 = call i8 @byte_of(i32 %x)
  %1 = sext i8 %0 to i32
  %2 = call i16 @short_of(i32 %x)
  %3 = sext i16 %2 to i32
  %4 = xor i32 %1, %3
  ret i32 %4
}

define noundef i32 @unsigned(i32 noundef %x) #0 {
entry:
  %0 = call i8 @ubyte_of(i32 %x)
  %1 = zext i8 %0 to i32
  %2 = call i16 @ushort_of(i32 %x)
  %3 = zext i16 %2 to i32
  %4 = xor i32 %1, %3
  %5 = call i1 @flag_of(i32 %x)
  br i1 %5, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %6 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  %7 = xor i32 %4, %6
  ret i32 %7
}

define noundef i32 @run() #0 {
entry:
  %0 = load i32, i32* @first$.cb.depth, align 4
  %1 = add i32 %0, 1
  store i32 %1, i32* @first$.cb.depth, align 4
  %2 = atomicrmw add i32* @first$.cb.live, i32 1 monotonic
  %3 = call i32 @each_narrow(i8* @first$.cb.entry)
  %4 = load i32, i32* @first$.cb.depth, align 4
  %5 = add i32 %4, -1
  store i32 %5, i32* @first$.cb.depth, align 4
  %6 = atomicrmw add i32* @first$.cb.live, i32 -1 monotonic
  ret i32 %3
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind noreturn cold "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
