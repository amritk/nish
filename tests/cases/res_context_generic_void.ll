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

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.str* @one() #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.nish_result.i32.str*
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %1, i32 0, i32 0
  store i1 true, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %1, i32 0, i32 1
  store i32 5, i32* %3, align 4
  ret %struct.nish_result.i32.str* %1
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.void.str* @none() #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.nish_result.void.str*
  %2 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %1, i32 0, i32 0
  store i1 true, i1* %2, align 1
  ret %struct.nish_result.void.str* %1
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.str* @bad() #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.nish_result.i32.str*
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %1, i32 0, i32 0
  store i1 false, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %1, i32 0, i32 2
  store i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8** %3, align 8
  ret %struct.nish_result.i32.str* %1
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.void.str* @badVoid() #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.nish_result.void.str*
  %2 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %1, i32 0, i32 0
  store i1 false, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %1, i32 0, i32 1
  store i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8** %3, align 8
  ret %struct.nish_result.void.str* %1
}

define noundef i32 @nish_main() #1 {
entry:
  %a.addr = alloca %struct.nish_result.i32.$Failure$en$AppCode*, align 8
  %b.addr = alloca %struct.nish_result.void.$Failure$en$AppCode*, align 8
  %c.addr = alloca %struct.nish_result.i32.$Failure$en$AppCode*, align 8
  %d.addr = alloca %struct.nish_result.i32.$Failure$en$AppCode*, align 8
  %e.addr = alloca %struct.nish_result.i32.$Failure$str*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_result.i32.str* @one()
  %1 = call %struct.nish_result.i32.$Failure$en$AppCode* @relabel$i32(%struct.nish_result.i32.str* %0)
  store %struct.nish_result.i32.$Failure$en$AppCode* %1, %struct.nish_result.i32.$Failure$en$AppCode** %a.addr, align 8
  %2 = call %struct.nish_result.void.str* @none()
  %3 = call %struct.nish_result.void.$Failure$en$AppCode* @relabel$void(%struct.nish_result.void.str* %2)
  store %struct.nish_result.void.$Failure$en$AppCode* %3, %struct.nish_result.void.$Failure$en$AppCode** %b.addr, align 8
  %4 = call %struct.nish_result.i32.str* @bad()
  %5 = call %struct.nish_result.i32.$Failure$en$AppCode* @relabel$i32(%struct.nish_result.i32.str* %4)
  store %struct.nish_result.i32.$Failure$en$AppCode* %5, %struct.nish_result.i32.$Failure$en$AppCode** %c.addr, align 8
  %6 = load %struct.nish_result.i32.$Failure$en$AppCode*, %struct.nish_result.i32.$Failure$en$AppCode** %a.addr, align 8
  %7 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %6, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  br i1 %8, label %if.then, label %if.end

if.then:
  %9 = load %struct.nish_result.i32.$Failure$en$AppCode*, %struct.nish_result.i32.$Failure$en$AppCode** %a.addr, align 8
  %10 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %9, i32 0, i32 1
  %11 = load i32, i32* %10, align 4
  %12 = call i8* @nish_str_from_i32(i32 %11)
  call void @nish_print(i8* %12)
  br label %if.end

if.end:
  %13 = load %struct.nish_result.void.$Failure$en$AppCode*, %struct.nish_result.void.$Failure$en$AppCode** %b.addr, align 8
  %14 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %13, i32 0, i32 0
  %15 = load i1, i1* %14, align 1
  br i1 %15, label %if.then.1, label %if.end.1

if.then.1:
  call void @nish_print(i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  br label %if.end.1

if.end.1:
  %16 = load %struct.nish_result.i32.$Failure$en$AppCode*, %struct.nish_result.i32.$Failure$en$AppCode** %c.addr, align 8
  %17 = call i64 @nish_arena_mark()
  %18 = call i8* @said$i32(%struct.nish_result.i32.$Failure$en$AppCode* %16)
  %19 = call i8* @nish_arena_keep(i64 %17, i8* %18)
  call void @nish_print(i8* %19)
  %20 = call %struct.nish_result.void.str* @badVoid()
  %21 = call %struct.nish_result.void.$Failure$en$AppCode* @relabelToo$void(%struct.nish_result.void.str* %20)
  %22 = call i64 @nish_arena_mark()
  %23 = call i8* @said$void(%struct.nish_result.void.$Failure$en$AppCode* %21)
  %24 = call i8* @nish_arena_keep(i64 %22, i8* %23)
  call void @nish_print(i8* %24)
  %25 = call %struct.nish_result.void.str* @none()
  %26 = call %struct.nish_result.void.$Failure$en$AppCode* @relabelToo$void(%struct.nish_result.void.str* %25)
  %27 = call i64 @nish_arena_mark()
  %28 = call i8* @said$void(%struct.nish_result.void.$Failure$en$AppCode* %26)
  %29 = call i8* @nish_arena_keep(i64 %27, i8* %28)
  call void @nish_print(i8* %29)
  %30 = call %struct.nish_result.i32.str* @one()
  %31 = call %struct.nish_result.i32.$Failure$en$AppCode* @relabelToo$i32(%struct.nish_result.i32.str* %30)
  store %struct.nish_result.i32.$Failure$en$AppCode* %31, %struct.nish_result.i32.$Failure$en$AppCode** %d.addr, align 8
  %32 = load %struct.nish_result.i32.$Failure$en$AppCode*, %struct.nish_result.i32.$Failure$en$AppCode** %d.addr, align 8
  %33 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %32, i32 0, i32 0
  %34 = load i1, i1* %33, align 1
  br i1 %34, label %if.then.2, label %if.end.2

if.then.2:
  %35 = load %struct.nish_result.i32.$Failure$en$AppCode*, %struct.nish_result.i32.$Failure$en$AppCode** %d.addr, align 8
  %36 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %35, i32 0, i32 1
  %37 = load i32, i32* %36, align 4
  %38 = call i8* @nish_str_from_i32(i32 %37)
  call void @nish_print(i8* %38)
  br label %if.end.2

if.end.2:
  %39 = call %struct.nish_result.i32.str* @bad()
  %40 = call %struct.nish_result.i32.$Failure$en$AppCode* @relabelToo$i32(%struct.nish_result.i32.str* %39)
  %41 = call i64 @nish_arena_mark()
  %42 = call i8* @said$i32(%struct.nish_result.i32.$Failure$en$AppCode* %40)
  %43 = call i8* @nish_arena_keep(i64 %41, i8* %42)
  call void @nish_print(i8* %43)
  %44 = call %struct.nish_result.void.str* @badVoid()
  %45 = call %struct.nish_result.void.$Failure$en$AppCode* @recoded$void$en$AppCode(%struct.nish_result.void.str* %44, i32 0)
  %46 = call i64 @nish_arena_mark()
  %47 = call i8* @said$void(%struct.nish_result.void.$Failure$en$AppCode* %45)
  %48 = call i8* @nish_arena_keep(i64 %46, i8* %47)
  call void @nish_print(i8* %48)
  %49 = call %struct.nish_result.i32.str* @bad()
  %50 = call %struct.nish_result.i32.$Failure$str* @recoded$i32$str(%struct.nish_result.i32.str* %49, i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*))
  store %struct.nish_result.i32.$Failure$str* %50, %struct.nish_result.i32.$Failure$str** %e.addr, align 8
  %51 = load %struct.nish_result.i32.$Failure$str*, %struct.nish_result.i32.$Failure$str** %e.addr, align 8
  %52 = getelementptr inbounds %struct.nish_result.i32.$Failure$str, %struct.nish_result.i32.$Failure$str* %51, i32 0, i32 0
  %53 = load i1, i1* %52, align 1
  br i1 %53, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %54 = load %struct.nish_result.i32.$Failure$str*, %struct.nish_result.i32.$Failure$str** %e.addr, align 8
  %55 = getelementptr inbounds %struct.nish_result.i32.$Failure$str, %struct.nish_result.i32.$Failure$str* %54, i32 0, i32 2
  %56 = load %struct.Failure$str*, %struct.Failure$str** %55, align 8
  %57 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %56, i32 0, i32 10
  %58 = load i8*, i8** %57, align 8
  br label %cond.end

cond.end:
  %59 = phi i8* [ bitcast ({ i64, [3 x i8] }* @.str.4 to i8*), %cond.true ], [ %58, %cond.false ]
  call void @nish_print(i8* %59)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.$Failure$en$AppCode* @relabel$i32(%struct.nish_result.i32.str* noundef nonnull align 8 dereferenceable(16) readonly nocapture %r) #0 {
entry:
  %0 = call %struct.nish_result.i32.$Failure$en$AppCode* @nish.resultContextText$i32$en$AppCode(%struct.nish_result.i32.str* %r, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i1 false, i8* bitcast ({ i64, [45 x i8] }* @.str.6 to i8*))
  ret %struct.nish_result.i32.$Failure$en$AppCode* %0
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.void.$Failure$en$AppCode* @relabel$void(%struct.nish_result.void.str* noundef nonnull align 8 dereferenceable(16) readonly nocapture %r) #0 {
entry:
  %0 = call %struct.nish_result.void.$Failure$en$AppCode* @nish.resultContextTextVoid$en$AppCode(%struct.nish_result.void.str* %r, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i1 false, i8* bitcast ({ i64, [45 x i8] }* @.str.6 to i8*))
  ret %struct.nish_result.void.$Failure$en$AppCode* %0
}

define internal noundef nonnull align 8 i8* @said$i32(%struct.nish_result.i32.$Failure$en$AppCode* noundef nonnull align 8 dereferenceable(16) readonly nocapture %r) #1 {
entry:
  %c.addr = alloca %struct.Error*, align 8
  %0 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  br i1 %1, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [3 x i8] }* @.str.4 to i8*)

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
  %13 = call i8* @nish_str_concat(i8* %12, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %14 = getelementptr inbounds %struct.nish_result.i32.$Failure$en$AppCode, %struct.nish_result.i32.$Failure$en$AppCode* %r, i32 0, i32 2
  %15 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %14, align 8
  %16 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %15, i32 0, i32 1
  %17 = load i8*, i8** %16, align 8
  %18 = call i8* @nish_str_concat(i8* %13, i8* %17)
  %19 = call i8* @nish_str_concat(i8* %18, i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*))
  %20 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %21 = icmp eq %struct.Error* %20, null
  br i1 %21, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %22 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %23 = getelementptr inbounds %struct.Error, %struct.Error* %22, i32 0, i32 1
  %24 = load i8*, i8** %23, align 8
  br label %cond.end

cond.end:
  %25 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), %cond.true ], [ %24, %cond.false ]
  %26 = call i8* @nish_str_concat(i8* %19, i8* %25)
  ret i8* %26
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.void.$Failure$en$AppCode* @relabelToo$void(%struct.nish_result.void.str* noundef nonnull align 8 dereferenceable(16) readonly nocapture %r) #0 {
entry:
  %0 = call %struct.nish_result.void.$Failure$en$AppCode* @nish.resultContextTextVoid$en$AppCode(%struct.nish_result.void.str* %r, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i1 false, i8* bitcast ({ i64, [45 x i8] }* @.str.11 to i8*))
  ret %struct.nish_result.void.$Failure$en$AppCode* %0
}

define internal noundef nonnull align 8 i8* @said$void(%struct.nish_result.void.$Failure$en$AppCode* noundef nonnull align 8 dereferenceable(16) readonly nocapture %r) #1 {
entry:
  %c.addr = alloca %struct.Error*, align 8
  %0 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  br i1 %1, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [3 x i8] }* @.str.4 to i8*)

if.end:
  %2 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %r, i32 0, i32 1
  %3 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %2, align 8
  %4 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %3, i32 0, i32 2
  %5 = load %struct.Error*, %struct.Error** %4, align 8
  store %struct.Error* %5, %struct.Error** %c.addr, align 8
  %6 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %r, i32 0, i32 1
  %7 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %6, align 8
  %8 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %7, i32 0, i32 10
  %9 = load i32, i32* %8, align 4
  %10 = sext i32 %9 to i64
  %11 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.AppCode, i64 0, i64 %10
  %12 = load i8*, i8** %11, align 8
  %13 = call i8* @nish_str_concat(i8* %12, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %14 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %r, i32 0, i32 1
  %15 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %14, align 8
  %16 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %15, i32 0, i32 1
  %17 = load i8*, i8** %16, align 8
  %18 = call i8* @nish_str_concat(i8* %13, i8* %17)
  %19 = call i8* @nish_str_concat(i8* %18, i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*))
  %20 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %21 = icmp eq %struct.Error* %20, null
  br i1 %21, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %22 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %23 = getelementptr inbounds %struct.Error, %struct.Error* %22, i32 0, i32 1
  %24 = load i8*, i8** %23, align 8
  br label %cond.end

cond.end:
  %25 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), %cond.true ], [ %24, %cond.false ]
  %26 = call i8* @nish_str_concat(i8* %19, i8* %25)
  ret i8* %26
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.$Failure$en$AppCode* @relabelToo$i32(%struct.nish_result.i32.str* noundef nonnull align 8 dereferenceable(16) readonly nocapture %r) #0 {
entry:
  %0 = call %struct.nish_result.i32.$Failure$en$AppCode* @nish.resultContextText$i32$en$AppCode(%struct.nish_result.i32.str* %r, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i1 false, i8* bitcast ({ i64, [45 x i8] }* @.str.11 to i8*))
  ret %struct.nish_result.i32.$Failure$en$AppCode* %0
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.void.$Failure$en$AppCode* @recoded$void$en$AppCode(%struct.nish_result.void.str* noundef nonnull align 8 dereferenceable(16) readonly nocapture %r, i32 noundef %code) #0 {
entry:
  %0 = call %struct.nish_result.void.$Failure$en$AppCode* @nish.resultContextTextVoid$en$AppCode(%struct.nish_result.void.str* %r, i32 %code, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i1 false, i8* bitcast ({ i64, [45 x i8] }* @.str.12 to i8*))
  ret %struct.nish_result.void.$Failure$en$AppCode* %0
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.$Failure$str* @recoded$i32$str(%struct.nish_result.i32.str* noundef nonnull align 8 dereferenceable(16) readonly nocapture %r, i8* noundef nonnull noalias readonly align 8 %code) #0 {
entry:
  %0 = call %struct.nish_result.i32.$Failure$str* @nish.resultContextText$i32$str(%struct.nish_result.i32.str* %r, i8* %code, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i1 false, i8* bitcast ({ i64, [45 x i8] }* @.str.12 to i8*))
  ret %struct.nish_result.i32.$Failure$str* %0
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

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.void.$Failure$en$AppCode* @nish.resultContextTextVoid$en$AppCode(%struct.nish_result.void.str* noundef nonnull align 8 dereferenceable(16) readonly nocapture %r, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  br i1 %1, label %if.then, label %if.end

if.then:
  %2 = call i8* @nish_alloc_struct(i64 16)
  %3 = bitcast i8* %2 to %struct.nish_result.void.$Failure$en$AppCode*
  %4 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %3, i32 0, i32 0
  store i1 true, i1* %4, align 1
  ret %struct.nish_result.void.$Failure$en$AppCode* %3

if.end:
  %5 = call i8* @nish_alloc_struct(i64 72)
  %6 = bitcast i8* %5 to %struct.Failure$en$AppCode*
  %7 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %r, i32 0, i32 1
  %8 = load i8*, i8** %7, align 8
  %9 = call %struct.Error* @nish.textError(i8* %8)
  %10 = call i8* @nish_alloc_struct(i64 24)
  %11 = bitcast i8* %10 to %struct.nish_array*
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 0
  store i64 0, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 1
  store i64 0, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 2
  store i8* null, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  call void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* %6, i32 %code, i8* %message, %struct.Error* %9, i1 %shown, i8* %location, %struct.nish_array* %11, i1 false, double 0x0000000000000000)
  %15 = call i8* @nish_alloc_struct(i64 16)
  %16 = bitcast i8* %15 to %struct.nish_result.void.$Failure$en$AppCode*
  %17 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %16, i32 0, i32 0
  store i1 false, i1* %17, align 1
  %18 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %16, i32 0, i32 1
  store %struct.Failure$en$AppCode* %6, %struct.Failure$en$AppCode** %18, align 8
  ret %struct.nish_result.void.$Failure$en$AppCode* %16
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.$Failure$str* @nish.resultContextText$i32$str(%struct.nish_result.i32.str* noundef nonnull align 8 dereferenceable(16) readonly nocapture %r, i8* noundef nonnull noalias readonly align 8 %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  br i1 %1, label %if.then, label %if.end

if.then:
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %r, i32 0, i32 1
  %3 = load i32, i32* %2, align 4
  %4 = call i8* @nish_alloc_struct(i64 16)
  %5 = bitcast i8* %4 to %struct.nish_result.i32.$Failure$str*
  %6 = getelementptr inbounds %struct.nish_result.i32.$Failure$str, %struct.nish_result.i32.$Failure$str* %5, i32 0, i32 0
  store i1 true, i1* %6, align 1
  %7 = getelementptr inbounds %struct.nish_result.i32.$Failure$str, %struct.nish_result.i32.$Failure$str* %5, i32 0, i32 1
  store i32 %3, i32* %7, align 4
  ret %struct.nish_result.i32.$Failure$str* %5

if.end:
  %8 = call i8* @nish_alloc_struct(i64 80)
  %9 = bitcast i8* %8 to %struct.Failure$str*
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
  call void @nish.Failure$str.constructor(%struct.Failure$str* %9, i8* %code, i8* %message, %struct.Error* %12, i1 %shown, i8* %location, %struct.nish_array* %14, i1 false, double 0x0000000000000000)
  %18 = call i8* @nish_alloc_struct(i64 16)
  %19 = bitcast i8* %18 to %struct.nish_result.i32.$Failure$str*
  %20 = getelementptr inbounds %struct.nish_result.i32.$Failure$str, %struct.nish_result.i32.$Failure$str* %19, i32 0, i32 0
  store i1 false, i1* %20, align 1
  %21 = getelementptr inbounds %struct.nish_result.i32.$Failure$str, %struct.nish_result.i32.$Failure$str* %19, i32 0, i32 2
  store %struct.Failure$str* %9, %struct.Failure$str** %21, align 8
  ret %struct.nish_result.i32.$Failure$str* %19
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
