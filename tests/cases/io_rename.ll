%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ok\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"build/test/io_rename_from.txt\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"build/test/io_rename_to.txt\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"old\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"new\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"rename: \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"target: \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"source gone: \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"missing source: \00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"target kept: \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noundef i32 @nish_read_file(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #0
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_rename(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0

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

define internal noundef nonnull align 8 i8* @answer({ i1, i32, i32 } %r) #0 {
entry:
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %0 = extractvalue { i1, i32, i32 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i32, i32 } %r, 2
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %2, i32* %3, align 4
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  br i1 %5, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %6 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  %7 = load i32, i32* %6, align 4
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* %8)
  br label %cond.end

cond.end:
  %10 = phi i8* [ bitcast ({ i64, [3 x i8] }* @.str.0 to i8*), %cond.true ], [ %9, %cond.false ]
  ret i8* %10
}

define noundef i32 @nish_main() #0 {
entry:
  %from.addr = alloca i8*, align 8
  %to.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %read.out = alloca i8*, align 8
  %read.out.1 = alloca i8*, align 8
  %nish_result.void.i32.obj.3 = alloca %struct.nish_result.void.i32, align 8
  %read.out.2 = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [30 x i8] }* @.str.2 to i8*), i8** %from.addr, align 8
  store i8* bitcast ({ i64, [28 x i8] }* @.str.3 to i8*), i8** %to.addr, align 8
  %0 = load i8*, i8** %to.addr, align 8
  %1 = call i32 @nish_write_file(i8* %0, i8* bitcast ({ i64, [4 x i8] }* @.str.4 to i8*))
  %2 = icmp eq i32 %1, 0
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %2, i1* %3, align 1
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %1, i32* %4, align 4
  %5 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %6 = load i1, i1* %5, align 1
  %7 = xor i1 %6, true
  %8 = call i1 @llvm.expect.i1(i1 %7, i1 false)
  br i1 %8, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %9 = load i8*, i8** %from.addr, align 8
  %10 = call i32 @nish_write_file(i8* %9, i8* bitcast ({ i64, [4 x i8] }* @.str.5 to i8*))
  %11 = icmp eq i32 %10, 0
  %12 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %11, i1* %12, align 1
  %13 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %10, i32* %13, align 4
  %14 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %15 = load i1, i1* %14, align 1
  %16 = xor i1 %15, true
  %17 = call i1 @llvm.expect.i1(i1 %16, i1 false)
  br i1 %17, label %if.then.1, label %if.end.1

if.then.1:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %18 = load i8*, i8** %from.addr, align 8
  %19 = load i8*, i8** %to.addr, align 8
  %20 = call i32 @nish_rename(i8* %18, i8* %19)
  %21 = icmp slt i32 %20, 0
  %22 = sub i32 0, %20
  %23 = select i1 %21, i32 %22, i32 0
  %24 = icmp eq i32 %23, 0
  %25 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %24, i1* %25, align 1
  %26 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %23, i32* %26, align 4
  %27 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %28 = load i1, i1* %27, align 1
  %29 = insertvalue { i1, i32, i32 } undef, i1 %28, 0
  %30 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  %31 = load i32, i32* %30, align 4
  %32 = insertvalue { i1, i32, i32 } %29, i32 %31, 2
  %33 = call i64 @nish_arena_mark()
  %34 = call i8* @answer({ i1, i32, i32 } %32)
  %35 = call i8* @nish_arena_keep(i64 %33, i8* %34)
  %36 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*), i8* %35)
  call void @nish_print(i8* %36)
  %37 = load i8*, i8** %to.addr, align 8
  %38 = call i32 @nish_read_file(i8* %37, i8** %read.out)
  %39 = load i8*, i8** %read.out, align 8
  %40 = call i8* @nish_alloc_struct(i64 24)
  %41 = bitcast i8* %40 to %struct.nish_result.str.i32*
  %42 = icmp eq i32 %38, 0
  %43 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %41, i32 0, i32 0
  store i1 %42, i1* %43, align 1
  %44 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %41, i32 0, i32 1
  store i8* %39, i8** %44, align 8
  %45 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %41, i32 0, i32 2
  store i32 %38, i32* %45, align 4
  %46 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %41, i32 0, i32 0
  %47 = load i1, i1* %46, align 1
  br i1 %47, label %res.ok, label %res.alt

res.ok:
  %48 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %41, i32 0, i32 1
  %49 = load i8*, i8** %48, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %50 = phi i8* [ %49, %res.ok ], [ bitcast ({ i64, [1 x i8] }* @.str.8 to i8*), %res.alt ]
  %51 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.7 to i8*), i8* %50)
  call void @nish_print(i8* %51)
  %52 = load i8*, i8** %from.addr, align 8
  %53 = call i32 @nish_read_file(i8* %52, i8** %read.out.1)
  %54 = load i8*, i8** %read.out.1, align 8
  %55 = call i8* @nish_alloc_struct(i64 24)
  %56 = bitcast i8* %55 to %struct.nish_result.str.i32*
  %57 = icmp eq i32 %53, 0
  %58 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %56, i32 0, i32 0
  store i1 %57, i1* %58, align 1
  %59 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %56, i32 0, i32 1
  store i8* %54, i8** %59, align 8
  %60 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %56, i32 0, i32 2
  store i32 %53, i32* %60, align 4
  %61 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %56, i32 0, i32 0
  %62 = load i1, i1* %61, align 1
  %63 = xor i1 %62, true
  %64 = call i1 @llvm.expect.i1(i1 %63, i1 false)
  %65 = select i1 %64, i8* bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.11 to i8*)
  %66 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.9 to i8*), i8* %65)
  call void @nish_print(i8* %66)
  %67 = load i8*, i8** %from.addr, align 8
  %68 = load i8*, i8** %to.addr, align 8
  %69 = call i32 @nish_rename(i8* %67, i8* %68)
  %70 = icmp slt i32 %69, 0
  %71 = sub i32 0, %69
  %72 = select i1 %70, i32 %71, i32 0
  %73 = icmp eq i32 %72, 0
  %74 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %73, i1* %74, align 1
  %75 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %72, i32* %75, align 4
  %76 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  %77 = load i1, i1* %76, align 1
  %78 = insertvalue { i1, i32, i32 } undef, i1 %77, 0
  %79 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  %80 = load i32, i32* %79, align 4
  %81 = insertvalue { i1, i32, i32 } %78, i32 %80, 2
  %82 = call i64 @nish_arena_mark()
  %83 = call i8* @answer({ i1, i32, i32 } %81)
  %84 = call i8* @nish_arena_keep(i64 %82, i8* %83)
  %85 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.12 to i8*), i8* %84)
  call void @nish_print(i8* %85)
  %86 = load i8*, i8** %to.addr, align 8
  %87 = call i32 @nish_read_file(i8* %86, i8** %read.out.2)
  %88 = load i8*, i8** %read.out.2, align 8
  %89 = call i8* @nish_alloc_struct(i64 24)
  %90 = bitcast i8* %89 to %struct.nish_result.str.i32*
  %91 = icmp eq i32 %87, 0
  %92 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %90, i32 0, i32 0
  store i1 %91, i1* %92, align 1
  %93 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %90, i32 0, i32 1
  store i8* %88, i8** %93, align 8
  %94 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %90, i32 0, i32 2
  store i32 %87, i32* %94, align 4
  %95 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %90, i32 0, i32 0
  %96 = load i1, i1* %95, align 1
  br i1 %96, label %res.ok.1, label %res.alt.1

res.ok.1:
  %97 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %90, i32 0, i32 1
  %98 = load i8*, i8** %97, align 8
  br label %res.end.1

res.alt.1:
  br label %res.end.1

res.end.1:
  %99 = phi i8* [ %98, %res.ok.1 ], [ bitcast ({ i64, [1 x i8] }* @.str.8 to i8*), %res.alt.1 ]
  %100 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.13 to i8*), i8* %99)
  call void @nish_print(i8* %100)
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
attributes #3 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
