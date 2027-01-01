%struct.DbError = type { i8*, i8*, %struct.Error* }
%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.Failure$en$AppCode = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i32 }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_result.i32.str = type { i1, i32, i8* }
%struct.nish_result.i32.en$IoCode = type { i1, i32, i32 }
%struct.nish_result.i32.$DbError = type { i1, i32, %struct.DbError* }
%struct.nish_result.i32.$Failure$en$AppCode = type { i1, i32, %struct.Failure$en$AppCode* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.errname.DbError = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"DbError\00" }, align 8
@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" <- \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"disk full\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"no row\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"cannot load\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"tests/cases/failure_core_generic.ts:26:73\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ok\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"LOAD\00" }, align 8
@.enumstr.AppCode = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*)], align 8
@.str.10 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"load failed\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"tests/cases/failure_core_generic.ts:27:76\00" }, align 8
@.errname.PlainError = linkonce_odr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"Error\00" }, align 8
@.errname.std.Failure = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Failure\00" }, align 8
@.errcode.AppCode = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"AppCode\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"ENOENT\00" }, align 8
@.enumstr.IoCode = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [7 x i8] }* @.str.12 to i8*)], align 8
@.str.13 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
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

define internal noundef nonnull align 8 i8* @linked(%struct.Error* noundef nonnull readonly align 8 dereferenceable(24) nocapture %e, %struct.Error* noundef readonly align 8 nocapture %c) #1 {
entry:
  %0 = icmp eq %struct.Error* %c, null
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = getelementptr inbounds %struct.Error, %struct.Error* %e, i32 0, i32 1
  %2 = load i8*, i8** %1, align 8
  br label %cond.end

cond.false:
  %3 = getelementptr inbounds %struct.Error, %struct.Error* %e, i32 0, i32 1
  %4 = load i8*, i8** %3, align 8
  %5 = call i8* @nish_str_concat(i8* %4, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*))
  %6 = getelementptr inbounds %struct.Error, %struct.Error* %c, i32 0, i32 1
  %7 = load i8*, i8** %6, align 8
  %8 = call i8* @nish_str_concat(i8* %5, i8* %7)
  br label %cond.end

cond.end:
  %9 = phi i8* [ %2, %cond.true ], [ %8, %cond.false ]
  ret i8* %9
}

define internal { i1, i64, i8* } @fromText() #0 {
entry:
  %0 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* bitcast ({ i64, [10 x i8] }* @.str.1 to i8*), 2
  ret { i1, i64, i8* } %0
}

define internal { i1, i32, i32 } @fromEnum() #0 {
entry:
  %0 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 0, 2
  ret { i1, i32, i32 } %0
}

define internal { i1, i64, i8* } @fromDb() #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.DbError*
  call void @DbError.constructor(%struct.DbError* %1, i8* bitcast ({ i64, [7 x i8] }* @.str.2 to i8*))
  %2 = bitcast %struct.DbError* %1 to i8*
  %3 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %2, 2
  ret { i1, i64, i8* } %3
}

define noundef i32 @nish_main() #1 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.$Failure$en$AppCode.obj = alloca %struct.nish_result.i32.$Failure$en$AppCode, align 8
  %nish_result.i32.$DbError.obj = alloca %struct.nish_result.i32.$DbError, align 8
  %nish_result.i32.$Failure$en$AppCode.obj.1 = alloca %struct.nish_result.i32.$Failure$en$AppCode, align 8
  %nish_result.i32.en$IoCode.obj = alloca %struct.nish_result.i32.en$IoCode, align 8
  %nish_result.i32.$Failure$en$AppCode.obj.2 = alloca %struct.nish_result.i32.$Failure$en$AppCode, align 8
  %a.addr = alloca %struct.Error*, align 8
  %b.addr = alloca %struct.Error*, align 8
  %c.addr = alloca %struct.Error*, align 8
  %nish_result.i32.$DbError.obj.1 = alloca %struct.nish_result.i32.$DbError, align 8
  %nish_result.i32.$Failure$en$AppCode.obj.3 = alloca %struct.nish_result.i32.$Failure$en$AppCode, align 8
  %nish_result.i32.str.obj.1 = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.$Failure$en$AppCode.obj.4 = alloca %struct.nish_result.i32.$Failure$en$AppCode, align 8
  %nish_result.i32.en$IoCode.obj.1 = alloca %struct.nish_result.i32.en$IoCode, align 8
  %nish_result.i32.$Failure$en$AppCode.obj.5 = alloca %struct.nish_result.i32.$Failure$en$AppCode, align 8
  %d.addr = alloca %struct.Error*, align 8
  %e.addr = alloca %struct.Error*, align 8
  %f.addr = alloca %struct.Error*, align 8
  %linkedAll.addr = alloca i1, align 1
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call { i1, i64, i8* } @fromText()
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
  %18 = call { i1, i64, i8* } @relabel$i32$str({ i1, i64, i8* } %17)
  %19 = extractvalue { i1, i64, i8* } %18, 0
  %20 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 0
  store i1 %19, i1* %20, align 1
  %21 = extractvalue { i1, i64, i8* } %18, 1
  %22 = trunc i64 %21 to i32
  %23 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 1
  store i32 %22, i32* %23, align 4
  %24 = extractvalue { i1, i64, i8* } %18, 2
  %25 = bitcast i8* %24 to %struct.Failure$en$AppCode*
  %26 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 2
  store %struct.Failure$en$AppCode* %25, %struct.Failure$en$AppCode** %26, align 8
  %27 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 0
  %28 = load i1, i1* %27, align 1
  %29 = insertvalue { i1, i64, i8* } undef, i1 %28, 0
  %30 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 2
  %31 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %30, align 8
  %32 = bitcast %struct.Failure$en$AppCode* %31 to i8*
  %33 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 1
  %34 = load i32, i32* %33, align 4
  %35 = zext i32 %34 to i64
  %36 = insertvalue { i1, i64, i8* } %29, i64 %35, 1
  %37 = insertvalue { i1, i64, i8* } %36, i8* %32, 2
  %38 = call i64 @nish_arena_mark()
  %39 = call i8* @shown$en$AppCode({ i1, i64, i8* } %37)
  %40 = call i8* @nish_arena_keep(i64 %38, i8* %39)
  call void @nish_print(i8* %40)
  %41 = call { i1, i64, i8* } @fromDb()
  %42 = extractvalue { i1, i64, i8* } %41, 0
  %43 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 0
  store i1 %42, i1* %43, align 1
  %44 = extractvalue { i1, i64, i8* } %41, 1
  %45 = trunc i64 %44 to i32
  %46 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 1
  store i32 %45, i32* %46, align 4
  %47 = extractvalue { i1, i64, i8* } %41, 2
  %48 = bitcast i8* %47 to %struct.DbError*
  %49 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 2
  store %struct.DbError* %48, %struct.DbError** %49, align 8
  %50 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 0
  %51 = load i1, i1* %50, align 1
  %52 = insertvalue { i1, i64, i8* } undef, i1 %51, 0
  %53 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 2
  %54 = load %struct.DbError*, %struct.DbError** %53, align 8
  %55 = bitcast %struct.DbError* %54 to i8*
  %56 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 1
  %57 = load i32, i32* %56, align 4
  %58 = zext i32 %57 to i64
  %59 = insertvalue { i1, i64, i8* } %52, i64 %58, 1
  %60 = insertvalue { i1, i64, i8* } %59, i8* %55, 2
  %61 = call { i1, i64, i8* } @relabel$i32$$DbError({ i1, i64, i8* } %60)
  %62 = extractvalue { i1, i64, i8* } %61, 0
  %63 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.1, i32 0, i32 0
  store i1 %62, i1* %63, align 1
  %64 = extractvalue { i1, i64, i8* } %61, 1
  %65 = trunc i64 %64 to i32
  %66 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.1, i32 0, i32 1
  store i32 %65, i32* %66, align 4
  %67 = extractvalue { i1, i64, i8* } %61, 2
  %68 = bitcast i8* %67 to %struct.Failure$en$AppCode*
  %69 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.1, i32 0, i32 2
  store %struct.Failure$en$AppCode* %68, %struct.Failure$en$AppCode** %69, align 8
  %70 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.1, i32 0, i32 0
  %71 = load i1, i1* %70, align 1
  %72 = insertvalue { i1, i64, i8* } undef, i1 %71, 0
  %73 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.1, i32 0, i32 2
  %74 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %73, align 8
  %75 = bitcast %struct.Failure$en$AppCode* %74 to i8*
  %76 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.1, i32 0, i32 1
  %77 = load i32, i32* %76, align 4
  %78 = zext i32 %77 to i64
  %79 = insertvalue { i1, i64, i8* } %72, i64 %78, 1
  %80 = insertvalue { i1, i64, i8* } %79, i8* %75, 2
  %81 = call i64 @nish_arena_mark()
  %82 = call i8* @shown$en$AppCode({ i1, i64, i8* } %80)
  %83 = call i8* @nish_arena_keep(i64 %81, i8* %82)
  call void @nish_print(i8* %83)
  %84 = call { i1, i32, i32 } @fromEnum()
  %85 = extractvalue { i1, i32, i32 } %84, 0
  %86 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 0
  store i1 %85, i1* %86, align 1
  %87 = extractvalue { i1, i32, i32 } %84, 1
  %88 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 1
  store i32 %87, i32* %88, align 4
  %89 = extractvalue { i1, i32, i32 } %84, 2
  %90 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 2
  store i32 %89, i32* %90, align 4
  %91 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 0
  %92 = load i1, i1* %91, align 1
  %93 = insertvalue { i1, i32, i32 } undef, i1 %92, 0
  %94 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 2
  %95 = load i32, i32* %94, align 4
  %96 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 1
  %97 = load i32, i32* %96, align 4
  %98 = insertvalue { i1, i32, i32 } %93, i32 %97, 1
  %99 = insertvalue { i1, i32, i32 } %98, i32 %95, 2
  %100 = call { i1, i64, i8* } @relabel$i32$en$IoCode({ i1, i32, i32 } %99)
  %101 = extractvalue { i1, i64, i8* } %100, 0
  %102 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.2, i32 0, i32 0
  store i1 %101, i1* %102, align 1
  %103 = extractvalue { i1, i64, i8* } %100, 1
  %104 = trunc i64 %103 to i32
  %105 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.2, i32 0, i32 1
  store i32 %104, i32* %105, align 4
  %106 = extractvalue { i1, i64, i8* } %100, 2
  %107 = bitcast i8* %106 to %struct.Failure$en$AppCode*
  %108 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.2, i32 0, i32 2
  store %struct.Failure$en$AppCode* %107, %struct.Failure$en$AppCode** %108, align 8
  %109 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.2, i32 0, i32 0
  %110 = load i1, i1* %109, align 1
  %111 = insertvalue { i1, i64, i8* } undef, i1 %110, 0
  %112 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.2, i32 0, i32 2
  %113 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %112, align 8
  %114 = bitcast %struct.Failure$en$AppCode* %113 to i8*
  %115 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.2, i32 0, i32 1
  %116 = load i32, i32* %115, align 4
  %117 = zext i32 %116 to i64
  %118 = insertvalue { i1, i64, i8* } %111, i64 %117, 1
  %119 = insertvalue { i1, i64, i8* } %118, i8* %114, 2
  %120 = call i64 @nish_arena_mark()
  %121 = call i8* @shown$en$AppCode({ i1, i64, i8* } %119)
  %122 = call i8* @nish_arena_keep(i64 %120, i8* %121)
  call void @nish_print(i8* %122)
  %123 = call %struct.Error* @around$str(i8* bitcast ({ i64, [10 x i8] }* @.str.1 to i8*))
  store %struct.Error* %123, %struct.Error** %a.addr, align 8
  %124 = call i8* @nish_alloc_struct(i64 24)
  %125 = bitcast i8* %124 to %struct.DbError*
  call void @DbError.constructor(%struct.DbError* %125, i8* bitcast ({ i64, [7 x i8] }* @.str.2 to i8*))
  %126 = call %struct.Error* @around$$DbError(%struct.DbError* %125)
  store %struct.Error* %126, %struct.Error** %b.addr, align 8
  %127 = call %struct.Error* @around$en$IoCode(i32 0)
  store %struct.Error* %127, %struct.Error** %c.addr, align 8
  %128 = call { i1, i64, i8* } @fromDb()
  %129 = extractvalue { i1, i64, i8* } %128, 0
  %130 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj.1, i32 0, i32 0
  store i1 %129, i1* %130, align 1
  %131 = extractvalue { i1, i64, i8* } %128, 1
  %132 = trunc i64 %131 to i32
  %133 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj.1, i32 0, i32 1
  store i32 %132, i32* %133, align 4
  %134 = extractvalue { i1, i64, i8* } %128, 2
  %135 = bitcast i8* %134 to %struct.DbError*
  %136 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj.1, i32 0, i32 2
  store %struct.DbError* %135, %struct.DbError** %136, align 8
  %137 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj.1, i32 0, i32 0
  %138 = load i1, i1* %137, align 1
  %139 = insertvalue { i1, i64, i8* } undef, i1 %138, 0
  %140 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj.1, i32 0, i32 2
  %141 = load %struct.DbError*, %struct.DbError** %140, align 8
  %142 = bitcast %struct.DbError* %141 to i8*
  %143 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj.1, i32 0, i32 1
  %144 = load i32, i32* %143, align 4
  %145 = zext i32 %144 to i64
  %146 = insertvalue { i1, i64, i8* } %139, i64 %145, 1
  %147 = insertvalue { i1, i64, i8* } %146, i8* %142, 2
  %148 = call { i1, i64, i8* } @relabelToo$i32$$DbError({ i1, i64, i8* } %147)
  %149 = extractvalue { i1, i64, i8* } %148, 0
  %150 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.3, i32 0, i32 0
  store i1 %149, i1* %150, align 1
  %151 = extractvalue { i1, i64, i8* } %148, 1
  %152 = trunc i64 %151 to i32
  %153 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.3, i32 0, i32 1
  store i32 %152, i32* %153, align 4
  %154 = extractvalue { i1, i64, i8* } %148, 2
  %155 = bitcast i8* %154 to %struct.Failure$en$AppCode*
  %156 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.3, i32 0, i32 2
  store %struct.Failure$en$AppCode* %155, %struct.Failure$en$AppCode** %156, align 8
  %157 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.3, i32 0, i32 0
  %158 = load i1, i1* %157, align 1
  %159 = insertvalue { i1, i64, i8* } undef, i1 %158, 0
  %160 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.3, i32 0, i32 2
  %161 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %160, align 8
  %162 = bitcast %struct.Failure$en$AppCode* %161 to i8*
  %163 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.3, i32 0, i32 1
  %164 = load i32, i32* %163, align 4
  %165 = zext i32 %164 to i64
  %166 = insertvalue { i1, i64, i8* } %159, i64 %165, 1
  %167 = insertvalue { i1, i64, i8* } %166, i8* %162, 2
  %168 = call i64 @nish_arena_mark()
  %169 = call i8* @shown$en$AppCode({ i1, i64, i8* } %167)
  %170 = call i8* @nish_arena_keep(i64 %168, i8* %169)
  call void @nish_print(i8* %170)
  %171 = call { i1, i64, i8* } @fromText()
  %172 = extractvalue { i1, i64, i8* } %171, 0
  %173 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 %172, i1* %173, align 1
  %174 = extractvalue { i1, i64, i8* } %171, 1
  %175 = trunc i64 %174 to i32
  %176 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  store i32 %175, i32* %176, align 4
  %177 = extractvalue { i1, i64, i8* } %171, 2
  %178 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  store i8* %177, i8** %178, align 8
  %179 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  %180 = load i1, i1* %179, align 1
  %181 = insertvalue { i1, i64, i8* } undef, i1 %180, 0
  %182 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  %183 = load i8*, i8** %182, align 8
  %184 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  %185 = load i32, i32* %184, align 4
  %186 = zext i32 %185 to i64
  %187 = insertvalue { i1, i64, i8* } %181, i64 %186, 1
  %188 = insertvalue { i1, i64, i8* } %187, i8* %183, 2
  %189 = call { i1, i64, i8* } @relabelToo$i32$str({ i1, i64, i8* } %188)
  %190 = extractvalue { i1, i64, i8* } %189, 0
  %191 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.4, i32 0, i32 0
  store i1 %190, i1* %191, align 1
  %192 = extractvalue { i1, i64, i8* } %189, 1
  %193 = trunc i64 %192 to i32
  %194 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.4, i32 0, i32 1
  store i32 %193, i32* %194, align 4
  %195 = extractvalue { i1, i64, i8* } %189, 2
  %196 = bitcast i8* %195 to %struct.Failure$en$AppCode*
  %197 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.4, i32 0, i32 2
  store %struct.Failure$en$AppCode* %196, %struct.Failure$en$AppCode** %197, align 8
  %198 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.4, i32 0, i32 0
  %199 = load i1, i1* %198, align 1
  %200 = insertvalue { i1, i64, i8* } undef, i1 %199, 0
  %201 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.4, i32 0, i32 2
  %202 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %201, align 8
  %203 = bitcast %struct.Failure$en$AppCode* %202 to i8*
  %204 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.4, i32 0, i32 1
  %205 = load i32, i32* %204, align 4
  %206 = zext i32 %205 to i64
  %207 = insertvalue { i1, i64, i8* } %200, i64 %206, 1
  %208 = insertvalue { i1, i64, i8* } %207, i8* %203, 2
  %209 = call i64 @nish_arena_mark()
  %210 = call i8* @shown$en$AppCode({ i1, i64, i8* } %208)
  %211 = call i8* @nish_arena_keep(i64 %209, i8* %210)
  call void @nish_print(i8* %211)
  %212 = call { i1, i32, i32 } @fromEnum()
  %213 = extractvalue { i1, i32, i32 } %212, 0
  %214 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj.1, i32 0, i32 0
  store i1 %213, i1* %214, align 1
  %215 = extractvalue { i1, i32, i32 } %212, 1
  %216 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj.1, i32 0, i32 1
  store i32 %215, i32* %216, align 4
  %217 = extractvalue { i1, i32, i32 } %212, 2
  %218 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj.1, i32 0, i32 2
  store i32 %217, i32* %218, align 4
  %219 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj.1, i32 0, i32 0
  %220 = load i1, i1* %219, align 1
  %221 = insertvalue { i1, i32, i32 } undef, i1 %220, 0
  %222 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj.1, i32 0, i32 2
  %223 = load i32, i32* %222, align 4
  %224 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj.1, i32 0, i32 1
  %225 = load i32, i32* %224, align 4
  %226 = insertvalue { i1, i32, i32 } %221, i32 %225, 1
  %227 = insertvalue { i1, i32, i32 } %226, i32 %223, 2
  %228 = call { i1, i64, i8* } @relabelToo$i32$en$IoCode({ i1, i32, i32 } %227)
  %229 = extractvalue { i1, i64, i8* } %228, 0
  %230 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.5, i32 0, i32 0
  store i1 %229, i1* %230, align 1
  %231 = extractvalue { i1, i64, i8* } %228, 1
  %232 = trunc i64 %231 to i32
  %233 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.5, i32 0, i32 1
  store i32 %232, i32* %233, align 4
  %234 = extractvalue { i1, i64, i8* } %228, 2
  %235 = bitcast i8* %234 to %struct.Failure$en$AppCode*
  %236 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.5, i32 0, i32 2
  store %struct.Failure$en$AppCode* %235, %struct.Failure$en$AppCode** %236, align 8
  %237 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.5, i32 0, i32 0
  %238 = load i1, i1* %237, align 1
  %239 = insertvalue { i1, i64, i8* } undef, i1 %238, 0
  %240 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.5, i32 0, i32 2
  %241 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %240, align 8
  %242 = bitcast %struct.Failure$en$AppCode* %241 to i8*
  %243 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.5, i32 0, i32 1
  %244 = load i32, i32* %243, align 4
  %245 = zext i32 %244 to i64
  %246 = insertvalue { i1, i64, i8* } %239, i64 %245, 1
  %247 = insertvalue { i1, i64, i8* } %246, i8* %242, 2
  %248 = call i64 @nish_arena_mark()
  %249 = call i8* @shown$en$AppCode({ i1, i64, i8* } %247)
  %250 = call i8* @nish_arena_keep(i64 %248, i8* %249)
  call void @nish_print(i8* %250)
  %251 = call i8* @nish_alloc_struct(i64 24)
  %252 = bitcast i8* %251 to %struct.DbError*
  call void @DbError.constructor(%struct.DbError* %252, i8* bitcast ({ i64, [7 x i8] }* @.str.2 to i8*))
  %253 = call %struct.Error* @aroundToo$$DbError(%struct.DbError* %252)
  store %struct.Error* %253, %struct.Error** %d.addr, align 8
  %254 = call %struct.Error* @aroundToo$str(i8* bitcast ({ i64, [10 x i8] }* @.str.1 to i8*))
  store %struct.Error* %254, %struct.Error** %e.addr, align 8
  %255 = call %struct.Error* @aroundToo$en$IoCode(i32 0)
  store %struct.Error* %255, %struct.Error** %f.addr, align 8
  %256 = load %struct.Error*, %struct.Error** %a.addr, align 8
  %257 = getelementptr inbounds %struct.Error, %struct.Error* %256, i32 0, i32 2
  %258 = load %struct.Error*, %struct.Error** %257, align 8
  %259 = icmp ne %struct.Error* %258, null
  br i1 %259, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %260 = load %struct.Error*, %struct.Error** %b.addr, align 8
  %261 = getelementptr inbounds %struct.Error, %struct.Error* %260, i32 0, i32 2
  %262 = load %struct.Error*, %struct.Error** %261, align 8
  %263 = icmp ne %struct.Error* %262, null
  br label %land.end.4

land.end.4:
  %264 = phi i1 [ false, %entry ], [ %263, %land.rhs.4 ]
  br i1 %264, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %265 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %266 = getelementptr inbounds %struct.Error, %struct.Error* %265, i32 0, i32 2
  %267 = load %struct.Error*, %struct.Error** %266, align 8
  %268 = icmp ne %struct.Error* %267, null
  br label %land.end.3

land.end.3:
  %269 = phi i1 [ false, %land.end.4 ], [ %268, %land.rhs.3 ]
  br i1 %269, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %270 = load %struct.Error*, %struct.Error** %d.addr, align 8
  %271 = getelementptr inbounds %struct.Error, %struct.Error* %270, i32 0, i32 2
  %272 = load %struct.Error*, %struct.Error** %271, align 8
  %273 = icmp ne %struct.Error* %272, null
  br label %land.end.2

land.end.2:
  %274 = phi i1 [ false, %land.end.3 ], [ %273, %land.rhs.2 ]
  br i1 %274, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %275 = load %struct.Error*, %struct.Error** %e.addr, align 8
  %276 = getelementptr inbounds %struct.Error, %struct.Error* %275, i32 0, i32 2
  %277 = load %struct.Error*, %struct.Error** %276, align 8
  %278 = icmp ne %struct.Error* %277, null
  br label %land.end.1

land.end.1:
  %279 = phi i1 [ false, %land.end.2 ], [ %278, %land.rhs.1 ]
  br i1 %279, label %land.rhs, label %land.end

land.rhs:
  %280 = load %struct.Error*, %struct.Error** %f.addr, align 8
  %281 = getelementptr inbounds %struct.Error, %struct.Error* %280, i32 0, i32 2
  %282 = load %struct.Error*, %struct.Error** %281, align 8
  %283 = icmp ne %struct.Error* %282, null
  br label %land.end

land.end:
  %284 = phi i1 [ false, %land.end.1 ], [ %283, %land.rhs ]
  store i1 %284, i1* %linkedAll.addr, align 1
  %285 = load %struct.Error*, %struct.Error** %a.addr, align 8
  %286 = getelementptr inbounds %struct.Error, %struct.Error* %285, i32 0, i32 1
  %287 = load i8*, i8** %286, align 8
  %288 = call i8* @nish_str_concat(i8* %287, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %289 = load i1, i1* %linkedAll.addr, align 1
  %290 = select i1 %289, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %291 = call i8* @nish_str_concat(i8* %288, i8* %290)
  call void @nish_print(i8* %291)
  %292 = load i1, i1* %linkedAll.addr, align 1
  br i1 %292, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %293 = phi i32 [ 0, %cond.true ], [ 1, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %293
}

define internal { i1, i64, i8* } @relabel$i32$str({ i1, i64, i8* } %r) #0 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.$Failure$en$AppCode.obj = alloca %struct.nish_result.i32.$Failure$en$AppCode, align 8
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
  %9 = insertvalue { i1, i64, i8* } undef, i1 %8, 0
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  %11 = load i8*, i8** %10, align 8
  %12 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  %13 = load i32, i32* %12, align 4
  %14 = zext i32 %13 to i64
  %15 = insertvalue { i1, i64, i8* } %9, i64 %14, 1
  %16 = insertvalue { i1, i64, i8* } %15, i8* %11, 2
  %17 = call { i1, i64, i8* } @nish.resultContextText$i32$en$AppCode({ i1, i64, i8* } %16, i32 0, i8* bitcast ({ i64, [12 x i8] }* @.str.6 to i8*), i1 false, i8* bitcast ({ i64, [42 x i8] }* @.str.7 to i8*))
  %18 = extractvalue { i1, i64, i8* } %17, 0
  %19 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 0
  store i1 %18, i1* %19, align 1
  %20 = extractvalue { i1, i64, i8* } %17, 1
  %21 = trunc i64 %20 to i32
  %22 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 1
  store i32 %21, i32* %22, align 4
  %23 = extractvalue { i1, i64, i8* } %17, 2
  %24 = bitcast i8* %23 to %struct.Failure$en$AppCode*
  %25 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 2
  store %struct.Failure$en$AppCode* %24, %struct.Failure$en$AppCode** %25, align 8
  %26 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 0
  %27 = load i1, i1* %26, align 1
  %28 = insertvalue { i1, i64, i8* } undef, i1 %27, 0
  %29 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 2
  %30 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %29, align 8
  %31 = bitcast %struct.Failure$en$AppCode* %30 to i8*
  %32 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 1
  %33 = load i32, i32* %32, align 4
  %34 = zext i32 %33 to i64
  %35 = insertvalue { i1, i64, i8* } %28, i64 %34, 1
  %36 = insertvalue { i1, i64, i8* } %35, i8* %31, 2
  ret { i1, i64, i8* } %36
}

define internal noundef nonnull align 8 i8* @shown$en$AppCode({ i1, i64, i8* } %r) #1 {
entry:
  %nish_result.i32.$Failure$en$AppCode.obj = alloca %struct.nish_result.i32.$Failure$en$AppCode, align 8
  %c.addr = alloca %struct.Error*, align 8
  %0 = extractvalue { i1, i64, i8* } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i64, i8* } %r, 1
  %3 = trunc i64 %2 to i32
  %4 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 1
  store i32 %3, i32* %4, align 4
  %5 = extractvalue { i1, i64, i8* } %r, 2
  %6 = bitcast i8* %5 to %struct.Failure$en$AppCode*
  %7 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 2
  store %struct.Failure$en$AppCode* %6, %struct.Failure$en$AppCode** %7, align 8
  %8 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  br i1 %9, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*)

if.end:
  %10 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 2
  %11 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %10, align 8
  %12 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %11, i32 0, i32 2
  %13 = load %struct.Error*, %struct.Error** %12, align 8
  store %struct.Error* %13, %struct.Error** %c.addr, align 8
  %14 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 2
  %15 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %14, align 8
  %16 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %15, i32 0, i32 10
  %17 = load i32, i32* %16, align 4
  %18 = sext i32 %17 to i64
  %19 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.AppCode, i64 0, i64 %18
  %20 = load i8*, i8** %19, align 8
  %21 = call i8* @nish_str_concat(i8* %20, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %22 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 2
  %23 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %22, align 8
  %24 = bitcast %struct.Failure$en$AppCode* %23 to %struct.Error*
  %25 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %26 = call i64 @nish_arena_mark()
  %27 = call i8* @linked(%struct.Error* %24, %struct.Error* %25)
  %28 = call i8* @nish_arena_keep(i64 %26, i8* %27)
  %29 = call i8* @nish_str_concat(i8* %21, i8* %28)
  ret i8* %29
}

define internal { i1, i64, i8* } @relabel$i32$$DbError({ i1, i64, i8* } %r) #0 {
entry:
  %nish_result.i32.$DbError.obj = alloca %struct.nish_result.i32.$DbError, align 8
  %nish_result.i32.$Failure$en$AppCode.obj = alloca %struct.nish_result.i32.$Failure$en$AppCode, align 8
  %0 = extractvalue { i1, i64, i8* } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i64, i8* } %r, 1
  %3 = trunc i64 %2 to i32
  %4 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 1
  store i32 %3, i32* %4, align 4
  %5 = extractvalue { i1, i64, i8* } %r, 2
  %6 = bitcast i8* %5 to %struct.DbError*
  %7 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 2
  store %struct.DbError* %6, %struct.DbError** %7, align 8
  %8 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i64, i8* } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 2
  %12 = load %struct.DbError*, %struct.DbError** %11, align 8
  %13 = bitcast %struct.DbError* %12 to i8*
  %14 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 1
  %15 = load i32, i32* %14, align 4
  %16 = zext i32 %15 to i64
  %17 = insertvalue { i1, i64, i8* } %10, i64 %16, 1
  %18 = insertvalue { i1, i64, i8* } %17, i8* %13, 2
  %19 = call { i1, i64, i8* } @nish.resultContext$i32$$DbError$en$AppCode({ i1, i64, i8* } %18, i32 0, i8* bitcast ({ i64, [12 x i8] }* @.str.6 to i8*), i1 false, i8* bitcast ({ i64, [42 x i8] }* @.str.7 to i8*))
  %20 = extractvalue { i1, i64, i8* } %19, 0
  %21 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 0
  store i1 %20, i1* %21, align 1
  %22 = extractvalue { i1, i64, i8* } %19, 1
  %23 = trunc i64 %22 to i32
  %24 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 1
  store i32 %23, i32* %24, align 4
  %25 = extractvalue { i1, i64, i8* } %19, 2
  %26 = bitcast i8* %25 to %struct.Failure$en$AppCode*
  %27 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 2
  store %struct.Failure$en$AppCode* %26, %struct.Failure$en$AppCode** %27, align 8
  %28 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 0
  %29 = load i1, i1* %28, align 1
  %30 = insertvalue { i1, i64, i8* } undef, i1 %29, 0
  %31 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 2
  %32 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %31, align 8
  %33 = bitcast %struct.Failure$en$AppCode* %32 to i8*
  %34 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 1
  %35 = load i32, i32* %34, align 4
  %36 = zext i32 %35 to i64
  %37 = insertvalue { i1, i64, i8* } %30, i64 %36, 1
  %38 = insertvalue { i1, i64, i8* } %37, i8* %33, 2
  ret { i1, i64, i8* } %38
}

define internal { i1, i64, i8* } @relabel$i32$en$IoCode({ i1, i32, i32 } %r) #0 {
entry:
  %nish_result.i32.en$IoCode.obj = alloca %struct.nish_result.i32.en$IoCode, align 8
  %nish_result.i32.$Failure$en$AppCode.obj = alloca %struct.nish_result.i32.$Failure$en$AppCode, align 8
  %0 = extractvalue { i1, i32, i32 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i32, i32 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 1
  store i32 %2, i32* %3, align 4
  %4 = extractvalue { i1, i32, i32 } %r, 2
  %5 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 2
  store i32 %4, i32* %5, align 4
  %6 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 0
  %7 = load i1, i1* %6, align 1
  %8 = insertvalue { i1, i32, i32 } undef, i1 %7, 0
  %9 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 2
  %10 = load i32, i32* %9, align 4
  %11 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 1
  %12 = load i32, i32* %11, align 4
  %13 = insertvalue { i1, i32, i32 } %8, i32 %12, 1
  %14 = insertvalue { i1, i32, i32 } %13, i32 %10, 2
  %15 = call { i1, i64, i8* } @nish.resultContextEnum$i32$en$IoCode$en$AppCode({ i1, i32, i32 } %14, i32 0, i8* bitcast ({ i64, [12 x i8] }* @.str.6 to i8*), i1 false, i8* bitcast ({ i64, [42 x i8] }* @.str.7 to i8*))
  %16 = extractvalue { i1, i64, i8* } %15, 0
  %17 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 0
  store i1 %16, i1* %17, align 1
  %18 = extractvalue { i1, i64, i8* } %15, 1
  %19 = trunc i64 %18 to i32
  %20 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 1
  store i32 %19, i32* %20, align 4
  %21 = extractvalue { i1, i64, i8* } %15, 2
  %22 = bitcast i8* %21 to %struct.Failure$en$AppCode*
  %23 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 2
  store %struct.Failure$en$AppCode* %22, %struct.Failure$en$AppCode** %23, align 8
  %24 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 0
  %25 = load i1, i1* %24, align 1
  %26 = insertvalue { i1, i64, i8* } undef, i1 %25, 0
  %27 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 2
  %28 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %27, align 8
  %29 = bitcast %struct.Failure$en$AppCode* %28 to i8*
  %30 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 1
  %31 = load i32, i32* %30, align 4
  %32 = zext i32 %31 to i64
  %33 = insertvalue { i1, i64, i8* } %26, i64 %32, 1
  %34 = insertvalue { i1, i64, i8* } %33, i8* %29, 2
  ret { i1, i64, i8* } %34
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Error* @around$str(i8* noundef nonnull noalias readonly align 8 %why) #0 {
entry:
  %0 = call %struct.Error* @nish.newErrorText$str(i8* bitcast ({ i64, [12 x i8] }* @.str.10 to i8*), i8* %why)
  ret %struct.Error* %0
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Error* @around$$DbError(%struct.DbError* noundef nonnull align 8 dereferenceable(24) %why) #0 {
entry:
  %0 = bitcast %struct.DbError* %why to %struct.Error*
  %1 = call %struct.Error* @nish.newError(i8* bitcast ({ i64, [12 x i8] }* @.str.10 to i8*), %struct.Error* %0)
  ret %struct.Error* %1
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Error* @around$en$IoCode(i32 noundef %why) #0 {
entry:
  %0 = call %struct.Error* @nish.newErrorEnum$en$IoCode(i8* bitcast ({ i64, [12 x i8] }* @.str.10 to i8*), i32 %why)
  ret %struct.Error* %0
}

define internal { i1, i64, i8* } @relabelToo$i32$$DbError({ i1, i64, i8* } %r) #0 {
entry:
  %nish_result.i32.$DbError.obj = alloca %struct.nish_result.i32.$DbError, align 8
  %nish_result.i32.$Failure$en$AppCode.obj = alloca %struct.nish_result.i32.$Failure$en$AppCode, align 8
  %0 = extractvalue { i1, i64, i8* } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i64, i8* } %r, 1
  %3 = trunc i64 %2 to i32
  %4 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 1
  store i32 %3, i32* %4, align 4
  %5 = extractvalue { i1, i64, i8* } %r, 2
  %6 = bitcast i8* %5 to %struct.DbError*
  %7 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 2
  store %struct.DbError* %6, %struct.DbError** %7, align 8
  %8 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i64, i8* } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 2
  %12 = load %struct.DbError*, %struct.DbError** %11, align 8
  %13 = bitcast %struct.DbError* %12 to i8*
  %14 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 1
  %15 = load i32, i32* %14, align 4
  %16 = zext i32 %15 to i64
  %17 = insertvalue { i1, i64, i8* } %10, i64 %16, 1
  %18 = insertvalue { i1, i64, i8* } %17, i8* %13, 2
  %19 = call { i1, i64, i8* } @nish.resultContext$i32$$DbError$en$AppCode({ i1, i64, i8* } %18, i32 0, i8* bitcast ({ i64, [12 x i8] }* @.str.6 to i8*), i1 false, i8* bitcast ({ i64, [42 x i8] }* @.str.11 to i8*))
  %20 = extractvalue { i1, i64, i8* } %19, 0
  %21 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 0
  store i1 %20, i1* %21, align 1
  %22 = extractvalue { i1, i64, i8* } %19, 1
  %23 = trunc i64 %22 to i32
  %24 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 1
  store i32 %23, i32* %24, align 4
  %25 = extractvalue { i1, i64, i8* } %19, 2
  %26 = bitcast i8* %25 to %struct.Failure$en$AppCode*
  %27 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 2
  store %struct.Failure$en$AppCode* %26, %struct.Failure$en$AppCode** %27, align 8
  %28 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 0
  %29 = load i1, i1* %28, align 1
  %30 = insertvalue { i1, i64, i8* } undef, i1 %29, 0
  %31 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 2
  %32 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %31, align 8
  %33 = bitcast %struct.Failure$en$AppCode* %32 to i8*
  %34 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 1
  %35 = load i32, i32* %34, align 4
  %36 = zext i32 %35 to i64
  %37 = insertvalue { i1, i64, i8* } %30, i64 %36, 1
  %38 = insertvalue { i1, i64, i8* } %37, i8* %33, 2
  ret { i1, i64, i8* } %38
}

define internal { i1, i64, i8* } @relabelToo$i32$str({ i1, i64, i8* } %r) #0 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.$Failure$en$AppCode.obj = alloca %struct.nish_result.i32.$Failure$en$AppCode, align 8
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
  %9 = insertvalue { i1, i64, i8* } undef, i1 %8, 0
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  %11 = load i8*, i8** %10, align 8
  %12 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  %13 = load i32, i32* %12, align 4
  %14 = zext i32 %13 to i64
  %15 = insertvalue { i1, i64, i8* } %9, i64 %14, 1
  %16 = insertvalue { i1, i64, i8* } %15, i8* %11, 2
  %17 = call { i1, i64, i8* } @nish.resultContextText$i32$en$AppCode({ i1, i64, i8* } %16, i32 0, i8* bitcast ({ i64, [12 x i8] }* @.str.6 to i8*), i1 false, i8* bitcast ({ i64, [42 x i8] }* @.str.11 to i8*))
  %18 = extractvalue { i1, i64, i8* } %17, 0
  %19 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 0
  store i1 %18, i1* %19, align 1
  %20 = extractvalue { i1, i64, i8* } %17, 1
  %21 = trunc i64 %20 to i32
  %22 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 1
  store i32 %21, i32* %22, align 4
  %23 = extractvalue { i1, i64, i8* } %17, 2
  %24 = bitcast i8* %23 to %struct.Failure$en$AppCode*
  %25 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 2
  store %struct.Failure$en$AppCode* %24, %struct.Failure$en$AppCode** %25, align 8
  %26 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 0
  %27 = load i1, i1* %26, align 1
  %28 = insertvalue { i1, i64, i8* } undef, i1 %27, 0
  %29 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 2
  %30 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %29, align 8
  %31 = bitcast %struct.Failure$en$AppCode* %30 to i8*
  %32 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 1
  %33 = load i32, i32* %32, align 4
  %34 = zext i32 %33 to i64
  %35 = insertvalue { i1, i64, i8* } %28, i64 %34, 1
  %36 = insertvalue { i1, i64, i8* } %35, i8* %31, 2
  ret { i1, i64, i8* } %36
}

define internal { i1, i64, i8* } @relabelToo$i32$en$IoCode({ i1, i32, i32 } %r) #0 {
entry:
  %nish_result.i32.en$IoCode.obj = alloca %struct.nish_result.i32.en$IoCode, align 8
  %nish_result.i32.$Failure$en$AppCode.obj = alloca %struct.nish_result.i32.$Failure$en$AppCode, align 8
  %0 = extractvalue { i1, i32, i32 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i32, i32 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 1
  store i32 %2, i32* %3, align 4
  %4 = extractvalue { i1, i32, i32 } %r, 2
  %5 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 2
  store i32 %4, i32* %5, align 4
  %6 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 0
  %7 = load i1, i1* %6, align 1
  %8 = insertvalue { i1, i32, i32 } undef, i1 %7, 0
  %9 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 2
  %10 = load i32, i32* %9, align 4
  %11 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 1
  %12 = load i32, i32* %11, align 4
  %13 = insertvalue { i1, i32, i32 } %8, i32 %12, 1
  %14 = insertvalue { i1, i32, i32 } %13, i32 %10, 2
  %15 = call { i1, i64, i8* } @nish.resultContextEnum$i32$en$IoCode$en$AppCode({ i1, i32, i32 } %14, i32 0, i8* bitcast ({ i64, [12 x i8] }* @.str.6 to i8*), i1 false, i8* bitcast ({ i64, [42 x i8] }* @.str.11 to i8*))
  %16 = extractvalue { i1, i64, i8* } %15, 0
  %17 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 0
  store i1 %16, i1* %17, align 1
  %18 = extractvalue { i1, i64, i8* } %15, 1
  %19 = trunc i64 %18 to i32
  %20 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 1
  store i32 %19, i32* %20, align 4
  %21 = extractvalue { i1, i64, i8* } %15, 2
  %22 = bitcast i8* %21 to %struct.Failure$en$AppCode*
  %23 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 2
  store %struct.Failure$en$AppCode* %22, %struct.Failure$en$AppCode** %23, align 8
  %24 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 0
  %25 = load i1, i1* %24, align 1
  %26 = insertvalue { i1, i64, i8* } undef, i1 %25, 0
  %27 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 2
  %28 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %27, align 8
  %29 = bitcast %struct.Failure$en$AppCode* %28 to i8*
  %30 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 1
  %31 = load i32, i32* %30, align 4
  %32 = zext i32 %31 to i64
  %33 = insertvalue { i1, i64, i8* } %26, i64 %32, 1
  %34 = insertvalue { i1, i64, i8* } %33, i8* %29, 2
  ret { i1, i64, i8* } %34
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Error* @aroundToo$$DbError(%struct.DbError* noundef nonnull align 8 dereferenceable(24) %why) #0 {
entry:
  %0 = bitcast %struct.DbError* %why to %struct.Error*
  %1 = call %struct.Error* @nish.newError(i8* bitcast ({ i64, [12 x i8] }* @.str.10 to i8*), %struct.Error* %0)
  ret %struct.Error* %1
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Error* @aroundToo$str(i8* noundef nonnull noalias readonly align 8 %why) #0 {
entry:
  %0 = call %struct.Error* @nish.newErrorText$str(i8* bitcast ({ i64, [12 x i8] }* @.str.10 to i8*), i8* %why)
  ret %struct.Error* %0
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Error* @aroundToo$en$IoCode(i32 noundef %why) #0 {
entry:
  %0 = call %struct.Error* @nish.newErrorEnum$en$IoCode(i8* bitcast ({ i64, [12 x i8] }* @.str.10 to i8*), i32 %why)
  ret %struct.Error* %0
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

define internal noundef nonnull align 8 dereferenceable(24) %struct.Error* @nish.newError(i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.PlainError*
  call void @nish.PlainError.constructor(%struct.PlainError* %1, i8* %message, %struct.Error* %cause)
  %2 = bitcast %struct.PlainError* %1 to %struct.Error*
  ret %struct.Error* %2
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

define internal { i1, i64, i8* } @nish.resultContext$i32$$DbError$en$AppCode({ i1, i64, i8* } %r, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %nish_result.i32.$DbError.obj = alloca %struct.nish_result.i32.$DbError, align 8
  %0 = extractvalue { i1, i64, i8* } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i64, i8* } %r, 1
  %3 = trunc i64 %2 to i32
  %4 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 1
  store i32 %3, i32* %4, align 4
  %5 = extractvalue { i1, i64, i8* } %r, 2
  %6 = bitcast i8* %5 to %struct.DbError*
  %7 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 2
  store %struct.DbError* %6, %struct.DbError** %7, align 8
  %8 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  br i1 %9, label %if.then, label %if.end

if.then:
  %10 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 1
  %11 = load i32, i32* %10, align 4
  %12 = zext i32 %11 to i64
  %13 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %12, 1
  ret { i1, i64, i8* } %13

if.end:
  %14 = call i8* @nish_alloc_struct(i64 72)
  %15 = bitcast i8* %14 to %struct.Failure$en$AppCode*
  %16 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %nish_result.i32.$DbError.obj, i32 0, i32 2
  %17 = load %struct.DbError*, %struct.DbError** %16, align 8
  %18 = bitcast %struct.DbError* %17 to %struct.Error*
  %19 = call i8* @nish_alloc_struct(i64 24)
  %20 = bitcast i8* %19 to %struct.nish_array*
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 0
  store i64 0, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 1
  store i64 0, i64* %22, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 2
  store i8* null, i8** %23, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  call void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* %15, i32 %code, i8* %message, %struct.Error* %18, i1 %shown, i8* %location, %struct.nish_array* %20, i1 false, double 0x0000000000000000)
  %24 = bitcast %struct.Failure$en$AppCode* %15 to i8*
  %25 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %24, 2
  ret { i1, i64, i8* } %25
}

define internal { i1, i64, i8* } @nish.resultContextEnum$i32$en$IoCode$en$AppCode({ i1, i32, i32 } %r, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %nish_result.i32.en$IoCode.obj = alloca %struct.nish_result.i32.en$IoCode, align 8
  %0 = extractvalue { i1, i32, i32 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i32, i32 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 1
  store i32 %2, i32* %3, align 4
  %4 = extractvalue { i1, i32, i32 } %r, 2
  %5 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 2
  store i32 %4, i32* %5, align 4
  %6 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 0
  %7 = load i1, i1* %6, align 1
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 1
  %9 = load i32, i32* %8, align 4
  %10 = zext i32 %9 to i64
  %11 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %10, 1
  ret { i1, i64, i8* } %11

if.end:
  %12 = call i8* @nish_alloc_struct(i64 72)
  %13 = bitcast i8* %12 to %struct.Failure$en$AppCode*
  %14 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 2
  %15 = load i32, i32* %14, align 4
  %16 = sext i32 %15 to i64
  %17 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.IoCode, i64 0, i64 %16
  %18 = load i8*, i8** %17, align 8
  %19 = call %struct.Error* @nish.textError(i8* %18)
  %20 = call i8* @nish_alloc_struct(i64 24)
  %21 = bitcast i8* %20 to %struct.nish_array*
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  store i64 0, i64* %22, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 1
  store i64 0, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  store i8* null, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  call void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* %13, i32 %code, i8* %message, %struct.Error* %19, i1 %shown, i8* %location, %struct.nish_array* %21, i1 false, double 0x0000000000000000)
  %25 = bitcast %struct.Failure$en$AppCode* %13 to i8*
  %26 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %25, 2
  ret { i1, i64, i8* } %26
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Error* @nish.newErrorText$str(i8* noundef nonnull noalias readonly align 8 %message, i8* noundef nonnull noalias readonly align 8 %cause) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.PlainError*
  %2 = call %struct.Error* @nish.textError(i8* %cause)
  call void @nish.PlainError.constructor(%struct.PlainError* %1, i8* %message, %struct.Error* %2)
  %3 = bitcast %struct.PlainError* %1 to %struct.Error*
  ret %struct.Error* %3
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Error* @nish.newErrorEnum$en$IoCode(i8* noundef nonnull noalias readonly align 8 %message, i32 noundef %cause) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.PlainError*
  %2 = sext i32 %cause to i64
  %3 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.IoCode, i64 0, i64 %2
  %4 = load i8*, i8** %3, align 8
  %5 = call %struct.Error* @nish.textError(i8* %4)
  call void @nish.PlainError.constructor(%struct.PlainError* %1, i8* %message, %struct.Error* %5)
  %6 = bitcast %struct.PlainError* %1 to %struct.Error*
  ret %struct.Error* %6
}

define internal noundef nonnull align 8 i8* @nish.failureCodeText$en$AppCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.13 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$en$AppCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.13 to i8*)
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
