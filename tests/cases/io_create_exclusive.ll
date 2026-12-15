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
  br i1 %5, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %6 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  %7 = load i32, i32* %6, align 4
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.1 to i8*), i8* %8)
  br label %cond.end

cond.end:
  %10 = phi i8* [ bitcast ({ i64, [3 x i8] }* @.str.0 to i8*), %cond.true ], [ %9, %cond.false ]
  ret i8* %10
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
  %10 = load i8*, i8** %path.addr, align 8
  %11 = call i32 @nish_create_file_exclusive(i8* %10, i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*), i32 384)
  %12 = icmp slt i32 %11, 0
  %13 = sub i32 0, %11
  %14 = select i1 %12, i32 %13, i32 0
  %15 = icmp eq i32 %14, 0
  %16 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %15, i1* %16, align 1
  %17 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %14, i32* %17, align 4
  %18 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %19 = load i1, i1* %18, align 1
  %20 = insertvalue { i1, i32, i32 } undef, i1 %19, 0
  %21 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  %22 = load i32, i32* %21, align 4
  %23 = insertvalue { i1, i32, i32 } %20, i32 %22, 2
  %24 = call i64 @nish_arena_mark()
  %25 = call i8* @answer({ i1, i32, i32 } %23)
  %26 = call i8* @nish_arena_keep(i64 %24, i8* %25)
  %27 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.3 to i8*), i8* %26)
  call void @nish_print(i8* %27)
  %28 = load i8*, i8** %path.addr, align 8
  %29 = call i32 @nish_create_file_exclusive(i8* %28, i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*), i32 384)
  %30 = icmp slt i32 %29, 0
  %31 = sub i32 0, %29
  %32 = select i1 %30, i32 %31, i32 0
  %33 = icmp eq i32 %32, 0
  %34 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %33, i1* %34, align 1
  %35 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %32, i32* %35, align 4
  %36 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %37 = load i1, i1* %36, align 1
  %38 = insertvalue { i1, i32, i32 } undef, i1 %37, 0
  %39 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  %40 = load i32, i32* %39, align 4
  %41 = insertvalue { i1, i32, i32 } %38, i32 %40, 2
  %42 = call i64 @nish_arena_mark()
  %43 = call i8* @answer({ i1, i32, i32 } %41)
  %44 = call i8* @nish_arena_keep(i64 %42, i8* %43)
  %45 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.5 to i8*), i8* %44)
  call void @nish_print(i8* %45)
  %46 = load i8*, i8** %path.addr, align 8
  %47 = call i32 @nish_read_file(i8* %46, i8** %read.out)
  %48 = load i8*, i8** %read.out, align 8
  %49 = call i8* @nish_alloc_struct(i64 24)
  %50 = bitcast i8* %49 to %struct.nish_result.str.i32*
  %51 = icmp eq i32 %47, 0
  %52 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %50, i32 0, i32 0
  store i1 %51, i1* %52, align 1
  %53 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %50, i32 0, i32 1
  store i8* %48, i8** %53, align 8
  %54 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %50, i32 0, i32 2
  store i32 %47, i32* %54, align 4
  %55 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %50, i32 0, i32 0
  %56 = load i1, i1* %55, align 1
  br i1 %56, label %res.ok, label %res.alt

res.ok:
  %57 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %50, i32 0, i32 1
  %58 = load i8*, i8** %57, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %59 = phi i8* [ %58, %res.ok ], [ bitcast ({ i64, [1 x i8] }* @.str.8 to i8*), %res.alt ]
  %60 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.7 to i8*), i8* %59)
  call void @nish_print(i8* %60)
  %61 = call i32 @nish_create_file_exclusive(i8* bitcast ({ i64, [37 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*), i32 1408)
  %62 = icmp slt i32 %61, 0
  %63 = sub i32 0, %61
  %64 = select i1 %62, i32 %63, i32 0
  %65 = icmp eq i32 %64, 0
  %66 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %65, i1* %66, align 1
  %67 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %64, i32* %67, align 4
  %68 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  %69 = load i1, i1* %68, align 1
  %70 = insertvalue { i1, i32, i32 } undef, i1 %69, 0
  %71 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  %72 = load i32, i32* %71, align 4
  %73 = insertvalue { i1, i32, i32 } %70, i32 %72, 2
  %74 = call i64 @nish_arena_mark()
  %75 = call i8* @answer({ i1, i32, i32 } %73)
  %76 = call i8* @nish_arena_keep(i64 %74, i8* %75)
  %77 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.9 to i8*), i8* %76)
  call void @nish_print(i8* %77)
  %78 = call i32 @nish_unlink(i8* bitcast ({ i64, [37 x i8] }* @.str.10 to i8*))
  %79 = icmp slt i32 %78, 0
  %80 = sub i32 0, %78
  %81 = select i1 %79, i32 %80, i32 0
  %82 = icmp eq i32 %81, 0
  %83 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  store i1 %82, i1* %83, align 1
  %84 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  store i32 %81, i32* %84, align 4
  %85 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  %86 = load i1, i1* %85, align 1
  %87 = insertvalue { i1, i32, i32 } undef, i1 %86, 0
  %88 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  %89 = load i32, i32* %88, align 4
  %90 = insertvalue { i1, i32, i32 } %87, i32 %89, 2
  %91 = call i64 @nish_arena_mark()
  %92 = call i8* @answer({ i1, i32, i32 } %90)
  %93 = call i8* @nish_arena_keep(i64 %91, i8* %92)
  %94 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.12 to i8*), i8* %93)
  call void @nish_print(i8* %94)
  %95 = load i8*, i8** %path.addr, align 8
  %96 = call i32 @nish_unlink(i8* %95)
  %97 = icmp slt i32 %96, 0
  %98 = sub i32 0, %96
  %99 = select i1 %97, i32 %98, i32 0
  %100 = icmp eq i32 %99, 0
  %101 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  store i1 %100, i1* %101, align 1
  %102 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  store i32 %99, i32* %102, align 4
  %103 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  %104 = load i1, i1* %103, align 1
  %105 = insertvalue { i1, i32, i32 } undef, i1 %104, 0
  %106 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  %107 = load i32, i32* %106, align 4
  %108 = insertvalue { i1, i32, i32 } %105, i32 %107, 2
  %109 = call i64 @nish_arena_mark()
  %110 = call i8* @answer({ i1, i32, i32 } %108)
  %111 = call i8* @nish_arena_keep(i64 %109, i8* %110)
  %112 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.13 to i8*), i8* %111)
  call void @nish_print(i8* %112)
  %113 = load i8*, i8** %path.addr, align 8
  %114 = call i32 @nish_create_file_exclusive(i8* %113, i8* bitcast ({ i64, [6 x i8] }* @.str.15 to i8*), i32 384)
  %115 = icmp slt i32 %114, 0
  %116 = sub i32 0, %114
  %117 = select i1 %115, i32 %116, i32 0
  %118 = icmp eq i32 %117, 0
  %119 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, i32 0, i32 0
  store i1 %118, i1* %119, align 1
  %120 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, i32 0, i32 1
  store i32 %117, i32* %120, align 4
  %121 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, i32 0, i32 0
  %122 = load i1, i1* %121, align 1
  %123 = insertvalue { i1, i32, i32 } undef, i1 %122, 0
  %124 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, i32 0, i32 1
  %125 = load i32, i32* %124, align 4
  %126 = insertvalue { i1, i32, i32 } %123, i32 %125, 2
  %127 = call i64 @nish_arena_mark()
  %128 = call i8* @answer({ i1, i32, i32 } %126)
  %129 = call i8* @nish_arena_keep(i64 %127, i8* %128)
  %130 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.14 to i8*), i8* %129)
  call void @nish_print(i8* %130)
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
