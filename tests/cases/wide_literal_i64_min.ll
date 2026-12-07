%struct.Floor = type { i64 }

@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"min\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"max\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"other\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8

declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #1

define internal noundef nonnull align 8 i8* @name(i64 noundef %x) #0 {
entry:
  switch i64 %x, label %sw.default [
    i64 -9223372036854775808, label %sw.case
    i64 9223372036854775807, label %sw.case.1
  ]

sw.case:
  ret i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*)

sw.case.1:
  ret i8* bitcast ({ i64, [4 x i8] }* @.str.1 to i8*)

sw.default:
  ret i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
}

define internal noundef i64 @orLeast(i64 noundef %x) #0 {
entry:
  ret i64 %x
}

define noundef i64 @sh(i64 noundef %x) #0 {
entry:
  %0 = and i64 -9223372036854775808, 63
  %1 = shl i64 %x, %0
  ret i64 %1
}

define noundef i32 @nish_main() #1 {
entry:
  %floor.addr = alloca %struct.Floor*, align 8
  %Floor.obj = alloca %struct.Floor, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Floor, %struct.Floor* %Floor.obj, i32 0, i32 0
  store i64 -9223372036854775808, i64* %0, align 8, !tbaa !4
  store %struct.Floor* %Floor.obj, %struct.Floor** %floor.addr, align 8
  %1 = load %struct.Floor*, %struct.Floor** %floor.addr, align 8
  %2 = getelementptr inbounds %struct.Floor, %struct.Floor* %1, i32 0, i32 0
  %3 = load i64, i64* %2, align 8, !tbaa !4
  %4 = call i8* @nish_str_from_i64(i64 %3)
  call void @nish_print(i8* %4)
  %5 = load %struct.Floor*, %struct.Floor** %floor.addr, align 8
  %6 = getelementptr inbounds %struct.Floor, %struct.Floor* %5, i32 0, i32 0
  %7 = load i64, i64* %6, align 8, !tbaa !4
  %8 = call i8* @name(i64 %7)
  call void @nish_print(i8* %8)
  %9 = call i8* @name(i64 9223372036854775807)
  call void @nish_print(i8* %9)
  %10 = call i8* @name(i64 0)
  call void @nish_print(i8* %10)
  %11 = call i64 @orLeast(i64 -9223372036854775808)
  %12 = call i8* @nish_str_from_i64(i64 %11)
  call void @nish_print(i8* %12)
  %13 = call i64 @orLeast(i64 5)
  %14 = call i8* @nish_str_from_i64(i64 %13)
  call void @nish_print(i8* %14)
  %15 = call i64 @orLeast(i64 -9223372036854775808)
  %16 = load %struct.Floor*, %struct.Floor** %floor.addr, align 8
  %17 = getelementptr inbounds %struct.Floor, %struct.Floor* %16, i32 0, i32 0
  %18 = load i64, i64* %17, align 8, !tbaa !4
  %19 = icmp eq i64 %15, %18
  %20 = select i1 %19, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  call void @nish_print(i8* %20)
  %21 = call i64 @sh(i64 5)
  %22 = call i8* @nish_str_from_i64(i64 %21)
  call void @nish_print(i8* %22)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }

!llvm.module.flags = !{!5, !6, !7, !8, !9}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i64", !1, i64 0}
!3 = !{!"Floor", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{i32 8, !"cf-protection-branch", i32 1}
!6 = !{i32 8, !"cf-protection-return", i32 1}
!7 = !{i32 8, !"branch-target-enforcement", i32 1}
!8 = !{i32 8, !"sign-return-address", i32 1}
!9 = !{i32 4, !"probe-stack", !"inline-asm"}
