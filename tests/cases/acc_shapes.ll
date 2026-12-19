@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare { i32, i1 } @llvm.usub.with.overflow.i32(i32, i32)
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare extern_weak void @nish_panic_overflow(i32 noundef) #2
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #3

define internal noundef i32 @shape(i32 noundef %n.in, i32 noundef %k.in) #0 {
entry:
  %rec.guard.0 = icmp sle i32 %n.in, 0
  br i1 %rec.guard.0, label %if.then.enter, label %if.end

rec.head:
  %n = phi i32 [ %15, %rec.false ], [ %21, %if.then.3 ], [ %25, %ovf.ok.3 ]
  %k = phi i32 [ %k.loop, %rec.false ], [ %k.loop, %if.then.3 ], [ %27, %ovf.ok.3 ]
  %rec.room = phi i32 [ %17, %rec.false ], [ %23, %if.then.3 ], [ %30, %ovf.ok.3 ]
  %rec.last = phi i32 [ %14, %rec.false ], [ %n.loop, %if.then.3 ], [ %k.loop, %ovf.ok.3 ]
  %rec.cold = phi i1 [ %18, %rec.false ], [ %24, %if.then.3 ], [ %31, %ovf.ok.3 ]
  %rec.sum = sub i32 2147483647, %rec.room
  br i1 %rec.cold, label %rec.call, label %rec.body

rec.body:
  %0 = icmp sle i32 %n, 0
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %rec.sum, i32 %k)
  %2 = extractvalue { i32, i1 } %1, 0
  %3 = extractvalue { i32, i1 } %1, 1
  br i1 %3, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %2

if.then.enter:
  %rec.enter.0 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %k.in)
  %rec.enter.1 = extractvalue { i32, i1 } %rec.enter.0, 0
  %rec.enter.2 = extractvalue { i32, i1 } %rec.enter.0, 1
  br i1 %rec.enter.2, label %ovf.fail, label %ovf.ok.enter

ovf.ok.enter:
  ret i32 %rec.enter.1

if.end:
  %n.loop = phi i32 [ %n.in, %entry ], [ %n, %rec.body ]
  %k.loop = phi i32 [ %k.in, %entry ], [ %k, %rec.body ]
  %rec.room.loop = phi i32 [ 2147483647, %entry ], [ %rec.room, %rec.body ]
  %rec.sum.loop = phi i32 [ 0, %entry ], [ %rec.sum, %rec.body ]
  %4 = icmp eq i32 %n.loop, 7
  br i1 %4, label %if.then.1, label %if.end.1

if.then.1:
  %5 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %rec.sum.loop, i32 100)
  %6 = extractvalue { i32, i1 } %5, 0
  %7 = extractvalue { i32, i1 } %5, 1
  br i1 %7, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  ret i32 %6

if.end.1:
  %8 = icmp sgt i32 %n.loop, 40
  br i1 %8, label %if.then.2, label %if.end.2

if.then.2:
  %9 = srem i32 %n.loop, 3
  %10 = icmp eq i32 %9, 0
  br i1 %10, label %rec.true, label %rec.false

rec.true:
  %11 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %rec.sum.loop, i32 1000)
  %12 = extractvalue { i32, i1 } %11, 0
  %13 = extractvalue { i32, i1 } %11, 1
  br i1 %13, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  ret i32 %12

rec.false:
  %14 = mul nsw i32 2, %n.loop
  %15 = sub nsw i32 %n.loop, 3
  %16 = call { i32, i1 } @llvm.usub.with.overflow.i32(i32 %rec.room.loop, i32 %14)
  %17 = extractvalue { i32, i1 } %16, 0
  %18 = extractvalue { i32, i1 } %16, 1
  br label %rec.head

if.end.2:
  %19 = srem i32 %n.loop, 2
  %20 = icmp eq i32 %19, 0
  br i1 %20, label %if.then.3, label %if.end.3

if.then.3:
  %21 = sub nsw i32 %n.loop, 1
  %22 = call { i32, i1 } @llvm.usub.with.overflow.i32(i32 %rec.room.loop, i32 %n.loop)
  %23 = extractvalue { i32, i1 } %22, 0
  %24 = extractvalue { i32, i1 } %22, 1
  br label %rec.head

if.end.3:
  %25 = sub nsw i32 %n.loop, 2
  %26 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %k.loop, i32 1)
  %27 = extractvalue { i32, i1 } %26, 0
  %28 = extractvalue { i32, i1 } %26, 1
  br i1 %28, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %29 = call { i32, i1 } @llvm.usub.with.overflow.i32(i32 %rec.room.loop, i32 %k.loop)
  %30 = extractvalue { i32, i1 } %29, 0
  %31 = extractvalue { i32, i1 } %29, 1
  br label %rec.head

rec.call:
  %rec.spent = add i32 %rec.last, %rec.room
  %rec.prev = sub i32 2147483647, %rec.spent
  %32 = call i32 @shape(i32 %n, i32 %k)
  %33 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %rec.last, i32 %32)
  %34 = extractvalue { i32, i1 } %33, 0
  %35 = extractvalue { i32, i1 } %33, 1
  br i1 %35, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  %36 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %rec.prev, i32 %34)
  %37 = extractvalue { i32, i1 } %36, 0
  %38 = extractvalue { i32, i1 } %36, 1
  br i1 %38, label %ovf.fail, label %ovf.ok.5

ovf.ok.5:
  ret i32 %37

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @nish_main() #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @shape(i32 0, i32 5)
  %1 = call i8* @nish_str_from_i32(i32 %0)
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %3 = call i32 @shape(i32 7, i32 0)
  %4 = call i8* @nish_str_from_i32(i32 %3)
  %5 = call i8* @nish_str_concat(i8* %2, i8* %4)
  %6 = call i8* @nish_str_concat(i8* %5, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %7 = call i32 @shape(i32 9, i32 2)
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* %6, i8* %8)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %11 = call i32 @shape(i32 30, i32 1)
  %12 = call i8* @nish_str_from_i32(i32 %11)
  %13 = call i8* @nish_str_concat(i8* %10, i8* %12)
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %15 = call i32 @shape(i32 50, i32 3)
  %16 = call i8* @nish_str_from_i32(i32 %15)
  %17 = call i8* @nish_str_concat(i8* %14, i8* %16)
  %18 = call i8* @nish_str_concat(i8* %17, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %19 = call i32 @shape(i32 45, i32 1)
  %20 = call i8* @nish_str_from_i32(i32 %19)
  %21 = call i8* @nish_str_concat(i8* %18, i8* %20)
  call void @nish_print(i8* %21)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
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
