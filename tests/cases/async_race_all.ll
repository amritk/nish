%frame.quick = type { i32, i32, i32, %frame.quick.rest }
%frame.quick.rest = type { [0 x <2 x i64>], i64 }
%frame.parked = type { i32, i32, i8*, %frame.parked.rest }
%frame.parked.rest = type { [0 x <2 x i64>], i1, i64 }
%frame.nish_main = type { i32, i32, %frame.nish_main.rest }
%frame.nish_main.rest = type { [4 x <2 x i64>], i32, [2 x i64], [2 x i64], i64, i64, i32, i8*, i32, i64 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"slept\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"cancelled\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"winner \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.trap()
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare i8* @nish_region_enter(i64 noundef) #2
declare void @nish_region_leave(i64 noundef, i8*) #2
declare void @nish_region_adopt(i64 noundef) #2
declare noundef i64 @nish_region_lane(i8* noundef) #2
declare noundef i64 @nish_async_sleep(i32 noundef) #0
declare noundef i32 @nish_async_poll(i64 noundef) #0
declare void @nish_async_lane_enter(i8* nonnull) #0
declare void @nish_async_lane_leave(i8* nonnull) #0
declare void @nish_async_lane_cancel(i8* nonnull) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #3 {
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

define internal i1 @quick.resume(i8* %async.raw) #0 {
async.entry:
  %async.frame = bitcast i8* %async.raw to %frame.quick*
  %async.state = getelementptr inbounds %frame.quick, %frame.quick* %async.frame, i32 0, i32 0
  %ms.at = getelementptr inbounds %frame.quick, %frame.quick* %async.frame, i32 0, i32 1
  %ms = load i32, i32* %ms.at
  %async.answer = getelementptr inbounds %frame.quick, %frame.quick* %async.frame, i32 0, i32 2
  %async.rest = getelementptr inbounds %frame.quick, %frame.quick* %async.frame, i32 0, i32 3
  %async.kids = bitcast %frame.quick.rest* %async.rest to i8*
  %async.wait = getelementptr inbounds %frame.quick.rest, %frame.quick.rest* %async.rest, i32 0, i32 1
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished i32 1, label %wait.poll ]

entry:
  %0 = call i64 @nish_async_sleep(i32 %ms)
  store i64 %0, i64* %async.wait
  br label %wait.poll

wait.poll:
  %1 = load i64, i64* %async.wait
  %2 = call i32 @nish_async_poll(i64 %1)
  %3 = icmp slt i32 %2, 0
  br i1 %3, label %wait.pending, label %wait.ready

wait.pending:
  store i32 1, i32* %async.state
  br label %async.suspend

wait.ready:
  %4 = icmp ne i32 %2, 0
  store i32 7, i32* %async.answer
  store i32 -1, i32* %async.state
  ret i1 true

async.bad:
  unreachable

async.finished:
  ret i1 true

async.suspend:
  ret i1 false
}

define internal i1 @parked.resume(i8* %async.raw) #0 {
async.entry:
  %async.frame = bitcast i8* %async.raw to %frame.parked*
  %async.state = getelementptr inbounds %frame.parked, %frame.parked* %async.frame, i32 0, i32 0
  %ms.at = getelementptr inbounds %frame.parked, %frame.parked* %async.frame, i32 0, i32 1
  %ms = load i32, i32* %ms.at
  %async.answer = getelementptr inbounds %frame.parked, %frame.parked* %async.frame, i32 0, i32 2
  %async.rest = getelementptr inbounds %frame.parked, %frame.parked* %async.frame, i32 0, i32 3
  %async.kids = bitcast %frame.parked.rest* %async.rest to i8*
  %slept.addr = getelementptr inbounds %frame.parked.rest, %frame.parked.rest* %async.rest, i32 0, i32 1
  %async.wait = getelementptr inbounds %frame.parked.rest, %frame.parked.rest* %async.rest, i32 0, i32 2
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished i32 1, label %wait.poll ]

entry:
  %0 = call i64 @nish_async_sleep(i32 %ms)
  store i64 %0, i64* %async.wait
  br label %wait.poll

wait.poll:
  %1 = load i64, i64* %async.wait
  %2 = call i32 @nish_async_poll(i64 %1)
  %3 = icmp slt i32 %2, 0
  br i1 %3, label %wait.pending, label %wait.ready

wait.pending:
  store i32 1, i32* %async.state
  br label %async.suspend

wait.ready:
  %4 = icmp ne i32 %2, 0
  store i1 %4, i1* %slept.addr, align 1
  %5 = load i1, i1* %slept.addr, align 1
  br i1 %5, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %6 = phi i8* [ bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), %cond.true ], [ bitcast ({ i64, [10 x i8] }* @.str.1 to i8*), %cond.false ]
  store i8* %6, i8** %async.answer
  store i32 -1, i32* %async.state
  ret i1 true

async.bad:
  unreachable

async.finished:
  ret i1 true

async.suspend:
  ret i1 false
}

define i1 @nish_main.resume(i8* %async.raw) #0 {
async.entry:
  %async.frame = bitcast i8* %async.raw to %frame.nish_main*
  %async.state = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 0
  %async.answer = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 1
  %async.rest = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 2
  %async.kids = bitcast %frame.nish_main.rest* %async.rest to i8*
  %async.winner = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 1
  %async.record = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 2
  %async.record.1 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 3
  %async.lane = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 4
  %async.lane.1 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 5
  %first.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 6
  %a.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 7
  %b.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 8
  %async.spill.0 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 9
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished i32 1, label %await.poll ]

entry:
  %arena.mark = call i64 @nish_arena_mark()
  store i64 %arena.mark, i64* %async.spill.0
  store i32 -1, i32* %async.winner
  store [2 x i64] zeroinitializer, [2 x i64]* %async.record, align 8
  store [2 x i64] zeroinitializer, [2 x i64]* %async.record.1, align 8
  %0 = bitcast i8* %async.kids to { i32, i32, i8* }*
  %1 = getelementptr inbounds { i32, i32, i8* }, { i32, i32, i8* }* %0, i32 0, i32 0
  store i32 0, i32* %1
  %2 = getelementptr inbounds { i32, i32, i8* }, { i32, i32, i8* }* %0, i32 0, i32 1
  store i32 60000, i32* %2
  %3 = call i8* @nish_alloc_struct(i64 16)
  %4 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_enter(i8* %4)
  %5 = call i1 @parked.resume(i8* %async.kids)
  %6 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_leave(i8* %6)
  br i1 %5, label %lane.ran, label %lane.new

lane.new:
  %7 = call i64 @nish_region_lane(i8* %3)
  store i64 %7, i64* %async.lane
  br label %lane.started

lane.ran:
  store i64 0, i64* %async.lane
  %8 = load i32, i32* %async.winner
  %9 = icmp slt i32 %8, 0
  br i1 %9, label %race.won, label %race.kept

race.won:
  store i32 0, i32* %async.winner
  %10 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_cancel(i8* %10)
  br label %race.kept

race.kept:
  br label %lane.started

lane.started:
  %11 = getelementptr inbounds i8, i8* %async.kids, i64 32
  %12 = bitcast i8* %11 to { i32, i32, i32 }*
  %13 = getelementptr inbounds { i32, i32, i32 }, { i32, i32, i32 }* %12, i32 0, i32 0
  store i32 0, i32* %13
  %14 = getelementptr inbounds { i32, i32, i32 }, { i32, i32, i32 }* %12, i32 0, i32 1
  store i32 1, i32* %14
  %15 = call i8* @nish_alloc_struct(i64 16)
  %16 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_enter(i8* %16)
  %17 = call i1 @quick.resume(i8* %11)
  %18 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_leave(i8* %18)
  br i1 %17, label %lane.ran.1, label %lane.new.1

lane.new.1:
  %19 = call i64 @nish_region_lane(i8* %15)
  store i64 %19, i64* %async.lane.1
  br label %lane.started.1

lane.ran.1:
  store i64 0, i64* %async.lane.1
  %20 = load i32, i32* %async.winner
  %21 = icmp slt i32 %20, 0
  br i1 %21, label %race.won.1, label %race.kept.1

race.won.1:
  store i32 1, i32* %async.winner
  %22 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_cancel(i8* %22)
  br label %race.kept.1

race.kept.1:
  br label %lane.started.1

lane.started.1:
  br label %await.poll

await.poll:
  %23 = load i64, i64* %async.lane
  %24 = icmp eq i64 %23, 0
  br i1 %24, label %lane.next, label %lane.run

lane.run:
  %25 = call i8* @nish_region_enter(i64 %23)
  %26 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_enter(i8* %26)
  %27 = call i1 @parked.resume(i8* %async.kids)
  %28 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_leave(i8* %28)
  call void @nish_region_leave(i64 %23, i8* null)
  br i1 %27, label %lane.finish, label %lane.next

lane.finish:
  call void @nish_region_adopt(i64 %23)
  store i64 0, i64* %async.lane
  %29 = load i32, i32* %async.winner
  %30 = icmp slt i32 %29, 0
  br i1 %30, label %race.won.2, label %race.kept.2

race.won.2:
  store i32 0, i32* %async.winner
  %31 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_cancel(i8* %31)
  br label %race.kept.2

race.kept.2:
  br label %lane.next

lane.next:
  %32 = getelementptr inbounds i8, i8* %async.kids, i64 32
  %33 = load i64, i64* %async.lane.1
  %34 = icmp eq i64 %33, 0
  br i1 %34, label %lane.next.1, label %lane.run.1

lane.run.1:
  %35 = call i8* @nish_region_enter(i64 %33)
  %36 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_enter(i8* %36)
  %37 = call i1 @quick.resume(i8* %32)
  %38 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_leave(i8* %38)
  call void @nish_region_leave(i64 %33, i8* null)
  br i1 %37, label %lane.finish.1, label %lane.next.1

lane.finish.1:
  call void @nish_region_adopt(i64 %33)
  store i64 0, i64* %async.lane.1
  %39 = load i32, i32* %async.winner
  %40 = icmp slt i32 %39, 0
  br i1 %40, label %race.won.3, label %race.kept.3

race.won.3:
  store i32 1, i32* %async.winner
  %41 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_cancel(i8* %41)
  br label %race.kept.3

race.kept.3:
  br label %lane.next.1

lane.next.1:
  %42 = load i64, i64* %async.lane
  %43 = icmp eq i64 %42, 0
  %44 = load i64, i64* %async.lane.1
  %45 = icmp eq i64 %44, 0
  %46 = and i1 %43, %45
  br i1 %46, label %await.ready, label %await.pending

await.pending:
  store i32 1, i32* %async.state
  br label %async.suspend

await.ready:
  %47 = load i32, i32* %async.winner
  store i32 %47, i32* %first.addr, align 4
  %48 = bitcast i8* %async.kids to { i32, i32, i8* }*
  %49 = getelementptr inbounds { i32, i32, i8* }, { i32, i32, i8* }* %48, i32 0, i32 2
  %50 = load i8*, i8** %49
  store i8* %50, i8** %a.addr, align 8
  %51 = getelementptr inbounds i8, i8* %async.kids, i64 32
  %52 = bitcast i8* %51 to { i32, i32, i32 }*
  %53 = getelementptr inbounds { i32, i32, i32 }, { i32, i32, i32 }* %52, i32 0, i32 2
  %54 = load i32, i32* %53
  store i32 %54, i32* %b.addr, align 4
  %55 = load i32, i32* %first.addr, align 4
  %56 = call i8* @nish_str_from_i32(i32 %55)
  %57 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.2 to i8*), i8* %56)
  %58 = call i8* @nish_str_concat(i8* %57, i8* bitcast ({ i64, [3 x i8] }* @.str.3 to i8*))
  %59 = load i8*, i8** %a.addr, align 8
  %60 = call i8* @nish_str_concat(i8* %58, i8* %59)
  %61 = call i8* @nish_str_concat(i8* %60, i8* bitcast ({ i64, [3 x i8] }* @.str.4 to i8*))
  %62 = load i32, i32* %b.addr, align 4
  %63 = call i8* @nish_str_from_i32(i32 %62)
  %64 = call i8* @nish_str_concat(i8* %61, i8* %63)
  call void @nish_print(i8* %64)
  %async.reload.0 = load i64, i64* %async.spill.0
  call void @nish_arena_release(i64 %async.reload.0)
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

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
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

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}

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
  switch i32 %kind, label %bad [  ]

bad:
  call void @llvm.trap()
  unreachable
}
