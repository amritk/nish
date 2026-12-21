%struct.nish_result.i32.i32 = type { i1, i32, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"after while: \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ok \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"after for: \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #3 {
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

define internal { i1, i32, i32 } @pick(i32 noundef %i, i32 noundef %j) #0 {
entry:
  %0 = icmp slt i32 %j, 2
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = mul nsw i32 %i, 10
  %2 = add nsw i32 %1, %j
  %3 = insertvalue { i1, i32, i32 } { i1 true, i32 undef, i32 undef }, i32 %2, 1
  ret { i1, i32, i32 } %3

if.end:
  %4 = sub nsw i32 0, %i
  %5 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %4, 2
  ret { i1, i32, i32 } %5
}

define noundef i32 @nish_main() #1 {
entry:
  %ok.addr = alloca %struct.nish_result.i32.i32*, align 8
  %nish_result.i32.i32.obj = alloca %struct.nish_result.i32.i32, align 8
  %n.addr = alloca i32, align 4
  %err.addr = alloca %struct.nish_result.i32.i32*, align 8
  %nish_result.i32.i32.obj.1 = alloca %struct.nish_result.i32.i32, align 8
  %i.addr = alloca i32, align 4
  %j.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call { i1, i32, i32 } @pick(i32 0, i32 0)
  %1 = extractvalue { i1, i32, i32 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i32, i32 } %0, 1
  %4 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  store i32 %3, i32* %4, align 4
  %5 = extractvalue { i1, i32, i32 } %0, 2
  %6 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  store %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, %struct.nish_result.i32.i32** %ok.addr, align 8
  store i32 0, i32* %n.addr, align 4
  br label %while.cond

while.cond:
  %7 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %ok.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %7, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 true)
  br i1 %10, label %land.rhs, label %land.end

land.rhs:
  %11 = load i32, i32* %n.addr, align 4
  %12 = icmp slt i32 %11, 3
  br label %land.end

land.end:
  %13 = phi i1 [ false, %while.cond ], [ %12, %land.rhs ]
  br i1 %13, label %while.body, label %while.end

while.body:
  %14 = load i32, i32* %n.addr, align 4
  %15 = call { i1, i32, i32 } @pick(i32 %14, i32 1)
  %16 = call i8* @nish_alloc_struct(i64 12)
  %17 = bitcast i8* %16 to %struct.nish_result.i32.i32*
  %18 = extractvalue { i1, i32, i32 } %15, 0
  %19 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %17, i32 0, i32 0
  store i1 %18, i1* %19, align 1
  %20 = extractvalue { i1, i32, i32 } %15, 1
  %21 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %17, i32 0, i32 1
  store i32 %20, i32* %21, align 4
  %22 = extractvalue { i1, i32, i32 } %15, 2
  %23 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %17, i32 0, i32 2
  store i32 %22, i32* %23, align 4
  store %struct.nish_result.i32.i32* %17, %struct.nish_result.i32.i32** %ok.addr, align 8
  %24 = load i32, i32* %n.addr, align 4
  %25 = add nsw i32 %24, 1
  store i32 %25, i32* %n.addr, align 4
  br label %while.cond

while.end:
  %26 = load i32, i32* %n.addr, align 4
  %27 = call i8* @nish_str_from_i32(i32 %26)
  %28 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.0 to i8*), i8* %27)
  call void @nish_print(i8* %28)
  %29 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %ok.addr, align 8
  %30 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %29, i32 0, i32 0
  %31 = load i1, i1* %30, align 1
  %32 = call i1 @llvm.expect.i1(i1 %31, i1 true)
  br i1 %32, label %if.then, label %if.end

if.then:
  %33 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %ok.addr, align 8
  %34 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %33, i32 0, i32 1
  %35 = load i32, i32* %34, align 4
  %36 = call i8* @nish_str_from_i32(i32 %35)
  %37 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.1 to i8*), i8* %36)
  call void @nish_print(i8* %37)
  br label %if.end

if.end:
  %38 = call { i1, i32, i32 } @pick(i32 0, i32 0)
  %39 = extractvalue { i1, i32, i32 } %38, 0
  %40 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 0
  store i1 %39, i1* %40, align 1
  %41 = extractvalue { i1, i32, i32 } %38, 1
  %42 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 1
  store i32 %41, i32* %42, align 4
  %43 = extractvalue { i1, i32, i32 } %38, 2
  %44 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 2
  store i32 %43, i32* %44, align 4
  store %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, %struct.nish_result.i32.i32** %err.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %45 = load i32, i32* %i.addr, align 4
  %46 = icmp slt i32 %45, 3
  br i1 %46, label %for.body, label %for.end

for.body:
  store i32 0, i32* %j.addr, align 4
  br label %for.cond.1

for.cond.1:
  %47 = load i32, i32* %j.addr, align 4
  %48 = icmp slt i32 %47, 3
  br i1 %48, label %for.body.1, label %for.end.1

for.body.1:
  %49 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %err.addr, align 8
  %50 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %49, i32 0, i32 0
  %51 = load i1, i1* %50, align 1
  %52 = call i1 @llvm.expect.i1(i1 %51, i1 true)
  br i1 %52, label %lor.end, label %lor.rhs

lor.rhs:
  %53 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %err.addr, align 8
  %54 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %53, i32 0, i32 0
  %55 = load i1, i1* %54, align 1
  %56 = xor i1 %55, true
  %57 = call i1 @llvm.expect.i1(i1 %56, i1 false)
  br label %lor.end

lor.end:
  %58 = phi i1 [ true, %for.body.1 ], [ %57, %lor.rhs ]
  br i1 %58, label %if.then.1, label %if.end.1

if.then.1:
  %59 = load i32, i32* %i.addr, align 4
  %60 = load i32, i32* %j.addr, align 4
  %61 = call { i1, i32, i32 } @pick(i32 %59, i32 %60)
  %62 = call i8* @nish_alloc_struct(i64 12)
  %63 = bitcast i8* %62 to %struct.nish_result.i32.i32*
  %64 = extractvalue { i1, i32, i32 } %61, 0
  %65 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %63, i32 0, i32 0
  store i1 %64, i1* %65, align 1
  %66 = extractvalue { i1, i32, i32 } %61, 1
  %67 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %63, i32 0, i32 1
  store i32 %66, i32* %67, align 4
  %68 = extractvalue { i1, i32, i32 } %61, 2
  %69 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %63, i32 0, i32 2
  store i32 %68, i32* %69, align 4
  store %struct.nish_result.i32.i32* %63, %struct.nish_result.i32.i32** %err.addr, align 8
  br label %if.end.1

if.end.1:
  br label %for.inc.1

for.inc.1:
  %70 = load i32, i32* %j.addr, align 4
  %71 = add nsw i32 %70, 1
  store i32 %71, i32* %j.addr, align 4
  br label %for.cond.1

for.end.1:
  br label %for.inc

for.inc:
  %72 = load i32, i32* %i.addr, align 4
  %73 = add nsw i32 %72, 1
  store i32 %73, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %74 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %err.addr, align 8
  %75 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %74, i32 0, i32 0
  %76 = load i1, i1* %75, align 1
  %77 = xor i1 %76, true
  %78 = call i1 @llvm.expect.i1(i1 %77, i1 false)
  %79 = select i1 %78, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %80 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.2 to i8*), i8* %79)
  call void @nish_print(i8* %80)
  %81 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %err.addr, align 8
  %82 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %81, i32 0, i32 0
  %83 = load i1, i1* %82, align 1
  %84 = xor i1 %83, true
  %85 = call i1 @llvm.expect.i1(i1 %84, i1 false)
  br i1 %85, label %if.then.2, label %if.end.2

if.then.2:
  %86 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %err.addr, align 8
  %87 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %86, i32 0, i32 2
  %88 = load i32, i32* %87, align 4
  %89 = call i8* @nish_str_from_i32(i32 %88)
  %90 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* %89)
  call void @nish_print(i8* %90)
  br label %if.end.2

if.end.2:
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
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
