%struct.nish_result.void.i32 = type { i1, i32 }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"/lock\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"/secret\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"build/test/caps_fs_mode.d\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"hunter2\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"kept: \00" }, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noundef i32 @nish_unlink(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_write_file_mode(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture, i32 noundef) #0
declare noundef i32 @nish_create_file_exclusive(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture, i32 noundef) #0
declare noundef i32 @nish_mkdir_mode(i8* noundef nonnull readonly align 8 nocapture, i32 noundef) #0

define internal noundef i32 @keep(i8* noundef nonnull noalias readonly align 8 nocapture %dir, i8* noundef nonnull noalias readonly align 8 nocapture %secret) #0 {
entry:
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %wrote.addr = alloca %struct.nish_result.void.i32*, align 8
  %nish_result.void.i32.obj.3 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.4 = alloca %struct.nish_result.void.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_mkdir_mode(i8* %dir, i32 448)
  %1 = icmp slt i32 %0, 0
  %2 = sub i32 0, %0
  %3 = select i1 %1, i32 %2, i32 0
  %4 = icmp eq i32 %3, 0
  %5 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %3, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = call i1 @llvm.expect.i1(i1 %8, i1 true)
  %10 = call i8* @nish_str_concat(i8* %dir, i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*))
  %11 = call i32 @nish_unlink(i8* %10)
  %12 = icmp slt i32 %11, 0
  %13 = sub i32 0, %11
  %14 = select i1 %12, i32 %13, i32 0
  %15 = icmp eq i32 %14, 0
  %16 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %15, i1* %16, align 1
  %17 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %14, i32* %17, align 4
  %18 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %19 = load i1, i1* %18, align 1
  %20 = call i1 @llvm.expect.i1(i1 %19, i1 true)
  %21 = call i8* @nish_str_concat(i8* %dir, i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*))
  %22 = call i32 @nish_create_file_exclusive(i8* %21, i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*), i32 384)
  %23 = icmp slt i32 %22, 0
  %24 = sub i32 0, %22
  %25 = select i1 %23, i32 %24, i32 0
  %26 = icmp eq i32 %25, 0
  %27 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %26, i1* %27, align 1
  %28 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %25, i32* %28, align 4
  %29 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %30 = load i1, i1* %29, align 1
  %31 = xor i1 %30, true
  %32 = call i1 @llvm.expect.i1(i1 %31, i1 false)
  br i1 %32, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %33 = call i8* @nish_str_concat(i8* %dir, i8* bitcast ({ i64, [8 x i8] }* @.str.2 to i8*))
  %34 = call i32 @nish_write_file_mode(i8* %33, i8* %secret, i32 384)
  %35 = icmp slt i32 %34, 0
  %36 = sub i32 0, %34
  %37 = select i1 %35, i32 %36, i32 0
  %38 = icmp eq i32 %37, 0
  %39 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %38, i1* %39, align 1
  %40 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %37, i32* %40, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, %struct.nish_result.void.i32** %wrote.addr, align 8
  %41 = call i8* @nish_str_concat(i8* %dir, i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*))
  %42 = call i32 @nish_unlink(i8* %41)
  %43 = icmp slt i32 %42, 0
  %44 = sub i32 0, %42
  %45 = select i1 %43, i32 %44, i32 0
  %46 = icmp eq i32 %45, 0
  %47 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  store i1 %46, i1* %47, align 1
  %48 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  store i32 %45, i32* %48, align 4
  %49 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  %50 = load i1, i1* %49, align 1
  %51 = call i1 @llvm.expect.i1(i1 %50, i1 true)
  %52 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %wrote.addr, align 8
  %53 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %52, i32 0, i32 0
  %54 = load i1, i1* %53, align 1
  %55 = xor i1 %54, true
  %56 = call i1 @llvm.expect.i1(i1 %55, i1 false)
  br i1 %56, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %57 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %57
}

define noundef i32 @nish_main() #0 {
entry:
  %done.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @keep(i8* bitcast ({ i64, [26 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.4 to i8*))
  store i32 %0, i32* %done.addr, align 4
  %1 = load i32, i32* %done.addr, align 4
  %2 = call i8* @nish_str_from_i32(i32 %1)
  %3 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*), i8* %2)
  call void @nish_print(i8* %3)
  %4 = load i32, i32* %done.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %4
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
