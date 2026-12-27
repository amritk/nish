%struct.Shape = type {}
%struct.A = type { i32 }
%struct.B = type { i32 }
%struct.C = type { i32 }
%struct.Box$i64 = type { i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0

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

define internal noundef { i32, %struct.Shape* } @pick(i32 noundef %k) #0 {
entry:
  %0 = icmp eq i32 %k, 0
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = call i8* @nish_alloc_struct(i64 4)
  %2 = bitcast i8* %1 to %struct.Box$i64*
  call void @Box$i64.constructor(%struct.Box$i64* %2, i32 4)
  %3 = bitcast %struct.Box$i64* %2 to %struct.Shape*
  %4 = insertvalue { i32, %struct.Shape* } undef, i32 4, 0
  %5 = insertvalue { i32, %struct.Shape* } %4, %struct.Shape* %3, 1
  ret { i32, %struct.Shape* } %5

if.end:
  %6 = icmp eq i32 %k, 1
  br i1 %6, label %if.then.1, label %if.end.1

if.then.1:
  %7 = call i8* @nish_alloc_struct(i64 4)
  %8 = bitcast i8* %7 to %struct.C*
  call void @C.constructor(%struct.C* %8, i32 3)
  %9 = bitcast %struct.C* %8 to %struct.Shape*
  %10 = insertvalue { i32, %struct.Shape* } undef, i32 3, 0
  %11 = insertvalue { i32, %struct.Shape* } %10, %struct.Shape* %9, 1
  ret { i32, %struct.Shape* } %11

if.end.1:
  %12 = icmp eq i32 %k, 2
  br i1 %12, label %if.then.2, label %if.end.2

if.then.2:
  %13 = call i8* @nish_alloc_struct(i64 4)
  %14 = bitcast i8* %13 to %struct.B*
  call void @B.constructor(%struct.B* %14, i32 2)
  %15 = bitcast %struct.B* %14 to %struct.Shape*
  %16 = insertvalue { i32, %struct.Shape* } undef, i32 2, 0
  %17 = insertvalue { i32, %struct.Shape* } %16, %struct.Shape* %15, 1
  ret { i32, %struct.Shape* } %17

if.end.2:
  %18 = call i8* @nish_alloc_struct(i64 4)
  %19 = bitcast i8* %18 to %struct.A*
  call void @A.constructor(%struct.A* %19, i32 1)
  %20 = bitcast %struct.A* %19 to %struct.Shape*
  %21 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %22 = insertvalue { i32, %struct.Shape* } %21, %struct.Shape* %20, 1
  ret { i32, %struct.Shape* } %22
}

define internal void @A.constructor(%struct.A* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %side) #0 {
entry:
  %0 = getelementptr inbounds %struct.A, %struct.A* %this, i32 0, i32 0
  store i32 %side, i32* %0, align 4
  ret void
}

define internal noundef i32 @A.area(%struct.A* noundef nonnull readonly align 8 dereferenceable(4) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.A, %struct.A* %this, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  ret i32 %1
}

define internal void @B.constructor(%struct.B* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %side) #0 {
entry:
  %0 = getelementptr inbounds %struct.B, %struct.B* %this, i32 0, i32 0
  store i32 %side, i32* %0, align 4
  ret void
}

define internal noundef i32 @B.area(%struct.B* noundef nonnull readonly align 8 dereferenceable(4) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.B, %struct.B* %this, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  ret i32 %1
}

define internal void @C.constructor(%struct.C* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %side) #0 {
entry:
  %0 = getelementptr inbounds %struct.C, %struct.C* %this, i32 0, i32 0
  store i32 %side, i32* %0, align 4
  ret void
}

define internal noundef i32 @C.area(%struct.C* noundef nonnull readonly align 8 dereferenceable(4) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.C, %struct.C* %this, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  ret i32 %1
}

define noundef i32 @nish_main() #0 {
entry:
  %k.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  store i32 0, i32* %k.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %k.addr, align 4
  %1 = icmp slt i32 %0, 4
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %3 = load i8*, i8** %2, align 8
  %4 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %5 = load i64, i64* %4, align 8
  %6 = load i32, i32* %k.addr, align 4
  %7 = call { i32, %struct.Shape* } @pick(i32 %6)
  %8 = call i32 @$dyn.0.Shape.area.0({ i32, %struct.Shape* } %7)
  %9 = call i8* @nish_str_from_i32(i32 %8)
  call void @nish_print(i8* %9)
  %10 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %11 = load i8*, i8** %10, align 8
  %12 = icmp eq i8* %11, %3
  br i1 %12, label %pass.rewind, label %pass.free

pass.rewind:
  %13 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %5, i64* %13, align 8
  br label %pass.done

pass.free:
  %14 = ptrtoint i8* %3 to i64
  %15 = add i64 %14, %5
  call void @nish_arena_release(i64 %15)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %16 = load i32, i32* %k.addr, align 4
  %17 = add nsw i32 %16, 1
  store i32 %17, i32* %k.addr, align 4
  br label %for.cond

for.end:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal void @Box$i64.constructor(%struct.Box$i64* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %side) #0 {
entry:
  %0 = getelementptr inbounds %struct.Box$i64, %struct.Box$i64* %this, i32 0, i32 0
  store i32 %side, i32* %0, align 4
  ret void
}

define internal noundef i32 @Box$i64.area(%struct.Box$i64* noundef nonnull readonly align 8 dereferenceable(4) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.Box$i64, %struct.Box$i64* %this, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  ret i32 %1
}

define internal noundef i32 @$dyn.0.Shape.area.0({ i32, %struct.Shape* } noundef %this) #1 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %this, 0
  switch i32 %0, label %sw.default [
    i32 1, label %sw.case
    i32 2, label %sw.case.1
    i32 3, label %sw.case.2
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Shape* } %this, 1
  %2 = bitcast %struct.Shape* %1 to %struct.A*
  %3 = call i32 @A.area(%struct.A* %2)
  ret i32 %3

sw.case.1:
  %4 = extractvalue { i32, %struct.Shape* } %this, 1
  %5 = bitcast %struct.Shape* %4 to %struct.B*
  %6 = call i32 @B.area(%struct.B* %5)
  ret i32 %6

sw.case.2:
  %7 = extractvalue { i32, %struct.Shape* } %this, 1
  %8 = bitcast %struct.Shape* %7 to %struct.C*
  %9 = call i32 @C.area(%struct.C* %8)
  ret i32 %9

sw.default:
  %10 = extractvalue { i32, %struct.Shape* } %this, 1
  %11 = bitcast %struct.Shape* %10 to %struct.Box$i64*
  %12 = call i32 @Box$i64.area(%struct.Box$i64* %11)
  ret i32 %12
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
