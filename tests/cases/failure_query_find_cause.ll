%struct.DbError = type { i8*, i8*, %struct.Error*, i8* }
%struct.NetError = type { i8*, i8*, %struct.Error* }
%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.Failure$en$IoCode = type { i8*, i8*, %struct.Error*, i8*, i8*, i32, i1, i8*, %struct.nish_array*, i1, double }
%struct.Failure$en$AppCode = type { i8*, i8*, %struct.Error*, i8*, i8*, i32, i1, i8*, %struct.nish_array*, i1, double }
%struct.Failure$str = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, i1, i8*, %struct.nish_array*, i1, double }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.errname.DbError = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"DbError\00" }, align 8
@.str.0 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"no file\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"tests/cases/failure_query_find_cause.ts:28:14\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"query failed\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"users\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"user missing\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"tests/cases/failure_query_find_cause.ts:30:15\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"NOT_FOUND\00" }, align 8
@.enumstr.AppCode = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [10 x i8] }* @.str.8 to i8*)], align 8
@.str.9 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"ENOENT\00" }, align 8
@.enumstr.IoCode = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [7 x i8] }* @.str.9 to i8*)], align 8
@.str.10 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"plain\00" }, align 8
@.errname.std.Failure = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Failure\00" }, align 8
@.errcode.IoCode = linkonce_odr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"IoCode\00" }, align 8
@.errcode.AppCode = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"AppCode\00" }, align 8
@.errcode.string = linkonce_odr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"string\00" }, align 8
@.errname.NetError = linkonce_odr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"NetError\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0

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

define internal void @DbError.constructor(%struct.DbError* noundef nonnull noalias align 8 dereferenceable(32) nocapture %this, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause, i8* noundef nonnull noalias readonly align 8 %table) #0 {
entry:
  %0 = getelementptr inbounds %struct.DbError, %struct.DbError* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.errname.DbError to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.DbError, %struct.DbError* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.DbError, %struct.DbError* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  %3 = getelementptr inbounds %struct.DbError, %struct.DbError* %this, i32 0, i32 3
  store i8* %table, i8** %3, align 8
  ret void
}

define noundef i32 @nish_main() #1 {
entry:
  %io.addr = alloca %struct.Failure$en$IoCode*, align 8
  %db.addr = alloca %struct.DbError*, align 8
  %top.addr = alloca %struct.Failure$en$AppCode*, align 8
  %found.addr = alloca %struct.DbError*, align 8
  %app.addr = alloca %struct.Failure$en$AppCode*, align 8
  %deep.addr = alloca %struct.Failure$en$IoCode*, align 8
  %raw.addr = alloca %struct.Failure$str*, align 8
  %net.addr = alloca %struct.NetError*, align 8
  %self.addr = alloca %struct.DbError*, align 8
  %text.addr = alloca %struct.DbError*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.Failure$en$IoCode* @nish.failureNew$en$IoCode(i32 0, i8* bitcast ({ i64, [8 x i8] }* @.str.0 to i8*), i1 false, i8* bitcast ({ i64, [46 x i8] }* @.str.1 to i8*))
  store %struct.Failure$en$IoCode* %0, %struct.Failure$en$IoCode** %io.addr, align 8
  %1 = call i8* @nish_alloc_struct(i64 32)
  %2 = bitcast i8* %1 to %struct.DbError*
  %3 = load %struct.Failure$en$IoCode*, %struct.Failure$en$IoCode** %io.addr, align 8
  %4 = bitcast %struct.Failure$en$IoCode* %3 to %struct.Error*
  call void @DbError.constructor(%struct.DbError* %2, i8* bitcast ({ i64, [13 x i8] }* @.str.2 to i8*), %struct.Error* %4, i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*))
  store %struct.DbError* %2, %struct.DbError** %db.addr, align 8
  %5 = load %struct.DbError*, %struct.DbError** %db.addr, align 8
  %6 = bitcast %struct.DbError* %5 to %struct.Error*
  %7 = call %struct.Failure$en$AppCode* @nish.failureWrap$en$AppCode(%struct.Error* %6, i32 0, i8* bitcast ({ i64, [13 x i8] }* @.str.4 to i8*), i1 false, i8* bitcast ({ i64, [46 x i8] }* @.str.5 to i8*))
  store %struct.Failure$en$AppCode* %7, %struct.Failure$en$AppCode** %top.addr, align 8
  %8 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %top.addr, align 8
  %9 = bitcast %struct.Failure$en$AppCode* %8 to %struct.Error*
  %10 = call %struct.DbError* @nish.failureFindCause$$DbError(%struct.Error* %9, %struct.DbError* null)
  store %struct.DbError* %10, %struct.DbError** %found.addr, align 8
  %11 = load %struct.DbError*, %struct.DbError** %found.addr, align 8
  %12 = icmp eq %struct.DbError* %11, null
  br i1 %12, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %13 = load %struct.DbError*, %struct.DbError** %found.addr, align 8
  %14 = getelementptr inbounds %struct.DbError, %struct.DbError* %13, i32 0, i32 3
  %15 = load i8*, i8** %14, align 8
  %16 = call i8* @nish_str_concat(i8* %15, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %17 = load %struct.DbError*, %struct.DbError** %found.addr, align 8
  %18 = getelementptr inbounds %struct.DbError, %struct.DbError* %17, i32 0, i32 1
  %19 = load i8*, i8** %18, align 8
  %20 = call i8* @nish_str_concat(i8* %16, i8* %19)
  br label %cond.end

cond.end:
  %21 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %cond.true ], [ %20, %cond.false ]
  call void @nish_print(i8* %21)
  %22 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %top.addr, align 8
  %23 = bitcast %struct.Failure$en$AppCode* %22 to %struct.Error*
  %24 = call %struct.Failure$en$AppCode* @nish.failureFindCause$$Failure$en$AppCode(%struct.Error* %23, %struct.Failure$en$AppCode* null)
  store %struct.Failure$en$AppCode* %24, %struct.Failure$en$AppCode** %app.addr, align 8
  %25 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %app.addr, align 8
  %26 = icmp eq %struct.Failure$en$AppCode* %25, null
  br i1 %26, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  %27 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %app.addr, align 8
  %28 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %27, i32 0, i32 5
  %29 = load i32, i32* %28, align 4
  %30 = sext i32 %29 to i64
  %31 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.AppCode, i64 0, i64 %30
  %32 = load i8*, i8** %31, align 8
  %33 = call i8* @nish_str_concat(i8* %32, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %34 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %app.addr, align 8
  %35 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %34, i32 0, i32 1
  %36 = load i8*, i8** %35, align 8
  %37 = call i8* @nish_str_concat(i8* %33, i8* %36)
  br label %cond.end.1

cond.end.1:
  %38 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %cond.true.1 ], [ %37, %cond.false.1 ]
  call void @nish_print(i8* %38)
  %39 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %top.addr, align 8
  %40 = bitcast %struct.Failure$en$AppCode* %39 to %struct.Error*
  %41 = call %struct.Failure$en$IoCode* @nish.failureFindCause$$Failure$en$IoCode(%struct.Error* %40, %struct.Failure$en$IoCode* null)
  store %struct.Failure$en$IoCode* %41, %struct.Failure$en$IoCode** %deep.addr, align 8
  %42 = load %struct.Failure$en$IoCode*, %struct.Failure$en$IoCode** %deep.addr, align 8
  %43 = icmp eq %struct.Failure$en$IoCode* %42, null
  br i1 %43, label %cond.true.2, label %cond.false.2

cond.true.2:
  br label %cond.end.2

cond.false.2:
  %44 = load %struct.Failure$en$IoCode*, %struct.Failure$en$IoCode** %deep.addr, align 8
  %45 = getelementptr inbounds %struct.Failure$en$IoCode, %struct.Failure$en$IoCode* %44, i32 0, i32 5
  %46 = load i32, i32* %45, align 4
  %47 = sext i32 %46 to i64
  %48 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.IoCode, i64 0, i64 %47
  %49 = load i8*, i8** %48, align 8
  %50 = call i8* @nish_str_concat(i8* %49, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %51 = load %struct.Failure$en$IoCode*, %struct.Failure$en$IoCode** %deep.addr, align 8
  %52 = getelementptr inbounds %struct.Failure$en$IoCode, %struct.Failure$en$IoCode* %51, i32 0, i32 1
  %53 = load i8*, i8** %52, align 8
  %54 = call i8* @nish_str_concat(i8* %50, i8* %53)
  br label %cond.end.2

cond.end.2:
  %55 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %cond.true.2 ], [ %54, %cond.false.2 ]
  call void @nish_print(i8* %55)
  %56 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %top.addr, align 8
  %57 = bitcast %struct.Failure$en$AppCode* %56 to %struct.Error*
  %58 = call %struct.Failure$str* @nish.failureFindCause$$Failure$str(%struct.Error* %57, %struct.Failure$str* null)
  store %struct.Failure$str* %58, %struct.Failure$str** %raw.addr, align 8
  %59 = load %struct.Failure$str*, %struct.Failure$str** %raw.addr, align 8
  %60 = icmp eq %struct.Failure$str* %59, null
  br i1 %60, label %cond.true.3, label %cond.false.3

cond.true.3:
  br label %cond.end.3

cond.false.3:
  %61 = load %struct.Failure$str*, %struct.Failure$str** %raw.addr, align 8
  %62 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %61, i32 0, i32 1
  %63 = load i8*, i8** %62, align 8
  br label %cond.end.3

cond.end.3:
  %64 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %cond.true.3 ], [ %63, %cond.false.3 ]
  call void @nish_print(i8* %64)
  %65 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %top.addr, align 8
  %66 = bitcast %struct.Failure$en$AppCode* %65 to %struct.Error*
  %67 = call %struct.NetError* @nish.failureFindCause$$NetError(%struct.Error* %66, %struct.NetError* null)
  store %struct.NetError* %67, %struct.NetError** %net.addr, align 8
  %68 = load %struct.NetError*, %struct.NetError** %net.addr, align 8
  %69 = icmp eq %struct.NetError* %68, null
  br i1 %69, label %cond.true.4, label %cond.false.4

cond.true.4:
  br label %cond.end.4

cond.false.4:
  %70 = load %struct.NetError*, %struct.NetError** %net.addr, align 8
  %71 = getelementptr inbounds %struct.NetError, %struct.NetError* %70, i32 0, i32 1
  %72 = load i8*, i8** %71, align 8
  br label %cond.end.4

cond.end.4:
  %73 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %cond.true.4 ], [ %72, %cond.false.4 ]
  call void @nish_print(i8* %73)
  %74 = load %struct.DbError*, %struct.DbError** %db.addr, align 8
  %75 = bitcast %struct.DbError* %74 to %struct.Error*
  %76 = call %struct.DbError* @nish.failureFindCause$$DbError(%struct.Error* %75, %struct.DbError* null)
  store %struct.DbError* %76, %struct.DbError** %self.addr, align 8
  %77 = call %struct.DbError* @nish.failureFindCauseText$$DbError$str(i8* bitcast ({ i64, [6 x i8] }* @.str.10 to i8*), %struct.DbError* null)
  store %struct.DbError* %77, %struct.DbError** %text.addr, align 8
  %78 = load %struct.DbError*, %struct.DbError** %self.addr, align 8
  %79 = icmp ne %struct.DbError* %78, null
  br i1 %79, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %80 = load %struct.DbError*, %struct.DbError** %self.addr, align 8
  %81 = load %struct.DbError*, %struct.DbError** %db.addr, align 8
  %82 = icmp eq %struct.DbError* %80, %81
  br label %land.end.1

land.end.1:
  %83 = phi i1 [ false, %cond.end.4 ], [ %82, %land.rhs.1 ]
  br i1 %83, label %land.rhs, label %land.end

land.rhs:
  %84 = load %struct.DbError*, %struct.DbError** %text.addr, align 8
  %85 = icmp eq %struct.DbError* %84, null
  br label %land.end

land.end:
  %86 = phi i1 [ false, %land.end.1 ], [ %85, %land.rhs ]
  br i1 %86, label %cond.true.5, label %cond.false.5

cond.true.5:
  br label %cond.end.5

cond.false.5:
  br label %cond.end.5

cond.end.5:
  %87 = phi i32 [ 0, %cond.true.5 ], [ 1, %cond.false.5 ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %87
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal noundef zeroext i1 @nish.visited(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %seen, %struct.Error* noundef nonnull readonly align 8 dereferenceable(24) nocapture %link) #2 {
entry:
  %at.addr = alloca %struct.Error*, align 8
  %forof.idx = alloca i64, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %0 = load i64, i64* %forof.idx, align 8
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %seen, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = icmp ult i64 %0, %2
  br i1 %3, label %forof.body, label %forof.end

forof.body:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %seen, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = bitcast i8* %5 to %struct.Error**
  %7 = getelementptr inbounds %struct.Error*, %struct.Error** %6, i64 %0
  %8 = load %struct.Error*, %struct.Error** %7, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store %struct.Error* %8, %struct.Error** %at.addr, align 8
  %9 = load %struct.Error*, %struct.Error** %at.addr, align 8
  %10 = icmp eq %struct.Error* %9, %link
  br i1 %10, label %if.then, label %if.end

if.then:
  ret i1 true

if.end:
  br label %forof.inc

forof.inc:
  %11 = load i64, i64* %forof.idx, align 8
  %12 = add i64 %11, 1
  store i64 %12, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  ret i1 false
}

define internal void @nish.Failure$en$IoCode.constructor(%struct.Failure$en$IoCode* noundef nonnull noalias align 8 dereferenceable(80) nocapture %this, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %context, i1 noundef zeroext %timed, double noundef %time) #0 {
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
  store i32 %code, i32* %8, align 4
  %9 = getelementptr inbounds %struct.Failure$en$IoCode, %struct.Failure$en$IoCode* %this, i32 0, i32 6
  store i1 %shown, i1* %9, align 1
  %10 = getelementptr inbounds %struct.Failure$en$IoCode, %struct.Failure$en$IoCode* %this, i32 0, i32 7
  store i8* %location, i8** %10, align 8
  %11 = getelementptr inbounds %struct.Failure$en$IoCode, %struct.Failure$en$IoCode* %this, i32 0, i32 8
  store %struct.nish_array* %context, %struct.nish_array** %11, align 8
  %12 = getelementptr inbounds %struct.Failure$en$IoCode, %struct.Failure$en$IoCode* %this, i32 0, i32 9
  store i1 %timed, i1* %12, align 1
  %13 = getelementptr inbounds %struct.Failure$en$IoCode, %struct.Failure$en$IoCode* %this, i32 0, i32 10
  store double %time, double* %13, align 8
  ret void
}

define internal void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* noundef nonnull noalias align 8 dereferenceable(80) nocapture %this, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %context, i1 noundef zeroext %timed, double noundef %time) #0 {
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
  store i32 %code, i32* %8, align 4
  %9 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 6
  store i1 %shown, i1* %9, align 1
  %10 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 7
  store i8* %location, i8** %10, align 8
  %11 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 8
  store %struct.nish_array* %context, %struct.nish_array** %11, align 8
  %12 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 9
  store i1 %timed, i1* %12, align 1
  %13 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 10
  store double %time, double* %13, align 8
  ret void
}

define internal noundef nonnull align 8 dereferenceable(80) %struct.Failure$en$IoCode* @nish.failureNew$en$IoCode(i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 80)
  %1 = bitcast i8* %0 to %struct.Failure$en$IoCode*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  call void @nish.Failure$en$IoCode.constructor(%struct.Failure$en$IoCode* %1, i32 %code, i8* %message, %struct.Error* null, i1 %shown, i8* %location, %struct.nish_array* %3, i1 false, double 0x0000000000000000)
  ret %struct.Failure$en$IoCode* %1
}

define internal noundef nonnull align 8 dereferenceable(80) %struct.Failure$en$AppCode* @nish.failureWrap$en$AppCode(%struct.Error* noundef nonnull align 8 dereferenceable(24) %cause, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 80)
  %1 = bitcast i8* %0 to %struct.Failure$en$AppCode*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  call void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* %1, i32 %code, i8* %message, %struct.Error* %cause, i1 %shown, i8* %location, %struct.nish_array* %3, i1 false, double 0x0000000000000000)
  ret %struct.Failure$en$AppCode* %1
}

define internal noundef align 8 %struct.DbError* @nish.failureFindCause$$DbError(%struct.Error* noundef nonnull align 8 dereferenceable(24) %head, %struct.DbError* noundef align 8 %none) #1 {
entry:
  %seen.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %link.addr = alloca %struct.Error*, align 8
  %found.addr = alloca %struct.DbError*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %seen.addr, align 8
  store %struct.Error* %head, %struct.Error** %link.addr, align 8
  br label %while.cond

while.cond:
  %3 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %4 = icmp ne %struct.Error* %3, null
  br i1 %4, label %land.rhs, label %land.end

land.rhs:
  %5 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = trunc i64 %7 to i32
  %9 = icmp slt i32 %8, 64
  br label %land.end

land.end:
  %10 = phi i1 [ false, %while.cond ], [ %9, %land.rhs ]
  br i1 %10, label %while.body, label %while.end

while.body:
  %11 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %12 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %13 = call i1 @nish.visited(%struct.nish_array* %11, %struct.Error* %12)
  br i1 %13, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.DbError* %none

if.end:
  %14 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %15 = getelementptr inbounds %struct.Error, %struct.Error* %14, i32 0, i32 0
  %16 = load i8*, i8** %15, align 8
  %17 = icmp eq i8* %16, bitcast ({ i64, [8 x i8] }* @.errname.DbError to i8*)
  %18 = bitcast %struct.Error* %14 to %struct.DbError*
  %19 = select i1 %17, %struct.DbError* %18, %struct.DbError* null
  store %struct.DbError* %19, %struct.DbError** %found.addr, align 8
  %20 = load %struct.DbError*, %struct.DbError** %found.addr, align 8
  %21 = icmp ne %struct.DbError* %20, null
  br i1 %21, label %if.then.1, label %if.end.1

if.then.1:
  %22 = load %struct.DbError*, %struct.DbError** %found.addr, align 8
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.DbError* %22

if.end.1:
  %23 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %24 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  %26 = load i64, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 1
  %28 = load i64, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %29 = icmp eq i64 %26, %28
  br i1 %29, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %23, i64 8)
  br label %push.store

push.store:
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %32 = bitcast i8* %31 to %struct.Error**
  %33 = getelementptr inbounds %struct.Error*, %struct.Error** %32, i64 %26
  store %struct.Error* %24, %struct.Error** %33, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %34 = add i64 %26, 1
  store i64 %34, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %35 = trunc i64 %34 to i32
  %36 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %37 = getelementptr inbounds %struct.Error, %struct.Error* %36, i32 0, i32 2
  %38 = load %struct.Error*, %struct.Error** %37, align 8
  store %struct.Error* %38, %struct.Error** %link.addr, align 8
  br label %while.cond

while.end:
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.DbError* %none
}

define internal noundef align 8 %struct.Failure$en$AppCode* @nish.failureFindCause$$Failure$en$AppCode(%struct.Error* noundef nonnull align 8 dereferenceable(24) %head, %struct.Failure$en$AppCode* noundef align 8 %none) #1 {
entry:
  %seen.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %link.addr = alloca %struct.Error*, align 8
  %found.addr = alloca %struct.Failure$en$AppCode*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %seen.addr, align 8
  store %struct.Error* %head, %struct.Error** %link.addr, align 8
  br label %while.cond

while.cond:
  %3 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %4 = icmp ne %struct.Error* %3, null
  br i1 %4, label %land.rhs, label %land.end

land.rhs:
  %5 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = trunc i64 %7 to i32
  %9 = icmp slt i32 %8, 64
  br label %land.end

land.end:
  %10 = phi i1 [ false, %while.cond ], [ %9, %land.rhs ]
  br i1 %10, label %while.body, label %while.end

while.body:
  %11 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %12 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %13 = call i1 @nish.visited(%struct.nish_array* %11, %struct.Error* %12)
  br i1 %13, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.Failure$en$AppCode* %none

if.end:
  %14 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %15 = getelementptr inbounds %struct.Error, %struct.Error* %14, i32 0, i32 0
  %16 = load i8*, i8** %15, align 8
  %17 = icmp eq i8* %16, bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*)
  br i1 %17, label %failure.code, label %failure.cast

failure.code:
  %18 = bitcast %struct.Error* %14 to %struct.Failure$en$AppCode*
  %19 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %18, i32 0, i32 4
  %20 = load i8*, i8** %19, align 8
  %21 = icmp eq i8* %20, bitcast ({ i64, [8 x i8] }* @.errcode.AppCode to i8*)
  %22 = select i1 %21, %struct.Failure$en$AppCode* %18, %struct.Failure$en$AppCode* null
  br label %failure.cast

failure.cast:
  %23 = phi %struct.Failure$en$AppCode* [ null, %if.end ], [ %22, %failure.code ]
  store %struct.Failure$en$AppCode* %23, %struct.Failure$en$AppCode** %found.addr, align 8
  %24 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %found.addr, align 8
  %25 = icmp ne %struct.Failure$en$AppCode* %24, null
  br i1 %25, label %if.then.1, label %if.end.1

if.then.1:
  %26 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %found.addr, align 8
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.Failure$en$AppCode* %26

if.end.1:
  %27 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %28 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 0
  %30 = load i64, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 1
  %32 = load i64, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %33 = icmp eq i64 %30, %32
  br i1 %33, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %27, i64 8)
  br label %push.store

push.store:
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %36 = bitcast i8* %35 to %struct.Error**
  %37 = getelementptr inbounds %struct.Error*, %struct.Error** %36, i64 %30
  store %struct.Error* %28, %struct.Error** %37, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %38 = add i64 %30, 1
  store i64 %38, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %39 = trunc i64 %38 to i32
  %40 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %41 = getelementptr inbounds %struct.Error, %struct.Error* %40, i32 0, i32 2
  %42 = load %struct.Error*, %struct.Error** %41, align 8
  store %struct.Error* %42, %struct.Error** %link.addr, align 8
  br label %while.cond

while.end:
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.Failure$en$AppCode* %none
}

define internal noundef align 8 %struct.Failure$en$IoCode* @nish.failureFindCause$$Failure$en$IoCode(%struct.Error* noundef nonnull align 8 dereferenceable(24) %head, %struct.Failure$en$IoCode* noundef align 8 %none) #1 {
entry:
  %seen.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %link.addr = alloca %struct.Error*, align 8
  %found.addr = alloca %struct.Failure$en$IoCode*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %seen.addr, align 8
  store %struct.Error* %head, %struct.Error** %link.addr, align 8
  br label %while.cond

while.cond:
  %3 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %4 = icmp ne %struct.Error* %3, null
  br i1 %4, label %land.rhs, label %land.end

land.rhs:
  %5 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = trunc i64 %7 to i32
  %9 = icmp slt i32 %8, 64
  br label %land.end

land.end:
  %10 = phi i1 [ false, %while.cond ], [ %9, %land.rhs ]
  br i1 %10, label %while.body, label %while.end

while.body:
  %11 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %12 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %13 = call i1 @nish.visited(%struct.nish_array* %11, %struct.Error* %12)
  br i1 %13, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.Failure$en$IoCode* %none

if.end:
  %14 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %15 = getelementptr inbounds %struct.Error, %struct.Error* %14, i32 0, i32 0
  %16 = load i8*, i8** %15, align 8
  %17 = icmp eq i8* %16, bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*)
  br i1 %17, label %failure.code, label %failure.cast

failure.code:
  %18 = bitcast %struct.Error* %14 to %struct.Failure$en$IoCode*
  %19 = getelementptr inbounds %struct.Failure$en$IoCode, %struct.Failure$en$IoCode* %18, i32 0, i32 4
  %20 = load i8*, i8** %19, align 8
  %21 = icmp eq i8* %20, bitcast ({ i64, [7 x i8] }* @.errcode.IoCode to i8*)
  %22 = select i1 %21, %struct.Failure$en$IoCode* %18, %struct.Failure$en$IoCode* null
  br label %failure.cast

failure.cast:
  %23 = phi %struct.Failure$en$IoCode* [ null, %if.end ], [ %22, %failure.code ]
  store %struct.Failure$en$IoCode* %23, %struct.Failure$en$IoCode** %found.addr, align 8
  %24 = load %struct.Failure$en$IoCode*, %struct.Failure$en$IoCode** %found.addr, align 8
  %25 = icmp ne %struct.Failure$en$IoCode* %24, null
  br i1 %25, label %if.then.1, label %if.end.1

if.then.1:
  %26 = load %struct.Failure$en$IoCode*, %struct.Failure$en$IoCode** %found.addr, align 8
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.Failure$en$IoCode* %26

if.end.1:
  %27 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %28 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 0
  %30 = load i64, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 1
  %32 = load i64, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %33 = icmp eq i64 %30, %32
  br i1 %33, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %27, i64 8)
  br label %push.store

push.store:
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %36 = bitcast i8* %35 to %struct.Error**
  %37 = getelementptr inbounds %struct.Error*, %struct.Error** %36, i64 %30
  store %struct.Error* %28, %struct.Error** %37, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %38 = add i64 %30, 1
  store i64 %38, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %39 = trunc i64 %38 to i32
  %40 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %41 = getelementptr inbounds %struct.Error, %struct.Error* %40, i32 0, i32 2
  %42 = load %struct.Error*, %struct.Error** %41, align 8
  store %struct.Error* %42, %struct.Error** %link.addr, align 8
  br label %while.cond

while.end:
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.Failure$en$IoCode* %none
}

define internal noundef align 8 %struct.Failure$str* @nish.failureFindCause$$Failure$str(%struct.Error* noundef nonnull align 8 dereferenceable(24) %head, %struct.Failure$str* noundef align 8 %none) #1 {
entry:
  %seen.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %link.addr = alloca %struct.Error*, align 8
  %found.addr = alloca %struct.Failure$str*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %seen.addr, align 8
  store %struct.Error* %head, %struct.Error** %link.addr, align 8
  br label %while.cond

while.cond:
  %3 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %4 = icmp ne %struct.Error* %3, null
  br i1 %4, label %land.rhs, label %land.end

land.rhs:
  %5 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = trunc i64 %7 to i32
  %9 = icmp slt i32 %8, 64
  br label %land.end

land.end:
  %10 = phi i1 [ false, %while.cond ], [ %9, %land.rhs ]
  br i1 %10, label %while.body, label %while.end

while.body:
  %11 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %12 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %13 = call i1 @nish.visited(%struct.nish_array* %11, %struct.Error* %12)
  br i1 %13, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.Failure$str* %none

if.end:
  %14 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %15 = getelementptr inbounds %struct.Error, %struct.Error* %14, i32 0, i32 0
  %16 = load i8*, i8** %15, align 8
  %17 = icmp eq i8* %16, bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*)
  br i1 %17, label %failure.code, label %failure.cast

failure.code:
  %18 = bitcast %struct.Error* %14 to %struct.Failure$str*
  %19 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %18, i32 0, i32 4
  %20 = load i8*, i8** %19, align 8
  %21 = icmp eq i8* %20, bitcast ({ i64, [7 x i8] }* @.errcode.string to i8*)
  %22 = select i1 %21, %struct.Failure$str* %18, %struct.Failure$str* null
  br label %failure.cast

failure.cast:
  %23 = phi %struct.Failure$str* [ null, %if.end ], [ %22, %failure.code ]
  store %struct.Failure$str* %23, %struct.Failure$str** %found.addr, align 8
  %24 = load %struct.Failure$str*, %struct.Failure$str** %found.addr, align 8
  %25 = icmp ne %struct.Failure$str* %24, null
  br i1 %25, label %if.then.1, label %if.end.1

if.then.1:
  %26 = load %struct.Failure$str*, %struct.Failure$str** %found.addr, align 8
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.Failure$str* %26

if.end.1:
  %27 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %28 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 0
  %30 = load i64, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 1
  %32 = load i64, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %33 = icmp eq i64 %30, %32
  br i1 %33, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %27, i64 8)
  br label %push.store

push.store:
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %36 = bitcast i8* %35 to %struct.Error**
  %37 = getelementptr inbounds %struct.Error*, %struct.Error** %36, i64 %30
  store %struct.Error* %28, %struct.Error** %37, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %38 = add i64 %30, 1
  store i64 %38, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %39 = trunc i64 %38 to i32
  %40 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %41 = getelementptr inbounds %struct.Error, %struct.Error* %40, i32 0, i32 2
  %42 = load %struct.Error*, %struct.Error** %41, align 8
  store %struct.Error* %42, %struct.Error** %link.addr, align 8
  br label %while.cond

while.end:
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.Failure$str* %none
}

define internal noundef align 8 %struct.NetError* @nish.failureFindCause$$NetError(%struct.Error* noundef nonnull align 8 dereferenceable(24) %head, %struct.NetError* noundef align 8 %none) #1 {
entry:
  %seen.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %link.addr = alloca %struct.Error*, align 8
  %found.addr = alloca %struct.NetError*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %seen.addr, align 8
  store %struct.Error* %head, %struct.Error** %link.addr, align 8
  br label %while.cond

while.cond:
  %3 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %4 = icmp ne %struct.Error* %3, null
  br i1 %4, label %land.rhs, label %land.end

land.rhs:
  %5 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = trunc i64 %7 to i32
  %9 = icmp slt i32 %8, 64
  br label %land.end

land.end:
  %10 = phi i1 [ false, %while.cond ], [ %9, %land.rhs ]
  br i1 %10, label %while.body, label %while.end

while.body:
  %11 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %12 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %13 = call i1 @nish.visited(%struct.nish_array* %11, %struct.Error* %12)
  br i1 %13, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.NetError* %none

if.end:
  %14 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %15 = getelementptr inbounds %struct.Error, %struct.Error* %14, i32 0, i32 0
  %16 = load i8*, i8** %15, align 8
  %17 = icmp eq i8* %16, bitcast ({ i64, [9 x i8] }* @.errname.NetError to i8*)
  %18 = bitcast %struct.Error* %14 to %struct.NetError*
  %19 = select i1 %17, %struct.NetError* %18, %struct.NetError* null
  store %struct.NetError* %19, %struct.NetError** %found.addr, align 8
  %20 = load %struct.NetError*, %struct.NetError** %found.addr, align 8
  %21 = icmp ne %struct.NetError* %20, null
  br i1 %21, label %if.then.1, label %if.end.1

if.then.1:
  %22 = load %struct.NetError*, %struct.NetError** %found.addr, align 8
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.NetError* %22

if.end.1:
  %23 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %24 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  %26 = load i64, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 1
  %28 = load i64, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %29 = icmp eq i64 %26, %28
  br i1 %29, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %23, i64 8)
  br label %push.store

push.store:
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %32 = bitcast i8* %31 to %struct.Error**
  %33 = getelementptr inbounds %struct.Error*, %struct.Error** %32, i64 %26
  store %struct.Error* %24, %struct.Error** %33, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %34 = add i64 %26, 1
  store i64 %34, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %35 = trunc i64 %34 to i32
  %36 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %37 = getelementptr inbounds %struct.Error, %struct.Error* %36, i32 0, i32 2
  %38 = load %struct.Error*, %struct.Error** %37, align 8
  store %struct.Error* %38, %struct.Error** %link.addr, align 8
  br label %while.cond

while.end:
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.NetError* %none
}

define internal noundef align 8 %struct.DbError* @nish.failureFindCauseText$$DbError$str(i8* noundef nonnull noalias readonly align 8 nocapture %_head, %struct.DbError* noundef align 8 %none) #3 {
entry:
  ret %struct.DbError* %none
}

define internal noundef nonnull align 8 i8* @nish.failureCodeText$en$IoCode(i32 noundef %_code) #3 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.11 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$en$IoCode(i32 noundef %_code) #3 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.11 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeText$en$AppCode(i32 noundef %_code) #3 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.11 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$en$AppCode(i32 noundef %_code) #3 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.11 to i8*)
}

define internal noundef align 8 %struct.DbError* @nish.failureCast$$DbError(%struct.Error* noundef nonnull readonly align 8 dereferenceable(24) nocapture %_link, %struct.DbError* noundef align 8 %witness) #3 {
entry:
  ret %struct.DbError* %witness
}

define internal noundef align 8 %struct.Failure$en$AppCode* @nish.failureCast$$Failure$en$AppCode(%struct.Error* noundef nonnull readonly align 8 dereferenceable(24) nocapture %_link, %struct.Failure$en$AppCode* noundef align 8 %witness) #3 {
entry:
  ret %struct.Failure$en$AppCode* %witness
}

define internal noundef align 8 %struct.Failure$en$IoCode* @nish.failureCast$$Failure$en$IoCode(%struct.Error* noundef nonnull readonly align 8 dereferenceable(24) nocapture %_link, %struct.Failure$en$IoCode* noundef align 8 %witness) #3 {
entry:
  ret %struct.Failure$en$IoCode* %witness
}

define internal noundef align 8 %struct.Failure$str* @nish.failureCast$$Failure$str(%struct.Error* noundef nonnull readonly align 8 dereferenceable(24) nocapture %_link, %struct.Failure$str* noundef align 8 %witness) #3 {
entry:
  ret %struct.Failure$str* %witness
}

define internal noundef align 8 %struct.NetError* @nish.failureCast$$NetError(%struct.Error* noundef nonnull readonly align 8 dereferenceable(24) nocapture %_link, %struct.NetError* noundef align 8 %witness) #3 {
entry:
  ret %struct.NetError* %witness
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
