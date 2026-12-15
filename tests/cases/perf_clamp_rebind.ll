@.str.0 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"hi\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"hello world\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"a [\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"] \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"b [\00" }, align 8

declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare i64 @llvm.smin.i64(i64, i64) #2
declare i64 @llvm.smax.i64(i64, i64) #2

define noundef i32 @nish_main() #0 {
entry:
  %s.addr = alloca i8*, align 8
  %long.addr = alloca i8*, align 8
  %n.addr = alloca i32, align 4
  %a.addr = alloca i8*, align 8
  %u.addr = alloca i8*, align 8
  %b.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [3 x i8] }* @.str.0 to i8*), i8** %s.addr, align 8
  store i8* bitcast ({ i64, [12 x i8] }* @.str.1 to i8*), i8** %long.addr, align 8
  store i32 0, i32* %n.addr, align 4
  %0 = load i8*, i8** %s.addr, align 8
  %1 = bitcast i8* %0 to i64*
  %2 = load i64, i64* %1, align 8
  %3 = load i8*, i8** %long.addr, align 8
  store i8* %3, i8** %s.addr, align 8
  %4 = bitcast i8* %3 to i64*
  %5 = load i64, i64* %4, align 8
  %6 = trunc i64 %5 to i32
  %7 = icmp sgt i32 %6, 0
  br i1 %7, label %cond.true, label %cond.false

cond.true:
  %8 = load i8*, i8** %s.addr, align 8
  %9 = bitcast i8* %8 to i64*
  %10 = load i64, i64* %9, align 8
  %11 = trunc i64 %10 to i32
  store i32 %11, i32* %n.addr, align 4
  br label %cond.end

cond.false:
  store i32 0, i32* %n.addr, align 4
  br label %cond.end

cond.end:
  %12 = phi i32 [ %11, %cond.true ], [ 0, %cond.false ]
  %13 = sext i32 %12 to i64
  %14 = call i64 @llvm.smin.i64(i64 %13, i64 %2)
  %15 = call i64 @llvm.smax.i64(i64 %14, i64 0)
  %16 = load i32, i32* %n.addr, align 4
  %17 = sext i32 %16 to i64
  %18 = call i64 @llvm.smin.i64(i64 %17, i64 %2)
  %19 = call i64 @llvm.smax.i64(i64 %18, i64 0)
  %20 = call i64 @llvm.smin.i64(i64 %15, i64 %19)
  %21 = call i64 @llvm.smax.i64(i64 %15, i64 %19)
  %22 = sub i64 %21, %20
  %23 = getelementptr inbounds i8, i8* %0, i64 8
  %24 = getelementptr inbounds i8, i8* %23, i64 %20
  %25 = call i8* @nish_str_new(i8* %24, i64 %22)
  store i8* %25, i8** %a.addr, align 8
  %26 = load i8*, i8** %a.addr, align 8
  %27 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*), i8* %26)
  %28 = call i8* @nish_str_concat(i8* %27, i8* bitcast ({ i64, [3 x i8] }* @.str.3 to i8*))
  %29 = load i8*, i8** %a.addr, align 8
  %30 = bitcast i8* %29 to i64*
  %31 = load i64, i64* %30, align 8
  %32 = trunc i64 %31 to i32
  %33 = call i8* @nish_str_from_i32(i32 %32)
  %34 = call i8* @nish_str_concat(i8* %28, i8* %33)
  call void @nish_print(i8* %34)
  store i8* bitcast ({ i64, [3 x i8] }* @.str.0 to i8*), i8** %u.addr, align 8
  %35 = load i8*, i8** %u.addr, align 8
  %36 = bitcast i8* %35 to i64*
  %37 = load i64, i64* %36, align 8
  %38 = load i8*, i8** %long.addr, align 8
  store i8* %38, i8** %u.addr, align 8
  %39 = bitcast i8* %38 to i64*
  %40 = load i64, i64* %39, align 8
  %41 = trunc i64 %40 to i32
  %42 = sext i32 %41 to i64
  %43 = call i64 @llvm.smin.i64(i64 %42, i64 %37)
  %44 = call i64 @llvm.smax.i64(i64 %43, i64 0)
  %45 = call i64 @llvm.smin.i64(i64 0, i64 %44)
  %46 = call i64 @llvm.smax.i64(i64 0, i64 %44)
  %47 = sub i64 %46, %45
  %48 = getelementptr inbounds i8, i8* %35, i64 8
  %49 = getelementptr inbounds i8, i8* %48, i64 %45
  %50 = call i8* @nish_str_new(i8* %49, i64 %47)
  store i8* %50, i8** %b.addr, align 8
  %51 = load i8*, i8** %b.addr, align 8
  %52 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.4 to i8*), i8* %51)
  %53 = call i8* @nish_str_concat(i8* %52, i8* bitcast ({ i64, [3 x i8] }* @.str.3 to i8*))
  %54 = load i8*, i8** %b.addr, align 8
  %55 = bitcast i8* %54 to i64*
  %56 = load i64, i64* %55, align 8
  %57 = trunc i64 %56 to i32
  %58 = call i8* @nish_str_from_i32(i32 %57)
  %59 = call i8* @nish_str_concat(i8* %53, i8* %58)
  call void @nish_print(i8* %59)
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
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
