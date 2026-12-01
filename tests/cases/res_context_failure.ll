%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.Failure$en$LowCode = type { i8*, i8*, %struct.Error*, i32, i1, i8*, %struct.nish_array*, i1, double }
%struct.Failure$en$AppCode = type { i8*, i8*, %struct.Error*, i32, i1, i8*, %struct.nish_array*, i1, double }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_result.void.$Failure$en$LowCode = type { i1, %struct.Failure$en$LowCode* }
%struct.nish_result.void.$Failure$en$AppCode = type { i1, %struct.Failure$en$AppCode* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"file busy\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [56 x i8] } { i64 55, [56 x i8] c"<root>/tests/cases/res_context_failure.ts:5:57\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" <- \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"cannot save\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [56 x i8] } { i64 55, [56 x i8] c"<root>/tests/cases/res_context_failure.ts:18:3\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"SAVE\00" }, align 8
@.enumstr.AppCode = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*)], align 8
@.str.7 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Failure\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #3 {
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

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.void.$Failure$en$LowCode* @write$() #0 {
entry:
  %0 = call %struct.Failure$en$LowCode* @nish.failureNew$en$LowCode(i32 0, i8* bitcast ({ i64, [10 x i8] }* @.str.0 to i8*), i1 false, i8* bitcast ({ i64, [56 x i8] }* @.str.1 to i8*))
  %1 = call i8* @nish_alloc_struct(i64 16)
  %2 = bitcast i8* %1 to %struct.nish_result.void.$Failure$en$LowCode*
  %3 = getelementptr inbounds %struct.nish_result.void.$Failure$en$LowCode, %struct.nish_result.void.$Failure$en$LowCode* %2, i32 0, i32 0
  store i1 false, i1* %3, align 1
  %4 = getelementptr inbounds %struct.nish_result.void.$Failure$en$LowCode, %struct.nish_result.void.$Failure$en$LowCode* %2, i32 0, i32 1
  store %struct.Failure$en$LowCode* %0, %struct.Failure$en$LowCode** %4, align 8
  ret %struct.nish_result.void.$Failure$en$LowCode* %2
}

define internal noundef nonnull align 8 i8* @chain(%struct.Error* noundef nonnull readonly align 8 dereferenceable(24) nocapture %e) #1 {
entry:
  %parts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i8*], align 8
  %c.addr = alloca %struct.Error*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.Error, %struct.Error* %e, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  %3 = getelementptr inbounds %struct.Error, %struct.Error* %e, i32 0, i32 1
  %4 = load i8*, i8** %3, align 8
  %5 = call i8* @nish_str_concat(i8* %2, i8* %4)
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %8 = bitcast [1 x i8*]* %arr.data to i8*
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %8, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %10 = bitcast i8* %8 to i8**
  %11 = getelementptr inbounds i8*, i8** %10, i64 0
  store i8* %5, i8** %11, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %parts.addr, align 8
  %12 = getelementptr inbounds %struct.Error, %struct.Error* %e, i32 0, i32 2
  %13 = load %struct.Error*, %struct.Error** %12, align 8
  store %struct.Error* %13, %struct.Error** %c.addr, align 8
  br label %while.cond

while.cond:
  %14 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %15 = icmp ne %struct.Error* %14, null
  br i1 %15, label %while.body, label %while.end

while.body:
  %16 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %17 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %18 = getelementptr inbounds %struct.Error, %struct.Error* %17, i32 0, i32 0
  %19 = load i8*, i8** %18, align 8
  %20 = call i8* @nish_str_concat(i8* %19, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  %21 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %22 = getelementptr inbounds %struct.Error, %struct.Error* %21, i32 0, i32 1
  %23 = load i8*, i8** %22, align 8
  %24 = call i8* @nish_str_concat(i8* %20, i8* %23)
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 0
  %26 = load i64, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 1
  %28 = load i64, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %29 = icmp eq i64 %26, %28
  br i1 %29, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %16, i64 8)
  br label %push.store

push.store:
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %32 = bitcast i8* %31 to i8**
  %33 = getelementptr inbounds i8*, i8** %32, i64 %26
  store i8* %24, i8** %33, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %34 = add i64 %26, 1
  store i64 %34, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %35 = trunc i64 %34 to i32
  %36 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %37 = getelementptr inbounds %struct.Error, %struct.Error* %36, i32 0, i32 2
  %38 = load %struct.Error*, %struct.Error** %37, align 8
  store %struct.Error* %38, %struct.Error** %c.addr, align 8
  br label %while.cond

while.end:
  %39 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 0
  %41 = load i64, i64* %40, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %42 = bitcast i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*) to i64*
  %43 = load i64, i64* %42, align 8
  %44 = sub i64 %41, 1
  %45 = mul i64 %43, %44
  %46 = icmp eq i64 %41, 0
  %47 = select i1 %46, i64 0, i64 %45
  store i64 %47, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %48 = load i64, i64* %join.at, align 8
  %49 = icmp ult i64 %48, %41
  br i1 %49, label %join.sum.body, label %join.copy

join.sum.body:
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 2
  %51 = load i8*, i8** %50, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %52 = bitcast i8* %51 to i8**
  %53 = getelementptr inbounds i8*, i8** %52, i64 %48
  %54 = load i8*, i8** %53, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %55 = load i64, i64* %join.total, align 8
  %56 = bitcast i8* %54 to i64*
  %57 = load i64, i64* %56, align 8
  %58 = add i64 %55, %57
  store i64 %58, i64* %join.total, align 8
  %59 = add i64 %48, 1
  store i64 %59, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %60 = load i64, i64* %join.total, align 8
  %61 = icmp ugt i64 %60, 2147483647
  %62 = add i64 %60, 9
  %63 = select i1 %61, i64 4611686018427387904, i64 %62
  %64 = call i8* @nish_alloc_struct(i64 %63)
  %65 = bitcast i8* %64 to i64*
  store i64 %60, i64* %65, align 8
  %66 = getelementptr inbounds i8, i8* %64, i64 8
  store i8* %66, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %67 = load i64, i64* %join.at, align 8
  %68 = icmp ult i64 %67, %41
  br i1 %68, label %join.part, label %join.end

join.part:
  %69 = load i8*, i8** %join.p, align 8
  %70 = icmp eq i64 %67, 0
  %71 = select i1 %70, i64 0, i64 %43
  %72 = getelementptr inbounds i8, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %69, i8* %72, i64 %71, i1 false)
  %73 = getelementptr inbounds i8, i8* %69, i64 %71
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 2
  %75 = load i8*, i8** %74, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %76 = bitcast i8* %75 to i8**
  %77 = getelementptr inbounds i8*, i8** %76, i64 %67
  %78 = load i8*, i8** %77, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %79 = bitcast i8* %78 to i64*
  %80 = load i64, i64* %79, align 8
  %81 = getelementptr inbounds i8, i8* %78, i64 8
  %82 = icmp eq i64 %80, 1
  br i1 %82, label %join.byte, label %join.bulk

join.byte:
  %83 = load i8, i8* %81, align 1
  store i8 %83, i8* %73, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %73, i8* %81, i64 %80, i1 false)
  br label %join.next

join.next:
  %84 = getelementptr inbounds i8, i8* %73, i64 %80
  store i8* %84, i8** %join.p, align 8
  %85 = add i64 %67, 1
  store i64 %85, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %86 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %86, align 1
  ret i8* %64
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.void.$Failure$en$AppCode* @save() #0 {
entry:
  %0 = call %struct.nish_result.void.$Failure$en$LowCode* @write$()
  %1 = call %struct.nish_result.void.$Failure$en$AppCode* @nish.resultContextVoid$$Failure$en$LowCode$en$AppCode(%struct.nish_result.void.$Failure$en$LowCode* %0, i32 0, i8* bitcast ({ i64, [12 x i8] }* @.str.4 to i8*), i1 false, i8* bitcast ({ i64, [56 x i8] }* @.str.5 to i8*))
  %2 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %1, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  br i1 %3, label %res.ok, label %res.propagate

res.propagate:
  %4 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %1, i32 0, i32 1
  %5 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %4, align 8
  %6 = call i8* @nish_alloc_struct(i64 16)
  %7 = bitcast i8* %6 to %struct.nish_result.void.$Failure$en$AppCode*
  %8 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %7, i32 0, i32 0
  store i1 false, i1* %8, align 1
  %9 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %7, i32 0, i32 1
  store %struct.Failure$en$AppCode* %5, %struct.Failure$en$AppCode** %9, align 8
  ret %struct.nish_result.void.$Failure$en$AppCode* %7

res.ok:
  %10 = call i8* @nish_alloc_struct(i64 16)
  %11 = bitcast i8* %10 to %struct.nish_result.void.$Failure$en$AppCode*
  %12 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %11, i32 0, i32 0
  store i1 true, i1* %12, align 1
  ret %struct.nish_result.void.$Failure$en$AppCode* %11
}

define noundef i32 @nish_main() #1 {
entry:
  %r.addr = alloca %struct.nish_result.void.$Failure$en$AppCode*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_result.void.$Failure$en$AppCode* @save()
  store %struct.nish_result.void.$Failure$en$AppCode* %0, %struct.nish_result.void.$Failure$en$AppCode** %r.addr, align 8
  %1 = load %struct.nish_result.void.$Failure$en$AppCode*, %struct.nish_result.void.$Failure$en$AppCode** %r.addr, align 8
  %2 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %1, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  br i1 %3, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %4 = load %struct.nish_result.void.$Failure$en$AppCode*, %struct.nish_result.void.$Failure$en$AppCode** %r.addr, align 8
  %5 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %4, i32 0, i32 1
  %6 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %5, align 8
  %7 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %6, i32 0, i32 3
  %8 = load i32, i32* %7, align 4
  %9 = sext i32 %8 to i64
  %10 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.AppCode, i64 0, i64 %9
  %11 = load i8*, i8** %10, align 8
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %13 = load %struct.nish_result.void.$Failure$en$AppCode*, %struct.nish_result.void.$Failure$en$AppCode** %r.addr, align 8
  %14 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %13, i32 0, i32 1
  %15 = load %struct.Failure$en$AppCode*, %struct.Failure$en$AppCode** %14, align 8
  %16 = bitcast %struct.Failure$en$AppCode* %15 to %struct.Error*
  %17 = call i8* @chain(%struct.Error* %16)
  %18 = call i8* @nish_str_concat(i8* %12, i8* %17)
  call void @nish_print(i8* %18)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal void @nish.Failure$en$LowCode.constructor(%struct.Failure$en$LowCode* noundef nonnull noalias align 8 dereferenceable(64) nocapture %this, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = getelementptr inbounds %struct.Failure$en$LowCode, %struct.Failure$en$LowCode* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.str.8 to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.Failure$en$LowCode, %struct.Failure$en$LowCode* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.Failure$en$LowCode, %struct.Failure$en$LowCode* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  %3 = getelementptr inbounds %struct.Failure$en$LowCode, %struct.Failure$en$LowCode* %this, i32 0, i32 3
  store i32 %code, i32* %3, align 4
  %4 = getelementptr inbounds %struct.Failure$en$LowCode, %struct.Failure$en$LowCode* %this, i32 0, i32 4
  store i1 %shown, i1* %4, align 1
  %5 = getelementptr inbounds %struct.Failure$en$LowCode, %struct.Failure$en$LowCode* %this, i32 0, i32 5
  store i8* %location, i8** %5, align 8
  %6 = call i8* @nish_alloc_struct(i64 24)
  %7 = bitcast i8* %6 to %struct.nish_array*
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  store i64 0, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  store i64 0, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  store i8* null, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %11 = getelementptr inbounds %struct.Failure$en$LowCode, %struct.Failure$en$LowCode* %this, i32 0, i32 6
  store %struct.nish_array* %7, %struct.nish_array** %11, align 8
  %12 = getelementptr inbounds %struct.Failure$en$LowCode, %struct.Failure$en$LowCode* %this, i32 0, i32 7
  store i1 false, i1* %12, align 1
  %13 = getelementptr inbounds %struct.Failure$en$LowCode, %struct.Failure$en$LowCode* %this, i32 0, i32 8
  store double 0x0000000000000000, double* %13, align 8
  ret void
}

define internal void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* noundef nonnull noalias align 8 dereferenceable(64) nocapture %this, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.str.8 to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  %3 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 3
  store i32 %code, i32* %3, align 4
  %4 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 4
  store i1 %shown, i1* %4, align 1
  %5 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 5
  store i8* %location, i8** %5, align 8
  %6 = call i8* @nish_alloc_struct(i64 24)
  %7 = bitcast i8* %6 to %struct.nish_array*
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  store i64 0, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  store i64 0, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  store i8* null, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %11 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 6
  store %struct.nish_array* %7, %struct.nish_array** %11, align 8
  %12 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 7
  store i1 false, i1* %12, align 1
  %13 = getelementptr inbounds %struct.Failure$en$AppCode, %struct.Failure$en$AppCode* %this, i32 0, i32 8
  store double 0x0000000000000000, double* %13, align 8
  ret void
}

define internal noundef nonnull align 8 dereferenceable(64) %struct.Failure$en$LowCode* @nish.failureNew$en$LowCode(i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 64)
  %1 = bitcast i8* %0 to %struct.Failure$en$LowCode*
  call void @nish.Failure$en$LowCode.constructor(%struct.Failure$en$LowCode* %1, i32 %code, i8* %message, %struct.Error* null, i1 %shown, i8* %location)
  ret %struct.Failure$en$LowCode* %1
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.void.$Failure$en$AppCode* @nish.resultContextVoid$$Failure$en$LowCode$en$AppCode(%struct.nish_result.void.$Failure$en$LowCode* noundef nonnull align 8 dereferenceable(16) readonly nocapture %r, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.void.$Failure$en$LowCode, %struct.nish_result.void.$Failure$en$LowCode* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  br i1 %1, label %if.then, label %if.end

if.then:
  %2 = call i8* @nish_alloc_struct(i64 16)
  %3 = bitcast i8* %2 to %struct.nish_result.void.$Failure$en$AppCode*
  %4 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %3, i32 0, i32 0
  store i1 true, i1* %4, align 1
  ret %struct.nish_result.void.$Failure$en$AppCode* %3

if.end:
  %5 = call i8* @nish_alloc_struct(i64 64)
  %6 = bitcast i8* %5 to %struct.Failure$en$AppCode*
  %7 = getelementptr inbounds %struct.nish_result.void.$Failure$en$LowCode, %struct.nish_result.void.$Failure$en$LowCode* %r, i32 0, i32 1
  %8 = load %struct.Failure$en$LowCode*, %struct.Failure$en$LowCode** %7, align 8
  %9 = bitcast %struct.Failure$en$LowCode* %8 to %struct.Error*
  call void @nish.Failure$en$AppCode.constructor(%struct.Failure$en$AppCode* %6, i32 %code, i8* %message, %struct.Error* %9, i1 %shown, i8* %location)
  %10 = call i8* @nish_alloc_struct(i64 16)
  %11 = bitcast i8* %10 to %struct.nish_result.void.$Failure$en$AppCode*
  %12 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %11, i32 0, i32 0
  store i1 false, i1* %12, align 1
  %13 = getelementptr inbounds %struct.nish_result.void.$Failure$en$AppCode, %struct.nish_result.void.$Failure$en$AppCode* %11, i32 0, i32 1
  store %struct.Failure$en$AppCode* %6, %struct.Failure$en$AppCode** %13, align 8
  ret %struct.nish_result.void.$Failure$en$AppCode* %11
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
!13 = !{!"element ptr", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
