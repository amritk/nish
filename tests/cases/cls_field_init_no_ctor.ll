%struct.Sum = type { i32 }
%struct.Pair = type { i32, i32 }
%struct.Box$i32 = type { i32, %struct.nish_array* }
%struct.Box$str = type { i32, %struct.nish_array* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #0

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

define internal noundef i32 @two() #0 {
entry:
  ret i32 2
}

define internal void @Sum.constructor(%struct.Sum* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this) #1 {
entry:
  %0 = call i32 @two()
  %1 = add nsw i32 %0, 5
  %2 = getelementptr inbounds %struct.Sum, %struct.Sum* %this, i32 0, i32 0
  store i32 %1, i32* %2, align 4, !tbaa !4
  ret void
}

define internal void @Pair.constructor(%struct.Pair* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this) #1 {
entry:
  %0 = call i32 @two()
  %1 = mul nsw i32 %0, 3
  %2 = getelementptr inbounds %struct.Pair, %struct.Pair* %this, i32 0, i32 0
  store i32 %1, i32* %2, align 4, !tbaa !6
  %3 = call i32 @two()
  %4 = sub nsw i32 %3, 9
  %5 = getelementptr inbounds %struct.Pair, %struct.Pair* %this, i32 0, i32 1
  store i32 %4, i32* %5, align 4, !tbaa !7
  ret void
}

define void @nish_main() #2 {
entry:
  %pair.addr = alloca %struct.Pair*, align 8
  %Pair.obj = alloca %struct.Pair, align 8
  %Sum.obj = alloca %struct.Sum, align 8
  %Box$i32.obj = alloca %struct.Box$i32, align 8
  %Box$str.obj = alloca %struct.Box$str, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @Pair.constructor(%struct.Pair* %Pair.obj)
  store %struct.Pair* %Pair.obj, %struct.Pair** %pair.addr, align 8
  call void @Sum.constructor(%struct.Sum* %Sum.obj)
  %0 = getelementptr inbounds %struct.Sum, %struct.Sum* %Sum.obj, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !4
  %2 = call i8* @nish_str_from_i32(i32 %1)
  %3 = call i8* @nish_str_concat(i8* %2, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %4 = load %struct.Pair*, %struct.Pair** %pair.addr, align 8
  %5 = getelementptr inbounds %struct.Pair, %struct.Pair* %4, i32 0, i32 0
  %6 = load i32, i32* %5, align 4, !tbaa !6
  %7 = call i8* @nish_str_from_i32(i32 %6)
  %8 = call i8* @nish_str_concat(i8* %3, i8* %7)
  %9 = call i8* @nish_str_concat(i8* %8, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %10 = load %struct.Pair*, %struct.Pair** %pair.addr, align 8
  %11 = getelementptr inbounds %struct.Pair, %struct.Pair* %10, i32 0, i32 1
  %12 = load i32, i32* %11, align 4, !tbaa !7
  %13 = call i8* @nish_str_from_i32(i32 %12)
  %14 = call i8* @nish_str_concat(i8* %9, i8* %13)
  call void @nish_print(i8* %14)
  call void @Box$i32.constructor(%struct.Box$i32* %Box$i32.obj)
  %15 = getelementptr inbounds %struct.Box$i32, %struct.Box$i32* %Box$i32.obj, i32 0, i32 0
  %16 = load i32, i32* %15, align 4, !tbaa !10
  %17 = call i8* @nish_str_from_i32(i32 %16)
  %18 = call i8* @nish_str_concat(i8* %17, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  call void @Box$str.constructor(%struct.Box$str* %Box$str.obj)
  %19 = getelementptr inbounds %struct.Box$str, %struct.Box$str* %Box$str.obj, i32 0, i32 0
  %20 = load i32, i32* %19, align 4, !tbaa !12
  %21 = call i8* @nish_str_from_i32(i32 %20)
  %22 = call i8* @nish_str_concat(i8* %18, i8* %21)
  call void @nish_print(i8* %22)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @Box$i32.constructor(%struct.Box$i32* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this) #2 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %5 = getelementptr inbounds %struct.Box$i32, %struct.Box$i32* %this, i32 0, i32 1
  store %struct.nish_array* %1, %struct.nish_array** %5, align 8, !tbaa !24
  %6 = call i32 @two()
  %7 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %6, i32 1)
  %8 = extractvalue { i32, i1 } %7, 0
  %9 = extractvalue { i32, i1 } %7, 1
  br i1 %9, label %ovf.fail, label %ovf.ok

ovf.ok:
  %10 = getelementptr inbounds %struct.Box$i32, %struct.Box$i32* %this, i32 0, i32 0
  store i32 %8, i32* %10, align 4, !tbaa !10
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @Box$str.constructor(%struct.Box$str* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this) #2 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %5 = getelementptr inbounds %struct.Box$str, %struct.Box$str* %this, i32 0, i32 1
  store %struct.nish_array* %1, %struct.nish_array** %5, align 8, !tbaa !25
  %6 = call i32 @two()
  %7 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %6, i32 1)
  %8 = extractvalue { i32, i1 } %7, 0
  %9 = extractvalue { i32, i1 } %7, 1
  br i1 %9, label %ovf.fail, label %ovf.ok

ovf.ok:
  %10 = getelementptr inbounds %struct.Box$str, %struct.Box$str* %this, i32 0, i32 0
  store i32 %8, i32* %10, align 4, !tbaa !12
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!26, !27, !28, !29, !30}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"Sum", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"Pair", !2, i64 0, !2, i64 4}
!6 = !{!5, !2, i64 0}
!7 = !{!5, !2, i64 4}
!8 = !{!"ptr", !1, i64 0}
!9 = !{!"Box$i32", !2, i64 0, !8, i64 8}
!10 = !{!9, !2, i64 0}
!11 = !{!"Box$str", !2, i64 0, !8, i64 8}
!12 = !{!11, !2, i64 0}
!13 = !{!"nish array"}
!14 = !{!"header", !13}
!15 = !{!"elements", !13}
!16 = !{!14}
!17 = !{!15}
!18 = !{!"header i64", !1, i64 0}
!19 = !{!"header ptr", !1, i64 0}
!20 = !{!"array header", !18, i64 0, !18, i64 8, !19, i64 16}
!21 = !{!20, !18, i64 0}
!22 = !{!20, !18, i64 8}
!23 = !{!20, !19, i64 16}
!24 = !{!9, !8, i64 8}
!25 = !{!11, !8, i64 8}
!26 = !{i32 8, !"cf-protection-branch", i32 1}
!27 = !{i32 8, !"cf-protection-return", i32 1}
!28 = !{i32 8, !"branch-target-enforcement", i32 1}
!29 = !{i32 8, !"sign-return-address", i32 1}
!30 = !{i32 4, !"probe-stack", !"inline-asm"}
