%struct.Shape = type {}
%struct.A = type {}
%struct.B = type {}
%struct.C = type {}
%struct.Pair = type {}
%struct.P = type {}
%struct.Q = type {}

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #0

define internal noundef i32 @A.id(%struct.A* noundef nonnull readonly align 8 nocapture %this, i32 noundef %k) #0 {
entry:
  %0 = add nsw i32 100, %k
  ret i32 %0
}

define internal noundef i32 @B.id(%struct.B* noundef nonnull readonly align 8 nocapture %this, i32 noundef %k) #0 {
entry:
  %0 = add nsw i32 200, %k
  ret i32 %0
}

define internal noundef i32 @C.id(%struct.C* noundef nonnull readonly align 8 nocapture %this, i32 noundef %k) #0 {
entry:
  %0 = add nsw i32 300, %k
  ret i32 %0
}

define internal noundef i32 @P.both(%struct.P* noundef nonnull readonly align 8 nocapture %this, { i32, %struct.Shape* } noundef %s) #0 {
entry:
  %0 = call i32 @$dyn.0.Shape.id.0({ i32, %struct.Shape* } %s, i32 8)
  ret i32 %0
}

define internal noundef i32 @Q.both(%struct.Q* noundef nonnull readonly align 8 nocapture %this, { i32, %struct.Shape* } noundef %s) #1 {
entry:
  %0 = call i32 @$dyn.0.Shape.id.0({ i32, %struct.Shape* } %s, i32 9)
  %1 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %0, i32 1000)
  %2 = extractvalue { i32, i1 } %1, 0
  %3 = extractvalue { i32, i1 } %1, 1
  br i1 %3, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %2

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @run({ i32, %struct.Pair* } noundef %p, { i32, %struct.Shape* } noundef %s) #1 {
entry:
  %0 = call i32 @$dyn.0.Pair.both.1({ i32, %struct.Pair* } %p, { i32, %struct.Shape* } %s)
  ret i32 %0
}

define noundef i32 @nish_main() #1 {
entry:
  %c.addr = alloca { i32, %struct.Shape* }, align 8
  %C.obj = alloca %struct.C, align 8
  %P.obj = alloca %struct.P, align 8
  %A.obj = alloca %struct.A, align 8
  %P.obj.1 = alloca %struct.P, align 8
  %B.obj = alloca %struct.B, align 8
  %Q.obj = alloca %struct.Q, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = bitcast %struct.C* %C.obj to %struct.Shape*
  %1 = insertvalue { i32, %struct.Shape* } undef, i32 3, 0
  %2 = insertvalue { i32, %struct.Shape* } %1, %struct.Shape* %0, 1
  store { i32, %struct.Shape* } %2, { i32, %struct.Shape* }* %c.addr, align 8
  %3 = bitcast %struct.A* %A.obj to %struct.Shape*
  %4 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %5 = insertvalue { i32, %struct.Shape* } %4, %struct.Shape* %3, 1
  %6 = call i32 @P.both(%struct.P* %P.obj, { i32, %struct.Shape* } %5)
  %7 = call i8* @nish_str_from_i32(i32 %6)
  %8 = call i8* @nish_str_concat(i8* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %9 = bitcast %struct.P* %P.obj.1 to %struct.Pair*
  %10 = insertvalue { i32, %struct.Pair* } undef, i32 1, 0
  %11 = insertvalue { i32, %struct.Pair* } %10, %struct.Pair* %9, 1
  %12 = bitcast %struct.B* %B.obj to %struct.Shape*
  %13 = insertvalue { i32, %struct.Shape* } undef, i32 2, 0
  %14 = insertvalue { i32, %struct.Shape* } %13, %struct.Shape* %12, 1
  %15 = call i32 @run({ i32, %struct.Pair* } %11, { i32, %struct.Shape* } %14)
  %16 = call i8* @nish_str_from_i32(i32 %15)
  %17 = call i8* @nish_str_concat(i8* %8, i8* %16)
  %18 = call i8* @nish_str_concat(i8* %17, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %19 = bitcast %struct.Q* %Q.obj to %struct.Pair*
  %20 = insertvalue { i32, %struct.Pair* } undef, i32 2, 0
  %21 = insertvalue { i32, %struct.Pair* } %20, %struct.Pair* %19, 1
  %22 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %c.addr, align 8
  %23 = call i32 @run({ i32, %struct.Pair* } %21, { i32, %struct.Shape* } %22)
  %24 = call i8* @nish_str_from_i32(i32 %23)
  %25 = call i8* @nish_str_concat(i8* %18, i8* %24)
  call void @nish_print(i8* %25)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal noundef i32 @$dyn.0.Shape.id.0({ i32, %struct.Shape* } noundef %this, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %this, 0
  switch i32 %0, label %sw.default [
    i32 1, label %sw.case
    i32 2, label %sw.case.1
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Shape* } %this, 1
  %2 = bitcast %struct.Shape* %1 to %struct.A*
  %3 = call i32 @A.id(%struct.A* %2, i32 %$a0)
  ret i32 %3

sw.case.1:
  %4 = extractvalue { i32, %struct.Shape* } %this, 1
  %5 = bitcast %struct.Shape* %4 to %struct.B*
  %6 = call i32 @B.id(%struct.B* %5, i32 %$a0)
  ret i32 %6

sw.default:
  %7 = extractvalue { i32, %struct.Shape* } %this, 1
  %8 = bitcast %struct.Shape* %7 to %struct.C*
  %9 = call i32 @C.id(%struct.C* %8, i32 %$a0)
  ret i32 %9
}

define internal noundef i32 @$dyn.0.Pair.both.1({ i32, %struct.Pair* } noundef %this, { i32, %struct.Shape* } noundef %$a0) #1 {
entry:
  %0 = extractvalue { i32, %struct.Pair* } %this, 0
  switch i32 %0, label %sw.default [
    i32 1, label %sw.case
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Pair* } %this, 1
  %2 = bitcast %struct.Pair* %1 to %struct.P*
  %3 = call i32 @P.both(%struct.P* %2, { i32, %struct.Shape* } %$a0)
  ret i32 %3

sw.default:
  %4 = extractvalue { i32, %struct.Pair* } %this, 1
  %5 = bitcast %struct.Pair* %4 to %struct.Q*
  %6 = call i32 @Q.both(%struct.Q* %5, { i32, %struct.Shape* } %$a0)
  ret i32 %6
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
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
