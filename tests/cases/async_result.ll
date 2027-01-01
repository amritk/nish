%struct.nish_result.i32.str = type { i1, i32, i8* }
%frame.total = type { i32, i8*, i8*, { i1, i64, i8* }, %frame.total.rest }
%frame.total.rest = type { [0 x <2 x i64>], %struct.nish_result.i32.str*, %struct.nish_result.i32.str, %struct.nish_result.i32.str*, %struct.nish_result.i32.str }
%frame.nish_main = type { i32, i32, %frame.nish_main.rest }
%frame.nish_main.rest = type { [6 x <2 x i64>], %struct.nish_result.i32.str*, %struct.nish_result.i32.str, %struct.nish_result.i32.str*, %struct.nish_result.i32.str, i64 }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"empty\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ab\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"cde\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.trap()
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare extern_weak void @nish_panic_overflow(i32 noundef) #2
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #3
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #3

define internal { i1, i64, i8* } @parse(i8* noundef nonnull noalias readonly align 8 nocapture %s) #0 {
entry:
  %0 = bitcast i8* %s to i64*
  %1 = load i64, i64* %0, align 8
  %2 = trunc i64 %1 to i32
  %3 = icmp eq i32 %2, 0
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), 2
  ret { i1, i64, i8* } %4

if.end:
  %5 = bitcast i8* %s to i64*
  %6 = load i64, i64* %5, align 8
  %7 = trunc i64 %6 to i32
  %8 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %7, i32 10)
  %9 = extractvalue { i32, i1 } %8, 0
  %10 = extractvalue { i32, i1 } %8, 1
  br i1 %10, label %ovf.fail, label %ovf.ok

ovf.ok:
  %11 = zext i32 %9 to i64
  %12 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %11, 1
  ret { i1, i64, i8* } %12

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
  %nish_result.i32.str.obj = getelementptr inbounds %frame.total.rest, %frame.total.rest* %async.rest, i32 0, i32 2
  %y.addr = getelementptr inbounds %frame.total.rest, %frame.total.rest* %async.rest, i32 0, i32 3
  %nish_result.i32.str.obj.1 = getelementptr inbounds %frame.total.rest, %frame.total.rest* %async.rest, i32 0, i32 4
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished ]

entry:
  %0 = call { i1, i64, i8* } @parse(i8* %a)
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
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj, %struct.nish_result.i32.str** %x.addr, align 8
  %8 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %x.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = xor i1 %10, true
  %12 = call i1 @llvm.expect.i1(i1 %11, i1 false)
  br i1 %12, label %if.then, label %if.end

if.then:
  %13 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %x.addr, align 8
  %14 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %13, i32 0, i32 2
  %15 = load i8*, i8** %14, align 8
  %16 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %15, 2
  store { i1, i64, i8* } %16, { i1, i64, i8* }* %async.answer
  store i32 -1, i32* %async.state
  ret i1 true

if.end:
  %17 = call { i1, i64, i8* } @parse(i8* %b)
  %18 = extractvalue { i1, i64, i8* } %17, 0
  %19 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 %18, i1* %19, align 1
  %20 = extractvalue { i1, i64, i8* } %17, 1
  %21 = trunc i64 %20 to i32
  %22 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  store i32 %21, i32* %22, align 4
  %23 = extractvalue { i1, i64, i8* } %17, 2
  %24 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  store i8* %23, i8** %24, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, %struct.nish_result.i32.str** %y.addr, align 8
  %25 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %y.addr, align 8
  %26 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %25, i32 0, i32 0
  %27 = load i1, i1* %26, align 1
  %28 = xor i1 %27, true
  %29 = call i1 @llvm.expect.i1(i1 %28, i1 false)
  br i1 %29, label %if.then.1, label %if.end.1

if.then.1:
  %30 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %y.addr, align 8
  %31 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %30, i32 0, i32 2
  %32 = load i8*, i8** %31, align 8
  %33 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %32, 2
  store { i1, i64, i8* } %33, { i1, i64, i8* }* %async.answer
  store i32 -1, i32* %async.state
  ret i1 true

if.end.1:
  %34 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %x.addr, align 8
  %35 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %34, i32 0, i32 1
  %36 = load i32, i32* %35, align 4
  %37 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %y.addr, align 8
  %38 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %37, i32 0, i32 1
  %39 = load i32, i32* %38, align 4
  %40 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %36, i32 %39)
  %41 = extractvalue { i32, i1 } %40, 0
  %42 = extractvalue { i32, i1 } %40, 1
  br i1 %42, label %ovf.fail, label %ovf.ok

ovf.ok:
  %43 = zext i32 %41 to i64
  %44 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %43, 1
  store { i1, i64, i8* } %44, { i1, i64, i8* }* %async.answer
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
  %nish_result.i32.str.obj = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 2
  %bad.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 3
  %nish_result.i32.str.obj.1 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 4
  %async.spill.0 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 5
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished i32 1, label %await.poll i32 2, label %await.poll.1 ]

entry:
  %arena.mark = call i64 @nish_arena_mark()
  store i64 %arena.mark, i64* %async.spill.0
  %0 = bitcast i8* %async.kids to { i32, i8*, i8*, { i1, i64, i8* } }*
  %1 = getelementptr inbounds { i32, i8*, i8*, { i1, i64, i8* } }, { i32, i8*, i8*, { i1, i64, i8* } }* %0, i32 0, i32 0
  store i32 0, i32* %1
  %2 = getelementptr inbounds { i32, i8*, i8*, { i1, i64, i8* } }, { i32, i8*, i8*, { i1, i64, i8* } }* %0, i32 0, i32 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.1 to i8*), i8** %2
  %3 = getelementptr inbounds { i32, i8*, i8*, { i1, i64, i8* } }, { i32, i8*, i8*, { i1, i64, i8* } }* %0, i32 0, i32 2
  store i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*), i8** %3
  br label %await.poll

await.poll:
  %4 = call i1 @total.resume(i8* %async.kids)
  br i1 %4, label %await.ready, label %await.pending

await.pending:
  store i32 1, i32* %async.state
  br label %async.suspend

await.ready:
  %5 = bitcast i8* %async.kids to { i32, i8*, i8*, { i1, i64, i8* } }*
  %6 = getelementptr inbounds { i32, i8*, i8*, { i1, i64, i8* } }, { i32, i8*, i8*, { i1, i64, i8* } }* %5, i32 0, i32 3
  %7 = load { i1, i64, i8* }, { i1, i64, i8* }* %6
  %8 = extractvalue { i1, i64, i8* } %7, 0
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %8, i1* %9, align 1
  %10 = extractvalue { i1, i64, i8* } %7, 1
  %11 = trunc i64 %10 to i32
  %12 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %11, i32* %12, align 4
  %13 = extractvalue { i1, i64, i8* } %7, 2
  %14 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %13, i8** %14, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj, %struct.nish_result.i32.str** %good.addr, align 8
  %15 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %good.addr, align 8
  %16 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %15, i32 0, i32 0
  %17 = load i1, i1* %16, align 1
  %18 = call i1 @llvm.expect.i1(i1 %17, i1 true)
  br i1 %18, label %if.then, label %if.end

if.then:
  %19 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %good.addr, align 8
  %20 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %19, i32 0, i32 1
  %21 = load i32, i32* %20, align 4
  %22 = call i8* @nish_str_from_i32(i32 %21)
  call void @nish_print(i8* %22)
  br label %if.end

if.end:
  %23 = bitcast i8* %async.kids to { i32, i8*, i8*, { i1, i64, i8* } }*
  %24 = getelementptr inbounds { i32, i8*, i8*, { i1, i64, i8* } }, { i32, i8*, i8*, { i1, i64, i8* } }* %23, i32 0, i32 0
  store i32 0, i32* %24
  %25 = getelementptr inbounds { i32, i8*, i8*, { i1, i64, i8* } }, { i32, i8*, i8*, { i1, i64, i8* } }* %23, i32 0, i32 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.1 to i8*), i8** %25
  %26 = getelementptr inbounds { i32, i8*, i8*, { i1, i64, i8* } }, { i32, i8*, i8*, { i1, i64, i8* } }* %23, i32 0, i32 2
  store i8* bitcast ({ i64, [1 x i8] }* @.str.3 to i8*), i8** %26
  br label %await.poll.1

await.poll.1:
  %27 = call i1 @total.resume(i8* %async.kids)
  br i1 %27, label %await.ready.1, label %await.pending.1

await.pending.1:
  store i32 2, i32* %async.state
  br label %async.suspend

await.ready.1:
  %28 = bitcast i8* %async.kids to { i32, i8*, i8*, { i1, i64, i8* } }*
  %29 = getelementptr inbounds { i32, i8*, i8*, { i1, i64, i8* } }, { i32, i8*, i8*, { i1, i64, i8* } }* %28, i32 0, i32 3
  %30 = load { i1, i64, i8* }, { i1, i64, i8* }* %29
  %31 = extractvalue { i1, i64, i8* } %30, 0
  %32 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 %31, i1* %32, align 1
  %33 = extractvalue { i1, i64, i8* } %30, 1
  %34 = trunc i64 %33 to i32
  %35 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  store i32 %34, i32* %35, align 4
  %36 = extractvalue { i1, i64, i8* } %30, 2
  %37 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  store i8* %36, i8** %37, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, %struct.nish_result.i32.str** %bad.addr, align 8
  %38 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %bad.addr, align 8
  %39 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %38, i32 0, i32 0
  %40 = load i1, i1* %39, align 1
  %41 = xor i1 %40, true
  %42 = call i1 @llvm.expect.i1(i1 %41, i1 false)
  br i1 %42, label %if.then.1, label %if.end.1

if.then.1:
  %43 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %bad.addr, align 8
  %44 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %43, i32 0, i32 2
  %45 = load i8*, i8** %44, align 8
  call void @nish_print(i8* %45)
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
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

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
