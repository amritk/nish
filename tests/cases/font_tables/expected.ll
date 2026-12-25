%struct.Font = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
%struct.Outline = type { i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.Bytes = type { %struct.nish_array* }
%struct.Tables = type { %struct.nish_array* }
%struct.Part = type { i8*, %struct.nish_array* }
%struct.Table = type { i32, i32 }
%struct.nish_result.bool.str = type { i1, i1, i8* }
%struct.nish_result.$Font.str = type { i1, %struct.Font*, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_const_0_CODES.data = private unnamed_addr constant [4 x i32] [i32 1, i32 2, i32 4, i32 9], align 16
@nish_const_0_CODES = internal constant %struct.nish_array { i64 4, i64 4, i8* bitcast ([4 x i32]* @nish_const_0_CODES.data to i8*) }, align 8
@nish_const_0_PAIRED.data = private unnamed_addr constant [6 x i32] [i32 3, i32 4, i32 5, i32 6, i32 7, i32 9], align 16
@nish_const_0_PAIRED = internal constant %struct.nish_array { i64 6, i64 6, i8* bitcast ([6 x i32]* @nish_const_0_PAIRED.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"head\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"hhea\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"maxp\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"hmtx\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"cmap\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"loca\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"glyf\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"kern\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"latn\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"/\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"GPOS\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"past the last segment\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"past the last group\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"the first of two wide maps\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"the first of two narrow maps\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a narrow map after a wide one\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a wide map after a narrow one\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a glyph past 65535\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"a listed glyph that is missing\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"glyphs the font has not got\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"glyphs of a wide map it has not got\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"coverage of ranges\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"coverage of format 3\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a glyph that is not covered\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"classes by glyph\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"classes by range\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"classes of format 3\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a class there is no row or column for\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"more covered than there are sets\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"past the last pair\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"values in front of the advance\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"values with no advance\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"values for the second glyph\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"classes with values for the second glyph\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a set for each glyph of a range\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"the first subtable that has the pair\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a script that is not read\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"cyrl\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"the script for the others\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"DFLT\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"Latin before the others\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"Latin after the others\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"a kern table that is too short\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"two kern tables\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"kern beside GPOS\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"the glyph after the last\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"no bearing\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a point of a composite in a composite\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"=\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" from \00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare i1 @llvm.expect.i1(i1, i1)
declare void @nish.Font.constructor(%struct.Font* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef i32 @nish.Font.glyphOf(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.narrowGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.wideGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.advance(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #4
declare noundef i32 @nish.Font.kern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.nish_result.bool.str* @nish.Font.outline(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef i32 @nish.Font.bearing(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #4
declare noundef i32 @nish.Font.record(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #4
declare noundef i32 @nish.Font.located(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #4
declare noundef zeroext i1 @nish.Font.part(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef zeroext i1 @nish.Font.simple(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef double @nish.Font.step(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef) #4
declare noundef zeroext i1 @nish.Font.composite(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef nonnull align 8 i8* @nish.Font.open(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare noundef align 8 %struct.Table* @nish.Font.table(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #2
declare noundef zeroext i1 @nish.Font.openMap(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare noundef zeroext i1 @nish.Font.openGpos(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare noundef i32 @nish.Font.language(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #4
declare noundef zeroext i1 @nish.Font.openLookup(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Font.openKern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare noundef i32 @nish.Font.entry(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8) #4
declare void @nish.Outline.clear(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #2
declare noundef double @nish.Outline.x(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #4
declare noundef double @nish.Outline.y(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #4
declare noundef zeroext i1 @nish.Outline.isOn(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #4
declare noundef i32 @nish.Outline.end(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #4
declare void @nish.Outline.point(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef i32 @nish.Outline.flag(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #4
declare void @nish.Outline.place(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef) #2
declare void @nish.Outline.close(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$Font.str* @nish.parseFont(%struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @Bytes.u8(%struct.Bytes* noundef nonnull align 8 dereferenceable(8), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @Bytes.u16(%struct.Bytes* noundef nonnull align 8 dereferenceable(8), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @Bytes.u16s(%struct.Bytes* noundef nonnull align 8 dereferenceable(8), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @Bytes.u8s(%struct.Bytes* noundef nonnull align 8 dereferenceable(8), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @Bytes.u32(%struct.Bytes* noundef nonnull align 8 dereferenceable(8), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @Bytes.tag(%struct.Bytes* noundef nonnull align 8 dereferenceable(8), i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @Bytes.add(%struct.Bytes* noundef nonnull align 8 dereferenceable(8), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #0
declare noundef i32 @Bytes.size(%struct.Bytes* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #4
declare noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @compositeGlyph() #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @madeGlyphs() #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @madeHead(i1 noundef zeroext) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @madeHhea(i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Tables* @Tables.add(%struct.Tables* noundef nonnull align 8 dereferenceable(8), i8* noundef nonnull noalias readonly align 8, %struct.Bytes* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @Tables.file(%struct.Tables* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @Part.constructor(%struct.Part* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #2
declare void @nish.Table.constructor(%struct.Table* noundef nonnull noalias align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #2
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare void @nish_panic_index(i64 noundef, i64 noundef) #6
declare extern_weak void @nish_panic_overflow(i32 noundef) #6
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #1
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #1

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #7 {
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

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @words(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %vs) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 8)
  %1 = bitcast i8* %0 to %struct.Bytes*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %7 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %1, i32 0, i32 0
  store %struct.nish_array* %3, %struct.nish_array** %7, align 8, !tbaa !15
  %8 = call %struct.Bytes* @Bytes.u16s(%struct.Bytes* %1, %struct.nish_array* %vs)
  ret %struct.Bytes* %8
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @segment(i32 noundef %delta) #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [14 x i32], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 14, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 14, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [14 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 4, i32* %5, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 24, i32* %6, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 0, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %8 = getelementptr inbounds i32, i32* %4, i64 3
  store i32 2, i32* %8, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %9 = getelementptr inbounds i32, i32* %4, i64 4
  store i32 0, i32* %9, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %10 = getelementptr inbounds i32, i32* %4, i64 5
  store i32 0, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %11 = getelementptr inbounds i32, i32* %4, i64 6
  store i32 0, i32* %11, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %12 = getelementptr inbounds i32, i32* %4, i64 7
  store i32 4, i32* %12, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %13 = getelementptr inbounds i32, i32* %4, i64 8
  store i32 0, i32* %13, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %14 = getelementptr inbounds i32, i32* %4, i64 9
  store i32 2, i32* %14, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %15 = getelementptr inbounds i32, i32* %4, i64 10
  store i32 %delta, i32* %15, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %16 = getelementptr inbounds i32, i32* %4, i64 11
  store i32 0, i32* %16, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %17 = getelementptr inbounds i32, i32* %4, i64 12
  store i32 0, i32* %17, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %18 = getelementptr inbounds i32, i32* %4, i64 13
  store i32 0, i32* %18, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %19 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr)
  ret %struct.Bytes* %19
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @lone(i32 noundef %code, i32 noundef %delta) #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [12 x i32], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 12, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 12, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [12 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 4, i32* %5, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 24, i32* %6, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 0, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %8 = getelementptr inbounds i32, i32* %4, i64 3
  store i32 2, i32* %8, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %9 = getelementptr inbounds i32, i32* %4, i64 4
  store i32 0, i32* %9, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %10 = getelementptr inbounds i32, i32* %4, i64 5
  store i32 0, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %11 = getelementptr inbounds i32, i32* %4, i64 6
  store i32 0, i32* %11, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %12 = getelementptr inbounds i32, i32* %4, i64 7
  store i32 %code, i32* %12, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %13 = getelementptr inbounds i32, i32* %4, i64 8
  store i32 0, i32* %13, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %14 = getelementptr inbounds i32, i32* %4, i64 9
  store i32 %code, i32* %14, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %15 = getelementptr inbounds i32, i32* %4, i64 10
  store i32 %delta, i32* %15, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %16 = getelementptr inbounds i32, i32* %4, i64 11
  store i32 0, i32* %16, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %17 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr)
  ret %struct.Bytes* %17
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @listed() #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [15 x i32], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 15, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 15, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [15 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 4, i32* %5, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 30, i32* %6, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 0, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %8 = getelementptr inbounds i32, i32* %4, i64 3
  store i32 2, i32* %8, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %9 = getelementptr inbounds i32, i32* %4, i64 4
  store i32 0, i32* %9, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %10 = getelementptr inbounds i32, i32* %4, i64 5
  store i32 0, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %11 = getelementptr inbounds i32, i32* %4, i64 6
  store i32 0, i32* %11, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %12 = getelementptr inbounds i32, i32* %4, i64 7
  store i32 4, i32* %12, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %13 = getelementptr inbounds i32, i32* %4, i64 8
  store i32 0, i32* %13, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %14 = getelementptr inbounds i32, i32* %4, i64 9
  store i32 2, i32* %14, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %15 = getelementptr inbounds i32, i32* %4, i64 10
  store i32 1, i32* %15, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %16 = getelementptr inbounds i32, i32* %4, i64 11
  store i32 2, i32* %16, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %17 = getelementptr inbounds i32, i32* %4, i64 12
  store i32 5, i32* %17, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %18 = getelementptr inbounds i32, i32* %4, i64 13
  store i32 0, i32* %18, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %19 = getelementptr inbounds i32, i32* %4, i64 14
  store i32 6, i32* %19, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %20 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr)
  ret %struct.Bytes* %20
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @group(i32 noundef %glyph) #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i32], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [2 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 12, i32* %5, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 0, i32* %6, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %7 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr)
  %8 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %7, i32 28)
  %9 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %8, i32 0)
  %10 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %9, i32 1)
  %11 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %10, i32 2)
  %12 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %11, i32 4)
  %13 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %12, i32 %glyph)
  %14 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %13, i32 0)
  %15 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %14, i32 99)
  %16 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %15, i32 1)
  ret %struct.Bytes* %16
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @mapped(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %maps) #0 {
entry:
  %b.addr = alloca %struct.Bytes*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i32], align 8
  %at.addr = alloca i32, align 4
  %map.addr = alloca %struct.Bytes*, align 8
  %forof.idx = alloca i64, align 8
  %map.addr.1 = alloca %struct.Bytes*, align 8
  %forof.idx.1 = alloca i64, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %maps, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %5 = bitcast [2 x i32]* %arr.data to i8*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %5, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %7 = bitcast i8* %5 to i32*
  %8 = getelementptr inbounds i32, i32* %7, i64 0
  store i32 0, i32* %8, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %9 = getelementptr inbounds i32, i32* %7, i64 1
  store i32 %2, i32* %9, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %10 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr)
  store %struct.Bytes* %10, %struct.Bytes** %b.addr, align 8
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %maps, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = trunc i64 %12 to i32
  %14 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %13, i32 8)
  %15 = extractvalue { i32, i1 } %14, 0
  %16 = extractvalue { i32, i1 } %14, 1
  br i1 %16, label %ovf.fail, label %ovf.ok

ovf.ok:
  %17 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %15, i32 4)
  %18 = extractvalue { i32, i1 } %17, 0
  %19 = extractvalue { i32, i1 } %17, 1
  br i1 %19, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %18, i32* %at.addr, align 4
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %20 = load i64, i64* %forof.idx, align 8
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %maps, i64 0, i32 0
  %22 = load i64, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %23 = icmp ult i64 %20, %22
  br i1 %23, label %forof.body, label %forof.end

forof.body:
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %maps, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %26 = bitcast i8* %25 to %struct.Bytes**
  %27 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %26, i64 %20
  %28 = load %struct.Bytes*, %struct.Bytes** %27, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  store %struct.Bytes* %28, %struct.Bytes** %map.addr, align 8
  %29 = load %struct.Bytes*, %struct.Bytes** %b.addr, align 8
  %30 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %29, i32 3)
  %31 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %30, i32 1)
  %32 = load i32, i32* %at.addr, align 4
  %33 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %31, i32 %32)
  %34 = load i32, i32* %at.addr, align 4
  %35 = load %struct.Bytes*, %struct.Bytes** %map.addr, align 8
  %36 = call i32 @Bytes.size(%struct.Bytes* %35)
  %37 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %34, i32 %36)
  %38 = extractvalue { i32, i1 } %37, 0
  %39 = extractvalue { i32, i1 } %37, 1
  br i1 %39, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %38, i32* %at.addr, align 4
  br label %forof.inc

forof.inc:
  %40 = load i64, i64* %forof.idx, align 8
  %41 = add i64 %40, 1
  store i64 %41, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  store i64 0, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.cond.1:
  %42 = load i64, i64* %forof.idx.1, align 8
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %maps, i64 0, i32 0
  %44 = load i64, i64* %43, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %45 = icmp ult i64 %42, %44
  br i1 %45, label %forof.body.1, label %forof.end.1

forof.body.1:
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %maps, i64 0, i32 2
  %47 = load i8*, i8** %46, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %48 = bitcast i8* %47 to %struct.Bytes**
  %49 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %48, i64 %42
  %50 = load %struct.Bytes*, %struct.Bytes** %49, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  store %struct.Bytes* %50, %struct.Bytes** %map.addr.1, align 8
  %51 = load %struct.Bytes*, %struct.Bytes** %b.addr, align 8
  %52 = load %struct.Bytes*, %struct.Bytes** %map.addr.1, align 8
  %53 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %52, i32 0, i32 0
  %54 = load %struct.nish_array*, %struct.nish_array** %53, align 8, !tbaa !15
  %55 = call %struct.Bytes* @Bytes.add(%struct.Bytes* %51, %struct.nish_array* %54)
  br label %forof.inc.1

forof.inc.1:
  %56 = load i64, i64* %forof.idx.1, align 8
  %57 = add i64 %56, 1
  store i64 %57, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.end.1:
  %58 = load %struct.Bytes*, %struct.Bytes** %b.addr, align 8
  ret %struct.Bytes* %58

ovf.fail:
  %ovf.op = phi i32 [ 2, %entry ], [ 0, %ovf.ok ], [ 0, %forof.body ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Tables* @plain(%struct.Bytes* noundef nonnull readonly align 8 dereferenceable(8) nocapture %map) #0 {
entry:
  %loca.addr = alloca %struct.Bytes*, align 8
  %hmtx.addr = alloca %struct.Bytes*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i32], align 8
  %i.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 8)
  %1 = bitcast i8* %0 to %struct.Bytes*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %7 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %1, i32 0, i32 0
  store %struct.nish_array* %3, %struct.nish_array** %7, align 8, !tbaa !15
  store %struct.Bytes* %1, %struct.Bytes** %loca.addr, align 8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %10 = bitcast [1 x i32]* %arr.data to i8*
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %10, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %12 = bitcast i8* %10 to i32*
  %13 = getelementptr inbounds i32, i32* %12, i64 0
  store i32 500, i32* %13, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %14 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr)
  store %struct.Bytes* %14, %struct.Bytes** %hmtx.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %15 = load i32, i32* %i.addr, align 4
  %16 = icmp sle i32 %15, 20
  br i1 %16, label %for.body, label %for.end

for.body:
  %17 = load %struct.Bytes*, %struct.Bytes** %loca.addr, align 8
  %18 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %17, i32 0)
  %19 = load %struct.Bytes*, %struct.Bytes** %hmtx.addr, align 8
  %20 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %19, i32 0)
  br label %for.inc

for.inc:
  %21 = load i32, i32* %i.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %23 = call i8* @nish_alloc_struct(i64 8)
  %24 = bitcast i8* %23 to %struct.Tables*
  %25 = call i8* @nish_alloc_struct(i64 24)
  %26 = bitcast i8* %25 to %struct.nish_array*
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 0
  store i64 0, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 1
  store i64 0, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  store i8* null, i8** %29, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %30 = getelementptr inbounds %struct.Tables, %struct.Tables* %24, i32 0, i32 0
  store %struct.nish_array* %26, %struct.nish_array** %30, align 8, !tbaa !21
  %31 = call %struct.Bytes* @madeHead(i1 true)
  %32 = call %struct.Tables* @Tables.add(%struct.Tables* %24, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), %struct.Bytes* %31)
  %33 = call %struct.Bytes* @madeHhea(i32 1)
  %34 = call %struct.Tables* @Tables.add(%struct.Tables* %32, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), %struct.Bytes* %33)
  %35 = call i8* @nish_alloc_struct(i64 8)
  %36 = bitcast i8* %35 to %struct.Bytes*
  %37 = call i8* @nish_alloc_struct(i64 24)
  %38 = bitcast i8* %37 to %struct.nish_array*
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 0
  store i64 0, i64* %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 1
  store i64 0, i64* %40, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 2
  store i8* null, i8** %41, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %42 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %36, i32 0, i32 0
  store %struct.nish_array* %38, %struct.nish_array** %42, align 8, !tbaa !15
  %43 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %36, i32 65536)
  %44 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %43, i32 20)
  %45 = call %struct.Tables* @Tables.add(%struct.Tables* %34, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), %struct.Bytes* %44)
  %46 = load %struct.Bytes*, %struct.Bytes** %hmtx.addr, align 8
  %47 = call %struct.Tables* @Tables.add(%struct.Tables* %45, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), %struct.Bytes* %46)
  %48 = call %struct.Tables* @Tables.add(%struct.Tables* %47, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), %struct.Bytes* %map)
  %49 = load %struct.Bytes*, %struct.Bytes** %loca.addr, align 8
  %50 = call %struct.Tables* @Tables.add(%struct.Tables* %48, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), %struct.Bytes* %49)
  %51 = call i8* @nish_alloc_struct(i64 8)
  %52 = bitcast i8* %51 to %struct.Bytes*
  %53 = call i8* @nish_alloc_struct(i64 24)
  %54 = bitcast i8* %53 to %struct.nish_array*
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %54, i64 0, i32 0
  store i64 0, i64* %55, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %54, i64 0, i32 1
  store i64 0, i64* %56, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %54, i64 0, i32 2
  store i8* null, i8** %57, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %58 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %52, i32 0, i32 0
  store %struct.nish_array* %54, %struct.nish_array** %58, align 8, !tbaa !15
  %59 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %52, i32 16)
  %60 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %59, i32 0)
  %61 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %60, i32 0)
  %62 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %61, i32 0)
  %63 = call %struct.Tables* @Tables.add(%struct.Tables* %50, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %struct.Bytes* %62)
  ret %struct.Tables* %63
}

define internal noundef nonnull align 8 i8* @showCodes(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font) #0 {
entry:
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = call %struct.nish_array* @nish.map$i32$str$fn.16.showCodes$arrow0(%struct.nish_array* @nish_const_0_CODES, %struct.Font* %font)
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*) to i64*
  %4 = load i64, i64* %3, align 8
  %5 = sub i64 %2, 1
  %6 = mul i64 %4, %5
  %7 = icmp eq i64 %2, 0
  %8 = select i1 %7, i64 0, i64 %6
  store i64 %8, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %9 = load i64, i64* %join.at, align 8
  %10 = icmp ult i64 %9, %2
  br i1 %10, label %join.sum.body, label %join.copy

join.sum.body:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %13 = bitcast i8* %12 to i8**
  %14 = getelementptr inbounds i8*, i8** %13, i64 %9
  %15 = load i8*, i8** %14, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %16 = load i64, i64* %join.total, align 8
  %17 = bitcast i8* %15 to i64*
  %18 = load i64, i64* %17, align 8
  %19 = add i64 %16, %18
  store i64 %19, i64* %join.total, align 8
  %20 = add i64 %9, 1
  store i64 %20, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %21 = load i64, i64* %join.total, align 8
  %22 = icmp ugt i64 %21, 2147483647
  %23 = add i64 %21, 9
  %24 = select i1 %22, i64 4611686018427387904, i64 %23
  %25 = call i8* @nish_alloc_struct(i64 %24)
  %26 = bitcast i8* %25 to i64*
  store i64 %21, i64* %26, align 8
  %27 = getelementptr inbounds i8, i8* %25, i64 8
  store i8* %27, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %28 = load i64, i64* %join.at, align 8
  %29 = icmp ult i64 %28, %2
  br i1 %29, label %join.part, label %join.end

join.part:
  %30 = load i8*, i8** %join.p, align 8
  %31 = icmp eq i64 %28, 0
  %32 = select i1 %31, i64 0, i64 %4
  %33 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %30, i8* %33, i64 %32, i1 false)
  %34 = getelementptr inbounds i8, i8* %30, i64 %32
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %37 = bitcast i8* %36 to i8**
  %38 = getelementptr inbounds i8*, i8** %37, i64 %28
  %39 = load i8*, i8** %38, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %40 = bitcast i8* %39 to i64*
  %41 = load i64, i64* %40, align 8
  %42 = getelementptr inbounds i8, i8* %39, i64 8
  %43 = icmp eq i64 %41, 1
  br i1 %43, label %join.byte, label %join.bulk

join.byte:
  %44 = load i8, i8* %42, align 1
  store i8 %44, i8* %34, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %34, i8* %42, i64 %41, i1 false)
  br label %join.next

join.next:
  %45 = getelementptr inbounds i8, i8* %34, i64 %41
  store i8* %45, i8** %join.p, align 8
  %46 = add i64 %28, 1
  store i64 %46, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %47 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %47, align 1
  ret i8* %25
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @joined(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %head, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %offsets, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %parts) #0 {
entry:
  %all.addr = alloca %struct.nish_array*, align 8
  %at.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %place.addr = alloca i32, align 4
  %b.addr = alloca %struct.Bytes*, align 8
  %part.addr = alloca %struct.Bytes*, align 8
  %forof.idx = alloca i64, align 8
  %0 = call %struct.nish_array* @nish.map$i32$i32$fn.13.joined$arrow0(%struct.nish_array* %head)
  store %struct.nish_array* %0, %struct.nish_array** %all.addr, align 8
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %head, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = trunc i64 %2 to i32
  %4 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %3, i32 2)
  %5 = extractvalue { i32, i1 } %4, 0
  %6 = extractvalue { i32, i1 } %4, 1
  br i1 %6, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %5, i32* %at.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %parts, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %parts, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %offsets, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %offsets, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %15 = load %struct.nish_array*, %struct.nish_array** %all.addr, align 8
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  %17 = load i64, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %20 = load i32, i32* %i.addr, align 4
  %21 = trunc i64 %8 to i32
  %22 = icmp slt i32 %20, %21
  br i1 %22, label %for.body, label %for.end

for.body:
  %23 = load i32, i32* %i.addr, align 4
  %24 = trunc i64 %12 to i32
  %25 = icmp slt i32 %23, %24
  br i1 %25, label %cond.true, label %cond.false

cond.true:
  %26 = load i32, i32* %i.addr, align 4
  %27 = sext i32 %26 to i64
  %28 = bitcast i8* %14 to i32*
  %29 = getelementptr inbounds i32, i32* %28, i64 %27
  %30 = load i32, i32* %29, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %31 = phi i32 [ %30, %cond.true ], [ -1, %cond.false ]
  store i32 %31, i32* %place.addr, align 4
  %32 = load i32, i32* %place.addr, align 4
  %33 = icmp sge i32 %32, 0
  br i1 %33, label %land.rhs, label %land.end

land.rhs:
  %34 = load i32, i32* %place.addr, align 4
  %35 = trunc i64 %17 to i32
  %36 = icmp slt i32 %34, %35
  br label %land.end

land.end:
  %37 = phi i1 [ false, %cond.end ], [ %36, %land.rhs ]
  br i1 %37, label %if.then, label %if.end

if.then:
  %38 = load i32, i32* %place.addr, align 4
  %39 = sext i32 %38 to i64
  %40 = load i32, i32* %at.addr, align 4
  %41 = bitcast i8* %19 to i32*
  %42 = getelementptr inbounds i32, i32* %41, i64 %39
  store i32 %40, i32* %42, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  br label %if.end

if.end:
  %43 = load i32, i32* %at.addr, align 4
  %44 = load i32, i32* %i.addr, align 4
  %45 = sext i32 %44 to i64
  %46 = bitcast i8* %10 to %struct.Bytes**
  %47 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %46, i64 %45
  %48 = load %struct.Bytes*, %struct.Bytes** %47, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %49 = call i32 @Bytes.size(%struct.Bytes* %48)
  %50 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %43, i32 %49)
  %51 = extractvalue { i32, i1 } %50, 0
  %52 = extractvalue { i32, i1 } %50, 1
  br i1 %52, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %51, i32* %at.addr, align 4
  br label %for.inc

for.inc:
  %53 = load i32, i32* %i.addr, align 4
  %54 = add nsw i32 %53, 1
  store i32 %54, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %55 = load %struct.nish_array*, %struct.nish_array** %all.addr, align 8
  %56 = call %struct.Bytes* @words(%struct.nish_array* %55)
  store %struct.Bytes* %56, %struct.Bytes** %b.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %57 = load i64, i64* %forof.idx, align 8
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %parts, i64 0, i32 0
  %59 = load i64, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %60 = icmp ult i64 %57, %59
  br i1 %60, label %forof.body, label %forof.end

forof.body:
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %parts, i64 0, i32 2
  %62 = load i8*, i8** %61, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %63 = bitcast i8* %62 to %struct.Bytes**
  %64 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %63, i64 %57
  %65 = load %struct.Bytes*, %struct.Bytes** %64, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  store %struct.Bytes* %65, %struct.Bytes** %part.addr, align 8
  %66 = load %struct.Bytes*, %struct.Bytes** %b.addr, align 8
  %67 = load %struct.Bytes*, %struct.Bytes** %part.addr, align 8
  %68 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %67, i32 0, i32 0
  %69 = load %struct.nish_array*, %struct.nish_array** %68, align 8, !tbaa !15
  %70 = call %struct.Bytes* @Bytes.add(%struct.Bytes* %66, %struct.nish_array* %69)
  br label %forof.inc

forof.inc:
  %71 = load i64, i64* %forof.idx, align 8
  %72 = add i64 %71, 1
  store i64 %72, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %73 = load %struct.Bytes*, %struct.Bytes** %b.addr, align 8
  ret %struct.Bytes* %73

ovf.fail:
  %ovf.op = phi i32 [ 2, %entry ], [ 0, %if.end ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @gpos(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %scripts, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %lookups) #0 {
entry:
  %count.addr = alloca i32, align 4
  %list.addr = alloca %struct.Bytes*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i32], align 8
  %features.addr = alloca %struct.Bytes*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [1 x i32], align 8
  %languages.addr = alloca %struct.Bytes*, align 8
  %bodies.addr = alloca %struct.Bytes*, align 8
  %i.addr = alloca i32, align 4
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [6 x i32], align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [3 x i32], align 8
  %tables.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %starts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %offsets.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [1 x i32], align 8
  %i.addr.1 = alloca i32, align 4
  %subs.addr = alloca %struct.nish_array*, align 8
  %head.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [3 x i32], align 8
  %places.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.8 = alloca %struct.nish_array, align 8
  %k.addr = alloca i32, align 4
  %arr.hdr.9 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [5 x i32], align 8
  %arr.hdr.10 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [3 x i32], align 8
  %arr.hdr.11 = alloca %struct.nish_array, align 8
  %arr.data.8 = alloca [3 x %struct.Bytes*], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %scripts, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %count.addr, align 4
  %3 = load i32, i32* %count.addr, align 4
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = bitcast [1 x i32]* %arr.data to i8*
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %6, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %8 = bitcast i8* %6 to i32*
  %9 = getelementptr inbounds i32, i32* %8, i64 0
  store i32 %3, i32* %9, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %10 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr)
  store %struct.Bytes* %10, %struct.Bytes** %list.addr, align 8
  %11 = load i32, i32* %count.addr, align 4
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 1, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 1, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %14 = bitcast [1 x i32]* %arr.data.1 to i8*
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %14, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %16 = bitcast i8* %14 to i32*
  %17 = getelementptr inbounds i32, i32* %16, i64 0
  store i32 %11, i32* %17, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %18 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.1)
  store %struct.Bytes* %18, %struct.Bytes** %features.addr, align 8
  %19 = call i8* @nish_alloc_struct(i64 8)
  %20 = bitcast i8* %19 to %struct.Bytes*
  %21 = call i8* @nish_alloc_struct(i64 24)
  %22 = bitcast i8* %21 to %struct.nish_array*
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  store i64 0, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 1
  store i64 0, i64* %24, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  store i8* null, i8** %25, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %26 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %20, i32 0, i32 0
  store %struct.nish_array* %22, %struct.nish_array** %26, align 8, !tbaa !15
  store %struct.Bytes* %20, %struct.Bytes** %languages.addr, align 8
  %27 = call i8* @nish_alloc_struct(i64 8)
  %28 = bitcast i8* %27 to %struct.Bytes*
  %29 = call i8* @nish_alloc_struct(i64 24)
  %30 = bitcast i8* %29 to %struct.nish_array*
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 0
  store i64 0, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 1
  store i64 0, i64* %32, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 2
  store i8* null, i8** %33, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %34 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %28, i32 0, i32 0
  store %struct.nish_array* %30, %struct.nish_array** %34, align 8, !tbaa !15
  store %struct.Bytes* %28, %struct.Bytes** %bodies.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %35 = load i32, i32* %i.addr, align 4
  %36 = load i32, i32* %count.addr, align 4
  %37 = icmp slt i32 %35, %36
  br i1 %37, label %land.rhs, label %land.end

land.rhs:
  %38 = load i32, i32* %i.addr, align 4
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %scripts, i64 0, i32 0
  %40 = load i64, i64* %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %41 = trunc i64 %40 to i32
  %42 = icmp slt i32 %38, %41
  br label %land.end

land.end:
  %43 = phi i1 [ false, %for.cond ], [ %42, %land.rhs ]
  br i1 %43, label %for.body, label %for.end

for.body:
  %44 = load %struct.Bytes*, %struct.Bytes** %list.addr, align 8
  %45 = load i32, i32* %i.addr, align 4
  %46 = sext i32 %45 to i64
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %scripts, i64 0, i32 2
  %48 = load i8*, i8** %47, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %49 = bitcast i8* %48 to i8**
  %50 = getelementptr inbounds i8*, i8** %49, i64 %46
  %51 = load i8*, i8** %50, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %52 = call %struct.Bytes* @Bytes.tag(%struct.Bytes* %44, i8* %51)
  %53 = load i32, i32* %count.addr, align 4
  %54 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %53, i32 6)
  %55 = extractvalue { i32, i1 } %54, 0
  %56 = extractvalue { i32, i1 } %54, 1
  br i1 %56, label %ovf.fail, label %ovf.ok

ovf.ok:
  %57 = load i32, i32* %i.addr, align 4
  %58 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %57, i32 12)
  %59 = extractvalue { i32, i1 } %58, 0
  %60 = extractvalue { i32, i1 } %58, 1
  br i1 %60, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %61 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %55, i32 %59)
  %62 = extractvalue { i32, i1 } %61, 0
  %63 = extractvalue { i32, i1 } %61, 1
  br i1 %63, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %64 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %62, i32 2)
  %65 = extractvalue { i32, i1 } %64, 0
  %66 = extractvalue { i32, i1 } %64, 1
  br i1 %66, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %67 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %52, i32 %65)
  %68 = load %struct.Bytes*, %struct.Bytes** %languages.addr, align 8
  %69 = load i32, i32* %i.addr, align 4
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 6, i64* %70, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 6, i64* %71, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %72 = bitcast [6 x i32]* %arr.data.2 to i8*
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %72, i8** %73, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %74 = bitcast i8* %72 to i32*
  %75 = getelementptr inbounds i32, i32* %74, i64 0
  store i32 4, i32* %75, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %76 = getelementptr inbounds i32, i32* %74, i64 1
  store i32 0, i32* %76, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %77 = getelementptr inbounds i32, i32* %74, i64 2
  store i32 0, i32* %77, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %78 = getelementptr inbounds i32, i32* %74, i64 3
  store i32 65535, i32* %78, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %79 = getelementptr inbounds i32, i32* %74, i64 4
  store i32 1, i32* %79, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %80 = getelementptr inbounds i32, i32* %74, i64 5
  store i32 %69, i32* %80, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %81 = call %struct.Bytes* @Bytes.u16s(%struct.Bytes* %68, %struct.nish_array* %arr.hdr.2)
  %82 = load %struct.Bytes*, %struct.Bytes** %features.addr, align 8
  %83 = call %struct.Bytes* @Bytes.tag(%struct.Bytes* %82, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*))
  %84 = load i32, i32* %count.addr, align 4
  %85 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %84, i32 6)
  %86 = extractvalue { i32, i1 } %85, 0
  %87 = extractvalue { i32, i1 } %85, 1
  br i1 %87, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  %88 = load i32, i32* %i.addr, align 4
  %89 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %88, i32 6)
  %90 = extractvalue { i32, i1 } %89, 0
  %91 = extractvalue { i32, i1 } %89, 1
  br i1 %91, label %ovf.fail, label %ovf.ok.5

ovf.ok.5:
  %92 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %86, i32 %90)
  %93 = extractvalue { i32, i1 } %92, 0
  %94 = extractvalue { i32, i1 } %92, 1
  br i1 %94, label %ovf.fail, label %ovf.ok.6

ovf.ok.6:
  %95 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %93, i32 2)
  %96 = extractvalue { i32, i1 } %95, 0
  %97 = extractvalue { i32, i1 } %95, 1
  br i1 %97, label %ovf.fail, label %ovf.ok.7

ovf.ok.7:
  %98 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %83, i32 %96)
  %99 = load %struct.Bytes*, %struct.Bytes** %bodies.addr, align 8
  %100 = load i32, i32* %i.addr, align 4
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 3, i64* %101, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %102 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 3, i64* %102, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %103 = bitcast [3 x i32]* %arr.data.3 to i8*
  %104 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %103, i8** %104, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %105 = bitcast i8* %103 to i32*
  %106 = getelementptr inbounds i32, i32* %105, i64 0
  store i32 0, i32* %106, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %107 = getelementptr inbounds i32, i32* %105, i64 1
  store i32 1, i32* %107, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %108 = getelementptr inbounds i32, i32* %105, i64 2
  store i32 %100, i32* %108, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %109 = call %struct.Bytes* @Bytes.u16s(%struct.Bytes* %99, %struct.nish_array* %arr.hdr.3)
  br label %for.inc

for.inc:
  %110 = load i32, i32* %i.addr, align 4
  %111 = add nsw i32 %110, 1
  store i32 %111, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %112 = load %struct.Bytes*, %struct.Bytes** %list.addr, align 8
  %113 = load %struct.Bytes*, %struct.Bytes** %languages.addr, align 8
  %114 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %113, i32 0, i32 0
  %115 = load %struct.nish_array*, %struct.nish_array** %114, align 8, !tbaa !15
  %116 = call %struct.Bytes* @Bytes.add(%struct.Bytes* %112, %struct.nish_array* %115)
  %117 = load %struct.Bytes*, %struct.Bytes** %features.addr, align 8
  %118 = load %struct.Bytes*, %struct.Bytes** %bodies.addr, align 8
  %119 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %118, i32 0, i32 0
  %120 = load %struct.nish_array*, %struct.nish_array** %119, align 8, !tbaa !15
  %121 = call %struct.Bytes* @Bytes.add(%struct.Bytes* %117, %struct.nish_array* %120)
  %122 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 0, i64* %122, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %123 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 0, i64* %123, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %124 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* null, i8** %124, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr.4, %struct.nish_array** %tables.addr, align 8
  %125 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 0, i64* %125, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %126 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 0, i64* %126, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %127 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* null, i8** %127, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr.5, %struct.nish_array** %starts.addr, align 8
  %128 = load i32, i32* %count.addr, align 4
  %129 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 1, i64* %129, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %130 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 1, i64* %130, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %131 = bitcast [1 x i32]* %arr.data.4 to i8*
  %132 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %131, i8** %132, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %133 = bitcast i8* %131 to i32*
  %134 = getelementptr inbounds i32, i32* %133, i64 0
  store i32 %128, i32* %134, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  store %struct.nish_array* %arr.hdr.6, %struct.nish_array** %offsets.addr, align 8
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %135 = load i32, i32* %i.addr.1, align 4
  %136 = load i32, i32* %count.addr, align 4
  %137 = icmp slt i32 %135, %136
  br i1 %137, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %138 = load i32, i32* %i.addr.1, align 4
  %139 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lookups, i64 0, i32 0
  %140 = load i64, i64* %139, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %141 = trunc i64 %140 to i32
  %142 = icmp slt i32 %138, %141
  br label %land.end.1

land.end.1:
  %143 = phi i1 [ false, %for.cond.1 ], [ %142, %land.rhs.1 ]
  br i1 %143, label %for.body.1, label %for.end.1

for.body.1:
  %144 = load i32, i32* %i.addr.1, align 4
  %145 = sext i32 %144 to i64
  %146 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %lookups, i64 0, i32 2
  %147 = load i8*, i8** %146, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %148 = bitcast i8* %147 to %struct.nish_array**
  %149 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %148, i64 %145
  %150 = load %struct.nish_array*, %struct.nish_array** %149, align 8, !alias.scope !4, !noalias !3, !tbaa !19, !nonnull !22, !dereferenceable !23, !align !24
  store %struct.nish_array* %150, %struct.nish_array** %subs.addr, align 8
  %151 = load %struct.nish_array*, %struct.nish_array** %subs.addr, align 8
  %152 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %151, i64 0, i32 0
  %153 = load i64, i64* %152, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %154 = trunc i64 %153 to i32
  %155 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 3, i64* %155, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %156 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 3, i64* %156, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %157 = bitcast [3 x i32]* %arr.data.5 to i8*
  %158 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %157, i8** %158, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %159 = bitcast i8* %157 to i32*
  %160 = getelementptr inbounds i32, i32* %159, i64 0
  store i32 2, i32* %160, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %161 = getelementptr inbounds i32, i32* %159, i64 1
  store i32 0, i32* %161, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %162 = getelementptr inbounds i32, i32* %159, i64 2
  store i32 %154, i32* %162, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  store %struct.nish_array* %arr.hdr.7, %struct.nish_array** %head.addr, align 8
  %163 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 0, i64* %163, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %164 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 0, i64* %164, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %165 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* null, i8** %165, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr.8, %struct.nish_array** %places.addr, align 8
  store i32 0, i32* %k.addr, align 4
  br label %for.cond.2

for.cond.2:
  %166 = load i32, i32* %k.addr, align 4
  %167 = load %struct.nish_array*, %struct.nish_array** %subs.addr, align 8
  %168 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %167, i64 0, i32 0
  %169 = load i64, i64* %168, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %170 = trunc i64 %169 to i32
  %171 = icmp slt i32 %166, %170
  br i1 %171, label %for.body.2, label %for.end.2

for.body.2:
  %172 = load %struct.nish_array*, %struct.nish_array** %head.addr, align 8
  %173 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %172, i64 0, i32 0
  %174 = load i64, i64* %173, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %175 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %172, i64 0, i32 1
  %176 = load i64, i64* %175, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %177 = icmp eq i64 %174, %176
  br i1 %177, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %172, i64 4)
  br label %push.store

push.store:
  %178 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %172, i64 0, i32 2
  %179 = load i8*, i8** %178, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %180 = bitcast i8* %179 to i32*
  %181 = getelementptr inbounds i32, i32* %180, i64 %174
  store i32 0, i32* %181, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %182 = add i64 %174, 1
  store i64 %182, i64* %173, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %183 = trunc i64 %182 to i32
  %184 = load %struct.nish_array*, %struct.nish_array** %places.addr, align 8
  %185 = load i32, i32* %k.addr, align 4
  %186 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 3, i32 %185)
  %187 = extractvalue { i32, i1 } %186, 0
  %188 = extractvalue { i32, i1 } %186, 1
  br i1 %188, label %ovf.fail, label %ovf.ok.8

ovf.ok.8:
  %189 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %184, i64 0, i32 0
  %190 = load i64, i64* %189, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %191 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %184, i64 0, i32 1
  %192 = load i64, i64* %191, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %193 = icmp eq i64 %190, %192
  br i1 %193, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %184, i64 4)
  br label %push.store.1

push.store.1:
  %194 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %184, i64 0, i32 2
  %195 = load i8*, i8** %194, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %196 = bitcast i8* %195 to i32*
  %197 = getelementptr inbounds i32, i32* %196, i64 %190
  store i32 %187, i32* %197, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %198 = add i64 %190, 1
  store i64 %198, i64* %189, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %199 = trunc i64 %198 to i32
  br label %for.inc.2

for.inc.2:
  %200 = load i32, i32* %k.addr, align 4
  %201 = add nsw i32 %200, 1
  store i32 %201, i32* %k.addr, align 4
  br label %for.cond.2

for.end.2:
  %202 = load %struct.nish_array*, %struct.nish_array** %tables.addr, align 8
  %203 = load %struct.nish_array*, %struct.nish_array** %head.addr, align 8
  %204 = load %struct.nish_array*, %struct.nish_array** %places.addr, align 8
  %205 = load %struct.nish_array*, %struct.nish_array** %subs.addr, align 8
  %206 = call %struct.Bytes* @joined(%struct.nish_array* %203, %struct.nish_array* %204, %struct.nish_array* %205)
  %207 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %202, i64 0, i32 0
  %208 = load i64, i64* %207, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %209 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %202, i64 0, i32 1
  %210 = load i64, i64* %209, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %211 = icmp eq i64 %208, %210
  br i1 %211, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %202, i64 8)
  br label %push.store.2

push.store.2:
  %212 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %202, i64 0, i32 2
  %213 = load i8*, i8** %212, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %214 = bitcast i8* %213 to %struct.Bytes**
  %215 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %214, i64 %208
  store %struct.Bytes* %206, %struct.Bytes** %215, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %216 = add i64 %208, 1
  store i64 %216, i64* %207, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %217 = trunc i64 %216 to i32
  %218 = load %struct.nish_array*, %struct.nish_array** %starts.addr, align 8
  %219 = load i32, i32* %i.addr.1, align 4
  %220 = add nsw i32 1, %219
  %221 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %218, i64 0, i32 0
  %222 = load i64, i64* %221, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %223 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %218, i64 0, i32 1
  %224 = load i64, i64* %223, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %225 = icmp eq i64 %222, %224
  br i1 %225, label %push.grow.3, label %push.store.3

push.grow.3:
  call void @nish_array_grow(%struct.nish_array* %218, i64 4)
  br label %push.store.3

push.store.3:
  %226 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %218, i64 0, i32 2
  %227 = load i8*, i8** %226, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %228 = bitcast i8* %227 to i32*
  %229 = getelementptr inbounds i32, i32* %228, i64 %222
  store i32 %220, i32* %229, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %230 = add i64 %222, 1
  store i64 %230, i64* %221, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %231 = trunc i64 %230 to i32
  %232 = load %struct.nish_array*, %struct.nish_array** %offsets.addr, align 8
  %233 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %232, i64 0, i32 0
  %234 = load i64, i64* %233, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %235 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %232, i64 0, i32 1
  %236 = load i64, i64* %235, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %237 = icmp eq i64 %234, %236
  br i1 %237, label %push.grow.4, label %push.store.4

push.grow.4:
  call void @nish_array_grow(%struct.nish_array* %232, i64 4)
  br label %push.store.4

push.store.4:
  %238 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %232, i64 0, i32 2
  %239 = load i8*, i8** %238, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %240 = bitcast i8* %239 to i32*
  %241 = getelementptr inbounds i32, i32* %240, i64 %234
  store i32 0, i32* %241, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %242 = add i64 %234, 1
  store i64 %242, i64* %233, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %243 = trunc i64 %242 to i32
  br label %for.inc.1

for.inc.1:
  %244 = load i32, i32* %i.addr.1, align 4
  %245 = add nsw i32 %244, 1
  store i32 %245, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %246 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 5, i64* %246, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %247 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 5, i64* %247, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %248 = bitcast [5 x i32]* %arr.data.6 to i8*
  %249 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %248, i8** %249, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %250 = bitcast i8* %248 to i32*
  %251 = getelementptr inbounds i32, i32* %250, i64 0
  store i32 1, i32* %251, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %252 = getelementptr inbounds i32, i32* %250, i64 1
  store i32 0, i32* %252, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %253 = getelementptr inbounds i32, i32* %250, i64 2
  store i32 0, i32* %253, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %254 = getelementptr inbounds i32, i32* %250, i64 3
  store i32 0, i32* %254, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %255 = getelementptr inbounds i32, i32* %250, i64 4
  store i32 0, i32* %255, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %256 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 0
  store i64 3, i64* %256, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %257 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 1
  store i64 3, i64* %257, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %258 = bitcast [3 x i32]* %arr.data.7 to i8*
  %259 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 2
  store i8* %258, i8** %259, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %260 = bitcast i8* %258 to i32*
  %261 = getelementptr inbounds i32, i32* %260, i64 0
  store i32 2, i32* %261, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %262 = getelementptr inbounds i32, i32* %260, i64 1
  store i32 3, i32* %262, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %263 = getelementptr inbounds i32, i32* %260, i64 2
  store i32 4, i32* %263, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %264 = load %struct.Bytes*, %struct.Bytes** %list.addr, align 8
  %265 = load %struct.Bytes*, %struct.Bytes** %features.addr, align 8
  %266 = load %struct.nish_array*, %struct.nish_array** %offsets.addr, align 8
  %267 = load %struct.nish_array*, %struct.nish_array** %starts.addr, align 8
  %268 = load %struct.nish_array*, %struct.nish_array** %tables.addr, align 8
  %269 = call %struct.Bytes* @joined(%struct.nish_array* %266, %struct.nish_array* %267, %struct.nish_array* %268)
  %270 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 0
  store i64 3, i64* %270, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %271 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 1
  store i64 3, i64* %271, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %272 = bitcast [3 x %struct.Bytes*]* %arr.data.8 to i8*
  %273 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 2
  store i8* %272, i8** %273, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %274 = bitcast i8* %272 to %struct.Bytes**
  %275 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %274, i64 0
  store %struct.Bytes* %264, %struct.Bytes** %275, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %276 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %274, i64 1
  store %struct.Bytes* %265, %struct.Bytes** %276, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %277 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %274, i64 2
  store %struct.Bytes* %269, %struct.Bytes** %277, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %278 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr.9, %struct.nish_array* %arr.hdr.10, %struct.nish_array* %arr.hdr.11)
  ret %struct.Bytes* %278

ovf.fail:
  %ovf.op = phi i32 [ 2, %for.body ], [ 2, %ovf.ok ], [ 0, %ovf.ok.1 ], [ 0, %ovf.ok.2 ], [ 2, %ovf.ok.3 ], [ 2, %ovf.ok.4 ], [ 0, %ovf.ok.5 ], [ 0, %ovf.ok.6 ], [ 0, %push.store ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @one(%struct.Bytes* noundef nonnull align 8 dereferenceable(8) %sub) #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i8*], align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [1 x %struct.nish_array*], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [1 x i8*]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i8**
  %5 = getelementptr inbounds i8*, i8** %4, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*), i8** %5, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %6 = call i8* @nish_alloc_struct(i64 24)
  %7 = bitcast i8* %6 to %struct.nish_array*
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  store i64 1, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  store i64 1, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %10 = call i8* @nish_alloc_struct(i64 8)
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  store i8* %10, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %12 = bitcast i8* %10 to %struct.Bytes**
  %13 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %12, i64 0
  store %struct.Bytes* %sub, %struct.Bytes** %13, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 1, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 1, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = bitcast [1 x %struct.nish_array*]* %arr.data.1 to i8*
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %16, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %18 = bitcast i8* %16 to %struct.nish_array**
  %19 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %18, i64 0
  store %struct.nish_array* %7, %struct.nish_array** %19, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %20 = call %struct.Bytes* @gpos(%struct.nish_array* %arr.hdr, %struct.nish_array* %arr.hdr.1)
  ret %struct.Bytes* %20
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @covers(i32 noundef %glyph) #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [3 x i32], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 3, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 3, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [3 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 1, i32* %5, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 1, i32* %6, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 %glyph, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %8 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr)
  ret %struct.Bytes* %8
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @pair(i32 noundef %left, i32 noundef %right, i32 noundef %by) #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [6 x i32], align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [2 x i32], align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [3 x i32], align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [2 x %struct.Bytes*], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 6, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 6, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [6 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 1, i32* %5, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 0, i32* %6, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 4, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %8 = getelementptr inbounds i32, i32* %4, i64 3
  store i32 0, i32* %8, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %9 = getelementptr inbounds i32, i32* %4, i64 4
  store i32 1, i32* %9, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %10 = getelementptr inbounds i32, i32* %4, i64 5
  store i32 0, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 2, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 2, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %13 = bitcast [2 x i32]* %arr.data.1 to i8*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %13, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %15 = bitcast i8* %13 to i32*
  %16 = getelementptr inbounds i32, i32* %15, i64 0
  store i32 5, i32* %16, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %17 = getelementptr inbounds i32, i32* %15, i64 1
  store i32 1, i32* %17, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 3, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 3, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %20 = bitcast [3 x i32]* %arr.data.2 to i8*
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %20, i8** %21, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %22 = bitcast i8* %20 to i32*
  %23 = getelementptr inbounds i32, i32* %22, i64 0
  store i32 1, i32* %23, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %24 = getelementptr inbounds i32, i32* %22, i64 1
  store i32 %right, i32* %24, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %25 = getelementptr inbounds i32, i32* %22, i64 2
  store i32 %by, i32* %25, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %26 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.2)
  %27 = call %struct.Bytes* @covers(i32 %left)
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 2, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 2, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %30 = bitcast [2 x %struct.Bytes*]* %arr.data.3 to i8*
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %30, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %32 = bitcast i8* %30 to %struct.Bytes**
  %33 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %32, i64 0
  store %struct.Bytes* %26, %struct.Bytes** %33, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %34 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %32, i64 1
  store %struct.Bytes* %27, %struct.Bytes** %34, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %35 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr, %struct.nish_array* %arr.hdr.1, %struct.nish_array* %arr.hdr.3)
  ret %struct.Bytes* %35
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @classes(%struct.Bytes* noundef nonnull align 8 dereferenceable(8) %coverage, %struct.Bytes* noundef nonnull align 8 dereferenceable(8) %left, %struct.Bytes* noundef nonnull align 8 dereferenceable(8) %right) #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [12 x i32], align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [3 x i32], align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [3 x %struct.Bytes*], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 12, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 12, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [12 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 2, i32* %5, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 0, i32* %6, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 4, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %8 = getelementptr inbounds i32, i32* %4, i64 3
  store i32 0, i32* %8, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %9 = getelementptr inbounds i32, i32* %4, i64 4
  store i32 0, i32* %9, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %10 = getelementptr inbounds i32, i32* %4, i64 5
  store i32 0, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %11 = getelementptr inbounds i32, i32* %4, i64 6
  store i32 2, i32* %11, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %12 = getelementptr inbounds i32, i32* %4, i64 7
  store i32 2, i32* %12, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %13 = getelementptr inbounds i32, i32* %4, i64 8
  store i32 11, i32* %13, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %14 = getelementptr inbounds i32, i32* %4, i64 9
  store i32 12, i32* %14, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %15 = getelementptr inbounds i32, i32* %4, i64 10
  store i32 21, i32* %15, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %16 = getelementptr inbounds i32, i32* %4, i64 11
  store i32 22, i32* %16, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 3, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 3, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %19 = bitcast [3 x i32]* %arr.data.1 to i8*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %19, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %21 = bitcast i8* %19 to i32*
  %22 = getelementptr inbounds i32, i32* %21, i64 0
  store i32 1, i32* %22, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %23 = getelementptr inbounds i32, i32* %21, i64 1
  store i32 4, i32* %23, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %24 = getelementptr inbounds i32, i32* %21, i64 2
  store i32 5, i32* %24, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 3, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 3, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %27 = bitcast [3 x %struct.Bytes*]* %arr.data.2 to i8*
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %27, i8** %28, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %29 = bitcast i8* %27 to %struct.Bytes**
  %30 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %29, i64 0
  store %struct.Bytes* %coverage, %struct.Bytes** %30, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %31 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %29, i64 1
  store %struct.Bytes* %left, %struct.Bytes** %31, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %32 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %29, i64 2
  store %struct.Bytes* %right, %struct.Bytes** %32, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %33 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr, %struct.nish_array* %arr.hdr.1, %struct.nish_array* %arr.hdr.2)
  ret %struct.Bytes* %33
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @ranged(i32 noundef %value) #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [8 x i32], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 8, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 8, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [8 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 2, i32* %5, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 1, i32* %6, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 4, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %8 = getelementptr inbounds i32, i32* %4, i64 3
  store i32 6, i32* %8, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %9 = getelementptr inbounds i32, i32* %4, i64 4
  store i32 %value, i32* %9, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %10 = getelementptr inbounds i32, i32* %4, i64 5
  store i32 1, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %11 = getelementptr inbounds i32, i32* %4, i64 6
  store i32 99, i32* %11, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %12 = getelementptr inbounds i32, i32* %4, i64 7
  store i32 1, i32* %12, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %13 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr)
  ret %struct.Bytes* %13
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @none() #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [3 x i32], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 3, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 3, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [3 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 1, i32* %5, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 0, i32* %6, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 0, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %8 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr)
  ret %struct.Bytes* %8
}

define internal noundef nonnull align 8 i8* @showPairs(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font) #0 {
entry:
  %row.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %g.addr = alloca i32, align 4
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
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %row.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %3 = load i64, i64* %forof.idx, align 8
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_const_0_PAIRED, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = icmp ult i64 %3, %5
  br i1 %6, label %forof.body, label %forof.end

forof.body:
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_const_0_PAIRED, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %9 = bitcast i8* %8 to i32*
  %10 = getelementptr inbounds i32, i32* %9, i64 %3
  %11 = load i32, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  store i32 %11, i32* %g.addr, align 4
  %12 = load %struct.nish_array*, %struct.nish_array** %row.addr, align 8
  %13 = load i32, i32* %g.addr, align 4
  %14 = call i32 @nish.Font.kern(%struct.Font* %font, i32 %13, i32 1)
  %15 = call i8* @nish_str_from_i32(i32 %14)
  %16 = call i8* @nish_str_concat(i8* %15, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*))
  %17 = load i32, i32* %g.addr, align 4
  %18 = call i32 @nish.Font.kern(%struct.Font* %font, i32 1, i32 %17)
  %19 = call i8* @nish_str_from_i32(i32 %18)
  %20 = call i8* @nish_str_concat(i8* %16, i8* %19)
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  %22 = load i64, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 1
  %24 = load i64, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %25 = icmp eq i64 %22, %24
  br i1 %25, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %12, i64 8)
  br label %push.store

push.store:
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %28 = bitcast i8* %27 to i8**
  %29 = getelementptr inbounds i8*, i8** %28, i64 %22
  store i8* %20, i8** %29, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %30 = add i64 %22, 1
  store i64 %30, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %31 = trunc i64 %30 to i32
  br label %forof.inc

forof.inc:
  %32 = load i64, i64* %forof.idx, align 8
  %33 = add i64 %32, 1
  store i64 %33, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %34 = load %struct.nish_array*, %struct.nish_array** %row.addr, align 8
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 0
  %36 = load i64, i64* %35, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %37 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*) to i64*
  %38 = load i64, i64* %37, align 8
  %39 = sub i64 %36, 1
  %40 = mul i64 %38, %39
  %41 = icmp eq i64 %36, 0
  %42 = select i1 %41, i64 0, i64 %40
  store i64 %42, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %43 = load i64, i64* %join.at, align 8
  %44 = icmp ult i64 %43, %36
  br i1 %44, label %join.sum.body, label %join.copy

join.sum.body:
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 2
  %46 = load i8*, i8** %45, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %47 = bitcast i8* %46 to i8**
  %48 = getelementptr inbounds i8*, i8** %47, i64 %43
  %49 = load i8*, i8** %48, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %50 = load i64, i64* %join.total, align 8
  %51 = bitcast i8* %49 to i64*
  %52 = load i64, i64* %51, align 8
  %53 = add i64 %50, %52
  store i64 %53, i64* %join.total, align 8
  %54 = add i64 %43, 1
  store i64 %54, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %55 = load i64, i64* %join.total, align 8
  %56 = icmp ugt i64 %55, 2147483647
  %57 = add i64 %55, 9
  %58 = select i1 %56, i64 4611686018427387904, i64 %57
  %59 = call i8* @nish_alloc_struct(i64 %58)
  %60 = bitcast i8* %59 to i64*
  store i64 %55, i64* %60, align 8
  %61 = getelementptr inbounds i8, i8* %59, i64 8
  store i8* %61, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %62 = load i64, i64* %join.at, align 8
  %63 = icmp ult i64 %62, %36
  br i1 %63, label %join.part, label %join.end

join.part:
  %64 = load i8*, i8** %join.p, align 8
  %65 = icmp eq i64 %62, 0
  %66 = select i1 %65, i64 0, i64 %38
  %67 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %64, i8* %67, i64 %66, i1 false)
  %68 = getelementptr inbounds i8, i8* %64, i64 %66
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 2
  %70 = load i8*, i8** %69, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %71 = bitcast i8* %70 to i8**
  %72 = getelementptr inbounds i8*, i8** %71, i64 %62
  %73 = load i8*, i8** %72, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %74 = bitcast i8* %73 to i64*
  %75 = load i64, i64* %74, align 8
  %76 = getelementptr inbounds i8, i8* %73, i64 8
  %77 = icmp eq i64 %75, 1
  br i1 %77, label %join.byte, label %join.bulk

join.byte:
  %78 = load i8, i8* %76, align 1
  store i8 %78, i8* %68, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %68, i8* %76, i64 %75, i1 false)
  br label %join.next

join.next:
  %79 = getelementptr inbounds i8, i8* %68, i64 %75
  store i8* %79, i8** %join.p, align 8
  %80 = add i64 %62, 1
  store i64 %80, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %81 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %81, align 1
  ret i8* %59
}

define internal void @kerned(i8* noundef nonnull noalias readonly align 8 %title, %struct.Bytes* noundef nonnull readonly align 8 dereferenceable(8) nocapture %table) #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x %struct.Bytes*], align 8
  %0 = call %struct.Bytes* @segment(i32 1)
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %3 = bitcast [1 x %struct.Bytes*]* %arr.data to i8*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %5 = bitcast i8* %3 to %struct.Bytes**
  %6 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %5, i64 0
  store %struct.Bytes* %0, %struct.Bytes** %6, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %7 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr)
  %8 = call %struct.Tables* @plain(%struct.Bytes* %7)
  %9 = call %struct.Tables* @Tables.add(%struct.Tables* %8, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), %struct.Bytes* %table)
  %10 = call %struct.nish_array* @Tables.file(%struct.Tables* %9)
  call void @shown$fn.9.showPairs(i8* %title, %struct.nish_array* %10)
  ret void
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @allCovered() #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [5 x i32], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 5, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 5, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [5 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 2, i32* %5, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 1, i32* %6, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 1, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %8 = getelementptr inbounds i32, i32* %4, i64 3
  store i32 9, i32* %8, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %9 = getelementptr inbounds i32, i32* %4, i64 4
  store i32 0, i32* %9, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %10 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr)
  ret %struct.Bytes* %10
}

define internal noundef nonnull align 8 i8* @showThree(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font) #0 {
entry:
  %0 = call i32 @nish.Font.glyphOf(%struct.Font* %font, i32 2)
  %1 = call i8* @nish_str_from_i32(i32 %0)
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %3 = call i32 @nish.Font.glyphOf(%struct.Font* %font, i32 3)
  %4 = call i8* @nish_str_from_i32(i32 %3)
  %5 = call i8* @nish_str_concat(i8* %2, i8* %4)
  %6 = call i8* @nish_str_concat(i8* %5, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %7 = call i32 @nish.Font.glyphOf(%struct.Font* %font, i32 4)
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* %6, i8* %8)
  ret i8* %9
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @kernTable(i32 noundef %left, i32 noundef %right, i32 noundef %by) #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [10 x i32], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 10, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 10, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [10 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 0, i32* %5, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 20, i32* %6, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 1, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %8 = getelementptr inbounds i32, i32* %4, i64 3
  store i32 1, i32* %8, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %9 = getelementptr inbounds i32, i32* %4, i64 4
  store i32 0, i32* %9, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %10 = getelementptr inbounds i32, i32* %4, i64 5
  store i32 0, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %11 = getelementptr inbounds i32, i32* %4, i64 6
  store i32 0, i32* %11, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %12 = getelementptr inbounds i32, i32* %4, i64 7
  store i32 %left, i32* %12, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %13 = getelementptr inbounds i32, i32* %4, i64 8
  store i32 %right, i32* %13, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %14 = getelementptr inbounds i32, i32* %4, i64 9
  store i32 %by, i32* %14, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %15 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr)
  ret %struct.Bytes* %15
}

define internal void @maps() #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x %struct.Bytes*], align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [1 x %struct.Bytes*], align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [2 x %struct.Bytes*], align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [2 x %struct.Bytes*], align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [2 x %struct.Bytes*], align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [2 x %struct.Bytes*], align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [1 x %struct.Bytes*], align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [1 x %struct.Bytes*], align 8
  %arr.hdr.8 = alloca %struct.nish_array, align 8
  %arr.data.8 = alloca [1 x %struct.Bytes*], align 8
  %arr.hdr.9 = alloca %struct.nish_array, align 8
  %arr.data.9 = alloca [1 x %struct.Bytes*], align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.Bytes* @segment(i32 1)
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %3 = bitcast [1 x %struct.Bytes*]* %arr.data to i8*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %5 = bitcast i8* %3 to %struct.Bytes**
  %6 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %5, i64 0
  store %struct.Bytes* %0, %struct.Bytes** %6, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %7 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr)
  %8 = call %struct.Tables* @plain(%struct.Bytes* %7)
  %9 = call %struct.nish_array* @Tables.file(%struct.Tables* %8)
  call void @shown$fn.9.showCodes(i8* bitcast ({ i64, [22 x i8] }* @.str.12 to i8*), %struct.nish_array* %9)
  %10 = call %struct.Bytes* @group(i32 1)
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 1, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 1, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %13 = bitcast [1 x %struct.Bytes*]* %arr.data.1 to i8*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %13, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %15 = bitcast i8* %13 to %struct.Bytes**
  %16 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %15, i64 0
  store %struct.Bytes* %10, %struct.Bytes** %16, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %17 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.1)
  %18 = call %struct.Tables* @plain(%struct.Bytes* %17)
  %19 = call %struct.nish_array* @Tables.file(%struct.Tables* %18)
  call void @shown$fn.9.showCodes(i8* bitcast ({ i64, [20 x i8] }* @.str.13 to i8*), %struct.nish_array* %19)
  %20 = call %struct.Bytes* @group(i32 1)
  %21 = call %struct.Bytes* @group(i32 7)
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 2, i64* %22, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 2, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %24 = bitcast [2 x %struct.Bytes*]* %arr.data.2 to i8*
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %24, i8** %25, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %26 = bitcast i8* %24 to %struct.Bytes**
  %27 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %26, i64 0
  store %struct.Bytes* %20, %struct.Bytes** %27, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %28 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %26, i64 1
  store %struct.Bytes* %21, %struct.Bytes** %28, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %29 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.2)
  %30 = call %struct.Tables* @plain(%struct.Bytes* %29)
  %31 = call %struct.nish_array* @Tables.file(%struct.Tables* %30)
  call void @shown$fn.9.showCodes(i8* bitcast ({ i64, [27 x i8] }* @.str.14 to i8*), %struct.nish_array* %31)
  %32 = call %struct.Bytes* @segment(i32 1)
  %33 = call %struct.Bytes* @segment(i32 7)
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 2, i64* %34, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 2, i64* %35, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %36 = bitcast [2 x %struct.Bytes*]* %arr.data.3 to i8*
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %36, i8** %37, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %38 = bitcast i8* %36 to %struct.Bytes**
  %39 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %38, i64 0
  store %struct.Bytes* %32, %struct.Bytes** %39, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %40 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %38, i64 1
  store %struct.Bytes* %33, %struct.Bytes** %40, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %41 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.3)
  %42 = call %struct.Tables* @plain(%struct.Bytes* %41)
  %43 = call %struct.nish_array* @Tables.file(%struct.Tables* %42)
  call void @shown$fn.9.showCodes(i8* bitcast ({ i64, [29 x i8] }* @.str.15 to i8*), %struct.nish_array* %43)
  %44 = call %struct.Bytes* @group(i32 7)
  %45 = call %struct.Bytes* @segment(i32 1)
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 2, i64* %46, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 2, i64* %47, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %48 = bitcast [2 x %struct.Bytes*]* %arr.data.4 to i8*
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %48, i8** %49, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %50 = bitcast i8* %48 to %struct.Bytes**
  %51 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %50, i64 0
  store %struct.Bytes* %44, %struct.Bytes** %51, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %52 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %50, i64 1
  store %struct.Bytes* %45, %struct.Bytes** %52, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %53 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.4)
  %54 = call %struct.Tables* @plain(%struct.Bytes* %53)
  %55 = call %struct.nish_array* @Tables.file(%struct.Tables* %54)
  call void @shown$fn.9.showCodes(i8* bitcast ({ i64, [30 x i8] }* @.str.16 to i8*), %struct.nish_array* %55)
  %56 = call %struct.Bytes* @segment(i32 1)
  %57 = call %struct.Bytes* @group(i32 7)
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 2, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 2, i64* %59, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %60 = bitcast [2 x %struct.Bytes*]* %arr.data.5 to i8*
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %60, i8** %61, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %62 = bitcast i8* %60 to %struct.Bytes**
  %63 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %62, i64 0
  store %struct.Bytes* %56, %struct.Bytes** %63, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %64 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %62, i64 1
  store %struct.Bytes* %57, %struct.Bytes** %64, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %65 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.5)
  %66 = call %struct.Tables* @plain(%struct.Bytes* %65)
  %67 = call %struct.nish_array* @Tables.file(%struct.Tables* %66)
  call void @shown$fn.9.showCodes(i8* bitcast ({ i64, [30 x i8] }* @.str.17 to i8*), %struct.nish_array* %67)
  %68 = call %struct.Bytes* @lone(i32 40000, i32 25539)
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 1, i64* %69, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 1, i64* %70, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %71 = bitcast [1 x %struct.Bytes*]* %arr.data.6 to i8*
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %71, i8** %72, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %73 = bitcast i8* %71 to %struct.Bytes**
  %74 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %73, i64 0
  store %struct.Bytes* %68, %struct.Bytes** %74, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %75 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.6)
  %76 = call %struct.Tables* @plain(%struct.Bytes* %75)
  %77 = call %struct.nish_array* @Tables.file(%struct.Tables* %76)
  call void @shown$fn.11.maps$arrow0(i8* bitcast ({ i64, [19 x i8] }* @.str.18 to i8*), %struct.nish_array* %77)
  %78 = call %struct.Bytes* @listed()
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 1, i64* %79, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 1, i64* %80, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %81 = bitcast [1 x %struct.Bytes*]* %arr.data.7 to i8*
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %81, i8** %82, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %83 = bitcast i8* %81 to %struct.Bytes**
  %84 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %83, i64 0
  store %struct.Bytes* %78, %struct.Bytes** %84, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %85 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.7)
  %86 = call %struct.Tables* @plain(%struct.Bytes* %85)
  %87 = call %struct.nish_array* @Tables.file(%struct.Tables* %86)
  call void @shown$fn.9.showThree(i8* bitcast ({ i64, [31 x i8] }* @.str.19 to i8*), %struct.nish_array* %87)
  %88 = sub nsw i32 20, 3
  %89 = call %struct.Bytes* @segment(i32 %88)
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 1, i64* %90, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 1, i64* %91, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %92 = bitcast [1 x %struct.Bytes*]* %arr.data.8 to i8*
  %93 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %92, i8** %93, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %94 = bitcast i8* %92 to %struct.Bytes**
  %95 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %94, i64 0
  store %struct.Bytes* %89, %struct.Bytes** %95, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %96 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.8)
  %97 = call %struct.Tables* @plain(%struct.Bytes* %96)
  %98 = call %struct.nish_array* @Tables.file(%struct.Tables* %97)
  call void @shown$fn.9.showThree(i8* bitcast ({ i64, [28 x i8] }* @.str.20 to i8*), %struct.nish_array* %98)
  %99 = sub nsw i32 20, 1
  %100 = call %struct.Bytes* @group(i32 %99)
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 1, i64* %101, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %102 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 1, i64* %102, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %103 = bitcast [1 x %struct.Bytes*]* %arr.data.9 to i8*
  %104 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %103, i8** %104, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %105 = bitcast i8* %103 to %struct.Bytes**
  %106 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %105, i64 0
  store %struct.Bytes* %100, %struct.Bytes** %106, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %107 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.9)
  %108 = call %struct.Tables* @plain(%struct.Bytes* %107)
  %109 = call %struct.nish_array* @Tables.file(%struct.Tables* %108)
  call void @shown$fn.9.showThree(i8* bitcast ({ i64, [36 x i8] }* @.str.21 to i8*), %struct.nish_array* %109)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @pairs() #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [5 x i32], align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [6 x i32], align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [6 x i32], align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [5 x i32], align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [5 x i32], align 8
  %long.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [1 x i32], align 8
  %right.addr = alloca i32, align 4
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [6 x i32], align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [2 x i32], align 8
  %arr.hdr.8 = alloca %struct.nish_array, align 8
  %arr.data.8 = alloca [4 x i32], align 8
  %arr.hdr.9 = alloca %struct.nish_array, align 8
  %arr.data.9 = alloca [2 x %struct.Bytes*], align 8
  %arr.hdr.10 = alloca %struct.nish_array, align 8
  %arr.data.10 = alloca [6 x i32], align 8
  %arr.hdr.11 = alloca %struct.nish_array, align 8
  %arr.data.11 = alloca [2 x i32], align 8
  %arr.hdr.12 = alloca %struct.nish_array, align 8
  %arr.data.12 = alloca [5 x i32], align 8
  %arr.hdr.13 = alloca %struct.nish_array, align 8
  %arr.data.13 = alloca [2 x %struct.Bytes*], align 8
  %arr.hdr.14 = alloca %struct.nish_array, align 8
  %arr.data.14 = alloca [6 x i32], align 8
  %arr.hdr.15 = alloca %struct.nish_array, align 8
  %arr.data.15 = alloca [2 x i32], align 8
  %arr.hdr.16 = alloca %struct.nish_array, align 8
  %arr.data.16 = alloca [5 x i32], align 8
  %arr.hdr.17 = alloca %struct.nish_array, align 8
  %arr.data.17 = alloca [2 x %struct.Bytes*], align 8
  %arr.hdr.18 = alloca %struct.nish_array, align 8
  %arr.data.18 = alloca [6 x i32], align 8
  %arr.hdr.19 = alloca %struct.nish_array, align 8
  %arr.data.19 = alloca [2 x i32], align 8
  %arr.hdr.20 = alloca %struct.nish_array, align 8
  %arr.data.20 = alloca [5 x i32], align 8
  %arr.hdr.21 = alloca %struct.nish_array, align 8
  %arr.data.21 = alloca [2 x %struct.Bytes*], align 8
  %arr.hdr.22 = alloca %struct.nish_array, align 8
  %arr.data.22 = alloca [6 x i32], align 8
  %arr.hdr.23 = alloca %struct.nish_array, align 8
  %arr.data.23 = alloca [2 x i32], align 8
  %arr.hdr.24 = alloca %struct.nish_array, align 8
  %arr.data.24 = alloca [7 x i32], align 8
  %arr.hdr.25 = alloca %struct.nish_array, align 8
  %arr.data.25 = alloca [2 x %struct.Bytes*], align 8
  %arr.hdr.26 = alloca %struct.nish_array, align 8
  %arr.data.26 = alloca [16 x i32], align 8
  %arr.hdr.27 = alloca %struct.nish_array, align 8
  %arr.data.27 = alloca [3 x i32], align 8
  %arr.hdr.28 = alloca %struct.nish_array, align 8
  %arr.data.28 = alloca [3 x %struct.Bytes*], align 8
  %arr.hdr.29 = alloca %struct.nish_array, align 8
  %arr.data.29 = alloca [8 x i32], align 8
  %arr.hdr.30 = alloca %struct.nish_array, align 8
  %arr.data.30 = alloca [4 x i32], align 8
  %arr.hdr.31 = alloca %struct.nish_array, align 8
  %arr.data.31 = alloca [3 x i32], align 8
  %arr.hdr.32 = alloca %struct.nish_array, align 8
  %arr.data.32 = alloca [3 x i32], align 8
  %arr.hdr.33 = alloca %struct.nish_array, align 8
  %arr.data.33 = alloca [3 x i32], align 8
  %arr.hdr.34 = alloca %struct.nish_array, align 8
  %arr.data.34 = alloca [5 x i32], align 8
  %arr.hdr.35 = alloca %struct.nish_array, align 8
  %arr.data.35 = alloca [4 x %struct.Bytes*], align 8
  %arr.hdr.36 = alloca %struct.nish_array, align 8
  %arr.data.36 = alloca [1 x i8*], align 8
  %arr.hdr.37 = alloca %struct.nish_array, align 8
  %arr.data.37 = alloca [1 x %struct.nish_array*], align 8
  %arr.hdr.38 = alloca %struct.nish_array, align 8
  %arr.data.38 = alloca [1 x i8*], align 8
  %arr.hdr.39 = alloca %struct.nish_array, align 8
  %arr.data.39 = alloca [1 x %struct.nish_array*], align 8
  %arr.hdr.40 = alloca %struct.nish_array, align 8
  %arr.data.40 = alloca [1 x i8*], align 8
  %arr.hdr.41 = alloca %struct.nish_array, align 8
  %arr.data.41 = alloca [1 x %struct.nish_array*], align 8
  %arr.hdr.42 = alloca %struct.nish_array, align 8
  %arr.data.42 = alloca [2 x i8*], align 8
  %arr.hdr.43 = alloca %struct.nish_array, align 8
  %arr.data.43 = alloca [2 x %struct.nish_array*], align 8
  %arr.hdr.44 = alloca %struct.nish_array, align 8
  %arr.data.44 = alloca [2 x i8*], align 8
  %arr.hdr.45 = alloca %struct.nish_array, align 8
  %arr.data.45 = alloca [2 x %struct.nish_array*], align 8
  %short.addr = alloca i32, align 4
  %arr.hdr.46 = alloca %struct.nish_array, align 8
  %arr.data.46 = alloca [1 x %struct.Bytes*], align 8
  %twice.addr = alloca %struct.Bytes*, align 8
  %arr.hdr.47 = alloca %struct.nish_array, align 8
  %arr.data.47 = alloca [2 x i32], align 8
  %arr.hdr.48 = alloca %struct.nish_array, align 8
  %arr.data.48 = alloca [1 x %struct.Bytes*], align 8
  %both.addr = alloca %struct.Tables*, align 8
  %arr.hdr.49 = alloca %struct.nish_array, align 8
  %arr.data.49 = alloca [1 x %struct.Bytes*], align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.Bytes* @ranged(i32 1)
  %1 = call %struct.Bytes* @none()
  %2 = call %struct.Bytes* @none()
  %3 = call %struct.Bytes* @classes(%struct.Bytes* %0, %struct.Bytes* %1, %struct.Bytes* %2)
  %4 = call %struct.Bytes* @one(%struct.Bytes* %3)
  call void @kerned(i8* bitcast ({ i64, [19 x i8] }* @.str.22 to i8*), %struct.Bytes* %4)
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 5, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 5, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %7 = bitcast [5 x i32]* %arr.data to i8*
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %9 = bitcast i8* %7 to i32*
  %10 = getelementptr inbounds i32, i32* %9, i64 0
  store i32 3, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %11 = getelementptr inbounds i32, i32* %9, i64 1
  store i32 1, i32* %11, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %12 = getelementptr inbounds i32, i32* %9, i64 2
  store i32 4, i32* %12, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %13 = getelementptr inbounds i32, i32* %9, i64 3
  store i32 6, i32* %13, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %14 = getelementptr inbounds i32, i32* %9, i64 4
  store i32 1, i32* %14, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %15 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr)
  %16 = call %struct.Bytes* @none()
  %17 = call %struct.Bytes* @none()
  %18 = call %struct.Bytes* @classes(%struct.Bytes* %15, %struct.Bytes* %16, %struct.Bytes* %17)
  %19 = call %struct.Bytes* @one(%struct.Bytes* %18)
  call void @kerned(i8* bitcast ({ i64, [21 x i8] }* @.str.23 to i8*), %struct.Bytes* %19)
  %20 = call %struct.Bytes* @covers(i32 5)
  %21 = call %struct.Bytes* @none()
  %22 = call %struct.Bytes* @none()
  %23 = call %struct.Bytes* @classes(%struct.Bytes* %20, %struct.Bytes* %21, %struct.Bytes* %22)
  %24 = call %struct.Bytes* @one(%struct.Bytes* %23)
  call void @kerned(i8* bitcast ({ i64, [28 x i8] }* @.str.24 to i8*), %struct.Bytes* %24)
  %25 = call %struct.Bytes* @allCovered()
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 6, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 6, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %28 = bitcast [6 x i32]* %arr.data.1 to i8*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %28, i8** %29, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %30 = bitcast i8* %28 to i32*
  %31 = getelementptr inbounds i32, i32* %30, i64 0
  store i32 1, i32* %31, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %32 = getelementptr inbounds i32, i32* %30, i64 1
  store i32 5, i32* %32, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %33 = getelementptr inbounds i32, i32* %30, i64 2
  store i32 2, i32* %33, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %34 = getelementptr inbounds i32, i32* %30, i64 3
  store i32 1, i32* %34, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %35 = getelementptr inbounds i32, i32* %30, i64 4
  store i32 1, i32* %35, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %36 = getelementptr inbounds i32, i32* %30, i64 5
  store i32 1, i32* %36, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %37 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.1)
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 6, i64* %38, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 6, i64* %39, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %40 = bitcast [6 x i32]* %arr.data.2 to i8*
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %40, i8** %41, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %42 = bitcast i8* %40 to i32*
  %43 = getelementptr inbounds i32, i32* %42, i64 0
  store i32 1, i32* %43, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %44 = getelementptr inbounds i32, i32* %42, i64 1
  store i32 5, i32* %44, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %45 = getelementptr inbounds i32, i32* %42, i64 2
  store i32 2, i32* %45, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %46 = getelementptr inbounds i32, i32* %42, i64 3
  store i32 1, i32* %46, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %47 = getelementptr inbounds i32, i32* %42, i64 4
  store i32 1, i32* %47, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %48 = getelementptr inbounds i32, i32* %42, i64 5
  store i32 1, i32* %48, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %49 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.2)
  %50 = call %struct.Bytes* @classes(%struct.Bytes* %25, %struct.Bytes* %37, %struct.Bytes* %49)
  %51 = call %struct.Bytes* @one(%struct.Bytes* %50)
  call void @kerned(i8* bitcast ({ i64, [17 x i8] }* @.str.25 to i8*), %struct.Bytes* %51)
  %52 = call %struct.Bytes* @allCovered()
  %53 = call %struct.Bytes* @ranged(i32 1)
  %54 = call %struct.Bytes* @ranged(i32 1)
  %55 = call %struct.Bytes* @classes(%struct.Bytes* %52, %struct.Bytes* %53, %struct.Bytes* %54)
  %56 = call %struct.Bytes* @one(%struct.Bytes* %55)
  call void @kerned(i8* bitcast ({ i64, [17 x i8] }* @.str.26 to i8*), %struct.Bytes* %56)
  %57 = call %struct.Bytes* @allCovered()
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 5, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 5, i64* %59, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %60 = bitcast [5 x i32]* %arr.data.3 to i8*
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %60, i8** %61, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %62 = bitcast i8* %60 to i32*
  %63 = getelementptr inbounds i32, i32* %62, i64 0
  store i32 3, i32* %63, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %64 = getelementptr inbounds i32, i32* %62, i64 1
  store i32 1, i32* %64, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %65 = getelementptr inbounds i32, i32* %62, i64 2
  store i32 4, i32* %65, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %66 = getelementptr inbounds i32, i32* %62, i64 3
  store i32 6, i32* %66, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %67 = getelementptr inbounds i32, i32* %62, i64 4
  store i32 1, i32* %67, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %68 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.3)
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 5, i64* %69, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 5, i64* %70, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %71 = bitcast [5 x i32]* %arr.data.4 to i8*
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %71, i8** %72, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %73 = bitcast i8* %71 to i32*
  %74 = getelementptr inbounds i32, i32* %73, i64 0
  store i32 3, i32* %74, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %75 = getelementptr inbounds i32, i32* %73, i64 1
  store i32 1, i32* %75, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %76 = getelementptr inbounds i32, i32* %73, i64 2
  store i32 4, i32* %76, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %77 = getelementptr inbounds i32, i32* %73, i64 3
  store i32 6, i32* %77, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %78 = getelementptr inbounds i32, i32* %73, i64 4
  store i32 1, i32* %78, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %79 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.4)
  %80 = call %struct.Bytes* @classes(%struct.Bytes* %57, %struct.Bytes* %68, %struct.Bytes* %79)
  %81 = call %struct.Bytes* @one(%struct.Bytes* %80)
  call void @kerned(i8* bitcast ({ i64, [20 x i8] }* @.str.27 to i8*), %struct.Bytes* %81)
  %82 = call %struct.Bytes* @allCovered()
  %83 = call %struct.Bytes* @ranged(i32 2)
  %84 = call %struct.Bytes* @ranged(i32 2)
  %85 = call %struct.Bytes* @classes(%struct.Bytes* %82, %struct.Bytes* %83, %struct.Bytes* %84)
  %86 = call %struct.Bytes* @one(%struct.Bytes* %85)
  call void @kerned(i8* bitcast ({ i64, [38 x i8] }* @.str.28 to i8*), %struct.Bytes* %86)
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 1, i64* %87, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %88 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 1, i64* %88, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %89 = bitcast [1 x i32]* %arr.data.5 to i8*
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %89, i8** %90, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %91 = bitcast i8* %89 to i32*
  %92 = getelementptr inbounds i32, i32* %91, i64 0
  store i32 12, i32* %92, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  store %struct.nish_array* %arr.hdr.5, %struct.nish_array** %long.addr, align 8
  store i32 1, i32* %right.addr, align 4
  br label %for.cond

for.cond:
  %93 = load i32, i32* %right.addr, align 4
  %94 = icmp sle i32 %93, 12
  br i1 %94, label %for.body, label %for.end

for.body:
  %95 = load %struct.nish_array*, %struct.nish_array** %long.addr, align 8
  %96 = load i32, i32* %right.addr, align 4
  %97 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %95, i64 0, i32 0
  %98 = load i64, i64* %97, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %99 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %95, i64 0, i32 1
  %100 = load i64, i64* %99, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %101 = icmp eq i64 %98, %100
  br i1 %101, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %95, i64 4)
  br label %push.store

push.store:
  %102 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %95, i64 0, i32 2
  %103 = load i8*, i8** %102, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %104 = bitcast i8* %103 to i32*
  %105 = getelementptr inbounds i32, i32* %104, i64 %98
  store i32 %96, i32* %105, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %106 = add i64 %98, 1
  store i64 %106, i64* %97, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %107 = trunc i64 %106 to i32
  %108 = load %struct.nish_array*, %struct.nish_array** %long.addr, align 8
  %109 = load i32, i32* %right.addr, align 4
  %110 = mul nsw i32 %109, 10
  %111 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %108, i64 0, i32 0
  %112 = load i64, i64* %111, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %113 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %108, i64 0, i32 1
  %114 = load i64, i64* %113, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %115 = icmp eq i64 %112, %114
  br i1 %115, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %108, i64 4)
  br label %push.store.1

push.store.1:
  %116 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %108, i64 0, i32 2
  %117 = load i8*, i8** %116, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %118 = bitcast i8* %117 to i32*
  %119 = getelementptr inbounds i32, i32* %118, i64 %112
  store i32 %110, i32* %119, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %120 = add i64 %112, 1
  store i64 %120, i64* %111, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %121 = trunc i64 %120 to i32
  br label %for.inc

for.inc:
  %122 = load i32, i32* %right.addr, align 4
  %123 = add nsw i32 %122, 1
  store i32 %123, i32* %right.addr, align 4
  br label %for.cond

for.end:
  %124 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 6, i64* %124, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %125 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 6, i64* %125, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %126 = bitcast [6 x i32]* %arr.data.6 to i8*
  %127 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %126, i8** %127, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %128 = bitcast i8* %126 to i32*
  %129 = getelementptr inbounds i32, i32* %128, i64 0
  store i32 1, i32* %129, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %130 = getelementptr inbounds i32, i32* %128, i64 1
  store i32 0, i32* %130, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %131 = getelementptr inbounds i32, i32* %128, i64 2
  store i32 4, i32* %131, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %132 = getelementptr inbounds i32, i32* %128, i64 3
  store i32 0, i32* %132, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %133 = getelementptr inbounds i32, i32* %128, i64 4
  store i32 1, i32* %133, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %134 = getelementptr inbounds i32, i32* %128, i64 5
  store i32 0, i32* %134, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %135 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 2, i64* %135, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %136 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 2, i64* %136, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %137 = bitcast [2 x i32]* %arr.data.7 to i8*
  %138 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %137, i8** %138, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %139 = bitcast i8* %137 to i32*
  %140 = getelementptr inbounds i32, i32* %139, i64 0
  store i32 5, i32* %140, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %141 = getelementptr inbounds i32, i32* %139, i64 1
  store i32 1, i32* %141, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %142 = load %struct.nish_array*, %struct.nish_array** %long.addr, align 8
  %143 = call %struct.Bytes* @words(%struct.nish_array* %142)
  %144 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 4, i64* %144, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %145 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 4, i64* %145, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %146 = bitcast [4 x i32]* %arr.data.8 to i8*
  %147 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %146, i8** %147, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %148 = bitcast i8* %146 to i32*
  %149 = getelementptr inbounds i32, i32* %148, i64 0
  store i32 1, i32* %149, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %150 = getelementptr inbounds i32, i32* %148, i64 1
  store i32 2, i32* %150, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %151 = getelementptr inbounds i32, i32* %148, i64 2
  store i32 1, i32* %151, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %152 = getelementptr inbounds i32, i32* %148, i64 3
  store i32 4, i32* %152, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %153 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.8)
  %154 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 2, i64* %154, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %155 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 2, i64* %155, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %156 = bitcast [2 x %struct.Bytes*]* %arr.data.9 to i8*
  %157 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %156, i8** %157, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %158 = bitcast i8* %156 to %struct.Bytes**
  %159 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %158, i64 0
  store %struct.Bytes* %143, %struct.Bytes** %159, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %160 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %158, i64 1
  store %struct.Bytes* %153, %struct.Bytes** %160, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %161 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr.6, %struct.nish_array* %arr.hdr.7, %struct.nish_array* %arr.hdr.9)
  %162 = call %struct.Bytes* @one(%struct.Bytes* %161)
  call void @kerned(i8* bitcast ({ i64, [33 x i8] }* @.str.29 to i8*), %struct.Bytes* %162)
  %163 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 0
  store i64 6, i64* %163, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %164 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 1
  store i64 6, i64* %164, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %165 = bitcast [6 x i32]* %arr.data.10 to i8*
  %166 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 2
  store i8* %165, i8** %166, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %167 = bitcast i8* %165 to i32*
  %168 = getelementptr inbounds i32, i32* %167, i64 0
  store i32 1, i32* %168, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %169 = getelementptr inbounds i32, i32* %167, i64 1
  store i32 0, i32* %169, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %170 = getelementptr inbounds i32, i32* %167, i64 2
  store i32 4, i32* %170, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %171 = getelementptr inbounds i32, i32* %167, i64 3
  store i32 0, i32* %171, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %172 = getelementptr inbounds i32, i32* %167, i64 4
  store i32 1, i32* %172, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %173 = getelementptr inbounds i32, i32* %167, i64 5
  store i32 0, i32* %173, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %174 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 0
  store i64 2, i64* %174, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %175 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 1
  store i64 2, i64* %175, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %176 = bitcast [2 x i32]* %arr.data.11 to i8*
  %177 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 2
  store i8* %176, i8** %177, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %178 = bitcast i8* %176 to i32*
  %179 = getelementptr inbounds i32, i32* %178, i64 0
  store i32 5, i32* %179, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %180 = getelementptr inbounds i32, i32* %178, i64 1
  store i32 1, i32* %180, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %181 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 0
  store i64 5, i64* %181, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %182 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 1
  store i64 5, i64* %182, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %183 = bitcast [5 x i32]* %arr.data.12 to i8*
  %184 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 2
  store i8* %183, i8** %184, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %185 = bitcast i8* %183 to i32*
  %186 = getelementptr inbounds i32, i32* %185, i64 0
  store i32 1, i32* %186, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %187 = getelementptr inbounds i32, i32* %185, i64 1
  store i32 5, i32* %187, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %188 = getelementptr inbounds i32, i32* %185, i64 2
  store i32 50, i32* %188, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %189 = getelementptr inbounds i32, i32* %185, i64 3
  store i32 7, i32* %189, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %190 = getelementptr inbounds i32, i32* %185, i64 4
  store i32 70, i32* %190, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %191 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.12)
  %192 = call %struct.Bytes* @covers(i32 1)
  %193 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 0
  store i64 2, i64* %193, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %194 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 1
  store i64 2, i64* %194, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %195 = bitcast [2 x %struct.Bytes*]* %arr.data.13 to i8*
  %196 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 2
  store i8* %195, i8** %196, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %197 = bitcast i8* %195 to %struct.Bytes**
  %198 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %197, i64 0
  store %struct.Bytes* %191, %struct.Bytes** %198, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %199 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %197, i64 1
  store %struct.Bytes* %192, %struct.Bytes** %199, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %200 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr.10, %struct.nish_array* %arr.hdr.11, %struct.nish_array* %arr.hdr.13)
  %201 = call %struct.Bytes* @one(%struct.Bytes* %200)
  call void @kerned(i8* bitcast ({ i64, [19 x i8] }* @.str.30 to i8*), %struct.Bytes* %201)
  %202 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 0
  store i64 6, i64* %202, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %203 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 1
  store i64 6, i64* %203, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %204 = bitcast [6 x i32]* %arr.data.14 to i8*
  %205 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 2
  store i8* %204, i8** %205, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %206 = bitcast i8* %204 to i32*
  %207 = getelementptr inbounds i32, i32* %206, i64 0
  store i32 1, i32* %207, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %208 = getelementptr inbounds i32, i32* %206, i64 1
  store i32 0, i32* %208, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %209 = getelementptr inbounds i32, i32* %206, i64 2
  store i32 7, i32* %209, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %210 = getelementptr inbounds i32, i32* %206, i64 3
  store i32 0, i32* %210, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %211 = getelementptr inbounds i32, i32* %206, i64 4
  store i32 1, i32* %211, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %212 = getelementptr inbounds i32, i32* %206, i64 5
  store i32 0, i32* %212, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %213 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 0
  store i64 2, i64* %213, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %214 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 1
  store i64 2, i64* %214, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %215 = bitcast [2 x i32]* %arr.data.15 to i8*
  %216 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 2
  store i8* %215, i8** %216, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %217 = bitcast i8* %215 to i32*
  %218 = getelementptr inbounds i32, i32* %217, i64 0
  store i32 5, i32* %218, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %219 = getelementptr inbounds i32, i32* %217, i64 1
  store i32 1, i32* %219, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %220 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 0
  store i64 5, i64* %220, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %221 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 1
  store i64 5, i64* %221, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %222 = bitcast [5 x i32]* %arr.data.16 to i8*
  %223 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 2
  store i8* %222, i8** %223, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %224 = bitcast i8* %222 to i32*
  %225 = getelementptr inbounds i32, i32* %224, i64 0
  store i32 1, i32* %225, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %226 = getelementptr inbounds i32, i32* %224, i64 1
  store i32 4, i32* %226, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %227 = getelementptr inbounds i32, i32* %224, i64 2
  store i32 1, i32* %227, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %228 = getelementptr inbounds i32, i32* %224, i64 3
  store i32 2, i32* %228, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %229 = getelementptr inbounds i32, i32* %224, i64 4
  store i32 40, i32* %229, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %230 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.16)
  %231 = call %struct.Bytes* @covers(i32 1)
  %232 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 0
  store i64 2, i64* %232, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %233 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 1
  store i64 2, i64* %233, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %234 = bitcast [2 x %struct.Bytes*]* %arr.data.17 to i8*
  %235 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 2
  store i8* %234, i8** %235, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %236 = bitcast i8* %234 to %struct.Bytes**
  %237 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %236, i64 0
  store %struct.Bytes* %230, %struct.Bytes** %237, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %238 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %236, i64 1
  store %struct.Bytes* %231, %struct.Bytes** %238, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %239 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr.14, %struct.nish_array* %arr.hdr.15, %struct.nish_array* %arr.hdr.17)
  %240 = call %struct.Bytes* @one(%struct.Bytes* %239)
  call void @kerned(i8* bitcast ({ i64, [31 x i8] }* @.str.31 to i8*), %struct.Bytes* %240)
  %241 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.18, i64 0, i32 0
  store i64 6, i64* %241, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %242 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.18, i64 0, i32 1
  store i64 6, i64* %242, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %243 = bitcast [6 x i32]* %arr.data.18 to i8*
  %244 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.18, i64 0, i32 2
  store i8* %243, i8** %244, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %245 = bitcast i8* %243 to i32*
  %246 = getelementptr inbounds i32, i32* %245, i64 0
  store i32 1, i32* %246, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %247 = getelementptr inbounds i32, i32* %245, i64 1
  store i32 0, i32* %247, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %248 = getelementptr inbounds i32, i32* %245, i64 2
  store i32 1, i32* %248, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %249 = getelementptr inbounds i32, i32* %245, i64 3
  store i32 0, i32* %249, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %250 = getelementptr inbounds i32, i32* %245, i64 4
  store i32 1, i32* %250, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %251 = getelementptr inbounds i32, i32* %245, i64 5
  store i32 0, i32* %251, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %252 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.19, i64 0, i32 0
  store i64 2, i64* %252, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %253 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.19, i64 0, i32 1
  store i64 2, i64* %253, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %254 = bitcast [2 x i32]* %arr.data.19 to i8*
  %255 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.19, i64 0, i32 2
  store i8* %254, i8** %255, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %256 = bitcast i8* %254 to i32*
  %257 = getelementptr inbounds i32, i32* %256, i64 0
  store i32 5, i32* %257, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %258 = getelementptr inbounds i32, i32* %256, i64 1
  store i32 1, i32* %258, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %259 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.20, i64 0, i32 0
  store i64 5, i64* %259, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %260 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.20, i64 0, i32 1
  store i64 5, i64* %260, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %261 = bitcast [5 x i32]* %arr.data.20 to i8*
  %262 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.20, i64 0, i32 2
  store i8* %261, i8** %262, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %263 = bitcast i8* %261 to i32*
  %264 = getelementptr inbounds i32, i32* %263, i64 0
  store i32 2, i32* %264, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %265 = getelementptr inbounds i32, i32* %263, i64 1
  store i32 4, i32* %265, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %266 = getelementptr inbounds i32, i32* %263, i64 2
  store i32 9, i32* %266, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %267 = getelementptr inbounds i32, i32* %263, i64 3
  store i32 5, i32* %267, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %268 = getelementptr inbounds i32, i32* %263, i64 4
  store i32 9, i32* %268, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %269 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.20)
  %270 = call %struct.Bytes* @covers(i32 1)
  %271 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.21, i64 0, i32 0
  store i64 2, i64* %271, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %272 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.21, i64 0, i32 1
  store i64 2, i64* %272, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %273 = bitcast [2 x %struct.Bytes*]* %arr.data.21 to i8*
  %274 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.21, i64 0, i32 2
  store i8* %273, i8** %274, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %275 = bitcast i8* %273 to %struct.Bytes**
  %276 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %275, i64 0
  store %struct.Bytes* %269, %struct.Bytes** %276, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %277 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %275, i64 1
  store %struct.Bytes* %270, %struct.Bytes** %277, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %278 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr.18, %struct.nish_array* %arr.hdr.19, %struct.nish_array* %arr.hdr.21)
  %279 = call %struct.Bytes* @one(%struct.Bytes* %278)
  call void @kerned(i8* bitcast ({ i64, [23 x i8] }* @.str.32 to i8*), %struct.Bytes* %279)
  %280 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.22, i64 0, i32 0
  store i64 6, i64* %280, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %281 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.22, i64 0, i32 1
  store i64 6, i64* %281, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %282 = bitcast [6 x i32]* %arr.data.22 to i8*
  %283 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.22, i64 0, i32 2
  store i8* %282, i8** %283, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %284 = bitcast i8* %282 to i32*
  %285 = getelementptr inbounds i32, i32* %284, i64 0
  store i32 1, i32* %285, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %286 = getelementptr inbounds i32, i32* %284, i64 1
  store i32 0, i32* %286, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %287 = getelementptr inbounds i32, i32* %284, i64 2
  store i32 4, i32* %287, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %288 = getelementptr inbounds i32, i32* %284, i64 3
  store i32 1, i32* %288, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %289 = getelementptr inbounds i32, i32* %284, i64 4
  store i32 1, i32* %289, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %290 = getelementptr inbounds i32, i32* %284, i64 5
  store i32 0, i32* %290, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %291 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.23, i64 0, i32 0
  store i64 2, i64* %291, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %292 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.23, i64 0, i32 1
  store i64 2, i64* %292, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %293 = bitcast [2 x i32]* %arr.data.23 to i8*
  %294 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.23, i64 0, i32 2
  store i8* %293, i8** %294, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %295 = bitcast i8* %293 to i32*
  %296 = getelementptr inbounds i32, i32* %295, i64 0
  store i32 5, i32* %296, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %297 = getelementptr inbounds i32, i32* %295, i64 1
  store i32 1, i32* %297, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %298 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.24, i64 0, i32 0
  store i64 7, i64* %298, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %299 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.24, i64 0, i32 1
  store i64 7, i64* %299, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %300 = bitcast [7 x i32]* %arr.data.24 to i8*
  %301 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.24, i64 0, i32 2
  store i8* %300, i8** %301, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %302 = bitcast i8* %300 to i32*
  %303 = getelementptr inbounds i32, i32* %302, i64 0
  store i32 2, i32* %303, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %304 = getelementptr inbounds i32, i32* %302, i64 1
  store i32 4, i32* %304, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %305 = getelementptr inbounds i32, i32* %302, i64 2
  store i32 40, i32* %305, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %306 = getelementptr inbounds i32, i32* %302, i64 3
  store i32 1, i32* %306, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %307 = getelementptr inbounds i32, i32* %302, i64 4
  store i32 5, i32* %307, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %308 = getelementptr inbounds i32, i32* %302, i64 5
  store i32 50, i32* %308, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %309 = getelementptr inbounds i32, i32* %302, i64 6
  store i32 2, i32* %309, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %310 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.24)
  %311 = call %struct.Bytes* @covers(i32 1)
  %312 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.25, i64 0, i32 0
  store i64 2, i64* %312, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %313 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.25, i64 0, i32 1
  store i64 2, i64* %313, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %314 = bitcast [2 x %struct.Bytes*]* %arr.data.25 to i8*
  %315 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.25, i64 0, i32 2
  store i8* %314, i8** %315, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %316 = bitcast i8* %314 to %struct.Bytes**
  %317 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %316, i64 0
  store %struct.Bytes* %310, %struct.Bytes** %317, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %318 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %316, i64 1
  store %struct.Bytes* %311, %struct.Bytes** %318, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %319 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr.22, %struct.nish_array* %arr.hdr.23, %struct.nish_array* %arr.hdr.25)
  %320 = call %struct.Bytes* @one(%struct.Bytes* %319)
  call void @kerned(i8* bitcast ({ i64, [28 x i8] }* @.str.33 to i8*), %struct.Bytes* %320)
  %321 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.26, i64 0, i32 0
  store i64 16, i64* %321, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %322 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.26, i64 0, i32 1
  store i64 16, i64* %322, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %323 = bitcast [16 x i32]* %arr.data.26 to i8*
  %324 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.26, i64 0, i32 2
  store i8* %323, i8** %324, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %325 = bitcast i8* %323 to i32*
  %326 = getelementptr inbounds i32, i32* %325, i64 0
  store i32 2, i32* %326, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %327 = getelementptr inbounds i32, i32* %325, i64 1
  store i32 0, i32* %327, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %328 = getelementptr inbounds i32, i32* %325, i64 2
  store i32 4, i32* %328, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %329 = getelementptr inbounds i32, i32* %325, i64 3
  store i32 1, i32* %329, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %330 = getelementptr inbounds i32, i32* %325, i64 4
  store i32 0, i32* %330, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %331 = getelementptr inbounds i32, i32* %325, i64 5
  store i32 0, i32* %331, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %332 = getelementptr inbounds i32, i32* %325, i64 6
  store i32 2, i32* %332, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %333 = getelementptr inbounds i32, i32* %325, i64 7
  store i32 2, i32* %333, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %334 = getelementptr inbounds i32, i32* %325, i64 8
  store i32 11, i32* %334, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %335 = getelementptr inbounds i32, i32* %325, i64 9
  store i32 1, i32* %335, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %336 = getelementptr inbounds i32, i32* %325, i64 10
  store i32 12, i32* %336, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %337 = getelementptr inbounds i32, i32* %325, i64 11
  store i32 2, i32* %337, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %338 = getelementptr inbounds i32, i32* %325, i64 12
  store i32 21, i32* %338, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %339 = getelementptr inbounds i32, i32* %325, i64 13
  store i32 3, i32* %339, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %340 = getelementptr inbounds i32, i32* %325, i64 14
  store i32 22, i32* %340, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %341 = getelementptr inbounds i32, i32* %325, i64 15
  store i32 4, i32* %341, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %342 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.27, i64 0, i32 0
  store i64 3, i64* %342, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %343 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.27, i64 0, i32 1
  store i64 3, i64* %343, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %344 = bitcast [3 x i32]* %arr.data.27 to i8*
  %345 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.27, i64 0, i32 2
  store i8* %344, i8** %345, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %346 = bitcast i8* %344 to i32*
  %347 = getelementptr inbounds i32, i32* %346, i64 0
  store i32 1, i32* %347, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %348 = getelementptr inbounds i32, i32* %346, i64 1
  store i32 4, i32* %348, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %349 = getelementptr inbounds i32, i32* %346, i64 2
  store i32 5, i32* %349, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %350 = call %struct.Bytes* @allCovered()
  %351 = call %struct.Bytes* @ranged(i32 1)
  %352 = call %struct.Bytes* @ranged(i32 1)
  %353 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.28, i64 0, i32 0
  store i64 3, i64* %353, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %354 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.28, i64 0, i32 1
  store i64 3, i64* %354, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %355 = bitcast [3 x %struct.Bytes*]* %arr.data.28 to i8*
  %356 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.28, i64 0, i32 2
  store i8* %355, i8** %356, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %357 = bitcast i8* %355 to %struct.Bytes**
  %358 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %357, i64 0
  store %struct.Bytes* %350, %struct.Bytes** %358, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %359 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %357, i64 1
  store %struct.Bytes* %351, %struct.Bytes** %359, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %360 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %357, i64 2
  store %struct.Bytes* %352, %struct.Bytes** %360, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %361 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr.26, %struct.nish_array* %arr.hdr.27, %struct.nish_array* %arr.hdr.28)
  %362 = call %struct.Bytes* @one(%struct.Bytes* %361)
  call void @kerned(i8* bitcast ({ i64, [41 x i8] }* @.str.34 to i8*), %struct.Bytes* %362)
  %363 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.29, i64 0, i32 0
  store i64 8, i64* %363, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %364 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.29, i64 0, i32 1
  store i64 8, i64* %364, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %365 = bitcast [8 x i32]* %arr.data.29 to i8*
  %366 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.29, i64 0, i32 2
  store i8* %365, i8** %366, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %367 = bitcast i8* %365 to i32*
  %368 = getelementptr inbounds i32, i32* %367, i64 0
  store i32 1, i32* %368, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %369 = getelementptr inbounds i32, i32* %367, i64 1
  store i32 0, i32* %369, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %370 = getelementptr inbounds i32, i32* %367, i64 2
  store i32 4, i32* %370, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %371 = getelementptr inbounds i32, i32* %367, i64 3
  store i32 0, i32* %371, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %372 = getelementptr inbounds i32, i32* %367, i64 4
  store i32 3, i32* %372, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %373 = getelementptr inbounds i32, i32* %367, i64 5
  store i32 0, i32* %373, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %374 = getelementptr inbounds i32, i32* %367, i64 6
  store i32 0, i32* %374, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %375 = getelementptr inbounds i32, i32* %367, i64 7
  store i32 0, i32* %375, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %376 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.30, i64 0, i32 0
  store i64 4, i64* %376, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %377 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.30, i64 0, i32 1
  store i64 4, i64* %377, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %378 = bitcast [4 x i32]* %arr.data.30 to i8*
  %379 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.30, i64 0, i32 2
  store i8* %378, i8** %379, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %380 = bitcast i8* %378 to i32*
  %381 = getelementptr inbounds i32, i32* %380, i64 0
  store i32 5, i32* %381, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %382 = getelementptr inbounds i32, i32* %380, i64 1
  store i32 6, i32* %382, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %383 = getelementptr inbounds i32, i32* %380, i64 2
  store i32 7, i32* %383, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %384 = getelementptr inbounds i32, i32* %380, i64 3
  store i32 1, i32* %384, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %385 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.31, i64 0, i32 0
  store i64 3, i64* %385, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %386 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.31, i64 0, i32 1
  store i64 3, i64* %386, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %387 = bitcast [3 x i32]* %arr.data.31 to i8*
  %388 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.31, i64 0, i32 2
  store i8* %387, i8** %388, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %389 = bitcast i8* %387 to i32*
  %390 = getelementptr inbounds i32, i32* %389, i64 0
  store i32 1, i32* %390, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %391 = getelementptr inbounds i32, i32* %389, i64 1
  store i32 1, i32* %391, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %392 = getelementptr inbounds i32, i32* %389, i64 2
  store i32 40, i32* %392, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %393 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.31)
  %394 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.32, i64 0, i32 0
  store i64 3, i64* %394, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %395 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.32, i64 0, i32 1
  store i64 3, i64* %395, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %396 = bitcast [3 x i32]* %arr.data.32 to i8*
  %397 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.32, i64 0, i32 2
  store i8* %396, i8** %397, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %398 = bitcast i8* %396 to i32*
  %399 = getelementptr inbounds i32, i32* %398, i64 0
  store i32 1, i32* %399, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %400 = getelementptr inbounds i32, i32* %398, i64 1
  store i32 1, i32* %400, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %401 = getelementptr inbounds i32, i32* %398, i64 2
  store i32 50, i32* %401, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %402 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.32)
  %403 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.33, i64 0, i32 0
  store i64 3, i64* %403, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %404 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.33, i64 0, i32 1
  store i64 3, i64* %404, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %405 = bitcast [3 x i32]* %arr.data.33 to i8*
  %406 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.33, i64 0, i32 2
  store i8* %405, i8** %406, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %407 = bitcast i8* %405 to i32*
  %408 = getelementptr inbounds i32, i32* %407, i64 0
  store i32 1, i32* %408, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %409 = getelementptr inbounds i32, i32* %407, i64 1
  store i32 1, i32* %409, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %410 = getelementptr inbounds i32, i32* %407, i64 2
  store i32 60, i32* %410, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %411 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.33)
  %412 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.34, i64 0, i32 0
  store i64 5, i64* %412, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %413 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.34, i64 0, i32 1
  store i64 5, i64* %413, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %414 = bitcast [5 x i32]* %arr.data.34 to i8*
  %415 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.34, i64 0, i32 2
  store i8* %414, i8** %415, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %416 = bitcast i8* %414 to i32*
  %417 = getelementptr inbounds i32, i32* %416, i64 0
  store i32 2, i32* %417, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %418 = getelementptr inbounds i32, i32* %416, i64 1
  store i32 1, i32* %418, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %419 = getelementptr inbounds i32, i32* %416, i64 2
  store i32 4, i32* %419, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %420 = getelementptr inbounds i32, i32* %416, i64 3
  store i32 6, i32* %420, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %421 = getelementptr inbounds i32, i32* %416, i64 4
  store i32 0, i32* %421, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %422 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.34)
  %423 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.35, i64 0, i32 0
  store i64 4, i64* %423, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %424 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.35, i64 0, i32 1
  store i64 4, i64* %424, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %425 = bitcast [4 x %struct.Bytes*]* %arr.data.35 to i8*
  %426 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.35, i64 0, i32 2
  store i8* %425, i8** %426, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %427 = bitcast i8* %425 to %struct.Bytes**
  %428 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %427, i64 0
  store %struct.Bytes* %393, %struct.Bytes** %428, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %429 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %427, i64 1
  store %struct.Bytes* %402, %struct.Bytes** %429, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %430 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %427, i64 2
  store %struct.Bytes* %411, %struct.Bytes** %430, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %431 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %427, i64 3
  store %struct.Bytes* %422, %struct.Bytes** %431, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %432 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr.29, %struct.nish_array* %arr.hdr.30, %struct.nish_array* %arr.hdr.35)
  %433 = call %struct.Bytes* @one(%struct.Bytes* %432)
  call void @kerned(i8* bitcast ({ i64, [32 x i8] }* @.str.35 to i8*), %struct.Bytes* %433)
  %434 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.36, i64 0, i32 0
  store i64 1, i64* %434, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %435 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.36, i64 0, i32 1
  store i64 1, i64* %435, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %436 = bitcast [1 x i8*]* %arr.data.36 to i8*
  %437 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.36, i64 0, i32 2
  store i8* %436, i8** %437, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %438 = bitcast i8* %436 to i8**
  %439 = getelementptr inbounds i8*, i8** %438, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*), i8** %439, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %440 = call %struct.Bytes* @pair(i32 1, i32 4, i32 40)
  %441 = call %struct.Bytes* @pair(i32 1, i32 4, i32 400)
  %442 = call %struct.Bytes* @pair(i32 1, i32 5, i32 50)
  %443 = call i8* @nish_alloc_struct(i64 24)
  %444 = bitcast i8* %443 to %struct.nish_array*
  %445 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %444, i64 0, i32 0
  store i64 3, i64* %445, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %446 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %444, i64 0, i32 1
  store i64 3, i64* %446, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %447 = call i8* @nish_alloc_struct(i64 24)
  %448 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %444, i64 0, i32 2
  store i8* %447, i8** %448, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %449 = bitcast i8* %447 to %struct.Bytes**
  %450 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %449, i64 0
  store %struct.Bytes* %440, %struct.Bytes** %450, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %451 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %449, i64 1
  store %struct.Bytes* %441, %struct.Bytes** %451, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %452 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %449, i64 2
  store %struct.Bytes* %442, %struct.Bytes** %452, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %453 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.37, i64 0, i32 0
  store i64 1, i64* %453, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %454 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.37, i64 0, i32 1
  store i64 1, i64* %454, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %455 = bitcast [1 x %struct.nish_array*]* %arr.data.37 to i8*
  %456 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.37, i64 0, i32 2
  store i8* %455, i8** %456, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %457 = bitcast i8* %455 to %struct.nish_array**
  %458 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %457, i64 0
  store %struct.nish_array* %444, %struct.nish_array** %458, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %459 = call %struct.Bytes* @gpos(%struct.nish_array* %arr.hdr.36, %struct.nish_array* %arr.hdr.37)
  call void @kerned(i8* bitcast ({ i64, [37 x i8] }* @.str.36 to i8*), %struct.Bytes* %459)
  %460 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.38, i64 0, i32 0
  store i64 1, i64* %460, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %461 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.38, i64 0, i32 1
  store i64 1, i64* %461, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %462 = bitcast [1 x i8*]* %arr.data.38 to i8*
  %463 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.38, i64 0, i32 2
  store i8* %462, i8** %463, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %464 = bitcast i8* %462 to i8**
  %465 = getelementptr inbounds i8*, i8** %464, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.38 to i8*), i8** %465, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %466 = call %struct.Bytes* @pair(i32 1, i32 4, i32 40)
  %467 = call i8* @nish_alloc_struct(i64 24)
  %468 = bitcast i8* %467 to %struct.nish_array*
  %469 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %468, i64 0, i32 0
  store i64 1, i64* %469, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %470 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %468, i64 0, i32 1
  store i64 1, i64* %470, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %471 = call i8* @nish_alloc_struct(i64 8)
  %472 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %468, i64 0, i32 2
  store i8* %471, i8** %472, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %473 = bitcast i8* %471 to %struct.Bytes**
  %474 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %473, i64 0
  store %struct.Bytes* %466, %struct.Bytes** %474, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %475 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.39, i64 0, i32 0
  store i64 1, i64* %475, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %476 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.39, i64 0, i32 1
  store i64 1, i64* %476, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %477 = bitcast [1 x %struct.nish_array*]* %arr.data.39 to i8*
  %478 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.39, i64 0, i32 2
  store i8* %477, i8** %478, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %479 = bitcast i8* %477 to %struct.nish_array**
  %480 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %479, i64 0
  store %struct.nish_array* %468, %struct.nish_array** %480, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %481 = call %struct.Bytes* @gpos(%struct.nish_array* %arr.hdr.38, %struct.nish_array* %arr.hdr.39)
  call void @kerned(i8* bitcast ({ i64, [26 x i8] }* @.str.37 to i8*), %struct.Bytes* %481)
  %482 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.40, i64 0, i32 0
  store i64 1, i64* %482, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %483 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.40, i64 0, i32 1
  store i64 1, i64* %483, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %484 = bitcast [1 x i8*]* %arr.data.40 to i8*
  %485 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.40, i64 0, i32 2
  store i8* %484, i8** %485, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %486 = bitcast i8* %484 to i8**
  %487 = getelementptr inbounds i8*, i8** %486, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.40 to i8*), i8** %487, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %488 = call %struct.Bytes* @pair(i32 1, i32 4, i32 40)
  %489 = call i8* @nish_alloc_struct(i64 24)
  %490 = bitcast i8* %489 to %struct.nish_array*
  %491 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %490, i64 0, i32 0
  store i64 1, i64* %491, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %492 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %490, i64 0, i32 1
  store i64 1, i64* %492, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %493 = call i8* @nish_alloc_struct(i64 8)
  %494 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %490, i64 0, i32 2
  store i8* %493, i8** %494, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %495 = bitcast i8* %493 to %struct.Bytes**
  %496 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %495, i64 0
  store %struct.Bytes* %488, %struct.Bytes** %496, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %497 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.41, i64 0, i32 0
  store i64 1, i64* %497, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %498 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.41, i64 0, i32 1
  store i64 1, i64* %498, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %499 = bitcast [1 x %struct.nish_array*]* %arr.data.41 to i8*
  %500 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.41, i64 0, i32 2
  store i8* %499, i8** %500, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %501 = bitcast i8* %499 to %struct.nish_array**
  %502 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %501, i64 0
  store %struct.nish_array* %490, %struct.nish_array** %502, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %503 = call %struct.Bytes* @gpos(%struct.nish_array* %arr.hdr.40, %struct.nish_array* %arr.hdr.41)
  call void @kerned(i8* bitcast ({ i64, [26 x i8] }* @.str.39 to i8*), %struct.Bytes* %503)
  %504 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.42, i64 0, i32 0
  store i64 2, i64* %504, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %505 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.42, i64 0, i32 1
  store i64 2, i64* %505, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %506 = bitcast [2 x i8*]* %arr.data.42 to i8*
  %507 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.42, i64 0, i32 2
  store i8* %506, i8** %507, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %508 = bitcast i8* %506 to i8**
  %509 = getelementptr inbounds i8*, i8** %508, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*), i8** %509, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %510 = getelementptr inbounds i8*, i8** %508, i64 1
  store i8* bitcast ({ i64, [5 x i8] }* @.str.40 to i8*), i8** %510, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %511 = call %struct.Bytes* @pair(i32 1, i32 4, i32 40)
  %512 = call i8* @nish_alloc_struct(i64 24)
  %513 = bitcast i8* %512 to %struct.nish_array*
  %514 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %513, i64 0, i32 0
  store i64 1, i64* %514, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %515 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %513, i64 0, i32 1
  store i64 1, i64* %515, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %516 = call i8* @nish_alloc_struct(i64 8)
  %517 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %513, i64 0, i32 2
  store i8* %516, i8** %517, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %518 = bitcast i8* %516 to %struct.Bytes**
  %519 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %518, i64 0
  store %struct.Bytes* %511, %struct.Bytes** %519, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %520 = call %struct.Bytes* @pair(i32 1, i32 4, i32 400)
  %521 = call i8* @nish_alloc_struct(i64 24)
  %522 = bitcast i8* %521 to %struct.nish_array*
  %523 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %522, i64 0, i32 0
  store i64 1, i64* %523, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %524 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %522, i64 0, i32 1
  store i64 1, i64* %524, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %525 = call i8* @nish_alloc_struct(i64 8)
  %526 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %522, i64 0, i32 2
  store i8* %525, i8** %526, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %527 = bitcast i8* %525 to %struct.Bytes**
  %528 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %527, i64 0
  store %struct.Bytes* %520, %struct.Bytes** %528, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %529 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.43, i64 0, i32 0
  store i64 2, i64* %529, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %530 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.43, i64 0, i32 1
  store i64 2, i64* %530, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %531 = bitcast [2 x %struct.nish_array*]* %arr.data.43 to i8*
  %532 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.43, i64 0, i32 2
  store i8* %531, i8** %532, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %533 = bitcast i8* %531 to %struct.nish_array**
  %534 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %533, i64 0
  store %struct.nish_array* %513, %struct.nish_array** %534, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %535 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %533, i64 1
  store %struct.nish_array* %522, %struct.nish_array** %535, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %536 = call %struct.Bytes* @gpos(%struct.nish_array* %arr.hdr.42, %struct.nish_array* %arr.hdr.43)
  call void @kerned(i8* bitcast ({ i64, [24 x i8] }* @.str.41 to i8*), %struct.Bytes* %536)
  %537 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.44, i64 0, i32 0
  store i64 2, i64* %537, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %538 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.44, i64 0, i32 1
  store i64 2, i64* %538, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %539 = bitcast [2 x i8*]* %arr.data.44 to i8*
  %540 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.44, i64 0, i32 2
  store i8* %539, i8** %540, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %541 = bitcast i8* %539 to i8**
  %542 = getelementptr inbounds i8*, i8** %541, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.40 to i8*), i8** %542, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %543 = getelementptr inbounds i8*, i8** %541, i64 1
  store i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*), i8** %543, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %544 = call %struct.Bytes* @pair(i32 1, i32 4, i32 400)
  %545 = call i8* @nish_alloc_struct(i64 24)
  %546 = bitcast i8* %545 to %struct.nish_array*
  %547 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %546, i64 0, i32 0
  store i64 1, i64* %547, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %548 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %546, i64 0, i32 1
  store i64 1, i64* %548, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %549 = call i8* @nish_alloc_struct(i64 8)
  %550 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %546, i64 0, i32 2
  store i8* %549, i8** %550, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %551 = bitcast i8* %549 to %struct.Bytes**
  %552 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %551, i64 0
  store %struct.Bytes* %544, %struct.Bytes** %552, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %553 = call %struct.Bytes* @pair(i32 1, i32 4, i32 40)
  %554 = call i8* @nish_alloc_struct(i64 24)
  %555 = bitcast i8* %554 to %struct.nish_array*
  %556 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %555, i64 0, i32 0
  store i64 1, i64* %556, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %557 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %555, i64 0, i32 1
  store i64 1, i64* %557, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %558 = call i8* @nish_alloc_struct(i64 8)
  %559 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %555, i64 0, i32 2
  store i8* %558, i8** %559, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %560 = bitcast i8* %558 to %struct.Bytes**
  %561 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %560, i64 0
  store %struct.Bytes* %553, %struct.Bytes** %561, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %562 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.45, i64 0, i32 0
  store i64 2, i64* %562, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %563 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.45, i64 0, i32 1
  store i64 2, i64* %563, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %564 = bitcast [2 x %struct.nish_array*]* %arr.data.45 to i8*
  %565 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.45, i64 0, i32 2
  store i8* %564, i8** %565, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %566 = bitcast i8* %564 to %struct.nish_array**
  %567 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %566, i64 0
  store %struct.nish_array* %546, %struct.nish_array** %567, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %568 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %566, i64 1
  store %struct.nish_array* %555, %struct.nish_array** %568, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %569 = call %struct.Bytes* @gpos(%struct.nish_array* %arr.hdr.44, %struct.nish_array* %arr.hdr.45)
  call void @kerned(i8* bitcast ({ i64, [23 x i8] }* @.str.42 to i8*), %struct.Bytes* %569)
  store i32 1, i32* %short.addr, align 4
  %570 = call %struct.Bytes* @segment(i32 1)
  %571 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.46, i64 0, i32 0
  store i64 1, i64* %571, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %572 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.46, i64 0, i32 1
  store i64 1, i64* %572, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %573 = bitcast [1 x %struct.Bytes*]* %arr.data.46 to i8*
  %574 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.46, i64 0, i32 2
  store i8* %573, i8** %574, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %575 = bitcast i8* %573 to %struct.Bytes**
  %576 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %575, i64 0
  store %struct.Bytes* %570, %struct.Bytes** %576, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %577 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.46)
  %578 = call %struct.Tables* @plain(%struct.Bytes* %577)
  %579 = load i32, i32* %short.addr, align 4
  %580 = call %struct.Bytes* @$ref.0.fr0.$Bytes.0(i32 %579)
  %581 = call %struct.Tables* @Tables.add(%struct.Tables* %578, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), %struct.Bytes* %580)
  %582 = call %struct.nish_array* @Tables.file(%struct.Tables* %581)
  call void @shown$fn.9.showPairs(i8* bitcast ({ i64, [31 x i8] }* @.str.43 to i8*), %struct.nish_array* %582)
  %583 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.47, i64 0, i32 0
  store i64 2, i64* %583, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %584 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.47, i64 0, i32 1
  store i64 2, i64* %584, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %585 = bitcast [2 x i32]* %arr.data.47 to i8*
  %586 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.47, i64 0, i32 2
  store i8* %585, i8** %586, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %587 = bitcast i8* %585 to i32*
  %588 = getelementptr inbounds i32, i32* %587, i64 0
  store i32 0, i32* %588, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %589 = getelementptr inbounds i32, i32* %587, i64 1
  store i32 2, i32* %589, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %590 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.47)
  %591 = call %struct.Bytes* @kernTable(i32 1, i32 4, i32 29768)
  %592 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %591, i32 0, i32 0
  %593 = load %struct.nish_array*, %struct.nish_array** %592, align 8, !tbaa !15
  %594 = call %struct.Bytes* @Bytes.add(%struct.Bytes* %590, %struct.nish_array* %593)
  %595 = call %struct.Bytes* @kernTable(i32 1, i32 4, i32 29768)
  %596 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %595, i32 0, i32 0
  %597 = load %struct.nish_array*, %struct.nish_array** %596, align 8, !tbaa !15
  %598 = call %struct.Bytes* @Bytes.add(%struct.Bytes* %594, %struct.nish_array* %597)
  store %struct.Bytes* %598, %struct.Bytes** %twice.addr, align 8
  %599 = call %struct.Bytes* @segment(i32 1)
  %600 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.48, i64 0, i32 0
  store i64 1, i64* %600, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %601 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.48, i64 0, i32 1
  store i64 1, i64* %601, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %602 = bitcast [1 x %struct.Bytes*]* %arr.data.48 to i8*
  %603 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.48, i64 0, i32 2
  store i8* %602, i8** %603, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %604 = bitcast i8* %602 to %struct.Bytes**
  %605 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %604, i64 0
  store %struct.Bytes* %599, %struct.Bytes** %605, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %606 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.48)
  %607 = call %struct.Tables* @plain(%struct.Bytes* %606)
  %608 = load %struct.Bytes*, %struct.Bytes** %twice.addr, align 8
  %609 = call %struct.Tables* @Tables.add(%struct.Tables* %607, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), %struct.Bytes* %608)
  %610 = call %struct.nish_array* @Tables.file(%struct.Tables* %609)
  call void @shown$fn.9.showPairs(i8* bitcast ({ i64, [16 x i8] }* @.str.44 to i8*), %struct.nish_array* %610)
  %611 = call %struct.Bytes* @segment(i32 1)
  %612 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.49, i64 0, i32 0
  store i64 1, i64* %612, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %613 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.49, i64 0, i32 1
  store i64 1, i64* %613, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %614 = bitcast [1 x %struct.Bytes*]* %arr.data.49 to i8*
  %615 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.49, i64 0, i32 2
  store i8* %614, i8** %615, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %616 = bitcast i8* %614 to %struct.Bytes**
  %617 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %616, i64 0
  store %struct.Bytes* %611, %struct.Bytes** %617, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %618 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.49)
  %619 = call %struct.Tables* @plain(%struct.Bytes* %618)
  %620 = load i32, i32* %short.addr, align 4
  %621 = call %struct.Bytes* @$ref.0.fr0.$Bytes.0(i32 %620)
  %622 = call %struct.Tables* @Tables.add(%struct.Tables* %619, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), %struct.Bytes* %621)
  %623 = call %struct.Bytes* @pair(i32 1, i32 4, i32 40)
  %624 = call %struct.Bytes* @one(%struct.Bytes* %623)
  %625 = call %struct.Tables* @Tables.add(%struct.Tables* %622, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), %struct.Bytes* %624)
  store %struct.Tables* %625, %struct.Tables** %both.addr, align 8
  %626 = load %struct.Tables*, %struct.Tables** %both.addr, align 8
  %627 = call %struct.nish_array* @Tables.file(%struct.Tables* %626)
  call void @shown$fn.9.showPairs(i8* bitcast ({ i64, [17 x i8] }* @.str.45 to i8*), %struct.nish_array* %627)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @outlines() #0 {
entry:
  %out.addr = alloca %struct.Outline*, align 8
  %read.addr = alloca { i32, [1 x i64] }, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x %struct.Bytes*], align 8
  %square.addr = alloca %struct.Bytes*, align 8
  %cut.addr = alloca %struct.Tables*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [1 x %struct.Bytes*], align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [2 x i32], align 8
  %two.addr = alloca %struct.Bytes*, align 8
  %three.addr = alloca %struct.Bytes*, align 8
  %inside.addr = alloca %struct.Tables*, align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [1 x %struct.Bytes*], align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [5 x i32], align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 48)
  %1 = bitcast i8* %0 to %struct.Outline*
  %2 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 0
  store i32 0, i32* %2, align 4, !tbaa !27
  %3 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 1
  store i32 0, i32* %3, align 4, !tbaa !28
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_array*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 0, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  store i64 0, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  store i8* null, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %9 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 2
  store %struct.nish_array* %5, %struct.nish_array** %9, align 8, !tbaa !29
  %10 = call i8* @nish_alloc_struct(i64 24)
  %11 = bitcast i8* %10 to %struct.nish_array*
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 0
  store i64 0, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 1
  store i64 0, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 2
  store i8* null, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %15 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 3
  store %struct.nish_array* %11, %struct.nish_array** %15, align 8, !tbaa !30
  %16 = call i8* @nish_alloc_struct(i64 24)
  %17 = bitcast i8* %16 to %struct.nish_array*
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  store i64 0, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  store i64 0, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  store i8* null, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %21 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 4
  store %struct.nish_array* %17, %struct.nish_array** %21, align 8, !tbaa !31
  %22 = call i8* @nish_alloc_struct(i64 24)
  %23 = bitcast i8* %22 to %struct.nish_array*
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  store i64 0, i64* %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 1
  store i64 0, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  store i8* null, i8** %26, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %27 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 5
  store %struct.nish_array* %23, %struct.nish_array** %27, align 8, !tbaa !32
  %28 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 6
  store i32 0, i32* %28, align 4, !tbaa !33
  store %struct.Outline* %1, %struct.Outline** %out.addr, align 8
  %29 = insertvalue { i32, [1 x i64] } zeroinitializer, i32 1, 0
  %30 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %31 = ptrtoint %struct.Outline* %30 to i64
  %32 = insertvalue { i32, [1 x i64] } %29, i64 %31, 1, 0
  store { i32, [1 x i64] } %32, { i32, [1 x i64] }* %read.addr, align 8
  %33 = call %struct.Bytes* @segment(i32 1)
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %34, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %35, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %36 = bitcast [1 x %struct.Bytes*]* %arr.data to i8*
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %36, i8** %37, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %38 = bitcast i8* %36 to %struct.Bytes**
  %39 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %38, i64 0
  store %struct.Bytes* %33, %struct.Bytes** %39, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %40 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr)
  %41 = call %struct.Tables* @plain(%struct.Bytes* %40)
  %42 = call %struct.nish_array* @Tables.file(%struct.Tables* %41)
  %43 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %read.addr, align 8
  call void @shown$fn.15.outlines$arrow1(i8* bitcast ({ i64, [25 x i8] }* @.str.46 to i8*), %struct.nish_array* %42, { i32, [1 x i64] } %43)
  %44 = call %struct.nish_array* @madeGlyphs()
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 0
  %46 = load i64, i64* %45, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %47 = icmp ult i64 1, %46
  br i1 %47, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 1, i64 %46)
  unreachable

bounds.ok:
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 2
  %49 = load i8*, i8** %48, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %50 = bitcast i8* %49 to %struct.Bytes**
  %51 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %50, i64 1
  %52 = load %struct.Bytes*, %struct.Bytes** %51, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  store %struct.Bytes* %52, %struct.Bytes** %square.addr, align 8
  %53 = call i8* @nish_alloc_struct(i64 8)
  %54 = bitcast i8* %53 to %struct.Tables*
  %55 = call i8* @nish_alloc_struct(i64 24)
  %56 = bitcast i8* %55 to %struct.nish_array*
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 0
  store i64 0, i64* %57, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 1
  store i64 0, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 2
  store i8* null, i8** %59, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %60 = getelementptr inbounds %struct.Tables, %struct.Tables* %54, i32 0, i32 0
  store %struct.nish_array* %56, %struct.nish_array** %60, align 8, !tbaa !21
  %61 = call %struct.Bytes* @madeHead(i1 true)
  %62 = call %struct.Tables* @Tables.add(%struct.Tables* %54, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), %struct.Bytes* %61)
  %63 = call %struct.Bytes* @madeHhea(i32 1)
  %64 = call %struct.Tables* @Tables.add(%struct.Tables* %62, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), %struct.Bytes* %63)
  %65 = call i8* @nish_alloc_struct(i64 8)
  %66 = bitcast i8* %65 to %struct.Bytes*
  %67 = call i8* @nish_alloc_struct(i64 24)
  %68 = bitcast i8* %67 to %struct.nish_array*
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 0
  store i64 0, i64* %69, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 1
  store i64 0, i64* %70, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 2
  store i8* null, i8** %71, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %72 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %66, i32 0, i32 0
  store %struct.nish_array* %68, %struct.nish_array** %72, align 8, !tbaa !15
  %73 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %66, i32 65536)
  %74 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %73, i32 2)
  %75 = call %struct.Tables* @Tables.add(%struct.Tables* %64, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), %struct.Bytes* %74)
  %76 = call %struct.Bytes* @segment(i32 1)
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 1, i64* %77, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 1, i64* %78, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %79 = bitcast [1 x %struct.Bytes*]* %arr.data.1 to i8*
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %79, i8** %80, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %81 = bitcast i8* %79 to %struct.Bytes**
  %82 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %81, i64 0
  store %struct.Bytes* %76, %struct.Bytes** %82, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %83 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.1)
  %84 = call %struct.Tables* @Tables.add(%struct.Tables* %75, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), %struct.Bytes* %83)
  %85 = call i8* @nish_alloc_struct(i64 8)
  %86 = bitcast i8* %85 to %struct.Bytes*
  %87 = call i8* @nish_alloc_struct(i64 24)
  %88 = bitcast i8* %87 to %struct.nish_array*
  %89 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %88, i64 0, i32 0
  store i64 0, i64* %89, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %88, i64 0, i32 1
  store i64 0, i64* %90, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %88, i64 0, i32 2
  store i8* null, i8** %91, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %92 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %86, i32 0, i32 0
  store %struct.nish_array* %88, %struct.nish_array** %92, align 8, !tbaa !15
  %93 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %86, i32 0)
  %94 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %93, i32 0)
  %95 = load %struct.Bytes*, %struct.Bytes** %square.addr, align 8
  %96 = call i32 @Bytes.size(%struct.Bytes* %95)
  %97 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %94, i32 %96)
  %98 = call %struct.Tables* @Tables.add(%struct.Tables* %84, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), %struct.Bytes* %97)
  %99 = load %struct.Bytes*, %struct.Bytes** %square.addr, align 8
  %100 = call %struct.Tables* @Tables.add(%struct.Tables* %98, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %struct.Bytes* %99)
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 2, i64* %101, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %102 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 2, i64* %102, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %103 = bitcast [2 x i32]* %arr.data.2 to i8*
  %104 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %103, i8** %104, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %105 = bitcast i8* %103 to i32*
  %106 = getelementptr inbounds i32, i32* %105, i64 0
  store i32 500, i32* %106, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %107 = getelementptr inbounds i32, i32* %105, i64 1
  store i32 0, i32* %107, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %108 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.2)
  %109 = call %struct.Tables* @Tables.add(%struct.Tables* %100, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), %struct.Bytes* %108)
  store %struct.Tables* %109, %struct.Tables** %cut.addr, align 8
  %110 = load %struct.Tables*, %struct.Tables** %cut.addr, align 8
  %111 = call %struct.nish_array* @Tables.file(%struct.Tables* %110)
  %112 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %read.addr, align 8
  call void @shown$fn.15.outlines$arrow2(i8* bitcast ({ i64, [11 x i8] }* @.str.47 to i8*), %struct.nish_array* %111, { i32, [1 x i64] } %112)
  %113 = call %struct.Bytes* @compositeGlyph()
  %114 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %113, i32 34)
  %115 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %114, i32 1)
  %116 = call %struct.Bytes* @Bytes.u8(%struct.Bytes* %115, i32 0)
  %117 = call %struct.Bytes* @Bytes.u8(%struct.Bytes* %116, i32 0)
  %118 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %117, i32 0)
  %119 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %118, i32 1)
  %120 = call %struct.Bytes* @Bytes.u8(%struct.Bytes* %119, i32 2)
  %121 = call %struct.Bytes* @Bytes.u8(%struct.Bytes* %120, i32 0)
  store %struct.Bytes* %121, %struct.Bytes** %two.addr, align 8
  %122 = call %struct.Bytes* @compositeGlyph()
  %123 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %122, i32 34)
  %124 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %123, i32 1)
  %125 = call %struct.Bytes* @Bytes.u8(%struct.Bytes* %124, i32 10)
  %126 = call %struct.Bytes* @Bytes.u8(%struct.Bytes* %125, i32 10)
  %127 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %126, i32 2)
  %128 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %127, i32 2)
  %129 = call %struct.Bytes* @Bytes.u8(%struct.Bytes* %128, i32 0)
  %130 = call %struct.Bytes* @Bytes.u8(%struct.Bytes* %129, i32 0)
  store %struct.Bytes* %130, %struct.Bytes** %three.addr, align 8
  %131 = call i8* @nish_alloc_struct(i64 8)
  %132 = bitcast i8* %131 to %struct.Tables*
  %133 = call i8* @nish_alloc_struct(i64 24)
  %134 = bitcast i8* %133 to %struct.nish_array*
  %135 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %134, i64 0, i32 0
  store i64 0, i64* %135, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %136 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %134, i64 0, i32 1
  store i64 0, i64* %136, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %137 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %134, i64 0, i32 2
  store i8* null, i8** %137, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %138 = getelementptr inbounds %struct.Tables, %struct.Tables* %132, i32 0, i32 0
  store %struct.nish_array* %134, %struct.nish_array** %138, align 8, !tbaa !21
  %139 = call %struct.Bytes* @madeHead(i1 true)
  %140 = call %struct.Tables* @Tables.add(%struct.Tables* %132, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), %struct.Bytes* %139)
  %141 = call %struct.Bytes* @madeHhea(i32 1)
  %142 = call %struct.Tables* @Tables.add(%struct.Tables* %140, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), %struct.Bytes* %141)
  %143 = call i8* @nish_alloc_struct(i64 8)
  %144 = bitcast i8* %143 to %struct.Bytes*
  %145 = call i8* @nish_alloc_struct(i64 24)
  %146 = bitcast i8* %145 to %struct.nish_array*
  %147 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %146, i64 0, i32 0
  store i64 0, i64* %147, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %148 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %146, i64 0, i32 1
  store i64 0, i64* %148, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %149 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %146, i64 0, i32 2
  store i8* null, i8** %149, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %150 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %144, i32 0, i32 0
  store %struct.nish_array* %146, %struct.nish_array** %150, align 8, !tbaa !15
  %151 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %144, i32 65536)
  %152 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %151, i32 4)
  %153 = call %struct.Tables* @Tables.add(%struct.Tables* %142, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), %struct.Bytes* %152)
  %154 = call %struct.Bytes* @segment(i32 1)
  %155 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 1, i64* %155, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %156 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 1, i64* %156, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %157 = bitcast [1 x %struct.Bytes*]* %arr.data.3 to i8*
  %158 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %157, i8** %158, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %159 = bitcast i8* %157 to %struct.Bytes**
  %160 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %159, i64 0
  store %struct.Bytes* %154, %struct.Bytes** %160, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %161 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.3)
  %162 = call %struct.Tables* @Tables.add(%struct.Tables* %153, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), %struct.Bytes* %161)
  %163 = call i8* @nish_alloc_struct(i64 8)
  %164 = bitcast i8* %163 to %struct.Bytes*
  %165 = call i8* @nish_alloc_struct(i64 24)
  %166 = bitcast i8* %165 to %struct.nish_array*
  %167 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %166, i64 0, i32 0
  store i64 0, i64* %167, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %168 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %166, i64 0, i32 1
  store i64 0, i64* %168, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %169 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %166, i64 0, i32 2
  store i8* null, i8** %169, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %170 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %164, i32 0, i32 0
  store %struct.nish_array* %166, %struct.nish_array** %170, align 8, !tbaa !15
  %171 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %164, i32 0)
  %172 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %171, i32 0)
  %173 = load %struct.Bytes*, %struct.Bytes** %square.addr, align 8
  %174 = call i32 @Bytes.size(%struct.Bytes* %173)
  %175 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %172, i32 %174)
  %176 = load %struct.Bytes*, %struct.Bytes** %square.addr, align 8
  %177 = call i32 @Bytes.size(%struct.Bytes* %176)
  %178 = load %struct.Bytes*, %struct.Bytes** %two.addr, align 8
  %179 = call i32 @Bytes.size(%struct.Bytes* %178)
  %180 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %177, i32 %179)
  %181 = extractvalue { i32, i1 } %180, 0
  %182 = extractvalue { i32, i1 } %180, 1
  br i1 %182, label %ovf.fail, label %ovf.ok

ovf.ok:
  %183 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %175, i32 %181)
  %184 = load %struct.Bytes*, %struct.Bytes** %square.addr, align 8
  %185 = call i32 @Bytes.size(%struct.Bytes* %184)
  %186 = load %struct.Bytes*, %struct.Bytes** %two.addr, align 8
  %187 = call i32 @Bytes.size(%struct.Bytes* %186)
  %188 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %185, i32 %187)
  %189 = extractvalue { i32, i1 } %188, 0
  %190 = extractvalue { i32, i1 } %188, 1
  br i1 %190, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %191 = load %struct.Bytes*, %struct.Bytes** %three.addr, align 8
  %192 = call i32 @Bytes.size(%struct.Bytes* %191)
  %193 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %189, i32 %192)
  %194 = extractvalue { i32, i1 } %193, 0
  %195 = extractvalue { i32, i1 } %193, 1
  br i1 %195, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %196 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %183, i32 %194)
  %197 = call %struct.Tables* @Tables.add(%struct.Tables* %162, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), %struct.Bytes* %196)
  %198 = call i8* @nish_alloc_struct(i64 8)
  %199 = bitcast i8* %198 to %struct.Bytes*
  %200 = call i8* @nish_alloc_struct(i64 24)
  %201 = bitcast i8* %200 to %struct.nish_array*
  %202 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %201, i64 0, i32 0
  store i64 0, i64* %202, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %203 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %201, i64 0, i32 1
  store i64 0, i64* %203, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %204 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %201, i64 0, i32 2
  store i8* null, i8** %204, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %205 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %199, i32 0, i32 0
  store %struct.nish_array* %201, %struct.nish_array** %205, align 8, !tbaa !15
  %206 = load %struct.Bytes*, %struct.Bytes** %square.addr, align 8
  %207 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %206, i32 0, i32 0
  %208 = load %struct.nish_array*, %struct.nish_array** %207, align 8, !tbaa !15
  %209 = call %struct.Bytes* @Bytes.add(%struct.Bytes* %199, %struct.nish_array* %208)
  %210 = load %struct.Bytes*, %struct.Bytes** %two.addr, align 8
  %211 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %210, i32 0, i32 0
  %212 = load %struct.nish_array*, %struct.nish_array** %211, align 8, !tbaa !15
  %213 = call %struct.Bytes* @Bytes.add(%struct.Bytes* %209, %struct.nish_array* %212)
  %214 = load %struct.Bytes*, %struct.Bytes** %three.addr, align 8
  %215 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %214, i32 0, i32 0
  %216 = load %struct.nish_array*, %struct.nish_array** %215, align 8, !tbaa !15
  %217 = call %struct.Bytes* @Bytes.add(%struct.Bytes* %213, %struct.nish_array* %216)
  %218 = call %struct.Tables* @Tables.add(%struct.Tables* %197, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %struct.Bytes* %217)
  %219 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 5, i64* %219, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %220 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 5, i64* %220, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %221 = bitcast [5 x i32]* %arr.data.4 to i8*
  %222 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %221, i8** %222, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %223 = bitcast i8* %221 to i32*
  %224 = getelementptr inbounds i32, i32* %223, i64 0
  store i32 500, i32* %224, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %225 = getelementptr inbounds i32, i32* %223, i64 1
  store i32 0, i32* %225, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %226 = getelementptr inbounds i32, i32* %223, i64 2
  store i32 0, i32* %226, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %227 = getelementptr inbounds i32, i32* %223, i64 3
  store i32 0, i32* %227, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %228 = getelementptr inbounds i32, i32* %223, i64 4
  store i32 0, i32* %228, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %229 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.4)
  %230 = call %struct.Tables* @Tables.add(%struct.Tables* %218, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), %struct.Bytes* %229)
  store %struct.Tables* %230, %struct.Tables** %inside.addr, align 8
  %231 = load %struct.Tables*, %struct.Tables** %inside.addr, align 8
  %232 = call %struct.nish_array* @Tables.file(%struct.Tables* %231)
  %233 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %read.addr, align 8
  %234 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  call void @shown$fn.15.outlines$arrow3(i8* bitcast ({ i64, [38 x i8] }* @.str.48 to i8*), %struct.nish_array* %232, { i32, [1 x i64] } %233, %struct.Outline* %234)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @nish_main() #0 {
entry:
  call void @maps()
  call void @pairs()
  call void @outlines()
  ret i32 0
}

define hidden noundef nonnull align 8 i8* @showCodes$arrow0(i32 noundef %code, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font) #0 {
entry:
  %0 = call i8* @nish_str_from_i32(i32 %code)
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [2 x i8] }* @.str.49 to i8*))
  %2 = call i32 @nish.Font.glyphOf(%struct.Font* %font, i32 %code)
  %3 = call i8* @nish_str_from_i32(i32 %2)
  %4 = call i8* @nish_str_concat(i8* %1, i8* %3)
  ret i8* %4
}

define hidden noundef i32 @joined$arrow0(i32 noundef %v) #1 {
entry:
  ret i32 %v
}

define internal noundef nonnull align 8 i8* @maps$arrow0(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font) #0 {
entry:
  %0 = call i32 @nish.Font.glyphOf(%struct.Font* %font, i32 40000)
  %1 = call i8* @nish_str_from_i32(i32 %0)
  ret i8* %1
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @pairs$arrow0() #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [12 x i32], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 12, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 12, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [12 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 0, i32* %5, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 1, i32* %6, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 0, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %8 = getelementptr inbounds i32, i32* %4, i64 3
  store i32 5, i32* %8, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %9 = getelementptr inbounds i32, i32* %4, i64 4
  store i32 1, i32* %9, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %10 = getelementptr inbounds i32, i32* %4, i64 5
  store i32 1, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %11 = getelementptr inbounds i32, i32* %4, i64 6
  store i32 0, i32* %11, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %12 = getelementptr inbounds i32, i32* %4, i64 7
  store i32 0, i32* %12, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %13 = getelementptr inbounds i32, i32* %4, i64 8
  store i32 0, i32* %13, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %14 = getelementptr inbounds i32, i32* %4, i64 9
  store i32 1, i32* %14, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %15 = getelementptr inbounds i32, i32* %4, i64 10
  store i32 4, i32* %15, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %16 = getelementptr inbounds i32, i32* %4, i64 11
  store i32 40, i32* %16, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %17 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr)
  ret %struct.Bytes* %17
}

define internal noundef nonnull align 8 i8* @outlines$arrow0(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font, i32 noundef %glyph, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture %out) #0 {
entry:
  %drawn.addr = alloca %struct.nish_result.bool.str*, align 8
  %0 = call %struct.nish_result.bool.str* @nish.Font.outline(%struct.Font* %font, i32 %glyph, %struct.Outline* %out)
  store %struct.nish_result.bool.str* %0, %struct.nish_result.bool.str** %drawn.addr, align 8
  %1 = load %struct.nish_result.bool.str*, %struct.nish_result.bool.str** %drawn.addr, align 8
  %2 = getelementptr inbounds %struct.nish_result.bool.str, %struct.nish_result.bool.str* %1, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  %4 = xor i1 %3, true
  %5 = call i1 @llvm.expect.i1(i1 %4, i1 false)
  br i1 %5, label %cond.true, label %cond.false

cond.true:
  %6 = load %struct.nish_result.bool.str*, %struct.nish_result.bool.str** %drawn.addr, align 8
  %7 = getelementptr inbounds %struct.nish_result.bool.str, %struct.nish_result.bool.str* %6, i32 0, i32 2
  %8 = load i8*, i8** %7, align 8
  br label %cond.end

cond.false:
  %9 = getelementptr inbounds %struct.Outline, %struct.Outline* %out, i32 0, i32 0
  %10 = load i32, i32* %9, align 4, !tbaa !27
  %11 = call i8* @nish_str_from_i32(i32 %10)
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [7 x i8] }* @.str.50 to i8*))
  %13 = call double @nish.Outline.x(%struct.Outline* %out, i32 0)
  %14 = call i8* @nish_str_from_f64(double %13)
  %15 = call i8* @nish_str_concat(i8* %12, i8* %14)
  br label %cond.end

cond.end:
  %16 = phi i8* [ %8, %cond.true ], [ %15, %cond.false ]
  ret i8* %16
}

define internal noundef nonnull align 8 i8* @outlines$arrow1(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font, { i32, [1 x i64] } noundef %read) #0 {
entry:
  %0 = call i8* @$ref.0.fr2.$Font.i32.str.1({ i32, [1 x i64] } %read, %struct.Font* %font, i32 20)
  ret i8* %0
}

define internal noundef nonnull align 8 i8* @outlines$arrow2(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font, { i32, [1 x i64] } noundef %read) #0 {
entry:
  %0 = call i8* @$ref.0.fr2.$Font.i32.str.1({ i32, [1 x i64] } %read, %struct.Font* %font, i32 1)
  ret i8* %0
}

define internal noundef nonnull align 8 i8* @outlines$arrow3(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font, { i32, [1 x i64] } noundef %read, %struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture %out) #0 {
entry:
  %0 = call i8* @$ref.0.fr2.$Font.i32.str.1({ i32, [1 x i64] } %read, %struct.Font* %font, i32 3)
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [3 x i8] }* @.str.51 to i8*))
  %2 = call double @nish.Outline.x(%struct.Outline* %out, i32 8)
  %3 = call i8* @nish_str_from_f64(double %2)
  %4 = call i8* @nish_str_concat(i8* %1, i8* %3)
  %5 = call i8* @nish_str_concat(i8* %4, i8* bitcast ({ i64, [2 x i8] }* @.str.52 to i8*))
  %6 = call double @nish.Outline.y(%struct.Outline* %out, i32 8)
  %7 = call i8* @nish_str_from_f64(double %6)
  %8 = call i8* @nish_str_concat(i8* %5, i8* %7)
  ret i8* %8
}

define internal void @shown$fn.9.showPairs(i8* noundef nonnull noalias readonly align 8 nocapture %title, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %bytes) #0 {
entry:
  %parsed.addr = alloca %struct.nish_result.$Font.str*, align 8
  %0 = call %struct.nish_result.$Font.str* @nish.parseFont(%struct.nish_array* %bytes)
  store %struct.nish_result.$Font.str* %0, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %1 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %2 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %1, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  %4 = xor i1 %3, true
  %5 = call i1 @llvm.expect.i1(i1 %4, i1 false)
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.51 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.51 to i8*))
  %12 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %12, i32 0, i32 1
  %14 = load %struct.Font*, %struct.Font** %13, align 8
  %15 = call i64 @nish_arena_mark()
  %16 = call i8* @showPairs(%struct.Font* %14)
  %17 = call i8* @nish_arena_keep(i64 %15, i8* %16)
  %18 = call i8* @nish_str_concat(i8* %11, i8* %17)
  call void @nish_print(i8* %18)
  ret void
}

define internal void @shown$fn.9.showCodes(i8* noundef nonnull noalias readonly align 8 nocapture %title, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %bytes) #0 {
entry:
  %parsed.addr = alloca %struct.nish_result.$Font.str*, align 8
  %0 = call %struct.nish_result.$Font.str* @nish.parseFont(%struct.nish_array* %bytes)
  store %struct.nish_result.$Font.str* %0, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %1 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %2 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %1, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  %4 = xor i1 %3, true
  %5 = call i1 @llvm.expect.i1(i1 %4, i1 false)
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.51 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.51 to i8*))
  %12 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %12, i32 0, i32 1
  %14 = load %struct.Font*, %struct.Font** %13, align 8
  %15 = call i64 @nish_arena_mark()
  %16 = call i8* @showCodes(%struct.Font* %14)
  %17 = call i8* @nish_arena_keep(i64 %15, i8* %16)
  %18 = call i8* @nish_str_concat(i8* %11, i8* %17)
  call void @nish_print(i8* %18)
  ret void
}

define internal void @shown$fn.11.maps$arrow0(i8* noundef nonnull noalias readonly align 8 nocapture %title, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %bytes) #0 {
entry:
  %parsed.addr = alloca %struct.nish_result.$Font.str*, align 8
  %0 = call %struct.nish_result.$Font.str* @nish.parseFont(%struct.nish_array* %bytes)
  store %struct.nish_result.$Font.str* %0, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %1 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %2 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %1, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  %4 = xor i1 %3, true
  %5 = call i1 @llvm.expect.i1(i1 %4, i1 false)
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.51 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.51 to i8*))
  %12 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %12, i32 0, i32 1
  %14 = load %struct.Font*, %struct.Font** %13, align 8
  %15 = call i64 @nish_arena_mark()
  %16 = call i8* @maps$arrow0(%struct.Font* %14)
  %17 = call i8* @nish_arena_keep(i64 %15, i8* %16)
  %18 = call i8* @nish_str_concat(i8* %11, i8* %17)
  call void @nish_print(i8* %18)
  ret void
}

define internal void @shown$fn.9.showThree(i8* noundef nonnull noalias readonly align 8 nocapture %title, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %bytes) #0 {
entry:
  %parsed.addr = alloca %struct.nish_result.$Font.str*, align 8
  %0 = call %struct.nish_result.$Font.str* @nish.parseFont(%struct.nish_array* %bytes)
  store %struct.nish_result.$Font.str* %0, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %1 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %2 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %1, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  %4 = xor i1 %3, true
  %5 = call i1 @llvm.expect.i1(i1 %4, i1 false)
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.51 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.51 to i8*))
  %12 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %12, i32 0, i32 1
  %14 = load %struct.Font*, %struct.Font** %13, align 8
  %15 = call i64 @nish_arena_mark()
  %16 = call i8* @showThree(%struct.Font* %14)
  %17 = call i8* @nish_arena_keep(i64 %15, i8* %16)
  %18 = call i8* @nish_str_concat(i8* %11, i8* %17)
  call void @nish_print(i8* %18)
  ret void
}

define internal void @shown$fn.15.outlines$arrow1(i8* noundef nonnull noalias readonly align 8 nocapture %title, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %bytes, { i32, [1 x i64] } noundef %cap.0) #0 {
entry:
  %parsed.addr = alloca %struct.nish_result.$Font.str*, align 8
  %0 = call %struct.nish_result.$Font.str* @nish.parseFont(%struct.nish_array* %bytes)
  store %struct.nish_result.$Font.str* %0, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %1 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %2 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %1, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  %4 = xor i1 %3, true
  %5 = call i1 @llvm.expect.i1(i1 %4, i1 false)
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.51 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.51 to i8*))
  %12 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %12, i32 0, i32 1
  %14 = load %struct.Font*, %struct.Font** %13, align 8
  %15 = call i8* @outlines$arrow1(%struct.Font* %14, { i32, [1 x i64] } %cap.0)
  %16 = call i8* @nish_str_concat(i8* %11, i8* %15)
  call void @nish_print(i8* %16)
  ret void
}

define internal void @shown$fn.15.outlines$arrow2(i8* noundef nonnull noalias readonly align 8 nocapture %title, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %bytes, { i32, [1 x i64] } noundef %cap.0) #0 {
entry:
  %parsed.addr = alloca %struct.nish_result.$Font.str*, align 8
  %0 = call %struct.nish_result.$Font.str* @nish.parseFont(%struct.nish_array* %bytes)
  store %struct.nish_result.$Font.str* %0, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %1 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %2 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %1, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  %4 = xor i1 %3, true
  %5 = call i1 @llvm.expect.i1(i1 %4, i1 false)
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.51 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.51 to i8*))
  %12 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %12, i32 0, i32 1
  %14 = load %struct.Font*, %struct.Font** %13, align 8
  %15 = call i8* @outlines$arrow2(%struct.Font* %14, { i32, [1 x i64] } %cap.0)
  %16 = call i8* @nish_str_concat(i8* %11, i8* %15)
  call void @nish_print(i8* %16)
  ret void
}

define internal void @shown$fn.15.outlines$arrow3(i8* noundef nonnull noalias readonly align 8 nocapture %title, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %bytes, { i32, [1 x i64] } noundef %cap.0, %struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture %cap.1) #0 {
entry:
  %parsed.addr = alloca %struct.nish_result.$Font.str*, align 8
  %0 = call %struct.nish_result.$Font.str* @nish.parseFont(%struct.nish_array* %bytes)
  store %struct.nish_result.$Font.str* %0, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %1 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %2 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %1, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  %4 = xor i1 %3, true
  %5 = call i1 @llvm.expect.i1(i1 %4, i1 false)
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.51 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.51 to i8*))
  %12 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %12, i32 0, i32 1
  %14 = load %struct.Font*, %struct.Font** %13, align 8
  %15 = call i8* @outlines$arrow3(%struct.Font* %14, { i32, [1 x i64] } %cap.0, %struct.Outline* %cap.1)
  %16 = call i8* @nish_str_concat(i8* %11, i8* %15)
  call void @nish_print(i8* %16)
  ret void
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @$ref.0.fr0.$Bytes.0(i32 noundef %$t) #0 {
entry:
  %0 = tail call %struct.Bytes* @pairs$arrow0()
  ret %struct.Bytes* %0
}

define internal noundef nonnull align 8 i8* @$ref.0.fr2.$Font.i32.str.1({ i32, [1 x i64] } %$env, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %$a0, i32 noundef %$a1) #0 {
entry:
  %$t = extractvalue { i32, [1 x i64] } %$env, 0
  %0 = extractvalue { i32, [1 x i64] } %$env, 1, 0
  %1 = inttoptr i64 %0 to %struct.Outline*
  %2 = call i8* @outlines$arrow0(%struct.Font* %$a0, i32 %$a1, %struct.Outline* %1)
  ret i8* %2
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.map$i32$str$fn.16.showCodes$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %cap.0) #0 {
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
  %24 = load i32, i32* %23, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %25 = call i64 @nish_arena_mark()
  %26 = call i8* @showCodes$arrow0(i32 %24, %struct.Font* %cap.0)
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
  store i8* %27, i8** %36, align 8, !alias.scope !4, !noalias !3, !tbaa !19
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

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.map$i32$i32$fn.13.joined$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #0 {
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
  %24 = load i32, i32* %23, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %25 = call i32 @joined$arrow0(i32 %24)
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %27 = load i64, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  %29 = load i64, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %30 = icmp eq i64 %27, %29
  br i1 %30, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %17, i64 4)
  br label %push.store

push.store:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %33 = bitcast i8* %32 to i32*
  %34 = getelementptr inbounds i32, i32* %33, i64 %27
  store i32 %25, i32* %34, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %35 = add i64 %27, 1
  store i64 %35, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %36 = trunc i64 %35 to i32
  br label %for.inc

for.inc:
  %37 = load i32, i32* %i.addr, align 4
  %38 = add nsw i32 %37, 1
  store i32 %38, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %39 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %39
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
!13 = !{!"ptr", !6, i64 0}
!14 = !{!"Bytes", !13, i64 0}
!15 = !{!14, !13, i64 0}
!16 = !{!"element i32", !6, i64 0}
!17 = !{!16, !16, i64 0}
!18 = !{!"element ptr", !6, i64 0}
!19 = !{!18, !18, i64 0}
!20 = !{!"Tables", !13, i64 0}
!21 = !{!20, !13, i64 0}
!22 = !{}
!23 = !{i64 24}
!24 = !{i64 8}
!25 = !{!"i32", !6, i64 0}
!26 = !{!"Outline", !25, i64 0, !25, i64 4, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !25, i64 40}
!27 = !{!26, !25, i64 0}
!28 = !{!26, !25, i64 4}
!29 = !{!26, !13, i64 8}
!30 = !{!26, !13, i64 16}
!31 = !{!26, !13, i64 24}
!32 = !{!26, !13, i64 32}
!33 = !{!26, !25, i64 40}
!34 = !{i32 8, !"cf-protection-branch", i32 1}
!35 = !{i32 8, !"cf-protection-return", i32 1}
!36 = !{i32 8, !"branch-target-enforcement", i32 1}
!37 = !{i32 8, !"sign-return-address", i32 1}
!38 = !{i32 4, !"probe-stack", !"inline-asm"}
