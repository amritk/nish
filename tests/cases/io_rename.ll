%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"build/test/io_rename_from.txt\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"build/test/io_rename_to.txt\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"old\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"new\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"rename: \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"target: \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"source gone: \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"missing source: \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"target kept: \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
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

define noundef i32 @nish_main() #0 {
entry:
  %from.addr = alloca i8*, align 8
  %to.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %read.out = alloca i8*, align 8
  %read.out.1 = alloca i8*, align 8
  %read.out.2 = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [30 x i8] }* @.str.0 to i8*), i8** %from.addr, align 8
  store i8* bitcast ({ i64, [28 x i8] }* @.str.1 to i8*), i8** %to.addr, align 8
  %0 = load i8*, i8** %to.addr, align 8
  %1 = call i32 @nish_write_file(i8* %0, i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*))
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
  %9 = call i32 @nish_write_file(i8* %8, i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*))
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
  %19 = call i8* @nish_str_from_i32(i32 %18)
  %20 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.4 to i8*), i8* %19)
  call void @nish_print(i8* %20)
  %21 = load i8*, i8** %to.addr, align 8
  %22 = call i32 @nish_read_file(i8* %21, i8** %read.out)
  %23 = load i8*, i8** %read.out, align 8
  %24 = call i8* @nish_alloc_struct(i64 24)
  %25 = bitcast i8* %24 to %struct.nish_result.str.i32*
  %26 = icmp eq i32 %22, 0
  %27 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %25, i32 0, i32 0
  store i1 %26, i1* %27, align 1
  %28 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %25, i32 0, i32 1
  store i8* %23, i8** %28, align 8
  %29 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %25, i32 0, i32 2
  store i32 %22, i32* %29, align 4
  %30 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %25, i32 0, i32 0
  %31 = load i1, i1* %30, align 1
  br i1 %31, label %res.ok, label %res.alt

res.ok:
  %32 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %25, i32 0, i32 1
  %33 = load i8*, i8** %32, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %34 = phi i8* [ %33, %res.ok ], [ bitcast ({ i64, [1 x i8] }* @.str.6 to i8*), %res.alt ]
  %35 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.5 to i8*), i8* %34)
  call void @nish_print(i8* %35)
  %36 = load i8*, i8** %from.addr, align 8
  %37 = call i32 @nish_read_file(i8* %36, i8** %read.out.1)
  %38 = load i8*, i8** %read.out.1, align 8
  %39 = call i8* @nish_alloc_struct(i64 24)
  %40 = bitcast i8* %39 to %struct.nish_result.str.i32*
  %41 = icmp eq i32 %37, 0
  %42 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %40, i32 0, i32 0
  store i1 %41, i1* %42, align 1
  %43 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %40, i32 0, i32 1
  store i8* %38, i8** %43, align 8
  %44 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %40, i32 0, i32 2
  store i32 %37, i32* %44, align 4
  %45 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %40, i32 0, i32 0
  %46 = load i1, i1* %45, align 1
  %47 = xor i1 %46, true
  %48 = select i1 %47, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.9 to i8*)
  %49 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.7 to i8*), i8* %48)
  call void @nish_print(i8* %49)
  %50 = load i8*, i8** %from.addr, align 8
  %51 = load i8*, i8** %to.addr, align 8
  %52 = call i32 @nish_rename(i8* %50, i8* %51)
  %53 = call i8* @nish_str_from_i32(i32 %52)
  %54 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.10 to i8*), i8* %53)
  call void @nish_print(i8* %54)
  %55 = load i8*, i8** %to.addr, align 8
  %56 = call i32 @nish_read_file(i8* %55, i8** %read.out.2)
  %57 = load i8*, i8** %read.out.2, align 8
  %58 = call i8* @nish_alloc_struct(i64 24)
  %59 = bitcast i8* %58 to %struct.nish_result.str.i32*
  %60 = icmp eq i32 %56, 0
  %61 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %59, i32 0, i32 0
  store i1 %60, i1* %61, align 1
  %62 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %59, i32 0, i32 1
  store i8* %57, i8** %62, align 8
  %63 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %59, i32 0, i32 2
  store i32 %56, i32* %63, align 4
  %64 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %59, i32 0, i32 0
  %65 = load i1, i1* %64, align 1
  br i1 %65, label %res.ok.1, label %res.alt.1

res.ok.1:
  %66 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %59, i32 0, i32 1
  %67 = load i8*, i8** %66, align 8
  br label %res.end.1

res.alt.1:
  br label %res.end.1

res.end.1:
  %68 = phi i8* [ %67, %res.ok.1 ], [ bitcast ({ i64, [1 x i8] }* @.str.6 to i8*), %res.alt.1 ]
  %69 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.11 to i8*), i8* %68)
  call void @nish_print(i8* %69)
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
