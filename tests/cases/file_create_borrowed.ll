%struct.FileWriter = type { i32 }
%struct.Builder = type { i64, i32, i32, i64 }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_array = type { i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"slice out of range: [\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c") of length \00" }, align 8

declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noundef i32 @nish_file_write(i32 noundef, i8* nocapture noundef readonly, i64 noundef) #0
declare noundef i32 @nish_file_write_builder(i32 noundef, i8* noundef nonnull align 8 nocapture readonly) #0
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #2

define { i1, i32, i32 } @put(%struct.FileWriter* noundef nonnull readonly align 8 dereferenceable(4) nocapture %file, %struct.Builder* noundef nonnull readonly align 8 dereferenceable(24) nocapture %text) #0 {
entry:
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %0 = call { i1, i32, i32 } @nish.FileWriter.write(%struct.FileWriter* %file, %struct.Builder* %text)
  %1 = extractvalue { i1, i32, i32 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i32, i32 } %0, 2
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %3, i32* %4, align 4
  %5 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %6 = load i1, i1* %5, align 1
  %7 = insertvalue { i1, i32, i32 } undef, i1 %6, 0
  %8 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  %9 = load i32, i32* %8, align 4
  %10 = insertvalue { i1, i32, i32 } %7, i32 %9, 2
  ret { i1, i32, i32 } %10
}

define { i1, i32, i32 } @putBytes(%struct.FileWriter* noundef nonnull readonly align 8 dereferenceable(4) nocapture %file, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %bytes) #0 {
entry:
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %bytes, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = call { i1, i32, i32 } @nish.FileWriter.writeBytes(%struct.FileWriter* %file, %struct.nish_array* %bytes, i32 0, i32 %2)
  %4 = extractvalue { i1, i32, i32 } %3, 0
  %5 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = extractvalue { i1, i32, i32 } %3, 2
  %7 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %6, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i32, i32 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  %12 = load i32, i32* %11, align 4
  %13 = insertvalue { i1, i32, i32 } %10, i32 %12, 2
  ret { i1, i32, i32 } %13
}

define internal { i1, i32, i32 } @nish.FileWriter.write(%struct.FileWriter* noundef nonnull readonly align 8 dereferenceable(4) nocapture %this, %struct.Builder* noundef nonnull readonly align 8 dereferenceable(24) nocapture %text) #0 {
entry:
  %code.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.FileWriter, %struct.FileWriter* %this, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !13
  %2 = call i32 @nish.writeOut(i32 %1, %struct.Builder* %text)
  store i32 %2, i32* %code.addr, align 4
  %3 = load i32, i32* %code.addr, align 4
  %4 = icmp ne i32 %3, 0
  br i1 %4, label %if.then, label %if.end

if.then:
  %5 = load i32, i32* %code.addr, align 4
  %6 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %5, 2
  ret { i1, i32, i32 } %6

if.end:
  ret { i1, i32, i32 } { i1 true, i32 undef, i32 undef }
}

define internal { i1, i32, i32 } @nish.FileWriter.writeBytes(%struct.FileWriter* noundef nonnull readonly align 8 dereferenceable(4) nocapture %this, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %bytes, i32 noundef %start, i32 noundef %end) #0 {
entry:
  %code.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = icmp slt i32 %start, 0
  br i1 %0, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %1 = icmp slt i32 %end, %start
  br label %lor.end.1

lor.end.1:
  %2 = phi i1 [ true, %entry ], [ %1, %lor.rhs.1 ]
  br i1 %2, label %lor.end, label %lor.rhs

lor.rhs:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %bytes, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = trunc i64 %4 to i32
  %6 = icmp sgt i32 %end, %5
  br label %lor.end

lor.end:
  %7 = phi i1 [ true, %lor.end.1 ], [ %6, %lor.rhs ]
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = call i8* @nish_str_from_i32(i32 %start)
  %9 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.0 to i8*), i8* %8)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [3 x i8] }* @.str.1 to i8*))
  %11 = call i8* @nish_str_from_i32(i32 %end)
  %12 = call i8* @nish_str_concat(i8* %10, i8* %11)
  %13 = call i8* @nish_str_concat(i8* %12, i8* bitcast ({ i64, [13 x i8] }* @.str.2 to i8*))
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %bytes, i64 0, i32 0
  %15 = load i64, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %16 = trunc i64 %15 to i32
  %17 = call i8* @nish_str_from_i32(i32 %16)
  %18 = call i8* @nish_str_concat(i8* %13, i8* %17)
  call void @nish_panic(i8* %18)
  unreachable

if.end:
  %19 = getelementptr inbounds %struct.FileWriter, %struct.FileWriter* %this, i32 0, i32 0
  %20 = load i32, i32* %19, align 4, !tbaa !13
  %21 = call i32 @nish.writeRange(i32 %20, %struct.nish_array* %bytes, i32 %start, i32 %end)
  store i32 %21, i32* %code.addr, align 4
  %22 = load i32, i32* %code.addr, align 4
  %23 = icmp ne i32 %22, 0
  br i1 %23, label %if.then.1, label %if.end.1

if.then.1:
  %24 = load i32, i32* %code.addr, align 4
  %25 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %24, 2
  call void @nish_arena_release(i64 %arena.mark)
  ret { i1, i32, i32 } %25

if.end.1:
  call void @nish_arena_release(i64 %arena.mark)
  ret { i1, i32, i32 } { i1 true, i32 undef, i32 undef }
}

define internal noundef i32 @nish.writeOut(i32 noundef %fd, %struct.Builder* noundef nonnull readonly align 8 dereferenceable(24) nocapture %text) #0 {
entry:
  %0 = bitcast %struct.Builder* %text to i8*
  %1 = call i32 @nish_file_write_builder(i32 %fd, i8* %0)
  ret i32 %1
}

define internal noundef i32 @nish.writeRange(i32 noundef %fd, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %bytes, i32 noundef %start, i32 noundef %end) #0 {
entry:
  %0 = sext i32 %start to i64
  %1 = sext i32 %end to i64
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %bytes, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %4 = getelementptr inbounds i8, i8* %3, i64 %0
  %5 = sub i64 %1, %0
  %6 = call i32 @nish_file_write(i32 %fd, i8* %4, i64 %5)
  ret i32 %6
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind noreturn cold "probe-stack"="inline-asm" }

!llvm.module.flags = !{!15, !16, !17, !18, !19}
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
!10 = !{!9, !7, i64 0}
!11 = !{!"i32", !6, i64 0}
!12 = !{!"FileWriter", !11, i64 0}
!13 = !{!12, !11, i64 0}
!14 = !{!9, !8, i64 16}
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
