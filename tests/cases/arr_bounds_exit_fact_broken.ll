%struct.Window = type { { %struct.nish_array, [4 x i32] } }
%struct.nish_array = type { i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_panic_index(i64 noundef, i64 noundef) #3

define internal void @Window.constructor(%struct.Window* noundef nonnull noalias align 8 dereferenceable(40) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Window, %struct.Window* %this, i32 0, i32 0, i32 0
  %1 = getelementptr inbounds %struct.Window, %struct.Window* %this, i32 0, i32 0, i32 1, i64 0
  %2 = bitcast i32* %1 to i8*
  %3 = bitcast i8* %2 to i32*
  %4 = getelementptr inbounds i32, i32* %3, i64 0
  store i32 10, i32* %4, align 4, !alias.scope !4, !noalias !3, !tbaa !8
  %5 = getelementptr inbounds i32, i32* %3, i64 1
  store i32 20, i32* %5, align 4, !alias.scope !4, !noalias !3, !tbaa !8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 0
  store i64 2, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  ret void
}

define internal noundef zeroext i1 @Window.fits(%struct.Window* noundef nonnull readonly align 8 dereferenceable(40) nocapture %this, i32 noundef %i) #1 {
entry:
  %0 = icmp slt i32 %i, 0
  br i1 %0, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  %1 = icmp eq i32 %i, 99
  br i1 %1, label %if.then.1, label %if.end.1

if.then.1:
  ret i1 true

if.end.1:
  %2 = getelementptr inbounds %struct.Window, %struct.Window* %this, i32 0, i32 0, i32 0
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %5 = trunc i64 %4 to i32
  %6 = icmp slt i32 %i, %5
  ret i1 %6
}

define internal void @Window.grow(%struct.Window* noundef nonnull align 8 dereferenceable(40) nocapture %this, i1 noundef zeroext %skip) #0 {
entry:
  br i1 %skip, label %if.then, label %if.end

if.then:
  ret void

if.end:
  %0 = getelementptr inbounds %struct.Window, %struct.Window* %this, i32 0, i32 0, i32 0
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %3 = trunc i64 %2 to i32
  %4 = icmp slt i32 %3, 4
  br i1 %4, label %if.then.1, label %if.end.1

if.then.1:
  %5 = getelementptr inbounds %struct.Window, %struct.Window* %this, i32 0, i32 0, i32 0
  %6 = getelementptr inbounds %struct.Window, %struct.Window* %this, i32 0, i32 0, i32 1, i64 0
  %7 = bitcast i32* %6 to i8*
  %8 = bitcast i8* %7 to i32*
  %9 = getelementptr inbounds i32, i32* %8, i64 0
  store i32 10, i32* %9, align 4, !alias.scope !4, !noalias !3, !tbaa !8
  %10 = getelementptr inbounds i32, i32* %8, i64 1
  store i32 20, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !8
  %11 = getelementptr inbounds i32, i32* %8, i64 2
  store i32 30, i32* %11, align 4, !alias.scope !4, !noalias !3, !tbaa !8
  %12 = getelementptr inbounds i32, i32* %8, i64 3
  store i32 40, i32* %12, align 4, !alias.scope !4, !noalias !3, !tbaa !8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 4, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %if.end.1

if.end.1:
  ret void
}

define internal noundef i32 @Window.at(%struct.Window* noundef nonnull readonly align 8 dereferenceable(40) nocapture %this, i32 noundef %i) #2 {
entry:
  %0 = call i1 @Window.fits(%struct.Window* %this, i32 %i)
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = getelementptr inbounds %struct.Window, %struct.Window* %this, i32 0, i32 0, i32 0
  %2 = sext i32 %i to i64
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %5 = icmp ult i64 %2, %4
  br i1 %5, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %2, i64 %4)
  unreachable

bounds.ok:
  %6 = getelementptr inbounds %struct.Window, %struct.Window* %this, i32 0, i32 0, i32 1, i64 0
  %7 = bitcast i32* %6 to i8*
  %8 = bitcast i8* %7 to i32*
  %9 = getelementptr inbounds i32, i32* %8, i64 %2
  %10 = load i32, i32* %9, align 4, !alias.scope !4, !noalias !3, !tbaa !8
  ret i32 %10

if.end:
  ret i32 -1
}

define internal noundef i32 @Window.third(%struct.Window* noundef nonnull align 8 dereferenceable(40) nocapture %this, i1 noundef zeroext %skip) #2 {
entry:
  call void @Window.grow(%struct.Window* %this, i1 %skip)
  br i1 %skip, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %0 = getelementptr inbounds %struct.Window, %struct.Window* %this, i32 0, i32 0, i32 0
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %3 = icmp ult i64 3, %2
  br i1 %3, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 3, i64 %2)
  unreachable

bounds.ok:
  %4 = getelementptr inbounds %struct.Window, %struct.Window* %this, i32 0, i32 0, i32 1, i64 0
  %5 = bitcast i32* %4 to i8*
  %6 = bitcast i8* %5 to i32*
  %7 = getelementptr inbounds i32, i32* %6, i64 3
  %8 = load i32, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !8
  ret i32 %8
}

define internal noundef zeroext i1 @inRange(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %i, i1 noundef zeroext %wide) #1 {
entry:
  br i1 %wide, label %lor.end, label %lor.rhs

lor.rhs:
  %0 = icmp sge i32 %i, 0
  br i1 %0, label %land.rhs, label %land.end

land.rhs:
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %3 = trunc i64 %2 to i32
  %4 = icmp slt i32 %i, %3
  br label %land.end

land.end:
  %5 = phi i1 [ false, %lor.rhs ], [ %4, %land.rhs ]
  br label %lor.end

lor.end:
  %6 = phi i1 [ true, %entry ], [ %5, %land.end ]
  ret i1 %6
}

define internal noundef i32 @pick(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %i, i1 noundef zeroext %wide) #2 {
entry:
  %0 = call i1 @inRange(%struct.nish_array* %xs, i32 %i, i1 %wide)
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = sext i32 %i to i64
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = icmp ult i64 %1, %3
  br i1 %4, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %1, i64 %3)
  unreachable

bounds.ok:
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %7 = bitcast i8* %6 to i32*
  %8 = getelementptr inbounds i32, i32* %7, i64 %1
  %9 = load i32, i32* %8, align 4, !alias.scope !4, !noalias !3, !tbaa !8
  ret i32 %9

if.end:
  ret i32 0
}

define noundef i32 @nish_main() #2 {
entry:
  %w.addr = alloca %struct.Window*, align 8
  %Window.obj = alloca %struct.Window, align 8
  %ys.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [3 x i32], align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Window, %struct.Window* %Window.obj, i32 0, i32 0, i32 0
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 0
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 1
  store i64 4, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %3 = getelementptr inbounds %struct.Window, %struct.Window* %Window.obj, i32 0, i32 0, i32 1, i64 0
  %4 = bitcast i32* %3 to i8*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 2
  store i8* %4, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  call void @Window.constructor(%struct.Window* %Window.obj)
  store %struct.Window* %Window.obj, %struct.Window** %w.addr, align 8
  %6 = load %struct.Window*, %struct.Window** %w.addr, align 8
  %7 = call i32 @Window.at(%struct.Window* %6, i32 1)
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* %8, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %10 = load %struct.Window*, %struct.Window** %w.addr, align 8
  %11 = call i32 @Window.at(%struct.Window* %10, i32 2)
  %12 = call i8* @nish_str_from_i32(i32 %11)
  %13 = call i8* @nish_str_concat(i8* %9, i8* %12)
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %15 = load %struct.Window*, %struct.Window** %w.addr, align 8
  %16 = call i32 @Window.at(%struct.Window* %15, i32 -1)
  %17 = call i8* @nish_str_from_i32(i32 %16)
  %18 = call i8* @nish_str_concat(i8* %14, i8* %17)
  call void @nish_print(i8* %18)
  %19 = load %struct.Window*, %struct.Window** %w.addr, align 8
  %20 = call i32 @Window.third(%struct.Window* %19, i1 true)
  %21 = call i8* @nish_str_from_i32(i32 %20)
  %22 = call i8* @nish_str_concat(i8* %21, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %23 = load %struct.Window*, %struct.Window** %w.addr, align 8
  %24 = call i32 @Window.third(%struct.Window* %23, i1 false)
  %25 = call i8* @nish_str_from_i32(i32 %24)
  %26 = call i8* @nish_str_concat(i8* %22, i8* %25)
  call void @nish_print(i8* %26)
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 3, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 3, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %29 = bitcast [3 x i32]* %arr.data to i8*
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %29, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %31 = bitcast i8* %29 to i32*
  %32 = getelementptr inbounds i32, i32* %31, i64 0
  store i32 7, i32* %32, align 4, !alias.scope !4, !noalias !3, !tbaa !8
  %33 = getelementptr inbounds i32, i32* %31, i64 1
  store i32 8, i32* %33, align 4, !alias.scope !4, !noalias !3, !tbaa !8
  %34 = getelementptr inbounds i32, i32* %31, i64 2
  store i32 9, i32* %34, align 4, !alias.scope !4, !noalias !3, !tbaa !8
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %ys.addr, align 8
  %35 = load %struct.nish_array*, %struct.nish_array** %ys.addr, align 8
  %36 = call i32 @pick(%struct.nish_array* %35, i32 2, i1 false)
  %37 = call i8* @nish_str_from_i32(i32 %36)
  %38 = call i8* @nish_str_concat(i8* %37, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %39 = load %struct.nish_array*, %struct.nish_array** %ys.addr, align 8
  %40 = call i32 @pick(%struct.nish_array* %39, i32 3, i1 false)
  %41 = call i8* @nish_str_from_i32(i32 %40)
  %42 = call i8* @nish_str_concat(i8* %38, i8* %41)
  call void @nish_print(i8* %42)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }

!llvm.module.flags = !{!15, !16, !17, !18, !19}
!0 = !{!"nish array"}
!1 = !{!"header", !0}
!2 = !{!"elements", !0}
!3 = !{!1}
!4 = !{!2}
!5 = !{!"nish TBAA"}
!6 = !{!"omnipotent char", !5, i64 0}
!7 = !{!"element i32", !6, i64 0}
!8 = !{!7, !7, i64 0}
!9 = !{!"header i64", !6, i64 0}
!10 = !{!"header ptr", !6, i64 0}
!11 = !{!"array header", !9, i64 0, !9, i64 8, !10, i64 16}
!12 = !{!11, !9, i64 0}
!13 = !{!11, !10, i64 16}
!14 = !{!11, !9, i64 8}
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
