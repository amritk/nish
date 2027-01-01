%struct.nish_result.i32.str = type { i1, i32, i8* }
%frame.fails = type { i32, i32, { i1, i64, i8* }, %frame.fails.rest }
%frame.fails.rest = type { [0 x <2 x i64>], i64 }
%frame.waits = type { i32, i32, { i1, i64, i8* }, %frame.waits.rest }
%frame.waits.rest = type { [0 x <2 x i64>], i1, i64, %struct.nish_result.i32.str, %struct.nish_result.i32.str }
%frame.nish_main = type { i32, i32, %frame.nish_main.rest }
%frame.nish_main.rest = type { [10 x <2 x i64>], [2 x i64], [2 x i64], i64, i64, %struct.nish_result.i32.str, %struct.nish_result.i32.str*, %struct.nish_result.i32.str, %struct.nish_result.i32.str*, [2 x i64], [2 x i64], i64, i64, %struct.nish_result.i32.str, %struct.nish_result.i32.str*, %struct.nish_result.i32.str, %struct.nish_result.i32.str*, i64 }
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
  %5 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* bitcast ({ i64, [8 x i8] }* @.str.0 to i8*), 2
  store { i1, i64, i8* } %5, { i1, i64, i8* }* %async.answer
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
  %nish_result.i32.str.obj = getelementptr inbounds %frame.waits.rest, %frame.waits.rest* %async.rest, i32 0, i32 3
  %nish_result.i32.str.obj.1 = getelementptr inbounds %frame.waits.rest, %frame.waits.rest* %async.rest, i32 0, i32 4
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
  %6 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 true, i1* %6, align 1
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %ms, i32* %7, align 4
  br label %cond.end

cond.false:
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 false, i1* %8, align 1
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  store i8* bitcast ({ i64, [10 x i8] }* @.str.1 to i8*), i8** %9, align 8
  br label %cond.end

cond.end:
  %10 = phi %struct.nish_result.i32.str* [ %nish_result.i32.str.obj, %cond.true ], [ %nish_result.i32.str.obj.1, %cond.false ]
  %11 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %10, i32 0, i32 0
  %12 = load i1, i1* %11, align 1
  %13 = insertvalue { i1, i64, i8* } undef, i1 %12, 0
  %14 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %10, i32 0, i32 2
  %15 = load i8*, i8** %14, align 8
  %16 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %10, i32 0, i32 1
  %17 = load i32, i32* %16, align 4
  %18 = zext i32 %17 to i64
  %19 = insertvalue { i1, i64, i8* } %13, i64 %18, 1
  %20 = insertvalue { i1, i64, i8* } %19, i8* %15, 2
  store { i1, i64, i8* } %20, { i1, i64, i8* }* %async.answer
  store i32 -1, i32* %async.state
  ret i1 true

async.bad:
  unreachable

async.finished:
  ret i1 true

async.suspend:
  ret i1 false
}

define internal noundef nonnull align 8 i8* @say({ i1, i64, i8* } %r) #0 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %0 = extractvalue { i1, i64, i8* } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i64, i8* } %r, 1
  %3 = trunc i64 %2 to i32
  %4 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %3, i32* %4, align 4
  %5 = extractvalue { i1, i64, i8* } %r, 2
  %6 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %5, i8** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = call i1 @llvm.expect.i1(i1 %8, i1 true)
  br i1 %9, label %cond.true, label %cond.false

cond.true:
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  %11 = load i32, i32* %10, align 4
  %12 = call i8* @nish_str_from_i32(i32 %11)
  %13 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*), i8* %12)
  br label %cond.end

cond.false:
  %14 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  %15 = load i8*, i8** %14, align 8
  %16 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* %15)
  br label %cond.end

cond.end:
  %17 = phi i8* [ %13, %cond.true ], [ %16, %cond.false ]
  ret i8* %17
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
  %nish_result.i32.str.obj = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 5
  %a.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 6
  %nish_result.i32.str.obj.1 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 7
  %b.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 8
  %async.record.2 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 9
  %async.record.3 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 10
  %async.lane.2 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 11
  %async.lane.3 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 12
  %nish_result.i32.str.obj.2 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 13
  %c.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 14
  %nish_result.i32.str.obj.3 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 15
  %d.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 16
  %async.spill.0 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 17
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished i32 1, label %await.poll i32 2, label %await.poll.1 ]

entry:
  %arena.mark = call i64 @nish_arena_mark()
  store i64 %arena.mark, i64* %async.spill.0
  store [2 x i64] zeroinitializer, [2 x i64]* %async.record, align 8
  store [2 x i64] zeroinitializer, [2 x i64]* %async.record.1, align 8
  %0 = bitcast i8* %async.kids to { i32, i32, { i1, i64, i8* } }*
  %1 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %0, i32 0, i32 0
  store i32 0, i32* %1
  %2 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %0, i32 0, i32 1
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
  %8 = bitcast i8* %async.kids to { i32, i32, { i1, i64, i8* } }*
  %9 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %8, i32 0, i32 2
  %10 = load { i1, i64, i8* }, { i1, i64, i8* }* %9
  %11 = extractvalue { i1, i64, i8* } %10, 0
  br i1 %11, label %lane.ok, label %lane.err

lane.err:
  %12 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_cancel(i8* %12)
  br label %lane.ok

lane.ok:
  br label %lane.started

lane.started:
  %13 = getelementptr inbounds i8, i8* %async.kids, i64 80
  %14 = bitcast i8* %13 to { i32, i32, { i1, i64, i8* } }*
  %15 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %14, i32 0, i32 0
  store i32 0, i32* %15
  %16 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %14, i32 0, i32 1
  store i32 1, i32* %16
  %17 = call i8* @nish_alloc_struct(i64 16)
  %18 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_enter(i8* %18)
  %19 = call i1 @fails.resume(i8* %13)
  %20 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_leave(i8* %20)
  br i1 %19, label %lane.ran.1, label %lane.new.1

lane.new.1:
  %21 = call i64 @nish_region_lane(i8* %17)
  store i64 %21, i64* %async.lane.1
  br label %lane.started.1

lane.ran.1:
  store i64 0, i64* %async.lane.1
  %22 = bitcast i8* %13 to { i32, i32, { i1, i64, i8* } }*
  %23 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %22, i32 0, i32 2
  %24 = load { i1, i64, i8* }, { i1, i64, i8* }* %23
  %25 = extractvalue { i1, i64, i8* } %24, 0
  br i1 %25, label %lane.ok.1, label %lane.err.1

lane.err.1:
  %26 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_cancel(i8* %26)
  br label %lane.ok.1

lane.ok.1:
  br label %lane.started.1

lane.started.1:
  br label %await.poll

await.poll:
  %27 = load i64, i64* %async.lane
  %28 = icmp eq i64 %27, 0
  br i1 %28, label %lane.next, label %lane.run

lane.run:
  %29 = call i8* @nish_region_enter(i64 %27)
  %30 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_enter(i8* %30)
  %31 = call i1 @waits.resume(i8* %async.kids)
  %32 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_leave(i8* %32)
  call void @nish_region_leave(i64 %27, i8* null)
  br i1 %31, label %lane.finish, label %lane.next

lane.finish:
  call void @nish_region_adopt(i64 %27)
  store i64 0, i64* %async.lane
  %33 = bitcast i8* %async.kids to { i32, i32, { i1, i64, i8* } }*
  %34 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %33, i32 0, i32 2
  %35 = load { i1, i64, i8* }, { i1, i64, i8* }* %34
  %36 = extractvalue { i1, i64, i8* } %35, 0
  br i1 %36, label %lane.ok.2, label %lane.err.2

lane.err.2:
  %37 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_cancel(i8* %37)
  br label %lane.ok.2

lane.ok.2:
  br label %lane.next

lane.next:
  %38 = getelementptr inbounds i8, i8* %async.kids, i64 80
  %39 = load i64, i64* %async.lane.1
  %40 = icmp eq i64 %39, 0
  br i1 %40, label %lane.next.1, label %lane.run.1

lane.run.1:
  %41 = call i8* @nish_region_enter(i64 %39)
  %42 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_enter(i8* %42)
  %43 = call i1 @fails.resume(i8* %38)
  %44 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_leave(i8* %44)
  call void @nish_region_leave(i64 %39, i8* null)
  br i1 %43, label %lane.finish.1, label %lane.next.1

lane.finish.1:
  call void @nish_region_adopt(i64 %39)
  store i64 0, i64* %async.lane.1
  %45 = bitcast i8* %38 to { i32, i32, { i1, i64, i8* } }*
  %46 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %45, i32 0, i32 2
  %47 = load { i1, i64, i8* }, { i1, i64, i8* }* %46
  %48 = extractvalue { i1, i64, i8* } %47, 0
  br i1 %48, label %lane.ok.3, label %lane.err.3

lane.err.3:
  %49 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_cancel(i8* %49)
  br label %lane.ok.3

lane.ok.3:
  br label %lane.next.1

lane.next.1:
  %50 = load i64, i64* %async.lane
  %51 = icmp eq i64 %50, 0
  %52 = load i64, i64* %async.lane.1
  %53 = icmp eq i64 %52, 0
  %54 = and i1 %51, %53
  br i1 %54, label %await.ready, label %await.pending

await.pending:
  store i32 1, i32* %async.state
  br label %async.suspend

await.ready:
  %55 = bitcast i8* %async.kids to { i32, i32, { i1, i64, i8* } }*
  %56 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %55, i32 0, i32 2
  %57 = load { i1, i64, i8* }, { i1, i64, i8* }* %56
  %58 = extractvalue { i1, i64, i8* } %57, 0
  %59 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %58, i1* %59, align 1
  %60 = extractvalue { i1, i64, i8* } %57, 1
  %61 = trunc i64 %60 to i32
  %62 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %61, i32* %62, align 4
  %63 = extractvalue { i1, i64, i8* } %57, 2
  %64 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %63, i8** %64, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj, %struct.nish_result.i32.str** %a.addr, align 8
  %65 = getelementptr inbounds i8, i8* %async.kids, i64 80
  %66 = bitcast i8* %65 to { i32, i32, { i1, i64, i8* } }*
  %67 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %66, i32 0, i32 2
  %68 = load { i1, i64, i8* }, { i1, i64, i8* }* %67
  %69 = extractvalue { i1, i64, i8* } %68, 0
  %70 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 %69, i1* %70, align 1
  %71 = extractvalue { i1, i64, i8* } %68, 1
  %72 = trunc i64 %71 to i32
  %73 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  store i32 %72, i32* %73, align 4
  %74 = extractvalue { i1, i64, i8* } %68, 2
  %75 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  store i8* %74, i8** %75, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, %struct.nish_result.i32.str** %b.addr, align 8
  %76 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %a.addr, align 8
  %77 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %76, i32 0, i32 0
  %78 = load i1, i1* %77, align 1
  %79 = insertvalue { i1, i64, i8* } undef, i1 %78, 0
  %80 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %76, i32 0, i32 2
  %81 = load i8*, i8** %80, align 8
  %82 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %76, i32 0, i32 1
  %83 = load i32, i32* %82, align 4
  %84 = zext i32 %83 to i64
  %85 = insertvalue { i1, i64, i8* } %79, i64 %84, 1
  %86 = insertvalue { i1, i64, i8* } %85, i8* %81, 2
  %87 = call i64 @nish_arena_mark()
  %88 = call i8* @say({ i1, i64, i8* } %86)
  %89 = call i8* @nish_arena_keep(i64 %87, i8* %88)
  call void @nish_print(i8* %89)
  %90 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %b.addr, align 8
  %91 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %90, i32 0, i32 0
  %92 = load i1, i1* %91, align 1
  %93 = insertvalue { i1, i64, i8* } undef, i1 %92, 0
  %94 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %90, i32 0, i32 2
  %95 = load i8*, i8** %94, align 8
  %96 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %90, i32 0, i32 1
  %97 = load i32, i32* %96, align 4
  %98 = zext i32 %97 to i64
  %99 = insertvalue { i1, i64, i8* } %93, i64 %98, 1
  %100 = insertvalue { i1, i64, i8* } %99, i8* %95, 2
  %101 = call i64 @nish_arena_mark()
  %102 = call i8* @say({ i1, i64, i8* } %100)
  %103 = call i8* @nish_arena_keep(i64 %101, i8* %102)
  call void @nish_print(i8* %103)
  store [2 x i64] zeroinitializer, [2 x i64]* %async.record.2, align 8
  store [2 x i64] zeroinitializer, [2 x i64]* %async.record.3, align 8
  %104 = bitcast i8* %async.kids to { i32, i32, { i1, i64, i8* } }*
  %105 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %104, i32 0, i32 0
  store i32 0, i32* %105
  %106 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %104, i32 0, i32 1
  store i32 2, i32* %106
  %107 = call i8* @nish_alloc_struct(i64 16)
  %108 = bitcast [2 x i64]* %async.record.2 to i8*
  call void @nish_async_lane_enter(i8* %108)
  %109 = call i1 @waits.resume(i8* %async.kids)
  %110 = bitcast [2 x i64]* %async.record.2 to i8*
  call void @nish_async_lane_leave(i8* %110)
  br i1 %109, label %lane.ran.2, label %lane.new.2

lane.new.2:
  %111 = call i64 @nish_region_lane(i8* %107)
  store i64 %111, i64* %async.lane.2
  br label %lane.started.2

lane.ran.2:
  store i64 0, i64* %async.lane.2
  %112 = bitcast i8* %async.kids to { i32, i32, { i1, i64, i8* } }*
  %113 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %112, i32 0, i32 2
  %114 = load { i1, i64, i8* }, { i1, i64, i8* }* %113
  %115 = extractvalue { i1, i64, i8* } %114, 0
  br i1 %115, label %lane.ok.4, label %lane.err.4

lane.err.4:
  %116 = bitcast [2 x i64]* %async.record.3 to i8*
  call void @nish_async_lane_cancel(i8* %116)
  br label %lane.ok.4

lane.ok.4:
  br label %lane.started.2

lane.started.2:
  %117 = getelementptr inbounds i8, i8* %async.kids, i64 80
  %118 = bitcast i8* %117 to { i32, i32, { i1, i64, i8* } }*
  %119 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %118, i32 0, i32 0
  store i32 0, i32* %119
  %120 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %118, i32 0, i32 1
  store i32 1, i32* %120
  %121 = call i8* @nish_alloc_struct(i64 16)
  %122 = bitcast [2 x i64]* %async.record.3 to i8*
  call void @nish_async_lane_enter(i8* %122)
  %123 = call i1 @waits.resume(i8* %117)
  %124 = bitcast [2 x i64]* %async.record.3 to i8*
  call void @nish_async_lane_leave(i8* %124)
  br i1 %123, label %lane.ran.3, label %lane.new.3

lane.new.3:
  %125 = call i64 @nish_region_lane(i8* %121)
  store i64 %125, i64* %async.lane.3
  br label %lane.started.3

lane.ran.3:
  store i64 0, i64* %async.lane.3
  %126 = bitcast i8* %117 to { i32, i32, { i1, i64, i8* } }*
  %127 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %126, i32 0, i32 2
  %128 = load { i1, i64, i8* }, { i1, i64, i8* }* %127
  %129 = extractvalue { i1, i64, i8* } %128, 0
  br i1 %129, label %lane.ok.5, label %lane.err.5

lane.err.5:
  %130 = bitcast [2 x i64]* %async.record.2 to i8*
  call void @nish_async_lane_cancel(i8* %130)
  br label %lane.ok.5

lane.ok.5:
  br label %lane.started.3

lane.started.3:
  br label %await.poll.1

await.poll.1:
  %131 = load i64, i64* %async.lane.2
  %132 = icmp eq i64 %131, 0
  br i1 %132, label %lane.next.2, label %lane.run.2

lane.run.2:
  %133 = call i8* @nish_region_enter(i64 %131)
  %134 = bitcast [2 x i64]* %async.record.2 to i8*
  call void @nish_async_lane_enter(i8* %134)
  %135 = call i1 @waits.resume(i8* %async.kids)
  %136 = bitcast [2 x i64]* %async.record.2 to i8*
  call void @nish_async_lane_leave(i8* %136)
  call void @nish_region_leave(i64 %131, i8* null)
  br i1 %135, label %lane.finish.2, label %lane.next.2

lane.finish.2:
  call void @nish_region_adopt(i64 %131)
  store i64 0, i64* %async.lane.2
  %137 = bitcast i8* %async.kids to { i32, i32, { i1, i64, i8* } }*
  %138 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %137, i32 0, i32 2
  %139 = load { i1, i64, i8* }, { i1, i64, i8* }* %138
  %140 = extractvalue { i1, i64, i8* } %139, 0
  br i1 %140, label %lane.ok.6, label %lane.err.6

lane.err.6:
  %141 = bitcast [2 x i64]* %async.record.3 to i8*
  call void @nish_async_lane_cancel(i8* %141)
  br label %lane.ok.6

lane.ok.6:
  br label %lane.next.2

lane.next.2:
  %142 = getelementptr inbounds i8, i8* %async.kids, i64 80
  %143 = load i64, i64* %async.lane.3
  %144 = icmp eq i64 %143, 0
  br i1 %144, label %lane.next.3, label %lane.run.3

lane.run.3:
  %145 = call i8* @nish_region_enter(i64 %143)
  %146 = bitcast [2 x i64]* %async.record.3 to i8*
  call void @nish_async_lane_enter(i8* %146)
  %147 = call i1 @waits.resume(i8* %142)
  %148 = bitcast [2 x i64]* %async.record.3 to i8*
  call void @nish_async_lane_leave(i8* %148)
  call void @nish_region_leave(i64 %143, i8* null)
  br i1 %147, label %lane.finish.3, label %lane.next.3

lane.finish.3:
  call void @nish_region_adopt(i64 %143)
  store i64 0, i64* %async.lane.3
  %149 = bitcast i8* %142 to { i32, i32, { i1, i64, i8* } }*
  %150 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %149, i32 0, i32 2
  %151 = load { i1, i64, i8* }, { i1, i64, i8* }* %150
  %152 = extractvalue { i1, i64, i8* } %151, 0
  br i1 %152, label %lane.ok.7, label %lane.err.7

lane.err.7:
  %153 = bitcast [2 x i64]* %async.record.2 to i8*
  call void @nish_async_lane_cancel(i8* %153)
  br label %lane.ok.7

lane.ok.7:
  br label %lane.next.3

lane.next.3:
  %154 = load i64, i64* %async.lane.2
  %155 = icmp eq i64 %154, 0
  %156 = load i64, i64* %async.lane.3
  %157 = icmp eq i64 %156, 0
  %158 = and i1 %155, %157
  br i1 %158, label %await.ready.1, label %await.pending.1

await.pending.1:
  store i32 2, i32* %async.state
  br label %async.suspend

await.ready.1:
  %159 = bitcast i8* %async.kids to { i32, i32, { i1, i64, i8* } }*
  %160 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %159, i32 0, i32 2
  %161 = load { i1, i64, i8* }, { i1, i64, i8* }* %160
  %162 = extractvalue { i1, i64, i8* } %161, 0
  %163 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 0
  store i1 %162, i1* %163, align 1
  %164 = extractvalue { i1, i64, i8* } %161, 1
  %165 = trunc i64 %164 to i32
  %166 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 1
  store i32 %165, i32* %166, align 4
  %167 = extractvalue { i1, i64, i8* } %161, 2
  %168 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 2
  store i8* %167, i8** %168, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, %struct.nish_result.i32.str** %c.addr, align 8
  %169 = getelementptr inbounds i8, i8* %async.kids, i64 80
  %170 = bitcast i8* %169 to { i32, i32, { i1, i64, i8* } }*
  %171 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %170, i32 0, i32 2
  %172 = load { i1, i64, i8* }, { i1, i64, i8* }* %171
  %173 = extractvalue { i1, i64, i8* } %172, 0
  %174 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.3, i32 0, i32 0
  store i1 %173, i1* %174, align 1
  %175 = extractvalue { i1, i64, i8* } %172, 1
  %176 = trunc i64 %175 to i32
  %177 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.3, i32 0, i32 1
  store i32 %176, i32* %177, align 4
  %178 = extractvalue { i1, i64, i8* } %172, 2
  %179 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.3, i32 0, i32 2
  store i8* %178, i8** %179, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj.3, %struct.nish_result.i32.str** %d.addr, align 8
  %180 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %c.addr, align 8
  %181 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %180, i32 0, i32 0
  %182 = load i1, i1* %181, align 1
  %183 = insertvalue { i1, i64, i8* } undef, i1 %182, 0
  %184 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %180, i32 0, i32 2
  %185 = load i8*, i8** %184, align 8
  %186 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %180, i32 0, i32 1
  %187 = load i32, i32* %186, align 4
  %188 = zext i32 %187 to i64
  %189 = insertvalue { i1, i64, i8* } %183, i64 %188, 1
  %190 = insertvalue { i1, i64, i8* } %189, i8* %185, 2
  %191 = call i64 @nish_arena_mark()
  %192 = call i8* @say({ i1, i64, i8* } %190)
  %193 = call i8* @nish_arena_keep(i64 %191, i8* %192)
  call void @nish_print(i8* %193)
  %194 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %d.addr, align 8
  %195 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %194, i32 0, i32 0
  %196 = load i1, i1* %195, align 1
  %197 = insertvalue { i1, i64, i8* } undef, i1 %196, 0
  %198 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %194, i32 0, i32 2
  %199 = load i8*, i8** %198, align 8
  %200 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %194, i32 0, i32 1
  %201 = load i32, i32* %200, align 4
  %202 = zext i32 %201 to i64
  %203 = insertvalue { i1, i64, i8* } %197, i64 %202, 1
  %204 = insertvalue { i1, i64, i8* } %203, i8* %199, 2
  %205 = call i64 @nish_arena_mark()
  %206 = call i8* @say({ i1, i64, i8* } %204)
  %207 = call i8* @nish_arena_keep(i64 %205, i8* %206)
  call void @nish_print(i8* %207)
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
