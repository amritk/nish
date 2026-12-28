@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare extern_weak void @nish_panic_overflow(i32 noundef) #2
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #3
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #3

define void @nish_main() #0 {
entry:
  %n.addr = alloca i32, align 4
  %sum.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  store i32 0, i32* %n.addr, align 4
  store i32 0, i32* %sum.addr, align 4
  store i32 2, i32* %n.addr, align 4
  %0 = load i32, i32* %sum.addr, align 4
  %1 = load i32, i32* %n.addr, align 4
  %2 = add nsw i32 %0, %1
  store i32 %2, i32* %sum.addr, align 4
  %3 = load i32, i32* %n.addr, align 4
  %4 = add nsw i32 %3, 1
  store i32 %4, i32* %n.addr, align 4
  %5 = load i32, i32* %n.addr, align 4
  %6 = sub nsw i32 %5, 1
  store i32 %6, i32* %n.addr, align 4
  %7 = load i32, i32* %n.addr, align 4
  %8 = sub nsw i32 %7, 1
  store i32 %8, i32* %n.addr, align 4
  %9 = load i32, i32* %n.addr, align 4
  %10 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %9, i32 1)
  %11 = extractvalue { i32, i1 } %10, 0
  %12 = extractvalue { i32, i1 } %10, 1
  br i1 %12, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %11, i32* %n.addr, align 4
  store i32 0, i32* %n.addr, align 4
  br label %for.cond

for.cond:
  %13 = load i32, i32* %n.addr, align 4
  %14 = icmp slt i32 %13, 3
  br i1 %14, label %for.body, label %for.end

for.body:
  %15 = load i32, i32* %sum.addr, align 4
  %16 = load i32, i32* %n.addr, align 4
  %17 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %15, i32 %16)
  %18 = extractvalue { i32, i1 } %17, 0
  %19 = extractvalue { i32, i1 } %17, 1
  br i1 %19, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %18, i32* %sum.addr, align 4
  br label %for.inc

for.inc:
  %20 = load i32, i32* %n.addr, align 4
  %21 = add nsw i32 %20, 1
  store i32 %21, i32* %n.addr, align 4
  br label %for.cond

for.end:
  store i32 9, i32* %n.addr, align 4
  br label %for.cond.1

for.cond.1:
  %22 = load i32, i32* %n.addr, align 4
  %23 = icmp sgt i32 %22, 0
  br i1 %23, label %for.body.1, label %for.end.1

for.body.1:
  %24 = load i32, i32* %sum.addr, align 4
  %25 = load i32, i32* %n.addr, align 4
  %26 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %24, i32 %25)
  %27 = extractvalue { i32, i1 } %26, 0
  %28 = extractvalue { i32, i1 } %26, 1
  br i1 %28, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %27, i32* %sum.addr, align 4
  br label %for.inc.1

for.inc.1:
  %29 = load i32, i32* %n.addr, align 4
  %30 = sub nsw i32 %29, 4
  store i32 %30, i32* %n.addr, align 4
  br label %for.cond.1

for.end.1:
  %31 = load i32, i32* %sum.addr, align 4
  %32 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %31, i32 1)
  %33 = extractvalue { i32, i1 } %32, 0
  %34 = extractvalue { i32, i1 } %32, 1
  br i1 %34, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  store i32 %33, i32* %sum.addr, align 4
  br label %for.cond.2

for.cond.2:
  %35 = load i32, i32* %n.addr, align 4
  %36 = icmp slt i32 %35, 0
  br i1 %36, label %for.body.2, label %for.end.2

for.body.2:
  %37 = load i32, i32* %sum.addr, align 4
  %38 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %37, i32 1)
  %39 = extractvalue { i32, i1 } %38, 0
  %40 = extractvalue { i32, i1 } %38, 1
  br i1 %40, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  store i32 %39, i32* %sum.addr, align 4
  br label %for.inc.2

for.inc.2:
  %41 = load i32, i32* %n.addr, align 4
  %42 = add nsw i32 %41, 1
  store i32 %42, i32* %n.addr, align 4
  br label %for.cond.2

for.end.2:
  %43 = load i32, i32* %n.addr, align 4
  %44 = call i8* @nish_str_from_i32(i32 %43)
  %45 = call i8* @nish_str_concat(i8* %44, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %46 = load i32, i32* %sum.addr, align 4
  %47 = call i8* @nish_str_from_i32(i32 %46)
  %48 = call i8* @nish_str_concat(i8* %45, i8* %47)
  call void @nish_print(i8* %48)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

ovf.fail:
  %ovf.op = phi i32 [ 0, %entry ], [ 0, %for.body ], [ 0, %for.body.1 ], [ 0, %for.end.1 ], [ 1, %for.body.2 ]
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
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
