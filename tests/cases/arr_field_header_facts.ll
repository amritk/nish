%struct.Out = type { %struct.nish_array*, i32, i1 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"array length out of range\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_panic_index(i64 noundef, i64 noundef) #3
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

define void @Out.constructor(%struct.Out* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, i32 noundef %size) #0 {
entry:
  %0 = getelementptr inbounds %struct.Out, %struct.Out* %this, i32 0, i32 1
  store i32 0, i32* %0, align 4, !tbaa !6
  %1 = getelementptr inbounds %struct.Out, %struct.Out* %this, i32 0, i32 2
  store i1 false, i1* %1, align 1, !tbaa !7
  %2 = sext i32 %size to i64
  %3 = icmp ule i64 %2, 2147483647
  br i1 %3, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.0 to i8*))
  unreachable

len.ok:
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_array*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 %2, i64* %6, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  store i64 %2, i64* %7, align 8, !alias.scope !11, !noalias !12, !tbaa !17
  %8 = call i8* @nish_alloc_struct(i64 %2)
  call void @llvm.memset.p0i8.i64(i8* align 8 %8, i8 0, i64 %2, i1 false), !alias.scope !12, !noalias !11
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  store i8* %8, i8** %9, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %10 = getelementptr inbounds %struct.Out, %struct.Out* %this, i32 0, i32 0
  store %struct.nish_array* %5, %struct.nish_array** %10, align 8, !tbaa !19
  ret void
}

define noundef zeroext i1 @Out.room(%struct.Out* noundef nonnull align 8 dereferenceable(16) nocapture %this, i32 noundef %n) #0 {
entry:
  %0 = getelementptr inbounds %struct.Out, %struct.Out* %this, i32 0, i32 1
  %1 = load i32, i32* %0, align 4, !tbaa !6
  %2 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1, i32 %n)
  %3 = extractvalue { i32, i1 } %2, 0
  %4 = extractvalue { i32, i1 } %2, 1
  br i1 %4, label %ovf.fail, label %ovf.ok

ovf.ok:
  %5 = getelementptr inbounds %struct.Out, %struct.Out* %this, i32 0, i32 0
  %6 = load %struct.nish_array*, %struct.nish_array** %5, align 8, !tbaa !19, !nonnull !20, !dereferenceable !21, !align !22
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %9 = trunc i64 %8 to i32
  %10 = icmp sle i32 %3, %9
  br i1 %10, label %if.then, label %if.end

if.then:
  ret i1 true

if.end:
  %11 = getelementptr inbounds %struct.Out, %struct.Out* %this, i32 0, i32 2
  store i1 true, i1* %11, align 1, !tbaa !7
  ret i1 false

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define void @Out.byte(%struct.Out* noundef nonnull align 8 dereferenceable(16) nocapture %this, i32 noundef %c) #0 {
entry:
  %0 = call i1 @Out.room(%struct.Out* %this, i32 1)
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = getelementptr inbounds %struct.Out, %struct.Out* %this, i32 0, i32 0
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8, !tbaa !19, !nonnull !20, !dereferenceable !21, !align !22
  %3 = getelementptr inbounds %struct.Out, %struct.Out* %this, i32 0, i32 1
  %4 = load i32, i32* %3, align 4, !tbaa !6
  %5 = sext i32 %4 to i64
  %6 = trunc i32 %c to i8
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %9 = icmp ult i64 %5, %8
  br i1 %9, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %5, i64 %8)
  unreachable

bounds.ok:
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 2
  %11 = load i8*, i8** %10, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %12 = bitcast i8* %11 to i8*
  %13 = getelementptr inbounds i8, i8* %12, i64 %5
  store i8 %6, i8* %13, align 1, !alias.scope !12, !noalias !11, !tbaa !24
  %14 = getelementptr inbounds %struct.Out, %struct.Out* %this, i32 0, i32 1
  %15 = load i32, i32* %14, align 4, !tbaa !6
  %16 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %15, i32 1)
  %17 = extractvalue { i32, i1 } %16, 0
  %18 = extractvalue { i32, i1 } %16, 1
  br i1 %18, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %17, i32* %14, align 4, !tbaa !6
  br label %if.end

if.end:
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define void @Out.escaped(%struct.Out* noundef nonnull align 8 dereferenceable(16) nocapture %this, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %src) #0 {
entry:
  %k.addr = alloca i32, align 4
  %b.addr = alloca i32, align 4
  call void @Out.byte(%struct.Out* %this, i32 34)
  store i32 0, i32* %k.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  br label %for.cond

for.cond:
  %4 = load i32, i32* %k.addr, align 4
  %5 = trunc i64 %1 to i32
  %6 = icmp slt i32 %4, %5
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load i32, i32* %k.addr, align 4
  %8 = sext i32 %7 to i64
  %9 = bitcast i8* %3 to i8*
  %10 = getelementptr inbounds i8, i8* %9, i64 %8
  %11 = load i8, i8* %10, align 1, !alias.scope !12, !noalias !11, !tbaa !24
  %12 = zext i8 %11 to i32
  store i32 %12, i32* %b.addr, align 4
  %13 = load i32, i32* %b.addr, align 4
  %14 = icmp eq i32 %13, 34
  br i1 %14, label %lor.end, label %lor.rhs

lor.rhs:
  %15 = load i32, i32* %b.addr, align 4
  %16 = icmp eq i32 %15, 92
  br label %lor.end

lor.end:
  %17 = phi i1 [ true, %for.body ], [ %16, %lor.rhs ]
  br i1 %17, label %if.then, label %if.else

if.then:
  call void @Out.byte(%struct.Out* %this, i32 92)
  %18 = load i32, i32* %b.addr, align 4
  call void @Out.byte(%struct.Out* %this, i32 %18)
  br label %if.end

if.else:
  %19 = load i32, i32* %b.addr, align 4
  %20 = icmp sge i32 %19, 32
  br i1 %20, label %if.then.1, label %if.else.1

if.then.1:
  %21 = load i32, i32* %b.addr, align 4
  call void @Out.byte(%struct.Out* %this, i32 %21)
  br label %if.end.1

if.else.1:
  %22 = load i32, i32* %b.addr, align 4
  %23 = icmp eq i32 %22, 10
  br i1 %23, label %if.then.2, label %if.else.2

if.then.2:
  call void @Out.byte(%struct.Out* %this, i32 92)
  call void @Out.byte(%struct.Out* %this, i32 110)
  br label %if.end.2

if.else.2:
  call void @Out.byte(%struct.Out* %this, i32 92)
  call void @Out.byte(%struct.Out* %this, i32 117)
  br label %if.end.2

if.end.2:
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %24 = load i32, i32* %k.addr, align 4
  %25 = add nsw i32 %24, 1
  store i32 %25, i32* %k.addr, align 4
  br label %for.cond

for.end:
  call void @Out.byte(%struct.Out* %this, i32 34)
  ret void
}

define void @nish_main() #0 {
entry:
  %o.addr = alloca %struct.Out*, align 8
  %Out.obj = alloca %struct.Out, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [7 x i8], align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @Out.constructor(%struct.Out* %Out.obj, i32 8)
  store %struct.Out* %Out.obj, %struct.Out** %o.addr, align 8
  %0 = load %struct.Out*, %struct.Out** %o.addr, align 8
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 7, i64* %1, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 7, i64* %2, align 8, !alias.scope !11, !noalias !12, !tbaa !17
  %3 = bitcast [7 x i8]* %arr.data to i8*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %5 = bitcast i8* %3 to i8*
  %6 = getelementptr inbounds i8, i8* %5, i64 0
  store i8 97, i8* %6, align 1, !alias.scope !12, !noalias !11, !tbaa !24
  %7 = getelementptr inbounds i8, i8* %5, i64 1
  store i8 34, i8* %7, align 1, !alias.scope !12, !noalias !11, !tbaa !24
  %8 = getelementptr inbounds i8, i8* %5, i64 2
  store i8 98, i8* %8, align 1, !alias.scope !12, !noalias !11, !tbaa !24
  %9 = getelementptr inbounds i8, i8* %5, i64 3
  store i8 99, i8* %9, align 1, !alias.scope !12, !noalias !11, !tbaa !24
  %10 = getelementptr inbounds i8, i8* %5, i64 4
  store i8 100, i8* %10, align 1, !alias.scope !12, !noalias !11, !tbaa !24
  %11 = getelementptr inbounds i8, i8* %5, i64 5
  store i8 101, i8* %11, align 1, !alias.scope !12, !noalias !11, !tbaa !24
  %12 = getelementptr inbounds i8, i8* %5, i64 6
  store i8 102, i8* %12, align 1, !alias.scope !12, !noalias !11, !tbaa !24
  call void @Out.escaped(%struct.Out* %0, %struct.nish_array* %arr.hdr)
  %13 = load %struct.Out*, %struct.Out** %o.addr, align 8
  %14 = getelementptr inbounds %struct.Out, %struct.Out* %13, i32 0, i32 1
  %15 = load i32, i32* %14, align 4, !tbaa !6
  %16 = call i8* @nish_str_from_i32(i32 %15)
  call void @nish_print(i8* %16)
  %17 = load %struct.Out*, %struct.Out** %o.addr, align 8
  %18 = getelementptr inbounds %struct.Out, %struct.Out* %17, i32 0, i32 2
  %19 = load i1, i1* %18, align 1, !tbaa !7
  %20 = select i1 %19, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
  call void @nish_print(i8* %20)
  %21 = load %struct.Out*, %struct.Out** %o.addr, align 8
  %22 = getelementptr inbounds %struct.Out, %struct.Out* %21, i32 0, i32 0
  %23 = load %struct.nish_array*, %struct.nish_array** %22, align 8, !tbaa !19, !nonnull !20, !dereferenceable !21, !align !22
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  %25 = load i64, i64* %24, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %26 = icmp ult i64 1, %25
  br i1 %26, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 1, i64 %25)
  unreachable

bounds.ok:
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %28 = load i8*, i8** %27, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %29 = bitcast i8* %28 to i8*
  %30 = getelementptr inbounds i8, i8* %29, i64 1
  %31 = load i8, i8* %30, align 1, !alias.scope !12, !noalias !11, !tbaa !24
  %32 = zext i8 %31 to i32
  %33 = call i8* @nish_str_from_i32(i32 %32)
  call void @nish_print(i8* %33)
  %34 = load %struct.Out*, %struct.Out** %o.addr, align 8
  %35 = getelementptr inbounds %struct.Out, %struct.Out* %34, i32 0, i32 0
  %36 = load %struct.nish_array*, %struct.nish_array** %35, align 8, !tbaa !19, !nonnull !20, !dereferenceable !21, !align !22
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 0
  %38 = load i64, i64* %37, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %39 = icmp ult i64 2, %38
  br i1 %39, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 2, i64 %38)
  unreachable

bounds.ok.1:
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 2
  %41 = load i8*, i8** %40, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %42 = bitcast i8* %41 to i8*
  %43 = getelementptr inbounds i8, i8* %42, i64 2
  %44 = load i8, i8* %43, align 1, !alias.scope !12, !noalias !11, !tbaa !24
  %45 = zext i8 %44 to i32
  %46 = call i8* @nish_str_from_i32(i32 %45)
  call void @nish_print(i8* %46)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!25, !26, !27, !28, !29}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"i32", !1, i64 0}
!4 = !{!"i1", !1, i64 0}
!5 = !{!"Out", !2, i64 0, !3, i64 8, !4, i64 12}
!6 = !{!5, !3, i64 8}
!7 = !{!5, !4, i64 12}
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
!19 = !{!5, !2, i64 0}
!20 = !{}
!21 = !{i64 24}
!22 = !{i64 8}
!23 = !{!"element i8", !1, i64 0}
!24 = !{!23, !23, i64 0}
!25 = !{i32 8, !"cf-protection-branch", i32 1}
!26 = !{i32 8, !"cf-protection-return", i32 1}
!27 = !{i32 8, !"branch-target-enforcement", i32 1}
!28 = !{i32 8, !"sign-return-address", i32 1}
!29 = !{i32 4, !"probe-stack", !"inline-asm"}
