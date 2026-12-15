%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.Failure$str = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i8* }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"IO\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"disk\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"tests/cases/failure_time_stamp.ts:6:17\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"EOF\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"short read\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"tests/cases/failure_time_stamp.ts:7:16\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"file\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a.txt\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"=\00" }, align 8
@.errname.std.Failure = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Failure\00" }, align 8
@.errcode.string = linkonce_odr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"string\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #4
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare double @nish_date_now() #1
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #5 {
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
  %inner.addr = alloca %struct.Failure$str*, align 8
  %base.addr = alloca %struct.Failure$str*, align 8
  %stamped.addr = alloca %struct.Failure$str*, align 8
  %field.addr = alloca %struct.FailureField*, align 8
  %forof.idx = alloca i64, align 8
  %cause.addr = alloca %struct.Error*, align 8
  %kept.addr = alloca i1, align 1
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.Failure$str* @nish.failureNew$str(i8* bitcast ({ i64, [3 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i1 false, i8* bitcast ({ i64, [39 x i8] }* @.str.2 to i8*))
  store %struct.Failure$str* %0, %struct.Failure$str** %inner.addr, align 8
  %1 = load %struct.Failure$str*, %struct.Failure$str** %inner.addr, align 8
  %2 = bitcast %struct.Failure$str* %1 to %struct.Error*
  %3 = call %struct.Failure$str* @nish.failureWrap$str(%struct.Error* %2, i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [11 x i8] }* @.str.4 to i8*), i1 true, i8* bitcast ({ i64, [39 x i8] }* @.str.5 to i8*))
  %4 = call %struct.Failure$str* @nish.failureWithContext$str(%struct.Failure$str* %3, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*))
  store %struct.Failure$str* %4, %struct.Failure$str** %base.addr, align 8
  %5 = load %struct.Failure$str*, %struct.Failure$str** %base.addr, align 8
  %6 = call %struct.Failure$str* @nish.failureWithTime$str(%struct.Failure$str* %5)
  store %struct.Failure$str* %6, %struct.Failure$str** %stamped.addr, align 8
  %7 = load %struct.Failure$str*, %struct.Failure$str** %base.addr, align 8
  %8 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %7, i32 0, i32 9
  %9 = load i1, i1* %8, align 1
  %10 = select i1 %9, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.9 to i8*)
  %11 = call i8* @nish_str_concat(i8* %10, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*))
  %12 = load %struct.Failure$str*, %struct.Failure$str** %stamped.addr, align 8
  %13 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %12, i32 0, i32 9
  %14 = load i1, i1* %13, align 1
  %15 = select i1 %14, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.9 to i8*)
  %16 = call i8* @nish_str_concat(i8* %11, i8* %15)
  %17 = call i8* @nish_str_concat(i8* %16, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*))
  %18 = load %struct.Failure$str*, %struct.Failure$str** %stamped.addr, align 8
  %19 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %18, i32 0, i32 10
  %20 = load i8*, i8** %19, align 8
  %21 = call i8* @nish_str_concat(i8* %17, i8* %20)
  %22 = call i8* @nish_str_concat(i8* %21, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*))
  %23 = load %struct.Failure$str*, %struct.Failure$str** %stamped.addr, align 8
  %24 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %23, i32 0, i32 1
  %25 = load i8*, i8** %24, align 8
  %26 = call i8* @nish_str_concat(i8* %22, i8* %25)
  %27 = call i8* @nish_str_concat(i8* %26, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*))
  %28 = load %struct.Failure$str*, %struct.Failure$str** %stamped.addr, align 8
  %29 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %28, i32 0, i32 8
  %30 = load i1, i1* %29, align 1
  %31 = select i1 %30, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.9 to i8*)
  %32 = call i8* @nish_str_concat(i8* %27, i8* %31)
  call void @nish_print(i8* %32)
  %33 = load %struct.Failure$str*, %struct.Failure$str** %stamped.addr, align 8
  %34 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %33, i32 0, i32 6
  %35 = load %struct.nish_array*, %struct.nish_array** %34, align 8, !nonnull !0, !dereferenceable !1, !align !2
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %36 = load i64, i64* %forof.idx, align 8
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 0
  %38 = load i64, i64* %37, align 8, !alias.scope !6, !noalias !7, !tbaa !13
  %39 = icmp ult i64 %36, %38
  br i1 %39, label %forof.body, label %forof.end

forof.body:
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 2
  %41 = load i8*, i8** %40, align 8, !alias.scope !6, !noalias !7, !tbaa !14
  %42 = bitcast i8* %41 to %struct.FailureField**
  %43 = getelementptr inbounds %struct.FailureField*, %struct.FailureField** %42, i64 %36
  %44 = load %struct.FailureField*, %struct.FailureField** %43, align 8, !alias.scope !7, !noalias !6, !tbaa !16
  store %struct.FailureField* %44, %struct.FailureField** %field.addr, align 8
  %45 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %46 = load i8*, i8** %45, align 8
  %47 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %48 = load i64, i64* %47, align 8
  %49 = load %struct.FailureField*, %struct.FailureField** %field.addr, align 8
  %50 = getelementptr inbounds %struct.FailureField, %struct.FailureField* %49, i32 0, i32 0
  %51 = load i8*, i8** %50, align 8, !tbaa !19
  %52 = call i8* @nish_str_concat(i8* %51, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*))
  %53 = load %struct.FailureField*, %struct.FailureField** %field.addr, align 8
  %54 = getelementptr inbounds %struct.FailureField, %struct.FailureField* %53, i32 0, i32 1
  %55 = load i8*, i8** %54, align 8, !tbaa !20
  %56 = call i8* @nish_str_concat(i8* %52, i8* %55)
  call void @nish_print(i8* %56)
  %57 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %58 = load i8*, i8** %57, align 8
  %59 = icmp eq i8* %58, %46
  br i1 %59, label %pass.rewind, label %pass.free

pass.rewind:
  %60 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %48, i64* %60, align 8
  br label %pass.done

pass.free:
  %61 = ptrtoint i8* %46 to i64
  %62 = add i64 %61, %48
  call void @nish_arena_release(i64 %62)
  br label %pass.done

pass.done:
  br label %forof.inc

forof.inc:
  %63 = load i64, i64* %forof.idx, align 8
  %64 = add i64 %63, 1
  store i64 %64, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %65 = load %struct.Failure$str*, %struct.Failure$str** %stamped.addr, align 8
  %66 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %65, i32 0, i32 2
  %67 = load %struct.Error*, %struct.Error** %66, align 8
  store %struct.Error* %67, %struct.Error** %cause.addr, align 8
  %68 = load %struct.Error*, %struct.Error** %cause.addr, align 8
  %69 = icmp ne %struct.Error* %68, null
  br i1 %69, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %70 = load %struct.Error*, %struct.Error** %cause.addr, align 8
  %71 = load %struct.Failure$str*, %struct.Failure$str** %inner.addr, align 8
  %72 = bitcast %struct.Failure$str* %71 to %struct.Error*
  %73 = icmp eq %struct.Error* %70, %72
  br label %land.end.2

land.end.2:
  %74 = phi i1 [ false, %forof.end ], [ %73, %land.rhs.2 ]
  br i1 %74, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %75 = load %struct.Failure$str*, %struct.Failure$str** %stamped.addr, align 8
  %76 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %75, i32 0, i32 5
  %77 = load i8*, i8** %76, align 8
  %78 = load %struct.Failure$str*, %struct.Failure$str** %base.addr, align 8
  %79 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %78, i32 0, i32 5
  %80 = load i8*, i8** %79, align 8
  %81 = call zeroext i1 @nish_str_eq(i8* %77, i8* %80)
  br label %land.end.1

land.end.1:
  %82 = phi i1 [ false, %land.end.2 ], [ %81, %land.rhs.1 ]
  br i1 %82, label %land.rhs, label %land.end

land.rhs:
  %83 = load %struct.Failure$str*, %struct.Failure$str** %stamped.addr, align 8
  %84 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %83, i32 0, i32 6
  %85 = load %struct.nish_array*, %struct.nish_array** %84, align 8, !nonnull !0, !dereferenceable !1, !align !2
  %86 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %85, i64 0, i32 0
  %87 = load i64, i64* %86, align 8, !alias.scope !6, !noalias !7, !tbaa !13
  %88 = trunc i64 %87 to i32
  %89 = icmp eq i32 %88, 1
  br label %land.end

land.end:
  %90 = phi i1 [ false, %land.end.1 ], [ %89, %land.rhs ]
  store i1 %90, i1* %kept.addr, align 1
  %91 = load i1, i1* %kept.addr, align 1
  br i1 %91, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %92 = load %struct.Failure$str*, %struct.Failure$str** %stamped.addr, align 8
  %93 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %92, i32 0, i32 7
  %94 = load double, double* %93, align 8
  %95 = fcmp ogt double %94, 0x4278BCFE56800000
  br label %land.end.4

land.end.4:
  %96 = phi i1 [ false, %land.end ], [ %95, %land.rhs.4 ]
  br i1 %96, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %97 = load %struct.Failure$str*, %struct.Failure$str** %base.addr, align 8
  %98 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %97, i32 0, i32 7
  %99 = load double, double* %98, align 8
  %100 = fcmp oeq double %99, 0x0000000000000000
  br label %land.end.3

land.end.3:
  %101 = phi i1 [ false, %land.end.4 ], [ %100, %land.rhs.3 ]
  br i1 %101, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %102 = phi i32 [ 0, %cond.true ], [ 1, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %102
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal void @nish.FailureField.constructor(%struct.FailureField* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, i8* noundef nonnull noalias readonly align 8 %key, i8* noundef nonnull noalias readonly align 8 %value) #1 {
entry:
  %0 = getelementptr inbounds %struct.FailureField, %struct.FailureField* %this, i32 0, i32 0
  store i8* %key, i8** %0, align 8, !tbaa !19
  %1 = getelementptr inbounds %struct.FailureField, %struct.FailureField* %this, i32 0, i32 1
  store i8* %value, i8** %1, align 8, !tbaa !20
  ret void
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

define internal noundef nonnull align 8 dereferenceable(80) %struct.Failure$str* @nish.failureNew$str(i8* noundef nonnull noalias readonly align 8 %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 80)
  %1 = bitcast i8* %0 to %struct.Failure$str*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !6, !noalias !7, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !6, !noalias !7, !tbaa !21
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !6, !noalias !7, !tbaa !14
  call void @nish.Failure$str.constructor(%struct.Failure$str* %1, i8* %code, i8* %message, %struct.Error* null, i1 %shown, i8* %location, %struct.nish_array* %3, i1 false, double 0x0000000000000000)
  ret %struct.Failure$str* %1
}

define internal noundef nonnull align 8 dereferenceable(80) %struct.Failure$str* @nish.failureWrap$str(%struct.Error* noundef nonnull align 8 dereferenceable(24) %cause, i8* noundef nonnull noalias readonly align 8 %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 80)
  %1 = bitcast i8* %0 to %struct.Failure$str*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !6, !noalias !7, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !6, !noalias !7, !tbaa !21
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !6, !noalias !7, !tbaa !14
  call void @nish.Failure$str.constructor(%struct.Failure$str* %1, i8* %code, i8* %message, %struct.Error* %cause, i1 %shown, i8* %location, %struct.nish_array* %3, i1 false, double 0x0000000000000000)
  ret %struct.Failure$str* %1
}

define internal noundef nonnull align 8 dereferenceable(80) %struct.Failure$str* @nish.failureWithContext$str(%struct.Failure$str* noundef nonnull readonly align 8 dereferenceable(80) nocapture %e, i8* noundef nonnull noalias readonly align 8 %key, i8* noundef nonnull noalias readonly align 8 %value) #0 {
entry:
  %context.addr = alloca %struct.nish_array*, align 8
  %field.addr = alloca %struct.FailureField*, align 8
  %forof.idx = alloca i64, align 8
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !6, !noalias !7, !tbaa !13
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !6, !noalias !7, !tbaa !21
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !6, !noalias !7, !tbaa !14
  store %struct.nish_array* %1, %struct.nish_array** %context.addr, align 8
  %5 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %e, i32 0, i32 6
  %6 = load %struct.nish_array*, %struct.nish_array** %5, align 8, !nonnull !0, !dereferenceable !1, !align !2
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %7 = load i64, i64* %forof.idx, align 8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !6, !noalias !7, !tbaa !13
  %10 = icmp ult i64 %7, %9
  br i1 %10, label %forof.body, label %forof.end

forof.body:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !6, !noalias !7, !tbaa !14
  %13 = bitcast i8* %12 to %struct.FailureField**
  %14 = getelementptr inbounds %struct.FailureField*, %struct.FailureField** %13, i64 %7
  %15 = load %struct.FailureField*, %struct.FailureField** %14, align 8, !alias.scope !7, !noalias !6, !tbaa !16
  store %struct.FailureField* %15, %struct.FailureField** %field.addr, align 8
  %16 = load %struct.nish_array*, %struct.nish_array** %context.addr, align 8
  %17 = load %struct.FailureField*, %struct.FailureField** %field.addr, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !6, !noalias !7, !tbaa !13
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 1
  %21 = load i64, i64* %20, align 8, !alias.scope !6, !noalias !7, !tbaa !21
  %22 = icmp eq i64 %19, %21
  br i1 %22, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %16, i64 8)
  br label %push.store

push.store:
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !6, !noalias !7, !tbaa !14
  %25 = bitcast i8* %24 to %struct.FailureField**
  %26 = getelementptr inbounds %struct.FailureField*, %struct.FailureField** %25, i64 %19
  store %struct.FailureField* %17, %struct.FailureField** %26, align 8, !alias.scope !7, !noalias !6, !tbaa !16
  %27 = add i64 %19, 1
  store i64 %27, i64* %18, align 8, !alias.scope !6, !noalias !7, !tbaa !13
  %28 = trunc i64 %27 to i32
  br label %forof.inc

forof.inc:
  %29 = load i64, i64* %forof.idx, align 8
  %30 = add i64 %29, 1
  store i64 %30, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %31 = load %struct.nish_array*, %struct.nish_array** %context.addr, align 8
  %32 = call i8* @nish_alloc_struct(i64 16)
  %33 = bitcast i8* %32 to %struct.FailureField*
  call void @nish.FailureField.constructor(%struct.FailureField* %33, i8* %key, i8* %value)
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  %35 = load i64, i64* %34, align 8, !alias.scope !6, !noalias !7, !tbaa !13
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 1
  %37 = load i64, i64* %36, align 8, !alias.scope !6, !noalias !7, !tbaa !21
  %38 = icmp eq i64 %35, %37
  br i1 %38, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %31, i64 8)
  br label %push.store.1

push.store.1:
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 2
  %40 = load i8*, i8** %39, align 8, !alias.scope !6, !noalias !7, !tbaa !14
  %41 = bitcast i8* %40 to %struct.FailureField**
  %42 = getelementptr inbounds %struct.FailureField*, %struct.FailureField** %41, i64 %35
  store %struct.FailureField* %33, %struct.FailureField** %42, align 8, !alias.scope !7, !noalias !6, !tbaa !16
  %43 = add i64 %35, 1
  store i64 %43, i64* %34, align 8, !alias.scope !6, !noalias !7, !tbaa !13
  %44 = trunc i64 %43 to i32
  %45 = call i8* @nish_alloc_struct(i64 80)
  %46 = bitcast i8* %45 to %struct.Failure$str*
  %47 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %e, i32 0, i32 10
  %48 = load i8*, i8** %47, align 8
  %49 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %e, i32 0, i32 1
  %50 = load i8*, i8** %49, align 8
  %51 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %e, i32 0, i32 2
  %52 = load %struct.Error*, %struct.Error** %51, align 8
  %53 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %e, i32 0, i32 8
  %54 = load i1, i1* %53, align 1
  %55 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %e, i32 0, i32 5
  %56 = load i8*, i8** %55, align 8
  %57 = load %struct.nish_array*, %struct.nish_array** %context.addr, align 8
  %58 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %e, i32 0, i32 9
  %59 = load i1, i1* %58, align 1
  %60 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %e, i32 0, i32 7
  %61 = load double, double* %60, align 8
  call void @nish.Failure$str.constructor(%struct.Failure$str* %46, i8* %48, i8* %50, %struct.Error* %52, i1 %54, i8* %56, %struct.nish_array* %57, i1 %59, double %61)
  ret %struct.Failure$str* %46
}

define internal noundef nonnull align 8 dereferenceable(80) %struct.Failure$str* @nish.failureWithTime$str(%struct.Failure$str* noundef nonnull readonly align 8 dereferenceable(80) nocapture %e) #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 80)
  %1 = bitcast i8* %0 to %struct.Failure$str*
  %2 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %e, i32 0, i32 10
  %3 = load i8*, i8** %2, align 8
  %4 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %e, i32 0, i32 1
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %e, i32 0, i32 2
  %7 = load %struct.Error*, %struct.Error** %6, align 8
  %8 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %e, i32 0, i32 8
  %9 = load i1, i1* %8, align 1
  %10 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %e, i32 0, i32 5
  %11 = load i8*, i8** %10, align 8
  %12 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %e, i32 0, i32 6
  %13 = load %struct.nish_array*, %struct.nish_array** %12, align 8, !nonnull !0, !dereferenceable !1, !align !2
  %14 = call double @nish_date_now()
  call void @nish.Failure$str.constructor(%struct.Failure$str* %1, i8* %3, i8* %5, %struct.Error* %7, i1 %9, i8* %11, %struct.nish_array* %13, i1 true, double %14)
  ret %struct.Failure$str* %1
}

define internal noundef nonnull align 8 i8* @nish.failureCodeText$str(i8* noundef nonnull noalias readonly align 8 nocapture %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.12 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$str(i8* noundef nonnull noalias readonly align 8 nocapture %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.12 to i8*)
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!22, !23, !24, !25, !26}
!0 = !{}
!1 = !{i64 24}
!2 = !{i64 8}
!3 = !{!"nish array"}
!4 = !{!"header", !3}
!5 = !{!"elements", !3}
!6 = !{!4}
!7 = !{!5}
!8 = !{!"nish TBAA"}
!9 = !{!"omnipotent char", !8, i64 0}
!10 = !{!"header i64", !9, i64 0}
!11 = !{!"header ptr", !9, i64 0}
!12 = !{!"array header", !10, i64 0, !10, i64 8, !11, i64 16}
!13 = !{!12, !10, i64 0}
!14 = !{!12, !11, i64 16}
!15 = !{!"element ptr", !9, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{!"ptr", !9, i64 0}
!18 = !{!"FailureField", !17, i64 0, !17, i64 8}
!19 = !{!18, !17, i64 0}
!20 = !{!18, !17, i64 8}
!21 = !{!12, !10, i64 8}
!22 = !{i32 8, !"cf-protection-branch", i32 1}
!23 = !{i32 8, !"cf-protection-return", i32 1}
!24 = !{i32 8, !"branch-target-enforcement", i32 1}
!25 = !{i32 8, !"sign-return-address", i32 1}
!26 = !{i32 4, !"probe-stack", !"inline-asm"}
