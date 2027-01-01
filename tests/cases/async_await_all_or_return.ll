%struct.nish_result.i32.str = type { i1, i32, i8* }
%frame.slow = type { i32, i32, { i1, i64, i8* }, %frame.slow.rest }
%frame.slow.rest = type { [0 x <2 x i64>], i64, i64 }
%frame.both = type { i32, i8*, { i1, i64, i8* }, %frame.both.rest }
%frame.both.rest = type { [6 x <2 x i64>], [2 x i64], [2 x i64], %struct.nish_result.i32.str, i64, i64, %struct.nish_result.i32.str, %struct.nish_result.i32.str*, %struct.nish_result.i32.str, %struct.nish_result.i32.str* }
%frame.nish_main = type { i32, i32, %frame.nish_main.rest }
%frame.nish_main.rest = type { [16 x <2 x i64>], %struct.nish_result.i32.str*, %struct.nish_result.i32.str, %struct.nish_result.i32.str*, %struct.nish_result.i32.str, i64 }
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

define internal { i1, i64, i8* } @parse(i8* noundef nonnull noalias readonly align 8 nocapture %text) #0 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.1 = alloca %struct.nish_result.i32.str, align 8
  %0 = call zeroext i1 @nish_str_eq(i8* %text, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 true, i1* %1, align 1
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 1, i32* %2, align 4
  br label %cond.end

cond.false:
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 false, i1* %3, align 1
  %4 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  store i8* bitcast ({ i64, [8 x i8] }* @.str.1 to i8*), i8** %4, align 8
  br label %cond.end

cond.end:
  %5 = phi %struct.nish_result.i32.str* [ %nish_result.i32.str.obj, %cond.true ], [ %nish_result.i32.str.obj.1, %cond.false ]
  %6 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %5, i32 0, i32 0
  %7 = load i1, i1* %6, align 1
  %8 = insertvalue { i1, i64, i8* } undef, i1 %7, 0
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %5, i32 0, i32 2
  %10 = load i8*, i8** %9, align 8
  %11 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %5, i32 0, i32 1
  %12 = load i32, i32* %11, align 4
  %13 = zext i32 %12 to i64
  %14 = insertvalue { i1, i64, i8* } %8, i64 %13, 1
  %15 = insertvalue { i1, i64, i8* } %14, i8* %10, 2
  ret { i1, i64, i8* } %15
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
  %async.spill.0 = getelementptr inbounds %frame.slow.rest, %frame.slow.rest* %async.rest, i32 0, i32 2
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished i32 1, label %wait.poll ]

entry:
  %arena.mark = call i64 @nish_arena_mark()
  store i64 %arena.mark, i64* %async.spill.0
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
  %7 = zext i32 %value to i64
  %8 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %7, 1
  %async.reload.0 = load i64, i64* %async.spill.0
  call void @nish_arena_release(i64 %async.reload.0)
  store { i1, i64, i8* } %8, { i1, i64, i8* }* %async.answer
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
  %nish_result.i32.str.obj = getelementptr inbounds %frame.both.rest, %frame.both.rest* %async.rest, i32 0, i32 3
  %async.lane = getelementptr inbounds %frame.both.rest, %frame.both.rest* %async.rest, i32 0, i32 4
  %async.lane.1 = getelementptr inbounds %frame.both.rest, %frame.both.rest* %async.rest, i32 0, i32 5
  %nish_result.i32.str.obj.1 = getelementptr inbounds %frame.both.rest, %frame.both.rest* %async.rest, i32 0, i32 6
  %a.addr = getelementptr inbounds %frame.both.rest, %frame.both.rest* %async.rest, i32 0, i32 7
  %nish_result.i32.str.obj.2 = getelementptr inbounds %frame.both.rest, %frame.both.rest* %async.rest, i32 0, i32 8
  %b.addr = getelementptr inbounds %frame.both.rest, %frame.both.rest* %async.rest, i32 0, i32 9
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished i32 1, label %await.poll ]

entry:
  store [2 x i64] zeroinitializer, [2 x i64]* %async.record, align 8
  store [2 x i64] zeroinitializer, [2 x i64]* %async.record.1, align 8
  %0 = call { i1, i64, i8* } @parse(i8* %text)
  %1 = extractvalue { i1, i64, i8* } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i64, i8* } %0, 1
  %4 = trunc i64 %3 to i32
  %5 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %4, i32* %5, align 4
  %6 = extractvalue { i1, i64, i8* } %0, 2
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %6, i8** %7, align 8
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  br i1 %9, label %res.ok, label %res.propagate

res.propagate:
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  %11 = load i8*, i8** %10, align 8
  %12 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %11, 2
  store { i1, i64, i8* } %12, { i1, i64, i8* }* %async.answer
  store i32 -1, i32* %async.state
  ret i1 true

res.ok:
  %13 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  %14 = load i32, i32* %13, align 4
  %15 = bitcast i8* %async.kids to { i32, i32, { i1, i64, i8* } }*
  %16 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %15, i32 0, i32 0
  store i32 0, i32* %16
  %17 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %15, i32 0, i32 1
  store i32 %14, i32* %17
  %18 = call i8* @nish_alloc_struct(i64 16)
  %19 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_enter(i8* %19)
  %20 = call i1 @slow.resume(i8* %async.kids)
  %21 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_leave(i8* %21)
  br i1 %20, label %lane.ran, label %lane.new

lane.new:
  %22 = call i64 @nish_region_lane(i8* %18)
  store i64 %22, i64* %async.lane
  br label %lane.started

lane.ran:
  store i64 0, i64* %async.lane
  %23 = bitcast i8* %async.kids to { i32, i32, { i1, i64, i8* } }*
  %24 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %23, i32 0, i32 2
  %25 = load { i1, i64, i8* }, { i1, i64, i8* }* %24
  %26 = extractvalue { i1, i64, i8* } %25, 0
  br i1 %26, label %lane.ok, label %lane.err

lane.err:
  %27 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_cancel(i8* %27)
  br label %lane.ok

lane.ok:
  br label %lane.started

lane.started:
  %28 = call i32 @apply$fn.11.both$arrow0(i8* %text)
  %29 = getelementptr inbounds i8, i8* %async.kids, i64 48
  %30 = bitcast i8* %29 to { i32, i32, { i1, i64, i8* } }*
  %31 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %30, i32 0, i32 0
  store i32 0, i32* %31
  %32 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %30, i32 0, i32 1
  store i32 %28, i32* %32
  %33 = call i8* @nish_alloc_struct(i64 16)
  %34 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_enter(i8* %34)
  %35 = call i1 @slow.resume(i8* %29)
  %36 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_leave(i8* %36)
  br i1 %35, label %lane.ran.1, label %lane.new.1

lane.new.1:
  %37 = call i64 @nish_region_lane(i8* %33)
  store i64 %37, i64* %async.lane.1
  br label %lane.started.1

lane.ran.1:
  store i64 0, i64* %async.lane.1
  %38 = bitcast i8* %29 to { i32, i32, { i1, i64, i8* } }*
  %39 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %38, i32 0, i32 2
  %40 = load { i1, i64, i8* }, { i1, i64, i8* }* %39
  %41 = extractvalue { i1, i64, i8* } %40, 0
  br i1 %41, label %lane.ok.1, label %lane.err.1

lane.err.1:
  %42 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_cancel(i8* %42)
  br label %lane.ok.1

lane.ok.1:
  br label %lane.started.1

lane.started.1:
  br label %await.poll

await.poll:
  %43 = load i64, i64* %async.lane
  %44 = icmp eq i64 %43, 0
  br i1 %44, label %lane.next, label %lane.run

lane.run:
  %45 = call i8* @nish_region_enter(i64 %43)
  %46 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_enter(i8* %46)
  %47 = call i1 @slow.resume(i8* %async.kids)
  %48 = bitcast [2 x i64]* %async.record to i8*
  call void @nish_async_lane_leave(i8* %48)
  call void @nish_region_leave(i64 %43, i8* null)
  br i1 %47, label %lane.finish, label %lane.next

lane.finish:
  call void @nish_region_adopt(i64 %43)
  store i64 0, i64* %async.lane
  %49 = bitcast i8* %async.kids to { i32, i32, { i1, i64, i8* } }*
  %50 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %49, i32 0, i32 2
  %51 = load { i1, i64, i8* }, { i1, i64, i8* }* %50
  %52 = extractvalue { i1, i64, i8* } %51, 0
  br i1 %52, label %lane.ok.2, label %lane.err.2

lane.err.2:
  %53 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_cancel(i8* %53)
  br label %lane.ok.2

lane.ok.2:
  br label %lane.next

lane.next:
  %54 = getelementptr inbounds i8, i8* %async.kids, i64 48
  %55 = load i64, i64* %async.lane.1
  %56 = icmp eq i64 %55, 0
  br i1 %56, label %lane.next.1, label %lane.run.1

lane.run.1:
  %57 = call i8* @nish_region_enter(i64 %55)
  %58 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_enter(i8* %58)
  %59 = call i1 @slow.resume(i8* %54)
  %60 = bitcast [2 x i64]* %async.record.1 to i8*
  call void @nish_async_lane_leave(i8* %60)
  call void @nish_region_leave(i64 %55, i8* null)
  br i1 %59, label %lane.finish.1, label %lane.next.1

lane.finish.1:
  call void @nish_region_adopt(i64 %55)
  store i64 0, i64* %async.lane.1
  %61 = bitcast i8* %54 to { i32, i32, { i1, i64, i8* } }*
  %62 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %61, i32 0, i32 2
  %63 = load { i1, i64, i8* }, { i1, i64, i8* }* %62
  %64 = extractvalue { i1, i64, i8* } %63, 0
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
  %71 = bitcast i8* %async.kids to { i32, i32, { i1, i64, i8* } }*
  %72 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %71, i32 0, i32 2
  %73 = load { i1, i64, i8* }, { i1, i64, i8* }* %72
  %74 = extractvalue { i1, i64, i8* } %73, 0
  %75 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 %74, i1* %75, align 1
  %76 = extractvalue { i1, i64, i8* } %73, 1
  %77 = trunc i64 %76 to i32
  %78 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  store i32 %77, i32* %78, align 4
  %79 = extractvalue { i1, i64, i8* } %73, 2
  %80 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  store i8* %79, i8** %80, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, %struct.nish_result.i32.str** %a.addr, align 8
  %81 = getelementptr inbounds i8, i8* %async.kids, i64 48
  %82 = bitcast i8* %81 to { i32, i32, { i1, i64, i8* } }*
  %83 = getelementptr inbounds { i32, i32, { i1, i64, i8* } }, { i32, i32, { i1, i64, i8* } }* %82, i32 0, i32 2
  %84 = load { i1, i64, i8* }, { i1, i64, i8* }* %83
  %85 = extractvalue { i1, i64, i8* } %84, 0
  %86 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 0
  store i1 %85, i1* %86, align 1
  %87 = extractvalue { i1, i64, i8* } %84, 1
  %88 = trunc i64 %87 to i32
  %89 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 1
  store i32 %88, i32* %89, align 4
  %90 = extractvalue { i1, i64, i8* } %84, 2
  %91 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 2
  store i8* %90, i8** %91, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, %struct.nish_result.i32.str** %b.addr, align 8
  %92 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %a.addr, align 8
  %93 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %92, i32 0, i32 0
  %94 = load i1, i1* %93, align 1
  br i1 %94, label %res.ok.1, label %res.alt

res.ok.1:
  %95 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %92, i32 0, i32 1
  %96 = load i32, i32* %95, align 4
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %97 = phi i32 [ %96, %res.ok.1 ], [ 0, %res.alt ]
  %98 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %b.addr, align 8
  %99 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %98, i32 0, i32 0
  %100 = load i1, i1* %99, align 1
  br i1 %100, label %res.ok.2, label %res.alt.1

res.ok.2:
  %101 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %98, i32 0, i32 1
  %102 = load i32, i32* %101, align 4
  br label %res.end.1

res.alt.1:
  br label %res.end.1

res.end.1:
  %103 = phi i32 [ %102, %res.ok.2 ], [ 0, %res.alt.1 ]
  %104 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %97, i32 %103)
  %105 = extractvalue { i32, i1 } %104, 0
  %106 = extractvalue { i32, i1 } %104, 1
  br i1 %106, label %ovf.fail, label %ovf.ok

ovf.ok:
  %107 = zext i32 %105 to i64
  %108 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %107, 1
  store { i1, i64, i8* } %108, { i1, i64, i8* }* %async.answer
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

define internal noundef nonnull align 8 i8* @say({ i1, i64, i8* } %r) #1 {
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
  %13 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*), i8* %12)
  br label %cond.end

cond.false:
  %14 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  %15 = load i8*, i8** %14, align 8
  %16 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* %15)
  br label %cond.end

cond.end:
  %17 = phi i8* [ %13, %cond.true ], [ %16, %cond.false ]
  ret i8* %17
}

define i1 @nish_main.resume(i8* %async.raw) #1 {
async.entry:
  %async.frame = bitcast i8* %async.raw to %frame.nish_main*
  %async.state = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 0
  %async.answer = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 1
  %async.rest = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 2
  %async.kids = bitcast %frame.nish_main.rest* %async.rest to i8*
  %first.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 1
  %nish_result.i32.str.obj = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 2
  %second.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 3
  %nish_result.i32.str.obj.1 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 4
  %async.spill.0 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 5
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished i32 1, label %await.poll i32 2, label %await.poll.1 ]

entry:
  %arena.mark = call i64 @nish_arena_mark()
  store i64 %arena.mark, i64* %async.spill.0
  %0 = bitcast i8* %async.kids to { i32, i8*, { i1, i64, i8* } }*
  %1 = getelementptr inbounds { i32, i8*, { i1, i64, i8* } }, { i32, i8*, { i1, i64, i8* } }* %0, i32 0, i32 0
  store i32 0, i32* %1
  %2 = getelementptr inbounds { i32, i8*, { i1, i64, i8* } }, { i32, i8*, { i1, i64, i8* } }* %0, i32 0, i32 1
  store i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i8** %2
  br label %await.poll

await.poll:
  %3 = call i1 @both.resume(i8* %async.kids)
  br i1 %3, label %await.ready, label %await.pending

await.pending:
  store i32 1, i32* %async.state
  br label %async.suspend

await.ready:
  %4 = bitcast i8* %async.kids to { i32, i8*, { i1, i64, i8* } }*
  %5 = getelementptr inbounds { i32, i8*, { i1, i64, i8* } }, { i32, i8*, { i1, i64, i8* } }* %4, i32 0, i32 2
  %6 = load { i1, i64, i8* }, { i1, i64, i8* }* %5
  %7 = extractvalue { i1, i64, i8* } %6, 0
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %7, i1* %8, align 1
  %9 = extractvalue { i1, i64, i8* } %6, 1
  %10 = trunc i64 %9 to i32
  %11 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %10, i32* %11, align 4
  %12 = extractvalue { i1, i64, i8* } %6, 2
  %13 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %12, i8** %13, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj, %struct.nish_result.i32.str** %first.addr, align 8
  %14 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %first.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %14, i32 0, i32 0
  %16 = load i1, i1* %15, align 1
  %17 = insertvalue { i1, i64, i8* } undef, i1 %16, 0
  %18 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %14, i32 0, i32 2
  %19 = load i8*, i8** %18, align 8
  %20 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %14, i32 0, i32 1
  %21 = load i32, i32* %20, align 4
  %22 = zext i32 %21 to i64
  %23 = insertvalue { i1, i64, i8* } %17, i64 %22, 1
  %24 = insertvalue { i1, i64, i8* } %23, i8* %19, 2
  %25 = call i64 @nish_arena_mark()
  %26 = call i8* @say({ i1, i64, i8* } %24)
  %27 = call i8* @nish_arena_keep(i64 %25, i8* %26)
  call void @nish_print(i8* %27)
  %28 = bitcast i8* %async.kids to { i32, i8*, { i1, i64, i8* } }*
  %29 = getelementptr inbounds { i32, i8*, { i1, i64, i8* } }, { i32, i8*, { i1, i64, i8* } }* %28, i32 0, i32 0
  store i32 0, i32* %29
  %30 = getelementptr inbounds { i32, i8*, { i1, i64, i8* } }, { i32, i8*, { i1, i64, i8* } }* %28, i32 0, i32 1
  store i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*), i8** %30
  br label %await.poll.1

await.poll.1:
  %31 = call i1 @both.resume(i8* %async.kids)
  br i1 %31, label %await.ready.1, label %await.pending.1

await.pending.1:
  store i32 2, i32* %async.state
  br label %async.suspend

await.ready.1:
  %32 = bitcast i8* %async.kids to { i32, i8*, { i1, i64, i8* } }*
  %33 = getelementptr inbounds { i32, i8*, { i1, i64, i8* } }, { i32, i8*, { i1, i64, i8* } }* %32, i32 0, i32 2
  %34 = load { i1, i64, i8* }, { i1, i64, i8* }* %33
  %35 = extractvalue { i1, i64, i8* } %34, 0
  %36 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 %35, i1* %36, align 1
  %37 = extractvalue { i1, i64, i8* } %34, 1
  %38 = trunc i64 %37 to i32
  %39 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  store i32 %38, i32* %39, align 4
  %40 = extractvalue { i1, i64, i8* } %34, 2
  %41 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  store i8* %40, i8** %41, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, %struct.nish_result.i32.str** %second.addr, align 8
  %42 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %second.addr, align 8
  %43 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %42, i32 0, i32 0
  %44 = load i1, i1* %43, align 1
  %45 = insertvalue { i1, i64, i8* } undef, i1 %44, 0
  %46 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %42, i32 0, i32 2
  %47 = load i8*, i8** %46, align 8
  %48 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %42, i32 0, i32 1
  %49 = load i32, i32* %48, align 4
  %50 = zext i32 %49 to i64
  %51 = insertvalue { i1, i64, i8* } %45, i64 %50, 1
  %52 = insertvalue { i1, i64, i8* } %51, i8* %47, 2
  %53 = call i64 @nish_arena_mark()
  %54 = call i8* @say({ i1, i64, i8* } %52)
  %55 = call i8* @nish_arena_keep(i64 %53, i8* %54)
  call void @nish_print(i8* %55)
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

define internal { i1, i64, i8* } @both$arrow0(i8* noundef nonnull noalias readonly align 8 %t) #1 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %0 = call { i1, i64, i8* } @parse(i8* %t)
  %1 = extractvalue { i1, i64, i8* } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i64, i8* } %0, 1
  %4 = trunc i64 %3 to i32
  %5 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %4, i32* %5, align 4
  %6 = extractvalue { i1, i64, i8* } %0, 2
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %6, i8** %7, align 8
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  br i1 %9, label %res.ok, label %res.propagate

res.propagate:
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  %11 = load i8*, i8** %10, align 8
  %12 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %11, 2
  ret { i1, i64, i8* } %12

res.ok:
  %13 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  %14 = load i32, i32* %13, align 4
  %15 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %14, i32 1)
  %16 = extractvalue { i32, i1 } %15, 0
  %17 = extractvalue { i32, i1 } %15, 1
  br i1 %17, label %ovf.fail, label %ovf.ok

ovf.ok:
  %18 = zext i32 %16 to i64
  %19 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %18, 1
  ret { i1, i64, i8* } %19

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @apply$fn.11.both$arrow0(i8* noundef nonnull noalias readonly align 8 %text) #1 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call { i1, i64, i8* } @both$arrow0(i8* %text)
  %1 = extractvalue { i1, i64, i8* } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i64, i8* } %0, 1
  %4 = trunc i64 %3 to i32
  %5 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %4, i32* %5, align 4
  %6 = extractvalue { i1, i64, i8* } %0, 2
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %6, i8** %7, align 8
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  br i1 %9, label %res.ok, label %res.alt

res.ok:
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  %11 = load i32, i32* %10, align 4
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %12 = phi i32 [ %11, %res.ok ], [ -1, %res.alt ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %12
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
