%struct.Node = type {}
%struct.Leaf = type { i32 }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0

define internal void @Leaf.constructor(%struct.Leaf* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %n) #0 {
entry:
  %0 = getelementptr inbounds %struct.Leaf, %struct.Leaf* %this, i32 0, i32 0
  store i32 %n, i32* %0, align 4
  ret void
}

define internal noundef i32 @Leaf.value(%struct.Leaf* noundef nonnull readonly align 8 dereferenceable(4) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.Leaf, %struct.Leaf* %this, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  ret i32 %1
}

define internal noundef zeroext i1 @same(%struct.Leaf* noundef nonnull readonly align 8 dereferenceable(4) nocapture %a, %struct.Leaf* noundef nonnull readonly align 8 dereferenceable(4) nocapture %b) #2 {
entry:
  %0 = icmp eq %struct.Leaf* %a, %b
  ret i1 %0
}

define internal noundef zeroext i1 @differ(%struct.Leaf* noundef nonnull readonly align 8 dereferenceable(4) nocapture %a, %struct.Leaf* noundef nonnull readonly align 8 dereferenceable(4) nocapture %b) #2 {
entry:
  %0 = icmp ne %struct.Leaf* %a, %b
  ret i1 %0
}

define noundef i32 @nish_main() #3 {
entry:
  %x.addr = alloca %struct.Leaf*, align 8
  %Leaf.obj = alloca %struct.Leaf, align 8
  %y.addr = alloca %struct.Leaf*, align 8
  %Leaf.obj.1 = alloca %struct.Leaf, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @Leaf.constructor(%struct.Leaf* %Leaf.obj, i32 1)
  store %struct.Leaf* %Leaf.obj, %struct.Leaf** %x.addr, align 8
  call void @Leaf.constructor(%struct.Leaf* %Leaf.obj.1, i32 1)
  store %struct.Leaf* %Leaf.obj.1, %struct.Leaf** %y.addr, align 8
  %0 = load %struct.Leaf*, %struct.Leaf** %x.addr, align 8
  %1 = load %struct.Leaf*, %struct.Leaf** %x.addr, align 8
  %2 = call i1 @same(%struct.Leaf* %0, %struct.Leaf* %1)
  %3 = select i1 %2, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %5 = load %struct.Leaf*, %struct.Leaf** %x.addr, align 8
  %6 = load %struct.Leaf*, %struct.Leaf** %y.addr, align 8
  %7 = call i1 @same(%struct.Leaf* %5, %struct.Leaf* %6)
  %8 = select i1 %7, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %9 = call i8* @nish_str_concat(i8* %4, i8* %8)
  call void @nish_print(i8* %9)
  %10 = load %struct.Leaf*, %struct.Leaf** %x.addr, align 8
  %11 = load %struct.Leaf*, %struct.Leaf** %x.addr, align 8
  %12 = call i1 @differ(%struct.Leaf* %10, %struct.Leaf* %11)
  %13 = select i1 %12, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %15 = load %struct.Leaf*, %struct.Leaf** %x.addr, align 8
  %16 = load %struct.Leaf*, %struct.Leaf** %y.addr, align 8
  %17 = call i1 @differ(%struct.Leaf* %15, %struct.Leaf* %16)
  %18 = select i1 %17, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %19 = call i8* @nish_str_concat(i8* %14, i8* %18)
  call void @nish_print(i8* %19)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #3 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
