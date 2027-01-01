%struct.DbError = type { i8*, i8*, %struct.Error* }
%struct.Loop = type { i8*, i8*, %struct.Error* }
%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.Failure$en$Code = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i32 }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_result.i32.$Failure$en$Code = type { i1, i32, %struct.Failure$en$Code* }
%struct.nish_result.i32.$Loop = type { i1, i32, %struct.Loop* }
%struct.nish_result.i32.str = type { i1, i32, i8* }
%struct.nish_result.i32.en$Reason = type { i1, i32, i32 }
%struct.nish_result.i32.$DbError = type { i1, i32, %struct.DbError* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.errname.DbError = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"DbError\00" }, align 8
@.str.0 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"disk\01 gone\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"no\02user\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"tests/cases/res_expect_chain.ts:29:16\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"0\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"tests/cases/res_expect_chain.ts:38:11\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"tests/cases/res_expect_chain.ts:40:9\00" }, align 8
@.errname.Loop = linkonce_odr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"Loop\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"again\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"tab\09here\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"locked\00" }, align 8
@nish_argv = external global %struct.nish_array*, align 8
@.str.9 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"chain\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"load user\00" }, align 8
@.errname.std.Failure = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Failure\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"long\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"long chain\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"loop\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"looped\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"string\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"read text\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"enum\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"pick reason\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"busy\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"odd\1Bcode\00" }, align 8
@.enumstr.Reason = private unnamed_addr constant [2 x i8*] [i8* bitcast ({ i64, [5 x i8] }* @.str.20 to i8*), i8* bitcast ({ i64, [9 x i8] }* @.str.21 to i8*)], align 8
@.str.22 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"class\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"open db\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"NOT\7FFOUND\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"STEP\00" }, align 8
@.enumstr.Code = private unnamed_addr constant [2 x i8*] [i8* bitcast ({ i64, [10 x i8] }* @.str.24 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.25 to i8*)], align 8
@.errcode.Code = linkonce_odr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"Code\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #4
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_argv_init(i32 noundef, i8** noundef nocapture readonly) #0
declare void @nish_panic_chain(i8* noundef nonnull readonly align 8 nocapture, i8* readonly nocapture, i8* readonly nocapture, i8* readonly nocapture) #5
declare void @nish_panic_index(i64 noundef, i64 noundef) #5

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #6 {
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

define internal { i1, i64, i8* } @lookup(i1 noundef zeroext %fail) #0 {
entry:
  br i1 %fail, label %if.then, label %if.end

if.then:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.DbError*
  call void @DbError.constructor(%struct.DbError* %1, i8* bitcast ({ i64, [11 x i8] }* @.str.0 to i8*))
  %2 = bitcast %struct.DbError* %1 to %struct.Error*
  %3 = call %struct.Failure$en$Code* @nish.failureWrap$en$Code(%struct.Error* %2, i32 0, i8* bitcast ({ i64, [8 x i8] }* @.str.1 to i8*), i1 false, i8* bitcast ({ i64, [38 x i8] }* @.str.2 to i8*))
  %4 = bitcast %struct.Failure$en$Code* %3 to i8*
  %5 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %4, 2
  ret { i1, i64, i8* } %5

if.end:
  %6 = zext i32 7 to i64
  %7 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %6, 1
  ret { i1, i64, i8* } %7
}

define internal { i1, i64, i8* } @long(i1 noundef zeroext %fail) #0 {
entry:
  %f.addr = alloca %struct.Failure$en$Code*, align 8
  %i.addr = alloca i32, align 4
  %0 = xor i1 %fail, true
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = zext i32 70 to i64
  %2 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %1, 1
  ret { i1, i64, i8* } %2

if.end:
  %3 = call %struct.Failure$en$Code* @nish.failureNew$en$Code(i32 1, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*), i1 false, i8* bitcast ({ i64, [38 x i8] }* @.str.4 to i8*))
  store %struct.Failure$en$Code* %3, %struct.Failure$en$Code** %f.addr, align 8
  store i32 1, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = icmp slt i32 %4, 70
  br i1 %5, label %for.body, label %for.end

for.body:
  %6 = load %struct.Failure$en$Code*, %struct.Failure$en$Code** %f.addr, align 8
  %7 = bitcast %struct.Failure$en$Code* %6 to %struct.Error*
  %8 = load i32, i32* %i.addr, align 4
  %9 = call i8* @nish_str_from_i32(i32 %8)
  %10 = call %struct.Failure$en$Code* @nish.failureWrap$en$Code(%struct.Error* %7, i32 1, i8* %9, i1 false, i8* bitcast ({ i64, [37 x i8] }* @.str.5 to i8*))
  store %struct.Failure$en$Code* %10, %struct.Failure$en$Code** %f.addr, align 8
  br label %for.inc

for.inc:
  %11 = load i32, i32* %i.addr, align 4
  %12 = add nsw i32 %11, 1
  store i32 %12, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %13 = load %struct.Failure$en$Code*, %struct.Failure$en$Code** %f.addr, align 8
  %14 = bitcast %struct.Failure$en$Code* %13 to i8*
  %15 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %14, 2
  ret { i1, i64, i8* } %15
}

define internal { i1, i64, i8* } @looped(i1 noundef zeroext %fail) #0 {
entry:
  %a.addr = alloca %struct.Loop*, align 8
  %b.addr = alloca %struct.Loop*, align 8
  %0 = xor i1 %fail, true
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = zext i32 2 to i64
  %2 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %1, 1
  ret { i1, i64, i8* } %2

if.end:
  %3 = call i8* @nish_alloc_struct(i64 24)
  %4 = bitcast i8* %3 to %struct.Loop*
  %5 = getelementptr inbounds %struct.Loop, %struct.Loop* %4, i32 0, i32 0
  store i8* bitcast ({ i64, [5 x i8] }* @.errname.Loop to i8*), i8** %5, align 8
  %6 = getelementptr inbounds %struct.Loop, %struct.Loop* %4, i32 0, i32 1
  store i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*), i8** %6, align 8
  %7 = getelementptr inbounds %struct.Loop, %struct.Loop* %4, i32 0, i32 2
  store %struct.Error* null, %struct.Error** %7, align 8
  store %struct.Loop* %4, %struct.Loop** %a.addr, align 8
  %8 = call i8* @nish_alloc_struct(i64 24)
  %9 = bitcast i8* %8 to %struct.Loop*
  %10 = getelementptr inbounds %struct.Loop, %struct.Loop* %9, i32 0, i32 0
  store i8* bitcast ({ i64, [5 x i8] }* @.errname.Loop to i8*), i8** %10, align 8
  %11 = getelementptr inbounds %struct.Loop, %struct.Loop* %9, i32 0, i32 1
  store i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*), i8** %11, align 8
  %12 = getelementptr inbounds %struct.Loop, %struct.Loop* %9, i32 0, i32 2
  store %struct.Error* null, %struct.Error** %12, align 8
  store %struct.Loop* %9, %struct.Loop** %b.addr, align 8
  %13 = load %struct.Loop*, %struct.Loop** %a.addr, align 8
  %14 = load %struct.Loop*, %struct.Loop** %b.addr, align 8
  %15 = bitcast %struct.Loop* %14 to %struct.Error*
  %16 = getelementptr inbounds %struct.Loop, %struct.Loop* %13, i32 0, i32 2
  store %struct.Error* %15, %struct.Error** %16, align 8
  %17 = load %struct.Loop*, %struct.Loop** %b.addr, align 8
  %18 = load %struct.Loop*, %struct.Loop** %a.addr, align 8
  %19 = bitcast %struct.Loop* %18 to %struct.Error*
  %20 = getelementptr inbounds %struct.Loop, %struct.Loop* %17, i32 0, i32 2
  store %struct.Error* %19, %struct.Error** %20, align 8
  %21 = load %struct.Loop*, %struct.Loop** %a.addr, align 8
  %22 = bitcast %struct.Loop* %21 to i8*
  %23 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %22, 2
  ret { i1, i64, i8* } %23
}

define internal { i1, i64, i8* } @text(i1 noundef zeroext %fail) #0 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.1 = alloca %struct.nish_result.i32.str, align 8
  br i1 %fail, label %cond.true, label %cond.false

cond.true:
  %0 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 false, i1* %0, align 1
  %1 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* bitcast ({ i64, [9 x i8] }* @.str.7 to i8*), i8** %1, align 8
  br label %cond.end

cond.false:
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 true, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  store i32 1, i32* %3, align 4
  br label %cond.end

cond.end:
  %4 = phi %struct.nish_result.i32.str* [ %nish_result.i32.str.obj, %cond.true ], [ %nish_result.i32.str.obj.1, %cond.false ]
  %5 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %4, i32 0, i32 0
  %6 = load i1, i1* %5, align 1
  %7 = insertvalue { i1, i64, i8* } undef, i1 %6, 0
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %4, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %4, i32 0, i32 1
  %11 = load i32, i32* %10, align 4
  %12 = zext i32 %11 to i64
  %13 = insertvalue { i1, i64, i8* } %7, i64 %12, 1
  %14 = insertvalue { i1, i64, i8* } %13, i8* %9, 2
  ret { i1, i64, i8* } %14
}

define internal { i1, i32, i32 } @reason(i1 noundef zeroext %fail) #0 {
entry:
  %nish_result.i32.en$Reason.obj = alloca %struct.nish_result.i32.en$Reason, align 8
  %nish_result.i32.en$Reason.obj.1 = alloca %struct.nish_result.i32.en$Reason, align 8
  br i1 %fail, label %cond.true, label %cond.false

cond.true:
  %0 = getelementptr inbounds %struct.nish_result.i32.en$Reason, %struct.nish_result.i32.en$Reason* %nish_result.i32.en$Reason.obj, i32 0, i32 0
  store i1 false, i1* %0, align 1
  %1 = getelementptr inbounds %struct.nish_result.i32.en$Reason, %struct.nish_result.i32.en$Reason* %nish_result.i32.en$Reason.obj, i32 0, i32 2
  store i32 1, i32* %1, align 4
  br label %cond.end

cond.false:
  %2 = getelementptr inbounds %struct.nish_result.i32.en$Reason, %struct.nish_result.i32.en$Reason* %nish_result.i32.en$Reason.obj.1, i32 0, i32 0
  store i1 true, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.i32.en$Reason, %struct.nish_result.i32.en$Reason* %nish_result.i32.en$Reason.obj.1, i32 0, i32 1
  store i32 3, i32* %3, align 4
  br label %cond.end

cond.end:
  %4 = phi %struct.nish_result.i32.en$Reason* [ %nish_result.i32.en$Reason.obj, %cond.true ], [ %nish_result.i32.en$Reason.obj.1, %cond.false ]
  %5 = getelementptr inbounds %struct.nish_result.i32.en$Reason, %struct.nish_result.i32.en$Reason* %4, i32 0, i32 0
  %6 = load i1, i1* %5, align 1
  %7 = insertvalue { i1, i32, i32 } undef, i1 %6, 0
  %8 = getelementptr inbounds %struct.nish_result.i32.en$Reason, %struct.nish_result.i32.en$Reason* %4, i32 0, i32 2
  %9 = load i32, i32* %8, align 4
  %10 = getelementptr inbounds %struct.nish_result.i32.en$Reason, %struct.nish_result.i32.en$Reason* %4, i32 0, i32 1
  %11 = load i32, i32* %10, align 4
  %12 = insertvalue { i1, i32, i32 } %7, i32 %11, 1
  %13 = insertvalue { i1, i32, i32 } %12, i32 %9, 2
  ret { i1, i32, i32 } %13
}

define internal { i1, i64, i8* } @own(i1 noundef zeroext %fail) #0 {
entry:
  %nish_result.i32.$DbError.obj = alloca %struct.nish_result.i32.$DbError, align 8
  %nish_result.i32.$DbError.obj.1 = alloca %struct.nish_result.i32.$DbError, align 8
  br i1 %fail, label %cond.true, label %cond.false

cond.true:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.DbError*
  call void @DbError.constructor(%struct.DbError* %1, i8* bitcast ({ i64, [7 x i8] }* @.str.8 to i8*))
  %2 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 0
  store i1 false, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 2
  store %struct.DbError* %1, %struct.DbError** %3, align 8
  br label %cond.end

cond.false:
  %4 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj.1, i32 0, i32 0
  store i1 true, i1* %4, align 1
  %5 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj.1, i32 0, i32 1
  store i32 4, i32* %5, align 4
  br label %cond.end

cond.end:
  %6 = phi %struct.nish_result.i32.$DbError* [ %nish_result.i32.$DbError.obj, %cond.true ], [ %nish_result.i32.$DbError.obj.1, %cond.false ]
  %7 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %6, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = insertvalue { i1, i64, i8* } undef, i1 %8, 0
  %10 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %6, i32 0, i32 2
  %11 = load %struct.DbError*, %struct.DbError** %10, align 8
  %12 = bitcast %struct.DbError* %11 to i8*
  %13 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %6, i32 0, i32 1
  %14 = load i32, i32* %13, align 4
  %15 = zext i32 %14 to i64
  %16 = insertvalue { i1, i64, i8* } %9, i64 %15, 1
  %17 = insertvalue { i1, i64, i8* } %16, i8* %12, 2
  ret { i1, i64, i8* } %17
}

define noundef i32 @nish_main() #1 {
entry:
  %arm.addr = alloca i8*, align 8
  %nish_result.i32.$Failure$en$Code.obj = alloca %struct.nish_result.i32.$Failure$en$Code, align 8
  %nish_result.i32.$Failure$en$Code.obj.1 = alloca %struct.nish_result.i32.$Failure$en$Code, align 8
  %nish_result.i32.$Loop.obj = alloca %struct.nish_result.i32.$Loop, align 8
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.en$Reason.obj = alloca %struct.nish_result.i32.en$Reason, align 8
  %nish_result.i32.$DbError.obj = alloca %struct.nish_result.i32.$DbError, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = load %struct.nish_array*, %struct.nish_array** @nish_argv, align 8
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = trunc i64 %2 to i32
  %4 = icmp sgt i32 %3, 1
  br i1 %4, label %cond.true, label %cond.false

cond.true:
  %5 = load %struct.nish_array*, %struct.nish_array** @nish_argv, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = icmp ult i64 1, %7
  br i1 %8, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 1, i64 %7)
  unreachable

bounds.ok:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %11 = bitcast i8* %10 to i8**
  %12 = getelementptr inbounds i8*, i8** %11, i64 1
  %13 = load i8*, i8** %12, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %14 = phi i8* [ %13, %bounds.ok ], [ bitcast ({ i64, [1 x i8] }* @.str.9 to i8*), %cond.false ]
  store i8* %14, i8** %arm.addr, align 8
  %15 = load i8*, i8** %arm.addr, align 8
  %16 = call zeroext i1 @nish_str_eq(i8* %15, i8* bitcast ({ i64, [6 x i8] }* @.str.10 to i8*))
  %17 = call { i1, i64, i8* } @lookup(i1 %16)
  %18 = extractvalue { i1, i64, i8* } %17, 0
  %19 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %nish_result.i32.$Failure$en$Code.obj, i32 0, i32 0
  store i1 %18, i1* %19, align 1
  %20 = extractvalue { i1, i64, i8* } %17, 1
  %21 = trunc i64 %20 to i32
  %22 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %nish_result.i32.$Failure$en$Code.obj, i32 0, i32 1
  store i32 %21, i32* %22, align 4
  %23 = extractvalue { i1, i64, i8* } %17, 2
  %24 = bitcast i8* %23 to %struct.Failure$en$Code*
  %25 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %nish_result.i32.$Failure$en$Code.obj, i32 0, i32 2
  store %struct.Failure$en$Code* %24, %struct.Failure$en$Code** %25, align 8
  %26 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %nish_result.i32.$Failure$en$Code.obj, i32 0, i32 0
  %27 = load i1, i1* %26, align 1
  br i1 %27, label %res.ok, label %res.panic

res.panic:
  %28 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %nish_result.i32.$Failure$en$Code.obj, i32 0, i32 2
  %29 = load %struct.Failure$en$Code*, %struct.Failure$en$Code** %28, align 8
  %30 = bitcast %struct.Failure$en$Code* %29 to i8*
  call void @nish_panic_chain(i8* bitcast ({ i64, [10 x i8] }* @.str.11 to i8*), i8* null, i8* %30, i8* bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*))
  unreachable

res.ok:
  %31 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %nish_result.i32.$Failure$en$Code.obj, i32 0, i32 1
  %32 = load i32, i32* %31, align 4
  %33 = call i8* @nish_str_from_i32(i32 %32)
  call void @nish_print(i8* %33)
  %34 = load i8*, i8** %arm.addr, align 8
  %35 = call zeroext i1 @nish_str_eq(i8* %34, i8* bitcast ({ i64, [5 x i8] }* @.str.12 to i8*))
  %36 = call { i1, i64, i8* } @long(i1 %35)
  %37 = extractvalue { i1, i64, i8* } %36, 0
  %38 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %nish_result.i32.$Failure$en$Code.obj.1, i32 0, i32 0
  store i1 %37, i1* %38, align 1
  %39 = extractvalue { i1, i64, i8* } %36, 1
  %40 = trunc i64 %39 to i32
  %41 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %nish_result.i32.$Failure$en$Code.obj.1, i32 0, i32 1
  store i32 %40, i32* %41, align 4
  %42 = extractvalue { i1, i64, i8* } %36, 2
  %43 = bitcast i8* %42 to %struct.Failure$en$Code*
  %44 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %nish_result.i32.$Failure$en$Code.obj.1, i32 0, i32 2
  store %struct.Failure$en$Code* %43, %struct.Failure$en$Code** %44, align 8
  %45 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %nish_result.i32.$Failure$en$Code.obj.1, i32 0, i32 0
  %46 = load i1, i1* %45, align 1
  br i1 %46, label %res.ok.1, label %res.panic.1

res.panic.1:
  %47 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %nish_result.i32.$Failure$en$Code.obj.1, i32 0, i32 2
  %48 = load %struct.Failure$en$Code*, %struct.Failure$en$Code** %47, align 8
  %49 = bitcast %struct.Failure$en$Code* %48 to i8*
  call void @nish_panic_chain(i8* bitcast ({ i64, [11 x i8] }* @.str.13 to i8*), i8* null, i8* %49, i8* bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*))
  unreachable

res.ok.1:
  %50 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %nish_result.i32.$Failure$en$Code.obj.1, i32 0, i32 1
  %51 = load i32, i32* %50, align 4
  %52 = call i8* @nish_str_from_i32(i32 %51)
  call void @nish_print(i8* %52)
  %53 = load i8*, i8** %arm.addr, align 8
  %54 = call zeroext i1 @nish_str_eq(i8* %53, i8* bitcast ({ i64, [5 x i8] }* @.str.14 to i8*))
  %55 = call { i1, i64, i8* } @looped(i1 %54)
  %56 = extractvalue { i1, i64, i8* } %55, 0
  %57 = getelementptr inbounds %struct.nish_result.i32.$Loop, %struct.nish_result.i32.$Loop* %nish_result.i32.$Loop.obj, i32 0, i32 0
  store i1 %56, i1* %57, align 1
  %58 = extractvalue { i1, i64, i8* } %55, 1
  %59 = trunc i64 %58 to i32
  %60 = getelementptr inbounds %struct.nish_result.i32.$Loop, %struct.nish_result.i32.$Loop* %nish_result.i32.$Loop.obj, i32 0, i32 1
  store i32 %59, i32* %60, align 4
  %61 = extractvalue { i1, i64, i8* } %55, 2
  %62 = bitcast i8* %61 to %struct.Loop*
  %63 = getelementptr inbounds %struct.nish_result.i32.$Loop, %struct.nish_result.i32.$Loop* %nish_result.i32.$Loop.obj, i32 0, i32 2
  store %struct.Loop* %62, %struct.Loop** %63, align 8
  %64 = getelementptr inbounds %struct.nish_result.i32.$Loop, %struct.nish_result.i32.$Loop* %nish_result.i32.$Loop.obj, i32 0, i32 0
  %65 = load i1, i1* %64, align 1
  br i1 %65, label %res.ok.2, label %res.panic.2

res.panic.2:
  %66 = getelementptr inbounds %struct.nish_result.i32.$Loop, %struct.nish_result.i32.$Loop* %nish_result.i32.$Loop.obj, i32 0, i32 2
  %67 = load %struct.Loop*, %struct.Loop** %66, align 8
  %68 = bitcast %struct.Loop* %67 to i8*
  call void @nish_panic_chain(i8* bitcast ({ i64, [7 x i8] }* @.str.15 to i8*), i8* null, i8* %68, i8* bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*))
  unreachable

res.ok.2:
  %69 = getelementptr inbounds %struct.nish_result.i32.$Loop, %struct.nish_result.i32.$Loop* %nish_result.i32.$Loop.obj, i32 0, i32 1
  %70 = load i32, i32* %69, align 4
  %71 = call i8* @nish_str_from_i32(i32 %70)
  call void @nish_print(i8* %71)
  %72 = load i8*, i8** %arm.addr, align 8
  %73 = call zeroext i1 @nish_str_eq(i8* %72, i8* bitcast ({ i64, [7 x i8] }* @.str.16 to i8*))
  %74 = call { i1, i64, i8* } @text(i1 %73)
  %75 = extractvalue { i1, i64, i8* } %74, 0
  %76 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %75, i1* %76, align 1
  %77 = extractvalue { i1, i64, i8* } %74, 1
  %78 = trunc i64 %77 to i32
  %79 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %78, i32* %79, align 4
  %80 = extractvalue { i1, i64, i8* } %74, 2
  %81 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %80, i8** %81, align 8
  %82 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  %83 = load i1, i1* %82, align 1
  br i1 %83, label %res.ok.3, label %res.panic.3

res.panic.3:
  %84 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  %85 = load i8*, i8** %84, align 8
  call void @nish_panic_chain(i8* bitcast ({ i64, [10 x i8] }* @.str.17 to i8*), i8* %85, i8* null, i8* null)
  unreachable

res.ok.3:
  %86 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  %87 = load i32, i32* %86, align 4
  %88 = call i8* @nish_str_from_i32(i32 %87)
  call void @nish_print(i8* %88)
  %89 = load i8*, i8** %arm.addr, align 8
  %90 = call zeroext i1 @nish_str_eq(i8* %89, i8* bitcast ({ i64, [5 x i8] }* @.str.18 to i8*))
  %91 = call { i1, i32, i32 } @reason(i1 %90)
  %92 = extractvalue { i1, i32, i32 } %91, 0
  %93 = getelementptr inbounds %struct.nish_result.i32.en$Reason, %struct.nish_result.i32.en$Reason* %nish_result.i32.en$Reason.obj, i32 0, i32 0
  store i1 %92, i1* %93, align 1
  %94 = extractvalue { i1, i32, i32 } %91, 1
  %95 = getelementptr inbounds %struct.nish_result.i32.en$Reason, %struct.nish_result.i32.en$Reason* %nish_result.i32.en$Reason.obj, i32 0, i32 1
  store i32 %94, i32* %95, align 4
  %96 = extractvalue { i1, i32, i32 } %91, 2
  %97 = getelementptr inbounds %struct.nish_result.i32.en$Reason, %struct.nish_result.i32.en$Reason* %nish_result.i32.en$Reason.obj, i32 0, i32 2
  store i32 %96, i32* %97, align 4
  %98 = getelementptr inbounds %struct.nish_result.i32.en$Reason, %struct.nish_result.i32.en$Reason* %nish_result.i32.en$Reason.obj, i32 0, i32 0
  %99 = load i1, i1* %98, align 1
  br i1 %99, label %res.ok.4, label %res.panic.4

res.panic.4:
  %100 = getelementptr inbounds %struct.nish_result.i32.en$Reason, %struct.nish_result.i32.en$Reason* %nish_result.i32.en$Reason.obj, i32 0, i32 2
  %101 = load i32, i32* %100, align 4
  %102 = sext i32 %101 to i64
  %103 = getelementptr inbounds [2 x i8*], [2 x i8*]* @.enumstr.Reason, i64 0, i64 %102
  %104 = load i8*, i8** %103, align 8
  call void @nish_panic_chain(i8* bitcast ({ i64, [12 x i8] }* @.str.19 to i8*), i8* %104, i8* null, i8* null)
  unreachable

res.ok.4:
  %105 = getelementptr inbounds %struct.nish_result.i32.en$Reason, %struct.nish_result.i32.en$Reason* %nish_result.i32.en$Reason.obj, i32 0, i32 1
  %106 = load i32, i32* %105, align 4
  %107 = call i8* @nish_str_from_i32(i32 %106)
  call void @nish_print(i8* %107)
  %108 = load i8*, i8** %arm.addr, align 8
  %109 = call zeroext i1 @nish_str_eq(i8* %108, i8* bitcast ({ i64, [6 x i8] }* @.str.22 to i8*))
  %110 = call { i1, i64, i8* } @own(i1 %109)
  %111 = extractvalue { i1, i64, i8* } %110, 0
  %112 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 0
  store i1 %111, i1* %112, align 1
  %113 = extractvalue { i1, i64, i8* } %110, 1
  %114 = trunc i64 %113 to i32
  %115 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 1
  store i32 %114, i32* %115, align 4
  %116 = extractvalue { i1, i64, i8* } %110, 2
  %117 = bitcast i8* %116 to %struct.DbError*
  %118 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 2
  store %struct.DbError* %117, %struct.DbError** %118, align 8
  %119 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 0
  %120 = load i1, i1* %119, align 1
  br i1 %120, label %res.ok.5, label %res.panic.5

res.panic.5:
  %121 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 2
  %122 = load %struct.DbError*, %struct.DbError** %121, align 8
  %123 = bitcast %struct.DbError* %122 to i8*
  call void @nish_panic_chain(i8* bitcast ({ i64, [8 x i8] }* @.str.23 to i8*), i8* null, i8* %123, i8* bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*))
  unreachable

res.ok.5:
  %124 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 1
  %125 = load i32, i32* %124, align 4
  %126 = call i8* @nish_str_from_i32(i32 %125)
  call void @nish_print(i8* %126)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  call void @nish_argv_init(i32 %argc, i8** %argv)
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal void @nish.Failure$en$Code.constructor(%struct.Failure$en$Code* noundef nonnull noalias align 8 dereferenceable(72) nocapture %this, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %context, i1 noundef zeroext %timed, double noundef %time) #0 {
entry:
  %0 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  %3 = sext i32 %code to i64
  %4 = getelementptr inbounds [2 x i8*], [2 x i8*]* @.enumstr.Code, i64 0, i64 %3
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 3
  store i8* %5, i8** %6, align 8
  %7 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 4
  store i8* bitcast ({ i64, [5 x i8] }* @.errcode.Code to i8*), i8** %7, align 8
  %8 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 5
  store i8* %location, i8** %8, align 8
  %9 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 6
  store %struct.nish_array* %context, %struct.nish_array** %9, align 8
  %10 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 7
  store double %time, double* %10, align 8
  %11 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 8
  store i1 %shown, i1* %11, align 1
  %12 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 9
  store i1 %timed, i1* %12, align 1
  %13 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 10
  store i32 %code, i32* %13, align 4
  ret void
}

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$Code* @nish.failureWrap$en$Code(%struct.Error* noundef nonnull align 8 dereferenceable(24) %cause, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 72)
  %1 = bitcast i8* %0 to %struct.Failure$en$Code*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  call void @nish.Failure$en$Code.constructor(%struct.Failure$en$Code* %1, i32 %code, i8* %message, %struct.Error* %cause, i1 %shown, i8* %location, %struct.nish_array* %3, i1 false, double 0x0000000000000000)
  ret %struct.Failure$en$Code* %1
}

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$Code* @nish.failureNew$en$Code(i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 72)
  %1 = bitcast i8* %0 to %struct.Failure$en$Code*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  call void @nish.Failure$en$Code.constructor(%struct.Failure$en$Code* %1, i32 %code, i8* %message, %struct.Error* null, i1 %shown, i8* %location, %struct.nish_array* %3, i1 false, double 0x0000000000000000)
  ret %struct.Failure$en$Code* %1
}

define internal noundef nonnull align 8 i8* @nish.failureCodeText$en$Code(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$en$Code(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*)
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #5 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
!11 = !{!9, !8, i64 16}
!12 = !{!"element ptr", !6, i64 0}
!13 = !{!12, !12, i64 0}
!14 = !{!9, !7, i64 8}
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
