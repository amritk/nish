@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"iiiii\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"ddddd\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"i\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"%d\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"%u %x %u\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"%hd %hhd %hu %hhx\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"%+d|% d|%#x|%05d|%-5d|%'d|%i\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"%X|%o|%llu\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"%F|%e|%E|%g|%G|%a|%A\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"%s %f %c %%\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"text\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"%d %s\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"in parentheses\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"%0*d|%0#10x|%0-5d|%0+d|%0 d|%-0*d|%00005d|%0*.*f\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"read \00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"filled \00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"x=91\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"x=%d\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare i32 @show(i8*, ...)
declare i32 @logged(i32, i8*, ...)
declare i32 @filled(i8*, i8*, ...)
declare i8* @cell()
declare i32 @cell_value()
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare extern_weak void @nish_panic_overflow(i32 noundef) #2
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #3

define internal noundef i32 @literals(i1 noundef zeroext %yes, double noundef %x) #0 {
entry:
  %whole.addr = alloca i32, align 4
  %split.addr = alloca i32, align 4
  %0 = getelementptr inbounds i8, i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i64 8
  br i1 %yes, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %1 = phi i32 [ 1, %cond.true ], [ 2, %cond.false ]
  %2 = xor i32 4, -1
  %3 = call i32 (i8*, ...) @show(i8* %0, i32 1, i32 30, i32 -1, i32 %1, i32 %2)
  store i32 %3, i32* %whole.addr, align 4
  %4 = getelementptr inbounds i8, i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*), i64 8
  %5 = fmul double 0x4018000000000000, 0x401C000000000000
  %6 = fadd double 0x3FF0000000000000, %x
  br i1 %yes, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %7 = phi double [ 0x3FF8000000000000, %cond.true.1 ], [ 0x4000000000000000, %cond.false.1 ]
  %8 = call i32 (i8*, ...) @show(i8* %4, double 0x3FF8000000000000, double 0x408F400000000000, double %5, double %6, double %7)
  store i32 %8, i32* %split.addr, align 4
  %9 = load i32, i32* %whole.addr, align 4
  %10 = load i32, i32* %split.addr, align 4
  %11 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %9, i32 %10)
  %12 = extractvalue { i32, i1 } %11, 0
  %13 = extractvalue { i32, i1 } %11, 1
  br i1 %13, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %12

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @narrow(i32 noundef %percent, i8 noundef %a, i16 noundef %b, i1 noundef zeroext %yes) #0 {
entry:
  %0 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*), i64 8
  %1 = call i32 (i8*, ...) @show(i8* %0, i32 %percent)
  %2 = getelementptr inbounds i8, i8* bitcast ({ i64, [3 x i8] }* @.str.3 to i8*), i64 8
  %3 = call i32 (i32, i8*, ...) @logged(i32 1, i8* %2, i32 %percent)
  %4 = getelementptr inbounds i8, i8* bitcast ({ i64, [9 x i8] }* @.str.4 to i8*), i64 8
  %5 = zext i8 %a to i32
  %6 = zext i16 %b to i32
  %7 = zext i1 %yes to i32
  %8 = call i32 (i32, i8*, ...) @logged(i32 2, i8* %4, i32 %5, i32 %6, i32 %7)
  %9 = getelementptr inbounds i8, i8* bitcast ({ i64, [18 x i8] }* @.str.5 to i8*), i64 8
  %10 = call i32 (i32, i8*, ...) @logged(i32 3, i8* %9, i32 7, i32 8, i32 9, i32 10)
  ret void
}

define internal void @letters(i32 noundef %n, double noundef %x) #0 {
entry:
  %0 = getelementptr inbounds i8, i8* bitcast ({ i64, [29 x i8] }* @.str.6 to i8*), i64 8
  %1 = call i32 (i32, i8*, ...) @logged(i32 4, i8* %0, i32 1, i32 2, i32 255, i32 42, i32 3, i32 5, i32 4)
  %2 = getelementptr inbounds i8, i8* bitcast ({ i64, [11 x i8] }* @.str.7 to i8*), i64 8
  %3 = call i32 (i32, i8*, ...) @logged(i32 5, i8* %2, i32 %n, i32 %n, i64 18)
  %4 = getelementptr inbounds i8, i8* bitcast ({ i64, [21 x i8] }* @.str.8 to i8*), i64 8
  %5 = call i32 (i32, i8*, ...) @logged(i32 6, i8* %4, double %x, double %x, double %x, double %x, double %x, double %x, double %x)
  %6 = getelementptr inbounds i8, i8* bitcast ({ i64, [12 x i8] }* @.str.9 to i8*), i64 8
  %7 = getelementptr inbounds i8, i8* bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), i64 8
  %8 = call i32 (i32, i8*, ...) @logged(i32 7, i8* %6, i8* %7, double 0x4000000000000000, i32 65)
  %9 = getelementptr inbounds i8, i8* bitcast ({ i64, [6 x i8] }* @.str.11 to i8*), i64 8
  %10 = getelementptr inbounds i8, i8* bitcast ({ i64, [15 x i8] }* @.str.12 to i8*), i64 8
  %11 = call i32 (i32, i8*, ...) @logged(i32 8, i8* %9, i32 1, i8* %10)
  %12 = getelementptr inbounds i8, i8* bitcast ({ i64, [49 x i8] }* @.str.13 to i8*), i64 8
  %13 = call i32 (i32, i8*, ...) @logged(i32 9, i8* %12, i32 5, i32 42, i32 255, i32 3, i32 4, i32 5, i32 4, i32 6, i32 7, i32 8, i32 2, double %x)
  ret void
}

define noundef i32 @run() #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @literals(i1 true, double 0x3FE0000000000000)
  %1 = call i8* @nish_str_from_i32(i32 %0)
  %2 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.14 to i8*), i8* %1)
  call void @nish_print(i8* %2)
  call void @narrow(i32 40, i8 250, i16 65000, i1 true)
  call void @letters(i32 3000000000, double 0x3FE0000000000000)
  %3 = getelementptr inbounds i8, i8* bitcast ({ i64, [5 x i8] }* @.str.16 to i8*), i64 8
  %4 = getelementptr inbounds i8, i8* bitcast ({ i64, [5 x i8] }* @.str.17 to i8*), i64 8
  %5 = call i8* @cell()
  %6 = call i32 (i8*, i8*, ...) @filled(i8* %3, i8* %4, i8* %5)
  %7 = call i8* @nish_str_from_i32(i32 %6)
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.15 to i8*), i8* %7)
  %9 = call i8* @nish_str_concat(i8* %8, i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*))
  %10 = call i32 @cell_value()
  %11 = call i8* @nish_str_from_i32(i32 %10)
  %12 = call i8* @nish_str_concat(i8* %9, i8* %11)
  call void @nish_print(i8* %12)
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
