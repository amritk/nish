%struct.nish_array = type { i64, i64, i8* }

@nish_argv = external global %struct.nish_array*, align 8
@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare void @nish_argv_init(i32 noundef, i8** noundef nocapture readonly) #1
declare noundef double @nish_parse_number(i8* noundef nonnull readonly align 8 nocapture, i32 noundef) #1
declare void @nish_panic_index(i64 noundef, i64 noundef) #2
declare extern_weak void @nish_panic_overflow(i32 noundef) #2
declare i32 @llvm.fptosi.sat.i32.f64(double) #3
declare { i8, i1 } @llvm.sadd.with.overflow.i8(i8, i8) #3
declare { i8, i1 } @llvm.ssub.with.overflow.i8(i8, i8) #3
declare { i8, i1 } @llvm.smul.with.overflow.i8(i8, i8) #3
declare { i16, i1 } @llvm.sadd.with.overflow.i16(i16, i16) #3
declare { i16, i1 } @llvm.ssub.with.overflow.i16(i16, i16) #3
declare { i16, i1 } @llvm.smul.with.overflow.i16(i16, i16) #3

define internal noundef signext i8 @sum(i8 noundef %n) #0 {
entry:
  %0 = icmp eq i8 %n, 0
  br i1 %0, label %if.then, label %if.end

if.then:
  ret i8 0

if.end:
  %1 = call { i8, i1 } @llvm.ssub.with.overflow.i8(i8 %n, i8 1)
  %2 = extractvalue { i8, i1 } %1, 0
  %3 = extractvalue { i8, i1 } %1, 1
  br i1 %3, label %ovf.fail, label %ovf.ok

ovf.ok:
  %4 = call i8 @sum(i8 %2)
  %5 = call { i8, i1 } @llvm.sadd.with.overflow.i8(i8 %n, i8 %4)
  %6 = extractvalue { i8, i1 } %5, 0
  %7 = extractvalue { i8, i1 } %5, 1
  br i1 %7, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  ret i8 %6

ovf.fail:
  %ovf.op = phi i32 [ 1, %if.end ], [ 0, %ovf.ok ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal noundef signext i8 @byte(i32 noundef %pick, i8 noundef %x) #0 {
entry:
  %y.addr = alloca i8, align 1
  switch i32 %pick, label %sw.default [
    i32 0, label %sw.case
    i32 1, label %sw.case.1
    i32 2, label %sw.case.2
    i32 3, label %sw.case.3
  ]

sw.case:
  %0 = call { i8, i1 } @llvm.sadd.with.overflow.i8(i8 %x, i8 1)
  %1 = extractvalue { i8, i1 } %0, 0
  %2 = extractvalue { i8, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i8 %1

sw.case.1:
  %3 = call { i8, i1 } @llvm.ssub.with.overflow.i8(i8 0, i8 %x)
  %4 = extractvalue { i8, i1 } %3, 0
  %5 = extractvalue { i8, i1 } %3, 1
  br i1 %5, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %6 = call { i8, i1 } @llvm.ssub.with.overflow.i8(i8 %4, i8 2)
  %7 = extractvalue { i8, i1 } %6, 0
  %8 = extractvalue { i8, i1 } %6, 1
  br i1 %8, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  ret i8 %7

sw.case.2:
  %9 = call { i8, i1 } @llvm.smul.with.overflow.i8(i8 %x, i8 2)
  %10 = extractvalue { i8, i1 } %9, 0
  %11 = extractvalue { i8, i1 } %9, 1
  br i1 %11, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  ret i8 %10

sw.case.3:
  %12 = call { i8, i1 } @llvm.ssub.with.overflow.i8(i8 0, i8 %x)
  %13 = extractvalue { i8, i1 } %12, 0
  %14 = extractvalue { i8, i1 } %12, 1
  br i1 %14, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  %15 = call { i8, i1 } @llvm.ssub.with.overflow.i8(i8 %13, i8 1)
  %16 = extractvalue { i8, i1 } %15, 0
  %17 = extractvalue { i8, i1 } %15, 1
  br i1 %17, label %ovf.fail, label %ovf.ok.5

ovf.ok.5:
  %18 = call { i8, i1 } @llvm.ssub.with.overflow.i8(i8 0, i8 %16)
  %19 = extractvalue { i8, i1 } %18, 0
  %20 = extractvalue { i8, i1 } %18, 1
  br i1 %20, label %ovf.fail, label %ovf.ok.6

ovf.ok.6:
  ret i8 %19

sw.default:
  store i8 %x, i8* %y.addr, align 1
  %21 = load i8, i8* %y.addr, align 1
  %22 = call { i8, i1 } @llvm.sadd.with.overflow.i8(i8 %21, i8 1)
  %23 = extractvalue { i8, i1 } %22, 0
  %24 = extractvalue { i8, i1 } %22, 1
  br i1 %24, label %ovf.fail, label %ovf.ok.7

ovf.ok.7:
  store i8 %23, i8* %y.addr, align 1
  %25 = load i8, i8* %y.addr, align 1
  ret i8 %25

ovf.fail:
  %ovf.op = phi i32 [ 0, %sw.case ], [ 3, %sw.case.1 ], [ 1, %ovf.ok.1 ], [ 2, %sw.case.2 ], [ 3, %sw.case.3 ], [ 1, %ovf.ok.4 ], [ 3, %ovf.ok.5 ], [ 0, %sw.default ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal noundef signext i16 @short(i32 noundef %pick, i16 noundef %x) #0 {
entry:
  %y.addr = alloca i16, align 2
  switch i32 %pick, label %sw.default [
    i32 5, label %sw.case
    i32 6, label %sw.case.1
    i32 7, label %sw.case.2
  ]

sw.case:
  %0 = call { i16, i1 } @llvm.sadd.with.overflow.i16(i16 %x, i16 1)
  %1 = extractvalue { i16, i1 } %0, 0
  %2 = extractvalue { i16, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i16 %1

sw.case.1:
  %3 = call { i16, i1 } @llvm.ssub.with.overflow.i16(i16 0, i16 %x)
  %4 = extractvalue { i16, i1 } %3, 0
  %5 = extractvalue { i16, i1 } %3, 1
  br i1 %5, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %6 = call { i16, i1 } @llvm.ssub.with.overflow.i16(i16 %4, i16 2)
  %7 = extractvalue { i16, i1 } %6, 0
  %8 = extractvalue { i16, i1 } %6, 1
  br i1 %8, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  ret i16 %7

sw.case.2:
  %9 = call { i16, i1 } @llvm.smul.with.overflow.i16(i16 %x, i16 2)
  %10 = extractvalue { i16, i1 } %9, 0
  %11 = extractvalue { i16, i1 } %9, 1
  br i1 %11, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  ret i16 %10

sw.default:
  %12 = call { i16, i1 } @llvm.ssub.with.overflow.i16(i16 0, i16 %x)
  %13 = extractvalue { i16, i1 } %12, 0
  %14 = extractvalue { i16, i1 } %12, 1
  br i1 %14, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  store i16 %13, i16* %y.addr, align 2
  %15 = load i16, i16* %y.addr, align 2
  %16 = call { i16, i1 } @llvm.ssub.with.overflow.i16(i16 %15, i16 2)
  %17 = extractvalue { i16, i1 } %16, 0
  %18 = extractvalue { i16, i1 } %16, 1
  br i1 %18, label %ovf.fail, label %ovf.ok.5

ovf.ok.5:
  store i16 %17, i16* %y.addr, align 2
  %19 = load i16, i16* %y.addr, align 2
  ret i16 %19

ovf.fail:
  %ovf.op = phi i32 [ 0, %sw.case ], [ 3, %sw.case.1 ], [ 1, %ovf.ok.1 ], [ 2, %sw.case.2 ], [ 3, %sw.default ], [ 1, %ovf.ok.4 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define noundef i32 @nish_main() #0 {
entry:
  %pick.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = load %struct.nish_array*, %struct.nish_array** @nish_argv, align 8
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = trunc i64 %2 to i32
  %4 = icmp sgt i32 %3, 1
  br i1 %4, label %cond.true, label %cond.false

cond.true:
  %5 = load %struct.nish_array*, %struct.nish_array** @nish_argv, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = icmp ult i64 1, %7
  br i1 %8, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 1, i64 %7)
  unreachable

bounds.ok:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %11 = bitcast i8* %10 to i8**
  %12 = getelementptr inbounds i8*, i8** %11, i64 1
  %13 = load i8*, i8** %12, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %14 = call double @nish_parse_number(i8* %13, i32 2)
  %15 = call i32 @llvm.fptosi.sat.i32.f64(double %14)
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %16 = phi i32 [ %15, %bounds.ok ], [ -1, %cond.false ]
  store i32 %16, i32* %pick.addr, align 4
  %17 = load i32, i32* %pick.addr, align 4
  %18 = icmp eq i32 %17, 9
  br i1 %18, label %if.then, label %if.else

if.then:
  %19 = call i8 @sum(i8 16)
  %20 = sext i8 %19 to i32
  %21 = call i8* @nish_str_from_i32(i32 %20)
  call void @nish_print(i8* %21)
  br label %if.end

if.else:
  %22 = load i32, i32* %pick.addr, align 4
  %23 = icmp sge i32 %22, 5
  br i1 %23, label %if.then.1, label %if.else.1

if.then.1:
  %24 = load i32, i32* %pick.addr, align 4
  %25 = call i16 @short(i32 %24, i16 32767)
  %26 = sext i16 %25 to i32
  %27 = call i8* @nish_str_from_i32(i32 %26)
  call void @nish_print(i8* %27)
  br label %if.end.1

if.else.1:
  %28 = load i32, i32* %pick.addr, align 4
  %29 = icmp sge i32 %28, 0
  br i1 %29, label %if.then.2, label %if.end.2

if.then.2:
  %30 = load i32, i32* %pick.addr, align 4
  %31 = call i8 @byte(i32 %30, i8 127)
  %32 = sext i8 %31 to i32
  %33 = call i8* @nish_str_from_i32(i32 %32)
  call void @nish_print(i8* %33)
  br label %if.end.2

if.end.2:
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  %34 = call i8 @byte(i32 0, i8 126)
  %35 = sext i8 %34 to i32
  %36 = call i8* @nish_str_from_i32(i32 %35)
  %37 = call i8* @nish_str_concat(i8* %36, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %38 = call i8 @byte(i32 1, i8 126)
  %39 = sext i8 %38 to i32
  %40 = call i8* @nish_str_from_i32(i32 %39)
  %41 = call i8* @nish_str_concat(i8* %37, i8* %40)
  %42 = call i8* @nish_str_concat(i8* %41, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %43 = call i8 @byte(i32 2, i8 -64)
  %44 = sext i8 %43 to i32
  %45 = call i8* @nish_str_from_i32(i32 %44)
  %46 = call i8* @nish_str_concat(i8* %42, i8* %45)
  %47 = call i8* @nish_str_concat(i8* %46, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %48 = call i8 @byte(i32 3, i8 126)
  %49 = sext i8 %48 to i32
  %50 = call i8* @nish_str_from_i32(i32 %49)
  %51 = call i8* @nish_str_concat(i8* %47, i8* %50)
  %52 = call i8* @nish_str_concat(i8* %51, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %53 = call i8 @byte(i32 4, i8 126)
  %54 = sext i8 %53 to i32
  %55 = call i8* @nish_str_from_i32(i32 %54)
  %56 = call i8* @nish_str_concat(i8* %52, i8* %55)
  call void @nish_print(i8* %56)
  %57 = call i16 @short(i32 5, i16 32766)
  %58 = sext i16 %57 to i32
  %59 = call i8* @nish_str_from_i32(i32 %58)
  %60 = call i8* @nish_str_concat(i8* %59, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %61 = call i16 @short(i32 6, i16 32766)
  %62 = sext i16 %61 to i32
  %63 = call i8* @nish_str_from_i32(i32 %62)
  %64 = call i8* @nish_str_concat(i8* %60, i8* %63)
  %65 = call i8* @nish_str_concat(i8* %64, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %66 = call i16 @short(i32 7, i16 -16384)
  %67 = sext i16 %66 to i32
  %68 = call i8* @nish_str_from_i32(i32 %67)
  %69 = call i8* @nish_str_concat(i8* %65, i8* %68)
  %70 = call i8* @nish_str_concat(i8* %69, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %71 = call i16 @short(i32 8, i16 32766)
  %72 = sext i16 %71 to i32
  %73 = call i8* @nish_str_from_i32(i32 %72)
  %74 = call i8* @nish_str_concat(i8* %70, i8* %73)
  %75 = call i8* @nish_str_concat(i8* %74, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %76 = call i8 @sum(i8 15)
  %77 = sext i8 %76 to i32
  %78 = call i8* @nish_str_from_i32(i32 %77)
  %79 = call i8* @nish_str_concat(i8* %75, i8* %78)
  call void @nish_print(i8* %79)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  call void @nish_argv_init(i32 %argc, i8** %argv)
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!14, !15, !16, !17, !18}
!0 = !{!"nish array"}
!1 = !{!"header", !0}
!2 = !{!"elements", !0}
!3 = !{!1}
!4 = !{!2}
!5 = !{!"nish TBAA"}
!6 = !{!"omnipotent char", !5, i64 0}
!7 = !{!"header i64", !6, i64 0}
!8 = !{!"header ptr", !6, i64 0}
!9 = !{!"array header", !7, i64 0, !7, i64 8, !8, i64 16}
!10 = !{!9, !7, i64 0}
!11 = !{!9, !8, i64 16}
!12 = !{!"element ptr", !6, i64 0}
!13 = !{!12, !12, i64 0}
!14 = !{i32 8, !"cf-protection-branch", i32 1}
!15 = !{i32 8, !"cf-protection-return", i32 1}
!16 = !{i32 8, !"branch-target-enforcement", i32 1}
!17 = !{i32 8, !"sign-return-address", i32 1}
!18 = !{i32 4, !"probe-stack", !"inline-asm"}
