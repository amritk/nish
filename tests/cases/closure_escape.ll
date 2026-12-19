%struct.P = type { i32 }
%struct.Holder = type { { i32, [1 x i64] } }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0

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

define internal void @Holder.constructor(%struct.Holder* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, { i32, [1 x i64] } noundef %g) #0 {
entry:
  %0 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 0
  store { i32, [1 x i64] } %g, { i32, [1 x i64] }* %0, align 8, !tbaa !4
  ret void
}

define internal noundef i32 @zero() #1 {
entry:
  ret i32 0
}

define internal void @hold(%struct.Holder* noundef nonnull align 8 dereferenceable(16) nocapture %h, i32 noundef %n) #0 {
entry:
  %p.addr = alloca %struct.P*, align 8
  %0 = call i8* @nish_alloc_struct(i64 4)
  %1 = bitcast i8* %0 to %struct.P*
  %2 = getelementptr inbounds %struct.P, %struct.P* %1, i32 0, i32 0
  store i32 4, i32* %2, align 4, !tbaa !7
  store %struct.P* %1, %struct.P** %p.addr, align 8
  %3 = load %struct.P*, %struct.P** %p.addr, align 8
  %4 = getelementptr inbounds %struct.P, %struct.P* %3, i32 0, i32 0
  store i32 %n, i32* %4, align 4, !tbaa !7
  %5 = insertvalue { i32, [1 x i64] } zeroinitializer, i32 2, 0
  %6 = load %struct.P*, %struct.P** %p.addr, align 8
  %7 = ptrtoint %struct.P* %6 to i64
  %8 = insertvalue { i32, [1 x i64] } %5, i64 %7, 1, 0
  %9 = getelementptr inbounds %struct.Holder, %struct.Holder* %h, i32 0, i32 0
  store { i32, [1 x i64] } %8, { i32, [1 x i64] }* %9, align 8, !tbaa !4
  ret void
}

define internal noundef i32 @smash(i32 noundef %n) #1 {
entry:
  %q.addr = alloca %struct.P*, align 8
  %P.obj = alloca %struct.P, align 8
  %r.addr = alloca %struct.P*, align 8
  %P.obj.1 = alloca %struct.P, align 8
  %0 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 4, i32* %0, align 4, !tbaa !7
  store %struct.P* %P.obj, %struct.P** %q.addr, align 8
  %1 = load %struct.P*, %struct.P** %q.addr, align 8
  %2 = getelementptr inbounds %struct.P, %struct.P* %1, i32 0, i32 0
  store i32 %n, i32* %2, align 4, !tbaa !7
  %3 = getelementptr inbounds %struct.P, %struct.P* %P.obj.1, i32 0, i32 0
  store i32 4, i32* %3, align 4, !tbaa !7
  store %struct.P* %P.obj.1, %struct.P** %r.addr, align 8
  %4 = load %struct.P*, %struct.P** %r.addr, align 8
  %5 = getelementptr inbounds %struct.P, %struct.P* %4, i32 0, i32 0
  store i32 %n, i32* %5, align 4, !tbaa !7
  %6 = load %struct.P*, %struct.P** %q.addr, align 8
  %7 = getelementptr inbounds %struct.P, %struct.P* %6, i32 0, i32 0
  %8 = load i32, i32* %7, align 4, !tbaa !7
  %9 = load %struct.P*, %struct.P** %r.addr, align 8
  %10 = getelementptr inbounds %struct.P, %struct.P* %9, i32 0, i32 0
  %11 = load i32, i32* %10, align 4, !tbaa !7
  %12 = icmp eq i32 %8, %11
  br i1 %12, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %13 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  ret i32 %13
}

define noundef i32 @nish_main() #0 {
entry:
  %h.addr = alloca %struct.Holder*, align 8
  %Holder.obj = alloca %struct.Holder, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @Holder.constructor(%struct.Holder* %Holder.obj, { i32, [1 x i64] } { i32 1, [1 x i64] zeroinitializer })
  store %struct.Holder* %Holder.obj, %struct.Holder** %h.addr, align 8
  %0 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  call void @hold(%struct.Holder* %0, i32 7)
  %1 = call i32 @smash(i32 100)
  %2 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %3 = getelementptr inbounds %struct.Holder, %struct.Holder* %2, i32 0, i32 0
  %4 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %3, align 8, !tbaa !4
  %5 = call i32 @$ref.0.fr0.i32.0({ i32, [1 x i64] } %4)
  %6 = call i8* @nish_str_from_i32(i32 %5)
  call void @nish_print(i8* %6)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal noundef i32 @hold$arrow0(%struct.P* noundef nonnull readonly align 8 dereferenceable(4) nocapture %p) #2 {
entry:
  %0 = getelementptr inbounds %struct.P, %struct.P* %p, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !7
  ret i32 %1
}

define internal noundef i32 @$ref.0.fr0.i32.0({ i32, [1 x i64] } %$env) #2 {
entry:
  %$t = extractvalue { i32, [1 x i64] } %$env, 0
  switch i32 %$t, label %sw.default [
    i32 1, label %sw.case
  ]

sw.case:
  %0 = tail call i32 @zero()
  ret i32 %0

sw.default:
  %1 = extractvalue { i32, [1 x i64] } %$env, 1, 0
  %2 = inttoptr i64 %1 to %struct.P*
  %3 = call i32 @hold$arrow0(%struct.P* %2)
  ret i32 %3
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #3 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!8, !9, !10, !11, !12}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"{ i32, [1 x i64] }", !1, i64 0}
!3 = !{!"Holder", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"i32", !1, i64 0}
!6 = !{!"P", !5, i64 0}
!7 = !{!6, !5, i64 0}
!8 = !{i32 8, !"cf-protection-branch", i32 1}
!9 = !{i32 8, !"cf-protection-return", i32 1}
!10 = !{i32 8, !"branch-target-enforcement", i32 1}
!11 = !{i32 8, !"sign-return-address", i32 1}
!12 = !{i32 4, !"probe-stack", !"inline-asm"}
