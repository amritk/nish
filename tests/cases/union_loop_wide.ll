%struct.V0 = type { i32 }
%struct.V1 = type { i32 }
%struct.V2 = type { i32 }
%struct.V3 = type { i32 }
%struct.V4 = type { i32 }
%struct.V5 = type { i32 }
%struct.V6 = type { i32 }
%struct.V7 = type { i32 }
%struct.V8 = type { i32 }
%struct.V9 = type { i32 }
%struct.V10 = type { i32 }
%struct.V11 = type { i32 }
%struct.V12 = type { i32 }
%struct.V13 = type { i32 }
%struct.V14 = type { i32 }
%struct.V15 = type { i32 }
%struct.V16 = type { i32 }
%struct.V17 = type { i32 }
%struct.V18 = type { i32 }
%struct.V19 = type { i32 }
%struct.V20 = type { i32 }
%struct.V21 = type { i32 }
%struct.V22 = type { i32 }
%struct.V23 = type { i32 }
%struct.V24 = type { i32 }
%struct.V25 = type { i32 }
%struct.V26 = type { i32 }
%struct.V27 = type { i32 }
%struct.V28 = type { i32 }
%struct.V29 = type { i32 }
%struct.V30 = type { i32 }
%struct.V31 = type { i32 }
%struct.V32 = type { i32 }
%struct.V33 = type { i32 }
%union.tagged = type { i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4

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

define internal noundef %union.tagged* @make(i32 noundef %n) #0 {
entry:
  %v1.addr = alloca %struct.V1*, align 8
  %v33.addr = alloca %struct.V33*, align 8
  %last.addr = alloca %struct.V32*, align 8
  %0 = icmp eq i32 %n, 0
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = call i8* @nish_alloc_struct(i64 4)
  %2 = bitcast i8* %1 to %struct.V1*
  %3 = getelementptr inbounds %struct.V1, %struct.V1* %2, i32 0, i32 0
  store i32 2, i32* %3, align 4
  store %struct.V1* %2, %struct.V1** %v1.addr, align 8
  %4 = load %struct.V1*, %struct.V1** %v1.addr, align 8
  %5 = bitcast %struct.V1* %4 to %union.tagged*
  ret %union.tagged* %5

if.end:
  %6 = icmp eq i32 %n, 1
  br i1 %6, label %if.then.1, label %if.end.1

if.then.1:
  %7 = call i8* @nish_alloc_struct(i64 4)
  %8 = bitcast i8* %7 to %struct.V33*
  %9 = getelementptr inbounds %struct.V33, %struct.V33* %8, i32 0, i32 0
  store i32 34, i32* %9, align 4
  store %struct.V33* %8, %struct.V33** %v33.addr, align 8
  %10 = load %struct.V33*, %struct.V33** %v33.addr, align 8
  %11 = bitcast %struct.V33* %10 to %union.tagged*
  ret %union.tagged* %11

if.end.1:
  %12 = call i8* @nish_alloc_struct(i64 4)
  %13 = bitcast i8* %12 to %struct.V32*
  %14 = getelementptr inbounds %struct.V32, %struct.V32* %13, i32 0, i32 0
  store i32 33, i32* %14, align 4
  store %struct.V32* %13, %struct.V32** %last.addr, align 8
  %15 = load %struct.V32*, %struct.V32** %last.addr, align 8
  %16 = bitcast %struct.V32* %15 to %union.tagged*
  ret %union.tagged* %16
}

define internal noundef i32 @f(i32 noundef %n) #1 {
entry:
  %u.addr = alloca %union.tagged*, align 8
  %i.addr = alloca i32, align 4
  %seen.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %union.tagged* @make(i32 0)
  store %union.tagged* %0, %union.tagged** %u.addr, align 8
  store i32 0, i32* %i.addr, align 4
  store i32 0, i32* %seen.addr, align 4
  br label %while.cond

while.cond:
  %1 = load %union.tagged*, %union.tagged** %u.addr, align 8
  %2 = getelementptr inbounds %union.tagged, %union.tagged* %1, i32 0, i32 0
  %3 = load i32, i32* %2, align 4
  %4 = icmp ne i32 %3, 33
  br i1 %4, label %while.body, label %while.end

while.body:
  %5 = load %union.tagged*, %union.tagged** %u.addr, align 8
  %6 = getelementptr inbounds %union.tagged, %union.tagged* %5, i32 0, i32 0
  %7 = load i32, i32* %6, align 4
  %8 = icmp eq i32 %7, 34
  br i1 %8, label %if.then, label %if.end

if.then:
  %9 = load i32, i32* %seen.addr, align 4
  %10 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %9, i32 1)
  %11 = extractvalue { i32, i1 } %10, 0
  %12 = extractvalue { i32, i1 } %10, 1
  br i1 %12, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %11, i32* %seen.addr, align 4
  br label %if.end

if.end:
  %13 = load i32, i32* %i.addr, align 4
  %14 = icmp eq i32 %13, %n
  br i1 %14, label %if.then.1, label %if.end.1

if.then.1:
  br label %while.end

if.end.1:
  %15 = load i32, i32* %i.addr, align 4
  %16 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %15, i32 1)
  %17 = extractvalue { i32, i1 } %16, 0
  %18 = extractvalue { i32, i1 } %16, 1
  br i1 %18, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %17, i32* %i.addr, align 4
  %19 = load i32, i32* %i.addr, align 4
  %20 = call %union.tagged* @make(i32 %19)
  store %union.tagged* %20, %union.tagged** %u.addr, align 8
  br label %while.cond

while.end:
  %21 = load %union.tagged*, %union.tagged** %u.addr, align 8
  %22 = getelementptr inbounds %union.tagged, %union.tagged* %21, i32 0, i32 0
  %23 = load i32, i32* %22, align 4
  %24 = icmp eq i32 %23, 34
  br i1 %24, label %cond.true, label %cond.false

cond.true:
  %25 = load i32, i32* %seen.addr, align 4
  %26 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %25, i32 10)
  %27 = extractvalue { i32, i1 } %26, 0
  %28 = extractvalue { i32, i1 } %26, 1
  br i1 %28, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  br label %cond.end

cond.false:
  %29 = load i32, i32* %seen.addr, align 4
  br label %cond.end

cond.end:
  %30 = phi i32 [ %27, %ovf.ok.2 ], [ %29, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %30

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define void @nish_main() #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @f(i32 1)
  %1 = call i8* @nish_str_from_i32(i32 %0)
  call void @nish_print(i8* %1)
  %2 = call i32 @f(i32 5)
  %3 = call i8* @nish_str_from_i32(i32 %2)
  call void @nish_print(i8* %3)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
