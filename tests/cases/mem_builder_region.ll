%struct.Target = type { i32, %struct.Builder* }
%struct.Builder = type { i64, i32, i32, i64 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }
%struct.nish_builders = type { i8*, i32 }

@.str.0 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"target \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" file \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\0A\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"own\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8
@nish_builders = external global %struct.nish_builders, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef i64 @nish_region_new() #2
declare i8* @nish_region_enter(i64 noundef) #2
declare void @nish_region_leave(i64 noundef, i8*) #2
declare void @nish_region_free(i64 noundef) #2
declare void @nish_builder_open(i8* noundef nonnull align 8 nocapture) #0
declare void @nish_builder_append(i8* noundef nonnull align 8 nocapture, i8* noundef readonly nocapture, i64 noundef) #0
declare void @nish_builder_append_i64(i8* noundef nonnull align 8 nocapture, i64 noundef) #0
declare void @nish_builder_append_builder(i8* noundef nonnull align 8 nocapture, i8* noundef nonnull align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_builder_to_string(i8* noundef nonnull align 8 nocapture) #0
declare void @nish_builders_release(i32 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #3 {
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

define internal void @Target.constructor(%struct.Target* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, i32 noundef %name) #0 {
entry:
  %0 = getelementptr inbounds %struct.Target, %struct.Target* %this, i32 0, i32 0
  store i32 %name, i32* %0, align 4, !tbaa !5
  %1 = call %struct.Builder* @nish.builder()
  %2 = getelementptr inbounds %struct.Target, %struct.Target* %this, i32 0, i32 1
  store %struct.Builder* %1, %struct.Builder** %2, align 8, !tbaa !6
  ret void
}

define hidden noundef nonnull align 8 dereferenceable(16) %struct.Target* @open$(i32 noundef %name) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.Target*
  call void @Target.constructor(%struct.Target* %1, i32 %name)
  ret %struct.Target* %1
}

define hidden noundef i32 @file$(%struct.Target* noundef nonnull readonly align 8 dereferenceable(16) nocapture %root, i32 noundef %i) #0 {
entry:
  %line.addr = alloca %struct.Builder*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %1 = call %struct.Builder* @nish.builder()
  store %struct.Builder* %1, %struct.Builder** %line.addr, align 8
  %2 = load %struct.Builder*, %struct.Builder** %line.addr, align 8
  %3 = getelementptr inbounds %struct.Target, %struct.Target* %root, i32 0, i32 0
  %4 = load i32, i32* %3, align 4, !tbaa !5
  %5 = bitcast %struct.Builder* %2 to i8*
  %6 = bitcast i8* bitcast ({ i64, [8 x i8] }* @.str.0 to i8*) to i64*
  %7 = load i64, i64* %6, align 8
  %8 = getelementptr inbounds i8, i8* bitcast ({ i64, [8 x i8] }* @.str.0 to i8*), i64 8
  call void @nish_builder_append(i8* %5, i8* %8, i64 %7)
  %9 = sext i32 %4 to i64
  call void @nish_builder_append_i64(i8* %5, i64 %9)
  %10 = bitcast i8* bitcast ({ i64, [7 x i8] }* @.str.1 to i8*) to i64*
  %11 = load i64, i64* %10, align 8
  %12 = getelementptr inbounds i8, i8* bitcast ({ i64, [7 x i8] }* @.str.1 to i8*), i64 8
  call void @nish_builder_append(i8* %5, i8* %12, i64 %11)
  %13 = sext i32 %i to i64
  call void @nish_builder_append_i64(i8* %5, i64 %13)
  %14 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*) to i64*
  %15 = load i64, i64* %14, align 8
  %16 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*), i64 8
  call void @nish_builder_append(i8* %5, i8* %16, i64 %15)
  %17 = getelementptr inbounds %struct.Target, %struct.Target* %root, i32 0, i32 1
  %18 = load %struct.Builder*, %struct.Builder** %17, align 8, !tbaa !6
  %19 = load %struct.Builder*, %struct.Builder** %line.addr, align 8
  call void @nish.Builder.appendBuilder(%struct.Builder* %18, %struct.Builder* %19)
  %20 = load %struct.Builder*, %struct.Builder** %line.addr, align 8
  %21 = getelementptr inbounds %struct.Builder, %struct.Builder* %20, i32 0, i32 1
  %22 = load i32, i32* %21, align 4, !tbaa !9
  %23 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %24 = icmp ugt i32 %23, %0
  br i1 %24, label %builders.free, label %builders.freed

builders.free:
  call void @nish_builders_release(i32 %0)
  br label %builders.freed

builders.freed:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %22
}

define hidden noundef i32 @show$(%struct.Target* noundef nonnull readonly align 8 dereferenceable(16) nocapture %root) #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Target, %struct.Target* %root, i32 0, i32 1
  %1 = load %struct.Builder*, %struct.Builder** %0, align 8, !tbaa !6
  %2 = call i64 @nish_arena_mark()
  %3 = call i8* @nish.Builder.toString(%struct.Builder* %1)
  %4 = call i8* @nish_arena_keep(i64 %2, i8* %3)
  call void @nish_print(i8* %4)
  %5 = getelementptr inbounds %struct.Target, %struct.Target* %root, i32 0, i32 1
  %6 = load %struct.Builder*, %struct.Builder** %5, align 8, !tbaa !6
  %7 = getelementptr inbounds %struct.Builder, %struct.Builder* %6, i32 0, i32 1
  %8 = load i32, i32* %7, align 4, !tbaa !9
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %8
}

define noundef i32 @nish_main() #0 {
entry:
  %own.addr = alloca %struct.Builder*, align 8
  %t.addr = alloca i32, align 4
  %target.addr = alloca i64, align 8
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %1 = call %struct.Builder* @nish.builder()
  store %struct.Builder* %1, %struct.Builder** %own.addr, align 8
  %2 = load %struct.Builder*, %struct.Builder** %own.addr, align 8
  call void @nish.Builder.append(%struct.Builder* %2, i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*))
  store i32 0, i32* %t.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %t.addr, align 4
  %4 = icmp slt i32 %3, 3
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load i32, i32* %t.addr, align 4
  %6 = call i64 @nish.regionWith$i32$$Target$fn.4.open(i32 %5)
  store i64 %6, i64* %target.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond.1

for.cond.1:
  %7 = load i32, i32* %i.addr, align 4
  %8 = icmp slt i32 %7, 4
  br i1 %8, label %for.body.1, label %for.end.1

for.body.1:
  %9 = load i64, i64* %target.addr, align 8
  %10 = load i32, i32* %i.addr, align 4
  %11 = call i32 @nish.enterWith$$Target$i32$i32$fn.4.file(i64 %9, i32 %10)
  br label %for.inc.1

for.inc.1:
  %12 = load i32, i32* %i.addr, align 4
  %13 = add nsw i32 %12, 1
  store i32 %13, i32* %i.addr, align 4
  br label %for.cond.1

for.end.1:
  %14 = load %struct.Builder*, %struct.Builder** %own.addr, align 8
  %15 = load i64, i64* %target.addr, align 8
  %16 = call i32 @nish.enter$$Target$i32$fn.4.show(i64 %15)
  %17 = bitcast %struct.Builder* %14 to i8*
  %18 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*) to i64*
  %19 = load i64, i64* %18, align 8
  %20 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*), i64 8
  call void @nish_builder_append(i8* %17, i8* %20, i64 %19)
  %21 = sext i32 %16 to i64
  call void @nish_builder_append_i64(i8* %17, i64 %21)
  %22 = load i64, i64* %target.addr, align 8
  call void @nish.free$$Target(i64 %22)
  br label %for.inc

for.inc:
  %23 = load i32, i32* %t.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %t.addr, align 4
  br label %for.cond

for.end:
  %25 = load %struct.Builder*, %struct.Builder** %own.addr, align 8
  %26 = call i64 @nish_arena_mark()
  %27 = call i8* @nish.Builder.toString(%struct.Builder* %25)
  %28 = call i8* @nish_arena_keep(i64 %26, i8* %27)
  call void @nish_print(i8* %28)
  %29 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %30 = icmp ugt i32 %29, %0
  br i1 %30, label %builders.free, label %builders.freed

builders.free:
  call void @nish_builders_release(i32 %0)
  br label %builders.freed

builders.freed:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal noundef i64 @nish.handleNew() #0 {
entry:
  %0 = call i64 @nish_region_new()
  ret i64 %0
}

define internal void @nish._______________std_region$.open(i64 noundef %h) #0 {
entry:
  call i8* @nish_region_enter(i64 %h)
  ret void
}

define internal noundef i64 @nish.regionWith$i32$$Target$fn.4.open(i32 noundef %arg) #0 {
entry:
  %h.addr = alloca i64, align 8
  %0 = call i64 @nish.handleNew()
  store i64 %0, i64* %h.addr, align 8
  %1 = load i64, i64* %h.addr, align 8
  call void @nish._______________std_region$.open(i64 %1)
  %2 = load i64, i64* %h.addr, align 8
  %3 = call %struct.Target* @open$(i32 %arg)
  %4 = call i64 @nish.close$$Target(i64 %2, %struct.Target* %3)
  ret i64 %4
}

define internal noundef i32 @nish.enterWith$$Target$i32$i32$fn.4.file(i64 noundef %r, i32 noundef %arg) #0 {
entry:
  %root.addr = alloca %struct.Target*, align 8
  %result.addr = alloca i32, align 4
  %0 = call %struct.Target* @nish.reopen$$Target(i64 %r)
  store %struct.Target* %0, %struct.Target** %root.addr, align 8
  %1 = load %struct.Target*, %struct.Target** %root.addr, align 8
  %2 = call i32 @file$(%struct.Target* %1, i32 %arg)
  store i32 %2, i32* %result.addr, align 4
  %3 = load %struct.Target*, %struct.Target** %root.addr, align 8
  call void @nish.leave$$Target(i64 %r, %struct.Target* %3)
  %4 = load i32, i32* %result.addr, align 4
  ret i32 %4
}

define internal noundef i32 @nish.enter$$Target$i32$fn.4.show(i64 noundef %r) #0 {
entry:
  %root.addr = alloca %struct.Target*, align 8
  %result.addr = alloca i32, align 4
  %0 = call %struct.Target* @nish.reopen$$Target(i64 %r)
  store %struct.Target* %0, %struct.Target** %root.addr, align 8
  %1 = load %struct.Target*, %struct.Target** %root.addr, align 8
  %2 = call i32 @show$(%struct.Target* %1)
  store i32 %2, i32* %result.addr, align 4
  %3 = load %struct.Target*, %struct.Target** %root.addr, align 8
  call void @nish.leave$$Target(i64 %r, %struct.Target* %3)
  %4 = load i32, i32* %result.addr, align 4
  ret i32 %4
}

define internal void @nish.free$$Target(i64 noundef %_r) #0 {
entry:
  call void @nish_region_free(i64 %_r)
  ret void
}

define internal noundef i64 @nish.close$$Target(i64 noundef %h, %struct.Target* noundef nonnull align 8 dereferenceable(16) %root) #0 {
entry:
  %0 = bitcast %struct.Target* %root to i8*
  call void @nish_region_leave(i64 %h, i8* %0)
  ret i64 %h
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.Target* @nish.reopen$$Target(i64 noundef %r) #0 {
entry:
  %0 = call i8* @nish_region_enter(i64 %r)
  %1 = bitcast i8* %0 to %struct.Target*
  ret %struct.Target* %1
}

define internal void @nish.leave$$Target(i64 noundef %r, %struct.Target* noundef nonnull align 8 dereferenceable(16) %root) #0 {
entry:
  %0 = bitcast %struct.Target* %root to i8*
  call void @nish_region_leave(i64 %r, i8* %0)
  ret void
}

define internal void @nish.Builder.append(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %this, i8* noundef nonnull noalias readonly align 8 nocapture %text) #0 {
entry:
  call void @nish.appendTo(%struct.Builder* %this, i8* %text)
  ret void
}

define internal void @nish.Builder.appendBuilder(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %this, %struct.Builder* noundef nonnull readonly align 8 dereferenceable(24) nocapture %other) #0 {
entry:
  call void @nish.appendOther(%struct.Builder* %this, %struct.Builder* %other)
  ret void
}

define internal noundef nonnull align 8 i8* @nish.Builder.toString(%struct.Builder* noundef nonnull readonly align 8 dereferenceable(24) nocapture %this) #0 {
entry:
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @nish.textOf(%struct.Builder* %this)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  ret i8* %2
}

define internal void @nish._______________std_string$.open(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %b) #0 {
entry:
  %0 = bitcast %struct.Builder* %b to i8*
  call void @nish_builder_open(i8* %0)
  ret void
}

define internal void @nish.appendTo(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %b, i8* noundef nonnull noalias readonly align 8 nocapture %text) #0 {
entry:
  %0 = bitcast %struct.Builder* %b to i8*
  %1 = bitcast i8* %text to i64*
  %2 = load i64, i64* %1, align 8
  %3 = getelementptr inbounds i8, i8* %text, i64 8
  call void @nish_builder_append(i8* %0, i8* %3, i64 %2)
  ret void
}

define internal void @nish.appendOther(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %b, %struct.Builder* noundef nonnull readonly align 8 dereferenceable(24) nocapture %other) #0 {
entry:
  %0 = bitcast %struct.Builder* %b to i8*
  %1 = bitcast %struct.Builder* %other to i8*
  call void @nish_builder_append_builder(i8* %0, i8* %1)
  ret void
}

define internal noundef nonnull align 8 i8* @nish.textOf(%struct.Builder* noundef nonnull readonly align 8 dereferenceable(24) nocapture %b) #0 {
entry:
  %0 = bitcast %struct.Builder* %b to i8*
  %1 = call i8* @nish_builder_to_string(i8* %0)
  ret i8* %1
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Builder* @nish.builder() #0 {
entry:
  %b.addr = alloca %struct.Builder*, align 8
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.Builder*
  %2 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 0
  store i64 0, i64* %2, align 8, !tbaa !10
  %3 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 1
  store i32 0, i32* %3, align 4, !tbaa !9
  %4 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 2
  store i32 0, i32* %4, align 4, !tbaa !11
  %5 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 3
  store i64 0, i64* %5, align 8, !tbaa !12
  store %struct.Builder* %1, %struct.Builder** %b.addr, align 8
  %6 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  call void @nish._______________std_string$.open(%struct.Builder* %6)
  %7 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  ret %struct.Builder* %7
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!13, !14, !15, !16, !17}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"ptr", !1, i64 0}
!4 = !{!"Target", !2, i64 0, !3, i64 8}
!5 = !{!4, !2, i64 0}
!6 = !{!4, !3, i64 8}
!7 = !{!"i64", !1, i64 0}
!8 = !{!"Builder", !7, i64 0, !2, i64 8, !2, i64 12, !7, i64 16}
!9 = !{!8, !2, i64 8}
!10 = !{!8, !7, i64 0}
!11 = !{!8, !2, i64 12}
!12 = !{!8, !7, i64 16}
!13 = !{i32 8, !"cf-protection-branch", i32 1}
!14 = !{i32 8, !"cf-protection-return", i32 1}
!15 = !{i32 8, !"branch-target-enforcement", i32 1}
!16 = !{i32 8, !"sign-return-address", i32 1}
!17 = !{i32 4, !"probe-stack", !"inline-asm"}
