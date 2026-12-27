@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"abc\00" }, align 8

declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare void @nish_panic_index(i64 noundef, i64 noundef) #2

define noundef i32 @nish_main() #0 {
entry:
  %s.addr = alloca i8*, align 8
  %k.addr = alloca i32, align 4
  %n.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*), i8** %s.addr, align 8
  store i32 2, i32* %k.addr, align 4
  store i32 0, i32* %n.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i8*, i8** %s.addr, align 8
  %1 = load i32, i32* %k.addr, align 4
  %2 = sext i32 %1 to i64
  %3 = bitcast i8* %0 to i64*
  %4 = load i64, i64* %3, align 8
  %5 = icmp ult i64 %2, %4
  br i1 %5, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %2, i64 %4)
  unreachable

bounds.ok:
  %6 = getelementptr inbounds i8, i8* %0, i64 8
  %7 = getelementptr inbounds i8, i8* %6, i64 %2
  %8 = load i8, i8* %7, align 1
  %9 = zext i8 %8 to i32
  %10 = icmp sgt i32 %9, 0
  br i1 %10, label %land.rhs, label %land.end

land.rhs:
  %11 = load i32, i32* %n.addr, align 4
  %12 = icmp slt i32 %11, 10
  br label %land.end

land.end:
  %13 = phi i1 [ false, %bounds.ok ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %n.addr, align 4
  %15 = icmp eq i32 %14, 0
  br i1 %15, label %if.then, label %if.end

if.then:
  store i32 100, i32* %k.addr, align 4
  br label %for.end

if.end:
  br label %for.inc

for.inc:
  %16 = load i32, i32* %n.addr, align 4
  %17 = add nsw i32 %16, 1
  store i32 %17, i32* %n.addr, align 4
  br label %for.cond

for.end:
  %18 = load i8*, i8** %s.addr, align 8
  %19 = load i32, i32* %k.addr, align 4
  %20 = sext i32 %19 to i64
  %21 = bitcast i8* %18 to i64*
  %22 = load i64, i64* %21, align 8
  %23 = icmp ult i64 %20, %22
  br i1 %23, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %20, i64 %22)
  unreachable

bounds.ok.1:
  %24 = getelementptr inbounds i8, i8* %18, i64 8
  %25 = getelementptr inbounds i8, i8* %24, i64 %20
  %26 = load i8, i8* %25, align 1
  %27 = zext i8 %26 to i32
  %28 = call i8* @nish_str_from_i32(i32 %27)
  call void @nish_print(i8* %28)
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

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
