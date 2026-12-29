%struct.OutI16 = type { i16 }
%struct.Pair = type { i8, i16 }

declare i32 @widen_i8(i8 signext)
declare i32 @widen_i16(i16 signext)
declare signext i8 @negate_i8(i8 signext)
declare signext i16 @halve_i16(i16 signext)
declare void @store_i16(%struct.OutI16*, i16 signext)
declare i32 @pair_sum(%struct.Pair*)
declare zeroext i1 @is_negative(i16 signext)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare extern_weak void @nish_panic_overflow(i32 noundef) #1
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #2
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #2

define noundef i32 @run(i32 noundef %n) #0 {
entry:
  %small.addr = alloca i8, align 1
  %wide.addr = alloca i16, align 2
  %out.addr = alloca %struct.OutI16*, align 8
  %OutI16.obj = alloca %struct.OutI16, align 8
  %p.addr = alloca %struct.Pair*, align 8
  %Pair.obj = alloca %struct.Pair, align 8
  %0 = trunc i32 %n to i8
  store i8 %0, i8* %small.addr, align 1
  %1 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %n, i32 100)
  %2 = extractvalue { i32, i1 } %1, 0
  %3 = extractvalue { i32, i1 } %1, 1
  br i1 %3, label %ovf.fail, label %ovf.ok

ovf.ok:
  %4 = trunc i32 %2 to i16
  store i16 %4, i16* %wide.addr, align 2
  %5 = bitcast %struct.OutI16* %OutI16.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %5, i8 0, i64 2, i1 false)
  store %struct.OutI16* %OutI16.obj, %struct.OutI16** %out.addr, align 8
  %6 = load %struct.OutI16*, %struct.OutI16** %out.addr, align 8
  %7 = load i16, i16* %wide.addr, align 2
  call void @store_i16(%struct.OutI16* %6, i16 signext %7)
  %8 = bitcast %struct.Pair* %Pair.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %8, i8 0, i64 4, i1 false)
  store %struct.Pair* %Pair.obj, %struct.Pair** %p.addr, align 8
  %9 = load %struct.Pair*, %struct.Pair** %p.addr, align 8
  %10 = load i8, i8* %small.addr, align 1
  %11 = call signext i8 @negate_i8(i8 signext %10)
  %12 = getelementptr inbounds %struct.Pair, %struct.Pair* %9, i32 0, i32 0
  store i8 %11, i8* %12, align 1
  %13 = load %struct.Pair*, %struct.Pair** %p.addr, align 8
  %14 = load i16, i16* %wide.addr, align 2
  %15 = call signext i16 @halve_i16(i16 signext %14)
  %16 = getelementptr inbounds %struct.Pair, %struct.Pair* %13, i32 0, i32 1
  store i16 %15, i16* %16, align 2
  %17 = load i16, i16* %wide.addr, align 2
  %18 = call zeroext i1 @is_negative(i16 signext %17)
  %19 = xor i1 %18, true
  br i1 %19, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %20 = load i8, i8* %small.addr, align 1
  %21 = call i32 @widen_i8(i8 signext %20)
  %22 = load i16, i16* %wide.addr, align 2
  %23 = call i32 @widen_i16(i16 signext %22)
  %24 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %21, i32 %23)
  %25 = extractvalue { i32, i1 } %24, 0
  %26 = extractvalue { i32, i1 } %24, 1
  br i1 %26, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %27 = load %struct.OutI16*, %struct.OutI16** %out.addr, align 8
  %28 = getelementptr inbounds %struct.OutI16, %struct.OutI16* %27, i32 0, i32 0
  %29 = load i16, i16* %28, align 2
  %30 = sext i16 %29 to i32
  %31 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %25, i32 %30)
  %32 = extractvalue { i32, i1 } %31, 0
  %33 = extractvalue { i32, i1 } %31, 1
  br i1 %33, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %34 = load %struct.Pair*, %struct.Pair** %p.addr, align 8
  %35 = call i32 @pair_sum(%struct.Pair* %34)
  %36 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %32, i32 %35)
  %37 = extractvalue { i32, i1 } %36, 0
  %38 = extractvalue { i32, i1 } %36, 1
  br i1 %38, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  ret i32 %37

ovf.fail:
  %ovf.op = phi i32 [ 2, %entry ], [ 0, %if.end ], [ 0, %ovf.ok.1 ], [ 0, %ovf.ok.2 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
