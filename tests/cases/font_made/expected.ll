%struct.Font = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
%struct.Outline = type { i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.Table = type { i32, i32 }
%struct.nish_result.bool.str = type { i1, i1, i8* }
%struct.nish_result.$Font.str = type { i1, %struct.Font*, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"glyph \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"end \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"~\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"kern \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"narrow, short\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"wide, long\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"=\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare void @nish.Font.constructor(%struct.Font* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef i32 @nish.Font.glyphOf(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Font.narrowGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Font.wideGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Font.advance(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.kern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.nish_result.bool.str* @nish.Font.outline(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef i32 @nish.Font.bearing(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.record(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.located(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Font.part(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef zeroext i1 @nish.Font.simple(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef double @nish.Font.step(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Font.composite(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef nonnull align 8 i8* @nish.Font.open(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef align 8 %struct.Table* @nish.Font.table(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.openMap(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Font.openGpos(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef i32 @nish.Font.language(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Font.openLookup(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.openKern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Font.has(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8) #3
declare void @nish.Outline.clear(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #1
declare noundef double @nish.Outline.x(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare noundef double @nish.Outline.y(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Outline.isOn(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare noundef i32 @nish.Outline.end(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare void @nish.Outline.point(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef i32 @nish.Outline.flag(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare void @nish.Outline.place(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef) #1
declare void @nish.Outline.close(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$Font.str* @nish.parseFont(%struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @madeFont(i1 noundef zeroext, i1 noundef zeroext) #0
declare void @nish.Table.constructor(%struct.Table* noundef nonnull noalias align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #1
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

define internal void @show(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture %out, i32 noundef %glyph) #0 {
entry:
  %row.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i8*], align 8
  %read.addr = alloca %struct.nish_result.bool.str*, align 8
  %i.addr = alloca i32, align 4
  %i.addr.1 = alloca i32, align 4
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = call i8* @nish_str_from_i32(i32 %glyph)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.0 to i8*), i8* %0)
  %2 = call i32 @nish.Font.advance(%struct.Font* %font, i32 %glyph)
  %3 = call i8* @nish_str_from_i32(i32 %2)
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = bitcast [2 x i8*]* %arr.data to i8*
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %6, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %8 = bitcast i8* %6 to i8**
  %9 = getelementptr inbounds i8*, i8** %8, i64 0
  store i8* %1, i8** %9, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %10 = getelementptr inbounds i8*, i8** %8, i64 1
  store i8* %3, i8** %10, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %row.addr, align 8
  %11 = call %struct.nish_result.bool.str* @nish.Font.outline(%struct.Font* %font, i32 %glyph, %struct.Outline* %out)
  store %struct.nish_result.bool.str* %11, %struct.nish_result.bool.str** %read.addr, align 8
  %12 = load %struct.nish_result.bool.str*, %struct.nish_result.bool.str** %read.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.bool.str, %struct.nish_result.bool.str* %12, i32 0, i32 0
  %14 = load i1, i1* %13, align 1
  %15 = xor i1 %14, true
  %16 = call i1 @llvm.expect.i1(i1 %15, i1 false)
  br i1 %16, label %if.then, label %if.else

if.then:
  %17 = load %struct.nish_array*, %struct.nish_array** %row.addr, align 8
  %18 = load %struct.nish_result.bool.str*, %struct.nish_result.bool.str** %read.addr, align 8
  %19 = getelementptr inbounds %struct.nish_result.bool.str, %struct.nish_result.bool.str* %18, i32 0, i32 2
  %20 = load i8*, i8** %19, align 8
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %22 = load i64, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  %24 = load i64, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %25 = icmp eq i64 %22, %24
  br i1 %25, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %17, i64 8)
  br label %push.store

push.store:
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %28 = bitcast i8* %27 to i8**
  %29 = getelementptr inbounds i8*, i8** %28, i64 %22
  store i8* %20, i8** %29, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %30 = add i64 %22, 1
  store i64 %30, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %31 = trunc i64 %30 to i32
  br label %if.end

if.else:
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %32 = load i32, i32* %i.addr, align 4
  %33 = getelementptr inbounds %struct.Outline, %struct.Outline* %out, i32 0, i32 1
  %34 = load i32, i32* %33, align 4, !tbaa !18
  %35 = icmp slt i32 %32, %34
  br i1 %35, label %for.body, label %for.end

for.body:
  %36 = load %struct.nish_array*, %struct.nish_array** %row.addr, align 8
  %37 = load i32, i32* %i.addr, align 4
  %38 = call i32 @nish.Outline.end(%struct.Outline* %out, i32 %37)
  %39 = call i8* @nish_str_from_i32(i32 %38)
  %40 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* %39)
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 0
  %42 = load i64, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 1
  %44 = load i64, i64* %43, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %45 = icmp eq i64 %42, %44
  br i1 %45, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %36, i64 8)
  br label %push.store.1

push.store.1:
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 2
  %47 = load i8*, i8** %46, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %48 = bitcast i8* %47 to i8**
  %49 = getelementptr inbounds i8*, i8** %48, i64 %42
  store i8* %40, i8** %49, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %50 = add i64 %42, 1
  store i64 %50, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %51 = trunc i64 %50 to i32
  br label %for.inc

for.inc:
  %52 = load i32, i32* %i.addr, align 4
  %53 = add nsw i32 %52, 1
  store i32 %53, i32* %i.addr, align 4
  br label %for.cond

for.end:
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %54 = load i32, i32* %i.addr.1, align 4
  %55 = getelementptr inbounds %struct.Outline, %struct.Outline* %out, i32 0, i32 0
  %56 = load i32, i32* %55, align 4, !tbaa !19
  %57 = icmp slt i32 %54, %56
  br i1 %57, label %for.body.1, label %for.end.1

for.body.1:
  %58 = load %struct.nish_array*, %struct.nish_array** %row.addr, align 8
  %59 = load i32, i32* %i.addr.1, align 4
  %60 = call double @nish.Outline.x(%struct.Outline* %out, i32 %59)
  %61 = call i8* @nish_str_from_f64(double %60)
  %62 = call i8* @nish_str_concat(i8* %61, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %63 = load i32, i32* %i.addr.1, align 4
  %64 = call double @nish.Outline.y(%struct.Outline* %out, i32 %63)
  %65 = call i8* @nish_str_from_f64(double %64)
  %66 = call i8* @nish_str_concat(i8* %62, i8* %65)
  %67 = load i32, i32* %i.addr.1, align 4
  %68 = call i1 @nish.Outline.isOn(%struct.Outline* %out, i32 %67)
  br i1 %68, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %69 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.3 to i8*), %cond.true ], [ bitcast ({ i64, [2 x i8] }* @.str.4 to i8*), %cond.false ]
  %70 = call i8* @nish_str_concat(i8* %66, i8* %69)
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 0
  %72 = load i64, i64* %71, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 1
  %74 = load i64, i64* %73, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %75 = icmp eq i64 %72, %74
  br i1 %75, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %58, i64 8)
  br label %push.store.2

push.store.2:
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 2
  %77 = load i8*, i8** %76, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %78 = bitcast i8* %77 to i8**
  %79 = getelementptr inbounds i8*, i8** %78, i64 %72
  store i8* %70, i8** %79, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %80 = add i64 %72, 1
  store i64 %80, i64* %71, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %81 = trunc i64 %80 to i32
  br label %for.inc.1

for.inc.1:
  %82 = load i32, i32* %i.addr.1, align 4
  %83 = add nsw i32 %82, 1
  store i32 %83, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  br label %if.end

if.end:
  %84 = load %struct.nish_array*, %struct.nish_array** %row.addr, align 8
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %84, i64 0, i32 0
  %86 = load i64, i64* %85, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %87 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*) to i64*
  %88 = load i64, i64* %87, align 8
  %89 = sub i64 %86, 1
  %90 = mul i64 %88, %89
  %91 = icmp eq i64 %86, 0
  %92 = select i1 %91, i64 0, i64 %90
  store i64 %92, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %93 = load i64, i64* %join.at, align 8
  %94 = icmp ult i64 %93, %86
  br i1 %94, label %join.sum.body, label %join.copy

join.sum.body:
  %95 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %84, i64 0, i32 2
  %96 = load i8*, i8** %95, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %97 = bitcast i8* %96 to i8**
  %98 = getelementptr inbounds i8*, i8** %97, i64 %93
  %99 = load i8*, i8** %98, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %100 = load i64, i64* %join.total, align 8
  %101 = bitcast i8* %99 to i64*
  %102 = load i64, i64* %101, align 8
  %103 = add i64 %100, %102
  store i64 %103, i64* %join.total, align 8
  %104 = add i64 %93, 1
  store i64 %104, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %105 = load i64, i64* %join.total, align 8
  %106 = icmp ugt i64 %105, 2147483647
  %107 = add i64 %105, 9
  %108 = select i1 %106, i64 4611686018427387904, i64 %107
  %109 = call i8* @nish_alloc_struct(i64 %108)
  %110 = bitcast i8* %109 to i64*
  store i64 %105, i64* %110, align 8
  %111 = getelementptr inbounds i8, i8* %109, i64 8
  store i8* %111, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %112 = load i64, i64* %join.at, align 8
  %113 = icmp ult i64 %112, %86
  br i1 %113, label %join.part, label %join.end

join.part:
  %114 = load i8*, i8** %join.p, align 8
  %115 = icmp eq i64 %112, 0
  %116 = select i1 %115, i64 0, i64 %88
  %117 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %114, i8* %117, i64 %116, i1 false)
  %118 = getelementptr inbounds i8, i8* %114, i64 %116
  %119 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %84, i64 0, i32 2
  %120 = load i8*, i8** %119, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %121 = bitcast i8* %120 to i8**
  %122 = getelementptr inbounds i8*, i8** %121, i64 %112
  %123 = load i8*, i8** %122, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %124 = bitcast i8* %123 to i64*
  %125 = load i64, i64* %124, align 8
  %126 = getelementptr inbounds i8, i8* %123, i64 8
  %127 = icmp eq i64 %125, 1
  br i1 %127, label %join.byte, label %join.bulk

join.byte:
  %128 = load i8, i8* %126, align 1
  store i8 %128, i8* %118, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %118, i8* %126, i64 %125, i1 false)
  br label %join.next

join.next:
  %129 = getelementptr inbounds i8, i8* %118, i64 %125
  store i8* %129, i8** %join.p, align 8
  %130 = add i64 %112, 1
  store i64 %130, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %131 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %131, align 1
  call void @nish_print(i8* %109)
  ret void
}

define internal void @read$(i8* noundef nonnull noalias readonly align 8 nocapture %title, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %bytes) #0 {
entry:
  %parsed.addr = alloca %struct.nish_result.$Font.str*, align 8
  %font.addr = alloca %struct.Font*, align 8
  %codes.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [15 x i32], align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %out.addr = alloca %struct.Outline*, align 8
  %g.addr = alloca i32, align 4
  %refused.addr = alloca i1, align 1
  %0 = call %struct.nish_result.$Font.str* @nish.parseFont(%struct.nish_array* %bytes)
  store %struct.nish_result.$Font.str* %0, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %1 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %2 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %1, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  %4 = xor i1 %3, true
  %5 = call i1 @llvm.expect.i1(i1 %4, i1 false)
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.6 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %11, i32 0, i32 1
  %13 = load %struct.Font*, %struct.Font** %12, align 8
  store %struct.Font* %13, %struct.Font** %font.addr, align 8
  %14 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.6 to i8*))
  %15 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %16 = getelementptr inbounds %struct.Font, %struct.Font* %15, i32 0, i32 3
  %17 = load i32, i32* %16, align 4, !tbaa !22
  %18 = call i8* @nish_str_from_i32(i32 %17)
  %19 = call i8* @nish_str_concat(i8* %14, i8* %18)
  %20 = call i8* @nish_str_concat(i8* %19, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %21 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %22 = getelementptr inbounds %struct.Font, %struct.Font* %21, i32 0, i32 4
  %23 = load i32, i32* %22, align 4, !tbaa !23
  %24 = call i8* @nish_str_from_i32(i32 %23)
  %25 = call i8* @nish_str_concat(i8* %20, i8* %24)
  %26 = call i8* @nish_str_concat(i8* %25, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %27 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %28 = getelementptr inbounds %struct.Font, %struct.Font* %27, i32 0, i32 5
  %29 = load i32, i32* %28, align 4, !tbaa !24
  %30 = call i8* @nish_str_from_i32(i32 %29)
  %31 = call i8* @nish_str_concat(i8* %26, i8* %30)
  %32 = call i8* @nish_str_concat(i8* %31, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %33 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %34 = getelementptr inbounds %struct.Font, %struct.Font* %33, i32 0, i32 6
  %35 = load i32, i32* %34, align 4, !tbaa !25
  %36 = call i8* @nish_str_from_i32(i32 %35)
  %37 = call i8* @nish_str_concat(i8* %32, i8* %36)
  %38 = call i8* @nish_str_concat(i8* %37, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %39 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %40 = getelementptr inbounds %struct.Font, %struct.Font* %39, i32 0, i32 7
  %41 = load i32, i32* %40, align 4, !tbaa !26
  %42 = call i8* @nish_str_from_i32(i32 %41)
  %43 = call i8* @nish_str_concat(i8* %38, i8* %42)
  call void @nish_print(i8* %43)
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 15, i64* %44, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 15, i64* %45, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %46 = bitcast [15 x i32]* %arr.data to i8*
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %46, i8** %47, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %48 = bitcast i8* %46 to i32*
  %49 = getelementptr inbounds i32, i32* %48, i64 0
  store i32 -1, i32* %49, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %50 = getelementptr inbounds i32, i32* %48, i64 1
  store i32 0, i32* %50, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %51 = getelementptr inbounds i32, i32* %48, i64 2
  store i32 64, i32* %51, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %52 = getelementptr inbounds i32, i32* %48, i64 3
  store i32 65, i32* %52, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %53 = getelementptr inbounds i32, i32* %48, i64 4
  store i32 66, i32* %53, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %54 = getelementptr inbounds i32, i32* %48, i64 5
  store i32 67, i32* %54, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %55 = getelementptr inbounds i32, i32* %48, i64 6
  store i32 68, i32* %55, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %56 = getelementptr inbounds i32, i32* %48, i64 7
  store i32 69, i32* %56, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %57 = getelementptr inbounds i32, i32* %48, i64 8
  store i32 70, i32* %57, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %58 = getelementptr inbounds i32, i32* %48, i64 9
  store i32 65535, i32* %58, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %59 = getelementptr inbounds i32, i32* %48, i64 10
  store i32 65536, i32* %59, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %60 = getelementptr inbounds i32, i32* %48, i64 11
  store i32 128512, i32* %60, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %61 = getelementptr inbounds i32, i32* %48, i64 12
  store i32 128513, i32* %61, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %62 = getelementptr inbounds i32, i32* %48, i64 13
  store i32 128514, i32* %62, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %63 = getelementptr inbounds i32, i32* %48, i64 14
  store i32 1114112, i32* %63, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %codes.addr, align 8
  %64 = load %struct.nish_array*, %struct.nish_array** %codes.addr, align 8
  %65 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %66 = call %struct.nish_array* @nish.map$i32$str$fn.11.read$arrow0(%struct.nish_array* %64, %struct.Font* %65)
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 0
  %68 = load i64, i64* %67, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %69 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*) to i64*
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
  %99 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i64 8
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
  call void @nish_print(i8* %91)
  %114 = call i8* @nish_alloc_struct(i64 48)
  %115 = bitcast i8* %114 to %struct.Outline*
  %116 = getelementptr inbounds %struct.Outline, %struct.Outline* %115, i32 0, i32 0
  store i32 0, i32* %116, align 4, !tbaa !19
  %117 = getelementptr inbounds %struct.Outline, %struct.Outline* %115, i32 0, i32 1
  store i32 0, i32* %117, align 4, !tbaa !18
  %118 = call i8* @nish_alloc_struct(i64 24)
  %119 = bitcast i8* %118 to %struct.nish_array*
  %120 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %119, i64 0, i32 0
  store i64 0, i64* %120, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %121 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %119, i64 0, i32 1
  store i64 0, i64* %121, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %122 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %119, i64 0, i32 2
  store i8* null, i8** %122, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %123 = getelementptr inbounds %struct.Outline, %struct.Outline* %115, i32 0, i32 2
  store %struct.nish_array* %119, %struct.nish_array** %123, align 8, !tbaa !29
  %124 = call i8* @nish_alloc_struct(i64 24)
  %125 = bitcast i8* %124 to %struct.nish_array*
  %126 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %125, i64 0, i32 0
  store i64 0, i64* %126, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %127 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %125, i64 0, i32 1
  store i64 0, i64* %127, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %128 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %125, i64 0, i32 2
  store i8* null, i8** %128, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %129 = getelementptr inbounds %struct.Outline, %struct.Outline* %115, i32 0, i32 3
  store %struct.nish_array* %125, %struct.nish_array** %129, align 8, !tbaa !30
  %130 = call i8* @nish_alloc_struct(i64 24)
  %131 = bitcast i8* %130 to %struct.nish_array*
  %132 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %131, i64 0, i32 0
  store i64 0, i64* %132, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %133 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %131, i64 0, i32 1
  store i64 0, i64* %133, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %134 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %131, i64 0, i32 2
  store i8* null, i8** %134, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %135 = getelementptr inbounds %struct.Outline, %struct.Outline* %115, i32 0, i32 4
  store %struct.nish_array* %131, %struct.nish_array** %135, align 8, !tbaa !31
  %136 = call i8* @nish_alloc_struct(i64 24)
  %137 = bitcast i8* %136 to %struct.nish_array*
  %138 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %137, i64 0, i32 0
  store i64 0, i64* %138, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %139 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %137, i64 0, i32 1
  store i64 0, i64* %139, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %140 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %137, i64 0, i32 2
  store i8* null, i8** %140, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %141 = getelementptr inbounds %struct.Outline, %struct.Outline* %115, i32 0, i32 5
  store %struct.nish_array* %137, %struct.nish_array** %141, align 8, !tbaa !32
  %142 = getelementptr inbounds %struct.Outline, %struct.Outline* %115, i32 0, i32 6
  store i32 0, i32* %142, align 4, !tbaa !33
  store %struct.Outline* %115, %struct.Outline** %out.addr, align 8
  store i32 -1, i32* %g.addr, align 4
  br label %for.cond

for.cond:
  %143 = load i32, i32* %g.addr, align 4
  %144 = icmp sle i32 %143, 12
  br i1 %144, label %for.body, label %for.end

for.body:
  %145 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %146 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %147 = load i32, i32* %g.addr, align 4
  call void @show(%struct.Font* %145, %struct.Outline* %146, i32 %147)
  br label %for.inc

for.inc:
  %148 = load i32, i32* %g.addr, align 4
  %149 = add nsw i32 %148, 1
  store i32 %149, i32* %g.addr, align 4
  br label %for.cond

for.end:
  %150 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %151 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  call void @show(%struct.Font* %150, %struct.Outline* %151, i32 1)
  %152 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %153 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %154 = call %struct.nish_result.bool.str* @nish.Font.outline(%struct.Font* %152, i32 10, %struct.Outline* %153)
  %155 = getelementptr inbounds %struct.nish_result.bool.str, %struct.nish_result.bool.str* %154, i32 0, i32 0
  %156 = load i1, i1* %155, align 1
  %157 = xor i1 %156, true
  %158 = call i1 @llvm.expect.i1(i1 %157, i1 false)
  store i1 %158, i1* %refused.addr, align 1
  %159 = load i1, i1* %refused.addr, align 1
  %160 = select i1 %159, i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.8 to i8*)
  %161 = call i8* @nish_str_concat(i8* %160, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %162 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %163 = getelementptr inbounds %struct.Outline, %struct.Outline* %162, i32 0, i32 0
  %164 = load i32, i32* %163, align 4, !tbaa !19
  %165 = call i8* @nish_str_from_i32(i32 %164)
  %166 = call i8* @nish_str_concat(i8* %161, i8* %165)
  %167 = call i8* @nish_str_concat(i8* %166, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %168 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %169 = getelementptr inbounds %struct.Outline, %struct.Outline* %168, i32 0, i32 1
  %170 = load i32, i32* %169, align 4, !tbaa !18
  %171 = call i8* @nish_str_from_i32(i32 %170)
  %172 = call i8* @nish_str_concat(i8* %167, i8* %171)
  %173 = call i8* @nish_str_concat(i8* %172, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %174 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %175 = call double @nish.Outline.x(%struct.Outline* %174, i32 0)
  %176 = call i8* @nish_str_from_f64(double %175)
  %177 = call i8* @nish_str_concat(i8* %173, i8* %176)
  %178 = call i8* @nish_str_concat(i8* %177, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %179 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %180 = call double @nish.Outline.y(%struct.Outline* %179, i32 0)
  %181 = call i8* @nish_str_from_f64(double %180)
  %182 = call i8* @nish_str_concat(i8* %178, i8* %181)
  %183 = call i8* @nish_str_concat(i8* %182, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %184 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %185 = call i1 @nish.Outline.isOn(%struct.Outline* %184, i32 0)
  %186 = select i1 %185, i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.8 to i8*)
  %187 = call i8* @nish_str_concat(i8* %183, i8* %186)
  %188 = call i8* @nish_str_concat(i8* %187, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %189 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %190 = call i32 @nish.Outline.end(%struct.Outline* %189, i32 0)
  %191 = call i8* @nish_str_from_i32(i32 %190)
  %192 = call i8* @nish_str_concat(i8* %188, i8* %191)
  call void @nish_print(i8* %192)
  %193 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %194 = call i32 @nish.Font.kern(%struct.Font* %193, i32 1, i32 2)
  %195 = call i8* @nish_str_from_i32(i32 %194)
  %196 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.9 to i8*), i8* %195)
  %197 = call i8* @nish_str_concat(i8* %196, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %198 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %199 = call i32 @nish.Font.kern(%struct.Font* %198, i32 2, i32 1)
  %200 = call i8* @nish_str_from_i32(i32 %199)
  %201 = call i8* @nish_str_concat(i8* %197, i8* %200)
  %202 = call i8* @nish_str_concat(i8* %201, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %203 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %204 = call i32 @nish.Font.kern(%struct.Font* %203, i32 1, i32 1)
  %205 = call i8* @nish_str_from_i32(i32 %204)
  %206 = call i8* @nish_str_concat(i8* %202, i8* %205)
  %207 = call i8* @nish_str_concat(i8* %206, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %208 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %209 = call i32 @nish.Font.kern(%struct.Font* %208, i32 -1, i32 2)
  %210 = call i8* @nish_str_from_i32(i32 %209)
  %211 = call i8* @nish_str_concat(i8* %207, i8* %210)
  %212 = call i8* @nish_str_concat(i8* %211, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %213 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %214 = call i32 @nish.Font.kern(%struct.Font* %213, i32 1, i32 65536)
  %215 = call i8* @nish_str_from_i32(i32 %214)
  %216 = call i8* @nish_str_concat(i8* %212, i8* %215)
  call void @nish_print(i8* %216)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_array* @madeFont(i1 false, i1 false)
  call void @read$(i8* bitcast ({ i64, [14 x i8] }* @.str.10 to i8*), %struct.nish_array* %0)
  %1 = call %struct.nish_array* @madeFont(i1 true, i1 true)
  call void @read$(i8* bitcast ({ i64, [11 x i8] }* @.str.11 to i8*), %struct.nish_array* %1)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define hidden noundef nonnull align 8 i8* @read$arrow0(i32 noundef %code, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font) #0 {
entry:
  %0 = call i8* @nish_str_from_i32(i32 %code)
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*))
  %2 = call i32 @nish.Font.glyphOf(%struct.Font* %font, i32 %code)
  %3 = call i8* @nish_str_from_i32(i32 %2)
  %4 = call i8* @nish_str_concat(i8* %1, i8* %3)
  ret i8* %4
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.map$i32$str$fn.11.read$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %cap.0) #0 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %1, %struct.nish_array** %out.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = trunc i64 %6 to i32
  store i32 %7, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %8 = load i32, i32* %i.addr, align 4
  %9 = load i32, i32* %n.addr, align 4
  %10 = icmp slt i32 %8, %9
  br i1 %10, label %land.rhs, label %land.end

land.rhs:
  %11 = load i32, i32* %i.addr, align 4
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = trunc i64 %13 to i32
  %15 = icmp slt i32 %11, %14
  br label %land.end

land.end:
  %16 = phi i1 [ false, %for.cond ], [ %15, %land.rhs ]
  br i1 %16, label %for.body, label %for.end

for.body:
  %17 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %18 = load i32, i32* %i.addr, align 4
  %19 = sext i32 %18 to i64
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %22 = bitcast i8* %21 to i32*
  %23 = getelementptr inbounds i32, i32* %22, i64 %19
  %24 = load i32, i32* %23, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %25 = call i64 @nish_arena_mark()
  %26 = call i8* @read$arrow0(i32 %24, %struct.Font* %cap.0)
  %27 = call i8* @nish_arena_keep(i64 %25, i8* %26)
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %29 = load i64, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  %31 = load i64, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %32 = icmp eq i64 %29, %31
  br i1 %32, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %17, i64 8)
  br label %push.store

push.store:
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %35 = bitcast i8* %34 to i8**
  %36 = getelementptr inbounds i8*, i8** %35, i64 %29
  store i8* %27, i8** %36, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %37 = add i64 %29, 1
  store i64 %37, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %38 = trunc i64 %37 to i32
  br label %for.inc

for.inc:
  %39 = load i32, i32* %i.addr, align 4
  %40 = add nsw i32 %39, 1
  store i32 %40, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %41 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %41
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!34, !35, !36, !37, !38}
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
!15 = !{!"i32", !6, i64 0}
!16 = !{!"ptr", !6, i64 0}
!17 = !{!"Outline", !15, i64 0, !15, i64 4, !16, i64 8, !16, i64 16, !16, i64 24, !16, i64 32, !15, i64 40}
!18 = !{!17, !15, i64 4}
!19 = !{!17, !15, i64 0}
!20 = !{!"i1", !6, i64 0}
!21 = !{!"Font", !16, i64 0, !16, i64 8, !16, i64 16, !15, i64 24, !15, i64 28, !15, i64 32, !15, i64 36, !15, i64 40, !15, i64 44, !15, i64 48, !15, i64 52, !15, i64 56, !15, i64 60, !15, i64 64, !20, i64 68, !20, i64 69, !20, i64 70}
!22 = !{!21, !15, i64 24}
!23 = !{!21, !15, i64 28}
!24 = !{!21, !15, i64 32}
!25 = !{!21, !15, i64 36}
!26 = !{!21, !15, i64 40}
!27 = !{!"element i32", !6, i64 0}
!28 = !{!27, !27, i64 0}
!29 = !{!17, !16, i64 8}
!30 = !{!17, !16, i64 16}
!31 = !{!17, !16, i64 24}
!32 = !{!17, !16, i64 32}
!33 = !{!17, !15, i64 40}
!34 = !{i32 8, !"cf-protection-branch", i32 1}
!35 = !{i32 8, !"cf-protection-return", i32 1}
!36 = !{i32 8, !"branch-target-enforcement", i32 1}
!37 = !{i32 8, !"sign-return-address", i32 1}
!38 = !{i32 4, !"probe-stack", !"inline-asm"}
