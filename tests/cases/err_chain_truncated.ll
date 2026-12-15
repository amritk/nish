%struct.Loop = type { i8*, i8*, %struct.Error* }
%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.Failure$en$Code = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i32 }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_array = type { i64, i64, i8* }
%struct.Failure$str = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"0\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"tests/cases/err_chain_truncated.ts:13:11\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"tests/cases/err_chain_truncated.ts:15:9\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"tests/cases/err_chain_truncated.ts:22:17\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.errname.Loop = linkonce_odr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"Loop\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"again\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c",\22truncated\22:true}\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"c\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"tests/cases/err_chain_truncated.ts:30:18\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"\22name\22:\22Loop\22\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"\5Cx\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\22\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\5C\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"\5Cu00\00" }, align 8
@llvm.global_ctors = appending global [1 x { i32, void ()*, i8* }] [{ i32, void ()*, i8* } { i32 101, void ()* @nish.round.init, i8* null }]
@.str.19 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"-\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"T\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c":\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c".\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"Z\00" }, align 8
@.errname.std.Failure = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Failure\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c" (\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c")\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"(cause chain truncated)\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\0A\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"\0Acaused by: \00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"{\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c":[\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"]\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"}\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c",\22time\22:\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"\22name\22:\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c",\22code\22:\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c",\22message\22:\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c",\22public\22:\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c",\22location\22:\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c",\22context\22:\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"STEP\00" }, align 8
@.enumstr.Code = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [5 x i8] }* @.str.42 to i8*)], align 8
@.errcode.Code = linkonce_odr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"Code\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"{\22name\22:\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c",\22truncated\22:true\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c",\22cause\22:[\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare double @floor(double)
declare double @ceil(double)
declare double @trunc(double)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #3
declare noundef i64 @nish_arena_mark() #3
declare void @nish_arena_release(i64 noundef) #3
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #3
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #3
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #5
declare i64 @nish_str_index_of(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #5
declare double @nish_floor(double) #1
declare void @nish_round_init(double (double)*, double (double)*, double (double)*) #3
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #3
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #3
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #3
declare i32 @llvm.fptosi.sat.i32.f64(double) #1
declare i64 @llvm.smin.i64(i64, i64) #1
declare i64 @llvm.smax.i64(i64, i64) #1

define internal void @nish.round.init() nounwind {
entry:
  call void @nish_round_init(double (double)* @floor, double (double)* @ceil, double (double)* @trunc)
  ret void
}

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

define noundef i32 @nish_main() #0 {
entry:
  %f.addr = alloca %struct.Failure$en$Code*, align 8
  %i.addr = alloca i32, align 4
  %lines.addr = alloca %struct.nish_array*, align 8
  %i.addr.1 = alloca i32, align 4
  %short.addr = alloca %struct.Failure$en$Code*, align 8
  %a.addr = alloca %struct.Loop*, align 8
  %b.addr = alloca %struct.Loop*, align 8
  %cut.addr = alloca i8*, align 8
  %looped.addr = alloca %struct.Failure$en$Code*, align 8
  %rest.addr = alloca i8*, align 8
  %loops.addr = alloca i32, align 4
  %at.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.Failure$en$Code* @nish.failureNew$en$Code(i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*), i1 false, i8* bitcast ({ i64, [41 x i8] }* @.str.1 to i8*))
  store %struct.Failure$en$Code* %0, %struct.Failure$en$Code** %f.addr, align 8
  store i32 1, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %1 = load i32, i32* %i.addr, align 4
  %2 = icmp slt i32 %1, 70
  br i1 %2, label %for.body, label %for.end

for.body:
  %3 = load %struct.Failure$en$Code*, %struct.Failure$en$Code** %f.addr, align 8
  %4 = bitcast %struct.Failure$en$Code* %3 to %struct.Error*
  %5 = load i32, i32* %i.addr, align 4
  %6 = call i8* @nish_str_from_i32(i32 %5)
  %7 = call %struct.Failure$en$Code* @nish.failureWrap$en$Code(%struct.Error* %4, i32 0, i8* %6, i1 false, i8* bitcast ({ i64, [40 x i8] }* @.str.2 to i8*))
  store %struct.Failure$en$Code* %7, %struct.Failure$en$Code** %f.addr, align 8
  br label %for.inc

for.inc:
  %8 = load i32, i32* %i.addr, align 4
  %9 = add nsw i32 %8, 1
  store i32 %9, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %10 = load %struct.Failure$en$Code*, %struct.Failure$en$Code** %f.addr, align 8
  %11 = bitcast %struct.Failure$en$Code* %10 to %struct.Error*
  %12 = call %struct.nish_array* @nish.failureErrorChain(%struct.Error* %11)
  store %struct.nish_array* %12, %struct.nish_array** %lines.addr, align 8
  %13 = load %struct.nish_array*, %struct.nish_array** %lines.addr, align 8
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  %15 = load i64, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %16 = trunc i64 %15 to i32
  %17 = call i8* @nish_str_from_i32(i32 %16)
  call void @nish_print(i8* %17)
  store i32 62, i32* %i.addr.1, align 4
  %18 = load %struct.nish_array*, %struct.nish_array** %lines.addr, align 8
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 0
  %20 = load i64, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.1

for.cond.1:
  %23 = load i32, i32* %i.addr.1, align 4
  %24 = trunc i64 %20 to i32
  %25 = icmp slt i32 %23, %24
  br i1 %25, label %for.body.1, label %for.end.1

for.body.1:
  %26 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %27 = load i8*, i8** %26, align 8
  %28 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %29 = load i64, i64* %28, align 8
  %30 = load i32, i32* %i.addr.1, align 4
  %31 = icmp slt i32 %30, 64
  br i1 %31, label %cond.true, label %cond.false

cond.true:
  %32 = load i32, i32* %i.addr.1, align 4
  %33 = sext i32 %32 to i64
  %34 = bitcast i8* %22 to i8**
  %35 = getelementptr inbounds i8*, i8** %34, i64 %33
  %36 = load i8*, i8** %35, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %37 = bitcast i8* %36 to i64*
  %38 = load i64, i64* %37, align 8
  %39 = call i64 @llvm.smin.i64(i64 9, i64 %38)
  %40 = call i64 @llvm.smax.i64(i64 %39, i64 0)
  %41 = call i64 @llvm.smin.i64(i64 0, i64 %40)
  %42 = call i64 @llvm.smax.i64(i64 0, i64 %40)
  %43 = sub i64 %42, %41
  %44 = getelementptr inbounds i8, i8* %36, i64 8
  %45 = getelementptr inbounds i8, i8* %44, i64 %41
  %46 = call i8* @nish_str_new(i8* %45, i64 %43)
  br label %cond.end

cond.false:
  %47 = load i32, i32* %i.addr.1, align 4
  %48 = sext i32 %47 to i64
  %49 = bitcast i8* %22 to i8**
  %50 = getelementptr inbounds i8*, i8** %49, i64 %48
  %51 = load i8*, i8** %50, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  br label %cond.end

cond.end:
  %52 = phi i8* [ %46, %cond.true ], [ %51, %cond.false ]
  call void @nish_print(i8* %52)
  %53 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %54 = load i8*, i8** %53, align 8
  %55 = icmp eq i8* %54, %27
  br i1 %55, label %pass.rewind, label %pass.free

pass.rewind:
  %56 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %29, i64* %56, align 8
  br label %pass.done

pass.free:
  %57 = ptrtoint i8* %27 to i64
  %58 = add i64 %57, %29
  call void @nish_arena_release(i64 %58)
  br label %pass.done

pass.done:
  br label %for.inc.1

for.inc.1:
  %59 = load i32, i32* %i.addr.1, align 4
  %60 = add nsw i32 %59, 1
  store i32 %60, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %61 = call %struct.Failure$en$Code* @nish.failureNew$en$Code(i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*), i1 false, i8* bitcast ({ i64, [41 x i8] }* @.str.4 to i8*))
  %62 = bitcast %struct.Failure$en$Code* %61 to %struct.Error*
  %63 = call %struct.Failure$en$Code* @nish.failureWrap$en$Code(%struct.Error* %62, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i1 false, i8* bitcast ({ i64, [41 x i8] }* @.str.4 to i8*))
  store %struct.Failure$en$Code* %63, %struct.Failure$en$Code** %short.addr, align 8
  %64 = load %struct.Failure$en$Code*, %struct.Failure$en$Code** %short.addr, align 8
  %65 = bitcast %struct.Failure$en$Code* %64 to %struct.Error*
  %66 = call %struct.nish_array* @nish.failureErrorChain(%struct.Error* %65)
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 0
  %68 = load i64, i64* %67, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %69 = trunc i64 %68 to i32
  %70 = call i8* @nish_str_from_i32(i32 %69)
  call void @nish_print(i8* %70)
  %71 = call i8* @nish_alloc_struct(i64 24)
  %72 = bitcast i8* %71 to %struct.Loop*
  %73 = getelementptr inbounds %struct.Loop, %struct.Loop* %72, i32 0, i32 0
  store i8* bitcast ({ i64, [5 x i8] }* @.errname.Loop to i8*), i8** %73, align 8
  %74 = getelementptr inbounds %struct.Loop, %struct.Loop* %72, i32 0, i32 1
  store i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*), i8** %74, align 8
  %75 = getelementptr inbounds %struct.Loop, %struct.Loop* %72, i32 0, i32 2
  store %struct.Error* null, %struct.Error** %75, align 8
  store %struct.Loop* %72, %struct.Loop** %a.addr, align 8
  %76 = call i8* @nish_alloc_struct(i64 24)
  %77 = bitcast i8* %76 to %struct.Loop*
  %78 = getelementptr inbounds %struct.Loop, %struct.Loop* %77, i32 0, i32 0
  store i8* bitcast ({ i64, [5 x i8] }* @.errname.Loop to i8*), i8** %78, align 8
  %79 = getelementptr inbounds %struct.Loop, %struct.Loop* %77, i32 0, i32 1
  store i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*), i8** %79, align 8
  %80 = getelementptr inbounds %struct.Loop, %struct.Loop* %77, i32 0, i32 2
  store %struct.Error* null, %struct.Error** %80, align 8
  store %struct.Loop* %77, %struct.Loop** %b.addr, align 8
  %81 = load %struct.Loop*, %struct.Loop** %a.addr, align 8
  %82 = load %struct.Loop*, %struct.Loop** %b.addr, align 8
  %83 = bitcast %struct.Loop* %82 to %struct.Error*
  %84 = getelementptr inbounds %struct.Loop, %struct.Loop* %81, i32 0, i32 2
  store %struct.Error* %83, %struct.Error** %84, align 8
  %85 = load %struct.Loop*, %struct.Loop** %b.addr, align 8
  %86 = load %struct.Loop*, %struct.Loop** %a.addr, align 8
  %87 = bitcast %struct.Loop* %86 to %struct.Error*
  %88 = getelementptr inbounds %struct.Loop, %struct.Loop* %85, i32 0, i32 2
  store %struct.Error* %87, %struct.Error** %88, align 8
  %89 = load %struct.Loop*, %struct.Loop** %a.addr, align 8
  %90 = bitcast %struct.Loop* %89 to %struct.Error*
  %91 = call i8* @nish.failureErrorText(%struct.Error* %90)
  call void @nish_print(i8* %91)
  store i8* bitcast ({ i64, [19 x i8] }* @.str.7 to i8*), i8** %cut.addr, align 8
  %92 = load %struct.Loop*, %struct.Loop** %a.addr, align 8
  %93 = bitcast %struct.Loop* %92 to %struct.Error*
  %94 = call %struct.Failure$en$Code* @nish.failureWrap$en$Code(%struct.Error* %93, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*), i1 false, i8* bitcast ({ i64, [41 x i8] }* @.str.9 to i8*))
  store %struct.Failure$en$Code* %94, %struct.Failure$en$Code** %looped.addr, align 8
  %95 = load %struct.Failure$en$Code*, %struct.Failure$en$Code** %f.addr, align 8
  %96 = call i64 @nish_arena_mark()
  %97 = call i8* @nish.failureToLogJson$en$Code(%struct.Failure$en$Code* %95)
  %98 = call i8* @nish_arena_keep(i64 %96, i8* %97)
  %99 = load i8*, i8** %cut.addr, align 8
  %100 = call i64 @nish_str_index_of(i8* %98, i8* %99)
  %101 = trunc i64 %100 to i32
  %102 = icmp sgt i32 %101, 0
  %103 = select i1 %102, i8* bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.11 to i8*)
  %104 = call i8* @nish_str_concat(i8* %103, i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*))
  %105 = load %struct.Failure$en$Code*, %struct.Failure$en$Code** %looped.addr, align 8
  %106 = call i64 @nish_arena_mark()
  %107 = call i8* @nish.failureToLogJson$en$Code(%struct.Failure$en$Code* %105)
  %108 = call i8* @nish_arena_keep(i64 %106, i8* %107)
  %109 = load i8*, i8** %cut.addr, align 8
  %110 = call i64 @nish_str_index_of(i8* %108, i8* %109)
  %111 = trunc i64 %110 to i32
  %112 = icmp sgt i32 %111, 0
  %113 = select i1 %112, i8* bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.11 to i8*)
  %114 = call i8* @nish_str_concat(i8* %104, i8* %113)
  %115 = call i8* @nish_str_concat(i8* %114, i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*))
  %116 = load %struct.Failure$en$Code*, %struct.Failure$en$Code** %short.addr, align 8
  %117 = call i64 @nish_arena_mark()
  %118 = call i8* @nish.failureToLogJson$en$Code(%struct.Failure$en$Code* %116)
  %119 = call i8* @nish_arena_keep(i64 %117, i8* %118)
  %120 = load i8*, i8** %cut.addr, align 8
  %121 = call i64 @nish_str_index_of(i8* %119, i8* %120)
  %122 = trunc i64 %121 to i32
  %123 = icmp sgt i32 %122, 0
  %124 = select i1 %123, i8* bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.11 to i8*)
  %125 = call i8* @nish_str_concat(i8* %115, i8* %124)
  call void @nish_print(i8* %125)
  %126 = load %struct.Failure$en$Code*, %struct.Failure$en$Code** %looped.addr, align 8
  %127 = call i64 @nish_arena_mark()
  %128 = call i8* @nish.failureToLogJson$en$Code(%struct.Failure$en$Code* %126)
  %129 = call i8* @nish_arena_keep(i64 %127, i8* %128)
  store i8* %129, i8** %rest.addr, align 8
  store i32 0, i32* %loops.addr, align 4
  %130 = load i8*, i8** %rest.addr, align 8
  %131 = call i64 @nish_str_index_of(i8* %130, i8* bitcast ({ i64, [14 x i8] }* @.str.13 to i8*))
  %132 = trunc i64 %131 to i32
  store i32 %132, i32* %at.addr, align 4
  br label %while.cond

while.cond:
  %133 = load i32, i32* %at.addr, align 4
  %134 = icmp sge i32 %133, 0
  br i1 %134, label %land.rhs, label %land.end

land.rhs:
  %135 = load i32, i32* %loops.addr, align 4
  %136 = icmp slt i32 %135, 100
  br label %land.end

land.end:
  %137 = phi i1 [ false, %while.cond ], [ %136, %land.rhs ]
  br i1 %137, label %while.body, label %while.end

while.body:
  %138 = load i32, i32* %loops.addr, align 4
  %139 = add nsw i32 %138, 1
  store i32 %139, i32* %loops.addr, align 4
  %140 = load i8*, i8** %rest.addr, align 8
  %141 = bitcast i8* %140 to i64*
  %142 = load i64, i64* %141, align 8
  %143 = load i32, i32* %at.addr, align 4
  %144 = sext i32 %143 to i64
  %145 = call i64 @llvm.smin.i64(i64 %144, i64 %142)
  %146 = call i64 @llvm.smax.i64(i64 %145, i64 0)
  %147 = load i8*, i8** %rest.addr, align 8
  %148 = bitcast i8* %147 to i64*
  %149 = load i64, i64* %148, align 8
  %150 = trunc i64 %149 to i32
  %151 = sext i32 %150 to i64
  %152 = call i64 @llvm.smin.i64(i64 %151, i64 %142)
  %153 = call i64 @llvm.smax.i64(i64 %152, i64 0)
  %154 = call i64 @llvm.smin.i64(i64 %146, i64 %153)
  %155 = call i64 @llvm.smax.i64(i64 %146, i64 %153)
  %156 = sub i64 %155, %154
  %157 = getelementptr inbounds i8, i8* %140, i64 8
  %158 = getelementptr inbounds i8, i8* %157, i64 %154
  %159 = call i8* @nish_str_new(i8* %158, i64 %156)
  store i8* %159, i8** %rest.addr, align 8
  %160 = load i8*, i8** %rest.addr, align 8
  %161 = bitcast i8* %160 to i64*
  %162 = load i64, i64* %161, align 8
  %163 = call i64 @llvm.smin.i64(i64 1, i64 %162)
  %164 = call i64 @llvm.smax.i64(i64 %163, i64 0)
  %165 = load i8*, i8** %rest.addr, align 8
  %166 = bitcast i8* %165 to i64*
  %167 = load i64, i64* %166, align 8
  %168 = trunc i64 %167 to i32
  %169 = sext i32 %168 to i64
  %170 = call i64 @llvm.smin.i64(i64 %169, i64 %162)
  %171 = call i64 @llvm.smax.i64(i64 %170, i64 0)
  %172 = call i64 @llvm.smin.i64(i64 %164, i64 %171)
  %173 = call i64 @llvm.smax.i64(i64 %164, i64 %171)
  %174 = sub i64 %173, %172
  %175 = getelementptr inbounds i8, i8* %160, i64 8
  %176 = getelementptr inbounds i8, i8* %175, i64 %172
  %177 = call i8* @nish_str_new(i8* %176, i64 %174)
  store i8* %177, i8** %rest.addr, align 8
  %178 = load i8*, i8** %rest.addr, align 8
  %179 = call i64 @nish_str_index_of(i8* %178, i8* bitcast ({ i64, [14 x i8] }* @.str.13 to i8*))
  %180 = trunc i64 %179 to i32
  store i32 %180, i32* %at.addr, align 4
  br label %while.cond

while.end:
  %181 = load i32, i32* %loops.addr, align 4
  %182 = call i8* @nish_str_from_i32(i32 %181)
  call void @nish_print(i8* %182)
  %183 = load %struct.nish_array*, %struct.nish_array** %lines.addr, align 8
  %184 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %183, i64 0, i32 0
  %185 = load i64, i64* %184, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %186 = trunc i64 %185 to i32
  %187 = icmp eq i32 %186, 65
  br i1 %187, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %188 = phi i32 [ 0, %cond.true.1 ], [ 1, %cond.false.1 ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %188
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal noundef align 8 %struct.Failure$str* @nish.failureLink(%struct.Error* noundef nonnull readonly align 8 dereferenceable(24) nocapture %_link) #1 {
entry:
  ret %struct.Failure$str* null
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

define internal noundef i32 @nish.hexDigit(i32 noundef %nibble) #1 {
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

define internal noundef nonnull align 8 i8* @nish.escapeControls(i8* noundef nonnull noalias readonly align 8 %text) #0 {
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
  %63 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.14 to i8*), i8* %62)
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
  %116 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*) to i64*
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
  %146 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*), i64 8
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

define internal noundef i32 @nish.jsonLetter(i32 noundef %code) #1 {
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
  store i64 1, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %5 = bitcast [1 x i8*]* %arr.data to i8*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %5, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %7 = bitcast i8* %5 to i8**
  %8 = getelementptr inbounds i8*, i8** %7, i64 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*), i8** %8, align 8, !alias.scope !4, !noalias !3, !tbaa !13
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
  %46 = load i64, i64* %45, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 1
  %48 = load i64, i64* %47, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %49 = icmp eq i64 %46, %48
  br i1 %49, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %32, i64 8)
  br label %push.store

push.store:
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 2
  %51 = load i8*, i8** %50, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %52 = bitcast i8* %51 to i8**
  %53 = getelementptr inbounds i8*, i8** %52, i64 %46
  store i8* %44, i8** %53, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %54 = add i64 %46, 1
  store i64 %54, i64* %45, align 8, !alias.scope !3, !noalias !4, !tbaa !10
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
  %65 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.17 to i8*), i8* %64)
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 0
  %67 = load i64, i64* %66, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 1
  %69 = load i64, i64* %68, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %70 = icmp eq i64 %67, %69
  br i1 %70, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %60, i64 8)
  br label %push.store.1

push.store.1:
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 2
  %72 = load i8*, i8** %71, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %73 = bitcast i8* %72 to i8**
  %74 = getelementptr inbounds i8*, i8** %73, i64 %67
  store i8* %65, i8** %74, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %75 = add i64 %67, 1
  store i64 %75, i64* %66, align 8, !alias.scope !3, !noalias !4, !tbaa !10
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
  %90 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.18 to i8*), i8* %89)
  %91 = load i8*, i8** %low.addr, align 8
  %92 = call i8* @nish_str_concat(i8* %90, i8* %91)
  %93 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %88, i64 0, i32 0
  %94 = load i64, i64* %93, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %95 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %88, i64 0, i32 1
  %96 = load i64, i64* %95, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %97 = icmp eq i64 %94, %96
  br i1 %97, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %88, i64 8)
  br label %push.store.2

push.store.2:
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %88, i64 0, i32 2
  %99 = load i8*, i8** %98, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %100 = bitcast i8* %99 to i8**
  %101 = getelementptr inbounds i8*, i8** %100, i64 %94
  store i8* %92, i8** %101, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %102 = add i64 %94, 1
  store i64 %102, i64* %93, align 8, !alias.scope !3, !noalias !4, !tbaa !10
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
  %110 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*), i8* %text)
  %111 = call i8* @nish_str_concat(i8* %110, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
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
  %132 = load i64, i64* %131, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %133 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %118, i64 0, i32 1
  %134 = load i64, i64* %133, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %135 = icmp eq i64 %132, %134
  br i1 %135, label %push.grow.3, label %push.store.3

push.grow.3:
  call void @nish_array_grow(%struct.nish_array* %118, i64 8)
  br label %push.store.3

push.store.3:
  %136 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %118, i64 0, i32 2
  %137 = load i8*, i8** %136, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %138 = bitcast i8* %137 to i8**
  %139 = getelementptr inbounds i8*, i8** %138, i64 %132
  store i8* %130, i8** %139, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %140 = add i64 %132, 1
  store i64 %140, i64* %131, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %141 = trunc i64 %140 to i32
  br label %if.end.4

if.end.4:
  %142 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %143 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %142, i64 0, i32 0
  %144 = load i64, i64* %143, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %145 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %142, i64 0, i32 1
  %146 = load i64, i64* %145, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %147 = icmp eq i64 %144, %146
  br i1 %147, label %push.grow.4, label %push.store.4

push.grow.4:
  call void @nish_array_grow(%struct.nish_array* %142, i64 8)
  br label %push.store.4

push.store.4:
  %148 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %142, i64 0, i32 2
  %149 = load i8*, i8** %148, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %150 = bitcast i8* %149 to i8**
  %151 = getelementptr inbounds i8*, i8** %150, i64 %144
  store i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*), i8** %151, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %152 = add i64 %144, 1
  store i64 %152, i64* %143, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %153 = trunc i64 %152 to i32
  %154 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %155 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %154, i64 0, i32 0
  %156 = load i64, i64* %155, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %157 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*) to i64*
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
  %166 = load i8*, i8** %165, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %167 = bitcast i8* %166 to i8**
  %168 = getelementptr inbounds i8*, i8** %167, i64 %163
  %169 = load i8*, i8** %168, align 8, !alias.scope !4, !noalias !3, !tbaa !13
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
  %187 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %184, i8* %187, i64 %186, i1 false)
  %188 = getelementptr inbounds i8, i8* %184, i64 %186
  %189 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %154, i64 0, i32 2
  %190 = load i8*, i8** %189, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %191 = bitcast i8* %190 to i8**
  %192 = getelementptr inbounds i8*, i8** %191, i64 %182
  %193 = load i8*, i8** %192, align 8, !alias.scope !4, !noalias !3, !tbaa !13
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

define internal noundef nonnull align 8 i8* @nish.padded(double noundef %value, i32 noundef %width) #3 {
entry:
  %lead.addr = alloca double, align 8
  %text.addr = alloca i8*, align 8
  store double 0x4059000000000000, double* %lead.addr, align 8
  %0 = icmp sge i32 %width, 4
  br i1 %0, label %if.then, label %if.else

if.then:
  store double 0x40C3880000000000, double* %lead.addr, align 8
  br label %if.end

if.else:
  %1 = icmp eq i32 %width, 3
  br i1 %1, label %if.then.1, label %if.end.1

if.then.1:
  store double 0x408F400000000000, double* %lead.addr, align 8
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  %2 = load double, double* %lead.addr, align 8
  %3 = fadd double %value, %2
  %4 = call i32 @llvm.fptosi.sat.i32.f64(double %3)
  %5 = call i8* @nish_str_from_i32(i32 %4)
  store i8* %5, i8** %text.addr, align 8
  %6 = load i8*, i8** %text.addr, align 8
  %7 = bitcast i8* %6 to i64*
  %8 = load i64, i64* %7, align 8
  %9 = call i64 @llvm.smin.i64(i64 1, i64 %8)
  %10 = call i64 @llvm.smax.i64(i64 %9, i64 0)
  %11 = load i8*, i8** %text.addr, align 8
  %12 = bitcast i8* %11 to i64*
  %13 = load i64, i64* %12, align 8
  %14 = trunc i64 %13 to i32
  %15 = sext i32 %14 to i64
  %16 = call i64 @llvm.smin.i64(i64 %15, i64 %8)
  %17 = call i64 @llvm.smax.i64(i64 %16, i64 0)
  %18 = call i64 @llvm.smin.i64(i64 %10, i64 %17)
  %19 = call i64 @llvm.smax.i64(i64 %10, i64 %17)
  %20 = sub i64 %19, %18
  %21 = getelementptr inbounds i8, i8* %6, i64 8
  %22 = getelementptr inbounds i8, i8* %21, i64 %18
  %23 = call i8* @nish_str_new(i8* %22, i64 %20)
  ret i8* %23
}

define internal noundef nonnull align 8 i8* @nish.isoTime(double noundef %time) #0 {
entry:
  %t.addr = alloca double, align 8
  %days.addr = alloca double, align 8
  %inDay.addr = alloca double, align 8
  %z.addr = alloca double, align 8
  %era.addr = alloca double, align 8
  %dayOfEra.addr = alloca double, align 8
  %yearOfEra.addr = alloca double, align 8
  %dayOfYear.addr = alloca double, align 8
  %marchMonth.addr = alloca double, align 8
  %day.addr = alloca double, align 8
  %month.addr = alloca double, align 8
  %year.addr = alloca double, align 8
  %hour.addr = alloca double, align 8
  %minute.addr = alloca double, align 8
  %second.addr = alloca double, align 8
  %milli.addr = alloca double, align 8
  store double 0x0000000000000000, double* %t.addr, align 8
  %0 = fcmp oge double %time, 0x0000000000000000
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = fcmp ole double %time, 0x42ECCEFA43FB7FE0
  br i1 %1, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %2 = phi double [ %time, %cond.true ], [ 0x42ECCEFA43FB7FE0, %cond.false ]
  %3 = call double @nish_floor(double %2)
  store double %3, double* %t.addr, align 8
  br label %if.end

if.end:
  %4 = load double, double* %t.addr, align 8
  %5 = fdiv double %4, 0x4194997000000000
  %6 = call double @nish_floor(double %5)
  store double %6, double* %days.addr, align 8
  %7 = load double, double* %t.addr, align 8
  %8 = load double, double* %days.addr, align 8
  %9 = fmul double %8, 0x4194997000000000
  %10 = fsub double %7, %9
  store double %10, double* %inDay.addr, align 8
  %11 = load double, double* %days.addr, align 8
  %12 = fadd double %11, 0x4125F4D800000000
  store double %12, double* %z.addr, align 8
  %13 = load double, double* %z.addr, align 8
  %14 = fdiv double %13, 0x4101D58800000000
  %15 = call double @nish_floor(double %14)
  store double %15, double* %era.addr, align 8
  %16 = load double, double* %z.addr, align 8
  %17 = load double, double* %era.addr, align 8
  %18 = fmul double %17, 0x4101D58800000000
  %19 = fsub double %16, %18
  store double %19, double* %dayOfEra.addr, align 8
  %20 = load double, double* %dayOfEra.addr, align 8
  %21 = load double, double* %dayOfEra.addr, align 8
  %22 = fdiv double %21, 0x4096D00000000000
  %23 = call double @nish_floor(double %22)
  %24 = fsub double %20, %23
  %25 = load double, double* %dayOfEra.addr, align 8
  %26 = fdiv double %25, 0x40E1D58000000000
  %27 = call double @nish_floor(double %26)
  %28 = fadd double %24, %27
  %29 = load double, double* %dayOfEra.addr, align 8
  %30 = fdiv double %29, 0x4101D58000000000
  %31 = call double @nish_floor(double %30)
  %32 = fsub double %28, %31
  %33 = fdiv double %32, 0x4076D00000000000
  %34 = call double @nish_floor(double %33)
  store double %34, double* %yearOfEra.addr, align 8
  %35 = load double, double* %dayOfEra.addr, align 8
  %36 = load double, double* %yearOfEra.addr, align 8
  %37 = fmul double 0x4076D00000000000, %36
  %38 = load double, double* %yearOfEra.addr, align 8
  %39 = fdiv double %38, 0x4010000000000000
  %40 = call double @nish_floor(double %39)
  %41 = fadd double %37, %40
  %42 = load double, double* %yearOfEra.addr, align 8
  %43 = fdiv double %42, 0x4059000000000000
  %44 = call double @nish_floor(double %43)
  %45 = fsub double %41, %44
  %46 = fsub double %35, %45
  store double %46, double* %dayOfYear.addr, align 8
  %47 = load double, double* %dayOfYear.addr, align 8
  %48 = fmul double 0x4014000000000000, %47
  %49 = fadd double %48, 0x4000000000000000
  %50 = fdiv double %49, 0x4063200000000000
  %51 = call double @nish_floor(double %50)
  store double %51, double* %marchMonth.addr, align 8
  %52 = load double, double* %dayOfYear.addr, align 8
  %53 = load double, double* %marchMonth.addr, align 8
  %54 = fmul double 0x4063200000000000, %53
  %55 = fadd double %54, 0x4000000000000000
  %56 = fdiv double %55, 0x4014000000000000
  %57 = call double @nish_floor(double %56)
  %58 = fsub double %52, %57
  %59 = fadd double %58, 0x3FF0000000000000
  store double %59, double* %day.addr, align 8
  %60 = load double, double* %marchMonth.addr, align 8
  %61 = fcmp olt double %60, 0x4024000000000000
  br i1 %61, label %cond.true.1, label %cond.false.1

cond.true.1:
  %62 = load double, double* %marchMonth.addr, align 8
  %63 = fadd double %62, 0x4008000000000000
  br label %cond.end.1

cond.false.1:
  %64 = load double, double* %marchMonth.addr, align 8
  %65 = fsub double %64, 0x4022000000000000
  br label %cond.end.1

cond.end.1:
  %66 = phi double [ %63, %cond.true.1 ], [ %65, %cond.false.1 ]
  store double %66, double* %month.addr, align 8
  %67 = load double, double* %yearOfEra.addr, align 8
  %68 = load double, double* %era.addr, align 8
  %69 = fmul double %68, 0x4079000000000000
  %70 = fadd double %67, %69
  %71 = load double, double* %month.addr, align 8
  %72 = fcmp ole double %71, 0x4000000000000000
  br i1 %72, label %cond.true.2, label %cond.false.2

cond.true.2:
  br label %cond.end.2

cond.false.2:
  br label %cond.end.2

cond.end.2:
  %73 = phi double [ 0x3FF0000000000000, %cond.true.2 ], [ 0x0000000000000000, %cond.false.2 ]
  %74 = fadd double %70, %73
  store double %74, double* %year.addr, align 8
  %75 = load double, double* %inDay.addr, align 8
  %76 = fdiv double %75, 0x414B774000000000
  %77 = call double @nish_floor(double %76)
  store double %77, double* %hour.addr, align 8
  %78 = load double, double* %inDay.addr, align 8
  %79 = fdiv double %78, 0x40ED4C0000000000
  %80 = call double @nish_floor(double %79)
  %81 = load double, double* %hour.addr, align 8
  %82 = fmul double %81, 0x404E000000000000
  %83 = fsub double %80, %82
  store double %83, double* %minute.addr, align 8
  %84 = load double, double* %inDay.addr, align 8
  %85 = fdiv double %84, 0x408F400000000000
  %86 = call double @nish_floor(double %85)
  %87 = load double, double* %inDay.addr, align 8
  %88 = fdiv double %87, 0x40ED4C0000000000
  %89 = call double @nish_floor(double %88)
  %90 = fmul double %89, 0x404E000000000000
  %91 = fsub double %86, %90
  store double %91, double* %second.addr, align 8
  %92 = load double, double* %inDay.addr, align 8
  %93 = load double, double* %inDay.addr, align 8
  %94 = fdiv double %93, 0x408F400000000000
  %95 = call double @nish_floor(double %94)
  %96 = fmul double %95, 0x408F400000000000
  %97 = fsub double %92, %96
  store double %97, double* %milli.addr, align 8
  %98 = load double, double* %year.addr, align 8
  %99 = call i64 @nish_arena_mark()
  %100 = call i8* @nish.padded(double %98, i32 4)
  %101 = call i8* @nish_arena_keep(i64 %99, i8* %100)
  %102 = call i8* @nish_str_concat(i8* %101, i8* bitcast ({ i64, [2 x i8] }* @.str.19 to i8*))
  %103 = load double, double* %month.addr, align 8
  %104 = call i64 @nish_arena_mark()
  %105 = call i8* @nish.padded(double %103, i32 2)
  %106 = call i8* @nish_arena_keep(i64 %104, i8* %105)
  %107 = call i8* @nish_str_concat(i8* %102, i8* %106)
  %108 = call i8* @nish_str_concat(i8* %107, i8* bitcast ({ i64, [2 x i8] }* @.str.19 to i8*))
  %109 = load double, double* %day.addr, align 8
  %110 = call i64 @nish_arena_mark()
  %111 = call i8* @nish.padded(double %109, i32 2)
  %112 = call i8* @nish_arena_keep(i64 %110, i8* %111)
  %113 = call i8* @nish_str_concat(i8* %108, i8* %112)
  %114 = call i8* @nish_str_concat(i8* %113, i8* bitcast ({ i64, [2 x i8] }* @.str.20 to i8*))
  %115 = load double, double* %hour.addr, align 8
  %116 = call i64 @nish_arena_mark()
  %117 = call i8* @nish.padded(double %115, i32 2)
  %118 = call i8* @nish_arena_keep(i64 %116, i8* %117)
  %119 = call i8* @nish_str_concat(i8* %114, i8* %118)
  %120 = call i8* @nish_str_concat(i8* %119, i8* bitcast ({ i64, [2 x i8] }* @.str.21 to i8*))
  %121 = load double, double* %minute.addr, align 8
  %122 = call i64 @nish_arena_mark()
  %123 = call i8* @nish.padded(double %121, i32 2)
  %124 = call i8* @nish_arena_keep(i64 %122, i8* %123)
  %125 = call i8* @nish_str_concat(i8* %120, i8* %124)
  %126 = call i8* @nish_str_concat(i8* %125, i8* bitcast ({ i64, [2 x i8] }* @.str.21 to i8*))
  %127 = load double, double* %second.addr, align 8
  %128 = call i64 @nish_arena_mark()
  %129 = call i8* @nish.padded(double %127, i32 2)
  %130 = call i8* @nish_arena_keep(i64 %128, i8* %129)
  %131 = call i8* @nish_str_concat(i8* %126, i8* %130)
  %132 = call i8* @nish_str_concat(i8* %131, i8* bitcast ({ i64, [2 x i8] }* @.str.22 to i8*))
  %133 = load double, double* %milli.addr, align 8
  %134 = call i64 @nish_arena_mark()
  %135 = call i8* @nish.padded(double %133, i32 3)
  %136 = call i8* @nish_arena_keep(i64 %134, i8* %135)
  %137 = call i8* @nish_str_concat(i8* %132, i8* %136)
  %138 = call i8* @nish_str_concat(i8* %137, i8* bitcast ({ i64, [2 x i8] }* @.str.23 to i8*))
  ret i8* %138
}

define internal noundef nonnull align 8 i8* @nish.renderLink(%struct.Error* noundef nonnull readonly align 8 dereferenceable(24) nocapture %link) #0 {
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
  %13 = call i8* @nish_str_concat(i8* %12, i8* bitcast ({ i64, [3 x i8] }* @.str.24 to i8*))
  %14 = load %struct.Failure$str*, %struct.Failure$str** %failure.addr, align 8
  %15 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %14, i32 0, i32 1
  %16 = load i8*, i8** %15, align 8
  %17 = call i64 @nish_arena_mark()
  %18 = call i8* @nish.escapeControls(i8* %16)
  %19 = call i8* @nish_arena_keep(i64 %17, i8* %18)
  %20 = call i8* @nish_str_concat(i8* %13, i8* %19)
  %21 = call i8* @nish_str_concat(i8* %20, i8* bitcast ({ i64, [3 x i8] }* @.str.25 to i8*))
  %22 = load %struct.Failure$str*, %struct.Failure$str** %failure.addr, align 8
  %23 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %22, i32 0, i32 5
  %24 = load i8*, i8** %23, align 8
  %25 = call i64 @nish_arena_mark()
  %26 = call i8* @nish.escapeControls(i8* %24)
  %27 = call i8* @nish_arena_keep(i64 %25, i8* %26)
  %28 = call i8* @nish_str_concat(i8* %21, i8* %27)
  %29 = call i8* @nish_str_concat(i8* %28, i8* bitcast ({ i64, [2 x i8] }* @.str.26 to i8*))
  ret i8* %29

if.end:
  %30 = getelementptr inbounds %struct.Error, %struct.Error* %link, i32 0, i32 0
  %31 = load i8*, i8** %30, align 8
  %32 = call i64 @nish_arena_mark()
  %33 = call i8* @nish.escapeControls(i8* %31)
  %34 = call i8* @nish_arena_keep(i64 %32, i8* %33)
  %35 = call i8* @nish_str_concat(i8* %34, i8* bitcast ({ i64, [3 x i8] }* @.str.24 to i8*))
  %36 = getelementptr inbounds %struct.Error, %struct.Error* %link, i32 0, i32 1
  %37 = load i8*, i8** %36, align 8
  %38 = call i64 @nish_arena_mark()
  %39 = call i8* @nish.escapeControls(i8* %37)
  %40 = call i8* @nish_arena_keep(i64 %38, i8* %39)
  %41 = call i8* @nish_str_concat(i8* %35, i8* %40)
  ret i8* %41
}

define internal void @nish.renderChain(%struct.Error* noundef nonnull align 8 dereferenceable(24) %head, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %lines) #0 {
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
  store i8* bitcast ({ i64, [24 x i8] }* @.str.27 to i8*), i8** %22, align 8, !alias.scope !4, !noalias !3, !tbaa !13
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

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.failureErrorChain(%struct.Error* noundef nonnull align 8 dereferenceable(24) %head) #0 {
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

define internal noundef nonnull align 8 i8* @nish.failureErrorText(%struct.Error* noundef nonnull align 8 dereferenceable(24) %head) #0 {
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
  %32 = call zeroext i1 @nish_str_eq(i8* %31, i8* bitcast ({ i64, [24 x i8] }* @.str.27 to i8*))
  br i1 %32, label %if.then.1, label %if.else.1

if.then.1:
  %33 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %34 = load i8*, i8** %line.addr, align 8
  %35 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.28 to i8*), i8* %34)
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
  %49 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.29 to i8*), i8* %48)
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
  %66 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*) to i64*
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
  %96 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*), i64 8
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

define internal noundef nonnull align 8 i8* @nish.contextJson(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %context) #0 {
entry:
  %parts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i8*], align 8
  %i.addr = alloca i32, align 4
  %field.addr = alloca %struct.FailureField*, align 8
  %known.addr = alloca i1, align 1
  %j.addr = alloca i32, align 4
  %seen.addr = alloca i1, align 1
  %many.addr = alloca i1, align 1
  %other.addr = alloca %struct.FailureField*, align 8
  %forof.idx = alloca i64, align 8
  %first.addr = alloca i1, align 1
  %other.addr.1 = alloca %struct.FailureField*, align 8
  %forof.idx.1 = alloca i64, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = bitcast [1 x i8*]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = bitcast i8* %2 to i8**
  %5 = getelementptr inbounds i8*, i8** %4, i64 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.30 to i8*), i8** %5, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %parts.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %6 = load i32, i32* %i.addr, align 4
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %context, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = trunc i64 %8 to i32
  %10 = icmp slt i32 %6, %9
  br i1 %10, label %for.body, label %for.end

for.body:
  %11 = load i32, i32* %i.addr, align 4
  %12 = sext i32 %11 to i64
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %context, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %15 = bitcast i8* %14 to %struct.FailureField**
  %16 = getelementptr inbounds %struct.FailureField*, %struct.FailureField** %15, i64 %12
  %17 = load %struct.FailureField*, %struct.FailureField** %16, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store %struct.FailureField* %17, %struct.FailureField** %field.addr, align 8
  store i1 false, i1* %known.addr, align 1
  store i32 0, i32* %j.addr, align 4
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %context, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.1

for.cond.1:
  %20 = load i32, i32* %j.addr, align 4
  %21 = load i32, i32* %i.addr, align 4
  %22 = icmp slt i32 %20, %21
  br i1 %22, label %for.body.1, label %for.end.1

for.body.1:
  %23 = load i32, i32* %j.addr, align 4
  %24 = sext i32 %23 to i64
  %25 = bitcast i8* %19 to %struct.FailureField**
  %26 = getelementptr inbounds %struct.FailureField*, %struct.FailureField** %25, i64 %24
  %27 = load %struct.FailureField*, %struct.FailureField** %26, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %28 = getelementptr inbounds %struct.FailureField, %struct.FailureField* %27, i32 0, i32 0
  %29 = load i8*, i8** %28, align 8, !tbaa !17
  %30 = load %struct.FailureField*, %struct.FailureField** %field.addr, align 8
  %31 = getelementptr inbounds %struct.FailureField, %struct.FailureField* %30, i32 0, i32 0
  %32 = load i8*, i8** %31, align 8, !tbaa !17
  %33 = call zeroext i1 @nish_str_eq(i8* %29, i8* %32)
  br i1 %33, label %if.then, label %if.end

if.then:
  store i1 true, i1* %known.addr, align 1
  br label %if.end

if.end:
  br label %for.inc.1

for.inc.1:
  %34 = load i32, i32* %j.addr, align 4
  %35 = add nsw i32 %34, 1
  store i32 %35, i32* %j.addr, align 4
  br label %for.cond.1

for.end.1:
  %36 = load i1, i1* %known.addr, align 1
  br i1 %36, label %if.then.1, label %if.end.1

if.then.1:
  br label %for.inc

if.end.1:
  store i1 false, i1* %seen.addr, align 1
  store i1 false, i1* %many.addr, align 1
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %37 = load i64, i64* %forof.idx, align 8
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %context, i64 0, i32 0
  %39 = load i64, i64* %38, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %40 = icmp ult i64 %37, %39
  br i1 %40, label %forof.body, label %forof.end

forof.body:
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %context, i64 0, i32 2
  %42 = load i8*, i8** %41, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %43 = bitcast i8* %42 to %struct.FailureField**
  %44 = getelementptr inbounds %struct.FailureField*, %struct.FailureField** %43, i64 %37
  %45 = load %struct.FailureField*, %struct.FailureField** %44, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store %struct.FailureField* %45, %struct.FailureField** %other.addr, align 8
  %46 = load %struct.FailureField*, %struct.FailureField** %other.addr, align 8
  %47 = getelementptr inbounds %struct.FailureField, %struct.FailureField* %46, i32 0, i32 0
  %48 = load i8*, i8** %47, align 8, !tbaa !17
  %49 = load %struct.FailureField*, %struct.FailureField** %field.addr, align 8
  %50 = getelementptr inbounds %struct.FailureField, %struct.FailureField* %49, i32 0, i32 0
  %51 = load i8*, i8** %50, align 8, !tbaa !17
  %52 = call zeroext i1 @nish_str_eq(i8* %48, i8* %51)
  br i1 %52, label %if.then.2, label %if.end.2

if.then.2:
  %53 = load i1, i1* %many.addr, align 1
  br i1 %53, label %lor.end, label %lor.rhs

lor.rhs:
  %54 = load i1, i1* %seen.addr, align 1
  br label %lor.end

lor.end:
  %55 = phi i1 [ true, %if.then.2 ], [ %54, %lor.rhs ]
  store i1 %55, i1* %many.addr, align 1
  store i1 true, i1* %seen.addr, align 1
  br label %if.end.2

if.end.2:
  br label %forof.inc

forof.inc:
  %56 = load i64, i64* %forof.idx, align 8
  %57 = add i64 %56, 1
  store i64 %57, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %58 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 0
  %60 = load i64, i64* %59, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %61 = trunc i64 %60 to i32
  %62 = icmp sgt i32 %61, 1
  br i1 %62, label %if.then.3, label %if.end.3

if.then.3:
  %63 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 0
  %65 = load i64, i64* %64, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 1
  %67 = load i64, i64* %66, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %68 = icmp eq i64 %65, %67
  br i1 %68, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %63, i64 8)
  br label %push.store

push.store:
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 2
  %70 = load i8*, i8** %69, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %71 = bitcast i8* %70 to i8**
  %72 = getelementptr inbounds i8*, i8** %71, i64 %65
  store i8* bitcast ({ i64, [2 x i8] }* @.str.31 to i8*), i8** %72, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %73 = add i64 %65, 1
  store i64 %73, i64* %64, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %74 = trunc i64 %73 to i32
  br label %if.end.3

if.end.3:
  %75 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %76 = load %struct.FailureField*, %struct.FailureField** %field.addr, align 8
  %77 = getelementptr inbounds %struct.FailureField, %struct.FailureField* %76, i32 0, i32 0
  %78 = load i8*, i8** %77, align 8, !tbaa !17
  %79 = call i64 @nish_arena_mark()
  %80 = call i8* @nish.jsonQuote(i8* %78)
  %81 = call i8* @nish_arena_keep(i64 %79, i8* %80)
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 0
  %83 = load i64, i64* %82, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 1
  %85 = load i64, i64* %84, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %86 = icmp eq i64 %83, %85
  br i1 %86, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %75, i64 8)
  br label %push.store.1

push.store.1:
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 2
  %88 = load i8*, i8** %87, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %89 = bitcast i8* %88 to i8**
  %90 = getelementptr inbounds i8*, i8** %89, i64 %83
  store i8* %81, i8** %90, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %91 = add i64 %83, 1
  store i64 %91, i64* %82, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %92 = trunc i64 %91 to i32
  %93 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %94 = load i1, i1* %many.addr, align 1
  br i1 %94, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %95 = phi i8* [ bitcast ({ i64, [3 x i8] }* @.str.32 to i8*), %cond.true ], [ bitcast ({ i64, [2 x i8] }* @.str.21 to i8*), %cond.false ]
  %96 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %93, i64 0, i32 0
  %97 = load i64, i64* %96, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %93, i64 0, i32 1
  %99 = load i64, i64* %98, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %100 = icmp eq i64 %97, %99
  br i1 %100, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %93, i64 8)
  br label %push.store.2

push.store.2:
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %93, i64 0, i32 2
  %102 = load i8*, i8** %101, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %103 = bitcast i8* %102 to i8**
  %104 = getelementptr inbounds i8*, i8** %103, i64 %97
  store i8* %95, i8** %104, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %105 = add i64 %97, 1
  store i64 %105, i64* %96, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %106 = trunc i64 %105 to i32
  store i1 true, i1* %first.addr, align 1
  store i64 0, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.cond.1:
  %107 = load i64, i64* %forof.idx.1, align 8
  %108 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %context, i64 0, i32 0
  %109 = load i64, i64* %108, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %110 = icmp ult i64 %107, %109
  br i1 %110, label %forof.body.1, label %forof.end.1

forof.body.1:
  %111 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %context, i64 0, i32 2
  %112 = load i8*, i8** %111, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %113 = bitcast i8* %112 to %struct.FailureField**
  %114 = getelementptr inbounds %struct.FailureField*, %struct.FailureField** %113, i64 %107
  %115 = load %struct.FailureField*, %struct.FailureField** %114, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store %struct.FailureField* %115, %struct.FailureField** %other.addr.1, align 8
  %116 = load %struct.FailureField*, %struct.FailureField** %other.addr.1, align 8
  %117 = getelementptr inbounds %struct.FailureField, %struct.FailureField* %116, i32 0, i32 0
  %118 = load i8*, i8** %117, align 8, !tbaa !17
  %119 = load %struct.FailureField*, %struct.FailureField** %field.addr, align 8
  %120 = getelementptr inbounds %struct.FailureField, %struct.FailureField* %119, i32 0, i32 0
  %121 = load i8*, i8** %120, align 8, !tbaa !17
  %122 = call zeroext i1 @nish_str_eq(i8* %118, i8* %121)
  br i1 %122, label %if.then.4, label %if.end.4

if.then.4:
  %123 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %124 = load i1, i1* %first.addr, align 1
  br i1 %124, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %125 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.15 to i8*), %cond.true.1 ], [ bitcast ({ i64, [2 x i8] }* @.str.31 to i8*), %cond.false.1 ]
  %126 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %123, i64 0, i32 0
  %127 = load i64, i64* %126, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %128 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %123, i64 0, i32 1
  %129 = load i64, i64* %128, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %130 = icmp eq i64 %127, %129
  br i1 %130, label %push.grow.3, label %push.store.3

push.grow.3:
  call void @nish_array_grow(%struct.nish_array* %123, i64 8)
  br label %push.store.3

push.store.3:
  %131 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %123, i64 0, i32 2
  %132 = load i8*, i8** %131, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %133 = bitcast i8* %132 to i8**
  %134 = getelementptr inbounds i8*, i8** %133, i64 %127
  store i8* %125, i8** %134, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %135 = add i64 %127, 1
  store i64 %135, i64* %126, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %136 = trunc i64 %135 to i32
  %137 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %138 = load %struct.FailureField*, %struct.FailureField** %other.addr.1, align 8
  %139 = getelementptr inbounds %struct.FailureField, %struct.FailureField* %138, i32 0, i32 1
  %140 = load i8*, i8** %139, align 8, !tbaa !18
  %141 = call i64 @nish_arena_mark()
  %142 = call i8* @nish.jsonQuote(i8* %140)
  %143 = call i8* @nish_arena_keep(i64 %141, i8* %142)
  %144 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %137, i64 0, i32 0
  %145 = load i64, i64* %144, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %146 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %137, i64 0, i32 1
  %147 = load i64, i64* %146, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %148 = icmp eq i64 %145, %147
  br i1 %148, label %push.grow.4, label %push.store.4

push.grow.4:
  call void @nish_array_grow(%struct.nish_array* %137, i64 8)
  br label %push.store.4

push.store.4:
  %149 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %137, i64 0, i32 2
  %150 = load i8*, i8** %149, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %151 = bitcast i8* %150 to i8**
  %152 = getelementptr inbounds i8*, i8** %151, i64 %145
  store i8* %143, i8** %152, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %153 = add i64 %145, 1
  store i64 %153, i64* %144, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %154 = trunc i64 %153 to i32
  store i1 false, i1* %first.addr, align 1
  br label %if.end.4

if.end.4:
  br label %forof.inc.1

forof.inc.1:
  %155 = load i64, i64* %forof.idx.1, align 8
  %156 = add i64 %155, 1
  store i64 %156, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.end.1:
  %157 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %158 = load i1, i1* %many.addr, align 1
  br i1 %158, label %cond.true.2, label %cond.false.2

cond.true.2:
  br label %cond.end.2

cond.false.2:
  br label %cond.end.2

cond.end.2:
  %159 = phi i8* [ bitcast ({ i64, [2 x i8] }* @.str.33 to i8*), %cond.true.2 ], [ bitcast ({ i64, [1 x i8] }* @.str.15 to i8*), %cond.false.2 ]
  %160 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %157, i64 0, i32 0
  %161 = load i64, i64* %160, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %162 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %157, i64 0, i32 1
  %163 = load i64, i64* %162, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %164 = icmp eq i64 %161, %163
  br i1 %164, label %push.grow.5, label %push.store.5

push.grow.5:
  call void @nish_array_grow(%struct.nish_array* %157, i64 8)
  br label %push.store.5

push.store.5:
  %165 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %157, i64 0, i32 2
  %166 = load i8*, i8** %165, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %167 = bitcast i8* %166 to i8**
  %168 = getelementptr inbounds i8*, i8** %167, i64 %161
  store i8* %159, i8** %168, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %169 = add i64 %161, 1
  store i64 %169, i64* %160, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %170 = trunc i64 %169 to i32
  br label %for.inc

for.inc:
  %171 = load i32, i32* %i.addr, align 4
  %172 = add nsw i32 %171, 1
  store i32 %172, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %173 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %174 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %173, i64 0, i32 0
  %175 = load i64, i64* %174, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %176 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %173, i64 0, i32 1
  %177 = load i64, i64* %176, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %178 = icmp eq i64 %175, %177
  br i1 %178, label %push.grow.6, label %push.store.6

push.grow.6:
  call void @nish_array_grow(%struct.nish_array* %173, i64 8)
  br label %push.store.6

push.store.6:
  %179 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %173, i64 0, i32 2
  %180 = load i8*, i8** %179, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %181 = bitcast i8* %180 to i8**
  %182 = getelementptr inbounds i8*, i8** %181, i64 %175
  store i8* bitcast ({ i64, [2 x i8] }* @.str.34 to i8*), i8** %182, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %183 = add i64 %175, 1
  store i64 %183, i64* %174, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %184 = trunc i64 %183 to i32
  %185 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %186 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %185, i64 0, i32 0
  %187 = load i64, i64* %186, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %188 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*) to i64*
  %189 = load i64, i64* %188, align 8
  %190 = sub i64 %187, 1
  %191 = mul i64 %189, %190
  %192 = icmp eq i64 %187, 0
  %193 = select i1 %192, i64 0, i64 %191
  store i64 %193, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %194 = load i64, i64* %join.at, align 8
  %195 = icmp ult i64 %194, %187
  br i1 %195, label %join.sum.body, label %join.copy

join.sum.body:
  %196 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %185, i64 0, i32 2
  %197 = load i8*, i8** %196, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %198 = bitcast i8* %197 to i8**
  %199 = getelementptr inbounds i8*, i8** %198, i64 %194
  %200 = load i8*, i8** %199, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %201 = load i64, i64* %join.total, align 8
  %202 = bitcast i8* %200 to i64*
  %203 = load i64, i64* %202, align 8
  %204 = add i64 %201, %203
  store i64 %204, i64* %join.total, align 8
  %205 = add i64 %194, 1
  store i64 %205, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %206 = load i64, i64* %join.total, align 8
  %207 = icmp ugt i64 %206, 2147483647
  %208 = add i64 %206, 9
  %209 = select i1 %207, i64 4611686018427387904, i64 %208
  %210 = call i8* @nish_alloc_struct(i64 %209)
  %211 = bitcast i8* %210 to i64*
  store i64 %206, i64* %211, align 8
  %212 = getelementptr inbounds i8, i8* %210, i64 8
  store i8* %212, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %213 = load i64, i64* %join.at, align 8
  %214 = icmp ult i64 %213, %187
  br i1 %214, label %join.part, label %join.end

join.part:
  %215 = load i8*, i8** %join.p, align 8
  %216 = icmp eq i64 %213, 0
  %217 = select i1 %216, i64 0, i64 %189
  %218 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %215, i8* %218, i64 %217, i1 false)
  %219 = getelementptr inbounds i8, i8* %215, i64 %217
  %220 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %185, i64 0, i32 2
  %221 = load i8*, i8** %220, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %222 = bitcast i8* %221 to i8**
  %223 = getelementptr inbounds i8*, i8** %222, i64 %213
  %224 = load i8*, i8** %223, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %225 = bitcast i8* %224 to i64*
  %226 = load i64, i64* %225, align 8
  %227 = getelementptr inbounds i8, i8* %224, i64 8
  %228 = icmp eq i64 %226, 1
  br i1 %228, label %join.byte, label %join.bulk

join.byte:
  %229 = load i8, i8* %227, align 1
  store i8 %229, i8* %219, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %219, i8* %227, i64 %226, i1 false)
  br label %join.next

join.next:
  %230 = getelementptr inbounds i8, i8* %219, i64 %226
  store i8* %230, i8** %join.p, align 8
  %231 = add i64 %213, 1
  store i64 %231, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %232 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %232, align 1
  ret i8* %210
}

define internal noundef nonnull align 8 i8* @nish.failureMembers(%struct.Failure$str* noundef nonnull readonly align 8 dereferenceable(80) nocapture %failure) #0 {
entry:
  %time.addr = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %failure, i32 0, i32 9
  %1 = load i1, i1* %0, align 1
  br i1 %1, label %cond.true, label %cond.false

cond.true:
  %2 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %failure, i32 0, i32 7
  %3 = load double, double* %2, align 8
  %4 = call i64 @nish_arena_mark()
  %5 = call i8* @nish.isoTime(double %3)
  %6 = call i8* @nish_arena_keep(i64 %4, i8* %5)
  %7 = call i64 @nish_arena_mark()
  %8 = call i8* @nish.jsonQuote(i8* %6)
  %9 = call i8* @nish_arena_keep(i64 %7, i8* %8)
  %10 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.35 to i8*), i8* %9)
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %11 = phi i8* [ %10, %cond.true ], [ bitcast ({ i64, [1 x i8] }* @.str.15 to i8*), %cond.false ]
  store i8* %11, i8** %time.addr, align 8
  %12 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %failure, i32 0, i32 0
  %13 = load i8*, i8** %12, align 8
  %14 = call i64 @nish_arena_mark()
  %15 = call i8* @nish.jsonQuote(i8* %13)
  %16 = call i8* @nish_arena_keep(i64 %14, i8* %15)
  %17 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.36 to i8*), i8* %16)
  %18 = call i8* @nish_str_concat(i8* %17, i8* bitcast ({ i64, [9 x i8] }* @.str.37 to i8*))
  %19 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %failure, i32 0, i32 3
  %20 = load i8*, i8** %19, align 8
  %21 = call i64 @nish_arena_mark()
  %22 = call i8* @nish.jsonQuote(i8* %20)
  %23 = call i8* @nish_arena_keep(i64 %21, i8* %22)
  %24 = call i8* @nish_str_concat(i8* %18, i8* %23)
  %25 = call i8* @nish_str_concat(i8* %24, i8* bitcast ({ i64, [12 x i8] }* @.str.38 to i8*))
  %26 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %failure, i32 0, i32 1
  %27 = load i8*, i8** %26, align 8
  %28 = call i64 @nish_arena_mark()
  %29 = call i8* @nish.jsonQuote(i8* %27)
  %30 = call i8* @nish_arena_keep(i64 %28, i8* %29)
  %31 = call i8* @nish_str_concat(i8* %25, i8* %30)
  %32 = call i8* @nish_str_concat(i8* %31, i8* bitcast ({ i64, [11 x i8] }* @.str.39 to i8*))
  %33 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %failure, i32 0, i32 8
  %34 = load i1, i1* %33, align 1
  br i1 %34, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %35 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), %cond.true.1 ], [ bitcast ({ i64, [6 x i8] }* @.str.11 to i8*), %cond.false.1 ]
  %36 = call i8* @nish_str_concat(i8* %32, i8* %35)
  %37 = call i8* @nish_str_concat(i8* %36, i8* bitcast ({ i64, [13 x i8] }* @.str.40 to i8*))
  %38 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %failure, i32 0, i32 5
  %39 = load i8*, i8** %38, align 8
  %40 = call i64 @nish_arena_mark()
  %41 = call i8* @nish.jsonQuote(i8* %39)
  %42 = call i8* @nish_arena_keep(i64 %40, i8* %41)
  %43 = call i8* @nish_str_concat(i8* %37, i8* %42)
  %44 = load i8*, i8** %time.addr, align 8
  %45 = call i8* @nish_str_concat(i8* %43, i8* %44)
  %46 = call i8* @nish_str_concat(i8* %45, i8* bitcast ({ i64, [12 x i8] }* @.str.41 to i8*))
  %47 = getelementptr inbounds %struct.Failure$str, %struct.Failure$str* %failure, i32 0, i32 6
  %48 = load %struct.nish_array*, %struct.nish_array** %47, align 8, !nonnull !19, !dereferenceable !20, !align !21
  %49 = call i64 @nish_arena_mark()
  %50 = call i8* @nish.contextJson(%struct.nish_array* %48)
  %51 = call i8* @nish_arena_keep(i64 %49, i8* %50)
  %52 = call i8* @nish_str_concat(i8* %46, i8* %51)
  ret i8* %52
}

define internal void @nish.Failure$en$Code.constructor(%struct.Failure$en$Code* noundef nonnull noalias align 8 dereferenceable(72) nocapture %this, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %context, i1 noundef zeroext %timed, double noundef %time) #3 {
entry:
  %0 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  %3 = sext i32 %code to i64
  %4 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.Code, i64 0, i64 %3
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 3
  store i8* %5, i8** %6, align 8
  %7 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 4
  store i8* bitcast ({ i64, [5 x i8] }* @.errcode.Code to i8*), i8** %7, align 8
  %8 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 5
  store i8* %location, i8** %8, align 8
  %9 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 6
  store %struct.nish_array* %context, %struct.nish_array** %9, align 8
  %10 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 7
  store double %time, double* %10, align 8
  %11 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 8
  store i1 %shown, i1* %11, align 1
  %12 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 9
  store i1 %timed, i1* %12, align 1
  %13 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 10
  store i32 %code, i32* %13, align 4
  ret void
}

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$Code* @nish.failureNew$en$Code(i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #3 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 72)
  %1 = bitcast i8* %0 to %struct.Failure$en$Code*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  call void @nish.Failure$en$Code.constructor(%struct.Failure$en$Code* %1, i32 %code, i8* %message, %struct.Error* null, i1 %shown, i8* %location, %struct.nish_array* %3, i1 false, double 0x0000000000000000)
  ret %struct.Failure$en$Code* %1
}

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$Code* @nish.failureWrap$en$Code(%struct.Error* noundef nonnull align 8 dereferenceable(24) %cause, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #3 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 72)
  %1 = bitcast i8* %0 to %struct.Failure$en$Code*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  call void @nish.Failure$en$Code.constructor(%struct.Failure$en$Code* %1, i32 %code, i8* %message, %struct.Error* %cause, i1 %shown, i8* %location, %struct.nish_array* %3, i1 false, double 0x0000000000000000)
  ret %struct.Failure$en$Code* %1
}

define internal noundef nonnull align 8 i8* @nish.failureToLogJson$en$Code(%struct.Failure$en$Code* noundef nonnull align 8 dereferenceable(72) %e) #0 {
entry:
  %head.addr = alloca %struct.Error*, align 8
  %seen.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x %struct.Error*], align 8
  %causes.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %truncated.addr = alloca i1, align 1
  %link.addr = alloca %struct.Error*, align 8
  %failure.addr = alloca %struct.Failure$str*, align 8
  %own.addr = alloca %struct.Failure$str*, align 8
  %members.addr = alloca i8*, align 8
  %tail.addr = alloca i8*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = bitcast %struct.Failure$en$Code* %e to %struct.Error*
  store %struct.Error* %0, %struct.Error** %head.addr, align 8
  %1 = load %struct.Error*, %struct.Error** %head.addr, align 8
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %4 = bitcast [1 x %struct.Error*]* %arr.data to i8*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %4, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = bitcast i8* %4 to %struct.Error**
  %7 = getelementptr inbounds %struct.Error*, %struct.Error** %6, i64 0
  store %struct.Error* %1, %struct.Error** %7, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %seen.addr, align 8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %causes.addr, align 8
  store i1 false, i1* %truncated.addr, align 1
  %11 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %e, i32 0, i32 2
  %12 = load %struct.Error*, %struct.Error** %11, align 8
  store %struct.Error* %12, %struct.Error** %link.addr, align 8
  br label %while.cond

while.cond:
  %13 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %14 = icmp ne %struct.Error* %13, null
  br i1 %14, label %while.body, label %while.end

while.body:
  %15 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  %17 = load i64, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = trunc i64 %17 to i32
  %19 = icmp sge i32 %18, 64
  br i1 %19, label %lor.end, label %lor.rhs

lor.rhs:
  %20 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %21 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %22 = call i1 @nish.visited(%struct.nish_array* %20, %struct.Error* %21)
  br label %lor.end

lor.end:
  %23 = phi i1 [ true, %while.body ], [ %22, %lor.rhs ]
  br i1 %23, label %if.then, label %if.end

if.then:
  store i1 true, i1* %truncated.addr, align 1
  br label %while.end

if.end:
  %24 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %25 = getelementptr inbounds %struct.Error, %struct.Error* %24, i32 0, i32 0
  %26 = load i8*, i8** %25, align 8
  %27 = icmp eq i8* %26, bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*)
  %28 = bitcast %struct.Error* %24 to %struct.Failure$str*
  %29 = select i1 %27, %struct.Failure$str* %28, %struct.Failure$str* null
  store %struct.Failure$str* %29, %struct.Failure$str** %failure.addr, align 8
  %30 = load %struct.Failure$str*, %struct.Failure$str** %failure.addr, align 8
  %31 = icmp ne %struct.Failure$str* %30, null
  br i1 %31, label %if.then.1, label %if.else

if.then.1:
  %32 = load %struct.nish_array*, %struct.nish_array** %causes.addr, align 8
  %33 = load %struct.Failure$str*, %struct.Failure$str** %failure.addr, align 8
  %34 = call i64 @nish_arena_mark()
  %35 = call i8* @nish.failureMembers(%struct.Failure$str* %33)
  %36 = call i8* @nish_arena_keep(i64 %34, i8* %35)
  %37 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.30 to i8*), i8* %36)
  %38 = call i8* @nish_str_concat(i8* %37, i8* bitcast ({ i64, [2 x i8] }* @.str.34 to i8*))
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 0
  %40 = load i64, i64* %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 1
  %42 = load i64, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %43 = icmp eq i64 %40, %42
  br i1 %43, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %32, i64 8)
  br label %push.store

push.store:
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 2
  %45 = load i8*, i8** %44, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %46 = bitcast i8* %45 to i8**
  %47 = getelementptr inbounds i8*, i8** %46, i64 %40
  store i8* %38, i8** %47, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %48 = add i64 %40, 1
  store i64 %48, i64* %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %49 = trunc i64 %48 to i32
  br label %if.end.1

if.else:
  %50 = load %struct.nish_array*, %struct.nish_array** %causes.addr, align 8
  %51 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %52 = getelementptr inbounds %struct.Error, %struct.Error* %51, i32 0, i32 0
  %53 = load i8*, i8** %52, align 8
  %54 = call i64 @nish_arena_mark()
  %55 = call i8* @nish.jsonQuote(i8* %53)
  %56 = call i8* @nish_arena_keep(i64 %54, i8* %55)
  %57 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.43 to i8*), i8* %56)
  %58 = call i8* @nish_str_concat(i8* %57, i8* bitcast ({ i64, [12 x i8] }* @.str.38 to i8*))
  %59 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %60 = getelementptr inbounds %struct.Error, %struct.Error* %59, i32 0, i32 1
  %61 = load i8*, i8** %60, align 8
  %62 = call i64 @nish_arena_mark()
  %63 = call i8* @nish.jsonQuote(i8* %61)
  %64 = call i8* @nish_arena_keep(i64 %62, i8* %63)
  %65 = call i8* @nish_str_concat(i8* %58, i8* %64)
  %66 = call i8* @nish_str_concat(i8* %65, i8* bitcast ({ i64, [2 x i8] }* @.str.34 to i8*))
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 0
  %68 = load i64, i64* %67, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 1
  %70 = load i64, i64* %69, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %71 = icmp eq i64 %68, %70
  br i1 %71, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %50, i64 8)
  br label %push.store.1

push.store.1:
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 2
  %73 = load i8*, i8** %72, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %74 = bitcast i8* %73 to i8**
  %75 = getelementptr inbounds i8*, i8** %74, i64 %68
  store i8* %66, i8** %75, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %76 = add i64 %68, 1
  store i64 %76, i64* %67, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %77 = trunc i64 %76 to i32
  br label %if.end.1

if.end.1:
  %78 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %79 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 0
  %81 = load i64, i64* %80, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 1
  %83 = load i64, i64* %82, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %84 = icmp eq i64 %81, %83
  br i1 %84, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %78, i64 8)
  br label %push.store.2

push.store.2:
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 2
  %86 = load i8*, i8** %85, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %87 = bitcast i8* %86 to %struct.Error**
  %88 = getelementptr inbounds %struct.Error*, %struct.Error** %87, i64 %81
  store %struct.Error* %79, %struct.Error** %88, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %89 = add i64 %81, 1
  store i64 %89, i64* %80, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %90 = trunc i64 %89 to i32
  %91 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %92 = getelementptr inbounds %struct.Error, %struct.Error* %91, i32 0, i32 2
  %93 = load %struct.Error*, %struct.Error** %92, align 8
  store %struct.Error* %93, %struct.Error** %link.addr, align 8
  br label %while.cond

while.end:
  %94 = load %struct.Error*, %struct.Error** %head.addr, align 8
  %95 = getelementptr inbounds %struct.Error, %struct.Error* %94, i32 0, i32 0
  %96 = load i8*, i8** %95, align 8
  %97 = icmp eq i8* %96, bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*)
  %98 = bitcast %struct.Error* %94 to %struct.Failure$str*
  %99 = select i1 %97, %struct.Failure$str* %98, %struct.Failure$str* null
  store %struct.Failure$str* %99, %struct.Failure$str** %own.addr, align 8
  %100 = load %struct.Failure$str*, %struct.Failure$str** %own.addr, align 8
  %101 = icmp eq %struct.Failure$str* %100, null
  br i1 %101, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %102 = load %struct.Failure$str*, %struct.Failure$str** %own.addr, align 8
  %103 = call i64 @nish_arena_mark()
  %104 = call i8* @nish.failureMembers(%struct.Failure$str* %102)
  %105 = call i8* @nish_arena_keep(i64 %103, i8* %104)
  br label %cond.end

cond.end:
  %106 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.15 to i8*), %cond.true ], [ %105, %cond.false ]
  store i8* %106, i8** %members.addr, align 8
  %107 = load i1, i1* %truncated.addr, align 1
  br i1 %107, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %108 = phi i8* [ bitcast ({ i64, [18 x i8] }* @.str.44 to i8*), %cond.true.1 ], [ bitcast ({ i64, [1 x i8] }* @.str.15 to i8*), %cond.false.1 ]
  store i8* %108, i8** %tail.addr, align 8
  %109 = load i8*, i8** %members.addr, align 8
  %110 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.30 to i8*), i8* %109)
  %111 = call i8* @nish_str_concat(i8* %110, i8* bitcast ({ i64, [11 x i8] }* @.str.45 to i8*))
  %112 = load %struct.nish_array*, %struct.nish_array** %causes.addr, align 8
  %113 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %112, i64 0, i32 0
  %114 = load i64, i64* %113, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %115 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.31 to i8*) to i64*
  %116 = load i64, i64* %115, align 8
  %117 = sub i64 %114, 1
  %118 = mul i64 %116, %117
  %119 = icmp eq i64 %114, 0
  %120 = select i1 %119, i64 0, i64 %118
  store i64 %120, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %121 = load i64, i64* %join.at, align 8
  %122 = icmp ult i64 %121, %114
  br i1 %122, label %join.sum.body, label %join.copy

join.sum.body:
  %123 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %112, i64 0, i32 2
  %124 = load i8*, i8** %123, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %125 = bitcast i8* %124 to i8**
  %126 = getelementptr inbounds i8*, i8** %125, i64 %121
  %127 = load i8*, i8** %126, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %128 = load i64, i64* %join.total, align 8
  %129 = bitcast i8* %127 to i64*
  %130 = load i64, i64* %129, align 8
  %131 = add i64 %128, %130
  store i64 %131, i64* %join.total, align 8
  %132 = add i64 %121, 1
  store i64 %132, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %133 = load i64, i64* %join.total, align 8
  %134 = icmp ugt i64 %133, 2147483647
  %135 = add i64 %133, 9
  %136 = select i1 %134, i64 4611686018427387904, i64 %135
  %137 = call i8* @nish_alloc_struct(i64 %136)
  %138 = bitcast i8* %137 to i64*
  store i64 %133, i64* %138, align 8
  %139 = getelementptr inbounds i8, i8* %137, i64 8
  store i8* %139, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %140 = load i64, i64* %join.at, align 8
  %141 = icmp ult i64 %140, %114
  br i1 %141, label %join.part, label %join.end

join.part:
  %142 = load i8*, i8** %join.p, align 8
  %143 = icmp eq i64 %140, 0
  %144 = select i1 %143, i64 0, i64 %116
  %145 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.31 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %142, i8* %145, i64 %144, i1 false)
  %146 = getelementptr inbounds i8, i8* %142, i64 %144
  %147 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %112, i64 0, i32 2
  %148 = load i8*, i8** %147, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %149 = bitcast i8* %148 to i8**
  %150 = getelementptr inbounds i8*, i8** %149, i64 %140
  %151 = load i8*, i8** %150, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %152 = bitcast i8* %151 to i64*
  %153 = load i64, i64* %152, align 8
  %154 = getelementptr inbounds i8, i8* %151, i64 8
  %155 = icmp eq i64 %153, 1
  br i1 %155, label %join.byte, label %join.bulk

join.byte:
  %156 = load i8, i8* %154, align 1
  store i8 %156, i8* %146, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %146, i8* %154, i64 %153, i1 false)
  br label %join.next

join.next:
  %157 = getelementptr inbounds i8, i8* %146, i64 %153
  store i8* %157, i8** %join.p, align 8
  %158 = add i64 %140, 1
  store i64 %158, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %159 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %159, align 1
  %160 = call i8* @nish_str_concat(i8* %111, i8* %137)
  %161 = call i8* @nish_str_concat(i8* %160, i8* bitcast ({ i64, [2 x i8] }* @.str.33 to i8*))
  %162 = load i8*, i8** %tail.addr, align 8
  %163 = call i8* @nish_str_concat(i8* %161, i8* %162)
  %164 = call i8* @nish_str_concat(i8* %163, i8* bitcast ({ i64, [2 x i8] }* @.str.34 to i8*))
  ret i8* %164
}

define internal noundef nonnull align 8 i8* @nish.failureCodeText$en$Code(i32 noundef %_code) #1 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$en$Code(i32 noundef %_code) #1 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*)
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!22, !23, !24, !25, !26}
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
!15 = !{!"ptr", !6, i64 0}
!16 = !{!"FailureField", !15, i64 0, !15, i64 8}
!17 = !{!16, !15, i64 0}
!18 = !{!16, !15, i64 8}
!19 = !{}
!20 = !{i64 24}
!21 = !{i64 8}
!22 = !{i32 8, !"cf-protection-branch", i32 1}
!23 = !{i32 8, !"cf-protection-return", i32 1}
!24 = !{i32 8, !"branch-target-enforcement", i32 1}
!25 = !{i32 8, !"sign-return-address", i32 1}
!26 = !{i32 4, !"probe-stack", !"inline-asm"}
