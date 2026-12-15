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
  br i1 %7, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %8 = load i8*, i8** %from.addr, align 8
  %9 = call i32 @nish_write_file(i8* %8, i8* bitcast ({ i64, [4 x i8] }* @.str.5 to i8*))
  %10 = icmp eq i32 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %10, i1* %11, align 1
  %12 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %9, i32* %12, align 4
  %13 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %14 = load i1, i1* %13, align 1
  %15 = xor i1 %14, true
  br i1 %15, label %if.then.1, label %if.end.1

if.then.1:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %16 = load i8*, i8** %from.addr, align 8
  %17 = load i8*, i8** %to.addr, align 8
  %18 = call i32 @nish_rename(i8* %16, i8* %17)
  %19 = icmp slt i32 %18, 0
  %20 = sub i32 0, %18
  %21 = select i1 %19, i32 %20, i32 0
  %22 = icmp eq i32 %21, 0
  %23 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %22, i1* %23, align 1
  %24 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %21, i32* %24, align 4
  %25 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %26 = load i1, i1* %25, align 1
  %27 = insertvalue { i1, i32, i32 } undef, i1 %26, 0
  %28 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  %29 = load i32, i32* %28, align 4
  %30 = insertvalue { i1, i32, i32 } %27, i32 %29, 2
  %31 = call i64 @nish_arena_mark()
  %32 = call i8* @answer({ i1, i32, i32 } %30)
  %33 = call i8* @nish_arena_keep(i64 %31, i8* %32)
  %34 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*), i8* %33)
  call void @nish_print(i8* %34)
  %35 = load i8*, i8** %to.addr, align 8
  %36 = call i32 @nish_read_file(i8* %35, i8** %read.out)
  %37 = load i8*, i8** %read.out, align 8
  %38 = call i8* @nish_alloc_struct(i64 24)
  %39 = bitcast i8* %38 to %struct.nish_result.str.i32*
  %40 = icmp eq i32 %36, 0
  %41 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %39, i32 0, i32 0
  store i1 %40, i1* %41, align 1
  %42 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %39, i32 0, i32 1
  store i8* %37, i8** %42, align 8
  %43 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %39, i32 0, i32 2
  store i32 %36, i32* %43, align 4
  %44 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %39, i32 0, i32 0
  %45 = load i1, i1* %44, align 1
  br i1 %45, label %res.ok, label %res.alt

res.ok:
  %46 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %39, i32 0, i32 1
  %47 = load i8*, i8** %46, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %48 = phi i8* [ %47, %res.ok ], [ bitcast ({ i64, [1 x i8] }* @.str.8 to i8*), %res.alt ]
  %49 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.7 to i8*), i8* %48)
  call void @nish_print(i8* %49)
  %50 = load i8*, i8** %from.addr, align 8
  %51 = call i32 @nish_read_file(i8* %50, i8** %read.out.1)
  %52 = load i8*, i8** %read.out.1, align 8
  %53 = call i8* @nish_alloc_struct(i64 24)
  %54 = bitcast i8* %53 to %struct.nish_result.str.i32*
  %55 = icmp eq i32 %51, 0
  %56 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %54, i32 0, i32 0
  store i1 %55, i1* %56, align 1
  %57 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %54, i32 0, i32 1
  store i8* %52, i8** %57, align 8
  %58 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %54, i32 0, i32 2
  store i32 %51, i32* %58, align 4
  %59 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %54, i32 0, i32 0
  %60 = load i1, i1* %59, align 1
  %61 = xor i1 %60, true
  %62 = select i1 %61, i8* bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.11 to i8*)
  %63 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.9 to i8*), i8* %62)
  call void @nish_print(i8* %63)
  %64 = load i8*, i8** %from.addr, align 8
  %65 = load i8*, i8** %to.addr, align 8
  %66 = call i32 @nish_rename(i8* %64, i8* %65)
  %67 = icmp slt i32 %66, 0
  %68 = sub i32 0, %66
  %69 = select i1 %67, i32 %68, i32 0
  %70 = icmp eq i32 %69, 0
  %71 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %70, i1* %71, align 1
  %72 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %69, i32* %72, align 4
  %73 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  %74 = load i1, i1* %73, align 1
  %75 = insertvalue { i1, i32, i32 } undef, i1 %74, 0
  %76 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  %77 = load i32, i32* %76, align 4
  %78 = insertvalue { i1, i32, i32 } %75, i32 %77, 2
  %79 = call i64 @nish_arena_mark()
  %80 = call i8* @answer({ i1, i32, i32 } %78)
  %81 = call i8* @nish_arena_keep(i64 %79, i8* %80)
  %82 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.12 to i8*), i8* %81)
  call void @nish_print(i8* %82)
  %83 = load i8*, i8** %to.addr, align 8
  %84 = call i32 @nish_read_file(i8* %83, i8** %read.out.2)
  %85 = load i8*, i8** %read.out.2, align 8
  %86 = call i8* @nish_alloc_struct(i64 24)
  %87 = bitcast i8* %86 to %struct.nish_result.str.i32*
  %88 = icmp eq i32 %84, 0
  %89 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %87, i32 0, i32 0
  store i1 %88, i1* %89, align 1
  %90 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %87, i32 0, i32 1
  store i8* %85, i8** %90, align 8
  %91 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %87, i32 0, i32 2
  store i32 %84, i32* %91, align 4
  %92 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %87, i32 0, i32 0
  %93 = load i1, i1* %92, align 1
  br i1 %93, label %res.ok.1, label %res.alt.1

res.ok.1:
  %94 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %87, i32 0, i32 1
  %95 = load i8*, i8** %94, align 8
  br label %res.end.1

res.alt.1:
  br label %res.end.1

res.end.1:
  %96 = phi i8* [ %95, %res.ok.1 ], [ bitcast ({ i64, [1 x i8] }* @.str.8 to i8*), %res.alt.1 ]
  %97 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.13 to i8*), i8* %96)
  call void @nish_print(i8* %97)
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
