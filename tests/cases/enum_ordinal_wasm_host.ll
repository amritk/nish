target datalayout = "e-m:e-p:32:32-p10:8:8-p20:8:8-i64:64-n32:64-S128-ni:1:10:20"
target triple = "wasm32-unknown-unknown"

%struct.nish_array = type { i64, i64, i8* }

@nish_const_0_WEIGHTS.data = private unnamed_addr constant [3 x i32] [i32 10, i32 20, i32 30], align 16
@nish_const_0_WEIGHTS = internal constant %struct.nish_array { i64 3, i64 3, i8* bitcast ([3 x i32]* @nish_const_0_WEIGHTS.data to i8*) }, align 8
@nish_storage_0_cells.data = global [3 x i32] zeroinitializer, align 16
@nish_storage_0_cells = global %struct.nish_array { i64 3, i64 3, i8* bitcast ([3 x i32]* @nish_storage_0_cells.data to i8*) }, align 8

declare i32 @mode(i8 zeroext) #3

define noundef i32 @fromHost(i8 noundef %level) #0 {
entry:
  %0 = call i32 @mode(i8 zeroext %level)
  %1 = icmp ult i32 %0, 3
  %2 = select i1 %1, i32 %0, i32 0
  %3 = sext i32 %2 to i64
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_const_0_WEIGHTS, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = bitcast i8* %5 to i32*
  %7 = getelementptr inbounds i32, i32* %6, i64 %3
  %8 = load i32, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  ret i32 %8
}

define noundef i32 @fromMemory(i32 noundef %i) #1 {
entry:
  %0 = icmp slt i32 %i, 0
  br i1 %0, label %lor.end, label %lor.rhs

lor.rhs:
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_cells, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %3 = trunc i64 %2 to i32
  %4 = icmp sge i32 %i, %3
  br label %lor.end

lor.end:
  %5 = phi i1 [ true, %entry ], [ %4, %lor.rhs ]
  br i1 %5, label %if.then, label %if.end

if.then:
  ret i32 -1

if.end:
  %6 = sext i32 %i to i64
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_cells, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = bitcast i8* %8 to i32*
  %10 = getelementptr inbounds i32, i32* %9, i64 %6
  %11 = load i32, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  %12 = icmp ult i32 %11, 3
  %13 = select i1 %12, i32 %11, i32 0
  %14 = sext i32 %13 to i64
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_const_0_WEIGHTS, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = bitcast i8* %16 to i32*
  %18 = getelementptr inbounds i32, i32* %17, i64 %14
  %19 = load i32, i32* %18, align 4, !alias.scope !4, !noalias !3, !tbaa !12
  ret i32 %19
}

define noundef i32 @named() #2 {
entry:
  ret i32 2
}

attributes #0 = { nounwind }
attributes #1 = { nounwind willreturn readonly }
attributes #2 = { nounwind willreturn readnone }
attributes #3 = { "wasm-import-module"="host" "wasm-import-name"="mode" }

!0 = !{!"nish array"}
!1 = !{!"header", !0}
!2 = !{!"elements", !0}
!3 = !{!1}
!4 = !{!2}
!5 = !{!"nish TBAA"}
!6 = !{!"omnipotent char", !5, i64 0}
!7 = !{!"header i64", !6, i64 0}
!8 = !{!"header ptr", !6, i64 0}
!9 = !{!"array header", !7, i64 0, !7, i64 8, !8, i64 16}
!10 = !{!9, !8, i64 16}
!11 = !{!"element i32", !6, i64 0}
!12 = !{!11, !11, i64 0}
!13 = !{!9, !7, i64 0}
