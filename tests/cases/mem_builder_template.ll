%struct.Builder = type { i64, i32, i32, i64 }
%struct.FileWriter = type { i32 }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }
%struct.nish_builders = type { i8*, i32 }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"<\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c">\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"|\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"in \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ner\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"side\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"one\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"two\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8
@nish_builders = external global %struct.nish_builders, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare void @nish_builder_open(i8* noundef nonnull align 8 nocapture) #0
declare void @nish_builder_append(i8* noundef nonnull align 8 nocapture, i8* noundef readonly nocapture, i64 noundef) #0
declare void @nish_builder_append_i64(i8* noundef nonnull align 8 nocapture, i64 noundef) #0
declare void @nish_builder_append_u64(i8* noundef nonnull align 8 nocapture, i64 noundef) #0
declare void @nish_builder_append_f64(i8* noundef nonnull align 8 nocapture, double noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_builder_to_string(i8* noundef nonnull align 8 nocapture) #0
declare void @nish_builders_release(i32 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1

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

define internal noundef nonnull align 8 i8* @mark(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %b, i8* noundef nonnull noalias readonly align 8 %name) #0 {
entry:
  %0 = bitcast %struct.Builder* %b to i8*
  %1 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*) to i64*
  %2 = load i64, i64* %1, align 8
  %3 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*), i64 8
  call void @nish_builder_append(i8* %0, i8* %3, i64 %2)
  %4 = bitcast i8* %name to i64*
  %5 = load i64, i64* %4, align 8
  %6 = getelementptr inbounds i8, i8* %name, i64 8
  call void @nish_builder_append(i8* %0, i8* %6, i64 %5)
  %7 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*) to i64*
  %8 = load i64, i64* %7, align 8
  %9 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i64 8
  call void @nish_builder_append(i8* %0, i8* %9, i64 %8)
  ret i8* %name
}

define internal void @holes(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %b, i64 noundef %big, i64 noundef %wide, double noundef %x, i1 noundef zeroext %flag) #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  br i1 %flag, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %0 = phi i8* [ bitcast ({ i64, [4 x i8] }* @.str.4 to i8*), %cond.true ], [ bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), %cond.false ]
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*), i8* %0)
  %2 = trunc i32 200 to i8
  %3 = bitcast %struct.Builder* %b to i8*
  call void @nish_builder_append_i64(i8* %3, i64 %big)
  %4 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*) to i64*
  %5 = load i64, i64* %4, align 8
  %6 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*), i64 8
  call void @nish_builder_append(i8* %3, i8* %6, i64 %5)
  call void @nish_builder_append_u64(i8* %3, i64 %wide)
  %7 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*) to i64*
  %8 = load i64, i64* %7, align 8
  %9 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*), i64 8
  call void @nish_builder_append(i8* %3, i8* %9, i64 %8)
  call void @nish_builder_append_f64(i8* %3, double %x)
  %10 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*) to i64*
  %11 = load i64, i64* %10, align 8
  %12 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*), i64 8
  call void @nish_builder_append(i8* %3, i8* %12, i64 %11)
  %13 = select i1 %flag, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  %14 = bitcast i8* %13 to i64*
  %15 = load i64, i64* %14, align 8
  %16 = getelementptr inbounds i8, i8* %13, i64 8
  call void @nish_builder_append(i8* %3, i8* %16, i64 %15)
  %17 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*) to i64*
  %18 = load i64, i64* %17, align 8
  %19 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*), i64 8
  call void @nish_builder_append(i8* %3, i8* %19, i64 %18)
  %20 = bitcast i8* %1 to i64*
  %21 = load i64, i64* %20, align 8
  %22 = getelementptr inbounds i8, i8* %1, i64 8
  call void @nish_builder_append(i8* %3, i8* %22, i64 %21)
  %23 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*) to i64*
  %24 = load i64, i64* %23, align 8
  %25 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*), i64 8
  call void @nish_builder_append(i8* %3, i8* %25, i64 %24)
  %26 = zext i8 %2 to i64
  call void @nish_builder_append_u64(i8* %3, i64 %26)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %b.addr = alloca %struct.Builder*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %1 = call %struct.Builder* @nish.builder()
  store %struct.Builder* %1, %struct.Builder** %b.addr, align 8
  %2 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %3 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %4 = call i8* @mark(%struct.Builder* %3, i8* bitcast ({ i64, [4 x i8] }* @.str.8 to i8*))
  %5 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %6 = getelementptr inbounds %struct.Builder, %struct.Builder* %5, i32 0, i32 1
  %7 = load i32, i32* %6, align 4, !tbaa !5
  %8 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %9 = call i8* @mark(%struct.Builder* %8, i8* bitcast ({ i64, [4 x i8] }* @.str.10 to i8*))
  %10 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %11 = getelementptr inbounds %struct.Builder, %struct.Builder* %10, i32 0, i32 1
  %12 = load i32, i32* %11, align 4, !tbaa !5
  %13 = bitcast %struct.Builder* %2 to i8*
  %14 = bitcast i8* %4 to i64*
  %15 = load i64, i64* %14, align 8
  %16 = getelementptr inbounds i8, i8* %4, i64 8
  call void @nish_builder_append(i8* %13, i8* %16, i64 %15)
  %17 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*) to i64*
  %18 = load i64, i64* %17, align 8
  %19 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*), i64 8
  call void @nish_builder_append(i8* %13, i8* %19, i64 %18)
  %20 = sext i32 %7 to i64
  call void @nish_builder_append_i64(i8* %13, i64 %20)
  %21 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*) to i64*
  %22 = load i64, i64* %21, align 8
  %23 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*), i64 8
  call void @nish_builder_append(i8* %13, i8* %23, i64 %22)
  %24 = bitcast i8* %9 to i64*
  %25 = load i64, i64* %24, align 8
  %26 = getelementptr inbounds i8, i8* %9, i64 8
  call void @nish_builder_append(i8* %13, i8* %26, i64 %25)
  %27 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*) to i64*
  %28 = load i64, i64* %27, align 8
  %29 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*), i64 8
  call void @nish_builder_append(i8* %13, i8* %29, i64 %28)
  %30 = sext i32 %12 to i64
  call void @nish_builder_append_i64(i8* %13, i64 %30)
  %31 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %32 = call i64 @nish_arena_mark()
  %33 = call i8* @nish.Builder.toString(%struct.Builder* %31)
  %34 = call i8* @nish_arena_keep(i64 %32, i8* %33)
  call void @nish_print(i8* %34)
  %35 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  call void @nish.Builder.clear(%struct.Builder* %35)
  %36 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %37 = sext i32 9 to i64
  %38 = sub nsw i64 0, %37
  %39 = sext i32 18 to i64
  %40 = fdiv double 0x4014000000000000, 0x4000000000000000
  call void @holes(%struct.Builder* %36, i64 %38, i64 %39, double %40, i1 false)
  %41 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %42 = bitcast %struct.Builder* %41 to i8*
  %43 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  %44 = call i64 @nish_arena_mark()
  %45 = call i8* @nish.Builder.toString(%struct.Builder* %43)
  %46 = call i8* @nish_arena_keep(i64 %44, i8* %45)
  call void @nish_print(i8* %46)
  %47 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %48 = icmp ugt i32 %47, %0
  br i1 %48, label %builders.free, label %builders.freed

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

define internal void @nish.Builder.append(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %this, i8* noundef nonnull noalias readonly align 8 nocapture %text) #0 {
entry:
  call void @nish.appendTo(%struct.Builder* %this, i8* %text)
  ret void
}

define internal noundef nonnull align 8 i8* @nish.Builder.toString(%struct.Builder* noundef nonnull readonly align 8 dereferenceable(24) nocapture %this) #0 {
entry:
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @nish.textOf(%struct.Builder* %this)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  ret i8* %2
}

define internal void @nish.Builder.clear(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %this) #1 {
entry:
  call void @nish.clearIn(%struct.Builder* %this)
  ret void
}

define internal void @nish.openIn(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %b) #0 {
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

define internal noundef nonnull align 8 i8* @nish.textOf(%struct.Builder* noundef nonnull readonly align 8 dereferenceable(24) nocapture %b) #0 {
entry:
  %0 = bitcast %struct.Builder* %b to i8*
  %1 = call i8* @nish_builder_to_string(i8* %0)
  ret i8* %1
}

define internal void @nish.clearIn(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %b) #1 {
entry:
  %0 = bitcast %struct.Builder* %b to i8*
  %1 = getelementptr inbounds i8, i8* %0, i64 8
  %2 = bitcast i8* %1 to i32*
  store i32 0, i32* %2, align 4
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Builder* @nish.builder() #0 {
entry:
  %b.addr = alloca %struct.Builder*, align 8
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.Builder*
  %2 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 0
  store i64 0, i64* %2, align 8, !tbaa !6
  %3 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 1
  store i32 0, i32* %3, align 4, !tbaa !5
  %4 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 2
  store i32 0, i32* %4, align 4, !tbaa !7
  %5 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 3
  store i64 0, i64* %5, align 8, !tbaa !8
  store %struct.Builder* %1, %struct.Builder** %b.addr, align 8
  %6 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  call void @nish.openIn(%struct.Builder* %6)
  %7 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  ret %struct.Builder* %7
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!9, !10, !11, !12, !13}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i64", !1, i64 0}
!3 = !{!"i32", !1, i64 0}
!4 = !{!"Builder", !2, i64 0, !3, i64 8, !3, i64 12, !2, i64 16}
!5 = !{!4, !3, i64 8}
!6 = !{!4, !2, i64 0}
!7 = !{!4, !3, i64 12}
!8 = !{!4, !2, i64 16}
!9 = !{i32 8, !"cf-protection-branch", i32 1}
!10 = !{i32 8, !"cf-protection-return", i32 1}
!11 = !{i32 8, !"branch-target-enforcement", i32 1}
!12 = !{i32 8, !"sign-return-address", i32 1}
!13 = !{i32 4, !"probe-stack", !"inline-asm"}
