%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"no-such-path-9f3c1a\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"missing: \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"<resolved>\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c".\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"/\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c":/\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"dot: \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"absolute\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"relative\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"nonempty: \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #3
declare zeroext i1 @nish_str_at(i8* noundef nonnull readonly align 8 nocapture, i64 noundef, i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noundef i32 @nish_realpath_into(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #2
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #4

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #5 {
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

define noundef i32 @nish_main() #0 {
entry:
  %missing.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %here.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out.1 = alloca i8*, align 8
  %absolute.addr = alloca i1, align 1
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_realpath_into(i8* bitcast ({ i64, [20 x i8] }* @.str.0 to i8*), i8** %read.out)
  %1 = load i8*, i8** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.str.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  store i8* %1, i8** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  store %struct.nish_result.str.i32* %3, %struct.nish_result.str.i32** %missing.addr, align 8
  %8 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %missing.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  br i1 %10, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %11 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %missing.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %11, i32 0, i32 2
  %13 = load i32, i32* %12, align 4
  %14 = call i8* @nish_str_from_i32(i32 %13)
  %15 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* %14)
  br label %cond.end

cond.end:
  %16 = phi i8* [ bitcast ({ i64, [11 x i8] }* @.str.2 to i8*), %cond.true ], [ %15, %cond.false ]
  %17 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.1 to i8*), i8* %16)
  call void @nish_print(i8* %17)
  %18 = call i32 @nish_realpath_into(i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*), i8** %read.out.1)
  %19 = load i8*, i8** %read.out.1, align 8
  %20 = call i8* @nish_alloc_struct(i64 24)
  %21 = bitcast i8* %20 to %struct.nish_result.str.i32*
  %22 = icmp eq i32 %18, 0
  %23 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %21, i32 0, i32 0
  store i1 %22, i1* %23, align 1
  %24 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %21, i32 0, i32 1
  store i8* %19, i8** %24, align 8
  %25 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %21, i32 0, i32 2
  store i32 %18, i32* %25, align 4
  store %struct.nish_result.str.i32* %21, %struct.nish_result.str.i32** %here.addr, align 8
  %26 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %here.addr, align 8
  %27 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %26, i32 0, i32 0
  %28 = load i1, i1* %27, align 1
  br i1 %28, label %land.rhs, label %land.end

land.rhs:
  %29 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %here.addr, align 8
  %30 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %29, i32 0, i32 1
  %31 = load i8*, i8** %30, align 8
  %32 = call zeroext i1 @nish_str_at(i8* %31, i64 0, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  br i1 %32, label %lor.end, label %lor.rhs

lor.rhs:
  %33 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %here.addr, align 8
  %34 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %33, i32 0, i32 1
  %35 = load i8*, i8** %34, align 8
  %36 = bitcast i8* %35 to i64*
  %37 = load i64, i64* %36, align 8
  %38 = icmp ule i64 1, 3
  %39 = icmp ule i64 3, %37
  %40 = and i1 %38, %39
  br i1 %40, label %slice.ok, label %slice.fail

slice.fail:
  call void @nish_panic_slice(i64 1, i64 3, i64 %37)
  unreachable

slice.ok:
  %41 = sub i64 3, 1
  %42 = getelementptr inbounds i8, i8* %35, i64 8
  %43 = getelementptr inbounds i8, i8* %42, i64 1
  %44 = call i8* @nish_str_new(i8* %43, i64 %41)
  %45 = call zeroext i1 @nish_str_eq(i8* %44, i8* bitcast ({ i64, [3 x i8] }* @.str.6 to i8*))
  br label %lor.end

lor.end:
  %46 = phi i1 [ true, %land.rhs ], [ %45, %slice.ok ]
  br label %land.end

land.end:
  %47 = phi i1 [ false, %cond.end ], [ %46, %lor.end ]
  store i1 %47, i1* %absolute.addr, align 1
  %48 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %here.addr, align 8
  %49 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %48, i32 0, i32 0
  %50 = load i1, i1* %49, align 1
  br i1 %50, label %cond.true.1, label %cond.false.1

cond.true.1:
  %51 = load i1, i1* %absolute.addr, align 1
  br i1 %51, label %cond.true.2, label %cond.false.2

cond.true.2:
  br label %cond.end.2

cond.false.2:
  br label %cond.end.2

cond.end.2:
  %52 = phi i8* [ bitcast ({ i64, [9 x i8] }* @.str.8 to i8*), %cond.true.2 ], [ bitcast ({ i64, [9 x i8] }* @.str.9 to i8*), %cond.false.2 ]
  br label %cond.end.1

cond.false.1:
  %53 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %here.addr, align 8
  %54 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %53, i32 0, i32 2
  %55 = load i32, i32* %54, align 4
  %56 = call i8* @nish_str_from_i32(i32 %55)
  %57 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* %56)
  br label %cond.end.1

cond.end.1:
  %58 = phi i8* [ %52, %cond.end.2 ], [ %57, %cond.false.1 ]
  %59 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*), i8* %58)
  call void @nish_print(i8* %59)
  %60 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %here.addr, align 8
  %61 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %60, i32 0, i32 0
  %62 = load i1, i1* %61, align 1
  %63 = call i1 @llvm.expect.i1(i1 %62, i1 true)
  br i1 %63, label %if.then, label %if.end

if.then:
  %64 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %here.addr, align 8
  %65 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %64, i32 0, i32 1
  %66 = load i8*, i8** %65, align 8
  %67 = bitcast i8* %66 to i64*
  %68 = load i64, i64* %67, align 8
  %69 = trunc i64 %68 to i32
  %70 = icmp sgt i32 %69, 0
  %71 = select i1 %70, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*)
  %72 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.10 to i8*), i8* %71)
  call void @nish_print(i8* %72)
  br label %if.end

if.end:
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
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
