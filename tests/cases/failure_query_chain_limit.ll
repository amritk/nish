%struct.Loop = type { i8*, i8*, %struct.Error* }
%struct.DbError = type { i8*, i8*, %struct.Error* }
%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.Failure$en$DeepCode = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i32 }
%struct.Failure$en$WrapCode = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i32 }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_array = type { i64, i64, i8* }
%struct.Failure$str = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"deep\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"tests/cases/failure_query_chain_limit.ts:24:18\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"wrap\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"tests/cases/failure_query_chain_limit.ts:26:9\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c" links: \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"BOTTOM\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.errname.Loop = linkonce_odr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"Loop\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"loop\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"cycle: \00" }, align 8
@.errname.std.Failure = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Failure\00" }, align 8
@.enumstr.DeepCode = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*)], align 8
@.errcode.DeepCode = linkonce_odr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"DeepCode\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"WRAP\00" }, align 8
@.enumstr.WrapCode = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [5 x i8] }* @.str.12 to i8*)], align 8
@.errcode.WrapCode = linkonce_odr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"WrapCode\00" }, align 8
@.errname.DbError = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"DbError\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #5
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0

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

define internal noundef nonnull align 8 dereferenceable(24) %struct.Error* @chain(i32 noundef %wraps) #0 {
entry:
  %e.addr = alloca %struct.Error*, align 8
  %i.addr = alloca i32, align 4
  %0 = call %struct.Failure$en$DeepCode* @nish.failureNew$en$DeepCode(i32 0, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i1 false, i8* bitcast ({ i64, [47 x i8] }* @.str.1 to i8*))
  %1 = bitcast %struct.Failure$en$DeepCode* %0 to %struct.Error*
  store %struct.Error* %1, %struct.Error** %e.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %2 = load i32, i32* %i.addr, align 4
  %3 = icmp slt i32 %2, %wraps
  br i1 %3, label %for.body, label %for.end

for.body:
  %4 = load %struct.Error*, %struct.Error** %e.addr, align 8
  %5 = call %struct.Failure$en$WrapCode* @nish.failureWrap$en$WrapCode(%struct.Error* %4, i32 0, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), i1 false, i8* bitcast ({ i64, [46 x i8] }* @.str.3 to i8*))
  %6 = bitcast %struct.Failure$en$WrapCode* %5 to %struct.Error*
  store %struct.Error* %6, %struct.Error** %e.addr, align 8
  br label %for.inc

for.inc:
  %7 = load i32, i32* %i.addr, align 4
  %8 = add nsw i32 %7, 1
  store i32 %8, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %9 = load %struct.Error*, %struct.Error** %e.addr, align 8
  ret %struct.Error* %9
}

define internal void @report(i32 noundef %wraps) #1 {
entry:
  %e.addr = alloca %struct.Error*, align 8
  %deep.addr = alloca %struct.Failure$en$DeepCode*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.Error* @chain(i32 %wraps)
  store %struct.Error* %0, %struct.Error** %e.addr, align 8
  %1 = load %struct.Error*, %struct.Error** %e.addr, align 8
  %2 = call %struct.Failure$en$DeepCode* @nish.failureFindCause$$Failure$en$DeepCode(%struct.Error* %1, %struct.Failure$en$DeepCode* null)
  store %struct.Failure$en$DeepCode* %2, %struct.Failure$en$DeepCode** %deep.addr, align 8
  %3 = add nsw i32 %wraps, 1
  %4 = call i8* @nish_str_from_i32(i32 %3)
  %5 = call i8* @nish_str_concat(i8* %4, i8* bitcast ({ i64, [9 x i8] }* @.str.4 to i8*))
  %6 = load %struct.Error*, %struct.Error** %e.addr, align 8
  %7 = call i1 @nish.failureHasCode(%struct.Error* %6, i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*))
  %8 = select i1 %7, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  %9 = call i8* @nish_str_concat(i8* %5, i8* %8)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %11 = load %struct.Failure$en$DeepCode*, %struct.Failure$en$DeepCode** %deep.addr, align 8
  %12 = icmp eq %struct.Failure$en$DeepCode* %11, null
  br i1 %12, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %13 = load %struct.Failure$en$DeepCode*, %struct.Failure$en$DeepCode** %deep.addr, align 8
  %14 = getelementptr inbounds %struct.Failure$en$DeepCode, %struct.Failure$en$DeepCode* %13, i32 0, i32 1
  %15 = load i8*, i8** %14, align 8
  br label %cond.end

cond.end:
  %16 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.9 to i8*), %cond.true ], [ %15, %cond.false ]
  %17 = call i8* @nish_str_concat(i8* %10, i8* %16)
  call void @nish_print(i8* %17)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @nish_main() #1 {
entry:
  %a.addr = alloca %struct.Loop*, align 8
  %b.addr = alloca %struct.Loop*, align 8
  %db.addr = alloca %struct.DbError*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @report(i32 2)
  call void @report(i32 63)
  call void @report(i32 64)
  call void @report(i32 70)
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.Loop*
  %2 = getelementptr inbounds %struct.Loop, %struct.Loop* %1, i32 0, i32 0
  store i8* bitcast ({ i64, [5 x i8] }* @.errname.Loop to i8*), i8** %2, align 8
  %3 = getelementptr inbounds %struct.Loop, %struct.Loop* %1, i32 0, i32 1
  store i8* bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), i8** %3, align 8
  %4 = getelementptr inbounds %struct.Loop, %struct.Loop* %1, i32 0, i32 2
  store %struct.Error* null, %struct.Error** %4, align 8
  store %struct.Loop* %1, %struct.Loop** %a.addr, align 8
  %5 = call i8* @nish_alloc_struct(i64 24)
  %6 = bitcast i8* %5 to %struct.Loop*
  %7 = getelementptr inbounds %struct.Loop, %struct.Loop* %6, i32 0, i32 0
  store i8* bitcast ({ i64, [5 x i8] }* @.errname.Loop to i8*), i8** %7, align 8
  %8 = getelementptr inbounds %struct.Loop, %struct.Loop* %6, i32 0, i32 1
  store i8* bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), i8** %8, align 8
  %9 = getelementptr inbounds %struct.Loop, %struct.Loop* %6, i32 0, i32 2
  store %struct.Error* null, %struct.Error** %9, align 8
  store %struct.Loop* %6, %struct.Loop** %b.addr, align 8
  %10 = load %struct.Loop*, %struct.Loop** %a.addr, align 8
  %11 = load %struct.Loop*, %struct.Loop** %b.addr, align 8
  %12 = bitcast %struct.Loop* %11 to %struct.Error*
  %13 = getelementptr inbounds %struct.Loop, %struct.Loop* %10, i32 0, i32 2
  store %struct.Error* %12, %struct.Error** %13, align 8
  %14 = load %struct.Loop*, %struct.Loop** %b.addr, align 8
  %15 = load %struct.Loop*, %struct.Loop** %a.addr, align 8
  %16 = bitcast %struct.Loop* %15 to %struct.Error*
  %17 = getelementptr inbounds %struct.Loop, %struct.Loop* %14, i32 0, i32 2
  store %struct.Error* %16, %struct.Error** %17, align 8
  %18 = load %struct.Loop*, %struct.Loop** %a.addr, align 8
  %19 = bitcast %struct.Loop* %18 to %struct.Error*
  %20 = call %struct.DbError* @nish.failureFindCause$$DbError(%struct.Error* %19, %struct.DbError* null)
  store %struct.DbError* %20, %struct.DbError** %db.addr, align 8
  %21 = load %struct.Loop*, %struct.Loop** %a.addr, align 8
  %22 = bitcast %struct.Loop* %21 to %struct.Error*
  %23 = call i1 @nish.failureHasCode(%struct.Error* %22, i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*))
  %24 = select i1 %23, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*)
  %25 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.11 to i8*), i8* %24)
  %26 = call i8* @nish_str_concat(i8* %25, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %27 = load %struct.DbError*, %struct.DbError** %db.addr, align 8
  %28 = icmp eq %struct.DbError* %27, null
  br i1 %28, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %29 = load %struct.DbError*, %struct.DbError** %db.addr, align 8
  %30 = getelementptr inbounds %struct.DbError, %struct.DbError* %29, i32 0, i32 1
  %31 = load i8*, i8** %30, align 8
  br label %cond.end

cond.end:
  %32 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.9 to i8*), %cond.true ], [ %31, %cond.false ]
  %33 = call i8* @nish_str_concat(i8* %26, i8* %32)
  call void @nish_print(i8* %33)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal noundef align 8 %struct.Failure$str* @nish.failureLink(%struct.Error* noundef nonnull readonly align 8 dereferenceable(24) nocapture %_link) #2 {
entry:
  ret %struct.Failure$str* null
}

define internal noundef zeroext i1 @nish.visited(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %seen, %struct.Error* noundef nonnull readonly align 8 dereferenceable(24) nocapture %link) #3 {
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

define internal noundef zeroext i1 @nish.failureHasCode(%struct.Error* noundef nonnull align 8 dereferenceable(24) %head, i8* noundef nonnull noalias readonly align 8 nocapture %code) #1 {
entry:
  %seen.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %link.addr = alloca %struct.Error*, align 8
  %failure.addr = alloca %struct.Failure$str*, align 8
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
  ret i1 false

if.end:
  %14 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %15 = getelementptr inbounds %struct.Error, %struct.Error* %14, i32 0, i32 0
  %16 = load i8*, i8** %15, align 8
  %17 = icmp eq i8* %16, bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*)
  %18 = bitcast %struct.Error* %14 to %struct.Failure$str*
  %19 = select i1 %17, %struct.Failure$str* %18, %struct.Failure$str* null
  store %struct.Failure$str* %19, %struct.Failure$str** %failure.addr, align 8
  %20 = load %struct.Failure$str*, %struct.Failure$str** %failure.addr, align 8
  %21 = icmp ne %struct.Failure$str* %20, null
  br i1 %21, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %22 = load %struct.Failure$str*, %struct.Failure$str** %failure.addr, align 8
  %23 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %22, i32 0, i32 3
  %24 = load i8*, i8** %23, align 8
  %25 = call zeroext i1 @nish_str_eq(i8* %24, i8* %code)
  br label %land.end.1

land.end.1:
  %26 = phi i1 [ false, %if.end ], [ %25, %land.rhs.1 ]
  br i1 %26, label %if.then.1, label %if.end.1

if.then.1:
  call void @nish_arena_release(i64 %arena.mark)
  ret i1 true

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
  ret i1 false
}

define internal void @nish.Failure$en$DeepCode.constructor(%struct.Failure$en$DeepCode* noundef nonnull noalias align 8 dereferenceable(72) nocapture %this, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %context, i1 noundef zeroext %timed, double noundef %time) #0 {
entry:
  %0 = getelementptr inbounds %struct.Failure$en$DeepCode, %struct.Failure$en$DeepCode* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.Failure$en$DeepCode, %struct.Failure$en$DeepCode* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.Failure$en$DeepCode, %struct.Failure$en$DeepCode* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  %3 = sext i32 %code to i64
  %4 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.DeepCode, i64 0, i64 %3
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.Failure$en$DeepCode, %struct.Failure$en$DeepCode* %this, i32 0, i32 3
  store i8* %5, i8** %6, align 8
  %7 = getelementptr inbounds %struct.Failure$en$DeepCode, %struct.Failure$en$DeepCode* %this, i32 0, i32 4
  store i8* bitcast ({ i64, [9 x i8] }* @.errcode.DeepCode to i8*), i8** %7, align 8
  %8 = getelementptr inbounds %struct.Failure$en$DeepCode, %struct.Failure$en$DeepCode* %this, i32 0, i32 5
  store i8* %location, i8** %8, align 8
  %9 = getelementptr inbounds %struct.Failure$en$DeepCode, %struct.Failure$en$DeepCode* %this, i32 0, i32 6
  store %struct.nish_array* %context, %struct.nish_array** %9, align 8
  %10 = getelementptr inbounds %struct.Failure$en$DeepCode, %struct.Failure$en$DeepCode* %this, i32 0, i32 7
  store double %time, double* %10, align 8
  %11 = getelementptr inbounds %struct.Failure$en$DeepCode, %struct.Failure$en$DeepCode* %this, i32 0, i32 8
  store i1 %shown, i1* %11, align 1
  %12 = getelementptr inbounds %struct.Failure$en$DeepCode, %struct.Failure$en$DeepCode* %this, i32 0, i32 9
  store i1 %timed, i1* %12, align 1
  %13 = getelementptr inbounds %struct.Failure$en$DeepCode, %struct.Failure$en$DeepCode* %this, i32 0, i32 10
  store i32 %code, i32* %13, align 4
  ret void
}

define internal void @nish.Failure$en$WrapCode.constructor(%struct.Failure$en$WrapCode* noundef nonnull noalias align 8 dereferenceable(72) nocapture %this, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %context, i1 noundef zeroext %timed, double noundef %time) #0 {
entry:
  %0 = getelementptr inbounds %struct.Failure$en$WrapCode, %struct.Failure$en$WrapCode* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.Failure$en$WrapCode, %struct.Failure$en$WrapCode* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.Failure$en$WrapCode, %struct.Failure$en$WrapCode* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  %3 = sext i32 %code to i64
  %4 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.WrapCode, i64 0, i64 %3
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.Failure$en$WrapCode, %struct.Failure$en$WrapCode* %this, i32 0, i32 3
  store i8* %5, i8** %6, align 8
  %7 = getelementptr inbounds %struct.Failure$en$WrapCode, %struct.Failure$en$WrapCode* %this, i32 0, i32 4
  store i8* bitcast ({ i64, [9 x i8] }* @.errcode.WrapCode to i8*), i8** %7, align 8
  %8 = getelementptr inbounds %struct.Failure$en$WrapCode, %struct.Failure$en$WrapCode* %this, i32 0, i32 5
  store i8* %location, i8** %8, align 8
  %9 = getelementptr inbounds %struct.Failure$en$WrapCode, %struct.Failure$en$WrapCode* %this, i32 0, i32 6
  store %struct.nish_array* %context, %struct.nish_array** %9, align 8
  %10 = getelementptr inbounds %struct.Failure$en$WrapCode, %struct.Failure$en$WrapCode* %this, i32 0, i32 7
  store double %time, double* %10, align 8
  %11 = getelementptr inbounds %struct.Failure$en$WrapCode, %struct.Failure$en$WrapCode* %this, i32 0, i32 8
  store i1 %shown, i1* %11, align 1
  %12 = getelementptr inbounds %struct.Failure$en$WrapCode, %struct.Failure$en$WrapCode* %this, i32 0, i32 9
  store i1 %timed, i1* %12, align 1
  %13 = getelementptr inbounds %struct.Failure$en$WrapCode, %struct.Failure$en$WrapCode* %this, i32 0, i32 10
  store i32 %code, i32* %13, align 4
  ret void
}

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$DeepCode* @nish.failureNew$en$DeepCode(i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 72)
  %1 = bitcast i8* %0 to %struct.Failure$en$DeepCode*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  call void @nish.Failure$en$DeepCode.constructor(%struct.Failure$en$DeepCode* %1, i32 %code, i8* %message, %struct.Error* null, i1 %shown, i8* %location, %struct.nish_array* %3, i1 false, double 0x0000000000000000)
  ret %struct.Failure$en$DeepCode* %1
}

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$WrapCode* @nish.failureWrap$en$WrapCode(%struct.Error* noundef nonnull align 8 dereferenceable(24) %cause, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 72)
  %1 = bitcast i8* %0 to %struct.Failure$en$WrapCode*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  call void @nish.Failure$en$WrapCode.constructor(%struct.Failure$en$WrapCode* %1, i32 %code, i8* %message, %struct.Error* %cause, i1 %shown, i8* %location, %struct.nish_array* %3, i1 false, double 0x0000000000000000)
  ret %struct.Failure$en$WrapCode* %1
}

define internal noundef align 8 %struct.Failure$en$DeepCode* @nish.failureFindCause$$Failure$en$DeepCode(%struct.Error* noundef nonnull align 8 dereferenceable(24) %head, %struct.Failure$en$DeepCode* noundef align 8 %none) #1 {
entry:
  %seen.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %link.addr = alloca %struct.Error*, align 8
  %found.addr = alloca %struct.Failure$en$DeepCode*, align 8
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
  ret %struct.Failure$en$DeepCode* %none

if.end:
  %14 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %15 = getelementptr inbounds %struct.Error, %struct.Error* %14, i32 0, i32 0
  %16 = load i8*, i8** %15, align 8
  %17 = icmp eq i8* %16, bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*)
  br i1 %17, label %failure.code, label %failure.cast

failure.code:
  %18 = bitcast %struct.Error* %14 to %struct.Failure$en$DeepCode*
  %19 = getelementptr inbounds %struct.Failure$en$DeepCode, %struct.Failure$en$DeepCode* %18, i32 0, i32 4
  %20 = load i8*, i8** %19, align 8
  %21 = icmp eq i8* %20, bitcast ({ i64, [9 x i8] }* @.errcode.DeepCode to i8*)
  %22 = select i1 %21, %struct.Failure$en$DeepCode* %18, %struct.Failure$en$DeepCode* null
  br label %failure.cast

failure.cast:
  %23 = phi %struct.Failure$en$DeepCode* [ null, %if.end ], [ %22, %failure.code ]
  store %struct.Failure$en$DeepCode* %23, %struct.Failure$en$DeepCode** %found.addr, align 8
  %24 = load %struct.Failure$en$DeepCode*, %struct.Failure$en$DeepCode** %found.addr, align 8
  %25 = icmp ne %struct.Failure$en$DeepCode* %24, null
  br i1 %25, label %if.then.1, label %if.end.1

if.then.1:
  %26 = load %struct.Failure$en$DeepCode*, %struct.Failure$en$DeepCode** %found.addr, align 8
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.Failure$en$DeepCode* %26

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
  ret %struct.Failure$en$DeepCode* %none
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

define internal noundef nonnull align 8 i8* @nish.failureCodeText$en$DeepCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.13 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$en$DeepCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.13 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeText$en$WrapCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.13 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$en$WrapCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.13 to i8*)
}

define internal noundef align 8 %struct.Failure$en$DeepCode* @nish.failureCast$$Failure$en$DeepCode(%struct.Error* noundef nonnull readonly align 8 dereferenceable(24) nocapture %_link, %struct.Failure$en$DeepCode* noundef align 8 %witness) #2 {
entry:
  ret %struct.Failure$en$DeepCode* %witness
}

define internal noundef align 8 %struct.DbError* @nish.failureCast$$DbError(%struct.Error* noundef nonnull readonly align 8 dereferenceable(24) nocapture %_link, %struct.DbError* noundef align 8 %witness) #2 {
entry:
  ret %struct.DbError* %witness
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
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
