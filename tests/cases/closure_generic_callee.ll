@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"!\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"hi\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8

declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare extern_weak void @nish_panic_overflow(i32 noundef) #2
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #3

define noundef i32 @nish_main() #0 {
entry:
  %k.addr = alloca i32, align 4
  %add.addr = alloca { i32, [1 x i64] }, align 8
  %s.addr = alloca i8*, align 8
  %n.addr = alloca i32, align 4
  %label.addr = alloca { i32, [1 x i64] }, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i32 5, i32* %k.addr, align 4
  %0 = insertvalue { i32, [1 x i64] } zeroinitializer, i32 1, 0
  %1 = load i32, i32* %k.addr, align 4
  %2 = zext i32 %1 to i64
  %3 = insertvalue { i32, [1 x i64] } %0, i64 %2, 1, 0
  store { i32, [1 x i64] } %3, { i32, [1 x i64] }* %add.addr, align 8
  %4 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %add.addr, align 8
  %5 = call i32 @apply$i32$fn.ref.0({ i32, [1 x i64] } %4, i32 3)
  %6 = call i8* @nish_str_from_i32(i32 %5)
  call void @nish_print(i8* %6)
  store i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*), i8** %s.addr, align 8
  %7 = load i8*, i8** %s.addr, align 8
  %8 = call i64 @nish_arena_mark()
  %9 = call i8* @apply$str$fn.16.nish_main$arrow1(i8* bitcast ({ i64, [3 x i8] }* @.str.1 to i8*), i8* %7)
  %10 = call i8* @nish_arena_keep(i64 %8, i8* %9)
  call void @nish_print(i8* %10)
  store i32 2, i32* %n.addr, align 4
  %11 = insertvalue { i32, [1 x i64] } zeroinitializer, i32 1, 0
  %12 = load i32, i32* %n.addr, align 4
  %13 = zext i32 %12 to i64
  %14 = insertvalue { i32, [1 x i64] } %11, i64 %13, 1, 0
  store { i32, [1 x i64] } %14, { i32, [1 x i64] }* %label.addr, align 8
  %15 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %label.addr, align 8
  %16 = call i64 @nish_arena_mark()
  %17 = call i8* @derive$i32$str({ i32, [1 x i64] } %15, i32 7)
  %18 = call i8* @nish_arena_keep(i64 %16, i8* %17)
  call void @nish_print(i8* %18)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal noundef i32 @nish_main$arrow0(i32 noundef %x, i32 noundef %k) #0 {
entry:
  %0 = icmp slt i32 %x, 1000
  br i1 %0, label %land.rhs, label %land.end

land.rhs:
  %1 = icmp sgt i32 %x, -1000
  br label %land.end

land.end:
  %2 = phi i1 [ false, %entry ], [ %1, %land.rhs ]
  br i1 %2, label %cond.true, label %cond.false

cond.true:
  %3 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %x, i32 %k)
  %4 = extractvalue { i32, i1 } %3, 0
  %5 = extractvalue { i32, i1 } %3, 1
  br i1 %5, label %ovf.fail, label %ovf.ok

ovf.ok:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %6 = phi i32 [ %4, %ovf.ok ], [ 0, %cond.false ]
  ret i32 %6

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef nonnull align 8 i8* @nish_main$arrow1(i8* noundef nonnull noalias readonly align 8 nocapture %t, i8* noundef nonnull noalias readonly align 8 nocapture %s) #0 {
entry:
  %0 = call i8* @nish_str_concat(i8* %t, i8* %s)
  ret i8* %0
}

define internal noundef nonnull align 8 i8* @nish_main$arrow2(i32 noundef %x, i32 noundef %n) #0 {
entry:
  %0 = call i8* @nish_str_from_i32(i32 %x)
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %2 = call i8* @nish_str_from_i32(i32 %n)
  %3 = call i8* @nish_str_concat(i8* %1, i8* %2)
  ret i8* %3
}

define internal noundef i32 @apply$i32$fn.ref.0({ i32, [1 x i64] } noundef %f, i32 noundef %x) #0 {
entry:
  %0 = call i32 @$ref.0.fr1.i32.i32.0({ i32, [1 x i64] } %f, i32 %x)
  ret i32 %0
}

define internal noundef nonnull align 8 i8* @apply$str$fn.16.nish_main$arrow1(i8* noundef nonnull noalias readonly align 8 %x, i8* noundef nonnull noalias readonly align 8 nocapture %cap.0) #0 {
entry:
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @nish_main$arrow1(i8* %x, i8* %cap.0)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  ret i8* %2
}

define internal noundef nonnull align 8 i8* @derive$i32$str({ i32, [1 x i64] } noundef %d, i32 noundef %ctx) #0 {
entry:
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @$ref.0.fr1.i32.str.1({ i32, [1 x i64] } %d, i32 %ctx)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  ret i8* %2
}

define internal noundef i32 @$ref.0.fr1.i32.i32.0({ i32, [1 x i64] } %$env, i32 noundef %$a0) #0 {
entry:
  %$t = extractvalue { i32, [1 x i64] } %$env, 0
  %0 = extractvalue { i32, [1 x i64] } %$env, 1, 0
  %1 = trunc i64 %0 to i32
  %2 = call i32 @nish_main$arrow0(i32 %$a0, i32 %1)
  ret i32 %2
}

define internal noundef nonnull align 8 i8* @$ref.0.fr1.i32.str.1({ i32, [1 x i64] } %$env, i32 noundef %$a0) #0 {
entry:
  %$t = extractvalue { i32, [1 x i64] } %$env, 0
  %0 = extractvalue { i32, [1 x i64] } %$env, 1, 0
  %1 = trunc i64 %0 to i32
  %2 = call i64 @nish_arena_mark()
  %3 = call i8* @nish_main$arrow2(i32 %$a0, i32 %1)
  %4 = call i8* @nish_arena_keep(i64 %2, i8* %3)
  ret i8* %4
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
