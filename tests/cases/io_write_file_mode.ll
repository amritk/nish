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
  %8 = call i1 @llvm.expect.i1(i1 %7, i1 false)
  br i1 %8, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %9 = load i8*, i8** %path.addr, align 8
  %10 = call i32 @nish_write_file_mode(i8* %9, i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*), i32 384)
  %11 = icmp slt i32 %10, 0
  %12 = sub i32 0, %10
  %13 = select i1 %11, i32 %12, i32 0
  %14 = icmp eq i32 %13, 0
  %15 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %14, i1* %15, align 1
  %16 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %13, i32* %16, align 4
  %17 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %18 = load i1, i1* %17, align 1
  %19 = insertvalue { i1, i32, i32 } undef, i1 %18, 0
  %20 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  %21 = load i32, i32* %20, align 4
  %22 = insertvalue { i1, i32, i32 } %19, i32 %21, 2
  %23 = call i64 @nish_arena_mark()
  %24 = call i8* @answer({ i1, i32, i32 } %22)
  %25 = call i8* @nish_arena_keep(i64 %23, i8* %24)
  %26 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.4 to i8*), i8* %25)
  call void @nish_print(i8* %26)
  %27 = load i8*, i8** %path.addr, align 8
  %28 = call i32 @nish_read_file(i8* %27, i8** %read.out)
  %29 = load i8*, i8** %read.out, align 8
  %30 = call i8* @nish_alloc_struct(i64 24)
  %31 = bitcast i8* %30 to %struct.nish_result.str.i32*
  %32 = icmp eq i32 %28, 0
  %33 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %31, i32 0, i32 0
  store i1 %32, i1* %33, align 1
  %34 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %31, i32 0, i32 1
  store i8* %29, i8** %34, align 8
  %35 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %31, i32 0, i32 2
  store i32 %28, i32* %35, align 4
  %36 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %31, i32 0, i32 0
  %37 = load i1, i1* %36, align 1
  br i1 %37, label %res.ok, label %res.alt

res.ok:
  %38 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %31, i32 0, i32 1
  %39 = load i8*, i8** %38, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %40 = phi i8* [ %39, %res.ok ], [ bitcast ({ i64, [1 x i8] }* @.str.7 to i8*), %res.alt ]
  %41 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.6 to i8*), i8* %40)
  call void @nish_print(i8* %41)
  %42 = load i8*, i8** %path.addr, align 8
  %43 = call i32 @nish_write_file_mode(i8* %42, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*), i32 -1)
  %44 = icmp slt i32 %43, 0
  %45 = sub i32 0, %43
  %46 = select i1 %44, i32 %45, i32 0
  %47 = icmp eq i32 %46, 0
  %48 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %47, i1* %48, align 1
  %49 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %46, i32* %49, align 4
  %50 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %51 = load i1, i1* %50, align 1
  %52 = insertvalue { i1, i32, i32 } undef, i1 %51, 0
  %53 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  %54 = load i32, i32* %53, align 4
  %55 = insertvalue { i1, i32, i32 } %52, i32 %54, 2
  %56 = call i64 @nish_arena_mark()
  %57 = call i8* @answer({ i1, i32, i32 } %55)
  %58 = call i8* @nish_arena_keep(i64 %56, i8* %57)
  %59 = call i8* @nish_str_concat(i8* bitcast ({ i64, [16 x i8] }* @.str.8 to i8*), i8* %58)
  call void @nish_print(i8* %59)
  %60 = load i8*, i8** %path.addr, align 8
  %61 = call i32 @nish_write_file_mode(i8* %60, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*), i32 2432)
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
  %77 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.10 to i8*), i8* %76)
  call void @nish_print(i8* %77)
  %78 = load i8*, i8** %path.addr, align 8
  %79 = call i32 @nish_write_file_mode(i8* %78, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*), i32 4096)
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
  %95 = call i8* @nish_str_concat(i8* bitcast ({ i64, [19 x i8] }* @.str.11 to i8*), i8* %94)
  call void @nish_print(i8* %95)
  %96 = load i8*, i8** %path.addr, align 8
  %97 = call i32 @nish_read_file(i8* %96, i8** %read.out.1)
  %98 = load i8*, i8** %read.out.1, align 8
  %99 = call i8* @nish_alloc_struct(i64 24)
  %100 = bitcast i8* %99 to %struct.nish_result.str.i32*
  %101 = icmp eq i32 %97, 0
  %102 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %100, i32 0, i32 0
  store i1 %101, i1* %102, align 1
  %103 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %100, i32 0, i32 1
  store i8* %98, i8** %103, align 8
  %104 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %100, i32 0, i32 2
  store i32 %97, i32* %104, align 4
  %105 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %100, i32 0, i32 0
  %106 = load i1, i1* %105, align 1
  br i1 %106, label %res.ok.1, label %res.alt.1

res.ok.1:
  %107 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %100, i32 0, i32 1
  %108 = load i8*, i8** %107, align 8
  br label %res.end.1

res.alt.1:
  br label %res.end.1

res.end.1:
  %109 = phi i8* [ %108, %res.ok.1 ], [ bitcast ({ i64, [1 x i8] }* @.str.7 to i8*), %res.alt.1 ]
  %110 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.12 to i8*), i8* %109)
  call void @nish_print(i8* %110)
  %111 = call i32 @nish_write_file_mode(i8* bitcast ({ i64, [34 x i8] }* @.str.14 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*), i32 384)
  %112 = icmp slt i32 %111, 0
  %113 = sub i32 0, %111
  %114 = select i1 %112, i32 %113, i32 0
  %115 = icmp eq i32 %114, 0
  %116 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  store i1 %115, i1* %116, align 1
  %117 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  store i32 %114, i32* %117, align 4
  %118 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  %119 = load i1, i1* %118, align 1
  %120 = insertvalue { i1, i32, i32 } undef, i1 %119, 0
  %121 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  %122 = load i32, i32* %121, align 4
  %123 = insertvalue { i1, i32, i32 } %120, i32 %122, 2
  %124 = call i64 @nish_arena_mark()
  %125 = call i8* @answer({ i1, i32, i32 } %123)
  %126 = call i8* @nish_arena_keep(i64 %124, i8* %125)
  %127 = call i8* @nish_str_concat(i8* bitcast ({ i64, [20 x i8] }* @.str.13 to i8*), i8* %126)
  call void @nish_print(i8* %127)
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
