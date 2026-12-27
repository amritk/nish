%struct.Tally = type { { %struct.nish_array, [3 x i32] } }
%struct.nish_array = type { i64, i64, i8* }

declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1

define internal noundef i32 @Tally.count(%struct.Tally* noundef nonnull readonly align 8 dereferenceable(40) nocapture %this, i32 noundef %level) #0 {
entry:
  %n.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 0, i32 0
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = trunc i64 %2 to i32
  %4 = icmp eq i32 %3, 3
  br i1 %4, label %if.then, label %if.end

if.then:
  store i32 2, i32* %n.addr, align 4
  %5 = load i32, i32* %n.addr, align 4
  %6 = icmp sgt i32 %5, 0
  br i1 %6, label %if.then.1, label %if.end.1

if.then.1:
  %7 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 0, i32 0
  %8 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 0, i32 1, i64 0
  %9 = bitcast i32* %8 to i8*
  %10 = bitcast i8* %9 to i32*
  %11 = getelementptr inbounds i32, i32* %10, i64 2
  %12 = load i32, i32* %11, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  ret i32 %12

if.end.1:
  br label %if.end

if.end:
  ret i32 -1
}

define internal noundef i32 @Tally.ordinal(%struct.Tally* noundef nonnull readonly align 8 dereferenceable(40) nocapture %this, i32 noundef %level) #0 {
entry:
  %at.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 0, i32 0
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = trunc i64 %2 to i32
  %4 = icmp eq i32 %3, 3
  br i1 %4, label %if.then, label %if.end

if.then:
  switch i32 %level, label %enum.ordinal [
    i32 20, label %enum.member
  ]

enum.member:
  br label %enum.ordinal

enum.ordinal:
  %5 = phi i32 [ 0, %if.then ], [ 1, %enum.member ]
  store i32 %5, i32* %at.addr, align 4
  %6 = load i32, i32* %at.addr, align 4
  %7 = icmp sge i32 %6, 0
  br i1 %7, label %if.then.1, label %if.end.1

if.then.1:
  %8 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 0, i32 0
  %9 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 0, i32 1, i64 0
  %10 = bitcast i32* %9 to i8*
  %11 = bitcast i8* %10 to i32*
  %12 = getelementptr inbounds i32, i32* %11, i64 2
  %13 = load i32, i32* %12, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  ret i32 %13

if.end.1:
  br label %if.end

if.end:
  ret i32 -1
}

define internal void @Tally.constructor(%struct.Tally* noundef nonnull noalias align 8 dereferenceable(40) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 0, i32 0
  %1 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 0, i32 1, i64 0
  %2 = bitcast i32* %1 to i8*
  %3 = bitcast i8* %2 to i32*
  %4 = getelementptr inbounds i32, i32* %3, i64 0
  store i32 4, i32* %4, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %5 = getelementptr inbounds i32, i32* %3, i64 1
  store i32 5, i32* %5, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %6 = getelementptr inbounds i32, i32* %3, i64 2
  store i32 6, i32* %6, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 0
  store i64 3, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  ret void
}

define noundef i32 @nish_main() #1 {
entry:
  %tally.addr = alloca %struct.Tally*, align 8
  %Tally.obj = alloca %struct.Tally, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Tally, %struct.Tally* %Tally.obj, i32 0, i32 0, i32 0
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 0
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 1
  store i64 3, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %3 = getelementptr inbounds %struct.Tally, %struct.Tally* %Tally.obj, i32 0, i32 0, i32 1, i64 0
  %4 = bitcast i32* %3 to i8*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 2
  store i8* %4, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  call void @Tally.constructor(%struct.Tally* %Tally.obj)
  store %struct.Tally* %Tally.obj, %struct.Tally** %tally.addr, align 8
  %6 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %7 = call i32 @Tally.count(%struct.Tally* %6, i32 10)
  %8 = call i8* @nish_str_from_i32(i32 %7)
  call void @nish_print(i8* %8)
  %9 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %10 = call i32 @Tally.ordinal(%struct.Tally* %9, i32 20)
  %11 = call i8* @nish_str_from_i32(i32 %10)
  call void @nish_print(i8* %11)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }

!llvm.module.flags = !{!15, !16, !17, !18, !19}
!0 = !{!"nish array"}
!1 = !{!"header", !0}
!2 = !{!"elements", !0}
!3 = !{!1}
!4 = !{!2}
!5 = !{!"nish TBAA"}
!6 = !{!"omnipotent char", !5, i64 0}
!7 = !{!"header i64", !6, i64 0}
!8 = !{!"header ptr", !6, i64 0}
!9 = !{!"array header", !7, i64 0, !7, i64 8, !8, i64 16}
!10 = !{!9, !7, i64 0}
!11 = !{!"element i32", !6, i64 0}
!12 = !{!11, !11, i64 0}
!13 = !{!9, !7, i64 8}
!14 = !{!9, !8, i64 16}
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
