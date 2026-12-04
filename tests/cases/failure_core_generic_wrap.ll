%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.Failure$en$IoCode = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i32 }
%struct.Failure$str = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i8* }
%struct.Failure$en$AppCode = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i32 }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"no file\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"tests/cases/failure_core_generic_wrap.ts:23:14\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"EOF\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"short read\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"tests/cases/failure_core_generic_wrap.ts:24:15\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"disk full\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"RAW\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"load failed\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"tests/cases/failure_core_generic_wrap.ts:10:58\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"LOAD\00" }, align 8
@.enumstr.AppCode = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [5 x i8] }* @.str.13 to i8*)], align 8
@.str.14 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" <- \00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"tests/cases/failure_core_generic_wrap.ts:11:61\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"tests/cases/failure_core_generic_wrap.ts:12:56\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"coded\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"tests/cases/failure_core_generic_wrap.ts:13:56\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"tests/cases/failure_core_generic_wrap.ts:14:59\00" }, align 8
@.errname.std.Failure = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Failure\00" }, align 8
@.errcode.string = linkonce_odr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"string\00" }, align 8
@.errname.PlainError = linkonce_odr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"Error\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"ENOENT\00" }, align 8
@.enumstr.IoCode = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [7 x i8] }* @.str.20 to i8*)], align 8
@.errcode.IoCode = linkonce_odr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"IoCode\00" }, align 8
@.errcode.AppCode = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"AppCode\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1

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

define noundef i32 @nish_main() #0 {
entry:
  %io.addr = alloca %struct.Failure$en$IoCode*, align 8
  %raw.addr = alloca %struct.Failure$str*, align 8
  %a.addr = alloca %struct.Failure$str*, align 8
  %b.addr = alloca %struct.Failure$str*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.Failure$en$IoCode* @nish.failureNew$en$IoCode(i32 0, i8* bitcast ({ i64, [8 x i8] }* @.str.0 to i8*), i1 false, i8* bitcast ({ i64, [47 x i8] }* @.str.1 to i8*))
  store %struct.Failure$en$IoCode* %0, %struct.Failure$en$IoCode** %io.addr, align 8
  %1 = call %struct.Failure$str* @nish.failureNew$str(i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*), i8* bitcast ({ i64, [11 x i8] }* @.str.3 to i8*), i1 true, i8* bitcast ({ i64, [47 x i8] }* @.str.4 to i8*))
  store %struct.Failure$str* %1, %struct.Failure$str** %raw.addr, align 8
  %2 = load %struct.Failure$en$IoCode*, %struct.Failure$en$IoCode** %io.addr, align 8
  %3 = call %struct.Failure$en$AppCode* @hidden$en$IoCode(%struct.Failure$en$IoCode* %2)
  %4 = call i64 @nish_arena_mark()
  %5 = call i8* @shown$en$AppCode(%struct.Failure$en$AppCode* %3)
  %6 = call i8* @nish_arena_keep(i64 %4, i8* %5)
  call void @nish_print(i8* %6)
  %7 = load %struct.Failure$str*, %struct.Failure$str** %raw.addr, align 8
  %8 = call %struct.Failure$en$AppCode* @hidden$str(%struct.Failure$str* %7)
  %9 = call i64 @nish_arena_mark()
  %10 = call i8* @shown$en$AppCode(%struct.Failure$en$AppCode* %8)
  %11 = call i8* @nish_arena_keep(i64 %9, i8* %10)
  call void @nish_print(i8* %11)
  %12 = load %struct.Failure$str*, %struct.Failure$str** %raw.addr, align 8
  %13 = call %struct.Failure$en$AppCode* @hiddenToo$str(%struct.Failure$str* %12)
  %14 = call i64 @nish_arena_mark()
  %15 = call i8* @shown$en$AppCode(%struct.Failure$en$AppCode* %13)
  %16 = call i8* @nish_arena_keep(i64 %14, i8* %15)
  call void @nish_print(i8* %16)
  %17 = load %struct.Failure$en$IoCode*, %struct.Failure$en$IoCode** %io.addr, align 8
  %18 = call %struct.Failure$en$AppCode* @hiddenToo$en$IoCode(%struct.Failure$en$IoCode* %17)
  %19 = call i64 @nish_arena_mark()
  %20 = call i8* @shown$en$AppCode(%struct.Failure$en$AppCode* %18)
  %21 = call i8* @nish_arena_keep(i64 %19, i8* %20)
  call void @nish_print(i8* %21)
  %22 = load %struct.Failure$en$IoCode*, %struct.Failure$en$IoCode** %io.addr, align 8
  %23 = call %struct.Failure$en$AppCode* @told$en$IoCode(%struct.Failure$en$IoCode* %22)
  %24 = call i64 @nish_arena_mark()
  %25 = call i8* @shown$en$AppCode(%struct.Failure$en$AppCode* %23)
  %26 = call i8* @nish_arena_keep(i64 %24, i8* %25)
  call void @nish_print(i8* %26)
  %27 = load %struct.Failure$str*, %struct.Failure$str** %raw.addr, align 8
  %28 = call %struct.Failure$en$AppCode* @told$str(%struct.Failure$str* %27)
  %29 = call i64 @nish_arena_mark()
  %30 = call i8* @shown$en$AppCode(%struct.Failure$en$AppCode* %28)
  %31 = call i8* @nish_arena_keep(i64 %29, i8* %30)
  call void @nish_print(i8* %31)
  %32 = call %struct.Failure$str* @coded$str(i8* bitcast ({ i64, [10 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.6 to i8*))
  store %struct.Failure$str* %32, %struct.Failure$str** %a.addr, align 8
  %33 = load %struct.Failure$str*, %struct.Failure$str** %a.addr, align 8
  %34 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %33, i32 0, i32 10
  %35 = load i8*, i8** %34, align 8
  %36 = call i8* @nish_str_concat(i8* %35, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %37 = load %struct.Failure$str*, %struct.Failure$str** %a.addr, align 8
  %38 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %37, i32 0, i32 1
  %39 = load i8*, i8** %38, align 8
  %40 = call i8* @nish_str_concat(i8* %36, i8* %39)
  %41 = call i8* @nish_str_concat(i8* %40, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %42 = load %struct.Failure$str*, %struct.Failure$str** %a.addr, align 8
  %43 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %42, i32 0, i32 8
  %44 = load i1, i1* %43, align 1
  %45 = select i1 %44, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.9 to i8*)
  %46 = call i8* @nish_str_concat(i8* %41, i8* %45)
  call void @nish_print(i8* %46)
  %47 = call %struct.Failure$en$AppCode* @coded$en$AppCode(i8* bitcast ({ i64, [10 x i8] }* @.str.5 to i8*), i32 0)
  %48 = call i64 @nish_arena_mark()
  %49 = call i8* @shown$en$AppCode(%struct.Failure$en$AppCode* %47)
  %50 = call i8* @nish_arena_keep(i64 %48, i8* %49)
  call void @nish_print(i8* %50)
  %51 = call %struct.Failure$en$AppCode* @codedToo$en$AppCode(i8* bitcast ({ i64, [10 x i8] }* @.str.5 to i8*), i32 0)
  %52 = call i64 @nish_arena_mark()
  %53 = call i8* @shown$en$AppCode(%struct.Failure$en$AppCode* %51)
  %54 = call i8* @nish_arena_keep(i64 %52, i8* %53)
  call void @nish_print(i8* %54)
  %55 = call %struct.Failure$str* @codedToo$str(i8* bitcast ({ i64, [10 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.6 to i8*))
  store %struct.Failure$str* %55, %struct.Failure$str** %b.addr, align 8
  %56 = load %struct.Failure$str*, %struct.Failure$str** %b.addr, align 8
  %57 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %56, i32 0, i32 10
  %58 = load i8*, i8** %57, align 8
  %59 = call i8* @nish_str_concat(i8* %58, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %60 = load %struct.Failure$str*, %struct.Failure$str** %b.addr, align 8
  %61 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %60, i32 0, i32 1
  %62 = load i8*, i8** %61, align 8
  %63 = call i8* @nish_str_concat(i8* %59, i8* %62)
  %64 = call i8* @nish_str_concat(i8* %63, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %65 = load %struct.Failure$str*, %struct.Failure$str** %b.addr, align 8
  %66 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %65, i32 0, i32 8
  %67 = load i1, i1* %66, align 1
  %68 = select i1 %67, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.9 to i8*)
  %69 = call i8* @nish_str_concat(i8* %64, i8* %68)
  call void @nish_print(i8* %69)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$AppCode* @hidden$en$IoCode(%struct.Failure$en$IoCode* noundef nonnull readonly align 8 dereferenceable(72) nocapture %why) #1 {
entry:
  %0 = bitcast %struct.Failure$en$IoCode* %why to %struct.Error*
  %1 = call %struct.Failure$en$AppCode* @nish.failureWrap$en$AppCode(%struct.Error* %0, i32 0, i8* bitcast ({ i64, [12 x i8] }* @.str.10 to i8*), i1 false, i8* bitcast ({ i64, [47 x i8] }* @.str.11 to i8*))
  ret %struct.Failure$en$AppCode* %1
}

define internal noundef nonnull align 8 i8* @shown$en$AppCode(%struct.Failure$en$AppCode* noundef nonnull readonly align 8 dereferenceable(72) nocapture %f) #0 {
entry:
  %c.addr = alloca %struct.Error*, align 8
  %under.addr = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %f, i32 0, i32 2
  %1 = load %struct.Error*, %struct.Error** %0, align 8
  store %struct.Error* %1, %struct.Error** %c.addr, align 8
  %2 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %3 = icmp eq %struct.Error* %2, null
  br i1 %3, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %4 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %5 = getelementptr inbounds %struct.Error, %struct.Error* %4, i32 0, i32 1
  %6 = load i8*, i8** %5, align 8
  br label %cond.end

cond.end:
  %7 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.12 to i8*), %cond.true ], [ %6, %cond.false ]
  store i8* %7, i8** %under.addr, align 8
  %8 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %f, i32 0, i32 10
  %9 = load i32, i32* %8, align 4
  %10 = sext i32 %9 to i64
  %11 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.AppCode, i64 0, i64 %10
  %12 = load i8*, i8** %11, align 8
  %13 = call i8* @nish_str_concat(i8* %12, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %14 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %f, i32 0, i32 1
  %15 = load i8*, i8** %14, align 8
  %16 = call i8* @nish_str_concat(i8* %13, i8* %15)
  %17 = call i8* @nish_str_concat(i8* %16, i8* bitcast ({ i64, [5 x i8] }* @.str.14 to i8*))
  %18 = load i8*, i8** %under.addr, align 8
  %19 = call i8* @nish_str_concat(i8* %17, i8* %18)
  %20 = call i8* @nish_str_concat(i8* %19, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %21 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %f, i32 0, i32 8
  %22 = load i1, i1* %21, align 1
  %23 = select i1 %22, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.9 to i8*)
  %24 = call i8* @nish_str_concat(i8* %20, i8* %23)
  ret i8* %24
}

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$AppCode* @hidden$str(%struct.Failure$str* noundef nonnull readonly align 8 dereferenceable(80) nocapture %why) #1 {
entry:
  %0 = bitcast %struct.Failure$str* %why to %struct.Error*
  %1 = call %struct.Failure$en$AppCode* @nish.failureWrap$en$AppCode(%struct.Error* %0, i32 0, i8* bitcast ({ i64, [12 x i8] }* @.str.10 to i8*), i1 false, i8* bitcast ({ i64, [47 x i8] }* @.str.11 to i8*))
  ret %struct.Failure$en$AppCode* %1
}

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$AppCode* @hiddenToo$str(%struct.Failure$str* noundef nonnull readonly align 8 dereferenceable(80) nocapture %why) #1 {
entry:
  %0 = bitcast %struct.Failure$str* %why to %struct.Error*
  %1 = call %struct.Failure$en$AppCode* @nish.failureWrap$en$AppCode(%struct.Error* %0, i32 0, i8* bitcast ({ i64, [12 x i8] }* @.str.10 to i8*), i1 false, i8* bitcast ({ i64, [47 x i8] }* @.str.15 to i8*))
  ret %struct.Failure$en$AppCode* %1
}

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$AppCode* @hiddenToo$en$IoCode(%struct.Failure$en$IoCode* noundef nonnull readonly align 8 dereferenceable(72) nocapture %why) #1 {
entry:
  %0 = bitcast %struct.Failure$en$IoCode* %why to %struct.Error*
  %1 = call %struct.Failure$en$AppCode* @nish.failureWrap$en$AppCode(%struct.Error* %0, i32 0, i8* bitcast ({ i64, [12 x i8] }* @.str.10 to i8*), i1 false, i8* bitcast ({ i64, [47 x i8] }* @.str.15 to i8*))
  ret %struct.Failure$en$AppCode* %1
}

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$AppCode* @told$en$IoCode(%struct.Failure$en$IoCode* noundef nonnull readonly align 8 dereferenceable(72) nocapture %why) #1 {
entry:
  %0 = bitcast %struct.Failure$en$IoCode* %why to %struct.Error*
  %1 = call %struct.Failure$en$AppCode* @nish.failureWrap$en$AppCode(%struct.Error* %0, i32 0, i8* bitcast ({ i64, [12 x i8] }* @.str.10 to i8*), i1 true, i8* bitcast ({ i64, [47 x i8] }* @.str.16 to i8*))
  ret %struct.Failure$en$AppCode* %1
}

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$AppCode* @told$str(%struct.Failure$str* noundef nonnull readonly align 8 dereferenceable(80) nocapture %why) #1 {
entry:
  %0 = bitcast %struct.Failure$str* %why to %struct.Error*
  %1 = call %struct.Failure$en$AppCode* @nish.failureWrap$en$AppCode(%struct.Error* %0, i32 0, i8* bitcast ({ i64, [12 x i8] }* @.str.10 to i8*), i1 true, i8* bitcast ({ i64, [47 x i8] }* @.str.16 to i8*))
  ret %struct.Failure$en$AppCode* %1
}

define internal noundef nonnull align 8 dereferenceable(80) %struct.Failure$str* @coded$str(i8* noundef nonnull noalias readonly align 8 nocapture %why, i8* noundef nonnull noalias readonly align 8 %code) #1 {
entry:
  %0 = call %struct.Failure$str* @nish.failureWrapText$str$str(i8* %why, i8* %code, i8* bitcast ({ i64, [6 x i8] }* @.str.17 to i8*), i1 false, i8* bitcast ({ i64, [47 x i8] }* @.str.18 to i8*))
  ret %struct.Failure$str* %0
}

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$AppCode* @coded$en$AppCode(i8* noundef nonnull noalias readonly align 8 nocapture %why, i32 noundef %code) #1 {
entry:
  %0 = call %struct.Failure$en$AppCode* @nish.failureWrapText$str$en$AppCode(i8* %why, i32 %code, i8* bitcast ({ i64, [6 x i8] }* @.str.17 to i8*), i1 false, i8* bitcast ({ i64, [47 x i8] }* @.str.18 to i8*))
  ret %struct.Failure$en$AppCode* %0
}

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$AppCode* @codedToo$en$AppCode(i8* noundef nonnull noalias readonly align 8 nocapture %why, i32 noundef %code) #1 {
entry:
  %0 = call %struct.Failure$en$AppCode* @nish.failureWrapText$str$en$AppCode(i8* %why, i32 %code, i8* bitcast ({ i64, [6 x i8] }* @.str.17 to i8*), i1 true, i8* bitcast ({ i64, [47 x i8] }* @.str.19 to i8*))
  ret %struct.Failure$en$AppCode* %0
}

define internal noundef nonnull align 8 dereferenceable(80) %struct.Failure$str* @codedToo$str(i8* noundef nonnull noalias readonly align 8 nocapture %why, i8* noundef nonnull noalias readonly align 8 %code) #1 {
entry:
  %0 = call %struct.Failure$str* @nish.failureWrapText$str$str(i8* %why, i8* %code, i8* bitcast ({ i64, [6 x i8] }* @.str.17 to i8*), i1 true, i8* bitcast ({ i64, [47 x i8] }* @.str.19 to i8*))
  ret %struct.Failure$str* %0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal void @nish.Failure$str.constructor(%struct.Failure$str* noundef nonnull noalias align 8 dereferenceable(80) nocapture %this, i8* noundef nonnull noalias readonly align 8 %code, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %context, i1 noundef zeroext %timed, double noundef %time) #1 {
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

define internal void @nish.PlainError.constructor(%struct.PlainError* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause) #1 {
entry:
  %0 = getelementptr inbounds %struct.PlainError, %struct.PlainError* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [6 x i8] }* @.errname.PlainError to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.PlainError, %struct.PlainError* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.PlainError, %struct.PlainError* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Error* @nish.textError(i8* noundef nonnull noalias readonly align 8 %text) #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.PlainError*
  call void @nish.PlainError.constructor(%struct.PlainError* %1, i8* %text, %struct.Error* null)
  %2 = bitcast %struct.PlainError* %1 to %struct.Error*
  ret %struct.Error* %2
}

define internal void @nish.Failure$en$IoCode.constructor(%struct.Failure$en$IoCode* noundef nonnull noalias align 8 dereferenceable(72) nocapture %this, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %context, i1 noundef zeroext %timed, double noundef %time) #1 {
entry:
  %0 = getelementptr inbounds %struct.Failure$en$IoCode, %struct.Failure$en$IoCode* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.Failure$en$IoCode, %struct.Failure$en$IoCode* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.Failure$en$IoCode, %struct.Failure$en$IoCode* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  %3 = sext i32 %code to i64
  %4 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.IoCode, i64 0, i64 %3
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.Failure$en$IoCode, %struct.Failure$en$IoCode* %this, i32 0, i32 3
  store i8* %5, i8** %6, align 8
  %7 = getelementptr inbounds %struct.Failure$en$IoCode, %struct.Failure$en$IoCode* %this, i32 0, i32 4
  store i8* bitcast ({ i64, [7 x i8] }* @.errcode.IoCode to i8*), i8** %7, align 8
  %8 = getelementptr inbounds %struct.Failure$en$IoCode, %struct.Failure$en$IoCode* %this, i32 0, i32 5
  store i8* %location, i8** %8, align 8
  %9 = getelementptr inbounds %struct.Failure$en$IoCode, %struct.Failure$en$IoCode* %this, i32 0, i32 6
  store %struct.nish_array* %context, %struct.nish_array** %9, align 8
  %10 = getelementptr inbounds %struct.Failure$en$IoCode, %struct.Failure$en$IoCode* %this, i32 0, i32 7
  store double %time, double* %10, align 8
  %11 = getelementptr inbounds %struct.Failure$en$IoCode, %struct.Failure$en$IoCode* %this, i32 0, i32 8
  store i1 %shown, i1* %11, align 1
  %12 = getelementptr inbounds %struct.Failure$en$IoCode, %struct.Failure$en$IoCode* %this, i32 0, i32 9
  store i1 %timed, i1* %12, align 1
  %13 = getelementptr inbounds %struct.Failure$en$IoCode, %struct.Failure$en$IoCode* %this, i32 0, i32 10
  store i32 %code, i32* %13, align 4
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

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$IoCode* @nish.failureNew$en$IoCode(i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 72)
  %1 = bitcast i8* %0 to %struct.Failure$en$IoCode*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  call void @nish.Failure$en$IoCode.constructor(%struct.Failure$en$IoCode* %1, i32 %code, i8* %message, %struct.Error* null, i1 %shown, i8* %location, %struct.nish_array* %3, i1 false, double 0x0000000000000000)
  ret %struct.Failure$en$IoCode* %1
}

define internal noundef nonnull align 8 dereferenceable(80) %struct.Failure$str* @nish.failureNew$str(i8* noundef nonnull noalias readonly align 8 %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 80)
  %1 = bitcast i8* %0 to %struct.Failure$str*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  call void @nish.Failure$str.constructor(%struct.Failure$str* %1, i8* %code, i8* %message, %struct.Error* null, i1 %shown, i8* %location, %struct.nish_array* %3, i1 false, double 0x0000000000000000)
  ret %struct.Failure$str* %1
}

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$AppCode* @nish.failureWrap$en$AppCode(%struct.Error* noundef nonnull align 8 dereferenceable(24) %cause, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #1 {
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

define internal noundef nonnull align 8 dereferenceable(80) %struct.Failure$str* @nish.failureWrapText$str$str(i8* noundef nonnull noalias readonly align 8 %cause, i8* noundef nonnull noalias readonly align 8 %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 80)
  %1 = bitcast i8* %0 to %struct.Failure$str*
  %2 = call %struct.Error* @nish.textError(i8* %cause)
  %3 = call i8* @nish_alloc_struct(i64 24)
  %4 = bitcast i8* %3 to %struct.nish_array*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 1
  store i64 0, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 2
  store i8* null, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  call void @nish.Failure$str.constructor(%struct.Failure$str* %1, i8* %code, i8* %message, %struct.Error* %2, i1 %shown, i8* %location, %struct.nish_array* %4, i1 false, double 0x0000000000000000)
  ret %struct.Failure$str* %1
}

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$AppCode* @nish.failureWrapText$str$en$AppCode(i8* noundef nonnull noalias readonly align 8 %cause, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #1 {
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

define internal noundef nonnull align 8 i8* @nish.failureCodeText$str(i8* noundef nonnull noalias readonly align 8 nocapture %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.21 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$str(i8* noundef nonnull noalias readonly align 8 nocapture %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.21 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeText$en$IoCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.21 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$en$IoCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.21 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeText$en$AppCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.21 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$en$AppCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.21 to i8*)
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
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
