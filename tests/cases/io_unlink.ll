%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ok\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"build/test/io_unlink.txt\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"doomed\0A\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"unlink: \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"gone: \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"missing: \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"build/test/io_unlink_dir\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"directory refused: \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"directory kept: \00" }, align 8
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
declare noundef i32 @nish_unlink(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_mkdir_status(i8* noundef nonnull readonly align 8 nocapture) #2
declare zeroext i1 @nish_is_dir(i8* noundef nonnull readonly align 8 nocapture) #2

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
  %file.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %read.out = alloca i8*, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %dir.addr = alloca i8*, align 8
  %nish_result.void.i32.obj.3 = alloca %struct.nish_result.void.i32, align 8
  %refused.addr = alloca %struct.nish_result.void.i32*, align 8
  %nish_result.void.i32.obj.4 = alloca %struct.nish_result.void.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [25 x i8] }* @.str.2 to i8*), i8** %file.addr, align 8
  %0 = load i8*, i8** %file.addr, align 8
  %1 = call i32 @nish_write_file(i8* %0, i8* bitcast ({ i64, [8 x i8] }* @.str.3 to i8*))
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
  %8 = load i8*, i8** %file.addr, align 8
  %9 = call i32 @nish_unlink(i8* %8)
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
  %25 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.4 to i8*), i8* %24)
  call void @nish_print(i8* %25)
  %26 = load i8*, i8** %file.addr, align 8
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
  %37 = xor i1 %36, true
  %38 = select i1 %37, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  %39 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*), i8* %38)
  call void @nish_print(i8* %39)
  %40 = load i8*, i8** %file.addr, align 8
  %41 = call i32 @nish_unlink(i8* %40)
  %42 = icmp slt i32 %41, 0
  %43 = sub i32 0, %41
  %44 = select i1 %42, i32 %43, i32 0
  %45 = icmp eq i32 %44, 0
  %46 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %45, i1* %46, align 1
  %47 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %44, i32* %47, align 4
  %48 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %49 = load i1, i1* %48, align 1
  %50 = insertvalue { i1, i32, i32 } undef, i1 %49, 0
  %51 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  %52 = load i32, i32* %51, align 4
  %53 = insertvalue { i1, i32, i32 } %50, i32 %52, 2
  %54 = call i64 @nish_arena_mark()
  %55 = call i8* @answer({ i1, i32, i32 } %53)
  %56 = call i8* @nish_arena_keep(i64 %54, i8* %55)
  %57 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.8 to i8*), i8* %56)
  call void @nish_print(i8* %57)
  store i8* bitcast ({ i64, [25 x i8] }* @.str.9 to i8*), i8** %dir.addr, align 8
  %58 = load i8*, i8** %dir.addr, align 8
  %59 = call i32 @nish_mkdir_status(i8* %58)
  %60 = icmp eq i32 %59, 0
  %61 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %60, i1* %61, align 1
  %62 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %59, i32* %62, align 4
  %63 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  %64 = load i1, i1* %63, align 1
  %65 = load i8*, i8** %dir.addr, align 8
  %66 = call i32 @nish_unlink(i8* %65)
  %67 = icmp slt i32 %66, 0
  %68 = sub i32 0, %66
  %69 = select i1 %67, i32 %68, i32 0
  %70 = icmp eq i32 %69, 0
  %71 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  store i1 %70, i1* %71, align 1
  %72 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  store i32 %69, i32* %72, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, %struct.nish_result.void.i32** %refused.addr, align 8
  %73 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %refused.addr, align 8
  %74 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %73, i32 0, i32 0
  %75 = load i1, i1* %74, align 1
  %76 = xor i1 %75, true
  br i1 %76, label %land.rhs, label %land.end

land.rhs:
  %77 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %refused.addr, align 8
  %78 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %77, i32 0, i32 1
  %79 = load i32, i32* %78, align 4
  %80 = icmp eq i32 %79, 21
  br i1 %80, label %lor.end, label %lor.rhs

lor.rhs:
  %81 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %refused.addr, align 8
  %82 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %81, i32 0, i32 1
  %83 = load i32, i32* %82, align 4
  %84 = icmp eq i32 %83, 1
  br label %lor.end

lor.end:
  %85 = phi i1 [ true, %land.rhs ], [ %84, %lor.rhs ]
  br label %land.end

land.end:
  %86 = phi i1 [ false, %if.end ], [ %85, %lor.end ]
  %87 = select i1 %86, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  %88 = call i8* @nish_str_concat(i8* bitcast ({ i64, [20 x i8] }* @.str.10 to i8*), i8* %87)
  call void @nish_print(i8* %88)
  %89 = load i8*, i8** %dir.addr, align 8
  %90 = call zeroext i1 @nish_is_dir(i8* %89)
  %91 = select i1 %90, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  %92 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.11 to i8*), i8* %91)
  call void @nish_print(i8* %92)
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
