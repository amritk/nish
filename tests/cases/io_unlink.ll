%struct.nish_result.void.i32 = type { i1, i32 }

@.str.0 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"build/test/io_unlink.txt\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"doomed\0A\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"unlink: \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"gone: \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"missing: \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"build/test/io_unlink_dir\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"directory refused: \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"directory kept: \00" }, align 8

declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noalias noundef align 8 i8* @nish_read_file_or_null(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_unlink(i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_mkdir(i8* noundef nonnull readonly align 8 nocapture) #1
declare zeroext i1 @nish_is_dir(i8* noundef nonnull readonly align 8 nocapture) #1

define noundef i32 @nish_main() #0 {
entry:
  %file.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %dir.addr = alloca i8*, align 8
  %refused.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [25 x i8] }* @.str.0 to i8*), i8** %file.addr, align 8
  %0 = load i8*, i8** %file.addr, align 8
  %1 = call i32 @nish_write_file(i8* %0, i8* bitcast ({ i64, [8 x i8] }* @.str.1 to i8*))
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
  %10 = call i8* @nish_str_from_i32(i32 %9)
  %11 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.2 to i8*), i8* %10)
  call void @nish_print(i8* %11)
  %12 = load i8*, i8** %file.addr, align 8
  %13 = call i8* @nish_read_file_or_null(i8* %12)
  %14 = icmp eq i8* %13, null
  %15 = select i1 %14, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %16 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.3 to i8*), i8* %15)
  call void @nish_print(i8* %16)
  %17 = load i8*, i8** %file.addr, align 8
  %18 = call i32 @nish_unlink(i8* %17)
  %19 = call i8* @nish_str_from_i32(i32 %18)
  %20 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.6 to i8*), i8* %19)
  call void @nish_print(i8* %20)
  store i8* bitcast ({ i64, [25 x i8] }* @.str.7 to i8*), i8** %dir.addr, align 8
  %21 = load i8*, i8** %dir.addr, align 8
  %22 = call zeroext i1 @nish_mkdir(i8* %21)
  %23 = load i8*, i8** %dir.addr, align 8
  %24 = call i32 @nish_unlink(i8* %23)
  store i32 %24, i32* %refused.addr, align 4
  %25 = load i32, i32* %refused.addr, align 4
  %26 = icmp eq i32 %25, -21
  br i1 %26, label %lor.end, label %lor.rhs

lor.rhs:
  %27 = load i32, i32* %refused.addr, align 4
  %28 = icmp eq i32 %27, -1
  br label %lor.end

lor.end:
  %29 = phi i1 [ true, %if.end ], [ %28, %lor.rhs ]
  %30 = select i1 %29, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %31 = call i8* @nish_str_concat(i8* bitcast ({ i64, [20 x i8] }* @.str.8 to i8*), i8* %30)
  call void @nish_print(i8* %31)
  %32 = load i8*, i8** %dir.addr, align 8
  %33 = call zeroext i1 @nish_is_dir(i8* %32)
  %34 = select i1 %33, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %35 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.9 to i8*), i8* %34)
  call void @nish_print(i8* %35)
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
