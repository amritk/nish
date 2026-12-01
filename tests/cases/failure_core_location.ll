%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.Failure$en$AppCode = type { i8*, i8*, %struct.Error*, i32, i1, i8*, %struct.nish_array*, i1, double }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_result.i32.str = type { i1, i32, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.i32.$Failure$en$AppCode = type { i1, i32, %struct.Failure$en$AppCode* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"failure_core_location\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"made\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [59 x i8] } { i64 58, [59 x i8] c"<root>/tests/cases/failure_core_location.ts:11:13\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"wrapped\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [59 x i8] } { i64 58, [59 x i8] c"<root>/tests/cases/failure_core_location.ts:13:13\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"context\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [59 x i8] } { i64 58, [59 x i8] c"<root>/tests/cases/failure_core_location.ts:15:13\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"Error\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Failure\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #0
declare i64 @nish_str_index_of(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #4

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

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.str* @fail() #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.nish_result.i32.str*
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %1, i32 0, i32 0
  store i1 false, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %1, i32 0, i32 2
  store i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*), i8** %3, align 8
  ret %struct.nish_result.i32.str* %1
}

define internal noundef nonnull align 8 i8* @site(i8* noundef nonnull noalias readonly align 8 nocapture %location) #1 {
entry:
  %0 = bitcast i8* %location to i64*
  %1 = load i64, i64* %0, align 8
  %2 = call i64 @nish_str_index_of(i8* %location, i8* bitcast ({ i64, [22 x i8] }* @.str.1 to i8*))
  %3 = trunc i64 %2 to i32
  %4 = sext i32 %3 to i64
  %5 = icmp ule i64 %4, %1
  br i1 %5, label %slice.ok, label %slice.fail

slice.fail:
  call void @nish_panic_slice(i64 %4, i64 %1, i64 %1)
  unreachable

slice.ok:
  %6 = sub i64 %1, %4
  %7 = getelementptr inbounds i8, i8* %location, i64 8
  %8 = getelementptr inbounds i8, i8* %7, i64 %4
  %9 = call i8* @nish_str_new(i8* %8, i64 %6)
  ret i8* %9
}

define noundef i32 @nish_main() #1 {
entry:
  %f.addr = alloca %struct.Failure$en$AppCode*, align 8
  %w.addr = alloca %struct.Failure$en$AppCode*, align 8
  %r.addr = alloca %struct.nish_result.i32.$Failure$en$AppCode*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.Failure$en$AppCode* @nish.failureNew$en$AppCode(i32 0, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), i1 false, i8* bitcast ({ i64, [59 x i8] }* @.str.3 to i8*))
  store %struct.Failure$en$AppCode* %0, %struct.Failure$en$AppCode** %f.addr, align 8
  %1 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %f.addr, align 8
  %2 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %1, i32 0, i32 5
  %3 = load i8*, i8** %2, align 8
  %4 = call i64 @nish_arena_mark()
  %5 = call i8* @site(i8* %3)
  %6 = call i8* @nish_arena_keep(i64 %4, i8* %5)
  call void @nish_print(i8* %6)
  %7 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %f.addr, align 8
  %8 = bitcast %struct.Failure$en$AppCode* %7 to %struct.Error*
  %9 = call %struct.Failure$en$AppCode* @nish.failureWrap$en$AppCode(%struct.Error* %8, i32 0, i8* bitcast ({ i64, [8 x i8] }* @.str.4 to i8*), i1 false, i8* bitcast ({ i64, [59 x i8] }* @.str.5 to i8*))
  store %struct.Failure$en$AppCode* %9, %struct.Failure$en$AppCode** %w.addr, align 8
  %10 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %w.addr, align 8
  %11 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %10, i32 0, i32 5
  %12 = load i8*, i8** %11, align 8
  %13 = call i64 @nish_arena_mark()
  %14 = call i8* @site(i8* %12)
  %15 = call i8* @nish_arena_keep(i64 %13, i8* %14)
  call void @nish_print(i8* %15)
  %16 = call %struct.nish_result.i32.str* @fail()
  %17 = call %struct.nish_result.i32.$Failure$en$AppCode* @nish.resultContextText$i32$en$AppCode(%struct.nish_result.i32.str* %16, i32 0, i8* bitcast ({ i64, [8 x i8] }* @.str.6 to i8*), i1 false, i8* bitcast ({ i64, [59 x i8] }* @.str.7 to i8*))
  store %struct.nish_result.i32.$Failure$en$AppCode* %17, %struct.nish_result.i32.$Failure$en$AppCode** %r.addr, align 8
  %18 = load %struct.nish_result.i32.$Failure$en$AppCode*, %struct.nish_result.i32.$Failure$en$AppCode** %r.addr, align 8
  %19 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %18, i32 0, i32 0
  %20 = load i1, i1* %19, align 1
  br i1 %20, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %21 = load %struct.nish_result.i32.$Failure$en$AppCode*, %struct.nish_result.i32.$Failure$en$AppCode** %r.addr, align 8
  %22 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %21, i32 0, i32 2
  %23 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %22, align 8
  %24 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %23, i32 0, i32 5
  %25 = load i8*, i8** %24, align 8
  %26 = call i64 @nish_arena_mark()
  %27 = call i8* @site(i8* %25)
  %28 = call i8* @nish_arena_keep(i64 %26, i8* %27)
  call void @nish_print(i8* %28)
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
  store i8* bitcast ({ i64, [6 x i8] }* @.str.8 to i8*), i8** %0, align 8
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

define internal void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* noundef nonnull noalias align 8 dereferenceable(64) nocapture %this, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.str.9 to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  %3 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 3
  store i32 %code, i32* %3, align 4
  %4 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 4
  store i1 %shown, i1* %4, align 1
  %5 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 5
  store i8* %location, i8** %5, align 8
  %6 = call i8* @nish_alloc_struct(i64 24)
  %7 = bitcast i8* %6 to %struct.nish_array*
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  store i64 0, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  store i64 0, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  store i8* null, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %11 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 6
  store %struct.nish_array* %7, %struct.nish_array** %11, align 8
  %12 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 7
  store i1 false, i1* %12, align 1
  %13 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 8
  store double 0x0000000000000000, double* %13, align 8
  ret void
}

define internal noundef nonnull align 8 dereferenceable(64) %struct.Failure$en$AppCode* @nish.failureNew$en$AppCode(i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 64)
  %1 = bitcast i8* %0 to %struct.Failure$en$AppCode*
  call void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* %1, i32 %code, i8* %message, %struct.Error* null, i1 %shown, i8* %location)
  ret %struct.Failure$en$AppCode* %1
}

define internal noundef nonnull align 8 dereferenceable(64) %struct.Failure$en$AppCode* @nish.failureWrap$en$AppCode(%struct.Error* noundef nonnull align 8 dereferenceable(24) %cause, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 64)
  %1 = bitcast i8* %0 to %struct.Failure$en$AppCode*
  call void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* %1, i32 %code, i8* %message, %struct.Error* %cause, i1 %shown, i8* %location)
  ret %struct.Failure$en$AppCode* %1
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.$Failure$en$AppCode* @nish.resultContextText$i32$en$AppCode(%struct.nish_result.i32.str* noundef nonnull align 8 dereferenceable(16) readonly nocapture %r, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  br i1 %1, label %if.then, label %if.end

if.then:
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %r, i32 0, i32 1
  %3 = load i32, i32* %2, align 4
  %4 = call i8* @nish_alloc_struct(i64 16)
  %5 = bitcast i8* %4 to %struct.nish_result.i32.$Failure$en$AppCode*
  %6 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %5, i32 0, i32 0
  store i1 true, i1* %6, align 1
  %7 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %5, i32 0, i32 1
  store i32 %3, i32* %7, align 4
  ret %struct.nish_result.i32.$Failure$en$AppCode* %5

if.end:
  %8 = call i8* @nish_alloc_struct(i64 64)
  %9 = bitcast i8* %8 to %struct.Failure$en$AppCode*
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %r, i32 0, i32 2
  %11 = load i8*, i8** %10, align 8
  %12 = call %struct.Error* @nish.textError(i8* %11)
  call void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* %9, i32 %code, i8* %message, %struct.Error* %12, i1 %shown, i8* %location)
  %13 = call i8* @nish_alloc_struct(i64 16)
  %14 = bitcast i8* %13 to %struct.nish_result.i32.$Failure$en$AppCode*
  %15 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %14, i32 0, i32 0
  store i1 false, i1* %15, align 1
  %16 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %14, i32 0, i32 2
  store %struct.Failure$en$AppCode* %9, %struct.Failure$en$AppCode** %16, align 8
  ret %struct.nish_result.i32.$Failure$en$AppCode* %14
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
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
