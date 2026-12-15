%struct.nish_result.i32.i32 = type { i1, i32, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ok\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"missing: \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"build/test/file_open_errors_absent\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"directory: \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"build/test\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"fifo: \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"build/test/file_open_errors.fifo\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"socket: \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"build/test/file_open_errors.sock\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"nul in path: \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"build/test/a\00b\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"empty path: \00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noundef i32 @nish_file_open(i8* noundef nonnull readonly align 8 nocapture) #0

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

define internal noundef nonnull align 8 i8* @shape({ i1, i32, i32 } %r) #0 {
entry:
  %nish_result.i32.i32.obj = alloca %struct.nish_result.i32.i32, align 8
  %0 = extractvalue { i1, i32, i32 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i32, i32 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  store i32 %2, i32* %3, align 4
  %4 = extractvalue { i1, i32, i32 } %r, 2
  %5 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  store i32 %4, i32* %5, align 4
  %6 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  %7 = load i1, i1* %6, align 1
  br i1 %7, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %8 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  %9 = load i32, i32* %8, align 4
  %10 = call i8* @nish_str_from_i32(i32 %9)
  %11 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* %10)
  br label %cond.end

cond.end:
  %12 = phi i8* [ bitcast ({ i64, [3 x i8] }* @.str.0 to i8*), %cond.true ], [ %11, %cond.false ]
  ret i8* %12
}

define noundef i32 @nish_main() #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_file_open(i8* bitcast ({ i64, [35 x i8] }* @.str.3 to i8*))
  %1 = call i8* @nish_alloc_struct(i64 12)
  %2 = bitcast i8* %1 to %struct.nish_result.i32.i32*
  %3 = icmp sge i32 %0, 0
  %4 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 0
  store i1 %3, i1* %4, align 1
  %5 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 1
  store i32 %0, i32* %5, align 4
  %6 = sub i32 0, %0
  %7 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i32, i32 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 1
  %14 = load i32, i32* %13, align 4
  %15 = insertvalue { i1, i32, i32 } %10, i32 %14, 1
  %16 = insertvalue { i1, i32, i32 } %15, i32 %12, 2
  %17 = call i64 @nish_arena_mark()
  %18 = call i8* @shape({ i1, i32, i32 } %16)
  %19 = call i8* @nish_arena_keep(i64 %17, i8* %18)
  %20 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.2 to i8*), i8* %19)
  call void @nish_print(i8* %20)
  %21 = call i32 @nish_file_open(i8* bitcast ({ i64, [11 x i8] }* @.str.5 to i8*))
  %22 = call i8* @nish_alloc_struct(i64 12)
  %23 = bitcast i8* %22 to %struct.nish_result.i32.i32*
  %24 = icmp sge i32 %21, 0
  %25 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %23, i32 0, i32 0
  store i1 %24, i1* %25, align 1
  %26 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %23, i32 0, i32 1
  store i32 %21, i32* %26, align 4
  %27 = sub i32 0, %21
  %28 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %23, i32 0, i32 2
  store i32 %27, i32* %28, align 4
  %29 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %23, i32 0, i32 0
  %30 = load i1, i1* %29, align 1
  %31 = insertvalue { i1, i32, i32 } undef, i1 %30, 0
  %32 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %23, i32 0, i32 2
  %33 = load i32, i32* %32, align 4
  %34 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %23, i32 0, i32 1
  %35 = load i32, i32* %34, align 4
  %36 = insertvalue { i1, i32, i32 } %31, i32 %35, 1
  %37 = insertvalue { i1, i32, i32 } %36, i32 %33, 2
  %38 = call i64 @nish_arena_mark()
  %39 = call i8* @shape({ i1, i32, i32 } %37)
  %40 = call i8* @nish_arena_keep(i64 %38, i8* %39)
  %41 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.4 to i8*), i8* %40)
  call void @nish_print(i8* %41)
  %42 = call i32 @nish_file_open(i8* bitcast ({ i64, [33 x i8] }* @.str.7 to i8*))
  %43 = call i8* @nish_alloc_struct(i64 12)
  %44 = bitcast i8* %43 to %struct.nish_result.i32.i32*
  %45 = icmp sge i32 %42, 0
  %46 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %44, i32 0, i32 0
  store i1 %45, i1* %46, align 1
  %47 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %44, i32 0, i32 1
  store i32 %42, i32* %47, align 4
  %48 = sub i32 0, %42
  %49 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %44, i32 0, i32 2
  store i32 %48, i32* %49, align 4
  %50 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %44, i32 0, i32 0
  %51 = load i1, i1* %50, align 1
  %52 = insertvalue { i1, i32, i32 } undef, i1 %51, 0
  %53 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %44, i32 0, i32 2
  %54 = load i32, i32* %53, align 4
  %55 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %44, i32 0, i32 1
  %56 = load i32, i32* %55, align 4
  %57 = insertvalue { i1, i32, i32 } %52, i32 %56, 1
  %58 = insertvalue { i1, i32, i32 } %57, i32 %54, 2
  %59 = call i64 @nish_arena_mark()
  %60 = call i8* @shape({ i1, i32, i32 } %58)
  %61 = call i8* @nish_arena_keep(i64 %59, i8* %60)
  %62 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.6 to i8*), i8* %61)
  call void @nish_print(i8* %62)
  %63 = call i32 @nish_file_open(i8* bitcast ({ i64, [33 x i8] }* @.str.9 to i8*))
  %64 = call i8* @nish_alloc_struct(i64 12)
  %65 = bitcast i8* %64 to %struct.nish_result.i32.i32*
  %66 = icmp sge i32 %63, 0
  %67 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %65, i32 0, i32 0
  store i1 %66, i1* %67, align 1
  %68 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %65, i32 0, i32 1
  store i32 %63, i32* %68, align 4
  %69 = sub i32 0, %63
  %70 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %65, i32 0, i32 2
  store i32 %69, i32* %70, align 4
  %71 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %65, i32 0, i32 0
  %72 = load i1, i1* %71, align 1
  %73 = insertvalue { i1, i32, i32 } undef, i1 %72, 0
  %74 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %65, i32 0, i32 2
  %75 = load i32, i32* %74, align 4
  %76 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %65, i32 0, i32 1
  %77 = load i32, i32* %76, align 4
  %78 = insertvalue { i1, i32, i32 } %73, i32 %77, 1
  %79 = insertvalue { i1, i32, i32 } %78, i32 %75, 2
  %80 = call i64 @nish_arena_mark()
  %81 = call i8* @shape({ i1, i32, i32 } %79)
  %82 = call i8* @nish_arena_keep(i64 %80, i8* %81)
  %83 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.8 to i8*), i8* %82)
  call void @nish_print(i8* %83)
  %84 = call i32 @nish_file_open(i8* bitcast ({ i64, [15 x i8] }* @.str.11 to i8*))
  %85 = call i8* @nish_alloc_struct(i64 12)
  %86 = bitcast i8* %85 to %struct.nish_result.i32.i32*
  %87 = icmp sge i32 %84, 0
  %88 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %86, i32 0, i32 0
  store i1 %87, i1* %88, align 1
  %89 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %86, i32 0, i32 1
  store i32 %84, i32* %89, align 4
  %90 = sub i32 0, %84
  %91 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %86, i32 0, i32 2
  store i32 %90, i32* %91, align 4
  %92 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %86, i32 0, i32 0
  %93 = load i1, i1* %92, align 1
  %94 = insertvalue { i1, i32, i32 } undef, i1 %93, 0
  %95 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %86, i32 0, i32 2
  %96 = load i32, i32* %95, align 4
  %97 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %86, i32 0, i32 1
  %98 = load i32, i32* %97, align 4
  %99 = insertvalue { i1, i32, i32 } %94, i32 %98, 1
  %100 = insertvalue { i1, i32, i32 } %99, i32 %96, 2
  %101 = call i64 @nish_arena_mark()
  %102 = call i8* @shape({ i1, i32, i32 } %100)
  %103 = call i8* @nish_arena_keep(i64 %101, i8* %102)
  %104 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.10 to i8*), i8* %103)
  call void @nish_print(i8* %104)
  %105 = call i32 @nish_file_open(i8* bitcast ({ i64, [1 x i8] }* @.str.13 to i8*))
  %106 = call i8* @nish_alloc_struct(i64 12)
  %107 = bitcast i8* %106 to %struct.nish_result.i32.i32*
  %108 = icmp sge i32 %105, 0
  %109 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %107, i32 0, i32 0
  store i1 %108, i1* %109, align 1
  %110 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %107, i32 0, i32 1
  store i32 %105, i32* %110, align 4
  %111 = sub i32 0, %105
  %112 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %107, i32 0, i32 2
  store i32 %111, i32* %112, align 4
  %113 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %107, i32 0, i32 0
  %114 = load i1, i1* %113, align 1
  %115 = insertvalue { i1, i32, i32 } undef, i1 %114, 0
  %116 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %107, i32 0, i32 2
  %117 = load i32, i32* %116, align 4
  %118 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %107, i32 0, i32 1
  %119 = load i32, i32* %118, align 4
  %120 = insertvalue { i1, i32, i32 } %115, i32 %119, 1
  %121 = insertvalue { i1, i32, i32 } %120, i32 %117, 2
  %122 = call i64 @nish_arena_mark()
  %123 = call i8* @shape({ i1, i32, i32 } %121)
  %124 = call i8* @nish_arena_keep(i64 %122, i8* %123)
  %125 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.12 to i8*), i8* %124)
  call void @nish_print(i8* %125)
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
