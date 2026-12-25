%struct.DbError = type { i8*, i8*, %struct.Error* }
%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.Failure$en$AppCode = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i32 }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_result.arr.i32.$Failure$en$AppCode = type { i1, %struct.nish_array*, %struct.Failure$en$AppCode* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.arr.i32.$DbError = type { i1, %struct.nish_array*, %struct.DbError* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.errname.DbError = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"DbError\00" }, align 8
@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"row \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c" missing\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"load \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"tests/cases/error_wrap_returned_context.ts:20:10\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"tests/cases/error_wrap_returned_context.ts:25:10\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" <- \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.errname.std.Failure = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Failure\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"LOAD\00" }, align 8
@.enumstr.AppCode = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*)], align 8
@.errcode.AppCode = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"AppCode\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare void @nish_panic_index(i64 noundef, i64 noundef) #4
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #2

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

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.arr.i32.$Failure$en$AppCode* @failed(i32 noundef %n) #1 {
entry:
  %r.addr = alloca %struct.nish_result.arr.i32.$DbError*, align 8
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.DbError*
  %2 = call i8* @nish_str_from_i32(i32 %n)
  %3 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* %2)
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [9 x i8] }* @.str.1 to i8*))
  call void @DbError.constructor(%struct.DbError* %1, i8* %4)
  %5 = call i8* @nish_alloc_struct(i64 24)
  %6 = bitcast i8* %5 to %struct.nish_result.arr.i32.$DbError*
  %7 = getelementptr inbounds %struct.nish_result.arr.i32.$DbError, %struct.nish_result.arr.i32.$DbError* %6, i32 0, i32 0
  store i1 false, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.arr.i32.$DbError, %struct.nish_result.arr.i32.$DbError* %6, i32 0, i32 2
  store %struct.DbError* %1, %struct.DbError** %8, align 8
  store %struct.nish_result.arr.i32.$DbError* %6, %struct.nish_result.arr.i32.$DbError** %r.addr, align 8
  %9 = load %struct.nish_result.arr.i32.$DbError*, %struct.nish_result.arr.i32.$DbError** %r.addr, align 8
  %10 = call i8* @nish_str_from_i32(i32 %n)
  %11 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*), i8* %10)
  %12 = call %struct.nish_result.arr.i32.$Failure$en$AppCode* @nish.resultContext$arr.i32$$DbError$en$AppCode(%struct.nish_result.arr.i32.$DbError* %9, i32 0, i8* %11, i1 false, i8* bitcast ({ i64, [49 x i8] }* @.str.3 to i8*))
  ret %struct.nish_result.arr.i32.$Failure$en$AppCode* %12
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.arr.i32.$Failure$en$AppCode* @loaded(i32 noundef %n) #1 {
entry:
  %r.addr = alloca %struct.nish_result.arr.i32.$DbError*, align 8
  %0 = add nsw i32 %n, 1
  %1 = call i8* @nish_alloc_struct(i64 24)
  %2 = bitcast i8* %1 to %struct.nish_array*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  store i64 2, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 1
  store i64 2, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %5 = call i8* @nish_alloc_struct(i64 8)
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 2
  store i8* %5, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %7 = bitcast i8* %5 to i32*
  %8 = getelementptr inbounds i32, i32* %7, i64 0
  store i32 %n, i32* %8, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %9 = getelementptr inbounds i32, i32* %7, i64 1
  store i32 %0, i32* %9, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %10 = call i8* @nish_alloc_struct(i64 24)
  %11 = bitcast i8* %10 to %struct.nish_result.arr.i32.$DbError*
  %12 = getelementptr inbounds %struct.nish_result.arr.i32.$DbError, %struct.nish_result.arr.i32.$DbError* %11, i32 0, i32 0
  store i1 true, i1* %12, align 1
  %13 = getelementptr inbounds %struct.nish_result.arr.i32.$DbError, %struct.nish_result.arr.i32.$DbError* %11, i32 0, i32 1
  store %struct.nish_array* %2, %struct.nish_array** %13, align 8
  store %struct.nish_result.arr.i32.$DbError* %11, %struct.nish_result.arr.i32.$DbError** %r.addr, align 8
  %14 = load %struct.nish_result.arr.i32.$DbError*, %struct.nish_result.arr.i32.$DbError** %r.addr, align 8
  %15 = call i8* @nish_str_from_i32(i32 %n)
  %16 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*), i8* %15)
  %17 = call %struct.nish_result.arr.i32.$Failure$en$AppCode* @nish.resultContext$arr.i32$$DbError$en$AppCode(%struct.nish_result.arr.i32.$DbError* %14, i32 0, i8* %16, i1 false, i8* bitcast ({ i64, [49 x i8] }* @.str.4 to i8*))
  ret %struct.nish_result.arr.i32.$Failure$en$AppCode* %17
}

define internal noundef i32 @churn() #1 {
entry:
  %kept.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %over.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %k.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  store i32 0, i32* %kept.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 64
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %3 = load i8*, i8** %2, align 8
  %4 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %5 = load i64, i64* %4, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %over.addr, align 8
  store i32 0, i32* %k.addr, align 4
  br label %for.cond.1

for.cond.1:
  %9 = load i32, i32* %k.addr, align 4
  %10 = icmp slt i32 %9, 64
  br i1 %10, label %for.body.1, label %for.end.1

for.body.1:
  %11 = load %struct.nish_array*, %struct.nish_array** %over.addr, align 8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 1
  %15 = load i64, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = icmp eq i64 %13, %15
  br i1 %16, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %11, i64 4)
  br label %push.store

push.store:
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %19 = bitcast i8* %18 to i32*
  %20 = getelementptr inbounds i32, i32* %19, i64 %13
  store i32 1886417008, i32* %20, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %21 = add i64 %13, 1
  store i64 %21, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = trunc i64 %21 to i32
  br label %for.inc.1

for.inc.1:
  %23 = load i32, i32* %k.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %k.addr, align 4
  br label %for.cond.1

for.end.1:
  %25 = load i32, i32* %kept.addr, align 4
  %26 = load %struct.nish_array*, %struct.nish_array** %over.addr, align 8
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 0
  %28 = load i64, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %29 = trunc i64 %28 to i32
  %30 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %25, i32 %29)
  %31 = extractvalue { i32, i1 } %30, 0
  %32 = extractvalue { i32, i1 } %30, 1
  br i1 %32, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %31, i32* %kept.addr, align 4
  %33 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %34 = load i8*, i8** %33, align 8
  %35 = icmp eq i8* %34, %3
  br i1 %35, label %pass.rewind, label %pass.free

pass.rewind:
  %36 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %5, i64* %36, align 8
  br label %pass.done

pass.free:
  %37 = ptrtoint i8* %3 to i64
  %38 = add i64 %37, %5
  call void @nish_arena_release(i64 %38)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %39 = load i32, i32* %i.addr, align 4
  %40 = add nsw i32 %39, 1
  store i32 %40, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %41 = load i32, i32* %kept.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %41

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @nish_main() #1 {
entry:
  %bad.addr = alloca %struct.nish_result.arr.i32.$Failure$en$AppCode*, align 8
  %good.addr = alloca %struct.nish_result.arr.i32.$Failure$en$AppCode*, align 8
  %cause.addr = alloca %struct.Error*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_result.arr.i32.$Failure$en$AppCode* @failed(i32 5)
  store %struct.nish_result.arr.i32.$Failure$en$AppCode* %0, %struct.nish_result.arr.i32.$Failure$en$AppCode** %bad.addr, align 8
  %1 = call %struct.nish_result.arr.i32.$Failure$en$AppCode* @loaded(i32 5)
  store %struct.nish_result.arr.i32.$Failure$en$AppCode* %1, %struct.nish_result.arr.i32.$Failure$en$AppCode** %good.addr, align 8
  %2 = call i32 @churn()
  %3 = load %struct.nish_result.arr.i32.$Failure$en$AppCode*, %struct.nish_result.arr.i32.$Failure$en$AppCode** %bad.addr, align 8
  %4 = getelementptr inbounds %struct.nish_result.arr.i32.$Failure$en$AppCode, %struct.nish_result.arr.i32.$Failure$en$AppCode* %3, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  br i1 %5, label %lor.end, label %lor.rhs

lor.rhs:
  %6 = load %struct.nish_result.arr.i32.$Failure$en$AppCode*, %struct.nish_result.arr.i32.$Failure$en$AppCode** %good.addr, align 8
  %7 = getelementptr inbounds %struct.nish_result.arr.i32.$Failure$en$AppCode, %struct.nish_result.arr.i32.$Failure$en$AppCode* %6, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = xor i1 %8, true
  br label %lor.end

lor.end:
  %10 = phi i1 [ true, %entry ], [ %9, %lor.rhs ]
  br i1 %10, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %11 = load %struct.nish_result.arr.i32.$Failure$en$AppCode*, %struct.nish_result.arr.i32.$Failure$en$AppCode** %bad.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.arr.i32.$Failure$en$AppCode, %struct.nish_result.arr.i32.$Failure$en$AppCode* %11, i32 0, i32 2
  %13 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %12, align 8
  %14 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %13, i32 0, i32 2
  %15 = load %struct.Error*, %struct.Error** %14, align 8
  store %struct.Error* %15, %struct.Error** %cause.addr, align 8
  %16 = load %struct.nish_result.arr.i32.$Failure$en$AppCode*, %struct.nish_result.arr.i32.$Failure$en$AppCode** %bad.addr, align 8
  %17 = getelementptr inbounds %struct.nish_result.arr.i32.$Failure$en$AppCode, %struct.nish_result.arr.i32.$Failure$en$AppCode* %16, i32 0, i32 2
  %18 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %17, align 8
  %19 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %18, i32 0, i32 1
  %20 = load i8*, i8** %19, align 8
  %21 = call i8* @nish_str_concat(i8* %20, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*))
  %22 = load %struct.Error*, %struct.Error** %cause.addr, align 8
  %23 = icmp eq %struct.Error* %22, null
  br i1 %23, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %24 = load %struct.Error*, %struct.Error** %cause.addr, align 8
  %25 = getelementptr inbounds %struct.Error, %struct.Error* %24, i32 0, i32 1
  %26 = load i8*, i8** %25, align 8
  br label %cond.end

cond.end:
  %27 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %cond.true ], [ %26, %cond.false ]
  %28 = call i8* @nish_str_concat(i8* %21, i8* %27)
  call void @nish_print(i8* %28)
  %29 = load %struct.nish_result.arr.i32.$Failure$en$AppCode*, %struct.nish_result.arr.i32.$Failure$en$AppCode** %good.addr, align 8
  %30 = getelementptr inbounds %struct.nish_result.arr.i32.$Failure$en$AppCode, %struct.nish_result.arr.i32.$Failure$en$AppCode* %29, i32 0, i32 1
  %31 = load %struct.nish_array*, %struct.nish_array** %30, align 8
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  %33 = load i64, i64* %32, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %34 = icmp ult i64 0, %33
  br i1 %34, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %33)
  unreachable

bounds.ok:
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %37 = bitcast i8* %36 to i32*
  %38 = getelementptr inbounds i32, i32* %37, i64 0
  %39 = load i32, i32* %38, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %40 = call i8* @nish_str_from_i32(i32 %39)
  %41 = call i8* @nish_str_concat(i8* %40, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %42 = load %struct.nish_result.arr.i32.$Failure$en$AppCode*, %struct.nish_result.arr.i32.$Failure$en$AppCode** %good.addr, align 8
  %43 = getelementptr inbounds %struct.nish_result.arr.i32.$Failure$en$AppCode, %struct.nish_result.arr.i32.$Failure$en$AppCode* %42, i32 0, i32 1
  %44 = load %struct.nish_array*, %struct.nish_array** %43, align 8
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 0
  %46 = load i64, i64* %45, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %47 = icmp ult i64 1, %46
  br i1 %47, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 1, i64 %46)
  unreachable

bounds.ok.1:
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 2
  %49 = load i8*, i8** %48, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %50 = bitcast i8* %49 to i32*
  %51 = getelementptr inbounds i32, i32* %50, i64 1
  %52 = load i32, i32* %51, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %53 = call i8* @nish_str_from_i32(i32 %52)
  %54 = call i8* @nish_str_concat(i8* %41, i8* %53)
  call void @nish_print(i8* %54)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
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

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.arr.i32.$Failure$en$AppCode* @nish.resultContext$arr.i32$$DbError$en$AppCode(%struct.nish_result.arr.i32.$DbError* noundef nonnull align 8 dereferenceable(24) %r, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.arr.i32.$DbError, %struct.nish_result.arr.i32.$DbError* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  br i1 %1, label %if.then, label %if.end

if.then:
  %2 = bitcast %struct.nish_result.arr.i32.$DbError* %r to %struct.nish_result.arr.i32.$Failure$en$AppCode*
  ret %struct.nish_result.arr.i32.$Failure$en$AppCode* %2

if.end:
  %3 = call i8* @nish_alloc_struct(i64 72)
  %4 = bitcast i8* %3 to %struct.Failure$en$AppCode*
  %5 = getelementptr inbounds %struct.nish_result.arr.i32.$DbError, %struct.nish_result.arr.i32.$DbError* %r, i32 0, i32 2
  %6 = load %struct.DbError*, %struct.DbError** %5, align 8
  %7 = bitcast %struct.DbError* %6 to %struct.Error*
  %8 = call i8* @nish_alloc_struct(i64 24)
  %9 = bitcast i8* %8 to %struct.nish_array*
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  store i64 0, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 1
  store i64 0, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  store i8* null, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  call void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* %4, i32 %code, i8* %message, %struct.Error* %7, i1 %shown, i8* %location, %struct.nish_array* %9, i1 false, double 0x0000000000000000)
  %13 = call i8* @nish_alloc_struct(i64 24)
  %14 = bitcast i8* %13 to %struct.nish_result.arr.i32.$Failure$en$AppCode*
  %15 = getelementptr inbounds %struct.nish_result.arr.i32.$Failure$en$AppCode, %struct.nish_result.arr.i32.$Failure$en$AppCode* %14, i32 0, i32 0
  store i1 false, i1* %15, align 1
  %16 = getelementptr inbounds %struct.nish_result.arr.i32.$Failure$en$AppCode, %struct.nish_result.arr.i32.$Failure$en$AppCode* %14, i32 0, i32 2
  store %struct.Failure$en$AppCode* %4, %struct.Failure$en$AppCode** %16, align 8
  ret %struct.nish_result.arr.i32.$Failure$en$AppCode* %14
}

define internal noundef nonnull align 8 i8* @nish.failureCodeText$en$AppCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$en$AppCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*)
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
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
!11 = !{!9, !7, i64 8}
!12 = !{!9, !8, i64 16}
!13 = !{!"element i32", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
