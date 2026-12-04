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

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.str* @fromText() #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.nish_result.i32.str*
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %1, i32 0, i32 0
  store i1 false, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %1, i32 0, i32 2
  store i8* bitcast ({ i64, [10 x i8] }* @.str.1 to i8*), i8** %3, align 8
  ret %struct.nish_result.i32.str* %1
}

define internal { i1, i32, i32 } @fromEnum() #0 {
entry:
  %0 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 0, 2
  ret { i1, i32, i32 } %0
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.$DbError* @fromDb() #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.DbError*
  call void @DbError.constructor(%struct.DbError* %1, i8* bitcast ({ i64, [7 x i8] }* @.str.2 to i8*))
  %2 = call i8* @nish_alloc_struct(i64 16)
  %3 = bitcast i8* %2 to %struct.nish_result.i32.$DbError*
  %4 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %3, i32 0, i32 0
  store i1 false, i1* %4, align 1
  %5 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %3, i32 0, i32 2
  store %struct.DbError* %1, %struct.DbError** %5, align 8
  ret %struct.nish_result.i32.$DbError* %3
}

define noundef i32 @nish_main() #1 {
entry:
  %nish_result.i32.en$IoCode.obj = alloca %struct.nish_result.i32.en$IoCode, align 8
  %a.addr = alloca %struct.Error*, align 8
  %b.addr = alloca %struct.Error*, align 8
  %c.addr = alloca %struct.Error*, align 8
  %nish_result.i32.en$IoCode.obj.1 = alloca %struct.nish_result.i32.en$IoCode, align 8
  %d.addr = alloca %struct.Error*, align 8
  %e.addr = alloca %struct.Error*, align 8
  %f.addr = alloca %struct.Error*, align 8
  %linkedAll.addr = alloca i1, align 1
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_result.i32.str* @fromText()
  %1 = call %struct.nish_result.i32.$Failure$en$AppCode* @relabel$i32$str(%struct.nish_result.i32.str* %0)
  %2 = call i64 @nish_arena_mark()
  %3 = call i8* @shown$en$AppCode(%struct.nish_result.i32.$Failure$en$AppCode* %1)
  %4 = call i8* @nish_arena_keep(i64 %2, i8* %3)
  call void @nish_print(i8* %4)
  %5 = call %struct.nish_result.i32.$DbError* @fromDb()
  %6 = call %struct.nish_result.i32.$Failure$en$AppCode* @relabel$i32$$DbError(%struct.nish_result.i32.$DbError* %5)
  %7 = call i64 @nish_arena_mark()
  %8 = call i8* @shown$en$AppCode(%struct.nish_result.i32.$Failure$en$AppCode* %6)
  %9 = call i8* @nish_arena_keep(i64 %7, i8* %8)
  call void @nish_print(i8* %9)
  %10 = call { i1, i32, i32 } @fromEnum()
  %11 = extractvalue { i1, i32, i32 } %10, 0
  %12 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 0
  store i1 %11, i1* %12, align 1
  %13 = extractvalue { i1, i32, i32 } %10, 1
  %14 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 1
  store i32 %13, i32* %14, align 4
  %15 = extractvalue { i1, i32, i32 } %10, 2
  %16 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 2
  store i32 %15, i32* %16, align 4
  %17 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 0
  %18 = load i1, i1* %17, align 1
  %19 = insertvalue { i1, i32, i32 } undef, i1 %18, 0
  %20 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 2
  %21 = load i32, i32* %20, align 4
  %22 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 1
  %23 = load i32, i32* %22, align 4
  %24 = insertvalue { i1, i32, i32 } %19, i32 %23, 1
  %25 = insertvalue { i1, i32, i32 } %24, i32 %21, 2
  %26 = call %struct.nish_result.i32.$Failure$en$AppCode* @relabel$i32$en$IoCode({ i1, i32, i32 } %25)
  %27 = call i64 @nish_arena_mark()
  %28 = call i8* @shown$en$AppCode(%struct.nish_result.i32.$Failure$en$AppCode* %26)
  %29 = call i8* @nish_arena_keep(i64 %27, i8* %28)
  call void @nish_print(i8* %29)
  %30 = call %struct.Error* @around$str(i8* bitcast ({ i64, [10 x i8] }* @.str.1 to i8*))
  store %struct.Error* %30, %struct.Error** %a.addr, align 8
  %31 = call i8* @nish_alloc_struct(i64 24)
  %32 = bitcast i8* %31 to %struct.DbError*
  call void @DbError.constructor(%struct.DbError* %32, i8* bitcast ({ i64, [7 x i8] }* @.str.2 to i8*))
  %33 = call %struct.Error* @around$$DbError(%struct.DbError* %32)
  store %struct.Error* %33, %struct.Error** %b.addr, align 8
  %34 = call %struct.Error* @around$en$IoCode(i32 0)
  store %struct.Error* %34, %struct.Error** %c.addr, align 8
  %35 = call %struct.nish_result.i32.$DbError* @fromDb()
  %36 = call %struct.nish_result.i32.$Failure$en$AppCode* @relabelToo$i32$$DbError(%struct.nish_result.i32.$DbError* %35)
  %37 = call i64 @nish_arena_mark()
  %38 = call i8* @shown$en$AppCode(%struct.nish_result.i32.$Failure$en$AppCode* %36)
  %39 = call i8* @nish_arena_keep(i64 %37, i8* %38)
  call void @nish_print(i8* %39)
  %40 = call %struct.nish_result.i32.str* @fromText()
  %41 = call %struct.nish_result.i32.$Failure$en$AppCode* @relabelToo$i32$str(%struct.nish_result.i32.str* %40)
  %42 = call i64 @nish_arena_mark()
  %43 = call i8* @shown$en$AppCode(%struct.nish_result.i32.$Failure$en$AppCode* %41)
  %44 = call i8* @nish_arena_keep(i64 %42, i8* %43)
  call void @nish_print(i8* %44)
  %45 = call { i1, i32, i32 } @fromEnum()
  %46 = extractvalue { i1, i32, i32 } %45, 0
  %47 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj.1, i32 0, i32 0
  store i1 %46, i1* %47, align 1
  %48 = extractvalue { i1, i32, i32 } %45, 1
  %49 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj.1, i32 0, i32 1
  store i32 %48, i32* %49, align 4
  %50 = extractvalue { i1, i32, i32 } %45, 2
  %51 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj.1, i32 0, i32 2
  store i32 %50, i32* %51, align 4
  %52 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj.1, i32 0, i32 0
  %53 = load i1, i1* %52, align 1
  %54 = insertvalue { i1, i32, i32 } undef, i1 %53, 0
  %55 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj.1, i32 0, i32 2
  %56 = load i32, i32* %55, align 4
  %57 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj.1, i32 0, i32 1
  %58 = load i32, i32* %57, align 4
  %59 = insertvalue { i1, i32, i32 } %54, i32 %58, 1
  %60 = insertvalue { i1, i32, i32 } %59, i32 %56, 2
  %61 = call %struct.nish_result.i32.$Failure$en$AppCode* @relabelToo$i32$en$IoCode({ i1, i32, i32 } %60)
  %62 = call i64 @nish_arena_mark()
  %63 = call i8* @shown$en$AppCode(%struct.nish_result.i32.$Failure$en$AppCode* %61)
  %64 = call i8* @nish_arena_keep(i64 %62, i8* %63)
  call void @nish_print(i8* %64)
  %65 = call i8* @nish_alloc_struct(i64 24)
  %66 = bitcast i8* %65 to %struct.DbError*
  call void @DbError.constructor(%struct.DbError* %66, i8* bitcast ({ i64, [7 x i8] }* @.str.2 to i8*))
  %67 = call %struct.Error* @aroundToo$$DbError(%struct.DbError* %66)
  store %struct.Error* %67, %struct.Error** %d.addr, align 8
  %68 = call %struct.Error* @aroundToo$str(i8* bitcast ({ i64, [10 x i8] }* @.str.1 to i8*))
  store %struct.Error* %68, %struct.Error** %e.addr, align 8
  %69 = call %struct.Error* @aroundToo$en$IoCode(i32 0)
  store %struct.Error* %69, %struct.Error** %f.addr, align 8
  %70 = load %struct.Error*, %struct.Error** %a.addr, align 8
  %71 = getelementptr inbounds %struct.Error, %struct.Error* %70, i32 0, i32 2
  %72 = load %struct.Error*, %struct.Error** %71, align 8
  %73 = icmp ne %struct.Error* %72, null
  br i1 %73, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %74 = load %struct.Error*, %struct.Error** %b.addr, align 8
  %75 = getelementptr inbounds %struct.Error, %struct.Error* %74, i32 0, i32 2
  %76 = load %struct.Error*, %struct.Error** %75, align 8
  %77 = icmp ne %struct.Error* %76, null
  br label %land.end.4

land.end.4:
  %78 = phi i1 [ false, %entry ], [ %77, %land.rhs.4 ]
  br i1 %78, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %79 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %80 = getelementptr inbounds %struct.Error, %struct.Error* %79, i32 0, i32 2
  %81 = load %struct.Error*, %struct.Error** %80, align 8
  %82 = icmp ne %struct.Error* %81, null
  br label %land.end.3

land.end.3:
  %83 = phi i1 [ false, %land.end.4 ], [ %82, %land.rhs.3 ]
  br i1 %83, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %84 = load %struct.Error*, %struct.Error** %d.addr, align 8
  %85 = getelementptr inbounds %struct.Error, %struct.Error* %84, i32 0, i32 2
  %86 = load %struct.Error*, %struct.Error** %85, align 8
  %87 = icmp ne %struct.Error* %86, null
  br label %land.end.2

land.end.2:
  %88 = phi i1 [ false, %land.end.3 ], [ %87, %land.rhs.2 ]
  br i1 %88, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %89 = load %struct.Error*, %struct.Error** %e.addr, align 8
  %90 = getelementptr inbounds %struct.Error, %struct.Error* %89, i32 0, i32 2
  %91 = load %struct.Error*, %struct.Error** %90, align 8
  %92 = icmp ne %struct.Error* %91, null
  br label %land.end.1

land.end.1:
  %93 = phi i1 [ false, %land.end.2 ], [ %92, %land.rhs.1 ]
  br i1 %93, label %land.rhs, label %land.end

land.rhs:
  %94 = load %struct.Error*, %struct.Error** %f.addr, align 8
  %95 = getelementptr inbounds %struct.Error, %struct.Error* %94, i32 0, i32 2
  %96 = load %struct.Error*, %struct.Error** %95, align 8
  %97 = icmp ne %struct.Error* %96, null
  br label %land.end

land.end:
  %98 = phi i1 [ false, %land.end.1 ], [ %97, %land.rhs ]
  store i1 %98, i1* %linkedAll.addr, align 1
  %99 = load %struct.Error*, %struct.Error** %a.addr, align 8
  %100 = getelementptr inbounds %struct.Error, %struct.Error* %99, i32 0, i32 1
  %101 = load i8*, i8** %100, align 8
  %102 = call i8* @nish_str_concat(i8* %101, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %103 = load i1, i1* %linkedAll.addr, align 1
  %104 = select i1 %103, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %105 = call i8* @nish_str_concat(i8* %102, i8* %104)
  call void @nish_print(i8* %105)
  %106 = load i1, i1* %linkedAll.addr, align 1
  br i1 %106, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %107 = phi i32 [ 0, %cond.true ], [ 1, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %107
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.$Failure$en$AppCode* @relabel$i32$str(%struct.nish_result.i32.str* noundef nonnull align 8 dereferenceable(16) readonly nocapture %r) #0 {
entry:
  %0 = call %struct.nish_result.i32.$Failure$en$AppCode* @nish.resultContextText$i32$en$AppCode(%struct.nish_result.i32.str* %r, i32 0, i8* bitcast ({ i64, [12 x i8] }* @.str.6 to i8*), i1 false, i8* bitcast ({ i64, [42 x i8] }* @.str.7 to i8*))
  ret %struct.nish_result.i32.$Failure$en$AppCode* %0
}

define internal noundef nonnull align 8 i8* @shown$en$AppCode(%struct.nish_result.i32.$Failure$en$AppCode* noundef nonnull align 8 dereferenceable(16) readonly nocapture %r) #1 {
entry:
  %c.addr = alloca %struct.Error*, align 8
  %0 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  br i1 %1, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*)

if.end:
  %2 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %r, i32 0, i32 2
  %3 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %2, align 8
  %4 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %3, i32 0, i32 2
  %5 = load %struct.Error*, %struct.Error** %4, align 8
  store %struct.Error* %5, %struct.Error** %c.addr, align 8
  %6 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %r, i32 0, i32 2
  %7 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %6, align 8
  %8 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %7, i32 0, i32 10
  %9 = load i32, i32* %8, align 4
  %10 = sext i32 %9 to i64
  %11 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.AppCode, i64 0, i64 %10
  %12 = load i8*, i8** %11, align 8
  %13 = call i8* @nish_str_concat(i8* %12, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %14 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %r, i32 0, i32 2
  %15 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %14, align 8
  %16 = bitcast %struct.Failure$en$AppCode* %15 to %struct.Error*
  %17 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %18 = call i64 @nish_arena_mark()
  %19 = call i8* @linked(%struct.Error* %16, %struct.Error* %17)
  %20 = call i8* @nish_arena_keep(i64 %18, i8* %19)
  %21 = call i8* @nish_str_concat(i8* %13, i8* %20)
  ret i8* %21
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.$Failure$en$AppCode* @relabel$i32$$DbError(%struct.nish_result.i32.$DbError* noundef nonnull align 8 dereferenceable(16) readonly nocapture %r) #0 {
entry:
  %0 = call %struct.nish_result.i32.$Failure$en$AppCode* @nish.resultContext$i32$$DbError$en$AppCode(%struct.nish_result.i32.$DbError* %r, i32 0, i8* bitcast ({ i64, [12 x i8] }* @.str.6 to i8*), i1 false, i8* bitcast ({ i64, [42 x i8] }* @.str.7 to i8*))
  ret %struct.nish_result.i32.$Failure$en$AppCode* %0
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.$Failure$en$AppCode* @relabel$i32$en$IoCode({ i1, i32, i32 } %r) #0 {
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
  %8 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 2
  %9 = load i32, i32* %8, align 4
  %10 = zext i32 %9 to i64
  %11 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 1
  %12 = load i32, i32* %11, align 4
  %13 = zext i32 %12 to i64
  %14 = select i1 %7, i64 %13, i64 %10
  %15 = shl i64 %14, 32
  %16 = zext i1 %7 to i64
  %17 = or i64 %15, %16
  %18 = call %struct.nish_result.i32.$Failure$en$AppCode* @nish.resultContextEnum$i32$en$IoCode$en$AppCode(i64 %17, i32 0, i8* bitcast ({ i64, [12 x i8] }* @.str.6 to i8*), i1 false, i8* bitcast ({ i64, [42 x i8] }* @.str.7 to i8*))
  ret %struct.nish_result.i32.$Failure$en$AppCode* %18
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

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.$Failure$en$AppCode* @relabelToo$i32$$DbError(%struct.nish_result.i32.$DbError* noundef nonnull align 8 dereferenceable(16) readonly nocapture %r) #0 {
entry:
  %0 = call %struct.nish_result.i32.$Failure$en$AppCode* @nish.resultContext$i32$$DbError$en$AppCode(%struct.nish_result.i32.$DbError* %r, i32 0, i8* bitcast ({ i64, [12 x i8] }* @.str.6 to i8*), i1 false, i8* bitcast ({ i64, [42 x i8] }* @.str.11 to i8*))
  ret %struct.nish_result.i32.$Failure$en$AppCode* %0
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.$Failure$en$AppCode* @relabelToo$i32$str(%struct.nish_result.i32.str* noundef nonnull align 8 dereferenceable(16) readonly nocapture %r) #0 {
entry:
  %0 = call %struct.nish_result.i32.$Failure$en$AppCode* @nish.resultContextText$i32$en$AppCode(%struct.nish_result.i32.str* %r, i32 0, i8* bitcast ({ i64, [12 x i8] }* @.str.6 to i8*), i1 false, i8* bitcast ({ i64, [42 x i8] }* @.str.11 to i8*))
  ret %struct.nish_result.i32.$Failure$en$AppCode* %0
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.$Failure$en$AppCode* @relabelToo$i32$en$IoCode({ i1, i32, i32 } %r) #0 {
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
  %8 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 2
  %9 = load i32, i32* %8, align 4
  %10 = zext i32 %9 to i64
  %11 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 1
  %12 = load i32, i32* %11, align 4
  %13 = zext i32 %12 to i64
  %14 = select i1 %7, i64 %13, i64 %10
  %15 = shl i64 %14, 32
  %16 = zext i1 %7 to i64
  %17 = or i64 %15, %16
  %18 = call %struct.nish_result.i32.$Failure$en$AppCode* @nish.resultContextEnum$i32$en$IoCode$en$AppCode(i64 %17, i32 0, i8* bitcast ({ i64, [12 x i8] }* @.str.6 to i8*), i1 false, i8* bitcast ({ i64, [42 x i8] }* @.str.11 to i8*))
  ret %struct.nish_result.i32.$Failure$en$AppCode* %18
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
  %8 = call i8* @nish_alloc_struct(i64 72)
  %9 = bitcast i8* %8 to %struct.Failure$en$AppCode*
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
  call void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* %9, i32 %code, i8* %message, %struct.Error* %12, i1 %shown, i8* %location, %struct.nish_array* %14, i1 false, double 0x0000000000000000)
  %18 = call i8* @nish_alloc_struct(i64 16)
  %19 = bitcast i8* %18 to %struct.nish_result.i32.$Failure$en$AppCode*
  %20 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %19, i32 0, i32 0
  store i1 false, i1* %20, align 1
  %21 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %19, i32 0, i32 2
  store %struct.Failure$en$AppCode* %9, %struct.Failure$en$AppCode** %21, align 8
  ret %struct.nish_result.i32.$Failure$en$AppCode* %19
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.$Failure$en$AppCode* @nish.resultContext$i32$$DbError$en$AppCode(%struct.nish_result.i32.$DbError* noundef nonnull align 8 dereferenceable(16) readonly nocapture %r, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  br i1 %1, label %if.then, label %if.end

if.then:
  %2 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %r, i32 0, i32 1
  %3 = load i32, i32* %2, align 4
  %4 = call i8* @nish_alloc_struct(i64 16)
  %5 = bitcast i8* %4 to %struct.nish_result.i32.$Failure$en$AppCode*
  %6 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %5, i32 0, i32 0
  store i1 true, i1* %6, align 1
  %7 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %5, i32 0, i32 1
  store i32 %3, i32* %7, align 4
  ret %struct.nish_result.i32.$Failure$en$AppCode* %5

if.end:
  %8 = call i8* @nish_alloc_struct(i64 72)
  %9 = bitcast i8* %8 to %struct.Failure$en$AppCode*
  %10 = getelementptr inbounds %struct.nish_result.i32.$DbError, %struct.nish_result.i32.$DbError* %r, i32 0, i32 2
  %11 = load %struct.DbError*, %struct.DbError** %10, align 8
  %12 = bitcast %struct.DbError* %11 to %struct.Error*
  %13 = call i8* @nish_alloc_struct(i64 24)
  %14 = bitcast i8* %13 to %struct.nish_array*
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  store i64 0, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 1
  store i64 0, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  store i8* null, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  call void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* %9, i32 %code, i8* %message, %struct.Error* %12, i1 %shown, i8* %location, %struct.nish_array* %14, i1 false, double 0x0000000000000000)
  %18 = call i8* @nish_alloc_struct(i64 16)
  %19 = bitcast i8* %18 to %struct.nish_result.i32.$Failure$en$AppCode*
  %20 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %19, i32 0, i32 0
  store i1 false, i1* %20, align 1
  %21 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %19, i32 0, i32 2
  store %struct.Failure$en$AppCode* %9, %struct.Failure$en$AppCode** %21, align 8
  ret %struct.nish_result.i32.$Failure$en$AppCode* %19
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.$Failure$en$AppCode* @nish.resultContextEnum$i32$en$IoCode$en$AppCode(i64 noundef %r, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %nish_result.i32.en$IoCode.obj = alloca %struct.nish_result.i32.en$IoCode, align 8
  %0 = trunc i64 %r to i1
  %1 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = lshr i64 %r, 32
  %3 = trunc i64 %2 to i32
  %4 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 1
  store i32 %3, i32* %4, align 4
  %5 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 2
  store i32 %3, i32* %5, align 4
  %6 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 0
  %7 = load i1, i1* %6, align 1
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 1
  %9 = load i32, i32* %8, align 4
  %10 = call i8* @nish_alloc_struct(i64 16)
  %11 = bitcast i8* %10 to %struct.nish_result.i32.$Failure$en$AppCode*
  %12 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %11, i32 0, i32 0
  store i1 true, i1* %12, align 1
  %13 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %11, i32 0, i32 1
  store i32 %9, i32* %13, align 4
  ret %struct.nish_result.i32.$Failure$en$AppCode* %11

if.end:
  %14 = call i8* @nish_alloc_struct(i64 72)
  %15 = bitcast i8* %14 to %struct.Failure$en$AppCode*
  %16 = getelementptr inbounds %struct.nish_result.i32.en$IoCode, %struct.nish_result.i32.en$IoCode* %nish_result.i32.en$IoCode.obj, i32 0, i32 2
  %17 = load i32, i32* %16, align 4
  %18 = sext i32 %17 to i64
  %19 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.IoCode, i64 0, i64 %18
  %20 = load i8*, i8** %19, align 8
  %21 = call %struct.Error* @nish.textError(i8* %20)
  %22 = call i8* @nish_alloc_struct(i64 24)
  %23 = bitcast i8* %22 to %struct.nish_array*
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  store i64 0, i64* %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 1
  store i64 0, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  store i8* null, i8** %26, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  call void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* %15, i32 %code, i8* %message, %struct.Error* %21, i1 %shown, i8* %location, %struct.nish_array* %23, i1 false, double 0x0000000000000000)
  %27 = call i8* @nish_alloc_struct(i64 16)
  %28 = bitcast i8* %27 to %struct.nish_result.i32.$Failure$en$AppCode*
  %29 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %28, i32 0, i32 0
  store i1 false, i1* %29, align 1
  %30 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %28, i32 0, i32 2
  store %struct.Failure$en$AppCode* %15, %struct.Failure$en$AppCode** %30, align 8
  ret %struct.nish_result.i32.$Failure$en$AppCode* %28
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
