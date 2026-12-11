%struct.nish_result.void.i32 = type { i1, i32 }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"/lock\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"/secret\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"build/test/caps_fs_mode.d\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"hunter2\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"kept: \00" }, align 8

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
  %wrote.addr = alloca %struct.nish_result.void.i32*, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_mkdir_mode(i8* %dir, i32 448)
  %1 = call i8* @nish_str_concat(i8* %dir, i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*))
  %2 = call i32 @nish_unlink(i8* %1)
  %3 = call i8* @nish_str_concat(i8* %dir, i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*))
  %4 = call i32 @nish_create_file_exclusive(i8* %3, i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*), i32 384)
  %5 = icmp slt i32 %4, 0
  %6 = sub i32 0, %4
  %7 = select i1 %5, i32 %6, i32 0
  %8 = icmp eq i32 %7, 0
  %9 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %8, i1* %9, align 1
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %7, i32* %10, align 4
  %11 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %12 = load i1, i1* %11, align 1
  %13 = xor i1 %12, true
  br i1 %13, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %14 = call i8* @nish_str_concat(i8* %dir, i8* bitcast ({ i64, [8 x i8] }* @.str.2 to i8*))
  %15 = call i32 @nish_write_file_mode(i8* %14, i8* %secret, i32 384)
  %16 = icmp slt i32 %15, 0
  %17 = sub i32 0, %15
  %18 = select i1 %16, i32 %17, i32 0
  %19 = icmp eq i32 %18, 0
  %20 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %19, i1* %20, align 1
  %21 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %18, i32* %21, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, %struct.nish_result.void.i32** %wrote.addr, align 8
  %22 = call i8* @nish_str_concat(i8* %dir, i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*))
  %23 = call i32 @nish_unlink(i8* %22)
  %24 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %wrote.addr, align 8
  %25 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %24, i32 0, i32 0
  %26 = load i1, i1* %25, align 1
  %27 = xor i1 %26, true
  br i1 %27, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %28 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %28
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
