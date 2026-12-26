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
@.str.26 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"classes by glyph\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"numbers that no glyph has\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"classes by range\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"classes of format 3\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a class there is no row or column for\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"more covered than there are sets\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"past the last pair\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"values in front of the advance\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"values with no advance\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"values for the second glyph\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"classes with values for the second glyph\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a set for each glyph of a range\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"the first subtable that has the pair\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a class of the left that is cut\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a class of the right that is cut\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a script that is not read\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"cyrl\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"the script for the others\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"DFLT\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"Latin before the others\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"Latin after the others\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"a kern table that is too short\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"past the last pair of a kern table\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"two kern tables\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"kern beside GPOS\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"the glyph after the last\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"no bearing\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a point of a composite in a composite\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"past the points of a glyph after a larger one\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a flag for more points than there are\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"=\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" from \00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c", ends \00" }, align 8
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
  %arr.data.1 = alloca [6 x i32], align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [6 x i32], align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [1 x %struct.Bytes*], align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [5 x i32], align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [5 x i32], align 8
  %long.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [1 x i32], align 8
  %right.addr = alloca i32, align 4
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [6 x i32], align 8
  %arr.hdr.8 = alloca %struct.nish_array, align 8
  %arr.data.8 = alloca [2 x i32], align 8
  %arr.hdr.9 = alloca %struct.nish_array, align 8
  %arr.data.9 = alloca [4 x i32], align 8
  %arr.hdr.10 = alloca %struct.nish_array, align 8
  %arr.data.10 = alloca [2 x %struct.Bytes*], align 8
  %arr.hdr.11 = alloca %struct.nish_array, align 8
  %arr.data.11 = alloca [6 x i32], align 8
  %arr.hdr.12 = alloca %struct.nish_array, align 8
  %arr.data.12 = alloca [2 x i32], align 8
  %arr.hdr.13 = alloca %struct.nish_array, align 8
  %arr.data.13 = alloca [5 x i32], align 8
  %arr.hdr.14 = alloca %struct.nish_array, align 8
  %arr.data.14 = alloca [2 x %struct.Bytes*], align 8
  %arr.hdr.15 = alloca %struct.nish_array, align 8
  %arr.data.15 = alloca [6 x i32], align 8
  %arr.hdr.16 = alloca %struct.nish_array, align 8
  %arr.data.16 = alloca [2 x i32], align 8
  %arr.hdr.17 = alloca %struct.nish_array, align 8
  %arr.data.17 = alloca [5 x i32], align 8
  %arr.hdr.18 = alloca %struct.nish_array, align 8
  %arr.data.18 = alloca [2 x %struct.Bytes*], align 8
  %arr.hdr.19 = alloca %struct.nish_array, align 8
  %arr.data.19 = alloca [6 x i32], align 8
  %arr.hdr.20 = alloca %struct.nish_array, align 8
  %arr.data.20 = alloca [2 x i32], align 8
  %arr.hdr.21 = alloca %struct.nish_array, align 8
  %arr.data.21 = alloca [5 x i32], align 8
  %arr.hdr.22 = alloca %struct.nish_array, align 8
  %arr.data.22 = alloca [2 x %struct.Bytes*], align 8
  %arr.hdr.23 = alloca %struct.nish_array, align 8
  %arr.data.23 = alloca [6 x i32], align 8
  %arr.hdr.24 = alloca %struct.nish_array, align 8
  %arr.data.24 = alloca [2 x i32], align 8
  %arr.hdr.25 = alloca %struct.nish_array, align 8
  %arr.data.25 = alloca [7 x i32], align 8
  %arr.hdr.26 = alloca %struct.nish_array, align 8
  %arr.data.26 = alloca [2 x %struct.Bytes*], align 8
  %arr.hdr.27 = alloca %struct.nish_array, align 8
  %arr.data.27 = alloca [16 x i32], align 8
  %arr.hdr.28 = alloca %struct.nish_array, align 8
  %arr.data.28 = alloca [3 x i32], align 8
  %arr.hdr.29 = alloca %struct.nish_array, align 8
  %arr.data.29 = alloca [3 x %struct.Bytes*], align 8
  %arr.hdr.30 = alloca %struct.nish_array, align 8
  %arr.data.30 = alloca [8 x i32], align 8
  %arr.hdr.31 = alloca %struct.nish_array, align 8
  %arr.data.31 = alloca [4 x i32], align 8
  %arr.hdr.32 = alloca %struct.nish_array, align 8
  %arr.data.32 = alloca [3 x i32], align 8
  %arr.hdr.33 = alloca %struct.nish_array, align 8
  %arr.data.33 = alloca [3 x i32], align 8
  %arr.hdr.34 = alloca %struct.nish_array, align 8
  %arr.data.34 = alloca [3 x i32], align 8
  %arr.hdr.35 = alloca %struct.nish_array, align 8
  %arr.data.35 = alloca [5 x i32], align 8
  %arr.hdr.36 = alloca %struct.nish_array, align 8
  %arr.data.36 = alloca [4 x %struct.Bytes*], align 8
  %arr.hdr.37 = alloca %struct.nish_array, align 8
  %arr.data.37 = alloca [1 x i8*], align 8
  %arr.hdr.38 = alloca %struct.nish_array, align 8
  %arr.data.38 = alloca [1 x %struct.nish_array*], align 8
  %far.addr = alloca i32, align 4
  %wide.addr = alloca i32, align 4
  %cutLeft.addr = alloca %struct.Bytes*, align 8
  %arr.hdr.39 = alloca %struct.nish_array, align 8
  %arr.data.39 = alloca [1 x i8*], align 8
  %arr.hdr.40 = alloca %struct.nish_array, align 8
  %arr.data.40 = alloca [1 x %struct.nish_array*], align 8
  %cutRight.addr = alloca %struct.Bytes*, align 8
  %arr.hdr.41 = alloca %struct.nish_array, align 8
  %arr.data.41 = alloca [1 x i8*], align 8
  %arr.hdr.42 = alloca %struct.nish_array, align 8
  %arr.data.42 = alloca [1 x %struct.nish_array*], align 8
  %showFar.addr = alloca i32, align 4
  %arr.hdr.43 = alloca %struct.nish_array, align 8
  %arr.data.43 = alloca [1 x %struct.Bytes*], align 8
  %arr.hdr.44 = alloca %struct.nish_array, align 8
  %arr.data.44 = alloca [1 x %struct.Bytes*], align 8
  %arr.hdr.45 = alloca %struct.nish_array, align 8
  %arr.data.45 = alloca [1 x i8*], align 8
  %arr.hdr.46 = alloca %struct.nish_array, align 8
  %arr.data.46 = alloca [1 x %struct.nish_array*], align 8
  %arr.hdr.47 = alloca %struct.nish_array, align 8
  %arr.data.47 = alloca [1 x i8*], align 8
  %arr.hdr.48 = alloca %struct.nish_array, align 8
  %arr.data.48 = alloca [1 x %struct.nish_array*], align 8
  %arr.hdr.49 = alloca %struct.nish_array, align 8
  %arr.data.49 = alloca [2 x i8*], align 8
  %arr.hdr.50 = alloca %struct.nish_array, align 8
  %arr.data.50 = alloca [2 x %struct.nish_array*], align 8
  %arr.hdr.51 = alloca %struct.nish_array, align 8
  %arr.data.51 = alloca [2 x i8*], align 8
  %arr.hdr.52 = alloca %struct.nish_array, align 8
  %arr.data.52 = alloca [2 x %struct.nish_array*], align 8
  %short.addr = alloca i32, align 4
  %arr.hdr.53 = alloca %struct.nish_array, align 8
  %arr.data.53 = alloca [1 x %struct.Bytes*], align 8
  %spare.addr = alloca %struct.Bytes*, align 8
  %arr.hdr.54 = alloca %struct.nish_array, align 8
  %arr.data.54 = alloca [2 x i32], align 8
  %arr.hdr.55 = alloca %struct.nish_array, align 8
  %arr.data.55 = alloca [3 x i32], align 8
  %arr.hdr.56 = alloca %struct.nish_array, align 8
  %arr.data.56 = alloca [1 x %struct.Bytes*], align 8
  %twice.addr = alloca %struct.Bytes*, align 8
  %arr.hdr.57 = alloca %struct.nish_array, align 8
  %arr.data.57 = alloca [2 x i32], align 8
  %arr.hdr.58 = alloca %struct.nish_array, align 8
  %arr.data.58 = alloca [1 x %struct.Bytes*], align 8
  %both.addr = alloca %struct.Tables*, align 8
  %arr.hdr.59 = alloca %struct.nish_array, align 8
  %arr.data.59 = alloca [1 x %struct.Bytes*], align 8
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
  call void @kerned(i8* bitcast ({ i64, [17 x i8] }* @.str.26 to i8*), %struct.Bytes* %51)
  %52 = call %struct.Bytes* @segment(i32 1)
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 1, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 1, i64* %54, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %55 = bitcast [1 x %struct.Bytes*]* %arr.data.3 to i8*
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %55, i8** %56, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %57 = bitcast i8* %55 to %struct.Bytes**
  %58 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %57, i64 0
  store %struct.Bytes* %52, %struct.Bytes** %58, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %59 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.3)
  %60 = call %struct.Tables* @plain(%struct.Bytes* %59)
  %61 = call %struct.Bytes* @allCovered()
  %62 = call %struct.Bytes* @none()
  %63 = call %struct.Bytes* @none()
  %64 = call %struct.Bytes* @classes(%struct.Bytes* %61, %struct.Bytes* %62, %struct.Bytes* %63)
  %65 = call %struct.Bytes* @one(%struct.Bytes* %64)
  %66 = call %struct.Tables* @Tables.add(%struct.Tables* %60, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), %struct.Bytes* %65)
  %67 = call %struct.nish_array* @Tables.file(%struct.Tables* %66)
  call void @shown$fn.12.pairs$arrow0(i8* bitcast ({ i64, [26 x i8] }* @.str.27 to i8*), %struct.nish_array* %67)
  %68 = call %struct.Bytes* @allCovered()
  %69 = call %struct.Bytes* @ranged(i32 1)
  %70 = call %struct.Bytes* @ranged(i32 1)
  %71 = call %struct.Bytes* @classes(%struct.Bytes* %68, %struct.Bytes* %69, %struct.Bytes* %70)
  %72 = call %struct.Bytes* @one(%struct.Bytes* %71)
  call void @kerned(i8* bitcast ({ i64, [17 x i8] }* @.str.28 to i8*), %struct.Bytes* %72)
  %73 = call %struct.Bytes* @allCovered()
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 5, i64* %74, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 5, i64* %75, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %76 = bitcast [5 x i32]* %arr.data.4 to i8*
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %76, i8** %77, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %78 = bitcast i8* %76 to i32*
  %79 = getelementptr inbounds i32, i32* %78, i64 0
  store i32 3, i32* %79, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %80 = getelementptr inbounds i32, i32* %78, i64 1
  store i32 1, i32* %80, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %81 = getelementptr inbounds i32, i32* %78, i64 2
  store i32 4, i32* %81, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %82 = getelementptr inbounds i32, i32* %78, i64 3
  store i32 6, i32* %82, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %83 = getelementptr inbounds i32, i32* %78, i64 4
  store i32 1, i32* %83, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %84 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.4)
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 5, i64* %85, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %86 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 5, i64* %86, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %87 = bitcast [5 x i32]* %arr.data.5 to i8*
  %88 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %87, i8** %88, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %89 = bitcast i8* %87 to i32*
  %90 = getelementptr inbounds i32, i32* %89, i64 0
  store i32 3, i32* %90, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %91 = getelementptr inbounds i32, i32* %89, i64 1
  store i32 1, i32* %91, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %92 = getelementptr inbounds i32, i32* %89, i64 2
  store i32 4, i32* %92, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %93 = getelementptr inbounds i32, i32* %89, i64 3
  store i32 6, i32* %93, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %94 = getelementptr inbounds i32, i32* %89, i64 4
  store i32 1, i32* %94, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %95 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.5)
  %96 = call %struct.Bytes* @classes(%struct.Bytes* %73, %struct.Bytes* %84, %struct.Bytes* %95)
  %97 = call %struct.Bytes* @one(%struct.Bytes* %96)
  call void @kerned(i8* bitcast ({ i64, [20 x i8] }* @.str.29 to i8*), %struct.Bytes* %97)
  %98 = call %struct.Bytes* @allCovered()
  %99 = call %struct.Bytes* @ranged(i32 2)
  %100 = call %struct.Bytes* @ranged(i32 2)
  %101 = call %struct.Bytes* @classes(%struct.Bytes* %98, %struct.Bytes* %99, %struct.Bytes* %100)
  %102 = call %struct.Bytes* @one(%struct.Bytes* %101)
  call void @kerned(i8* bitcast ({ i64, [38 x i8] }* @.str.30 to i8*), %struct.Bytes* %102)
  %103 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 1, i64* %103, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %104 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 1, i64* %104, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %105 = bitcast [1 x i32]* %arr.data.6 to i8*
  %106 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %105, i8** %106, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %107 = bitcast i8* %105 to i32*
  %108 = getelementptr inbounds i32, i32* %107, i64 0
  store i32 12, i32* %108, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  store %struct.nish_array* %arr.hdr.6, %struct.nish_array** %long.addr, align 8
  store i32 1, i32* %right.addr, align 4
  br label %for.cond

for.cond:
  %109 = load i32, i32* %right.addr, align 4
  %110 = icmp sle i32 %109, 12
  br i1 %110, label %for.body, label %for.end

for.body:
  %111 = load %struct.nish_array*, %struct.nish_array** %long.addr, align 8
  %112 = load i32, i32* %right.addr, align 4
  %113 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %111, i64 0, i32 0
  %114 = load i64, i64* %113, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %115 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %111, i64 0, i32 1
  %116 = load i64, i64* %115, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %117 = icmp eq i64 %114, %116
  br i1 %117, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %111, i64 4)
  br label %push.store

push.store:
  %118 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %111, i64 0, i32 2
  %119 = load i8*, i8** %118, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %120 = bitcast i8* %119 to i32*
  %121 = getelementptr inbounds i32, i32* %120, i64 %114
  store i32 %112, i32* %121, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %122 = add i64 %114, 1
  store i64 %122, i64* %113, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %123 = trunc i64 %122 to i32
  %124 = load %struct.nish_array*, %struct.nish_array** %long.addr, align 8
  %125 = load i32, i32* %right.addr, align 4
  %126 = mul nsw i32 %125, 10
  %127 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %124, i64 0, i32 0
  %128 = load i64, i64* %127, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %129 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %124, i64 0, i32 1
  %130 = load i64, i64* %129, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %131 = icmp eq i64 %128, %130
  br i1 %131, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %124, i64 4)
  br label %push.store.1

push.store.1:
  %132 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %124, i64 0, i32 2
  %133 = load i8*, i8** %132, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %134 = bitcast i8* %133 to i32*
  %135 = getelementptr inbounds i32, i32* %134, i64 %128
  store i32 %126, i32* %135, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %136 = add i64 %128, 1
  store i64 %136, i64* %127, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %137 = trunc i64 %136 to i32
  br label %for.inc

for.inc:
  %138 = load i32, i32* %right.addr, align 4
  %139 = add nsw i32 %138, 1
  store i32 %139, i32* %right.addr, align 4
  br label %for.cond

for.end:
  %140 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 6, i64* %140, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %141 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 6, i64* %141, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %142 = bitcast [6 x i32]* %arr.data.7 to i8*
  %143 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %142, i8** %143, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %144 = bitcast i8* %142 to i32*
  %145 = getelementptr inbounds i32, i32* %144, i64 0
  store i32 1, i32* %145, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %146 = getelementptr inbounds i32, i32* %144, i64 1
  store i32 0, i32* %146, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %147 = getelementptr inbounds i32, i32* %144, i64 2
  store i32 4, i32* %147, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %148 = getelementptr inbounds i32, i32* %144, i64 3
  store i32 0, i32* %148, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %149 = getelementptr inbounds i32, i32* %144, i64 4
  store i32 1, i32* %149, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %150 = getelementptr inbounds i32, i32* %144, i64 5
  store i32 0, i32* %150, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %151 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 2, i64* %151, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %152 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 2, i64* %152, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %153 = bitcast [2 x i32]* %arr.data.8 to i8*
  %154 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %153, i8** %154, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %155 = bitcast i8* %153 to i32*
  %156 = getelementptr inbounds i32, i32* %155, i64 0
  store i32 5, i32* %156, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %157 = getelementptr inbounds i32, i32* %155, i64 1
  store i32 1, i32* %157, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %158 = load %struct.nish_array*, %struct.nish_array** %long.addr, align 8
  %159 = call %struct.Bytes* @words(%struct.nish_array* %158)
  %160 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 4, i64* %160, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %161 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 4, i64* %161, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %162 = bitcast [4 x i32]* %arr.data.9 to i8*
  %163 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %162, i8** %163, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %164 = bitcast i8* %162 to i32*
  %165 = getelementptr inbounds i32, i32* %164, i64 0
  store i32 1, i32* %165, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %166 = getelementptr inbounds i32, i32* %164, i64 1
  store i32 2, i32* %166, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %167 = getelementptr inbounds i32, i32* %164, i64 2
  store i32 1, i32* %167, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %168 = getelementptr inbounds i32, i32* %164, i64 3
  store i32 4, i32* %168, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %169 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.9)
  %170 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 0
  store i64 2, i64* %170, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %171 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 1
  store i64 2, i64* %171, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %172 = bitcast [2 x %struct.Bytes*]* %arr.data.10 to i8*
  %173 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 2
  store i8* %172, i8** %173, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %174 = bitcast i8* %172 to %struct.Bytes**
  %175 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %174, i64 0
  store %struct.Bytes* %159, %struct.Bytes** %175, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %176 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %174, i64 1
  store %struct.Bytes* %169, %struct.Bytes** %176, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %177 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr.7, %struct.nish_array* %arr.hdr.8, %struct.nish_array* %arr.hdr.10)
  %178 = call %struct.Bytes* @one(%struct.Bytes* %177)
  call void @kerned(i8* bitcast ({ i64, [33 x i8] }* @.str.31 to i8*), %struct.Bytes* %178)
  %179 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 0
  store i64 6, i64* %179, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %180 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 1
  store i64 6, i64* %180, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %181 = bitcast [6 x i32]* %arr.data.11 to i8*
  %182 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 2
  store i8* %181, i8** %182, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %183 = bitcast i8* %181 to i32*
  %184 = getelementptr inbounds i32, i32* %183, i64 0
  store i32 1, i32* %184, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %185 = getelementptr inbounds i32, i32* %183, i64 1
  store i32 0, i32* %185, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %186 = getelementptr inbounds i32, i32* %183, i64 2
  store i32 4, i32* %186, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %187 = getelementptr inbounds i32, i32* %183, i64 3
  store i32 0, i32* %187, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %188 = getelementptr inbounds i32, i32* %183, i64 4
  store i32 1, i32* %188, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %189 = getelementptr inbounds i32, i32* %183, i64 5
  store i32 0, i32* %189, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %190 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 0
  store i64 2, i64* %190, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %191 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 1
  store i64 2, i64* %191, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %192 = bitcast [2 x i32]* %arr.data.12 to i8*
  %193 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 2
  store i8* %192, i8** %193, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %194 = bitcast i8* %192 to i32*
  %195 = getelementptr inbounds i32, i32* %194, i64 0
  store i32 5, i32* %195, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %196 = getelementptr inbounds i32, i32* %194, i64 1
  store i32 1, i32* %196, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %197 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 0
  store i64 5, i64* %197, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %198 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 1
  store i64 5, i64* %198, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %199 = bitcast [5 x i32]* %arr.data.13 to i8*
  %200 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 2
  store i8* %199, i8** %200, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %201 = bitcast i8* %199 to i32*
  %202 = getelementptr inbounds i32, i32* %201, i64 0
  store i32 1, i32* %202, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %203 = getelementptr inbounds i32, i32* %201, i64 1
  store i32 5, i32* %203, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %204 = getelementptr inbounds i32, i32* %201, i64 2
  store i32 50, i32* %204, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %205 = getelementptr inbounds i32, i32* %201, i64 3
  store i32 7, i32* %205, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %206 = getelementptr inbounds i32, i32* %201, i64 4
  store i32 70, i32* %206, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %207 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.13)
  %208 = call %struct.Bytes* @covers(i32 1)
  %209 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 0
  store i64 2, i64* %209, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %210 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 1
  store i64 2, i64* %210, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %211 = bitcast [2 x %struct.Bytes*]* %arr.data.14 to i8*
  %212 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 2
  store i8* %211, i8** %212, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %213 = bitcast i8* %211 to %struct.Bytes**
  %214 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %213, i64 0
  store %struct.Bytes* %207, %struct.Bytes** %214, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %215 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %213, i64 1
  store %struct.Bytes* %208, %struct.Bytes** %215, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %216 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr.11, %struct.nish_array* %arr.hdr.12, %struct.nish_array* %arr.hdr.14)
  %217 = call %struct.Bytes* @one(%struct.Bytes* %216)
  call void @kerned(i8* bitcast ({ i64, [19 x i8] }* @.str.32 to i8*), %struct.Bytes* %217)
  %218 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 0
  store i64 6, i64* %218, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %219 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 1
  store i64 6, i64* %219, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %220 = bitcast [6 x i32]* %arr.data.15 to i8*
  %221 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 2
  store i8* %220, i8** %221, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %222 = bitcast i8* %220 to i32*
  %223 = getelementptr inbounds i32, i32* %222, i64 0
  store i32 1, i32* %223, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %224 = getelementptr inbounds i32, i32* %222, i64 1
  store i32 0, i32* %224, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %225 = getelementptr inbounds i32, i32* %222, i64 2
  store i32 7, i32* %225, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %226 = getelementptr inbounds i32, i32* %222, i64 3
  store i32 0, i32* %226, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %227 = getelementptr inbounds i32, i32* %222, i64 4
  store i32 1, i32* %227, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %228 = getelementptr inbounds i32, i32* %222, i64 5
  store i32 0, i32* %228, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %229 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 0
  store i64 2, i64* %229, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %230 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 1
  store i64 2, i64* %230, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %231 = bitcast [2 x i32]* %arr.data.16 to i8*
  %232 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 2
  store i8* %231, i8** %232, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %233 = bitcast i8* %231 to i32*
  %234 = getelementptr inbounds i32, i32* %233, i64 0
  store i32 5, i32* %234, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %235 = getelementptr inbounds i32, i32* %233, i64 1
  store i32 1, i32* %235, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %236 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 0
  store i64 5, i64* %236, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %237 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 1
  store i64 5, i64* %237, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %238 = bitcast [5 x i32]* %arr.data.17 to i8*
  %239 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 2
  store i8* %238, i8** %239, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %240 = bitcast i8* %238 to i32*
  %241 = getelementptr inbounds i32, i32* %240, i64 0
  store i32 1, i32* %241, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %242 = getelementptr inbounds i32, i32* %240, i64 1
  store i32 4, i32* %242, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %243 = getelementptr inbounds i32, i32* %240, i64 2
  store i32 1, i32* %243, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %244 = getelementptr inbounds i32, i32* %240, i64 3
  store i32 2, i32* %244, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %245 = getelementptr inbounds i32, i32* %240, i64 4
  store i32 40, i32* %245, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %246 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.17)
  %247 = call %struct.Bytes* @covers(i32 1)
  %248 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.18, i64 0, i32 0
  store i64 2, i64* %248, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %249 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.18, i64 0, i32 1
  store i64 2, i64* %249, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %250 = bitcast [2 x %struct.Bytes*]* %arr.data.18 to i8*
  %251 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.18, i64 0, i32 2
  store i8* %250, i8** %251, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %252 = bitcast i8* %250 to %struct.Bytes**
  %253 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %252, i64 0
  store %struct.Bytes* %246, %struct.Bytes** %253, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %254 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %252, i64 1
  store %struct.Bytes* %247, %struct.Bytes** %254, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %255 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr.15, %struct.nish_array* %arr.hdr.16, %struct.nish_array* %arr.hdr.18)
  %256 = call %struct.Bytes* @one(%struct.Bytes* %255)
  call void @kerned(i8* bitcast ({ i64, [31 x i8] }* @.str.33 to i8*), %struct.Bytes* %256)
  %257 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.19, i64 0, i32 0
  store i64 6, i64* %257, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %258 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.19, i64 0, i32 1
  store i64 6, i64* %258, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %259 = bitcast [6 x i32]* %arr.data.19 to i8*
  %260 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.19, i64 0, i32 2
  store i8* %259, i8** %260, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %261 = bitcast i8* %259 to i32*
  %262 = getelementptr inbounds i32, i32* %261, i64 0
  store i32 1, i32* %262, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %263 = getelementptr inbounds i32, i32* %261, i64 1
  store i32 0, i32* %263, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %264 = getelementptr inbounds i32, i32* %261, i64 2
  store i32 1, i32* %264, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %265 = getelementptr inbounds i32, i32* %261, i64 3
  store i32 0, i32* %265, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %266 = getelementptr inbounds i32, i32* %261, i64 4
  store i32 1, i32* %266, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %267 = getelementptr inbounds i32, i32* %261, i64 5
  store i32 0, i32* %267, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %268 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.20, i64 0, i32 0
  store i64 2, i64* %268, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %269 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.20, i64 0, i32 1
  store i64 2, i64* %269, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %270 = bitcast [2 x i32]* %arr.data.20 to i8*
  %271 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.20, i64 0, i32 2
  store i8* %270, i8** %271, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %272 = bitcast i8* %270 to i32*
  %273 = getelementptr inbounds i32, i32* %272, i64 0
  store i32 5, i32* %273, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %274 = getelementptr inbounds i32, i32* %272, i64 1
  store i32 1, i32* %274, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %275 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.21, i64 0, i32 0
  store i64 5, i64* %275, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %276 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.21, i64 0, i32 1
  store i64 5, i64* %276, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %277 = bitcast [5 x i32]* %arr.data.21 to i8*
  %278 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.21, i64 0, i32 2
  store i8* %277, i8** %278, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %279 = bitcast i8* %277 to i32*
  %280 = getelementptr inbounds i32, i32* %279, i64 0
  store i32 2, i32* %280, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %281 = getelementptr inbounds i32, i32* %279, i64 1
  store i32 4, i32* %281, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %282 = getelementptr inbounds i32, i32* %279, i64 2
  store i32 9, i32* %282, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %283 = getelementptr inbounds i32, i32* %279, i64 3
  store i32 5, i32* %283, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %284 = getelementptr inbounds i32, i32* %279, i64 4
  store i32 9, i32* %284, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %285 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.21)
  %286 = call %struct.Bytes* @covers(i32 1)
  %287 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.22, i64 0, i32 0
  store i64 2, i64* %287, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %288 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.22, i64 0, i32 1
  store i64 2, i64* %288, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %289 = bitcast [2 x %struct.Bytes*]* %arr.data.22 to i8*
  %290 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.22, i64 0, i32 2
  store i8* %289, i8** %290, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %291 = bitcast i8* %289 to %struct.Bytes**
  %292 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %291, i64 0
  store %struct.Bytes* %285, %struct.Bytes** %292, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %293 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %291, i64 1
  store %struct.Bytes* %286, %struct.Bytes** %293, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %294 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr.19, %struct.nish_array* %arr.hdr.20, %struct.nish_array* %arr.hdr.22)
  %295 = call %struct.Bytes* @one(%struct.Bytes* %294)
  call void @kerned(i8* bitcast ({ i64, [23 x i8] }* @.str.34 to i8*), %struct.Bytes* %295)
  %296 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.23, i64 0, i32 0
  store i64 6, i64* %296, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %297 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.23, i64 0, i32 1
  store i64 6, i64* %297, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %298 = bitcast [6 x i32]* %arr.data.23 to i8*
  %299 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.23, i64 0, i32 2
  store i8* %298, i8** %299, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %300 = bitcast i8* %298 to i32*
  %301 = getelementptr inbounds i32, i32* %300, i64 0
  store i32 1, i32* %301, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %302 = getelementptr inbounds i32, i32* %300, i64 1
  store i32 0, i32* %302, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %303 = getelementptr inbounds i32, i32* %300, i64 2
  store i32 4, i32* %303, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %304 = getelementptr inbounds i32, i32* %300, i64 3
  store i32 1, i32* %304, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %305 = getelementptr inbounds i32, i32* %300, i64 4
  store i32 1, i32* %305, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %306 = getelementptr inbounds i32, i32* %300, i64 5
  store i32 0, i32* %306, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %307 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.24, i64 0, i32 0
  store i64 2, i64* %307, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %308 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.24, i64 0, i32 1
  store i64 2, i64* %308, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %309 = bitcast [2 x i32]* %arr.data.24 to i8*
  %310 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.24, i64 0, i32 2
  store i8* %309, i8** %310, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %311 = bitcast i8* %309 to i32*
  %312 = getelementptr inbounds i32, i32* %311, i64 0
  store i32 5, i32* %312, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %313 = getelementptr inbounds i32, i32* %311, i64 1
  store i32 1, i32* %313, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %314 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.25, i64 0, i32 0
  store i64 7, i64* %314, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %315 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.25, i64 0, i32 1
  store i64 7, i64* %315, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %316 = bitcast [7 x i32]* %arr.data.25 to i8*
  %317 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.25, i64 0, i32 2
  store i8* %316, i8** %317, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %318 = bitcast i8* %316 to i32*
  %319 = getelementptr inbounds i32, i32* %318, i64 0
  store i32 2, i32* %319, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %320 = getelementptr inbounds i32, i32* %318, i64 1
  store i32 4, i32* %320, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %321 = getelementptr inbounds i32, i32* %318, i64 2
  store i32 40, i32* %321, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %322 = getelementptr inbounds i32, i32* %318, i64 3
  store i32 1, i32* %322, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %323 = getelementptr inbounds i32, i32* %318, i64 4
  store i32 5, i32* %323, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %324 = getelementptr inbounds i32, i32* %318, i64 5
  store i32 50, i32* %324, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %325 = getelementptr inbounds i32, i32* %318, i64 6
  store i32 2, i32* %325, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %326 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.25)
  %327 = call %struct.Bytes* @covers(i32 1)
  %328 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.26, i64 0, i32 0
  store i64 2, i64* %328, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %329 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.26, i64 0, i32 1
  store i64 2, i64* %329, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %330 = bitcast [2 x %struct.Bytes*]* %arr.data.26 to i8*
  %331 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.26, i64 0, i32 2
  store i8* %330, i8** %331, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %332 = bitcast i8* %330 to %struct.Bytes**
  %333 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %332, i64 0
  store %struct.Bytes* %326, %struct.Bytes** %333, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %334 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %332, i64 1
  store %struct.Bytes* %327, %struct.Bytes** %334, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %335 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr.23, %struct.nish_array* %arr.hdr.24, %struct.nish_array* %arr.hdr.26)
  %336 = call %struct.Bytes* @one(%struct.Bytes* %335)
  call void @kerned(i8* bitcast ({ i64, [28 x i8] }* @.str.35 to i8*), %struct.Bytes* %336)
  %337 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.27, i64 0, i32 0
  store i64 16, i64* %337, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %338 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.27, i64 0, i32 1
  store i64 16, i64* %338, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %339 = bitcast [16 x i32]* %arr.data.27 to i8*
  %340 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.27, i64 0, i32 2
  store i8* %339, i8** %340, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %341 = bitcast i8* %339 to i32*
  %342 = getelementptr inbounds i32, i32* %341, i64 0
  store i32 2, i32* %342, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %343 = getelementptr inbounds i32, i32* %341, i64 1
  store i32 0, i32* %343, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %344 = getelementptr inbounds i32, i32* %341, i64 2
  store i32 4, i32* %344, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %345 = getelementptr inbounds i32, i32* %341, i64 3
  store i32 1, i32* %345, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %346 = getelementptr inbounds i32, i32* %341, i64 4
  store i32 0, i32* %346, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %347 = getelementptr inbounds i32, i32* %341, i64 5
  store i32 0, i32* %347, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %348 = getelementptr inbounds i32, i32* %341, i64 6
  store i32 2, i32* %348, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %349 = getelementptr inbounds i32, i32* %341, i64 7
  store i32 2, i32* %349, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %350 = getelementptr inbounds i32, i32* %341, i64 8
  store i32 11, i32* %350, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %351 = getelementptr inbounds i32, i32* %341, i64 9
  store i32 1, i32* %351, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %352 = getelementptr inbounds i32, i32* %341, i64 10
  store i32 12, i32* %352, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %353 = getelementptr inbounds i32, i32* %341, i64 11
  store i32 2, i32* %353, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %354 = getelementptr inbounds i32, i32* %341, i64 12
  store i32 21, i32* %354, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %355 = getelementptr inbounds i32, i32* %341, i64 13
  store i32 3, i32* %355, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %356 = getelementptr inbounds i32, i32* %341, i64 14
  store i32 22, i32* %356, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %357 = getelementptr inbounds i32, i32* %341, i64 15
  store i32 4, i32* %357, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %358 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.28, i64 0, i32 0
  store i64 3, i64* %358, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %359 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.28, i64 0, i32 1
  store i64 3, i64* %359, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %360 = bitcast [3 x i32]* %arr.data.28 to i8*
  %361 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.28, i64 0, i32 2
  store i8* %360, i8** %361, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %362 = bitcast i8* %360 to i32*
  %363 = getelementptr inbounds i32, i32* %362, i64 0
  store i32 1, i32* %363, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %364 = getelementptr inbounds i32, i32* %362, i64 1
  store i32 4, i32* %364, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %365 = getelementptr inbounds i32, i32* %362, i64 2
  store i32 5, i32* %365, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %366 = call %struct.Bytes* @allCovered()
  %367 = call %struct.Bytes* @ranged(i32 1)
  %368 = call %struct.Bytes* @ranged(i32 1)
  %369 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.29, i64 0, i32 0
  store i64 3, i64* %369, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %370 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.29, i64 0, i32 1
  store i64 3, i64* %370, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %371 = bitcast [3 x %struct.Bytes*]* %arr.data.29 to i8*
  %372 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.29, i64 0, i32 2
  store i8* %371, i8** %372, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %373 = bitcast i8* %371 to %struct.Bytes**
  %374 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %373, i64 0
  store %struct.Bytes* %366, %struct.Bytes** %374, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %375 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %373, i64 1
  store %struct.Bytes* %367, %struct.Bytes** %375, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %376 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %373, i64 2
  store %struct.Bytes* %368, %struct.Bytes** %376, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %377 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr.27, %struct.nish_array* %arr.hdr.28, %struct.nish_array* %arr.hdr.29)
  %378 = call %struct.Bytes* @one(%struct.Bytes* %377)
  call void @kerned(i8* bitcast ({ i64, [41 x i8] }* @.str.36 to i8*), %struct.Bytes* %378)
  %379 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.30, i64 0, i32 0
  store i64 8, i64* %379, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %380 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.30, i64 0, i32 1
  store i64 8, i64* %380, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %381 = bitcast [8 x i32]* %arr.data.30 to i8*
  %382 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.30, i64 0, i32 2
  store i8* %381, i8** %382, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %383 = bitcast i8* %381 to i32*
  %384 = getelementptr inbounds i32, i32* %383, i64 0
  store i32 1, i32* %384, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %385 = getelementptr inbounds i32, i32* %383, i64 1
  store i32 0, i32* %385, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %386 = getelementptr inbounds i32, i32* %383, i64 2
  store i32 4, i32* %386, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %387 = getelementptr inbounds i32, i32* %383, i64 3
  store i32 0, i32* %387, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %388 = getelementptr inbounds i32, i32* %383, i64 4
  store i32 3, i32* %388, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %389 = getelementptr inbounds i32, i32* %383, i64 5
  store i32 0, i32* %389, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %390 = getelementptr inbounds i32, i32* %383, i64 6
  store i32 0, i32* %390, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %391 = getelementptr inbounds i32, i32* %383, i64 7
  store i32 0, i32* %391, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %392 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.31, i64 0, i32 0
  store i64 4, i64* %392, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %393 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.31, i64 0, i32 1
  store i64 4, i64* %393, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %394 = bitcast [4 x i32]* %arr.data.31 to i8*
  %395 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.31, i64 0, i32 2
  store i8* %394, i8** %395, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %396 = bitcast i8* %394 to i32*
  %397 = getelementptr inbounds i32, i32* %396, i64 0
  store i32 5, i32* %397, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %398 = getelementptr inbounds i32, i32* %396, i64 1
  store i32 6, i32* %398, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %399 = getelementptr inbounds i32, i32* %396, i64 2
  store i32 7, i32* %399, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %400 = getelementptr inbounds i32, i32* %396, i64 3
  store i32 1, i32* %400, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %401 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.32, i64 0, i32 0
  store i64 3, i64* %401, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %402 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.32, i64 0, i32 1
  store i64 3, i64* %402, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %403 = bitcast [3 x i32]* %arr.data.32 to i8*
  %404 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.32, i64 0, i32 2
  store i8* %403, i8** %404, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %405 = bitcast i8* %403 to i32*
  %406 = getelementptr inbounds i32, i32* %405, i64 0
  store i32 1, i32* %406, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %407 = getelementptr inbounds i32, i32* %405, i64 1
  store i32 1, i32* %407, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %408 = getelementptr inbounds i32, i32* %405, i64 2
  store i32 40, i32* %408, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %409 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.32)
  %410 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.33, i64 0, i32 0
  store i64 3, i64* %410, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %411 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.33, i64 0, i32 1
  store i64 3, i64* %411, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %412 = bitcast [3 x i32]* %arr.data.33 to i8*
  %413 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.33, i64 0, i32 2
  store i8* %412, i8** %413, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %414 = bitcast i8* %412 to i32*
  %415 = getelementptr inbounds i32, i32* %414, i64 0
  store i32 1, i32* %415, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %416 = getelementptr inbounds i32, i32* %414, i64 1
  store i32 1, i32* %416, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %417 = getelementptr inbounds i32, i32* %414, i64 2
  store i32 50, i32* %417, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %418 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.33)
  %419 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.34, i64 0, i32 0
  store i64 3, i64* %419, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %420 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.34, i64 0, i32 1
  store i64 3, i64* %420, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %421 = bitcast [3 x i32]* %arr.data.34 to i8*
  %422 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.34, i64 0, i32 2
  store i8* %421, i8** %422, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %423 = bitcast i8* %421 to i32*
  %424 = getelementptr inbounds i32, i32* %423, i64 0
  store i32 1, i32* %424, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %425 = getelementptr inbounds i32, i32* %423, i64 1
  store i32 1, i32* %425, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %426 = getelementptr inbounds i32, i32* %423, i64 2
  store i32 60, i32* %426, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %427 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.34)
  %428 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.35, i64 0, i32 0
  store i64 5, i64* %428, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %429 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.35, i64 0, i32 1
  store i64 5, i64* %429, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %430 = bitcast [5 x i32]* %arr.data.35 to i8*
  %431 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.35, i64 0, i32 2
  store i8* %430, i8** %431, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %432 = bitcast i8* %430 to i32*
  %433 = getelementptr inbounds i32, i32* %432, i64 0
  store i32 2, i32* %433, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %434 = getelementptr inbounds i32, i32* %432, i64 1
  store i32 1, i32* %434, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %435 = getelementptr inbounds i32, i32* %432, i64 2
  store i32 4, i32* %435, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %436 = getelementptr inbounds i32, i32* %432, i64 3
  store i32 6, i32* %436, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %437 = getelementptr inbounds i32, i32* %432, i64 4
  store i32 0, i32* %437, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %438 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.35)
  %439 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.36, i64 0, i32 0
  store i64 4, i64* %439, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %440 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.36, i64 0, i32 1
  store i64 4, i64* %440, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %441 = bitcast [4 x %struct.Bytes*]* %arr.data.36 to i8*
  %442 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.36, i64 0, i32 2
  store i8* %441, i8** %442, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %443 = bitcast i8* %441 to %struct.Bytes**
  %444 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %443, i64 0
  store %struct.Bytes* %409, %struct.Bytes** %444, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %445 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %443, i64 1
  store %struct.Bytes* %418, %struct.Bytes** %445, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %446 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %443, i64 2
  store %struct.Bytes* %427, %struct.Bytes** %446, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %447 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %443, i64 3
  store %struct.Bytes* %438, %struct.Bytes** %447, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %448 = call %struct.Bytes* @joined(%struct.nish_array* %arr.hdr.30, %struct.nish_array* %arr.hdr.31, %struct.nish_array* %arr.hdr.36)
  %449 = call %struct.Bytes* @one(%struct.Bytes* %448)
  call void @kerned(i8* bitcast ({ i64, [32 x i8] }* @.str.37 to i8*), %struct.Bytes* %449)
  %450 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.37, i64 0, i32 0
  store i64 1, i64* %450, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %451 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.37, i64 0, i32 1
  store i64 1, i64* %451, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %452 = bitcast [1 x i8*]* %arr.data.37 to i8*
  %453 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.37, i64 0, i32 2
  store i8* %452, i8** %453, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %454 = bitcast i8* %452 to i8**
  %455 = getelementptr inbounds i8*, i8** %454, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*), i8** %455, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %456 = call %struct.Bytes* @pair(i32 1, i32 4, i32 40)
  %457 = call %struct.Bytes* @pair(i32 1, i32 4, i32 400)
  %458 = call %struct.Bytes* @pair(i32 1, i32 5, i32 50)
  %459 = call i8* @nish_alloc_struct(i64 24)
  %460 = bitcast i8* %459 to %struct.nish_array*
  %461 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %460, i64 0, i32 0
  store i64 3, i64* %461, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %462 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %460, i64 0, i32 1
  store i64 3, i64* %462, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %463 = call i8* @nish_alloc_struct(i64 24)
  %464 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %460, i64 0, i32 2
  store i8* %463, i8** %464, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %465 = bitcast i8* %463 to %struct.Bytes**
  %466 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %465, i64 0
  store %struct.Bytes* %456, %struct.Bytes** %466, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %467 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %465, i64 1
  store %struct.Bytes* %457, %struct.Bytes** %467, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %468 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %465, i64 2
  store %struct.Bytes* %458, %struct.Bytes** %468, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %469 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.38, i64 0, i32 0
  store i64 1, i64* %469, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %470 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.38, i64 0, i32 1
  store i64 1, i64* %470, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %471 = bitcast [1 x %struct.nish_array*]* %arr.data.38 to i8*
  %472 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.38, i64 0, i32 2
  store i8* %471, i8** %472, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %473 = bitcast i8* %471 to %struct.nish_array**
  %474 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %473, i64 0
  store %struct.nish_array* %460, %struct.nish_array** %474, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %475 = call %struct.Bytes* @gpos(%struct.nish_array* %arr.hdr.37, %struct.nish_array* %arr.hdr.38)
  call void @kerned(i8* bitcast ({ i64, [37 x i8] }* @.str.38 to i8*), %struct.Bytes* %475)
  store i32 1, i32* %far.addr, align 4
  store i32 2, i32* %wide.addr, align 4
  %476 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.39, i64 0, i32 0
  store i64 1, i64* %476, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %477 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.39, i64 0, i32 1
  store i64 1, i64* %477, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %478 = bitcast [1 x i8*]* %arr.data.39 to i8*
  %479 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.39, i64 0, i32 2
  store i8* %478, i8** %479, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %480 = bitcast i8* %478 to i8**
  %481 = getelementptr inbounds i8*, i8** %480, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*), i8** %481, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %482 = load i32, i32* %wide.addr, align 4
  %483 = call %struct.Bytes* @$ref.0.fr0.$Bytes.1(i32 %482)
  %484 = load i32, i32* %far.addr, align 4
  %485 = call %struct.Bytes* @$ref.0.fr0.$Bytes.2(i32 %484)
  %486 = call %struct.Bytes* @none()
  %487 = call %struct.Bytes* @classes(%struct.Bytes* %483, %struct.Bytes* %485, %struct.Bytes* %486)
  %488 = call %struct.Bytes* @pair(i32 60000, i32 1, i32 40)
  %489 = call i8* @nish_alloc_struct(i64 24)
  %490 = bitcast i8* %489 to %struct.nish_array*
  %491 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %490, i64 0, i32 0
  store i64 2, i64* %491, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %492 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %490, i64 0, i32 1
  store i64 2, i64* %492, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %493 = call i8* @nish_alloc_struct(i64 16)
  %494 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %490, i64 0, i32 2
  store i8* %493, i8** %494, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %495 = bitcast i8* %493 to %struct.Bytes**
  %496 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %495, i64 0
  store %struct.Bytes* %487, %struct.Bytes** %496, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %497 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %495, i64 1
  store %struct.Bytes* %488, %struct.Bytes** %497, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %498 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.40, i64 0, i32 0
  store i64 1, i64* %498, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %499 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.40, i64 0, i32 1
  store i64 1, i64* %499, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %500 = bitcast [1 x %struct.nish_array*]* %arr.data.40 to i8*
  %501 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.40, i64 0, i32 2
  store i8* %500, i8** %501, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %502 = bitcast i8* %500 to %struct.nish_array**
  %503 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %502, i64 0
  store %struct.nish_array* %490, %struct.nish_array** %503, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %504 = call %struct.Bytes* @gpos(%struct.nish_array* %arr.hdr.39, %struct.nish_array* %arr.hdr.40)
  store %struct.Bytes* %504, %struct.Bytes** %cutLeft.addr, align 8
  %505 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.41, i64 0, i32 0
  store i64 1, i64* %505, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %506 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.41, i64 0, i32 1
  store i64 1, i64* %506, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %507 = bitcast [1 x i8*]* %arr.data.41 to i8*
  %508 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.41, i64 0, i32 2
  store i8* %507, i8** %508, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %509 = bitcast i8* %507 to i8**
  %510 = getelementptr inbounds i8*, i8** %509, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*), i8** %510, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %511 = load i32, i32* %wide.addr, align 4
  %512 = call %struct.Bytes* @$ref.0.fr0.$Bytes.1(i32 %511)
  %513 = call %struct.Bytes* @none()
  %514 = load i32, i32* %far.addr, align 4
  %515 = call %struct.Bytes* @$ref.0.fr0.$Bytes.2(i32 %514)
  %516 = call %struct.Bytes* @classes(%struct.Bytes* %512, %struct.Bytes* %513, %struct.Bytes* %515)
  %517 = call %struct.Bytes* @pair(i32 1, i32 60000, i32 50)
  %518 = call i8* @nish_alloc_struct(i64 24)
  %519 = bitcast i8* %518 to %struct.nish_array*
  %520 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %519, i64 0, i32 0
  store i64 2, i64* %520, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %521 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %519, i64 0, i32 1
  store i64 2, i64* %521, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %522 = call i8* @nish_alloc_struct(i64 16)
  %523 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %519, i64 0, i32 2
  store i8* %522, i8** %523, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %524 = bitcast i8* %522 to %struct.Bytes**
  %525 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %524, i64 0
  store %struct.Bytes* %516, %struct.Bytes** %525, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %526 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %524, i64 1
  store %struct.Bytes* %517, %struct.Bytes** %526, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %527 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.42, i64 0, i32 0
  store i64 1, i64* %527, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %528 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.42, i64 0, i32 1
  store i64 1, i64* %528, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %529 = bitcast [1 x %struct.nish_array*]* %arr.data.42 to i8*
  %530 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.42, i64 0, i32 2
  store i8* %529, i8** %530, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %531 = bitcast i8* %529 to %struct.nish_array**
  %532 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %531, i64 0
  store %struct.nish_array* %519, %struct.nish_array** %532, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %533 = call %struct.Bytes* @gpos(%struct.nish_array* %arr.hdr.41, %struct.nish_array* %arr.hdr.42)
  store %struct.Bytes* %533, %struct.Bytes** %cutRight.addr, align 8
  store i32 1, i32* %showFar.addr, align 4
  %534 = call %struct.Bytes* @segment(i32 1)
  %535 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.43, i64 0, i32 0
  store i64 1, i64* %535, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %536 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.43, i64 0, i32 1
  store i64 1, i64* %536, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %537 = bitcast [1 x %struct.Bytes*]* %arr.data.43 to i8*
  %538 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.43, i64 0, i32 2
  store i8* %537, i8** %538, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %539 = bitcast i8* %537 to %struct.Bytes**
  %540 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %539, i64 0
  store %struct.Bytes* %534, %struct.Bytes** %540, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %541 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.43)
  %542 = call %struct.Tables* @plain(%struct.Bytes* %541)
  %543 = load %struct.Bytes*, %struct.Bytes** %cutLeft.addr, align 8
  %544 = call %struct.Tables* @Tables.add(%struct.Tables* %542, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), %struct.Bytes* %543)
  %545 = call %struct.nish_array* @Tables.file(%struct.Tables* %544)
  %546 = load i32, i32* %showFar.addr, align 4
  call void @shown$fn.ref.0(i8* bitcast ({ i64, [32 x i8] }* @.str.39 to i8*), %struct.nish_array* %545, i32 %546)
  %547 = call %struct.Bytes* @segment(i32 1)
  %548 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.44, i64 0, i32 0
  store i64 1, i64* %548, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %549 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.44, i64 0, i32 1
  store i64 1, i64* %549, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %550 = bitcast [1 x %struct.Bytes*]* %arr.data.44 to i8*
  %551 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.44, i64 0, i32 2
  store i8* %550, i8** %551, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %552 = bitcast i8* %550 to %struct.Bytes**
  %553 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %552, i64 0
  store %struct.Bytes* %547, %struct.Bytes** %553, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %554 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.44)
  %555 = call %struct.Tables* @plain(%struct.Bytes* %554)
  %556 = load %struct.Bytes*, %struct.Bytes** %cutRight.addr, align 8
  %557 = call %struct.Tables* @Tables.add(%struct.Tables* %555, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), %struct.Bytes* %556)
  %558 = call %struct.nish_array* @Tables.file(%struct.Tables* %557)
  %559 = load i32, i32* %showFar.addr, align 4
  call void @shown$fn.ref.0(i8* bitcast ({ i64, [33 x i8] }* @.str.40 to i8*), %struct.nish_array* %558, i32 %559)
  %560 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.45, i64 0, i32 0
  store i64 1, i64* %560, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %561 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.45, i64 0, i32 1
  store i64 1, i64* %561, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %562 = bitcast [1 x i8*]* %arr.data.45 to i8*
  %563 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.45, i64 0, i32 2
  store i8* %562, i8** %563, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %564 = bitcast i8* %562 to i8**
  %565 = getelementptr inbounds i8*, i8** %564, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.42 to i8*), i8** %565, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %566 = call %struct.Bytes* @pair(i32 1, i32 4, i32 40)
  %567 = call i8* @nish_alloc_struct(i64 24)
  %568 = bitcast i8* %567 to %struct.nish_array*
  %569 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %568, i64 0, i32 0
  store i64 1, i64* %569, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %570 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %568, i64 0, i32 1
  store i64 1, i64* %570, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %571 = call i8* @nish_alloc_struct(i64 8)
  %572 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %568, i64 0, i32 2
  store i8* %571, i8** %572, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %573 = bitcast i8* %571 to %struct.Bytes**
  %574 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %573, i64 0
  store %struct.Bytes* %566, %struct.Bytes** %574, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %575 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.46, i64 0, i32 0
  store i64 1, i64* %575, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %576 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.46, i64 0, i32 1
  store i64 1, i64* %576, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %577 = bitcast [1 x %struct.nish_array*]* %arr.data.46 to i8*
  %578 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.46, i64 0, i32 2
  store i8* %577, i8** %578, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %579 = bitcast i8* %577 to %struct.nish_array**
  %580 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %579, i64 0
  store %struct.nish_array* %568, %struct.nish_array** %580, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %581 = call %struct.Bytes* @gpos(%struct.nish_array* %arr.hdr.45, %struct.nish_array* %arr.hdr.46)
  call void @kerned(i8* bitcast ({ i64, [26 x i8] }* @.str.41 to i8*), %struct.Bytes* %581)
  %582 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.47, i64 0, i32 0
  store i64 1, i64* %582, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %583 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.47, i64 0, i32 1
  store i64 1, i64* %583, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %584 = bitcast [1 x i8*]* %arr.data.47 to i8*
  %585 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.47, i64 0, i32 2
  store i8* %584, i8** %585, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %586 = bitcast i8* %584 to i8**
  %587 = getelementptr inbounds i8*, i8** %586, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.44 to i8*), i8** %587, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %588 = call %struct.Bytes* @pair(i32 1, i32 4, i32 40)
  %589 = call i8* @nish_alloc_struct(i64 24)
  %590 = bitcast i8* %589 to %struct.nish_array*
  %591 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %590, i64 0, i32 0
  store i64 1, i64* %591, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %592 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %590, i64 0, i32 1
  store i64 1, i64* %592, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %593 = call i8* @nish_alloc_struct(i64 8)
  %594 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %590, i64 0, i32 2
  store i8* %593, i8** %594, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %595 = bitcast i8* %593 to %struct.Bytes**
  %596 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %595, i64 0
  store %struct.Bytes* %588, %struct.Bytes** %596, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %597 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.48, i64 0, i32 0
  store i64 1, i64* %597, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %598 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.48, i64 0, i32 1
  store i64 1, i64* %598, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %599 = bitcast [1 x %struct.nish_array*]* %arr.data.48 to i8*
  %600 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.48, i64 0, i32 2
  store i8* %599, i8** %600, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %601 = bitcast i8* %599 to %struct.nish_array**
  %602 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %601, i64 0
  store %struct.nish_array* %590, %struct.nish_array** %602, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %603 = call %struct.Bytes* @gpos(%struct.nish_array* %arr.hdr.47, %struct.nish_array* %arr.hdr.48)
  call void @kerned(i8* bitcast ({ i64, [26 x i8] }* @.str.43 to i8*), %struct.Bytes* %603)
  %604 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.49, i64 0, i32 0
  store i64 2, i64* %604, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %605 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.49, i64 0, i32 1
  store i64 2, i64* %605, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %606 = bitcast [2 x i8*]* %arr.data.49 to i8*
  %607 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.49, i64 0, i32 2
  store i8* %606, i8** %607, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %608 = bitcast i8* %606 to i8**
  %609 = getelementptr inbounds i8*, i8** %608, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*), i8** %609, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %610 = getelementptr inbounds i8*, i8** %608, i64 1
  store i8* bitcast ({ i64, [5 x i8] }* @.str.44 to i8*), i8** %610, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %611 = call %struct.Bytes* @pair(i32 1, i32 4, i32 40)
  %612 = call i8* @nish_alloc_struct(i64 24)
  %613 = bitcast i8* %612 to %struct.nish_array*
  %614 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %613, i64 0, i32 0
  store i64 1, i64* %614, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %615 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %613, i64 0, i32 1
  store i64 1, i64* %615, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %616 = call i8* @nish_alloc_struct(i64 8)
  %617 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %613, i64 0, i32 2
  store i8* %616, i8** %617, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %618 = bitcast i8* %616 to %struct.Bytes**
  %619 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %618, i64 0
  store %struct.Bytes* %611, %struct.Bytes** %619, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %620 = call %struct.Bytes* @pair(i32 1, i32 4, i32 400)
  %621 = call i8* @nish_alloc_struct(i64 24)
  %622 = bitcast i8* %621 to %struct.nish_array*
  %623 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %622, i64 0, i32 0
  store i64 1, i64* %623, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %624 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %622, i64 0, i32 1
  store i64 1, i64* %624, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %625 = call i8* @nish_alloc_struct(i64 8)
  %626 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %622, i64 0, i32 2
  store i8* %625, i8** %626, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %627 = bitcast i8* %625 to %struct.Bytes**
  %628 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %627, i64 0
  store %struct.Bytes* %620, %struct.Bytes** %628, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %629 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.50, i64 0, i32 0
  store i64 2, i64* %629, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %630 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.50, i64 0, i32 1
  store i64 2, i64* %630, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %631 = bitcast [2 x %struct.nish_array*]* %arr.data.50 to i8*
  %632 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.50, i64 0, i32 2
  store i8* %631, i8** %632, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %633 = bitcast i8* %631 to %struct.nish_array**
  %634 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %633, i64 0
  store %struct.nish_array* %613, %struct.nish_array** %634, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %635 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %633, i64 1
  store %struct.nish_array* %622, %struct.nish_array** %635, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %636 = call %struct.Bytes* @gpos(%struct.nish_array* %arr.hdr.49, %struct.nish_array* %arr.hdr.50)
  call void @kerned(i8* bitcast ({ i64, [24 x i8] }* @.str.45 to i8*), %struct.Bytes* %636)
  %637 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.51, i64 0, i32 0
  store i64 2, i64* %637, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %638 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.51, i64 0, i32 1
  store i64 2, i64* %638, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %639 = bitcast [2 x i8*]* %arr.data.51 to i8*
  %640 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.51, i64 0, i32 2
  store i8* %639, i8** %640, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %641 = bitcast i8* %639 to i8**
  %642 = getelementptr inbounds i8*, i8** %641, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.44 to i8*), i8** %642, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %643 = getelementptr inbounds i8*, i8** %641, i64 1
  store i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*), i8** %643, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %644 = call %struct.Bytes* @pair(i32 1, i32 4, i32 400)
  %645 = call i8* @nish_alloc_struct(i64 24)
  %646 = bitcast i8* %645 to %struct.nish_array*
  %647 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %646, i64 0, i32 0
  store i64 1, i64* %647, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %648 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %646, i64 0, i32 1
  store i64 1, i64* %648, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %649 = call i8* @nish_alloc_struct(i64 8)
  %650 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %646, i64 0, i32 2
  store i8* %649, i8** %650, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %651 = bitcast i8* %649 to %struct.Bytes**
  %652 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %651, i64 0
  store %struct.Bytes* %644, %struct.Bytes** %652, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %653 = call %struct.Bytes* @pair(i32 1, i32 4, i32 40)
  %654 = call i8* @nish_alloc_struct(i64 24)
  %655 = bitcast i8* %654 to %struct.nish_array*
  %656 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %655, i64 0, i32 0
  store i64 1, i64* %656, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %657 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %655, i64 0, i32 1
  store i64 1, i64* %657, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %658 = call i8* @nish_alloc_struct(i64 8)
  %659 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %655, i64 0, i32 2
  store i8* %658, i8** %659, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %660 = bitcast i8* %658 to %struct.Bytes**
  %661 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %660, i64 0
  store %struct.Bytes* %653, %struct.Bytes** %661, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %662 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.52, i64 0, i32 0
  store i64 2, i64* %662, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %663 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.52, i64 0, i32 1
  store i64 2, i64* %663, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %664 = bitcast [2 x %struct.nish_array*]* %arr.data.52 to i8*
  %665 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.52, i64 0, i32 2
  store i8* %664, i8** %665, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %666 = bitcast i8* %664 to %struct.nish_array**
  %667 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %666, i64 0
  store %struct.nish_array* %646, %struct.nish_array** %667, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %668 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %666, i64 1
  store %struct.nish_array* %655, %struct.nish_array** %668, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %669 = call %struct.Bytes* @gpos(%struct.nish_array* %arr.hdr.51, %struct.nish_array* %arr.hdr.52)
  call void @kerned(i8* bitcast ({ i64, [23 x i8] }* @.str.46 to i8*), %struct.Bytes* %669)
  store i32 3, i32* %short.addr, align 4
  %670 = call %struct.Bytes* @segment(i32 1)
  %671 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.53, i64 0, i32 0
  store i64 1, i64* %671, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %672 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.53, i64 0, i32 1
  store i64 1, i64* %672, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %673 = bitcast [1 x %struct.Bytes*]* %arr.data.53 to i8*
  %674 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.53, i64 0, i32 2
  store i8* %673, i8** %674, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %675 = bitcast i8* %673 to %struct.Bytes**
  %676 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %675, i64 0
  store %struct.Bytes* %670, %struct.Bytes** %676, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %677 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.53)
  %678 = call %struct.Tables* @plain(%struct.Bytes* %677)
  %679 = load i32, i32* %short.addr, align 4
  %680 = call %struct.Bytes* @$ref.0.fr0.$Bytes.3(i32 %679)
  %681 = call %struct.Tables* @Tables.add(%struct.Tables* %678, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), %struct.Bytes* %680)
  %682 = call %struct.nish_array* @Tables.file(%struct.Tables* %681)
  call void @shown$fn.9.showPairs(i8* bitcast ({ i64, [31 x i8] }* @.str.47 to i8*), %struct.nish_array* %682)
  %683 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.54, i64 0, i32 0
  store i64 2, i64* %683, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %684 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.54, i64 0, i32 1
  store i64 2, i64* %684, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %685 = bitcast [2 x i32]* %arr.data.54 to i8*
  %686 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.54, i64 0, i32 2
  store i8* %685, i8** %686, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %687 = bitcast i8* %685 to i32*
  %688 = getelementptr inbounds i32, i32* %687, i64 0
  store i32 0, i32* %688, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %689 = getelementptr inbounds i32, i32* %687, i64 1
  store i32 1, i32* %689, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %690 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.54)
  %691 = call %struct.Bytes* @kernTable(i32 1, i32 4, i32 40)
  %692 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %691, i32 0, i32 0
  %693 = load %struct.nish_array*, %struct.nish_array** %692, align 8, !tbaa !15
  %694 = call %struct.Bytes* @Bytes.add(%struct.Bytes* %690, %struct.nish_array* %693)
  %695 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.55, i64 0, i32 0
  store i64 3, i64* %695, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %696 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.55, i64 0, i32 1
  store i64 3, i64* %696, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %697 = bitcast [3 x i32]* %arr.data.55 to i8*
  %698 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.55, i64 0, i32 2
  store i8* %697, i8** %698, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %699 = bitcast i8* %697 to i32*
  %700 = getelementptr inbounds i32, i32* %699, i64 0
  store i32 1, i32* %700, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %701 = getelementptr inbounds i32, i32* %699, i64 1
  store i32 5, i32* %701, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %702 = getelementptr inbounds i32, i32* %699, i64 2
  store i32 50, i32* %702, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %703 = call %struct.Bytes* @Bytes.u16s(%struct.Bytes* %694, %struct.nish_array* %arr.hdr.55)
  store %struct.Bytes* %703, %struct.Bytes** %spare.addr, align 8
  %704 = call %struct.Bytes* @segment(i32 1)
  %705 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.56, i64 0, i32 0
  store i64 1, i64* %705, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %706 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.56, i64 0, i32 1
  store i64 1, i64* %706, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %707 = bitcast [1 x %struct.Bytes*]* %arr.data.56 to i8*
  %708 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.56, i64 0, i32 2
  store i8* %707, i8** %708, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %709 = bitcast i8* %707 to %struct.Bytes**
  %710 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %709, i64 0
  store %struct.Bytes* %704, %struct.Bytes** %710, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %711 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.56)
  %712 = call %struct.Tables* @plain(%struct.Bytes* %711)
  %713 = load %struct.Bytes*, %struct.Bytes** %spare.addr, align 8
  %714 = call %struct.Tables* @Tables.add(%struct.Tables* %712, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), %struct.Bytes* %713)
  %715 = call %struct.nish_array* @Tables.file(%struct.Tables* %714)
  call void @shown$fn.9.showPairs(i8* bitcast ({ i64, [35 x i8] }* @.str.48 to i8*), %struct.nish_array* %715)
  %716 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.57, i64 0, i32 0
  store i64 2, i64* %716, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %717 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.57, i64 0, i32 1
  store i64 2, i64* %717, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %718 = bitcast [2 x i32]* %arr.data.57 to i8*
  %719 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.57, i64 0, i32 2
  store i8* %718, i8** %719, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %720 = bitcast i8* %718 to i32*
  %721 = getelementptr inbounds i32, i32* %720, i64 0
  store i32 0, i32* %721, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %722 = getelementptr inbounds i32, i32* %720, i64 1
  store i32 2, i32* %722, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %723 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.57)
  %724 = call %struct.Bytes* @kernTable(i32 1, i32 4, i32 29768)
  %725 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %724, i32 0, i32 0
  %726 = load %struct.nish_array*, %struct.nish_array** %725, align 8, !tbaa !15
  %727 = call %struct.Bytes* @Bytes.add(%struct.Bytes* %723, %struct.nish_array* %726)
  %728 = call %struct.Bytes* @kernTable(i32 1, i32 4, i32 29768)
  %729 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %728, i32 0, i32 0
  %730 = load %struct.nish_array*, %struct.nish_array** %729, align 8, !tbaa !15
  %731 = call %struct.Bytes* @Bytes.add(%struct.Bytes* %727, %struct.nish_array* %730)
  store %struct.Bytes* %731, %struct.Bytes** %twice.addr, align 8
  %732 = call %struct.Bytes* @segment(i32 1)
  %733 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.58, i64 0, i32 0
  store i64 1, i64* %733, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %734 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.58, i64 0, i32 1
  store i64 1, i64* %734, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %735 = bitcast [1 x %struct.Bytes*]* %arr.data.58 to i8*
  %736 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.58, i64 0, i32 2
  store i8* %735, i8** %736, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %737 = bitcast i8* %735 to %struct.Bytes**
  %738 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %737, i64 0
  store %struct.Bytes* %732, %struct.Bytes** %738, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %739 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.58)
  %740 = call %struct.Tables* @plain(%struct.Bytes* %739)
  %741 = load %struct.Bytes*, %struct.Bytes** %twice.addr, align 8
  %742 = call %struct.Tables* @Tables.add(%struct.Tables* %740, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), %struct.Bytes* %741)
  %743 = call %struct.nish_array* @Tables.file(%struct.Tables* %742)
  call void @shown$fn.9.showPairs(i8* bitcast ({ i64, [16 x i8] }* @.str.49 to i8*), %struct.nish_array* %743)
  %744 = call %struct.Bytes* @segment(i32 1)
  %745 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.59, i64 0, i32 0
  store i64 1, i64* %745, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %746 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.59, i64 0, i32 1
  store i64 1, i64* %746, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %747 = bitcast [1 x %struct.Bytes*]* %arr.data.59 to i8*
  %748 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.59, i64 0, i32 2
  store i8* %747, i8** %748, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %749 = bitcast i8* %747 to %struct.Bytes**
  %750 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %749, i64 0
  store %struct.Bytes* %744, %struct.Bytes** %750, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %751 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.59)
  %752 = call %struct.Tables* @plain(%struct.Bytes* %751)
  %753 = load i32, i32* %short.addr, align 4
  %754 = call %struct.Bytes* @$ref.0.fr0.$Bytes.3(i32 %753)
  %755 = call %struct.Tables* @Tables.add(%struct.Tables* %752, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), %struct.Bytes* %754)
  %756 = call %struct.Bytes* @pair(i32 1, i32 4, i32 40)
  %757 = call %struct.Bytes* @one(%struct.Bytes* %756)
  %758 = call %struct.Tables* @Tables.add(%struct.Tables* %755, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), %struct.Bytes* %757)
  store %struct.Tables* %758, %struct.Tables** %both.addr, align 8
  %759 = load %struct.Tables*, %struct.Tables** %both.addr, align 8
  %760 = call %struct.nish_array* @Tables.file(%struct.Tables* %759)
  call void @shown$fn.9.showPairs(i8* bitcast ({ i64, [17 x i8] }* @.str.50 to i8*), %struct.nish_array* %760)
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
  call void @shown$fn.15.outlines$arrow1(i8* bitcast ({ i64, [25 x i8] }* @.str.51 to i8*), %struct.nish_array* %42, { i32, [1 x i64] } %43)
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
  call void @shown$fn.15.outlines$arrow2(i8* bitcast ({ i64, [11 x i8] }* @.str.52 to i8*), %struct.nish_array* %111, { i32, [1 x i64] } %112)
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
  call void @shown$fn.15.outlines$arrow3(i8* bitcast ({ i64, [38 x i8] }* @.str.53 to i8*), %struct.nish_array* %232, { i32, [1 x i64] } %233, %struct.Outline* %234)
  %235 = insertvalue { i32, [1 x i64] } zeroinitializer, i32 1, 0
  %236 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %237 = ptrtoint %struct.Outline* %236 to i64
  %238 = insertvalue { i32, [1 x i64] } %235, i64 %237, 1, 0
  store { i32, [1 x i64] } %238, { i32, [1 x i64] }* %place.addr, align 8
  %239 = load %struct.Tables*, %struct.Tables** %inside.addr, align 8
  %240 = call %struct.nish_array* @Tables.file(%struct.Tables* %239)
  %241 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %read.addr, align 8
  %242 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %place.addr, align 8
  %243 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  call void @shown$fn.15.outlines$arrow5(i8* bitcast ({ i64, [46 x i8] }* @.str.54 to i8*), %struct.nish_array* %240, { i32, [1 x i64] } %241, { i32, [1 x i64] } %242, %struct.Outline* %243)
  %244 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 7, i64* %244, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %245 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 7, i64* %245, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %246 = bitcast [7 x i32]* %arr.data.5 to i8*
  %247 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %246, i8** %247, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %248 = bitcast i8* %246 to i32*
  %249 = getelementptr inbounds i32, i32* %248, i64 0
  store i32 1, i32* %249, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %250 = getelementptr inbounds i32, i32* %248, i64 1
  store i32 0, i32* %250, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %251 = getelementptr inbounds i32, i32* %248, i64 2
  store i32 0, i32* %251, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %252 = getelementptr inbounds i32, i32* %248, i64 3
  store i32 0, i32* %252, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %253 = getelementptr inbounds i32, i32* %248, i64 4
  store i32 0, i32* %253, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %254 = getelementptr inbounds i32, i32* %248, i64 5
  store i32 3, i32* %254, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %255 = getelementptr inbounds i32, i32* %248, i64 6
  store i32 0, i32* %255, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %256 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.5)
  %257 = call %struct.Bytes* @Bytes.u8(%struct.Bytes* %256, i32 57)
  %258 = call %struct.Bytes* @Bytes.u8(%struct.Bytes* %257, i32 10)
  store %struct.Bytes* %258, %struct.Bytes** %again.addr, align 8
  %259 = call i8* @nish_alloc_struct(i64 8)
  %260 = bitcast i8* %259 to %struct.Tables*
  %261 = call i8* @nish_alloc_struct(i64 24)
  %262 = bitcast i8* %261 to %struct.nish_array*
  %263 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %262, i64 0, i32 0
  store i64 0, i64* %263, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %264 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %262, i64 0, i32 1
  store i64 0, i64* %264, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %265 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %262, i64 0, i32 2
  store i8* null, i8** %265, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %266 = getelementptr inbounds %struct.Tables, %struct.Tables* %260, i32 0, i32 0
  store %struct.nish_array* %262, %struct.nish_array** %266, align 8, !tbaa !21
  %267 = call %struct.Bytes* @madeHead(i1 true)
  %268 = call %struct.Tables* @Tables.add(%struct.Tables* %260, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), %struct.Bytes* %267)
  %269 = call %struct.Bytes* @madeHhea(i32 1)
  %270 = call %struct.Tables* @Tables.add(%struct.Tables* %268, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), %struct.Bytes* %269)
  %271 = call i8* @nish_alloc_struct(i64 8)
  %272 = bitcast i8* %271 to %struct.Bytes*
  %273 = call i8* @nish_alloc_struct(i64 24)
  %274 = bitcast i8* %273 to %struct.nish_array*
  %275 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %274, i64 0, i32 0
  store i64 0, i64* %275, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %276 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %274, i64 0, i32 1
  store i64 0, i64* %276, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %277 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %274, i64 0, i32 2
  store i8* null, i8** %277, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %278 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %272, i32 0, i32 0
  store %struct.nish_array* %274, %struct.nish_array** %278, align 8, !tbaa !15
  %279 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %272, i32 65536)
  %280 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %279, i32 1)
  %281 = call %struct.Tables* @Tables.add(%struct.Tables* %270, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), %struct.Bytes* %280)
  %282 = call %struct.Bytes* @segment(i32 1)
  %283 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 1, i64* %283, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %284 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 1, i64* %284, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %285 = bitcast [1 x %struct.Bytes*]* %arr.data.6 to i8*
  %286 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %285, i8** %286, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %287 = bitcast i8* %285 to %struct.Bytes**
  %288 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %287, i64 0
  store %struct.Bytes* %282, %struct.Bytes** %288, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %289 = call %struct.Bytes* @mapped(%struct.nish_array* %arr.hdr.6)
  %290 = call %struct.Tables* @Tables.add(%struct.Tables* %281, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), %struct.Bytes* %289)
  %291 = call i8* @nish_alloc_struct(i64 8)
  %292 = bitcast i8* %291 to %struct.Bytes*
  %293 = call i8* @nish_alloc_struct(i64 24)
  %294 = bitcast i8* %293 to %struct.nish_array*
  %295 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %294, i64 0, i32 0
  store i64 0, i64* %295, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %296 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %294, i64 0, i32 1
  store i64 0, i64* %296, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %297 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %294, i64 0, i32 2
  store i8* null, i8** %297, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %298 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %292, i32 0, i32 0
  store %struct.nish_array* %294, %struct.nish_array** %298, align 8, !tbaa !15
  %299 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %292, i32 0)
  %300 = load %struct.Bytes*, %struct.Bytes** %again.addr, align 8
  %301 = call i32 @Bytes.size(%struct.Bytes* %300)
  %302 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %299, i32 %301)
  %303 = call %struct.Tables* @Tables.add(%struct.Tables* %290, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), %struct.Bytes* %302)
  %304 = load %struct.Bytes*, %struct.Bytes** %again.addr, align 8
  %305 = call %struct.Tables* @Tables.add(%struct.Tables* %303, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %struct.Bytes* %304)
  %306 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 2, i64* %306, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %307 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 2, i64* %307, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %308 = bitcast [2 x i32]* %arr.data.7 to i8*
  %309 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %308, i8** %309, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %310 = bitcast i8* %308 to i32*
  %311 = getelementptr inbounds i32, i32* %310, i64 0
  store i32 500, i32* %311, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %312 = getelementptr inbounds i32, i32* %310, i64 1
  store i32 0, i32* %312, align 4, !alias.scope !4, !noalias !3, !tbaa !17
  %313 = call %struct.Bytes* @words(%struct.nish_array* %arr.hdr.7)
  %314 = call %struct.Tables* @Tables.add(%struct.Tables* %305, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), %struct.Bytes* %313)
  store %struct.Tables* %314, %struct.Tables** %repeated.addr, align 8
  %315 = load %struct.Tables*, %struct.Tables** %repeated.addr, align 8
  %316 = call %struct.nish_array* @Tables.file(%struct.Tables* %315)
  %317 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %read.addr, align 8
  call void @shown$fn.15.outlines$arrow6(i8* bitcast ({ i64, [38 x i8] }* @.str.55 to i8*), %struct.nish_array* %316, { i32, [1 x i64] } %317)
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
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [2 x i8] }* @.str.56 to i8*))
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

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @pairs$arrow4() #0 {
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
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [7 x i8] }* @.str.57 to i8*))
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
  %0 = call i8* @$ref.0.fr2.$Font.i32.str.4({ i32, [1 x i64] } %read, %struct.Font* %font, i32 20)
  ret i8* %0
}

define internal noundef nonnull align 8 i8* @outlines$arrow2(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font, { i32, [1 x i64] } noundef %read) #0 {
entry:
  %0 = call i8* @$ref.0.fr2.$Font.i32.str.4({ i32, [1 x i64] } %read, %struct.Font* %font, i32 1)
  ret i8* %0
}

define internal noundef nonnull align 8 i8* @outlines$arrow3(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font, { i32, [1 x i64] } noundef %read, %struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture %out) #0 {
entry:
  %0 = call i8* @$ref.0.fr2.$Font.i32.str.4({ i32, [1 x i64] } %read, %struct.Font* %font, i32 3)
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
  %2 = call double @nish.Outline.x(%struct.Outline* %out, i32 8)
  %3 = call i8* @nish_str_from_f64(double %2)
  %4 = call i8* @nish_str_concat(i8* %1, i8* %3)
  %5 = call i8* @nish_str_concat(i8* %4, i8* bitcast ({ i64, [2 x i8] }* @.str.59 to i8*))
  %6 = call double @nish.Outline.y(%struct.Outline* %out, i32 8)
  %7 = call i8* @nish_str_from_f64(double %6)
  %8 = call i8* @nish_str_concat(i8* %5, i8* %7)
  ret i8* %8
}

define internal noundef nonnull align 8 i8* @outlines$arrow4(i32 noundef %i, %struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture %out) #0 {
entry:
  %0 = call double @nish.Outline.x(%struct.Outline* %out, i32 %i)
  %1 = call i8* @nish_str_from_f64(double %0)
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [2 x i8] }* @.str.59 to i8*))
  %3 = call double @nish.Outline.y(%struct.Outline* %out, i32 %i)
  %4 = call i8* @nish_str_from_f64(double %3)
  %5 = call i8* @nish_str_concat(i8* %2, i8* %4)
  %6 = call i8* @nish_str_concat(i8* %5, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %7 = call i1 @nish.Outline.isOn(%struct.Outline* %out, i32 %i)
  %8 = select i1 %7, i8* bitcast ({ i64, [5 x i8] }* @.str.60 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.61 to i8*)
  %9 = call i8* @nish_str_concat(i8* %6, i8* %8)
  ret i8* %9
}

define internal noundef nonnull align 8 i8* @outlines$arrow5(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font, { i32, [1 x i64] } noundef %read, { i32, [1 x i64] } noundef %place, %struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture %out) #0 {
entry:
  %0 = call i8* @$ref.0.fr2.$Font.i32.str.4({ i32, [1 x i64] } %read, %struct.Font* %font, i32 1)
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
  %2 = call i64 @nish_arena_mark()
  %3 = call i8* @$ref.0.fr1.i32.str.5({ i32, [1 x i64] } %place, i32 8)
  %4 = call i8* @nish_arena_keep(i64 %2, i8* %3)
  %5 = call i8* @nish_str_concat(i8* %1, i8* %4)
  %6 = call i8* @nish_str_concat(i8* %5, i8* bitcast ({ i64, [3 x i8] }* @.str.62 to i8*))
  %7 = call i64 @nish_arena_mark()
  %8 = call i8* @$ref.0.fr1.i32.str.5({ i32, [1 x i64] } %place, i32 -1)
  %9 = call i8* @nish_arena_keep(i64 %7, i8* %8)
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  %11 = call i8* @nish_str_concat(i8* %10, i8* bitcast ({ i64, [8 x i8] }* @.str.63 to i8*))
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
  %0 = call i8* @$ref.0.fr2.$Font.i32.str.4({ i32, [1 x i64] } %read, %struct.Font* %font, i32 0)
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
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

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @$ref.0.fr0.$Bytes.1(i32 noundef %$t) #0 {
entry:
  %0 = tail call %struct.Bytes* @pairs$arrow2()
  ret %struct.Bytes* %0
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @$ref.0.fr0.$Bytes.2(i32 noundef %$t) #0 {
entry:
  %0 = tail call %struct.Bytes* @pairs$arrow1()
  ret %struct.Bytes* %0
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @$ref.0.fr0.$Bytes.3(i32 noundef %$t) #0 {
entry:
  %0 = tail call %struct.Bytes* @pairs$arrow4()
  ret %struct.Bytes* %0
}

define internal noundef nonnull align 8 i8* @$ref.0.fr2.$Font.i32.str.4({ i32, [1 x i64] } %$env, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %$a0, i32 noundef %$a1) #0 {
entry:
  %$t = extractvalue { i32, [1 x i64] } %$env, 0
  %0 = extractvalue { i32, [1 x i64] } %$env, 1, 0
  %1 = inttoptr i64 %0 to %struct.Outline*
  %2 = call i8* @outlines$arrow0(%struct.Font* %$a0, i32 %$a1, %struct.Outline* %1)
  ret i8* %2
}

define internal noundef nonnull align 8 i8* @$ref.0.fr1.i32.str.5({ i32, [1 x i64] } %$env, i32 noundef %$a0) #0 {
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
