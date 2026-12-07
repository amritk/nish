%struct.Box = type { i64 }
%struct.nish_array = type { i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"max\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"odd\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"other\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #0

define internal void @Box.constructor(%struct.Box* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i64 noundef %v) #0 {
entry:
  %0 = getelementptr inbounds %struct.Box, %struct.Box* %this, i32 0, i32 0
  store i64 %v, i64* %0, align 8, !tbaa !4
  ret void
}

define internal noundef i64 @top() #1 {
entry:
  ret i64 -2401053089206453570
}

define internal noundef nonnull align 8 i8* @pick(i64 noundef %x) #1 {
entry:
  switch i64 %x, label %sw.default [
    i64 -1, label %sw.case
    i64 9007199254740993, label %sw.case.1
  ]

sw.case:
  ret i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*)

sw.case.1:
  ret i8* bitcast ({ i64, [4 x i8] }* @.str.1 to i8*)

sw.default:
  ret i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
}

define internal void @show(i64 noundef %x) #2 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_from_u64(i64 %x)
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %2 = call i8* @pick(i64 %x)
  %3 = call i8* @nish_str_concat(i8* %1, i8* %2)
  call void @nish_print(i8* %3)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @nish_main() #2 {
entry:
  %mask.addr = alloca i64, align 8
  %all.addr = alloca i64, align 8
  %b.addr = alloca %struct.Box*, align 8
  %Box.obj = alloca %struct.Box, align 8
  %xs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i64], align 8
  %x.addr = alloca i64, align 8
  %forof.idx = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i64 1229782938247303441, i64* %mask.addr, align 8
  store i64 -1, i64* %all.addr, align 8
  %0 = load i64, i64* %mask.addr, align 8
  %1 = call i8* @nish_str_from_u64(i64 %0)
  call void @nish_print(i8* %1)
  %2 = load i64, i64* %all.addr, align 8
  %3 = call i8* @nish_str_from_u64(i64 %2)
  call void @nish_print(i8* %3)
  call void @show(i64 -1)
  call void @show(i64 -9223372036854775808)
  call void @Box.constructor(%struct.Box* %Box.obj, i64 -9223372036854775807)
  store %struct.Box* %Box.obj, %struct.Box** %b.addr, align 8
  %4 = load %struct.Box*, %struct.Box** %b.addr, align 8
  %5 = getelementptr inbounds %struct.Box, %struct.Box* %4, i32 0, i32 0
  %6 = load i64, i64* %5, align 8, !tbaa !4
  %7 = call i8* @nish_str_from_u64(i64 %6)
  call void @nish_print(i8* %7)
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %8, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %9, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %10 = bitcast [2 x i64]* %arr.data to i8*
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %10, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %12 = bitcast i8* %10 to i64*
  %13 = getelementptr inbounds i64, i64* %12, i64 0
  store i64 9007199254740993, i64* %13, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %14 = getelementptr inbounds i64, i64* %12, i64 1
  store i64 -1, i64* %14, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %xs.addr, align 8
  %15 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %16 = load i64, i64* %forof.idx, align 8
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  %18 = load i64, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %19 = icmp ult i64 %16, %18
  br i1 %19, label %forof.body, label %forof.end

forof.body:
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %22 = bitcast i8* %21 to i64*
  %23 = getelementptr inbounds i64, i64* %22, i64 %16
  %24 = load i64, i64* %23, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store i64 %24, i64* %x.addr, align 8
  %25 = load i64, i64* %x.addr, align 8
  call void @show(i64 %25)
  br label %forof.inc

forof.inc:
  %26 = load i64, i64* %forof.idx, align 8
  %27 = add i64 %26, 1
  store i64 %27, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %28 = call i64 @top()
  %29 = call i8* @nish_str_from_u64(i64 %28)
  call void @nish_print(i8* %29)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }

!llvm.module.flags = !{!18, !19, !20, !21, !22}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i64", !1, i64 0}
!3 = !{!"Box", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"nish array"}
!6 = !{!"header", !5}
!7 = !{!"elements", !5}
!8 = !{!6}
!9 = !{!7}
!10 = !{!"header i64", !1, i64 0}
!11 = !{!"header ptr", !1, i64 0}
!12 = !{!"array header", !10, i64 0, !10, i64 8, !11, i64 16}
!13 = !{!12, !10, i64 0}
!14 = !{!12, !10, i64 8}
!15 = !{!12, !11, i64 16}
!16 = !{!"element i64", !1, i64 0}
!17 = !{!16, !16, i64 0}
!18 = !{i32 8, !"cf-protection-branch", i32 1}
!19 = !{i32 8, !"cf-protection-return", i32 1}
!20 = !{i32 8, !"branch-target-enforcement", i32 1}
!21 = !{i32 8, !"sign-return-address", i32 1}
!22 = !{i32 4, !"probe-stack", !"inline-asm"}
