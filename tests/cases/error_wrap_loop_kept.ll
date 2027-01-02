%struct.DbError = type { i8*, i8*, %struct.Error*, i32 }
%struct.Holder = type { %struct.Error* }
%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.Failure$en$AppCode = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i32 }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.errname.DbError = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"DbError\00" }, align 8
@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"load\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"tests/cases/error_wrap_loop_kept.ts:25:10\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"row\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"tests/cases/error_wrap_loop_kept.ts:32:21\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"tests/cases/error_wrap_loop_kept.ts:70:19\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.errname.std.Failure = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Failure\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"LOAD\00" }, align 8
@.enumstr.AppCode = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*)], align 8
@.errcode.AppCode = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"AppCode\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #5
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #3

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

define internal void @DbError.constructor(%struct.DbError* noundef nonnull noalias align 8 dereferenceable(32) nocapture %this, i8* noundef nonnull noalias readonly align 8 %message, i32 noundef %code) #0 {
entry:
  %0 = getelementptr inbounds %struct.DbError, %struct.DbError* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.errname.DbError to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.DbError, %struct.DbError* %this, i32 0, i32 2
  store %struct.Error* null, %struct.Error** %1, align 8
  %2 = getelementptr inbounds %struct.DbError, %struct.DbError* %this, i32 0, i32 1
  store i8* %message, i8** %2, align 8
  %3 = getelementptr inbounds %struct.DbError, %struct.DbError* %this, i32 0, i32 3
  store i32 %code, i32* %3, align 4
  ret void
}

define internal noundef i32 @codeOf(%struct.Error* noundef nonnull align 8 dereferenceable(24) %e) #1 {
entry:
  %found.addr = alloca %struct.DbError*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.DbError* @nish.failureFindCause$$DbError(%struct.Error* %e, %struct.DbError* null)
  store %struct.DbError* %0, %struct.DbError** %found.addr, align 8
  %1 = load %struct.DbError*, %struct.DbError** %found.addr, align 8
  %2 = icmp eq %struct.DbError* %1, null
  br i1 %2, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %3 = load %struct.DbError*, %struct.DbError** %found.addr, align 8
  %4 = getelementptr inbounds %struct.DbError, %struct.DbError* %3, i32 0, i32 3
  %5 = load i32, i32* %4, align 4
  br label %cond.end

cond.end:
  %6 = phi i32 [ -1, %cond.true ], [ %5, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %6
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Error* @load(%struct.DbError* noundef nonnull align 8 dereferenceable(32) %e) #0 {
entry:
  %0 = bitcast %struct.DbError* %e to %struct.Error*
  %1 = call %struct.Failure$en$AppCode* @nish.failureWrap$en$AppCode(%struct.Error* %0, i32 0, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i1 false, i8* bitcast ({ i64, [42 x i8] }* @.str.1 to i8*))
  %2 = bitcast %struct.Failure$en$AppCode* %1 to %struct.Error*
  ret %struct.Error* %2
}

define internal noundef i32 @inOuter(i32 noundef %passes) #1 {
entry:
  %first.addr = alloca %struct.Error*, align 8
  %i.addr = alloca i32, align 4
  %e.addr = alloca %struct.DbError*, align 8
  %wrapped.addr = alloca %struct.Failure$en$AppCode*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store %struct.Error* null, %struct.Error** %first.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %passes
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = call i8* @nish_alloc_struct(i64 32)
  %3 = bitcast i8* %2 to %struct.DbError*
  %4 = load i32, i32* %i.addr, align 4
  %5 = add nsw i32 %4, 7
  call void @DbError.constructor(%struct.DbError* %3, i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*), i32 %5)
  store %struct.DbError* %3, %struct.DbError** %e.addr, align 8
  %6 = load %struct.DbError*, %struct.DbError** %e.addr, align 8
  %7 = bitcast %struct.DbError* %6 to %struct.Error*
  %8 = call %struct.Failure$en$AppCode* @nish.failureWrap$en$AppCode(%struct.Error* %7, i32 0, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i1 false, i8* bitcast ({ i64, [42 x i8] }* @.str.3 to i8*))
  store %struct.Failure$en$AppCode* %8, %struct.Failure$en$AppCode** %wrapped.addr, align 8
  %9 = load %struct.Error*, %struct.Error** %first.addr, align 8
  %10 = icmp eq %struct.Error* %9, null
  br i1 %10, label %if.then, label %if.end

if.then:
  %11 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %wrapped.addr, align 8
  %12 = bitcast %struct.Failure$en$AppCode* %11 to %struct.Error*
  store %struct.Error* %12, %struct.Error** %first.addr, align 8
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %13 = load i32, i32* %i.addr, align 4
  %14 = add nsw i32 %13, 1
  store i32 %14, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %15 = load %struct.Error*, %struct.Error** %first.addr, align 8
  %16 = icmp eq %struct.Error* %15, null
  br i1 %16, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %17 = load %struct.Error*, %struct.Error** %first.addr, align 8
  %18 = call i32 @codeOf(%struct.Error* %17)
  br label %cond.end

cond.end:
  %19 = phi i32 [ -2, %cond.true ], [ %18, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %19
}

define internal noundef i32 @inArray(i32 noundef %passes) #1 {
entry:
  %all.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %e.addr = alloca %struct.DbError*, align 8
  %sum.addr = alloca i32, align 4
  %e.addr.1 = alloca %struct.Error*, align 8
  %forof.idx = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %all.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, %passes
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = call i8* @nish_alloc_struct(i64 32)
  %6 = bitcast i8* %5 to %struct.DbError*
  %7 = load i32, i32* %i.addr, align 4
  %8 = add nsw i32 %7, 1
  call void @DbError.constructor(%struct.DbError* %6, i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*), i32 %8)
  store %struct.DbError* %6, %struct.DbError** %e.addr, align 8
  %9 = load %struct.nish_array*, %struct.nish_array** %all.addr, align 8
  %10 = load %struct.DbError*, %struct.DbError** %e.addr, align 8
  %11 = call %struct.Error* @load(%struct.DbError* %10)
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 1
  %15 = load i64, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = icmp eq i64 %13, %15
  br i1 %16, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %9, i64 8)
  br label %push.store

push.store:
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %19 = bitcast i8* %18 to %struct.Error**
  %20 = getelementptr inbounds %struct.Error*, %struct.Error** %19, i64 %13
  store %struct.Error* %11, %struct.Error** %20, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %21 = add i64 %13, 1
  store i64 %21, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = trunc i64 %21 to i32
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  store i32 0, i32* %sum.addr, align 4
  %25 = load %struct.nish_array*, %struct.nish_array** %all.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %26 = load i64, i64* %forof.idx, align 8
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 0
  %28 = load i64, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %29 = icmp ult i64 %26, %28
  br i1 %29, label %forof.body, label %forof.end

forof.body:
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %32 = bitcast i8* %31 to %struct.Error**
  %33 = getelementptr inbounds %struct.Error*, %struct.Error** %32, i64 %26
  %34 = load %struct.Error*, %struct.Error** %33, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.Error* %34, %struct.Error** %e.addr.1, align 8
  %35 = load i32, i32* %sum.addr, align 4
  %36 = load %struct.Error*, %struct.Error** %e.addr.1, align 8
  %37 = call i32 @codeOf(%struct.Error* %36)
  %38 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %35, i32 %37)
  %39 = extractvalue { i32, i1 } %38, 0
  %40 = extractvalue { i32, i1 } %38, 1
  br i1 %40, label %ovf.fail, label %ovf.ok

ovf.ok:
  %41 = and i32 %39, 1023
  store i32 %41, i32* %sum.addr, align 4
  br label %forof.inc

forof.inc:
  %42 = load i64, i64* %forof.idx, align 8
  %43 = add i64 %42, 1
  store i64 %43, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %44 = load i32, i32* %sum.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %44

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @inField(i32 noundef %passes) #1 {
entry:
  %holder.addr = alloca %struct.Holder*, align 8
  %Holder.obj = alloca %struct.Holder, align 8
  %i.addr = alloca i32, align 4
  %e.addr = alloca %struct.DbError*, align 8
  %held.addr = alloca %struct.Error*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Holder, %struct.Holder* %Holder.obj, i32 0, i32 0
  store %struct.Error* null, %struct.Error** %0, align 8, !tbaa !17
  store %struct.Holder* %Holder.obj, %struct.Holder** %holder.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %1 = load i32, i32* %i.addr, align 4
  %2 = icmp slt i32 %1, %passes
  br i1 %2, label %for.body, label %for.end

for.body:
  %3 = call i8* @nish_alloc_struct(i64 32)
  %4 = bitcast i8* %3 to %struct.DbError*
  %5 = load i32, i32* %i.addr, align 4
  %6 = add nsw i32 %5, 5
  call void @DbError.constructor(%struct.DbError* %4, i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*), i32 %6)
  store %struct.DbError* %4, %struct.DbError** %e.addr, align 8
  %7 = load i32, i32* %i.addr, align 4
  %8 = icmp eq i32 %7, 1
  br i1 %8, label %if.then, label %if.end

if.then:
  %9 = load %struct.Holder*, %struct.Holder** %holder.addr, align 8
  %10 = load %struct.DbError*, %struct.DbError** %e.addr, align 8
  %11 = call %struct.Error* @load(%struct.DbError* %10)
  %12 = getelementptr inbounds %struct.Holder, %struct.Holder* %9, i32 0, i32 0
  store %struct.Error* %11, %struct.Error** %12, align 8, !tbaa !17
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %13 = load i32, i32* %i.addr, align 4
  %14 = add nsw i32 %13, 1
  store i32 %14, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %15 = load %struct.Holder*, %struct.Holder** %holder.addr, align 8
  %16 = getelementptr inbounds %struct.Holder, %struct.Holder* %15, i32 0, i32 0
  %17 = load %struct.Error*, %struct.Error** %16, align 8, !tbaa !17
  store %struct.Error* %17, %struct.Error** %held.addr, align 8
  %18 = load %struct.Error*, %struct.Error** %held.addr, align 8
  %19 = icmp eq %struct.Error* %18, null
  br i1 %19, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %20 = load %struct.Error*, %struct.Error** %held.addr, align 8
  %21 = call i32 @codeOf(%struct.Error* %20)
  br label %cond.end

cond.end:
  %22 = phi i32 [ -2, %cond.true ], [ %21, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %22
}

define internal noundef align 8 %struct.DbError* @through(%struct.DbError* noundef nonnull align 8 dereferenceable(32) %e) #1 {
entry:
  %wrapped.addr = alloca %struct.Failure$en$AppCode*, align 8
  %found.addr = alloca %struct.DbError*, align 8
  %0 = bitcast %struct.DbError* %e to %struct.Error*
  %1 = call %struct.Failure$en$AppCode* @nish.failureWrap$en$AppCode(%struct.Error* %0, i32 0, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i1 false, i8* bitcast ({ i64, [42 x i8] }* @.str.4 to i8*))
  store %struct.Failure$en$AppCode* %1, %struct.Failure$en$AppCode** %wrapped.addr, align 8
  %2 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %wrapped.addr, align 8
  %3 = bitcast %struct.Failure$en$AppCode* %2 to %struct.Error*
  %4 = call %struct.DbError* @nish.failureFindCause$$DbError(%struct.Error* %3, %struct.DbError* null)
  store %struct.DbError* %4, %struct.DbError** %found.addr, align 8
  %5 = load %struct.DbError*, %struct.DbError** %found.addr, align 8
  ret %struct.DbError* %5
}

define internal noundef i32 @foundAgain(i32 noundef %passes) #1 {
entry:
  %first.addr = alloca %struct.DbError*, align 8
  %i.addr = alloca i32, align 4
  %e.addr = alloca %struct.DbError*, align 8
  %found.addr = alloca %struct.DbError*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store %struct.DbError* null, %struct.DbError** %first.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %passes
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = call i8* @nish_alloc_struct(i64 32)
  %3 = bitcast i8* %2 to %struct.DbError*
  %4 = load i32, i32* %i.addr, align 4
  %5 = add nsw i32 %4, 9
  call void @DbError.constructor(%struct.DbError* %3, i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*), i32 %5)
  store %struct.DbError* %3, %struct.DbError** %e.addr, align 8
  %6 = load %struct.DbError*, %struct.DbError** %e.addr, align 8
  %7 = call %struct.DbError* @through(%struct.DbError* %6)
  store %struct.DbError* %7, %struct.DbError** %found.addr, align 8
  %8 = load %struct.DbError*, %struct.DbError** %first.addr, align 8
  %9 = icmp eq %struct.DbError* %8, null
  br i1 %9, label %if.then, label %if.end

if.then:
  %10 = load %struct.DbError*, %struct.DbError** %found.addr, align 8
  store %struct.DbError* %10, %struct.DbError** %first.addr, align 8
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %11 = load i32, i32* %i.addr, align 4
  %12 = add nsw i32 %11, 1
  store i32 %12, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %13 = load %struct.DbError*, %struct.DbError** %first.addr, align 8
  %14 = icmp eq %struct.DbError* %13, null
  br i1 %14, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %15 = load %struct.DbError*, %struct.DbError** %first.addr, align 8
  %16 = getelementptr inbounds %struct.DbError, %struct.DbError* %15, i32 0, i32 3
  %17 = load i32, i32* %16, align 4
  br label %cond.end

cond.end:
  %18 = phi i32 [ -2, %cond.true ], [ %17, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %18
}

define noundef i32 @nish_main() #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @inOuter(i32 3000)
  %1 = call i8* @nish_str_from_i32(i32 %0)
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %3 = call i32 @inArray(i32 3000)
  %4 = call i8* @nish_str_from_i32(i32 %3)
  %5 = call i8* @nish_str_concat(i8* %2, i8* %4)
  %6 = call i8* @nish_str_concat(i8* %5, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %7 = call i32 @inField(i32 3000)
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* %6, i8* %8)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %11 = call i32 @foundAgain(i32 3000)
  %12 = call i8* @nish_str_from_i32(i32 %11)
  %13 = call i8* @nish_str_concat(i8* %10, i8* %12)
  call void @nish_print(i8* %13)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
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
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %6 = bitcast i8* %5 to %struct.Error**
  %7 = getelementptr inbounds %struct.Error*, %struct.Error** %6, i64 %0
  %8 = load %struct.Error*, %struct.Error** %7, align 8, !alias.scope !4, !noalias !3, !tbaa !14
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
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !12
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
  %28 = load i64, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %29 = icmp eq i64 %26, %28
  br i1 %29, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %23, i64 8)
  br label %push.store

push.store:
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %32 = bitcast i8* %31 to %struct.Error**
  %33 = getelementptr inbounds %struct.Error*, %struct.Error** %32, i64 %26
  store %struct.Error* %24, %struct.Error** %33, align 8, !alias.scope !4, !noalias !3, !tbaa !14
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

define internal noundef align 8 %struct.DbError* @nish.failureCast$$DbError(%struct.Error* noundef nonnull readonly align 8 dereferenceable(24) nocapture %_link, %struct.DbError* noundef align 8 %witness) #3 {
entry:
  ret %struct.DbError* %witness
}

define internal noundef nonnull align 8 i8* @nish.failureCodeText$en$AppCode(i32 noundef %_code) #3 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.7 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$en$AppCode(i32 noundef %_code) #3 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.7 to i8*)
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!18, !19, !20, !21, !22}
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
!13 = !{!"element ptr", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{!"ptr", !6, i64 0}
!16 = !{!"Holder", !15, i64 0}
!17 = !{!16, !15, i64 0}
!18 = !{i32 8, !"cf-protection-branch", i32 1}
!19 = !{i32 8, !"cf-protection-return", i32 1}
!20 = !{i32 8, !"branch-target-enforcement", i32 1}
!21 = !{i32 8, !"sign-return-address", i32 1}
!22 = !{i32 4, !"probe-stack", !"inline-asm"}
