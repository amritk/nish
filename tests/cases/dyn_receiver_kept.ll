%struct.Shape = type {}
%struct.A = type { i32 }
%struct.B = type {}
%struct.Holder = type { %struct.A*, %struct.B*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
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

define internal void @A.constructor(%struct.A* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %n) #0 {
entry:
  %0 = getelementptr inbounds %struct.A, %struct.A* %this, i32 0, i32 0
  store i32 %n, i32* %0, align 4
  ret void
}

define internal void @A.hold(%struct.A* noundef nonnull align 8 dereferenceable(4) %this, %struct.Holder* noundef nonnull align 8 dereferenceable(24) nocapture %h) #0 {
entry:
  %0 = getelementptr inbounds %struct.Holder, %struct.Holder* %h, i32 0, i32 0
  store %struct.A* %this, %struct.A** %0, align 8, !tbaa !5
  ret void
}

define internal void @B.hold(%struct.B* noundef nonnull align 8 %this, %struct.Holder* noundef nonnull align 8 dereferenceable(24) nocapture %h) #1 {
entry:
  %0 = getelementptr inbounds %struct.Holder, %struct.Holder* %h, i32 0, i32 2
  %1 = load i32, i32* %0, align 4, !tbaa !6
  %2 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1, i32 1)
  %3 = extractvalue { i32, i1 } %2, 0
  %4 = extractvalue { i32, i1 } %2, 1
  br i1 %4, label %ovf.fail, label %ovf.ok

ovf.ok:
  %5 = getelementptr inbounds %struct.Holder, %struct.Holder* %h, i32 0, i32 2
  store i32 %3, i32* %5, align 4, !tbaa !6
  %6 = getelementptr inbounds %struct.Holder, %struct.Holder* %h, i32 0, i32 1
  store %struct.B* %this, %struct.B** %6, align 8, !tbaa !7
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @viaDyn({ i32, %struct.Shape* } noundef %s, %struct.Holder* noundef nonnull align 8 dereferenceable(24) nocapture %h) #1 {
entry:
  call void @$dyn.0.Shape.hold.0({ i32, %struct.Shape* } %s, %struct.Holder* %h)
  ret void
}

define internal void @fill(%struct.Holder* noundef nonnull align 8 dereferenceable(24) nocapture %h, i32 noundef %n) #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 4)
  %1 = bitcast i8* %0 to %struct.A*
  call void @A.constructor(%struct.A* %1, i32 %n)
  %2 = bitcast %struct.A* %1 to %struct.Shape*
  %3 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %4 = insertvalue { i32, %struct.Shape* } %3, %struct.Shape* %2, 1
  call void @viaDyn({ i32, %struct.Shape* } %4, %struct.Holder* %h)
  ret void
}

define internal noundef i32 @churn(i32 noundef %n) #0 {
entry:
  %xs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !11, !noalias !12, !tbaa !17
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %xs.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, %n
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %9 = load i64, i64* %8, align 8, !alias.scope !11, !noalias !12, !tbaa !17
  %10 = icmp eq i64 %7, %9
  br i1 %10, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 4)
  br label %push.store

push.store:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %13 = bitcast i8* %12 to i32*
  %14 = getelementptr inbounds i32, i32* %13, i64 %7
  store i32 -7, i32* %14, align 4, !alias.scope !12, !noalias !11, !tbaa !20
  %15 = add i64 %7, 1
  store i64 %15, i64* %6, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %16 = trunc i64 %15 to i32
  br label %for.inc

for.inc:
  %17 = load i32, i32* %i.addr, align 4
  %18 = add nsw i32 %17, 1
  store i32 %18, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %19 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %22 = trunc i64 %21 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %22
}

define noundef i32 @nish_main() #1 {
entry:
  %h.addr = alloca %struct.Holder*, align 8
  %Holder.obj = alloca %struct.Holder, align 8
  %c.addr = alloca i32, align 4
  %it.addr = alloca %struct.A*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Holder, %struct.Holder* %Holder.obj, i32 0, i32 0
  store %struct.A* null, %struct.A** %0, align 8, !tbaa !5
  %1 = getelementptr inbounds %struct.Holder, %struct.Holder* %Holder.obj, i32 0, i32 1
  store %struct.B* null, %struct.B** %1, align 8, !tbaa !7
  %2 = getelementptr inbounds %struct.Holder, %struct.Holder* %Holder.obj, i32 0, i32 2
  store i32 0, i32* %2, align 4, !tbaa !6
  store %struct.Holder* %Holder.obj, %struct.Holder** %h.addr, align 8
  %3 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  call void @fill(%struct.Holder* %3, i32 42)
  %4 = call i32 @churn(i32 100)
  store i32 %4, i32* %c.addr, align 4
  %5 = call i8* @nish_alloc_struct(i64 0)
  %6 = bitcast i8* %5 to %struct.B*
  %7 = bitcast %struct.B* %6 to %struct.Shape*
  %8 = insertvalue { i32, %struct.Shape* } undef, i32 2, 0
  %9 = insertvalue { i32, %struct.Shape* } %8, %struct.Shape* %7, 1
  %10 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  call void @viaDyn({ i32, %struct.Shape* } %9, %struct.Holder* %10)
  %11 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %12 = getelementptr inbounds %struct.Holder, %struct.Holder* %11, i32 0, i32 0
  %13 = load %struct.A*, %struct.A** %12, align 8, !tbaa !5
  store %struct.A* %13, %struct.A** %it.addr, align 8
  %14 = load %struct.A*, %struct.A** %it.addr, align 8
  %15 = icmp eq %struct.A* %14, null
  br i1 %15, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %16 = load %struct.A*, %struct.A** %it.addr, align 8
  %17 = getelementptr inbounds %struct.A, %struct.A* %16, i32 0, i32 0
  %18 = load i32, i32* %17, align 4
  %19 = call i8* @nish_str_from_i32(i32 %18)
  %20 = call i8* @nish_str_concat(i8* %19, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %21 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %22 = getelementptr inbounds %struct.Holder, %struct.Holder* %21, i32 0, i32 2
  %23 = load i32, i32* %22, align 4, !tbaa !6
  %24 = call i8* @nish_str_from_i32(i32 %23)
  %25 = call i8* @nish_str_concat(i8* %20, i8* %24)
  %26 = call i8* @nish_str_concat(i8* %25, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %27 = load i32, i32* %c.addr, align 4
  %28 = call i8* @nish_str_from_i32(i32 %27)
  %29 = call i8* @nish_str_concat(i8* %26, i8* %28)
  call void @nish_print(i8* %29)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal void @$dyn.0.Shape.hold.0({ i32, %struct.Shape* } noundef %this, %struct.Holder* noundef nonnull align 8 dereferenceable(24) nocapture %$a0) #1 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %this, 0
  switch i32 %0, label %sw.default [
    i32 1, label %sw.case
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Shape* } %this, 1
  %2 = bitcast %struct.Shape* %1 to %struct.A*
  call void @A.hold(%struct.A* %2, %struct.Holder* %$a0)
  ret void

sw.default:
  %3 = extractvalue { i32, %struct.Shape* } %this, 1
  %4 = bitcast %struct.Shape* %3 to %struct.B*
  call void @B.hold(%struct.B* %4, %struct.Holder* %$a0)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!21, !22, !23, !24, !25}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"i32", !1, i64 0}
!4 = !{!"Holder", !2, i64 0, !2, i64 8, !3, i64 16}
!5 = !{!4, !2, i64 0}
!6 = !{!4, !3, i64 16}
!7 = !{!4, !2, i64 8}
!8 = !{!"nish array"}
!9 = !{!"header", !8}
!10 = !{!"elements", !8}
!11 = !{!9}
!12 = !{!10}
!13 = !{!"header i64", !1, i64 0}
!14 = !{!"header ptr", !1, i64 0}
!15 = !{!"array header", !13, i64 0, !13, i64 8, !14, i64 16}
!16 = !{!15, !13, i64 0}
!17 = !{!15, !13, i64 8}
!18 = !{!15, !14, i64 16}
!19 = !{!"element i32", !1, i64 0}
!20 = !{!19, !19, i64 0}
!21 = !{i32 8, !"cf-protection-branch", i32 1}
!22 = !{i32 8, !"cf-protection-return", i32 1}
!23 = !{i32 8, !"branch-target-enforcement", i32 1}
!24 = !{i32 8, !"sign-return-address", i32 1}
!25 = !{i32 4, !"probe-stack", !"inline-asm"}
