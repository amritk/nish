%struct.Builder = type { i64, i32, i32, i64 }
%struct.FileWriter = type { i32 }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }
%struct.nish_builders = type { i8*, i32 }

@.str.0 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"no file\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8
@nish_builders = external global %struct.nish_builders, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare void @nish_builder_open(i8* noundef nonnull align 8 nocapture) #0
declare void @nish_builder_append(i8* noundef nonnull align 8 nocapture, i8* noundef readonly nocapture, i64 noundef) #0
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

define noundef i32 @nish_main() #0 {
entry:
  %out.addr = alloca %struct.Builder*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %1 = call %struct.Builder* @nish.builder()
  store %struct.Builder* %1, %struct.Builder** %out.addr, align 8
  %2 = load %struct.Builder*, %struct.Builder** %out.addr, align 8
  call void @nish.Builder.append(%struct.Builder* %2, i8* bitcast ({ i64, [8 x i8] }* @.str.0 to i8*))
  %3 = load %struct.Builder*, %struct.Builder** %out.addr, align 8
  %4 = call i64 @nish_arena_mark()
  %5 = call i8* @nish.Builder.toString(%struct.Builder* %3)
  %6 = call i8* @nish_arena_keep(i64 %4, i8* %5)
  call void @nish_print(i8* %6)
  %7 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %8 = icmp ugt i32 %7, %0
  br i1 %8, label %builders.free, label %builders.freed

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

define internal noundef nonnull align 8 dereferenceable(24) %struct.Builder* @nish.builder() #0 {
entry:
  %b.addr = alloca %struct.Builder*, align 8
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.Builder*
  %2 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 0
  store i64 0, i64* %2, align 8, !tbaa !5
  %3 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 1
  store i32 0, i32* %3, align 4, !tbaa !6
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
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!9, !10, !11, !12, !13}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i64", !1, i64 0}
!3 = !{!"i32", !1, i64 0}
!4 = !{!"Builder", !2, i64 0, !3, i64 8, !3, i64 12, !2, i64 16}
!5 = !{!4, !2, i64 0}
!6 = !{!4, !3, i64 8}
!7 = !{!4, !3, i64 12}
!8 = !{!4, !2, i64 16}
!9 = !{i32 8, !"cf-protection-branch", i32 1}
!10 = !{i32 8, !"cf-protection-return", i32 1}
!11 = !{i32 8, !"branch-target-enforcement", i32 1}
!12 = !{i32 8, !"sign-return-address", i32 1}
!13 = !{i32 4, !"probe-stack", !"inline-asm"}
