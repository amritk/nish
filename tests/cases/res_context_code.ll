%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.Failure$en$FailureCode = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i32 }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_result.i32.str = type { i1, i32, i8* }
%struct.nish_result.i32.$Failure$en$FailureCode = type { i1, i32, %struct.Failure$en$FailureCode* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"disk\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"cannot load\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"tests/cases/res_context_code.ts:13:13\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"INTERNAL\00" }, align 8
@.enumstr.FailureCode = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [9 x i8] }* @.str.3 to i8*)], align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" <- \00" }, align 8
@.errname.PlainError = linkonce_odr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"Error\00" }, align 8
@.errname.std.Failure = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Failure\00" }, align 8
@.errcode.FailureCode = linkonce_odr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"FailureCode\00" }, align 8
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

define internal { i1, i64, i8* } @read$() #0 {
entry:
  %0 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), 2
  ret { i1, i64, i8* } %0
}

define internal { i1, i64, i8* } @load() #0 {
entry:
  %n.addr = alloca i32, align 4
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.$Failure$en$FailureCode.obj = alloca %struct.nish_result.i32.$Failure$en$FailureCode, align 8
  %0 = call { i1, i64, i8* } @read$()
  %1 = extractvalue { i1, i64, i8* } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i64, i8* } %0, 1
  %4 = trunc i64 %3 to i32
  %5 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %4, i32* %5, align 4
  %6 = extractvalue { i1, i64, i8* } %0, 2
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %6, i8** %7, align 8
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i64, i8* } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  %12 = load i8*, i8** %11, align 8
  %13 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  %14 = load i32, i32* %13, align 4
  %15 = zext i32 %14 to i64
  %16 = insertvalue { i1, i64, i8* } %10, i64 %15, 1
  %17 = insertvalue { i1, i64, i8* } %16, i8* %12, 2
  %18 = call { i1, i64, i8* } @nish.resultContextText$i32$en$FailureCode({ i1, i64, i8* } %17, i32 0, i8* bitcast ({ i64, [12 x i8] }* @.str.1 to i8*), i1 false, i8* bitcast ({ i64, [38 x i8] }* @.str.2 to i8*))
  %19 = extractvalue { i1, i64, i8* } %18, 0
  %20 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$FailureCode, %struct.nish_result.i32.$Failure$en$FailureCode* %nish_result.i32.$Failure$en$FailureCode.obj, i32 0, i32 0
  store i1 %19, i1* %20, align 1
  %21 = extractvalue { i1, i64, i8* } %18, 1
  %22 = trunc i64 %21 to i32
  %23 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$FailureCode, %struct.nish_result.i32.$Failure$en$FailureCode* %nish_result.i32.$Failure$en$FailureCode.obj, i32 0, i32 1
  store i32 %22, i32* %23, align 4
  %24 = extractvalue { i1, i64, i8* } %18, 2
  %25 = bitcast i8* %24 to %struct.Failure$en$FailureCode*
  %26 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$FailureCode, %struct.nish_result.i32.$Failure$en$FailureCode* %nish_result.i32.$Failure$en$FailureCode.obj, i32 0, i32 2
  store %struct.Failure$en$FailureCode* %25, %struct.Failure$en$FailureCode** %26, align 8
  %27 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$FailureCode, %struct.nish_result.i32.$Failure$en$FailureCode* %nish_result.i32.$Failure$en$FailureCode.obj, i32 0, i32 0
  %28 = load i1, i1* %27, align 1
  br i1 %28, label %res.ok, label %res.propagate

res.propagate:
  %29 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$FailureCode, %struct.nish_result.i32.$Failure$en$FailureCode* %nish_result.i32.$Failure$en$FailureCode.obj, i32 0, i32 2
  %30 = load %struct.Failure$en$FailureCode*, %struct.Failure$en$FailureCode** %29, align 8
  %31 = bitcast %struct.Failure$en$FailureCode* %30 to i8*
  %32 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %31, 2
  ret { i1, i64, i8* } %32

res.ok:
  %33 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$FailureCode, %struct.nish_result.i32.$Failure$en$FailureCode* %nish_result.i32.$Failure$en$FailureCode.obj, i32 0, i32 1
  %34 = load i32, i32* %33, align 4
  store i32 %34, i32* %n.addr, align 4
  %35 = load i32, i32* %n.addr, align 4
  %36 = zext i32 %35 to i64
  %37 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %36, 1
  ret { i1, i64, i8* } %37
}

define noundef i32 @nish_main() #1 {
entry:
  %r.addr = alloca %struct.nish_result.i32.$Failure$en$FailureCode*, align 8
  %nish_result.i32.$Failure$en$FailureCode.obj = alloca %struct.nish_result.i32.$Failure$en$FailureCode, align 8
  %internal.addr = alloca i1, align 1
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call { i1, i64, i8* } @load()
  %1 = extractvalue { i1, i64, i8* } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$FailureCode, %struct.nish_result.i32.$Failure$en$FailureCode* %nish_result.i32.$Failure$en$FailureCode.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i64, i8* } %0, 1
  %4 = trunc i64 %3 to i32
  %5 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$FailureCode, %struct.nish_result.i32.$Failure$en$FailureCode* %nish_result.i32.$Failure$en$FailureCode.obj, i32 0, i32 1
  store i32 %4, i32* %5, align 4
  %6 = extractvalue { i1, i64, i8* } %0, 2
  %7 = bitcast i8* %6 to %struct.Failure$en$FailureCode*
  %8 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$FailureCode, %struct.nish_result.i32.$Failure$en$FailureCode* %nish_result.i32.$Failure$en$FailureCode.obj, i32 0, i32 2
  store %struct.Failure$en$FailureCode* %7, %struct.Failure$en$FailureCode** %8, align 8
  store %struct.nish_result.i32.$Failure$en$FailureCode* %nish_result.i32.$Failure$en$FailureCode.obj, %struct.nish_result.i32.$Failure$en$FailureCode** %r.addr, align 8
  %9 = load %struct.nish_result.i32.$Failure$en$FailureCode*, %struct.nish_result.i32.$Failure$en$FailureCode** %r.addr, align 8
  %10 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$FailureCode, %struct.nish_result.i32.$Failure$en$FailureCode* %9, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  br i1 %11, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %12 = load %struct.nish_result.i32.$Failure$en$FailureCode*, %struct.nish_result.i32.$Failure$en$FailureCode** %r.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$FailureCode, %struct.nish_result.i32.$Failure$en$FailureCode* %12, i32 0, i32 2
  %14 = load %struct.Failure$en$FailureCode*, %struct.Failure$en$FailureCode** %13, align 8
  %15 = getelementptr inbounds %struct.Failure$en$FailureCode, %struct.Failure$en$FailureCode* %14, i32 0, i32 10
  %16 = load i32, i32* %15, align 4
  %17 = icmp eq i32 %16, 0
  store i1 %17, i1* %internal.addr, align 1
  %18 = load %struct.nish_result.i32.$Failure$en$FailureCode*, %struct.nish_result.i32.$Failure$en$FailureCode** %r.addr, align 8
  %19 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$FailureCode, %struct.nish_result.i32.$Failure$en$FailureCode* %18, i32 0, i32 2
  %20 = load %struct.Failure$en$FailureCode*, %struct.Failure$en$FailureCode** %19, align 8
  %21 = getelementptr inbounds %struct.Failure$en$FailureCode, %struct.Failure$en$FailureCode* %20, i32 0, i32 10
  %22 = load i32, i32* %21, align 4
  %23 = sext i32 %22 to i64
  %24 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.FailureCode, i64 0, i64 %23
  %25 = load i8*, i8** %24, align 8
  %26 = call i8* @nish_str_concat(i8* %25, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %27 = load i1, i1* %internal.addr, align 1
  %28 = select i1 %27, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %29 = call i8* @nish_str_concat(i8* %26, i8* %28)
  %30 = call i8* @nish_str_concat(i8* %29, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %31 = load %struct.nish_result.i32.$Failure$en$FailureCode*, %struct.nish_result.i32.$Failure$en$FailureCode** %r.addr, align 8
  %32 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$FailureCode, %struct.nish_result.i32.$Failure$en$FailureCode* %31, i32 0, i32 2
  %33 = load %struct.Failure$en$FailureCode*, %struct.Failure$en$FailureCode** %32, align 8
  %34 = call i64 @nish_arena_mark()
  %35 = call i8* @chain$en$FailureCode(%struct.Failure$en$FailureCode* %33)
  %36 = call i8* @nish_arena_keep(i64 %34, i8* %35)
  %37 = call i8* @nish_str_concat(i8* %30, i8* %36)
  call void @nish_print(i8* %37)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal noundef nonnull align 8 i8* @chain$en$FailureCode(%struct.Failure$en$FailureCode* noundef nonnull readonly align 8 dereferenceable(72) nocapture %f) #1 {
entry:
  %c.addr = alloca %struct.Error*, align 8
  %0 = getelementptr inbounds %struct.Failure$en$FailureCode, %struct.Failure$en$FailureCode* %f, i32 0, i32 2
  %1 = load %struct.Error*, %struct.Error** %0, align 8
  store %struct.Error* %1, %struct.Error** %c.addr, align 8
  %2 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %3 = icmp eq %struct.Error* %2, null
  br i1 %3, label %cond.true, label %cond.false

cond.true:
  %4 = getelementptr inbounds %struct.Failure$en$FailureCode, %struct.Failure$en$FailureCode* %f, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8
  %6 = call i8* @nish_str_concat(i8* %5, i8* bitcast ({ i64, [3 x i8] }* @.str.7 to i8*))
  %7 = getelementptr inbounds %struct.Failure$en$FailureCode, %struct.Failure$en$FailureCode* %f, i32 0, i32 1
  %8 = load i8*, i8** %7, align 8
  %9 = call i8* @nish_str_concat(i8* %6, i8* %8)
  br label %cond.end

cond.false:
  %10 = getelementptr inbounds %struct.Failure$en$FailureCode, %struct.Failure$en$FailureCode* %f, i32 0, i32 0
  %11 = load i8*, i8** %10, align 8
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [3 x i8] }* @.str.7 to i8*))
  %13 = getelementptr inbounds %struct.Failure$en$FailureCode, %struct.Failure$en$FailureCode* %f, i32 0, i32 1
  %14 = load i8*, i8** %13, align 8
  %15 = call i8* @nish_str_concat(i8* %12, i8* %14)
  %16 = call i8* @nish_str_concat(i8* %15, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*))
  %17 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %18 = getelementptr inbounds %struct.Error, %struct.Error* %17, i32 0, i32 0
  %19 = load i8*, i8** %18, align 8
  %20 = call i8* @nish_str_concat(i8* %16, i8* %19)
  %21 = call i8* @nish_str_concat(i8* %20, i8* bitcast ({ i64, [3 x i8] }* @.str.7 to i8*))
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

define internal void @nish.Failure$en$FailureCode.constructor(%struct.Failure$en$FailureCode* noundef nonnull noalias align 8 dereferenceable(72) nocapture %this, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %context, i1 noundef zeroext %timed, double noundef %time) #0 {
entry:
  %0 = getelementptr inbounds %struct.Failure$en$FailureCode, %struct.Failure$en$FailureCode* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.Failure$en$FailureCode, %struct.Failure$en$FailureCode* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.Failure$en$FailureCode, %struct.Failure$en$FailureCode* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  %3 = sext i32 %code to i64
  %4 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.FailureCode, i64 0, i64 %3
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.Failure$en$FailureCode, %struct.Failure$en$FailureCode* %this, i32 0, i32 3
  store i8* %5, i8** %6, align 8
  %7 = getelementptr inbounds %struct.Failure$en$FailureCode, %struct.Failure$en$FailureCode* %this, i32 0, i32 4
  store i8* bitcast ({ i64, [12 x i8] }* @.errcode.FailureCode to i8*), i8** %7, align 8
  %8 = getelementptr inbounds %struct.Failure$en$FailureCode, %struct.Failure$en$FailureCode* %this, i32 0, i32 5
  store i8* %location, i8** %8, align 8
  %9 = getelementptr inbounds %struct.Failure$en$FailureCode, %struct.Failure$en$FailureCode* %this, i32 0, i32 6
  store %struct.nish_array* %context, %struct.nish_array** %9, align 8
  %10 = getelementptr inbounds %struct.Failure$en$FailureCode, %struct.Failure$en$FailureCode* %this, i32 0, i32 7
  store double %time, double* %10, align 8
  %11 = getelementptr inbounds %struct.Failure$en$FailureCode, %struct.Failure$en$FailureCode* %this, i32 0, i32 8
  store i1 %shown, i1* %11, align 1
  %12 = getelementptr inbounds %struct.Failure$en$FailureCode, %struct.Failure$en$FailureCode* %this, i32 0, i32 9
  store i1 %timed, i1* %12, align 1
  %13 = getelementptr inbounds %struct.Failure$en$FailureCode, %struct.Failure$en$FailureCode* %this, i32 0, i32 10
  store i32 %code, i32* %13, align 4
  ret void
}

define internal { i1, i64, i8* } @nish.resultContextText$i32$en$FailureCode({ i1, i64, i8* } %r, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %0 = extractvalue { i1, i64, i8* } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i64, i8* } %r, 1
  %3 = trunc i64 %2 to i32
  %4 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %3, i32* %4, align 4
  %5 = extractvalue { i1, i64, i8* } %r, 2
  %6 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %5, i8** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  br i1 %8, label %if.then, label %if.end

if.then:
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  %10 = load i32, i32* %9, align 4
  %11 = zext i32 %10 to i64
  %12 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %11, 1
  ret { i1, i64, i8* } %12

if.end:
  %13 = call i8* @nish_alloc_struct(i64 72)
  %14 = bitcast i8* %13 to %struct.Failure$en$FailureCode*
  %15 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  %16 = load i8*, i8** %15, align 8
  %17 = call %struct.Error* @nish.textError(i8* %16)
  %18 = call i8* @nish_alloc_struct(i64 24)
  %19 = bitcast i8* %18 to %struct.nish_array*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  store i64 0, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  store i64 0, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  store i8* null, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  call void @nish.Failure$en$FailureCode.constructor(%struct.Failure$en$FailureCode* %14, i32 %code, i8* %message, %struct.Error* %17, i1 %shown, i8* %location, %struct.nish_array* %19, i1 false, double 0x0000000000000000)
  %23 = bitcast %struct.Failure$en$FailureCode* %14 to i8*
  %24 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %23, 2
  ret { i1, i64, i8* } %24
}

define internal noundef nonnull align 8 i8* @nish.failureCodeText$en$FailureCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$en$FailureCode(i32 noundef %_code) #2 {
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
