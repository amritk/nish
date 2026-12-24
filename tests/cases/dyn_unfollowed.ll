%struct.Shape = type {}
%struct.A = type {}
%struct.B = type {}
%struct.C = type {}
%struct.nish_result.dyn.$Shape.str = type { i1, { i32, %struct.Shape* }, i8* }
%frame.go = type { i32, i32, i32, %frame.go.rest }
%frame.go.rest = type { [0 x <2 x i64>], { i32, %struct.Shape* }, { i32, %struct.Shape* } }
%frame.nish_main = type { i32, i32, %frame.nish_main.rest }
%frame.nish_main.rest = type { [3 x <2 x i64>], i32, i64 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"big\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.trap()
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1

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

define internal noundef i32 @A.id(%struct.A* noundef nonnull readonly align 8 nocapture %this, i32 noundef %k) #0 {
entry:
  %0 = add nsw i32 100, %k
  ret i32 %0
}

define internal noundef i32 @B.id(%struct.B* noundef nonnull readonly align 8 nocapture %this, i32 noundef %k) #0 {
entry:
  %0 = add nsw i32 200, %k
  ret i32 %0
}

define internal noundef i32 @C.id(%struct.C* noundef nonnull readonly align 8 nocapture %this, i32 noundef %k) #0 {
entry:
  %0 = add nsw i32 300, %k
  ret i32 %0
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.dyn.$Shape.str* @held(i32 noundef %n, { i32, %struct.Shape* } noundef %d) #1 {
entry:
  %0 = icmp sgt i32 %n, 5
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = call i8* @nish_alloc_struct(i64 24)
  %2 = bitcast i8* %1 to %struct.nish_result.dyn.$Shape.str*
  %3 = getelementptr inbounds %struct.nish_result.dyn.$Shape.str, %struct.nish_result.dyn.$Shape.str* %2, i32 0, i32 0
  store i1 false, i1* %3, align 1
  %4 = getelementptr inbounds %struct.nish_result.dyn.$Shape.str, %struct.nish_result.dyn.$Shape.str* %2, i32 0, i32 2
  store i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*), i8** %4, align 8
  ret %struct.nish_result.dyn.$Shape.str* %2

if.end:
  %5 = call i8* @nish_alloc_struct(i64 24)
  %6 = bitcast i8* %5 to %struct.nish_result.dyn.$Shape.str*
  %7 = getelementptr inbounds %struct.nish_result.dyn.$Shape.str, %struct.nish_result.dyn.$Shape.str* %6, i32 0, i32 0
  store i1 true, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.dyn.$Shape.str, %struct.nish_result.dyn.$Shape.str* %6, i32 0, i32 1
  store { i32, %struct.Shape* } %d, { i32, %struct.Shape* }* %8, align 8
  ret %struct.nish_result.dyn.$Shape.str* %6
}

define internal noundef { i32, %struct.Shape* } @later({ i32, %struct.Shape* } noundef %d) #0 {
entry:
  ret { i32, %struct.Shape* } %d
}

define internal i1 @go.resume(i8* %async.raw) #2 {
async.entry:
  %async.frame = bitcast i8* %async.raw to %frame.go*
  %async.state = getelementptr inbounds %frame.go, %frame.go* %async.frame, i32 0, i32 0
  %n.at = getelementptr inbounds %frame.go, %frame.go* %async.frame, i32 0, i32 1
  %n = load i32, i32* %n.at
  %async.answer = getelementptr inbounds %frame.go, %frame.go* %async.frame, i32 0, i32 2
  %async.rest = getelementptr inbounds %frame.go, %frame.go* %async.frame, i32 0, i32 3
  %async.kids = bitcast %frame.go.rest* %async.rest to i8*
  %s.addr = getelementptr inbounds %frame.go.rest, %frame.go.rest* %async.rest, i32 0, i32 1
  %t.addr = getelementptr inbounds %frame.go.rest, %frame.go.rest* %async.rest, i32 0, i32 2
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished ]

entry:
  %0 = call i8* @nish_alloc_struct(i64 0)
  %1 = bitcast i8* %0 to %struct.A*
  %2 = bitcast %struct.A* %1 to %struct.Shape*
  %3 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %4 = insertvalue { i32, %struct.Shape* } %3, %struct.Shape* %2, 1
  store { i32, %struct.Shape* } %4, { i32, %struct.Shape* }* %s.addr, align 8
  %5 = call i8* @nish_alloc_struct(i64 0)
  %6 = bitcast i8* %5 to %struct.C*
  %7 = bitcast %struct.C* %6 to %struct.Shape*
  %8 = insertvalue { i32, %struct.Shape* } undef, i32 2, 0
  %9 = insertvalue { i32, %struct.Shape* } %8, %struct.Shape* %7, 1
  %10 = call { i32, %struct.Shape* } @later({ i32, %struct.Shape* } %9)
  store { i32, %struct.Shape* } %10, { i32, %struct.Shape* }* %t.addr, align 8
  %11 = icmp sgt i32 %n, 1
  br i1 %11, label %if.then, label %if.end

if.then:
  %12 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %t.addr, align 8
  store { i32, %struct.Shape* } %12, { i32, %struct.Shape* }* %s.addr, align 8
  br label %if.end

if.end:
  %13 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %s.addr, align 8
  %14 = call i32 @$dyn.0.Shape.id.0({ i32, %struct.Shape* } %13, i32 2)
  store i32 %14, i32* %async.answer
  store i32 -1, i32* %async.state
  ret i1 true

async.bad:
  unreachable

async.finished:
  ret i1 true

async.suspend:
  ret i1 false
}

define internal noundef i32 @unwrap(i32 noundef %n) #1 {
entry:
  %s.addr = alloca { i32, %struct.Shape* }, align 8
  %r.addr = alloca %struct.nish_result.dyn.$Shape.str*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 0)
  %1 = bitcast i8* %0 to %struct.A*
  %2 = bitcast %struct.A* %1 to %struct.Shape*
  %3 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %4 = insertvalue { i32, %struct.Shape* } %3, %struct.Shape* %2, 1
  store { i32, %struct.Shape* } %4, { i32, %struct.Shape* }* %s.addr, align 8
  %5 = call i8* @nish_alloc_struct(i64 0)
  %6 = bitcast i8* %5 to %struct.B*
  %7 = bitcast %struct.B* %6 to %struct.Shape*
  %8 = insertvalue { i32, %struct.Shape* } undef, i32 3, 0
  %9 = insertvalue { i32, %struct.Shape* } %8, %struct.Shape* %7, 1
  %10 = call %struct.nish_result.dyn.$Shape.str* @held(i32 %n, { i32, %struct.Shape* } %9)
  store %struct.nish_result.dyn.$Shape.str* %10, %struct.nish_result.dyn.$Shape.str** %r.addr, align 8
  %11 = load %struct.nish_result.dyn.$Shape.str*, %struct.nish_result.dyn.$Shape.str** %r.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.dyn.$Shape.str, %struct.nish_result.dyn.$Shape.str* %11, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  %14 = call i1 @llvm.expect.i1(i1 %13, i1 true)
  br i1 %14, label %if.then, label %if.end

if.then:
  %15 = load %struct.nish_result.dyn.$Shape.str*, %struct.nish_result.dyn.$Shape.str** %r.addr, align 8
  %16 = getelementptr inbounds %struct.nish_result.dyn.$Shape.str, %struct.nish_result.dyn.$Shape.str* %15, i32 0, i32 1
  %17 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %16, align 8
  store { i32, %struct.Shape* } %17, { i32, %struct.Shape* }* %s.addr, align 8
  br label %if.end

if.end:
  %18 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %s.addr, align 8
  %19 = call i32 @$dyn.0.Shape.id.0({ i32, %struct.Shape* } %18, i32 1)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %19
}

define i1 @nish_main.resume(i8* %async.raw) #2 {
async.entry:
  %async.frame = bitcast i8* %async.raw to %frame.nish_main*
  %async.state = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 0
  %async.answer = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 1
  %async.rest = getelementptr inbounds %frame.nish_main, %frame.nish_main* %async.frame, i32 0, i32 2
  %async.kids = bitcast %frame.nish_main.rest* %async.rest to i8*
  %g.addr = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 1
  %async.spill.0 = getelementptr inbounds %frame.nish_main.rest, %frame.nish_main.rest* %async.rest, i32 0, i32 2
  %async.at = load i32, i32* %async.state
  switch i32 %async.at, label %async.bad [ i32 0, label %entry i32 -1, label %async.finished i32 1, label %await.poll ]

entry:
  %arena.mark = call i64 @nish_arena_mark()
  store i64 %arena.mark, i64* %async.spill.0
  %0 = bitcast i8* %async.kids to { i32, i32, i32 }*
  %1 = getelementptr inbounds { i32, i32, i32 }, { i32, i32, i32 }* %0, i32 0, i32 0
  store i32 0, i32* %1
  %2 = getelementptr inbounds { i32, i32, i32 }, { i32, i32, i32 }* %0, i32 0, i32 1
  store i32 2, i32* %2
  br label %await.poll

await.poll:
  %3 = call i1 @go.resume(i8* %async.kids)
  br i1 %3, label %await.ready, label %await.pending

await.pending:
  store i32 1, i32* %async.state
  br label %async.suspend

await.ready:
  %4 = bitcast i8* %async.kids to { i32, i32, i32 }*
  %5 = getelementptr inbounds { i32, i32, i32 }, { i32, i32, i32 }* %4, i32 0, i32 2
  %6 = load i32, i32* %5
  store i32 %6, i32* %g.addr, align 4
  %7 = call i32 @unwrap(i32 1)
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* %8, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %10 = call i32 @unwrap(i32 9)
  %11 = call i8* @nish_str_from_i32(i32 %10)
  %12 = call i8* @nish_str_concat(i8* %9, i8* %11)
  %13 = call i8* @nish_str_concat(i8* %12, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %14 = load i32, i32* %g.addr, align 4
  %15 = call i8* @nish_str_from_i32(i32 %14)
  %16 = call i8* @nish_str_concat(i8* %13, i8* %15)
  call void @nish_print(i8* %16)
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

define internal noundef i32 @$dyn.0.Shape.id.0({ i32, %struct.Shape* } noundef %this, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %this, 0
  switch i32 %0, label %sw.default [
    i32 1, label %sw.case
    i32 2, label %sw.case.1
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Shape* } %this, 1
  %2 = bitcast %struct.Shape* %1 to %struct.A*
  %3 = call i32 @A.id(%struct.A* %2, i32 %$a0)
  ret i32 %3

sw.case.1:
  %4 = extractvalue { i32, %struct.Shape* } %this, 1
  %5 = bitcast %struct.Shape* %4 to %struct.C*
  %6 = call i32 @C.id(%struct.C* %5, i32 %$a0)
  ret i32 %6

sw.default:
  %7 = extractvalue { i32, %struct.Shape* } %this, 1
  %8 = bitcast %struct.Shape* %7 to %struct.B*
  %9 = call i32 @B.id(%struct.B* %8, i32 %$a0)
  ret i32 %9
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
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
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
