%struct.nish_result.i32.str = type { i1, i32, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"bad \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #3
declare noundef i64 @nish_arena_mark() #3
declare void @nish_arena_release(i64 noundef) #3
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #3
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #5

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #6 {
entry:
  %size.p7 = add i64 %size, 7
  %size.aligned = and i64 %size.p7, -8
  %off.ptr = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %off = load i64, i64* %off.ptr, align 8
  %new.off = add i64 %off, %size.aligned
  %cap.ptr = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 2
  %cap = load i64, i64* %cap.ptr, align 8
  %fits = icmp ule i64 %new.off, %cap
  br i1 %fits, label %fast, label %slow

fast:
  store i64 %new.off, i64* %off.ptr, align 8
  %buf.ptr = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %buf = load i8*, i8** %buf.ptr, align 8
  %obj = getelementptr inbounds i8, i8* %buf, i64 %off
  ret i8* %obj

slow:
  %grown = call i8* @nish_arena_grow(i64 %size.aligned)
  ret i8* %grown
}

define internal { i1, i64, i8* } @parse(i32 noundef %n) #0 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.1 = alloca %struct.nish_result.i32.str, align 8
  %0 = icmp sgt i32 %n, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 true, i1* %1, align 1
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %n, i32* %2, align 4
  br label %cond.end

cond.false:
  %3 = call i8* @nish_str_from_i32(i32 %n)
  %4 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* %3)
  %5 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 false, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  store i8* %4, i8** %6, align 8
  br label %cond.end

cond.end:
  %7 = phi %struct.nish_result.i32.str* [ %nish_result.i32.str.obj, %cond.true ], [ %nish_result.i32.str.obj.1, %cond.false ]
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %7, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i64, i8* } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %7, i32 0, i32 2
  %12 = load i8*, i8** %11, align 8
  %13 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %7, i32 0, i32 1
  %14 = load i32, i32* %13, align 4
  %15 = zext i32 %14 to i64
  %16 = insertvalue { i1, i64, i8* } %10, i64 %15, 1
  %17 = insertvalue { i1, i64, i8* } %16, i8* %12, 2
  ret { i1, i64, i8* } %17
}

define internal noundef i32 @take({ i1, i64, i8* } %r) #1 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %0 = extractvalue { i1, i64, i8* } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i64, i8* } %r, 1
  %3 = trunc i64 %2 to i32
  %4 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %3, i32* %4, align 4
  %5 = extractvalue { i1, i64, i8* } %r, 2
  %6 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %5, i8** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = call i1 @llvm.expect.i1(i1 %8, i1 true)
  br i1 %9, label %cond.true, label %cond.false

cond.true:
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  %11 = load i32, i32* %10, align 4
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %12 = phi i32 [ %11, %cond.true ], [ -1, %cond.false ]
  ret i32 %12
}

define noundef i32 @nish_main() #0 {
entry:
  %total.addr = alloca i32, align 4
  %r.addr = alloca %struct.nish_result.i32.str*, align 8
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.1 = alloca %struct.nish_result.i32.str, align 8
  %s.addr = alloca %struct.nish_result.i32.str*, align 8
  %nish_result.i32.str.obj.2 = alloca %struct.nish_result.i32.str, align 8
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  store i32 0, i32* %total.addr, align 4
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
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj, %struct.nish_result.i32.str** %r.addr, align 8
  %8 = load i32, i32* %total.addr, align 4
  %9 = icmp eq i32 %8, 0
  br i1 %9, label %if.then, label %if.end

if.then:
  %10 = load i32, i32* %total.addr, align 4
  %11 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %11, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  %14 = insertvalue { i1, i64, i8* } undef, i1 %13, 0
  %15 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %11, i32 0, i32 2
  %16 = load i8*, i8** %15, align 8
  %17 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %11, i32 0, i32 1
  %18 = load i32, i32* %17, align 4
  %19 = zext i32 %18 to i64
  %20 = insertvalue { i1, i64, i8* } %14, i64 %19, 1
  %21 = insertvalue { i1, i64, i8* } %20, i8* %16, 2
  %22 = call i32 @take({ i1, i64, i8* } %21)
  %23 = add nsw i32 %10, %22
  store i32 %23, i32* %total.addr, align 4
  br label %if.end

if.end:
  %24 = call { i1, i64, i8* } @parse(i32 2)
  %25 = extractvalue { i1, i64, i8* } %24, 0
  %26 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 %25, i1* %26, align 1
  %27 = extractvalue { i1, i64, i8* } %24, 1
  %28 = trunc i64 %27 to i32
  %29 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  store i32 %28, i32* %29, align 4
  %30 = extractvalue { i1, i64, i8* } %24, 2
  %31 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  store i8* %30, i8** %31, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, %struct.nish_result.i32.str** %r.addr, align 8
  %32 = load i32, i32* %total.addr, align 4
  %33 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %34 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %33, i32 0, i32 0
  %35 = load i1, i1* %34, align 1
  %36 = insertvalue { i1, i64, i8* } undef, i1 %35, 0
  %37 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %33, i32 0, i32 2
  %38 = load i8*, i8** %37, align 8
  %39 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %33, i32 0, i32 1
  %40 = load i32, i32* %39, align 4
  %41 = zext i32 %40 to i64
  %42 = insertvalue { i1, i64, i8* } %36, i64 %41, 1
  %43 = insertvalue { i1, i64, i8* } %42, i8* %38, 2
  %44 = call i32 @take({ i1, i64, i8* } %43)
  %45 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %32, i32 %44)
  %46 = extractvalue { i32, i1 } %45, 0
  %47 = extractvalue { i32, i1 } %45, 1
  br i1 %47, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %46, i32* %total.addr, align 4
  %48 = call { i1, i64, i8* } @parse(i32 -3)
  %49 = extractvalue { i1, i64, i8* } %48, 0
  %50 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 0
  store i1 %49, i1* %50, align 1
  %51 = extractvalue { i1, i64, i8* } %48, 1
  %52 = trunc i64 %51 to i32
  %53 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 1
  store i32 %52, i32* %53, align 4
  %54 = extractvalue { i1, i64, i8* } %48, 2
  %55 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 2
  store i8* %54, i8** %55, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, %struct.nish_result.i32.str** %s.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %while.cond

while.cond:
  %56 = load i32, i32* %i.addr, align 4
  %57 = icmp slt i32 %56, 3
  br i1 %57, label %while.body, label %while.end

while.body:
  %58 = load i32, i32* %total.addr, align 4
  %59 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %s.addr, align 8
  %60 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %59, i32 0, i32 0
  %61 = load i1, i1* %60, align 1
  %62 = insertvalue { i1, i64, i8* } undef, i1 %61, 0
  %63 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %59, i32 0, i32 2
  %64 = load i8*, i8** %63, align 8
  %65 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %59, i32 0, i32 1
  %66 = load i32, i32* %65, align 4
  %67 = zext i32 %66 to i64
  %68 = insertvalue { i1, i64, i8* } %62, i64 %67, 1
  %69 = insertvalue { i1, i64, i8* } %68, i8* %64, 2
  %70 = call i32 @take({ i1, i64, i8* } %69)
  %71 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %58, i32 %70)
  %72 = extractvalue { i32, i1 } %71, 0
  %73 = extractvalue { i32, i1 } %71, 1
  br i1 %73, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %72, i32* %total.addr, align 4
  %74 = load i32, i32* %i.addr, align 4
  %75 = call { i1, i64, i8* } @parse(i32 %74)
  %76 = call i8* @nish_alloc_struct(i64 16)
  %77 = bitcast i8* %76 to %struct.nish_result.i32.str*
  %78 = extractvalue { i1, i64, i8* } %75, 0
  %79 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %77, i32 0, i32 0
  store i1 %78, i1* %79, align 1
  %80 = extractvalue { i1, i64, i8* } %75, 1
  %81 = trunc i64 %80 to i32
  %82 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %77, i32 0, i32 1
  store i32 %81, i32* %82, align 4
  %83 = extractvalue { i1, i64, i8* } %75, 2
  %84 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %77, i32 0, i32 2
  store i8* %83, i8** %84, align 8
  store %struct.nish_result.i32.str* %77, %struct.nish_result.i32.str** %s.addr, align 8
  %85 = load i32, i32* %i.addr, align 4
  %86 = add nsw i32 %85, 1
  store i32 %86, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %87 = load i32, i32* %total.addr, align 4
  %88 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %s.addr, align 8
  %89 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %88, i32 0, i32 0
  %90 = load i1, i1* %89, align 1
  %91 = insertvalue { i1, i64, i8* } undef, i1 %90, 0
  %92 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %88, i32 0, i32 2
  %93 = load i8*, i8** %92, align 8
  %94 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %88, i32 0, i32 1
  %95 = load i32, i32* %94, align 4
  %96 = zext i32 %95 to i64
  %97 = insertvalue { i1, i64, i8* } %91, i64 %96, 1
  %98 = insertvalue { i1, i64, i8* } %97, i8* %93, 2
  %99 = call i32 @take({ i1, i64, i8* } %98)
  %100 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %87, i32 %99)
  %101 = extractvalue { i32, i1 } %100, 0
  %102 = extractvalue { i32, i1 } %100, 1
  br i1 %102, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %101, i32* %total.addr, align 4
  %103 = load i32, i32* %total.addr, align 4
  %104 = call i8* @nish_str_from_i32(i32 %103)
  call void @nish_print(i8* %104)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
