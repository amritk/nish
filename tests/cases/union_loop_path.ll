%struct.Ca = type { i32 }
%struct.Cb = type { i32 }
%struct.Cc = type { i32 }
%struct.H = type { %union.tagged* }
%struct.Box = type { %struct.H* }
%union.tagged = type { i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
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
  %a.addr = alloca %struct.Ca*, align 8
  %b.addr = alloca %struct.Cb*, align 8
  %c.addr = alloca %struct.Cc*, align 8
  %0 = icmp eq i32 %n, 0
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = call i8* @nish_alloc_struct(i64 4)
  %2 = bitcast i8* %1 to %struct.Ca*
  %3 = getelementptr inbounds %struct.Ca, %struct.Ca* %2, i32 0, i32 0
  store i32 0, i32* %3, align 4
  store %struct.Ca* %2, %struct.Ca** %a.addr, align 8
  %4 = load %struct.Ca*, %struct.Ca** %a.addr, align 8
  %5 = bitcast %struct.Ca* %4 to %union.tagged*
  ret %union.tagged* %5

if.end:
  %6 = icmp eq i32 %n, 1
  br i1 %6, label %if.then.1, label %if.end.1

if.then.1:
  %7 = call i8* @nish_alloc_struct(i64 4)
  %8 = bitcast i8* %7 to %struct.Cb*
  %9 = getelementptr inbounds %struct.Cb, %struct.Cb* %8, i32 0, i32 0
  store i32 1, i32* %9, align 4
  store %struct.Cb* %8, %struct.Cb** %b.addr, align 8
  %10 = load %struct.Cb*, %struct.Cb** %b.addr, align 8
  %11 = bitcast %struct.Cb* %10 to %union.tagged*
  ret %union.tagged* %11

if.end.1:
  %12 = call i8* @nish_alloc_struct(i64 4)
  %13 = bitcast i8* %12 to %struct.Cc*
  %14 = getelementptr inbounds %struct.Cc, %struct.Cc* %13, i32 0, i32 0
  store i32 2, i32* %14, align 4
  store %struct.Cc* %13, %struct.Cc** %c.addr, align 8
  %15 = load %struct.Cc*, %struct.Cc** %c.addr, align 8
  %16 = bitcast %struct.Cc* %15 to %union.tagged*
  ret %union.tagged* %16
}

define internal void @H.constructor(%struct.H* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this) #0 {
entry:
  %0 = call %union.tagged* @make(i32 2)
  %1 = getelementptr inbounds %struct.H, %struct.H* %this, i32 0, i32 0
  store %union.tagged* %0, %union.tagged** %1, align 8, !tbaa !4
  ret void
}

define internal noundef zeroext i1 @afterStore(%struct.H* noundef nonnull align 8 dereferenceable(8) nocapture %h, i32 noundef %n) #1 {
entry:
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  %1 = load %union.tagged*, %union.tagged** %0, align 8, !tbaa !4
  %2 = getelementptr inbounds %union.tagged, %union.tagged* %1, i32 0, i32 0
  %3 = load i32, i32* %2, align 4
  %4 = icmp ne i32 %3, 0
  br i1 %4, label %if.then, label %if.end

if.then:
  store i32 0, i32* %i.addr, align 4
  br label %while.cond

while.cond:
  %5 = load i32, i32* %i.addr, align 4
  %6 = icmp slt i32 %5, %n
  br i1 %6, label %while.body, label %while.end

while.body:
  %7 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  %8 = load %union.tagged*, %union.tagged** %7, align 8, !tbaa !4
  %9 = getelementptr inbounds %union.tagged, %union.tagged* %8, i32 0, i32 0
  %10 = load i32, i32* %9, align 4
  %11 = icmp eq i32 %10, 0
  br i1 %11, label %if.then.1, label %if.end.1

if.then.1:
  ret i1 true

if.end.1:
  %12 = load i32, i32* %i.addr, align 4
  %13 = call %union.tagged* @make(i32 %12)
  %14 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  store %union.tagged* %13, %union.tagged** %14, align 8, !tbaa !4
  %15 = load i32, i32* %i.addr, align 4
  %16 = add nsw i32 %15, 1
  store i32 %16, i32* %i.addr, align 4
  br label %while.cond

while.end:
  br label %if.end

if.end:
  ret i1 false
}

define internal noundef zeroext i1 @afterBreak(%struct.H* noundef nonnull align 8 dereferenceable(8) nocapture %h, i32 noundef %n) #1 {
entry:
  %i.addr = alloca i32, align 4
  store i32 0, i32* %i.addr, align 4
  br label %while.cond

while.cond:
  %0 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  %1 = load %union.tagged*, %union.tagged** %0, align 8, !tbaa !4
  %2 = getelementptr inbounds %union.tagged, %union.tagged* %1, i32 0, i32 0
  %3 = load i32, i32* %2, align 4
  %4 = icmp ne i32 %3, 0
  br i1 %4, label %while.body, label %while.end

while.body:
  %5 = load i32, i32* %i.addr, align 4
  %6 = icmp eq i32 %5, %n
  br i1 %6, label %if.then, label %if.end

if.then:
  br label %while.end

if.end:
  %7 = load i32, i32* %i.addr, align 4
  %8 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %7, i32 1)
  %9 = extractvalue { i32, i1 } %8, 0
  %10 = extractvalue { i32, i1 } %8, 1
  br i1 %10, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %9, i32* %i.addr, align 4
  %11 = load i32, i32* %i.addr, align 4
  %12 = call %union.tagged* @make(i32 %11)
  %13 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  store %union.tagged* %12, %union.tagged** %13, align 8, !tbaa !4
  br label %while.cond

while.end:
  %14 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  %15 = load %union.tagged*, %union.tagged** %14, align 8, !tbaa !4
  %16 = getelementptr inbounds %union.tagged, %union.tagged* %15, i32 0, i32 0
  %17 = load i32, i32* %16, align 4
  %18 = icmp eq i32 %17, 1
  ret i1 %18

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef zeroext i1 @afterHolder(%struct.Box* noundef nonnull align 8 dereferenceable(8) nocapture %b, %struct.H* noundef nonnull align 8 dereferenceable(8) %other) #1 {
entry:
  br label %while.cond

while.cond:
  %0 = getelementptr inbounds %struct.Box, %struct.Box* %b, i32 0, i32 0
  %1 = load %struct.H*, %struct.H** %0, align 8, !tbaa !6
  %2 = getelementptr inbounds %struct.H, %struct.H* %1, i32 0, i32 0
  %3 = load %union.tagged*, %union.tagged** %2, align 8, !tbaa !4
  %4 = getelementptr inbounds %union.tagged, %union.tagged* %3, i32 0, i32 0
  %5 = load i32, i32* %4, align 4
  %6 = icmp ne i32 %5, 1
  br i1 %6, label %while.body, label %while.end

while.body:
  %7 = getelementptr inbounds %struct.Box, %struct.Box* %b, i32 0, i32 0
  store %struct.H* %other, %struct.H** %7, align 8, !tbaa !6
  %8 = getelementptr inbounds %struct.Box, %struct.Box* %b, i32 0, i32 0
  %9 = load %struct.H*, %struct.H** %8, align 8, !tbaa !6
  %10 = getelementptr inbounds %struct.H, %struct.H* %9, i32 0, i32 0
  %11 = load %union.tagged*, %union.tagged** %10, align 8, !tbaa !4
  %12 = getelementptr inbounds %union.tagged, %union.tagged* %11, i32 0, i32 0
  %13 = load i32, i32* %12, align 4
  %14 = icmp eq i32 %13, 0
  br i1 %14, label %if.then, label %if.end

if.then:
  ret i1 true

if.end:
  br label %while.cond

while.end:
  ret i1 false
}

define void @nish_main() #1 {
entry:
  %other.addr = alloca %struct.H*, align 8
  %H.obj = alloca %struct.H, align 8
  %H.obj.1 = alloca %struct.H, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 8)
  %1 = bitcast i8* %0 to %struct.H*
  call void @H.constructor(%struct.H* %1)
  store %struct.H* %1, %struct.H** %other.addr, align 8
  %2 = load %struct.H*, %struct.H** %other.addr, align 8
  %3 = call %union.tagged* @make(i32 0)
  %4 = getelementptr inbounds %struct.H, %struct.H* %2, i32 0, i32 0
  store %union.tagged* %3, %union.tagged** %4, align 8, !tbaa !4
  call void @H.constructor(%struct.H* %H.obj)
  %5 = call i1 @afterStore(%struct.H* %H.obj, i32 2)
  %6 = select i1 %5, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %6)
  call void @H.constructor(%struct.H* %H.obj.1)
  %7 = call i1 @afterBreak(%struct.H* %H.obj.1, i32 1)
  %8 = select i1 %7, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %8)
  %9 = call i8* @nish_alloc_struct(i64 8)
  %10 = bitcast i8* %9 to %struct.Box*
  %11 = call i8* @nish_alloc_struct(i64 8)
  %12 = bitcast i8* %11 to %struct.H*
  call void @H.constructor(%struct.H* %12)
  %13 = getelementptr inbounds %struct.Box, %struct.Box* %10, i32 0, i32 0
  store %struct.H* %12, %struct.H** %13, align 8, !tbaa !6
  %14 = load %struct.H*, %struct.H** %other.addr, align 8
  %15 = call i1 @afterHolder(%struct.Box* %10, %struct.H* %14)
  %16 = select i1 %15, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %16)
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

!llvm.module.flags = !{!7, !8, !9, !10, !11}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"H", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"Box", !2, i64 0}
!6 = !{!5, !2, i64 0}
!7 = !{i32 8, !"cf-protection-branch", i32 1}
!8 = !{i32 8, !"cf-protection-return", i32 1}
!9 = !{i32 8, !"branch-target-enforcement", i32 1}
!10 = !{i32 8, !"sign-return-address", i32 1}
!11 = !{i32 4, !"probe-stack", !"inline-asm"}
