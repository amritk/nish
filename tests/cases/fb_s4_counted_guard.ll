%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare void @nish_panic_index(i64 noundef, i64 noundef) #3

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #4 {
entry:
  %size.p7 = add i64 %size, 7
  %size.aligned = and i64 %size.p7, -8
  %off.ptr = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %off = load i64, i64* %off.ptr, align 8
  %new.off = add i64 %off, %size.aligned
  %cap.ptr = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 2
  %cap = load i64, i64* %cap.ptr, align 8
  %fits = icmp ule i64 %new.off, %cap
  br i1 %fits, label %fast, label %slow

fast:
  store i64 %new.off, i64* %off.ptr, align 8
  %buf.ptr = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %buf = load i8*, i8** %buf.ptr, align 8
  %obj = getelementptr inbounds i8, i8* %buf, i64 %off
  ret i8* %obj

slow:
  %grown = call i8* @nish_arena_grow(i64 %size.aligned)
  ret i8* %grown
}

define internal void @clear(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %flags, i32 noundef %n) #0 {
entry:
  %i.addr = alloca i32, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %flags, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %flags, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = load i32, i32* %i.addr, align 4
  %5 = sext i32 %4 to i64
  %6 = icmp slt i64 %5, 0
  %7 = sext i32 %n to i64
  %8 = icmp sge i64 %7, %1
  %9 = or i1 %6, %8
  br label %for.cond

for.cond:
  %10 = load i32, i32* %i.addr, align 4
  %11 = icmp sle i32 %10, %n
  br i1 %11, label %for.body, label %for.end

for.body:
  %12 = load i32, i32* %i.addr, align 4
  %13 = sext i32 %12 to i64
  br i1 %9, label %bounds.test, label %bounds.ok

bounds.test:
  %14 = icmp ult i64 %13, %1
  br i1 %14, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %13, i64 %1)
  unreachable

bounds.ok:
  %15 = bitcast i8* %3 to i8*
  %16 = getelementptr inbounds i8, i8* %15, i64 %13
  %17 = zext i1 false to i8
  store i8 %17, i8* %16, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  br label %for.inc

for.inc:
  %18 = load i32, i32* %i.addr, align 4
  %19 = add nsw i32 %18, 1
  store i32 %19, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @mark(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %flags, i32 noundef %n, i32 noundef %from, i32 noundef %step) #0 {
entry:
  %j.addr = alloca i32, align 4
  store i32 %from, i32* %j.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %flags, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %flags, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = load i32, i32* %j.addr, align 4
  %5 = sext i32 %4 to i64
  %6 = icmp slt i64 %5, 0
  %7 = sext i32 %step to i64
  %8 = icmp slt i64 %7, 0
  %9 = or i1 %6, %8
  %10 = sext i32 %n to i64
  %11 = icmp sge i64 %10, %1
  %12 = or i1 %9, %11
  br label %for.cond

for.cond:
  %13 = load i32, i32* %j.addr, align 4
  %14 = icmp sle i32 %13, %n
  br i1 %14, label %for.body, label %for.end

for.body:
  %15 = load i32, i32* %j.addr, align 4
  %16 = sext i32 %15 to i64
  br i1 %12, label %bounds.test, label %bounds.ok

bounds.test:
  %17 = icmp ult i64 %16, %1
  br i1 %17, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %16, i64 %1)
  unreachable

bounds.ok:
  %18 = bitcast i8* %3 to i8*
  %19 = getelementptr inbounds i8, i8* %18, i64 %16
  %20 = zext i1 true to i8
  store i8 %20, i8* %19, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  br label %for.inc

for.inc:
  %21 = load i32, i32* %j.addr, align 4
  %22 = add nsw i32 %21, %step
  store i32 %22, i32* %j.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal noundef i32 @count(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %flags, i32 noundef %n) #0 {
entry:
  %seen.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  store i32 0, i32* %seen.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %flags, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %flags, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = load i32, i32* %i.addr, align 4
  %5 = sext i32 %4 to i64
  %6 = icmp slt i64 %5, 0
  %7 = sext i32 %n to i64
  %8 = icmp sge i64 %7, %1
  %9 = or i1 %6, %8
  br label %for.cond

for.cond:
  %10 = load i32, i32* %i.addr, align 4
  %11 = icmp sle i32 %10, %n
  br i1 %11, label %for.body, label %for.end

for.body:
  %12 = load i32, i32* %i.addr, align 4
  %13 = sext i32 %12 to i64
  br i1 %9, label %bounds.test, label %bounds.ok

bounds.test:
  %14 = icmp ult i64 %13, %1
  br i1 %14, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %13, i64 %1)
  unreachable

bounds.ok:
  %15 = bitcast i8* %3 to i8*
  %16 = getelementptr inbounds i8, i8* %15, i64 %13
  %17 = load i8, i8* %16, align 1, !alias.scope !4, !noalias !3, !tbaa !13, !range !14
  %18 = trunc i8 %17 to i1
  %19 = xor i1 %18, true
  br i1 %19, label %if.then, label %if.end

if.then:
  %20 = load i32, i32* %seen.addr, align 4
  %21 = add nsw i32 %20, 1
  store i32 %21, i32* %seen.addr, align 4
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %22 = load i32, i32* %i.addr, align 4
  %23 = add nsw i32 %22, 1
  store i32 %23, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %24 = load i32, i32* %seen.addr, align 4
  ret i32 %24
}

define noundef i32 @nish_main() #0 {
entry:
  %n.addr = alloca i32, align 4
  %flags.addr = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i32 30, i32* %n.addr, align 4
  %0 = load i32, i32* %n.addr, align 4
  %1 = add nsw i32 %0, 1
  %2 = sext i32 %1 to i64
  %3 = call i8* @nish_alloc_struct(i64 24)
  %4 = bitcast i8* %3 to %struct.nish_array*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  store i64 %2, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 1
  store i64 %2, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !15
  %7 = call i8* @nish_alloc_struct(i64 %2)
  call void @llvm.memset.p0i8.i64(i8* align 8 %7, i8 0, i64 %2, i1 false), !alias.scope !4, !noalias !3
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %4, %struct.nish_array** %flags.addr, align 8
  %9 = load %struct.nish_array*, %struct.nish_array** %flags.addr, align 8
  %10 = load i32, i32* %n.addr, align 4
  call void @clear(%struct.nish_array* %9, i32 %10)
  %11 = load %struct.nish_array*, %struct.nish_array** %flags.addr, align 8
  %12 = load i32, i32* %n.addr, align 4
  call void @mark(%struct.nish_array* %11, i32 %12, i32 4, i32 2)
  %13 = load %struct.nish_array*, %struct.nish_array** %flags.addr, align 8
  %14 = load i32, i32* %n.addr, align 4
  call void @mark(%struct.nish_array* %13, i32 %14, i32 9, i32 3)
  %15 = load %struct.nish_array*, %struct.nish_array** %flags.addr, align 8
  %16 = load i32, i32* %n.addr, align 4
  %17 = call i32 @count(%struct.nish_array* %15, i32 %16)
  %18 = call i8* @nish_str_from_i32(i32 %17)
  call void @nish_print(i8* %18)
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
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!16, !17, !18, !19, !20}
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
!11 = !{!9, !8, i64 16}
!12 = !{!"element i1", !6, i64 0}
!13 = !{!12, !12, i64 0}
!14 = !{i8 0, i8 2}
!15 = !{!9, !7, i64 8}
!16 = !{i32 8, !"cf-protection-branch", i32 1}
!17 = !{i32 8, !"cf-protection-return", i32 1}
!18 = !{i32 8, !"branch-target-enforcement", i32 1}
!19 = !{i32 8, !"sign-return-address", i32 1}
!20 = !{i32 4, !"probe-stack", !"inline-asm"}
