%struct.Shape = type {}
%struct.A = type {}
%struct.B = type {}
%struct.C = type {}
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_argv = external global %struct.nish_array*, align 8
@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare void @nish_argv_init(i32 noundef, i8** noundef nocapture readonly) #2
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

define internal noundef i32 @A.id(%struct.A* noundef nonnull readonly align 8 nocapture %this, i32 noundef %k) #0 {
entry:
  %0 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 100, i32 %k)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @B.id(%struct.B* noundef nonnull readonly align 8 nocapture %this, i32 noundef %k) #0 {
entry:
  %0 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 200, i32 %k)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @C.id(%struct.C* noundef nonnull readonly align 8 nocapture %this, i32 noundef %k) #0 {
entry:
  %0 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 300, i32 %k)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @twice(i32 noundef %x) #0 {
entry:
  %0 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %x, i32 2)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define internal noundef i32 @thrice(i32 noundef %x) #0 {
entry:
  %0 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %x, i32 3)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define noundef i32 @nish_main() #0 {
entry:
  %n.addr = alloca i32, align 4
  %r.addr = alloca i32, align 4
  %s.addr = alloca i32, align 4
  %A.obj = alloca %struct.A, align 8
  %B.obj = alloca %struct.B, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = load %struct.nish_array*, %struct.nish_array** @nish_argv, align 8
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = trunc i64 %2 to i32
  store i32 %3, i32* %n.addr, align 4
  store i32 1, i32* %r.addr, align 4
  %4 = load i32, i32* %n.addr, align 4
  %5 = icmp sgt i32 %4, 5
  br i1 %5, label %if.then, label %if.end

if.then:
  store i32 2, i32* %r.addr, align 4
  br label %if.end

if.end:
  store i32 2, i32* %s.addr, align 4
  %6 = load i32, i32* %n.addr, align 4
  %7 = icmp sgt i32 %6, 6
  br i1 %7, label %if.then.1, label %if.end.1

if.then.1:
  store i32 1, i32* %s.addr, align 4
  br label %if.end.1

if.end.1:
  %8 = load i32, i32* %r.addr, align 4
  %9 = bitcast %struct.A* %A.obj to %struct.Shape*
  %10 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %11 = insertvalue { i32, %struct.Shape* } %10, %struct.Shape* %9, 1
  %12 = call i32 @over$fn.ref.0(i32 %8, { i32, %struct.Shape* } %11)
  %13 = call i8* @nish_str_from_i32(i32 %12)
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %15 = load i32, i32* %s.addr, align 4
  %16 = bitcast %struct.B* %B.obj to %struct.Shape*
  %17 = insertvalue { i32, %struct.Shape* } undef, i32 2, 0
  %18 = insertvalue { i32, %struct.Shape* } %17, %struct.Shape* %16, 1
  %19 = call i32 @over$fn.ref.0(i32 %15, { i32, %struct.Shape* } %18)
  %20 = call i8* @nish_str_from_i32(i32 %19)
  %21 = call i8* @nish_str_concat(i8* %14, i8* %20)
  %22 = call i8* @nish_str_concat(i8* %21, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %23 = load i32, i32* %r.addr, align 4
  %24 = call i8* @nish_alloc_struct(i64 0)
  %25 = bitcast i8* %24 to %struct.A*
  %26 = bitcast %struct.A* %25 to %struct.Shape*
  %27 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %28 = insertvalue { i32, %struct.Shape* } %27, %struct.Shape* %26, 1
  %29 = call i32 @local$fn.ref.0(i32 %23, { i32, %struct.Shape* } %28)
  %30 = call i8* @nish_str_from_i32(i32 %29)
  %31 = call i8* @nish_str_concat(i8* %22, i8* %30)
  %32 = call i8* @nish_str_concat(i8* %31, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %33 = load i32, i32* %s.addr, align 4
  %34 = call i8* @nish_alloc_struct(i64 0)
  %35 = bitcast i8* %34 to %struct.B*
  %36 = bitcast %struct.B* %35 to %struct.Shape*
  %37 = insertvalue { i32, %struct.Shape* } undef, i32 2, 0
  %38 = insertvalue { i32, %struct.Shape* } %37, %struct.Shape* %36, 1
  %39 = call i32 @local$fn.ref.0(i32 %33, { i32, %struct.Shape* } %38)
  %40 = call i8* @nish_str_from_i32(i32 %39)
  %41 = call i8* @nish_str_concat(i8* %32, i8* %40)
  call void @nish_print(i8* %41)
  %42 = load i32, i32* %r.addr, align 4
  %43 = call i8* @nish_alloc_struct(i64 0)
  %44 = bitcast i8* %43 to %struct.A*
  %45 = bitcast %struct.A* %44 to %struct.Shape*
  %46 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %47 = insertvalue { i32, %struct.Shape* } %46, %struct.Shape* %45, 1
  %48 = call { i32, %struct.Shape* } @back$fn.ref.0(i32 %42, { i32, %struct.Shape* } %47)
  %49 = call i32 @$dyn.0.Shape.id.0({ i32, %struct.Shape* } %48, i32 4)
  %50 = call i8* @nish_str_from_i32(i32 %49)
  %51 = call i8* @nish_str_concat(i8* %50, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %52 = load i32, i32* %s.addr, align 4
  %53 = call i8* @nish_alloc_struct(i64 0)
  %54 = bitcast i8* %53 to %struct.B*
  %55 = bitcast %struct.B* %54 to %struct.Shape*
  %56 = insertvalue { i32, %struct.Shape* } undef, i32 2, 0
  %57 = insertvalue { i32, %struct.Shape* } %56, %struct.Shape* %55, 1
  %58 = call { i32, %struct.Shape* } @back$fn.ref.0(i32 %52, { i32, %struct.Shape* } %57)
  %59 = call i32 @$dyn.0.Shape.id.1({ i32, %struct.Shape* } %58, i32 4)
  %60 = call i8* @nish_str_from_i32(i32 %59)
  %61 = call i8* @nish_str_concat(i8* %51, i8* %60)
  call void @nish_print(i8* %61)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal noundef i32 @over$fn.ref.0(i32 noundef %f, { i32, %struct.Shape* } noundef %s) #0 {
entry:
  %0 = call i32 @$dyn.0.Shape.id.2({ i32, %struct.Shape* } %s, i32 1)
  %1 = call i32 @$ref.0.fr1.i32.i32.0(i32 %f, i32 %0)
  ret i32 %1
}

define internal noundef i32 @local$fn.ref.0(i32 noundef %f, { i32, %struct.Shape* } noundef %s) #0 {
entry:
  %t.addr = alloca { i32, %struct.Shape* }, align 8
  store { i32, %struct.Shape* } %s, { i32, %struct.Shape* }* %t.addr, align 8
  %0 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %t.addr, align 8
  %1 = call i32 @$dyn.0.Shape.id.2({ i32, %struct.Shape* } %0, i32 1)
  %2 = call i32 @$ref.0.fr1.i32.i32.0(i32 %f, i32 %1)
  ret i32 %2
}

define internal noundef { i32, %struct.Shape* } @back$fn.ref.0(i32 noundef %f, { i32, %struct.Shape* } noundef %s) #0 {
entry:
  %0 = call i32 @$ref.0.fr1.i32.i32.0(i32 %f, i32 1)
  %1 = icmp sgt i32 %0, 9
  br i1 %1, label %cond.true, label %cond.false

cond.true:
  %2 = call i8* @nish_alloc_struct(i64 0)
  %3 = bitcast i8* %2 to %struct.C*
  %4 = bitcast %struct.C* %3 to %struct.Shape*
  %5 = insertvalue { i32, %struct.Shape* } undef, i32 3, 0
  %6 = insertvalue { i32, %struct.Shape* } %5, %struct.Shape* %4, 1
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %7 = phi { i32, %struct.Shape* } [ %6, %cond.true ], [ %s, %cond.false ]
  ret { i32, %struct.Shape* } %7
}

define internal noundef i32 @$dyn.0.Shape.id.0({ i32, %struct.Shape* } noundef %this, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %this, 0
  switch i32 %0, label %sw.default [
    i32 1, label %sw.case
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Shape* } %this, 1
  %2 = bitcast %struct.Shape* %1 to %struct.A*
  %3 = call i32 @A.id(%struct.A* %2, i32 %$a0)
  ret i32 %3

sw.default:
  %4 = extractvalue { i32, %struct.Shape* } %this, 1
  %5 = bitcast %struct.Shape* %4 to %struct.C*
  %6 = call i32 @C.id(%struct.C* %5, i32 %$a0)
  ret i32 %6
}

define internal noundef i32 @$dyn.0.Shape.id.1({ i32, %struct.Shape* } noundef %this, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %this, 0
  switch i32 %0, label %sw.default [
    i32 2, label %sw.case
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Shape* } %this, 1
  %2 = bitcast %struct.Shape* %1 to %struct.B*
  %3 = call i32 @B.id(%struct.B* %2, i32 %$a0)
  ret i32 %3

sw.default:
  %4 = extractvalue { i32, %struct.Shape* } %this, 1
  %5 = bitcast %struct.Shape* %4 to %struct.C*
  %6 = call i32 @C.id(%struct.C* %5, i32 %$a0)
  ret i32 %6
}

define internal noundef i32 @$dyn.0.Shape.id.2({ i32, %struct.Shape* } noundef %this, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %this, 0
  switch i32 %0, label %sw.default [
    i32 1, label %sw.case
    i32 2, label %sw.case.1
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Shape* } %this, 1
  %2 = bitcast %struct.Shape* %1 to %struct.A*
  %3 = call i32 @A.id(%struct.A* %2, i32 %$a0)
  ret i32 %3

sw.case.1:
  %4 = extractvalue { i32, %struct.Shape* } %this, 1
  %5 = bitcast %struct.Shape* %4 to %struct.B*
  %6 = call i32 @B.id(%struct.B* %5, i32 %$a0)
  ret i32 %6

sw.default:
  %7 = extractvalue { i32, %struct.Shape* } %this, 1
  %8 = bitcast %struct.Shape* %7 to %struct.C*
  %9 = call i32 @C.id(%struct.C* %8, i32 %$a0)
  ret i32 %9
}

define internal noundef i32 @$ref.0.fr1.i32.i32.0(i32 noundef %$t, i32 noundef %$a0) #0 {
entry:
  switch i32 %$t, label %sw.default [
    i32 1, label %sw.case
  ]

sw.case:
  %0 = tail call i32 @twice(i32 %$a0)
  ret i32 %0

sw.default:
  %1 = tail call i32 @thrice(i32 %$a0)
  ret i32 %1
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  call void @nish_argv_init(i32 %argc, i8** %argv)
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!11, !12, !13, !14, !15}
!0 = !{!"nish array"}
!1 = !{!"header", !0}
!2 = !{!"elements", !0}
!3 = !{!1}
!4 = !{!2}
!5 = !{!"nish TBAA"}
!6 = !{!"omnipotent char", !5, i64 0}
!7 = !{!"header i64", !6, i64 0}
!8 = !{!"header ptr", !6, i64 0}
!9 = !{!"array header", !7, i64 0, !7, i64 8, !8, i64 16}
!10 = !{!9, !7, i64 0}
!11 = !{i32 8, !"cf-protection-branch", i32 1}
!12 = !{i32 8, !"cf-protection-return", i32 1}
!13 = !{i32 8, !"branch-target-enforcement", i32 1}
!14 = !{i32 8, !"sign-return-address", i32 1}
!15 = !{i32 4, !"probe-stack", !"inline-asm"}
