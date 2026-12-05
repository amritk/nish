%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.Failure$en$FailureCode.2 = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i32 }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_result.i32.str = type { i1, i32, i8* }
%struct.nish_result.i32.$Failure$en$FailureCode.2 = type { i1, i32, %struct.Failure$en$FailureCode.2* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"empty input\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"load failed\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"tests/cases/failure_core_own_code.ts:13:54\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c" (\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"INTERNAL\00" }, align 8
@.enumstr.FailureCode.2 = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [9 x i8] }* @.str.5 to i8*)], align 8
@.str.6 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c") <- \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"MINE\00" }, align 8
@.enumstr.FailureCode = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*)], align 8
@.errname.PlainError = linkonce_odr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"Error\00" }, align 8
@.errname.std.Failure = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Failure\00" }, align 8
@.errcode.FailureCode.2 = linkonce_odr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"FailureCode.2\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #4
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0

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

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.str* @parse(i8* noundef nonnull noalias readonly align 8 nocapture %text) #0 {
entry:
  %0 = call zeroext i1 @nish_str_eq(i8* %text, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = call i8* @nish_alloc_struct(i64 16)
  %2 = bitcast i8* %1 to %struct.nish_result.i32.str*
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %2, i32 0, i32 0
  store i1 false, i1* %3, align 1
  %4 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %2, i32 0, i32 2
  store i8* bitcast ({ i64, [12 x i8] }* @.str.1 to i8*), i8** %4, align 8
  ret %struct.nish_result.i32.str* %2

if.end:
  %5 = bitcast i8* %text to i64*
  %6 = load i64, i64* %5, align 8
  %7 = trunc i64 %6 to i32
  %8 = call i8* @nish_alloc_struct(i64 16)
  %9 = bitcast i8* %8 to %struct.nish_result.i32.str*
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %9, i32 0, i32 0
  store i1 true, i1* %10, align 1
  %11 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %9, i32 0, i32 1
  store i32 %7, i32* %11, align 4
  ret %struct.nish_result.i32.str* %9
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.$Failure$en$FailureCode.2* @load(i8* noundef nonnull noalias readonly align 8 %text) #0 {
entry:
  %0 = call %struct.nish_result.i32.str* @parse(i8* %text)
  %1 = call %struct.nish_result.i32.$Failure$en$FailureCode.2* @nish.resultContextText$i32$en$FailureCode.2(%struct.nish_result.i32.str* %0, i32 0, i8* bitcast ({ i64, [12 x i8] }* @.str.2 to i8*), i1 false, i8* bitcast ({ i64, [43 x i8] }* @.str.3 to i8*))
  ret %struct.nish_result.i32.$Failure$en$FailureCode.2* %1
}

define noundef i32 @nish_main() #1 {
entry:
  %r.addr = alloca %struct.nish_result.i32.$Failure$en$FailureCode.2*, align 8
  %own.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_result.i32.$Failure$en$FailureCode.2* @load(i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  store %struct.nish_result.i32.$Failure$en$FailureCode.2* %0, %struct.nish_result.i32.$Failure$en$FailureCode.2** %r.addr, align 8
  %1 = load %struct.nish_result.i32.$Failure$en$FailureCode.2*, %struct.nish_result.i32.$Failure$en$FailureCode.2** %r.addr, align 8
  %2 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$FailureCode.2, %struct.nish_result.i32.$Failure$en$FailureCode.2* %1, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  %4 = xor i1 %3, true
  br i1 %4, label %if.then, label %if.end

if.then:
  %5 = load %struct.nish_result.i32.$Failure$en$FailureCode.2*, %struct.nish_result.i32.$Failure$en$FailureCode.2** %r.addr, align 8
  %6 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$FailureCode.2, %struct.nish_result.i32.$Failure$en$FailureCode.2* %5, i32 0, i32 2
  %7 = load %struct.Failure$en$FailureCode.2*, %struct.Failure$en$FailureCode.2** %6, align 8
  %8 = getelementptr inbounds %struct.Failure$en$FailureCode.2, %struct.Failure$en$FailureCode.2* %7, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [3 x i8] }* @.str.4 to i8*))
  %11 = load %struct.nish_result.i32.$Failure$en$FailureCode.2*, %struct.nish_result.i32.$Failure$en$FailureCode.2** %r.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$FailureCode.2, %struct.nish_result.i32.$Failure$en$FailureCode.2* %11, i32 0, i32 2
  %13 = load %struct.Failure$en$FailureCode.2*, %struct.Failure$en$FailureCode.2** %12, align 8
  %14 = getelementptr inbounds %struct.Failure$en$FailureCode.2, %struct.Failure$en$FailureCode.2* %13, i32 0, i32 10
  %15 = load i32, i32* %14, align 4
  %16 = sext i32 %15 to i64
  %17 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.FailureCode.2, i64 0, i64 %16
  %18 = load i8*, i8** %17, align 8
  %19 = call i8* @nish_str_concat(i8* %10, i8* %18)
  %20 = call i8* @nish_str_concat(i8* %19, i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*))
  %21 = load %struct.nish_result.i32.$Failure$en$FailureCode.2*, %struct.nish_result.i32.$Failure$en$FailureCode.2** %r.addr, align 8
  %22 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$FailureCode.2, %struct.nish_result.i32.$Failure$en$FailureCode.2* %21, i32 0, i32 2
  %23 = load %struct.Failure$en$FailureCode.2*, %struct.Failure$en$FailureCode.2** %22, align 8
  %24 = getelementptr inbounds %struct.Failure$en$FailureCode.2, %struct.Failure$en$FailureCode.2* %23, i32 0, i32 2
  %25 = load %struct.Error*, %struct.Error** %24, align 8
  %26 = icmp eq %struct.Error* %25, null
  br i1 %26, label %nullish.default, label %chain.next

chain.next:
  %27 = getelementptr inbounds %struct.Error, %struct.Error* %25, i32 0, i32 1
  %28 = load i8*, i8** %27, align 8
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %29 = phi i8* [ %28, %chain.next ], [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %nullish.default ]
  %30 = call i8* @nish_str_concat(i8* %20, i8* %29)
  call void @nish_print(i8* %30)
  br label %if.end

if.end:
  %31 = sext i32 0 to i64
  %32 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.FailureCode, i64 0, i64 %31
  %33 = load i8*, i8** %32, align 8
  store i8* %33, i8** %own.addr, align 8
  %34 = load i8*, i8** %own.addr, align 8
  call void @nish_print(i8* %34)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal void @nish.PlainError.constructor(%struct.PlainError* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause) #0 {
entry:
  %0 = getelementptr inbounds %struct.PlainError, %struct.PlainError* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [6 x i8] }* @.errname.PlainError to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.PlainError, %struct.PlainError* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.PlainError, %struct.PlainError* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Error* @nish.textError(i8* noundef nonnull noalias readonly align 8 %text) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.PlainError*
  call void @nish.PlainError.constructor(%struct.PlainError* %1, i8* %text, %struct.Error* null)
  %2 = bitcast %struct.PlainError* %1 to %struct.Error*
  ret %struct.Error* %2
}

define internal void @nish.Failure$en$FailureCode.2.constructor(%struct.Failure$en$FailureCode.2* noundef nonnull noalias align 8 dereferenceable(72) nocapture %this, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %context, i1 noundef zeroext %timed, double noundef %time) #0 {
entry:
  %0 = getelementptr inbounds %struct.Failure$en$FailureCode.2, %struct.Failure$en$FailureCode.2* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.Failure$en$FailureCode.2, %struct.Failure$en$FailureCode.2* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.Failure$en$FailureCode.2, %struct.Failure$en$FailureCode.2* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  %3 = sext i32 %code to i64
  %4 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.FailureCode.2, i64 0, i64 %3
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.Failure$en$FailureCode.2, %struct.Failure$en$FailureCode.2* %this, i32 0, i32 3
  store i8* %5, i8** %6, align 8
  %7 = getelementptr inbounds %struct.Failure$en$FailureCode.2, %struct.Failure$en$FailureCode.2* %this, i32 0, i32 4
  store i8* bitcast ({ i64, [14 x i8] }* @.errcode.FailureCode.2 to i8*), i8** %7, align 8
  %8 = getelementptr inbounds %struct.Failure$en$FailureCode.2, %struct.Failure$en$FailureCode.2* %this, i32 0, i32 5
  store i8* %location, i8** %8, align 8
  %9 = getelementptr inbounds %struct.Failure$en$FailureCode.2, %struct.Failure$en$FailureCode.2* %this, i32 0, i32 6
  store %struct.nish_array* %context, %struct.nish_array** %9, align 8
  %10 = getelementptr inbounds %struct.Failure$en$FailureCode.2, %struct.Failure$en$FailureCode.2* %this, i32 0, i32 7
  store double %time, double* %10, align 8
  %11 = getelementptr inbounds %struct.Failure$en$FailureCode.2, %struct.Failure$en$FailureCode.2* %this, i32 0, i32 8
  store i1 %shown, i1* %11, align 1
  %12 = getelementptr inbounds %struct.Failure$en$FailureCode.2, %struct.Failure$en$FailureCode.2* %this, i32 0, i32 9
  store i1 %timed, i1* %12, align 1
  %13 = getelementptr inbounds %struct.Failure$en$FailureCode.2, %struct.Failure$en$FailureCode.2* %this, i32 0, i32 10
  store i32 %code, i32* %13, align 4
  ret void
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.$Failure$en$FailureCode.2* @nish.resultContextText$i32$en$FailureCode.2(%struct.nish_result.i32.str* noundef nonnull align 8 dereferenceable(16) readonly nocapture %r, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  br i1 %1, label %if.then, label %if.end

if.then:
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %r, i32 0, i32 1
  %3 = load i32, i32* %2, align 4
  %4 = call i8* @nish_alloc_struct(i64 16)
  %5 = bitcast i8* %4 to %struct.nish_result.i32.$Failure$en$FailureCode.2*
  %6 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$FailureCode.2, %struct.nish_result.i32.$Failure$en$FailureCode.2* %5, i32 0, i32 0
  store i1 true, i1* %6, align 1
  %7 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$FailureCode.2, %struct.nish_result.i32.$Failure$en$FailureCode.2* %5, i32 0, i32 1
  store i32 %3, i32* %7, align 4
  ret %struct.nish_result.i32.$Failure$en$FailureCode.2* %5

if.end:
  %8 = call i8* @nish_alloc_struct(i64 72)
  %9 = bitcast i8* %8 to %struct.Failure$en$FailureCode.2*
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %r, i32 0, i32 2
  %11 = load i8*, i8** %10, align 8
  %12 = call %struct.Error* @nish.textError(i8* %11)
  %13 = call i8* @nish_alloc_struct(i64 24)
  %14 = bitcast i8* %13 to %struct.nish_array*
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  store i64 0, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 1
  store i64 0, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  store i8* null, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  call void @nish.Failure$en$FailureCode.2.constructor(%struct.Failure$en$FailureCode.2* %9, i32 %code, i8* %message, %struct.Error* %12, i1 %shown, i8* %location, %struct.nish_array* %14, i1 false, double 0x0000000000000000)
  %18 = call i8* @nish_alloc_struct(i64 16)
  %19 = bitcast i8* %18 to %struct.nish_result.i32.$Failure$en$FailureCode.2*
  %20 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$FailureCode.2, %struct.nish_result.i32.$Failure$en$FailureCode.2* %19, i32 0, i32 0
  store i1 false, i1* %20, align 1
  %21 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$FailureCode.2, %struct.nish_result.i32.$Failure$en$FailureCode.2* %19, i32 0, i32 2
  store %struct.Failure$en$FailureCode.2* %9, %struct.Failure$en$FailureCode.2** %21, align 8
  ret %struct.nish_result.i32.$Failure$en$FailureCode.2* %19
}

define internal noundef nonnull align 8 i8* @nish.failureCodeText$en$FailureCode.2(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$en$FailureCode.2(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*)
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
