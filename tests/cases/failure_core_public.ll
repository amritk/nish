%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.Failure$en$UserCode = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i32 }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_result.str.$Failure$en$UserCode = type { i1, i8*, %struct.Failure$en$UserCode* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"User does not exist\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"tests/cases/failure_core_public.ts:6:16\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"USER_NOT_FOUND\00" }, align 8
@.enumstr.UserCode = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [15 x i8] }* @.str.3 to i8*)], align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.errname.std.Failure = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Failure\00" }, align 8
@.errcode.UserCode = linkonce_odr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"UserCode\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0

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

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.$Failure$en$UserCode* @find(i8* noundef nonnull noalias readonly align 8 %id) #0 {
entry:
  %0 = bitcast i8* %id to i64*
  %1 = load i64, i64* %0, align 8
  %2 = trunc i64 %1 to i32
  %3 = icmp eq i32 %2, 0
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = call %struct.Failure$en$UserCode* @nish.failureNew$en$UserCode(i32 0, i8* bitcast ({ i64, [20 x i8] }* @.str.0 to i8*), i1 true, i8* bitcast ({ i64, [40 x i8] }* @.str.1 to i8*))
  %5 = call i8* @nish_alloc_struct(i64 24)
  %6 = bitcast i8* %5 to %struct.nish_result.str.$Failure$en$UserCode*
  %7 = getelementptr inbounds %struct.nish_result.str.$Failure$en$UserCode, %struct.nish_result.str.$Failure$en$UserCode* %6, i32 0, i32 0
  store i1 false, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.str.$Failure$en$UserCode, %struct.nish_result.str.$Failure$en$UserCode* %6, i32 0, i32 2
  store %struct.Failure$en$UserCode* %4, %struct.Failure$en$UserCode** %8, align 8
  ret %struct.nish_result.str.$Failure$en$UserCode* %6

if.end:
  %9 = call i8* @nish_alloc_struct(i64 24)
  %10 = bitcast i8* %9 to %struct.nish_result.str.$Failure$en$UserCode*
  %11 = getelementptr inbounds %struct.nish_result.str.$Failure$en$UserCode, %struct.nish_result.str.$Failure$en$UserCode* %10, i32 0, i32 0
  store i1 true, i1* %11, align 1
  %12 = getelementptr inbounds %struct.nish_result.str.$Failure$en$UserCode, %struct.nish_result.str.$Failure$en$UserCode* %10, i32 0, i32 1
  store i8* %id, i8** %12, align 8
  ret %struct.nish_result.str.$Failure$en$UserCode* %10
}

define noundef i32 @nish_main() #1 {
entry:
  %r.addr = alloca %struct.nish_result.str.$Failure$en$UserCode*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_result.str.$Failure$en$UserCode* @find(i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*))
  store %struct.nish_result.str.$Failure$en$UserCode* %0, %struct.nish_result.str.$Failure$en$UserCode** %r.addr, align 8
  %1 = load %struct.nish_result.str.$Failure$en$UserCode*, %struct.nish_result.str.$Failure$en$UserCode** %r.addr, align 8
  %2 = getelementptr inbounds %struct.nish_result.str.$Failure$en$UserCode, %struct.nish_result.str.$Failure$en$UserCode* %1, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  br i1 %3, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %4 = load %struct.nish_result.str.$Failure$en$UserCode*, %struct.nish_result.str.$Failure$en$UserCode** %r.addr, align 8
  %5 = getelementptr inbounds %struct.nish_result.str.$Failure$en$UserCode, %struct.nish_result.str.$Failure$en$UserCode* %4, i32 0, i32 2
  %6 = load %struct.Failure$en$UserCode*, %struct.Failure$en$UserCode** %5, align 8
  %7 = getelementptr inbounds %struct.Failure$en$UserCode, %struct.Failure$en$UserCode* %6, i32 0, i32 10
  %8 = load i32, i32* %7, align 4
  %9 = sext i32 %8 to i64
  %10 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.UserCode, i64 0, i64 %9
  %11 = load i8*, i8** %10, align 8
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %13 = load %struct.nish_result.str.$Failure$en$UserCode*, %struct.nish_result.str.$Failure$en$UserCode** %r.addr, align 8
  %14 = getelementptr inbounds %struct.nish_result.str.$Failure$en$UserCode, %struct.nish_result.str.$Failure$en$UserCode* %13, i32 0, i32 2
  %15 = load %struct.Failure$en$UserCode*, %struct.Failure$en$UserCode** %14, align 8
  %16 = getelementptr inbounds %struct.Failure$en$UserCode, %struct.Failure$en$UserCode* %15, i32 0, i32 8
  %17 = load i1, i1* %16, align 1
  %18 = select i1 %17, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %19 = call i8* @nish_str_concat(i8* %12, i8* %18)
  %20 = call i8* @nish_str_concat(i8* %19, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %21 = load %struct.nish_result.str.$Failure$en$UserCode*, %struct.nish_result.str.$Failure$en$UserCode** %r.addr, align 8
  %22 = getelementptr inbounds %struct.nish_result.str.$Failure$en$UserCode, %struct.nish_result.str.$Failure$en$UserCode* %21, i32 0, i32 2
  %23 = load %struct.Failure$en$UserCode*, %struct.Failure$en$UserCode** %22, align 8
  %24 = getelementptr inbounds %struct.Failure$en$UserCode, %struct.Failure$en$UserCode* %23, i32 0, i32 1
  %25 = load i8*, i8** %24, align 8
  %26 = call i8* @nish_str_concat(i8* %20, i8* %25)
  call void @nish_print(i8* %26)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal void @nish.Failure$en$UserCode.constructor(%struct.Failure$en$UserCode* noundef nonnull noalias align 8 dereferenceable(72) nocapture %this, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %context, i1 noundef zeroext %timed, double noundef %time) #0 {
entry:
  %0 = getelementptr inbounds %struct.Failure$en$UserCode, %struct.Failure$en$UserCode* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.Failure$en$UserCode, %struct.Failure$en$UserCode* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.Failure$en$UserCode, %struct.Failure$en$UserCode* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  %3 = sext i32 %code to i64
  %4 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.UserCode, i64 0, i64 %3
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.Failure$en$UserCode, %struct.Failure$en$UserCode* %this, i32 0, i32 3
  store i8* %5, i8** %6, align 8
  %7 = getelementptr inbounds %struct.Failure$en$UserCode, %struct.Failure$en$UserCode* %this, i32 0, i32 4
  store i8* bitcast ({ i64, [9 x i8] }* @.errcode.UserCode to i8*), i8** %7, align 8
  %8 = getelementptr inbounds %struct.Failure$en$UserCode, %struct.Failure$en$UserCode* %this, i32 0, i32 5
  store i8* %location, i8** %8, align 8
  %9 = getelementptr inbounds %struct.Failure$en$UserCode, %struct.Failure$en$UserCode* %this, i32 0, i32 6
  store %struct.nish_array* %context, %struct.nish_array** %9, align 8
  %10 = getelementptr inbounds %struct.Failure$en$UserCode, %struct.Failure$en$UserCode* %this, i32 0, i32 7
  store double %time, double* %10, align 8
  %11 = getelementptr inbounds %struct.Failure$en$UserCode, %struct.Failure$en$UserCode* %this, i32 0, i32 8
  store i1 %shown, i1* %11, align 1
  %12 = getelementptr inbounds %struct.Failure$en$UserCode, %struct.Failure$en$UserCode* %this, i32 0, i32 9
  store i1 %timed, i1* %12, align 1
  %13 = getelementptr inbounds %struct.Failure$en$UserCode, %struct.Failure$en$UserCode* %this, i32 0, i32 10
  store i32 %code, i32* %13, align 4
  ret void
}

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$UserCode* @nish.failureNew$en$UserCode(i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 72)
  %1 = bitcast i8* %0 to %struct.Failure$en$UserCode*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  call void @nish.Failure$en$UserCode.constructor(%struct.Failure$en$UserCode* %1, i32 %code, i8* %message, %struct.Error* null, i1 %shown, i8* %location, %struct.nish_array* %3, i1 false, double 0x0000000000000000)
  ret %struct.Failure$en$UserCode* %1
}

define internal noundef nonnull align 8 i8* @nish.failureCodeText$en$UserCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$en$UserCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*)
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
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
