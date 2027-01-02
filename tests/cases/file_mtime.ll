%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_result.i32.i32 = type { i1, i32, i32 }
%struct.nish_result.f64.i32 = type { i1, double, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"build/test/file_mtime.txt\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"build/test\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"hello\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"as its name: \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c", after 1970: \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"closed: \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c", then an error: \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"no descriptor: a time\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"no descriptor: err \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_mkdir_status(i8* noundef nonnull readonly align 8 nocapture) #2
declare noundef i32 @nish_file_open(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_file_mtime(i32 noundef, double* noundef nonnull nocapture writeonly) #0
declare noundef i32 @nish_file_close(i32 noundef) #0
declare noundef i32 @nish_stat_mtime_into(i8* noundef nonnull readonly align 8 nocapture, double* noundef nonnull nocapture writeonly) #2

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

define noundef i32 @nish_main() #0 {
entry:
  %path.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %fd.addr = alloca i32, align 4
  %own.addr = alloca %struct.nish_result.f64.i32*, align 8
  %stat.out = alloca double, align 8
  %named.addr = alloca %struct.nish_result.f64.i32*, align 8
  %stat.out.1 = alloca double, align 8
  %same.addr = alloca i1, align 1
  %nish_result.void.i32.obj.3 = alloca %struct.nish_result.void.i32, align 8
  %stat.out.2 = alloca double, align 8
  %shut.addr = alloca %struct.nish_result.f64.i32*, align 8
  %stat.out.3 = alloca double, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [26 x i8] }* @.str.0 to i8*), i8** %path.addr, align 8
  %0 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*))
  %1 = icmp eq i32 %0, 0
  %2 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %0, i32* %3, align 4
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  %6 = call i1 @llvm.expect.i1(i1 %5, i1 true)
  %7 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [11 x i8] }* @.str.2 to i8*))
  %8 = icmp eq i32 %7, 0
  %9 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %8, i1* %9, align 1
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %7, i32* %10, align 4
  %11 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %12 = load i1, i1* %11, align 1
  %13 = call i1 @llvm.expect.i1(i1 %12, i1 true)
  %14 = load i8*, i8** %path.addr, align 8
  %15 = call i32 @nish_write_file(i8* %14, i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*))
  %16 = icmp eq i32 %15, 0
  %17 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %16, i1* %17, align 1
  %18 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %15, i32* %18, align 4
  %19 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %20 = load i1, i1* %19, align 1
  %21 = xor i1 %20, true
  %22 = call i1 @llvm.expect.i1(i1 %21, i1 false)
  br i1 %22, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %23 = load i8*, i8** %path.addr, align 8
  %24 = call i32 @nish_file_open(i8* %23)
  %25 = call i8* @nish_alloc_struct(i64 12)
  %26 = bitcast i8* %25 to %struct.nish_result.i32.i32*
  %27 = icmp sge i32 %24, 0
  %28 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %26, i32 0, i32 0
  store i1 %27, i1* %28, align 1
  %29 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %26, i32 0, i32 1
  store i32 %24, i32* %29, align 4
  %30 = sub i32 0, %24
  %31 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %26, i32 0, i32 2
  store i32 %30, i32* %31, align 4
  %32 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %26, i32 0, i32 0
  %33 = load i1, i1* %32, align 1
  br i1 %33, label %res.ok, label %res.alt

res.ok:
  %34 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %26, i32 0, i32 1
  %35 = load i32, i32* %34, align 4
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %36 = phi i32 [ %35, %res.ok ], [ -1, %res.alt ]
  store i32 %36, i32* %fd.addr, align 4
  %37 = load i32, i32* %fd.addr, align 4
  %38 = call i32 @nish_file_mtime(i32 %37, double* %stat.out)
  %39 = load double, double* %stat.out, align 8
  %40 = call i8* @nish_alloc_struct(i64 24)
  %41 = bitcast i8* %40 to %struct.nish_result.f64.i32*
  %42 = icmp eq i32 %38, 0
  %43 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %41, i32 0, i32 0
  store i1 %42, i1* %43, align 1
  %44 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %41, i32 0, i32 1
  store double %39, double* %44, align 8
  %45 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %41, i32 0, i32 2
  store i32 %38, i32* %45, align 4
  store %struct.nish_result.f64.i32* %41, %struct.nish_result.f64.i32** %own.addr, align 8
  %46 = load i8*, i8** %path.addr, align 8
  %47 = call i32 @nish_stat_mtime_into(i8* %46, double* %stat.out.1)
  %48 = load double, double* %stat.out.1, align 8
  %49 = call i8* @nish_alloc_struct(i64 24)
  %50 = bitcast i8* %49 to %struct.nish_result.f64.i32*
  %51 = icmp eq i32 %47, 0
  %52 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %50, i32 0, i32 0
  store i1 %51, i1* %52, align 1
  %53 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %50, i32 0, i32 1
  store double %48, double* %53, align 8
  %54 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %50, i32 0, i32 2
  store i32 %47, i32* %54, align 4
  store %struct.nish_result.f64.i32* %50, %struct.nish_result.f64.i32** %named.addr, align 8
  %55 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %own.addr, align 8
  %56 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %55, i32 0, i32 0
  %57 = load i1, i1* %56, align 1
  br i1 %57, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %58 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %named.addr, align 8
  %59 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %58, i32 0, i32 0
  %60 = load i1, i1* %59, align 1
  br label %land.end.1

land.end.1:
  %61 = phi i1 [ false, %res.end ], [ %60, %land.rhs.1 ]
  br i1 %61, label %land.rhs, label %land.end

land.rhs:
  %62 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %own.addr, align 8
  %63 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %62, i32 0, i32 1
  %64 = load double, double* %63, align 8
  %65 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %named.addr, align 8
  %66 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %65, i32 0, i32 1
  %67 = load double, double* %66, align 8
  %68 = fcmp oeq double %64, %67
  br label %land.end

land.end:
  %69 = phi i1 [ false, %land.end.1 ], [ %68, %land.rhs ]
  store i1 %69, i1* %same.addr, align 1
  %70 = load i1, i1* %same.addr, align 1
  %71 = select i1 %70, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %72 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.4 to i8*), i8* %71)
  %73 = call i8* @nish_str_concat(i8* %72, i8* bitcast ({ i64, [15 x i8] }* @.str.7 to i8*))
  %74 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %own.addr, align 8
  %75 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %74, i32 0, i32 0
  %76 = load i1, i1* %75, align 1
  br i1 %76, label %res.ok.1, label %res.alt.1

res.ok.1:
  %77 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %74, i32 0, i32 1
  %78 = load double, double* %77, align 8
  br label %res.end.1

res.alt.1:
  br label %res.end.1

res.end.1:
  %79 = phi double [ %78, %res.ok.1 ], [ 0x0000000000000000, %res.alt.1 ]
  %80 = fcmp ogt double %79, 0x0000000000000000
  %81 = select i1 %80, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %82 = call i8* @nish_str_concat(i8* %73, i8* %81)
  call void @nish_print(i8* %82)
  %83 = load i32, i32* %fd.addr, align 4
  %84 = call i32 @nish_file_close(i32 %83)
  %85 = icmp slt i32 %84, 0
  %86 = sub i32 0, %84
  %87 = select i1 %85, i32 %86, i32 0
  %88 = icmp eq i32 %87, 0
  %89 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %88, i1* %89, align 1
  %90 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %87, i32* %90, align 4
  %91 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  %92 = load i1, i1* %91, align 1
  %93 = call i1 @llvm.expect.i1(i1 %92, i1 true)
  %94 = select i1 %93, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %95 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.8 to i8*), i8* %94)
  %96 = call i8* @nish_str_concat(i8* %95, i8* bitcast ({ i64, [18 x i8] }* @.str.9 to i8*))
  %97 = load i32, i32* %fd.addr, align 4
  %98 = call i32 @nish_file_mtime(i32 %97, double* %stat.out.2)
  %99 = load double, double* %stat.out.2, align 8
  %100 = call i8* @nish_alloc_struct(i64 24)
  %101 = bitcast i8* %100 to %struct.nish_result.f64.i32*
  %102 = icmp eq i32 %98, 0
  %103 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %101, i32 0, i32 0
  store i1 %102, i1* %103, align 1
  %104 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %101, i32 0, i32 1
  store double %99, double* %104, align 8
  %105 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %101, i32 0, i32 2
  store i32 %98, i32* %105, align 4
  %106 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %101, i32 0, i32 0
  %107 = load i1, i1* %106, align 1
  %108 = xor i1 %107, true
  %109 = call i1 @llvm.expect.i1(i1 %108, i1 false)
  %110 = select i1 %109, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %111 = call i8* @nish_str_concat(i8* %96, i8* %110)
  call void @nish_print(i8* %111)
  %112 = call i32 @nish_file_mtime(i32 -1, double* %stat.out.3)
  %113 = load double, double* %stat.out.3, align 8
  %114 = call i8* @nish_alloc_struct(i64 24)
  %115 = bitcast i8* %114 to %struct.nish_result.f64.i32*
  %116 = icmp eq i32 %112, 0
  %117 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %115, i32 0, i32 0
  store i1 %116, i1* %117, align 1
  %118 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %115, i32 0, i32 1
  store double %113, double* %118, align 8
  %119 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %115, i32 0, i32 2
  store i32 %112, i32* %119, align 4
  store %struct.nish_result.f64.i32* %115, %struct.nish_result.f64.i32** %shut.addr, align 8
  %120 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %shut.addr, align 8
  %121 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %120, i32 0, i32 0
  %122 = load i1, i1* %121, align 1
  br i1 %122, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %123 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %shut.addr, align 8
  %124 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %123, i32 0, i32 2
  %125 = load i32, i32* %124, align 4
  %126 = call i8* @nish_str_from_i32(i32 %125)
  %127 = call i8* @nish_str_concat(i8* bitcast ({ i64, [20 x i8] }* @.str.11 to i8*), i8* %126)
  br label %cond.end

cond.end:
  %128 = phi i8* [ bitcast ({ i64, [22 x i8] }* @.str.10 to i8*), %cond.true ], [ %127, %cond.false ]
  call void @nish_print(i8* %128)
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
