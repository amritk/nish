%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"build/test/io_files.txt\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"hello\0A\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"world\0A\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"build/test/io_files-no-such-file.txt\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"build/test\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noundef i32 @nish_read_file(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #0
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_append_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0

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
  %text.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %missing.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out.1 = alloca i8*, align 8
  %refused.addr = alloca %struct.nish_result.void.i32*, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %notAppended.addr = alloca %struct.nish_result.void.i32*, align 8
  %nish_result.void.i32.obj.3 = alloca %struct.nish_result.void.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [24 x i8] }* @.str.0 to i8*), i8** %path.addr, align 8
  %0 = load i8*, i8** %path.addr, align 8
  %1 = call i32 @nish_write_file(i8* %0, i8* bitcast ({ i64, [7 x i8] }* @.str.1 to i8*))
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
  %10 = call i32 @nish_append_file(i8* %9, i8* bitcast ({ i64, [7 x i8] }* @.str.2 to i8*))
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
  %18 = load i8*, i8** %path.addr, align 8
  %19 = call i32 @nish_read_file(i8* %18, i8** %read.out)
  %20 = load i8*, i8** %read.out, align 8
  %21 = call i8* @nish_alloc_struct(i64 24)
  %22 = bitcast i8* %21 to %struct.nish_result.str.i32*
  %23 = icmp eq i32 %19, 0
  %24 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %22, i32 0, i32 0
  store i1 %23, i1* %24, align 1
  %25 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %22, i32 0, i32 1
  store i8* %20, i8** %25, align 8
  %26 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %22, i32 0, i32 2
  store i32 %19, i32* %26, align 4
  store %struct.nish_result.str.i32* %22, %struct.nish_result.str.i32** %text.addr, align 8
  %27 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %text.addr, align 8
  %28 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %27, i32 0, i32 0
  %29 = load i1, i1* %28, align 1
  %30 = xor i1 %29, true
  %31 = call i1 @llvm.expect.i1(i1 %30, i1 false)
  br i1 %31, label %if.then.2, label %if.end.2

if.then.2:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.2:
  %32 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %text.addr, align 8
  %33 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %32, i32 0, i32 1
  %34 = load i8*, i8** %33, align 8
  %35 = bitcast i8* %34 to i64*
  %36 = load i64, i64* %35, align 8
  %37 = trunc i64 %36 to i32
  %38 = call i8* @nish_str_from_i32(i32 %37)
  call void @nish_print(i8* %38)
  %39 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %text.addr, align 8
  %40 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %39, i32 0, i32 1
  %41 = load i8*, i8** %40, align 8
  call void @nish_print(i8* %41)
  %42 = call i32 @nish_read_file(i8* bitcast ({ i64, [37 x i8] }* @.str.3 to i8*), i8** %read.out.1)
  %43 = load i8*, i8** %read.out.1, align 8
  %44 = call i8* @nish_alloc_struct(i64 24)
  %45 = bitcast i8* %44 to %struct.nish_result.str.i32*
  %46 = icmp eq i32 %42, 0
  %47 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %45, i32 0, i32 0
  store i1 %46, i1* %47, align 1
  %48 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %45, i32 0, i32 1
  store i8* %43, i8** %48, align 8
  %49 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %45, i32 0, i32 2
  store i32 %42, i32* %49, align 4
  store %struct.nish_result.str.i32* %45, %struct.nish_result.str.i32** %missing.addr, align 8
  %50 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %missing.addr, align 8
  %51 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %50, i32 0, i32 0
  %52 = load i1, i1* %51, align 1
  %53 = xor i1 %52, true
  %54 = call i1 @llvm.expect.i1(i1 %53, i1 false)
  br i1 %54, label %cond.true, label %cond.false

cond.true:
  %55 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %missing.addr, align 8
  %56 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %55, i32 0, i32 2
  %57 = load i32, i32* %56, align 4
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %58 = phi i32 [ %57, %cond.true ], [ -1, %cond.false ]
  %59 = call i8* @nish_str_from_i32(i32 %58)
  call void @nish_print(i8* %59)
  %60 = call i32 @nish_write_file(i8* bitcast ({ i64, [11 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %61 = icmp eq i32 %60, 0
  %62 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %61, i1* %62, align 1
  %63 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %60, i32* %63, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, %struct.nish_result.void.i32** %refused.addr, align 8
  %64 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %refused.addr, align 8
  %65 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %64, i32 0, i32 0
  %66 = load i1, i1* %65, align 1
  %67 = xor i1 %66, true
  %68 = call i1 @llvm.expect.i1(i1 %67, i1 false)
  br i1 %68, label %cond.true.1, label %cond.false.1

cond.true.1:
  %69 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %refused.addr, align 8
  %70 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %69, i32 0, i32 1
  %71 = load i32, i32* %70, align 4
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %72 = phi i32 [ %71, %cond.true.1 ], [ -1, %cond.false.1 ]
  %73 = call i8* @nish_str_from_i32(i32 %72)
  call void @nish_print(i8* %73)
  %74 = call i32 @nish_append_file(i8* bitcast ({ i64, [11 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %75 = icmp eq i32 %74, 0
  %76 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %75, i1* %76, align 1
  %77 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %74, i32* %77, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, %struct.nish_result.void.i32** %notAppended.addr, align 8
  %78 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %notAppended.addr, align 8
  %79 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %78, i32 0, i32 0
  %80 = load i1, i1* %79, align 1
  %81 = xor i1 %80, true
  %82 = call i1 @llvm.expect.i1(i1 %81, i1 false)
  br i1 %82, label %cond.true.2, label %cond.false.2

cond.true.2:
  %83 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %notAppended.addr, align 8
  %84 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %83, i32 0, i32 1
  %85 = load i32, i32* %84, align 4
  br label %cond.end.2

cond.false.2:
  br label %cond.end.2

cond.end.2:
  %86 = phi i32 [ %85, %cond.true.2 ], [ -1, %cond.false.2 ]
  %87 = call i8* @nish_str_from_i32(i32 %86)
  call void @nish_print(i8* %87)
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
