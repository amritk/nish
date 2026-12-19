%struct.nish_array = type { i64, i64, i8* }

@nish_argv = external global %struct.nish_array*, align 8
@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare { i32, i1 } @llvm.usub.with.overflow.i32(i32, i32)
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
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #3

define internal noundef i32 @fib(i32 noundef %n.in, i32 noundef %k.in) #0 {
entry:
  %rec.guard.0 = icmp slt i32 %n.in, 2
  br i1 %rec.guard.0, label %if.then.enter, label %if.end

rec.head:
  %n = phi i32 [ %7, %if.end ]
  %k = phi i32 [ %k.loop, %if.end ]
  %rec.room = phi i32 [ %9, %if.end ]
  %rec.last = phi i32 [ %6, %if.end ]
  %rec.cold = phi i1 [ %10, %if.end ]
  %rec.sum = sub i32 2147483647, %rec.room
  br i1 %rec.cold, label %rec.call, label %rec.body

rec.body:
  %0 = icmp slt i32 %n, 2
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = mul nsw i32 %n, %k
  %2 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %rec.sum, i32 %1)
  %3 = extractvalue { i32, i1 } %2, 0
  %4 = extractvalue { i32, i1 } %2, 1
  br i1 %4, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %3

if.then.enter:
  %rec.enter.0 = mul nsw i32 %n.in, %k.in
  %rec.enter.1 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %rec.enter.0)
  %rec.enter.2 = extractvalue { i32, i1 } %rec.enter.1, 0
  %rec.enter.3 = extractvalue { i32, i1 } %rec.enter.1, 1
  br i1 %rec.enter.3, label %ovf.fail, label %ovf.ok.enter

ovf.ok.enter:
  ret i32 %rec.enter.2

if.end:
  %n.loop = phi i32 [ %n.in, %entry ], [ %n, %rec.body ]
  %k.loop = phi i32 [ %k.in, %entry ], [ %k, %rec.body ]
  %rec.room.loop = phi i32 [ 2147483647, %entry ], [ %rec.room, %rec.body ]
  %5 = sub nsw i32 %n.loop, 1
  %6 = call i32 @fib(i32 %5, i32 %k.loop)
  %7 = sub nsw i32 %n.loop, 2
  %8 = call { i32, i1 } @llvm.usub.with.overflow.i32(i32 %rec.room.loop, i32 %6)
  %9 = extractvalue { i32, i1 } %8, 0
  %10 = extractvalue { i32, i1 } %8, 1
  br label %rec.head

rec.call:
  %rec.spent = add i32 %rec.last, %rec.room
  %rec.prev = sub i32 2147483647, %rec.spent
  %11 = call i32 @fib(i32 %n, i32 %k)
  %12 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %rec.last, i32 %11)
  %13 = extractvalue { i32, i1 } %12, 0
  %14 = extractvalue { i32, i1 } %12, 1
  br i1 %14, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %15 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %rec.prev, i32 %13)
  %16 = extractvalue { i32, i1 } %15, 0
  %17 = extractvalue { i32, i1 } %15, 1
  br i1 %17, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  ret i32 %16

ovf.fail:
  call void @nish_panic_overflow(i32 0)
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
  %18 = icmp eq i32 %17, 0
  br i1 %18, label %if.then, label %if.end

if.then:
  %19 = call i32 @fib(i32 9, i32 63161284)
  %20 = call i8* @nish_str_from_i32(i32 %19)
  call void @nish_print(i8* %20)
  br label %if.end

if.end:
  %21 = load i32, i32* %pick.addr, align 4
  %22 = icmp eq i32 %21, 1
  br i1 %22, label %if.then.1, label %if.end.1

if.then.1:
  %23 = call i32 @fib(i32 9, i32 65075263)
  %24 = call i8* @nish_str_from_i32(i32 %23)
  call void @nish_print(i8* %24)
  br label %if.end.1

if.end.1:
  %25 = load i32, i32* %pick.addr, align 4
  %26 = icmp eq i32 %25, 2
  br i1 %26, label %if.then.2, label %if.end.2

if.then.2:
  %27 = call i32 @fib(i32 9, i32 -65075263)
  %28 = call i8* @nish_str_from_i32(i32 %27)
  call void @nish_print(i8* %28)
  br label %if.end.2

if.end.2:
  %29 = load i32, i32* %pick.addr, align 4
  %30 = icmp eq i32 %29, 3
  br i1 %30, label %if.then.3, label %if.end.3

if.then.3:
  %31 = call i32 @fib(i32 3, i32 2147483647)
  %32 = call i8* @nish_str_from_i32(i32 %31)
  call void @nish_print(i8* %32)
  br label %if.end.3

if.end.3:
  %33 = call i32 @fib(i32 8, i32 102261126)
  %34 = call i8* @nish_str_from_i32(i32 %33)
  %35 = call i8* @nish_str_concat(i8* %34, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %36 = call i32 @fib(i32 9, i32 -63161283)
  %37 = call i8* @nish_str_from_i32(i32 %36)
  %38 = call i8* @nish_str_concat(i8* %35, i8* %37)
  %39 = call i8* @nish_str_concat(i8* %38, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %40 = call i32 @fib(i32 2, i32 2147483647)
  %41 = call i8* @nish_str_from_i32(i32 %40)
  %42 = call i8* @nish_str_concat(i8* %39, i8* %41)
  %43 = call i8* @nish_str_concat(i8* %42, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %44 = sub nsw i32 0, 2147483647
  %45 = sub nsw i32 %44, 1
  %46 = call i32 @fib(i32 2, i32 %45)
  %47 = call i8* @nish_str_from_i32(i32 %46)
  %48 = call i8* @nish_str_concat(i8* %43, i8* %47)
  call void @nish_print(i8* %48)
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
