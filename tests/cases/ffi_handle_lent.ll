%struct.Inst = type {}
%struct.Dev = type {}
%struct.Buf = type {}
%struct.Chain = type { i8*, i8* }
%struct.Part = type { i8* }
%struct.Gpu = type { i8*, i8* }
%struct.Buffer = type { i8* }
%struct.Twice = type { i32 }

declare i8* @slot_open()
declare i8* @slot_child(i8*)
declare i32 @slot_close(i8*)
declare i32 @slot_use(i8*, i8*)
declare i8* @inst_open(i32)
declare i32 @inst_close(i8*)
declare i8* @dev_open(i8*)
declare i32 @dev_close(i8*)
declare i8* @buf_open(i8*, i32)
declare i32 @buf_close(i8*)
declare i32 @buf_size(i8*, i8*)
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare extern_weak void @nish_panic_overflow(i32 noundef) #2
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #3

define internal void @Chain.constructor(%struct.Chain* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this) #0 {
entry:
  %0 = call i8* @slot_open()
  %1 = getelementptr inbounds %struct.Chain, %struct.Chain* %this, i32 0, i32 0
  store i8* %0, i8** %1, align 8, !tbaa !4
  %2 = getelementptr inbounds %struct.Chain, %struct.Chain* %this, i32 0, i32 0
  %3 = load i8*, i8** %2, align 8, !tbaa !4
  %4 = call i8* @slot_child(i8* %3)
  %5 = getelementptr inbounds %struct.Chain, %struct.Chain* %this, i32 0, i32 1
  store i8* %4, i8** %5, align 8, !tbaa !5
  ret void
}

define internal noundef i32 @Chain.use(%struct.Chain* noundef nonnull readonly align 8 dereferenceable(16) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Chain, %struct.Chain* %this, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8, !tbaa !4
  %2 = getelementptr inbounds %struct.Chain, %struct.Chain* %this, i32 0, i32 1
  %3 = load i8*, i8** %2, align 8, !tbaa !5
  %4 = call i32 @slot_use(i8* %1, i8* %3)
  ret i32 %4
}

define internal void @Part.constructor(%struct.Part* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, %struct.Chain* noundef nonnull readonly align 8 dereferenceable(16) nocapture %chain) #0 {
entry:
  %0 = getelementptr inbounds %struct.Chain, %struct.Chain* %chain, i32 0, i32 1
  %1 = load i8*, i8** %0, align 8, !tbaa !5
  %2 = call i8* @slot_child(i8* %1)
  %3 = getelementptr inbounds %struct.Part, %struct.Part* %this, i32 0, i32 0
  store i8* %2, i8** %3, align 8, !tbaa !7
  ret void
}

define internal noundef i32 @Part.use(%struct.Part* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this, %struct.Chain* noundef nonnull readonly align 8 dereferenceable(16) nocapture %chain) #0 {
entry:
  %0 = getelementptr inbounds %struct.Chain, %struct.Chain* %chain, i32 0, i32 1
  %1 = load i8*, i8** %0, align 8, !tbaa !5
  %2 = getelementptr inbounds %struct.Part, %struct.Part* %this, i32 0, i32 0
  %3 = load i8*, i8** %2, align 8, !tbaa !7
  %4 = call i32 @slot_use(i8* %1, i8* %3)
  ret i32 %4
}

define internal void @Gpu.constructor(%struct.Gpu* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, i32 noundef %fail) #0 {
entry:
  %i.addr = alloca i8*, align 8
  %0 = call i8* @inst_open(i32 %fail)
  %1 = getelementptr inbounds %struct.Gpu, %struct.Gpu* %this, i32 0, i32 0
  store i8* %0, i8** %1, align 8, !tbaa !9
  %2 = getelementptr inbounds %struct.Gpu, %struct.Gpu* %this, i32 0, i32 0
  %3 = load i8*, i8** %2, align 8, !tbaa !9
  store i8* %3, i8** %i.addr, align 8
  %4 = load i8*, i8** %i.addr, align 8
  %5 = icmp ne i8* %4, null
  br i1 %5, label %cond.true, label %cond.false

cond.true:
  %6 = load i8*, i8** %i.addr, align 8
  %7 = call i8* @dev_open(i8* %6)
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %8 = phi i8* [ %7, %cond.true ], [ null, %cond.false ]
  %9 = getelementptr inbounds %struct.Gpu, %struct.Gpu* %this, i32 0, i32 1
  store i8* %8, i8** %9, align 8, !tbaa !10
  ret void
}

define internal void @Buffer.constructor(%struct.Buffer* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, %struct.Gpu* noundef nonnull readonly align 8 dereferenceable(16) nocapture %gpu, i32 noundef %n) #0 {
entry:
  %d.addr = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.Gpu, %struct.Gpu* %gpu, i32 0, i32 1
  %1 = load i8*, i8** %0, align 8, !tbaa !10
  store i8* %1, i8** %d.addr, align 8
  %2 = load i8*, i8** %d.addr, align 8
  %3 = icmp ne i8* %2, null
  br i1 %3, label %cond.true, label %cond.false

cond.true:
  %4 = load i8*, i8** %d.addr, align 8
  %5 = call i8* @buf_open(i8* %4, i32 %n)
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %6 = phi i8* [ %5, %cond.true ], [ null, %cond.false ]
  %7 = getelementptr inbounds %struct.Buffer, %struct.Buffer* %this, i32 0, i32 0
  store i8* %6, i8** %7, align 8, !tbaa !12
  ret void
}

define internal noundef i32 @Buffer.size(%struct.Buffer* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this, %struct.Gpu* noundef nonnull readonly align 8 dereferenceable(16) nocapture %gpu) #0 {
entry:
  %d.addr = alloca i8*, align 8
  %b.addr = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.Gpu, %struct.Gpu* %gpu, i32 0, i32 1
  %1 = load i8*, i8** %0, align 8, !tbaa !10
  store i8* %1, i8** %d.addr, align 8
  %2 = getelementptr inbounds %struct.Buffer, %struct.Buffer* %this, i32 0, i32 0
  %3 = load i8*, i8** %2, align 8, !tbaa !12
  store i8* %3, i8** %b.addr, align 8
  %4 = load i8*, i8** %d.addr, align 8
  %5 = icmp eq i8* %4, null
  br i1 %5, label %lor.end, label %lor.rhs

lor.rhs:
  %6 = load i8*, i8** %b.addr, align 8
  %7 = icmp eq i8* %6, null
  br label %lor.end

lor.end:
  %8 = phi i1 [ true, %entry ], [ %7, %lor.rhs ]
  br i1 %8, label %if.then, label %if.end

if.then:
  ret i32 -1

if.end:
  %9 = load i8*, i8** %d.addr, align 8
  %10 = load i8*, i8** %b.addr, align 8
  %11 = call i32 @buf_size(i8* %9, i8* %10)
  ret i32 %11
}

define internal void @Twice.constructor(%struct.Twice* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.Twice, %struct.Twice* %this, i32 0, i32 0
  store i32 0, i32* %0, align 4, !tbaa !15
  ret void
}

define internal noundef i32 @Twice.twice(%struct.Twice* noundef nonnull readonly align 8 dereferenceable(4) nocapture %this) #0 {
entry:
  %c.addr = alloca %struct.Chain*, align 8
  %Chain.obj = alloca %struct.Chain, align 8
  call void @Chain.constructor(%struct.Chain* %Chain.obj)
  store %struct.Chain* %Chain.obj, %struct.Chain** %c.addr, align 8
  %0 = load %struct.Chain*, %struct.Chain** %c.addr, align 8
  %1 = load %struct.Chain*, %struct.Chain** %c.addr, align 8
  %2 = getelementptr inbounds %struct.Chain, %struct.Chain* %1, i32 0, i32 0
  %3 = load i8*, i8** %2, align 8, !tbaa !4
  %4 = load %struct.Chain*, %struct.Chain** %c.addr, align 8
  %5 = getelementptr inbounds %struct.Chain, %struct.Chain* %4, i32 0, i32 1
  %6 = load i8*, i8** %5, align 8, !tbaa !5
  %7 = call i32 @slot_use(i8* %3, i8* %6)
  %8 = load %struct.Chain*, %struct.Chain** %c.addr, align 8
  %9 = call i32 @Chain.use(%struct.Chain* %8)
  %10 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %7, i32 %9)
  %11 = extractvalue { i32, i1 } %10, 0
  %12 = extractvalue { i32, i1 } %10, 1
  br i1 %12, label %ovf.fail, label %ovf.ok

ovf.ok:
  %13 = getelementptr inbounds %struct.Chain, %struct.Chain* %0, i32 0, i32 1
  %14 = load i8*, i8** %13, align 8, !tbaa !5
  %15 = call i32 @slot_close(i8* %14)
  %16 = getelementptr inbounds %struct.Chain, %struct.Chain* %0, i32 0, i32 0
  %17 = load i8*, i8** %16, align 8, !tbaa !4
  %18 = call i32 @slot_close(i8* %17)
  ret i32 %11

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @chain() #0 {
entry:
  %c.addr = alloca %struct.Chain*, align 8
  %Chain.obj = alloca %struct.Chain, align 8
  %p.addr = alloca %struct.Part*, align 8
  %Part.obj = alloca %struct.Part, align 8
  call void @Chain.constructor(%struct.Chain* %Chain.obj)
  store %struct.Chain* %Chain.obj, %struct.Chain** %c.addr, align 8
  %0 = load %struct.Chain*, %struct.Chain** %c.addr, align 8
  %1 = load %struct.Chain*, %struct.Chain** %c.addr, align 8
  call void @Part.constructor(%struct.Part* %Part.obj, %struct.Chain* %1)
  store %struct.Part* %Part.obj, %struct.Part** %p.addr, align 8
  %2 = load %struct.Part*, %struct.Part** %p.addr, align 8
  %3 = load %struct.Chain*, %struct.Chain** %c.addr, align 8
  %4 = call i32 @Chain.use(%struct.Chain* %3)
  %5 = load %struct.Part*, %struct.Part** %p.addr, align 8
  %6 = load %struct.Chain*, %struct.Chain** %c.addr, align 8
  %7 = call i32 @Part.use(%struct.Part* %5, %struct.Chain* %6)
  %8 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %4, i32 %7)
  %9 = extractvalue { i32, i1 } %8, 0
  %10 = extractvalue { i32, i1 } %8, 1
  br i1 %10, label %ovf.fail, label %ovf.ok

ovf.ok:
  %11 = getelementptr inbounds %struct.Part, %struct.Part* %2, i32 0, i32 0
  %12 = load i8*, i8** %11, align 8, !tbaa !7
  %13 = call i32 @slot_close(i8* %12)
  %14 = getelementptr inbounds %struct.Chain, %struct.Chain* %0, i32 0, i32 1
  %15 = load i8*, i8** %14, align 8, !tbaa !5
  %16 = call i32 @slot_close(i8* %15)
  %17 = getelementptr inbounds %struct.Chain, %struct.Chain* %0, i32 0, i32 0
  %18 = load i8*, i8** %17, align 8, !tbaa !4
  %19 = call i32 @slot_close(i8* %18)
  ret i32 %9

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @buffer(i32 noundef %fail) #0 {
entry:
  %g.addr = alloca %struct.Gpu*, align 8
  %Gpu.obj = alloca %struct.Gpu, align 8
  %b.addr = alloca %struct.Buffer*, align 8
  %Buffer.obj = alloca %struct.Buffer, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @Gpu.constructor(%struct.Gpu* %Gpu.obj, i32 %fail)
  store %struct.Gpu* %Gpu.obj, %struct.Gpu** %g.addr, align 8
  %0 = load %struct.Gpu*, %struct.Gpu** %g.addr, align 8
  %1 = load %struct.Gpu*, %struct.Gpu** %g.addr, align 8
  call void @Buffer.constructor(%struct.Buffer* %Buffer.obj, %struct.Gpu* %1, i32 7)
  store %struct.Buffer* %Buffer.obj, %struct.Buffer** %b.addr, align 8
  %2 = load %struct.Buffer*, %struct.Buffer** %b.addr, align 8
  %3 = load %struct.Buffer*, %struct.Buffer** %b.addr, align 8
  %4 = load %struct.Gpu*, %struct.Gpu** %g.addr, align 8
  %5 = call i32 @Buffer.size(%struct.Buffer* %3, %struct.Gpu* %4)
  %6 = getelementptr inbounds %struct.Buffer, %struct.Buffer* %2, i32 0, i32 0
  %7 = load i8*, i8** %6, align 8, !tbaa !12
  %8 = icmp eq i8* %7, null
  br i1 %8, label %handle.closed, label %handle.close

handle.close:
  %9 = call i32 @buf_close(i8* %7)
  br label %handle.closed

handle.closed:
  %10 = getelementptr inbounds %struct.Gpu, %struct.Gpu* %0, i32 0, i32 1
  %11 = load i8*, i8** %10, align 8, !tbaa !10
  %12 = icmp eq i8* %11, null
  br i1 %12, label %handle.closed.1, label %handle.close.1

handle.close.1:
  %13 = call i32 @dev_close(i8* %11)
  br label %handle.closed.1

handle.closed.1:
  %14 = getelementptr inbounds %struct.Gpu, %struct.Gpu* %0, i32 0, i32 0
  %15 = load i8*, i8** %14, align 8, !tbaa !9
  %16 = icmp eq i8* %15, null
  br i1 %16, label %handle.closed.2, label %handle.close.2

handle.close.2:
  %17 = call i32 @inst_close(i8* %15)
  br label %handle.closed.2

handle.closed.2:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %5
}

define noundef i32 @twice() #0 {
entry:
  %Twice.obj = alloca %struct.Twice, align 8
  call void @Twice.constructor(%struct.Twice* %Twice.obj)
  %0 = call i32 @Twice.twice(%struct.Twice* %Twice.obj)
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!16, !17, !18, !19, !20}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Chain", !2, i64 0, !2, i64 8}
!4 = !{!3, !2, i64 0}
!5 = !{!3, !2, i64 8}
!6 = !{!"Part", !2, i64 0}
!7 = !{!6, !2, i64 0}
!8 = !{!"Gpu", !2, i64 0, !2, i64 8}
!9 = !{!8, !2, i64 0}
!10 = !{!8, !2, i64 8}
!11 = !{!"Buffer", !2, i64 0}
!12 = !{!11, !2, i64 0}
!13 = !{!"i32", !1, i64 0}
!14 = !{!"Twice", !13, i64 0}
!15 = !{!14, !13, i64 0}
!16 = !{i32 8, !"cf-protection-branch", i32 1}
!17 = !{i32 8, !"cf-protection-return", i32 1}
!18 = !{i32 8, !"branch-target-enforcement", i32 1}
!19 = !{i32 8, !"sign-return-address", i32 1}
!20 = !{i32 4, !"probe-stack", !"inline-asm"}
