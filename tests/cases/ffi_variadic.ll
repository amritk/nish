@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"iiiii\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"ludsp\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [81 x i8] } { i64 80, [81 x i8] c"`show`: argument 5 holds a NUL byte, which C would read as the end of the string\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"didididididididididi\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"read \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"h\C3\A9llo\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"total \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"wrote \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"%s is %d of %5.1f%% (%u, %lld, %x)\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"it\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"nothing to read\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"%*d|%-*.*f|%c\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"scanned \00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"x=91\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"x=%d\00" }, align 8

declare i32 @show(i8*, ...)
declare i32 @total(i32, ...)
declare i32 @logged(i32, i8*, ...)
declare i32 @sscanf(i8*, i8*, ...)
declare i8* @cell()
declare i32 @cell_value()
declare i8* @strchr(i8*, i32)
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #2

define private i1 @nish.ffi.nul(i8* %p, i64 %n) {
entry:
  %k = sub i64 %n, 16
  %mid = icmp ult i64 %k, 17
  br i1 %mid, label %vec, label %rest

vec:
  %ap = bitcast i8* %p to <16 x i8>*
  %a = load <16 x i8>, <16 x i8>* %ap, align 1
  %zp = getelementptr inbounds i8, i8* %p, i64 %k
  %zq = bitcast i8* %zp to <16 x i8>*
  %z = load <16 x i8>, <16 x i8>* %zq, align 1
  %am = icmp eq <16 x i8> %a, zeroinitializer
  %zm = icmp eq <16 x i8> %z, zeroinitializer
  %m = or <16 x i1> %am, %zm
  %x = sext <16 x i1> %m to <16 x i8>
  %q = bitcast <16 x i8> %x to i128
  %hit = icmp ne i128 %q, 0
  ret i1 %hit

rest:
  %tiny = icmp ult i64 %n, 16
  br i1 %tiny, label %small, label %libc

libc:
  %nul = call i8* @strchr(i8* %p, i32 0)
  %end = getelementptr inbounds i8, i8* %p, i64 %n
  %early = icmp ne i8* %nul, %end
  ret i1 %early

small:
  %e = icmp ult i64 %n, 8
  br i1 %e, label %byte, label %two

two:
  %last = sub i64 %n, 8
  %aq = bitcast i8* %p to i64*
  %wa = load i64, i64* %aq, align 1
  %aless = sub i64 %wa, 72340172838076673
  %aflip = xor i64 %wa, -1
  %aboth = and i64 %aless, %aflip
  %wzp = getelementptr inbounds i8, i8* %p, i64 %last
  %wzq = bitcast i8* %wzp to i64*
  %wz = load i64, i64* %wzq, align 1
  %zless = sub i64 %wz, 72340172838076673
  %zflip = xor i64 %wz, -1
  %zboth = and i64 %zless, %zflip
  %o = or i64 %aboth, %zboth
  %az = and i64 %o, -9187201950435737472
  %twohit = icmp ne i64 %az, 0
  ret i1 %twohit

byte:
  %j = phi i64 [ 0, %small ], [ %jnext, %bytenext ]
  %bmore = icmp ult i64 %j, %n
  br i1 %bmore, label %byteload, label %clean

byteload:
  %byp = getelementptr inbounds i8, i8* %p, i64 %j
  %byv = load i8, i8* %byp, align 1
  %jnext = add i64 %j, 1
  %bzero = icmp eq i8 %byv, 0
  br i1 %bzero, label %found, label %bytenext

bytenext:
  br label %byte

found:
  ret i1 true

clean:
  ret i1 false
}

define internal noundef i32 @promoted(i8 noundef %a, i8 noundef %b, i16 noundef %c, i16 noundef %d, i1 noundef zeroext %e) #0 {
entry:
  %0 = getelementptr inbounds i8, i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i64 8
  %1 = sext i8 %a to i32
  %2 = zext i8 %b to i32
  %3 = sext i16 %c to i32
  %4 = zext i16 %d to i32
  %5 = zext i1 %e to i32
  %6 = call i32 (i8*, ...) @show(i8* %0, i32 %1, i32 %2, i32 %3, i32 %4, i32 %5)
  ret i32 %6
}

define internal noundef i32 @wide(i64 noundef %a, i32 noundef %b, double noundef %c, i8* noundef nonnull noalias readonly align 8 %name) #0 {
entry:
  %0 = getelementptr inbounds i8, i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*), i64 8
  %1 = getelementptr inbounds i8, i8* %name, i64 8
  %2 = bitcast i8* %name to i64*
  %3 = load i64, i64* %2, align 8
  %4 = call i1 @nish.ffi.nul(i8* %1, i64 %3)
  br i1 %4, label %ffi.nul, label %ffi.ok

ffi.nul:
  call void @nish_panic(i8* bitcast ({ i64, [81 x i8] }* @.str.2 to i8*))
  unreachable

ffi.ok:
  %5 = getelementptr inbounds i8, i8* %name, i64 8
  %6 = call i8* @cell()
  %7 = call i32 (i8*, ...) @show(i8* %0, i64 %a, i32 %b, double %c, i8* %5, i8* %6)
  ret i32 %7
}

define internal noundef i32 @many(double noundef %x) #0 {
entry:
  %0 = getelementptr inbounds i8, i8* bitcast ({ i64, [21 x i8] }* @.str.3 to i8*), i64 8
  %1 = call i32 (i8*, ...) @show(i8* %0, double %x, i32 1, double %x, i32 2, double %x, i32 3, double %x, i32 4, double %x, i32 5, double %x, i32 6, double %x, i32 7, double %x, i32 8, double %x, i32 9, double %x, i32 10)
  ret i32 %1
}

define noundef i32 @run() #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @promoted(i8 -5, i8 250, i16 -30000, i16 65000, i1 true)
  %1 = call i8* @nish_str_from_i32(i32 %0)
  %2 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*), i8* %1)
  call void @nish_print(i8* %2)
  %3 = call i32 @wide(i64 -5000000000, i32 4000000000, double 0x4004000000000000, i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*))
  %4 = call i8* @nish_str_from_i32(i32 %3)
  %5 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*), i8* %4)
  call void @nish_print(i8* %5)
  %6 = call i32 @many(double 0x3FC0000000000000)
  %7 = call i8* @nish_str_from_i32(i32 %6)
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*), i8* %7)
  call void @nish_print(i8* %8)
  %9 = call i32 (i32, ...) @total(i32 0)
  %10 = call i8* @nish_str_from_i32(i32 %9)
  %11 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.6 to i8*), i8* %10)
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %13 = call i32 (i32, ...) @total(i32 3, i32 1, i32 -2, i32 40)
  %14 = call i8* @nish_str_from_i32(i32 %13)
  %15 = call i8* @nish_str_concat(i8* %12, i8* %14)
  call void @nish_print(i8* %15)
  %16 = getelementptr inbounds i8, i8* bitcast ({ i64, [35 x i8] }* @.str.9 to i8*), i64 8
  %17 = getelementptr inbounds i8, i8* bitcast ({ i64, [3 x i8] }* @.str.10 to i8*), i64 8
  %18 = call i32 (i32, i8*, ...) @logged(i32 2, i8* %16, i8* %17, i32 3, double 0x4058E00000000000, i32 7, i64 1234567890123, i32 255)
  %19 = call i8* @nish_str_from_i32(i32 %18)
  %20 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.8 to i8*), i8* %19)
  call void @nish_print(i8* %20)
  %21 = getelementptr inbounds i8, i8* bitcast ({ i64, [16 x i8] }* @.str.11 to i8*), i64 8
  %22 = call i32 (i32, i8*, ...) @logged(i32 1, i8* %21)
  %23 = call i8* @nish_str_from_i32(i32 %22)
  %24 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.8 to i8*), i8* %23)
  call void @nish_print(i8* %24)
  %25 = getelementptr inbounds i8, i8* bitcast ({ i64, [14 x i8] }* @.str.12 to i8*), i64 8
  %26 = call i32 (i32, i8*, ...) @logged(i32 1, i8* %25, i32 6, i32 42, i32 8, i32 2, double 0x400921F9F01B866E, i32 65)
  %27 = call i8* @nish_str_from_i32(i32 %26)
  %28 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.8 to i8*), i8* %27)
  call void @nish_print(i8* %28)
  %29 = getelementptr inbounds i8, i8* bitcast ({ i64, [5 x i8] }* @.str.14 to i8*), i64 8
  %30 = getelementptr inbounds i8, i8* bitcast ({ i64, [5 x i8] }* @.str.15 to i8*), i64 8
  %31 = call i8* @cell()
  %32 = call i32 (i8*, i8*, ...) @sscanf(i8* %29, i8* %30, i8* %31)
  %33 = call i8* @nish_str_from_i32(i32 %32)
  %34 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.13 to i8*), i8* %33)
  %35 = call i8* @nish_str_concat(i8* %34, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %36 = call i32 @cell_value()
  %37 = call i8* @nish_str_from_i32(i32 %36)
  %38 = call i8* @nish_str_concat(i8* %35, i8* %37)
  call void @nish_print(i8* %38)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind noreturn cold "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
