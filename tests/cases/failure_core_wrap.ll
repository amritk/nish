%struct.DbError = type { i8*, i8*, %struct.Error* }
%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.Failure$en$AppCode = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i32 }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.errname.DbError = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"DbError\00" }, align 8
@.str.0 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"db down\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"load\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"tests/cases/failure_core_wrap.ts:22:13\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"Please try again\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"tests/cases/failure_core_wrap.ts:24:13\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" <- \00" }, align 8
@.errname.std.Failure = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Failure\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"LOAD\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"SHOW\00" }, align 8
@.enumstr.AppCode = private unnamed_addr constant [2 x i8*] [i8* bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*)], align 8
@.errcode.AppCode = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"AppCode\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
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

define internal void @DbError.constructor(%struct.DbError* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, i8* noundef nonnull noalias readonly align 8 %message) #0 {
entry:
  %0 = getelementptr inbounds %struct.DbError, %struct.DbError* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.errname.DbError to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.DbError, %struct.DbError* %this, i32 0, i32 2
  store %struct.Error* null, %struct.Error** %1, align 8
  %2 = getelementptr inbounds %struct.DbError, %struct.DbError* %this, i32 0, i32 1
  store i8* %message, i8** %2, align 8
  ret void
}

define noundef i32 @nish_main() #1 {
entry:
  %w.addr = alloca %struct.Failure$en$AppCode*, align 8
  %p.addr = alloca %struct.Failure$en$AppCode*, align 8
  %c.addr = alloca %struct.Error*, align 8
  %head.addr = alloca %struct.Error*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.DbError*
  call void @DbError.constructor(%struct.DbError* %1, i8* bitcast ({ i64, [8 x i8] }* @.str.0 to i8*))
  %2 = bitcast %struct.DbError* %1 to %struct.Error*
  %3 = call %struct.Failure$en$AppCode* @nish.failureWrap$en$AppCode(%struct.Error* %2, i32 0, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i1 false, i8* bitcast ({ i64, [39 x i8] }* @.str.2 to i8*))
  store %struct.Failure$en$AppCode* %3, %struct.Failure$en$AppCode** %w.addr, align 8
  %4 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %w.addr, align 8
  %5 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %4, i32 0, i32 8
  %6 = load i1, i1* %5, align 1
  %7 = select i1 %6, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %8 = call i8* @nish_str_concat(i8* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %9 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %w.addr, align 8
  %10 = call i64 @nish_arena_mark()
  %11 = call i8* @chain$en$AppCode(%struct.Failure$en$AppCode* %9)
  %12 = call i8* @nish_arena_keep(i64 %10, i8* %11)
  %13 = call i8* @nish_str_concat(i8* %8, i8* %12)
  call void @nish_print(i8* %13)
  %14 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %w.addr, align 8
  %15 = bitcast %struct.Failure$en$AppCode* %14 to %struct.Error*
  %16 = call %struct.Failure$en$AppCode* @nish.failureWrap$en$AppCode(%struct.Error* %15, i32 1, i8* bitcast ({ i64, [17 x i8] }* @.str.6 to i8*), i1 true, i8* bitcast ({ i64, [39 x i8] }* @.str.7 to i8*))
  store %struct.Failure$en$AppCode* %16, %struct.Failure$en$AppCode** %p.addr, align 8
  %17 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %p.addr, align 8
  %18 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %17, i32 0, i32 8
  %19 = load i1, i1* %18, align 1
  %20 = select i1 %19, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %21 = call i8* @nish_str_concat(i8* %20, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %22 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %p.addr, align 8
  %23 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %22, i32 0, i32 0
  %24 = load i8*, i8** %23, align 8
  %25 = call i8* @nish_str_concat(i8* %21, i8* %24)
  %26 = call i8* @nish_str_concat(i8* %25, i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*))
  %27 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %p.addr, align 8
  %28 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %27, i32 0, i32 1
  %29 = load i8*, i8** %28, align 8
  %30 = call i8* @nish_str_concat(i8* %26, i8* %29)
  %31 = call i8* @nish_str_concat(i8* %30, i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*))
  %32 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %w.addr, align 8
  %33 = call i64 @nish_arena_mark()
  %34 = call i8* @chain$en$AppCode(%struct.Failure$en$AppCode* %32)
  %35 = call i8* @nish_arena_keep(i64 %33, i8* %34)
  %36 = call i8* @nish_str_concat(i8* %31, i8* %35)
  call void @nish_print(i8* %36)
  %37 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %p.addr, align 8
  %38 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %37, i32 0, i32 2
  %39 = load %struct.Error*, %struct.Error** %38, align 8
  store %struct.Error* %39, %struct.Error** %c.addr, align 8
  %40 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %41 = icmp eq %struct.Error* %40, null
  br i1 %41, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %42 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %w.addr, align 8
  %43 = bitcast %struct.Failure$en$AppCode* %42 to %struct.Error*
  store %struct.Error* %43, %struct.Error** %head.addr, align 8
  %44 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %45 = load %struct.Error*, %struct.Error** %head.addr, align 8
  %46 = icmp eq %struct.Error* %44, %45
  br i1 %46, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %47 = phi i32 [ 0, %cond.true ], [ 2, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %47
}

define internal noundef nonnull align 8 i8* @chain$en$AppCode(%struct.Failure$en$AppCode* noundef nonnull readonly align 8 dereferenceable(72) nocapture %f) #1 {
entry:
  %c.addr = alloca %struct.Error*, align 8
  %0 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %f, i32 0, i32 2
  %1 = load %struct.Error*, %struct.Error** %0, align 8
  store %struct.Error* %1, %struct.Error** %c.addr, align 8
  %2 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %3 = icmp eq %struct.Error* %2, null
  br i1 %3, label %cond.true, label %cond.false

cond.true:
  %4 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %f, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8
  %6 = call i8* @nish_str_concat(i8* %5, i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*))
  %7 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %f, i32 0, i32 1
  %8 = load i8*, i8** %7, align 8
  %9 = call i8* @nish_str_concat(i8* %6, i8* %8)
  br label %cond.end

cond.false:
  %10 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %f, i32 0, i32 0
  %11 = load i8*, i8** %10, align 8
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*))
  %13 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %f, i32 0, i32 1
  %14 = load i8*, i8** %13, align 8
  %15 = call i8* @nish_str_concat(i8* %12, i8* %14)
  %16 = call i8* @nish_str_concat(i8* %15, i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*))
  %17 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %18 = getelementptr inbounds %struct.Error, %struct.Error* %17, i32 0, i32 0
  %19 = load i8*, i8** %18, align 8
  %20 = call i8* @nish_str_concat(i8* %16, i8* %19)
  %21 = call i8* @nish_str_concat(i8* %20, i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*))
  %22 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %23 = getelementptr inbounds %struct.Error, %struct.Error* %22, i32 0, i32 1
  %24 = load i8*, i8** %23, align 8
  %25 = call i8* @nish_str_concat(i8* %21, i8* %24)
  br label %cond.end

cond.end:
  %26 = phi i8* [ %9, %cond.true ], [ %25, %cond.false ]
  ret i8* %26
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* noundef nonnull noalias align 8 dereferenceable(72) nocapture %this, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %context, i1 noundef zeroext %timed, double noundef %time) #0 {
entry:
  %0 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  %3 = sext i32 %code to i64
  %4 = getelementptr inbounds [2 x i8*], [2 x i8*]* @.enumstr.AppCode, i64 0, i64 %3
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 3
  store i8* %5, i8** %6, align 8
  %7 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 4
  store i8* bitcast ({ i64, [8 x i8] }* @.errcode.AppCode to i8*), i8** %7, align 8
  %8 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 5
  store i8* %location, i8** %8, align 8
  %9 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 6
  store %struct.nish_array* %context, %struct.nish_array** %9, align 8
  %10 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 7
  store double %time, double* %10, align 8
  %11 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 8
  store i1 %shown, i1* %11, align 1
  %12 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 9
  store i1 %timed, i1* %12, align 1
  %13 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 10
  store i32 %code, i32* %13, align 4
  ret void
}

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$AppCode* @nish.failureWrap$en$AppCode(%struct.Error* noundef nonnull align 8 dereferenceable(24) %cause, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 72)
  %1 = bitcast i8* %0 to %struct.Failure$en$AppCode*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  call void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* %1, i32 %code, i8* %message, %struct.Error* %cause, i1 %shown, i8* %location, %struct.nish_array* %3, i1 false, double 0x0000000000000000)
  ret %struct.Failure$en$AppCode* %1
}

define internal noundef nonnull align 8 i8* @nish.failureCodeText$en$AppCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.12 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$en$AppCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.12 to i8*)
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
