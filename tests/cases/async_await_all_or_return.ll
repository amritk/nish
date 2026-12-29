%struct.nish_result.i32.str = type { i1, i32, i8* }
%frame.slow = type { i32, i32, %struct.nish_result.i32.str*, %frame.slow.rest }
%frame.slow.rest = type { [0 x <2 x i64>], i64 }
%frame.both = type { i32, i8*, %struct.nish_result.i32.str*, %frame.both.rest }
%frame.both.rest = type { [4 x <2 x i64>], [2 x i64], [2 x i64], i64, i64, %struct.nish_result.i32.str*, %struct.nish_result.i32.str* }
%frame.nish_main = type { i32, i32, %frame.nish_main.rest }
%frame.nish_main.rest = type { [10 x <2 x i64>], %struct.nish_result.i32.str*, %struct.nish_result.i32.str*, i64 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"1\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"not one\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"start \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ok \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"2\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.trap()
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare i8* @nish_region_enter(i64 noundef) #0
declare void @nish_region_leave(i64 noundef, i8*) #0
declare void @nish_region_adopt(i64 noundef) #0
declare noundef i64 @nish_region_lane(i8* noundef) #0
declare noundef i64 @nish_async_sleep(i32 noundef) #1
declare noundef i32 @nish_async_poll(i64 noundef) #1
declare void @nish_async_lane_enter(i8* nonnull) #1
declare void @nish_async_lane_leave(i8* nonnull) #1
declare void @nish_async_lane_cancel(i8* nonnull) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #5

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #6 {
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

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.str* @parse(i8* noundef nonnull noalias readonly align 8 nocapture %text) #0 {
entry:
  %0 = call zeroext i1 @nish_str_eq(i8* %text, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = call i8* @nish_alloc_struct(i64 16)
  %2 = bitcast i8* %1 to %struct.nish_result.i32.str*
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %2, i32 0, i32 0
  store i1 true, i1* %3, align 1
  %4 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %2, i32 0, i32 1
  store i32 1, i32* %4, align 4
  br label %cond.end

cond.false:
  %5 = call i8* @nish_alloc_struct(i64 16)
  %6 = bitcast i8* %5 to %struct.nish_result.i32.str*
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %6, i32 0, i32 0
  store i1 false, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %6, i32 0, i32 2
  store i8* bitcast ({ i64, [8 x i8] }* @.str.1 to i8*), i8** %8, align 8
  br label %cond.end

cond.end:
  %9 = phi %struct.nish_result.i32.str* [ %2, %cond.true ], [ %6, %cond.false ]
  ret %struct.nish_result.i32.str* %9
}

define internal i1 @slow.resume(i8* %async.raw) #1 {
async.entry:
  %async.frame = bitcast i8* %async.raw to %frame.slow*
  %async.state = getelementptr inbounds %frame.slow, %frame.slow* %async.frame, i32 0, i32 0
  %value.at = getelementptr inbounds %frame.slow, %frame.slow* %async.frame, i32 0, i32 1
  %value = load i32, i32* %value.at
  %async.answer = getelementptr inbounds %frame.slow, %frame.slow* %async.frame, i32 0, i32 2
  %async.rest = getelementptr inbounds %frame.slow, %frame.slow* %async.frame, i32 0, i32 3
  %async.kids = bitcast %frame.slow.rest* %async.rest to i8*
  %async.wait = getelementptr inbounds %frame.slow.rest, %frame.slow.rest* %async.rest, i32 0, i32 1
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished i32 1, label %wait.poll ]

entry:
  %0 = call i8* @nish_str_from_i32(i32 %value)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.2 to i8*), i8* %0)
  call void @nish_print(i8* %1)
  %2 = call i64 @nish_async_sleep(i32 1)
  store i64 %2, i64* %async.wait
  br label %wait.poll

wait.poll:
  %3 = load i64, i64* %async.wait
  %4 = call i32 @nish_async_poll(i64 %3)
  %5 = icmp slt i32 %4, 0
  br i1 %5, label %wait.pending, label %wait.ready

wait.pending:
  store i32 1, i32* %async.state
  br label %async.suspend

wait.ready:
  %6 = icmp ne i32 %4, 0
  %7 = call i8* @nish_alloc_struct(i64 16)
  %8 = bitcast i8* %7 to %struct.nish_result.i32.str*
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %8, i32 0, i32 0
  store i1 true, i1* %9, align 1
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %8, i32 0, i32 1
  store i32 %value, i32* %10, align 4
  store %struct.nish_result.i32.str* %8, %struct.nish_result.i32.str** %async.answer
  store i32 -1, i32* %async.state
  ret i1 true

async.bad:
  unreachable

async.finished:
  ret i1 true

async.suspend:
  ret i1 false
}

define internal i1 @both.resume(i8* %async.raw) #1 {
async.entry:
  %async.frame = bitcast i8* %async.raw to %frame.both*
  %async.state = getelementptr inbounds %frame.both, %frame.both* %async.frame, i32 0, i32 0
  %text.at = getelementptr inbounds %frame.both, %frame.both* %async.frame, i32 0, i32 1
  %text = load i8*, i8** %text.at
  %async.answer = getelementptr inbounds %frame.both, %frame.both* %async.frame, i32 0, i32 2
  %async.rest = getelementptr inbounds %frame.both, %frame.both* %async.frame, i32 0, i32 3
  %async.kids = bitcast %frame.both.rest* %async.rest to i8*
  %async.record = getelementptr inbounds %frame.both.rest, %frame.both.rest* %async.rest, i32 0, i32 1
  %async.record.1 = getelementptr inbounds %frame.both.rest, %frame.both.rest* %async.rest, i32 0, i32 2
  %async.lane = getelementptr inbounds %frame.both.rest, %frame.both.rest* %async.rest, i32 0, i32 3
  %async.lane.1 = getelementptr inbounds %frame.both.rest, %frame.both.rest* %async.rest, i32 0, i32 4
  %a.addr = getelementptr inbounds %frame.both.rest, %frame.both.rest* %async.rest, i32 0, i32 5
  %b.addr = getelementptr inbounds %frame.both.rest, %frame.both.rest* %async.rest, i32 0, i32 6
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished i32 1, label %await.poll ]

entry:
  store [2 x i64] zeroinitializer, [2 x i64]* %async.record, align 8
  store [2 x i64] zeroinitializer, [2 x i64]* %async.record.1, align 8
  %0 = call %struct.nish_result.i32.str* @parse(i8* %text)
  %1 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %0, i32 0, i32 0
  %2 = load i1, i1* %1, align 1
  br i1 %2, label %res.ok, label %res.propagate

res.propagate:
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %0, i32 0, i32 2
  %4 = load i8*, i8** %3, align 8
  %5 = call i8* @nish_alloc_struct(i64 16)
  %6 = bitcast i8* %5 to %struct.nish_result.i32.str*
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %6, i32 0, i32 0
  store i1 false, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %6, i32 0, i32 2
  store i8* %4, i8** %8, align 8
  store %struct.nish_result.i32.str* %6, %struct.nish_result.i32.str** %async.answer
  store i32 -1, i32* %async.state
  ret i1 true

res.ok:
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %0, i32 0, i32 1
  %10 = load i32, i32* %9, align 4
  %11 = bitcast i8* %async.kids to { i32, i32, %struct.nish_result.i32.str* }*
  %12 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %11, i32 0, i32 0
  store i32 0, i32* %12
  %13 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %11, i32 0, i32 1
  store i32 %10, i32* %13
  %14 = call i8* @nish_alloc_struct(i64 16)
  %15 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_enter(i8* %15)
  %16 = call i1 @slow.resume(i8* %async.kids)
  %17 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_leave(i8* %17)
  br i1 %16, label %lane.ran, label %lane.new

lane.new:
  %18 = call i64 @nish_region_lane(i8* %14)
  store i64 %18, i64* %async.lane
  br label %lane.started

lane.ran:
  store i64 0, i64* %async.lane
  %19 = bitcast i8* %async.kids to { i32, i32, %struct.nish_result.i32.str* }*
  %20 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %19, i32 0, i32 2
  %21 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %20
  %22 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %21, i32 0, i32 0
  %23 = load i1, i1* %22, align 1
  br i1 %23, label %lane.ok, label %lane.err

lane.err:
  %24 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_cancel(i8* %24)
  br label %lane.ok

lane.ok:
  br label %lane.started

lane.started:
  %25 = call i32 @apply$fn.11.both$arrow0(i8* %text)
  %26 = getelementptr inbounds i8, i8* %async.kids, i64 32
  %27 = bitcast i8* %26 to { i32, i32, %struct.nish_result.i32.str* }*
  %28 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %27, i32 0, i32 0
  store i32 0, i32* %28
  %29 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %27, i32 0, i32 1
  store i32 %25, i32* %29
  %30 = call i8* @nish_alloc_struct(i64 16)
  %31 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_enter(i8* %31)
  %32 = call i1 @slow.resume(i8* %26)
  %33 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_leave(i8* %33)
  br i1 %32, label %lane.ran.1, label %lane.new.1

lane.new.1:
  %34 = call i64 @nish_region_lane(i8* %30)
  store i64 %34, i64* %async.lane.1
  br label %lane.started.1

lane.ran.1:
  store i64 0, i64* %async.lane.1
  %35 = bitcast i8* %26 to { i32, i32, %struct.nish_result.i32.str* }*
  %36 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %35, i32 0, i32 2
  %37 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %36
  %38 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %37, i32 0, i32 0
  %39 = load i1, i1* %38, align 1
  br i1 %39, label %lane.ok.1, label %lane.err.1

lane.err.1:
  %40 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_cancel(i8* %40)
  br label %lane.ok.1

lane.ok.1:
  br label %lane.started.1

lane.started.1:
  br label %await.poll

await.poll:
  %41 = load i64, i64* %async.lane
  %42 = icmp eq i64 %41, 0
  br i1 %42, label %lane.next, label %lane.run

lane.run:
  %43 = call i8* @nish_region_enter(i64 %41)
  %44 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_enter(i8* %44)
  %45 = call i1 @slow.resume(i8* %async.kids)
  %46 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_leave(i8* %46)
  call void @nish_region_leave(i64 %41, i8* null)
  br i1 %45, label %lane.finish, label %lane.next

lane.finish:
  call void @nish_region_adopt(i64 %41)
  store i64 0, i64* %async.lane
  %47 = bitcast i8* %async.kids to { i32, i32, %struct.nish_result.i32.str* }*
  %48 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %47, i32 0, i32 2
  %49 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %48
  %50 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %49, i32 0, i32 0
  %51 = load i1, i1* %50, align 1
  br i1 %51, label %lane.ok.2, label %lane.err.2

lane.err.2:
  %52 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_cancel(i8* %52)
  br label %lane.ok.2

lane.ok.2:
  br label %lane.next

lane.next:
  %53 = getelementptr inbounds i8, i8* %async.kids, i64 32
  %54 = load i64, i64* %async.lane.1
  %55 = icmp eq i64 %54, 0
  br i1 %55, label %lane.next.1, label %lane.run.1

lane.run.1:
  %56 = call i8* @nish_region_enter(i64 %54)
  %57 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_enter(i8* %57)
  %58 = call i1 @slow.resume(i8* %53)
  %59 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_leave(i8* %59)
  call void @nish_region_leave(i64 %54, i8* null)
  br i1 %58, label %lane.finish.1, label %lane.next.1

lane.finish.1:
  call void @nish_region_adopt(i64 %54)
  store i64 0, i64* %async.lane.1
  %60 = bitcast i8* %53 to { i32, i32, %struct.nish_result.i32.str* }*
  %61 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %60, i32 0, i32 2
  %62 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %61
  %63 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %62, i32 0, i32 0
  %64 = load i1, i1* %63, align 1
  br i1 %64, label %lane.ok.3, label %lane.err.3

lane.err.3:
  %65 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_cancel(i8* %65)
  br label %lane.ok.3

lane.ok.3:
  br label %lane.next.1

lane.next.1:
  %66 = load i64, i64* %async.lane
  %67 = icmp eq i64 %66, 0
  %68 = load i64, i64* %async.lane.1
  %69 = icmp eq i64 %68, 0
  %70 = and i1 %67, %69
  br i1 %70, label %await.ready, label %await.pending

await.pending:
  store i32 1, i32* %async.state
  br label %async.suspend

await.ready:
  %71 = bitcast i8* %async.kids to { i32, i32, %struct.nish_result.i32.str* }*
  %72 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %71, i32 0, i32 2
  %73 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %72
  store %struct.nish_result.i32.str* %73, %struct.nish_result.i32.str** %a.addr, align 8
  %74 = getelementptr inbounds i8, i8* %async.kids, i64 32
  %75 = bitcast i8* %74 to { i32, i32, %struct.nish_result.i32.str* }*
  %76 = getelementptr inbounds { i32, i32, %struct.nish_result.i32.str* }, { i32, i32, %struct.nish_result.i32.str* }* %75, i32 0, i32 2
  %77 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %76
  store %struct.nish_result.i32.str* %77, %struct.nish_result.i32.str** %b.addr, align 8
  %78 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %a.addr, align 8
  %79 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %78, i32 0, i32 0
  %80 = load i1, i1* %79, align 1
  br i1 %80, label %res.ok.1, label %res.alt

res.ok.1:
  %81 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %78, i32 0, i32 1
  %82 = load i32, i32* %81, align 4
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %83 = phi i32 [ %82, %res.ok.1 ], [ 0, %res.alt ]
  %84 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %b.addr, align 8
  %85 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %84, i32 0, i32 0
  %86 = load i1, i1* %85, align 1
  br i1 %86, label %res.ok.2, label %res.alt.1

res.ok.2:
  %87 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %84, i32 0, i32 1
  %88 = load i32, i32* %87, align 4
  br label %res.end.1

res.alt.1:
  br label %res.end.1

res.end.1:
  %89 = phi i32 [ %88, %res.ok.2 ], [ 0, %res.alt.1 ]
  %90 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %83, i32 %89)
  %91 = extractvalue { i32, i1 } %90, 0
  %92 = extractvalue { i32, i1 } %90, 1
  br i1 %92, label %ovf.fail, label %ovf.ok

ovf.ok:
  %93 = call i8* @nish_alloc_struct(i64 16)
  %94 = bitcast i8* %93 to %struct.nish_result.i32.str*
  %95 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %94, i32 0, i32 0
  store i1 true, i1* %95, align 1
  %96 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %94, i32 0, i32 1
  store i32 %91, i32* %96, align 4
  store %struct.nish_result.i32.str* %94, %struct.nish_result.i32.str** %async.answer
  store i32 -1, i32* %async.state
  ret i1 true

async.bad:
  unreachable

async.finished:
  ret i1 true

async.suspend:
  ret i1 false

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef nonnull align 8 i8* @say(%struct.nish_result.i32.str* noundef nonnull align 8 dereferenceable(16) readonly nocapture %r) #1 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = call i1 @llvm.expect.i1(i1 %1, i1 true)
  br i1 %2, label %cond.true, label %cond.false

cond.true:
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %r, i32 0, i32 1
  %4 = load i32, i32* %3, align 4
  %5 = call i8* @nish_str_from_i32(i32 %4)
  %6 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*), i8* %5)
  br label %cond.end

cond.false:
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %r, i32 0, i32 2
  %8 = load i8*, i8** %7, align 8
  %9 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* %8)
  br label %cond.end

cond.end:
  %10 = phi i8* [ %6, %cond.true ], [ %9, %cond.false ]
  ret i8* %10
}

define i1 @nish_main.resume(i8* %async.raw) #1 {
async.entry:
  %async.frame = bitcast i8* %async.raw to %frame.nish_main*
  %async.state = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 0
  %async.answer = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 1
  %async.rest = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 2
  %async.kids = bitcast %frame.nish_main.rest* %async.rest to i8*
  %first.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 1
  %second.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 2
  %async.spill.0 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 3
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished i32 1, label %await.poll i32 2, label %await.poll.1 ]

entry:
  %arena.mark = call i64 @nish_arena_mark()
  store i64 %arena.mark, i64* %async.spill.0
  %0 = bitcast i8* %async.kids to { i32, i8*, %struct.nish_result.i32.str* }*
  %1 = getelementptr inbounds { i32, i8*, %struct.nish_result.i32.str* }, { i32, i8*, %struct.nish_result.i32.str* }* %0, i32 0, i32 0
  store i32 0, i32* %1
  %2 = getelementptr inbounds { i32, i8*, %struct.nish_result.i32.str* }, { i32, i8*, %struct.nish_result.i32.str* }* %0, i32 0, i32 1
  store i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i8** %2
  br label %await.poll

await.poll:
  %3 = call i1 @both.resume(i8* %async.kids)
  br i1 %3, label %await.ready, label %await.pending

await.pending:
  store i32 1, i32* %async.state
  br label %async.suspend

await.ready:
  %4 = bitcast i8* %async.kids to { i32, i8*, %struct.nish_result.i32.str* }*
  %5 = getelementptr inbounds { i32, i8*, %struct.nish_result.i32.str* }, { i32, i8*, %struct.nish_result.i32.str* }* %4, i32 0, i32 2
  %6 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %5
  store %struct.nish_result.i32.str* %6, %struct.nish_result.i32.str** %first.addr, align 8
  %7 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %first.addr, align 8
  %8 = call i64 @nish_arena_mark()
  %9 = call i8* @say(%struct.nish_result.i32.str* %7)
  %10 = call i8* @nish_arena_keep(i64 %8, i8* %9)
  call void @nish_print(i8* %10)
  %11 = bitcast i8* %async.kids to { i32, i8*, %struct.nish_result.i32.str* }*
  %12 = getelementptr inbounds { i32, i8*, %struct.nish_result.i32.str* }, { i32, i8*, %struct.nish_result.i32.str* }* %11, i32 0, i32 0
  store i32 0, i32* %12
  %13 = getelementptr inbounds { i32, i8*, %struct.nish_result.i32.str* }, { i32, i8*, %struct.nish_result.i32.str* }* %11, i32 0, i32 1
  store i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*), i8** %13
  br label %await.poll.1

await.poll.1:
  %14 = call i1 @both.resume(i8* %async.kids)
  br i1 %14, label %await.ready.1, label %await.pending.1

await.pending.1:
  store i32 2, i32* %async.state
  br label %async.suspend

await.ready.1:
  %15 = bitcast i8* %async.kids to { i32, i8*, %struct.nish_result.i32.str* }*
  %16 = getelementptr inbounds { i32, i8*, %struct.nish_result.i32.str* }, { i32, i8*, %struct.nish_result.i32.str* }* %15, i32 0, i32 2
  %17 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %16
  store %struct.nish_result.i32.str* %17, %struct.nish_result.i32.str** %second.addr, align 8
  %18 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %second.addr, align 8
  %19 = call i64 @nish_arena_mark()
  %20 = call i8* @say(%struct.nish_result.i32.str* %18)
  %21 = call i8* @nish_arena_keep(i64 %19, i8* %20)
  call void @nish_print(i8* %21)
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

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.str* @both$arrow0(i8* noundef nonnull noalias readonly align 8 %t) #1 {
entry:
  %0 = call %struct.nish_result.i32.str* @parse(i8* %t)
  %1 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %0, i32 0, i32 0
  %2 = load i1, i1* %1, align 1
  br i1 %2, label %res.ok, label %res.propagate

res.propagate:
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %0, i32 0, i32 2
  %4 = load i8*, i8** %3, align 8
  %5 = call i8* @nish_alloc_struct(i64 16)
  %6 = bitcast i8* %5 to %struct.nish_result.i32.str*
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %6, i32 0, i32 0
  store i1 false, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %6, i32 0, i32 2
  store i8* %4, i8** %8, align 8
  ret %struct.nish_result.i32.str* %6

res.ok:
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %0, i32 0, i32 1
  %10 = load i32, i32* %9, align 4
  %11 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %10, i32 1)
  %12 = extractvalue { i32, i1 } %11, 0
  %13 = extractvalue { i32, i1 } %11, 1
  br i1 %13, label %ovf.fail, label %ovf.ok

ovf.ok:
  %14 = call i8* @nish_alloc_struct(i64 16)
  %15 = bitcast i8* %14 to %struct.nish_result.i32.str*
  %16 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %15, i32 0, i32 0
  store i1 true, i1* %16, align 1
  %17 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %15, i32 0, i32 1
  store i32 %12, i32* %17, align 4
  ret %struct.nish_result.i32.str* %15

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @apply$fn.11.both$arrow0(i8* noundef nonnull noalias readonly align 8 %text) #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_result.i32.str* @both$arrow0(i8* %text)
  %1 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %0, i32 0, i32 0
  %2 = load i1, i1* %1, align 1
  br i1 %2, label %res.ok, label %res.alt

res.ok:
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %0, i32 0, i32 1
  %4 = load i32, i32* %3, align 4
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %5 = phi i32 [ %4, %res.ok ], [ -1, %res.alt ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %5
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

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
