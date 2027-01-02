%struct.Shape = type {}
%struct.Square = type { i32 }
%struct.Rect = type { i32, i32 }
%struct.Tri = type { i32, i32 }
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

define internal void @Square.constructor(%struct.Square* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %side) #0 {
entry:
  %0 = getelementptr inbounds %struct.Square, %struct.Square* %this, i32 0, i32 0
  store i32 %side, i32* %0, align 4
  ret void
}

define internal noundef i32 @Square.area(%struct.Square* noundef nonnull readonly align 8 dereferenceable(4) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.Square, %struct.Square* %this, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  %2 = getelementptr inbounds %struct.Square, %struct.Square* %this, i32 0, i32 0
  %3 = load i32, i32* %2, align 4
  %4 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %1, i32 %3)
  %5 = extractvalue { i32, i1 } %4, 0
  %6 = extractvalue { i32, i1 } %4, 1
  br i1 %6, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %5

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define internal void @Rect.constructor(%struct.Rect* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i32 noundef %w, i32 noundef %h) #0 {
entry:
  %0 = getelementptr inbounds %struct.Rect, %struct.Rect* %this, i32 0, i32 0
  store i32 %w, i32* %0, align 4
  %1 = getelementptr inbounds %struct.Rect, %struct.Rect* %this, i32 0, i32 1
  store i32 %h, i32* %1, align 4
  ret void
}

define internal noundef i32 @Rect.area(%struct.Rect* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.Rect, %struct.Rect* %this, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  %2 = getelementptr inbounds %struct.Rect, %struct.Rect* %this, i32 0, i32 1
  %3 = load i32, i32* %2, align 4
  %4 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %1, i32 %3)
  %5 = extractvalue { i32, i1 } %4, 0
  %6 = extractvalue { i32, i1 } %4, 1
  br i1 %6, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %5

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define internal void @Tri.constructor(%struct.Tri* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i32 noundef %b, i32 noundef %h) #0 {
entry:
  %0 = getelementptr inbounds %struct.Tri, %struct.Tri* %this, i32 0, i32 0
  store i32 %b, i32* %0, align 4
  %1 = getelementptr inbounds %struct.Tri, %struct.Tri* %this, i32 0, i32 1
  store i32 %h, i32* %1, align 4
  ret void
}

define internal noundef i32 @Tri.area(%struct.Tri* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.Tri, %struct.Tri* %this, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  %2 = getelementptr inbounds %struct.Tri, %struct.Tri* %this, i32 0, i32 1
  %3 = load i32, i32* %2, align 4
  %4 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %1, i32 %3)
  %5 = extractvalue { i32, i1 } %4, 0
  %6 = extractvalue { i32, i1 } %4, 1
  br i1 %6, label %ovf.fail, label %ovf.ok

ovf.ok:
  %7 = sdiv i32 %5, 2
  ret i32 %7

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define internal noundef i32 @areaOf({ i32, %struct.Shape* } noundef %s) #1 {
entry:
  %0 = call i32 @$dyn.0.Shape.area.0({ i32, %struct.Shape* } %s)
  ret i32 %0
}

define noundef i32 @test() #1 {
entry:
  %total.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %s.addr = alloca { i32, %struct.Shape* }, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i32 0, i32* %total.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 6
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %3 = load i8*, i8** %2, align 8
  %4 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %5 = load i64, i64* %4, align 8
  %6 = call i8* @nish_alloc_struct(i64 4)
  %7 = bitcast i8* %6 to %struct.Square*
  %8 = load i32, i32* %i.addr, align 4
  call void @Square.constructor(%struct.Square* %7, i32 %8)
  %9 = bitcast %struct.Square* %7 to %struct.Shape*
  %10 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %11 = insertvalue { i32, %struct.Shape* } %10, %struct.Shape* %9, 1
  store { i32, %struct.Shape* } %11, { i32, %struct.Shape* }* %s.addr, align 8
  %12 = load i32, i32* %i.addr, align 4
  %13 = srem i32 %12, 3
  %14 = icmp eq i32 %13, 1
  br i1 %14, label %if.then, label %if.else

if.then:
  %15 = call i8* @nish_alloc_struct(i64 8)
  %16 = bitcast i8* %15 to %struct.Rect*
  %17 = load i32, i32* %i.addr, align 4
  call void @Rect.constructor(%struct.Rect* %16, i32 %17, i32 2)
  %18 = bitcast %struct.Rect* %16 to %struct.Shape*
  %19 = insertvalue { i32, %struct.Shape* } undef, i32 2, 0
  %20 = insertvalue { i32, %struct.Shape* } %19, %struct.Shape* %18, 1
  store { i32, %struct.Shape* } %20, { i32, %struct.Shape* }* %s.addr, align 8
  br label %if.end

if.else:
  %21 = load i32, i32* %i.addr, align 4
  %22 = srem i32 %21, 3
  %23 = icmp eq i32 %22, 2
  br i1 %23, label %if.then.1, label %if.end.1

if.then.1:
  %24 = call i8* @nish_alloc_struct(i64 8)
  %25 = bitcast i8* %24 to %struct.Tri*
  %26 = load i32, i32* %i.addr, align 4
  call void @Tri.constructor(%struct.Tri* %25, i32 %26, i32 4)
  %27 = bitcast %struct.Tri* %25 to %struct.Shape*
  %28 = insertvalue { i32, %struct.Shape* } undef, i32 3, 0
  %29 = insertvalue { i32, %struct.Shape* } %28, %struct.Shape* %27, 1
  store { i32, %struct.Shape* } %29, { i32, %struct.Shape* }* %s.addr, align 8
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  %30 = load i32, i32* %total.addr, align 4
  %31 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %s.addr, align 8
  %32 = call i32 @areaOf({ i32, %struct.Shape* } %31)
  %33 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %30, i32 %32)
  %34 = extractvalue { i32, i1 } %33, 0
  %35 = extractvalue { i32, i1 } %33, 1
  br i1 %35, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %34, i32* %total.addr, align 4
  %36 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %37 = load i8*, i8** %36, align 8
  %38 = icmp eq i8* %37, %3
  br i1 %38, label %pass.rewind, label %pass.free

pass.rewind:
  %39 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %5, i64* %39, align 8
  br label %pass.done

pass.free:
  %40 = ptrtoint i8* %3 to i64
  %41 = add i64 %40, %5
  call void @nish_arena_release(i64 %41)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %42 = load i32, i32* %i.addr, align 4
  %43 = add nsw i32 %42, 1
  store i32 %43, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %44 = load i32, i32* %total.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %44

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @$dyn.0.Shape.area.0({ i32, %struct.Shape* } noundef %this) #1 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %this, 0
  switch i32 %0, label %sw.default [
    i32 1, label %sw.case
    i32 2, label %sw.case.1
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Shape* } %this, 1
  %2 = bitcast %struct.Shape* %1 to %struct.Square*
  %3 = call i32 @Square.area(%struct.Square* %2)
  ret i32 %3

sw.case.1:
  %4 = extractvalue { i32, %struct.Shape* } %this, 1
  %5 = bitcast %struct.Shape* %4 to %struct.Rect*
  %6 = call i32 @Rect.area(%struct.Rect* %5)
  ret i32 %6

sw.default:
  %7 = extractvalue { i32, %struct.Shape* } %this, 1
  %8 = bitcast %struct.Shape* %7 to %struct.Tri*
  %9 = call i32 @Tri.area(%struct.Tri* %8)
  ret i32 %9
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
