%struct.IsA = type { i32, i32 }
%struct.IsB = type { i32, i8 }
%struct.Event = type { [8 x i8] }
%union.tagged = type { i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"`Event.data` was read while `type` names no member of the union\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @event_fill(%struct.Event*, i32)
declare i32 @event_sum(%struct.Event*)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #3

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

define internal noundef i32 @read$(%struct.Event* noundef nonnull readonly align 8 dereferenceable(8) nocapture %e) #0 {
entry:
  %data.addr = alloca %union.tagged*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Event, %struct.Event* %e, i32 0, i32 0, i64 0
  %1 = bitcast i8* %0 to i32*
  %2 = load i32, i32* %1, align 4
  switch i32 %2, label %union.unknown [
    i32 1, label %union.member
    i32 2, label %union.member.1
  ]

union.unknown:
  call void @nish_panic(i8* bitcast ({ i64, [64 x i8] }* @.str.0 to i8*))
  unreachable

union.member:
  %3 = getelementptr inbounds %struct.Event, %struct.Event* %e, i32 0, i32 0, i64 4
  %4 = bitcast i8* %3 to i32*
  %5 = load i32, i32* %4, align 4
  %6 = call i8* @nish_alloc_struct(i64 8)
  %7 = bitcast i8* %6 to %struct.IsA*
  %8 = getelementptr inbounds %struct.IsA, %struct.IsA* %7, i32 0, i32 0
  store i32 1, i32* %8, align 4
  %9 = getelementptr inbounds %struct.IsA, %struct.IsA* %7, i32 0, i32 1
  store i32 %5, i32* %9, align 4
  %10 = bitcast %struct.IsA* %7 to %union.tagged*
  br label %union.read

union.member.1:
  %11 = getelementptr inbounds %struct.Event, %struct.Event* %e, i32 0, i32 0, i64 4
  %12 = load i8, i8* %11, align 1
  %13 = call i8* @nish_alloc_struct(i64 8)
  %14 = bitcast i8* %13 to %struct.IsB*
  %15 = getelementptr inbounds %struct.IsB, %struct.IsB* %14, i32 0, i32 0
  store i32 2, i32* %15, align 4
  %16 = getelementptr inbounds %struct.IsB, %struct.IsB* %14, i32 0, i32 1
  store i8 %12, i8* %16, align 1
  %17 = bitcast %struct.IsB* %14 to %union.tagged*
  br label %union.read

union.read:
  %18 = phi %union.tagged* [ %10, %union.member ], [ %17, %union.member.1 ]
  store %union.tagged* %18, %union.tagged** %data.addr, align 8
  %19 = load %union.tagged*, %union.tagged** %data.addr, align 8
  %20 = getelementptr inbounds %union.tagged, %union.tagged* %19, i32 0, i32 0
  %21 = load i32, i32* %20, align 4
  %22 = icmp eq i32 %21, 1
  br i1 %22, label %cond.true, label %cond.false

cond.true:
  %23 = load %union.tagged*, %union.tagged** %data.addr, align 8
  %24 = bitcast %union.tagged* %23 to %struct.IsA*
  %25 = getelementptr inbounds %struct.IsA, %struct.IsA* %24, i32 0, i32 1
  %26 = load i32, i32* %25, align 4
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %27 = phi i32 [ %26, %cond.true ], [ 0, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %27
}

define internal void @put(%struct.Event* noundef nonnull align 8 dereferenceable(8) nocapture %e, %union.tagged* noundef %d) #1 {
entry:
  %0 = getelementptr inbounds %union.tagged, %union.tagged* %d, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  switch i32 %1, label %union.none [
    i32 1, label %union.store
    i32 2, label %union.store.1
  ]

union.none:
  unreachable

union.store:
  %2 = bitcast %union.tagged* %d to %struct.IsA*
  %3 = getelementptr inbounds %struct.IsA, %struct.IsA* %2, i32 0, i32 1
  %4 = load i32, i32* %3, align 4
  %5 = getelementptr inbounds %struct.Event, %struct.Event* %e, i32 0, i32 0, i64 4
  %6 = bitcast i8* %5 to i32*
  store i32 %4, i32* %6, align 4
  %7 = getelementptr inbounds %struct.Event, %struct.Event* %e, i32 0, i32 0, i64 0
  %8 = bitcast i8* %7 to i32*
  store i32 1, i32* %8, align 4
  br label %union.written

union.store.1:
  %9 = bitcast %union.tagged* %d to %struct.IsB*
  %10 = getelementptr inbounds %struct.IsB, %struct.IsB* %9, i32 0, i32 1
  %11 = load i8, i8* %10, align 1
  %12 = getelementptr inbounds %struct.Event, %struct.Event* %e, i32 0, i32 0, i64 4
  store i8 %11, i8* %12, align 1
  %13 = getelementptr inbounds %struct.Event, %struct.Event* %e, i32 0, i32 0, i64 0
  %14 = bitcast i8* %13 to i32*
  store i32 2, i32* %14, align 4
  br label %union.written

union.written:
  ret void
}

define noundef i32 @readTagged(i32 noundef %tag) #0 {
entry:
  %e.addr = alloca %struct.Event*, align 8
  %Event.obj = alloca %struct.Event, align 8
  %0 = bitcast %struct.Event* %Event.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %0, i8 0, i64 8, i1 false)
  store %struct.Event* %Event.obj, %struct.Event** %e.addr, align 8
  %1 = load %struct.Event*, %struct.Event** %e.addr, align 8
  call void @event_fill(%struct.Event* %1, i32 %tag)
  %2 = load %struct.Event*, %struct.Event** %e.addr, align 8
  %3 = call i32 @read$(%struct.Event* %2)
  ret i32 %3
}

define noundef i32 @writeOne(i32 noundef %a) #0 {
entry:
  %e.addr = alloca %struct.Event*, align 8
  %Event.obj = alloca %struct.Event, align 8
  %d.addr = alloca %struct.IsA*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = bitcast %struct.Event* %Event.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %0, i8 0, i64 8, i1 false)
  store %struct.Event* %Event.obj, %struct.Event** %e.addr, align 8
  %1 = call i8* @nish_alloc_struct(i64 8)
  %2 = bitcast i8* %1 to %struct.IsA*
  %3 = getelementptr inbounds %struct.IsA, %struct.IsA* %2, i32 0, i32 0
  store i32 1, i32* %3, align 4
  %4 = getelementptr inbounds %struct.IsA, %struct.IsA* %2, i32 0, i32 1
  store i32 %a, i32* %4, align 4
  store %struct.IsA* %2, %struct.IsA** %d.addr, align 8
  %5 = load %struct.Event*, %struct.Event** %e.addr, align 8
  %6 = load %struct.IsA*, %struct.IsA** %d.addr, align 8
  %7 = bitcast %struct.IsA* %6 to %union.tagged*
  call void @put(%struct.Event* %5, %union.tagged* %7)
  %8 = load %struct.Event*, %struct.Event** %e.addr, align 8
  %9 = call i32 @event_sum(%struct.Event* %8)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %9
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
