%struct.Shape = type {}
%struct.Square = type { i32 }
%struct.Rect = type { i32, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #2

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

define internal noundef { i32, %struct.Shape* } @pick(i1 noundef zeroext %wide, %struct.Square* noundef nonnull align 8 dereferenceable(4) %s, %struct.Rect* noundef nonnull align 8 dereferenceable(8) %r) #2 {
entry:
  br i1 %wide, label %if.then, label %if.end

if.then:
  %0 = bitcast %struct.Rect* %r to %struct.Shape*
  %1 = insertvalue { i32, %struct.Shape* } undef, i32 2, 0
  %2 = insertvalue { i32, %struct.Shape* } %1, %struct.Shape* %0, 1
  ret { i32, %struct.Shape* } %2

if.end:
  %3 = bitcast %struct.Square* %s to %struct.Shape*
  %4 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %5 = insertvalue { i32, %struct.Shape* } %4, %struct.Shape* %3, 1
  ret { i32, %struct.Shape* } %5
}

define void @nish_main() #0 {
entry:
  %s.addr = alloca %struct.Square*, align 8
  %twin.addr = alloca %struct.Square*, align 8
  %r.addr = alloca %struct.Rect*, align 8
  %a.addr = alloca { i32, %struct.Shape* }, align 8
  %b.addr = alloca { i32, %struct.Shape* }, align 8
  %c.addr = alloca { i32, %struct.Shape* }, align 8
  %d.addr = alloca { i32, %struct.Shape* }, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 4)
  %1 = bitcast i8* %0 to %struct.Square*
  call void @Square.constructor(%struct.Square* %1, i32 3)
  store %struct.Square* %1, %struct.Square** %s.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 4)
  %3 = bitcast i8* %2 to %struct.Square*
  call void @Square.constructor(%struct.Square* %3, i32 3)
  store %struct.Square* %3, %struct.Square** %twin.addr, align 8
  %4 = call i8* @nish_alloc_struct(i64 8)
  %5 = bitcast i8* %4 to %struct.Rect*
  call void @Rect.constructor(%struct.Rect* %5, i32 2, i32 5)
  store %struct.Rect* %5, %struct.Rect** %r.addr, align 8
  %6 = load %struct.Square*, %struct.Square** %s.addr, align 8
  %7 = load %struct.Rect*, %struct.Rect** %r.addr, align 8
  %8 = call { i32, %struct.Shape* } @pick(i1 false, %struct.Square* %6, %struct.Rect* %7)
  store { i32, %struct.Shape* } %8, { i32, %struct.Shape* }* %a.addr, align 8
  %9 = load %struct.Square*, %struct.Square** %s.addr, align 8
  %10 = load %struct.Rect*, %struct.Rect** %r.addr, align 8
  %11 = call { i32, %struct.Shape* } @pick(i1 false, %struct.Square* %9, %struct.Rect* %10)
  store { i32, %struct.Shape* } %11, { i32, %struct.Shape* }* %b.addr, align 8
  %12 = load %struct.Square*, %struct.Square** %s.addr, align 8
  %13 = load %struct.Rect*, %struct.Rect** %r.addr, align 8
  %14 = call { i32, %struct.Shape* } @pick(i1 true, %struct.Square* %12, %struct.Rect* %13)
  store { i32, %struct.Shape* } %14, { i32, %struct.Shape* }* %c.addr, align 8
  %15 = load %struct.Square*, %struct.Square** %twin.addr, align 8
  %16 = load %struct.Rect*, %struct.Rect** %r.addr, align 8
  %17 = call { i32, %struct.Shape* } @pick(i1 false, %struct.Square* %15, %struct.Rect* %16)
  store { i32, %struct.Shape* } %17, { i32, %struct.Shape* }* %d.addr, align 8
  %18 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %a.addr, align 8
  %19 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %b.addr, align 8
  %20 = extractvalue { i32, %struct.Shape* } %18, 1
  %21 = extractvalue { i32, %struct.Shape* } %19, 1
  %22 = icmp eq %struct.Shape* %20, %21
  %23 = extractvalue { i32, %struct.Shape* } %18, 0
  %24 = extractvalue { i32, %struct.Shape* } %19, 0
  %25 = icmp eq i32 %23, %24
  %26 = and i1 %22, %25
  %27 = select i1 %26, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %27)
  %28 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %a.addr, align 8
  %29 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %c.addr, align 8
  %30 = extractvalue { i32, %struct.Shape* } %28, 1
  %31 = extractvalue { i32, %struct.Shape* } %29, 1
  %32 = icmp eq %struct.Shape* %30, %31
  %33 = extractvalue { i32, %struct.Shape* } %28, 0
  %34 = extractvalue { i32, %struct.Shape* } %29, 0
  %35 = icmp eq i32 %33, %34
  %36 = and i1 %32, %35
  %37 = select i1 %36, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %37)
  %38 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %a.addr, align 8
  %39 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %c.addr, align 8
  %40 = extractvalue { i32, %struct.Shape* } %38, 1
  %41 = extractvalue { i32, %struct.Shape* } %39, 1
  %42 = icmp ne %struct.Shape* %40, %41
  %43 = extractvalue { i32, %struct.Shape* } %38, 0
  %44 = extractvalue { i32, %struct.Shape* } %39, 0
  %45 = icmp ne i32 %43, %44
  %46 = or i1 %42, %45
  %47 = select i1 %46, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %47)
  %48 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %a.addr, align 8
  %49 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %d.addr, align 8
  %50 = extractvalue { i32, %struct.Shape* } %48, 1
  %51 = extractvalue { i32, %struct.Shape* } %49, 1
  %52 = icmp eq %struct.Shape* %50, %51
  %53 = extractvalue { i32, %struct.Shape* } %48, 0
  %54 = extractvalue { i32, %struct.Shape* } %49, 0
  %55 = icmp eq i32 %53, %54
  %56 = and i1 %52, %55
  %57 = select i1 %56, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %57)
  %58 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %a.addr, align 8
  %59 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %b.addr, align 8
  %60 = extractvalue { i32, %struct.Shape* } %58, 1
  %61 = extractvalue { i32, %struct.Shape* } %59, 1
  %62 = icmp ne %struct.Shape* %60, %61
  %63 = extractvalue { i32, %struct.Shape* } %58, 0
  %64 = extractvalue { i32, %struct.Shape* } %59, 0
  %65 = icmp ne i32 %63, %64
  %66 = or i1 %62, %65
  %67 = select i1 %66, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %67)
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
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
