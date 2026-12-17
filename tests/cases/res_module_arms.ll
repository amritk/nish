%struct.Gate = type { i32 }
%struct.nish_result.bool.i32 = type { i1, i1, i32 }

@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ok \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8

declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #2
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #3
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #3

define { i1, i32, i32 } @probe(i32 noundef %n) #0 {
entry:
  %0 = icmp slt i32 %n, 0
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %n, 2
  ret { i1, i32, i32 } %1

if.end:
  %2 = srem i32 %n, 2
  %3 = icmp eq i32 %2, 0
  %4 = zext i1 %3 to i32
  %5 = insertvalue { i1, i32, i32 } { i1 true, i32 undef, i32 undef }, i32 %4, 1
  ret { i1, i32, i32 } %5
}

define noundef nonnull align 8 i8* @show({ i1, i32, i32 } %r) #1 {
entry:
  %nish_result.bool.i32.obj = alloca %struct.nish_result.bool.i32, align 8
  %0 = extractvalue { i1, i32, i32 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i32, i32 } %r, 1
  %3 = trunc i32 %2 to i1
  %4 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 1
  store i1 %3, i1* %4, align 1
  %5 = extractvalue { i1, i32, i32 } %r, 2
  %6 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  br i1 %8, label %cond.true, label %cond.false

cond.true:
  %9 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 1
  %10 = load i1, i1* %9, align 1
  %11 = select i1 %10, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
  %12 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*), i8* %11)
  br label %cond.end

cond.false:
  %13 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 2
  %14 = load i32, i32* %13, align 4
  %15 = call i8* @nish_str_from_i32(i32 %14)
  %16 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* %15)
  br label %cond.end

cond.end:
  %17 = phi i8* [ %12, %cond.true ], [ %16, %cond.false ]
  ret i8* %17
}

define internal { i1, i32, i32 } @shifted(i32 noundef %n) #0 {
entry:
  %nish_result.bool.i32.obj = alloca %struct.nish_result.bool.i32, align 8
  %0 = sub nsw i32 %n, 5
  %1 = call { i1, i32, i32 } @probe(i32 %0)
  %2 = extractvalue { i1, i32, i32 } %1, 0
  %3 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 0
  store i1 %2, i1* %3, align 1
  %4 = extractvalue { i1, i32, i32 } %1, 1
  %5 = trunc i32 %4 to i1
  %6 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 1
  store i1 %5, i1* %6, align 1
  %7 = extractvalue { i1, i32, i32 } %1, 2
  %8 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 2
  store i32 %7, i32* %8, align 4
  %9 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = insertvalue { i1, i32, i32 } undef, i1 %10, 0
  %12 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 2
  %13 = load i32, i32* %12, align 4
  %14 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 1
  %15 = load i1, i1* %14, align 1
  %16 = zext i1 %15 to i32
  %17 = insertvalue { i1, i32, i32 } %11, i32 %16, 1
  %18 = insertvalue { i1, i32, i32 } %17, i32 %13, 2
  ret { i1, i32, i32 } %18
}

define void @Gate.constructor(%struct.Gate* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %limit) #0 {
entry:
  %0 = getelementptr inbounds %struct.Gate, %struct.Gate* %this, i32 0, i32 0
  store i32 %limit, i32* %0, align 4, !tbaa !4
  ret void
}

define { i1, i32, i32 } @Gate.admit(%struct.Gate* noundef nonnull readonly align 8 dereferenceable(4) nocapture %this, i32 noundef %n) #1 {
entry:
  %nish_result.bool.i32.obj = alloca %struct.nish_result.bool.i32, align 8
  %nish_result.bool.i32.obj.1 = alloca %struct.nish_result.bool.i32, align 8
  %0 = getelementptr inbounds %struct.Gate, %struct.Gate* %this, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !4
  %2 = icmp sgt i32 %n, %1
  br i1 %2, label %cond.true, label %cond.false

cond.true:
  %3 = getelementptr inbounds %struct.Gate, %struct.Gate* %this, i32 0, i32 0
  %4 = load i32, i32* %3, align 4, !tbaa !4
  %5 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %n, i32 %4)
  %6 = extractvalue { i32, i1 } %5, 0
  %7 = extractvalue { i32, i1 } %5, 1
  br i1 %7, label %ovf.fail, label %ovf.ok

ovf.ok:
  %8 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 0
  store i1 false, i1* %8, align 1
  %9 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 2
  store i32 %6, i32* %9, align 4
  br label %cond.end

cond.false:
  %10 = getelementptr inbounds %struct.Gate, %struct.Gate* %this, i32 0, i32 0
  %11 = load i32, i32* %10, align 4, !tbaa !4
  %12 = icmp eq i32 %n, %11
  %13 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.1, i32 0, i32 0
  store i1 true, i1* %13, align 1
  %14 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.1, i32 0, i32 1
  store i1 %12, i1* %14, align 1
  br label %cond.end

cond.end:
  %15 = phi %struct.nish_result.bool.i32* [ %nish_result.bool.i32.obj, %ovf.ok ], [ %nish_result.bool.i32.obj.1, %cond.false ]
  %16 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %15, i32 0, i32 0
  %17 = load i1, i1* %16, align 1
  %18 = insertvalue { i1, i32, i32 } undef, i1 %17, 0
  %19 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %15, i32 0, i32 2
  %20 = load i32, i32* %19, align 4
  %21 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %15, i32 0, i32 1
  %22 = load i1, i1* %21, align 1
  %23 = zext i1 %22 to i32
  %24 = insertvalue { i1, i32, i32 } %18, i32 %23, 1
  %25 = insertvalue { i1, i32, i32 } %24, i32 %20, 2
  ret { i1, i32, i32 } %25

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define noundef i32 @nish_main() #1 {
entry:
  %nish_result.bool.i32.obj = alloca %struct.nish_result.bool.i32, align 8
  %nish_result.bool.i32.obj.1 = alloca %struct.nish_result.bool.i32, align 8
  %nish_result.bool.i32.obj.2 = alloca %struct.nish_result.bool.i32, align 8
  %pick.addr = alloca i32, align 4
  %nish_result.bool.i32.obj.3 = alloca %struct.nish_result.bool.i32, align 8
  %nish_result.bool.i32.obj.4 = alloca %struct.nish_result.bool.i32, align 8
  %nish_result.bool.i32.obj.5 = alloca %struct.nish_result.bool.i32, align 8
  %gate.addr = alloca %struct.Gate*, align 8
  %Gate.obj = alloca %struct.Gate, align 8
  %nish_result.bool.i32.obj.6 = alloca %struct.nish_result.bool.i32, align 8
  %nish_result.bool.i32.obj.7 = alloca %struct.nish_result.bool.i32, align 8
  %nish_result.bool.i32.obj.8 = alloca %struct.nish_result.bool.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call { i1, i32, i32 } @probe(i32 4)
  %1 = extractvalue { i1, i32, i32 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i32, i32 } %0, 1
  %4 = trunc i32 %3 to i1
  %5 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 1
  store i1 %4, i1* %5, align 1
  %6 = extractvalue { i1, i32, i32 } %0, 2
  %7 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i32, i32 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 1
  %14 = load i1, i1* %13, align 1
  %15 = zext i1 %14 to i32
  %16 = insertvalue { i1, i32, i32 } %10, i32 %15, 1
  %17 = insertvalue { i1, i32, i32 } %16, i32 %12, 2
  %18 = call i64 @nish_arena_mark()
  %19 = call i8* @show({ i1, i32, i32 } %17)
  %20 = call i8* @nish_arena_keep(i64 %18, i8* %19)
  call void @nish_print(i8* %20)
  %21 = call { i1, i32, i32 } @probe(i32 3)
  %22 = extractvalue { i1, i32, i32 } %21, 0
  %23 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.1, i32 0, i32 0
  store i1 %22, i1* %23, align 1
  %24 = extractvalue { i1, i32, i32 } %21, 1
  %25 = trunc i32 %24 to i1
  %26 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.1, i32 0, i32 1
  store i1 %25, i1* %26, align 1
  %27 = extractvalue { i1, i32, i32 } %21, 2
  %28 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.1, i32 0, i32 2
  store i32 %27, i32* %28, align 4
  %29 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.1, i32 0, i32 0
  %30 = load i1, i1* %29, align 1
  %31 = insertvalue { i1, i32, i32 } undef, i1 %30, 0
  %32 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.1, i32 0, i32 2
  %33 = load i32, i32* %32, align 4
  %34 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.1, i32 0, i32 1
  %35 = load i1, i1* %34, align 1
  %36 = zext i1 %35 to i32
  %37 = insertvalue { i1, i32, i32 } %31, i32 %36, 1
  %38 = insertvalue { i1, i32, i32 } %37, i32 %33, 2
  %39 = call i64 @nish_arena_mark()
  %40 = call i8* @show({ i1, i32, i32 } %38)
  %41 = call i8* @nish_arena_keep(i64 %39, i8* %40)
  call void @nish_print(i8* %41)
  %42 = call { i1, i32, i32 } @probe(i32 -7)
  %43 = extractvalue { i1, i32, i32 } %42, 0
  %44 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.2, i32 0, i32 0
  store i1 %43, i1* %44, align 1
  %45 = extractvalue { i1, i32, i32 } %42, 1
  %46 = trunc i32 %45 to i1
  %47 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.2, i32 0, i32 1
  store i1 %46, i1* %47, align 1
  %48 = extractvalue { i1, i32, i32 } %42, 2
  %49 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.2, i32 0, i32 2
  store i32 %48, i32* %49, align 4
  %50 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.2, i32 0, i32 0
  %51 = load i1, i1* %50, align 1
  %52 = insertvalue { i1, i32, i32 } undef, i1 %51, 0
  %53 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.2, i32 0, i32 2
  %54 = load i32, i32* %53, align 4
  %55 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.2, i32 0, i32 1
  %56 = load i1, i1* %55, align 1
  %57 = zext i1 %56 to i32
  %58 = insertvalue { i1, i32, i32 } %52, i32 %57, 1
  %59 = insertvalue { i1, i32, i32 } %58, i32 %54, 2
  %60 = call i64 @nish_arena_mark()
  %61 = call i8* @show({ i1, i32, i32 } %59)
  %62 = call i8* @nish_arena_keep(i64 %60, i8* %61)
  call void @nish_print(i8* %62)
  store i32 1, i32* %pick.addr, align 4
  %63 = load i32, i32* %pick.addr, align 4
  %64 = call { i1, i32, i32 } @$ref.0.fr1.i32.res.bool.i32.0(i32 %63, i32 10)
  %65 = extractvalue { i1, i32, i32 } %64, 0
  %66 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.3, i32 0, i32 0
  store i1 %65, i1* %66, align 1
  %67 = extractvalue { i1, i32, i32 } %64, 1
  %68 = trunc i32 %67 to i1
  %69 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.3, i32 0, i32 1
  store i1 %68, i1* %69, align 1
  %70 = extractvalue { i1, i32, i32 } %64, 2
  %71 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.3, i32 0, i32 2
  store i32 %70, i32* %71, align 4
  %72 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.3, i32 0, i32 0
  %73 = load i1, i1* %72, align 1
  %74 = insertvalue { i1, i32, i32 } undef, i1 %73, 0
  %75 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.3, i32 0, i32 2
  %76 = load i32, i32* %75, align 4
  %77 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.3, i32 0, i32 1
  %78 = load i1, i1* %77, align 1
  %79 = zext i1 %78 to i32
  %80 = insertvalue { i1, i32, i32 } %74, i32 %79, 1
  %81 = insertvalue { i1, i32, i32 } %80, i32 %76, 2
  %82 = call i64 @nish_arena_mark()
  %83 = call i8* @show({ i1, i32, i32 } %81)
  %84 = call i8* @nish_arena_keep(i64 %82, i8* %83)
  call void @nish_print(i8* %84)
  %85 = load i32, i32* %pick.addr, align 4
  %86 = call { i1, i32, i32 } @apply$fn.16.nish_main$arrow0(i32 12, i32 %85)
  %87 = extractvalue { i1, i32, i32 } %86, 0
  %88 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.4, i32 0, i32 0
  store i1 %87, i1* %88, align 1
  %89 = extractvalue { i1, i32, i32 } %86, 1
  %90 = trunc i32 %89 to i1
  %91 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.4, i32 0, i32 1
  store i1 %90, i1* %91, align 1
  %92 = extractvalue { i1, i32, i32 } %86, 2
  %93 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.4, i32 0, i32 2
  store i32 %92, i32* %93, align 4
  %94 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.4, i32 0, i32 0
  %95 = load i1, i1* %94, align 1
  %96 = insertvalue { i1, i32, i32 } undef, i1 %95, 0
  %97 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.4, i32 0, i32 2
  %98 = load i32, i32* %97, align 4
  %99 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.4, i32 0, i32 1
  %100 = load i1, i1* %99, align 1
  %101 = zext i1 %100 to i32
  %102 = insertvalue { i1, i32, i32 } %96, i32 %101, 1
  %103 = insertvalue { i1, i32, i32 } %102, i32 %98, 2
  %104 = call i64 @nish_arena_mark()
  %105 = call i8* @show({ i1, i32, i32 } %103)
  %106 = call i8* @nish_arena_keep(i64 %104, i8* %105)
  call void @nish_print(i8* %106)
  %107 = call { i1, i32, i32 } @shifted(i32 2)
  %108 = extractvalue { i1, i32, i32 } %107, 0
  %109 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.5, i32 0, i32 0
  store i1 %108, i1* %109, align 1
  %110 = extractvalue { i1, i32, i32 } %107, 1
  %111 = trunc i32 %110 to i1
  %112 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.5, i32 0, i32 1
  store i1 %111, i1* %112, align 1
  %113 = extractvalue { i1, i32, i32 } %107, 2
  %114 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.5, i32 0, i32 2
  store i32 %113, i32* %114, align 4
  %115 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.5, i32 0, i32 0
  %116 = load i1, i1* %115, align 1
  %117 = insertvalue { i1, i32, i32 } undef, i1 %116, 0
  %118 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.5, i32 0, i32 2
  %119 = load i32, i32* %118, align 4
  %120 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.5, i32 0, i32 1
  %121 = load i1, i1* %120, align 1
  %122 = zext i1 %121 to i32
  %123 = insertvalue { i1, i32, i32 } %117, i32 %122, 1
  %124 = insertvalue { i1, i32, i32 } %123, i32 %119, 2
  %125 = call i64 @nish_arena_mark()
  %126 = call i8* @show({ i1, i32, i32 } %124)
  %127 = call i8* @nish_arena_keep(i64 %125, i8* %126)
  call void @nish_print(i8* %127)
  call void @Gate.constructor(%struct.Gate* %Gate.obj, i32 3)
  store %struct.Gate* %Gate.obj, %struct.Gate** %gate.addr, align 8
  %128 = load %struct.Gate*, %struct.Gate** %gate.addr, align 8
  %129 = call { i1, i32, i32 } @Gate.admit(%struct.Gate* %128, i32 3)
  %130 = extractvalue { i1, i32, i32 } %129, 0
  %131 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.6, i32 0, i32 0
  store i1 %130, i1* %131, align 1
  %132 = extractvalue { i1, i32, i32 } %129, 1
  %133 = trunc i32 %132 to i1
  %134 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.6, i32 0, i32 1
  store i1 %133, i1* %134, align 1
  %135 = extractvalue { i1, i32, i32 } %129, 2
  %136 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.6, i32 0, i32 2
  store i32 %135, i32* %136, align 4
  %137 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.6, i32 0, i32 0
  %138 = load i1, i1* %137, align 1
  %139 = insertvalue { i1, i32, i32 } undef, i1 %138, 0
  %140 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.6, i32 0, i32 2
  %141 = load i32, i32* %140, align 4
  %142 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.6, i32 0, i32 1
  %143 = load i1, i1* %142, align 1
  %144 = zext i1 %143 to i32
  %145 = insertvalue { i1, i32, i32 } %139, i32 %144, 1
  %146 = insertvalue { i1, i32, i32 } %145, i32 %141, 2
  %147 = call i64 @nish_arena_mark()
  %148 = call i8* @show({ i1, i32, i32 } %146)
  %149 = call i8* @nish_arena_keep(i64 %147, i8* %148)
  call void @nish_print(i8* %149)
  %150 = load %struct.Gate*, %struct.Gate** %gate.addr, align 8
  %151 = call { i1, i32, i32 } @Gate.admit(%struct.Gate* %150, i32 1)
  %152 = extractvalue { i1, i32, i32 } %151, 0
  %153 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.7, i32 0, i32 0
  store i1 %152, i1* %153, align 1
  %154 = extractvalue { i1, i32, i32 } %151, 1
  %155 = trunc i32 %154 to i1
  %156 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.7, i32 0, i32 1
  store i1 %155, i1* %156, align 1
  %157 = extractvalue { i1, i32, i32 } %151, 2
  %158 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.7, i32 0, i32 2
  store i32 %157, i32* %158, align 4
  %159 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.7, i32 0, i32 0
  %160 = load i1, i1* %159, align 1
  %161 = insertvalue { i1, i32, i32 } undef, i1 %160, 0
  %162 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.7, i32 0, i32 2
  %163 = load i32, i32* %162, align 4
  %164 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.7, i32 0, i32 1
  %165 = load i1, i1* %164, align 1
  %166 = zext i1 %165 to i32
  %167 = insertvalue { i1, i32, i32 } %161, i32 %166, 1
  %168 = insertvalue { i1, i32, i32 } %167, i32 %163, 2
  %169 = call i64 @nish_arena_mark()
  %170 = call i8* @show({ i1, i32, i32 } %168)
  %171 = call i8* @nish_arena_keep(i64 %169, i8* %170)
  call void @nish_print(i8* %171)
  %172 = load %struct.Gate*, %struct.Gate** %gate.addr, align 8
  %173 = call { i1, i32, i32 } @Gate.admit(%struct.Gate* %172, i32 9)
  %174 = extractvalue { i1, i32, i32 } %173, 0
  %175 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.8, i32 0, i32 0
  store i1 %174, i1* %175, align 1
  %176 = extractvalue { i1, i32, i32 } %173, 1
  %177 = trunc i32 %176 to i1
  %178 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.8, i32 0, i32 1
  store i1 %177, i1* %178, align 1
  %179 = extractvalue { i1, i32, i32 } %173, 2
  %180 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.8, i32 0, i32 2
  store i32 %179, i32* %180, align 4
  %181 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.8, i32 0, i32 0
  %182 = load i1, i1* %181, align 1
  %183 = insertvalue { i1, i32, i32 } undef, i1 %182, 0
  %184 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.8, i32 0, i32 2
  %185 = load i32, i32* %184, align 4
  %186 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj.8, i32 0, i32 1
  %187 = load i1, i1* %186, align 1
  %188 = zext i1 %187 to i32
  %189 = insertvalue { i1, i32, i32 } %183, i32 %188, 1
  %190 = insertvalue { i1, i32, i32 } %189, i32 %185, 2
  %191 = call i64 @nish_arena_mark()
  %192 = call i8* @show({ i1, i32, i32 } %190)
  %193 = call i8* @nish_arena_keep(i64 %191, i8* %192)
  call void @nish_print(i8* %193)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal { i1, i32, i32 } @nish_main$arrow0(i32 noundef %$a0, i32 noundef %pick) #0 {
entry:
  %nish_result.bool.i32.obj = alloca %struct.nish_result.bool.i32, align 8
  %0 = call { i1, i32, i32 } @$ref.0.fr1.i32.res.bool.i32.0(i32 %pick, i32 %$a0)
  %1 = extractvalue { i1, i32, i32 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i32, i32 } %0, 1
  %4 = trunc i32 %3 to i1
  %5 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 1
  store i1 %4, i1* %5, align 1
  %6 = extractvalue { i1, i32, i32 } %0, 2
  %7 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i32, i32 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 1
  %14 = load i1, i1* %13, align 1
  %15 = zext i1 %14 to i32
  %16 = insertvalue { i1, i32, i32 } %10, i32 %15, 1
  %17 = insertvalue { i1, i32, i32 } %16, i32 %12, 2
  ret { i1, i32, i32 } %17
}

define internal { i1, i32, i32 } @apply$fn.16.nish_main$arrow0(i32 noundef %n, i32 noundef %cap.0) #1 {
entry:
  %nish_result.bool.i32.obj = alloca %struct.nish_result.bool.i32, align 8
  %0 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %n, i32 1)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  %3 = call { i1, i32, i32 } @nish_main$arrow0(i32 %1, i32 %cap.0)
  %4 = extractvalue { i1, i32, i32 } %3, 0
  %5 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = extractvalue { i1, i32, i32 } %3, 1
  %7 = trunc i32 %6 to i1
  %8 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 1
  store i1 %7, i1* %8, align 1
  %9 = extractvalue { i1, i32, i32 } %3, 2
  %10 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 2
  store i32 %9, i32* %10, align 4
  %11 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 0
  %12 = load i1, i1* %11, align 1
  %13 = insertvalue { i1, i32, i32 } undef, i1 %12, 0
  %14 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 2
  %15 = load i32, i32* %14, align 4
  %16 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 1
  %17 = load i1, i1* %16, align 1
  %18 = zext i1 %17 to i32
  %19 = insertvalue { i1, i32, i32 } %13, i32 %18, 1
  %20 = insertvalue { i1, i32, i32 } %19, i32 %15, 2
  ret { i1, i32, i32 } %20

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal { i1, i32, i32 } @$ref.0.fr1.i32.res.bool.i32.0(i32 noundef %$t, i32 noundef %$a0) #0 {
entry:
  %nish_result.bool.i32.obj = alloca %struct.nish_result.bool.i32, align 8
  %0 = call { i1, i32, i32 } @probe(i32 %$a0)
  %1 = extractvalue { i1, i32, i32 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i32, i32 } %0, 1
  %4 = trunc i32 %3 to i1
  %5 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 1
  store i1 %4, i1* %5, align 1
  %6 = extractvalue { i1, i32, i32 } %0, 2
  %7 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i32, i32 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = getelementptr inbounds %struct.nish_result.bool.i32, %struct.nish_result.bool.i32* %nish_result.bool.i32.obj, i32 0, i32 1
  %14 = load i1, i1* %13, align 1
  %15 = zext i1 %14 to i32
  %16 = insertvalue { i1, i32, i32 } %10, i32 %15, 1
  %17 = insertvalue { i1, i32, i32 } %16, i32 %12, 2
  ret { i1, i32, i32 } %17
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

!llvm.module.flags = !{!5, !6, !7, !8, !9}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"Gate", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{i32 8, !"cf-protection-branch", i32 1}
!6 = !{i32 8, !"cf-protection-return", i32 1}
!7 = !{i32 8, !"branch-target-enforcement", i32 1}
!8 = !{i32 8, !"sign-return-address", i32 1}
!9 = !{i32 4, !"probe-stack", !"inline-asm"}
