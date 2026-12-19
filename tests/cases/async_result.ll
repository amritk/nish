%struct.nish_result.i32.str = type { i1, i32, i8* }
%frame.total = type { i32, i8*, i8*, %struct.nish_result.i32.str*, %frame.total.rest }
%frame.total.rest = type { [0 x <2 x i64>], %struct.nish_result.i32.str*, %struct.nish_result.i32.str* }
%frame.nish_main = type { i32, i32, %frame.nish_main.rest }
%frame.nish_main.rest = type { [3 x <2 x i64>], %struct.nish_result.i32.str*, %struct.nish_result.i32.str*, i64 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"empty\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ab\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"cde\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.trap()
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #4

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #5 {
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

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.str* @parse(i8* noundef nonnull noalias readonly align 8 nocapture %s) #0 {
entry:
  %0 = bitcast i8* %s to i64*
  %1 = load i64, i64* %0, align 8
  %2 = trunc i64 %1 to i32
  %3 = icmp eq i32 %2, 0
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = call i8* @nish_alloc_struct(i64 16)
  %5 = bitcast i8* %4 to %struct.nish_result.i32.str*
  %6 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %5, i32 0, i32 0
  store i1 false, i1* %6, align 1
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %5, i32 0, i32 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i8** %7, align 8
  ret %struct.nish_result.i32.str* %5

if.end:
  %8 = bitcast i8* %s to i64*
  %9 = load i64, i64* %8, align 8
  %10 = trunc i64 %9 to i32
  %11 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %10, i32 10)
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
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define internal i1 @total.resume(i8* %async.raw) #0 {
async.entry:
  %async.frame = bitcast i8* %async.raw to %frame.total*
  %async.state = getelementptr inbounds %frame.total, %frame.total* %async.frame, i32 0, i32 0
  %a.at = getelementptr inbounds %frame.total, %frame.total* %async.frame, i32 0, i32 1
  %a = load i8*, i8** %a.at
  %b.at = getelementptr inbounds %frame.total, %frame.total* %async.frame, i32 0, i32 2
  %b = load i8*, i8** %b.at
  %async.answer = getelementptr inbounds %frame.total, %frame.total* %async.frame, i32 0, i32 3
  %async.rest = getelementptr inbounds %frame.total, %frame.total* %async.frame, i32 0, i32 4
  %async.kids = bitcast %frame.total.rest* %async.rest to i8*
  %x.addr = getelementptr inbounds %frame.total.rest, %frame.total.rest* %async.rest, i32 0, i32 1
  %y.addr = getelementptr inbounds %frame.total.rest, %frame.total.rest* %async.rest, i32 0, i32 2
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished ]

entry:
  %0 = call %struct.nish_result.i32.str* @parse(i8* %a)
  store %struct.nish_result.i32.str* %0, %struct.nish_result.i32.str** %x.addr, align 8
  %1 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %x.addr, align 8
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %1, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  %4 = xor i1 %3, true
  %5 = call i1 @llvm.expect.i1(i1 %4, i1 false)
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %x.addr, align 8
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %6, i32 0, i32 2
  %8 = load i8*, i8** %7, align 8
  %9 = call i8* @nish_alloc_struct(i64 16)
  %10 = bitcast i8* %9 to %struct.nish_result.i32.str*
  %11 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %10, i32 0, i32 0
  store i1 false, i1* %11, align 1
  %12 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %10, i32 0, i32 2
  store i8* %8, i8** %12, align 8
  store %struct.nish_result.i32.str* %10, %struct.nish_result.i32.str** %async.answer
  store i32 -1, i32* %async.state
  ret i1 true

if.end:
  %13 = call %struct.nish_result.i32.str* @parse(i8* %b)
  store %struct.nish_result.i32.str* %13, %struct.nish_result.i32.str** %y.addr, align 8
  %14 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %y.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %14, i32 0, i32 0
  %16 = load i1, i1* %15, align 1
  %17 = xor i1 %16, true
  %18 = call i1 @llvm.expect.i1(i1 %17, i1 false)
  br i1 %18, label %if.then.1, label %if.end.1

if.then.1:
  %19 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %y.addr, align 8
  %20 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %19, i32 0, i32 2
  %21 = load i8*, i8** %20, align 8
  %22 = call i8* @nish_alloc_struct(i64 16)
  %23 = bitcast i8* %22 to %struct.nish_result.i32.str*
  %24 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %23, i32 0, i32 0
  store i1 false, i1* %24, align 1
  %25 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %23, i32 0, i32 2
  store i8* %21, i8** %25, align 8
  store %struct.nish_result.i32.str* %23, %struct.nish_result.i32.str** %async.answer
  store i32 -1, i32* %async.state
  ret i1 true

if.end.1:
  %26 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %x.addr, align 8
  %27 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %26, i32 0, i32 1
  %28 = load i32, i32* %27, align 4
  %29 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %y.addr, align 8
  %30 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %29, i32 0, i32 1
  %31 = load i32, i32* %30, align 4
  %32 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %28, i32 %31)
  %33 = extractvalue { i32, i1 } %32, 0
  %34 = extractvalue { i32, i1 } %32, 1
  br i1 %34, label %ovf.fail, label %ovf.ok

ovf.ok:
  %35 = call i8* @nish_alloc_struct(i64 16)
  %36 = bitcast i8* %35 to %struct.nish_result.i32.str*
  %37 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %36, i32 0, i32 0
  store i1 true, i1* %37, align 1
  %38 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %36, i32 0, i32 1
  store i32 %33, i32* %38, align 4
  store %struct.nish_result.i32.str* %36, %struct.nish_result.i32.str** %async.answer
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

define i1 @nish_main.resume(i8* %async.raw) #0 {
async.entry:
  %async.frame = bitcast i8* %async.raw to %frame.nish_main*
  %async.state = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 0
  %async.answer = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 1
  %async.rest = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 2
  %async.kids = bitcast %frame.nish_main.rest* %async.rest to i8*
  %good.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 1
  %bad.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 2
  %async.spill.0 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 3
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished i32 1, label %await.poll i32 2, label %await.poll.1 ]

entry:
  %arena.mark = call i64 @nish_arena_mark()
  store i64 %arena.mark, i64* %async.spill.0
  %0 = bitcast i8* %async.kids to { i32, i8*, i8*, %struct.nish_result.i32.str* }*
  %1 = getelementptr inbounds { i32, i8*, i8*, %struct.nish_result.i32.str* }, { i32, i8*, i8*, %struct.nish_result.i32.str* }* %0, i32 0, i32 0
  store i32 0, i32* %1
  %2 = getelementptr inbounds { i32, i8*, i8*, %struct.nish_result.i32.str* }, { i32, i8*, i8*, %struct.nish_result.i32.str* }* %0, i32 0, i32 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.1 to i8*), i8** %2
  %3 = getelementptr inbounds { i32, i8*, i8*, %struct.nish_result.i32.str* }, { i32, i8*, i8*, %struct.nish_result.i32.str* }* %0, i32 0, i32 2
  store i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*), i8** %3
  br label %await.poll

await.poll:
  %4 = call i1 @total.resume(i8* %async.kids)
  br i1 %4, label %await.ready, label %await.pending

await.pending:
  store i32 1, i32* %async.state
  br label %async.suspend

await.ready:
  %5 = bitcast i8* %async.kids to { i32, i8*, i8*, %struct.nish_result.i32.str* }*
  %6 = getelementptr inbounds { i32, i8*, i8*, %struct.nish_result.i32.str* }, { i32, i8*, i8*, %struct.nish_result.i32.str* }* %5, i32 0, i32 3
  %7 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %6
  store %struct.nish_result.i32.str* %7, %struct.nish_result.i32.str** %good.addr, align 8
  %8 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %good.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = call i1 @llvm.expect.i1(i1 %10, i1 true)
  br i1 %11, label %if.then, label %if.end

if.then:
  %12 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %good.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %12, i32 0, i32 1
  %14 = load i32, i32* %13, align 4
  %15 = call i8* @nish_str_from_i32(i32 %14)
  call void @nish_print(i8* %15)
  br label %if.end

if.end:
  %16 = bitcast i8* %async.kids to { i32, i8*, i8*, %struct.nish_result.i32.str* }*
  %17 = getelementptr inbounds { i32, i8*, i8*, %struct.nish_result.i32.str* }, { i32, i8*, i8*, %struct.nish_result.i32.str* }* %16, i32 0, i32 0
  store i32 0, i32* %17
  %18 = getelementptr inbounds { i32, i8*, i8*, %struct.nish_result.i32.str* }, { i32, i8*, i8*, %struct.nish_result.i32.str* }* %16, i32 0, i32 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.1 to i8*), i8** %18
  %19 = getelementptr inbounds { i32, i8*, i8*, %struct.nish_result.i32.str* }, { i32, i8*, i8*, %struct.nish_result.i32.str* }* %16, i32 0, i32 2
  store i8* bitcast ({ i64, [1 x i8] }* @.str.3 to i8*), i8** %19
  br label %await.poll.1

await.poll.1:
  %20 = call i1 @total.resume(i8* %async.kids)
  br i1 %20, label %await.ready.1, label %await.pending.1

await.pending.1:
  store i32 2, i32* %async.state
  br label %async.suspend

await.ready.1:
  %21 = bitcast i8* %async.kids to { i32, i8*, i8*, %struct.nish_result.i32.str* }*
  %22 = getelementptr inbounds { i32, i8*, i8*, %struct.nish_result.i32.str* }, { i32, i8*, i8*, %struct.nish_result.i32.str* }* %21, i32 0, i32 3
  %23 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %22
  store %struct.nish_result.i32.str* %23, %struct.nish_result.i32.str** %bad.addr, align 8
  %24 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %bad.addr, align 8
  %25 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %24, i32 0, i32 0
  %26 = load i1, i1* %25, align 1
  %27 = xor i1 %26, true
  %28 = call i1 @llvm.expect.i1(i1 %27, i1 false)
  br i1 %28, label %if.then.1, label %if.end.1

if.then.1:
  %29 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %bad.addr, align 8
  %30 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %29, i32 0, i32 2
  %31 = load i8*, i8** %30, align 8
  call void @nish_print(i8* %31)
  br label %if.end.1

if.end.1:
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
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
