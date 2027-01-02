%struct.Obj = type { i32, i32 }
%struct.Base = type {}
%struct.Add = type {}
%struct.Mul = type {}
%struct.Keep = type { %struct.Obj* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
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

define internal void @Obj.constructor(%struct.Obj* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i32 noundef %a, i32 noundef %b) #0 {
entry:
  %0 = getelementptr inbounds %struct.Obj, %struct.Obj* %this, i32 0, i32 0
  store i32 %a, i32* %0, align 4, !tbaa !4
  %1 = getelementptr inbounds %struct.Obj, %struct.Obj* %this, i32 0, i32 1
  store i32 %b, i32* %1, align 4, !tbaa !5
  ret void
}

define internal noundef i32 @Add.step(%struct.Add* noundef nonnull readonly align 8 nocapture %this, %struct.Obj* noundef nonnull readonly align 8 dereferenceable(8) nocapture %o, i32 noundef %acc) #1 {
entry:
  %0 = getelementptr inbounds %struct.Obj, %struct.Obj* %o, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !4
  %2 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %acc, i32 %1)
  %3 = extractvalue { i32, i1 } %2, 0
  %4 = extractvalue { i32, i1 } %2, 1
  br i1 %4, label %ovf.fail, label %ovf.ok

ovf.ok:
  %5 = srem i32 %3, 1000003
  ret i32 %5

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @Mul.step(%struct.Mul* noundef nonnull readonly align 8 nocapture %this, %struct.Obj* noundef nonnull readonly align 8 dereferenceable(8) nocapture %o, i32 noundef %acc) #1 {
entry:
  %0 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %acc, i32 3)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  %3 = getelementptr inbounds %struct.Obj, %struct.Obj* %o, i32 0, i32 1
  %4 = load i32, i32* %3, align 4, !tbaa !5
  %5 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1, i32 %4)
  %6 = extractvalue { i32, i1 } %5, 0
  %7 = extractvalue { i32, i1 } %5, 1
  br i1 %7, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %8 = srem i32 %6, 1000003
  ret i32 %8

ovf.fail:
  %ovf.op = phi i32 [ 2, %entry ], [ 0, %ovf.ok ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal void @Keep.constructor(%struct.Keep* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, %struct.Obj* noundef nonnull align 8 dereferenceable(8) %o) #0 {
entry:
  %0 = getelementptr inbounds %struct.Keep, %struct.Keep* %this, i32 0, i32 0
  store %struct.Obj* %o, %struct.Obj** %0, align 8
  ret void
}

define internal noundef i32 @Keep.step(%struct.Keep* noundef nonnull align 8 dereferenceable(8) nocapture %this, %struct.Obj* noundef nonnull align 8 dereferenceable(8) %o, i32 noundef %acc) #1 {
entry:
  %0 = getelementptr inbounds %struct.Keep, %struct.Keep* %this, i32 0, i32 0
  store %struct.Obj* %o, %struct.Obj** %0, align 8
  %1 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %acc, i32 1)
  %2 = extractvalue { i32, i1 } %1, 0
  %3 = extractvalue { i32, i1 } %1, 1
  br i1 %3, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %2

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @run({ i32, %struct.Base* } noundef %d, %struct.Obj* noundef nonnull readonly align 8 dereferenceable(8) nocapture %o, i32 noundef %acc) #1 {
entry:
  %0 = call i32 @$dyn.0.Base.step.0({ i32, %struct.Base* } %d, %struct.Obj* %o, i32 %acc)
  ret i32 %0
}

define noundef i32 @test() #1 {
entry:
  %add.addr = alloca { i32, %struct.Base* }, align 8
  %Add.obj = alloca %struct.Add, align 8
  %mul.addr = alloca { i32, %struct.Base* }, align 8
  %Mul.obj = alloca %struct.Mul, align 8
  %acc.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %o.addr = alloca %struct.Obj*, align 8
  %Obj.obj = alloca %struct.Obj, align 8
  %k.addr = alloca { i32, %struct.Base* }, align 8
  %Keep.obj = alloca %struct.Keep, align 8
  %j.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = bitcast %struct.Add* %Add.obj to %struct.Base*
  %1 = insertvalue { i32, %struct.Base* } undef, i32 1, 0
  %2 = insertvalue { i32, %struct.Base* } %1, %struct.Base* %0, 1
  store { i32, %struct.Base* } %2, { i32, %struct.Base* }* %add.addr, align 8
  %3 = bitcast %struct.Mul* %Mul.obj to %struct.Base*
  %4 = insertvalue { i32, %struct.Base* } undef, i32 2, 0
  %5 = insertvalue { i32, %struct.Base* } %4, %struct.Base* %3, 1
  store { i32, %struct.Base* } %5, { i32, %struct.Base* }* %mul.addr, align 8
  store i32 1, i32* %acc.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %6 = load i32, i32* %i.addr, align 4
  %7 = icmp slt i32 %6, 1000
  br i1 %7, label %for.body, label %for.end

for.body:
  %8 = load i32, i32* %i.addr, align 4
  %9 = srem i32 %8, 7
  %10 = load i32, i32* %i.addr, align 4
  %11 = srem i32 %10, 11
  call void @Obj.constructor(%struct.Obj* %Obj.obj, i32 %9, i32 %11)
  store %struct.Obj* %Obj.obj, %struct.Obj** %o.addr, align 8
  %12 = load i32, i32* %i.addr, align 4
  %13 = srem i32 %12, 2
  %14 = icmp eq i32 %13, 0
  br i1 %14, label %cond.true, label %cond.false

cond.true:
  %15 = load { i32, %struct.Base* }, { i32, %struct.Base* }* %add.addr, align 8
  %16 = load %struct.Obj*, %struct.Obj** %o.addr, align 8
  %17 = load i32, i32* %acc.addr, align 4
  %18 = call i32 @run({ i32, %struct.Base* } %15, %struct.Obj* %16, i32 %17)
  br label %cond.end

cond.false:
  %19 = load { i32, %struct.Base* }, { i32, %struct.Base* }* %mul.addr, align 8
  %20 = load %struct.Obj*, %struct.Obj** %o.addr, align 8
  %21 = load i32, i32* %acc.addr, align 4
  %22 = call i32 @run({ i32, %struct.Base* } %19, %struct.Obj* %20, i32 %21)
  br label %cond.end

cond.end:
  %23 = phi i32 [ %18, %cond.true ], [ %22, %cond.false ]
  store i32 %23, i32* %acc.addr, align 4
  br label %for.inc

for.inc:
  %24 = load i32, i32* %i.addr, align 4
  %25 = add nsw i32 %24, 1
  store i32 %25, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %26 = call i8* @nish_alloc_struct(i64 8)
  %27 = bitcast i8* %26 to %struct.Obj*
  call void @Obj.constructor(%struct.Obj* %27, i32 0, i32 0)
  call void @Keep.constructor(%struct.Keep* %Keep.obj, %struct.Obj* %27)
  %28 = bitcast %struct.Keep* %Keep.obj to %struct.Base*
  %29 = insertvalue { i32, %struct.Base* } undef, i32 3, 0
  %30 = insertvalue { i32, %struct.Base* } %29, %struct.Base* %28, 1
  store { i32, %struct.Base* } %30, { i32, %struct.Base* }* %k.addr, align 8
  store i32 0, i32* %j.addr, align 4
  br label %for.cond.1

for.cond.1:
  %31 = load i32, i32* %j.addr, align 4
  %32 = icmp slt i32 %31, 10
  br i1 %32, label %for.body.1, label %for.end.1

for.body.1:
  %33 = load { i32, %struct.Base* }, { i32, %struct.Base* }* %k.addr, align 8
  %34 = call i8* @nish_alloc_struct(i64 8)
  %35 = bitcast i8* %34 to %struct.Obj*
  call void @Obj.constructor(%struct.Obj* %35, i32 3, i32 9)
  %36 = load i32, i32* %acc.addr, align 4
  %37 = call i32 @$dyn.0.Base.step.1({ i32, %struct.Base* } %33, %struct.Obj* %35, i32 %36)
  store i32 %37, i32* %acc.addr, align 4
  br label %for.inc.1

for.inc.1:
  %38 = load i32, i32* %j.addr, align 4
  %39 = add nsw i32 %38, 1
  store i32 %39, i32* %j.addr, align 4
  br label %for.cond.1

for.end.1:
  %40 = load i32, i32* %acc.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %40
}

define internal noundef i32 @$dyn.0.Base.step.0({ i32, %struct.Base* } noundef %this, %struct.Obj* noundef nonnull readonly align 8 dereferenceable(8) nocapture %$a0, i32 noundef %$a1) #1 {
entry:
  %0 = extractvalue { i32, %struct.Base* } %this, 0
  switch i32 %0, label %sw.default [
    i32 1, label %sw.case
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Base* } %this, 1
  %2 = bitcast %struct.Base* %1 to %struct.Add*
  %3 = call i32 @Add.step(%struct.Add* %2, %struct.Obj* %$a0, i32 %$a1)
  ret i32 %3

sw.default:
  %4 = extractvalue { i32, %struct.Base* } %this, 1
  %5 = bitcast %struct.Base* %4 to %struct.Mul*
  %6 = call i32 @Mul.step(%struct.Mul* %5, %struct.Obj* %$a0, i32 %$a1)
  ret i32 %6
}

define internal noundef i32 @$dyn.0.Base.step.1({ i32, %struct.Base* } noundef %this, %struct.Obj* noundef nonnull align 8 dereferenceable(8) %$a0, i32 noundef %$a1) #1 {
entry:
  %0 = extractvalue { i32, %struct.Base* } %this, 1
  %1 = bitcast %struct.Base* %0 to %struct.Keep*
  %2 = call i32 @Keep.step(%struct.Keep* %1, %struct.Obj* %$a0, i32 %$a1)
  ret i32 %2
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!6, !7, !8, !9, !10}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"Obj", !2, i64 0, !2, i64 4}
!4 = !{!3, !2, i64 0}
!5 = !{!3, !2, i64 4}
!6 = !{i32 8, !"cf-protection-branch", i32 1}
!7 = !{i32 8, !"cf-protection-return", i32 1}
!8 = !{i32 8, !"branch-target-enforcement", i32 1}
!9 = !{i32 8, !"sign-return-address", i32 1}
!10 = !{i32 4, !"probe-stack", !"inline-asm"}
