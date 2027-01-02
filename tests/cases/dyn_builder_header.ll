%struct.Sink = type {}
%struct.Text = type { %struct.Builder* }
%struct.Count = type { i32 }
%struct.Builder = type { i64, i32, i32, i64 }
%struct.FileWriter = type { i32 }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }
%struct.nish_builders = type { i8*, i32 }

@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"abc\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8
@nish_builders = external global %struct.nish_builders, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare void @nish_builder_open(i8* noundef nonnull align 8 nocapture) #0
declare void @nish_builder_append(i8* noundef nonnull align 8 nocapture, i8* noundef readonly nocapture, i64 noundef) #0
declare void @nish_builders_release(i32 noundef) #1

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

define internal void @Text.constructor(%struct.Text* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i8* noundef nonnull noalias readonly align 8 nocapture %s) #0 {
entry:
  %0 = call %struct.Builder* @nish.builder()
  %1 = getelementptr inbounds %struct.Text, %struct.Text* %this, i32 0, i32 0
  store %struct.Builder* %0, %struct.Builder** %1, align 8
  %2 = getelementptr inbounds %struct.Text, %struct.Text* %this, i32 0, i32 0
  %3 = load %struct.Builder*, %struct.Builder** %2, align 8
  call void @nish.Builder.append(%struct.Builder* %3, i8* %s)
  ret void
}

define internal noundef i32 @Text.add(%struct.Text* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this, i8* noundef nonnull noalias readonly align 8 nocapture %s) #0 {
entry:
  %0 = getelementptr inbounds %struct.Text, %struct.Text* %this, i32 0, i32 0
  %1 = load %struct.Builder*, %struct.Builder** %0, align 8
  call void @nish.Builder.append(%struct.Builder* %1, i8* %s)
  %2 = getelementptr inbounds %struct.Text, %struct.Text* %this, i32 0, i32 0
  %3 = load %struct.Builder*, %struct.Builder** %2, align 8
  %4 = getelementptr inbounds %struct.Builder, %struct.Builder* %3, i32 0, i32 1
  %5 = load i32, i32* %4, align 4, !tbaa !5
  ret i32 %5
}

define internal noundef i32 @Count.add(%struct.Count* noundef nonnull align 8 dereferenceable(4) nocapture %this, i8* noundef nonnull noalias readonly align 8 nocapture %s) #1 {
entry:
  %0 = bitcast i8* %s to i64*
  %1 = load i64, i64* %0, align 8
  %2 = trunc i64 %1 to i32
  %3 = getelementptr inbounds %struct.Count, %struct.Count* %this, i32 0, i32 0
  store i32 %2, i32* %3, align 4
  %4 = getelementptr inbounds %struct.Count, %struct.Count* %this, i32 0, i32 0
  %5 = load i32, i32* %4, align 4
  ret i32 %5
}

define internal noundef { i32, %struct.Sink* } @make(i8* noundef nonnull noalias readonly align 8 %s, i1 noundef zeroext %counting) #0 {
entry:
  br i1 %counting, label %if.then, label %if.end

if.then:
  %0 = call i8* @nish_alloc_struct(i64 4)
  %1 = bitcast i8* %0 to %struct.Count*
  %2 = getelementptr inbounds %struct.Count, %struct.Count* %1, i32 0, i32 0
  store i32 0, i32* %2, align 4
  %3 = bitcast %struct.Count* %1 to %struct.Sink*
  %4 = insertvalue { i32, %struct.Sink* } undef, i32 2, 0
  %5 = insertvalue { i32, %struct.Sink* } %4, %struct.Sink* %3, 1
  ret { i32, %struct.Sink* } %5

if.end:
  %6 = call i8* @nish_alloc_struct(i64 8)
  %7 = bitcast i8* %6 to %struct.Text*
  call void @Text.constructor(%struct.Text* %7, i8* %s)
  %8 = bitcast %struct.Text* %7 to %struct.Sink*
  %9 = insertvalue { i32, %struct.Sink* } undef, i32 1, 0
  %10 = insertvalue { i32, %struct.Sink* } %9, %struct.Sink* %8, 1
  ret { i32, %struct.Sink* } %10
}

define noundef i32 @run(i8* noundef nonnull noalias readonly align 8 %s) #0 {
entry:
  %sink.addr = alloca { i32, %struct.Sink* }, align 8
  %total.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %1 = call { i32, %struct.Sink* } @make(i8* %s, i1 false)
  store { i32, %struct.Sink* } %1, { i32, %struct.Sink* }* %sink.addr, align 8
  store i32 0, i32* %total.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %2 = load i32, i32* %i.addr, align 4
  %3 = icmp slt i32 %2, 40
  br i1 %3, label %for.body, label %for.end

for.body:
  %4 = load { i32, %struct.Sink* }, { i32, %struct.Sink* }* %sink.addr, align 8
  %5 = call i32 @$dyn.0.Sink.add.0({ i32, %struct.Sink* } %4, i8* %s)
  store i32 %5, i32* %total.addr, align 4
  br label %for.inc

for.inc:
  %6 = load i32, i32* %i.addr, align 4
  %7 = add nsw i32 %6, 1
  store i32 %7, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %8 = load i32, i32* %total.addr, align 4
  %9 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %10 = icmp ugt i32 %9, %0
  br i1 %10, label %builders.free, label %builders.freed

builders.free:
  call void @nish_builders_release(i32 %0)
  br label %builders.freed

builders.freed:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %8
}

define noundef i32 @test() #0 {
entry:
  %0 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %1 = call i32 @run(i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*))
  %2 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %3 = icmp ugt i32 %2, %0
  br i1 %3, label %builders.free, label %builders.freed

builders.free:
  call void @nish_builders_release(i32 %0)
  br label %builders.freed

builders.freed:
  ret i32 %1
}

define internal noundef i32 @$dyn.0.Sink.add.0({ i32, %struct.Sink* } noundef %this, i8* noundef nonnull noalias readonly align 8 %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Sink* } %this, 0
  switch i32 %0, label %sw.default [
    i32 1, label %sw.case
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Sink* } %this, 1
  %2 = bitcast %struct.Sink* %1 to %struct.Text*
  %3 = call i32 @Text.add(%struct.Text* %2, i8* %$a0)
  ret i32 %3

sw.default:
  %4 = extractvalue { i32, %struct.Sink* } %this, 1
  %5 = bitcast %struct.Sink* %4 to %struct.Count*
  %6 = call i32 @Count.add(%struct.Count* %5, i8* %$a0)
  ret i32 %6
}

define internal void @nish.Builder.append(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %this, i8* noundef nonnull noalias readonly align 8 nocapture %text) #0 {
entry:
  call void @nish.appendTo(%struct.Builder* %this, i8* %text)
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
