%struct.nish_result.void.i32 = type { i1, i32 }

@.str.0 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ok\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"build/test/io_mkdir_dir\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"fresh: \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"already there: \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"no parent: \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"build/test/io_mkdir_absent/child\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"build/test/io_mkdir_file\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"not a directory\0A\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"over a file: \00" }, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_mkdir_status(i8* noundef nonnull readonly align 8 nocapture) #1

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
  %10 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* %9)
  br label %cond.end

cond.end:
  %11 = phi i8* [ bitcast ({ i64, [3 x i8] }* @.str.0 to i8*), %cond.true ], [ %10, %cond.false ]
  ret i8* %11
}

define noundef i32 @nish_main() #0 {
entry:
  %dir.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %file.addr = alloca i8*, align 8
  %nish_result.void.i32.obj.3 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.4 = alloca %struct.nish_result.void.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [24 x i8] }* @.str.2 to i8*), i8** %dir.addr, align 8
  %0 = load i8*, i8** %dir.addr, align 8
  %1 = call i32 @nish_mkdir_status(i8* %0)
  %2 = icmp eq i32 %1, 0
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %2, i1* %3, align 1
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %1, i32* %4, align 4
  %5 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %6 = load i1, i1* %5, align 1
  %7 = insertvalue { i1, i32, i32 } undef, i1 %6, 0
  %8 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  %9 = load i32, i32* %8, align 4
  %10 = insertvalue { i1, i32, i32 } %7, i32 %9, 2
  %11 = call i64 @nish_arena_mark()
  %12 = call i8* @answer({ i1, i32, i32 } %10)
  %13 = call i8* @nish_arena_keep(i64 %11, i8* %12)
  %14 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.3 to i8*), i8* %13)
  call void @nish_print(i8* %14)
  %15 = load i8*, i8** %dir.addr, align 8
  %16 = call i32 @nish_mkdir_status(i8* %15)
  %17 = icmp eq i32 %16, 0
  %18 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %17, i1* %18, align 1
  %19 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %16, i32* %19, align 4
  %20 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %21 = load i1, i1* %20, align 1
  %22 = insertvalue { i1, i32, i32 } undef, i1 %21, 0
  %23 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  %24 = load i32, i32* %23, align 4
  %25 = insertvalue { i1, i32, i32 } %22, i32 %24, 2
  %26 = call i64 @nish_arena_mark()
  %27 = call i8* @answer({ i1, i32, i32 } %25)
  %28 = call i8* @nish_arena_keep(i64 %26, i8* %27)
  %29 = call i8* @nish_str_concat(i8* bitcast ({ i64, [16 x i8] }* @.str.4 to i8*), i8* %28)
  call void @nish_print(i8* %29)
  %30 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [33 x i8] }* @.str.6 to i8*))
  %31 = icmp eq i32 %30, 0
  %32 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %31, i1* %32, align 1
  %33 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %30, i32* %33, align 4
  %34 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %35 = load i1, i1* %34, align 1
  %36 = insertvalue { i1, i32, i32 } undef, i1 %35, 0
  %37 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  %38 = load i32, i32* %37, align 4
  %39 = insertvalue { i1, i32, i32 } %36, i32 %38, 2
  %40 = call i64 @nish_arena_mark()
  %41 = call i8* @answer({ i1, i32, i32 } %39)
  %42 = call i8* @nish_arena_keep(i64 %40, i8* %41)
  %43 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.5 to i8*), i8* %42)
  call void @nish_print(i8* %43)
  store i8* bitcast ({ i64, [25 x i8] }* @.str.7 to i8*), i8** %file.addr, align 8
  %44 = load i8*, i8** %file.addr, align 8
  %45 = call i32 @nish_write_file(i8* %44, i8* bitcast ({ i64, [17 x i8] }* @.str.8 to i8*))
  %46 = icmp eq i32 %45, 0
  %47 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %46, i1* %47, align 1
  %48 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %45, i32* %48, align 4
  %49 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  %50 = load i1, i1* %49, align 1
  %51 = xor i1 %50, true
  %52 = call i1 @llvm.expect.i1(i1 %51, i1 false)
  br i1 %52, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %53 = load i8*, i8** %file.addr, align 8
  %54 = call i32 @nish_mkdir_status(i8* %53)
  %55 = icmp eq i32 %54, 0
  %56 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  store i1 %55, i1* %56, align 1
  %57 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  store i32 %54, i32* %57, align 4
  %58 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  %59 = load i1, i1* %58, align 1
  %60 = insertvalue { i1, i32, i32 } undef, i1 %59, 0
  %61 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  %62 = load i32, i32* %61, align 4
  %63 = insertvalue { i1, i32, i32 } %60, i32 %62, 2
  %64 = call i64 @nish_arena_mark()
  %65 = call i8* @answer({ i1, i32, i32 } %63)
  %66 = call i8* @nish_arena_keep(i64 %64, i8* %65)
  %67 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.9 to i8*), i8* %66)
  call void @nish_print(i8* %67)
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
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
