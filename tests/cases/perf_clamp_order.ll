@.str.0 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"hello world\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"a [\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"] \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"b [\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"c [\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"d [\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare i64 @llvm.smin.i64(i64, i64) #0
declare i64 @llvm.smax.i64(i64, i64) #0
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #0

define internal noundef i32 @width() #0 {
entry:
  ret i32 6
}

define noundef i32 @nish_main() #1 {
entry:
  %s.addr = alloca i8*, align 8
  %k.addr = alloca i32, align 4
  %a.addr = alloca i8*, align 8
  %m.addr = alloca i32, align 4
  %pick.addr = alloca i1, align 1
  %b.addr = alloca i8*, align 8
  %n.addr = alloca i32, align 4
  %c.addr = alloca i8*, align 8
  %j.addr = alloca i32, align 4
  %d.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [12 x i8] }* @.str.0 to i8*), i8** %s.addr, align 8
  store i32 -3, i32* %k.addr, align 4
  %0 = load i8*, i8** %s.addr, align 8
  %1 = bitcast i8* %0 to i64*
  %2 = load i64, i64* %1, align 8
  %3 = load i32, i32* %k.addr, align 4
  %4 = sext i32 %3 to i64
  %5 = call i64 @llvm.smin.i64(i64 %4, i64 %2)
  %6 = call i64 @llvm.smax.i64(i64 %5, i64 0)
  %7 = load i8*, i8** %s.addr, align 8
  %8 = bitcast i8* %7 to i64*
  %9 = load i64, i64* %8, align 8
  %10 = trunc i64 %9 to i32
  store i32 %10, i32* %k.addr, align 4
  %11 = sext i32 %10 to i64
  %12 = call i64 @llvm.smin.i64(i64 %11, i64 %2)
  %13 = call i64 @llvm.smax.i64(i64 %12, i64 0)
  %14 = call i64 @llvm.smin.i64(i64 %6, i64 %13)
  %15 = call i64 @llvm.smax.i64(i64 %6, i64 %13)
  %16 = sub i64 %15, %14
  %17 = getelementptr inbounds i8, i8* %0, i64 8
  %18 = getelementptr inbounds i8, i8* %17, i64 %14
  %19 = call i8* @nish_str_new(i8* %18, i64 %16)
  store i8* %19, i8** %a.addr, align 8
  %20 = load i8*, i8** %a.addr, align 8
  %21 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.1 to i8*), i8* %20)
  %22 = call i8* @nish_str_concat(i8* %21, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  %23 = load i8*, i8** %a.addr, align 8
  %24 = bitcast i8* %23 to i64*
  %25 = load i64, i64* %24, align 8
  %26 = trunc i64 %25 to i32
  %27 = call i8* @nish_str_from_i32(i32 %26)
  %28 = call i8* @nish_str_concat(i8* %22, i8* %27)
  call void @nish_print(i8* %28)
  store i32 -4, i32* %m.addr, align 4
  store i1 true, i1* %pick.addr, align 1
  %29 = load i8*, i8** %s.addr, align 8
  %30 = bitcast i8* %29 to i64*
  %31 = load i64, i64* %30, align 8
  %32 = load i32, i32* %m.addr, align 4
  %33 = sext i32 %32 to i64
  %34 = call i64 @llvm.smin.i64(i64 %33, i64 %31)
  %35 = call i64 @llvm.smax.i64(i64 %34, i64 0)
  %36 = load i1, i1* %pick.addr, align 1
  br i1 %36, label %cond.true, label %cond.false

cond.true:
  %37 = load i8*, i8** %s.addr, align 8
  %38 = bitcast i8* %37 to i64*
  %39 = load i64, i64* %38, align 8
  %40 = trunc i64 %39 to i32
  store i32 %40, i32* %m.addr, align 4
  br label %cond.end

cond.false:
  %41 = load i8*, i8** %s.addr, align 8
  %42 = bitcast i8* %41 to i64*
  %43 = load i64, i64* %42, align 8
  %44 = trunc i64 %43 to i32
  %45 = sub nsw i32 %44, 1
  store i32 %45, i32* %m.addr, align 4
  br label %cond.end

cond.end:
  %46 = phi i32 [ %40, %cond.true ], [ %45, %cond.false ]
  %47 = sext i32 %46 to i64
  %48 = call i64 @llvm.smin.i64(i64 %47, i64 %31)
  %49 = call i64 @llvm.smax.i64(i64 %48, i64 0)
  %50 = call i64 @llvm.smin.i64(i64 %35, i64 %49)
  %51 = call i64 @llvm.smax.i64(i64 %35, i64 %49)
  %52 = sub i64 %51, %50
  %53 = getelementptr inbounds i8, i8* %29, i64 8
  %54 = getelementptr inbounds i8, i8* %53, i64 %50
  %55 = call i8* @nish_str_new(i8* %54, i64 %52)
  store i8* %55, i8** %b.addr, align 8
  %56 = load i8*, i8** %b.addr, align 8
  %57 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*), i8* %56)
  %58 = call i8* @nish_str_concat(i8* %57, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  %59 = load i8*, i8** %b.addr, align 8
  %60 = bitcast i8* %59 to i64*
  %61 = load i64, i64* %60, align 8
  %62 = trunc i64 %61 to i32
  %63 = call i8* @nish_str_from_i32(i32 %62)
  %64 = call i8* @nish_str_concat(i8* %58, i8* %63)
  call void @nish_print(i8* %64)
  %65 = load i8*, i8** %s.addr, align 8
  %66 = bitcast i8* %65 to i64*
  %67 = load i64, i64* %66, align 8
  %68 = trunc i64 %67 to i32
  store i32 %68, i32* %n.addr, align 4
  %69 = load i8*, i8** %s.addr, align 8
  %70 = bitcast i8* %69 to i64*
  %71 = load i64, i64* %70, align 8
  %72 = load i32, i32* %n.addr, align 4
  %73 = sext i32 %72 to i64
  %74 = call i32 @width()
  %75 = sext i32 %74 to i64
  %76 = call i64 @llvm.smin.i64(i64 %75, i64 %71)
  %77 = call i64 @llvm.smax.i64(i64 %76, i64 0)
  %78 = call i64 @llvm.smin.i64(i64 %73, i64 %77)
  %79 = call i64 @llvm.smax.i64(i64 %73, i64 %77)
  %80 = sub i64 %79, %78
  %81 = getelementptr inbounds i8, i8* %69, i64 8
  %82 = getelementptr inbounds i8, i8* %81, i64 %78
  %83 = call i8* @nish_str_new(i8* %82, i64 %80)
  store i8* %83, i8** %c.addr, align 8
  %84 = load i8*, i8** %c.addr, align 8
  %85 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.4 to i8*), i8* %84)
  %86 = call i8* @nish_str_concat(i8* %85, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  %87 = load i8*, i8** %c.addr, align 8
  %88 = bitcast i8* %87 to i64*
  %89 = load i64, i64* %88, align 8
  %90 = trunc i64 %89 to i32
  %91 = call i8* @nish_str_from_i32(i32 %90)
  %92 = call i8* @nish_str_concat(i8* %86, i8* %91)
  call void @nish_print(i8* %92)
  store i32 -1, i32* %j.addr, align 4
  %93 = load i8*, i8** %s.addr, align 8
  %94 = bitcast i8* %93 to i64*
  %95 = load i64, i64* %94, align 8
  %96 = load i8*, i8** %s.addr, align 8
  %97 = bitcast i8* %96 to i64*
  %98 = load i64, i64* %97, align 8
  %99 = trunc i64 %98 to i32
  store i32 %99, i32* %j.addr, align 4
  %100 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %99, i32 6)
  %101 = extractvalue { i32, i1 } %100, 0
  %102 = extractvalue { i32, i1 } %100, 1
  br i1 %102, label %ovf.fail, label %ovf.ok

ovf.ok:
  %103 = sext i32 %101 to i64
  %104 = call i64 @llvm.smin.i64(i64 %103, i64 %95)
  %105 = call i64 @llvm.smax.i64(i64 %104, i64 0)
  %106 = call i64 @llvm.smin.i64(i64 0, i64 %105)
  %107 = call i64 @llvm.smax.i64(i64 0, i64 %105)
  %108 = sub i64 %107, %106
  %109 = getelementptr inbounds i8, i8* %93, i64 8
  %110 = getelementptr inbounds i8, i8* %109, i64 %106
  %111 = call i8* @nish_str_new(i8* %110, i64 %108)
  store i8* %111, i8** %d.addr, align 8
  %112 = load i8*, i8** %d.addr, align 8
  %113 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.5 to i8*), i8* %112)
  %114 = call i8* @nish_str_concat(i8* %113, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  %115 = load i8*, i8** %d.addr, align 8
  %116 = bitcast i8* %115 to i64*
  %117 = load i64, i64* %116, align 8
  %118 = trunc i64 %117 to i32
  %119 = call i8* @nish_str_from_i32(i32 %118)
  %120 = call i8* @nish_str_concat(i8* %114, i8* %119)
  %121 = call i8* @nish_str_concat(i8* %120, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  %122 = load i32, i32* %j.addr, align 4
  %123 = call i8* @nish_str_from_i32(i32 %122)
  %124 = call i8* @nish_str_concat(i8* %121, i8* %123)
  call void @nish_print(i8* %124)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
