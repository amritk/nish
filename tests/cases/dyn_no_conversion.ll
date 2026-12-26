%struct.Shape = type {}

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"no shapes\00" }, align 8

declare void @llvm.trap()
declare void @nish_free_arena() #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1

define internal noundef nonnull align 8 i8* @use({ i32, %struct.Shape* } noundef %s) #0 {
entry:
  call void @$dyn.0.Shape.touch.0({ i32, %struct.Shape* } %s)
  %0 = call i8* @$dyn.0.Shape.name.1({ i32, %struct.Shape* } %s)
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %2 = call i32 @$dyn.0.Shape.id.2({ i32, %struct.Shape* } %s, i32 1)
  %3 = call i8* @nish_str_from_i32(i32 %2)
  %4 = call i8* @nish_str_concat(i8* %1, i8* %3)
  ret i8* %4
}

define noundef i32 @nish_main() #1 {
entry:
  call void @nish_print(i8* bitcast ({ i64, [10 x i8] }* @.str.1 to i8*))
  ret i32 0
}

define internal void @$dyn.0.Shape.touch.0({ i32, %struct.Shape* } noundef %this) #0 {
entry:
  call void @llvm.trap()
  unreachable
}

define internal noundef nonnull align 8 i8* @$dyn.0.Shape.name.1({ i32, %struct.Shape* } noundef %this) #0 {
entry:
  call void @llvm.trap()
  unreachable
}

define internal noundef i32 @$dyn.0.Shape.id.2({ i32, %struct.Shape* } noundef %this, i32 noundef %$a0) #0 {
entry:
  call void @llvm.trap()
  unreachable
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
