%struct.nish_array = type { i64, i64, i8* }

declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noundef i32 @nish_write_bytes(%struct.nish_array* noundef nonnull align 8 nocapture readonly, i64 noundef, i64 noundef) #0
declare noundef i32 @nish_net_read(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef, i64 noundef) #0

define internal noundef i32 @read$(i32 noundef %fd, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %buf, i32 noundef %off, i32 noundef %len) #0 {
entry:
  %0 = icmp slt i32 %off, 0
  br i1 %0, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %buf, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = trunc i64 %2 to i32
  %4 = icmp sgt i32 %off, %3
  br label %lor.end.2

lor.end.2:
  %5 = phi i1 [ true, %entry ], [ %4, %lor.rhs.2 ]
  br i1 %5, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %6 = icmp slt i32 %len, 0
  br label %lor.end.1

lor.end.1:
  %7 = phi i1 [ true, %lor.end.2 ], [ %6, %lor.rhs.1 ]
  br i1 %7, label %lor.end, label %lor.rhs

lor.rhs:
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %buf, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = trunc i64 %9 to i32
  %11 = sub nsw i32 %10, %off
  %12 = icmp sgt i32 %len, %11
  br label %lor.end

lor.end:
  %13 = phi i1 [ true, %lor.end.1 ], [ %12, %lor.rhs ]
  br i1 %13, label %if.then, label %if.end

if.then:
  ret i32 -1

if.end:
  %14 = sext i32 %off to i64
  %15 = sext i32 %len to i64
  %16 = call i32 @nish_net_read(i32 %fd, %struct.nish_array* %buf, i64 %14, i64 %15)
  ret i32 %16
}

define internal void @show(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %buf, i32 noundef %off, i32 noundef %len) #0 {
entry:
  %0 = icmp slt i32 %off, 0
  br i1 %0, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %buf, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = trunc i64 %2 to i32
  %4 = icmp sgt i32 %off, %3
  br label %lor.end.1

lor.end.1:
  %5 = phi i1 [ true, %entry ], [ %4, %lor.rhs.1 ]
  br i1 %5, label %lor.end, label %lor.rhs

lor.rhs:
  %6 = icmp slt i32 %len, 0
  br label %lor.end

lor.end:
  %7 = phi i1 [ true, %lor.end.1 ], [ %6, %lor.rhs ]
  br i1 %7, label %if.then, label %if.end

if.then:
  ret void

if.end:
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %buf, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = trunc i64 %9 to i32
  %11 = sub nsw i32 %10, %off
  %12 = icmp sgt i32 %len, %11
  br i1 %12, label %if.then.1, label %if.end.1

if.then.1:
  ret void

if.end.1:
  %13 = sext i32 %off to i64
  %14 = sext i32 %len to i64
  %15 = call i32 @nish_write_bytes(%struct.nish_array* %buf, i64 %13, i64 %14)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %b.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [9 x i8], align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 9, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 9, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [9 x i8]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i8*
  %5 = getelementptr inbounds i8, i8* %4, i64 0
  store i8 104, i8* %5, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %6 = getelementptr inbounds i8, i8* %4, i64 1
  store i8 105, i8* %6, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %7 = getelementptr inbounds i8, i8* %4, i64 2
  store i8 32, i8* %7, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %8 = getelementptr inbounds i8, i8* %4, i64 3
  store i8 116, i8* %8, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %9 = getelementptr inbounds i8, i8* %4, i64 4
  store i8 104, i8* %9, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %10 = getelementptr inbounds i8, i8* %4, i64 5
  store i8 101, i8* %10, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %11 = getelementptr inbounds i8, i8* %4, i64 6
  store i8 114, i8* %11, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %12 = getelementptr inbounds i8, i8* %4, i64 7
  store i8 101, i8* %12, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %13 = getelementptr inbounds i8, i8* %4, i64 8
  store i8 10, i8* %13, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %b.addr, align 8
  %14 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %15 = call i32 @read$(i32 -1, %struct.nish_array* %14, i32 3, i32 6)
  %16 = call i8* @nish_str_from_i32(i32 %15)
  call void @nish_print(i8* %16)
  %17 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %18 = call i32 @read$(i32 -1, %struct.nish_array* %17, i32 3, i32 7)
  %19 = call i8* @nish_str_from_i32(i32 %18)
  call void @nish_print(i8* %19)
  %20 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  call void @show(%struct.nish_array* %20, i32 3, i32 6)
  %21 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  call void @show(%struct.nish_array* %21, i32 0, i32 10)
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
!11 = !{!9, !7, i64 8}
!12 = !{!9, !8, i64 16}
!13 = !{!"element i8", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
