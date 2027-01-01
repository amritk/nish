%struct.nish_result.i32.str = type { i1, i32, i8* }

@.str.0 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"negative\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"abc\00" }, align 8

declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_panic_index(i64 noundef, i64 noundef) #2
declare extern_weak void @nish_panic_overflow(i32 noundef) #2
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #3

define internal { i1, i64, i8* } @parse(i32 noundef %n) #0 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.1 = alloca %struct.nish_result.i32.str, align 8
  %0 = icmp slt i32 %n, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 false, i1* %1, align 1
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* bitcast ({ i64, [9 x i8] }* @.str.0 to i8*), i8** %2, align 8
  br label %cond.end

cond.false:
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 true, i1* %3, align 1
  %4 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  store i32 %n, i32* %4, align 4
  br label %cond.end

cond.end:
  %5 = phi %struct.nish_result.i32.str* [ %nish_result.i32.str.obj, %cond.true ], [ %nish_result.i32.str.obj.1, %cond.false ]
  %6 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %5, i32 0, i32 0
  %7 = load i1, i1* %6, align 1
  %8 = insertvalue { i1, i64, i8* } undef, i1 %7, 0
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %5, i32 0, i32 2
  %10 = load i8*, i8** %9, align 8
  %11 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %5, i32 0, i32 1
  %12 = load i32, i32* %11, align 4
  %13 = zext i32 %12 to i64
  %14 = insertvalue { i1, i64, i8* } %8, i64 %13, 1
  %15 = insertvalue { i1, i64, i8* } %14, i8* %10, 2
  ret { i1, i64, i8* } %15
}

define internal noundef i32 @read$(i8* noundef nonnull noalias readonly align 8 nocapture %s, i32 noundef %i) #1 {
entry:
  %v.addr = alloca i32, align 4
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %0 = call { i1, i64, i8* } @parse(i32 1)
  %1 = extractvalue { i1, i64, i8* } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i64, i8* } %0, 1
  %4 = trunc i64 %3 to i32
  %5 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %4, i32* %5, align 4
  %6 = extractvalue { i1, i64, i8* } %0, 2
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %6, i8** %7, align 8
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  br i1 %9, label %res.ok, label %res.alt

res.ok:
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  %11 = load i32, i32* %10, align 4
  br label %res.end

res.alt:
  %12 = sext i32 %i to i64
  %13 = bitcast i8* %s to i64*
  %14 = load i64, i64* %13, align 8
  %15 = icmp ult i64 %12, %14
  br i1 %15, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %12, i64 %14)
  unreachable

bounds.ok:
  %16 = getelementptr inbounds i8, i8* %s, i64 8
  %17 = getelementptr inbounds i8, i8* %16, i64 %12
  %18 = load i8, i8* %17, align 1
  %19 = zext i8 %18 to i32
  br label %res.end

res.end:
  %20 = phi i32 [ %11, %res.ok ], [ %19, %bounds.ok ]
  store i32 %20, i32* %v.addr, align 4
  %21 = load i32, i32* %v.addr, align 4
  %22 = sext i32 %i to i64
  %23 = bitcast i8* %s to i64*
  %24 = load i64, i64* %23, align 8
  %25 = icmp ult i64 %22, %24
  br i1 %25, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %22, i64 %24)
  unreachable

bounds.ok.1:
  %26 = getelementptr inbounds i8, i8* %s, i64 8
  %27 = getelementptr inbounds i8, i8* %26, i64 %22
  %28 = load i8, i8* %27, align 1
  %29 = zext i8 %28 to i32
  %30 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %21, i32 %29)
  %31 = extractvalue { i32, i1 } %30, 0
  %32 = extractvalue { i32, i1 } %30, 1
  br i1 %32, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %31

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @nish_main() #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @read$(i8* bitcast ({ i64, [4 x i8] }* @.str.1 to i8*), i32 50)
  %1 = call i8* @nish_str_from_i32(i32 %0)
  call void @nish_print(i8* %1)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
