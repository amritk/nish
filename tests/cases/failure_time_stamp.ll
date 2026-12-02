%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.Failure$str = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, i1, i8*, %struct.nish_array*, i1, double }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"EOF\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"short read\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"tests/cases/failure_time_stamp.ts:5:16\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.errname.std.Failure = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Failure\00" }, align 8
@.errcode.string = linkonce_odr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"string\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare double @nish_date_now() #1

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #4 {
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
  %base.addr = alloca %struct.Failure$str*, align 8
  %stamped.addr = alloca %struct.Failure$str*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.Failure$str* @nish.failureNew$str(i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [11 x i8] }* @.str.1 to i8*), i1 true, i8* bitcast ({ i64, [39 x i8] }* @.str.2 to i8*))
  store %struct.Failure$str* %0, %struct.Failure$str** %base.addr, align 8
  %1 = load %struct.Failure$str*, %struct.Failure$str** %base.addr, align 8
  %2 = call %struct.Failure$str* @nish.failureWithTime$str(%struct.Failure$str* %1)
  store %struct.Failure$str* %2, %struct.Failure$str** %stamped.addr, align 8
  %3 = load %struct.Failure$str*, %struct.Failure$str** %base.addr, align 8
  %4 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %3, i32 0, i32 9
  %5 = load i1, i1* %4, align 1
  %6 = select i1 %5, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %7 = call i8* @nish_str_concat(i8* %6, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %8 = load %struct.Failure$str*, %struct.Failure$str** %stamped.addr, align 8
  %9 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %8, i32 0, i32 9
  %10 = load i1, i1* %9, align 1
  %11 = select i1 %10, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %12 = call i8* @nish_str_concat(i8* %7, i8* %11)
  %13 = call i8* @nish_str_concat(i8* %12, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %14 = load %struct.Failure$str*, %struct.Failure$str** %stamped.addr, align 8
  %15 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %14, i32 0, i32 5
  %16 = load i8*, i8** %15, align 8
  %17 = call i8* @nish_str_concat(i8* %13, i8* %16)
  %18 = call i8* @nish_str_concat(i8* %17, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %19 = load %struct.Failure$str*, %struct.Failure$str** %stamped.addr, align 8
  %20 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %19, i32 0, i32 1
  %21 = load i8*, i8** %20, align 8
  %22 = call i8* @nish_str_concat(i8* %18, i8* %21)
  call void @nish_print(i8* %22)
  %23 = load %struct.Failure$str*, %struct.Failure$str** %stamped.addr, align 8
  %24 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %23, i32 0, i32 10
  %25 = load double, double* %24, align 8
  %26 = fcmp ogt double %25, 0x4278BCFE56800000
  br i1 %26, label %land.rhs, label %land.end

land.rhs:
  %27 = load %struct.Failure$str*, %struct.Failure$str** %base.addr, align 8
  %28 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %27, i32 0, i32 10
  %29 = load double, double* %28, align 8
  %30 = fcmp oeq double %29, 0x0000000000000000
  br label %land.end

land.end:
  %31 = phi i1 [ false, %entry ], [ %30, %land.rhs ]
  br i1 %31, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %32 = phi i32 [ 0, %cond.true ], [ 1, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %32
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal void @nish.Failure$str.constructor(%struct.Failure$str* noundef nonnull noalias align 8 dereferenceable(88) nocapture %this, i8* noundef nonnull noalias readonly align 8 %code, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %context, i1 noundef zeroext %timed, double noundef %time) #1 {
entry:
  %0 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  %3 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %this, i32 0, i32 3
  store i8* %code, i8** %3, align 8
  %4 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %this, i32 0, i32 4
  store i8* bitcast ({ i64, [7 x i8] }* @.errcode.string to i8*), i8** %4, align 8
  %5 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %this, i32 0, i32 5
  store i8* %code, i8** %5, align 8
  %6 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %this, i32 0, i32 6
  store i1 %shown, i1* %6, align 1
  %7 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %this, i32 0, i32 7
  store i8* %location, i8** %7, align 8
  %8 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %this, i32 0, i32 8
  store %struct.nish_array* %context, %struct.nish_array** %8, align 8
  %9 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %this, i32 0, i32 9
  store i1 %timed, i1* %9, align 1
  %10 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %this, i32 0, i32 10
  store double %time, double* %10, align 8
  ret void
}

define internal noundef nonnull align 8 dereferenceable(88) %struct.Failure$str* @nish.failureNew$str(i8* noundef nonnull noalias readonly align 8 %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 88)
  %1 = bitcast i8* %0 to %struct.Failure$str*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  call void @nish.Failure$str.constructor(%struct.Failure$str* %1, i8* %code, i8* %message, %struct.Error* null, i1 %shown, i8* %location, %struct.nish_array* %3, i1 false, double 0x0000000000000000)
  ret %struct.Failure$str* %1
}

define internal noundef nonnull align 8 dereferenceable(88) %struct.Failure$str* @nish.failureWithTime$str(%struct.Failure$str* noundef nonnull readonly align 8 dereferenceable(88) nocapture %e) #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 88)
  %1 = bitcast i8* %0 to %struct.Failure$str*
  %2 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %e, i32 0, i32 5
  %3 = load i8*, i8** %2, align 8
  %4 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %e, i32 0, i32 1
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %e, i32 0, i32 2
  %7 = load %struct.Error*, %struct.Error** %6, align 8
  %8 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %e, i32 0, i32 6
  %9 = load i1, i1* %8, align 1
  %10 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %e, i32 0, i32 7
  %11 = load i8*, i8** %10, align 8
  %12 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %e, i32 0, i32 8
  %13 = load %struct.nish_array*, %struct.nish_array** %12, align 8
  %14 = call double @nish_date_now()
  call void @nish.Failure$str.constructor(%struct.Failure$str* %1, i8* %3, i8* %5, %struct.Error* %7, i1 %9, i8* %11, %struct.nish_array* %13, i1 true, double %14)
  ret %struct.Failure$str* %1
}

define internal noundef nonnull align 8 i8* @nish.failureCodeText$str(i8* noundef nonnull noalias readonly align 8 nocapture %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.6 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$str(i8* noundef nonnull noalias readonly align 8 nocapture %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.6 to i8*)
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!13, !14, !15, !16, !17}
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
!11 = !{!9, !7, i64 8}
!12 = !{!9, !8, i64 16}
!13 = !{i32 8, !"cf-protection-branch", i32 1}
!14 = !{i32 8, !"cf-protection-return", i32 1}
!15 = !{i32 8, !"branch-target-enforcement", i32 1}
!16 = !{i32 8, !"sign-return-address", i32 1}
!17 = !{i32 4, !"probe-stack", !"inline-asm"}
