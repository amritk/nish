%struct.Slot = type { i64 }
%frame.parked = type { i32, i32, %struct.Slot*, %frame.parked.rest }
%frame.parked.rest = type { [0 x <2 x i64>], i32, i64, i32, i64, i32, i64, i64 }
%frame.nish_main = type { i32, i32, %frame.nish_main.rest }
%frame.nish_main.rest = type { [0 x <2 x i64>], i32, %struct.Slot*, i8*, i32, i64, i32, i64, i32, i64 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"ready\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"timed out\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"cancelled\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"failed\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"parked: \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c", again \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c", refused \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"127.0.0.1\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"main: \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.trap()
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #3
declare noundef i64 @nish_arena_mark() #3
declare void @nish_arena_release(i64 noundef) #3
declare nonnull i8* @nish_async_start(i32 noundef, i64 noundef, i8** nonnull) #1
declare void @nish_async_settle(i8* nonnull, i8*, i32 noundef) #1
declare noundef i32 @nish_async_poll_outcome(i64 noundef) #1
declare noundef i64 @nish_async_wait_fd_within(i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i64 @nish_async_task_id() #1
declare noundef i32 @nish_async_cancel(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #3
declare noundef i32 @nish_net_close(i32 noundef) #1
declare noundef i32 @nish_udp_bind(i8* noundef nonnull readonly align 8 nocapture, i32 noundef, i32 noundef) #3

define weak_odr hidden i1 @nish.async.task.0(i8* %frame) nounwind "probe-stack"="inline-asm" {
entry:
  %done = call i1 @parked.resume(i8* %frame)
  ret i1 %done
}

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

define internal noundef nonnull align 8 i8* @nameOf(i32 noundef %outcome) #0 {
entry:
  switch i32 %outcome, label %sw.default [
    i32 1, label %sw.case
    i32 2, label %sw.case.1
    i32 3, label %sw.case.2
  ]

sw.case:
  ret i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*)

sw.case.1:
  ret i8* bitcast ({ i64, [10 x i8] }* @.str.1 to i8*)

sw.case.2:
  ret i8* bitcast ({ i64, [10 x i8] }* @.str.2 to i8*)

sw.default:
  ret i8* bitcast ({ i64, [7 x i8] }* @.str.3 to i8*)
}

define internal i1 @parked.resume(i8* %async.raw) #1 {
async.entry:
  %async.frame = bitcast i8* %async.raw to %frame.parked*
  %async.state = getelementptr inbounds %frame.parked, %frame.parked* %async.frame, i32 0, i32 0
  %fd.at = getelementptr inbounds %frame.parked, %frame.parked* %async.frame, i32 0, i32 1
  %fd = load i32, i32* %fd.at
  %slot.at = getelementptr inbounds %frame.parked, %frame.parked* %async.frame, i32 0, i32 2
  %slot = load %struct.Slot*, %struct.Slot** %slot.at
  %async.rest = getelementptr inbounds %frame.parked, %frame.parked* %async.frame, i32 0, i32 3
  %async.kids = bitcast %frame.parked.rest* %async.rest to i8*
  %first.addr = getelementptr inbounds %frame.parked.rest, %frame.parked.rest* %async.rest, i32 0, i32 1
  %async.wait = getelementptr inbounds %frame.parked.rest, %frame.parked.rest* %async.rest, i32 0, i32 2
  %again.addr = getelementptr inbounds %frame.parked.rest, %frame.parked.rest* %async.rest, i32 0, i32 3
  %async.wait.1 = getelementptr inbounds %frame.parked.rest, %frame.parked.rest* %async.rest, i32 0, i32 4
  %refused.addr = getelementptr inbounds %frame.parked.rest, %frame.parked.rest* %async.rest, i32 0, i32 5
  %async.wait.2 = getelementptr inbounds %frame.parked.rest, %frame.parked.rest* %async.rest, i32 0, i32 6
  %async.spill.0 = getelementptr inbounds %frame.parked.rest, %frame.parked.rest* %async.rest, i32 0, i32 7
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished i32 1, label %wait.poll i32 2, label %wait.poll.1 i32 3, label %wait.poll.2 ]

entry:
  %arena.mark = call i64 @nish_arena_mark()
  store i64 %arena.mark, i64* %async.spill.0
  %0 = call i64 @nish_async_task_id()
  %1 = getelementptr inbounds %struct.Slot, %struct.Slot* %slot, i32 0, i32 0
  store i64 %0, i64* %1, align 8, !tbaa !4
  %2 = call i64 @nish_async_wait_fd_within(i32 %fd, i32 0, i32 1000)
  store i64 %2, i64* %async.wait
  br label %wait.poll

wait.poll:
  %3 = load i64, i64* %async.wait
  %4 = call i32 @nish_async_poll_outcome(i64 %3)
  %5 = icmp slt i32 %4, 0
  br i1 %5, label %wait.pending, label %wait.ready

wait.pending:
  store i32 1, i32* %async.state
  br label %async.suspend

wait.ready:
  store i32 %4, i32* %first.addr, align 4
  %6 = call i64 @nish_async_wait_fd_within(i32 %fd, i32 0, i32 1000)
  store i64 %6, i64* %async.wait.1
  br label %wait.poll.1

wait.poll.1:
  %7 = load i64, i64* %async.wait.1
  %8 = call i32 @nish_async_poll_outcome(i64 %7)
  %9 = icmp slt i32 %8, 0
  br i1 %9, label %wait.pending.1, label %wait.ready.1

wait.pending.1:
  store i32 2, i32* %async.state
  br label %async.suspend

wait.ready.1:
  store i32 %8, i32* %again.addr, align 4
  %10 = call i64 @nish_async_wait_fd_within(i32 -1, i32 0, i32 1000)
  store i64 %10, i64* %async.wait.2
  br label %wait.poll.2

wait.poll.2:
  %11 = load i64, i64* %async.wait.2
  %12 = call i32 @nish_async_poll_outcome(i64 %11)
  %13 = icmp slt i32 %12, 0
  br i1 %13, label %wait.pending.2, label %wait.ready.2

wait.pending.2:
  store i32 3, i32* %async.state
  br label %async.suspend

wait.ready.2:
  store i32 %12, i32* %refused.addr, align 4
  %14 = load i32, i32* %first.addr, align 4
  %15 = call i8* @nameOf(i32 %14)
  %16 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.4 to i8*), i8* %15)
  %17 = call i8* @nish_str_concat(i8* %16, i8* bitcast ({ i64, [9 x i8] }* @.str.5 to i8*))
  %18 = load i32, i32* %again.addr, align 4
  %19 = call i8* @nameOf(i32 %18)
  %20 = call i8* @nish_str_concat(i8* %17, i8* %19)
  %21 = call i8* @nish_str_concat(i8* %20, i8* bitcast ({ i64, [11 x i8] }* @.str.6 to i8*))
  %22 = load i32, i32* %refused.addr, align 4
  %23 = call i8* @nameOf(i32 %22)
  %24 = call i8* @nish_str_concat(i8* %21, i8* %23)
  call void @nish_print(i8* %24)
  %async.reload.0 = load i64, i64* %async.spill.0
  call void @nish_arena_release(i64 %async.reload.0)
  store i32 -1, i32* %async.state
  ret i1 true

async.bad:
  unreachable

async.finished:
  ret i1 true

async.suspend:
  ret i1 false
}

define i1 @nish_main.resume(i8* %async.raw) #1 {
async.entry:
  %async.frame = bitcast i8* %async.raw to %frame.nish_main*
  %async.state = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 0
  %async.answer = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 1
  %async.rest = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 2
  %async.kids = bitcast %frame.nish_main.rest* %async.rest to i8*
  %fd.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 1
  %slot.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 2
  %async.prev = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 3
  %write.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 4
  %async.wait = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 5
  %read.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 6
  %async.wait.1 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 7
  %refused.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 8
  %async.wait.2 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 9
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished i32 1, label %wait.poll i32 2, label %wait.poll.1 i32 3, label %wait.poll.2 ]

entry:
  %0 = call i32 @nish_udp_bind(i8* bitcast ({ i64, [10 x i8] }* @.str.7 to i8*), i32 0, i32 0)
  store i32 %0, i32* %fd.addr, align 4
  %1 = load i32, i32* %fd.addr, align 4
  %2 = icmp slt i32 %1, 0
  br i1 %2, label %if.then, label %if.end

if.then:
  store i32 1, i32* %async.answer
  store i32 -1, i32* %async.state
  ret i1 true

if.end:
  %3 = call i8* @nish_alloc_struct(i64 8)
  %4 = bitcast i8* %3 to %struct.Slot*
  %5 = getelementptr inbounds %struct.Slot, %struct.Slot* %4, i32 0, i32 0
  store i64 0, i64* %5, align 8, !tbaa !4
  store %struct.Slot* %4, %struct.Slot** %slot.addr, align 8
  %6 = load i32, i32* %fd.addr, align 4
  %7 = load %struct.Slot*, %struct.Slot** %slot.addr, align 8
  %8 = call i8* @nish_async_start(i32 0, i64 80, i8** %async.prev)
  %9 = getelementptr inbounds i8, i8* %8, i64 32
  %10 = bitcast i8* %9 to { i32, i32, %struct.Slot* }*
  %11 = getelementptr inbounds { i32, i32, %struct.Slot* }, { i32, i32, %struct.Slot* }* %10, i32 0, i32 0
  store i32 0, i32* %11
  %12 = getelementptr inbounds { i32, i32, %struct.Slot* }, { i32, i32, %struct.Slot* }* %10, i32 0, i32 1
  store i32 %6, i32* %12
  %13 = getelementptr inbounds { i32, i32, %struct.Slot* }, { i32, i32, %struct.Slot* }* %10, i32 0, i32 2
  store %struct.Slot* %7, %struct.Slot** %13
  %14 = call i1 @parked.resume(i8* %9)
  %15 = load i8*, i8** %async.prev
  %16 = zext i1 %14 to i32
  call void @nish_async_settle(i8* %8, i8* %15, i32 %16)
  %17 = load %struct.Slot*, %struct.Slot** %slot.addr, align 8
  %18 = getelementptr inbounds %struct.Slot, %struct.Slot* %17, i32 0, i32 0
  %19 = load i64, i64* %18, align 8, !tbaa !4
  %20 = call i32 @nish_async_cancel(i64 %19)
  %21 = icmp ne i32 %20, 0
  %22 = load i32, i32* %fd.addr, align 4
  %23 = call i64 @nish_async_wait_fd_within(i32 %22, i32 1, i32 1000)
  store i64 %23, i64* %async.wait
  br label %wait.poll

wait.poll:
  %24 = load i64, i64* %async.wait
  %25 = call i32 @nish_async_poll_outcome(i64 %24)
  %26 = icmp slt i32 %25, 0
  br i1 %26, label %wait.pending, label %wait.ready

wait.pending:
  store i32 1, i32* %async.state
  br label %async.suspend

wait.ready:
  store i32 %25, i32* %write.addr, align 4
  %27 = load i32, i32* %fd.addr, align 4
  %28 = call i64 @nish_async_wait_fd_within(i32 %27, i32 0, i32 5)
  store i64 %28, i64* %async.wait.1
  br label %wait.poll.1

wait.poll.1:
  %29 = load i64, i64* %async.wait.1
  %30 = call i32 @nish_async_poll_outcome(i64 %29)
  %31 = icmp slt i32 %30, 0
  br i1 %31, label %wait.pending.1, label %wait.ready.1

wait.pending.1:
  store i32 2, i32* %async.state
  br label %async.suspend

wait.ready.1:
  store i32 %30, i32* %read.addr, align 4
  %32 = call i64 @nish_async_wait_fd_within(i32 -1, i32 1, i32 1000)
  store i64 %32, i64* %async.wait.2
  br label %wait.poll.2

wait.poll.2:
  %33 = load i64, i64* %async.wait.2
  %34 = call i32 @nish_async_poll_outcome(i64 %33)
  %35 = icmp slt i32 %34, 0
  br i1 %35, label %wait.pending.2, label %wait.ready.2

wait.pending.2:
  store i32 3, i32* %async.state
  br label %async.suspend

wait.ready.2:
  store i32 %34, i32* %refused.addr, align 4
  %36 = load i32, i32* %write.addr, align 4
  %37 = call i8* @nameOf(i32 %36)
  %38 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.8 to i8*), i8* %37)
  %39 = call i8* @nish_str_concat(i8* %38, i8* bitcast ({ i64, [3 x i8] }* @.str.9 to i8*))
  %40 = load i32, i32* %read.addr, align 4
  %41 = call i8* @nameOf(i32 %40)
  %42 = call i8* @nish_str_concat(i8* %39, i8* %41)
  %43 = call i8* @nish_str_concat(i8* %42, i8* bitcast ({ i64, [3 x i8] }* @.str.9 to i8*))
  %44 = load i32, i32* %refused.addr, align 4
  %45 = call i8* @nameOf(i32 %44)
  %46 = call i8* @nish_str_concat(i8* %43, i8* %45)
  call void @nish_print(i8* %46)
  %47 = load i32, i32* %fd.addr, align 4
  %48 = call i32 @nish_net_close(i32 %47)
  store i32 0, i32* %async.answer
  store i32 -1, i32* %async.state
  ret i1 true

async.bad:
  unreachable

async.finished:
  ret i1 true

async.suspend:
  ret i1 false
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %async.main = alloca %frame.nish_main, align 16
  %0 = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.main, i32 0, i32 0
  store i32 0, i32* %0
  %1 = bitcast %frame.nish_main* %async.main to i8*
  br label %async.poll

async.poll:
  %2 = call i1 @nish_main.resume(i8* %1)
  br i1 %2, label %async.done, label %async.wait

async.wait:
  %3 = call i1 @nish.async.run()
  br i1 %3, label %async.poll, label %async.stuck

async.stuck:
  call void @llvm.trap()
  unreachable

async.done:
  call void @nish.async.drain()
  %4 = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.main, i32 0, i32 1
  %5 = load i32, i32* %4
  call void @nish_free_arena()
  ret i32 %5
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!5, !6, !7, !8, !9}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i64", !1, i64 0}
!3 = !{!"Slot", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{i32 8, !"cf-protection-branch", i32 1}
!6 = !{i32 8, !"cf-protection-return", i32 1}
!7 = !{i32 8, !"branch-target-enforcement", i32 1}
!8 = !{i32 8, !"sign-return-address", i32 1}
!9 = !{i32 4, !"probe-stack", !"inline-asm"}

declare i8* @nish_async_next()
declare i8* @nish_async_enter(i8* nonnull)
declare void @nish_async_leave(i8* nonnull, i8*)
declare void @nish_async_done(i8* nonnull)

define hidden i1 @nish.async.run() nounwind "probe-stack"="inline-asm" {
entry:
  br label %loop

loop:
  %node = call i8* @nish_async_next()
  %idle = icmp eq i8* %node, null
  br i1 %idle, label %idle.out, label %got

idle.out:
  ret i1 false

got:
  %kind.at = getelementptr inbounds i8, i8* %node, i64 8
  %kind.ptr = bitcast i8* %kind.at to i32*
  %kind = load i32, i32* %kind.ptr, align 8
  %main = icmp slt i32 %kind, 0
  br i1 %main, label %main.out, label %task

main.out:
  ret i1 true

task:
  %prev = call i8* @nish_async_enter(i8* %node)
  %frame = getelementptr inbounds i8, i8* %node, i64 32
  %finished = call i1 @nish.async.resume(i32 %kind, i8* %frame)
  call void @nish_async_leave(i8* %node, i8* %prev)
  br i1 %finished, label %release, label %loop

release:
  call void @nish_async_done(i8* %node)
  br label %loop
}

define hidden void @nish.async.drain() nounwind "probe-stack"="inline-asm" {
entry:
  br label %loop

loop:
  %woke = call i1 @nish.async.run()
  br i1 %woke, label %loop, label %done

done:
  ret void
}

define internal i1 @nish.async.resume(i32 %kind, i8* %frame) nounwind "probe-stack"="inline-asm" {
entry:
  switch i32 %kind, label %bad [ i32 0, label %kind.0 ]

kind.0:
  %done.0 = call i1 @nish.async.task.0(i8* %frame)
  ret i1 %done.0

bad:
  call void @llvm.trap()
  unreachable
}
