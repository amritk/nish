%struct.Shape = type {}
%struct.Triangle = type {}
%struct.Square = type {}

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8

declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #0

define internal noundef i32 @Triangle.sides(%struct.Triangle* noundef nonnull readonly align 8 nocapture %this) #0 {
entry:
  ret i32 3
}

define internal noundef i32 @Square.sides(%struct.Square* noundef nonnull readonly align 8 nocapture %this) #0 {
entry:
  ret i32 4
}

define internal noundef zeroext i1 @same({ i32, %struct.Shape* } noundef %a, { i32, %struct.Shape* } noundef %b) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %a, 1
  %1 = extractvalue { i32, %struct.Shape* } %b, 1
  %2 = icmp eq %struct.Shape* %0, %1
  %3 = extractvalue { i32, %struct.Shape* } %a, 0
  %4 = extractvalue { i32, %struct.Shape* } %b, 0
  %5 = icmp eq i32 %3, %4
  %6 = and i1 %2, %5
  ret i1 %6
}

define internal noundef zeroext i1 @differ({ i32, %struct.Shape* } noundef %a, { i32, %struct.Shape* } noundef %b) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %a, 1
  %1 = extractvalue { i32, %struct.Shape* } %b, 1
  %2 = icmp ne %struct.Shape* %0, %1
  %3 = extractvalue { i32, %struct.Shape* } %a, 0
  %4 = extractvalue { i32, %struct.Shape* } %b, 0
  %5 = icmp ne i32 %3, %4
  %6 = or i1 %2, %5
  ret i1 %6
}

define void @nish_main() #1 {
entry:
  %a.addr = alloca { i32, %struct.Shape* }, align 8
  %Triangle.obj = alloca %struct.Triangle, align 8
  %b.addr = alloca { i32, %struct.Shape* }, align 8
  %Square.obj = alloca %struct.Square, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = bitcast %struct.Triangle* %Triangle.obj to %struct.Shape*
  %1 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %2 = insertvalue { i32, %struct.Shape* } %1, %struct.Shape* %0, 1
  store { i32, %struct.Shape* } %2, { i32, %struct.Shape* }* %a.addr, align 8
  %3 = bitcast %struct.Square* %Square.obj to %struct.Shape*
  %4 = insertvalue { i32, %struct.Shape* } undef, i32 2, 0
  %5 = insertvalue { i32, %struct.Shape* } %4, %struct.Shape* %3, 1
  store { i32, %struct.Shape* } %5, { i32, %struct.Shape* }* %b.addr, align 8
  %6 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %a.addr, align 8
  %7 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %b.addr, align 8
  %8 = extractvalue { i32, %struct.Shape* } %6, 1
  %9 = extractvalue { i32, %struct.Shape* } %7, 1
  %10 = icmp eq %struct.Shape* %8, %9
  %11 = extractvalue { i32, %struct.Shape* } %6, 0
  %12 = extractvalue { i32, %struct.Shape* } %7, 0
  %13 = icmp eq i32 %11, %12
  %14 = and i1 %10, %13
  %15 = select i1 %14, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %15)
  %16 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %a.addr, align 8
  %17 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %b.addr, align 8
  %18 = extractvalue { i32, %struct.Shape* } %16, 1
  %19 = extractvalue { i32, %struct.Shape* } %17, 1
  %20 = icmp ne %struct.Shape* %18, %19
  %21 = extractvalue { i32, %struct.Shape* } %16, 0
  %22 = extractvalue { i32, %struct.Shape* } %17, 0
  %23 = icmp ne i32 %21, %22
  %24 = or i1 %20, %23
  %25 = select i1 %24, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %25)
  %26 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %a.addr, align 8
  %27 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %b.addr, align 8
  %28 = call i1 @same({ i32, %struct.Shape* } %26, { i32, %struct.Shape* } %27)
  %29 = select i1 %28, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %29)
  %30 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %a.addr, align 8
  %31 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %b.addr, align 8
  %32 = call i1 @differ({ i32, %struct.Shape* } %30, { i32, %struct.Shape* } %31)
  %33 = select i1 %32, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %33)
  %34 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %a.addr, align 8
  %35 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %a.addr, align 8
  %36 = call i1 @same({ i32, %struct.Shape* } %34, { i32, %struct.Shape* } %35)
  %37 = select i1 %36, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %37)
  %38 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %a.addr, align 8
  %39 = call i32 @$dyn.0.Shape.sides.0({ i32, %struct.Shape* } %38)
  %40 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %b.addr, align 8
  %41 = call i32 @$dyn.0.Shape.sides.1({ i32, %struct.Shape* } %40)
  %42 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %39, i32 %41)
  %43 = extractvalue { i32, i1 } %42, 0
  %44 = extractvalue { i32, i1 } %42, 1
  br i1 %44, label %ovf.fail, label %ovf.ok

ovf.ok:
  %45 = call i8* @nish_str_from_i32(i32 %43)
  call void @nish_print(i8* %45)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @$dyn.0.Shape.sides.0({ i32, %struct.Shape* } noundef %this) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %this, 1
  %1 = bitcast %struct.Shape* %0 to %struct.Triangle*
  %2 = call i32 @Triangle.sides(%struct.Triangle* %1)
  ret i32 %2
}

define internal noundef i32 @$dyn.0.Shape.sides.1({ i32, %struct.Shape* } noundef %this) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %this, 1
  %1 = bitcast %struct.Shape* %0 to %struct.Square*
  %2 = call i32 @Square.sides(%struct.Square* %1)
  ret i32 %2
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
