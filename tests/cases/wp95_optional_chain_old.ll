%struct.Node = type { i32, %struct.Node* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #5
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #5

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

define internal void @Node.constructor(%struct.Node* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, i32 noundef %id, %struct.Node* noundef align 8 %next) #0 {
entry:
  %0 = getelementptr inbounds %struct.Node, %struct.Node* %this, i32 0, i32 0
  store i32 %id, i32* %0, align 4, !tbaa !5
  %1 = getelementptr inbounds %struct.Node, %struct.Node* %this, i32 0, i32 1
  store %struct.Node* %next, %struct.Node** %1, align 8, !tbaa !6
  ret void
}

define internal noundef i32 @Node.weight(%struct.Node* noundef nonnull readonly align 8 dereferenceable(16) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.Node, %struct.Node* %this, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !5
  %2 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %1, i32 3)
  %3 = extractvalue { i32, i1 } %2, 0
  %4 = extractvalue { i32, i1 } %2, 1
  br i1 %4, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %3

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define internal noundef i32 @idOf(%struct.Node* noundef readonly align 8 nocapture %n) #2 {
entry:
  %0 = icmp ne %struct.Node* %n, null
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = getelementptr inbounds %struct.Node, %struct.Node* %n, i32 0, i32 0
  %2 = load i32, i32* %1, align 4, !tbaa !5
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %3 = phi i32 [ %2, %cond.true ], [ -1, %cond.false ]
  ret i32 %3
}

define internal noundef i32 @weightOf(%struct.Node* noundef readonly align 8 nocapture %n) #1 {
entry:
  %0 = icmp ne %struct.Node* %n, null
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = call i32 @Node.weight(%struct.Node* %n)
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %2 = phi i32 [ %1, %cond.true ], [ 0, %cond.false ]
  ret i32 %2
}

define internal noundef i32 @nextId(%struct.Node* noundef readonly align 8 nocapture %n) #2 {
entry:
  %m.addr = alloca %struct.Node*, align 8
  %0 = icmp ne %struct.Node* %n, null
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = getelementptr inbounds %struct.Node, %struct.Node* %n, i32 0, i32 1
  %2 = load %struct.Node*, %struct.Node** %1, align 8, !tbaa !6
  store %struct.Node* %2, %struct.Node** %m.addr, align 8
  %3 = load %struct.Node*, %struct.Node** %m.addr, align 8
  %4 = icmp ne %struct.Node* %3, null
  br i1 %4, label %if.then.1, label %if.end.1

if.then.1:
  %5 = load %struct.Node*, %struct.Node** %m.addr, align 8
  %6 = getelementptr inbounds %struct.Node, %struct.Node* %5, i32 0, i32 0
  %7 = load i32, i32* %6, align 4, !tbaa !5
  ret i32 %7

if.end.1:
  br label %if.end

if.end:
  ret i32 -1
}

define noundef i32 @nish_main() #1 {
entry:
  %c.addr = alloca %struct.Node*, align 8
  %b.addr = alloca %struct.Node*, align 8
  %a.addr = alloca %struct.Node*, align 8
  %Node.obj = alloca %struct.Node, align 8
  %total.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %r.addr = alloca i32, align 4
  %n.addr = alloca %struct.Node*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.Node*
  call void @Node.constructor(%struct.Node* %1, i32 3, %struct.Node* null)
  store %struct.Node* %1, %struct.Node** %c.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 16)
  %3 = bitcast i8* %2 to %struct.Node*
  %4 = load %struct.Node*, %struct.Node** %c.addr, align 8
  call void @Node.constructor(%struct.Node* %3, i32 2, %struct.Node* %4)
  store %struct.Node* %3, %struct.Node** %b.addr, align 8
  %5 = load %struct.Node*, %struct.Node** %b.addr, align 8
  call void @Node.constructor(%struct.Node* %Node.obj, i32 1, %struct.Node* %5)
  store %struct.Node* %Node.obj, %struct.Node** %a.addr, align 8
  store i32 0, i32* %total.addr, align 4
  store i32 0, i32* %k.addr, align 4
  br label %for.cond

for.cond:
  %6 = load i32, i32* %k.addr, align 4
  %7 = icmp slt i32 %6, 2000
  br i1 %7, label %for.body, label %for.end

for.body:
  %8 = load i32, i32* %k.addr, align 4
  %9 = srem i32 %8, 4
  store i32 %9, i32* %r.addr, align 4
  %10 = load i32, i32* %r.addr, align 4
  %11 = icmp eq i32 %10, 0
  br i1 %11, label %cond.true, label %cond.false

cond.true:
  %12 = load %struct.Node*, %struct.Node** %a.addr, align 8
  br label %cond.end

cond.false:
  %13 = load i32, i32* %r.addr, align 4
  %14 = icmp eq i32 %13, 1
  br i1 %14, label %cond.true.1, label %cond.false.1

cond.true.1:
  %15 = load %struct.Node*, %struct.Node** %b.addr, align 8
  br label %cond.end.1

cond.false.1:
  %16 = load i32, i32* %r.addr, align 4
  %17 = icmp eq i32 %16, 2
  br i1 %17, label %cond.true.2, label %cond.false.2

cond.true.2:
  %18 = load %struct.Node*, %struct.Node** %c.addr, align 8
  br label %cond.end.2

cond.false.2:
  br label %cond.end.2

cond.end.2:
  %19 = phi %struct.Node* [ %18, %cond.true.2 ], [ null, %cond.false.2 ]
  br label %cond.end.1

cond.end.1:
  %20 = phi %struct.Node* [ %15, %cond.true.1 ], [ %19, %cond.end.2 ]
  br label %cond.end

cond.end:
  %21 = phi %struct.Node* [ %12, %cond.true ], [ %20, %cond.end.1 ]
  store %struct.Node* %21, %struct.Node** %n.addr, align 8
  %22 = load i32, i32* %total.addr, align 4
  %23 = load %struct.Node*, %struct.Node** %n.addr, align 8
  %24 = call i32 @idOf(%struct.Node* %23)
  %25 = load %struct.Node*, %struct.Node** %n.addr, align 8
  %26 = call i32 @weightOf(%struct.Node* %25)
  %27 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %24, i32 %26)
  %28 = extractvalue { i32, i1 } %27, 0
  %29 = extractvalue { i32, i1 } %27, 1
  br i1 %29, label %ovf.fail, label %ovf.ok

ovf.ok:
  %30 = load %struct.Node*, %struct.Node** %n.addr, align 8
  %31 = call i32 @nextId(%struct.Node* %30)
  %32 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %28, i32 %31)
  %33 = extractvalue { i32, i1 } %32, 0
  %34 = extractvalue { i32, i1 } %32, 1
  br i1 %34, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %35 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %22, i32 %33)
  %36 = extractvalue { i32, i1 } %35, 0
  %37 = extractvalue { i32, i1 } %35, 1
  br i1 %37, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %36, i32* %total.addr, align 4
  br label %for.inc

for.inc:
  %38 = load i32, i32* %k.addr, align 4
  %39 = add nsw i32 %38, 1
  store i32 %39, i32* %k.addr, align 4
  br label %for.cond

for.end:
  %40 = load i32, i32* %total.addr, align 4
  %41 = call i8* @nish_str_from_i32(i32 %40)
  call void @nish_print(i8* %41)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!7, !8, !9, !10, !11}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"ptr", !1, i64 0}
!4 = !{!"Node", !2, i64 0, !3, i64 8}
!5 = !{!4, !2, i64 0}
!6 = !{!4, !3, i64 8}
!7 = !{i32 8, !"cf-protection-branch", i32 1}
!8 = !{i32 8, !"cf-protection-return", i32 1}
!9 = !{i32 8, !"branch-target-enforcement", i32 1}
!10 = !{i32 8, !"sign-return-address", i32 1}
!11 = !{i32 4, !"probe-stack", !"inline-asm"}
