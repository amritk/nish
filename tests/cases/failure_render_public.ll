%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.Failure$en$AppCode = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i32 }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"no \22such\22 user\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"tests/cases/failure_render_public.ts:6:17\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"table users is missing\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"tests/cases/failure_render_public.ts:7:18\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"user missing\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"tests/cases/failure_render_public.ts:14:19\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"lookup\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"tests/cases/failure_render_public.ts:16:19\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"X\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"y\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\22\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\5C\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"\5Cu00\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.errname.std.Failure = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Failure\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"NOT_FOUND\00" }, align 8
@.enumstr.AppCode = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [10 x i8] }* @.str.15 to i8*)], align 8
@.errcode.AppCode = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"AppCode\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"INTERNAL\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"An unexpected error occurred\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"{\22code\22:\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c",\22message\22:\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"}\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #4
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1
declare i64 @llvm.smin.i64(i64, i64) #2
declare i64 @llvm.smax.i64(i64, i64) #2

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
  %shown.addr = alloca %struct.Failure$en$AppCode*, align 8
  %hidden.addr = alloca %struct.Failure$en$AppCode*, align 8
  %p.addr = alloca %struct.PublicFailure*, align 8
  %q.addr = alloca %struct.PublicFailure*, align 8
  %wrapped.addr = alloca %struct.Failure$en$AppCode*, align 8
  %relayed.addr = alloca %struct.Failure$en$AppCode*, align 8
  %made.addr = alloca %struct.PublicFailure*, align 8
  %PublicFailure.obj = alloca %struct.PublicFailure, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.Failure$en$AppCode* @nish.failureNew$en$AppCode(i32 0, i8* bitcast ({ i64, [15 x i8] }* @.str.0 to i8*), i1 true, i8* bitcast ({ i64, [42 x i8] }* @.str.1 to i8*))
  store %struct.Failure$en$AppCode* %0, %struct.Failure$en$AppCode** %shown.addr, align 8
  %1 = call %struct.Failure$en$AppCode* @nish.failureNew$en$AppCode(i32 0, i8* bitcast ({ i64, [23 x i8] }* @.str.2 to i8*), i1 false, i8* bitcast ({ i64, [42 x i8] }* @.str.3 to i8*))
  store %struct.Failure$en$AppCode* %1, %struct.Failure$en$AppCode** %hidden.addr, align 8
  %2 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %shown.addr, align 8
  %3 = call %struct.PublicFailure* @nish.failureToPublic$en$AppCode(%struct.Failure$en$AppCode* %2)
  store %struct.PublicFailure* %3, %struct.PublicFailure** %p.addr, align 8
  %4 = load %struct.PublicFailure*, %struct.PublicFailure** %p.addr, align 8
  %5 = getelementptr inbounds %struct.PublicFailure, %struct.PublicFailure* %4, i32 0, i32 0
  %6 = load i8*, i8** %5, align 8, !tbaa !4
  %7 = call i8* @nish_str_concat(i8* %6, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %8 = load %struct.PublicFailure*, %struct.PublicFailure** %p.addr, align 8
  %9 = getelementptr inbounds %struct.PublicFailure, %struct.PublicFailure* %8, i32 0, i32 1
  %10 = load i8*, i8** %9, align 8, !tbaa !5
  %11 = call i8* @nish_str_concat(i8* %7, i8* %10)
  call void @nish_print(i8* %11)
  %12 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %hidden.addr, align 8
  %13 = call %struct.PublicFailure* @nish.failureToPublic$en$AppCode(%struct.Failure$en$AppCode* %12)
  store %struct.PublicFailure* %13, %struct.PublicFailure** %q.addr, align 8
  %14 = load %struct.PublicFailure*, %struct.PublicFailure** %q.addr, align 8
  %15 = getelementptr inbounds %struct.PublicFailure, %struct.PublicFailure* %14, i32 0, i32 0
  %16 = load i8*, i8** %15, align 8, !tbaa !4
  %17 = call i8* @nish_str_concat(i8* %16, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %18 = load %struct.PublicFailure*, %struct.PublicFailure** %q.addr, align 8
  %19 = getelementptr inbounds %struct.PublicFailure, %struct.PublicFailure* %18, i32 0, i32 1
  %20 = load i8*, i8** %19, align 8, !tbaa !5
  %21 = call i8* @nish_str_concat(i8* %17, i8* %20)
  call void @nish_print(i8* %21)
  %22 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %shown.addr, align 8
  %23 = call i64 @nish_arena_mark()
  %24 = call i8* @nish.failureToPublicJson$en$AppCode(%struct.Failure$en$AppCode* %22)
  %25 = call i8* @nish_arena_keep(i64 %23, i8* %24)
  call void @nish_print(i8* %25)
  %26 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %hidden.addr, align 8
  %27 = call i64 @nish_arena_mark()
  %28 = call i8* @nish.failureToPublicJson$en$AppCode(%struct.Failure$en$AppCode* %26)
  %29 = call i8* @nish_arena_keep(i64 %27, i8* %28)
  call void @nish_print(i8* %29)
  %30 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %hidden.addr, align 8
  %31 = bitcast %struct.Failure$en$AppCode* %30 to %struct.Error*
  %32 = call %struct.Failure$en$AppCode* @nish.failureWrap$en$AppCode(%struct.Error* %31, i32 0, i8* bitcast ({ i64, [13 x i8] }* @.str.5 to i8*), i1 true, i8* bitcast ({ i64, [43 x i8] }* @.str.6 to i8*))
  store %struct.Failure$en$AppCode* %32, %struct.Failure$en$AppCode** %wrapped.addr, align 8
  %33 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %wrapped.addr, align 8
  %34 = call i64 @nish_arena_mark()
  %35 = call i8* @nish.failureToPublicJson$en$AppCode(%struct.Failure$en$AppCode* %33)
  %36 = call i8* @nish_arena_keep(i64 %34, i8* %35)
  call void @nish_print(i8* %36)
  %37 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %shown.addr, align 8
  %38 = bitcast %struct.Failure$en$AppCode* %37 to %struct.Error*
  %39 = call %struct.Failure$en$AppCode* @nish.failureWrap$en$AppCode(%struct.Error* %38, i32 0, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*), i1 false, i8* bitcast ({ i64, [43 x i8] }* @.str.8 to i8*))
  store %struct.Failure$en$AppCode* %39, %struct.Failure$en$AppCode** %relayed.addr, align 8
  %40 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %relayed.addr, align 8
  %41 = call i64 @nish_arena_mark()
  %42 = call i8* @nish.failureToPublicJson$en$AppCode(%struct.Failure$en$AppCode* %40)
  %43 = call i8* @nish_arena_keep(i64 %41, i8* %42)
  call void @nish_print(i8* %43)
  call void @nish.PublicFailure.constructor(%struct.PublicFailure* %PublicFailure.obj, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*))
  store %struct.PublicFailure* %PublicFailure.obj, %struct.PublicFailure** %made.addr, align 8
  %44 = load %struct.PublicFailure*, %struct.PublicFailure** %made.addr, align 8
  %45 = getelementptr inbounds %struct.PublicFailure, %struct.PublicFailure* %44, i32 0, i32 0
  %46 = load i8*, i8** %45, align 8, !tbaa !4
  %47 = call zeroext i1 @nish_str_eq(i8* %46, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  br i1 %47, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %48 = phi i32 [ 0, %cond.true ], [ 1, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %48
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal void @nish.PublicFailure.constructor(%struct.PublicFailure* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, i8* noundef nonnull noalias readonly align 8 %code, i8* noundef nonnull noalias readonly align 8 %message) #1 {
entry:
  %0 = getelementptr inbounds %struct.PublicFailure, %struct.PublicFailure* %this, i32 0, i32 0
  store i8* %code, i8** %0, align 8, !tbaa !4
  %1 = getelementptr inbounds %struct.PublicFailure, %struct.PublicFailure* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8, !tbaa !5
  ret void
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

define internal noundef i32 @nish.jsonLetter(i32 noundef %code) #2 {
entry:
  %0 = icmp eq i32 %code, 34
  br i1 %0, label %lor.end, label %lor.rhs

lor.rhs:
  %1 = icmp eq i32 %code, 92
  br label %lor.end

lor.end:
  %2 = phi i1 [ true, %entry ], [ %1, %lor.rhs ]
  br i1 %2, label %if.then, label %if.end

if.then:
  ret i32 %code

if.end:
  %3 = icmp eq i32 %code, 10
  br i1 %3, label %if.then.1, label %if.end.1

if.then.1:
  ret i32 110

if.end.1:
  %4 = icmp eq i32 %code, 9
  br i1 %4, label %if.then.2, label %if.end.2

if.then.2:
  ret i32 116

if.end.2:
  %5 = icmp eq i32 %code, 13
  br i1 %5, label %if.then.3, label %if.end.3

if.then.3:
  ret i32 114

if.end.3:
  %6 = icmp eq i32 %code, 8
  br i1 %6, label %if.then.4, label %if.end.4

if.then.4:
  ret i32 98

if.end.4:
  %7 = icmp eq i32 %code, 12
  br i1 %7, label %if.then.5, label %if.end.5

if.then.5:
  ret i32 102

if.end.5:
  ret i32 0
}

define internal noundef nonnull align 8 i8* @nish.jsonQuote(i8* noundef nonnull noalias readonly align 8 nocapture %text) #0 {
entry:
  %n.addr = alloca i32, align 4
  %parts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i8*], align 8
  %run.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %code.addr = alloca i32, align 4
  %letter.addr = alloca i32, align 4
  %chr = alloca i8, align 1
  %high.addr = alloca i8*, align 8
  %chr.1 = alloca i8, align 1
  %low.addr = alloca i8*, align 8
  %chr.2 = alloca i8, align 1
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = bitcast i8* %text to i64*
  %1 = load i64, i64* %0, align 8
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %3, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %4, align 8, !alias.scope !9, !noalias !10, !tbaa !15
  %5 = bitcast [1 x i8*]* %arr.data to i8*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %5, i8** %6, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %7 = bitcast i8* %5 to i8**
  %8 = getelementptr inbounds i8*, i8** %7, i64 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*), i8** %8, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %parts.addr, align 8
  store i32 0, i32* %run.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %9 = load i32, i32* %i.addr, align 4
  %10 = load i32, i32* %n.addr, align 4
  %11 = icmp slt i32 %9, %10
  br i1 %11, label %for.body, label %for.end

for.body:
  %12 = load i32, i32* %i.addr, align 4
  %13 = sext i32 %12 to i64
  %14 = getelementptr inbounds i8, i8* %text, i64 8
  %15 = getelementptr inbounds i8, i8* %14, i64 %13
  %16 = load i8, i8* %15, align 1
  %17 = zext i8 %16 to i32
  store i32 %17, i32* %code.addr, align 4
  %18 = load i32, i32* %code.addr, align 4
  %19 = icmp sge i32 %18, 32
  br i1 %19, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %20 = load i32, i32* %code.addr, align 4
  %21 = icmp ne i32 %20, 34
  br label %land.end.1

land.end.1:
  %22 = phi i1 [ false, %for.body ], [ %21, %land.rhs.1 ]
  br i1 %22, label %land.rhs, label %land.end

land.rhs:
  %23 = load i32, i32* %code.addr, align 4
  %24 = icmp ne i32 %23, 92
  br label %land.end

land.end:
  %25 = phi i1 [ false, %land.end.1 ], [ %24, %land.rhs ]
  br i1 %25, label %if.then, label %if.end

if.then:
  br label %for.inc

if.end:
  %26 = load i32, i32* %run.addr, align 4
  %27 = icmp sge i32 %26, 0
  br i1 %27, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %28 = load i32, i32* %run.addr, align 4
  %29 = load i32, i32* %i.addr, align 4
  %30 = icmp slt i32 %28, %29
  br label %land.end.2

land.end.2:
  %31 = phi i1 [ false, %if.end ], [ %30, %land.rhs.2 ]
  br i1 %31, label %if.then.1, label %if.end.1

if.then.1:
  %32 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %33 = bitcast i8* %text to i64*
  %34 = load i64, i64* %33, align 8
  %35 = load i32, i32* %run.addr, align 4
  %36 = sext i32 %35 to i64
  %37 = load i32, i32* %i.addr, align 4
  %38 = sext i32 %37 to i64
  %39 = call i64 @llvm.smin.i64(i64 %36, i64 %38)
  %40 = call i64 @llvm.smax.i64(i64 %36, i64 %38)
  %41 = sub i64 %40, %39
  %42 = getelementptr inbounds i8, i8* %text, i64 8
  %43 = getelementptr inbounds i8, i8* %42, i64 %39
  %44 = call i8* @nish_str_new(i8* %43, i64 %41)
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 0
  %46 = load i64, i64* %45, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 1
  %48 = load i64, i64* %47, align 8, !alias.scope !9, !noalias !10, !tbaa !15
  %49 = icmp eq i64 %46, %48
  br i1 %49, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %32, i64 8)
  br label %push.store

push.store:
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 2
  %51 = load i8*, i8** %50, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %52 = bitcast i8* %51 to i8**
  %53 = getelementptr inbounds i8*, i8** %52, i64 %46
  store i8* %44, i8** %53, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %54 = add i64 %46, 1
  store i64 %54, i64* %45, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %55 = trunc i64 %54 to i32
  br label %if.end.1

if.end.1:
  %56 = load i32, i32* %code.addr, align 4
  %57 = call i32 @nish.jsonLetter(i32 %56)
  store i32 %57, i32* %letter.addr, align 4
  %58 = load i32, i32* %letter.addr, align 4
  %59 = icmp ne i32 %58, 0
  br i1 %59, label %if.then.2, label %if.else

if.then.2:
  %60 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %61 = load i32, i32* %letter.addr, align 4
  %62 = sext i32 %61 to i64
  %63 = trunc i64 %62 to i8
  store i8 %63, i8* %chr, align 1
  %64 = call i8* @nish_str_new(i8* %chr, i64 1)
  %65 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*), i8* %64)
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 0
  %67 = load i64, i64* %66, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 1
  %69 = load i64, i64* %68, align 8, !alias.scope !9, !noalias !10, !tbaa !15
  %70 = icmp eq i64 %67, %69
  br i1 %70, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %60, i64 8)
  br label %push.store.1

push.store.1:
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 2
  %72 = load i8*, i8** %71, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %73 = bitcast i8* %72 to i8**
  %74 = getelementptr inbounds i8*, i8** %73, i64 %67
  store i8* %65, i8** %74, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %75 = add i64 %67, 1
  store i64 %75, i64* %66, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %76 = trunc i64 %75 to i32
  br label %if.end.2

if.else:
  %77 = load i32, i32* %code.addr, align 4
  %78 = ashr i32 %77, 4
  %79 = call i32 @nish.hexDigit(i32 %78)
  %80 = sext i32 %79 to i64
  %81 = trunc i64 %80 to i8
  store i8 %81, i8* %chr.1, align 1
  %82 = call i8* @nish_str_new(i8* %chr.1, i64 1)
  store i8* %82, i8** %high.addr, align 8
  %83 = load i32, i32* %code.addr, align 4
  %84 = call i32 @nish.hexDigit(i32 %83)
  %85 = sext i32 %84 to i64
  %86 = trunc i64 %85 to i8
  store i8 %86, i8* %chr.2, align 1
  %87 = call i8* @nish_str_new(i8* %chr.2, i64 1)
  store i8* %87, i8** %low.addr, align 8
  %88 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %89 = load i8*, i8** %high.addr, align 8
  %90 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.13 to i8*), i8* %89)
  %91 = load i8*, i8** %low.addr, align 8
  %92 = call i8* @nish_str_concat(i8* %90, i8* %91)
  %93 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %88, i64 0, i32 0
  %94 = load i64, i64* %93, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %95 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %88, i64 0, i32 1
  %96 = load i64, i64* %95, align 8, !alias.scope !9, !noalias !10, !tbaa !15
  %97 = icmp eq i64 %94, %96
  br i1 %97, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %88, i64 8)
  br label %push.store.2

push.store.2:
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %88, i64 0, i32 2
  %99 = load i8*, i8** %98, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %100 = bitcast i8* %99 to i8**
  %101 = getelementptr inbounds i8*, i8** %100, i64 %94
  store i8* %92, i8** %101, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %102 = add i64 %94, 1
  store i64 %102, i64* %93, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %103 = trunc i64 %102 to i32
  br label %if.end.2

if.end.2:
  %104 = load i32, i32* %i.addr, align 4
  %105 = add nsw i32 %104, 1
  store i32 %105, i32* %run.addr, align 4
  br label %for.inc

for.inc:
  %106 = load i32, i32* %i.addr, align 4
  %107 = add nsw i32 %106, 1
  store i32 %107, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %108 = load i32, i32* %run.addr, align 4
  %109 = icmp eq i32 %108, 0
  br i1 %109, label %if.then.3, label %if.end.3

if.then.3:
  %110 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*), i8* %text)
  %111 = call i8* @nish_str_concat(i8* %110, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*))
  ret i8* %111

if.end.3:
  %112 = load i32, i32* %run.addr, align 4
  %113 = icmp sge i32 %112, 0
  br i1 %113, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %114 = load i32, i32* %run.addr, align 4
  %115 = load i32, i32* %n.addr, align 4
  %116 = icmp slt i32 %114, %115
  br label %land.end.3

land.end.3:
  %117 = phi i1 [ false, %if.end.3 ], [ %116, %land.rhs.3 ]
  br i1 %117, label %if.then.4, label %if.end.4

if.then.4:
  %118 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %119 = bitcast i8* %text to i64*
  %120 = load i64, i64* %119, align 8
  %121 = load i32, i32* %run.addr, align 4
  %122 = sext i32 %121 to i64
  %123 = load i32, i32* %n.addr, align 4
  %124 = sext i32 %123 to i64
  %125 = call i64 @llvm.smin.i64(i64 %122, i64 %124)
  %126 = call i64 @llvm.smax.i64(i64 %122, i64 %124)
  %127 = sub i64 %126, %125
  %128 = getelementptr inbounds i8, i8* %text, i64 8
  %129 = getelementptr inbounds i8, i8* %128, i64 %125
  %130 = call i8* @nish_str_new(i8* %129, i64 %127)
  %131 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %118, i64 0, i32 0
  %132 = load i64, i64* %131, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %133 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %118, i64 0, i32 1
  %134 = load i64, i64* %133, align 8, !alias.scope !9, !noalias !10, !tbaa !15
  %135 = icmp eq i64 %132, %134
  br i1 %135, label %push.grow.3, label %push.store.3

push.grow.3:
  call void @nish_array_grow(%struct.nish_array* %118, i64 8)
  br label %push.store.3

push.store.3:
  %136 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %118, i64 0, i32 2
  %137 = load i8*, i8** %136, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %138 = bitcast i8* %137 to i8**
  %139 = getelementptr inbounds i8*, i8** %138, i64 %132
  store i8* %130, i8** %139, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %140 = add i64 %132, 1
  store i64 %140, i64* %131, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %141 = trunc i64 %140 to i32
  br label %if.end.4

if.end.4:
  %142 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %143 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %142, i64 0, i32 0
  %144 = load i64, i64* %143, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %145 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %142, i64 0, i32 1
  %146 = load i64, i64* %145, align 8, !alias.scope !9, !noalias !10, !tbaa !15
  %147 = icmp eq i64 %144, %146
  br i1 %147, label %push.grow.4, label %push.store.4

push.grow.4:
  call void @nish_array_grow(%struct.nish_array* %142, i64 8)
  br label %push.store.4

push.store.4:
  %148 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %142, i64 0, i32 2
  %149 = load i8*, i8** %148, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %150 = bitcast i8* %149 to i8**
  %151 = getelementptr inbounds i8*, i8** %150, i64 %144
  store i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*), i8** %151, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %152 = add i64 %144, 1
  store i64 %152, i64* %143, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %153 = trunc i64 %152 to i32
  %154 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %155 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %154, i64 0, i32 0
  %156 = load i64, i64* %155, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %157 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.14 to i8*) to i64*
  %158 = load i64, i64* %157, align 8
  %159 = sub i64 %156, 1
  %160 = mul i64 %158, %159
  %161 = icmp eq i64 %156, 0
  %162 = select i1 %161, i64 0, i64 %160
  store i64 %162, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %163 = load i64, i64* %join.at, align 8
  %164 = icmp ult i64 %163, %156
  br i1 %164, label %join.sum.body, label %join.copy

join.sum.body:
  %165 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %154, i64 0, i32 2
  %166 = load i8*, i8** %165, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %167 = bitcast i8* %166 to i8**
  %168 = getelementptr inbounds i8*, i8** %167, i64 %163
  %169 = load i8*, i8** %168, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %170 = load i64, i64* %join.total, align 8
  %171 = bitcast i8* %169 to i64*
  %172 = load i64, i64* %171, align 8
  %173 = add i64 %170, %172
  store i64 %173, i64* %join.total, align 8
  %174 = add i64 %163, 1
  store i64 %174, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %175 = load i64, i64* %join.total, align 8
  %176 = icmp ugt i64 %175, 2147483647
  %177 = add i64 %175, 9
  %178 = select i1 %176, i64 4611686018427387904, i64 %177
  %179 = call i8* @nish_alloc_struct(i64 %178)
  %180 = bitcast i8* %179 to i64*
  store i64 %175, i64* %180, align 8
  %181 = getelementptr inbounds i8, i8* %179, i64 8
  store i8* %181, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %182 = load i64, i64* %join.at, align 8
  %183 = icmp ult i64 %182, %156
  br i1 %183, label %join.part, label %join.end

join.part:
  %184 = load i8*, i8** %join.p, align 8
  %185 = icmp eq i64 %182, 0
  %186 = select i1 %185, i64 0, i64 %158
  %187 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.14 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %184, i8* %187, i64 %186, i1 false)
  %188 = getelementptr inbounds i8, i8* %184, i64 %186
  %189 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %154, i64 0, i32 2
  %190 = load i8*, i8** %189, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %191 = bitcast i8* %190 to i8**
  %192 = getelementptr inbounds i8*, i8** %191, i64 %182
  %193 = load i8*, i8** %192, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %194 = bitcast i8* %193 to i64*
  %195 = load i64, i64* %194, align 8
  %196 = getelementptr inbounds i8, i8* %193, i64 8
  %197 = icmp eq i64 %195, 1
  br i1 %197, label %join.byte, label %join.bulk

join.byte:
  %198 = load i8, i8* %196, align 1
  store i8 %198, i8* %188, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %188, i8* %196, i64 %195, i1 false)
  br label %join.next

join.next:
  %199 = getelementptr inbounds i8, i8* %188, i64 %195
  store i8* %199, i8** %join.p, align 8
  %200 = add i64 %182, 1
  store i64 %200, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %201 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %201, align 1
  ret i8* %179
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

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$AppCode* @nish.failureNew$en$AppCode(i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 72)
  %1 = bitcast i8* %0 to %struct.Failure$en$AppCode*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !9, !noalias !10, !tbaa !15
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  call void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* %1, i32 %code, i8* %message, %struct.Error* null, i1 %shown, i8* %location, %struct.nish_array* %3, i1 false, double 0x0000000000000000)
  ret %struct.Failure$en$AppCode* %1
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.PublicFailure* @nish.failureToPublic$en$AppCode(%struct.Failure$en$AppCode* noundef nonnull readonly align 8 dereferenceable(72) nocapture %e) #1 {
entry:
  %0 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %e, i32 0, i32 8
  %1 = load i1, i1* %0, align 1
  br i1 %1, label %cond.true, label %cond.false

cond.true:
  %2 = call i8* @nish_alloc_struct(i64 16)
  %3 = bitcast i8* %2 to %struct.PublicFailure*
  %4 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %e, i32 0, i32 3
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %e, i32 0, i32 1
  %7 = load i8*, i8** %6, align 8
  call void @nish.PublicFailure.constructor(%struct.PublicFailure* %3, i8* %5, i8* %7)
  br label %cond.end

cond.false:
  %8 = call i8* @nish_alloc_struct(i64 16)
  %9 = bitcast i8* %8 to %struct.PublicFailure*
  call void @nish.PublicFailure.constructor(%struct.PublicFailure* %9, i8* bitcast ({ i64, [9 x i8] }* @.str.16 to i8*), i8* bitcast ({ i64, [29 x i8] }* @.str.17 to i8*))
  br label %cond.end

cond.end:
  %10 = phi %struct.PublicFailure* [ %3, %cond.true ], [ %9, %cond.false ]
  ret %struct.PublicFailure* %10
}

define internal noundef nonnull align 8 i8* @nish.failureToPublicJson$en$AppCode(%struct.Failure$en$AppCode* noundef nonnull readonly align 8 dereferenceable(72) nocapture %e) #0 {
entry:
  %shown.addr = alloca %struct.PublicFailure*, align 8
  %0 = call %struct.PublicFailure* @nish.failureToPublic$en$AppCode(%struct.Failure$en$AppCode* %e)
  store %struct.PublicFailure* %0, %struct.PublicFailure** %shown.addr, align 8
  %1 = load %struct.PublicFailure*, %struct.PublicFailure** %shown.addr, align 8
  %2 = getelementptr inbounds %struct.PublicFailure, %struct.PublicFailure* %1, i32 0, i32 0
  %3 = load i8*, i8** %2, align 8, !tbaa !4
  %4 = call i64 @nish_arena_mark()
  %5 = call i8* @nish.jsonQuote(i8* %3)
  %6 = call i8* @nish_arena_keep(i64 %4, i8* %5)
  %7 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.18 to i8*), i8* %6)
  %8 = call i8* @nish_str_concat(i8* %7, i8* bitcast ({ i64, [12 x i8] }* @.str.19 to i8*))
  %9 = load %struct.PublicFailure*, %struct.PublicFailure** %shown.addr, align 8
  %10 = getelementptr inbounds %struct.PublicFailure, %struct.PublicFailure* %9, i32 0, i32 1
  %11 = load i8*, i8** %10, align 8, !tbaa !5
  %12 = call i64 @nish_arena_mark()
  %13 = call i8* @nish.jsonQuote(i8* %11)
  %14 = call i8* @nish_arena_keep(i64 %12, i8* %13)
  %15 = call i8* @nish_str_concat(i8* %8, i8* %14)
  %16 = call i8* @nish_str_concat(i8* %15, i8* bitcast ({ i64, [2 x i8] }* @.str.20 to i8*))
  ret i8* %16
}

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$AppCode* @nish.failureWrap$en$AppCode(%struct.Error* noundef nonnull align 8 dereferenceable(24) %cause, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 72)
  %1 = bitcast i8* %0 to %struct.Failure$en$AppCode*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !9, !noalias !10, !tbaa !15
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  call void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* %1, i32 %code, i8* %message, %struct.Error* %cause, i1 %shown, i8* %location, %struct.nish_array* %3, i1 false, double 0x0000000000000000)
  ret %struct.Failure$en$AppCode* %1
}

define internal noundef nonnull align 8 i8* @nish.failureCodeText$en$AppCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.14 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$en$AppCode(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.14 to i8*)
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!19, !20, !21, !22, !23}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"PublicFailure", !2, i64 0, !2, i64 8}
!4 = !{!3, !2, i64 0}
!5 = !{!3, !2, i64 8}
!6 = !{!"nish array"}
!7 = !{!"header", !6}
!8 = !{!"elements", !6}
!9 = !{!7}
!10 = !{!8}
!11 = !{!"header i64", !1, i64 0}
!12 = !{!"header ptr", !1, i64 0}
!13 = !{!"array header", !11, i64 0, !11, i64 8, !12, i64 16}
!14 = !{!13, !11, i64 0}
!15 = !{!13, !11, i64 8}
!16 = !{!13, !12, i64 16}
!17 = !{!"element ptr", !1, i64 0}
!18 = !{!17, !17, i64 0}
!19 = !{i32 8, !"cf-protection-branch", i32 1}
!20 = !{i32 8, !"cf-protection-return", i32 1}
!21 = !{i32 8, !"branch-target-enforcement", i32 1}
!22 = !{i32 8, !"sign-return-address", i32 1}
!23 = !{i32 4, !"probe-stack", !"inline-asm"}
