%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.Failure$en$LowCode = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i32 }
%struct.Failure$en$AppCode = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i32 }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_result.void.$Failure$en$LowCode = type { i1, %struct.Failure$en$LowCode* }
%struct.nish_result.void.$Failure$en$AppCode = type { i1, %struct.Failure$en$AppCode* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"file busy\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"tests/cases/res_context_failure.ts:5:57\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"cannot save\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"tests/cases/res_context_failure.ts:15:3\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"SAVE\00" }, align 8
@.enumstr.AppCode = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*)], align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" <- \00" }, align 8
@.errname.std.Failure = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Failure\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"BUSY\00" }, align 8
@.enumstr.LowCode = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*)], align 8
@.errcode.LowCode = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"LowCode\00" }, align 8
@.errcode.AppCode = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"AppCode\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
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

define internal { i1, i64, i8* } @write$() #0 {
entry:
  %0 = call %struct.Failure$en$LowCode* @nish.failureNew$en$LowCode(i32 0, i8* bitcast ({ i64, [10 x i8] }* @.str.0 to i8*), i1 false, i8* bitcast ({ i64, [40 x i8] }* @.str.1 to i8*))
  %1 = bitcast %struct.Failure$en$LowCode* %0 to i8*
  %2 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %1, 2
  ret { i1, i64, i8* } %2
}

define internal { i1, i64, i8* } @save() #0 {
entry:
  %nish_result.void.$Failure$en$LowCode.obj = alloca %struct.nish_result.void.$Failure$en$LowCode, align 8
  %nish_result.void.$Failure$en$AppCode.obj = alloca %struct.nish_result.void.$Failure$en$AppCode, align 8
  %0 = call { i1, i64, i8* } @write$()
  %1 = extractvalue { i1, i64, i8* } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.void.$Failure$en$LowCode, %struct.nish_result.void.$Failure$en$LowCode* %nish_result.void.$Failure$en$LowCode.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i64, i8* } %0, 2
  %4 = bitcast i8* %3 to %struct.Failure$en$LowCode*
  %5 = getelementptr inbounds %struct.nish_result.void.$Failure$en$LowCode, %struct.nish_result.void.$Failure$en$LowCode* %nish_result.void.$Failure$en$LowCode.obj, i32 0, i32 1
  store %struct.Failure$en$LowCode* %4, %struct.Failure$en$LowCode** %5, align 8
  %6 = getelementptr inbounds %struct.nish_result.void.$Failure$en$LowCode, %struct.nish_result.void.$Failure$en$LowCode* %nish_result.void.$Failure$en$LowCode.obj, i32 0, i32 0
  %7 = load i1, i1* %6, align 1
  %8 = insertvalue { i1, i64, i8* } undef, i1 %7, 0
  %9 = getelementptr inbounds %struct.nish_result.void.$Failure$en$LowCode, %struct.nish_result.void.$Failure$en$LowCode* %nish_result.void.$Failure$en$LowCode.obj, i32 0, i32 1
  %10 = load %struct.Failure$en$LowCode*, %struct.Failure$en$LowCode** %9, align 8
  %11 = bitcast %struct.Failure$en$LowCode* %10 to i8*
  %12 = insertvalue { i1, i64, i8* } %8, i8* %11, 2
  %13 = call { i1, i64, i8* } @nish.resultContextVoid$$Failure$en$LowCode$en$AppCode({ i1, i64, i8* } %12, i32 0, i8* bitcast ({ i64, [12 x i8] }* @.str.2 to i8*), i1 false, i8* bitcast ({ i64, [40 x i8] }* @.str.3 to i8*))
  %14 = extractvalue { i1, i64, i8* } %13, 0
  %15 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 0
  store i1 %14, i1* %15, align 1
  %16 = extractvalue { i1, i64, i8* } %13, 2
  %17 = bitcast i8* %16 to %struct.Failure$en$AppCode*
  %18 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 1
  store %struct.Failure$en$AppCode* %17, %struct.Failure$en$AppCode** %18, align 8
  %19 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 0
  %20 = load i1, i1* %19, align 1
  br i1 %20, label %res.ok, label %res.propagate

res.propagate:
  %21 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 1
  %22 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %21, align 8
  %23 = bitcast %struct.Failure$en$AppCode* %22 to i8*
  %24 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %23, 2
  ret { i1, i64, i8* } %24

res.ok:
  ret { i1, i64, i8* } { i1 true, i64 undef, i8* undef }
}

define noundef i32 @nish_main() #1 {
entry:
  %r.addr = alloca %struct.nish_result.void.$Failure$en$AppCode*, align 8
  %nish_result.void.$Failure$en$AppCode.obj = alloca %struct.nish_result.void.$Failure$en$AppCode, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call { i1, i64, i8* } @save()
  %1 = extractvalue { i1, i64, i8* } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i64, i8* } %0, 2
  %4 = bitcast i8* %3 to %struct.Failure$en$AppCode*
  %5 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 1
  store %struct.Failure$en$AppCode* %4, %struct.Failure$en$AppCode** %5, align 8
  store %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, %struct.nish_result.void.$Failure$en$AppCode** %r.addr, align 8
  %6 = load %struct.nish_result.void.$Failure$en$AppCode*, %struct.nish_result.void.$Failure$en$AppCode** %r.addr, align 8
  %7 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %6, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  br i1 %8, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %9 = load %struct.nish_result.void.$Failure$en$AppCode*, %struct.nish_result.void.$Failure$en$AppCode** %r.addr, align 8
  %10 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %9, i32 0, i32 1
  %11 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %10, align 8
  %12 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %11, i32 0, i32 10
  %13 = load i32, i32* %12, align 4
  %14 = sext i32 %13 to i64
  %15 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.AppCode, i64 0, i64 %14
  %16 = load i8*, i8** %15, align 8
  %17 = call i8* @nish_str_concat(i8* %16, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %18 = load %struct.nish_result.void.$Failure$en$AppCode*, %struct.nish_result.void.$Failure$en$AppCode** %r.addr, align 8
  %19 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %18, i32 0, i32 1
  %20 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %19, align 8
  %21 = call i64 @nish_arena_mark()
  %22 = call i8* @chain$en$AppCode(%struct.Failure$en$AppCode* %20)
  %23 = call i8* @nish_arena_keep(i64 %21, i8* %22)
  %24 = call i8* @nish_str_concat(i8* %17, i8* %23)
  call void @nish_print(i8* %24)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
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
  %6 = call i8* @nish_str_concat(i8* %5, i8* bitcast ({ i64, [3 x i8] }* @.str.6 to i8*))
  %7 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %f, i32 0, i32 1
  %8 = load i8*, i8** %7, align 8
  %9 = call i8* @nish_str_concat(i8* %6, i8* %8)
  br label %cond.end

cond.false:
  %10 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %f, i32 0, i32 0
  %11 = load i8*, i8** %10, align 8
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [3 x i8] }* @.str.6 to i8*))
  %13 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %f, i32 0, i32 1
  %14 = load i8*, i8** %13, align 8
  %15 = call i8* @nish_str_concat(i8* %12, i8* %14)
  %16 = call i8* @nish_str_concat(i8* %15, i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*))
  %17 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %18 = getelementptr inbounds %struct.Error, %struct.Error* %17, i32 0, i32 0
  %19 = load i8*, i8** %18, align 8
  %20 = call i8* @nish_str_concat(i8* %16, i8* %19)
  %21 = call i8* @nish_str_concat(i8* %20, i8* bitcast ({ i64, [3 x i8] }* @.str.6 to i8*))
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

define internal void @nish.Failure$en$LowCode.constructor(%struct.Failure$en$LowCode* noundef nonnull noalias align 8 dereferenceable(72) nocapture %this, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %context, i1 noundef zeroext %timed, double noundef %time) #0 {
entry:
  %0 = getelementptr inbounds %struct.Failure$en$LowCode, %struct.Failure$en$LowCode* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.Failure$en$LowCode, %struct.Failure$en$LowCode* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.Failure$en$LowCode, %struct.Failure$en$LowCode* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  %3 = sext i32 %code to i64
  %4 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.LowCode, i64 0, i64 %3
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.Failure$en$LowCode, %struct.Failure$en$LowCode* %this, i32 0, i32 3
  store i8* %5, i8** %6, align 8
  %7 = getelementptr inbounds %struct.Failure$en$LowCode, %struct.Failure$en$LowCode* %this, i32 0, i32 4
  store i8* bitcast ({ i64, [8 x i8] }* @.errcode.LowCode to i8*), i8** %7, align 8
  %8 = getelementptr inbounds %struct.Failure$en$LowCode, %struct.Failure$en$LowCode* %this, i32 0, i32 5
  store i8* %location, i8** %8, align 8
  %9 = getelementptr inbounds %struct.Failure$en$LowCode, %struct.Failure$en$LowCode* %this, i32 0, i32 6
  store %struct.nish_array* %context, %struct.nish_array** %9, align 8
  %10 = getelementptr inbounds %struct.Failure$en$LowCode, %struct.Failure$en$LowCode* %this, i32 0, i32 7
  store double %time, double* %10, align 8
  %11 = getelementptr inbounds %struct.Failure$en$LowCode, %struct.Failure$en$LowCode* %this, i32 0, i32 8
  store i1 %shown, i1* %11, align 1
  %12 = getelementptr inbounds %struct.Failure$en$LowCode, %struct.Failure$en$LowCode* %this, i32 0, i32 9
  store i1 %timed, i1* %12, align 1
  %13 = getelementptr inbounds %struct.Failure$en$LowCode, %struct.Failure$en$LowCode* %this, i32 0, i32 10
  store i32 %code, i32* %13, align 4
  ret void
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

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$LowCode* @nish.failureNew$en$LowCode(i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 72)
  %1 = bitcast i8* %0 to %struct.Failure$en$LowCode*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  call void @nish.Failure$en$LowCode.constructor(%struct.Failure$en$LowCode* %1, i32 %code, i8* %message, %struct.Error* null, i1 %shown, i8* %location, %struct.nish_array* %3, i1 false, double 0x0000000000000000)
  ret %struct.Failure$en$LowCode* %1
}

define internal { i1, i64, i8* } @nish.resultContextVoid$$Failure$en$LowCode$en$AppCode({ i1, i64, i8* } %r, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %nish_result.void.$Failure$en$LowCode.obj = alloca %struct.nish_result.void.$Failure$en$LowCode, align 8
  %0 = extractvalue { i1, i64, i8* } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.void.$Failure$en$LowCode, %struct.nish_result.void.$Failure$en$LowCode* %nish_result.void.$Failure$en$LowCode.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i64, i8* } %r, 2
  %3 = bitcast i8* %2 to %struct.Failure$en$LowCode*
  %4 = getelementptr inbounds %struct.nish_result.void.$Failure$en$LowCode, %struct.nish_result.void.$Failure$en$LowCode* %nish_result.void.$Failure$en$LowCode.obj, i32 0, i32 1
  store %struct.Failure$en$LowCode* %3, %struct.Failure$en$LowCode** %4, align 8
  %5 = getelementptr inbounds %struct.nish_result.void.$Failure$en$LowCode, %struct.nish_result.void.$Failure$en$LowCode* %nish_result.void.$Failure$en$LowCode.obj, i32 0, i32 0
  %6 = load i1, i1* %5, align 1
  br i1 %6, label %if.then, label %if.end

if.then:
  ret { i1, i64, i8* } { i1 true, i64 undef, i8* undef }

if.end:
  %7 = call i8* @nish_alloc_struct(i64 72)
  %8 = bitcast i8* %7 to %struct.Failure$en$AppCode*
  %9 = getelementptr inbounds %struct.nish_result.void.$Failure$en$LowCode, %struct.nish_result.void.$Failure$en$LowCode* %nish_result.void.$Failure$en$LowCode.obj, i32 0, i32 1
  %10 = load %struct.Failure$en$LowCode*, %struct.Failure$en$LowCode** %9, align 8
  %11 = bitcast %struct.Failure$en$LowCode* %10 to %struct.Error*
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 0, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 0, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* null, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  call void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* %8, i32 %code, i8* %message, %struct.Error* %11, i1 %shown, i8* %location, %struct.nish_array* %13, i1 false, double 0x0000000000000000)
  %17 = bitcast %struct.Failure$en$AppCode* %8 to i8*
  %18 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %17, 2
  ret { i1, i64, i8* } %18
}

define internal noundef nonnull align 8 i8* @nish.failureCodeText$en$LowCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$en$LowCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeText$en$AppCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$en$AppCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*)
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
