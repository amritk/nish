%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ok\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"errno \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"build/test/io_create_exclusive.lock\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"first: \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"pid 1\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"second: \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"pid 2\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"content: \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"setgid bit: \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"build/test/io_create_exclusive.other\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"other made: \00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"released: \00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"again: \00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"pid 3\00" }, align 8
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
declare noundef i32 @nish_unlink(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_create_file_exclusive(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture, i32 noundef) #0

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
  %6 = call i1 @llvm.expect.i1(i1 %5, i1 true)
  br i1 %6, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %7 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  %8 = load i32, i32* %7, align 4
  %9 = call i8* @nish_str_from_i32(i32 %8)
  %10 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.1 to i8*), i8* %9)
  br label %cond.end

cond.end:
  %11 = phi i8* [ bitcast ({ i64, [3 x i8] }* @.str.0 to i8*), %cond.true ], [ %10, %cond.false ]
  ret i8* %11
}

define noundef i32 @nish_main() #0 {
entry:
  %path.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %read.out = alloca i8*, align 8
  %nish_result.void.i32.obj.3 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.4 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.5 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.6 = alloca %struct.nish_result.void.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [36 x i8] }* @.str.2 to i8*), i8** %path.addr, align 8
  %0 = load i8*, i8** %path.addr, align 8
  %1 = call i32 @nish_unlink(i8* %0)
  %2 = icmp slt i32 %1, 0
  %3 = sub i32 0, %1
  %4 = select i1 %2, i32 %3, i32 0
  %5 = icmp eq i32 %4, 0
  %6 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %5, i1* %6, align 1
  %7 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %4, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 true)
  %11 = load i8*, i8** %path.addr, align 8
  %12 = call i32 @nish_create_file_exclusive(i8* %11, i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*), i32 384)
  %13 = icmp slt i32 %12, 0
  %14 = sub i32 0, %12
  %15 = select i1 %13, i32 %14, i32 0
  %16 = icmp eq i32 %15, 0
  %17 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %16, i1* %17, align 1
  %18 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %15, i32* %18, align 4
  %19 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %20 = load i1, i1* %19, align 1
  %21 = insertvalue { i1, i32, i32 } undef, i1 %20, 0
  %22 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  %23 = load i32, i32* %22, align 4
  %24 = insertvalue { i1, i32, i32 } %21, i32 %23, 2
  %25 = call i64 @nish_arena_mark()
  %26 = call i8* @answer({ i1, i32, i32 } %24)
  %27 = call i8* @nish_arena_keep(i64 %25, i8* %26)
  %28 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.3 to i8*), i8* %27)
  call void @nish_print(i8* %28)
  %29 = load i8*, i8** %path.addr, align 8
  %30 = call i32 @nish_create_file_exclusive(i8* %29, i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*), i32 384)
  %31 = icmp slt i32 %30, 0
  %32 = sub i32 0, %30
  %33 = select i1 %31, i32 %32, i32 0
  %34 = icmp eq i32 %33, 0
  %35 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %34, i1* %35, align 1
  %36 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %33, i32* %36, align 4
  %37 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %38 = load i1, i1* %37, align 1
  %39 = insertvalue { i1, i32, i32 } undef, i1 %38, 0
  %40 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  %41 = load i32, i32* %40, align 4
  %42 = insertvalue { i1, i32, i32 } %39, i32 %41, 2
  %43 = call i64 @nish_arena_mark()
  %44 = call i8* @answer({ i1, i32, i32 } %42)
  %45 = call i8* @nish_arena_keep(i64 %43, i8* %44)
  %46 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.5 to i8*), i8* %45)
  call void @nish_print(i8* %46)
  %47 = load i8*, i8** %path.addr, align 8
  %48 = call i32 @nish_read_file(i8* %47, i8** %read.out)
  %49 = load i8*, i8** %read.out, align 8
  %50 = call i8* @nish_alloc_struct(i64 24)
  %51 = bitcast i8* %50 to %struct.nish_result.str.i32*
  %52 = icmp eq i32 %48, 0
  %53 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %51, i32 0, i32 0
  store i1 %52, i1* %53, align 1
  %54 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %51, i32 0, i32 1
  store i8* %49, i8** %54, align 8
  %55 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %51, i32 0, i32 2
  store i32 %48, i32* %55, align 4
  %56 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %51, i32 0, i32 0
  %57 = load i1, i1* %56, align 1
  br i1 %57, label %res.ok, label %res.alt

res.ok:
  %58 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %51, i32 0, i32 1
  %59 = load i8*, i8** %58, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %60 = phi i8* [ %59, %res.ok ], [ bitcast ({ i64, [1 x i8] }* @.str.8 to i8*), %res.alt ]
  %61 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.7 to i8*), i8* %60)
  call void @nish_print(i8* %61)
  %62 = call i32 @nish_create_file_exclusive(i8* bitcast ({ i64, [37 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*), i32 1408)
  %63 = icmp slt i32 %62, 0
  %64 = sub i32 0, %62
  %65 = select i1 %63, i32 %64, i32 0
  %66 = icmp eq i32 %65, 0
  %67 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %66, i1* %67, align 1
  %68 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %65, i32* %68, align 4
  %69 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  %70 = load i1, i1* %69, align 1
  %71 = insertvalue { i1, i32, i32 } undef, i1 %70, 0
  %72 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  %73 = load i32, i32* %72, align 4
  %74 = insertvalue { i1, i32, i32 } %71, i32 %73, 2
  %75 = call i64 @nish_arena_mark()
  %76 = call i8* @answer({ i1, i32, i32 } %74)
  %77 = call i8* @nish_arena_keep(i64 %75, i8* %76)
  %78 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.9 to i8*), i8* %77)
  call void @nish_print(i8* %78)
  %79 = call i32 @nish_unlink(i8* bitcast ({ i64, [37 x i8] }* @.str.10 to i8*))
  %80 = icmp slt i32 %79, 0
  %81 = sub i32 0, %79
  %82 = select i1 %80, i32 %81, i32 0
  %83 = icmp eq i32 %82, 0
  %84 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  store i1 %83, i1* %84, align 1
  %85 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  store i32 %82, i32* %85, align 4
  %86 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  %87 = load i1, i1* %86, align 1
  %88 = insertvalue { i1, i32, i32 } undef, i1 %87, 0
  %89 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  %90 = load i32, i32* %89, align 4
  %91 = insertvalue { i1, i32, i32 } %88, i32 %90, 2
  %92 = call i64 @nish_arena_mark()
  %93 = call i8* @answer({ i1, i32, i32 } %91)
  %94 = call i8* @nish_arena_keep(i64 %92, i8* %93)
  %95 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.12 to i8*), i8* %94)
  call void @nish_print(i8* %95)
  %96 = load i8*, i8** %path.addr, align 8
  %97 = call i32 @nish_unlink(i8* %96)
  %98 = icmp slt i32 %97, 0
  %99 = sub i32 0, %97
  %100 = select i1 %98, i32 %99, i32 0
  %101 = icmp eq i32 %100, 0
  %102 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  store i1 %101, i1* %102, align 1
  %103 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  store i32 %100, i32* %103, align 4
  %104 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  %105 = load i1, i1* %104, align 1
  %106 = insertvalue { i1, i32, i32 } undef, i1 %105, 0
  %107 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  %108 = load i32, i32* %107, align 4
  %109 = insertvalue { i1, i32, i32 } %106, i32 %108, 2
  %110 = call i64 @nish_arena_mark()
  %111 = call i8* @answer({ i1, i32, i32 } %109)
  %112 = call i8* @nish_arena_keep(i64 %110, i8* %111)
  %113 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.13 to i8*), i8* %112)
  call void @nish_print(i8* %113)
  %114 = load i8*, i8** %path.addr, align 8
  %115 = call i32 @nish_create_file_exclusive(i8* %114, i8* bitcast ({ i64, [6 x i8] }* @.str.15 to i8*), i32 384)
  %116 = icmp slt i32 %115, 0
  %117 = sub i32 0, %115
  %118 = select i1 %116, i32 %117, i32 0
  %119 = icmp eq i32 %118, 0
  %120 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, i32 0, i32 0
  store i1 %119, i1* %120, align 1
  %121 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, i32 0, i32 1
  store i32 %118, i32* %121, align 4
  %122 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, i32 0, i32 0
  %123 = load i1, i1* %122, align 1
  %124 = insertvalue { i1, i32, i32 } undef, i1 %123, 0
  %125 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, i32 0, i32 1
  %126 = load i32, i32* %125, align 4
  %127 = insertvalue { i1, i32, i32 } %124, i32 %126, 2
  %128 = call i64 @nish_arena_mark()
  %129 = call i8* @answer({ i1, i32, i32 } %127)
  %130 = call i8* @nish_arena_keep(i64 %128, i8* %129)
  %131 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.14 to i8*), i8* %130)
  call void @nish_print(i8* %131)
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
