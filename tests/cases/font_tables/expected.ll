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
@.str.21 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"a character after the last there is\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"glyphs of a wide map it has not got\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"coverage of ranges\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"coverage of format 3\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a glyph that is not covered\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"past the last glyph covered\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"classes by glyph\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"numbers that no glyph has\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"classes by range\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"classes of format 3\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a class there is no row or column for\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"more covered than there are sets\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"past the last pair\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"values in front of the advance\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"values with no advance\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"values for the second glyph\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"classes with values for the second glyph\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a set for each glyph of a range\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"the first subtable that has the pair\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a class of the left that is cut\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a class of the right that is cut\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"a coverage range that is cut\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a covered glyph that is cut\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a row that is too long\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a script that is not read\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"cyrl\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"the script for the others\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"DFLT\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"Latin before the others\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"Latin after the others\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"a kern table that is too short\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"past the last pair of a kern table\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"two kern tables\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"kern beside GPOS\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"the glyph after the last\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"no bearing\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a point of a composite in a composite\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"past the points of a glyph after a larger one\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a flag for more points than there are\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"=\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" from \00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c", ends \00" }, align 8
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
declare void @write16(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef) #0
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

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @beyond() #0 {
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
  %11 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %10, i32 1114112)
  %12 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %11, i32 1114112)
  %13 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %12, i32 5)
  ret %struct.Bytes* %13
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

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @cutAfter(%struct.Bytes* noundef nonnull align 8 dereferenceable(8) %coverage) #0 {
entry:
  %table.addr = alloca { i32, [1 x i64] }, align 8
  %whole.addr = alloca %struct.Bytes*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x %struct.Bytes*], align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [1 x i32], align 8
  %0 = insertvalue { i32, [1 x i64] } zeroinitializer, i32 1, 0
  %1 = ptrtoint %struct.Bytes* %coverage to i64
  %2 = insertvalue { i32, [1 x i64] } %0, i64 %1, 1, 0
  store { i32, [1 x i64] } %2, { i32, [1 x i64] }* %table.addr, align 8
  %3 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %table.addr, align 8
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %7 = call %struct.Bytes* @$ref.0.fr1.arr.i32.$Bytes.1({ i32, [1 x i64] } %3, %struct.nish_array* %arr.hdr)
  store %struct.Bytes* %7, %struct.Bytes** %whole.addr, align 8
  %8 = call %struct.Bytes* @segment(i32 1)
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 1, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 1, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %11 = bitcast [1 x %struct.Bytes*]* %arr.data to i8*
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %11, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %13 = bitcast i8* %11 to %struct.Bytes**
  %14 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %13, i64 0
  store %struct.Bytes* %8, %struct.Bytes** %14, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %15 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.1)
  %16 = call %struct.Tables* @plain(%struct.Bytes* %15)
  %17 = load %struct.Bytes*, %struct.Bytes** %whole.addr, align 8
  %18 = call i32 @Bytes.size(%struct.Bytes* %17)
  %19 = srem i32 %18, 4
  %20 = icmp eq i32 %19, 0
  br i1 %20, label %cond.true, label %cond.false

cond.true:
  %21 = load %struct.Bytes*, %struct.Bytes** %whole.addr, align 8
  br label %cond.end

cond.false:
  %22 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %table.addr, align 8
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 1, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 1, i64* %24, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %25 = bitcast [1 x i32]* %arr.data.1 to i8*
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %25, i8** %26, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %27 = bitcast i8* %25 to i32*
  %28 = getelementptr inbounds i32, i32* %27, i64 0
  store i32 0, i32* %28, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %29 = call %struct.Bytes* @$ref.0.fr1.arr.i32.$Bytes.1({ i32, [1 x i64] } %22, %struct.nish_array* %arr.hdr.2)
  br label %cond.end

cond.end:
  %30 = phi %struct.Bytes* [ %21, %cond.true ], [ %29, %cond.false ]
  %31 = call %struct.Tables* @Tables.add(%struct.Tables* %16, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), %struct.Bytes* %30)
  %32 = call %struct.nish_array* @Tables.file(%struct.Tables* %31)
  ret %struct.nish_array* %32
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
  %arr.hdr.10 = alloca %struct.nish_array, align 8
  %arr.data.10 = alloca [1 x %struct.Bytes*], align 8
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
  %99 = call %struct.Bytes* @beyond()
  %100 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 1, i64* %100, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 1, i64* %101, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %102 = bitcast [1 x %struct.Bytes*]* %arr.data.9 to i8*
  %103 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %102, i8** %103, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %104 = bitcast i8* %102 to %struct.Bytes**
  %105 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %104, i64 0
  store %struct.Bytes* %99, %struct.Bytes** %105, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %106 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.9)
  %107 = call %struct.Tables* @plain(%struct.Bytes* %106)
  %108 = call %struct.nish_array* @Tables.file(%struct.Tables* %107)
  call void @shown$fn.11.maps$arrow1(i8* bitcast ({ i64, [36 x i8] }* @.str.21 to i8*), %struct.nish_array* %108)
  %109 = sub nsw i32 20, 1
  %110 = call %struct.Bytes* @group(i32 %109)
  %111 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 0
  store i64 1, i64* %111, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %112 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 1
  store i64 1, i64* %112, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %113 = bitcast [1 x %struct.Bytes*]* %arr.data.10 to i8*
  %114 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 2
  store i8* %113, i8** %114, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %115 = bitcast i8* %113 to %struct.Bytes**
  %116 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %115, i64 0
  store %struct.Bytes* %110, %struct.Bytes** %116, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %117 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.10)
  %118 = call %struct.Tables* @plain(%struct.Bytes* %117)
  %119 = call %struct.nish_array* @Tables.file(%struct.Tables* %118)
  call void @shown$fn.9.showThree(i8* bitcast ({ i64, [36 x i8] }* @.str.22 to i8*), %struct.nish_array* %119)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @pairs() #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [5 x i32], align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [4 x i32], align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [6 x i32], align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [6 x i32], align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [1 x %struct.Bytes*], align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [5 x i32], align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [5 x i32], align 8
  %long.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [1 x i32], align 8
  %right.addr = alloca i32, align 4
  %arr.hdr.8 = alloca %struct.nish_array, align 8
  %arr.data.8 = alloca [6 x i32], align 8
  %arr.hdr.9 = alloca %struct.nish_array, align 8
  %arr.data.9 = alloca [2 x i32], align 8
  %arr.hdr.10 = alloca %struct.nish_array, align 8
  %arr.data.10 = alloca [4 x i32], align 8
  %arr.hdr.11 = alloca %struct.nish_array, align 8
  %arr.data.11 = alloca [2 x %struct.Bytes*], align 8
  %arr.hdr.12 = alloca %struct.nish_array, align 8
  %arr.data.12 = alloca [6 x i32], align 8
  %arr.hdr.13 = alloca %struct.nish_array, align 8
  %arr.data.13 = alloca [2 x i32], align 8
  %arr.hdr.14 = alloca %struct.nish_array, align 8
  %arr.data.14 = alloca [5 x i32], align 8
  %arr.hdr.15 = alloca %struct.nish_array, align 8
  %arr.data.15 = alloca [2 x %struct.Bytes*], align 8
  %arr.hdr.16 = alloca %struct.nish_array, align 8
  %arr.data.16 = alloca [6 x i32], align 8
  %arr.hdr.17 = alloca %struct.nish_array, align 8
  %arr.data.17 = alloca [2 x i32], align 8
  %arr.hdr.18 = alloca %struct.nish_array, align 8
  %arr.data.18 = alloca [5 x i32], align 8
  %arr.hdr.19 = alloca %struct.nish_array, align 8
  %arr.data.19 = alloca [2 x %struct.Bytes*], align 8
  %arr.hdr.20 = alloca %struct.nish_array, align 8
  %arr.data.20 = alloca [6 x i32], align 8
  %arr.hdr.21 = alloca %struct.nish_array, align 8
  %arr.data.21 = alloca [2 x i32], align 8
  %arr.hdr.22 = alloca %struct.nish_array, align 8
  %arr.data.22 = alloca [5 x i32], align 8
  %arr.hdr.23 = alloca %struct.nish_array, align 8
  %arr.data.23 = alloca [2 x %struct.Bytes*], align 8
  %arr.hdr.24 = alloca %struct.nish_array, align 8
  %arr.data.24 = alloca [6 x i32], align 8
  %arr.hdr.25 = alloca %struct.nish_array, align 8
  %arr.data.25 = alloca [2 x i32], align 8
  %arr.hdr.26 = alloca %struct.nish_array, align 8
  %arr.data.26 = alloca [7 x i32], align 8
  %arr.hdr.27 = alloca %struct.nish_array, align 8
  %arr.data.27 = alloca [2 x %struct.Bytes*], align 8
  %arr.hdr.28 = alloca %struct.nish_array, align 8
  %arr.data.28 = alloca [16 x i32], align 8
  %arr.hdr.29 = alloca %struct.nish_array, align 8
  %arr.data.29 = alloca [3 x i32], align 8
  %arr.hdr.30 = alloca %struct.nish_array, align 8
  %arr.data.30 = alloca [3 x %struct.Bytes*], align 8
  %arr.hdr.31 = alloca %struct.nish_array, align 8
  %arr.data.31 = alloca [8 x i32], align 8
  %arr.hdr.32 = alloca %struct.nish_array, align 8
  %arr.data.32 = alloca [4 x i32], align 8
  %arr.hdr.33 = alloca %struct.nish_array, align 8
  %arr.data.33 = alloca [3 x i32], align 8
  %arr.hdr.34 = alloca %struct.nish_array, align 8
  %arr.data.34 = alloca [3 x i32], align 8
  %arr.hdr.35 = alloca %struct.nish_array, align 8
  %arr.data.35 = alloca [3 x i32], align 8
  %arr.hdr.36 = alloca %struct.nish_array, align 8
  %arr.data.36 = alloca [5 x i32], align 8
  %arr.hdr.37 = alloca %struct.nish_array, align 8
  %arr.data.37 = alloca [4 x %struct.Bytes*], align 8
  %arr.hdr.38 = alloca %struct.nish_array, align 8
  %arr.data.38 = alloca [1 x i8*], align 8
  %arr.hdr.39 = alloca %struct.nish_array, align 8
  %arr.data.39 = alloca [1 x %struct.nish_array*], align 8
  %far.addr = alloca i32, align 4
  %wide.addr = alloca i32, align 4
  %cutLeft.addr = alloca %struct.Bytes*, align 8
  %arr.hdr.40 = alloca %struct.nish_array, align 8
  %arr.data.40 = alloca [1 x i8*], align 8
  %arr.hdr.41 = alloca %struct.nish_array, align 8
  %arr.data.41 = alloca [1 x %struct.nish_array*], align 8
  %cutRight.addr = alloca %struct.Bytes*, align 8
  %arr.hdr.42 = alloca %struct.nish_array, align 8
  %arr.data.42 = alloca [1 x i8*], align 8
  %arr.hdr.43 = alloca %struct.nish_array, align 8
  %arr.data.43 = alloca [1 x %struct.nish_array*], align 8
  %showFar.addr = alloca i32, align 4
  %arr.hdr.44 = alloca %struct.nish_array, align 8
  %arr.data.44 = alloca [1 x %struct.Bytes*], align 8
  %arr.hdr.45 = alloca %struct.nish_array, align 8
  %arr.data.45 = alloca [1 x %struct.Bytes*], align 8
  %arr.hdr.46 = alloca %struct.nish_array, align 8
  %arr.data.46 = alloca [4 x i32], align 8
  %arr.hdr.47 = alloca %struct.nish_array, align 8
  %arr.data.47 = alloca [2 x i32], align 8
  %row.addr = alloca %struct.Bytes*, align 8
  %arr.hdr.48 = alloca %struct.nish_array, align 8
  %arr.data.48 = alloca [8 x i32], align 8
  %arr.hdr.49 = alloca %struct.nish_array, align 8
  %arr.data.49 = alloca [3 x i32], align 8
  %arr.hdr.50 = alloca %struct.nish_array, align 8
  %arr.data.50 = alloca [4 x %struct.Bytes*], align 8
  %arr.hdr.51 = alloca %struct.nish_array, align 8
  %arr.data.51 = alloca [1 x i8*], align 8
  %arr.hdr.52 = alloca %struct.nish_array, align 8
  %arr.data.52 = alloca [1 x %struct.nish_array*], align 8
  %arr.hdr.53 = alloca %struct.nish_array, align 8
  %arr.data.53 = alloca [1 x i8*], align 8
  %arr.hdr.54 = alloca %struct.nish_array, align 8
  %arr.data.54 = alloca [1 x %struct.nish_array*], align 8
  %arr.hdr.55 = alloca %struct.nish_array, align 8
  %arr.data.55 = alloca [2 x i8*], align 8
  %arr.hdr.56 = alloca %struct.nish_array, align 8
  %arr.data.56 = alloca [2 x %struct.nish_array*], align 8
  %arr.hdr.57 = alloca %struct.nish_array, align 8
  %arr.data.57 = alloca [2 x i8*], align 8
  %arr.hdr.58 = alloca %struct.nish_array, align 8
  %arr.data.58 = alloca [2 x %struct.nish_array*], align 8
  %short.addr = alloca i32, align 4
  %arr.hdr.59 = alloca %struct.nish_array, align 8
  %arr.data.59 = alloca [1 x %struct.Bytes*], align 8
  %spare.addr = alloca %struct.Bytes*, align 8
  %arr.hdr.60 = alloca %struct.nish_array, align 8
  %arr.data.60 = alloca [2 x i32], align 8
  %arr.hdr.61 = alloca %struct.nish_array, align 8
  %arr.data.61 = alloca [3 x i32], align 8
  %arr.hdr.62 = alloca %struct.nish_array, align 8
  %arr.data.62 = alloca [1 x %struct.Bytes*], align 8
  %twice.addr = alloca %struct.Bytes*, align 8
  %arr.hdr.63 = alloca %struct.nish_array, align 8
  %arr.data.63 = alloca [2 x i32], align 8
  %arr.hdr.64 = alloca %struct.nish_array, align 8
  %arr.data.64 = alloca [1 x %struct.Bytes*], align 8
  %both.addr = alloca %struct.Tables*, align 8
  %arr.hdr.65 = alloca %struct.nish_array, align 8
  %arr.data.65 = alloca [1 x %struct.Bytes*], align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.Bytes* @ranged(i32 1)
  %1 = call %struct.Bytes* @none()
  %2 = call %struct.Bytes* @none()
  %3 = call %struct.Bytes* @classes(%struct.Bytes* %0, %struct.Bytes* %1, %struct.Bytes* %2)
  %4 = call %struct.Bytes* @one(%struct.Bytes* %3)
  call void @kerned(i8* bitcast ({ i64, [19 x i8] }* @.str.23 to i8*), %struct.Bytes* %4)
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
  call void @kerned(i8* bitcast ({ i64, [21 x i8] }* @.str.24 to i8*), %struct.Bytes* %19)
  %20 = call %struct.Bytes* @covers(i32 5)
  %21 = call %struct.Bytes* @none()
  %22 = call %struct.Bytes* @none()
  %23 = call %struct.Bytes* @classes(%struct.Bytes* %20, %struct.Bytes* %21, %struct.Bytes* %22)
  %24 = call %struct.Bytes* @one(%struct.Bytes* %23)
  call void @kerned(i8* bitcast ({ i64, [28 x i8] }* @.str.25 to i8*), %struct.Bytes* %24)
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 4, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 4, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %27 = bitcast [4 x i32]* %arr.data.1 to i8*
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %27, i8** %28, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %29 = bitcast i8* %27 to i32*
  %30 = getelementptr inbounds i32, i32* %29, i64 0
  store i32 1, i32* %30, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %31 = getelementptr inbounds i32, i32* %29, i64 1
  store i32 1, i32* %31, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %32 = getelementptr inbounds i32, i32* %29, i64 2
  store i32 5, i32* %32, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %33 = getelementptr inbounds i32, i32* %29, i64 3
  store i32 9, i32* %33, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %34 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.1)
  %35 = call %struct.Bytes* @none()
  %36 = call %struct.Bytes* @none()
  %37 = call %struct.Bytes* @classes(%struct.Bytes* %34, %struct.Bytes* %35, %struct.Bytes* %36)
  %38 = call %struct.Bytes* @one(%struct.Bytes* %37)
  call void @kerned(i8* bitcast ({ i64, [28 x i8] }* @.str.26 to i8*), %struct.Bytes* %38)
  %39 = call %struct.Bytes* @allCovered()
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 6, i64* %40, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 6, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %42 = bitcast [6 x i32]* %arr.data.2 to i8*
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %42, i8** %43, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %44 = bitcast i8* %42 to i32*
  %45 = getelementptr inbounds i32, i32* %44, i64 0
  store i32 1, i32* %45, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %46 = getelementptr inbounds i32, i32* %44, i64 1
  store i32 5, i32* %46, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %47 = getelementptr inbounds i32, i32* %44, i64 2
  store i32 2, i32* %47, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %48 = getelementptr inbounds i32, i32* %44, i64 3
  store i32 1, i32* %48, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %49 = getelementptr inbounds i32, i32* %44, i64 4
  store i32 1, i32* %49, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %50 = getelementptr inbounds i32, i32* %44, i64 5
  store i32 1, i32* %50, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %51 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.2)
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 6, i64* %52, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 6, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %54 = bitcast [6 x i32]* %arr.data.3 to i8*
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %54, i8** %55, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %56 = bitcast i8* %54 to i32*
  %57 = getelementptr inbounds i32, i32* %56, i64 0
  store i32 1, i32* %57, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %58 = getelementptr inbounds i32, i32* %56, i64 1
  store i32 5, i32* %58, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %59 = getelementptr inbounds i32, i32* %56, i64 2
  store i32 2, i32* %59, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %60 = getelementptr inbounds i32, i32* %56, i64 3
  store i32 1, i32* %60, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %61 = getelementptr inbounds i32, i32* %56, i64 4
  store i32 1, i32* %61, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %62 = getelementptr inbounds i32, i32* %56, i64 5
  store i32 1, i32* %62, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %63 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.3)
  %64 = call %struct.Bytes* @classes(%struct.Bytes* %39, %struct.Bytes* %51, %struct.Bytes* %63)
  %65 = call %struct.Bytes* @one(%struct.Bytes* %64)
  call void @kerned(i8* bitcast ({ i64, [17 x i8] }* @.str.27 to i8*), %struct.Bytes* %65)
  %66 = call %struct.Bytes* @segment(i32 1)
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 1, i64* %67, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 1, i64* %68, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %69 = bitcast [1 x %struct.Bytes*]* %arr.data.4 to i8*
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %69, i8** %70, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %71 = bitcast i8* %69 to %struct.Bytes**
  %72 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %71, i64 0
  store %struct.Bytes* %66, %struct.Bytes** %72, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %73 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.4)
  %74 = call %struct.Tables* @plain(%struct.Bytes* %73)
  %75 = call %struct.Bytes* @allCovered()
  %76 = call %struct.Bytes* @none()
  %77 = call %struct.Bytes* @none()
  %78 = call %struct.Bytes* @classes(%struct.Bytes* %75, %struct.Bytes* %76, %struct.Bytes* %77)
  %79 = call %struct.Bytes* @one(%struct.Bytes* %78)
  %80 = call %struct.Tables* @Tables.add(%struct.Tables* %74, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), %struct.Bytes* %79)
  %81 = call %struct.nish_array* @Tables.file(%struct.Tables* %80)
  call void @shown$fn.12.pairs$arrow0(i8* bitcast ({ i64, [26 x i8] }* @.str.28 to i8*), %struct.nish_array* %81)
  %82 = call %struct.Bytes* @allCovered()
  %83 = call %struct.Bytes* @ranged(i32 1)
  %84 = call %struct.Bytes* @ranged(i32 1)
  %85 = call %struct.Bytes* @classes(%struct.Bytes* %82, %struct.Bytes* %83, %struct.Bytes* %84)
  %86 = call %struct.Bytes* @one(%struct.Bytes* %85)
  call void @kerned(i8* bitcast ({ i64, [17 x i8] }* @.str.29 to i8*), %struct.Bytes* %86)
  %87 = call %struct.Bytes* @allCovered()
  %88 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 5, i64* %88, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %89 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 5, i64* %89, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %90 = bitcast [5 x i32]* %arr.data.5 to i8*
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %90, i8** %91, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %92 = bitcast i8* %90 to i32*
  %93 = getelementptr inbounds i32, i32* %92, i64 0
  store i32 3, i32* %93, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %94 = getelementptr inbounds i32, i32* %92, i64 1
  store i32 1, i32* %94, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %95 = getelementptr inbounds i32, i32* %92, i64 2
  store i32 4, i32* %95, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %96 = getelementptr inbounds i32, i32* %92, i64 3
  store i32 6, i32* %96, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %97 = getelementptr inbounds i32, i32* %92, i64 4
  store i32 1, i32* %97, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %98 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.5)
  %99 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 5, i64* %99, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %100 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 5, i64* %100, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %101 = bitcast [5 x i32]* %arr.data.6 to i8*
  %102 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %101, i8** %102, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %103 = bitcast i8* %101 to i32*
  %104 = getelementptr inbounds i32, i32* %103, i64 0
  store i32 3, i32* %104, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %105 = getelementptr inbounds i32, i32* %103, i64 1
  store i32 1, i32* %105, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %106 = getelementptr inbounds i32, i32* %103, i64 2
  store i32 4, i32* %106, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %107 = getelementptr inbounds i32, i32* %103, i64 3
  store i32 6, i32* %107, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %108 = getelementptr inbounds i32, i32* %103, i64 4
  store i32 1, i32* %108, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %109 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.6)
  %110 = call %struct.Bytes* @classes(%struct.Bytes* %87, %struct.Bytes* %98, %struct.Bytes* %109)
  %111 = call %struct.Bytes* @one(%struct.Bytes* %110)
  call void @kerned(i8* bitcast ({ i64, [20 x i8] }* @.str.30 to i8*), %struct.Bytes* %111)
  %112 = call %struct.Bytes* @allCovered()
  %113 = call %struct.Bytes* @ranged(i32 2)
  %114 = call %struct.Bytes* @ranged(i32 2)
  %115 = call %struct.Bytes* @classes(%struct.Bytes* %112, %struct.Bytes* %113, %struct.Bytes* %114)
  %116 = call %struct.Bytes* @one(%struct.Bytes* %115)
  call void @kerned(i8* bitcast ({ i64, [38 x i8] }* @.str.31 to i8*), %struct.Bytes* %116)
  %117 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 1, i64* %117, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %118 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 1, i64* %118, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %119 = bitcast [1 x i32]* %arr.data.7 to i8*
  %120 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %119, i8** %120, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %121 = bitcast i8* %119 to i32*
  %122 = getelementptr inbounds i32, i32* %121, i64 0
  store i32 12, i32* %122, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  store %struct.nish_array* %arr.hdr.7, %struct.nish_array** %long.addr, align 8
  store i32 1, i32* %right.addr, align 4
  br label %for.cond

for.cond:
  %123 = load i32, i32* %right.addr, align 4
  %124 = icmp sle i32 %123, 12
  br i1 %124, label %for.body, label %for.end

for.body:
  %125 = load %struct.nish_array*, %struct.nish_array** %long.addr, align 8
  %126 = load i32, i32* %right.addr, align 4
  %127 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %125, i64 0, i32 0
  %128 = load i64, i64* %127, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %129 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %125, i64 0, i32 1
  %130 = load i64, i64* %129, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %131 = icmp eq i64 %128, %130
  br i1 %131, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %125, i64 4)
  br label %push.store

push.store:
  %132 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %125, i64 0, i32 2
  %133 = load i8*, i8** %132, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %134 = bitcast i8* %133 to i32*
  %135 = getelementptr inbounds i32, i32* %134, i64 %128
  store i32 %126, i32* %135, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %136 = add i64 %128, 1
  store i64 %136, i64* %127, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %137 = trunc i64 %136 to i32
  %138 = load %struct.nish_array*, %struct.nish_array** %long.addr, align 8
  %139 = load i32, i32* %right.addr, align 4
  %140 = mul nsw i32 %139, 10
  %141 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %138, i64 0, i32 0
  %142 = load i64, i64* %141, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %143 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %138, i64 0, i32 1
  %144 = load i64, i64* %143, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %145 = icmp eq i64 %142, %144
  br i1 %145, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %138, i64 4)
  br label %push.store.1

push.store.1:
  %146 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %138, i64 0, i32 2
  %147 = load i8*, i8** %146, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %148 = bitcast i8* %147 to i32*
  %149 = getelementptr inbounds i32, i32* %148, i64 %142
  store i32 %140, i32* %149, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %150 = add i64 %142, 1
  store i64 %150, i64* %141, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %151 = trunc i64 %150 to i32
  br label %for.inc

for.inc:
  %152 = load i32, i32* %right.addr, align 4
  %153 = add nsw i32 %152, 1
  store i32 %153, i32* %right.addr, align 4
  br label %for.cond

for.end:
  %154 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 6, i64* %154, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %155 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 6, i64* %155, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %156 = bitcast [6 x i32]* %arr.data.8 to i8*
  %157 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %156, i8** %157, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %158 = bitcast i8* %156 to i32*
  %159 = getelementptr inbounds i32, i32* %158, i64 0
  store i32 1, i32* %159, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %160 = getelementptr inbounds i32, i32* %158, i64 1
  store i32 0, i32* %160, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %161 = getelementptr inbounds i32, i32* %158, i64 2
  store i32 4, i32* %161, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %162 = getelementptr inbounds i32, i32* %158, i64 3
  store i32 0, i32* %162, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %163 = getelementptr inbounds i32, i32* %158, i64 4
  store i32 1, i32* %163, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %164 = getelementptr inbounds i32, i32* %158, i64 5
  store i32 0, i32* %164, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %165 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 2, i64* %165, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %166 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 2, i64* %166, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %167 = bitcast [2 x i32]* %arr.data.9 to i8*
  %168 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %167, i8** %168, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %169 = bitcast i8* %167 to i32*
  %170 = getelementptr inbounds i32, i32* %169, i64 0
  store i32 5, i32* %170, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %171 = getelementptr inbounds i32, i32* %169, i64 1
  store i32 1, i32* %171, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %172 = load %struct.nish_array*, %struct.nish_array** %long.addr, align 8
  %173 = call %struct.Bytes* @words(%struct.nish_array* %172)
  %174 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 0
  store i64 4, i64* %174, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %175 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 1
  store i64 4, i64* %175, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %176 = bitcast [4 x i32]* %arr.data.10 to i8*
  %177 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 2
  store i8* %176, i8** %177, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %178 = bitcast i8* %176 to i32*
  %179 = getelementptr inbounds i32, i32* %178, i64 0
  store i32 1, i32* %179, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %180 = getelementptr inbounds i32, i32* %178, i64 1
  store i32 2, i32* %180, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %181 = getelementptr inbounds i32, i32* %178, i64 2
  store i32 1, i32* %181, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %182 = getelementptr inbounds i32, i32* %178, i64 3
  store i32 4, i32* %182, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %183 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.10)
  %184 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 0
  store i64 2, i64* %184, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %185 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 1
  store i64 2, i64* %185, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %186 = bitcast [2 x %struct.Bytes*]* %arr.data.11 to i8*
  %187 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 2
  store i8* %186, i8** %187, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %188 = bitcast i8* %186 to %struct.Bytes**
  %189 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %188, i64 0
  store %struct.Bytes* %173, %struct.Bytes** %189, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %190 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %188, i64 1
  store %struct.Bytes* %183, %struct.Bytes** %190, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %191 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr.8, %struct.nish_array* %arr.hdr.9, %struct.nish_array* %arr.hdr.11)
  %192 = call %struct.Bytes* @one(%struct.Bytes* %191)
  call void @kerned(i8* bitcast ({ i64, [33 x i8] }* @.str.32 to i8*), %struct.Bytes* %192)
  %193 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 0
  store i64 6, i64* %193, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %194 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 1
  store i64 6, i64* %194, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %195 = bitcast [6 x i32]* %arr.data.12 to i8*
  %196 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 2
  store i8* %195, i8** %196, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %197 = bitcast i8* %195 to i32*
  %198 = getelementptr inbounds i32, i32* %197, i64 0
  store i32 1, i32* %198, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %199 = getelementptr inbounds i32, i32* %197, i64 1
  store i32 0, i32* %199, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %200 = getelementptr inbounds i32, i32* %197, i64 2
  store i32 4, i32* %200, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %201 = getelementptr inbounds i32, i32* %197, i64 3
  store i32 0, i32* %201, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %202 = getelementptr inbounds i32, i32* %197, i64 4
  store i32 1, i32* %202, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %203 = getelementptr inbounds i32, i32* %197, i64 5
  store i32 0, i32* %203, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %204 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 0
  store i64 2, i64* %204, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %205 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 1
  store i64 2, i64* %205, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %206 = bitcast [2 x i32]* %arr.data.13 to i8*
  %207 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 2
  store i8* %206, i8** %207, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %208 = bitcast i8* %206 to i32*
  %209 = getelementptr inbounds i32, i32* %208, i64 0
  store i32 5, i32* %209, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %210 = getelementptr inbounds i32, i32* %208, i64 1
  store i32 1, i32* %210, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %211 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 0
  store i64 5, i64* %211, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %212 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 1
  store i64 5, i64* %212, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %213 = bitcast [5 x i32]* %arr.data.14 to i8*
  %214 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 2
  store i8* %213, i8** %214, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %215 = bitcast i8* %213 to i32*
  %216 = getelementptr inbounds i32, i32* %215, i64 0
  store i32 1, i32* %216, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %217 = getelementptr inbounds i32, i32* %215, i64 1
  store i32 5, i32* %217, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %218 = getelementptr inbounds i32, i32* %215, i64 2
  store i32 50, i32* %218, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %219 = getelementptr inbounds i32, i32* %215, i64 3
  store i32 7, i32* %219, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %220 = getelementptr inbounds i32, i32* %215, i64 4
  store i32 70, i32* %220, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %221 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.14)
  %222 = call %struct.Bytes* @covers(i32 1)
  %223 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 0
  store i64 2, i64* %223, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %224 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 1
  store i64 2, i64* %224, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %225 = bitcast [2 x %struct.Bytes*]* %arr.data.15 to i8*
  %226 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 2
  store i8* %225, i8** %226, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %227 = bitcast i8* %225 to %struct.Bytes**
  %228 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %227, i64 0
  store %struct.Bytes* %221, %struct.Bytes** %228, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %229 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %227, i64 1
  store %struct.Bytes* %222, %struct.Bytes** %229, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %230 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr.12, %struct.nish_array* %arr.hdr.13, %struct.nish_array* %arr.hdr.15)
  %231 = call %struct.Bytes* @one(%struct.Bytes* %230)
  call void @kerned(i8* bitcast ({ i64, [19 x i8] }* @.str.33 to i8*), %struct.Bytes* %231)
  %232 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 0
  store i64 6, i64* %232, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %233 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 1
  store i64 6, i64* %233, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %234 = bitcast [6 x i32]* %arr.data.16 to i8*
  %235 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 2
  store i8* %234, i8** %235, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %236 = bitcast i8* %234 to i32*
  %237 = getelementptr inbounds i32, i32* %236, i64 0
  store i32 1, i32* %237, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %238 = getelementptr inbounds i32, i32* %236, i64 1
  store i32 0, i32* %238, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %239 = getelementptr inbounds i32, i32* %236, i64 2
  store i32 7, i32* %239, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %240 = getelementptr inbounds i32, i32* %236, i64 3
  store i32 0, i32* %240, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %241 = getelementptr inbounds i32, i32* %236, i64 4
  store i32 1, i32* %241, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %242 = getelementptr inbounds i32, i32* %236, i64 5
  store i32 0, i32* %242, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %243 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 0
  store i64 2, i64* %243, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %244 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 1
  store i64 2, i64* %244, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %245 = bitcast [2 x i32]* %arr.data.17 to i8*
  %246 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 2
  store i8* %245, i8** %246, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %247 = bitcast i8* %245 to i32*
  %248 = getelementptr inbounds i32, i32* %247, i64 0
  store i32 5, i32* %248, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %249 = getelementptr inbounds i32, i32* %247, i64 1
  store i32 1, i32* %249, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %250 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.18, i64 0, i32 0
  store i64 5, i64* %250, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %251 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.18, i64 0, i32 1
  store i64 5, i64* %251, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %252 = bitcast [5 x i32]* %arr.data.18 to i8*
  %253 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.18, i64 0, i32 2
  store i8* %252, i8** %253, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %254 = bitcast i8* %252 to i32*
  %255 = getelementptr inbounds i32, i32* %254, i64 0
  store i32 1, i32* %255, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %256 = getelementptr inbounds i32, i32* %254, i64 1
  store i32 4, i32* %256, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %257 = getelementptr inbounds i32, i32* %254, i64 2
  store i32 1, i32* %257, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %258 = getelementptr inbounds i32, i32* %254, i64 3
  store i32 2, i32* %258, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %259 = getelementptr inbounds i32, i32* %254, i64 4
  store i32 40, i32* %259, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %260 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.18)
  %261 = call %struct.Bytes* @covers(i32 1)
  %262 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.19, i64 0, i32 0
  store i64 2, i64* %262, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %263 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.19, i64 0, i32 1
  store i64 2, i64* %263, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %264 = bitcast [2 x %struct.Bytes*]* %arr.data.19 to i8*
  %265 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.19, i64 0, i32 2
  store i8* %264, i8** %265, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %266 = bitcast i8* %264 to %struct.Bytes**
  %267 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %266, i64 0
  store %struct.Bytes* %260, %struct.Bytes** %267, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %268 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %266, i64 1
  store %struct.Bytes* %261, %struct.Bytes** %268, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %269 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr.16, %struct.nish_array* %arr.hdr.17, %struct.nish_array* %arr.hdr.19)
  %270 = call %struct.Bytes* @one(%struct.Bytes* %269)
  call void @kerned(i8* bitcast ({ i64, [31 x i8] }* @.str.34 to i8*), %struct.Bytes* %270)
  %271 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.20, i64 0, i32 0
  store i64 6, i64* %271, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %272 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.20, i64 0, i32 1
  store i64 6, i64* %272, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %273 = bitcast [6 x i32]* %arr.data.20 to i8*
  %274 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.20, i64 0, i32 2
  store i8* %273, i8** %274, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %275 = bitcast i8* %273 to i32*
  %276 = getelementptr inbounds i32, i32* %275, i64 0
  store i32 1, i32* %276, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %277 = getelementptr inbounds i32, i32* %275, i64 1
  store i32 0, i32* %277, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %278 = getelementptr inbounds i32, i32* %275, i64 2
  store i32 1, i32* %278, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %279 = getelementptr inbounds i32, i32* %275, i64 3
  store i32 0, i32* %279, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %280 = getelementptr inbounds i32, i32* %275, i64 4
  store i32 1, i32* %280, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %281 = getelementptr inbounds i32, i32* %275, i64 5
  store i32 0, i32* %281, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %282 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.21, i64 0, i32 0
  store i64 2, i64* %282, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %283 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.21, i64 0, i32 1
  store i64 2, i64* %283, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %284 = bitcast [2 x i32]* %arr.data.21 to i8*
  %285 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.21, i64 0, i32 2
  store i8* %284, i8** %285, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %286 = bitcast i8* %284 to i32*
  %287 = getelementptr inbounds i32, i32* %286, i64 0
  store i32 5, i32* %287, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %288 = getelementptr inbounds i32, i32* %286, i64 1
  store i32 1, i32* %288, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %289 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.22, i64 0, i32 0
  store i64 5, i64* %289, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %290 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.22, i64 0, i32 1
  store i64 5, i64* %290, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %291 = bitcast [5 x i32]* %arr.data.22 to i8*
  %292 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.22, i64 0, i32 2
  store i8* %291, i8** %292, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %293 = bitcast i8* %291 to i32*
  %294 = getelementptr inbounds i32, i32* %293, i64 0
  store i32 2, i32* %294, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %295 = getelementptr inbounds i32, i32* %293, i64 1
  store i32 4, i32* %295, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %296 = getelementptr inbounds i32, i32* %293, i64 2
  store i32 9, i32* %296, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %297 = getelementptr inbounds i32, i32* %293, i64 3
  store i32 5, i32* %297, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %298 = getelementptr inbounds i32, i32* %293, i64 4
  store i32 9, i32* %298, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %299 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.22)
  %300 = call %struct.Bytes* @covers(i32 1)
  %301 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.23, i64 0, i32 0
  store i64 2, i64* %301, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %302 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.23, i64 0, i32 1
  store i64 2, i64* %302, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %303 = bitcast [2 x %struct.Bytes*]* %arr.data.23 to i8*
  %304 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.23, i64 0, i32 2
  store i8* %303, i8** %304, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %305 = bitcast i8* %303 to %struct.Bytes**
  %306 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %305, i64 0
  store %struct.Bytes* %299, %struct.Bytes** %306, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %307 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %305, i64 1
  store %struct.Bytes* %300, %struct.Bytes** %307, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %308 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr.20, %struct.nish_array* %arr.hdr.21, %struct.nish_array* %arr.hdr.23)
  %309 = call %struct.Bytes* @one(%struct.Bytes* %308)
  call void @kerned(i8* bitcast ({ i64, [23 x i8] }* @.str.35 to i8*), %struct.Bytes* %309)
  %310 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.24, i64 0, i32 0
  store i64 6, i64* %310, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %311 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.24, i64 0, i32 1
  store i64 6, i64* %311, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %312 = bitcast [6 x i32]* %arr.data.24 to i8*
  %313 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.24, i64 0, i32 2
  store i8* %312, i8** %313, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %314 = bitcast i8* %312 to i32*
  %315 = getelementptr inbounds i32, i32* %314, i64 0
  store i32 1, i32* %315, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %316 = getelementptr inbounds i32, i32* %314, i64 1
  store i32 0, i32* %316, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %317 = getelementptr inbounds i32, i32* %314, i64 2
  store i32 4, i32* %317, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %318 = getelementptr inbounds i32, i32* %314, i64 3
  store i32 1, i32* %318, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %319 = getelementptr inbounds i32, i32* %314, i64 4
  store i32 1, i32* %319, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %320 = getelementptr inbounds i32, i32* %314, i64 5
  store i32 0, i32* %320, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %321 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.25, i64 0, i32 0
  store i64 2, i64* %321, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %322 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.25, i64 0, i32 1
  store i64 2, i64* %322, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %323 = bitcast [2 x i32]* %arr.data.25 to i8*
  %324 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.25, i64 0, i32 2
  store i8* %323, i8** %324, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %325 = bitcast i8* %323 to i32*
  %326 = getelementptr inbounds i32, i32* %325, i64 0
  store i32 5, i32* %326, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %327 = getelementptr inbounds i32, i32* %325, i64 1
  store i32 1, i32* %327, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %328 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.26, i64 0, i32 0
  store i64 7, i64* %328, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %329 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.26, i64 0, i32 1
  store i64 7, i64* %329, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %330 = bitcast [7 x i32]* %arr.data.26 to i8*
  %331 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.26, i64 0, i32 2
  store i8* %330, i8** %331, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %332 = bitcast i8* %330 to i32*
  %333 = getelementptr inbounds i32, i32* %332, i64 0
  store i32 2, i32* %333, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %334 = getelementptr inbounds i32, i32* %332, i64 1
  store i32 4, i32* %334, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %335 = getelementptr inbounds i32, i32* %332, i64 2
  store i32 40, i32* %335, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %336 = getelementptr inbounds i32, i32* %332, i64 3
  store i32 1, i32* %336, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %337 = getelementptr inbounds i32, i32* %332, i64 4
  store i32 5, i32* %337, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %338 = getelementptr inbounds i32, i32* %332, i64 5
  store i32 50, i32* %338, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %339 = getelementptr inbounds i32, i32* %332, i64 6
  store i32 2, i32* %339, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %340 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.26)
  %341 = call %struct.Bytes* @covers(i32 1)
  %342 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.27, i64 0, i32 0
  store i64 2, i64* %342, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %343 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.27, i64 0, i32 1
  store i64 2, i64* %343, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %344 = bitcast [2 x %struct.Bytes*]* %arr.data.27 to i8*
  %345 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.27, i64 0, i32 2
  store i8* %344, i8** %345, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %346 = bitcast i8* %344 to %struct.Bytes**
  %347 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %346, i64 0
  store %struct.Bytes* %340, %struct.Bytes** %347, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %348 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %346, i64 1
  store %struct.Bytes* %341, %struct.Bytes** %348, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %349 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr.24, %struct.nish_array* %arr.hdr.25, %struct.nish_array* %arr.hdr.27)
  %350 = call %struct.Bytes* @one(%struct.Bytes* %349)
  call void @kerned(i8* bitcast ({ i64, [28 x i8] }* @.str.36 to i8*), %struct.Bytes* %350)
  %351 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.28, i64 0, i32 0
  store i64 16, i64* %351, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %352 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.28, i64 0, i32 1
  store i64 16, i64* %352, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %353 = bitcast [16 x i32]* %arr.data.28 to i8*
  %354 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.28, i64 0, i32 2
  store i8* %353, i8** %354, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %355 = bitcast i8* %353 to i32*
  %356 = getelementptr inbounds i32, i32* %355, i64 0
  store i32 2, i32* %356, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %357 = getelementptr inbounds i32, i32* %355, i64 1
  store i32 0, i32* %357, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %358 = getelementptr inbounds i32, i32* %355, i64 2
  store i32 4, i32* %358, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %359 = getelementptr inbounds i32, i32* %355, i64 3
  store i32 1, i32* %359, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %360 = getelementptr inbounds i32, i32* %355, i64 4
  store i32 0, i32* %360, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %361 = getelementptr inbounds i32, i32* %355, i64 5
  store i32 0, i32* %361, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %362 = getelementptr inbounds i32, i32* %355, i64 6
  store i32 2, i32* %362, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %363 = getelementptr inbounds i32, i32* %355, i64 7
  store i32 2, i32* %363, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %364 = getelementptr inbounds i32, i32* %355, i64 8
  store i32 11, i32* %364, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %365 = getelementptr inbounds i32, i32* %355, i64 9
  store i32 1, i32* %365, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %366 = getelementptr inbounds i32, i32* %355, i64 10
  store i32 12, i32* %366, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %367 = getelementptr inbounds i32, i32* %355, i64 11
  store i32 2, i32* %367, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %368 = getelementptr inbounds i32, i32* %355, i64 12
  store i32 21, i32* %368, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %369 = getelementptr inbounds i32, i32* %355, i64 13
  store i32 3, i32* %369, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %370 = getelementptr inbounds i32, i32* %355, i64 14
  store i32 22, i32* %370, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %371 = getelementptr inbounds i32, i32* %355, i64 15
  store i32 4, i32* %371, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %372 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.29, i64 0, i32 0
  store i64 3, i64* %372, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %373 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.29, i64 0, i32 1
  store i64 3, i64* %373, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %374 = bitcast [3 x i32]* %arr.data.29 to i8*
  %375 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.29, i64 0, i32 2
  store i8* %374, i8** %375, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %376 = bitcast i8* %374 to i32*
  %377 = getelementptr inbounds i32, i32* %376, i64 0
  store i32 1, i32* %377, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %378 = getelementptr inbounds i32, i32* %376, i64 1
  store i32 4, i32* %378, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %379 = getelementptr inbounds i32, i32* %376, i64 2
  store i32 5, i32* %379, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %380 = call %struct.Bytes* @allCovered()
  %381 = call %struct.Bytes* @ranged(i32 1)
  %382 = call %struct.Bytes* @ranged(i32 1)
  %383 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.30, i64 0, i32 0
  store i64 3, i64* %383, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %384 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.30, i64 0, i32 1
  store i64 3, i64* %384, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %385 = bitcast [3 x %struct.Bytes*]* %arr.data.30 to i8*
  %386 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.30, i64 0, i32 2
  store i8* %385, i8** %386, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %387 = bitcast i8* %385 to %struct.Bytes**
  %388 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %387, i64 0
  store %struct.Bytes* %380, %struct.Bytes** %388, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %389 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %387, i64 1
  store %struct.Bytes* %381, %struct.Bytes** %389, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %390 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %387, i64 2
  store %struct.Bytes* %382, %struct.Bytes** %390, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %391 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr.28, %struct.nish_array* %arr.hdr.29, %struct.nish_array* %arr.hdr.30)
  %392 = call %struct.Bytes* @one(%struct.Bytes* %391)
  call void @kerned(i8* bitcast ({ i64, [41 x i8] }* @.str.37 to i8*), %struct.Bytes* %392)
  %393 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.31, i64 0, i32 0
  store i64 8, i64* %393, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %394 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.31, i64 0, i32 1
  store i64 8, i64* %394, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %395 = bitcast [8 x i32]* %arr.data.31 to i8*
  %396 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.31, i64 0, i32 2
  store i8* %395, i8** %396, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %397 = bitcast i8* %395 to i32*
  %398 = getelementptr inbounds i32, i32* %397, i64 0
  store i32 1, i32* %398, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %399 = getelementptr inbounds i32, i32* %397, i64 1
  store i32 0, i32* %399, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %400 = getelementptr inbounds i32, i32* %397, i64 2
  store i32 4, i32* %400, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %401 = getelementptr inbounds i32, i32* %397, i64 3
  store i32 0, i32* %401, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %402 = getelementptr inbounds i32, i32* %397, i64 4
  store i32 3, i32* %402, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %403 = getelementptr inbounds i32, i32* %397, i64 5
  store i32 0, i32* %403, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %404 = getelementptr inbounds i32, i32* %397, i64 6
  store i32 0, i32* %404, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %405 = getelementptr inbounds i32, i32* %397, i64 7
  store i32 0, i32* %405, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %406 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.32, i64 0, i32 0
  store i64 4, i64* %406, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %407 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.32, i64 0, i32 1
  store i64 4, i64* %407, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %408 = bitcast [4 x i32]* %arr.data.32 to i8*
  %409 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.32, i64 0, i32 2
  store i8* %408, i8** %409, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %410 = bitcast i8* %408 to i32*
  %411 = getelementptr inbounds i32, i32* %410, i64 0
  store i32 5, i32* %411, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %412 = getelementptr inbounds i32, i32* %410, i64 1
  store i32 6, i32* %412, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %413 = getelementptr inbounds i32, i32* %410, i64 2
  store i32 7, i32* %413, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %414 = getelementptr inbounds i32, i32* %410, i64 3
  store i32 1, i32* %414, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %415 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.33, i64 0, i32 0
  store i64 3, i64* %415, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %416 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.33, i64 0, i32 1
  store i64 3, i64* %416, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %417 = bitcast [3 x i32]* %arr.data.33 to i8*
  %418 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.33, i64 0, i32 2
  store i8* %417, i8** %418, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %419 = bitcast i8* %417 to i32*
  %420 = getelementptr inbounds i32, i32* %419, i64 0
  store i32 1, i32* %420, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %421 = getelementptr inbounds i32, i32* %419, i64 1
  store i32 1, i32* %421, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %422 = getelementptr inbounds i32, i32* %419, i64 2
  store i32 40, i32* %422, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %423 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.33)
  %424 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.34, i64 0, i32 0
  store i64 3, i64* %424, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %425 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.34, i64 0, i32 1
  store i64 3, i64* %425, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %426 = bitcast [3 x i32]* %arr.data.34 to i8*
  %427 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.34, i64 0, i32 2
  store i8* %426, i8** %427, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %428 = bitcast i8* %426 to i32*
  %429 = getelementptr inbounds i32, i32* %428, i64 0
  store i32 1, i32* %429, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %430 = getelementptr inbounds i32, i32* %428, i64 1
  store i32 1, i32* %430, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %431 = getelementptr inbounds i32, i32* %428, i64 2
  store i32 50, i32* %431, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %432 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.34)
  %433 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.35, i64 0, i32 0
  store i64 3, i64* %433, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %434 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.35, i64 0, i32 1
  store i64 3, i64* %434, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %435 = bitcast [3 x i32]* %arr.data.35 to i8*
  %436 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.35, i64 0, i32 2
  store i8* %435, i8** %436, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %437 = bitcast i8* %435 to i32*
  %438 = getelementptr inbounds i32, i32* %437, i64 0
  store i32 1, i32* %438, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %439 = getelementptr inbounds i32, i32* %437, i64 1
  store i32 1, i32* %439, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %440 = getelementptr inbounds i32, i32* %437, i64 2
  store i32 60, i32* %440, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %441 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.35)
  %442 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.36, i64 0, i32 0
  store i64 5, i64* %442, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %443 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.36, i64 0, i32 1
  store i64 5, i64* %443, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %444 = bitcast [5 x i32]* %arr.data.36 to i8*
  %445 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.36, i64 0, i32 2
  store i8* %444, i8** %445, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %446 = bitcast i8* %444 to i32*
  %447 = getelementptr inbounds i32, i32* %446, i64 0
  store i32 2, i32* %447, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %448 = getelementptr inbounds i32, i32* %446, i64 1
  store i32 1, i32* %448, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %449 = getelementptr inbounds i32, i32* %446, i64 2
  store i32 4, i32* %449, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %450 = getelementptr inbounds i32, i32* %446, i64 3
  store i32 6, i32* %450, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %451 = getelementptr inbounds i32, i32* %446, i64 4
  store i32 0, i32* %451, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %452 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.36)
  %453 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.37, i64 0, i32 0
  store i64 4, i64* %453, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %454 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.37, i64 0, i32 1
  store i64 4, i64* %454, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %455 = bitcast [4 x %struct.Bytes*]* %arr.data.37 to i8*
  %456 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.37, i64 0, i32 2
  store i8* %455, i8** %456, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %457 = bitcast i8* %455 to %struct.Bytes**
  %458 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %457, i64 0
  store %struct.Bytes* %423, %struct.Bytes** %458, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %459 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %457, i64 1
  store %struct.Bytes* %432, %struct.Bytes** %459, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %460 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %457, i64 2
  store %struct.Bytes* %441, %struct.Bytes** %460, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %461 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %457, i64 3
  store %struct.Bytes* %452, %struct.Bytes** %461, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %462 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr.31, %struct.nish_array* %arr.hdr.32, %struct.nish_array* %arr.hdr.37)
  %463 = call %struct.Bytes* @one(%struct.Bytes* %462)
  call void @kerned(i8* bitcast ({ i64, [32 x i8] }* @.str.38 to i8*), %struct.Bytes* %463)
  %464 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.38, i64 0, i32 0
  store i64 1, i64* %464, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %465 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.38, i64 0, i32 1
  store i64 1, i64* %465, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %466 = bitcast [1 x i8*]* %arr.data.38 to i8*
  %467 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.38, i64 0, i32 2
  store i8* %466, i8** %467, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %468 = bitcast i8* %466 to i8**
  %469 = getelementptr inbounds i8*, i8** %468, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*), i8** %469, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %470 = call %struct.Bytes* @pair(i32 1, i32 4, i32 40)
  %471 = call %struct.Bytes* @pair(i32 1, i32 4, i32 400)
  %472 = call %struct.Bytes* @pair(i32 1, i32 5, i32 50)
  %473 = call i8* @nish_alloc_struct(i64 24)
  %474 = bitcast i8* %473 to %struct.nish_array*
  %475 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %474, i64 0, i32 0
  store i64 3, i64* %475, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %476 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %474, i64 0, i32 1
  store i64 3, i64* %476, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %477 = call i8* @nish_alloc_struct(i64 24)
  %478 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %474, i64 0, i32 2
  store i8* %477, i8** %478, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %479 = bitcast i8* %477 to %struct.Bytes**
  %480 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %479, i64 0
  store %struct.Bytes* %470, %struct.Bytes** %480, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %481 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %479, i64 1
  store %struct.Bytes* %471, %struct.Bytes** %481, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %482 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %479, i64 2
  store %struct.Bytes* %472, %struct.Bytes** %482, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %483 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.39, i64 0, i32 0
  store i64 1, i64* %483, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %484 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.39, i64 0, i32 1
  store i64 1, i64* %484, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %485 = bitcast [1 x %struct.nish_array*]* %arr.data.39 to i8*
  %486 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.39, i64 0, i32 2
  store i8* %485, i8** %486, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %487 = bitcast i8* %485 to %struct.nish_array**
  %488 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %487, i64 0
  store %struct.nish_array* %474, %struct.nish_array** %488, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %489 = call %struct.Bytes* @gpos(%struct.nish_array* %arr.hdr.38, %struct.nish_array* %arr.hdr.39)
  call void @kerned(i8* bitcast ({ i64, [37 x i8] }* @.str.39 to i8*), %struct.Bytes* %489)
  store i32 1, i32* %far.addr, align 4
  store i32 2, i32* %wide.addr, align 4
  %490 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.40, i64 0, i32 0
  store i64 1, i64* %490, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %491 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.40, i64 0, i32 1
  store i64 1, i64* %491, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %492 = bitcast [1 x i8*]* %arr.data.40 to i8*
  %493 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.40, i64 0, i32 2
  store i8* %492, i8** %493, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %494 = bitcast i8* %492 to i8**
  %495 = getelementptr inbounds i8*, i8** %494, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*), i8** %495, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %496 = load i32, i32* %wide.addr, align 4
  %497 = call %struct.Bytes* @$ref.0.fr0.$Bytes.2(i32 %496)
  %498 = load i32, i32* %far.addr, align 4
  %499 = call %struct.Bytes* @$ref.0.fr0.$Bytes.3(i32 %498)
  %500 = call %struct.Bytes* @none()
  %501 = call %struct.Bytes* @classes(%struct.Bytes* %497, %struct.Bytes* %499, %struct.Bytes* %500)
  %502 = call %struct.Bytes* @pair(i32 60000, i32 1, i32 40)
  %503 = call i8* @nish_alloc_struct(i64 24)
  %504 = bitcast i8* %503 to %struct.nish_array*
  %505 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %504, i64 0, i32 0
  store i64 2, i64* %505, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %506 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %504, i64 0, i32 1
  store i64 2, i64* %506, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %507 = call i8* @nish_alloc_struct(i64 16)
  %508 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %504, i64 0, i32 2
  store i8* %507, i8** %508, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %509 = bitcast i8* %507 to %struct.Bytes**
  %510 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %509, i64 0
  store %struct.Bytes* %501, %struct.Bytes** %510, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %511 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %509, i64 1
  store %struct.Bytes* %502, %struct.Bytes** %511, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %512 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.41, i64 0, i32 0
  store i64 1, i64* %512, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %513 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.41, i64 0, i32 1
  store i64 1, i64* %513, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %514 = bitcast [1 x %struct.nish_array*]* %arr.data.41 to i8*
  %515 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.41, i64 0, i32 2
  store i8* %514, i8** %515, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %516 = bitcast i8* %514 to %struct.nish_array**
  %517 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %516, i64 0
  store %struct.nish_array* %504, %struct.nish_array** %517, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %518 = call %struct.Bytes* @gpos(%struct.nish_array* %arr.hdr.40, %struct.nish_array* %arr.hdr.41)
  store %struct.Bytes* %518, %struct.Bytes** %cutLeft.addr, align 8
  %519 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.42, i64 0, i32 0
  store i64 1, i64* %519, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %520 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.42, i64 0, i32 1
  store i64 1, i64* %520, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %521 = bitcast [1 x i8*]* %arr.data.42 to i8*
  %522 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.42, i64 0, i32 2
  store i8* %521, i8** %522, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %523 = bitcast i8* %521 to i8**
  %524 = getelementptr inbounds i8*, i8** %523, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*), i8** %524, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %525 = load i32, i32* %wide.addr, align 4
  %526 = call %struct.Bytes* @$ref.0.fr0.$Bytes.2(i32 %525)
  %527 = call %struct.Bytes* @none()
  %528 = load i32, i32* %far.addr, align 4
  %529 = call %struct.Bytes* @$ref.0.fr0.$Bytes.3(i32 %528)
  %530 = call %struct.Bytes* @classes(%struct.Bytes* %526, %struct.Bytes* %527, %struct.Bytes* %529)
  %531 = call %struct.Bytes* @pair(i32 1, i32 60000, i32 50)
  %532 = call i8* @nish_alloc_struct(i64 24)
  %533 = bitcast i8* %532 to %struct.nish_array*
  %534 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %533, i64 0, i32 0
  store i64 2, i64* %534, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %535 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %533, i64 0, i32 1
  store i64 2, i64* %535, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %536 = call i8* @nish_alloc_struct(i64 16)
  %537 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %533, i64 0, i32 2
  store i8* %536, i8** %537, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %538 = bitcast i8* %536 to %struct.Bytes**
  %539 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %538, i64 0
  store %struct.Bytes* %530, %struct.Bytes** %539, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %540 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %538, i64 1
  store %struct.Bytes* %531, %struct.Bytes** %540, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %541 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.43, i64 0, i32 0
  store i64 1, i64* %541, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %542 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.43, i64 0, i32 1
  store i64 1, i64* %542, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %543 = bitcast [1 x %struct.nish_array*]* %arr.data.43 to i8*
  %544 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.43, i64 0, i32 2
  store i8* %543, i8** %544, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %545 = bitcast i8* %543 to %struct.nish_array**
  %546 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %545, i64 0
  store %struct.nish_array* %533, %struct.nish_array** %546, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %547 = call %struct.Bytes* @gpos(%struct.nish_array* %arr.hdr.42, %struct.nish_array* %arr.hdr.43)
  store %struct.Bytes* %547, %struct.Bytes** %cutRight.addr, align 8
  store i32 1, i32* %showFar.addr, align 4
  %548 = call %struct.Bytes* @segment(i32 1)
  %549 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.44, i64 0, i32 0
  store i64 1, i64* %549, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %550 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.44, i64 0, i32 1
  store i64 1, i64* %550, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %551 = bitcast [1 x %struct.Bytes*]* %arr.data.44 to i8*
  %552 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.44, i64 0, i32 2
  store i8* %551, i8** %552, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %553 = bitcast i8* %551 to %struct.Bytes**
  %554 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %553, i64 0
  store %struct.Bytes* %548, %struct.Bytes** %554, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %555 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.44)
  %556 = call %struct.Tables* @plain(%struct.Bytes* %555)
  %557 = load %struct.Bytes*, %struct.Bytes** %cutLeft.addr, align 8
  %558 = call %struct.Tables* @Tables.add(%struct.Tables* %556, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), %struct.Bytes* %557)
  %559 = call %struct.nish_array* @Tables.file(%struct.Tables* %558)
  %560 = load i32, i32* %showFar.addr, align 4
  call void @shown$fn.ref.0(i8* bitcast ({ i64, [32 x i8] }* @.str.40 to i8*), %struct.nish_array* %559, i32 %560)
  %561 = call %struct.Bytes* @segment(i32 1)
  %562 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.45, i64 0, i32 0
  store i64 1, i64* %562, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %563 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.45, i64 0, i32 1
  store i64 1, i64* %563, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %564 = bitcast [1 x %struct.Bytes*]* %arr.data.45 to i8*
  %565 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.45, i64 0, i32 2
  store i8* %564, i8** %565, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %566 = bitcast i8* %564 to %struct.Bytes**
  %567 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %566, i64 0
  store %struct.Bytes* %561, %struct.Bytes** %567, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %568 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.45)
  %569 = call %struct.Tables* @plain(%struct.Bytes* %568)
  %570 = load %struct.Bytes*, %struct.Bytes** %cutRight.addr, align 8
  %571 = call %struct.Tables* @Tables.add(%struct.Tables* %569, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), %struct.Bytes* %570)
  %572 = call %struct.nish_array* @Tables.file(%struct.Tables* %571)
  %573 = load i32, i32* %showFar.addr, align 4
  call void @shown$fn.ref.0(i8* bitcast ({ i64, [33 x i8] }* @.str.41 to i8*), %struct.nish_array* %572, i32 %573)
  %574 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.46, i64 0, i32 0
  store i64 4, i64* %574, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %575 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.46, i64 0, i32 1
  store i64 4, i64* %575, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %576 = bitcast [4 x i32]* %arr.data.46 to i8*
  %577 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.46, i64 0, i32 2
  store i8* %576, i8** %577, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %578 = bitcast i8* %576 to i32*
  %579 = getelementptr inbounds i32, i32* %578, i64 0
  store i32 2, i32* %579, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %580 = getelementptr inbounds i32, i32* %578, i64 1
  store i32 1, i32* %580, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %581 = getelementptr inbounds i32, i32* %578, i64 2
  store i32 4, i32* %581, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %582 = getelementptr inbounds i32, i32* %578, i64 3
  store i32 6, i32* %582, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %583 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.46)
  %584 = call %struct.nish_array* @cutAfter(%struct.Bytes* %583)
  call void @shown$fn.9.showPairs(i8* bitcast ({ i64, [29 x i8] }* @.str.42 to i8*), %struct.nish_array* %584)
  %585 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.47, i64 0, i32 0
  store i64 2, i64* %585, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %586 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.47, i64 0, i32 1
  store i64 2, i64* %586, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %587 = bitcast [2 x i32]* %arr.data.47 to i8*
  %588 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.47, i64 0, i32 2
  store i8* %587, i8** %588, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %589 = bitcast i8* %587 to i32*
  %590 = getelementptr inbounds i32, i32* %589, i64 0
  store i32 1, i32* %590, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %591 = getelementptr inbounds i32, i32* %589, i64 1
  store i32 1, i32* %591, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %592 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.47)
  %593 = call %struct.nish_array* @cutAfter(%struct.Bytes* %592)
  call void @shown$fn.12.pairs$arrow4(i8* bitcast ({ i64, [28 x i8] }* @.str.43 to i8*), %struct.nish_array* %593)
  %594 = call i8* @nish_alloc_struct(i64 8)
  %595 = bitcast i8* %594 to %struct.Bytes*
  %596 = call i8* @nish_alloc_struct(i64 24)
  %597 = bitcast i8* %596 to %struct.nish_array*
  %598 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %597, i64 0, i32 0
  store i64 0, i64* %598, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %599 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %597, i64 0, i32 1
  store i64 0, i64* %599, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %600 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %597, i64 0, i32 2
  store i8* null, i8** %600, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %601 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %595, i32 0, i32 0
  store %struct.nish_array* %597, %struct.nish_array** %601, align 8, !tbaa !15
  store %struct.Bytes* %595, %struct.Bytes** %row.addr, align 8
  br label %while.cond

while.cond:
  %602 = load %struct.Bytes*, %struct.Bytes** %row.addr, align 8
  %603 = call i32 @Bytes.size(%struct.Bytes* %602)
  %604 = icmp slt i32 %603, 65538
  br i1 %604, label %while.body, label %while.end

while.body:
  %605 = load %struct.Bytes*, %struct.Bytes** %row.addr, align 8
  %606 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %605, i32 0)
  br label %while.cond

while.end:
  %607 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.48, i64 0, i32 0
  store i64 8, i64* %607, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %608 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.48, i64 0, i32 1
  store i64 8, i64* %608, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %609 = bitcast [8 x i32]* %arr.data.48 to i8*
  %610 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.48, i64 0, i32 2
  store i8* %609, i8** %610, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %611 = bitcast i8* %609 to i32*
  %612 = getelementptr inbounds i32, i32* %611, i64 0
  store i32 2, i32* %612, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %613 = getelementptr inbounds i32, i32* %611, i64 1
  store i32 0, i32* %613, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %614 = getelementptr inbounds i32, i32* %611, i64 2
  store i32 4, i32* %614, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %615 = getelementptr inbounds i32, i32* %611, i64 3
  store i32 0, i32* %615, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %616 = getelementptr inbounds i32, i32* %611, i64 4
  store i32 0, i32* %616, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %617 = getelementptr inbounds i32, i32* %611, i64 5
  store i32 0, i32* %617, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %618 = getelementptr inbounds i32, i32* %611, i64 6
  store i32 1, i32* %618, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %619 = getelementptr inbounds i32, i32* %611, i64 7
  store i32 32769, i32* %619, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %620 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.49, i64 0, i32 0
  store i64 3, i64* %620, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %621 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.49, i64 0, i32 1
  store i64 3, i64* %621, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %622 = bitcast [3 x i32]* %arr.data.49 to i8*
  %623 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.49, i64 0, i32 2
  store i8* %622, i8** %623, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %624 = bitcast i8* %622 to i32*
  %625 = getelementptr inbounds i32, i32* %624, i64 0
  store i32 1, i32* %625, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %626 = getelementptr inbounds i32, i32* %624, i64 1
  store i32 4, i32* %626, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %627 = getelementptr inbounds i32, i32* %624, i64 2
  store i32 5, i32* %627, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %628 = call %struct.Bytes* @allCovered()
  %629 = call %struct.Bytes* @none()
  %630 = call %struct.Bytes* @none()
  %631 = load %struct.Bytes*, %struct.Bytes** %row.addr, align 8
  %632 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.50, i64 0, i32 0
  store i64 4, i64* %632, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %633 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.50, i64 0, i32 1
  store i64 4, i64* %633, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %634 = bitcast [4 x %struct.Bytes*]* %arr.data.50 to i8*
  %635 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.50, i64 0, i32 2
  store i8* %634, i8** %635, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %636 = bitcast i8* %634 to %struct.Bytes**
  %637 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %636, i64 0
  store %struct.Bytes* %628, %struct.Bytes** %637, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %638 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %636, i64 1
  store %struct.Bytes* %629, %struct.Bytes** %638, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %639 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %636, i64 2
  store %struct.Bytes* %630, %struct.Bytes** %639, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %640 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %636, i64 3
  store %struct.Bytes* %631, %struct.Bytes** %640, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %641 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr.48, %struct.nish_array* %arr.hdr.49, %struct.nish_array* %arr.hdr.50)
  %642 = call %struct.Bytes* @one(%struct.Bytes* %641)
  call void @kerned(i8* bitcast ({ i64, [23 x i8] }* @.str.44 to i8*), %struct.Bytes* %642)
  %643 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.51, i64 0, i32 0
  store i64 1, i64* %643, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %644 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.51, i64 0, i32 1
  store i64 1, i64* %644, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %645 = bitcast [1 x i8*]* %arr.data.51 to i8*
  %646 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.51, i64 0, i32 2
  store i8* %645, i8** %646, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %647 = bitcast i8* %645 to i8**
  %648 = getelementptr inbounds i8*, i8** %647, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.46 to i8*), i8** %648, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %649 = call %struct.Bytes* @pair(i32 1, i32 4, i32 40)
  %650 = call i8* @nish_alloc_struct(i64 24)
  %651 = bitcast i8* %650 to %struct.nish_array*
  %652 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %651, i64 0, i32 0
  store i64 1, i64* %652, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %653 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %651, i64 0, i32 1
  store i64 1, i64* %653, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %654 = call i8* @nish_alloc_struct(i64 8)
  %655 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %651, i64 0, i32 2
  store i8* %654, i8** %655, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %656 = bitcast i8* %654 to %struct.Bytes**
  %657 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %656, i64 0
  store %struct.Bytes* %649, %struct.Bytes** %657, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %658 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.52, i64 0, i32 0
  store i64 1, i64* %658, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %659 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.52, i64 0, i32 1
  store i64 1, i64* %659, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %660 = bitcast [1 x %struct.nish_array*]* %arr.data.52 to i8*
  %661 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.52, i64 0, i32 2
  store i8* %660, i8** %661, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %662 = bitcast i8* %660 to %struct.nish_array**
  %663 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %662, i64 0
  store %struct.nish_array* %651, %struct.nish_array** %663, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %664 = call %struct.Bytes* @gpos(%struct.nish_array* %arr.hdr.51, %struct.nish_array* %arr.hdr.52)
  call void @kerned(i8* bitcast ({ i64, [26 x i8] }* @.str.45 to i8*), %struct.Bytes* %664)
  %665 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.53, i64 0, i32 0
  store i64 1, i64* %665, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %666 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.53, i64 0, i32 1
  store i64 1, i64* %666, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %667 = bitcast [1 x i8*]* %arr.data.53 to i8*
  %668 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.53, i64 0, i32 2
  store i8* %667, i8** %668, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %669 = bitcast i8* %667 to i8**
  %670 = getelementptr inbounds i8*, i8** %669, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.48 to i8*), i8** %670, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %671 = call %struct.Bytes* @pair(i32 1, i32 4, i32 40)
  %672 = call i8* @nish_alloc_struct(i64 24)
  %673 = bitcast i8* %672 to %struct.nish_array*
  %674 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %673, i64 0, i32 0
  store i64 1, i64* %674, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %675 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %673, i64 0, i32 1
  store i64 1, i64* %675, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %676 = call i8* @nish_alloc_struct(i64 8)
  %677 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %673, i64 0, i32 2
  store i8* %676, i8** %677, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %678 = bitcast i8* %676 to %struct.Bytes**
  %679 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %678, i64 0
  store %struct.Bytes* %671, %struct.Bytes** %679, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %680 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.54, i64 0, i32 0
  store i64 1, i64* %680, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %681 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.54, i64 0, i32 1
  store i64 1, i64* %681, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %682 = bitcast [1 x %struct.nish_array*]* %arr.data.54 to i8*
  %683 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.54, i64 0, i32 2
  store i8* %682, i8** %683, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %684 = bitcast i8* %682 to %struct.nish_array**
  %685 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %684, i64 0
  store %struct.nish_array* %673, %struct.nish_array** %685, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %686 = call %struct.Bytes* @gpos(%struct.nish_array* %arr.hdr.53, %struct.nish_array* %arr.hdr.54)
  call void @kerned(i8* bitcast ({ i64, [26 x i8] }* @.str.47 to i8*), %struct.Bytes* %686)
  %687 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.55, i64 0, i32 0
  store i64 2, i64* %687, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %688 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.55, i64 0, i32 1
  store i64 2, i64* %688, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %689 = bitcast [2 x i8*]* %arr.data.55 to i8*
  %690 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.55, i64 0, i32 2
  store i8* %689, i8** %690, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %691 = bitcast i8* %689 to i8**
  %692 = getelementptr inbounds i8*, i8** %691, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*), i8** %692, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %693 = getelementptr inbounds i8*, i8** %691, i64 1
  store i8* bitcast ({ i64, [5 x i8] }* @.str.48 to i8*), i8** %693, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %694 = call %struct.Bytes* @pair(i32 1, i32 4, i32 40)
  %695 = call i8* @nish_alloc_struct(i64 24)
  %696 = bitcast i8* %695 to %struct.nish_array*
  %697 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %696, i64 0, i32 0
  store i64 1, i64* %697, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %698 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %696, i64 0, i32 1
  store i64 1, i64* %698, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %699 = call i8* @nish_alloc_struct(i64 8)
  %700 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %696, i64 0, i32 2
  store i8* %699, i8** %700, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %701 = bitcast i8* %699 to %struct.Bytes**
  %702 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %701, i64 0
  store %struct.Bytes* %694, %struct.Bytes** %702, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %703 = call %struct.Bytes* @pair(i32 1, i32 4, i32 400)
  %704 = call i8* @nish_alloc_struct(i64 24)
  %705 = bitcast i8* %704 to %struct.nish_array*
  %706 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %705, i64 0, i32 0
  store i64 1, i64* %706, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %707 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %705, i64 0, i32 1
  store i64 1, i64* %707, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %708 = call i8* @nish_alloc_struct(i64 8)
  %709 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %705, i64 0, i32 2
  store i8* %708, i8** %709, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %710 = bitcast i8* %708 to %struct.Bytes**
  %711 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %710, i64 0
  store %struct.Bytes* %703, %struct.Bytes** %711, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %712 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.56, i64 0, i32 0
  store i64 2, i64* %712, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %713 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.56, i64 0, i32 1
  store i64 2, i64* %713, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %714 = bitcast [2 x %struct.nish_array*]* %arr.data.56 to i8*
  %715 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.56, i64 0, i32 2
  store i8* %714, i8** %715, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %716 = bitcast i8* %714 to %struct.nish_array**
  %717 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %716, i64 0
  store %struct.nish_array* %696, %struct.nish_array** %717, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %718 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %716, i64 1
  store %struct.nish_array* %705, %struct.nish_array** %718, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %719 = call %struct.Bytes* @gpos(%struct.nish_array* %arr.hdr.55, %struct.nish_array* %arr.hdr.56)
  call void @kerned(i8* bitcast ({ i64, [24 x i8] }* @.str.49 to i8*), %struct.Bytes* %719)
  %720 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.57, i64 0, i32 0
  store i64 2, i64* %720, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %721 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.57, i64 0, i32 1
  store i64 2, i64* %721, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %722 = bitcast [2 x i8*]* %arr.data.57 to i8*
  %723 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.57, i64 0, i32 2
  store i8* %722, i8** %723, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %724 = bitcast i8* %722 to i8**
  %725 = getelementptr inbounds i8*, i8** %724, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.48 to i8*), i8** %725, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %726 = getelementptr inbounds i8*, i8** %724, i64 1
  store i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*), i8** %726, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %727 = call %struct.Bytes* @pair(i32 1, i32 4, i32 400)
  %728 = call i8* @nish_alloc_struct(i64 24)
  %729 = bitcast i8* %728 to %struct.nish_array*
  %730 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %729, i64 0, i32 0
  store i64 1, i64* %730, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %731 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %729, i64 0, i32 1
  store i64 1, i64* %731, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %732 = call i8* @nish_alloc_struct(i64 8)
  %733 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %729, i64 0, i32 2
  store i8* %732, i8** %733, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %734 = bitcast i8* %732 to %struct.Bytes**
  %735 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %734, i64 0
  store %struct.Bytes* %727, %struct.Bytes** %735, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %736 = call %struct.Bytes* @pair(i32 1, i32 4, i32 40)
  %737 = call i8* @nish_alloc_struct(i64 24)
  %738 = bitcast i8* %737 to %struct.nish_array*
  %739 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %738, i64 0, i32 0
  store i64 1, i64* %739, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %740 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %738, i64 0, i32 1
  store i64 1, i64* %740, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %741 = call i8* @nish_alloc_struct(i64 8)
  %742 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %738, i64 0, i32 2
  store i8* %741, i8** %742, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %743 = bitcast i8* %741 to %struct.Bytes**
  %744 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %743, i64 0
  store %struct.Bytes* %736, %struct.Bytes** %744, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %745 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.58, i64 0, i32 0
  store i64 2, i64* %745, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %746 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.58, i64 0, i32 1
  store i64 2, i64* %746, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %747 = bitcast [2 x %struct.nish_array*]* %arr.data.58 to i8*
  %748 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.58, i64 0, i32 2
  store i8* %747, i8** %748, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %749 = bitcast i8* %747 to %struct.nish_array**
  %750 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %749, i64 0
  store %struct.nish_array* %729, %struct.nish_array** %750, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %751 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %749, i64 1
  store %struct.nish_array* %738, %struct.nish_array** %751, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %752 = call %struct.Bytes* @gpos(%struct.nish_array* %arr.hdr.57, %struct.nish_array* %arr.hdr.58)
  call void @kerned(i8* bitcast ({ i64, [23 x i8] }* @.str.50 to i8*), %struct.Bytes* %752)
  store i32 3, i32* %short.addr, align 4
  %753 = call %struct.Bytes* @segment(i32 1)
  %754 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.59, i64 0, i32 0
  store i64 1, i64* %754, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %755 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.59, i64 0, i32 1
  store i64 1, i64* %755, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %756 = bitcast [1 x %struct.Bytes*]* %arr.data.59 to i8*
  %757 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.59, i64 0, i32 2
  store i8* %756, i8** %757, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %758 = bitcast i8* %756 to %struct.Bytes**
  %759 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %758, i64 0
  store %struct.Bytes* %753, %struct.Bytes** %759, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %760 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.59)
  %761 = call %struct.Tables* @plain(%struct.Bytes* %760)
  %762 = load i32, i32* %short.addr, align 4
  %763 = call %struct.Bytes* @$ref.0.fr0.$Bytes.4(i32 %762)
  %764 = call %struct.Tables* @Tables.add(%struct.Tables* %761, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), %struct.Bytes* %763)
  %765 = call %struct.nish_array* @Tables.file(%struct.Tables* %764)
  call void @shown$fn.9.showPairs(i8* bitcast ({ i64, [31 x i8] }* @.str.51 to i8*), %struct.nish_array* %765)
  %766 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.60, i64 0, i32 0
  store i64 2, i64* %766, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %767 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.60, i64 0, i32 1
  store i64 2, i64* %767, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %768 = bitcast [2 x i32]* %arr.data.60 to i8*
  %769 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.60, i64 0, i32 2
  store i8* %768, i8** %769, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %770 = bitcast i8* %768 to i32*
  %771 = getelementptr inbounds i32, i32* %770, i64 0
  store i32 0, i32* %771, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %772 = getelementptr inbounds i32, i32* %770, i64 1
  store i32 1, i32* %772, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %773 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.60)
  %774 = call %struct.Bytes* @kernTable(i32 1, i32 4, i32 40)
  %775 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %774, i32 0, i32 0
  %776 = load %struct.nish_array*, %struct.nish_array** %775, align 8, !tbaa !15
  %777 = call %struct.Bytes* @Bytes.add(%struct.Bytes* %773, %struct.nish_array* %776)
  %778 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.61, i64 0, i32 0
  store i64 3, i64* %778, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %779 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.61, i64 0, i32 1
  store i64 3, i64* %779, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %780 = bitcast [3 x i32]* %arr.data.61 to i8*
  %781 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.61, i64 0, i32 2
  store i8* %780, i8** %781, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %782 = bitcast i8* %780 to i32*
  %783 = getelementptr inbounds i32, i32* %782, i64 0
  store i32 1, i32* %783, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %784 = getelementptr inbounds i32, i32* %782, i64 1
  store i32 5, i32* %784, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %785 = getelementptr inbounds i32, i32* %782, i64 2
  store i32 50, i32* %785, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %786 = call %struct.Bytes* @Bytes.u16s(%struct.Bytes* %777, %struct.nish_array* %arr.hdr.61)
  store %struct.Bytes* %786, %struct.Bytes** %spare.addr, align 8
  %787 = call %struct.Bytes* @segment(i32 1)
  %788 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.62, i64 0, i32 0
  store i64 1, i64* %788, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %789 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.62, i64 0, i32 1
  store i64 1, i64* %789, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %790 = bitcast [1 x %struct.Bytes*]* %arr.data.62 to i8*
  %791 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.62, i64 0, i32 2
  store i8* %790, i8** %791, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %792 = bitcast i8* %790 to %struct.Bytes**
  %793 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %792, i64 0
  store %struct.Bytes* %787, %struct.Bytes** %793, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %794 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.62)
  %795 = call %struct.Tables* @plain(%struct.Bytes* %794)
  %796 = load %struct.Bytes*, %struct.Bytes** %spare.addr, align 8
  %797 = call %struct.Tables* @Tables.add(%struct.Tables* %795, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), %struct.Bytes* %796)
  %798 = call %struct.nish_array* @Tables.file(%struct.Tables* %797)
  call void @shown$fn.9.showPairs(i8* bitcast ({ i64, [35 x i8] }* @.str.52 to i8*), %struct.nish_array* %798)
  %799 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.63, i64 0, i32 0
  store i64 2, i64* %799, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %800 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.63, i64 0, i32 1
  store i64 2, i64* %800, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %801 = bitcast [2 x i32]* %arr.data.63 to i8*
  %802 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.63, i64 0, i32 2
  store i8* %801, i8** %802, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %803 = bitcast i8* %801 to i32*
  %804 = getelementptr inbounds i32, i32* %803, i64 0
  store i32 0, i32* %804, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %805 = getelementptr inbounds i32, i32* %803, i64 1
  store i32 2, i32* %805, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %806 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.63)
  %807 = call %struct.Bytes* @kernTable(i32 1, i32 4, i32 29768)
  %808 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %807, i32 0, i32 0
  %809 = load %struct.nish_array*, %struct.nish_array** %808, align 8, !tbaa !15
  %810 = call %struct.Bytes* @Bytes.add(%struct.Bytes* %806, %struct.nish_array* %809)
  %811 = call %struct.Bytes* @kernTable(i32 1, i32 4, i32 29768)
  %812 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %811, i32 0, i32 0
  %813 = load %struct.nish_array*, %struct.nish_array** %812, align 8, !tbaa !15
  %814 = call %struct.Bytes* @Bytes.add(%struct.Bytes* %810, %struct.nish_array* %813)
  store %struct.Bytes* %814, %struct.Bytes** %twice.addr, align 8
  %815 = call %struct.Bytes* @segment(i32 1)
  %816 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.64, i64 0, i32 0
  store i64 1, i64* %816, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %817 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.64, i64 0, i32 1
  store i64 1, i64* %817, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %818 = bitcast [1 x %struct.Bytes*]* %arr.data.64 to i8*
  %819 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.64, i64 0, i32 2
  store i8* %818, i8** %819, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %820 = bitcast i8* %818 to %struct.Bytes**
  %821 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %820, i64 0
  store %struct.Bytes* %815, %struct.Bytes** %821, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %822 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.64)
  %823 = call %struct.Tables* @plain(%struct.Bytes* %822)
  %824 = load %struct.Bytes*, %struct.Bytes** %twice.addr, align 8
  %825 = call %struct.Tables* @Tables.add(%struct.Tables* %823, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), %struct.Bytes* %824)
  %826 = call %struct.nish_array* @Tables.file(%struct.Tables* %825)
  call void @shown$fn.9.showPairs(i8* bitcast ({ i64, [16 x i8] }* @.str.53 to i8*), %struct.nish_array* %826)
  %827 = call %struct.Bytes* @segment(i32 1)
  %828 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.65, i64 0, i32 0
  store i64 1, i64* %828, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %829 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.65, i64 0, i32 1
  store i64 1, i64* %829, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %830 = bitcast [1 x %struct.Bytes*]* %arr.data.65 to i8*
  %831 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.65, i64 0, i32 2
  store i8* %830, i8** %831, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %832 = bitcast i8* %830 to %struct.Bytes**
  %833 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %832, i64 0
  store %struct.Bytes* %827, %struct.Bytes** %833, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %834 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.65)
  %835 = call %struct.Tables* @plain(%struct.Bytes* %834)
  %836 = load i32, i32* %short.addr, align 4
  %837 = call %struct.Bytes* @$ref.0.fr0.$Bytes.4(i32 %836)
  %838 = call %struct.Tables* @Tables.add(%struct.Tables* %835, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), %struct.Bytes* %837)
  %839 = call %struct.Bytes* @pair(i32 1, i32 4, i32 40)
  %840 = call %struct.Bytes* @one(%struct.Bytes* %839)
  %841 = call %struct.Tables* @Tables.add(%struct.Tables* %838, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), %struct.Bytes* %840)
  store %struct.Tables* %841, %struct.Tables** %both.addr, align 8
  %842 = load %struct.Tables*, %struct.Tables** %both.addr, align 8
  %843 = call %struct.nish_array* @Tables.file(%struct.Tables* %842)
  call void @shown$fn.9.showPairs(i8* bitcast ({ i64, [17 x i8] }* @.str.54 to i8*), %struct.nish_array* %843)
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
  %boxed.addr = alloca %struct.Bytes*, align 8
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
  %place.addr = alloca { i32, [1 x i64] }, align 8
  %again.addr = alloca %struct.Bytes*, align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [7 x i32], align 8
  %repeated.addr = alloca %struct.Tables*, align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [1 x %struct.Bytes*], align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [2 x i32], align 8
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
  call void @shown$fn.15.outlines$arrow1(i8* bitcast ({ i64, [25 x i8] }* @.str.55 to i8*), %struct.nish_array* %42, { i32, [1 x i64] } %43)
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
  %54 = bitcast i8* %53 to %struct.Bytes*
  %55 = call i8* @nish_alloc_struct(i64 24)
  %56 = bitcast i8* %55 to %struct.nish_array*
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 0
  store i64 0, i64* %57, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 1
  store i64 0, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 2
  store i8* null, i8** %59, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %60 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %54, i32 0, i32 0
  store %struct.nish_array* %56, %struct.nish_array** %60, align 8, !tbaa !15
  %61 = load %struct.Bytes*, %struct.Bytes** %square.addr, align 8
  %62 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %61, i32 0, i32 0
  %63 = load %struct.nish_array*, %struct.nish_array** %62, align 8, !tbaa !15
  %64 = call %struct.Bytes* @Bytes.add(%struct.Bytes* %54, %struct.nish_array* %63)
  store %struct.Bytes* %64, %struct.Bytes** %boxed.addr, align 8
  %65 = load %struct.Bytes*, %struct.Bytes** %boxed.addr, align 8
  %66 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %65, i32 0, i32 0
  %67 = load %struct.nish_array*, %struct.nish_array** %66, align 8, !tbaa !15
  call void @write16(%struct.nish_array* %67, i32 2, i32 100)
  %68 = call i8* @nish_alloc_struct(i64 8)
  %69 = bitcast i8* %68 to %struct.Tables*
  %70 = call i8* @nish_alloc_struct(i64 24)
  %71 = bitcast i8* %70 to %struct.nish_array*
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 0
  store i64 0, i64* %72, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 1
  store i64 0, i64* %73, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 2
  store i8* null, i8** %74, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %75 = getelementptr inbounds %struct.Tables, %struct.Tables* %69, i32 0, i32 0
  store %struct.nish_array* %71, %struct.nish_array** %75, align 8, !tbaa !21
  %76 = call %struct.Bytes* @madeHead(i1 true)
  %77 = call %struct.Tables* @Tables.add(%struct.Tables* %69, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), %struct.Bytes* %76)
  %78 = call %struct.Bytes* @madeHhea(i32 1)
  %79 = call %struct.Tables* @Tables.add(%struct.Tables* %77, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), %struct.Bytes* %78)
  %80 = call i8* @nish_alloc_struct(i64 8)
  %81 = bitcast i8* %80 to %struct.Bytes*
  %82 = call i8* @nish_alloc_struct(i64 24)
  %83 = bitcast i8* %82 to %struct.nish_array*
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %83, i64 0, i32 0
  store i64 0, i64* %84, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %83, i64 0, i32 1
  store i64 0, i64* %85, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %86 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %83, i64 0, i32 2
  store i8* null, i8** %86, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %87 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %81, i32 0, i32 0
  store %struct.nish_array* %83, %struct.nish_array** %87, align 8, !tbaa !15
  %88 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %81, i32 65536)
  %89 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %88, i32 2)
  %90 = call %struct.Tables* @Tables.add(%struct.Tables* %79, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), %struct.Bytes* %89)
  %91 = call %struct.Bytes* @segment(i32 1)
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 1, i64* %92, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %93 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 1, i64* %93, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %94 = bitcast [1 x %struct.Bytes*]* %arr.data.1 to i8*
  %95 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %94, i8** %95, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %96 = bitcast i8* %94 to %struct.Bytes**
  %97 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %96, i64 0
  store %struct.Bytes* %91, %struct.Bytes** %97, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %98 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.1)
  %99 = call %struct.Tables* @Tables.add(%struct.Tables* %90, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), %struct.Bytes* %98)
  %100 = call i8* @nish_alloc_struct(i64 8)
  %101 = bitcast i8* %100 to %struct.Bytes*
  %102 = call i8* @nish_alloc_struct(i64 24)
  %103 = bitcast i8* %102 to %struct.nish_array*
  %104 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %103, i64 0, i32 0
  store i64 0, i64* %104, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %105 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %103, i64 0, i32 1
  store i64 0, i64* %105, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %106 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %103, i64 0, i32 2
  store i8* null, i8** %106, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %107 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %101, i32 0, i32 0
  store %struct.nish_array* %103, %struct.nish_array** %107, align 8, !tbaa !15
  %108 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %101, i32 0)
  %109 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %108, i32 0)
  %110 = load %struct.Bytes*, %struct.Bytes** %boxed.addr, align 8
  %111 = call i32 @Bytes.size(%struct.Bytes* %110)
  %112 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %109, i32 %111)
  %113 = call %struct.Tables* @Tables.add(%struct.Tables* %99, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), %struct.Bytes* %112)
  %114 = load %struct.Bytes*, %struct.Bytes** %boxed.addr, align 8
  %115 = call %struct.Tables* @Tables.add(%struct.Tables* %113, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %struct.Bytes* %114)
  %116 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 2, i64* %116, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %117 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 2, i64* %117, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %118 = bitcast [2 x i32]* %arr.data.2 to i8*
  %119 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %118, i8** %119, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %120 = bitcast i8* %118 to i32*
  %121 = getelementptr inbounds i32, i32* %120, i64 0
  store i32 500, i32* %121, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %122 = getelementptr inbounds i32, i32* %120, i64 1
  store i32 0, i32* %122, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %123 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.2)
  %124 = call %struct.Tables* @Tables.add(%struct.Tables* %115, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), %struct.Bytes* %123)
  store %struct.Tables* %124, %struct.Tables** %cut.addr, align 8
  %125 = load %struct.Tables*, %struct.Tables** %cut.addr, align 8
  %126 = call %struct.nish_array* @Tables.file(%struct.Tables* %125)
  %127 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %read.addr, align 8
  call void @shown$fn.15.outlines$arrow2(i8* bitcast ({ i64, [11 x i8] }* @.str.56 to i8*), %struct.nish_array* %126, { i32, [1 x i64] } %127)
  %128 = call %struct.Bytes* @compositeGlyph()
  %129 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %128, i32 34)
  %130 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %129, i32 1)
  %131 = call %struct.Bytes* @Bytes.u8(%struct.Bytes* %130, i32 0)
  %132 = call %struct.Bytes* @Bytes.u8(%struct.Bytes* %131, i32 0)
  %133 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %132, i32 0)
  %134 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %133, i32 1)
  %135 = call %struct.Bytes* @Bytes.u8(%struct.Bytes* %134, i32 2)
  %136 = call %struct.Bytes* @Bytes.u8(%struct.Bytes* %135, i32 0)
  store %struct.Bytes* %136, %struct.Bytes** %two.addr, align 8
  %137 = call %struct.Bytes* @compositeGlyph()
  %138 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %137, i32 34)
  %139 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %138, i32 1)
  %140 = call %struct.Bytes* @Bytes.u8(%struct.Bytes* %139, i32 10)
  %141 = call %struct.Bytes* @Bytes.u8(%struct.Bytes* %140, i32 10)
  %142 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %141, i32 2)
  %143 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %142, i32 2)
  %144 = call %struct.Bytes* @Bytes.u8(%struct.Bytes* %143, i32 0)
  %145 = call %struct.Bytes* @Bytes.u8(%struct.Bytes* %144, i32 0)
  store %struct.Bytes* %145, %struct.Bytes** %three.addr, align 8
  %146 = call i8* @nish_alloc_struct(i64 8)
  %147 = bitcast i8* %146 to %struct.Tables*
  %148 = call i8* @nish_alloc_struct(i64 24)
  %149 = bitcast i8* %148 to %struct.nish_array*
  %150 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %149, i64 0, i32 0
  store i64 0, i64* %150, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %151 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %149, i64 0, i32 1
  store i64 0, i64* %151, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %152 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %149, i64 0, i32 2
  store i8* null, i8** %152, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %153 = getelementptr inbounds %struct.Tables, %struct.Tables* %147, i32 0, i32 0
  store %struct.nish_array* %149, %struct.nish_array** %153, align 8, !tbaa !21
  %154 = call %struct.Bytes* @madeHead(i1 true)
  %155 = call %struct.Tables* @Tables.add(%struct.Tables* %147, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), %struct.Bytes* %154)
  %156 = call %struct.Bytes* @madeHhea(i32 1)
  %157 = call %struct.Tables* @Tables.add(%struct.Tables* %155, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), %struct.Bytes* %156)
  %158 = call i8* @nish_alloc_struct(i64 8)
  %159 = bitcast i8* %158 to %struct.Bytes*
  %160 = call i8* @nish_alloc_struct(i64 24)
  %161 = bitcast i8* %160 to %struct.nish_array*
  %162 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %161, i64 0, i32 0
  store i64 0, i64* %162, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %163 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %161, i64 0, i32 1
  store i64 0, i64* %163, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %164 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %161, i64 0, i32 2
  store i8* null, i8** %164, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %165 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %159, i32 0, i32 0
  store %struct.nish_array* %161, %struct.nish_array** %165, align 8, !tbaa !15
  %166 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %159, i32 65536)
  %167 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %166, i32 4)
  %168 = call %struct.Tables* @Tables.add(%struct.Tables* %157, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), %struct.Bytes* %167)
  %169 = call %struct.Bytes* @segment(i32 1)
  %170 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 1, i64* %170, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %171 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 1, i64* %171, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %172 = bitcast [1 x %struct.Bytes*]* %arr.data.3 to i8*
  %173 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %172, i8** %173, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %174 = bitcast i8* %172 to %struct.Bytes**
  %175 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %174, i64 0
  store %struct.Bytes* %169, %struct.Bytes** %175, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %176 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.3)
  %177 = call %struct.Tables* @Tables.add(%struct.Tables* %168, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), %struct.Bytes* %176)
  %178 = call i8* @nish_alloc_struct(i64 8)
  %179 = bitcast i8* %178 to %struct.Bytes*
  %180 = call i8* @nish_alloc_struct(i64 24)
  %181 = bitcast i8* %180 to %struct.nish_array*
  %182 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %181, i64 0, i32 0
  store i64 0, i64* %182, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %183 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %181, i64 0, i32 1
  store i64 0, i64* %183, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %184 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %181, i64 0, i32 2
  store i8* null, i8** %184, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %185 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %179, i32 0, i32 0
  store %struct.nish_array* %181, %struct.nish_array** %185, align 8, !tbaa !15
  %186 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %179, i32 0)
  %187 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %186, i32 0)
  %188 = load %struct.Bytes*, %struct.Bytes** %square.addr, align 8
  %189 = call i32 @Bytes.size(%struct.Bytes* %188)
  %190 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %187, i32 %189)
  %191 = load %struct.Bytes*, %struct.Bytes** %square.addr, align 8
  %192 = call i32 @Bytes.size(%struct.Bytes* %191)
  %193 = load %struct.Bytes*, %struct.Bytes** %two.addr, align 8
  %194 = call i32 @Bytes.size(%struct.Bytes* %193)
  %195 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %192, i32 %194)
  %196 = extractvalue { i32, i1 } %195, 0
  %197 = extractvalue { i32, i1 } %195, 1
  br i1 %197, label %ovf.fail, label %ovf.ok

ovf.ok:
  %198 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %190, i32 %196)
  %199 = load %struct.Bytes*, %struct.Bytes** %square.addr, align 8
  %200 = call i32 @Bytes.size(%struct.Bytes* %199)
  %201 = load %struct.Bytes*, %struct.Bytes** %two.addr, align 8
  %202 = call i32 @Bytes.size(%struct.Bytes* %201)
  %203 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %200, i32 %202)
  %204 = extractvalue { i32, i1 } %203, 0
  %205 = extractvalue { i32, i1 } %203, 1
  br i1 %205, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %206 = load %struct.Bytes*, %struct.Bytes** %three.addr, align 8
  %207 = call i32 @Bytes.size(%struct.Bytes* %206)
  %208 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %204, i32 %207)
  %209 = extractvalue { i32, i1 } %208, 0
  %210 = extractvalue { i32, i1 } %208, 1
  br i1 %210, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %211 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %198, i32 %209)
  %212 = call %struct.Tables* @Tables.add(%struct.Tables* %177, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), %struct.Bytes* %211)
  %213 = call i8* @nish_alloc_struct(i64 8)
  %214 = bitcast i8* %213 to %struct.Bytes*
  %215 = call i8* @nish_alloc_struct(i64 24)
  %216 = bitcast i8* %215 to %struct.nish_array*
  %217 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %216, i64 0, i32 0
  store i64 0, i64* %217, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %218 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %216, i64 0, i32 1
  store i64 0, i64* %218, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %219 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %216, i64 0, i32 2
  store i8* null, i8** %219, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %220 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %214, i32 0, i32 0
  store %struct.nish_array* %216, %struct.nish_array** %220, align 8, !tbaa !15
  %221 = load %struct.Bytes*, %struct.Bytes** %square.addr, align 8
  %222 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %221, i32 0, i32 0
  %223 = load %struct.nish_array*, %struct.nish_array** %222, align 8, !tbaa !15
  %224 = call %struct.Bytes* @Bytes.add(%struct.Bytes* %214, %struct.nish_array* %223)
  %225 = load %struct.Bytes*, %struct.Bytes** %two.addr, align 8
  %226 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %225, i32 0, i32 0
  %227 = load %struct.nish_array*, %struct.nish_array** %226, align 8, !tbaa !15
  %228 = call %struct.Bytes* @Bytes.add(%struct.Bytes* %224, %struct.nish_array* %227)
  %229 = load %struct.Bytes*, %struct.Bytes** %three.addr, align 8
  %230 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %229, i32 0, i32 0
  %231 = load %struct.nish_array*, %struct.nish_array** %230, align 8, !tbaa !15
  %232 = call %struct.Bytes* @Bytes.add(%struct.Bytes* %228, %struct.nish_array* %231)
  %233 = call %struct.Tables* @Tables.add(%struct.Tables* %212, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %struct.Bytes* %232)
  %234 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 5, i64* %234, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %235 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 5, i64* %235, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %236 = bitcast [5 x i32]* %arr.data.4 to i8*
  %237 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %236, i8** %237, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %238 = bitcast i8* %236 to i32*
  %239 = getelementptr inbounds i32, i32* %238, i64 0
  store i32 500, i32* %239, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %240 = getelementptr inbounds i32, i32* %238, i64 1
  store i32 0, i32* %240, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %241 = getelementptr inbounds i32, i32* %238, i64 2
  store i32 0, i32* %241, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %242 = getelementptr inbounds i32, i32* %238, i64 3
  store i32 0, i32* %242, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %243 = getelementptr inbounds i32, i32* %238, i64 4
  store i32 0, i32* %243, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %244 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.4)
  %245 = call %struct.Tables* @Tables.add(%struct.Tables* %233, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), %struct.Bytes* %244)
  store %struct.Tables* %245, %struct.Tables** %inside.addr, align 8
  %246 = load %struct.Tables*, %struct.Tables** %inside.addr, align 8
  %247 = call %struct.nish_array* @Tables.file(%struct.Tables* %246)
  %248 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %read.addr, align 8
  %249 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  call void @shown$fn.15.outlines$arrow3(i8* bitcast ({ i64, [38 x i8] }* @.str.57 to i8*), %struct.nish_array* %247, { i32, [1 x i64] } %248, %struct.Outline* %249)
  %250 = insertvalue { i32, [1 x i64] } zeroinitializer, i32 1, 0
  %251 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %252 = ptrtoint %struct.Outline* %251 to i64
  %253 = insertvalue { i32, [1 x i64] } %250, i64 %252, 1, 0
  store { i32, [1 x i64] } %253, { i32, [1 x i64] }* %place.addr, align 8
  %254 = load %struct.Tables*, %struct.Tables** %inside.addr, align 8
  %255 = call %struct.nish_array* @Tables.file(%struct.Tables* %254)
  %256 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %read.addr, align 8
  %257 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %place.addr, align 8
  %258 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  call void @shown$fn.15.outlines$arrow5(i8* bitcast ({ i64, [46 x i8] }* @.str.58 to i8*), %struct.nish_array* %255, { i32, [1 x i64] } %256, { i32, [1 x i64] } %257, %struct.Outline* %258)
  %259 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 7, i64* %259, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %260 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 7, i64* %260, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %261 = bitcast [7 x i32]* %arr.data.5 to i8*
  %262 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %261, i8** %262, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %263 = bitcast i8* %261 to i32*
  %264 = getelementptr inbounds i32, i32* %263, i64 0
  store i32 1, i32* %264, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %265 = getelementptr inbounds i32, i32* %263, i64 1
  store i32 0, i32* %265, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %266 = getelementptr inbounds i32, i32* %263, i64 2
  store i32 0, i32* %266, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %267 = getelementptr inbounds i32, i32* %263, i64 3
  store i32 0, i32* %267, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %268 = getelementptr inbounds i32, i32* %263, i64 4
  store i32 0, i32* %268, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %269 = getelementptr inbounds i32, i32* %263, i64 5
  store i32 3, i32* %269, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %270 = getelementptr inbounds i32, i32* %263, i64 6
  store i32 0, i32* %270, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %271 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.5)
  %272 = call %struct.Bytes* @Bytes.u8(%struct.Bytes* %271, i32 57)
  %273 = call %struct.Bytes* @Bytes.u8(%struct.Bytes* %272, i32 10)
  store %struct.Bytes* %273, %struct.Bytes** %again.addr, align 8
  %274 = call i8* @nish_alloc_struct(i64 8)
  %275 = bitcast i8* %274 to %struct.Tables*
  %276 = call i8* @nish_alloc_struct(i64 24)
  %277 = bitcast i8* %276 to %struct.nish_array*
  %278 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %277, i64 0, i32 0
  store i64 0, i64* %278, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %279 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %277, i64 0, i32 1
  store i64 0, i64* %279, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %280 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %277, i64 0, i32 2
  store i8* null, i8** %280, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %281 = getelementptr inbounds %struct.Tables, %struct.Tables* %275, i32 0, i32 0
  store %struct.nish_array* %277, %struct.nish_array** %281, align 8, !tbaa !21
  %282 = call %struct.Bytes* @madeHead(i1 true)
  %283 = call %struct.Tables* @Tables.add(%struct.Tables* %275, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), %struct.Bytes* %282)
  %284 = call %struct.Bytes* @madeHhea(i32 1)
  %285 = call %struct.Tables* @Tables.add(%struct.Tables* %283, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), %struct.Bytes* %284)
  %286 = call i8* @nish_alloc_struct(i64 8)
  %287 = bitcast i8* %286 to %struct.Bytes*
  %288 = call i8* @nish_alloc_struct(i64 24)
  %289 = bitcast i8* %288 to %struct.nish_array*
  %290 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %289, i64 0, i32 0
  store i64 0, i64* %290, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %291 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %289, i64 0, i32 1
  store i64 0, i64* %291, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %292 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %289, i64 0, i32 2
  store i8* null, i8** %292, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %293 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %287, i32 0, i32 0
  store %struct.nish_array* %289, %struct.nish_array** %293, align 8, !tbaa !15
  %294 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %287, i32 65536)
  %295 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %294, i32 1)
  %296 = call %struct.Tables* @Tables.add(%struct.Tables* %285, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), %struct.Bytes* %295)
  %297 = call %struct.Bytes* @segment(i32 1)
  %298 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 1, i64* %298, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %299 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 1, i64* %299, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %300 = bitcast [1 x %struct.Bytes*]* %arr.data.6 to i8*
  %301 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %300, i8** %301, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %302 = bitcast i8* %300 to %struct.Bytes**
  %303 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %302, i64 0
  store %struct.Bytes* %297, %struct.Bytes** %303, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %304 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.6)
  %305 = call %struct.Tables* @Tables.add(%struct.Tables* %296, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), %struct.Bytes* %304)
  %306 = call i8* @nish_alloc_struct(i64 8)
  %307 = bitcast i8* %306 to %struct.Bytes*
  %308 = call i8* @nish_alloc_struct(i64 24)
  %309 = bitcast i8* %308 to %struct.nish_array*
  %310 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %309, i64 0, i32 0
  store i64 0, i64* %310, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %311 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %309, i64 0, i32 1
  store i64 0, i64* %311, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %312 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %309, i64 0, i32 2
  store i8* null, i8** %312, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %313 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %307, i32 0, i32 0
  store %struct.nish_array* %309, %struct.nish_array** %313, align 8, !tbaa !15
  %314 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %307, i32 0)
  %315 = load %struct.Bytes*, %struct.Bytes** %again.addr, align 8
  %316 = call i32 @Bytes.size(%struct.Bytes* %315)
  %317 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %314, i32 %316)
  %318 = call %struct.Tables* @Tables.add(%struct.Tables* %305, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), %struct.Bytes* %317)
  %319 = load %struct.Bytes*, %struct.Bytes** %again.addr, align 8
  %320 = call %struct.Tables* @Tables.add(%struct.Tables* %318, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %struct.Bytes* %319)
  %321 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 2, i64* %321, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %322 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 2, i64* %322, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %323 = bitcast [2 x i32]* %arr.data.7 to i8*
  %324 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %323, i8** %324, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %325 = bitcast i8* %323 to i32*
  %326 = getelementptr inbounds i32, i32* %325, i64 0
  store i32 500, i32* %326, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %327 = getelementptr inbounds i32, i32* %325, i64 1
  store i32 0, i32* %327, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %328 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.7)
  %329 = call %struct.Tables* @Tables.add(%struct.Tables* %320, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), %struct.Bytes* %328)
  store %struct.Tables* %329, %struct.Tables** %repeated.addr, align 8
  %330 = load %struct.Tables*, %struct.Tables** %repeated.addr, align 8
  %331 = call %struct.nish_array* @Tables.file(%struct.Tables* %330)
  %332 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %read.addr, align 8
  call void @shown$fn.15.outlines$arrow6(i8* bitcast ({ i64, [38 x i8] }* @.str.59 to i8*), %struct.nish_array* %331, { i32, [1 x i64] } %332)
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
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [2 x i8] }* @.str.60 to i8*))
  %2 = call i32 @nish.Font.glyphOf(%struct.Font* %font, i32 %code)
  %3 = call i8* @nish_str_from_i32(i32 %2)
  %4 = call i8* @nish_str_concat(i8* %1, i8* %3)
  ret i8* %4
}

define hidden noundef i32 @joined$arrow0(i32 noundef %v) #1 {
entry:
  ret i32 %v
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @cutAfter$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %gap, %struct.Bytes* noundef nonnull align 8 dereferenceable(8) %coverage) #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [9 x i32], align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [4 x i32], align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [4 x %struct.Bytes*], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 9, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 9, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [9 x i32]* %arr.data to i8*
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
  store i32 1, i32* %11, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %12 = getelementptr inbounds i32, i32* %4, i64 7
  store i32 1, i32* %12, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %13 = getelementptr inbounds i32, i32* %4, i64 8
  store i32 11, i32* %13, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 4, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 4, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = bitcast [4 x i32]* %arr.data.1 to i8*
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %16, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %18 = bitcast i8* %16 to i32*
  %19 = getelementptr inbounds i32, i32* %18, i64 0
  store i32 4, i32* %19, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %20 = getelementptr inbounds i32, i32* %18, i64 1
  store i32 5, i32* %20, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %21 = getelementptr inbounds i32, i32* %18, i64 2
  store i32 2, i32* %21, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %22 = getelementptr inbounds i32, i32* %18, i64 3
  store i32 1, i32* %22, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %23 = call %struct.Bytes* @none()
  %24 = call %struct.Bytes* @none()
  %25 = call %struct.Bytes* @words(%struct.nish_array* %gap)
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 4, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 4, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %28 = bitcast [4 x %struct.Bytes*]* %arr.data.2 to i8*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %28, i8** %29, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %30 = bitcast i8* %28 to %struct.Bytes**
  %31 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %30, i64 0
  store %struct.Bytes* %23, %struct.Bytes** %31, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %32 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %30, i64 1
  store %struct.Bytes* %24, %struct.Bytes** %32, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %33 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %30, i64 2
  store %struct.Bytes* %25, %struct.Bytes** %33, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %34 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %30, i64 3
  store %struct.Bytes* %coverage, %struct.Bytes** %34, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %35 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr, %struct.nish_array* %arr.hdr.1, %struct.nish_array* %arr.hdr.2)
  %36 = call %struct.Bytes* @one(%struct.Bytes* %35)
  ret %struct.Bytes* %36
}

define internal noundef nonnull align 8 i8* @maps$arrow0(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font) #0 {
entry:
  %0 = call i32 @nish.Font.glyphOf(%struct.Font* %font, i32 40000)
  %1 = call i8* @nish_str_from_i32(i32 %0)
  ret i8* %1
}

define internal noundef nonnull align 8 i8* @maps$arrow1(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font) #0 {
entry:
  %0 = call i32 @nish.Font.glyphOf(%struct.Font* %font, i32 1114112)
  %1 = call i8* @nish_str_from_i32(i32 %0)
  ret i8* %1
}

define internal noundef nonnull align 8 i8* @pairs$arrow0(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font) #0 {
entry:
  %0 = call i32 @nish.Font.kern(%struct.Font* %font, i32 1, i32 1)
  %1 = call i8* @nish_str_from_i32(i32 %0)
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %3 = call i32 @nish.Font.kern(%struct.Font* %font, i32 1, i32 -1)
  %4 = call i8* @nish_str_from_i32(i32 %3)
  %5 = call i8* @nish_str_concat(i8* %2, i8* %4)
  %6 = call i8* @nish_str_concat(i8* %5, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %7 = call i32 @nish.Font.kern(%struct.Font* %font, i32 1, i32 65536)
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* %6, i8* %8)
  ret i8* %9
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @pairs$arrow1() #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [4 x i32], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 4, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 4, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [4 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 1, i32* %5, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 1, i32* %6, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 65535, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %8 = getelementptr inbounds i32, i32* %4, i64 3
  store i32 0, i32* %8, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %9 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr)
  ret %struct.Bytes* %9
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @pairs$arrow2() #0 {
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
  store i32 65535, i32* %8, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %9 = getelementptr inbounds i32, i32* %4, i64 4
  store i32 0, i32* %9, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %10 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr)
  ret %struct.Bytes* %10
}

define internal noundef nonnull align 8 i8* @pairs$arrow3(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font) #0 {
entry:
  %0 = call i32 @nish.Font.kern(%struct.Font* %font, i32 60000, i32 1)
  %1 = call i8* @nish_str_from_i32(i32 %0)
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*))
  %3 = call i32 @nish.Font.kern(%struct.Font* %font, i32 1, i32 60000)
  %4 = call i8* @nish_str_from_i32(i32 %3)
  %5 = call i8* @nish_str_concat(i8* %2, i8* %4)
  ret i8* %5
}

define internal noundef nonnull align 8 i8* @pairs$arrow4(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font) #0 {
entry:
  %0 = call i32 @nish.Font.kern(%struct.Font* %font, i32 -1, i32 1)
  %1 = call i8* @nish_str_from_i32(i32 %0)
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %3 = call i32 @nish.Font.kern(%struct.Font* %font, i32 1, i32 1)
  %4 = call i8* @nish_str_from_i32(i32 %3)
  %5 = call i8* @nish_str_concat(i8* %2, i8* %4)
  ret i8* %5
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @pairs$arrow5() #0 {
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
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [7 x i8] }* @.str.61 to i8*))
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
  %0 = call i8* @$ref.0.fr2.$Font.i32.str.5({ i32, [1 x i64] } %read, %struct.Font* %font, i32 20)
  ret i8* %0
}

define internal noundef nonnull align 8 i8* @outlines$arrow2(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font, { i32, [1 x i64] } noundef %read) #0 {
entry:
  %0 = call i8* @$ref.0.fr2.$Font.i32.str.5({ i32, [1 x i64] } %read, %struct.Font* %font, i32 1)
  ret i8* %0
}

define internal noundef nonnull align 8 i8* @outlines$arrow3(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font, { i32, [1 x i64] } noundef %read, %struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture %out) #0 {
entry:
  %0 = call i8* @$ref.0.fr2.$Font.i32.str.5({ i32, [1 x i64] } %read, %struct.Font* %font, i32 3)
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
  %2 = call double @nish.Outline.x(%struct.Outline* %out, i32 8)
  %3 = call i8* @nish_str_from_f64(double %2)
  %4 = call i8* @nish_str_concat(i8* %1, i8* %3)
  %5 = call i8* @nish_str_concat(i8* %4, i8* bitcast ({ i64, [2 x i8] }* @.str.63 to i8*))
  %6 = call double @nish.Outline.y(%struct.Outline* %out, i32 8)
  %7 = call i8* @nish_str_from_f64(double %6)
  %8 = call i8* @nish_str_concat(i8* %5, i8* %7)
  ret i8* %8
}

define internal noundef nonnull align 8 i8* @outlines$arrow4(i32 noundef %i, %struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture %out) #0 {
entry:
  %0 = call double @nish.Outline.x(%struct.Outline* %out, i32 %i)
  %1 = call i8* @nish_str_from_f64(double %0)
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [2 x i8] }* @.str.63 to i8*))
  %3 = call double @nish.Outline.y(%struct.Outline* %out, i32 %i)
  %4 = call i8* @nish_str_from_f64(double %3)
  %5 = call i8* @nish_str_concat(i8* %2, i8* %4)
  %6 = call i8* @nish_str_concat(i8* %5, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %7 = call i1 @nish.Outline.isOn(%struct.Outline* %out, i32 %i)
  %8 = select i1 %7, i8* bitcast ({ i64, [5 x i8] }* @.str.64 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.65 to i8*)
  %9 = call i8* @nish_str_concat(i8* %6, i8* %8)
  ret i8* %9
}

define internal noundef nonnull align 8 i8* @outlines$arrow5(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font, { i32, [1 x i64] } noundef %read, { i32, [1 x i64] } noundef %place, %struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture %out) #0 {
entry:
  %0 = call i8* @$ref.0.fr2.$Font.i32.str.5({ i32, [1 x i64] } %read, %struct.Font* %font, i32 1)
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
  %2 = call i64 @nish_arena_mark()
  %3 = call i8* @$ref.0.fr1.i32.str.6({ i32, [1 x i64] } %place, i32 8)
  %4 = call i8* @nish_arena_keep(i64 %2, i8* %3)
  %5 = call i8* @nish_str_concat(i8* %1, i8* %4)
  %6 = call i8* @nish_str_concat(i8* %5, i8* bitcast ({ i64, [3 x i8] }* @.str.66 to i8*))
  %7 = call i64 @nish_arena_mark()
  %8 = call i8* @$ref.0.fr1.i32.str.6({ i32, [1 x i64] } %place, i32 -1)
  %9 = call i8* @nish_arena_keep(i64 %7, i8* %8)
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  %11 = call i8* @nish_str_concat(i8* %10, i8* bitcast ({ i64, [8 x i8] }* @.str.67 to i8*))
  %12 = call i32 @nish.Outline.end(%struct.Outline* %out, i32 0)
  %13 = call i8* @nish_str_from_i32(i32 %12)
  %14 = call i8* @nish_str_concat(i8* %11, i8* %13)
  %15 = call i8* @nish_str_concat(i8* %14, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %16 = call i32 @nish.Outline.end(%struct.Outline* %out, i32 1)
  %17 = call i8* @nish_str_from_i32(i32 %16)
  %18 = call i8* @nish_str_concat(i8* %15, i8* %17)
  %19 = call i8* @nish_str_concat(i8* %18, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %20 = call i32 @nish.Outline.end(%struct.Outline* %out, i32 -1)
  %21 = call i8* @nish_str_from_i32(i32 %20)
  %22 = call i8* @nish_str_concat(i8* %19, i8* %21)
  ret i8* %22
}

define internal noundef nonnull align 8 i8* @outlines$arrow6(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font, { i32, [1 x i64] } noundef %read) #0 {
entry:
  %0 = call i8* @$ref.0.fr2.$Font.i32.str.5({ i32, [1 x i64] } %read, %struct.Font* %font, i32 0)
  ret i8* %0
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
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

define internal void @shown$fn.11.maps$arrow1(i8* noundef nonnull noalias readonly align 8 nocapture %title, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %bytes) #0 {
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
  %12 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %12, i32 0, i32 1
  %14 = load %struct.Font*, %struct.Font** %13, align 8
  %15 = call i64 @nish_arena_mark()
  %16 = call i8* @maps$arrow1(%struct.Font* %14)
  %17 = call i8* @nish_arena_keep(i64 %15, i8* %16)
  %18 = call i8* @nish_str_concat(i8* %11, i8* %17)
  call void @nish_print(i8* %18)
  ret void
}

define internal void @shown$fn.12.pairs$arrow0(i8* noundef nonnull noalias readonly align 8 nocapture %title, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %bytes) #0 {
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
  %12 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %12, i32 0, i32 1
  %14 = load %struct.Font*, %struct.Font** %13, align 8
  %15 = call i64 @nish_arena_mark()
  %16 = call i8* @pairs$arrow0(%struct.Font* %14)
  %17 = call i8* @nish_arena_keep(i64 %15, i8* %16)
  %18 = call i8* @nish_str_concat(i8* %11, i8* %17)
  call void @nish_print(i8* %18)
  ret void
}

define internal void @shown$fn.ref.0(i8* noundef nonnull noalias readonly align 8 nocapture %title, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %bytes, i32 noundef %show) #0 {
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
  %12 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %12, i32 0, i32 1
  %14 = load %struct.Font*, %struct.Font** %13, align 8
  %15 = call i64 @nish_arena_mark()
  %16 = call i8* @$ref.0.fr1.$Font.str.0(i32 %show, %struct.Font* %14)
  %17 = call i8* @nish_arena_keep(i64 %15, i8* %16)
  %18 = call i8* @nish_str_concat(i8* %11, i8* %17)
  call void @nish_print(i8* %18)
  ret void
}

define internal void @shown$fn.12.pairs$arrow4(i8* noundef nonnull noalias readonly align 8 nocapture %title, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %bytes) #0 {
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
  %12 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %12, i32 0, i32 1
  %14 = load %struct.Font*, %struct.Font** %13, align 8
  %15 = call i64 @nish_arena_mark()
  %16 = call i8* @pairs$arrow4(%struct.Font* %14)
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
  %12 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %12, i32 0, i32 1
  %14 = load %struct.Font*, %struct.Font** %13, align 8
  %15 = call i8* @outlines$arrow3(%struct.Font* %14, { i32, [1 x i64] } %cap.0, %struct.Outline* %cap.1)
  %16 = call i8* @nish_str_concat(i8* %11, i8* %15)
  call void @nish_print(i8* %16)
  ret void
}

define internal void @shown$fn.15.outlines$arrow5(i8* noundef nonnull noalias readonly align 8 nocapture %title, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %bytes, { i32, [1 x i64] } noundef %cap.0, { i32, [1 x i64] } noundef %cap.1, %struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture %cap.2) #0 {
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
  %12 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %12, i32 0, i32 1
  %14 = load %struct.Font*, %struct.Font** %13, align 8
  %15 = call i8* @outlines$arrow5(%struct.Font* %14, { i32, [1 x i64] } %cap.0, { i32, [1 x i64] } %cap.1, %struct.Outline* %cap.2)
  %16 = call i8* @nish_str_concat(i8* %11, i8* %15)
  call void @nish_print(i8* %16)
  ret void
}

define internal void @shown$fn.15.outlines$arrow6(i8* noundef nonnull noalias readonly align 8 nocapture %title, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %bytes, { i32, [1 x i64] } noundef %cap.0) #0 {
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
  %12 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %12, i32 0, i32 1
  %14 = load %struct.Font*, %struct.Font** %13, align 8
  %15 = call i8* @outlines$arrow6(%struct.Font* %14, { i32, [1 x i64] } %cap.0)
  %16 = call i8* @nish_str_concat(i8* %11, i8* %15)
  call void @nish_print(i8* %16)
  ret void
}

define internal noundef nonnull align 8 i8* @$ref.0.fr1.$Font.str.0(i32 noundef %$t, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %$a0) #0 {
entry:
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @pairs$arrow3(%struct.Font* %$a0)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  ret i8* %2
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @$ref.0.fr1.arr.i32.$Bytes.1({ i32, [1 x i64] } %$env, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %$a0) #0 {
entry:
  %$t = extractvalue { i32, [1 x i64] } %$env, 0
  %0 = extractvalue { i32, [1 x i64] } %$env, 1, 0
  %1 = inttoptr i64 %0 to %struct.Bytes*
  %2 = call %struct.Bytes* @cutAfter$arrow0(%struct.nish_array* %$a0, %struct.Bytes* %1)
  ret %struct.Bytes* %2
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @$ref.0.fr0.$Bytes.2(i32 noundef %$t) #0 {
entry:
  %0 = tail call %struct.Bytes* @pairs$arrow2()
  ret %struct.Bytes* %0
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @$ref.0.fr0.$Bytes.3(i32 noundef %$t) #0 {
entry:
  %0 = tail call %struct.Bytes* @pairs$arrow1()
  ret %struct.Bytes* %0
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @$ref.0.fr0.$Bytes.4(i32 noundef %$t) #0 {
entry:
  %0 = tail call %struct.Bytes* @pairs$arrow5()
  ret %struct.Bytes* %0
}

define internal noundef nonnull align 8 i8* @$ref.0.fr2.$Font.i32.str.5({ i32, [1 x i64] } %$env, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %$a0, i32 noundef %$a1) #0 {
entry:
  %$t = extractvalue { i32, [1 x i64] } %$env, 0
  %0 = extractvalue { i32, [1 x i64] } %$env, 1, 0
  %1 = inttoptr i64 %0 to %struct.Outline*
  %2 = call i8* @outlines$arrow0(%struct.Font* %$a0, i32 %$a1, %struct.Outline* %1)
  ret i8* %2
}

define internal noundef nonnull align 8 i8* @$ref.0.fr1.i32.str.6({ i32, [1 x i64] } %$env, i32 noundef %$a0) #0 {
entry:
  %$t = extractvalue { i32, [1 x i64] } %$env, 0
  %0 = extractvalue { i32, [1 x i64] } %$env, 1, 0
  %1 = inttoptr i64 %0 to %struct.Outline*
  %2 = call i64 @nish_arena_mark()
  %3 = call i8* @outlines$arrow4(i32 %$a0, %struct.Outline* %1)
  %4 = call i8* @nish_arena_keep(i64 %2, i8* %3)
  ret i8* %4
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
