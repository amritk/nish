%struct.Shape = type {}
%struct.Square = type { i32 }
%struct.Rect = type { i32, i32 }
%struct.Tri = type { i32, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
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
  store i32 0, i32* %total.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 6
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = call i8* @nish_alloc_struct(i64 4)
  %3 = bitcast i8* %2 to %struct.Square*
  %4 = load i32, i32* %i.addr, align 4
  call void @Square.constructor(%struct.Square* %3, i32 %4)
  %5 = bitcast %struct.Square* %3 to %struct.Shape*
  %6 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %7 = insertvalue { i32, %struct.Shape* } %6, %struct.Shape* %5, 1
  store { i32, %struct.Shape* } %7, { i32, %struct.Shape* }* %s.addr, align 8
  %8 = load i32, i32* %i.addr, align 4
  %9 = srem i32 %8, 3
  %10 = icmp eq i32 %9, 1
  br i1 %10, label %if.then, label %if.else

if.then:
  %11 = call i8* @nish_alloc_struct(i64 8)
  %12 = bitcast i8* %11 to %struct.Rect*
  %13 = load i32, i32* %i.addr, align 4
  call void @Rect.constructor(%struct.Rect* %12, i32 %13, i32 2)
  %14 = bitcast %struct.Rect* %12 to %struct.Shape*
  %15 = insertvalue { i32, %struct.Shape* } undef, i32 2, 0
  %16 = insertvalue { i32, %struct.Shape* } %15, %struct.Shape* %14, 1
  store { i32, %struct.Shape* } %16, { i32, %struct.Shape* }* %s.addr, align 8
  br label %if.end

if.else:
  %17 = load i32, i32* %i.addr, align 4
  %18 = srem i32 %17, 3
  %19 = icmp eq i32 %18, 2
  br i1 %19, label %if.then.1, label %if.end.1

if.then.1:
  %20 = call i8* @nish_alloc_struct(i64 8)
  %21 = bitcast i8* %20 to %struct.Tri*
  %22 = load i32, i32* %i.addr, align 4
  call void @Tri.constructor(%struct.Tri* %21, i32 %22, i32 4)
  %23 = bitcast %struct.Tri* %21 to %struct.Shape*
  %24 = insertvalue { i32, %struct.Shape* } undef, i32 3, 0
  %25 = insertvalue { i32, %struct.Shape* } %24, %struct.Shape* %23, 1
  store { i32, %struct.Shape* } %25, { i32, %struct.Shape* }* %s.addr, align 8
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  %26 = load i32, i32* %total.addr, align 4
  %27 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %s.addr, align 8
  %28 = call i32 @areaOf({ i32, %struct.Shape* } %27)
  %29 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %26, i32 %28)
  %30 = extractvalue { i32, i1 } %29, 0
  %31 = extractvalue { i32, i1 } %29, 1
  br i1 %31, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %30, i32* %total.addr, align 4
  br label %for.inc

for.inc:
  %32 = load i32, i32* %i.addr, align 4
  %33 = add nsw i32 %32, 1
  store i32 %33, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %34 = load i32, i32* %total.addr, align 4
  ret i32 %34

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @$dyn.0.Shape.area.0({ i32, %struct.Shape* } noundef %$d) #1 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %$d, 0
  switch i32 %0, label %sw.default [
    i32 1, label %sw.case
    i32 2, label %sw.case.1
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Shape* } %$d, 1
  %2 = bitcast %struct.Shape* %1 to %struct.Square*
  %3 = call i32 @Square.area(%struct.Square* %2)
  ret i32 %3

sw.case.1:
  %4 = extractvalue { i32, %struct.Shape* } %$d, 1
  %5 = bitcast %struct.Shape* %4 to %struct.Rect*
  %6 = call i32 @Rect.area(%struct.Rect* %5)
  ret i32 %6

sw.default:
  %7 = extractvalue { i32, %struct.Shape* } %$d, 1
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
