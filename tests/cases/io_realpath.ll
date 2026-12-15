@.str.0 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"no-such-path-9f3c1a\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"missing: \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"<null>\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"<resolved>\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c".\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"/\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c":/\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"dot: \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"absolute\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"relative\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"nonempty: \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8

declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
declare zeroext i1 @nish_str_at(i8* noundef nonnull readonly align 8 nocapture, i64 noundef, i8* noundef nonnull readonly align 8 nocapture) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef align 8 i8* @nish_realpath(i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #3

define noundef i32 @nish_main() #0 {
entry:
  %missing.addr = alloca i8*, align 8
  %here.addr = alloca i8*, align 8
  %absolute.addr = alloca i1, align 1
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_realpath(i8* bitcast ({ i64, [20 x i8] }* @.str.0 to i8*))
  store i8* %0, i8** %missing.addr, align 8
  %1 = load i8*, i8** %missing.addr, align 8
  %2 = icmp eq i8* %1, null
  br i1 %2, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %3 = phi i8* [ bitcast ({ i64, [7 x i8] }* @.str.2 to i8*), %cond.true ], [ bitcast ({ i64, [11 x i8] }* @.str.3 to i8*), %cond.false ]
  %4 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.1 to i8*), i8* %3)
  call void @nish_print(i8* %4)
  %5 = call i8* @nish_realpath(i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  store i8* %5, i8** %here.addr, align 8
  %6 = load i8*, i8** %here.addr, align 8
  %7 = icmp ne i8* %6, null
  br i1 %7, label %land.rhs, label %land.end

land.rhs:
  %8 = load i8*, i8** %here.addr, align 8
  %9 = call zeroext i1 @nish_str_at(i8* %8, i64 0, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  br i1 %9, label %lor.end, label %lor.rhs

lor.rhs:
  %10 = load i8*, i8** %here.addr, align 8
  %11 = bitcast i8* %10 to i64*
  %12 = load i64, i64* %11, align 8
  %13 = icmp ule i64 1, 3
  %14 = icmp ule i64 3, %12
  %15 = and i1 %13, %14
  br i1 %15, label %slice.ok, label %slice.fail

slice.fail:
  call void @nish_panic_slice(i64 1, i64 3, i64 %12)
  unreachable

slice.ok:
  %16 = sub i64 3, 1
  %17 = getelementptr inbounds i8, i8* %10, i64 8
  %18 = getelementptr inbounds i8, i8* %17, i64 1
  %19 = call i8* @nish_str_new(i8* %18, i64 %16)
  %20 = call zeroext i1 @nish_str_eq(i8* %19, i8* bitcast ({ i64, [3 x i8] }* @.str.6 to i8*))
  br label %lor.end

lor.end:
  %21 = phi i1 [ true, %land.rhs ], [ %20, %slice.ok ]
  br label %land.end

land.end:
  %22 = phi i1 [ false, %cond.end ], [ %21, %lor.end ]
  store i1 %22, i1* %absolute.addr, align 1
  %23 = load i8*, i8** %here.addr, align 8
  %24 = icmp eq i8* %23, null
  br i1 %24, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  %25 = load i1, i1* %absolute.addr, align 1
  br i1 %25, label %cond.true.2, label %cond.false.2

cond.true.2:
  br label %cond.end.2

cond.false.2:
  br label %cond.end.2

cond.end.2:
  %26 = phi i8* [ bitcast ({ i64, [9 x i8] }* @.str.8 to i8*), %cond.true.2 ], [ bitcast ({ i64, [9 x i8] }* @.str.9 to i8*), %cond.false.2 ]
  br label %cond.end.1

cond.end.1:
  %27 = phi i8* [ bitcast ({ i64, [7 x i8] }* @.str.2 to i8*), %cond.true.1 ], [ %26, %cond.end.2 ]
  %28 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*), i8* %27)
  call void @nish_print(i8* %28)
  %29 = load i8*, i8** %here.addr, align 8
  %30 = icmp ne i8* %29, null
  br i1 %30, label %if.then, label %if.end

if.then:
  %31 = load i8*, i8** %here.addr, align 8
  %32 = bitcast i8* %31 to i64*
  %33 = load i64, i64* %32, align 8
  %34 = trunc i64 %33 to i32
  %35 = icmp sgt i32 %34, 0
  %36 = select i1 %35, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*)
  %37 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.10 to i8*), i8* %36)
  call void @nish_print(i8* %37)
  br label %if.end

if.end:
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
attributes #2 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
