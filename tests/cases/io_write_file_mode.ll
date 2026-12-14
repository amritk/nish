%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ok\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"errno \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"build/test/io_write_file_mode.txt\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"an older and longer text\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"write: \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"secret\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"content: \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"negative mode: \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"setuid bit: \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"mode past 0o7777: \00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"content kept: \00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"missing directory: \00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"build/test/io_write_file_mode.d/x\00" }, align 8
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
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_write_file_mode(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture, i32 noundef) #0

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
  %read.out = alloca i8*, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.3 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.4 = alloca %struct.nish_result.void.i32, align 8
  %read.out.1 = alloca i8*, align 8
  %nish_result.void.i32.obj.5 = alloca %struct.nish_result.void.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [34 x i8] }* @.str.2 to i8*), i8** %path.addr, align 8
  %0 = load i8*, i8** %path.addr, align 8
  %1 = call i32 @nish_write_file(i8* %0, i8* bitcast ({ i64, [25 x i8] }* @.str.3 to i8*))
  %2 = icmp eq i32 %1, 0
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %2, i1* %3, align 1
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %1, i32* %4, align 4
  %5 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %6 = load i1, i1* %5, align 1
  %7 = xor i1 %6, true
  br i1 %7, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %8 = load i8*, i8** %path.addr, align 8
  %9 = call i32 @nish_write_file_mode(i8* %8, i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*), i32 384)
  %10 = icmp slt i32 %9, 0
  %11 = sub i32 0, %9
  %12 = select i1 %10, i32 %11, i32 0
  %13 = icmp eq i32 %12, 0
  %14 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %13, i1* %14, align 1
  %15 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %12, i32* %15, align 4
  %16 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %17 = load i1, i1* %16, align 1
  %18 = insertvalue { i1, i32, i32 } undef, i1 %17, 0
  %19 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  %20 = load i32, i32* %19, align 4
  %21 = insertvalue { i1, i32, i32 } %18, i32 %20, 2
  %22 = call i64 @nish_arena_mark()
  %23 = call i8* @answer({ i1, i32, i32 } %21)
  %24 = call i8* @nish_arena_keep(i64 %22, i8* %23)
  %25 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.4 to i8*), i8* %24)
  call void @nish_print(i8* %25)
  %26 = load i8*, i8** %path.addr, align 8
  %27 = call i32 @nish_read_file(i8* %26, i8** %read.out)
  %28 = load i8*, i8** %read.out, align 8
  %29 = call i8* @nish_alloc_struct(i64 24)
  %30 = bitcast i8* %29 to %struct.nish_result.str.i32*
  %31 = icmp eq i32 %27, 0
  %32 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %30, i32 0, i32 0
  store i1 %31, i1* %32, align 1
  %33 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %30, i32 0, i32 1
  store i8* %28, i8** %33, align 8
  %34 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %30, i32 0, i32 2
  store i32 %27, i32* %34, align 4
  %35 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %30, i32 0, i32 0
  %36 = load i1, i1* %35, align 1
  br i1 %36, label %res.ok, label %res.alt

res.ok:
  %37 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %30, i32 0, i32 1
  %38 = load i8*, i8** %37, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %39 = phi i8* [ %38, %res.ok ], [ bitcast ({ i64, [1 x i8] }* @.str.7 to i8*), %res.alt ]
  %40 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.6 to i8*), i8* %39)
  call void @nish_print(i8* %40)
  %41 = load i8*, i8** %path.addr, align 8
  %42 = call i32 @nish_write_file_mode(i8* %41, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*), i32 -1)
  %43 = icmp slt i32 %42, 0
  %44 = sub i32 0, %42
  %45 = select i1 %43, i32 %44, i32 0
  %46 = icmp eq i32 %45, 0
  %47 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %46, i1* %47, align 1
  %48 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %45, i32* %48, align 4
  %49 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %50 = load i1, i1* %49, align 1
  %51 = insertvalue { i1, i32, i32 } undef, i1 %50, 0
  %52 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  %53 = load i32, i32* %52, align 4
  %54 = insertvalue { i1, i32, i32 } %51, i32 %53, 2
  %55 = call i64 @nish_arena_mark()
  %56 = call i8* @answer({ i1, i32, i32 } %54)
  %57 = call i8* @nish_arena_keep(i64 %55, i8* %56)
  %58 = call i8* @nish_str_concat(i8* bitcast ({ i64, [16 x i8] }* @.str.8 to i8*), i8* %57)
  call void @nish_print(i8* %58)
  %59 = load i8*, i8** %path.addr, align 8
  %60 = call i32 @nish_write_file_mode(i8* %59, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*), i32 2432)
  %61 = icmp slt i32 %60, 0
  %62 = sub i32 0, %60
  %63 = select i1 %61, i32 %62, i32 0
  %64 = icmp eq i32 %63, 0
  %65 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %64, i1* %65, align 1
  %66 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %63, i32* %66, align 4
  %67 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  %68 = load i1, i1* %67, align 1
  %69 = insertvalue { i1, i32, i32 } undef, i1 %68, 0
  %70 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  %71 = load i32, i32* %70, align 4
  %72 = insertvalue { i1, i32, i32 } %69, i32 %71, 2
  %73 = call i64 @nish_arena_mark()
  %74 = call i8* @answer({ i1, i32, i32 } %72)
  %75 = call i8* @nish_arena_keep(i64 %73, i8* %74)
  %76 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.10 to i8*), i8* %75)
  call void @nish_print(i8* %76)
  %77 = load i8*, i8** %path.addr, align 8
  %78 = call i32 @nish_write_file_mode(i8* %77, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*), i32 4096)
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
  %94 = call i8* @nish_str_concat(i8* bitcast ({ i64, [19 x i8] }* @.str.11 to i8*), i8* %93)
  call void @nish_print(i8* %94)
  %95 = load i8*, i8** %path.addr, align 8
  %96 = call i32 @nish_read_file(i8* %95, i8** %read.out.1)
  %97 = load i8*, i8** %read.out.1, align 8
  %98 = call i8* @nish_alloc_struct(i64 24)
  %99 = bitcast i8* %98 to %struct.nish_result.str.i32*
  %100 = icmp eq i32 %96, 0
  %101 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %99, i32 0, i32 0
  store i1 %100, i1* %101, align 1
  %102 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %99, i32 0, i32 1
  store i8* %97, i8** %102, align 8
  %103 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %99, i32 0, i32 2
  store i32 %96, i32* %103, align 4
  %104 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %99, i32 0, i32 0
  %105 = load i1, i1* %104, align 1
  br i1 %105, label %res.ok.1, label %res.alt.1

res.ok.1:
  %106 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %99, i32 0, i32 1
  %107 = load i8*, i8** %106, align 8
  br label %res.end.1

res.alt.1:
  br label %res.end.1

res.end.1:
  %108 = phi i8* [ %107, %res.ok.1 ], [ bitcast ({ i64, [1 x i8] }* @.str.7 to i8*), %res.alt.1 ]
  %109 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.12 to i8*), i8* %108)
  call void @nish_print(i8* %109)
  %110 = call i32 @nish_write_file_mode(i8* bitcast ({ i64, [34 x i8] }* @.str.14 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*), i32 384)
  %111 = icmp slt i32 %110, 0
  %112 = sub i32 0, %110
  %113 = select i1 %111, i32 %112, i32 0
  %114 = icmp eq i32 %113, 0
  %115 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  store i1 %114, i1* %115, align 1
  %116 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  store i32 %113, i32* %116, align 4
  %117 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  %118 = load i1, i1* %117, align 1
  %119 = insertvalue { i1, i32, i32 } undef, i1 %118, 0
  %120 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  %121 = load i32, i32* %120, align 4
  %122 = insertvalue { i1, i32, i32 } %119, i32 %121, 2
  %123 = call i64 @nish_arena_mark()
  %124 = call i8* @answer({ i1, i32, i32 } %122)
  %125 = call i8* @nish_arena_keep(i64 %123, i8* %124)
  %126 = call i8* @nish_str_concat(i8* bitcast ({ i64, [20 x i8] }* @.str.13 to i8*), i8* %125)
  call void @nish_print(i8* %126)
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
