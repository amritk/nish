%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.Failure$en$AppCode = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i32 }
%struct.Failure$str = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i8* }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_result.i32.str = type { i1, i32, i8* }
%struct.nish_result.void.str = type { i1, i8* }
%struct.nish_result.i32.$Failure$en$AppCode = type { i1, i32, %struct.Failure$en$AppCode* }
%struct.nish_result.void.$Failure$en$AppCode = type { i1, %struct.Failure$en$AppCode* }
%struct.nish_result.i32.$Failure$str = type { i1, i32, %struct.Failure$str* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"boom\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"gone\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"b ok\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"RAW\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ok\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"m\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"tests/cases/res_context_generic_void.ts:7:75\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"LOAD\00" }, align 8
@.enumstr.AppCode = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*)], align 8
@.str.8 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" <- \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"tests/cases/res_context_generic_void.ts:8:78\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"tests/cases/res_context_generic_void.ts:9:81\00" }, align 8
@.errname.std.Failure = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Failure\00" }, align 8
@.errcode.string = linkonce_odr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"string\00" }, align 8
@.errname.PlainError = linkonce_odr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"Error\00" }, align 8
@.errcode.AppCode = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"AppCode\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0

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

define internal { i1, i64, i8* } @one() #0 {
entry:
  %0 = zext i32 5 to i64
  %1 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %0, 1
  ret { i1, i64, i8* } %1
}

define internal { i1, i64, i8* } @none() #0 {
entry:
  ret { i1, i64, i8* } { i1 true, i64 undef, i8* undef }
}

define internal { i1, i64, i8* } @bad() #0 {
entry:
  %0 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), 2
  ret { i1, i64, i8* } %0
}

define internal { i1, i64, i8* } @badVoid() #0 {
entry:
  %0 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), 2
  ret { i1, i64, i8* } %0
}

define noundef i32 @nish_main() #1 {
entry:
  %a.addr = alloca %struct.nish_result.i32.$Failure$en$AppCode*, align 8
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.$Failure$en$AppCode.obj = alloca %struct.nish_result.i32.$Failure$en$AppCode, align 8
  %b.addr = alloca %struct.nish_result.void.$Failure$en$AppCode*, align 8
  %nish_result.void.str.obj = alloca %struct.nish_result.void.str, align 8
  %nish_result.void.$Failure$en$AppCode.obj = alloca %struct.nish_result.void.$Failure$en$AppCode, align 8
  %c.addr = alloca %struct.nish_result.i32.$Failure$en$AppCode*, align 8
  %nish_result.i32.str.obj.1 = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.$Failure$en$AppCode.obj.1 = alloca %struct.nish_result.i32.$Failure$en$AppCode, align 8
  %nish_result.void.str.obj.1 = alloca %struct.nish_result.void.str, align 8
  %nish_result.void.$Failure$en$AppCode.obj.1 = alloca %struct.nish_result.void.$Failure$en$AppCode, align 8
  %nish_result.void.str.obj.2 = alloca %struct.nish_result.void.str, align 8
  %nish_result.void.$Failure$en$AppCode.obj.2 = alloca %struct.nish_result.void.$Failure$en$AppCode, align 8
  %d.addr = alloca %struct.nish_result.i32.$Failure$en$AppCode*, align 8
  %nish_result.i32.str.obj.2 = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.$Failure$en$AppCode.obj.2 = alloca %struct.nish_result.i32.$Failure$en$AppCode, align 8
  %nish_result.i32.str.obj.3 = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.$Failure$en$AppCode.obj.3 = alloca %struct.nish_result.i32.$Failure$en$AppCode, align 8
  %nish_result.void.str.obj.3 = alloca %struct.nish_result.void.str, align 8
  %nish_result.void.$Failure$en$AppCode.obj.3 = alloca %struct.nish_result.void.$Failure$en$AppCode, align 8
  %e.addr = alloca %struct.nish_result.i32.$Failure$str*, align 8
  %nish_result.i32.str.obj.4 = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.$Failure$str.obj = alloca %struct.nish_result.i32.$Failure$str, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call { i1, i64, i8* } @one()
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
  %18 = call { i1, i64, i8* } @relabel$i32({ i1, i64, i8* } %17)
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
  store %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, %struct.nish_result.i32.$Failure$en$AppCode** %a.addr, align 8
  %27 = call { i1, i64, i8* } @none()
  %28 = extractvalue { i1, i64, i8* } %27, 0
  %29 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj, i32 0, i32 0
  store i1 %28, i1* %29, align 1
  %30 = extractvalue { i1, i64, i8* } %27, 2
  %31 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj, i32 0, i32 1
  store i8* %30, i8** %31, align 8
  %32 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj, i32 0, i32 0
  %33 = load i1, i1* %32, align 1
  %34 = insertvalue { i1, i64, i8* } undef, i1 %33, 0
  %35 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj, i32 0, i32 1
  %36 = load i8*, i8** %35, align 8
  %37 = insertvalue { i1, i64, i8* } %34, i8* %36, 2
  %38 = call { i1, i64, i8* } @relabel$void({ i1, i64, i8* } %37)
  %39 = extractvalue { i1, i64, i8* } %38, 0
  %40 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 0
  store i1 %39, i1* %40, align 1
  %41 = extractvalue { i1, i64, i8* } %38, 2
  %42 = bitcast i8* %41 to %struct.Failure$en$AppCode*
  %43 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 1
  store %struct.Failure$en$AppCode* %42, %struct.Failure$en$AppCode** %43, align 8
  store %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, %struct.nish_result.void.$Failure$en$AppCode** %b.addr, align 8
  %44 = call { i1, i64, i8* } @bad()
  %45 = extractvalue { i1, i64, i8* } %44, 0
  %46 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 %45, i1* %46, align 1
  %47 = extractvalue { i1, i64, i8* } %44, 1
  %48 = trunc i64 %47 to i32
  %49 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  store i32 %48, i32* %49, align 4
  %50 = extractvalue { i1, i64, i8* } %44, 2
  %51 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  store i8* %50, i8** %51, align 8
  %52 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  %53 = load i1, i1* %52, align 1
  %54 = insertvalue { i1, i64, i8* } undef, i1 %53, 0
  %55 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  %56 = load i8*, i8** %55, align 8
  %57 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  %58 = load i32, i32* %57, align 4
  %59 = zext i32 %58 to i64
  %60 = insertvalue { i1, i64, i8* } %54, i64 %59, 1
  %61 = insertvalue { i1, i64, i8* } %60, i8* %56, 2
  %62 = call { i1, i64, i8* } @relabel$i32({ i1, i64, i8* } %61)
  %63 = extractvalue { i1, i64, i8* } %62, 0
  %64 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.1, i32 0, i32 0
  store i1 %63, i1* %64, align 1
  %65 = extractvalue { i1, i64, i8* } %62, 1
  %66 = trunc i64 %65 to i32
  %67 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.1, i32 0, i32 1
  store i32 %66, i32* %67, align 4
  %68 = extractvalue { i1, i64, i8* } %62, 2
  %69 = bitcast i8* %68 to %struct.Failure$en$AppCode*
  %70 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.1, i32 0, i32 2
  store %struct.Failure$en$AppCode* %69, %struct.Failure$en$AppCode** %70, align 8
  store %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.1, %struct.nish_result.i32.$Failure$en$AppCode** %c.addr, align 8
  %71 = load %struct.nish_result.i32.$Failure$en$AppCode*, %struct.nish_result.i32.$Failure$en$AppCode** %a.addr, align 8
  %72 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %71, i32 0, i32 0
  %73 = load i1, i1* %72, align 1
  br i1 %73, label %if.then, label %if.end

if.then:
  %74 = load %struct.nish_result.i32.$Failure$en$AppCode*, %struct.nish_result.i32.$Failure$en$AppCode** %a.addr, align 8
  %75 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %74, i32 0, i32 1
  %76 = load i32, i32* %75, align 4
  %77 = call i8* @nish_str_from_i32(i32 %76)
  call void @nish_print(i8* %77)
  br label %if.end

if.end:
  %78 = load %struct.nish_result.void.$Failure$en$AppCode*, %struct.nish_result.void.$Failure$en$AppCode** %b.addr, align 8
  %79 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %78, i32 0, i32 0
  %80 = load i1, i1* %79, align 1
  br i1 %80, label %if.then.1, label %if.end.1

if.then.1:
  call void @nish_print(i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  br label %if.end.1

if.end.1:
  %81 = load %struct.nish_result.i32.$Failure$en$AppCode*, %struct.nish_result.i32.$Failure$en$AppCode** %c.addr, align 8
  %82 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %81, i32 0, i32 0
  %83 = load i1, i1* %82, align 1
  %84 = insertvalue { i1, i64, i8* } undef, i1 %83, 0
  %85 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %81, i32 0, i32 2
  %86 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %85, align 8
  %87 = bitcast %struct.Failure$en$AppCode* %86 to i8*
  %88 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %81, i32 0, i32 1
  %89 = load i32, i32* %88, align 4
  %90 = zext i32 %89 to i64
  %91 = insertvalue { i1, i64, i8* } %84, i64 %90, 1
  %92 = insertvalue { i1, i64, i8* } %91, i8* %87, 2
  %93 = call i64 @nish_arena_mark()
  %94 = call i8* @said$i32({ i1, i64, i8* } %92)
  %95 = call i8* @nish_arena_keep(i64 %93, i8* %94)
  call void @nish_print(i8* %95)
  %96 = call { i1, i64, i8* } @badVoid()
  %97 = extractvalue { i1, i64, i8* } %96, 0
  %98 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj.1, i32 0, i32 0
  store i1 %97, i1* %98, align 1
  %99 = extractvalue { i1, i64, i8* } %96, 2
  %100 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj.1, i32 0, i32 1
  store i8* %99, i8** %100, align 8
  %101 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj.1, i32 0, i32 0
  %102 = load i1, i1* %101, align 1
  %103 = insertvalue { i1, i64, i8* } undef, i1 %102, 0
  %104 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj.1, i32 0, i32 1
  %105 = load i8*, i8** %104, align 8
  %106 = insertvalue { i1, i64, i8* } %103, i8* %105, 2
  %107 = call { i1, i64, i8* } @relabelToo$void({ i1, i64, i8* } %106)
  %108 = extractvalue { i1, i64, i8* } %107, 0
  %109 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj.1, i32 0, i32 0
  store i1 %108, i1* %109, align 1
  %110 = extractvalue { i1, i64, i8* } %107, 2
  %111 = bitcast i8* %110 to %struct.Failure$en$AppCode*
  %112 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj.1, i32 0, i32 1
  store %struct.Failure$en$AppCode* %111, %struct.Failure$en$AppCode** %112, align 8
  %113 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj.1, i32 0, i32 0
  %114 = load i1, i1* %113, align 1
  %115 = insertvalue { i1, i64, i8* } undef, i1 %114, 0
  %116 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj.1, i32 0, i32 1
  %117 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %116, align 8
  %118 = bitcast %struct.Failure$en$AppCode* %117 to i8*
  %119 = insertvalue { i1, i64, i8* } %115, i8* %118, 2
  %120 = call i64 @nish_arena_mark()
  %121 = call i8* @said$void({ i1, i64, i8* } %119)
  %122 = call i8* @nish_arena_keep(i64 %120, i8* %121)
  call void @nish_print(i8* %122)
  %123 = call { i1, i64, i8* } @none()
  %124 = extractvalue { i1, i64, i8* } %123, 0
  %125 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj.2, i32 0, i32 0
  store i1 %124, i1* %125, align 1
  %126 = extractvalue { i1, i64, i8* } %123, 2
  %127 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj.2, i32 0, i32 1
  store i8* %126, i8** %127, align 8
  %128 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj.2, i32 0, i32 0
  %129 = load i1, i1* %128, align 1
  %130 = insertvalue { i1, i64, i8* } undef, i1 %129, 0
  %131 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj.2, i32 0, i32 1
  %132 = load i8*, i8** %131, align 8
  %133 = insertvalue { i1, i64, i8* } %130, i8* %132, 2
  %134 = call { i1, i64, i8* } @relabelToo$void({ i1, i64, i8* } %133)
  %135 = extractvalue { i1, i64, i8* } %134, 0
  %136 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj.2, i32 0, i32 0
  store i1 %135, i1* %136, align 1
  %137 = extractvalue { i1, i64, i8* } %134, 2
  %138 = bitcast i8* %137 to %struct.Failure$en$AppCode*
  %139 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj.2, i32 0, i32 1
  store %struct.Failure$en$AppCode* %138, %struct.Failure$en$AppCode** %139, align 8
  %140 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj.2, i32 0, i32 0
  %141 = load i1, i1* %140, align 1
  %142 = insertvalue { i1, i64, i8* } undef, i1 %141, 0
  %143 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj.2, i32 0, i32 1
  %144 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %143, align 8
  %145 = bitcast %struct.Failure$en$AppCode* %144 to i8*
  %146 = insertvalue { i1, i64, i8* } %142, i8* %145, 2
  %147 = call i64 @nish_arena_mark()
  %148 = call i8* @said$void({ i1, i64, i8* } %146)
  %149 = call i8* @nish_arena_keep(i64 %147, i8* %148)
  call void @nish_print(i8* %149)
  %150 = call { i1, i64, i8* } @one()
  %151 = extractvalue { i1, i64, i8* } %150, 0
  %152 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 0
  store i1 %151, i1* %152, align 1
  %153 = extractvalue { i1, i64, i8* } %150, 1
  %154 = trunc i64 %153 to i32
  %155 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 1
  store i32 %154, i32* %155, align 4
  %156 = extractvalue { i1, i64, i8* } %150, 2
  %157 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 2
  store i8* %156, i8** %157, align 8
  %158 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 0
  %159 = load i1, i1* %158, align 1
  %160 = insertvalue { i1, i64, i8* } undef, i1 %159, 0
  %161 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 2
  %162 = load i8*, i8** %161, align 8
  %163 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 1
  %164 = load i32, i32* %163, align 4
  %165 = zext i32 %164 to i64
  %166 = insertvalue { i1, i64, i8* } %160, i64 %165, 1
  %167 = insertvalue { i1, i64, i8* } %166, i8* %162, 2
  %168 = call { i1, i64, i8* } @relabelToo$i32({ i1, i64, i8* } %167)
  %169 = extractvalue { i1, i64, i8* } %168, 0
  %170 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.2, i32 0, i32 0
  store i1 %169, i1* %170, align 1
  %171 = extractvalue { i1, i64, i8* } %168, 1
  %172 = trunc i64 %171 to i32
  %173 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.2, i32 0, i32 1
  store i32 %172, i32* %173, align 4
  %174 = extractvalue { i1, i64, i8* } %168, 2
  %175 = bitcast i8* %174 to %struct.Failure$en$AppCode*
  %176 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.2, i32 0, i32 2
  store %struct.Failure$en$AppCode* %175, %struct.Failure$en$AppCode** %176, align 8
  store %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.2, %struct.nish_result.i32.$Failure$en$AppCode** %d.addr, align 8
  %177 = load %struct.nish_result.i32.$Failure$en$AppCode*, %struct.nish_result.i32.$Failure$en$AppCode** %d.addr, align 8
  %178 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %177, i32 0, i32 0
  %179 = load i1, i1* %178, align 1
  br i1 %179, label %if.then.2, label %if.end.2

if.then.2:
  %180 = load %struct.nish_result.i32.$Failure$en$AppCode*, %struct.nish_result.i32.$Failure$en$AppCode** %d.addr, align 8
  %181 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %180, i32 0, i32 1
  %182 = load i32, i32* %181, align 4
  %183 = call i8* @nish_str_from_i32(i32 %182)
  call void @nish_print(i8* %183)
  br label %if.end.2

if.end.2:
  %184 = call { i1, i64, i8* } @bad()
  %185 = extractvalue { i1, i64, i8* } %184, 0
  %186 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.3, i32 0, i32 0
  store i1 %185, i1* %186, align 1
  %187 = extractvalue { i1, i64, i8* } %184, 1
  %188 = trunc i64 %187 to i32
  %189 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.3, i32 0, i32 1
  store i32 %188, i32* %189, align 4
  %190 = extractvalue { i1, i64, i8* } %184, 2
  %191 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.3, i32 0, i32 2
  store i8* %190, i8** %191, align 8
  %192 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.3, i32 0, i32 0
  %193 = load i1, i1* %192, align 1
  %194 = insertvalue { i1, i64, i8* } undef, i1 %193, 0
  %195 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.3, i32 0, i32 2
  %196 = load i8*, i8** %195, align 8
  %197 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.3, i32 0, i32 1
  %198 = load i32, i32* %197, align 4
  %199 = zext i32 %198 to i64
  %200 = insertvalue { i1, i64, i8* } %194, i64 %199, 1
  %201 = insertvalue { i1, i64, i8* } %200, i8* %196, 2
  %202 = call { i1, i64, i8* } @relabelToo$i32({ i1, i64, i8* } %201)
  %203 = extractvalue { i1, i64, i8* } %202, 0
  %204 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.3, i32 0, i32 0
  store i1 %203, i1* %204, align 1
  %205 = extractvalue { i1, i64, i8* } %202, 1
  %206 = trunc i64 %205 to i32
  %207 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.3, i32 0, i32 1
  store i32 %206, i32* %207, align 4
  %208 = extractvalue { i1, i64, i8* } %202, 2
  %209 = bitcast i8* %208 to %struct.Failure$en$AppCode*
  %210 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.3, i32 0, i32 2
  store %struct.Failure$en$AppCode* %209, %struct.Failure$en$AppCode** %210, align 8
  %211 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.3, i32 0, i32 0
  %212 = load i1, i1* %211, align 1
  %213 = insertvalue { i1, i64, i8* } undef, i1 %212, 0
  %214 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.3, i32 0, i32 2
  %215 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %214, align 8
  %216 = bitcast %struct.Failure$en$AppCode* %215 to i8*
  %217 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj.3, i32 0, i32 1
  %218 = load i32, i32* %217, align 4
  %219 = zext i32 %218 to i64
  %220 = insertvalue { i1, i64, i8* } %213, i64 %219, 1
  %221 = insertvalue { i1, i64, i8* } %220, i8* %216, 2
  %222 = call i64 @nish_arena_mark()
  %223 = call i8* @said$i32({ i1, i64, i8* } %221)
  %224 = call i8* @nish_arena_keep(i64 %222, i8* %223)
  call void @nish_print(i8* %224)
  %225 = call { i1, i64, i8* } @badVoid()
  %226 = extractvalue { i1, i64, i8* } %225, 0
  %227 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj.3, i32 0, i32 0
  store i1 %226, i1* %227, align 1
  %228 = extractvalue { i1, i64, i8* } %225, 2
  %229 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj.3, i32 0, i32 1
  store i8* %228, i8** %229, align 8
  %230 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj.3, i32 0, i32 0
  %231 = load i1, i1* %230, align 1
  %232 = insertvalue { i1, i64, i8* } undef, i1 %231, 0
  %233 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj.3, i32 0, i32 1
  %234 = load i8*, i8** %233, align 8
  %235 = insertvalue { i1, i64, i8* } %232, i8* %234, 2
  %236 = call { i1, i64, i8* } @recoded$void$en$AppCode({ i1, i64, i8* } %235, i32 0)
  %237 = extractvalue { i1, i64, i8* } %236, 0
  %238 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj.3, i32 0, i32 0
  store i1 %237, i1* %238, align 1
  %239 = extractvalue { i1, i64, i8* } %236, 2
  %240 = bitcast i8* %239 to %struct.Failure$en$AppCode*
  %241 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj.3, i32 0, i32 1
  store %struct.Failure$en$AppCode* %240, %struct.Failure$en$AppCode** %241, align 8
  %242 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj.3, i32 0, i32 0
  %243 = load i1, i1* %242, align 1
  %244 = insertvalue { i1, i64, i8* } undef, i1 %243, 0
  %245 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj.3, i32 0, i32 1
  %246 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %245, align 8
  %247 = bitcast %struct.Failure$en$AppCode* %246 to i8*
  %248 = insertvalue { i1, i64, i8* } %244, i8* %247, 2
  %249 = call i64 @nish_arena_mark()
  %250 = call i8* @said$void({ i1, i64, i8* } %248)
  %251 = call i8* @nish_arena_keep(i64 %249, i8* %250)
  call void @nish_print(i8* %251)
  %252 = call { i1, i64, i8* } @bad()
  %253 = extractvalue { i1, i64, i8* } %252, 0
  %254 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.4, i32 0, i32 0
  store i1 %253, i1* %254, align 1
  %255 = extractvalue { i1, i64, i8* } %252, 1
  %256 = trunc i64 %255 to i32
  %257 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.4, i32 0, i32 1
  store i32 %256, i32* %257, align 4
  %258 = extractvalue { i1, i64, i8* } %252, 2
  %259 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.4, i32 0, i32 2
  store i8* %258, i8** %259, align 8
  %260 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.4, i32 0, i32 0
  %261 = load i1, i1* %260, align 1
  %262 = insertvalue { i1, i64, i8* } undef, i1 %261, 0
  %263 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.4, i32 0, i32 2
  %264 = load i8*, i8** %263, align 8
  %265 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.4, i32 0, i32 1
  %266 = load i32, i32* %265, align 4
  %267 = zext i32 %266 to i64
  %268 = insertvalue { i1, i64, i8* } %262, i64 %267, 1
  %269 = insertvalue { i1, i64, i8* } %268, i8* %264, 2
  %270 = call { i1, i64, i8* } @recoded$i32$str({ i1, i64, i8* } %269, i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*))
  %271 = extractvalue { i1, i64, i8* } %270, 0
  %272 = getelementptr inbounds %struct.nish_result.i32.$Failure$str, %struct.nish_result.i32.$Failure$str* %nish_result.i32.$Failure$str.obj, i32 0, i32 0
  store i1 %271, i1* %272, align 1
  %273 = extractvalue { i1, i64, i8* } %270, 1
  %274 = trunc i64 %273 to i32
  %275 = getelementptr inbounds %struct.nish_result.i32.$Failure$str, %struct.nish_result.i32.$Failure$str* %nish_result.i32.$Failure$str.obj, i32 0, i32 1
  store i32 %274, i32* %275, align 4
  %276 = extractvalue { i1, i64, i8* } %270, 2
  %277 = bitcast i8* %276 to %struct.Failure$str*
  %278 = getelementptr inbounds %struct.nish_result.i32.$Failure$str, %struct.nish_result.i32.$Failure$str* %nish_result.i32.$Failure$str.obj, i32 0, i32 2
  store %struct.Failure$str* %277, %struct.Failure$str** %278, align 8
  store %struct.nish_result.i32.$Failure$str* %nish_result.i32.$Failure$str.obj, %struct.nish_result.i32.$Failure$str** %e.addr, align 8
  %279 = load %struct.nish_result.i32.$Failure$str*, %struct.nish_result.i32.$Failure$str** %e.addr, align 8
  %280 = getelementptr inbounds %struct.nish_result.i32.$Failure$str, %struct.nish_result.i32.$Failure$str* %279, i32 0, i32 0
  %281 = load i1, i1* %280, align 1
  br i1 %281, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %282 = load %struct.nish_result.i32.$Failure$str*, %struct.nish_result.i32.$Failure$str** %e.addr, align 8
  %283 = getelementptr inbounds %struct.nish_result.i32.$Failure$str, %struct.nish_result.i32.$Failure$str* %282, i32 0, i32 2
  %284 = load %struct.Failure$str*, %struct.Failure$str** %283, align 8
  %285 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %284, i32 0, i32 10
  %286 = load i8*, i8** %285, align 8
  br label %cond.end

cond.end:
  %287 = phi i8* [ bitcast ({ i64, [3 x i8] }* @.str.4 to i8*), %cond.true ], [ %286, %cond.false ]
  call void @nish_print(i8* %287)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal { i1, i64, i8* } @relabel$i32({ i1, i64, i8* } %r) #0 {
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
  %17 = call { i1, i64, i8* } @nish.resultContextText$i32$en$AppCode({ i1, i64, i8* } %16, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i1 false, i8* bitcast ({ i64, [45 x i8] }* @.str.6 to i8*))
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

define internal { i1, i64, i8* } @relabel$void({ i1, i64, i8* } %r) #0 {
entry:
  %nish_result.void.str.obj = alloca %struct.nish_result.void.str, align 8
  %nish_result.void.$Failure$en$AppCode.obj = alloca %struct.nish_result.void.$Failure$en$AppCode, align 8
  %0 = extractvalue { i1, i64, i8* } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i64, i8* } %r, 2
  %3 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj, i32 0, i32 1
  store i8* %2, i8** %3, align 8
  %4 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  %6 = insertvalue { i1, i64, i8* } undef, i1 %5, 0
  %7 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj, i32 0, i32 1
  %8 = load i8*, i8** %7, align 8
  %9 = insertvalue { i1, i64, i8* } %6, i8* %8, 2
  %10 = call { i1, i64, i8* } @nish.resultContextTextVoid$en$AppCode({ i1, i64, i8* } %9, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i1 false, i8* bitcast ({ i64, [45 x i8] }* @.str.6 to i8*))
  %11 = extractvalue { i1, i64, i8* } %10, 0
  %12 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 0
  store i1 %11, i1* %12, align 1
  %13 = extractvalue { i1, i64, i8* } %10, 2
  %14 = bitcast i8* %13 to %struct.Failure$en$AppCode*
  %15 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 1
  store %struct.Failure$en$AppCode* %14, %struct.Failure$en$AppCode** %15, align 8
  %16 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 0
  %17 = load i1, i1* %16, align 1
  %18 = insertvalue { i1, i64, i8* } undef, i1 %17, 0
  %19 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 1
  %20 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %19, align 8
  %21 = bitcast %struct.Failure$en$AppCode* %20 to i8*
  %22 = insertvalue { i1, i64, i8* } %18, i8* %21, 2
  ret { i1, i64, i8* } %22
}

define internal noundef nonnull align 8 i8* @said$i32({ i1, i64, i8* } %r) #1 {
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
  ret i8* bitcast ({ i64, [3 x i8] }* @.str.4 to i8*)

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
  %21 = call i8* @nish_str_concat(i8* %20, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %22 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %nish_result.i32.$Failure$en$AppCode.obj, i32 0, i32 2
  %23 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %22, align 8
  %24 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %23, i32 0, i32 1
  %25 = load i8*, i8** %24, align 8
  %26 = call i8* @nish_str_concat(i8* %21, i8* %25)
  %27 = call i8* @nish_str_concat(i8* %26, i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*))
  %28 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %29 = icmp eq %struct.Error* %28, null
  br i1 %29, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %30 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %31 = getelementptr inbounds %struct.Error, %struct.Error* %30, i32 0, i32 1
  %32 = load i8*, i8** %31, align 8
  br label %cond.end

cond.end:
  %33 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), %cond.true ], [ %32, %cond.false ]
  %34 = call i8* @nish_str_concat(i8* %27, i8* %33)
  ret i8* %34
}

define internal { i1, i64, i8* } @relabelToo$void({ i1, i64, i8* } %r) #0 {
entry:
  %nish_result.void.str.obj = alloca %struct.nish_result.void.str, align 8
  %nish_result.void.$Failure$en$AppCode.obj = alloca %struct.nish_result.void.$Failure$en$AppCode, align 8
  %0 = extractvalue { i1, i64, i8* } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i64, i8* } %r, 2
  %3 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj, i32 0, i32 1
  store i8* %2, i8** %3, align 8
  %4 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  %6 = insertvalue { i1, i64, i8* } undef, i1 %5, 0
  %7 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj, i32 0, i32 1
  %8 = load i8*, i8** %7, align 8
  %9 = insertvalue { i1, i64, i8* } %6, i8* %8, 2
  %10 = call { i1, i64, i8* } @nish.resultContextTextVoid$en$AppCode({ i1, i64, i8* } %9, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i1 false, i8* bitcast ({ i64, [45 x i8] }* @.str.11 to i8*))
  %11 = extractvalue { i1, i64, i8* } %10, 0
  %12 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 0
  store i1 %11, i1* %12, align 1
  %13 = extractvalue { i1, i64, i8* } %10, 2
  %14 = bitcast i8* %13 to %struct.Failure$en$AppCode*
  %15 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 1
  store %struct.Failure$en$AppCode* %14, %struct.Failure$en$AppCode** %15, align 8
  %16 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 0
  %17 = load i1, i1* %16, align 1
  %18 = insertvalue { i1, i64, i8* } undef, i1 %17, 0
  %19 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 1
  %20 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %19, align 8
  %21 = bitcast %struct.Failure$en$AppCode* %20 to i8*
  %22 = insertvalue { i1, i64, i8* } %18, i8* %21, 2
  ret { i1, i64, i8* } %22
}

define internal noundef nonnull align 8 i8* @said$void({ i1, i64, i8* } %r) #1 {
entry:
  %nish_result.void.$Failure$en$AppCode.obj = alloca %struct.nish_result.void.$Failure$en$AppCode, align 8
  %c.addr = alloca %struct.Error*, align 8
  %0 = extractvalue { i1, i64, i8* } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i64, i8* } %r, 2
  %3 = bitcast i8* %2 to %struct.Failure$en$AppCode*
  %4 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 1
  store %struct.Failure$en$AppCode* %3, %struct.Failure$en$AppCode** %4, align 8
  %5 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 0
  %6 = load i1, i1* %5, align 1
  br i1 %6, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [3 x i8] }* @.str.4 to i8*)

if.end:
  %7 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 1
  %8 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %7, align 8
  %9 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %8, i32 0, i32 2
  %10 = load %struct.Error*, %struct.Error** %9, align 8
  store %struct.Error* %10, %struct.Error** %c.addr, align 8
  %11 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 1
  %12 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %11, align 8
  %13 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %12, i32 0, i32 10
  %14 = load i32, i32* %13, align 4
  %15 = sext i32 %14 to i64
  %16 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.AppCode, i64 0, i64 %15
  %17 = load i8*, i8** %16, align 8
  %18 = call i8* @nish_str_concat(i8* %17, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %19 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 1
  %20 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %19, align 8
  %21 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %20, i32 0, i32 1
  %22 = load i8*, i8** %21, align 8
  %23 = call i8* @nish_str_concat(i8* %18, i8* %22)
  %24 = call i8* @nish_str_concat(i8* %23, i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*))
  %25 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %26 = icmp eq %struct.Error* %25, null
  br i1 %26, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %27 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %28 = getelementptr inbounds %struct.Error, %struct.Error* %27, i32 0, i32 1
  %29 = load i8*, i8** %28, align 8
  br label %cond.end

cond.end:
  %30 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), %cond.true ], [ %29, %cond.false ]
  %31 = call i8* @nish_str_concat(i8* %24, i8* %30)
  ret i8* %31
}

define internal { i1, i64, i8* } @relabelToo$i32({ i1, i64, i8* } %r) #0 {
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
  %17 = call { i1, i64, i8* } @nish.resultContextText$i32$en$AppCode({ i1, i64, i8* } %16, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i1 false, i8* bitcast ({ i64, [45 x i8] }* @.str.11 to i8*))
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

define internal { i1, i64, i8* } @recoded$void$en$AppCode({ i1, i64, i8* } %r, i32 noundef %code) #0 {
entry:
  %nish_result.void.str.obj = alloca %struct.nish_result.void.str, align 8
  %nish_result.void.$Failure$en$AppCode.obj = alloca %struct.nish_result.void.$Failure$en$AppCode, align 8
  %0 = extractvalue { i1, i64, i8* } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i64, i8* } %r, 2
  %3 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj, i32 0, i32 1
  store i8* %2, i8** %3, align 8
  %4 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  %6 = insertvalue { i1, i64, i8* } undef, i1 %5, 0
  %7 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj, i32 0, i32 1
  %8 = load i8*, i8** %7, align 8
  %9 = insertvalue { i1, i64, i8* } %6, i8* %8, 2
  %10 = call { i1, i64, i8* } @nish.resultContextTextVoid$en$AppCode({ i1, i64, i8* } %9, i32 %code, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i1 false, i8* bitcast ({ i64, [45 x i8] }* @.str.12 to i8*))
  %11 = extractvalue { i1, i64, i8* } %10, 0
  %12 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 0
  store i1 %11, i1* %12, align 1
  %13 = extractvalue { i1, i64, i8* } %10, 2
  %14 = bitcast i8* %13 to %struct.Failure$en$AppCode*
  %15 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 1
  store %struct.Failure$en$AppCode* %14, %struct.Failure$en$AppCode** %15, align 8
  %16 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 0
  %17 = load i1, i1* %16, align 1
  %18 = insertvalue { i1, i64, i8* } undef, i1 %17, 0
  %19 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %nish_result.void.$Failure$en$AppCode.obj, i32 0, i32 1
  %20 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %19, align 8
  %21 = bitcast %struct.Failure$en$AppCode* %20 to i8*
  %22 = insertvalue { i1, i64, i8* } %18, i8* %21, 2
  ret { i1, i64, i8* } %22
}

define internal { i1, i64, i8* } @recoded$i32$str({ i1, i64, i8* } %r, i8* noundef nonnull noalias readonly align 8 %code) #0 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.$Failure$str.obj = alloca %struct.nish_result.i32.$Failure$str, align 8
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
  %17 = call { i1, i64, i8* } @nish.resultContextText$i32$str({ i1, i64, i8* } %16, i8* %code, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i1 false, i8* bitcast ({ i64, [45 x i8] }* @.str.12 to i8*))
  %18 = extractvalue { i1, i64, i8* } %17, 0
  %19 = getelementptr inbounds %struct.nish_result.i32.$Failure$str, %struct.nish_result.i32.$Failure$str* %nish_result.i32.$Failure$str.obj, i32 0, i32 0
  store i1 %18, i1* %19, align 1
  %20 = extractvalue { i1, i64, i8* } %17, 1
  %21 = trunc i64 %20 to i32
  %22 = getelementptr inbounds %struct.nish_result.i32.$Failure$str, %struct.nish_result.i32.$Failure$str* %nish_result.i32.$Failure$str.obj, i32 0, i32 1
  store i32 %21, i32* %22, align 4
  %23 = extractvalue { i1, i64, i8* } %17, 2
  %24 = bitcast i8* %23 to %struct.Failure$str*
  %25 = getelementptr inbounds %struct.nish_result.i32.$Failure$str, %struct.nish_result.i32.$Failure$str* %nish_result.i32.$Failure$str.obj, i32 0, i32 2
  store %struct.Failure$str* %24, %struct.Failure$str** %25, align 8
  %26 = getelementptr inbounds %struct.nish_result.i32.$Failure$str, %struct.nish_result.i32.$Failure$str* %nish_result.i32.$Failure$str.obj, i32 0, i32 0
  %27 = load i1, i1* %26, align 1
  %28 = insertvalue { i1, i64, i8* } undef, i1 %27, 0
  %29 = getelementptr inbounds %struct.nish_result.i32.$Failure$str, %struct.nish_result.i32.$Failure$str* %nish_result.i32.$Failure$str.obj, i32 0, i32 2
  %30 = load %struct.Failure$str*, %struct.Failure$str** %29, align 8
  %31 = bitcast %struct.Failure$str* %30 to i8*
  %32 = getelementptr inbounds %struct.nish_result.i32.$Failure$str, %struct.nish_result.i32.$Failure$str* %nish_result.i32.$Failure$str.obj, i32 0, i32 1
  %33 = load i32, i32* %32, align 4
  %34 = zext i32 %33 to i64
  %35 = insertvalue { i1, i64, i8* } %28, i64 %34, 1
  %36 = insertvalue { i1, i64, i8* } %35, i8* %31, 2
  ret { i1, i64, i8* } %36
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal void @nish.Failure$str.constructor(%struct.Failure$str* noundef nonnull noalias align 8 dereferenceable(80) nocapture %this, i8* noundef nonnull noalias readonly align 8 %code, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %context, i1 noundef zeroext %timed, double noundef %time) #0 {
entry:
  %0 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  %3 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %this, i32 0, i32 3
  store i8* %code, i8** %3, align 8
  %4 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %this, i32 0, i32 4
  store i8* bitcast ({ i64, [7 x i8] }* @.errcode.string to i8*), i8** %4, align 8
  %5 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %this, i32 0, i32 5
  store i8* %location, i8** %5, align 8
  %6 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %this, i32 0, i32 6
  store %struct.nish_array* %context, %struct.nish_array** %6, align 8
  %7 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %this, i32 0, i32 7
  store double %time, double* %7, align 8
  %8 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %this, i32 0, i32 8
  store i1 %shown, i1* %8, align 1
  %9 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %this, i32 0, i32 9
  store i1 %timed, i1* %9, align 1
  %10 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %this, i32 0, i32 10
  store i8* %code, i8** %10, align 8
  ret void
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

define internal { i1, i64, i8* } @nish.resultContextTextVoid$en$AppCode({ i1, i64, i8* } %r, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %nish_result.void.str.obj = alloca %struct.nish_result.void.str, align 8
  %0 = extractvalue { i1, i64, i8* } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i64, i8* } %r, 2
  %3 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj, i32 0, i32 1
  store i8* %2, i8** %3, align 8
  %4 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  br i1 %5, label %if.then, label %if.end

if.then:
  ret { i1, i64, i8* } { i1 true, i64 undef, i8* undef }

if.end:
  %6 = call i8* @nish_alloc_struct(i64 72)
  %7 = bitcast i8* %6 to %struct.Failure$en$AppCode*
  %8 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %nish_result.void.str.obj, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = call %struct.Error* @nish.textError(i8* %9)
  %11 = call i8* @nish_alloc_struct(i64 24)
  %12 = bitcast i8* %11 to %struct.nish_array*
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  store i64 0, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 1
  store i64 0, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  store i8* null, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  call void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* %7, i32 %code, i8* %message, %struct.Error* %10, i1 %shown, i8* %location, %struct.nish_array* %12, i1 false, double 0x0000000000000000)
  %16 = bitcast %struct.Failure$en$AppCode* %7 to i8*
  %17 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %16, 2
  ret { i1, i64, i8* } %17
}

define internal { i1, i64, i8* } @nish.resultContextText$i32$str({ i1, i64, i8* } %r, i8* noundef nonnull noalias readonly align 8 %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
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
  %13 = call i8* @nish_alloc_struct(i64 80)
  %14 = bitcast i8* %13 to %struct.Failure$str*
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
  call void @nish.Failure$str.constructor(%struct.Failure$str* %14, i8* %code, i8* %message, %struct.Error* %17, i1 %shown, i8* %location, %struct.nish_array* %19, i1 false, double 0x0000000000000000)
  %23 = bitcast %struct.Failure$str* %14 to i8*
  %24 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %23, 2
  ret { i1, i64, i8* } %24
}

define internal noundef nonnull align 8 i8* @nish.failureCodeText$str(i8* noundef nonnull noalias readonly align 8 nocapture %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.13 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$str(i8* noundef nonnull noalias readonly align 8 nocapture %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.13 to i8*)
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
