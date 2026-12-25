@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"read \00" }, align 8
@small = external global i8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@wide = external global i16
@muted = external global i8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@floor_of = external global i16
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"in C \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"after C \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"arithmetic \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c", in C \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"bits \00" }, align 8

declare i32 @smallInC()
declare i32 @wideInC()
declare i32 @mutedInC()
declare void @dip()
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare extern_weak void @nish_panic_overflow(i32 noundef) #2
declare { i8, i1 } @llvm.sadd.with.overflow.i8(i8, i8) #3
declare { i16, i1 } @llvm.ssub.with.overflow.i16(i16, i16) #3

define noundef i32 @run() #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = load i8, i8* @small, align 1
  %1 = sext i8 %0 to i32
  %2 = call i8* @nish_str_from_i32(i32 %1)
  %3 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i8* %2)
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %5 = load i16, i16* @wide, align 2
  %6 = sext i16 %5 to i32
  %7 = call i8* @nish_str_from_i32(i32 %6)
  %8 = call i8* @nish_str_concat(i8* %4, i8* %7)
  %9 = call i8* @nish_str_concat(i8* %8, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %10 = load i8, i8* @muted, align 1
  %11 = icmp ne i8 %10, 0
  %12 = select i1 %11, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*)
  %13 = call i8* @nish_str_concat(i8* %9, i8* %12)
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %15 = load i16, i16* @floor_of, align 2
  %16 = sext i16 %15 to i32
  %17 = call i8* @nish_str_from_i32(i32 %16)
  %18 = call i8* @nish_str_concat(i8* %14, i8* %17)
  call void @nish_print(i8* %18)
  %19 = trunc i32 -128 to i8
  store i8 %19, i8* @small, align 1
  %20 = load i16, i16* @floor_of, align 2
  store i16 %20, i16* @wide, align 2
  %21 = load i8, i8* @muted, align 1
  %22 = icmp ne i8 %21, 0
  %23 = xor i1 %22, true
  %24 = zext i1 %23 to i8
  store i8 %24, i8* @muted, align 1
  %25 = call i32 @smallInC()
  %26 = call i8* @nish_str_from_i32(i32 %25)
  %27 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*), i8* %26)
  %28 = call i8* @nish_str_concat(i8* %27, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %29 = call i32 @wideInC()
  %30 = call i8* @nish_str_from_i32(i32 %29)
  %31 = call i8* @nish_str_concat(i8* %28, i8* %30)
  %32 = call i8* @nish_str_concat(i8* %31, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %33 = call i32 @mutedInC()
  %34 = call i8* @nish_str_from_i32(i32 %33)
  %35 = call i8* @nish_str_concat(i8* %32, i8* %34)
  call void @nish_print(i8* %35)
  call void @dip()
  %36 = load i8, i8* @small, align 1
  %37 = sext i8 %36 to i32
  %38 = call i8* @nish_str_from_i32(i32 %37)
  %39 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.5 to i8*), i8* %38)
  %40 = call i8* @nish_str_concat(i8* %39, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %41 = load i16, i16* @wide, align 2
  %42 = sext i16 %41 to i32
  %43 = call i8* @nish_str_from_i32(i32 %42)
  %44 = call i8* @nish_str_concat(i8* %40, i8* %43)
  %45 = call i8* @nish_str_concat(i8* %44, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %46 = load i8, i8* @muted, align 1
  %47 = icmp ne i8 %46, 0
  %48 = select i1 %47, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*)
  %49 = call i8* @nish_str_concat(i8* %45, i8* %48)
  call void @nish_print(i8* %49)
  %50 = load i8, i8* @small, align 1
  %51 = call { i8, i1 } @llvm.sadd.with.overflow.i8(i8 %50, i8 100)
  %52 = extractvalue { i8, i1 } %51, 0
  %53 = extractvalue { i8, i1 } %51, 1
  br i1 %53, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i8 %52, i8* @small, align 1
  %54 = load i16, i16* @wide, align 2
  %55 = call { i16, i1 } @llvm.ssub.with.overflow.i16(i16 %54, i16 300)
  %56 = extractvalue { i16, i1 } %55, 0
  %57 = extractvalue { i16, i1 } %55, 1
  br i1 %57, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i16 %56, i16* @wide, align 2
  %58 = load i8, i8* @small, align 1
  %59 = call { i8, i1 } @llvm.sadd.with.overflow.i8(i8 %58, i8 1)
  %60 = extractvalue { i8, i1 } %59, 0
  %61 = extractvalue { i8, i1 } %59, 1
  br i1 %61, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i8 %60, i8* @small, align 1
  %62 = load i16, i16* @wide, align 2
  %63 = call { i16, i1 } @llvm.ssub.with.overflow.i16(i16 %62, i16 1)
  %64 = extractvalue { i16, i1 } %63, 0
  %65 = extractvalue { i16, i1 } %63, 1
  br i1 %65, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  store i16 %64, i16* @wide, align 2
  %66 = load i8, i8* @small, align 1
  %67 = sext i8 %66 to i32
  %68 = call i8* @nish_str_from_i32(i32 %67)
  %69 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.6 to i8*), i8* %68)
  %70 = call i8* @nish_str_concat(i8* %69, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %71 = load i16, i16* @wide, align 2
  %72 = sext i16 %71 to i32
  %73 = call i8* @nish_str_from_i32(i32 %72)
  %74 = call i8* @nish_str_concat(i8* %70, i8* %73)
  %75 = call i8* @nish_str_concat(i8* %74, i8* bitcast ({ i64, [8 x i8] }* @.str.7 to i8*))
  %76 = call i32 @smallInC()
  %77 = call i8* @nish_str_from_i32(i32 %76)
  %78 = call i8* @nish_str_concat(i8* %75, i8* %77)
  %79 = call i8* @nish_str_concat(i8* %78, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %80 = call i32 @wideInC()
  %81 = call i8* @nish_str_from_i32(i32 %80)
  %82 = call i8* @nish_str_concat(i8* %79, i8* %81)
  call void @nish_print(i8* %82)
  %83 = load i8, i8* @small, align 1
  %84 = and i8 %83, 126
  store i8 %84, i8* @small, align 1
  %85 = load i16, i16* @wide, align 2
  %86 = or i16 %85, 1
  store i16 %86, i16* @wide, align 2
  %87 = load i8, i8* @small, align 1
  %88 = shl i8 %87, 1
  store i8 %88, i8* @small, align 1
  %89 = load i16, i16* @wide, align 2
  %90 = ashr i16 %89, 4
  store i16 %90, i16* @wide, align 2
  %91 = load i8, i8* @small, align 1
  %92 = sext i8 %91 to i32
  %93 = call i8* @nish_str_from_i32(i32 %92)
  %94 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.8 to i8*), i8* %93)
  %95 = call i8* @nish_str_concat(i8* %94, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %96 = load i16, i16* @wide, align 2
  %97 = sext i16 %96 to i32
  %98 = call i8* @nish_str_from_i32(i32 %97)
  %99 = call i8* @nish_str_concat(i8* %95, i8* %98)
  %100 = call i8* @nish_str_concat(i8* %99, i8* bitcast ({ i64, [8 x i8] }* @.str.7 to i8*))
  %101 = call i32 @smallInC()
  %102 = call i8* @nish_str_from_i32(i32 %101)
  %103 = call i8* @nish_str_concat(i8* %100, i8* %102)
  %104 = call i8* @nish_str_concat(i8* %103, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %105 = call i32 @wideInC()
  %106 = call i8* @nish_str_from_i32(i32 %105)
  %107 = call i8* @nish_str_concat(i8* %104, i8* %106)
  call void @nish_print(i8* %107)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

ovf.fail:
  %ovf.op = phi i32 [ 0, %entry ], [ 1, %ovf.ok ], [ 0, %ovf.ok.1 ], [ 1, %ovf.ok.2 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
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
