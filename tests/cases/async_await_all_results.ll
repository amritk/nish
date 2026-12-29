%struct.nish_result.i32.str = type { i1, i32, i8* }
%frame.fails = type { i32, i32, %struct.nish_result.i32.str*, %frame.fails.rest }
%frame.fails.rest = type { [0 x <2 x i64>], i64 }
%frame.waits = type { i32, i32, %struct.nish_result.i32.str*, %frame.waits.rest }
%frame.waits.rest = type { [0 x <2 x i64>], i1, i64 }
%frame.nish_main = type { i32, i32, %frame.nish_main.rest }
%frame.nish_main.rest = type { [4 x <2 x i64>], [2 x i64], [2 x i64], i64, i64, %struct.nish_result.i32.str*, %struct.nish_result.i32.str*, [2 x i64], [2 x i64], i64, i64, %struct.nish_result.i32.str*, %struct.nish_result.i32.str*, i64 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"refused\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"cancelled\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ok \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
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
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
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

define internal i1 @fails.resume(i8* %async.raw) #0 {
async.entry:
  %async.frame = bitcast i8* %async.raw to %frame.fails*
  %async.state = getelementptr inbounds %frame.fails, %frame.fails* %async.frame, i32 0, i32 0
  %ms.at = getelementptr inbounds %frame.fails, %frame.fails* %async.frame, i32 0, i32 1
  %ms = load i32, i32* %ms.at
  %async.answer = getelementptr inbounds %frame.fails, %frame.fails* %async.frame, i32 0, i32 2
  %async.rest = getelementptr inbounds %frame.fails, %frame.fails* %async.frame, i32 0, i32 3
  %async.kids = bitcast %frame.fails.rest* %async.rest to i8*
  %async.wait = getelementptr inbounds %frame.fails.rest, %frame.fails.rest* %async.rest, i32 0, i32 1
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
  %5 = call i8* @nish_alloc_struct(i64 16)
  %6 = bitcast i8* %5 to %struct.nish_result.i32.str*
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %6, i32 0, i32 0
  store i1 false, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %6, i32 0, i32 2
  store i8* bitcast ({ i64, [8 x i8] }* @.str.0 to i8*), i8** %8, align 8
  store %struct.nish_result.i32.str* %6, %struct.nish_result.i32.str** %async.answer
  store i32 -1, i32* %async.state
  ret i1 true

async.bad:
  unreachable

async.finished:
  ret i1 true

async.suspend:
  ret i1 false
}

define internal i1 @waits.resume(i8* %async.raw) #0 {
async.entry:
  %async.frame = bitcast i8* %async.raw to %frame.waits*
  %async.state = getelementptr inbounds %frame.waits, %frame.waits* %async.frame, i32 0, i32 0
  %ms.at = getelementptr inbounds %frame.waits, %frame.waits* %async.frame, i32 0, i32 1
  %ms = load i32, i32* %ms.at
  %async.answer = getelementptr inbounds %frame.waits, %frame.waits* %async.frame, i32 0, i32 2
  %async.rest = getelementptr inbounds %frame.waits, %frame.waits* %async.frame, i32 0, i32 3
  %async.kids = bitcast %frame.waits.rest* %async.rest to i8*
  %slept.addr = getelementptr inbounds %frame.waits.rest, %frame.waits.rest* %async.rest, i32 0, i32 1
  %async.wait = getelementptr inbounds %frame.waits.rest, %frame.waits.rest* %async.rest, i32 0, i32 2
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
  %6 = call i8* @nish_alloc_struct(i64 16)
  %7 = bitcast i8* %6 to %struct.nish_result.i32.str*
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %7, i32 0, i32 0
  store i1 true, i1* %8, align 1
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %7, i32 0, i32 1
  store i32 %ms, i32* %9, align 4
  br label %cond.end

cond.false:
  %10 = call i8* @nish_alloc_struct(i64 16)
  %11 = bitcast i8* %10 to %struct.nish_result.i32.str*
  %12 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %11, i32 0, i32 0
  store i1 false, i1* %12, align 1
  %13 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %11, i32 0, i32 2
  store i8* bitcast ({ i64, [10 x i8] }* @.str.1 to i8*), i8** %13, align 8
  br label %cond.end

cond.end:
  %14 = phi %struct.nish_result.i32.str* [ %7, %cond.true ], [ %11, %cond.false ]
  store %struct.nish_result.i32.str* %14, %struct.nish_result.i32.str** %async.answer
  store i32 -1, i32* %async.state
  ret i1 true

async.bad:
  unreachable

async.finished:
  ret i1 true

async.suspend:
  ret i1 false
}

define internal noundef nonnull align 8 i8* @say(%struct.nish_result.i32.str* noundef nonnull align 8 dereferenceable(16) readonly nocapture %r) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = call i1 @llvm.expect.i1(i1 %1, i1 true)
  br i1 %2, label %cond.true, label %cond.false

cond.true:
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %r, i32 0, i32 1
  %4 = load i32, i32* %3, align 4
  %5 = call i8* @nish_str_from_i32(i32 %4)
  %6 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*), i8* %5)
  br label %cond.end

cond.false:
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %r, i32 0, i32 2
  %8 = load i8*, i8** %7, align 8
  %9 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* %8)
  br label %cond.end

cond.end:
  %10 = phi i8* [ %6, %cond.true ], [ %9, %cond.false ]
  ret i8* %10
}

define i1 @nish_main.resume(i8* %async.raw) #0 {
async.entry:
  %async.frame = bitcast i8* %async.raw to %frame.nish_main*
  %async.state = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 0
  %async.answer = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 1
  %async.rest = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 2
  %async.kids = bitcast %frame.nish_main.rest* %async.rest to i8*
  %async.record = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 1
  %async.record.1 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 2
  %async.lane = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 3
  %async.lane.1 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 4
  %a.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 5
  %b.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 6
  %async.record.2 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 7
  %async.record.3 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 8
  %async.lane.2 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 9
  %async.lane.3 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 10
  %c.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 11
  %d.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 12
  %async.spill.0 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 13
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished i32 1, label %await.poll i32 2, label %await.poll.1 ]

entry:
  %arena.mark = call i64 @nish_arena_mark()
  store i64 %arena.mark, i64* %async.spill.0
  store [2 x i64] zeroinitializer, [2 x i64]* %async.record, align 8
  store [2 x i64] zeroinitializer, [2 x i64]* %async.record.1, align 8
  %0 = bitcast i8* %async.kids to { i32, i32, %struct.nish_result.i32.str* }*
  %1 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %0, i32 0, i32 0
  store i32 0, i32* %1
  %2 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %0, i32 0, i32 1
  store i32 60000, i32* %2
  %3 = call i8* @nish_alloc_struct(i64 16)
  %4 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_enter(i8* %4)
  %5 = call i1 @waits.resume(i8* %async.kids)
  %6 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_leave(i8* %6)
  br i1 %5, label %lane.ran, label %lane.new

lane.new:
  %7 = call i64 @nish_region_lane(i8* %3)
  store i64 %7, i64* %async.lane
  br label %lane.started

lane.ran:
  store i64 0, i64* %async.lane
  %8 = bitcast i8* %async.kids to { i32, i32, %struct.nish_result.i32.str* }*
  %9 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %8, i32 0, i32 2
  %10 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %9
  %11 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %10, i32 0, i32 0
  %12 = load i1, i1* %11, align 1
  br i1 %12, label %lane.ok, label %lane.err

lane.err:
  %13 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_cancel(i8* %13)
  br label %lane.ok

lane.ok:
  br label %lane.started

lane.started:
  %14 = getelementptr inbounds i8, i8* %async.kids, i64 32
  %15 = bitcast i8* %14 to { i32, i32, %struct.nish_result.i32.str* }*
  %16 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %15, i32 0, i32 0
  store i32 0, i32* %16
  %17 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %15, i32 0, i32 1
  store i32 1, i32* %17
  %18 = call i8* @nish_alloc_struct(i64 16)
  %19 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_enter(i8* %19)
  %20 = call i1 @fails.resume(i8* %14)
  %21 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_leave(i8* %21)
  br i1 %20, label %lane.ran.1, label %lane.new.1

lane.new.1:
  %22 = call i64 @nish_region_lane(i8* %18)
  store i64 %22, i64* %async.lane.1
  br label %lane.started.1

lane.ran.1:
  store i64 0, i64* %async.lane.1
  %23 = bitcast i8* %14 to { i32, i32, %struct.nish_result.i32.str* }*
  %24 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %23, i32 0, i32 2
  %25 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %24
  %26 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %25, i32 0, i32 0
  %27 = load i1, i1* %26, align 1
  br i1 %27, label %lane.ok.1, label %lane.err.1

lane.err.1:
  %28 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_cancel(i8* %28)
  br label %lane.ok.1

lane.ok.1:
  br label %lane.started.1

lane.started.1:
  br label %await.poll

await.poll:
  %29 = load i64, i64* %async.lane
  %30 = icmp eq i64 %29, 0
  br i1 %30, label %lane.next, label %lane.run

lane.run:
  %31 = call i8* @nish_region_enter(i64 %29)
  %32 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_enter(i8* %32)
  %33 = call i1 @waits.resume(i8* %async.kids)
  %34 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_leave(i8* %34)
  call void @nish_region_leave(i64 %29, i8* null)
  br i1 %33, label %lane.finish, label %lane.next

lane.finish:
  call void @nish_region_adopt(i64 %29)
  store i64 0, i64* %async.lane
  %35 = bitcast i8* %async.kids to { i32, i32, %struct.nish_result.i32.str* }*
  %36 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %35, i32 0, i32 2
  %37 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %36
  %38 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %37, i32 0, i32 0
  %39 = load i1, i1* %38, align 1
  br i1 %39, label %lane.ok.2, label %lane.err.2

lane.err.2:
  %40 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_cancel(i8* %40)
  br label %lane.ok.2

lane.ok.2:
  br label %lane.next

lane.next:
  %41 = getelementptr inbounds i8, i8* %async.kids, i64 32
  %42 = load i64, i64* %async.lane.1
  %43 = icmp eq i64 %42, 0
  br i1 %43, label %lane.next.1, label %lane.run.1

lane.run.1:
  %44 = call i8* @nish_region_enter(i64 %42)
  %45 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_enter(i8* %45)
  %46 = call i1 @fails.resume(i8* %41)
  %47 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_leave(i8* %47)
  call void @nish_region_leave(i64 %42, i8* null)
  br i1 %46, label %lane.finish.1, label %lane.next.1

lane.finish.1:
  call void @nish_region_adopt(i64 %42)
  store i64 0, i64* %async.lane.1
  %48 = bitcast i8* %41 to { i32, i32, %struct.nish_result.i32.str* }*
  %49 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %48, i32 0, i32 2
  %50 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %49
  %51 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %50, i32 0, i32 0
  %52 = load i1, i1* %51, align 1
  br i1 %52, label %lane.ok.3, label %lane.err.3

lane.err.3:
  %53 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_cancel(i8* %53)
  br label %lane.ok.3

lane.ok.3:
  br label %lane.next.1

lane.next.1:
  %54 = load i64, i64* %async.lane
  %55 = icmp eq i64 %54, 0
  %56 = load i64, i64* %async.lane.1
  %57 = icmp eq i64 %56, 0
  %58 = and i1 %55, %57
  br i1 %58, label %await.ready, label %await.pending

await.pending:
  store i32 1, i32* %async.state
  br label %async.suspend

await.ready:
  %59 = bitcast i8* %async.kids to { i32, i32, %struct.nish_result.i32.str* }*
  %60 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %59, i32 0, i32 2
  %61 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %60
  store %struct.nish_result.i32.str* %61, %struct.nish_result.i32.str** %a.addr, align 8
  %62 = getelementptr inbounds i8, i8* %async.kids, i64 32
  %63 = bitcast i8* %62 to { i32, i32, %struct.nish_result.i32.str* }*
  %64 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %63, i32 0, i32 2
  %65 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %64
  store %struct.nish_result.i32.str* %65, %struct.nish_result.i32.str** %b.addr, align 8
  %66 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %a.addr, align 8
  %67 = call i64 @nish_arena_mark()
  %68 = call i8* @say(%struct.nish_result.i32.str* %66)
  %69 = call i8* @nish_arena_keep(i64 %67, i8* %68)
  call void @nish_print(i8* %69)
  %70 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %b.addr, align 8
  %71 = call i64 @nish_arena_mark()
  %72 = call i8* @say(%struct.nish_result.i32.str* %70)
  %73 = call i8* @nish_arena_keep(i64 %71, i8* %72)
  call void @nish_print(i8* %73)
  store [2 x i64] zeroinitializer, [2 x i64]* %async.record.2, align 8
  store [2 x i64] zeroinitializer, [2 x i64]* %async.record.3, align 8
  %74 = bitcast i8* %async.kids to { i32, i32, %struct.nish_result.i32.str* }*
  %75 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %74, i32 0, i32 0
  store i32 0, i32* %75
  %76 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %74, i32 0, i32 1
  store i32 2, i32* %76
  %77 = call i8* @nish_alloc_struct(i64 16)
  %78 = bitcast [2 x i64]* %async.record.2 to i8*
  call void @nish_async_lane_enter(i8* %78)
  %79 = call i1 @waits.resume(i8* %async.kids)
  %80 = bitcast [2 x i64]* %async.record.2 to i8*
  call void @nish_async_lane_leave(i8* %80)
  br i1 %79, label %lane.ran.2, label %lane.new.2

lane.new.2:
  %81 = call i64 @nish_region_lane(i8* %77)
  store i64 %81, i64* %async.lane.2
  br label %lane.started.2

lane.ran.2:
  store i64 0, i64* %async.lane.2
  %82 = bitcast i8* %async.kids to { i32, i32, %struct.nish_result.i32.str* }*
  %83 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %82, i32 0, i32 2
  %84 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %83
  %85 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %84, i32 0, i32 0
  %86 = load i1, i1* %85, align 1
  br i1 %86, label %lane.ok.4, label %lane.err.4

lane.err.4:
  %87 = bitcast [2 x i64]* %async.record.3 to i8*
  call void @nish_async_lane_cancel(i8* %87)
  br label %lane.ok.4

lane.ok.4:
  br label %lane.started.2

lane.started.2:
  %88 = getelementptr inbounds i8, i8* %async.kids, i64 32
  %89 = bitcast i8* %88 to { i32, i32, %struct.nish_result.i32.str* }*
  %90 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %89, i32 0, i32 0
  store i32 0, i32* %90
  %91 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %89, i32 0, i32 1
  store i32 1, i32* %91
  %92 = call i8* @nish_alloc_struct(i64 16)
  %93 = bitcast [2 x i64]* %async.record.3 to i8*
  call void @nish_async_lane_enter(i8* %93)
  %94 = call i1 @waits.resume(i8* %88)
  %95 = bitcast [2 x i64]* %async.record.3 to i8*
  call void @nish_async_lane_leave(i8* %95)
  br i1 %94, label %lane.ran.3, label %lane.new.3

lane.new.3:
  %96 = call i64 @nish_region_lane(i8* %92)
  store i64 %96, i64* %async.lane.3
  br label %lane.started.3

lane.ran.3:
  store i64 0, i64* %async.lane.3
  %97 = bitcast i8* %88 to { i32, i32, %struct.nish_result.i32.str* }*
  %98 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %97, i32 0, i32 2
  %99 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %98
  %100 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %99, i32 0, i32 0
  %101 = load i1, i1* %100, align 1
  br i1 %101, label %lane.ok.5, label %lane.err.5

lane.err.5:
  %102 = bitcast [2 x i64]* %async.record.2 to i8*
  call void @nish_async_lane_cancel(i8* %102)
  br label %lane.ok.5

lane.ok.5:
  br label %lane.started.3

lane.started.3:
  br label %await.poll.1

await.poll.1:
  %103 = load i64, i64* %async.lane.2
  %104 = icmp eq i64 %103, 0
  br i1 %104, label %lane.next.2, label %lane.run.2

lane.run.2:
  %105 = call i8* @nish_region_enter(i64 %103)
  %106 = bitcast [2 x i64]* %async.record.2 to i8*
  call void @nish_async_lane_enter(i8* %106)
  %107 = call i1 @waits.resume(i8* %async.kids)
  %108 = bitcast [2 x i64]* %async.record.2 to i8*
  call void @nish_async_lane_leave(i8* %108)
  call void @nish_region_leave(i64 %103, i8* null)
  br i1 %107, label %lane.finish.2, label %lane.next.2

lane.finish.2:
  call void @nish_region_adopt(i64 %103)
  store i64 0, i64* %async.lane.2
  %109 = bitcast i8* %async.kids to { i32, i32, %struct.nish_result.i32.str* }*
  %110 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %109, i32 0, i32 2
  %111 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %110
  %112 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %111, i32 0, i32 0
  %113 = load i1, i1* %112, align 1
  br i1 %113, label %lane.ok.6, label %lane.err.6

lane.err.6:
  %114 = bitcast [2 x i64]* %async.record.3 to i8*
  call void @nish_async_lane_cancel(i8* %114)
  br label %lane.ok.6

lane.ok.6:
  br label %lane.next.2

lane.next.2:
  %115 = getelementptr inbounds i8, i8* %async.kids, i64 32
  %116 = load i64, i64* %async.lane.3
  %117 = icmp eq i64 %116, 0
  br i1 %117, label %lane.next.3, label %lane.run.3

lane.run.3:
  %118 = call i8* @nish_region_enter(i64 %116)
  %119 = bitcast [2 x i64]* %async.record.3 to i8*
  call void @nish_async_lane_enter(i8* %119)
  %120 = call i1 @waits.resume(i8* %115)
  %121 = bitcast [2 x i64]* %async.record.3 to i8*
  call void @nish_async_lane_leave(i8* %121)
  call void @nish_region_leave(i64 %116, i8* null)
  br i1 %120, label %lane.finish.3, label %lane.next.3

lane.finish.3:
  call void @nish_region_adopt(i64 %116)
  store i64 0, i64* %async.lane.3
  %122 = bitcast i8* %115 to { i32, i32, %struct.nish_result.i32.str* }*
  %123 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %122, i32 0, i32 2
  %124 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %123
  %125 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %124, i32 0, i32 0
  %126 = load i1, i1* %125, align 1
  br i1 %126, label %lane.ok.7, label %lane.err.7

lane.err.7:
  %127 = bitcast [2 x i64]* %async.record.2 to i8*
  call void @nish_async_lane_cancel(i8* %127)
  br label %lane.ok.7

lane.ok.7:
  br label %lane.next.3

lane.next.3:
  %128 = load i64, i64* %async.lane.2
  %129 = icmp eq i64 %128, 0
  %130 = load i64, i64* %async.lane.3
  %131 = icmp eq i64 %130, 0
  %132 = and i1 %129, %131
  br i1 %132, label %await.ready.1, label %await.pending.1

await.pending.1:
  store i32 2, i32* %async.state
  br label %async.suspend

await.ready.1:
  %133 = bitcast i8* %async.kids to { i32, i32, %struct.nish_result.i32.str* }*
  %134 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %133, i32 0, i32 2
  %135 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %134
  store %struct.nish_result.i32.str* %135, %struct.nish_result.i32.str** %c.addr, align 8
  %136 = getelementptr inbounds i8, i8* %async.kids, i64 32
  %137 = bitcast i8* %136 to { i32, i32, %struct.nish_result.i32.str* }*
  %138 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %137, i32 0, i32 2
  %139 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %138
  store %struct.nish_result.i32.str* %139, %struct.nish_result.i32.str** %d.addr, align 8
  %140 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %c.addr, align 8
  %141 = call i64 @nish_arena_mark()
  %142 = call i8* @say(%struct.nish_result.i32.str* %140)
  %143 = call i8* @nish_arena_keep(i64 %141, i8* %142)
  call void @nish_print(i8* %143)
  %144 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %d.addr, align 8
  %145 = call i64 @nish_arena_mark()
  %146 = call i8* @say(%struct.nish_result.i32.str* %144)
  %147 = call i8* @nish_arena_keep(i64 %145, i8* %146)
  call void @nish_print(i8* %147)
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
