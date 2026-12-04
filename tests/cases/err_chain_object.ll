%struct.DbError = type { i8*, i8*, %struct.Error* }
%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.Failure$en$IoCode = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i32 }
%struct.Failure$en$AppCode = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i32 }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_array = type { i64, i64, i8* }
%struct.Failure$str = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.errname.DbError = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"DbError\00" }, align 8
@.str.0 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"no file\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"tests/cases/err_chain_object.ts:19:14\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"query failed\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"user missing\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"tests/cases/err_chain_object.ts:21:15\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"bare\00" }, align 8
@.errname.PlainError = linkonce_odr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"Error\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"\5Cx\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.errname.std.Failure = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Failure\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c" (\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c")\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"(cause chain truncated)\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\0A\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"\0Acaused by: \00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"ENOENT\00" }, align 8
@.enumstr.IoCode = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*)], align 8
@.errcode.IoCode = linkonce_odr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"IoCode\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"NOT_FOUND\00" }, align 8
@.enumstr.AppCode = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [10 x i8] }* @.str.15 to i8*)], align 8
@.errcode.AppCode = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"AppCode\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #5
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare i64 @llvm.smin.i64(i64, i64) #2
declare i64 @llvm.smax.i64(i64, i64) #2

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

define internal void @DbError.constructor(%struct.DbError* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause) #0 {
entry:
  %0 = getelementptr inbounds %struct.DbError, %struct.DbError* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.errname.DbError to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.DbError, %struct.DbError* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.DbError, %struct.DbError* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  ret void
}

define noundef i32 @nish_main() #1 {
entry:
  %io.addr = alloca %struct.Failure$en$IoCode*, align 8
  %db.addr = alloca %struct.DbError*, align 8
  %top.addr = alloca %struct.Failure$en$AppCode*, align 8
  %line.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %plain.addr = alloca %struct.Error*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.Failure$en$IoCode* @nish.failureNew$en$IoCode(i32 0, i8* bitcast ({ i64, [8 x i8] }* @.str.0 to i8*), i1 false, i8* bitcast ({ i64, [38 x i8] }* @.str.1 to i8*))
  store %struct.Failure$en$IoCode* %0, %struct.Failure$en$IoCode** %io.addr, align 8
  %1 = call i8* @nish_alloc_struct(i64 24)
  %2 = bitcast i8* %1 to %struct.DbError*
  %3 = load %struct.Failure$en$IoCode*, %struct.Failure$en$IoCode** %io.addr, align 8
  %4 = bitcast %struct.Failure$en$IoCode* %3 to %struct.Error*
  call void @DbError.constructor(%struct.DbError* %2, i8* bitcast ({ i64, [13 x i8] }* @.str.2 to i8*), %struct.Error* %4)
  store %struct.DbError* %2, %struct.DbError** %db.addr, align 8
  %5 = load %struct.DbError*, %struct.DbError** %db.addr, align 8
  %6 = bitcast %struct.DbError* %5 to %struct.Error*
  %7 = call %struct.Failure$en$AppCode* @nish.failureWrap$en$AppCode(%struct.Error* %6, i32 0, i8* bitcast ({ i64, [13 x i8] }* @.str.3 to i8*), i1 false, i8* bitcast ({ i64, [38 x i8] }* @.str.4 to i8*))
  store %struct.Failure$en$AppCode* %7, %struct.Failure$en$AppCode** %top.addr, align 8
  %8 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %top.addr, align 8
  %9 = bitcast %struct.Failure$en$AppCode* %8 to %struct.Error*
  %10 = call %struct.nish_array* @nish.failureErrorChain(%struct.Error* %9)
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %11 = load i64, i64* %forof.idx, align 8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = icmp ult i64 %11, %13
  br i1 %14, label %forof.body, label %forof.end

forof.body:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  %19 = load i8*, i8** %18, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i8* %19, i8** %line.addr, align 8
  %20 = load i8*, i8** %line.addr, align 8
  call void @nish_print(i8* %20)
  br label %forof.inc

forof.inc:
  %21 = load i64, i64* %forof.idx, align 8
  %22 = add i64 %21, 1
  store i64 %22, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %23 = load %struct.DbError*, %struct.DbError** %db.addr, align 8
  %24 = bitcast %struct.DbError* %23 to %struct.Error*
  %25 = call i8* @nish.failureErrorText(%struct.Error* %24)
  call void @nish_print(i8* %25)
  %26 = call %struct.Error* @nish.newError(i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), %struct.Error* null)
  store %struct.Error* %26, %struct.Error** %plain.addr, align 8
  %27 = load %struct.Error*, %struct.Error** %plain.addr, align 8
  %28 = call i8* @nish.failureErrorText(%struct.Error* %27)
  call void @nish_print(i8* %28)
  %29 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %top.addr, align 8
  %30 = bitcast %struct.Failure$en$AppCode* %29 to %struct.Error*
  %31 = call %struct.nish_array* @nish.failureErrorChain(%struct.Error* %30)
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  %33 = load i64, i64* %32, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %34 = trunc i64 %33 to i32
  %35 = icmp eq i32 %34, 3
  br i1 %35, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %36 = phi i32 [ 0, %cond.true ], [ 1, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %36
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

define internal noundef i32 @nish.hexDigit(i32 noundef %nibble) #2 {
entry:
  %digit.addr = alloca i32, align 4
  %0 = and i32 %nibble, 15
  store i32 %0, i32* %digit.addr, align 4
  %1 = load i32, i32* %digit.addr, align 4
  %2 = icmp slt i32 %1, 10
  br i1 %2, label %cond.true, label %cond.false

cond.true:
  %3 = load i32, i32* %digit.addr, align 4
  %4 = add nsw i32 48, %3
  br label %cond.end

cond.false:
  %5 = load i32, i32* %digit.addr, align 4
  %6 = add nsw i32 87, %5
  br label %cond.end

cond.end:
  %7 = phi i32 [ %4, %cond.true ], [ %6, %cond.false ]
  ret i32 %7
}

define internal noundef nonnull align 8 i8* @nish.escapeControls(i8* noundef nonnull noalias readonly align 8 %text) #1 {
entry:
  %n.addr = alloca i32, align 4
  %parts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %run.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %code.addr = alloca i32, align 4
  %high.addr = alloca i8*, align 8
  %chr = alloca i8, align 1
  %low.addr = alloca i8*, align 8
  %chr.1 = alloca i8, align 1
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = bitcast i8* %text to i64*
  %1 = load i64, i64* %0, align 8
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %parts.addr, align 8
  store i32 0, i32* %run.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %6 = load i32, i32* %i.addr, align 4
  %7 = load i32, i32* %n.addr, align 4
  %8 = icmp slt i32 %6, %7
  br i1 %8, label %for.body, label %for.end

for.body:
  %9 = load i32, i32* %i.addr, align 4
  %10 = sext i32 %9 to i64
  %11 = getelementptr inbounds i8, i8* %text, i64 8
  %12 = getelementptr inbounds i8, i8* %11, i64 %10
  %13 = load i8, i8* %12, align 1
  %14 = zext i8 %13 to i32
  store i32 %14, i32* %code.addr, align 4
  %15 = load i32, i32* %code.addr, align 4
  %16 = icmp sge i32 %15, 32
  br i1 %16, label %land.rhs, label %land.end

land.rhs:
  %17 = load i32, i32* %code.addr, align 4
  %18 = icmp ne i32 %17, 127
  br label %land.end

land.end:
  %19 = phi i1 [ false, %for.body ], [ %18, %land.rhs ]
  br i1 %19, label %if.then, label %if.end

if.then:
  br label %for.inc

if.end:
  %20 = load i32, i32* %run.addr, align 4
  %21 = icmp sge i32 %20, 0
  br i1 %21, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %22 = load i32, i32* %run.addr, align 4
  %23 = load i32, i32* %i.addr, align 4
  %24 = icmp slt i32 %22, %23
  br label %land.end.1

land.end.1:
  %25 = phi i1 [ false, %if.end ], [ %24, %land.rhs.1 ]
  br i1 %25, label %if.then.1, label %if.end.1

if.then.1:
  %26 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %27 = bitcast i8* %text to i64*
  %28 = load i64, i64* %27, align 8
  %29 = load i32, i32* %run.addr, align 4
  %30 = sext i32 %29 to i64
  %31 = load i32, i32* %i.addr, align 4
  %32 = sext i32 %31 to i64
  %33 = call i64 @llvm.smin.i64(i64 %30, i64 %32)
  %34 = call i64 @llvm.smax.i64(i64 %30, i64 %32)
  %35 = sub i64 %34, %33
  %36 = getelementptr inbounds i8, i8* %text, i64 8
  %37 = getelementptr inbounds i8, i8* %36, i64 %33
  %38 = call i8* @nish_str_new(i8* %37, i64 %35)
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 0
  %40 = load i64, i64* %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 1
  %42 = load i64, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %43 = icmp eq i64 %40, %42
  br i1 %43, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %26, i64 8)
  br label %push.store

push.store:
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  %45 = load i8*, i8** %44, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %46 = bitcast i8* %45 to i8**
  %47 = getelementptr inbounds i8*, i8** %46, i64 %40
  store i8* %38, i8** %47, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %48 = add i64 %40, 1
  store i64 %48, i64* %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %49 = trunc i64 %48 to i32
  br label %if.end.1

if.end.1:
  %50 = load i32, i32* %code.addr, align 4
  %51 = ashr i32 %50, 4
  %52 = call i32 @nish.hexDigit(i32 %51)
  %53 = sext i32 %52 to i64
  %54 = trunc i64 %53 to i8
  store i8 %54, i8* %chr, align 1
  %55 = call i8* @nish_str_new(i8* %chr, i64 1)
  store i8* %55, i8** %high.addr, align 8
  %56 = load i32, i32* %code.addr, align 4
  %57 = call i32 @nish.hexDigit(i32 %56)
  %58 = sext i32 %57 to i64
  %59 = trunc i64 %58 to i8
  store i8 %59, i8* %chr.1, align 1
  %60 = call i8* @nish_str_new(i8* %chr.1, i64 1)
  store i8* %60, i8** %low.addr, align 8
  %61 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %62 = load i8*, i8** %high.addr, align 8
  %63 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.6 to i8*), i8* %62)
  %64 = load i8*, i8** %low.addr, align 8
  %65 = call i8* @nish_str_concat(i8* %63, i8* %64)
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 0
  %67 = load i64, i64* %66, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 1
  %69 = load i64, i64* %68, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %70 = icmp eq i64 %67, %69
  br i1 %70, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %61, i64 8)
  br label %push.store.1

push.store.1:
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 2
  %72 = load i8*, i8** %71, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %73 = bitcast i8* %72 to i8**
  %74 = getelementptr inbounds i8*, i8** %73, i64 %67
  store i8* %65, i8** %74, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %75 = add i64 %67, 1
  store i64 %75, i64* %66, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %76 = trunc i64 %75 to i32
  %77 = load i32, i32* %i.addr, align 4
  %78 = add nsw i32 %77, 1
  store i32 %78, i32* %run.addr, align 4
  br label %for.inc

for.inc:
  %79 = load i32, i32* %i.addr, align 4
  %80 = add nsw i32 %79, 1
  store i32 %80, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %81 = load i32, i32* %run.addr, align 4
  %82 = icmp eq i32 %81, 0
  br i1 %82, label %if.then.2, label %if.end.2

if.then.2:
  ret i8* %text

if.end.2:
  %83 = load i32, i32* %run.addr, align 4
  %84 = icmp sge i32 %83, 0
  br i1 %84, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %85 = load i32, i32* %run.addr, align 4
  %86 = load i32, i32* %n.addr, align 4
  %87 = icmp slt i32 %85, %86
  br label %land.end.2

land.end.2:
  %88 = phi i1 [ false, %if.end.2 ], [ %87, %land.rhs.2 ]
  br i1 %88, label %if.then.3, label %if.end.3

if.then.3:
  %89 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %90 = bitcast i8* %text to i64*
  %91 = load i64, i64* %90, align 8
  %92 = load i32, i32* %run.addr, align 4
  %93 = sext i32 %92 to i64
  %94 = load i32, i32* %n.addr, align 4
  %95 = sext i32 %94 to i64
  %96 = call i64 @llvm.smin.i64(i64 %93, i64 %95)
  %97 = call i64 @llvm.smax.i64(i64 %93, i64 %95)
  %98 = sub i64 %97, %96
  %99 = getelementptr inbounds i8, i8* %text, i64 8
  %100 = getelementptr inbounds i8, i8* %99, i64 %96
  %101 = call i8* @nish_str_new(i8* %100, i64 %98)
  %102 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 0
  %103 = load i64, i64* %102, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %104 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 1
  %105 = load i64, i64* %104, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %106 = icmp eq i64 %103, %105
  br i1 %106, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %89, i64 8)
  br label %push.store.2

push.store.2:
  %107 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 2
  %108 = load i8*, i8** %107, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %109 = bitcast i8* %108 to i8**
  %110 = getelementptr inbounds i8*, i8** %109, i64 %103
  store i8* %101, i8** %110, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %111 = add i64 %103, 1
  store i64 %111, i64* %102, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %112 = trunc i64 %111 to i32
  br label %if.end.3

if.end.3:
  %113 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %114 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %113, i64 0, i32 0
  %115 = load i64, i64* %114, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %116 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.7 to i8*) to i64*
  %117 = load i64, i64* %116, align 8
  %118 = sub i64 %115, 1
  %119 = mul i64 %117, %118
  %120 = icmp eq i64 %115, 0
  %121 = select i1 %120, i64 0, i64 %119
  store i64 %121, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %122 = load i64, i64* %join.at, align 8
  %123 = icmp ult i64 %122, %115
  br i1 %123, label %join.sum.body, label %join.copy

join.sum.body:
  %124 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %113, i64 0, i32 2
  %125 = load i8*, i8** %124, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %126 = bitcast i8* %125 to i8**
  %127 = getelementptr inbounds i8*, i8** %126, i64 %122
  %128 = load i8*, i8** %127, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %129 = load i64, i64* %join.total, align 8
  %130 = bitcast i8* %128 to i64*
  %131 = load i64, i64* %130, align 8
  %132 = add i64 %129, %131
  store i64 %132, i64* %join.total, align 8
  %133 = add i64 %122, 1
  store i64 %133, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %134 = load i64, i64* %join.total, align 8
  %135 = icmp ugt i64 %134, 2147483647
  %136 = add i64 %134, 9
  %137 = select i1 %135, i64 4611686018427387904, i64 %136
  %138 = call i8* @nish_alloc_struct(i64 %137)
  %139 = bitcast i8* %138 to i64*
  store i64 %134, i64* %139, align 8
  %140 = getelementptr inbounds i8, i8* %138, i64 8
  store i8* %140, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %141 = load i64, i64* %join.at, align 8
  %142 = icmp ult i64 %141, %115
  br i1 %142, label %join.part, label %join.end

join.part:
  %143 = load i8*, i8** %join.p, align 8
  %144 = icmp eq i64 %141, 0
  %145 = select i1 %144, i64 0, i64 %117
  %146 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.7 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %143, i8* %146, i64 %145, i1 false)
  %147 = getelementptr inbounds i8, i8* %143, i64 %145
  %148 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %113, i64 0, i32 2
  %149 = load i8*, i8** %148, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %150 = bitcast i8* %149 to i8**
  %151 = getelementptr inbounds i8*, i8** %150, i64 %141
  %152 = load i8*, i8** %151, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %153 = bitcast i8* %152 to i64*
  %154 = load i64, i64* %153, align 8
  %155 = getelementptr inbounds i8, i8* %152, i64 8
  %156 = icmp eq i64 %154, 1
  br i1 %156, label %join.byte, label %join.bulk

join.byte:
  %157 = load i8, i8* %155, align 1
  store i8 %157, i8* %147, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %147, i8* %155, i64 %154, i1 false)
  br label %join.next

join.next:
  %158 = getelementptr inbounds i8, i8* %147, i64 %154
  store i8* %158, i8** %join.p, align 8
  %159 = add i64 %141, 1
  store i64 %159, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %160 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %160, align 1
  ret i8* %138
}

define internal noundef nonnull align 8 i8* @nish.renderLink(%struct.Error* noundef nonnull readonly align 8 dereferenceable(24) nocapture %link) #1 {
entry:
  %failure.addr = alloca %struct.Failure$str*, align 8
  %0 = getelementptr inbounds %struct.Error, %struct.Error* %link, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8
  %2 = icmp eq i8* %1, bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*)
  %3 = bitcast %struct.Error* %link to %struct.Failure$str*
  %4 = select i1 %2, %struct.Failure$str* %3, %struct.Failure$str* null
  store %struct.Failure$str* %4, %struct.Failure$str** %failure.addr, align 8
  %5 = load %struct.Failure$str*, %struct.Failure$str** %failure.addr, align 8
  %6 = icmp ne %struct.Failure$str* %5, null
  br i1 %6, label %if.then, label %if.end

if.then:
  %7 = load %struct.Failure$str*, %struct.Failure$str** %failure.addr, align 8
  %8 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %7, i32 0, i32 3
  %9 = load i8*, i8** %8, align 8
  %10 = call i64 @nish_arena_mark()
  %11 = call i8* @nish.escapeControls(i8* %9)
  %12 = call i8* @nish_arena_keep(i64 %10, i8* %11)
  %13 = call i8* @nish_str_concat(i8* %12, i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*))
  %14 = load %struct.Failure$str*, %struct.Failure$str** %failure.addr, align 8
  %15 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %14, i32 0, i32 1
  %16 = load i8*, i8** %15, align 8
  %17 = call i64 @nish_arena_mark()
  %18 = call i8* @nish.escapeControls(i8* %16)
  %19 = call i8* @nish_arena_keep(i64 %17, i8* %18)
  %20 = call i8* @nish_str_concat(i8* %13, i8* %19)
  %21 = call i8* @nish_str_concat(i8* %20, i8* bitcast ({ i64, [3 x i8] }* @.str.9 to i8*))
  %22 = load %struct.Failure$str*, %struct.Failure$str** %failure.addr, align 8
  %23 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %22, i32 0, i32 5
  %24 = load i8*, i8** %23, align 8
  %25 = call i64 @nish_arena_mark()
  %26 = call i8* @nish.escapeControls(i8* %24)
  %27 = call i8* @nish_arena_keep(i64 %25, i8* %26)
  %28 = call i8* @nish_str_concat(i8* %21, i8* %27)
  %29 = call i8* @nish_str_concat(i8* %28, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*))
  ret i8* %29

if.end:
  %30 = getelementptr inbounds %struct.Error, %struct.Error* %link, i32 0, i32 0
  %31 = load i8*, i8** %30, align 8
  %32 = call i64 @nish_arena_mark()
  %33 = call i8* @nish.escapeControls(i8* %31)
  %34 = call i8* @nish_arena_keep(i64 %32, i8* %33)
  %35 = call i8* @nish_str_concat(i8* %34, i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*))
  %36 = getelementptr inbounds %struct.Error, %struct.Error* %link, i32 0, i32 1
  %37 = load i8*, i8** %36, align 8
  %38 = call i64 @nish_arena_mark()
  %39 = call i8* @nish.escapeControls(i8* %37)
  %40 = call i8* @nish_arena_keep(i64 %38, i8* %39)
  %41 = call i8* @nish_str_concat(i8* %35, i8* %40)
  ret i8* %41
}

define internal void @nish.renderChain(%struct.Error* noundef nonnull align 8 dereferenceable(24) %head, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %lines) #1 {
entry:
  %seen.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %link.addr = alloca %struct.Error*, align 8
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
  br i1 %4, label %while.body, label %while.end

while.body:
  %5 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = trunc i64 %7 to i32
  %9 = icmp sge i32 %8, 64
  br i1 %9, label %lor.end, label %lor.rhs

lor.rhs:
  %10 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %11 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %12 = call i1 @nish.visited(%struct.nish_array* %10, %struct.Error* %11)
  br label %lor.end

lor.end:
  %13 = phi i1 [ true, %while.body ], [ %12, %lor.rhs ]
  br i1 %13, label %if.then, label %if.end

if.then:
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lines, i64 0, i32 0
  %15 = load i64, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lines, i64 0, i32 1
  %17 = load i64, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %18 = icmp eq i64 %15, %17
  br i1 %18, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %lines, i64 8)
  br label %push.store

push.store:
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lines, i64 0, i32 2
  %20 = load i8*, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %21 = bitcast i8* %20 to i8**
  %22 = getelementptr inbounds i8*, i8** %21, i64 %15
  store i8* bitcast ({ i64, [24 x i8] }* @.str.11 to i8*), i8** %22, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %23 = add i64 %15, 1
  store i64 %23, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %24 = trunc i64 %23 to i32
  ret void

if.end:
  %25 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %26 = call i64 @nish_arena_mark()
  %27 = call i8* @nish.renderLink(%struct.Error* %25)
  %28 = call i8* @nish_arena_keep(i64 %26, i8* %27)
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lines, i64 0, i32 0
  %30 = load i64, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lines, i64 0, i32 1
  %32 = load i64, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %33 = icmp eq i64 %30, %32
  br i1 %33, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %lines, i64 8)
  br label %push.store.1

push.store.1:
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lines, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %36 = bitcast i8* %35 to i8**
  %37 = getelementptr inbounds i8*, i8** %36, i64 %30
  store i8* %28, i8** %37, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %38 = add i64 %30, 1
  store i64 %38, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %39 = trunc i64 %38 to i32
  %40 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %41 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 0
  %43 = load i64, i64* %42, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 1
  %45 = load i64, i64* %44, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %46 = icmp eq i64 %43, %45
  br i1 %46, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %40, i64 8)
  br label %push.store.2

push.store.2:
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 2
  %48 = load i8*, i8** %47, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %49 = bitcast i8* %48 to %struct.Error**
  %50 = getelementptr inbounds %struct.Error*, %struct.Error** %49, i64 %43
  store %struct.Error* %41, %struct.Error** %50, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %51 = add i64 %43, 1
  store i64 %51, i64* %42, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %52 = trunc i64 %51 to i32
  %53 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %54 = getelementptr inbounds %struct.Error, %struct.Error* %53, i32 0, i32 2
  %55 = load %struct.Error*, %struct.Error** %54, align 8
  store %struct.Error* %55, %struct.Error** %link.addr, align 8
  br label %while.cond

while.end:
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.failureErrorChain(%struct.Error* noundef nonnull align 8 dereferenceable(24) %head) #1 {
entry:
  %lines.addr = alloca %struct.nish_array*, align 8
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1, %struct.nish_array** %lines.addr, align 8
  %5 = load %struct.nish_array*, %struct.nish_array** %lines.addr, align 8
  call void @nish.renderChain(%struct.Error* %head, %struct.nish_array* %5)
  %6 = load %struct.nish_array*, %struct.nish_array** %lines.addr, align 8
  ret %struct.nish_array* %6
}

define internal noundef nonnull align 8 i8* @nish.failureErrorText(%struct.Error* noundef nonnull align 8 dereferenceable(24) %head) #1 {
entry:
  %lines.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %parts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %first.addr = alloca i1, align 1
  %line.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %lines.addr, align 8
  %3 = load %struct.nish_array*, %struct.nish_array** %lines.addr, align 8
  call void @nish.renderChain(%struct.Error* %head, %struct.nish_array* %3)
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %parts.addr, align 8
  store i1 true, i1* %first.addr, align 1
  %7 = load %struct.nish_array*, %struct.nish_array** %lines.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %8 = load i64, i64* %forof.idx, align 8
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %11 = icmp ult i64 %8, %10
  br i1 %11, label %forof.body, label %forof.end

forof.body:
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %14 = bitcast i8* %13 to i8**
  %15 = getelementptr inbounds i8*, i8** %14, i64 %8
  %16 = load i8*, i8** %15, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i8* %16, i8** %line.addr, align 8
  %17 = load i1, i1* %first.addr, align 1
  br i1 %17, label %if.then, label %if.else

if.then:
  %18 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %19 = load i8*, i8** %line.addr, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 1
  %23 = load i64, i64* %22, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %24 = icmp eq i64 %21, %23
  br i1 %24, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %18, i64 8)
  br label %push.store

push.store:
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 2
  %26 = load i8*, i8** %25, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %27 = bitcast i8* %26 to i8**
  %28 = getelementptr inbounds i8*, i8** %27, i64 %21
  store i8* %19, i8** %28, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %29 = add i64 %21, 1
  store i64 %29, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = trunc i64 %29 to i32
  store i1 false, i1* %first.addr, align 1
  br label %if.end

if.else:
  %31 = load i8*, i8** %line.addr, align 8
  %32 = call zeroext i1 @nish_str_eq(i8* %31, i8* bitcast ({ i64, [24 x i8] }* @.str.11 to i8*))
  br i1 %32, label %if.then.1, label %if.else.1

if.then.1:
  %33 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %34 = load i8*, i8** %line.addr, align 8
  %35 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*), i8* %34)
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 0
  %37 = load i64, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 1
  %39 = load i64, i64* %38, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %40 = icmp eq i64 %37, %39
  br i1 %40, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %33, i64 8)
  br label %push.store.1

push.store.1:
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 2
  %42 = load i8*, i8** %41, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %43 = bitcast i8* %42 to i8**
  %44 = getelementptr inbounds i8*, i8** %43, i64 %37
  store i8* %35, i8** %44, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %45 = add i64 %37, 1
  store i64 %45, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %46 = trunc i64 %45 to i32
  br label %if.end.1

if.else.1:
  %47 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %48 = load i8*, i8** %line.addr, align 8
  %49 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.13 to i8*), i8* %48)
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 0
  %51 = load i64, i64* %50, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 1
  %53 = load i64, i64* %52, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %54 = icmp eq i64 %51, %53
  br i1 %54, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %47, i64 8)
  br label %push.store.2

push.store.2:
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 2
  %56 = load i8*, i8** %55, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %57 = bitcast i8* %56 to i8**
  %58 = getelementptr inbounds i8*, i8** %57, i64 %51
  store i8* %49, i8** %58, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %59 = add i64 %51, 1
  store i64 %59, i64* %50, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %60 = trunc i64 %59 to i32
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  br label %forof.inc

forof.inc:
  %61 = load i64, i64* %forof.idx, align 8
  %62 = add i64 %61, 1
  store i64 %62, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %63 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 0
  %65 = load i64, i64* %64, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %66 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.7 to i8*) to i64*
  %67 = load i64, i64* %66, align 8
  %68 = sub i64 %65, 1
  %69 = mul i64 %67, %68
  %70 = icmp eq i64 %65, 0
  %71 = select i1 %70, i64 0, i64 %69
  store i64 %71, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %72 = load i64, i64* %join.at, align 8
  %73 = icmp ult i64 %72, %65
  br i1 %73, label %join.sum.body, label %join.copy

join.sum.body:
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 2
  %75 = load i8*, i8** %74, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %76 = bitcast i8* %75 to i8**
  %77 = getelementptr inbounds i8*, i8** %76, i64 %72
  %78 = load i8*, i8** %77, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %79 = load i64, i64* %join.total, align 8
  %80 = bitcast i8* %78 to i64*
  %81 = load i64, i64* %80, align 8
  %82 = add i64 %79, %81
  store i64 %82, i64* %join.total, align 8
  %83 = add i64 %72, 1
  store i64 %83, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %84 = load i64, i64* %join.total, align 8
  %85 = icmp ugt i64 %84, 2147483647
  %86 = add i64 %84, 9
  %87 = select i1 %85, i64 4611686018427387904, i64 %86
  %88 = call i8* @nish_alloc_struct(i64 %87)
  %89 = bitcast i8* %88 to i64*
  store i64 %84, i64* %89, align 8
  %90 = getelementptr inbounds i8, i8* %88, i64 8
  store i8* %90, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %91 = load i64, i64* %join.at, align 8
  %92 = icmp ult i64 %91, %65
  br i1 %92, label %join.part, label %join.end

join.part:
  %93 = load i8*, i8** %join.p, align 8
  %94 = icmp eq i64 %91, 0
  %95 = select i1 %94, i64 0, i64 %67
  %96 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.7 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %93, i8* %96, i64 %95, i1 false)
  %97 = getelementptr inbounds i8, i8* %93, i64 %95
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 2
  %99 = load i8*, i8** %98, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %100 = bitcast i8* %99 to i8**
  %101 = getelementptr inbounds i8*, i8** %100, i64 %91
  %102 = load i8*, i8** %101, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %103 = bitcast i8* %102 to i64*
  %104 = load i64, i64* %103, align 8
  %105 = getelementptr inbounds i8, i8* %102, i64 8
  %106 = icmp eq i64 %104, 1
  br i1 %106, label %join.byte, label %join.bulk

join.byte:
  %107 = load i8, i8* %105, align 1
  store i8 %107, i8* %97, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %97, i8* %105, i64 %104, i1 false)
  br label %join.next

join.next:
  %108 = getelementptr inbounds i8, i8* %97, i64 %104
  store i8* %108, i8** %join.p, align 8
  %109 = add i64 %91, 1
  store i64 %109, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %110 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %110, align 1
  ret i8* %88
}

define internal void @nish.Failure$en$IoCode.constructor(%struct.Failure$en$IoCode* noundef nonnull noalias align 8 dereferenceable(72) nocapture %this, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %context, i1 noundef zeroext %timed, double noundef %time) #0 {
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

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$IoCode* @nish.failureNew$en$IoCode(i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 72)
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

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$AppCode* @nish.failureWrap$en$AppCode(%struct.Error* noundef nonnull align 8 dereferenceable(24) %cause, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 72)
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

define internal noundef nonnull align 8 i8* @nish.failureCodeText$en$IoCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.7 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$en$IoCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.7 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeText$en$AppCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.7 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$en$AppCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.7 to i8*)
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
