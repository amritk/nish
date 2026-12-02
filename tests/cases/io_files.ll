%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"build/test/io_files.txt\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"hello\0A\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"world\0A\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"build/test/io_files-no-such-file.txt\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"/sys/kernel/notes\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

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
  br i1 %7, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %8 = load i8*, i8** %path.addr, align 8
  %9 = call i32 @nish_append_file(i8* %8, i8* bitcast ({ i64, [7 x i8] }* @.str.2 to i8*))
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
  %16 = load i8*, i8** %path.addr, align 8
  %17 = call i32 @nish_read_file(i8* %16, i8** %read.out)
  %18 = load i8*, i8** %read.out, align 8
  %19 = call i8* @nish_alloc_struct(i64 24)
  %20 = bitcast i8* %19 to %struct.nish_result.str.i32*
  %21 = icmp eq i32 %17, 0
  %22 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %20, i32 0, i32 0
  store i1 %21, i1* %22, align 1
  %23 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %20, i32 0, i32 1
  store i8* %18, i8** %23, align 8
  %24 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %20, i32 0, i32 2
  store i32 %17, i32* %24, align 4
  store %struct.nish_result.str.i32* %20, %struct.nish_result.str.i32** %text.addr, align 8
  %25 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %text.addr, align 8
  %26 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %25, i32 0, i32 0
  %27 = load i1, i1* %26, align 1
  %28 = xor i1 %27, true
  br i1 %28, label %if.then.2, label %if.end.2

if.then.2:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.2:
  %29 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %text.addr, align 8
  %30 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %29, i32 0, i32 1
  %31 = load i8*, i8** %30, align 8
  %32 = bitcast i8* %31 to i64*
  %33 = load i64, i64* %32, align 8
  %34 = trunc i64 %33 to i32
  %35 = call i8* @nish_str_from_i32(i32 %34)
  call void @nish_print(i8* %35)
  %36 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %text.addr, align 8
  %37 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %36, i32 0, i32 1
  %38 = load i8*, i8** %37, align 8
  call void @nish_print(i8* %38)
  %39 = call i32 @nish_read_file(i8* bitcast ({ i64, [37 x i8] }* @.str.3 to i8*), i8** %read.out.1)
  %40 = load i8*, i8** %read.out.1, align 8
  %41 = call i8* @nish_alloc_struct(i64 24)
  %42 = bitcast i8* %41 to %struct.nish_result.str.i32*
  %43 = icmp eq i32 %39, 0
  %44 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %42, i32 0, i32 0
  store i1 %43, i1* %44, align 1
  %45 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %42, i32 0, i32 1
  store i8* %40, i8** %45, align 8
  %46 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %42, i32 0, i32 2
  store i32 %39, i32* %46, align 4
  store %struct.nish_result.str.i32* %42, %struct.nish_result.str.i32** %missing.addr, align 8
  %47 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %missing.addr, align 8
  %48 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %47, i32 0, i32 0
  %49 = load i1, i1* %48, align 1
  %50 = xor i1 %49, true
  br i1 %50, label %cond.true, label %cond.false

cond.true:
  %51 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %missing.addr, align 8
  %52 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %51, i32 0, i32 2
  %53 = load i32, i32* %52, align 4
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %54 = phi i32 [ %53, %cond.true ], [ -1, %cond.false ]
  %55 = call i8* @nish_str_from_i32(i32 %54)
  call void @nish_print(i8* %55)
  %56 = call i32 @nish_write_file(i8* bitcast ({ i64, [18 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %57 = icmp eq i32 %56, 0
  %58 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %57, i1* %58, align 1
  %59 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %56, i32* %59, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, %struct.nish_result.void.i32** %refused.addr, align 8
  %60 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %refused.addr, align 8
  %61 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %60, i32 0, i32 0
  %62 = load i1, i1* %61, align 1
  %63 = xor i1 %62, true
  br i1 %63, label %cond.true.1, label %cond.false.1

cond.true.1:
  %64 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %refused.addr, align 8
  %65 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %64, i32 0, i32 1
  %66 = load i32, i32* %65, align 4
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %67 = phi i32 [ %66, %cond.true.1 ], [ -1, %cond.false.1 ]
  %68 = call i8* @nish_str_from_i32(i32 %67)
  call void @nish_print(i8* %68)
  %69 = call i32 @nish_append_file(i8* bitcast ({ i64, [18 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %70 = icmp eq i32 %69, 0
  %71 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %70, i1* %71, align 1
  %72 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %69, i32* %72, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, %struct.nish_result.void.i32** %notAppended.addr, align 8
  %73 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %notAppended.addr, align 8
  %74 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %73, i32 0, i32 0
  %75 = load i1, i1* %74, align 1
  %76 = xor i1 %75, true
  br i1 %76, label %cond.true.2, label %cond.false.2

cond.true.2:
  %77 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %notAppended.addr, align 8
  %78 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %77, i32 0, i32 1
  %79 = load i32, i32* %78, align 4
  br label %cond.end.2

cond.false.2:
  br label %cond.end.2

cond.end.2:
  %80 = phi i32 [ %79, %cond.true.2 ], [ -1, %cond.false.2 ]
  %81 = call i8* @nish_str_from_i32(i32 %80)
  call void @nish_print(i8* %81)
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
