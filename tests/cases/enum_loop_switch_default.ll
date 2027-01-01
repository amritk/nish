%struct.H = type { i32 }
%struct.V1 = type { i32, i32 }
%struct.V2 = type { i32, i32 }
%struct.Box = type { %union.tagged* }
%union.tagged = type { i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #5
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #6

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #7 {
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

define internal void @Box.constructor(%struct.Box* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, %union.tagged* noundef %u) #0 {
entry:
  %0 = getelementptr inbounds %struct.Box, %struct.Box* %this, i32 0, i32 0
  store %union.tagged* %u, %union.tagged** %0, align 8, !tbaa !4
  ret void
}

define internal noundef i32 @pathContinue(%struct.H* noundef nonnull readonly align 8 dereferenceable(4) nocapture %h, i32 noundef %n) #1 {
entry:
  %seen.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  store i32 0, i32* %seen.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  %3 = load i32, i32* %2, align 4, !tbaa !7
  switch i32 %3, label %sw.default [

  ]

sw.default:
  %4 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  %5 = load i32, i32* %4, align 4, !tbaa !7
  %6 = icmp eq i32 %5, 1
  br i1 %6, label %if.then, label %if.end

if.then:
  br label %for.inc

if.end:
  br label %sw.end

sw.end:
  %7 = load i32, i32* %seen.addr, align 4
  %8 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  %9 = load i32, i32* %8, align 4, !tbaa !7
  %10 = icmp eq i32 %9, 0
  br i1 %10, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %11 = phi i32 [ 1, %cond.true ], [ 10, %cond.false ]
  %12 = add nsw i32 %7, %11
  store i32 %12, i32* %seen.addr, align 4
  br label %for.end

for.inc:
  %13 = load i32, i32* %i.addr, align 4
  %14 = add nsw i32 %13, 1
  store i32 %14, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %15 = load i32, i32* %seen.addr, align 4
  ret i32 %15
}

define internal noundef i32 @localWhile(i32 noundef %start, i32 noundef %n) #2 {
entry:
  %k.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  store i32 %start, i32* %k.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %while.cond

while.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %while.body, label %while.end

while.body:
  %2 = load i32, i32* %i.addr, align 4
  %3 = add nsw i32 %2, 1
  store i32 %3, i32* %i.addr, align 4
  %4 = load i32, i32* %k.addr, align 4
  switch i32 %4, label %sw.default [
    i32 0, label %sw.case
  ]

sw.case:
  store i32 2, i32* %k.addr, align 4
  br label %sw.end

sw.default:
  %5 = load i32, i32* %k.addr, align 4
  %6 = icmp eq i32 %5, 1
  br i1 %6, label %if.then, label %if.end

if.then:
  br label %while.cond

if.end:
  br label %sw.end

sw.end:
  %7 = load i32, i32* %k.addr, align 4
  %8 = icmp eq i32 %7, 2
  br i1 %8, label %if.then.1, label %if.end.1

if.then.1:
  %9 = load i32, i32* %i.addr, align 4
  ret i32 %9

if.end.1:
  br label %while.cond

while.end:
  %10 = load i32, i32* %k.addr, align 4
  %11 = icmp eq i32 %10, 1
  br i1 %11, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %12 = phi i32 [ -1, %cond.true ], [ 0, %cond.false ]
  ret i32 %12
}

define internal noundef i32 @pathReturn(%struct.H* noundef nonnull align 8 dereferenceable(4) nocapture %h, i32 noundef %n) #0 {
entry:
  %i.addr = alloca i32, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  %3 = load i32, i32* %2, align 4, !tbaa !7
  switch i32 %3, label %sw.default [

  ]

sw.default:
  %4 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  %5 = load i32, i32* %4, align 4, !tbaa !7
  %6 = icmp eq i32 %5, 1
  br i1 %6, label %if.then, label %if.end

if.then:
  ret i32 20

if.end:
  br label %sw.end

sw.end:
  %7 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  %8 = load i32, i32* %7, align 4, !tbaa !7
  %9 = icmp eq i32 %8, 0
  br i1 %9, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %10 = phi i32 [ 2, %cond.true ], [ 1, %cond.false ]
  %11 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  store i32 %10, i32* %11, align 4, !tbaa !7
  br label %for.inc

for.inc:
  %12 = load i32, i32* %i.addr, align 4
  %13 = add nsw i32 %12, 1
  store i32 %13, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %14 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  %15 = load i32, i32* %14, align 4, !tbaa !7
  %16 = icmp eq i32 %15, 2
  br i1 %16, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %17 = phi i32 [ 30, %cond.true.1 ], [ 40, %cond.false.1 ]
  ret i32 %17
}

define internal noundef i32 @tagContinue(%union.tagged* noundef %u, i32 noundef %n) #3 {
entry:
  %seen.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  store i32 0, i32* %seen.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = getelementptr inbounds %union.tagged, %union.tagged* %u, i32 0, i32 0
  %3 = load i32, i32* %2, align 4
  switch i32 %3, label %sw.default [

  ]

sw.default:
  %4 = getelementptr inbounds %union.tagged, %union.tagged* %u, i32 0, i32 0
  %5 = load i32, i32* %4, align 4
  %6 = icmp eq i32 %5, 1
  br i1 %6, label %if.then, label %if.end

if.then:
  br label %for.inc

if.end:
  br label %sw.end

sw.end:
  %7 = load i32, i32* %seen.addr, align 4
  %8 = bitcast %union.tagged* %u to %struct.V1*
  %9 = getelementptr inbounds %struct.V1, %struct.V1* %8, i32 0, i32 1
  %10 = load i32, i32* %9, align 4, !tbaa !9
  %11 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %7, i32 %10)
  %12 = extractvalue { i32, i1 } %11, 0
  %13 = extractvalue { i32, i1 } %11, 1
  br i1 %13, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %12, i32* %seen.addr, align 4
  br label %for.end

for.inc:
  %14 = load i32, i32* %i.addr, align 4
  %15 = add nsw i32 %14, 1
  store i32 %15, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %16 = load i32, i32* %seen.addr, align 4
  ret i32 %16

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @tagPath(%struct.Box* noundef nonnull readonly align 8 dereferenceable(8) nocapture %box, i32 noundef %n) #1 {
entry:
  %seen.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  store i32 0, i32* %seen.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = getelementptr inbounds %struct.Box, %struct.Box* %box, i32 0, i32 0
  %3 = load %union.tagged*, %union.tagged** %2, align 8, !tbaa !4
  %4 = getelementptr inbounds %union.tagged, %union.tagged* %3, i32 0, i32 0
  %5 = load i32, i32* %4, align 4
  switch i32 %5, label %sw.default [

  ]

sw.default:
  %6 = getelementptr inbounds %struct.Box, %struct.Box* %box, i32 0, i32 0
  %7 = load %union.tagged*, %union.tagged** %6, align 8, !tbaa !4
  %8 = getelementptr inbounds %union.tagged, %union.tagged* %7, i32 0, i32 0
  %9 = load i32, i32* %8, align 4
  %10 = icmp eq i32 %9, 1
  br i1 %10, label %if.then, label %if.end

if.then:
  br label %for.inc

if.end:
  br label %sw.end

sw.end:
  %11 = load i32, i32* %seen.addr, align 4
  %12 = getelementptr inbounds %struct.Box, %struct.Box* %box, i32 0, i32 0
  %13 = load %union.tagged*, %union.tagged** %12, align 8, !tbaa !4
  %14 = getelementptr inbounds %union.tagged, %union.tagged* %13, i32 0, i32 0
  %15 = load i32, i32* %14, align 4
  %16 = icmp eq i32 %15, 0
  br i1 %16, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %17 = phi i32 [ 1, %cond.true ], [ 10, %cond.false ]
  %18 = add nsw i32 %11, %17
  store i32 %18, i32* %seen.addr, align 4
  br label %for.end

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %21 = load i32, i32* %seen.addr, align 4
  ret i32 %21
}

define internal noundef nonnull align 8 dereferenceable(4) %struct.H* @holding(i32 noundef %k) #0 {
entry:
  %h.addr = alloca %struct.H*, align 8
  %0 = call i8* @nish_alloc_struct(i64 4)
  %1 = bitcast i8* %0 to %struct.H*
  %2 = getelementptr inbounds %struct.H, %struct.H* %1, i32 0, i32 0
  store i32 0, i32* %2, align 4, !tbaa !7
  store %struct.H* %1, %struct.H** %h.addr, align 8
  %3 = load %struct.H*, %struct.H** %h.addr, align 8
  %4 = getelementptr inbounds %struct.H, %struct.H* %3, i32 0, i32 0
  store i32 %k, i32* %4, align 4, !tbaa !7
  %5 = load %struct.H*, %struct.H** %h.addr, align 8
  ret %struct.H* %5
}

define void @nish_main() #3 {
entry:
  %V1.obj = alloca %struct.V1, align 8
  %V2.obj = alloca %struct.V2, align 8
  %Box.obj = alloca %struct.Box, align 8
  %Box.obj.1 = alloca %struct.Box, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.H* @holding(i32 0)
  %1 = call i32 @pathContinue(%struct.H* %0, i32 2)
  %2 = call i8* @nish_str_from_i32(i32 %1)
  call void @nish_print(i8* %2)
  %3 = call %struct.H* @holding(i32 1)
  %4 = call i32 @pathContinue(%struct.H* %3, i32 2)
  %5 = call i8* @nish_str_from_i32(i32 %4)
  call void @nish_print(i8* %5)
  %6 = call %struct.H* @holding(i32 2)
  %7 = call i32 @pathContinue(%struct.H* %6, i32 2)
  %8 = call i8* @nish_str_from_i32(i32 %7)
  call void @nish_print(i8* %8)
  %9 = call i32 @localWhile(i32 0, i32 2)
  %10 = call i8* @nish_str_from_i32(i32 %9)
  call void @nish_print(i8* %10)
  %11 = call i32 @localWhile(i32 1, i32 2)
  %12 = call i8* @nish_str_from_i32(i32 %11)
  call void @nish_print(i8* %12)
  %13 = call i32 @localWhile(i32 2, i32 2)
  %14 = call i8* @nish_str_from_i32(i32 %13)
  call void @nish_print(i8* %14)
  %15 = call %struct.H* @holding(i32 0)
  %16 = call i32 @pathReturn(%struct.H* %15, i32 1)
  %17 = call i8* @nish_str_from_i32(i32 %16)
  call void @nish_print(i8* %17)
  %18 = call %struct.H* @holding(i32 0)
  %19 = call i32 @pathReturn(%struct.H* %18, i32 2)
  %20 = call i8* @nish_str_from_i32(i32 %19)
  call void @nish_print(i8* %20)
  %21 = call %struct.H* @holding(i32 1)
  %22 = call i32 @pathReturn(%struct.H* %21, i32 1)
  %23 = call i8* @nish_str_from_i32(i32 %22)
  call void @nish_print(i8* %23)
  %24 = getelementptr inbounds %struct.V1, %struct.V1* %V1.obj, i32 0, i32 0
  store i32 0, i32* %24, align 4, !tbaa !10
  %25 = getelementptr inbounds %struct.V1, %struct.V1* %V1.obj, i32 0, i32 1
  store i32 1, i32* %25, align 4, !tbaa !9
  %26 = bitcast %struct.V1* %V1.obj to %union.tagged*
  %27 = call i32 @tagContinue(%union.tagged* %26, i32 2)
  %28 = call i8* @nish_str_from_i32(i32 %27)
  call void @nish_print(i8* %28)
  %29 = getelementptr inbounds %struct.V2, %struct.V2* %V2.obj, i32 0, i32 0
  store i32 1, i32* %29, align 4, !tbaa !12
  %30 = getelementptr inbounds %struct.V2, %struct.V2* %V2.obj, i32 0, i32 1
  store i32 2, i32* %30, align 4, !tbaa !13
  %31 = bitcast %struct.V2* %V2.obj to %union.tagged*
  %32 = call i32 @tagContinue(%union.tagged* %31, i32 2)
  %33 = call i8* @nish_str_from_i32(i32 %32)
  call void @nish_print(i8* %33)
  %34 = call i8* @nish_alloc_struct(i64 8)
  %35 = bitcast i8* %34 to %struct.V1*
  %36 = getelementptr inbounds %struct.V1, %struct.V1* %35, i32 0, i32 0
  store i32 0, i32* %36, align 4, !tbaa !10
  %37 = getelementptr inbounds %struct.V1, %struct.V1* %35, i32 0, i32 1
  store i32 1, i32* %37, align 4, !tbaa !9
  %38 = bitcast %struct.V1* %35 to %union.tagged*
  call void @Box.constructor(%struct.Box* %Box.obj, %union.tagged* %38)
  %39 = call i32 @tagPath(%struct.Box* %Box.obj, i32 2)
  %40 = call i8* @nish_str_from_i32(i32 %39)
  call void @nish_print(i8* %40)
  %41 = call i8* @nish_alloc_struct(i64 8)
  %42 = bitcast i8* %41 to %struct.V2*
  %43 = getelementptr inbounds %struct.V2, %struct.V2* %42, i32 0, i32 0
  store i32 1, i32* %43, align 4, !tbaa !12
  %44 = getelementptr inbounds %struct.V2, %struct.V2* %42, i32 0, i32 1
  store i32 2, i32* %44, align 4, !tbaa !13
  %45 = bitcast %struct.V2* %42 to %union.tagged*
  call void @Box.constructor(%struct.Box* %Box.obj.1, %union.tagged* %45)
  %46 = call i32 @tagPath(%struct.Box* %Box.obj.1, i32 2)
  %47 = call i8* @nish_str_from_i32(i32 %46)
  call void @nish_print(i8* %47)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #3 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #6 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!14, !15, !16, !17, !18}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Box", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"i32", !1, i64 0}
!6 = !{!"H", !5, i64 0}
!7 = !{!6, !5, i64 0}
!8 = !{!"V1", !5, i64 0, !5, i64 4}
!9 = !{!8, !5, i64 4}
!10 = !{!8, !5, i64 0}
!11 = !{!"V2", !5, i64 0, !5, i64 4}
!12 = !{!11, !5, i64 0}
!13 = !{!11, !5, i64 4}
!14 = !{i32 8, !"cf-protection-branch", i32 1}
!15 = !{i32 8, !"cf-protection-return", i32 1}
!16 = !{i32 8, !"branch-target-enforcement", i32 1}
!17 = !{i32 8, !"sign-return-address", i32 1}
!18 = !{i32 4, !"probe-stack", !"inline-asm"}
