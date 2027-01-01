%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.Failure$en$AppCode = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i32 }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_result.i32.str = type { i1, i32, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.i32.$Failure$en$AppCode = type { i1, i32, %struct.Failure$en$AppCode* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"made\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"tests/cases/failure_core_location.ts:11:13\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"wrapped\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"tests/cases/failure_core_location.ts:14:13\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"shown\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"tests/cases/failure_core_location.ts:17:13\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"cause\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"from\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"tests/cases/failure_core_location.ts:20:13\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"public wrap\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"tests/cases/failure_core_location.ts:23:13\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"context\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"tests/cases/failure_core_location.ts:26:13\00" }, align 8
@.errname.PlainError = linkonce_odr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"Error\00" }, align 8
@.errname.std.Failure = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Failure\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"A\00" }, align 8
@.enumstr.AppCode = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [2 x i8] }* @.str.14 to i8*)], align 8
@.errcode.AppCode = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"AppCode\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #5
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0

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

define internal { i1, i64, i8* } @fail() #0 {
entry:
  %0 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*), 2
  ret { i1, i64, i8* } %0
}

define internal noundef zeroext i1 @same(i8* noundef nonnull noalias readonly align 8 nocapture %got, i8* noundef nonnull noalias readonly align 8 nocapture %want) #1 {
entry:
  %0 = call zeroext i1 @nish_str_eq(i8* %got, i8* %want)
  ret i1 %0
}

define noundef i32 @nish_main() #0 {
entry:
  %f.addr = alloca %struct.Failure$en$AppCode*, align 8
  %good.addr = alloca i1, align 1
  %w.addr = alloca %struct.Failure$en$AppCode*, align 8
  %p.addr = alloca %struct.Failure$en$AppCode*, align 8
  %m.addr = alloca %struct.Failure$en$AppCode*, align 8
  %s.addr = alloca %struct.Failure$en$AppCode*, align 8
  %r.addr = alloca %struct.nish_result.i32.$Failure$en$AppCode*, align 8
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.$Failure$en$AppCode.obj = alloca %struct.nish_result.i32.$Failure$en$AppCode, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.Failure$en$AppCode* @nish.failureNew$en$AppCode(i32 0, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i1 false, i8* bitcast ({ i64, [43 x i8] }* @.str.2 to i8*))
  store %struct.Failure$en$AppCode* %0, %struct.Failure$en$AppCode** %f.addr, align 8
  %1 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %f.addr, align 8
  %2 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %1, i32 0, i32 5
  %3 = load i8*, i8** %2, align 8
  call void @nish_print(i8* %3)
  %4 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %f.addr, align 8
  %5 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %4, i32 0, i32 5
  %6 = load i8*, i8** %5, align 8
  %7 = call i1 @same(i8* %6, i8* bitcast ({ i64, [43 x i8] }* @.str.2 to i8*))
  store i1 %7, i1* %good.addr, align 1
  %8 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %f.addr, align 8
  %9 = bitcast %struct.Failure$en$AppCode* %8 to %struct.Error*
  %10 = call %struct.Failure$en$AppCode* @nish.failureWrap$en$AppCode(%struct.Error* %9, i32 0, i8* bitcast ({ i64, [8 x i8] }* @.str.3 to i8*), i1 false, i8* bitcast ({ i64, [43 x i8] }* @.str.4 to i8*))
  store %struct.Failure$en$AppCode* %10, %struct.Failure$en$AppCode** %w.addr, align 8
  %11 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %w.addr, align 8
  %12 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %11, i32 0, i32 5
  %13 = load i8*, i8** %12, align 8
  call void @nish_print(i8* %13)
  %14 = load i1, i1* %good.addr, align 1
  br i1 %14, label %land.rhs, label %land.end

land.rhs:
  %15 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %w.addr, align 8
  %16 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %15, i32 0, i32 5
  %17 = load i8*, i8** %16, align 8
  %18 = call i1 @same(i8* %17, i8* bitcast ({ i64, [43 x i8] }* @.str.4 to i8*))
  br label %land.end

land.end:
  %19 = phi i1 [ false, %entry ], [ %18, %land.rhs ]
  store i1 %19, i1* %good.addr, align 1
  %20 = call %struct.Failure$en$AppCode* @nish.failureNew$en$AppCode(i32 0, i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*), i1 true, i8* bitcast ({ i64, [43 x i8] }* @.str.6 to i8*))
  store %struct.Failure$en$AppCode* %20, %struct.Failure$en$AppCode** %p.addr, align 8
  %21 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %p.addr, align 8
  %22 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %21, i32 0, i32 5
  %23 = load i8*, i8** %22, align 8
  call void @nish_print(i8* %23)
  %24 = load i1, i1* %good.addr, align 1
  br i1 %24, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %25 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %p.addr, align 8
  %26 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %25, i32 0, i32 5
  %27 = load i8*, i8** %26, align 8
  %28 = call i1 @same(i8* %27, i8* bitcast ({ i64, [43 x i8] }* @.str.6 to i8*))
  br label %land.end.1

land.end.1:
  %29 = phi i1 [ false, %land.end ], [ %28, %land.rhs.1 ]
  store i1 %29, i1* %good.addr, align 1
  %30 = call %struct.Failure$en$AppCode* @nish.failureWrapText$str$en$AppCode(i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*), i32 0, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), i1 false, i8* bitcast ({ i64, [43 x i8] }* @.str.9 to i8*))
  store %struct.Failure$en$AppCode* %30, %struct.Failure$en$AppCode** %m.addr, align 8
  %31 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %m.addr, align 8
  %32 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %31, i32 0, i32 5
  %33 = load i8*, i8** %32, align 8
  call void @nish_print(i8* %33)
  %34 = load i1, i1* %good.addr, align 1
  br i1 %34, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %35 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %m.addr, align 8
  %36 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %35, i32 0, i32 5
  %37 = load i8*, i8** %36, align 8
  %38 = call i1 @same(i8* %37, i8* bitcast ({ i64, [43 x i8] }* @.str.9 to i8*))
  br label %land.end.2

land.end.2:
  %39 = phi i1 [ false, %land.end.1 ], [ %38, %land.rhs.2 ]
  store i1 %39, i1* %good.addr, align 1
  %40 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %f.addr, align 8
  %41 = bitcast %struct.Failure$en$AppCode* %40 to %struct.Error*
  %42 = call %struct.Failure$en$AppCode* @nish.failureWrap$en$AppCode(%struct.Error* %41, i32 0, i8* bitcast ({ i64, [12 x i8] }* @.str.10 to i8*), i1 true, i8* bitcast ({ i64, [43 x i8] }* @.str.11 to i8*))
  store %struct.Failure$en$AppCode* %42, %struct.Failure$en$AppCode** %s.addr, align 8
  %43 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %s.addr, align 8
  %44 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %43, i32 0, i32 5
  %45 = load i8*, i8** %44, align 8
  call void @nish_print(i8* %45)
  %46 = load i1, i1* %good.addr, align 1
  br i1 %46, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %47 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %s.addr, align 8
  %48 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %47, i32 0, i32 5
  %49 = load i8*, i8** %48, align 8
  %50 = call i1 @same(i8* %49, i8* bitcast ({ i64, [43 x i8] }* @.str.11 to i8*))
  br label %land.end.3

land.end.3:
  %51 = phi i1 [ false, %land.end.2 ], [ %50, %land.rhs.3 ]
  store i1 %51, i1* %good.addr, align 1
  %52 = call { i1, i64, i8* } @fail()
  %53 = extractvalue { i1, i64, i8* } %52, 0
  %54 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %53, i1* %54, align 1
  %55 = extractvalue { i1, i64, i8* } %52, 1
  %56 = trunc i64 %55 to i32
  %57 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %56, i32* %57, align 4
  %58 = extractvalue { i1, i64, i8* } %52, 2
  %59 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %58, i8** %59, align 8
  %60 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  %61 = load i1, i1* %60, align 1
  %62 = insertvalue { i1, i64, i8* } undef, i1 %61, 0
  %63 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  %64 = load i8*, i8** %63, align 8
  %65 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  %66 = load i32, i32* %65, align 4
  %67 = zext i32 %66 to i64
  %68 = insertvalue { i1, i64, i8* } %62, i64 %67, 1
  %69 = insertvalue { i1, i64, i8* } %68, i8* %64, 2
  %70 = call { i1, i64, i8* } @nish.resultContextText$i32$en$AppCode({ i1, i64, i8* } %69, i32 0, i8* bitcast ({ i64, [8 x i8] }* @.str.12 to i8*), i1 false, i8* bitcast ({ i64, [43 x i8] }* @.str.13 to i8*))
  %71 = extractvalue { i1, i64, i8* } %70, 0
  %72 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 0
  store i1 %71, i1* %72, align 1
  %73 = extractvalue { i1, i64, i8* } %70, 1
  %74 = trunc i64 %73 to i32
  %75 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 1
  store i32 %74, i32* %75, align 4
  %76 = extractvalue { i1, i64, i8* } %70, 2
  %77 = bitcast i8* %76 to %struct.Failure$en$AppCode*
  %78 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 2
  store %struct.Failure$en$AppCode* %77, %struct.Failure$en$AppCode** %78, align 8
  store %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, %struct.nish_result.i32.$Failure$en$AppCode** %r.addr, align 8
  %79 = load %struct.nish_result.i32.$Failure$en$AppCode*, %struct.nish_result.i32.$Failure$en$AppCode** %r.addr, align 8
  %80 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %79, i32 0, i32 0
  %81 = load i1, i1* %80, align 1
  br i1 %81, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %82 = load %struct.nish_result.i32.$Failure$en$AppCode*, %struct.nish_result.i32.$Failure$en$AppCode** %r.addr, align 8
  %83 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %82, i32 0, i32 2
  %84 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %83, align 8
  %85 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %84, i32 0, i32 5
  %86 = load i8*, i8** %85, align 8
  call void @nish_print(i8* %86)
  %87 = load i1, i1* %good.addr, align 1
  br i1 %87, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %88 = load %struct.nish_result.i32.$Failure$en$AppCode*, %struct.nish_result.i32.$Failure$en$AppCode** %r.addr, align 8
  %89 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %88, i32 0, i32 2
  %90 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %89, align 8
  %91 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %90, i32 0, i32 5
  %92 = load i8*, i8** %91, align 8
  %93 = call i1 @same(i8* %92, i8* bitcast ({ i64, [43 x i8] }* @.str.13 to i8*))
  br label %land.end.4

land.end.4:
  %94 = phi i1 [ false, %if.end ], [ %93, %land.rhs.4 ]
  br i1 %94, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %95 = phi i32 [ 0, %cond.true ], [ 1, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %95
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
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

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$AppCode* @nish.failureNew$en$AppCode(i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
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
  call void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* %1, i32 %code, i8* %message, %struct.Error* null, i1 %shown, i8* %location, %struct.nish_array* %3, i1 false, double 0x0000000000000000)
  ret %struct.Failure$en$AppCode* %1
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

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$AppCode* @nish.failureWrapText$str$en$AppCode(i8* noundef nonnull noalias readonly align 8 %cause, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 72)
  %1 = bitcast i8* %0 to %struct.Failure$en$AppCode*
  %2 = call %struct.Error* @nish.textError(i8* %cause)
  %3 = call i8* @nish_alloc_struct(i64 24)
  %4 = bitcast i8* %3 to %struct.nish_array*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 1
  store i64 0, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 2
  store i8* null, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  call void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* %1, i32 %code, i8* %message, %struct.Error* %2, i1 %shown, i8* %location, %struct.nish_array* %4, i1 false, double 0x0000000000000000)
  ret %struct.Failure$en$AppCode* %1
}

define internal { i1, i64, i8* } @nish.resultContextText$i32$en$AppCode({ i1, i64, i8* } %r, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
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
  %14 = bitcast i8* %13 to %struct.Failure$en$AppCode*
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
  call void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* %14, i32 %code, i8* %message, %struct.Error* %17, i1 %shown, i8* %location, %struct.nish_array* %19, i1 false, double 0x0000000000000000)
  %23 = bitcast %struct.Failure$en$AppCode* %14 to i8*
  %24 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %23, 2
  ret { i1, i64, i8* } %24
}

define internal noundef nonnull align 8 i8* @nish.failureCodeText$en$AppCode(i32 noundef %_code) #3 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$en$AppCode(i32 noundef %_code) #3 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*)
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
