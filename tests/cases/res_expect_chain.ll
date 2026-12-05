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

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.$Failure$en$Code* @lookup(i1 noundef zeroext %fail) #0 {
entry:
  br i1 %fail, label %if.then, label %if.end

if.then:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.DbError*
  call void @DbError.constructor(%struct.DbError* %1, i8* bitcast ({ i64, [11 x i8] }* @.str.0 to i8*))
  %2 = bitcast %struct.DbError* %1 to %struct.Error*
  %3 = call %struct.Failure$en$Code* @nish.failureWrap$en$Code(%struct.Error* %2, i32 0, i8* bitcast ({ i64, [8 x i8] }* @.str.1 to i8*), i1 false, i8* bitcast ({ i64, [38 x i8] }* @.str.2 to i8*))
  %4 = call i8* @nish_alloc_struct(i64 16)
  %5 = bitcast i8* %4 to %struct.nish_result.i32.$Failure$en$Code*
  %6 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %5, i32 0, i32 0
  store i1 false, i1* %6, align 1
  %7 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %5, i32 0, i32 2
  store %struct.Failure$en$Code* %3, %struct.Failure$en$Code** %7, align 8
  ret %struct.nish_result.i32.$Failure$en$Code* %5

if.end:
  %8 = call i8* @nish_alloc_struct(i64 16)
  %9 = bitcast i8* %8 to %struct.nish_result.i32.$Failure$en$Code*
  %10 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %9, i32 0, i32 0
  store i1 true, i1* %10, align 1
  %11 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %9, i32 0, i32 1
  store i32 7, i32* %11, align 4
  ret %struct.nish_result.i32.$Failure$en$Code* %9
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.$Failure$en$Code* @long(i1 noundef zeroext %fail) #0 {
entry:
  %f.addr = alloca %struct.Failure$en$Code*, align 8
  %i.addr = alloca i32, align 4
  %0 = xor i1 %fail, true
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = call i8* @nish_alloc_struct(i64 16)
  %2 = bitcast i8* %1 to %struct.nish_result.i32.$Failure$en$Code*
  %3 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %2, i32 0, i32 0
  store i1 true, i1* %3, align 1
  %4 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %2, i32 0, i32 1
  store i32 70, i32* %4, align 4
  ret %struct.nish_result.i32.$Failure$en$Code* %2

if.end:
  %5 = call %struct.Failure$en$Code* @nish.failureNew$en$Code(i32 1, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*), i1 false, i8* bitcast ({ i64, [38 x i8] }* @.str.4 to i8*))
  store %struct.Failure$en$Code* %5, %struct.Failure$en$Code** %f.addr, align 8
  store i32 1, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %6 = load i32, i32* %i.addr, align 4
  %7 = icmp slt i32 %6, 70
  br i1 %7, label %for.body, label %for.end

for.body:
  %8 = load %struct.Failure$en$Code*, %struct.Failure$en$Code** %f.addr, align 8
  %9 = bitcast %struct.Failure$en$Code* %8 to %struct.Error*
  %10 = load i32, i32* %i.addr, align 4
  %11 = call i8* @nish_str_from_i32(i32 %10)
  %12 = call %struct.Failure$en$Code* @nish.failureWrap$en$Code(%struct.Error* %9, i32 1, i8* %11, i1 false, i8* bitcast ({ i64, [37 x i8] }* @.str.5 to i8*))
  store %struct.Failure$en$Code* %12, %struct.Failure$en$Code** %f.addr, align 8
  br label %for.inc

for.inc:
  %13 = load i32, i32* %i.addr, align 4
  %14 = add nsw i32 %13, 1
  store i32 %14, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %15 = load %struct.Failure$en$Code*, %struct.Failure$en$Code** %f.addr, align 8
  %16 = call i8* @nish_alloc_struct(i64 16)
  %17 = bitcast i8* %16 to %struct.nish_result.i32.$Failure$en$Code*
  %18 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %17, i32 0, i32 0
  store i1 false, i1* %18, align 1
  %19 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %17, i32 0, i32 2
  store %struct.Failure$en$Code* %15, %struct.Failure$en$Code** %19, align 8
  ret %struct.nish_result.i32.$Failure$en$Code* %17
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.$Loop* @looped(i1 noundef zeroext %fail) #0 {
entry:
  %a.addr = alloca %struct.Loop*, align 8
  %b.addr = alloca %struct.Loop*, align 8
  %0 = xor i1 %fail, true
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = call i8* @nish_alloc_struct(i64 16)
  %2 = bitcast i8* %1 to %struct.nish_result.i32.$Loop*
  %3 = getelementptr inbounds %struct.nish_result.i32.$Loop, %struct.nish_result.i32.$Loop* %2, i32 0, i32 0
  store i1 true, i1* %3, align 1
  %4 = getelementptr inbounds %struct.nish_result.i32.$Loop, %struct.nish_result.i32.$Loop* %2, i32 0, i32 1
  store i32 2, i32* %4, align 4
  ret %struct.nish_result.i32.$Loop* %2

if.end:
  %5 = call i8* @nish_alloc_struct(i64 24)
  %6 = bitcast i8* %5 to %struct.Loop*
  %7 = getelementptr inbounds %struct.Loop, %struct.Loop* %6, i32 0, i32 0
  store i8* bitcast ({ i64, [5 x i8] }* @.errname.Loop to i8*), i8** %7, align 8
  %8 = getelementptr inbounds %struct.Loop, %struct.Loop* %6, i32 0, i32 1
  store i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*), i8** %8, align 8
  %9 = getelementptr inbounds %struct.Loop, %struct.Loop* %6, i32 0, i32 2
  store %struct.Error* null, %struct.Error** %9, align 8
  store %struct.Loop* %6, %struct.Loop** %a.addr, align 8
  %10 = call i8* @nish_alloc_struct(i64 24)
  %11 = bitcast i8* %10 to %struct.Loop*
  %12 = getelementptr inbounds %struct.Loop, %struct.Loop* %11, i32 0, i32 0
  store i8* bitcast ({ i64, [5 x i8] }* @.errname.Loop to i8*), i8** %12, align 8
  %13 = getelementptr inbounds %struct.Loop, %struct.Loop* %11, i32 0, i32 1
  store i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*), i8** %13, align 8
  %14 = getelementptr inbounds %struct.Loop, %struct.Loop* %11, i32 0, i32 2
  store %struct.Error* null, %struct.Error** %14, align 8
  store %struct.Loop* %11, %struct.Loop** %b.addr, align 8
  %15 = load %struct.Loop*, %struct.Loop** %a.addr, align 8
  %16 = load %struct.Loop*, %struct.Loop** %b.addr, align 8
  %17 = bitcast %struct.Loop* %16 to %struct.Error*
  %18 = getelementptr inbounds %struct.Loop, %struct.Loop* %15, i32 0, i32 2
  store %struct.Error* %17, %struct.Error** %18, align 8
  %19 = load %struct.Loop*, %struct.Loop** %b.addr, align 8
  %20 = load %struct.Loop*, %struct.Loop** %a.addr, align 8
  %21 = bitcast %struct.Loop* %20 to %struct.Error*
  %22 = getelementptr inbounds %struct.Loop, %struct.Loop* %19, i32 0, i32 2
  store %struct.Error* %21, %struct.Error** %22, align 8
  %23 = load %struct.Loop*, %struct.Loop** %a.addr, align 8
  %24 = call i8* @nish_alloc_struct(i64 16)
  %25 = bitcast i8* %24 to %struct.nish_result.i32.$Loop*
  %26 = getelementptr inbounds %struct.nish_result.i32.$Loop, %struct.nish_result.i32.$Loop* %25, i32 0, i32 0
  store i1 false, i1* %26, align 1
  %27 = getelementptr inbounds %struct.nish_result.i32.$Loop, %struct.nish_result.i32.$Loop* %25, i32 0, i32 2
  store %struct.Loop* %23, %struct.Loop** %27, align 8
  ret %struct.nish_result.i32.$Loop* %25
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.str* @text(i1 noundef zeroext %fail) #0 {
entry:
  br i1 %fail, label %cond.true, label %cond.false

cond.true:
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.nish_result.i32.str*
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %1, i32 0, i32 0
  store i1 false, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %1, i32 0, i32 2
  store i8* bitcast ({ i64, [9 x i8] }* @.str.7 to i8*), i8** %3, align 8
  br label %cond.end

cond.false:
  %4 = call i8* @nish_alloc_struct(i64 16)
  %5 = bitcast i8* %4 to %struct.nish_result.i32.str*
  %6 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %5, i32 0, i32 0
  store i1 true, i1* %6, align 1
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %5, i32 0, i32 1
  store i32 1, i32* %7, align 4
  br label %cond.end

cond.end:
  %8 = phi %struct.nish_result.i32.str* [ %1, %cond.true ], [ %5, %cond.false ]
  ret %struct.nish_result.i32.str* %8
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

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.$DbError* @own(i1 noundef zeroext %fail) #0 {
entry:
  br i1 %fail, label %cond.true, label %cond.false

cond.true:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.DbError*
  call void @DbError.constructor(%struct.DbError* %1, i8* bitcast ({ i64, [7 x i8] }* @.str.8 to i8*))
  %2 = call i8* @nish_alloc_struct(i64 16)
  %3 = bitcast i8* %2 to %struct.nish_result.i32.$DbError*
  %4 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %3, i32 0, i32 0
  store i1 false, i1* %4, align 1
  %5 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %3, i32 0, i32 2
  store %struct.DbError* %1, %struct.DbError** %5, align 8
  br label %cond.end

cond.false:
  %6 = call i8* @nish_alloc_struct(i64 16)
  %7 = bitcast i8* %6 to %struct.nish_result.i32.$DbError*
  %8 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %7, i32 0, i32 0
  store i1 true, i1* %8, align 1
  %9 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %7, i32 0, i32 1
  store i32 4, i32* %9, align 4
  br label %cond.end

cond.end:
  %10 = phi %struct.nish_result.i32.$DbError* [ %3, %cond.true ], [ %7, %cond.false ]
  ret %struct.nish_result.i32.$DbError* %10
}

define noundef i32 @nish_main() #1 {
entry:
  %arm.addr = alloca i8*, align 8
  %nish_result.i32.en$Reason.obj = alloca %struct.nish_result.i32.en$Reason, align 8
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
  %17 = call %struct.nish_result.i32.$Failure$en$Code* @lookup(i1 %16)
  %18 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %17, i32 0, i32 0
  %19 = load i1, i1* %18, align 1
  br i1 %19, label %res.ok, label %res.panic

res.panic:
  %20 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %17, i32 0, i32 2
  %21 = load %struct.Failure$en$Code*, %struct.Failure$en$Code** %20, align 8
  %22 = bitcast %struct.Failure$en$Code* %21 to i8*
  call void @nish_panic_chain(i8* bitcast ({ i64, [10 x i8] }* @.str.11 to i8*), i8* null, i8* %22, i8* bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*))
  unreachable

res.ok:
  %23 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %17, i32 0, i32 1
  %24 = load i32, i32* %23, align 4
  %25 = call i8* @nish_str_from_i32(i32 %24)
  call void @nish_print(i8* %25)
  %26 = load i8*, i8** %arm.addr, align 8
  %27 = call zeroext i1 @nish_str_eq(i8* %26, i8* bitcast ({ i64, [5 x i8] }* @.str.12 to i8*))
  %28 = call %struct.nish_result.i32.$Failure$en$Code* @long(i1 %27)
  %29 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %28, i32 0, i32 0
  %30 = load i1, i1* %29, align 1
  br i1 %30, label %res.ok.1, label %res.panic.1

res.panic.1:
  %31 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %28, i32 0, i32 2
  %32 = load %struct.Failure$en$Code*, %struct.Failure$en$Code** %31, align 8
  %33 = bitcast %struct.Failure$en$Code* %32 to i8*
  call void @nish_panic_chain(i8* bitcast ({ i64, [11 x i8] }* @.str.13 to i8*), i8* null, i8* %33, i8* bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*))
  unreachable

res.ok.1:
  %34 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$Code, %struct.nish_result.i32.$Failure$en$Code* %28, i32 0, i32 1
  %35 = load i32, i32* %34, align 4
  %36 = call i8* @nish_str_from_i32(i32 %35)
  call void @nish_print(i8* %36)
  %37 = load i8*, i8** %arm.addr, align 8
  %38 = call zeroext i1 @nish_str_eq(i8* %37, i8* bitcast ({ i64, [5 x i8] }* @.str.14 to i8*))
  %39 = call %struct.nish_result.i32.$Loop* @looped(i1 %38)
  %40 = getelementptr inbounds %struct.nish_result.i32.$Loop, %struct.nish_result.i32.$Loop* %39, i32 0, i32 0
  %41 = load i1, i1* %40, align 1
  br i1 %41, label %res.ok.2, label %res.panic.2

res.panic.2:
  %42 = getelementptr inbounds %struct.nish_result.i32.$Loop, %struct.nish_result.i32.$Loop* %39, i32 0, i32 2
  %43 = load %struct.Loop*, %struct.Loop** %42, align 8
  %44 = bitcast %struct.Loop* %43 to i8*
  call void @nish_panic_chain(i8* bitcast ({ i64, [7 x i8] }* @.str.15 to i8*), i8* null, i8* %44, i8* bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*))
  unreachable

res.ok.2:
  %45 = getelementptr inbounds %struct.nish_result.i32.$Loop, %struct.nish_result.i32.$Loop* %39, i32 0, i32 1
  %46 = load i32, i32* %45, align 4
  %47 = call i8* @nish_str_from_i32(i32 %46)
  call void @nish_print(i8* %47)
  %48 = load i8*, i8** %arm.addr, align 8
  %49 = call zeroext i1 @nish_str_eq(i8* %48, i8* bitcast ({ i64, [7 x i8] }* @.str.16 to i8*))
  %50 = call %struct.nish_result.i32.str* @text(i1 %49)
  %51 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %50, i32 0, i32 0
  %52 = load i1, i1* %51, align 1
  br i1 %52, label %res.ok.3, label %res.panic.3

res.panic.3:
  %53 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %50, i32 0, i32 2
  %54 = load i8*, i8** %53, align 8
  call void @nish_panic_chain(i8* bitcast ({ i64, [10 x i8] }* @.str.17 to i8*), i8* %54, i8* null, i8* null)
  unreachable

res.ok.3:
  %55 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %50, i32 0, i32 1
  %56 = load i32, i32* %55, align 4
  %57 = call i8* @nish_str_from_i32(i32 %56)
  call void @nish_print(i8* %57)
  %58 = load i8*, i8** %arm.addr, align 8
  %59 = call zeroext i1 @nish_str_eq(i8* %58, i8* bitcast ({ i64, [5 x i8] }* @.str.18 to i8*))
  %60 = call { i1, i32, i32 } @reason(i1 %59)
  %61 = extractvalue { i1, i32, i32 } %60, 0
  %62 = getelementptr inbounds %struct.nish_result.i32.en$Reason, %struct.nish_result.i32.en$Reason* %nish_result.i32.en$Reason.obj, i32 0, i32 0
  store i1 %61, i1* %62, align 1
  %63 = extractvalue { i1, i32, i32 } %60, 1
  %64 = getelementptr inbounds %struct.nish_result.i32.en$Reason, %struct.nish_result.i32.en$Reason* %nish_result.i32.en$Reason.obj, i32 0, i32 1
  store i32 %63, i32* %64, align 4
  %65 = extractvalue { i1, i32, i32 } %60, 2
  %66 = getelementptr inbounds %struct.nish_result.i32.en$Reason, %struct.nish_result.i32.en$Reason* %nish_result.i32.en$Reason.obj, i32 0, i32 2
  store i32 %65, i32* %66, align 4
  %67 = getelementptr inbounds %struct.nish_result.i32.en$Reason, %struct.nish_result.i32.en$Reason* %nish_result.i32.en$Reason.obj, i32 0, i32 0
  %68 = load i1, i1* %67, align 1
  br i1 %68, label %res.ok.4, label %res.panic.4

res.panic.4:
  %69 = getelementptr inbounds %struct.nish_result.i32.en$Reason, %struct.nish_result.i32.en$Reason* %nish_result.i32.en$Reason.obj, i32 0, i32 2
  %70 = load i32, i32* %69, align 4
  %71 = sext i32 %70 to i64
  %72 = getelementptr inbounds [2 x i8*], [2 x i8*]* @.enumstr.Reason, i64 0, i64 %71
  %73 = load i8*, i8** %72, align 8
  call void @nish_panic_chain(i8* bitcast ({ i64, [12 x i8] }* @.str.19 to i8*), i8* %73, i8* null, i8* null)
  unreachable

res.ok.4:
  %74 = getelementptr inbounds %struct.nish_result.i32.en$Reason, %struct.nish_result.i32.en$Reason* %nish_result.i32.en$Reason.obj, i32 0, i32 1
  %75 = load i32, i32* %74, align 4
  %76 = call i8* @nish_str_from_i32(i32 %75)
  call void @nish_print(i8* %76)
  %77 = load i8*, i8** %arm.addr, align 8
  %78 = call zeroext i1 @nish_str_eq(i8* %77, i8* bitcast ({ i64, [6 x i8] }* @.str.22 to i8*))
  %79 = call %struct.nish_result.i32.$DbError* @own(i1 %78)
  %80 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %79, i32 0, i32 0
  %81 = load i1, i1* %80, align 1
  br i1 %81, label %res.ok.5, label %res.panic.5

res.panic.5:
  %82 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %79, i32 0, i32 2
  %83 = load %struct.DbError*, %struct.DbError** %82, align 8
  %84 = bitcast %struct.DbError* %83 to i8*
  call void @nish_panic_chain(i8* bitcast ({ i64, [8 x i8] }* @.str.23 to i8*), i8* null, i8* %84, i8* bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*))
  unreachable

res.ok.5:
  %85 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %79, i32 0, i32 1
  %86 = load i32, i32* %85, align 4
  %87 = call i8* @nish_str_from_i32(i32 %86)
  call void @nish_print(i8* %87)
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
