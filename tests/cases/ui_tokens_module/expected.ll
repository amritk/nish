%struct.Shadow = type { double, double, double, double, double, i32, i1 }
%struct.Theme = type { i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, double, double, double, double, double, %struct.nish_array* }
%struct.ThemeToken = type { i8*, i32, i32, double, double, %struct.nish_array*, %struct.nish_array*, %struct.Typography*, i1, i8* }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.TokenError = type { i8*, i8*, %struct.Error*, i8*, i8* }
%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.Typography = type { %struct.nish_array*, double, double, double, double }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_result.$Theme.$TokenError = type { i1, %struct.Theme*, %struct.TokenError* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"@\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"; \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"Color\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"Dimension\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"FontFamily\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"FontWeight\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"Duration\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"Number\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"Shadow\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"Typography\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"|\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c" [\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"] [\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"] \00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"surface \00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"primary \00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"border \00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"danger \00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"radius \00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"spaces \00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"shadowSm \00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"shadowMd \00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"shadowLg \00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"families \00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"sizes \00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"weights \00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"line heights \00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"durations \00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"ui tokens module\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"tests/cases/ui_tokens_module/tokens.json\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"tokens.json is read\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"the module makes the theme of the file\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare i1 @llvm.expect.i1(i1, i1)
declare void @nish.Shadow.constructor(%struct.Shadow* noundef nonnull noalias align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef, double noundef, double noundef, double noundef, i1 noundef zeroext) #2
declare void @nish.Theme.constructor(%struct.Theme* noundef nonnull noalias align 8 dereferenceable(184) nocapture) #2
declare noundef i32 @nish.Theme.spacing(%struct.Theme* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef nonnull align 8 i8* @nish.Theme.put(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull align 8 dereferenceable(72)) #0
declare noundef nonnull align 8 i8* @nish.Theme.take(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Theme.give(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Theme.setColor(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Theme.setPixels(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Theme.setShadow(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef zeroext i1 @nish.Theme.setWeight(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Theme.setLineHeight(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, double noundef) #2
declare noundef zeroext i1 @nish.Theme.setDuration(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, double noundef) #2
declare void @nish.ThemeToken.constructor(%struct.ThemeToken* noundef nonnull noalias align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(72) %struct.ThemeToken* @nish.ThemeToken.deprecate(%struct.ThemeToken* noundef nonnull align 8 dereferenceable(72), i8* noundef nonnull noalias readonly align 8) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$Theme.$TokenError* @nish.themeFromTokens(i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.Suite.constructor(%struct.Suite* noundef nonnull noalias align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #2
declare noundef zeroext i1 @nish.Suite.pass(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare noundef zeroext i1 @nish.Suite.fail(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.Suite.skip(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare noundef zeroext i1 @nish.Suite.ok(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Suite.eqBool(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i1 noundef zeroext, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Suite.eqI32(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Suite.eqI64(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i64 noundef, i64 noundef) #0
declare noundef zeroext i1 @nish.Suite.eqF64(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, double noundef, double noundef) #0
declare noundef zeroext i1 @nish.Suite.nearF64(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, double noundef, double noundef, double noundef) #0
declare noundef zeroext i1 @nish.Suite.eqStr(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8 nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare noundef zeroext i1 @nish.Suite.contains(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare noundef zeroext i1 @nish.Suite.containsAll(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #0
declare noundef zeroext i1 @nish.Suite.eqLines(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #0
declare noundef i32 @nish.Suite.done(%struct.Suite* noundef nonnull readonly align 8 dereferenceable(32) nocapture) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @brandTheme() #0
declare void @nish.TokenError.constructor(%struct.TokenError* noundef nonnull noalias align 8 dereferenceable(40) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.Typography.constructor(%struct.Typography* noundef nonnull noalias align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), double noundef, double noundef, double noundef, double noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #2
declare noundef i32 @nish_read_file(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2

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

define internal noundef nonnull align 8 i8* @layers(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %shadows) #0 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %s.addr = alloca %struct.Shadow*, align 8
  %forof.idx = alloca i64, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %out.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %3 = load i64, i64* %forof.idx, align 8
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %shadows, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = icmp ult i64 %3, %5
  br i1 %6, label %forof.body, label %forof.end

forof.body:
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %shadows, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %9 = bitcast i8* %8 to %struct.Shadow**
  %10 = getelementptr inbounds %struct.Shadow*, %struct.Shadow** %9, i64 %3
  %11 = load %struct.Shadow*, %struct.Shadow** %10, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.Shadow* %11, %struct.Shadow** %s.addr, align 8
  %12 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %13 = load %struct.Shadow*, %struct.Shadow** %s.addr, align 8
  %14 = getelementptr inbounds %struct.Shadow, %struct.Shadow* %13, i32 0, i32 5
  %15 = load i32, i32* %14, align 4, !tbaa !19
  %16 = call i8* @nish_str_from_i32(i32 %15)
  %17 = call i8* @nish_str_concat(i8* %16, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %18 = load %struct.Shadow*, %struct.Shadow** %s.addr, align 8
  %19 = getelementptr inbounds %struct.Shadow, %struct.Shadow* %18, i32 0, i32 0
  %20 = load double, double* %19, align 8, !tbaa !20
  %21 = call i8* @nish_str_from_f64(double %20)
  %22 = call i8* @nish_str_concat(i8* %17, i8* %21)
  %23 = call i8* @nish_str_concat(i8* %22, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %24 = load %struct.Shadow*, %struct.Shadow** %s.addr, align 8
  %25 = getelementptr inbounds %struct.Shadow, %struct.Shadow* %24, i32 0, i32 1
  %26 = load double, double* %25, align 8, !tbaa !21
  %27 = call i8* @nish_str_from_f64(double %26)
  %28 = call i8* @nish_str_concat(i8* %23, i8* %27)
  %29 = call i8* @nish_str_concat(i8* %28, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %30 = load %struct.Shadow*, %struct.Shadow** %s.addr, align 8
  %31 = getelementptr inbounds %struct.Shadow, %struct.Shadow* %30, i32 0, i32 2
  %32 = load double, double* %31, align 8, !tbaa !22
  %33 = call i8* @nish_str_from_f64(double %32)
  %34 = call i8* @nish_str_concat(i8* %29, i8* %33)
  %35 = call i8* @nish_str_concat(i8* %34, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %36 = load %struct.Shadow*, %struct.Shadow** %s.addr, align 8
  %37 = getelementptr inbounds %struct.Shadow, %struct.Shadow* %36, i32 0, i32 3
  %38 = load double, double* %37, align 8, !tbaa !23
  %39 = call i8* @nish_str_from_f64(double %38)
  %40 = call i8* @nish_str_concat(i8* %35, i8* %39)
  %41 = call i8* @nish_str_concat(i8* %40, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %42 = load %struct.Shadow*, %struct.Shadow** %s.addr, align 8
  %43 = getelementptr inbounds %struct.Shadow, %struct.Shadow* %42, i32 0, i32 4
  %44 = load double, double* %43, align 8, !tbaa !24
  %45 = call i8* @nish_str_from_f64(double %44)
  %46 = call i8* @nish_str_concat(i8* %41, i8* %45)
  %47 = call i8* @nish_str_concat(i8* %46, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %48 = load %struct.Shadow*, %struct.Shadow** %s.addr, align 8
  %49 = getelementptr inbounds %struct.Shadow, %struct.Shadow* %48, i32 0, i32 6
  %50 = load i1, i1* %49, align 1, !tbaa !25
  %51 = select i1 %50, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*)
  %52 = call i8* @nish_str_concat(i8* %47, i8* %51)
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  %54 = load i64, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 1
  %56 = load i64, i64* %55, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %57 = icmp eq i64 %54, %56
  br i1 %57, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %12, i64 8)
  br label %push.store

push.store:
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %59 = load i8*, i8** %58, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %60 = bitcast i8* %59 to i8**
  %61 = getelementptr inbounds i8*, i8** %60, i64 %54
  store i8* %52, i8** %61, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %62 = add i64 %54, 1
  store i64 %62, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %63 = trunc i64 %62 to i32
  br label %forof.inc

forof.inc:
  %64 = load i64, i64* %forof.idx, align 8
  %65 = add i64 %64, 1
  store i64 %65, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %66 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 0
  %68 = load i64, i64* %67, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %69 = bitcast i8* bitcast ({ i64, [3 x i8] }* @.str.4 to i8*) to i64*
  %70 = load i64, i64* %69, align 8
  %71 = sub i64 %68, 1
  %72 = mul i64 %70, %71
  %73 = icmp eq i64 %68, 0
  %74 = select i1 %73, i64 0, i64 %72
  store i64 %74, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %75 = load i64, i64* %join.at, align 8
  %76 = icmp ult i64 %75, %68
  br i1 %76, label %join.sum.body, label %join.copy

join.sum.body:
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 2
  %78 = load i8*, i8** %77, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %79 = bitcast i8* %78 to i8**
  %80 = getelementptr inbounds i8*, i8** %79, i64 %75
  %81 = load i8*, i8** %80, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %82 = load i64, i64* %join.total, align 8
  %83 = bitcast i8* %81 to i64*
  %84 = load i64, i64* %83, align 8
  %85 = add i64 %82, %84
  store i64 %85, i64* %join.total, align 8
  %86 = add i64 %75, 1
  store i64 %86, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %87 = load i64, i64* %join.total, align 8
  %88 = icmp ugt i64 %87, 2147483647
  %89 = add i64 %87, 9
  %90 = select i1 %88, i64 4611686018427387904, i64 %89
  %91 = call i8* @nish_alloc_struct(i64 %90)
  %92 = bitcast i8* %91 to i64*
  store i64 %87, i64* %92, align 8
  %93 = getelementptr inbounds i8, i8* %91, i64 8
  store i8* %93, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %94 = load i64, i64* %join.at, align 8
  %95 = icmp ult i64 %94, %68
  br i1 %95, label %join.part, label %join.end

join.part:
  %96 = load i8*, i8** %join.p, align 8
  %97 = icmp eq i64 %94, 0
  %98 = select i1 %97, i64 0, i64 %70
  %99 = getelementptr inbounds i8, i8* bitcast ({ i64, [3 x i8] }* @.str.4 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %96, i8* %99, i64 %98, i1 false)
  %100 = getelementptr inbounds i8, i8* %96, i64 %98
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 2
  %102 = load i8*, i8** %101, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %103 = bitcast i8* %102 to i8**
  %104 = getelementptr inbounds i8*, i8** %103, i64 %94
  %105 = load i8*, i8** %104, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %106 = bitcast i8* %105 to i64*
  %107 = load i64, i64* %106, align 8
  %108 = getelementptr inbounds i8, i8* %105, i64 8
  %109 = icmp eq i64 %107, 1
  br i1 %109, label %join.byte, label %join.bulk

join.byte:
  %110 = load i8, i8* %108, align 1
  store i8 %110, i8* %100, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %100, i8* %108, i64 %107, i1 false)
  br label %join.next

join.next:
  %111 = getelementptr inbounds i8, i8* %100, i64 %107
  store i8* %111, i8** %join.p, align 8
  %112 = add i64 %94, 1
  store i64 %112, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %113 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %113, align 1
  ret i8* %91
}

define internal noundef nonnull align 8 i8* @numbers(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %values) #0 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %value.addr = alloca i32, align 4
  %forof.idx = alloca i64, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %out.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %3 = load i64, i64* %forof.idx, align 8
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %values, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = icmp ult i64 %3, %5
  br i1 %6, label %forof.body, label %forof.end

forof.body:
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %values, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %9 = bitcast i8* %8 to i32*
  %10 = getelementptr inbounds i32, i32* %9, i64 %3
  %11 = load i32, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !27
  store i32 %11, i32* %value.addr, align 4
  %12 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %13 = load i32, i32* %value.addr, align 4
  %14 = call i8* @nish_str_from_i32(i32 %13)
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  %16 = load i64, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 1
  %18 = load i64, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %19 = icmp eq i64 %16, %18
  br i1 %19, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %12, i64 8)
  br label %push.store

push.store:
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %22 = bitcast i8* %21 to i8**
  %23 = getelementptr inbounds i8*, i8** %22, i64 %16
  store i8* %14, i8** %23, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %24 = add i64 %16, 1
  store i64 %24, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %25 = trunc i64 %24 to i32
  br label %forof.inc

forof.inc:
  %26 = load i64, i64* %forof.idx, align 8
  %27 = add i64 %26, 1
  store i64 %27, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %28 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %30 = load i64, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %31 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*) to i64*
  %32 = load i64, i64* %31, align 8
  %33 = sub i64 %30, 1
  %34 = mul i64 %32, %33
  %35 = icmp eq i64 %30, 0
  %36 = select i1 %35, i64 0, i64 %34
  store i64 %36, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %37 = load i64, i64* %join.at, align 8
  %38 = icmp ult i64 %37, %30
  br i1 %38, label %join.sum.body, label %join.copy

join.sum.body:
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %40 = load i8*, i8** %39, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %41 = bitcast i8* %40 to i8**
  %42 = getelementptr inbounds i8*, i8** %41, i64 %37
  %43 = load i8*, i8** %42, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %44 = load i64, i64* %join.total, align 8
  %45 = bitcast i8* %43 to i64*
  %46 = load i64, i64* %45, align 8
  %47 = add i64 %44, %46
  store i64 %47, i64* %join.total, align 8
  %48 = add i64 %37, 1
  store i64 %48, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %49 = load i64, i64* %join.total, align 8
  %50 = icmp ugt i64 %49, 2147483647
  %51 = add i64 %49, 9
  %52 = select i1 %50, i64 4611686018427387904, i64 %51
  %53 = call i8* @nish_alloc_struct(i64 %52)
  %54 = bitcast i8* %53 to i64*
  store i64 %49, i64* %54, align 8
  %55 = getelementptr inbounds i8, i8* %53, i64 8
  store i8* %55, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %56 = load i64, i64* %join.at, align 8
  %57 = icmp ult i64 %56, %30
  br i1 %57, label %join.part, label %join.end

join.part:
  %58 = load i8*, i8** %join.p, align 8
  %59 = icmp eq i64 %56, 0
  %60 = select i1 %59, i64 0, i64 %32
  %61 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %58, i8* %61, i64 %60, i1 false)
  %62 = getelementptr inbounds i8, i8* %58, i64 %60
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %64 = load i8*, i8** %63, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %65 = bitcast i8* %64 to i8**
  %66 = getelementptr inbounds i8*, i8** %65, i64 %56
  %67 = load i8*, i8** %66, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %68 = bitcast i8* %67 to i64*
  %69 = load i64, i64* %68, align 8
  %70 = getelementptr inbounds i8, i8* %67, i64 8
  %71 = icmp eq i64 %69, 1
  br i1 %71, label %join.byte, label %join.bulk

join.byte:
  %72 = load i8, i8* %70, align 1
  store i8 %72, i8* %62, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %62, i8* %70, i64 %69, i1 false)
  br label %join.next

join.next:
  %73 = getelementptr inbounds i8, i8* %62, i64 %69
  store i8* %73, i8** %join.p, align 8
  %74 = add i64 %56, 1
  store i64 %74, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %75 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %75, align 1
  ret i8* %53
}

define internal noundef nonnull align 8 i8* @kindOf(i32 noundef %type) #1 {
entry:
  switch i32 %type, label %sw.default [
    i32 0, label %sw.case
    i32 1, label %sw.case.1
    i32 2, label %sw.case.2
    i32 3, label %sw.case.3
    i32 4, label %sw.case.4
    i32 5, label %sw.case.5
    i32 6, label %sw.case.6
  ]

sw.case:
  ret i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)

sw.case.1:
  ret i8* bitcast ({ i64, [10 x i8] }* @.str.6 to i8*)

sw.case.2:
  ret i8* bitcast ({ i64, [11 x i8] }* @.str.7 to i8*)

sw.case.3:
  ret i8* bitcast ({ i64, [11 x i8] }* @.str.8 to i8*)

sw.case.4:
  ret i8* bitcast ({ i64, [9 x i8] }* @.str.9 to i8*)

sw.case.5:
  ret i8* bitcast ({ i64, [7 x i8] }* @.str.10 to i8*)

sw.case.6:
  ret i8* bitcast ({ i64, [7 x i8] }* @.str.11 to i8*)

sw.default:
  ret i8* bitcast ({ i64, [11 x i8] }* @.str.12 to i8*)
}

define internal noundef nonnull align 8 i8* @tokenLine(%struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture %t) #0 {
entry:
  %style.addr = alloca %struct.Typography*, align 8
  %text.addr = alloca i8*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %join.total.1 = alloca i64, align 8
  %join.at.1 = alloca i64, align 8
  %join.p.1 = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.ThemeToken, %struct.ThemeToken* %t, i32 0, i32 7
  %1 = load %struct.Typography*, %struct.Typography** %0, align 8, !tbaa !30
  store %struct.Typography* %1, %struct.Typography** %style.addr, align 8
  %2 = load %struct.Typography*, %struct.Typography** %style.addr, align 8
  %3 = icmp eq %struct.Typography* %2, null
  br i1 %3, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %4 = load %struct.Typography*, %struct.Typography** %style.addr, align 8
  %5 = getelementptr inbounds %struct.Typography, %struct.Typography* %4, i32 0, i32 0
  %6 = load %struct.nish_array*, %struct.nish_array** %5, align 8, !tbaa !32
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.14 to i8*) to i64*
  %10 = load i64, i64* %9, align 8
  %11 = sub i64 %8, 1
  %12 = mul i64 %10, %11
  %13 = icmp eq i64 %8, 0
  %14 = select i1 %13, i64 0, i64 %12
  store i64 %14, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %15 = load i64, i64* %join.at, align 8
  %16 = icmp ult i64 %15, %8
  br i1 %16, label %join.sum.body, label %join.copy

join.sum.body:
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %19 = bitcast i8* %18 to i8**
  %20 = getelementptr inbounds i8*, i8** %19, i64 %15
  %21 = load i8*, i8** %20, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %22 = load i64, i64* %join.total, align 8
  %23 = bitcast i8* %21 to i64*
  %24 = load i64, i64* %23, align 8
  %25 = add i64 %22, %24
  store i64 %25, i64* %join.total, align 8
  %26 = add i64 %15, 1
  store i64 %26, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %27 = load i64, i64* %join.total, align 8
  %28 = icmp ugt i64 %27, 2147483647
  %29 = add i64 %27, 9
  %30 = select i1 %28, i64 4611686018427387904, i64 %29
  %31 = call i8* @nish_alloc_struct(i64 %30)
  %32 = bitcast i8* %31 to i64*
  store i64 %27, i64* %32, align 8
  %33 = getelementptr inbounds i8, i8* %31, i64 8
  store i8* %33, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %34 = load i64, i64* %join.at, align 8
  %35 = icmp ult i64 %34, %8
  br i1 %35, label %join.part, label %join.end

join.part:
  %36 = load i8*, i8** %join.p, align 8
  %37 = icmp eq i64 %34, 0
  %38 = select i1 %37, i64 0, i64 %10
  %39 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.14 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %36, i8* %39, i64 %38, i1 false)
  %40 = getelementptr inbounds i8, i8* %36, i64 %38
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 2
  %42 = load i8*, i8** %41, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %43 = bitcast i8* %42 to i8**
  %44 = getelementptr inbounds i8*, i8** %43, i64 %34
  %45 = load i8*, i8** %44, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %46 = bitcast i8* %45 to i64*
  %47 = load i64, i64* %46, align 8
  %48 = getelementptr inbounds i8, i8* %45, i64 8
  %49 = icmp eq i64 %47, 1
  br i1 %49, label %join.byte, label %join.bulk

join.byte:
  %50 = load i8, i8* %48, align 1
  store i8 %50, i8* %40, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %40, i8* %48, i64 %47, i1 false)
  br label %join.next

join.next:
  %51 = getelementptr inbounds i8, i8* %40, i64 %47
  store i8* %51, i8** %join.p, align 8
  %52 = add i64 %34, 1
  store i64 %52, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %53 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %53, align 1
  %54 = call i8* @nish_str_concat(i8* %31, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %55 = load %struct.Typography*, %struct.Typography** %style.addr, align 8
  %56 = getelementptr inbounds %struct.Typography, %struct.Typography* %55, i32 0, i32 1
  %57 = load double, double* %56, align 8, !tbaa !33
  %58 = call i8* @nish_str_from_f64(double %57)
  %59 = call i8* @nish_str_concat(i8* %54, i8* %58)
  %60 = call i8* @nish_str_concat(i8* %59, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %61 = load %struct.Typography*, %struct.Typography** %style.addr, align 8
  %62 = getelementptr inbounds %struct.Typography, %struct.Typography* %61, i32 0, i32 2
  %63 = load double, double* %62, align 8, !tbaa !34
  %64 = call i8* @nish_str_from_f64(double %63)
  %65 = call i8* @nish_str_concat(i8* %60, i8* %64)
  %66 = call i8* @nish_str_concat(i8* %65, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %67 = load %struct.Typography*, %struct.Typography** %style.addr, align 8
  %68 = getelementptr inbounds %struct.Typography, %struct.Typography* %67, i32 0, i32 3
  %69 = load double, double* %68, align 8, !tbaa !35
  %70 = call i8* @nish_str_from_f64(double %69)
  %71 = call i8* @nish_str_concat(i8* %66, i8* %70)
  %72 = call i8* @nish_str_concat(i8* %71, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %73 = load %struct.Typography*, %struct.Typography** %style.addr, align 8
  %74 = getelementptr inbounds %struct.Typography, %struct.Typography* %73, i32 0, i32 4
  %75 = load double, double* %74, align 8, !tbaa !36
  %76 = call i8* @nish_str_from_f64(double %75)
  %77 = call i8* @nish_str_concat(i8* %72, i8* %76)
  br label %cond.end

cond.end:
  %78 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.13 to i8*), %cond.true ], [ %77, %join.end ]
  store i8* %78, i8** %text.addr, align 8
  %79 = getelementptr inbounds %struct.ThemeToken, %struct.ThemeToken* %t, i32 0, i32 0
  %80 = load i8*, i8** %79, align 8, !tbaa !37
  %81 = call i8* @nish_str_concat(i8* %80, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %82 = getelementptr inbounds %struct.ThemeToken, %struct.ThemeToken* %t, i32 0, i32 1
  %83 = load i32, i32* %82, align 4, !tbaa !38
  %84 = call i8* @kindOf(i32 %83)
  %85 = call i8* @nish_str_concat(i8* %81, i8* %84)
  %86 = call i8* @nish_str_concat(i8* %85, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %87 = getelementptr inbounds %struct.ThemeToken, %struct.ThemeToken* %t, i32 0, i32 2
  %88 = load i32, i32* %87, align 4, !tbaa !39
  %89 = call i8* @nish_str_from_i32(i32 %88)
  %90 = call i8* @nish_str_concat(i8* %86, i8* %89)
  %91 = call i8* @nish_str_concat(i8* %90, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %92 = getelementptr inbounds %struct.ThemeToken, %struct.ThemeToken* %t, i32 0, i32 3
  %93 = load double, double* %92, align 8, !tbaa !40
  %94 = call i8* @nish_str_from_f64(double %93)
  %95 = call i8* @nish_str_concat(i8* %91, i8* %94)
  %96 = call i8* @nish_str_concat(i8* %95, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %97 = getelementptr inbounds %struct.ThemeToken, %struct.ThemeToken* %t, i32 0, i32 4
  %98 = load double, double* %97, align 8, !tbaa !41
  %99 = call i8* @nish_str_from_f64(double %98)
  %100 = call i8* @nish_str_concat(i8* %96, i8* %99)
  %101 = call i8* @nish_str_concat(i8* %100, i8* bitcast ({ i64, [3 x i8] }* @.str.15 to i8*))
  %102 = getelementptr inbounds %struct.ThemeToken, %struct.ThemeToken* %t, i32 0, i32 5
  %103 = load %struct.nish_array*, %struct.nish_array** %102, align 8, !tbaa !42
  %104 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %103, i64 0, i32 0
  %105 = load i64, i64* %104, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %106 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.14 to i8*) to i64*
  %107 = load i64, i64* %106, align 8
  %108 = sub i64 %105, 1
  %109 = mul i64 %107, %108
  %110 = icmp eq i64 %105, 0
  %111 = select i1 %110, i64 0, i64 %109
  store i64 %111, i64* %join.total.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.sum.1

join.sum.1:
  %112 = load i64, i64* %join.at.1, align 8
  %113 = icmp ult i64 %112, %105
  br i1 %113, label %join.sum.body.1, label %join.copy.1

join.sum.body.1:
  %114 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %103, i64 0, i32 2
  %115 = load i8*, i8** %114, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %116 = bitcast i8* %115 to i8**
  %117 = getelementptr inbounds i8*, i8** %116, i64 %112
  %118 = load i8*, i8** %117, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %119 = load i64, i64* %join.total.1, align 8
  %120 = bitcast i8* %118 to i64*
  %121 = load i64, i64* %120, align 8
  %122 = add i64 %119, %121
  store i64 %122, i64* %join.total.1, align 8
  %123 = add i64 %112, 1
  store i64 %123, i64* %join.at.1, align 8
  br label %join.sum.1

join.copy.1:
  %124 = load i64, i64* %join.total.1, align 8
  %125 = icmp ugt i64 %124, 2147483647
  %126 = add i64 %124, 9
  %127 = select i1 %125, i64 4611686018427387904, i64 %126
  %128 = call i8* @nish_alloc_struct(i64 %127)
  %129 = bitcast i8* %128 to i64*
  store i64 %124, i64* %129, align 8
  %130 = getelementptr inbounds i8, i8* %128, i64 8
  store i8* %130, i8** %join.p.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.copy.body.1:
  %131 = load i64, i64* %join.at.1, align 8
  %132 = icmp ult i64 %131, %105
  br i1 %132, label %join.part.1, label %join.end.1

join.part.1:
  %133 = load i8*, i8** %join.p.1, align 8
  %134 = icmp eq i64 %131, 0
  %135 = select i1 %134, i64 0, i64 %107
  %136 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.14 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %133, i8* %136, i64 %135, i1 false)
  %137 = getelementptr inbounds i8, i8* %133, i64 %135
  %138 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %103, i64 0, i32 2
  %139 = load i8*, i8** %138, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %140 = bitcast i8* %139 to i8**
  %141 = getelementptr inbounds i8*, i8** %140, i64 %131
  %142 = load i8*, i8** %141, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %143 = bitcast i8* %142 to i64*
  %144 = load i64, i64* %143, align 8
  %145 = getelementptr inbounds i8, i8* %142, i64 8
  %146 = icmp eq i64 %144, 1
  br i1 %146, label %join.byte.1, label %join.bulk.1

join.byte.1:
  %147 = load i8, i8* %145, align 1
  store i8 %147, i8* %137, align 1
  br label %join.next.1

join.bulk.1:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %137, i8* %145, i64 %144, i1 false)
  br label %join.next.1

join.next.1:
  %148 = getelementptr inbounds i8, i8* %137, i64 %144
  store i8* %148, i8** %join.p.1, align 8
  %149 = add i64 %131, 1
  store i64 %149, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.end.1:
  %150 = load i8*, i8** %join.p.1, align 8
  store i8 0, i8* %150, align 1
  %151 = call i8* @nish_str_concat(i8* %101, i8* %128)
  %152 = call i8* @nish_str_concat(i8* %151, i8* bitcast ({ i64, [4 x i8] }* @.str.16 to i8*))
  %153 = getelementptr inbounds %struct.ThemeToken, %struct.ThemeToken* %t, i32 0, i32 6
  %154 = load %struct.nish_array*, %struct.nish_array** %153, align 8, !tbaa !43
  %155 = call i64 @nish_arena_mark()
  %156 = call i8* @layers(%struct.nish_array* %154)
  %157 = call i8* @nish_arena_keep(i64 %155, i8* %156)
  %158 = call i8* @nish_str_concat(i8* %152, i8* %157)
  %159 = call i8* @nish_str_concat(i8* %158, i8* bitcast ({ i64, [3 x i8] }* @.str.17 to i8*))
  %160 = load i8*, i8** %text.addr, align 8
  %161 = call i8* @nish_str_concat(i8* %159, i8* %160)
  %162 = call i8* @nish_str_concat(i8* %161, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %163 = getelementptr inbounds %struct.ThemeToken, %struct.ThemeToken* %t, i32 0, i32 8
  %164 = load i1, i1* %163, align 1, !tbaa !44
  %165 = select i1 %164, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*)
  %166 = call i8* @nish_str_concat(i8* %162, i8* %165)
  %167 = call i8* @nish_str_concat(i8* %166, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %168 = getelementptr inbounds %struct.ThemeToken, %struct.ThemeToken* %t, i32 0, i32 9
  %169 = load i8*, i8** %168, align 8, !tbaa !45
  %170 = call i8* @nish_str_concat(i8* %167, i8* %169)
  ret i8* %170
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @linesOf(%struct.Theme* noundef nonnull readonly align 8 dereferenceable(184) nocapture %t) #0 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %token.addr = alloca %struct.ThemeToken*, align 8
  %forof.idx = alloca i64, align 8
  %0 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !47
  %2 = call i8* @nish_str_from_i32(i32 %1)
  %3 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.18 to i8*), i8* %2)
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %5 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 1
  %6 = load i32, i32* %5, align 4, !tbaa !48
  %7 = call i8* @nish_str_from_i32(i32 %6)
  %8 = call i8* @nish_str_concat(i8* %4, i8* %7)
  %9 = call i8* @nish_str_concat(i8* %8, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %10 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 2
  %11 = load i32, i32* %10, align 4, !tbaa !49
  %12 = call i8* @nish_str_from_i32(i32 %11)
  %13 = call i8* @nish_str_concat(i8* %9, i8* %12)
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %15 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 3
  %16 = load i32, i32* %15, align 4, !tbaa !50
  %17 = call i8* @nish_str_from_i32(i32 %16)
  %18 = call i8* @nish_str_concat(i8* %14, i8* %17)
  %19 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 4
  %20 = load i32, i32* %19, align 4, !tbaa !51
  %21 = call i8* @nish_str_from_i32(i32 %20)
  %22 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.19 to i8*), i8* %21)
  %23 = call i8* @nish_str_concat(i8* %22, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %24 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 5
  %25 = load i32, i32* %24, align 4, !tbaa !52
  %26 = call i8* @nish_str_from_i32(i32 %25)
  %27 = call i8* @nish_str_concat(i8* %23, i8* %26)
  %28 = call i8* @nish_str_concat(i8* %27, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %29 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 6
  %30 = load i32, i32* %29, align 4, !tbaa !53
  %31 = call i8* @nish_str_from_i32(i32 %30)
  %32 = call i8* @nish_str_concat(i8* %28, i8* %31)
  %33 = call i8* @nish_str_concat(i8* %32, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %34 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 7
  %35 = load i32, i32* %34, align 4, !tbaa !54
  %36 = call i8* @nish_str_from_i32(i32 %35)
  %37 = call i8* @nish_str_concat(i8* %33, i8* %36)
  %38 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 8
  %39 = load i32, i32* %38, align 4, !tbaa !55
  %40 = call i8* @nish_str_from_i32(i32 %39)
  %41 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.20 to i8*), i8* %40)
  %42 = call i8* @nish_str_concat(i8* %41, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %43 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 9
  %44 = load i32, i32* %43, align 4, !tbaa !56
  %45 = call i8* @nish_str_from_i32(i32 %44)
  %46 = call i8* @nish_str_concat(i8* %42, i8* %45)
  %47 = call i8* @nish_str_concat(i8* %46, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %48 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 10
  %49 = load i32, i32* %48, align 4, !tbaa !57
  %50 = call i8* @nish_str_from_i32(i32 %49)
  %51 = call i8* @nish_str_concat(i8* %47, i8* %50)
  %52 = call i8* @nish_str_concat(i8* %51, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %53 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 11
  %54 = load i32, i32* %53, align 4, !tbaa !58
  %55 = call i8* @nish_str_from_i32(i32 %54)
  %56 = call i8* @nish_str_concat(i8* %52, i8* %55)
  %57 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 12
  %58 = load i32, i32* %57, align 4, !tbaa !59
  %59 = call i8* @nish_str_from_i32(i32 %58)
  %60 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.21 to i8*), i8* %59)
  %61 = call i8* @nish_str_concat(i8* %60, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %62 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 13
  %63 = load i32, i32* %62, align 4, !tbaa !60
  %64 = call i8* @nish_str_from_i32(i32 %63)
  %65 = call i8* @nish_str_concat(i8* %61, i8* %64)
  %66 = call i8* @nish_str_concat(i8* %65, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %67 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 14
  %68 = load i32, i32* %67, align 4, !tbaa !61
  %69 = call i8* @nish_str_from_i32(i32 %68)
  %70 = call i8* @nish_str_concat(i8* %66, i8* %69)
  %71 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 15
  %72 = load i32, i32* %71, align 4, !tbaa !62
  %73 = call i8* @nish_str_from_i32(i32 %72)
  %74 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.22 to i8*), i8* %73)
  %75 = call i8* @nish_str_concat(i8* %74, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %76 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 16
  %77 = load i32, i32* %76, align 4, !tbaa !63
  %78 = call i8* @nish_str_from_i32(i32 %77)
  %79 = call i8* @nish_str_concat(i8* %75, i8* %78)
  %80 = call i8* @nish_str_concat(i8* %79, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %81 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 17
  %82 = load i32, i32* %81, align 4, !tbaa !64
  %83 = call i8* @nish_str_from_i32(i32 %82)
  %84 = call i8* @nish_str_concat(i8* %80, i8* %83)
  %85 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 18
  %86 = load %struct.nish_array*, %struct.nish_array** %85, align 8, !tbaa !65
  %87 = call i64 @nish_arena_mark()
  %88 = call i8* @numbers(%struct.nish_array* %86)
  %89 = call i8* @nish_arena_keep(i64 %87, i8* %88)
  %90 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.23 to i8*), i8* %89)
  %91 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 19
  %92 = load %struct.nish_array*, %struct.nish_array** %91, align 8, !tbaa !66
  %93 = call i64 @nish_arena_mark()
  %94 = call i8* @layers(%struct.nish_array* %92)
  %95 = call i8* @nish_arena_keep(i64 %93, i8* %94)
  %96 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.24 to i8*), i8* %95)
  %97 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 20
  %98 = load %struct.nish_array*, %struct.nish_array** %97, align 8, !tbaa !67
  %99 = call i64 @nish_arena_mark()
  %100 = call i8* @layers(%struct.nish_array* %98)
  %101 = call i8* @nish_arena_keep(i64 %99, i8* %100)
  %102 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.25 to i8*), i8* %101)
  %103 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 21
  %104 = load %struct.nish_array*, %struct.nish_array** %103, align 8, !tbaa !68
  %105 = call i64 @nish_arena_mark()
  %106 = call i8* @layers(%struct.nish_array* %104)
  %107 = call i8* @nish_arena_keep(i64 %105, i8* %106)
  %108 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.26 to i8*), i8* %107)
  %109 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 22
  %110 = load %struct.nish_array*, %struct.nish_array** %109, align 8, !tbaa !69
  %111 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %110, i64 0, i32 0
  %112 = load i64, i64* %111, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %113 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.14 to i8*) to i64*
  %114 = load i64, i64* %113, align 8
  %115 = sub i64 %112, 1
  %116 = mul i64 %114, %115
  %117 = icmp eq i64 %112, 0
  %118 = select i1 %117, i64 0, i64 %116
  store i64 %118, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %119 = load i64, i64* %join.at, align 8
  %120 = icmp ult i64 %119, %112
  br i1 %120, label %join.sum.body, label %join.copy

join.sum.body:
  %121 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %110, i64 0, i32 2
  %122 = load i8*, i8** %121, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %123 = bitcast i8* %122 to i8**
  %124 = getelementptr inbounds i8*, i8** %123, i64 %119
  %125 = load i8*, i8** %124, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %126 = load i64, i64* %join.total, align 8
  %127 = bitcast i8* %125 to i64*
  %128 = load i64, i64* %127, align 8
  %129 = add i64 %126, %128
  store i64 %129, i64* %join.total, align 8
  %130 = add i64 %119, 1
  store i64 %130, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %131 = load i64, i64* %join.total, align 8
  %132 = icmp ugt i64 %131, 2147483647
  %133 = add i64 %131, 9
  %134 = select i1 %132, i64 4611686018427387904, i64 %133
  %135 = call i8* @nish_alloc_struct(i64 %134)
  %136 = bitcast i8* %135 to i64*
  store i64 %131, i64* %136, align 8
  %137 = getelementptr inbounds i8, i8* %135, i64 8
  store i8* %137, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %138 = load i64, i64* %join.at, align 8
  %139 = icmp ult i64 %138, %112
  br i1 %139, label %join.part, label %join.end

join.part:
  %140 = load i8*, i8** %join.p, align 8
  %141 = icmp eq i64 %138, 0
  %142 = select i1 %141, i64 0, i64 %114
  %143 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.14 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %140, i8* %143, i64 %142, i1 false)
  %144 = getelementptr inbounds i8, i8* %140, i64 %142
  %145 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %110, i64 0, i32 2
  %146 = load i8*, i8** %145, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %147 = bitcast i8* %146 to i8**
  %148 = getelementptr inbounds i8*, i8** %147, i64 %138
  %149 = load i8*, i8** %148, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %150 = bitcast i8* %149 to i64*
  %151 = load i64, i64* %150, align 8
  %152 = getelementptr inbounds i8, i8* %149, i64 8
  %153 = icmp eq i64 %151, 1
  br i1 %153, label %join.byte, label %join.bulk

join.byte:
  %154 = load i8, i8* %152, align 1
  store i8 %154, i8* %144, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %144, i8* %152, i64 %151, i1 false)
  br label %join.next

join.next:
  %155 = getelementptr inbounds i8, i8* %144, i64 %151
  store i8* %155, i8** %join.p, align 8
  %156 = add i64 %138, 1
  store i64 %156, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %157 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %157, align 1
  %158 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.27 to i8*), i8* %135)
  %159 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 23
  %160 = load i32, i32* %159, align 4, !tbaa !70
  %161 = call i8* @nish_str_from_i32(i32 %160)
  %162 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.28 to i8*), i8* %161)
  %163 = call i8* @nish_str_concat(i8* %162, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %164 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 24
  %165 = load i32, i32* %164, align 4, !tbaa !71
  %166 = call i8* @nish_str_from_i32(i32 %165)
  %167 = call i8* @nish_str_concat(i8* %163, i8* %166)
  %168 = call i8* @nish_str_concat(i8* %167, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %169 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 25
  %170 = load i32, i32* %169, align 4, !tbaa !72
  %171 = call i8* @nish_str_from_i32(i32 %170)
  %172 = call i8* @nish_str_concat(i8* %168, i8* %171)
  %173 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 26
  %174 = load i32, i32* %173, align 4, !tbaa !73
  %175 = call i8* @nish_str_from_i32(i32 %174)
  %176 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.29 to i8*), i8* %175)
  %177 = call i8* @nish_str_concat(i8* %176, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %178 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 27
  %179 = load i32, i32* %178, align 4, !tbaa !74
  %180 = call i8* @nish_str_from_i32(i32 %179)
  %181 = call i8* @nish_str_concat(i8* %177, i8* %180)
  %182 = call i8* @nish_str_concat(i8* %181, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %183 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 28
  %184 = load i32, i32* %183, align 4, !tbaa !75
  %185 = call i8* @nish_str_from_i32(i32 %184)
  %186 = call i8* @nish_str_concat(i8* %182, i8* %185)
  %187 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 29
  %188 = load double, double* %187, align 8, !tbaa !76
  %189 = call i8* @nish_str_from_f64(double %188)
  %190 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.30 to i8*), i8* %189)
  %191 = call i8* @nish_str_concat(i8* %190, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %192 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 30
  %193 = load double, double* %192, align 8, !tbaa !77
  %194 = call i8* @nish_str_from_f64(double %193)
  %195 = call i8* @nish_str_concat(i8* %191, i8* %194)
  %196 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 31
  %197 = load double, double* %196, align 8, !tbaa !78
  %198 = call i8* @nish_str_from_f64(double %197)
  %199 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.31 to i8*), i8* %198)
  %200 = call i8* @nish_str_concat(i8* %199, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %201 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 32
  %202 = load double, double* %201, align 8, !tbaa !79
  %203 = call i8* @nish_str_from_f64(double %202)
  %204 = call i8* @nish_str_concat(i8* %200, i8* %203)
  %205 = call i8* @nish_str_concat(i8* %204, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %206 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 33
  %207 = load double, double* %206, align 8, !tbaa !80
  %208 = call i8* @nish_str_from_f64(double %207)
  %209 = call i8* @nish_str_concat(i8* %205, i8* %208)
  %210 = call i8* @nish_alloc_struct(i64 24)
  %211 = bitcast i8* %210 to %struct.nish_array*
  %212 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %211, i64 0, i32 0
  store i64 14, i64* %212, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %213 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %211, i64 0, i32 1
  store i64 14, i64* %213, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %214 = call i8* @nish_alloc_struct(i64 112)
  %215 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %211, i64 0, i32 2
  store i8* %214, i8** %215, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %216 = bitcast i8* %214 to i8**
  %217 = getelementptr inbounds i8*, i8** %216, i64 0
  store i8* %18, i8** %217, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %218 = getelementptr inbounds i8*, i8** %216, i64 1
  store i8* %37, i8** %218, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %219 = getelementptr inbounds i8*, i8** %216, i64 2
  store i8* %56, i8** %219, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %220 = getelementptr inbounds i8*, i8** %216, i64 3
  store i8* %70, i8** %220, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %221 = getelementptr inbounds i8*, i8** %216, i64 4
  store i8* %84, i8** %221, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %222 = getelementptr inbounds i8*, i8** %216, i64 5
  store i8* %90, i8** %222, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %223 = getelementptr inbounds i8*, i8** %216, i64 6
  store i8* %96, i8** %223, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %224 = getelementptr inbounds i8*, i8** %216, i64 7
  store i8* %102, i8** %224, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %225 = getelementptr inbounds i8*, i8** %216, i64 8
  store i8* %108, i8** %225, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %226 = getelementptr inbounds i8*, i8** %216, i64 9
  store i8* %158, i8** %226, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %227 = getelementptr inbounds i8*, i8** %216, i64 10
  store i8* %172, i8** %227, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %228 = getelementptr inbounds i8*, i8** %216, i64 11
  store i8* %186, i8** %228, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %229 = getelementptr inbounds i8*, i8** %216, i64 12
  store i8* %195, i8** %229, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %230 = getelementptr inbounds i8*, i8** %216, i64 13
  store i8* %209, i8** %230, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %211, %struct.nish_array** %out.addr, align 8
  %231 = getelementptr inbounds %struct.Theme, %struct.Theme* %t, i32 0, i32 34
  %232 = load %struct.nish_array*, %struct.nish_array** %231, align 8, !tbaa !81
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %233 = load i64, i64* %forof.idx, align 8
  %234 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %232, i64 0, i32 0
  %235 = load i64, i64* %234, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %236 = icmp ult i64 %233, %235
  br i1 %236, label %forof.body, label %forof.end

forof.body:
  %237 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %232, i64 0, i32 2
  %238 = load i8*, i8** %237, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %239 = bitcast i8* %238 to %struct.ThemeToken**
  %240 = getelementptr inbounds %struct.ThemeToken*, %struct.ThemeToken** %239, i64 %233
  %241 = load %struct.ThemeToken*, %struct.ThemeToken** %240, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.ThemeToken* %241, %struct.ThemeToken** %token.addr, align 8
  %242 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %243 = load %struct.ThemeToken*, %struct.ThemeToken** %token.addr, align 8
  %244 = call i64 @nish_arena_mark()
  %245 = call i8* @tokenLine(%struct.ThemeToken* %243)
  %246 = call i8* @nish_arena_keep(i64 %244, i8* %245)
  %247 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %242, i64 0, i32 0
  %248 = load i64, i64* %247, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %249 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %242, i64 0, i32 1
  %250 = load i64, i64* %249, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %251 = icmp eq i64 %248, %250
  br i1 %251, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %242, i64 8)
  br label %push.store

push.store:
  %252 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %242, i64 0, i32 2
  %253 = load i8*, i8** %252, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %254 = bitcast i8* %253 to i8**
  %255 = getelementptr inbounds i8*, i8** %254, i64 %248
  store i8* %246, i8** %255, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %256 = add i64 %248, 1
  store i64 %256, i64* %247, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %257 = trunc i64 %256 to i32
  br label %forof.inc

forof.inc:
  %258 = load i64, i64* %forof.idx, align 8
  %259 = add i64 %258, 1
  store i64 %259, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %260 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %260
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %Suite.obj = alloca %struct.Suite, align 8
  %text.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %read.addr = alloca %struct.nish_result.$Theme.$TokenError*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [17 x i8] }* @.str.32 to i8*))
  store %struct.Suite* %Suite.obj, %struct.Suite** %t.addr, align 8
  %0 = call i32 @nish_read_file(i8* bitcast ({ i64, [41 x i8] }* @.str.33 to i8*), i8** %read.out)
  %1 = load i8*, i8** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.str.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  store i8* %1, i8** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  store %struct.nish_result.str.i32* %3, %struct.nish_result.str.i32** %text.addr, align 8
  %8 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %text.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = xor i1 %10, true
  %12 = call i1 @llvm.expect.i1(i1 %11, i1 false)
  br i1 %12, label %if.then, label %if.end

if.then:
  %13 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %14 = call i1 @nish.Suite.ok(%struct.Suite* %13, i8* bitcast ({ i64, [20 x i8] }* @.str.34 to i8*), i1 false)
  %15 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %16 = call i32 @nish.Suite.done(%struct.Suite* %15)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %16

if.end:
  %17 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %text.addr, align 8
  %18 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %17, i32 0, i32 1
  %19 = load i8*, i8** %18, align 8
  %20 = call %struct.nish_result.$Theme.$TokenError* @nish.themeFromTokens(i8* %19)
  store %struct.nish_result.$Theme.$TokenError* %20, %struct.nish_result.$Theme.$TokenError** %read.addr, align 8
  %21 = load %struct.nish_result.$Theme.$TokenError*, %struct.nish_result.$Theme.$TokenError** %read.addr, align 8
  %22 = getelementptr inbounds %struct.nish_result.$Theme.$TokenError, %struct.nish_result.$Theme.$TokenError* %21, i32 0, i32 0
  %23 = load i1, i1* %22, align 1
  %24 = xor i1 %23, true
  %25 = call i1 @llvm.expect.i1(i1 %24, i1 false)
  br i1 %25, label %if.then.1, label %if.end.1

if.then.1:
  %26 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %27 = load %struct.nish_result.$Theme.$TokenError*, %struct.nish_result.$Theme.$TokenError** %read.addr, align 8
  %28 = getelementptr inbounds %struct.nish_result.$Theme.$TokenError, %struct.nish_result.$Theme.$TokenError* %27, i32 0, i32 2
  %29 = load %struct.TokenError*, %struct.TokenError** %28, align 8
  %30 = getelementptr inbounds %struct.TokenError, %struct.TokenError* %29, i32 0, i32 1
  %31 = load i8*, i8** %30, align 8
  %32 = call i1 @nish.Suite.ok(%struct.Suite* %26, i8* %31, i1 false)
  %33 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %34 = call i32 @nish.Suite.done(%struct.Suite* %33)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %34

if.end.1:
  %35 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %36 = call %struct.Theme* @brandTheme()
  %37 = call %struct.nish_array* @linesOf(%struct.Theme* %36)
  %38 = load %struct.nish_result.$Theme.$TokenError*, %struct.nish_result.$Theme.$TokenError** %read.addr, align 8
  %39 = getelementptr inbounds %struct.nish_result.$Theme.$TokenError, %struct.nish_result.$Theme.$TokenError* %38, i32 0, i32 1
  %40 = load %struct.Theme*, %struct.Theme** %39, align 8
  %41 = call %struct.nish_array* @linesOf(%struct.Theme* %40)
  %42 = call i1 @nish.Suite.eqLines(%struct.Suite* %35, i8* bitcast ({ i64, [39 x i8] }* @.str.35 to i8*), %struct.nish_array* %37, %struct.nish_array* %41)
  %43 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %44 = call i32 @nish.Suite.done(%struct.Suite* %43)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %44
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!82, !83, !84, !85, !86}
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
!15 = !{!"double", !6, i64 0}
!16 = !{!"i32", !6, i64 0}
!17 = !{!"i1", !6, i64 0}
!18 = !{!"Shadow", !15, i64 0, !15, i64 8, !15, i64 16, !15, i64 24, !15, i64 32, !16, i64 40, !17, i64 44}
!19 = !{!18, !16, i64 40}
!20 = !{!18, !15, i64 0}
!21 = !{!18, !15, i64 8}
!22 = !{!18, !15, i64 16}
!23 = !{!18, !15, i64 24}
!24 = !{!18, !15, i64 32}
!25 = !{!18, !17, i64 44}
!26 = !{!"element i32", !6, i64 0}
!27 = !{!26, !26, i64 0}
!28 = !{!"ptr", !6, i64 0}
!29 = !{!"ThemeToken", !28, i64 0, !16, i64 8, !16, i64 12, !15, i64 16, !15, i64 24, !28, i64 32, !28, i64 40, !28, i64 48, !17, i64 56, !28, i64 64}
!30 = !{!29, !28, i64 48}
!31 = !{!"Typography", !28, i64 0, !15, i64 8, !15, i64 16, !15, i64 24, !15, i64 32}
!32 = !{!31, !28, i64 0}
!33 = !{!31, !15, i64 8}
!34 = !{!31, !15, i64 16}
!35 = !{!31, !15, i64 24}
!36 = !{!31, !15, i64 32}
!37 = !{!29, !28, i64 0}
!38 = !{!29, !16, i64 8}
!39 = !{!29, !16, i64 12}
!40 = !{!29, !15, i64 16}
!41 = !{!29, !15, i64 24}
!42 = !{!29, !28, i64 32}
!43 = !{!29, !28, i64 40}
!44 = !{!29, !17, i64 56}
!45 = !{!29, !28, i64 64}
!46 = !{!"Theme", !16, i64 0, !16, i64 4, !16, i64 8, !16, i64 12, !16, i64 16, !16, i64 20, !16, i64 24, !16, i64 28, !16, i64 32, !16, i64 36, !16, i64 40, !16, i64 44, !16, i64 48, !16, i64 52, !16, i64 56, !16, i64 60, !16, i64 64, !16, i64 68, !28, i64 72, !28, i64 80, !28, i64 88, !28, i64 96, !28, i64 104, !16, i64 112, !16, i64 116, !16, i64 120, !16, i64 124, !16, i64 128, !16, i64 132, !15, i64 136, !15, i64 144, !15, i64 152, !15, i64 160, !15, i64 168, !28, i64 176}
!47 = !{!46, !16, i64 0}
!48 = !{!46, !16, i64 4}
!49 = !{!46, !16, i64 8}
!50 = !{!46, !16, i64 12}
!51 = !{!46, !16, i64 16}
!52 = !{!46, !16, i64 20}
!53 = !{!46, !16, i64 24}
!54 = !{!46, !16, i64 28}
!55 = !{!46, !16, i64 32}
!56 = !{!46, !16, i64 36}
!57 = !{!46, !16, i64 40}
!58 = !{!46, !16, i64 44}
!59 = !{!46, !16, i64 48}
!60 = !{!46, !16, i64 52}
!61 = !{!46, !16, i64 56}
!62 = !{!46, !16, i64 60}
!63 = !{!46, !16, i64 64}
!64 = !{!46, !16, i64 68}
!65 = !{!46, !28, i64 72}
!66 = !{!46, !28, i64 80}
!67 = !{!46, !28, i64 88}
!68 = !{!46, !28, i64 96}
!69 = !{!46, !28, i64 104}
!70 = !{!46, !16, i64 112}
!71 = !{!46, !16, i64 116}
!72 = !{!46, !16, i64 120}
!73 = !{!46, !16, i64 124}
!74 = !{!46, !16, i64 128}
!75 = !{!46, !16, i64 132}
!76 = !{!46, !15, i64 136}
!77 = !{!46, !15, i64 144}
!78 = !{!46, !15, i64 152}
!79 = !{!46, !15, i64 160}
!80 = !{!46, !15, i64 168}
!81 = !{!46, !28, i64 176}
!82 = !{i32 8, !"cf-protection-branch", i32 1}
!83 = !{i32 8, !"cf-protection-return", i32 1}
!84 = !{i32 8, !"branch-target-enforcement", i32 1}
!85 = !{i32 8, !"sign-return-address", i32 1}
!86 = !{i32 4, !"probe-stack", !"inline-asm"}
