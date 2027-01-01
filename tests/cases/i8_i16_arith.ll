@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare void @nish_panic_div(i1 noundef zeroext) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare i8 @llvm.abs.i8(i8, i1) #1
declare i8 @llvm.smin.i8(i8, i8) #1
declare i16 @llvm.fptosi.sat.i16.f64(double) #1
declare { i8, i1 } @llvm.sadd.with.overflow.i8(i8, i8) #1
declare { i8, i1 } @llvm.ssub.with.overflow.i8(i8, i8) #1
declare { i16, i1 } @llvm.smul.with.overflow.i16(i16, i16) #1

define noundef signext i8 @add(i8 noundef %a, i8 noundef %b) #0 {
entry:
  %0 = call { i8, i1 } @llvm.sadd.with.overflow.i8(i8 %a, i8 %b)
  %1 = extractvalue { i8, i1 } %0, 0
  %2 = extractvalue { i8, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i8 %1

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef signext i16 @mul(i16 noundef %a, i16 noundef %b) #0 {
entry:
  %0 = call { i16, i1 } @llvm.smul.with.overflow.i16(i16 %a, i16 %b)
  %1 = extractvalue { i16, i1 } %0, 0
  %2 = extractvalue { i16, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i16 %1

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define noundef signext i8 @quotient(i8 noundef %a, i8 noundef %b) #0 {
entry:
  %0 = icmp eq i8 %b, 0
  %1 = icmp eq i8 %a, -128
  %2 = icmp eq i8 %b, -1
  %3 = and i1 %1, %2
  %4 = or i1 %0, %3
  br i1 %4, label %div.fail, label %div.ok

div.fail:
  call void @nish_panic_div(i1 zeroext %0)
  unreachable

div.ok:
  %5 = sdiv i8 %a, %b
  ret i8 %5
}

define noundef signext i16 @shiftRight(i16 noundef %a, i16 noundef %n) #1 {
entry:
  %0 = and i16 %n, 15
  %1 = ashr i16 %a, %0
  ret i16 %1
}

define noundef zeroext i1 @below(i8 noundef %a, i8 noundef %b) #1 {
entry:
  %0 = icmp slt i8 %a, %b
  ret i1 %0
}

define noundef i32 @widen(i8 noundef %a) #1 {
entry:
  %0 = sext i8 %a to i32
  ret i32 %0
}

define noundef signext i8 @narrow(i32 noundef %a) #1 {
entry:
  %0 = trunc i32 %a to i8
  ret i8 %0
}

define noundef signext i16 @saturate(double noundef %a) #1 {
entry:
  %0 = call i16 @llvm.fptosi.sat.i16.f64(double %a)
  ret i16 %0
}

define void @nish_main() #0 {
entry:
  %i.addr = alloca i8, align 1
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8 @add(i8 100, i8 27)
  %1 = sext i8 %0 to i32
  %2 = call i8* @nish_str_from_i32(i32 %1)
  call void @nish_print(i8* %2)
  %3 = call i8 @add(i8 -100, i8 -28)
  %4 = sext i8 %3 to i32
  %5 = call i8* @nish_str_from_i32(i32 %4)
  call void @nish_print(i8* %5)
  %6 = call i16 @mul(i16 -181, i16 181)
  %7 = sext i16 %6 to i32
  %8 = call i8* @nish_str_from_i32(i32 %7)
  call void @nish_print(i8* %8)
  %9 = call i8 @quotient(i8 -128, i8 3)
  %10 = sext i8 %9 to i32
  %11 = call i8* @nish_str_from_i32(i32 %10)
  call void @nish_print(i8* %11)
  %12 = call i16 @shiftRight(i16 -32768, i16 3)
  %13 = sext i16 %12 to i32
  %14 = call i8* @nish_str_from_i32(i32 %13)
  call void @nish_print(i8* %14)
  %15 = call i1 @below(i8 -1, i8 1)
  %16 = select i1 %15, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %16)
  %17 = call i32 @widen(i8 -128)
  %18 = call i8* @nish_str_from_i32(i32 %17)
  call void @nish_print(i8* %18)
  %19 = call i8 @narrow(i32 200)
  %20 = sext i8 %19 to i32
  %21 = call i8* @nish_str_from_i32(i32 %20)
  call void @nish_print(i8* %21)
  %22 = call i16 @saturate(double 0x412E848000000000)
  %23 = sext i16 %22 to i32
  %24 = call i8* @nish_str_from_i32(i32 %23)
  call void @nish_print(i8* %24)
  %25 = fneg double 0x412E848000000000
  %26 = call i16 @saturate(double %25)
  %27 = sext i16 %26 to i32
  %28 = call i8* @nish_str_from_i32(i32 %27)
  call void @nish_print(i8* %28)
  store i8 126, i8* %i.addr, align 1
  %29 = load i8, i8* %i.addr, align 1
  %30 = call { i8, i1 } @llvm.sadd.with.overflow.i8(i8 %29, i8 1)
  %31 = extractvalue { i8, i1 } %30, 0
  %32 = extractvalue { i8, i1 } %30, 1
  br i1 %32, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i8 %31, i8* %i.addr, align 1
  %33 = load i8, i8* %i.addr, align 1
  %34 = sext i8 %33 to i32
  %35 = call i8* @nish_str_from_i32(i32 %34)
  call void @nish_print(i8* %35)
  %36 = load i8, i8* %i.addr, align 1
  %37 = call { i8, i1 } @llvm.ssub.with.overflow.i8(i8 0, i8 %36)
  %38 = extractvalue { i8, i1 } %37, 0
  %39 = extractvalue { i8, i1 } %37, 1
  br i1 %39, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %40 = sext i8 %38 to i32
  %41 = call i8* @nish_str_from_i32(i32 %40)
  call void @nish_print(i8* %41)
  %42 = load i8, i8* %i.addr, align 1
  %43 = xor i8 %42, -1
  %44 = sext i8 %43 to i32
  %45 = call i8* @nish_str_from_i32(i32 %44)
  %46 = call i8* @nish_str_concat(i8* %45, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %47 = load i8, i8* %i.addr, align 1
  %48 = xor i8 %47, -1
  %49 = sext i8 %48 to i32
  %50 = call i8* @nish_str_from_i32(i32 %49)
  %51 = call i8* @nish_str_concat(i8* %46, i8* %50)
  %52 = call i8* @nish_str_concat(i8* %51, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %53 = load i8, i8* %i.addr, align 1
  %54 = and i8 %53, 15
  %55 = sext i8 %54 to i32
  %56 = call i8* @nish_str_from_i32(i32 %55)
  %57 = call i8* @nish_str_concat(i8* %52, i8* %56)
  %58 = call i8* @nish_str_concat(i8* %57, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %59 = load i8, i8* %i.addr, align 1
  %60 = call i8 @llvm.smin.i8(i8 %59, i8 -3)
  %61 = sext i8 %60 to i32
  %62 = call i8* @nish_str_from_i32(i32 %61)
  %63 = call i8* @nish_str_concat(i8* %58, i8* %62)
  %64 = call i8* @nish_str_concat(i8* %63, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %65 = call i8 @add(i8 -100, i8 1)
  %66 = call i8 @llvm.abs.i8(i8 %65, i1 false)
  %67 = sext i8 %66 to i32
  %68 = call i8* @nish_str_from_i32(i32 %67)
  %69 = call i8* @nish_str_concat(i8* %64, i8* %68)
  call void @nish_print(i8* %69)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

ovf.fail:
  %ovf.op = phi i32 [ 0, %entry ], [ 3, %ovf.ok ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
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
