%struct.Mover = type { i32 }
%struct.Point = type { i32, i32 }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [60 x i8] } { i64 59, [60 x i8] c"function reference holds a function outside its place's set\00" }, align 8

declare noundef nonnull align 8 dereferenceable(4) %struct.Mover* @mover() #1
declare noundef nonnull align 8 dereferenceable(8) %struct.Point* @place(i32 noundef) #1
declare void @Mover.constructor(%struct.Mover* noundef nonnull noalias align 8 dereferenceable(4) nocapture) #1
declare void @Point.constructor(%struct.Point* noundef nonnull noalias align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef) #1
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #2

define noundef i32 @nish_main() #0 {
entry:
  %place.addr = alloca i32, align 4
  %point.addr = alloca %struct.Point*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.Mover* @mover()
  %1 = getelementptr inbounds %struct.Mover, %struct.Mover* %0, i32 0, i32 0
  %2 = load i32, i32* %1, align 4, !tbaa !4
  store i32 %2, i32* %place.addr, align 4
  %3 = load i32, i32* %place.addr, align 4
  %4 = call %struct.Point* @$ref.0.fr1.i32.$Point.0(i32 %3, i32 4)
  store %struct.Point* %4, %struct.Point** %point.addr, align 8
  %5 = load %struct.Point*, %struct.Point** %point.addr, align 8
  %6 = getelementptr inbounds %struct.Point, %struct.Point* %5, i32 0, i32 0
  %7 = load i32, i32* %6, align 4, !tbaa !6
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* %8, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %10 = load %struct.Point*, %struct.Point** %point.addr, align 8
  %11 = getelementptr inbounds %struct.Point, %struct.Point* %10, i32 0, i32 1
  %12 = load i32, i32* %11, align 4, !tbaa !7
  %13 = call i8* @nish_str_from_i32(i32 %12)
  %14 = call i8* @nish_str_concat(i8* %9, i8* %13)
  call void @nish_print(i8* %14)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Point* @$ref.0.fr1.i32.$Point.0(i32 noundef %$t, i32 noundef %$a0) #0 {
entry:
  %0 = icmp eq i32 %$t, 1
  br i1 %0, label %ref.inside, label %ref.outside

ref.outside:
  call void @nish_panic(i8* bitcast ({ i64, [60 x i8] }* @.str.1 to i8*))
  unreachable

ref.inside:
  %1 = tail call %struct.Point* @place(i32 %$a0)
  ret %struct.Point* %1
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind noreturn cold "probe-stack"="inline-asm" }

!llvm.module.flags = !{!8, !9, !10, !11, !12}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"Mover", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"Point", !2, i64 0, !2, i64 4}
!6 = !{!5, !2, i64 0}
!7 = !{!5, !2, i64 4}
!8 = !{i32 8, !"cf-protection-branch", i32 1}
!9 = !{i32 8, !"cf-protection-return", i32 1}
!10 = !{i32 8, !"branch-target-enforcement", i32 1}
!11 = !{i32 8, !"sign-return-address", i32 1}
!12 = !{i32 4, !"probe-stack", !"inline-asm"}
