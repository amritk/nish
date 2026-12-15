%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.Failure$en$AppCode = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i32 }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"user missing\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"tests/cases/failure_context_fields.ts:15:16\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"user\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"43\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"table\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"users\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"44\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"NOT_FOUND\00" }, align 8
@.enumstr.AppCode = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [10 x i8] }* @.str.8 to i8*)], align 8
@.str.9 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"=\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c";\00" }, align 8
@.errname.std.Failure = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Failure\00" }, align 8
@.errcode.AppCode = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"AppCode\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #4
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1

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

define noundef i32 @nish_main() #0 {
entry:
  %base.addr = alloca %struct.Failure$en$AppCode*, align 8
  %more.addr = alloca %struct.Failure$en$AppCode*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.Failure$en$AppCode* @nish.failureNew$en$AppCode(i32 0, i8* bitcast ({ i64, [13 x i8] }* @.str.0 to i8*), i1 false, i8* bitcast ({ i64, [44 x i8] }* @.str.1 to i8*))
  store %struct.Failure$en$AppCode* %0, %struct.Failure$en$AppCode** %base.addr, align 8
  %1 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %base.addr, align 8
  %2 = call %struct.Failure$en$AppCode* @nish.failureWithContext$en$AppCode(%struct.Failure$en$AppCode* %1, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.3 to i8*))
  %3 = call %struct.Failure$en$AppCode* @nish.failureWithContext$en$AppCode(%struct.Failure$en$AppCode* %2, i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*))
  %4 = call %struct.Failure$en$AppCode* @nish.failureWithContext$en$AppCode(%struct.Failure$en$AppCode* %3, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.6 to i8*))
  store %struct.Failure$en$AppCode* %4, %struct.Failure$en$AppCode** %more.addr, align 8
  %5 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %base.addr, align 8
  %6 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %5, i32 0, i32 6
  %7 = load %struct.nish_array*, %struct.nish_array** %6, align 8, !nonnull !0, !dereferenceable !1, !align !2
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !6, !noalias !7, !tbaa !13
  %10 = trunc i64 %9 to i32
  %11 = call i8* @nish_str_from_i32(i32 %10)
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %13 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %base.addr, align 8
  %14 = call i64 @nish_arena_mark()
  %15 = call i8* @fields$en$AppCode(%struct.Failure$en$AppCode* %13)
  %16 = call i8* @nish_arena_keep(i64 %14, i8* %15)
  %17 = call i8* @nish_str_concat(i8* %12, i8* %16)
  call void @nish_print(i8* %17)
  %18 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %more.addr, align 8
  %19 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %18, i32 0, i32 6
  %20 = load %struct.nish_array*, %struct.nish_array** %19, align 8, !nonnull !0, !dereferenceable !1, !align !2
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 0
  %22 = load i64, i64* %21, align 8, !alias.scope !6, !noalias !7, !tbaa !13
  %23 = trunc i64 %22 to i32
  %24 = call i8* @nish_str_from_i32(i32 %23)
  %25 = call i8* @nish_str_concat(i8* %24, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %26 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %more.addr, align 8
  %27 = call i64 @nish_arena_mark()
  %28 = call i8* @fields$en$AppCode(%struct.Failure$en$AppCode* %26)
  %29 = call i8* @nish_arena_keep(i64 %27, i8* %28)
  %30 = call i8* @nish_str_concat(i8* %25, i8* %29)
  call void @nish_print(i8* %30)
  %31 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %more.addr, align 8
  %32 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %31, i32 0, i32 10
  %33 = load i32, i32* %32, align 4
  %34 = sext i32 %33 to i64
  %35 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.AppCode, i64 0, i64 %34
  %36 = load i8*, i8** %35, align 8
  %37 = call i8* @nish_str_concat(i8* %36, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %38 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %more.addr, align 8
  %39 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %38, i32 0, i32 1
  %40 = load i8*, i8** %39, align 8
  %41 = call i8* @nish_str_concat(i8* %37, i8* %40)
  %42 = call i8* @nish_str_concat(i8* %41, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %43 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %more.addr, align 8
  %44 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %43, i32 0, i32 8
  %45 = load i1, i1* %44, align 1
  %46 = select i1 %45, i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.10 to i8*)
  %47 = call i8* @nish_str_concat(i8* %42, i8* %46)
  call void @nish_print(i8* %47)
  %48 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %more.addr, align 8
  %49 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %48, i32 0, i32 5
  %50 = load i8*, i8** %49, align 8
  %51 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %base.addr, align 8
  %52 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %51, i32 0, i32 5
  %53 = load i8*, i8** %52, align 8
  %54 = call zeroext i1 @nish_str_eq(i8* %50, i8* %53)
  br i1 %54, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %55 = phi i32 [ 0, %cond.true ], [ 1, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %55
}

define internal noundef nonnull align 8 i8* @fields$en$AppCode(%struct.Failure$en$AppCode* noundef nonnull readonly align 8 dereferenceable(72) nocapture %f) #0 {
entry:
  %text.addr = alloca i8*, align 8
  %field.addr = alloca %struct.FailureField*, align 8
  %forof.idx = alloca i64, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.11 to i8*), i8** %text.addr, align 8
  %0 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %f, i32 0, i32 6
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !nonnull !0, !dereferenceable !1, !align !2
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %2 = load i64, i64* %forof.idx, align 8
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !6, !noalias !7, !tbaa !13
  %5 = icmp ult i64 %2, %4
  br i1 %5, label %forof.body, label %forof.end

forof.body:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !6, !noalias !7, !tbaa !14
  %8 = bitcast i8* %7 to %struct.FailureField**
  %9 = getelementptr inbounds %struct.FailureField*, %struct.FailureField** %8, i64 %2
  %10 = load %struct.FailureField*, %struct.FailureField** %9, align 8, !alias.scope !7, !noalias !6, !tbaa !16
  store %struct.FailureField* %10, %struct.FailureField** %field.addr, align 8
  %11 = load i8*, i8** %text.addr, align 8
  %12 = load %struct.FailureField*, %struct.FailureField** %field.addr, align 8
  %13 = getelementptr inbounds %struct.FailureField, %struct.FailureField* %12, i32 0, i32 0
  %14 = load i8*, i8** %13, align 8, !tbaa !19
  %15 = call i8* @nish_str_concat(i8* %11, i8* %14)
  %16 = call i8* @nish_str_concat(i8* %15, i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*))
  %17 = load %struct.FailureField*, %struct.FailureField** %field.addr, align 8
  %18 = getelementptr inbounds %struct.FailureField, %struct.FailureField* %17, i32 0, i32 1
  %19 = load i8*, i8** %18, align 8, !tbaa !20
  %20 = call i8* @nish_str_concat(i8* %16, i8* %19)
  %21 = call i8* @nish_str_concat(i8* %20, i8* bitcast ({ i64, [2 x i8] }* @.str.13 to i8*))
  store i8* %21, i8** %text.addr, align 8
  br label %forof.inc

forof.inc:
  %22 = load i64, i64* %forof.idx, align 8
  %23 = add i64 %22, 1
  store i64 %23, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %24 = load i8*, i8** %text.addr, align 8
  ret i8* %24
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal void @nish.FailureField.constructor(%struct.FailureField* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, i8* noundef nonnull noalias readonly align 8 %key, i8* noundef nonnull noalias readonly align 8 %value) #1 {
entry:
  %0 = getelementptr inbounds %struct.FailureField, %struct.FailureField* %this, i32 0, i32 0
  store i8* %key, i8** %0, align 8, !tbaa !19
  %1 = getelementptr inbounds %struct.FailureField, %struct.FailureField* %this, i32 0, i32 1
  store i8* %value, i8** %1, align 8, !tbaa !20
  ret void
}

define internal void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* noundef nonnull noalias align 8 dereferenceable(72) nocapture %this, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %context, i1 noundef zeroext %timed, double noundef %time) #1 {
entry:
  %0 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  %3 = sext i32 %code to i64
  %4 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.AppCode, i64 0, i64 %3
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

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$AppCode* @nish.failureNew$en$AppCode(i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 72)
  %1 = bitcast i8* %0 to %struct.Failure$en$AppCode*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !6, !noalias !7, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !6, !noalias !7, !tbaa !21
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !6, !noalias !7, !tbaa !14
  call void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* %1, i32 %code, i8* %message, %struct.Error* null, i1 %shown, i8* %location, %struct.nish_array* %3, i1 false, double 0x0000000000000000)
  ret %struct.Failure$en$AppCode* %1
}

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$AppCode* @nish.failureWithContext$en$AppCode(%struct.Failure$en$AppCode* noundef nonnull readonly align 8 dereferenceable(72) nocapture %e, i8* noundef nonnull noalias readonly align 8 %key, i8* noundef nonnull noalias readonly align 8 %value) #0 {
entry:
  %context.addr = alloca %struct.nish_array*, align 8
  %field.addr = alloca %struct.FailureField*, align 8
  %forof.idx = alloca i64, align 8
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !6, !noalias !7, !tbaa !13
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !6, !noalias !7, !tbaa !21
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !6, !noalias !7, !tbaa !14
  store %struct.nish_array* %1, %struct.nish_array** %context.addr, align 8
  %5 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %e, i32 0, i32 6
  %6 = load %struct.nish_array*, %struct.nish_array** %5, align 8, !nonnull !0, !dereferenceable !1, !align !2
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %7 = load i64, i64* %forof.idx, align 8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !6, !noalias !7, !tbaa !13
  %10 = icmp ult i64 %7, %9
  br i1 %10, label %forof.body, label %forof.end

forof.body:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !6, !noalias !7, !tbaa !14
  %13 = bitcast i8* %12 to %struct.FailureField**
  %14 = getelementptr inbounds %struct.FailureField*, %struct.FailureField** %13, i64 %7
  %15 = load %struct.FailureField*, %struct.FailureField** %14, align 8, !alias.scope !7, !noalias !6, !tbaa !16
  store %struct.FailureField* %15, %struct.FailureField** %field.addr, align 8
  %16 = load %struct.nish_array*, %struct.nish_array** %context.addr, align 8
  %17 = load %struct.FailureField*, %struct.FailureField** %field.addr, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !6, !noalias !7, !tbaa !13
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 1
  %21 = load i64, i64* %20, align 8, !alias.scope !6, !noalias !7, !tbaa !21
  %22 = icmp eq i64 %19, %21
  br i1 %22, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %16, i64 8)
  br label %push.store

push.store:
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !6, !noalias !7, !tbaa !14
  %25 = bitcast i8* %24 to %struct.FailureField**
  %26 = getelementptr inbounds %struct.FailureField*, %struct.FailureField** %25, i64 %19
  store %struct.FailureField* %17, %struct.FailureField** %26, align 8, !alias.scope !7, !noalias !6, !tbaa !16
  %27 = add i64 %19, 1
  store i64 %27, i64* %18, align 8, !alias.scope !6, !noalias !7, !tbaa !13
  %28 = trunc i64 %27 to i32
  br label %forof.inc

forof.inc:
  %29 = load i64, i64* %forof.idx, align 8
  %30 = add i64 %29, 1
  store i64 %30, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %31 = load %struct.nish_array*, %struct.nish_array** %context.addr, align 8
  %32 = call i8* @nish_alloc_struct(i64 16)
  %33 = bitcast i8* %32 to %struct.FailureField*
  call void @nish.FailureField.constructor(%struct.FailureField* %33, i8* %key, i8* %value)
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  %35 = load i64, i64* %34, align 8, !alias.scope !6, !noalias !7, !tbaa !13
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 1
  %37 = load i64, i64* %36, align 8, !alias.scope !6, !noalias !7, !tbaa !21
  %38 = icmp eq i64 %35, %37
  br i1 %38, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %31, i64 8)
  br label %push.store.1

push.store.1:
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 2
  %40 = load i8*, i8** %39, align 8, !alias.scope !6, !noalias !7, !tbaa !14
  %41 = bitcast i8* %40 to %struct.FailureField**
  %42 = getelementptr inbounds %struct.FailureField*, %struct.FailureField** %41, i64 %35
  store %struct.FailureField* %33, %struct.FailureField** %42, align 8, !alias.scope !7, !noalias !6, !tbaa !16
  %43 = add i64 %35, 1
  store i64 %43, i64* %34, align 8, !alias.scope !6, !noalias !7, !tbaa !13
  %44 = trunc i64 %43 to i32
  %45 = call i8* @nish_alloc_struct(i64 72)
  %46 = bitcast i8* %45 to %struct.Failure$en$AppCode*
  %47 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %e, i32 0, i32 10
  %48 = load i32, i32* %47, align 4
  %49 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %e, i32 0, i32 1
  %50 = load i8*, i8** %49, align 8
  %51 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %e, i32 0, i32 2
  %52 = load %struct.Error*, %struct.Error** %51, align 8
  %53 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %e, i32 0, i32 8
  %54 = load i1, i1* %53, align 1
  %55 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %e, i32 0, i32 5
  %56 = load i8*, i8** %55, align 8
  %57 = load %struct.nish_array*, %struct.nish_array** %context.addr, align 8
  %58 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %e, i32 0, i32 9
  %59 = load i1, i1* %58, align 1
  %60 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %e, i32 0, i32 7
  %61 = load double, double* %60, align 8
  call void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* %46, i32 %48, i8* %50, %struct.Error* %52, i1 %54, i8* %56, %struct.nish_array* %57, i1 %59, double %61)
  ret %struct.Failure$en$AppCode* %46
}

define internal noundef nonnull align 8 i8* @nish.failureCodeText$en$AppCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.11 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$en$AppCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.11 to i8*)
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!22, !23, !24, !25, !26}
!0 = !{}
!1 = !{i64 24}
!2 = !{i64 8}
!3 = !{!"nish array"}
!4 = !{!"header", !3}
!5 = !{!"elements", !3}
!6 = !{!4}
!7 = !{!5}
!8 = !{!"nish TBAA"}
!9 = !{!"omnipotent char", !8, i64 0}
!10 = !{!"header i64", !9, i64 0}
!11 = !{!"header ptr", !9, i64 0}
!12 = !{!"array header", !10, i64 0, !10, i64 8, !11, i64 16}
!13 = !{!12, !10, i64 0}
!14 = !{!12, !11, i64 16}
!15 = !{!"element ptr", !9, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{!"ptr", !9, i64 0}
!18 = !{!"FailureField", !17, i64 0, !17, i64 8}
!19 = !{!18, !17, i64 0}
!20 = !{!18, !17, i64 8}
!21 = !{!12, !10, i64 8}
!22 = !{i32 8, !"cf-protection-branch", i32 1}
!23 = !{i32 8, !"cf-protection-return", i32 1}
!24 = !{i32 8, !"branch-target-enforcement", i32 1}
!25 = !{i32 8, !"sign-return-address", i32 1}
!26 = !{i32 4, !"probe-stack", !"inline-asm"}
