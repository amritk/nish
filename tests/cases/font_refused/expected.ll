%struct.Outline = type { i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.Bytes = type { %struct.nish_array* }
%struct.Tables = type { %struct.nish_array* }
%struct.Font = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
%struct.Part = type { i8*, %struct.nish_array* }
%struct.Table = type { i32, i32 }
%struct.nish_result.bool.str = type { i1, i1, i8* }
%struct.nish_result.$Font.str = type { i1, %struct.Font*, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c": read, kern \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"+\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"=\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"cmap\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" cmap+\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"GPOS\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" GPOS+\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"no \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" of \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" bytes\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c" one byte past the end\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"loca\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"glyf\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c" points, \00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c" contours\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"head\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"hhea\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"maxp\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"hmtx\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"the font\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"nothing\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a letter\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"OTTO\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"ttcf\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"version 2\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"the most bytes\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a byte more\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"long offsets\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"long offsets of 51 bytes\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"kern\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"em\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"offsets\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"no glyphs\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"no widths\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"more widths than glyphs\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"platform\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"symbols\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Unicode\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"format\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"no segments\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"odd segments\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"segments past the end\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"no Unicode but format 4\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"groups past the end\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"more groups than bytes\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"version\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"subtables past the end\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"size\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"pairs past the end\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"format 2\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"across the line\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"300 subtables\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"256 subtables\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"the table\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"no scripts\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"scripts past the end\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"no default language\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"another feature\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"language past the end\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"feature past the end\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"two lookups\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"lookups past the end\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a lookup that is not there\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"lookup of another kind\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"extension of another kind\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"extension that is not there\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"extension past the end\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"pairs of format 3\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"sets past the end\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"coverage past the end\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"set past the end\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"more pairs than bytes\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"latn\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"256 subtables of pairs\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"257 subtables of pairs\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"65536 names of lookups\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"65538 names of lookups\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"a script that reads as a language\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"kern cut before its coverage\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"GPOS cut before its subtables\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a table size cut in half\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"the square\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"contours\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"instructions past the end\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"one point more\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"all the points\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"contour ends that go down\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a longer packed one\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a part that is not there\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a third part\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"a point to put on past the end\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a point to put past the end\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"the same with words\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"the other with words\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"the end of a glyph past the table\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a glyph that ends before it starts\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"no contours\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a header of 8 bytes\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"one point\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"the most points\00" }, align 8
@.str.103 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"the most points in a part\00" }, align 8
@.str.104 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"twice the most points\00" }, align 8
@.str.105 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"the most parts\00" }, align 8
@.str.106 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a part more\00" }, align 8
@.str.107 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"the most depth\00" }, align 8
@.str.108 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"one deeper\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare void @nish.Outline.clear(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #1
declare noundef double @nish.Outline.x(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef double @nish.Outline.y(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Outline.isOn(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef i32 @nish.Outline.end(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare void @nish.Outline.point(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef i32 @nish.Outline.flag(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare void @nish.Outline.place(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef) #1
declare void @nish.Outline.close(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$Font.str* @nish.parseFont(%struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @Bytes.u8(%struct.Bytes* noundef nonnull align 8 dereferenceable(8), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @Bytes.u16(%struct.Bytes* noundef nonnull align 8 dereferenceable(8), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @Bytes.u16s(%struct.Bytes* noundef nonnull align 8 dereferenceable(8), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @Bytes.u8s(%struct.Bytes* noundef nonnull align 8 dereferenceable(8), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @Bytes.u32(%struct.Bytes* noundef nonnull align 8 dereferenceable(8), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @Bytes.tag(%struct.Bytes* noundef nonnull align 8 dereferenceable(8), i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @Bytes.add(%struct.Bytes* noundef nonnull align 8 dereferenceable(8), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #0
declare noundef i32 @Bytes.size(%struct.Bytes* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @compositeGlyph() #0
declare noundef i32 @entryOf(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @madeFont(i1 noundef zeroext, i1 noundef zeroext) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @madeGpos() #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @madeHead(i1 noundef zeroext) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @madeHhea(i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @madeMap(i1 noundef zeroext) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Tables* @madeTables(i1 noundef zeroext, i1 noundef zeroext) #0
declare noundef i32 @read32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @simpleGlyph(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Tables* @Tables.add(%struct.Tables* noundef nonnull align 8 dereferenceable(8), i8* noundef nonnull noalias readonly align 8, %struct.Bytes* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @Tables.file(%struct.Tables* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef i32 @tableAt(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare void @write16(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Font.constructor(%struct.Font* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef i32 @nish.Font.glyphOf(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.narrowGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.wideGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.advance(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Font.kern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.nish_result.bool.str* @nish.Font.outline(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef i32 @nish.Font.bearing(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Font.record(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Font.located(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Font.part(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef zeroext i1 @nish.Font.simple(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef double @nish.Font.step(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Font.composite(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef nonnull align 8 i8* @nish.Font.open(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef align 8 %struct.Table* @nish.Font.table(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.openMap(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Font.openGpos(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef i32 @nish.Font.language(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Font.openLookup(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.openKern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #1
declare noundef i32 @nish.Font.entry(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8) #2
declare void @Part.constructor(%struct.Part* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #1
declare void @nish.Table.constructor(%struct.Table* noundef nonnull noalias align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #5
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1
declare void @nish_panic_index(i64 noundef, i64 noundef) #6
declare extern_weak void @nish_panic_overflow(i32 noundef) #6
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #7
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #7
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #7

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #8 {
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

define internal void @line(i8* noundef nonnull noalias readonly align 8 nocapture %title, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %bytes) #0 {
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
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.0 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [14 x i8] }* @.str.1 to i8*))
  %12 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %12, i32 0, i32 1
  %14 = load %struct.Font*, %struct.Font** %13, align 8
  %15 = call i32 @nish.Font.kern(%struct.Font* %14, i32 1, i32 2)
  %16 = call i8* @nish_str_from_i32(i32 %15)
  %17 = call i8* @nish_str_concat(i8* %11, i8* %16)
  call void @nish_print(i8* %17)
  ret void
}

define internal void @spoil(i8* noundef nonnull noalias readonly align 8 nocapture %title, i8* noundef nonnull noalias readonly align 8 %tag, i32 noundef %at, i32 noundef %v) #0 {
entry:
  %font.addr = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_array* @madeFont(i1 false, i1 false)
  store %struct.nish_array* %0, %struct.nish_array** %font.addr, align 8
  %1 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  %2 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  %3 = call i32 @tableAt(%struct.nish_array* %2, i8* %tag)
  %4 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %3, i32 %at)
  %5 = extractvalue { i32, i1 } %4, 0
  %6 = extractvalue { i32, i1 } %4, 1
  br i1 %6, label %ovf.fail, label %ovf.ok

ovf.ok:
  call void @write16(%struct.nish_array* %1, i32 %5, i32 %v)
  %7 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %8 = call i8* @nish_str_concat(i8* %7, i8* %tag)
  %9 = call i8* @nish_str_concat(i8* %8, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %10 = call i8* @nish_str_from_i32(i32 %at)
  %11 = call i8* @nish_str_concat(i8* %9, i8* %10)
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %13 = call i8* @nish_str_from_i32(i32 %v)
  %14 = call i8* @nish_str_concat(i8* %12, i8* %13)
  %15 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  call void @line(i8* %14, %struct.nish_array* %15)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @spoilWide(i8* noundef nonnull noalias readonly align 8 nocapture %title, i32 noundef %at, i32 noundef %v) #0 {
entry:
  %font.addr = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_array* @madeFont(i1 true, i1 false)
  store %struct.nish_array* %0, %struct.nish_array** %font.addr, align 8
  %1 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  %2 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  %3 = call i32 @tableAt(%struct.nish_array* %2, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*))
  %4 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %3, i32 %at)
  %5 = extractvalue { i32, i1 } %4, 0
  %6 = extractvalue { i32, i1 } %4, 1
  br i1 %6, label %ovf.fail, label %ovf.ok

ovf.ok:
  call void @write16(%struct.nish_array* %1, i32 %5, i32 %v)
  %7 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [7 x i8] }* @.str.6 to i8*))
  %8 = call i8* @nish_str_from_i32(i32 %at)
  %9 = call i8* @nish_str_concat(i8* %7, i8* %8)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %11 = call i8* @nish_str_from_i32(i32 %v)
  %12 = call i8* @nish_str_concat(i8* %10, i8* %11)
  %13 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  call void @line(i8* %12, %struct.nish_array* %13)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @spoilGpos(i8* noundef nonnull noalias readonly align 8 nocapture %title, i32 noundef %at, i32 noundef %v) #0 {
entry:
  %font.addr = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.Tables* @madeTables(i1 false, i1 false)
  %1 = call %struct.Bytes* @madeGpos()
  %2 = call %struct.Tables* @Tables.add(%struct.Tables* %0, i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*), %struct.Bytes* %1)
  %3 = call %struct.nish_array* @Tables.file(%struct.Tables* %2)
  store %struct.nish_array* %3, %struct.nish_array** %font.addr, align 8
  %4 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  %5 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  %6 = call i32 @tableAt(%struct.nish_array* %5, i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*))
  %7 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %6, i32 %at)
  %8 = extractvalue { i32, i1 } %7, 0
  %9 = extractvalue { i32, i1 } %7, 1
  br i1 %9, label %ovf.fail, label %ovf.ok

ovf.ok:
  call void @write16(%struct.nish_array* %4, i32 %8, i32 %v)
  %10 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [7 x i8] }* @.str.8 to i8*))
  %11 = call i8* @nish_str_from_i32(i32 %at)
  %12 = call i8* @nish_str_concat(i8* %10, i8* %11)
  %13 = call i8* @nish_str_concat(i8* %12, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %14 = call i8* @nish_str_from_i32(i32 %v)
  %15 = call i8* @nish_str_concat(i8* %13, i8* %14)
  %16 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  call void @line(i8* %15, %struct.nish_array* %16)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @without(i8* noundef nonnull noalias readonly align 8 %tag, i32 noundef %least) #0 {
entry:
  %gone.addr = alloca %struct.nish_array*, align 8
  %short.addr = alloca %struct.nish_array*, align 8
  %size.addr = alloca i32, align 4
  %past.addr = alloca %struct.nish_array*, align 8
  %entry.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_array* @madeFont(i1 false, i1 false)
  store %struct.nish_array* %0, %struct.nish_array** %gone.addr, align 8
  %1 = load %struct.nish_array*, %struct.nish_array** %gone.addr, align 8
  %2 = load %struct.nish_array*, %struct.nish_array** %gone.addr, align 8
  %3 = call i32 @entryOf(%struct.nish_array* %2, i8* %tag)
  %4 = sext i32 %3 to i64
  %5 = trunc i32 33 to i8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = icmp ult i64 %4, %7
  br i1 %8, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %4, i64 %7)
  unreachable

bounds.ok:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %11 = bitcast i8* %10 to i8*
  %12 = getelementptr inbounds i8, i8* %11, i64 %4
  store i8 %5, i8* %12, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %13 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.9 to i8*), i8* %tag)
  %14 = load %struct.nish_array*, %struct.nish_array** %gone.addr, align 8
  call void @line(i8* %13, %struct.nish_array* %14)
  %15 = call %struct.nish_array* @madeFont(i1 false, i1 false)
  store %struct.nish_array* %15, %struct.nish_array** %short.addr, align 8
  %16 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %17 = call i32 @entryOf(%struct.nish_array* %16, i8* %tag)
  %18 = add nsw i32 %17, 12
  store i32 %18, i32* %size.addr, align 4
  %19 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %20 = load i32, i32* %size.addr, align 4
  call void @write16(%struct.nish_array* %19, i32 %20, i32 0)
  %21 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %22 = load i32, i32* %size.addr, align 4
  %23 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %22, i32 2)
  %24 = extractvalue { i32, i1 } %23, 0
  %25 = extractvalue { i32, i1 } %23, 1
  br i1 %25, label %ovf.fail, label %ovf.ok

ovf.ok:
  %26 = sub nsw i32 %least, 1
  call void @write16(%struct.nish_array* %21, i32 %24, i32 %26)
  %27 = call i8* @nish_str_concat(i8* %tag, i8* bitcast ({ i64, [5 x i8] }* @.str.10 to i8*))
  %28 = sub nsw i32 %least, 1
  %29 = call i8* @nish_str_from_i32(i32 %28)
  %30 = call i8* @nish_str_concat(i8* %27, i8* %29)
  %31 = call i8* @nish_str_concat(i8* %30, i8* bitcast ({ i64, [7 x i8] }* @.str.11 to i8*))
  %32 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  call void @line(i8* %31, %struct.nish_array* %32)
  %33 = call %struct.nish_array* @madeFont(i1 false, i1 false)
  store %struct.nish_array* %33, %struct.nish_array** %past.addr, align 8
  %34 = load %struct.nish_array*, %struct.nish_array** %past.addr, align 8
  %35 = call i32 @entryOf(%struct.nish_array* %34, i8* %tag)
  store i32 %35, i32* %entry.addr, align 4
  %36 = load %struct.nish_array*, %struct.nish_array** %past.addr, align 8
  %37 = load i32, i32* %entry.addr, align 4
  %38 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %37, i32 10)
  %39 = extractvalue { i32, i1 } %38, 0
  %40 = extractvalue { i32, i1 } %38, 1
  br i1 %40, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %41 = load %struct.nish_array*, %struct.nish_array** %past.addr, align 8
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %41, i64 0, i32 0
  %43 = load i64, i64* %42, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %44 = trunc i64 %43 to i32
  %45 = load %struct.nish_array*, %struct.nish_array** %past.addr, align 8
  %46 = load i32, i32* %entry.addr, align 4
  %47 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %46, i32 12)
  %48 = extractvalue { i32, i1 } %47, 0
  %49 = extractvalue { i32, i1 } %47, 1
  br i1 %49, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %50 = call i32 @read32(%struct.nish_array* %45, i32 %48)
  %51 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %44, i32 %50)
  %52 = extractvalue { i32, i1 } %51, 0
  %53 = extractvalue { i32, i1 } %51, 1
  br i1 %53, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %54 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %52, i32 1)
  %55 = extractvalue { i32, i1 } %54, 0
  %56 = extractvalue { i32, i1 } %54, 1
  br i1 %56, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  call void @write16(%struct.nish_array* %36, i32 %39, i32 %55)
  %57 = call i8* @nish_str_concat(i8* %tag, i8* bitcast ({ i64, [23 x i8] }* @.str.12 to i8*))
  %58 = load %struct.nish_array*, %struct.nish_array** %past.addr, align 8
  call void @line(i8* %57, %struct.nish_array* %58)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

ovf.fail:
  %ovf.op = phi i32 [ 0, %bounds.ok ], [ 0, %ovf.ok ], [ 0, %ovf.ok.1 ], [ 1, %ovf.ok.2 ], [ 0, %ovf.ok.3 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal void @glyph(i8* noundef nonnull noalias readonly align 8 %title, i32 noundef %which, i32 noundef %at, i32 noundef %v) #0 {
entry:
  %font.addr = alloca %struct.nish_array*, align 8
  %loca.addr = alloca i32, align 4
  %from.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_array* @madeFont(i1 false, i1 false)
  store %struct.nish_array* %0, %struct.nish_array** %font.addr, align 8
  %1 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  %2 = call i32 @tableAt(%struct.nish_array* %1, i8* bitcast ({ i64, [5 x i8] }* @.str.13 to i8*))
  %3 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %which, i32 2)
  %4 = extractvalue { i32, i1 } %3, 0
  %5 = extractvalue { i32, i1 } %3, 1
  br i1 %5, label %ovf.fail, label %ovf.ok

ovf.ok:
  %6 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %2, i32 %4)
  %7 = extractvalue { i32, i1 } %6, 0
  %8 = extractvalue { i32, i1 } %6, 1
  br i1 %8, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %7, i32* %loca.addr, align 4
  %9 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  %10 = load i32, i32* %loca.addr, align 4
  %11 = sext i32 %10 to i64
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = icmp ult i64 %11, %13
  br i1 %14, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %11, i64 %13)
  unreachable

bounds.ok:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %17 = bitcast i8* %16 to i8*
  %18 = getelementptr inbounds i8, i8* %17, i64 %11
  %19 = load i8, i8* %18, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %20 = zext i8 %19 to i32
  %21 = shl i32 %20, 8
  %22 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  %23 = load i32, i32* %loca.addr, align 4
  %24 = add nsw i32 %23, 1
  %25 = sext i32 %24 to i64
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  %27 = load i64, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %28 = icmp ult i64 %25, %27
  br i1 %28, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %25, i64 %27)
  unreachable

bounds.ok.1:
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  %30 = load i8*, i8** %29, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %31 = bitcast i8* %30 to i8*
  %32 = getelementptr inbounds i8, i8* %31, i64 %25
  %33 = load i8, i8* %32, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %34 = zext i8 %33 to i32
  %35 = or i32 %21, %34
  %36 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %35, i32 2)
  %37 = extractvalue { i32, i1 } %36, 0
  %38 = extractvalue { i32, i1 } %36, 1
  br i1 %38, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %37, i32* %from.addr, align 4
  %39 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  %40 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  %41 = call i32 @tableAt(%struct.nish_array* %40, i8* bitcast ({ i64, [5 x i8] }* @.str.14 to i8*))
  %42 = load i32, i32* %from.addr, align 4
  %43 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %41, i32 %42)
  %44 = extractvalue { i32, i1 } %43, 0
  %45 = extractvalue { i32, i1 } %43, 1
  br i1 %45, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %46 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %44, i32 %at)
  %47 = extractvalue { i32, i1 } %46, 0
  %48 = extractvalue { i32, i1 } %46, 1
  br i1 %48, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  call void @write16(%struct.nish_array* %39, i32 %47, i32 %v)
  %49 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  call void @outline(i8* %title, %struct.nish_array* %49, i32 %which)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

ovf.fail:
  %ovf.op = phi i32 [ 2, %entry ], [ 0, %ovf.ok ], [ 2, %bounds.ok.1 ], [ 0, %ovf.ok.2 ], [ 0, %ovf.ok.3 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal void @outline(i8* noundef nonnull noalias readonly align 8 nocapture %title, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %bytes, i32 noundef %which) #0 {
entry:
  %parsed.addr = alloca %struct.nish_result.$Font.str*, align 8
  %out.addr = alloca %struct.Outline*, align 8
  %read.addr = alloca %struct.nish_result.bool.str*, align 8
  %0 = call %struct.nish_result.$Font.str* @nish.parseFont(%struct.nish_array* %bytes)
  store %struct.nish_result.$Font.str* %0, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %1 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %2 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %1, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  %4 = xor i1 %3, true
  %5 = call i1 @llvm.expect.i1(i1 %4, i1 false)
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.0 to i8*))
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 2
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  ret void

if.end:
  %11 = call i8* @nish_alloc_struct(i64 48)
  %12 = bitcast i8* %11 to %struct.Outline*
  %13 = getelementptr inbounds %struct.Outline, %struct.Outline* %12, i32 0, i32 0
  store i32 0, i32* %13, align 4, !tbaa !17
  %14 = getelementptr inbounds %struct.Outline, %struct.Outline* %12, i32 0, i32 1
  store i32 0, i32* %14, align 4, !tbaa !18
  %15 = call i8* @nish_alloc_struct(i64 24)
  %16 = bitcast i8* %15 to %struct.nish_array*
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 0
  store i64 0, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 1
  store i64 0, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 2
  store i8* null, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %20 = getelementptr inbounds %struct.Outline, %struct.Outline* %12, i32 0, i32 2
  store %struct.nish_array* %16, %struct.nish_array** %20, align 8, !tbaa !20
  %21 = call i8* @nish_alloc_struct(i64 24)
  %22 = bitcast i8* %21 to %struct.nish_array*
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  store i64 0, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 1
  store i64 0, i64* %24, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  store i8* null, i8** %25, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %26 = getelementptr inbounds %struct.Outline, %struct.Outline* %12, i32 0, i32 3
  store %struct.nish_array* %22, %struct.nish_array** %26, align 8, !tbaa !21
  %27 = call i8* @nish_alloc_struct(i64 24)
  %28 = bitcast i8* %27 to %struct.nish_array*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  store i64 0, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  store i64 0, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  store i8* null, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %32 = getelementptr inbounds %struct.Outline, %struct.Outline* %12, i32 0, i32 4
  store %struct.nish_array* %28, %struct.nish_array** %32, align 8, !tbaa !22
  %33 = call i8* @nish_alloc_struct(i64 24)
  %34 = bitcast i8* %33 to %struct.nish_array*
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 0
  store i64 0, i64* %35, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 1
  store i64 0, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 2
  store i8* null, i8** %37, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %38 = getelementptr inbounds %struct.Outline, %struct.Outline* %12, i32 0, i32 5
  store %struct.nish_array* %34, %struct.nish_array** %38, align 8, !tbaa !23
  %39 = getelementptr inbounds %struct.Outline, %struct.Outline* %12, i32 0, i32 6
  store i32 0, i32* %39, align 4, !tbaa !24
  store %struct.Outline* %12, %struct.Outline** %out.addr, align 8
  %40 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %41 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %40, i32 0, i32 1
  %42 = load %struct.Font*, %struct.Font** %41, align 8
  %43 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %44 = call %struct.nish_result.bool.str* @nish.Font.outline(%struct.Font* %42, i32 %which, %struct.Outline* %43)
  store %struct.nish_result.bool.str* %44, %struct.nish_result.bool.str** %read.addr, align 8
  %45 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.0 to i8*))
  %46 = load %struct.nish_result.bool.str*, %struct.nish_result.bool.str** %read.addr, align 8
  %47 = getelementptr inbounds %struct.nish_result.bool.str, %struct.nish_result.bool.str* %46, i32 0, i32 0
  %48 = load i1, i1* %47, align 1
  %49 = xor i1 %48, true
  %50 = call i1 @llvm.expect.i1(i1 %49, i1 false)
  br i1 %50, label %cond.true, label %cond.false

cond.true:
  %51 = load %struct.nish_result.bool.str*, %struct.nish_result.bool.str** %read.addr, align 8
  %52 = getelementptr inbounds %struct.nish_result.bool.str, %struct.nish_result.bool.str* %51, i32 0, i32 2
  %53 = load i8*, i8** %52, align 8
  br label %cond.end

cond.false:
  %54 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %55 = getelementptr inbounds %struct.Outline, %struct.Outline* %54, i32 0, i32 0
  %56 = load i32, i32* %55, align 4, !tbaa !17
  %57 = call i8* @nish_str_from_i32(i32 %56)
  %58 = call i8* @nish_str_concat(i8* %57, i8* bitcast ({ i64, [10 x i8] }* @.str.15 to i8*))
  %59 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %60 = getelementptr inbounds %struct.Outline, %struct.Outline* %59, i32 0, i32 1
  %61 = load i32, i32* %60, align 4, !tbaa !18
  %62 = call i8* @nish_str_from_i32(i32 %61)
  %63 = call i8* @nish_str_concat(i8* %58, i8* %62)
  %64 = call i8* @nish_str_concat(i8* %63, i8* bitcast ({ i64, [10 x i8] }* @.str.16 to i8*))
  br label %cond.end

cond.end:
  %65 = phi i8* [ %53, %cond.true ], [ %64, %cond.false ]
  %66 = call i8* @nish_str_concat(i8* %45, i8* %65)
  call void @nish_print(i8* %66)
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @fontOf(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %glyphs) #0 {
entry:
  %glyf.addr = alloca %struct.Bytes*, align 8
  %loca.addr = alloca %struct.Bytes*, align 8
  %hmtx.addr = alloca %struct.Bytes*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i32], align 8
  %one.addr = alloca %struct.Bytes*, align 8
  %forof.idx = alloca i64, align 8
  %0 = call i8* @nish_alloc_struct(i64 8)
  %1 = bitcast i8* %0 to %struct.Bytes*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %7 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %1, i32 0, i32 0
  store %struct.nish_array* %3, %struct.nish_array** %7, align 8, !tbaa !26
  store %struct.Bytes* %1, %struct.Bytes** %glyf.addr, align 8
  %8 = call i8* @nish_alloc_struct(i64 8)
  %9 = bitcast i8* %8 to %struct.Bytes*
  %10 = call i8* @nish_alloc_struct(i64 24)
  %11 = bitcast i8* %10 to %struct.nish_array*
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 0
  store i64 0, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 1
  store i64 0, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 2
  store i8* null, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %15 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %9, i32 0, i32 0
  store %struct.nish_array* %11, %struct.nish_array** %15, align 8, !tbaa !26
  %16 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %9, i32 0)
  store %struct.Bytes* %16, %struct.Bytes** %loca.addr, align 8
  %17 = call i8* @nish_alloc_struct(i64 8)
  %18 = bitcast i8* %17 to %struct.Bytes*
  %19 = call i8* @nish_alloc_struct(i64 24)
  %20 = bitcast i8* %19 to %struct.nish_array*
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 0
  store i64 0, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 1
  store i64 0, i64* %22, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 2
  store i8* null, i8** %23, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %24 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %18, i32 0, i32 0
  store %struct.nish_array* %20, %struct.nish_array** %24, align 8, !tbaa !26
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %27 = bitcast [2 x i32]* %arr.data to i8*
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %27, i8** %28, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %29 = bitcast i8* %27 to i32*
  %30 = getelementptr inbounds i32, i32* %29, i64 0
  store i32 0, i32* %30, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %31 = getelementptr inbounds i32, i32* %29, i64 1
  store i32 0, i32* %31, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %32 = call %struct.Bytes* @Bytes.u16s(%struct.Bytes* %18, %struct.nish_array* %arr.hdr)
  store %struct.Bytes* %32, %struct.Bytes** %hmtx.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %33 = load i64, i64* %forof.idx, align 8
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %glyphs, i64 0, i32 0
  %35 = load i64, i64* %34, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %36 = icmp ult i64 %33, %35
  br i1 %36, label %forof.body, label %forof.end

forof.body:
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %glyphs, i64 0, i32 2
  %38 = load i8*, i8** %37, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %39 = bitcast i8* %38 to %struct.Bytes**
  %40 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %39, i64 %33
  %41 = load %struct.Bytes*, %struct.Bytes** %40, align 8, !alias.scope !4, !noalias !3, !tbaa !30
  store %struct.Bytes* %41, %struct.Bytes** %one.addr, align 8
  %42 = load %struct.Bytes*, %struct.Bytes** %glyf.addr, align 8
  %43 = load %struct.Bytes*, %struct.Bytes** %one.addr, align 8
  %44 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %43, i32 0, i32 0
  %45 = load %struct.nish_array*, %struct.nish_array** %44, align 8, !tbaa !26
  %46 = call %struct.Bytes* @Bytes.add(%struct.Bytes* %42, %struct.nish_array* %45)
  %47 = load %struct.Bytes*, %struct.Bytes** %loca.addr, align 8
  %48 = load %struct.Bytes*, %struct.Bytes** %glyf.addr, align 8
  %49 = call i32 @Bytes.size(%struct.Bytes* %48)
  %50 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %47, i32 %49)
  %51 = load %struct.Bytes*, %struct.Bytes** %hmtx.addr, align 8
  %52 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %51, i32 0)
  br label %forof.inc

forof.inc:
  %53 = load i64, i64* %forof.idx, align 8
  %54 = add i64 %53, 1
  store i64 %54, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %55 = call i8* @nish_alloc_struct(i64 8)
  %56 = bitcast i8* %55 to %struct.Tables*
  %57 = call i8* @nish_alloc_struct(i64 24)
  %58 = bitcast i8* %57 to %struct.nish_array*
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 0
  store i64 0, i64* %59, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 1
  store i64 0, i64* %60, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 2
  store i8* null, i8** %61, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %62 = getelementptr inbounds %struct.Tables, %struct.Tables* %56, i32 0, i32 0
  store %struct.nish_array* %58, %struct.nish_array** %62, align 8, !tbaa !32
  %63 = call %struct.Bytes* @madeHead(i1 true)
  %64 = call %struct.Tables* @Tables.add(%struct.Tables* %56, i8* bitcast ({ i64, [5 x i8] }* @.str.17 to i8*), %struct.Bytes* %63)
  %65 = call %struct.Bytes* @madeHhea(i32 1)
  %66 = call %struct.Tables* @Tables.add(%struct.Tables* %64, i8* bitcast ({ i64, [5 x i8] }* @.str.18 to i8*), %struct.Bytes* %65)
  %67 = call i8* @nish_alloc_struct(i64 8)
  %68 = bitcast i8* %67 to %struct.Bytes*
  %69 = call i8* @nish_alloc_struct(i64 24)
  %70 = bitcast i8* %69 to %struct.nish_array*
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %70, i64 0, i32 0
  store i64 0, i64* %71, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %70, i64 0, i32 1
  store i64 0, i64* %72, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %70, i64 0, i32 2
  store i8* null, i8** %73, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %74 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %68, i32 0, i32 0
  store %struct.nish_array* %70, %struct.nish_array** %74, align 8, !tbaa !26
  %75 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %68, i32 65536)
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %glyphs, i64 0, i32 0
  %77 = load i64, i64* %76, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %78 = trunc i64 %77 to i32
  %79 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %75, i32 %78)
  %80 = call %struct.Tables* @Tables.add(%struct.Tables* %66, i8* bitcast ({ i64, [5 x i8] }* @.str.19 to i8*), %struct.Bytes* %79)
  %81 = load %struct.Bytes*, %struct.Bytes** %hmtx.addr, align 8
  %82 = call %struct.Tables* @Tables.add(%struct.Tables* %80, i8* bitcast ({ i64, [5 x i8] }* @.str.20 to i8*), %struct.Bytes* %81)
  %83 = call %struct.Bytes* @madeMap(i1 false)
  %84 = call %struct.Tables* @Tables.add(%struct.Tables* %82, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), %struct.Bytes* %83)
  %85 = load %struct.Bytes*, %struct.Bytes** %loca.addr, align 8
  %86 = call %struct.Tables* @Tables.add(%struct.Tables* %84, i8* bitcast ({ i64, [5 x i8] }* @.str.13 to i8*), %struct.Bytes* %85)
  %87 = load %struct.Bytes*, %struct.Bytes** %glyf.addr, align 8
  %88 = call %struct.Tables* @Tables.add(%struct.Tables* %86, i8* bitcast ({ i64, [5 x i8] }* @.str.14 to i8*), %struct.Bytes* %87)
  %89 = call %struct.nish_array* @Tables.file(%struct.Tables* %88)
  ret %struct.nish_array* %89
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @many(i32 noundef %which, i32 noundef %count) #0 {
entry:
  %b.addr = alloca %struct.Bytes*, align 8
  %i.addr = alloca i32, align 4
  %0 = call %struct.Bytes* @compositeGlyph()
  store %struct.Bytes* %0, %struct.Bytes** %b.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %1 = load i32, i32* %i.addr, align 4
  %2 = icmp slt i32 %1, %count
  br i1 %2, label %for.body, label %for.end

for.body:
  %3 = load %struct.Bytes*, %struct.Bytes** %b.addr, align 8
  %4 = load i32, i32* %i.addr, align 4
  %5 = add nsw i32 %4, 1
  %6 = icmp slt i32 %5, %count
  br i1 %6, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %7 = phi i32 [ 34, %cond.true ], [ 2, %cond.false ]
  %8 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %3, i32 %7)
  %9 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %8, i32 %which)
  %10 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %9, i32 0)
  br label %for.inc

for.inc:
  %11 = load i32, i32* %i.addr, align 4
  %12 = add nsw i32 %11, 1
  store i32 %12, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %13 = load %struct.Bytes*, %struct.Bytes** %b.addr, align 8
  ret %struct.Bytes* %13
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @square() #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i32], align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [12 x i32], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %2 = bitcast [1 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 3, i32* %5, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 12, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 12, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %8 = bitcast [12 x i32]* %arr.data.1 to i8*
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %8, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %10 = bitcast i8* %8 to i32*
  %11 = getelementptr inbounds i32, i32* %10, i64 0
  store i32 0, i32* %11, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %12 = getelementptr inbounds i32, i32* %10, i64 1
  store i32 0, i32* %12, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %13 = getelementptr inbounds i32, i32* %10, i64 2
  store i32 1, i32* %13, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %14 = getelementptr inbounds i32, i32* %10, i64 3
  store i32 0, i32* %14, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %15 = getelementptr inbounds i32, i32* %10, i64 4
  store i32 9, i32* %15, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %16 = getelementptr inbounds i32, i32* %10, i64 5
  store i32 1, i32* %16, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %17 = getelementptr inbounds i32, i32* %10, i64 6
  store i32 9, i32* %17, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %18 = getelementptr inbounds i32, i32* %10, i64 7
  store i32 9, i32* %18, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %19 = getelementptr inbounds i32, i32* %10, i64 8
  store i32 1, i32* %19, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %20 = getelementptr inbounds i32, i32* %10, i64 9
  store i32 9, i32* %20, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %21 = getelementptr inbounds i32, i32* %10, i64 10
  store i32 0, i32* %21, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %22 = getelementptr inbounds i32, i32* %10, i64 11
  store i32 1, i32* %22, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %23 = call %struct.Bytes* @simpleGlyph(%struct.nish_array* %arr.hdr, %struct.nish_array* %arr.hdr.1)
  ret %struct.Bytes* %23
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Bytes* @points(i32 noundef %count) #0 {
entry:
  %b.addr = alloca %struct.Bytes*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [4 x i32], align 8
  %left.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 8)
  %1 = bitcast i8* %0 to %struct.Bytes*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %7 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %1, i32 0, i32 0
  store %struct.nish_array* %3, %struct.nish_array** %7, align 8, !tbaa !26
  %8 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %1, i32 1)
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 4, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 4, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %11 = bitcast [4 x i32]* %arr.data to i8*
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %11, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %13 = bitcast i8* %11 to i32*
  %14 = getelementptr inbounds i32, i32* %13, i64 0
  store i32 0, i32* %14, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %15 = getelementptr inbounds i32, i32* %13, i64 1
  store i32 0, i32* %15, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %16 = getelementptr inbounds i32, i32* %13, i64 2
  store i32 0, i32* %16, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %17 = getelementptr inbounds i32, i32* %13, i64 3
  store i32 0, i32* %17, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %18 = call %struct.Bytes* @Bytes.u16s(%struct.Bytes* %8, %struct.nish_array* %arr.hdr)
  %19 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %count, i32 1)
  %20 = extractvalue { i32, i1 } %19, 0
  %21 = extractvalue { i32, i1 } %19, 1
  br i1 %21, label %ovf.fail, label %ovf.ok

ovf.ok:
  %22 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %18, i32 %20)
  %23 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %22, i32 0)
  store %struct.Bytes* %23, %struct.Bytes** %b.addr, align 8
  store i32 %count, i32* %left.addr, align 4
  br label %for.cond

for.cond:
  %24 = load i32, i32* %left.addr, align 4
  %25 = icmp sgt i32 %24, 0
  br i1 %25, label %for.body, label %for.end

for.body:
  %26 = load %struct.Bytes*, %struct.Bytes** %b.addr, align 8
  %27 = call %struct.Bytes* @Bytes.u8(%struct.Bytes* %26, i32 57)
  %28 = load i32, i32* %left.addr, align 4
  %29 = icmp sgt i32 %28, 256
  br i1 %29, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %30 = load i32, i32* %left.addr, align 4
  %31 = sub nsw i32 %30, 1
  br label %cond.end

cond.end:
  %32 = phi i32 [ 255, %cond.true ], [ %31, %cond.false ]
  %33 = call %struct.Bytes* @Bytes.u8(%struct.Bytes* %27, i32 %32)
  br label %for.inc

for.inc:
  %34 = load i32, i32* %left.addr, align 4
  %35 = sub nsw i32 %34, 256
  store i32 %35, i32* %left.addr, align 4
  br label %for.cond

for.end:
  %36 = load %struct.Bytes*, %struct.Bytes** %b.addr, align 8
  ret %struct.Bytes* %36

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define internal void @files() #0 {
entry:
  %magic.addr = alloca i32, align 4
  %long.addr = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_array* @madeFont(i1 false, i1 false)
  call void @line(i8* bitcast ({ i64, [9 x i8] }* @.str.21 to i8*), %struct.nish_array* %0)
  %1 = call i8* @nish_alloc_struct(i64 24)
  %2 = bitcast i8* %1 to %struct.nish_array*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 1
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 2
  store i8* null, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  call void @line(i8* bitcast ({ i64, [8 x i8] }* @.str.22 to i8*), %struct.nish_array* %2)
  %6 = trunc i32 65 to i8
  %7 = call i8* @nish_alloc_struct(i64 24)
  %8 = bitcast i8* %7 to %struct.nish_array*
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 0
  store i64 1, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 1
  store i64 1, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %11 = call i8* @nish_alloc_struct(i64 1)
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 2
  store i8* %11, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %13 = bitcast i8* %11 to i8*
  %14 = getelementptr inbounds i8, i8* %13, i64 0
  store i8 %6, i8* %14, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  call void @line(i8* bitcast ({ i64, [9 x i8] }* @.str.23 to i8*), %struct.nish_array* %8)
  store i32 1, i32* %magic.addr, align 4
  %15 = load i32, i32* %magic.addr, align 4
  call void @$ref.0.fr3.str.i32.i32.void.0(i32 %15, i8* bitcast ({ i64, [5 x i8] }* @.str.24 to i8*), i32 20308, i32 21583)
  %16 = load i32, i32* %magic.addr, align 4
  call void @$ref.0.fr3.str.i32.i32.void.0(i32 %16, i8* bitcast ({ i64, [5 x i8] }* @.str.25 to i8*), i32 29812, i32 25446)
  %17 = load i32, i32* %magic.addr, align 4
  call void @$ref.0.fr3.str.i32.i32.void.0(i32 %17, i8* bitcast ({ i64, [5 x i8] }* @.str.26 to i8*), i32 29810, i32 30053)
  %18 = load i32, i32* %magic.addr, align 4
  call void @$ref.0.fr3.str.i32.i32.void.0(i32 %18, i8* bitcast ({ i64, [10 x i8] }* @.str.27 to i8*), i32 2, i32 0)
  %19 = sext i32 67108864 to i64
  %20 = call i8* @nish_alloc_struct(i64 24)
  %21 = bitcast i8* %20 to %struct.nish_array*
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  store i64 %19, i64* %22, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 1
  store i64 %19, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %24 = call i8* @nish_alloc_struct(i64 %19)
  call void @llvm.memset.p0i8.i64(i8* align 8 %24, i8 0, i64 %19, i1 false), !alias.scope !4, !noalias !3
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  store i8* %24, i8** %25, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  call void @line(i8* bitcast ({ i64, [15 x i8] }* @.str.28 to i8*), %struct.nish_array* %21)
  %26 = add nsw i32 67108864, 1
  %27 = sext i32 %26 to i64
  %28 = call i8* @nish_alloc_struct(i64 24)
  %29 = bitcast i8* %28 to %struct.nish_array*
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 0
  store i64 %27, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 1
  store i64 %27, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %32 = call i8* @nish_alloc_struct(i64 %27)
  call void @llvm.memset.p0i8.i64(i8* align 8 %32, i8 0, i64 %27, i1 false), !alias.scope !4, !noalias !3
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 2
  store i8* %32, i8** %33, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  call void @line(i8* bitcast ({ i64, [12 x i8] }* @.str.29 to i8*), %struct.nish_array* %29)
  call void @without(i8* bitcast ({ i64, [5 x i8] }* @.str.17 to i8*), i32 54)
  call void @without(i8* bitcast ({ i64, [5 x i8] }* @.str.18 to i8*), i32 36)
  call void @without(i8* bitcast ({ i64, [5 x i8] }* @.str.19 to i8*), i32 6)
  call void @without(i8* bitcast ({ i64, [5 x i8] }* @.str.20 to i8*), i32 16)
  call void @without(i8* bitcast ({ i64, [5 x i8] }* @.str.13 to i8*), i32 26)
  call void @without(i8* bitcast ({ i64, [5 x i8] }* @.str.14 to i8*), i32 1)
  %34 = call %struct.nish_array* @madeFont(i1 false, i1 true)
  store %struct.nish_array* %34, %struct.nish_array** %long.addr, align 8
  %35 = load %struct.nish_array*, %struct.nish_array** %long.addr, align 8
  call void @line(i8* bitcast ({ i64, [13 x i8] }* @.str.30 to i8*), %struct.nish_array* %35)
  %36 = load %struct.nish_array*, %struct.nish_array** %long.addr, align 8
  %37 = load %struct.nish_array*, %struct.nish_array** %long.addr, align 8
  %38 = call i32 @entryOf(%struct.nish_array* %37, i8* bitcast ({ i64, [5 x i8] }* @.str.13 to i8*))
  %39 = add nsw i32 %38, 14
  call void @write16(%struct.nish_array* %36, i32 %39, i32 51)
  %40 = load %struct.nish_array*, %struct.nish_array** %long.addr, align 8
  call void @line(i8* bitcast ({ i64, [25 x i8] }* @.str.31 to i8*), %struct.nish_array* %40)
  call void @without(i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i32 4)
  call void @without(i8* bitcast ({ i64, [5 x i8] }* @.str.32 to i8*), i32 4)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @tables() #0 {
entry:
  call void @spoil(i8* bitcast ({ i64, [3 x i8] }* @.str.33 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.17 to i8*), i32 18, i32 15)
  call void @spoil(i8* bitcast ({ i64, [3 x i8] }* @.str.33 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.17 to i8*), i32 18, i32 16)
  call void @spoil(i8* bitcast ({ i64, [3 x i8] }* @.str.33 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.17 to i8*), i32 18, i32 16384)
  call void @spoil(i8* bitcast ({ i64, [3 x i8] }* @.str.33 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.17 to i8*), i32 18, i32 16385)
  call void @spoil(i8* bitcast ({ i64, [8 x i8] }* @.str.34 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.17 to i8*), i32 50, i32 2)
  call void @spoil(i8* bitcast ({ i64, [10 x i8] }* @.str.35 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.19 to i8*), i32 4, i32 0)
  call void @spoil(i8* bitcast ({ i64, [10 x i8] }* @.str.36 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.18 to i8*), i32 34, i32 0)
  call void @spoil(i8* bitcast ({ i64, [24 x i8] }* @.str.37 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.18 to i8*), i32 34, i32 13)
  call void @spoil(i8* bitcast ({ i64, [9 x i8] }* @.str.38 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i32 4, i32 1)
  call void @spoil(i8* bitcast ({ i64, [8 x i8] }* @.str.39 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i32 6, i32 0)
  call void @spoil(i8* bitcast ({ i64, [8 x i8] }* @.str.40 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i32 4, i32 0)
  call void @spoil(i8* bitcast ({ i64, [7 x i8] }* @.str.41 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i32 12, i32 6)
  call void @spoil(i8* bitcast ({ i64, [12 x i8] }* @.str.42 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i32 18, i32 0)
  call void @spoil(i8* bitcast ({ i64, [13 x i8] }* @.str.43 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i32 18, i32 7)
  call void @spoil(i8* bitcast ({ i64, [22 x i8] }* @.str.44 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i32 18, i32 14)
  call void @spoilWide(i8* bitcast ({ i64, [24 x i8] }* @.str.45 to i8*), i32 20, i32 1)
  call void @spoilWide(i8* bitcast ({ i64, [20 x i8] }* @.str.46 to i8*), i32 90, i32 3)
  call void @spoilWide(i8* bitcast ({ i64, [23 x i8] }* @.str.47 to i8*), i32 88, i32 32768)
  ret void
}

define internal void @kerns() #0 {
entry:
  %tables.addr = alloca %struct.Bytes*, align 8
  %i.addr = alloca i32, align 4
  %full.addr = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @spoil(i8* bitcast ({ i64, [8 x i8] }* @.str.48 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.32 to i8*), i32 0, i32 1)
  call void @spoil(i8* bitcast ({ i64, [23 x i8] }* @.str.49 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.32 to i8*), i32 2, i32 4)
  call void @spoil(i8* bitcast ({ i64, [5 x i8] }* @.str.50 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.32 to i8*), i32 6, i32 5)
  call void @spoil(i8* bitcast ({ i64, [19 x i8] }* @.str.51 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.32 to i8*), i32 30, i32 6)
  call void @spoil(i8* bitcast ({ i64, [9 x i8] }* @.str.52 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.32 to i8*), i32 28, i32 513)
  call void @spoil(i8* bitcast ({ i64, [16 x i8] }* @.str.53 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.32 to i8*), i32 28, i32 5)
  %0 = call i8* @nish_alloc_struct(i64 8)
  %1 = bitcast i8* %0 to %struct.Bytes*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %7 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %1, i32 0, i32 0
  store %struct.nish_array* %3, %struct.nish_array** %7, align 8, !tbaa !26
  %8 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %1, i32 0)
  %9 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %8, i32 300)
  store %struct.Bytes* %9, %struct.Bytes** %tables.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %10 = load i32, i32* %i.addr, align 4
  %11 = icmp slt i32 %10, 300
  br i1 %11, label %for.body, label %for.end

for.body:
  %12 = load %struct.Bytes*, %struct.Bytes** %tables.addr, align 8
  %13 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %12, i32 0)
  %14 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %13, i32 6)
  %15 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %14, i32 0)
  br label %for.inc

for.inc:
  %16 = load i32, i32* %i.addr, align 4
  %17 = add nsw i32 %16, 1
  store i32 %17, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %18 = call i8* @nish_alloc_struct(i64 8)
  %19 = bitcast i8* %18 to %struct.Tables*
  %20 = call i8* @nish_alloc_struct(i64 24)
  %21 = bitcast i8* %20 to %struct.nish_array*
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  store i64 0, i64* %22, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 1
  store i64 0, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  store i8* null, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %25 = getelementptr inbounds %struct.Tables, %struct.Tables* %19, i32 0, i32 0
  store %struct.nish_array* %21, %struct.nish_array** %25, align 8, !tbaa !32
  %26 = call %struct.Bytes* @madeHead(i1 false)
  %27 = call %struct.Tables* @Tables.add(%struct.Tables* %19, i8* bitcast ({ i64, [5 x i8] }* @.str.17 to i8*), %struct.Bytes* %26)
  %28 = call %struct.Bytes* @madeHhea(i32 1)
  %29 = call %struct.Tables* @Tables.add(%struct.Tables* %27, i8* bitcast ({ i64, [5 x i8] }* @.str.18 to i8*), %struct.Bytes* %28)
  %30 = call i8* @nish_alloc_struct(i64 8)
  %31 = bitcast i8* %30 to %struct.Bytes*
  %32 = call i8* @nish_alloc_struct(i64 24)
  %33 = bitcast i8* %32 to %struct.nish_array*
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 0
  store i64 0, i64* %34, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 1
  store i64 0, i64* %35, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 2
  store i8* null, i8** %36, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %37 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %31, i32 0, i32 0
  store %struct.nish_array* %33, %struct.nish_array** %37, align 8, !tbaa !26
  %38 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %31, i32 65536)
  %39 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %38, i32 1)
  %40 = call %struct.Tables* @Tables.add(%struct.Tables* %29, i8* bitcast ({ i64, [5 x i8] }* @.str.19 to i8*), %struct.Bytes* %39)
  %41 = call i8* @nish_alloc_struct(i64 8)
  %42 = bitcast i8* %41 to %struct.Bytes*
  %43 = call i8* @nish_alloc_struct(i64 24)
  %44 = bitcast i8* %43 to %struct.nish_array*
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 0
  store i64 0, i64* %45, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 1
  store i64 0, i64* %46, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 2
  store i8* null, i8** %47, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %48 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %42, i32 0, i32 0
  store %struct.nish_array* %44, %struct.nish_array** %48, align 8, !tbaa !26
  %49 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %42, i32 0)
  %50 = call %struct.Tables* @Tables.add(%struct.Tables* %40, i8* bitcast ({ i64, [5 x i8] }* @.str.20 to i8*), %struct.Bytes* %49)
  %51 = call %struct.Bytes* @madeMap(i1 false)
  %52 = call %struct.Tables* @Tables.add(%struct.Tables* %50, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), %struct.Bytes* %51)
  %53 = call i8* @nish_alloc_struct(i64 8)
  %54 = bitcast i8* %53 to %struct.Bytes*
  %55 = call i8* @nish_alloc_struct(i64 24)
  %56 = bitcast i8* %55 to %struct.nish_array*
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 0
  store i64 0, i64* %57, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 1
  store i64 0, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 2
  store i8* null, i8** %59, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %60 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %54, i32 0, i32 0
  store %struct.nish_array* %56, %struct.nish_array** %60, align 8, !tbaa !26
  %61 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %54, i32 0)
  %62 = call %struct.Tables* @Tables.add(%struct.Tables* %52, i8* bitcast ({ i64, [5 x i8] }* @.str.13 to i8*), %struct.Bytes* %61)
  %63 = call i8* @nish_alloc_struct(i64 8)
  %64 = bitcast i8* %63 to %struct.Bytes*
  %65 = call i8* @nish_alloc_struct(i64 24)
  %66 = bitcast i8* %65 to %struct.nish_array*
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 0
  store i64 0, i64* %67, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 1
  store i64 0, i64* %68, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 2
  store i8* null, i8** %69, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %70 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %64, i32 0, i32 0
  store %struct.nish_array* %66, %struct.nish_array** %70, align 8, !tbaa !26
  %71 = call %struct.Tables* @Tables.add(%struct.Tables* %62, i8* bitcast ({ i64, [5 x i8] }* @.str.14 to i8*), %struct.Bytes* %64)
  %72 = load %struct.Bytes*, %struct.Bytes** %tables.addr, align 8
  %73 = call %struct.Tables* @Tables.add(%struct.Tables* %71, i8* bitcast ({ i64, [5 x i8] }* @.str.32 to i8*), %struct.Bytes* %72)
  %74 = call %struct.nish_array* @Tables.file(%struct.Tables* %73)
  store %struct.nish_array* %74, %struct.nish_array** %full.addr, align 8
  %75 = load %struct.nish_array*, %struct.nish_array** %full.addr, align 8
  call void @line(i8* bitcast ({ i64, [14 x i8] }* @.str.54 to i8*), %struct.nish_array* %75)
  %76 = load %struct.nish_array*, %struct.nish_array** %full.addr, align 8
  %77 = load %struct.nish_array*, %struct.nish_array** %full.addr, align 8
  %78 = call i32 @tableAt(%struct.nish_array* %77, i8* bitcast ({ i64, [5 x i8] }* @.str.32 to i8*))
  %79 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %78, i32 2)
  %80 = extractvalue { i32, i1 } %79, 0
  %81 = extractvalue { i32, i1 } %79, 1
  br i1 %81, label %ovf.fail, label %ovf.ok

ovf.ok:
  call void @write16(%struct.nish_array* %76, i32 %80, i32 256)
  %82 = load %struct.nish_array*, %struct.nish_array** %full.addr, align 8
  call void @line(i8* bitcast ({ i64, [14 x i8] }* @.str.55 to i8*), %struct.nish_array* %82)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @lookups() #0 {
entry:
  call void @spoilGpos(i8* bitcast ({ i64, [10 x i8] }* @.str.56 to i8*), i32 2, i32 0)
  call void @spoilGpos(i8* bitcast ({ i64, [8 x i8] }* @.str.48 to i8*), i32 0, i32 2)
  call void @spoilGpos(i8* bitcast ({ i64, [11 x i8] }* @.str.57 to i8*), i32 10, i32 0)
  call void @spoilGpos(i8* bitcast ({ i64, [21 x i8] }* @.str.58 to i8*), i32 4, i32 60000)
  call void @spoilGpos(i8* bitcast ({ i64, [20 x i8] }* @.str.59 to i8*), i32 18, i32 0)
  call void @spoilGpos(i8* bitcast ({ i64, [16 x i8] }* @.str.60 to i8*), i32 32, i32 0)
  call void @spoilGpos(i8* bitcast ({ i64, [22 x i8] }* @.str.61 to i8*), i32 18, i32 60000)
  call void @spoilGpos(i8* bitcast ({ i64, [21 x i8] }* @.str.62 to i8*), i32 36, i32 60000)
  call void @spoilGpos(i8* bitcast ({ i64, [12 x i8] }* @.str.63 to i8*), i32 40, i32 2)
  call void @spoilGpos(i8* bitcast ({ i64, [21 x i8] }* @.str.64 to i8*), i32 8, i32 60000)
  call void @spoilGpos(i8* bitcast ({ i64, [27 x i8] }* @.str.65 to i8*), i32 42, i32 60000)
  call void @spoilGpos(i8* bitcast ({ i64, [23 x i8] }* @.str.66 to i8*), i32 48, i32 4)
  call void @spoilGpos(i8* bitcast ({ i64, [23 x i8] }* @.str.49 to i8*), i32 52, i32 2)
  call void @spoilGpos(i8* bitcast ({ i64, [26 x i8] }* @.str.67 to i8*), i32 58, i32 4)
  call void @spoilGpos(i8* bitcast ({ i64, [28 x i8] }* @.str.68 to i8*), i32 54, i32 60000)
  call void @spoilGpos(i8* bitcast ({ i64, [23 x i8] }* @.str.69 to i8*), i32 62, i32 60000)
  call void @spoilGpos(i8* bitcast ({ i64, [18 x i8] }* @.str.70 to i8*), i32 64, i32 3)
  call void @spoilGpos(i8* bitcast ({ i64, [18 x i8] }* @.str.71 to i8*), i32 72, i32 60000)
  call void @spoilGpos(i8* bitcast ({ i64, [22 x i8] }* @.str.72 to i8*), i32 66, i32 60000)
  call void @spoilGpos(i8* bitcast ({ i64, [17 x i8] }* @.str.73 to i8*), i32 74, i32 60000)
  call void @spoilGpos(i8* bitcast ({ i64, [22 x i8] }* @.str.74 to i8*), i32 76, i32 60000)
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @gposOf(i32 noundef %subtables, i32 noundef %names) #0 {
entry:
  %kind.addr = alloca i32, align 4
  %b.addr = alloca %struct.Bytes*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [5 x i32], align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [8 x i32], align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [2 x i32], align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [3 x i32], align 8
  %i.addr = alloca i32, align 4
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [9 x i32], align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [3 x i32], align 8
  %i.addr.1 = alloca i32, align 4
  %0 = icmp sgt i32 %subtables, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %1 = phi i32 [ 2, %cond.true ], [ 4, %cond.false ]
  store i32 %1, i32* %kind.addr, align 4
  %2 = call i8* @nish_alloc_struct(i64 8)
  %3 = bitcast i8* %2 to %struct.Bytes*
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_array*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 0, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  store i64 0, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  store i8* null, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %9 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %3, i32 0, i32 0
  store %struct.nish_array* %5, %struct.nish_array** %9, align 8, !tbaa !26
  %10 = mul nsw i32 %subtables, 2
  %11 = add nsw i32 %10, 60
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 5, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 5, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %14 = bitcast [5 x i32]* %arr.data to i8*
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %14, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = bitcast i8* %14 to i32*
  %17 = getelementptr inbounds i32, i32* %16, i64 0
  store i32 1, i32* %17, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %18 = getelementptr inbounds i32, i32* %16, i64 1
  store i32 0, i32* %18, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %19 = getelementptr inbounds i32, i32* %16, i64 2
  store i32 10, i32* %19, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %20 = getelementptr inbounds i32, i32* %16, i64 3
  store i32 %11, i32* %20, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %21 = getelementptr inbounds i32, i32* %16, i64 4
  store i32 32, i32* %21, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %22 = call %struct.Bytes* @Bytes.u16s(%struct.Bytes* %3, %struct.nish_array* %arr.hdr)
  %23 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %22, i32 1)
  %24 = call %struct.Bytes* @Bytes.tag(%struct.Bytes* %23, i8* bitcast ({ i64, [5 x i8] }* @.str.75 to i8*))
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 8, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 8, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %27 = bitcast [8 x i32]* %arr.data.1 to i8*
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %27, i8** %28, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %29 = bitcast i8* %27 to i32*
  %30 = getelementptr inbounds i32, i32* %29, i64 0
  store i32 8, i32* %30, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %31 = getelementptr inbounds i32, i32* %29, i64 1
  store i32 4, i32* %31, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %32 = getelementptr inbounds i32, i32* %29, i64 2
  store i32 0, i32* %32, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %33 = getelementptr inbounds i32, i32* %29, i64 3
  store i32 0, i32* %33, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %34 = getelementptr inbounds i32, i32* %29, i64 4
  store i32 65535, i32* %34, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %35 = getelementptr inbounds i32, i32* %29, i64 5
  store i32 2, i32* %35, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %36 = getelementptr inbounds i32, i32* %29, i64 6
  store i32 0, i32* %36, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %37 = getelementptr inbounds i32, i32* %29, i64 7
  store i32 0, i32* %37, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %38 = call %struct.Bytes* @Bytes.u16s(%struct.Bytes* %24, %struct.nish_array* %arr.hdr.1)
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 2, i64* %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 2, i64* %40, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %41 = bitcast [2 x i32]* %arr.data.2 to i8*
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %41, i8** %42, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %43 = bitcast i8* %41 to i32*
  %44 = getelementptr inbounds i32, i32* %43, i64 0
  store i32 1, i32* %44, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %45 = getelementptr inbounds i32, i32* %43, i64 1
  store i32 4, i32* %45, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %46 = call %struct.Bytes* @Bytes.u16s(%struct.Bytes* %38, %struct.nish_array* %arr.hdr.2)
  %47 = load i32, i32* %kind.addr, align 4
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 3, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 3, i64* %49, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %50 = bitcast [3 x i32]* %arr.data.3 to i8*
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %50, i8** %51, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %52 = bitcast i8* %50 to i32*
  %53 = getelementptr inbounds i32, i32* %52, i64 0
  store i32 %47, i32* %53, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %54 = getelementptr inbounds i32, i32* %52, i64 1
  store i32 0, i32* %54, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %55 = getelementptr inbounds i32, i32* %52, i64 2
  store i32 %subtables, i32* %55, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %56 = call %struct.Bytes* @Bytes.u16s(%struct.Bytes* %46, %struct.nish_array* %arr.hdr.3)
  store %struct.Bytes* %56, %struct.Bytes** %b.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %57 = load i32, i32* %i.addr, align 4
  %58 = icmp slt i32 %57, %subtables
  br i1 %58, label %for.body, label %for.end

for.body:
  %59 = load %struct.Bytes*, %struct.Bytes** %b.addr, align 8
  %60 = mul nsw i32 %subtables, 2
  %61 = add nsw i32 %60, 6
  %62 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %59, i32 %61)
  br label %for.inc

for.inc:
  %63 = load i32, i32* %i.addr, align 4
  %64 = add nsw i32 %63, 1
  store i32 %64, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %65 = load %struct.Bytes*, %struct.Bytes** %b.addr, align 8
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 9, i64* %66, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 9, i64* %67, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %68 = bitcast [9 x i32]* %arr.data.4 to i8*
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %68, i8** %69, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %70 = bitcast i8* %68 to i32*
  %71 = getelementptr inbounds i32, i32* %70, i64 0
  store i32 2, i32* %71, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %72 = getelementptr inbounds i32, i32* %70, i64 1
  store i32 0, i32* %72, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %73 = getelementptr inbounds i32, i32* %70, i64 2
  store i32 0, i32* %73, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %74 = getelementptr inbounds i32, i32* %70, i64 3
  store i32 0, i32* %74, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %75 = getelementptr inbounds i32, i32* %70, i64 4
  store i32 0, i32* %75, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %76 = getelementptr inbounds i32, i32* %70, i64 5
  store i32 0, i32* %76, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %77 = getelementptr inbounds i32, i32* %70, i64 6
  store i32 0, i32* %77, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %78 = getelementptr inbounds i32, i32* %70, i64 7
  store i32 0, i32* %78, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %79 = getelementptr inbounds i32, i32* %70, i64 8
  store i32 0, i32* %79, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %80 = call %struct.Bytes* @Bytes.u16s(%struct.Bytes* %65, %struct.nish_array* %arr.hdr.4)
  %81 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %80, i32 1)
  %82 = call %struct.Bytes* @Bytes.tag(%struct.Bytes* %81, i8* bitcast ({ i64, [5 x i8] }* @.str.32 to i8*))
  %83 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 3, i64* %83, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 3, i64* %84, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %85 = bitcast [3 x i32]* %arr.data.5 to i8*
  %86 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %85, i8** %86, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %87 = bitcast i8* %85 to i32*
  %88 = getelementptr inbounds i32, i32* %87, i64 0
  store i32 8, i32* %88, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %89 = getelementptr inbounds i32, i32* %87, i64 1
  store i32 0, i32* %89, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %90 = getelementptr inbounds i32, i32* %87, i64 2
  store i32 %names, i32* %90, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %91 = call %struct.Bytes* @Bytes.u16s(%struct.Bytes* %82, %struct.nish_array* %arr.hdr.5)
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %92 = load i32, i32* %i.addr.1, align 4
  %93 = icmp slt i32 %92, %names
  br i1 %93, label %for.body.1, label %for.end.1

for.body.1:
  %94 = load %struct.Bytes*, %struct.Bytes** %b.addr, align 8
  %95 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %94, i32 0)
  br label %for.inc.1

for.inc.1:
  %96 = load i32, i32* %i.addr.1, align 4
  %97 = add nsw i32 %96, 1
  store i32 %97, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %98 = call %struct.Tables* @madeTables(i1 false, i1 false)
  %99 = load %struct.Bytes*, %struct.Bytes** %b.addr, align 8
  %100 = call %struct.Tables* @Tables.add(%struct.Tables* %98, i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*), %struct.Bytes* %99)
  %101 = call %struct.nish_array* @Tables.file(%struct.Tables* %100)
  ret %struct.nish_array* %101
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @madeWith(i8* noundef nonnull noalias readonly align 8 %tag, %struct.Bytes* noundef nonnull readonly align 8 dereferenceable(8) nocapture %bytes) #0 {
entry:
  %font.addr = alloca %struct.nish_array*, align 8
  %old.addr = alloca i32, align 4
  %0 = call %struct.Tables* @madeTables(i1 false, i1 false)
  %1 = call %struct.Tables* @Tables.add(%struct.Tables* %0, i8* %tag, %struct.Bytes* %bytes)
  %2 = call %struct.nish_array* @Tables.file(%struct.Tables* %1)
  store %struct.nish_array* %2, %struct.nish_array** %font.addr, align 8
  %3 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  %4 = call i32 @entryOf(%struct.nish_array* %3, i8* bitcast ({ i64, [5 x i8] }* @.str.32 to i8*))
  store i32 %4, i32* %old.addr, align 4
  %5 = call zeroext i1 @nish_str_eq(i8* %tag, i8* bitcast ({ i64, [5 x i8] }* @.str.32 to i8*))
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  %7 = load i32, i32* %old.addr, align 4
  %8 = sext i32 %7 to i64
  %9 = trunc i32 33 to i8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %12 = icmp ult i64 %8, %11
  br i1 %12, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %8, i64 %11)
  unreachable

bounds.ok:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %15 = bitcast i8* %14 to i8*
  %16 = getelementptr inbounds i8, i8* %15, i64 %8
  store i8 %9, i8* %16, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  br label %if.end

if.end:
  %17 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  ret %struct.nish_array* %17
}

define internal void @lookupLimits() #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_array* @gposOf(i32 256, i32 1)
  call void @line(i8* bitcast ({ i64, [23 x i8] }* @.str.76 to i8*), %struct.nish_array* %0)
  %1 = call %struct.nish_array* @gposOf(i32 257, i32 1)
  call void @line(i8* bitcast ({ i64, [23 x i8] }* @.str.77 to i8*), %struct.nish_array* %1)
  %2 = call %struct.nish_array* @gposOf(i32 0, i32 32768)
  call void @line(i8* bitcast ({ i64, [23 x i8] }* @.str.78 to i8*), %struct.nish_array* %2)
  %3 = call %struct.nish_array* @gposOf(i32 0, i32 32769)
  call void @line(i8* bitcast ({ i64, [23 x i8] }* @.str.79 to i8*), %struct.nish_array* %3)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @noLanguage() #0 {
entry:
  %font.addr = alloca %struct.nish_array*, align 8
  %script.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.Tables* @madeTables(i1 false, i1 false)
  %1 = call %struct.Bytes* @madeGpos()
  %2 = call %struct.Tables* @Tables.add(%struct.Tables* %0, i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*), %struct.Bytes* %1)
  %3 = call %struct.nish_array* @Tables.file(%struct.Tables* %2)
  store %struct.nish_array* %3, %struct.nish_array** %font.addr, align 8
  %4 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  %5 = call i32 @tableAt(%struct.nish_array* %4, i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*))
  %6 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %5, i32 18)
  %7 = extractvalue { i32, i1 } %6, 0
  %8 = extractvalue { i32, i1 } %6, 1
  br i1 %8, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %7, i32* %script.addr, align 4
  %9 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  %10 = load i32, i32* %script.addr, align 4
  call void @write16(%struct.nish_array* %9, i32 %10, i32 0)
  %11 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  %12 = load i32, i32* %script.addr, align 4
  %13 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %12, i32 4)
  %14 = extractvalue { i32, i1 } %13, 0
  %15 = extractvalue { i32, i1 } %13, 1
  br i1 %15, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  call void @write16(%struct.nish_array* %11, i32 %14, i32 1)
  %16 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  %17 = load i32, i32* %script.addr, align 4
  %18 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %17, i32 6)
  %19 = extractvalue { i32, i1 } %18, 0
  %20 = extractvalue { i32, i1 } %18, 1
  br i1 %20, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  call void @write16(%struct.nish_array* %16, i32 %19, i32 0)
  %21 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  call void @line(i8* bitcast ({ i64, [34 x i8] }* @.str.80 to i8*), %struct.nish_array* %21)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @cuts() #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [4 x i32], align 8
  %lookup.addr = alloca %struct.Bytes*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [5 x i32], align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [7 x i32], align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [4 x i32], align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [2 x i32], align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [2 x i32], align 8
  %long.addr = alloca %struct.nish_array*, align 8
  %last.addr = alloca i32, align 4
  %b.addr = alloca i8, align 1
  %forof.idx = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 8)
  %1 = bitcast i8* %0 to %struct.Bytes*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %7 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %1, i32 0, i32 0
  store %struct.nish_array* %3, %struct.nish_array** %7, align 8, !tbaa !26
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 4, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 4, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %10 = bitcast [4 x i32]* %arr.data to i8*
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %10, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %12 = bitcast i8* %10 to i32*
  %13 = getelementptr inbounds i32, i32* %12, i64 0
  store i32 0, i32* %13, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %14 = getelementptr inbounds i32, i32* %12, i64 1
  store i32 1, i32* %14, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %15 = getelementptr inbounds i32, i32* %12, i64 2
  store i32 0, i32* %15, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %16 = getelementptr inbounds i32, i32* %12, i64 3
  store i32 8, i32* %16, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %17 = call %struct.Bytes* @Bytes.u16s(%struct.Bytes* %1, %struct.nish_array* %arr.hdr)
  %18 = call %struct.nish_array* @madeWith(i8* bitcast ({ i64, [5 x i8] }* @.str.32 to i8*), %struct.Bytes* %17)
  call void @line(i8* bitcast ({ i64, [29 x i8] }* @.str.81 to i8*), %struct.nish_array* %18)
  %19 = call i8* @nish_alloc_struct(i64 8)
  %20 = bitcast i8* %19 to %struct.Bytes*
  %21 = call i8* @nish_alloc_struct(i64 24)
  %22 = bitcast i8* %21 to %struct.nish_array*
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  store i64 0, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 1
  store i64 0, i64* %24, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  store i8* null, i8** %25, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %26 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %20, i32 0, i32 0
  store %struct.nish_array* %22, %struct.nish_array** %26, align 8, !tbaa !26
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 5, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 5, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %29 = bitcast [5 x i32]* %arr.data.1 to i8*
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %29, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %31 = bitcast i8* %29 to i32*
  %32 = getelementptr inbounds i32, i32* %31, i64 0
  store i32 1, i32* %32, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %33 = getelementptr inbounds i32, i32* %31, i64 1
  store i32 0, i32* %33, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %34 = getelementptr inbounds i32, i32* %31, i64 2
  store i32 10, i32* %34, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %35 = getelementptr inbounds i32, i32* %31, i64 3
  store i32 30, i32* %35, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %36 = getelementptr inbounds i32, i32* %31, i64 4
  store i32 44, i32* %36, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %37 = call %struct.Bytes* @Bytes.u16s(%struct.Bytes* %20, %struct.nish_array* %arr.hdr.1)
  %38 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %37, i32 1)
  %39 = call %struct.Bytes* @Bytes.tag(%struct.Bytes* %38, i8* bitcast ({ i64, [5 x i8] }* @.str.75 to i8*))
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 7, i64* %40, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 7, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %42 = bitcast [7 x i32]* %arr.data.2 to i8*
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %42, i8** %43, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %44 = bitcast i8* %42 to i32*
  %45 = getelementptr inbounds i32, i32* %44, i64 0
  store i32 8, i32* %45, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %46 = getelementptr inbounds i32, i32* %44, i64 1
  store i32 4, i32* %46, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %47 = getelementptr inbounds i32, i32* %44, i64 2
  store i32 0, i32* %47, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %48 = getelementptr inbounds i32, i32* %44, i64 3
  store i32 0, i32* %48, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %49 = getelementptr inbounds i32, i32* %44, i64 4
  store i32 65535, i32* %49, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %50 = getelementptr inbounds i32, i32* %44, i64 5
  store i32 1, i32* %50, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %51 = getelementptr inbounds i32, i32* %44, i64 6
  store i32 0, i32* %51, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %52 = call %struct.Bytes* @Bytes.u16s(%struct.Bytes* %39, %struct.nish_array* %arr.hdr.2)
  %53 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %52, i32 1)
  %54 = call %struct.Bytes* @Bytes.tag(%struct.Bytes* %53, i8* bitcast ({ i64, [5 x i8] }* @.str.32 to i8*))
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 4, i64* %55, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 4, i64* %56, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %57 = bitcast [4 x i32]* %arr.data.3 to i8*
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %57, i8** %58, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %59 = bitcast i8* %57 to i32*
  %60 = getelementptr inbounds i32, i32* %59, i64 0
  store i32 8, i32* %60, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %61 = getelementptr inbounds i32, i32* %59, i64 1
  store i32 0, i32* %61, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %62 = getelementptr inbounds i32, i32* %59, i64 2
  store i32 1, i32* %62, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %63 = getelementptr inbounds i32, i32* %59, i64 3
  store i32 0, i32* %63, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %64 = call %struct.Bytes* @Bytes.u16s(%struct.Bytes* %54, %struct.nish_array* %arr.hdr.3)
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 2, i64* %65, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 2, i64* %66, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %67 = bitcast [2 x i32]* %arr.data.4 to i8*
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %67, i8** %68, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %69 = bitcast i8* %67 to i32*
  %70 = getelementptr inbounds i32, i32* %69, i64 0
  store i32 1, i32* %70, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %71 = getelementptr inbounds i32, i32* %69, i64 1
  store i32 4, i32* %71, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %72 = call %struct.Bytes* @Bytes.u16s(%struct.Bytes* %64, %struct.nish_array* %arr.hdr.4)
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 2, i64* %73, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 2, i64* %74, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %75 = bitcast [2 x i32]* %arr.data.5 to i8*
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %75, i8** %76, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %77 = bitcast i8* %75 to i32*
  %78 = getelementptr inbounds i32, i32* %77, i64 0
  store i32 2, i32* %78, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %79 = getelementptr inbounds i32, i32* %77, i64 1
  store i32 0, i32* %79, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %80 = call %struct.Bytes* @Bytes.u16s(%struct.Bytes* %72, %struct.nish_array* %arr.hdr.5)
  store %struct.Bytes* %80, %struct.Bytes** %lookup.addr, align 8
  %81 = load %struct.Bytes*, %struct.Bytes** %lookup.addr, align 8
  %82 = call %struct.nish_array* @madeWith(i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*), %struct.Bytes* %81)
  call void @line(i8* bitcast ({ i64, [30 x i8] }* @.str.82 to i8*), %struct.nish_array* %82)
  %83 = call %struct.nish_array* @madeFont(i1 false, i1 false)
  store %struct.nish_array* %83, %struct.nish_array** %long.addr, align 8
  %84 = load %struct.nish_array*, %struct.nish_array** %long.addr, align 8
  %85 = load %struct.nish_array*, %struct.nish_array** %long.addr, align 8
  %86 = call i32 @entryOf(%struct.nish_array* %85, i8* bitcast ({ i64, [5 x i8] }* @.str.14 to i8*))
  %87 = sext i32 %86 to i64
  %88 = trunc i32 33 to i8
  %89 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %84, i64 0, i32 0
  %90 = load i64, i64* %89, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %91 = icmp ult i64 %87, %90
  br i1 %91, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %87, i64 %90)
  unreachable

bounds.ok:
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %84, i64 0, i32 2
  %93 = load i8*, i8** %92, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %94 = bitcast i8* %93 to i8*
  %95 = getelementptr inbounds i8, i8* %94, i64 %87
  store i8 %88, i8* %95, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %96 = load %struct.nish_array*, %struct.nish_array** %long.addr, align 8
  call void @write16(%struct.nish_array* %96, i32 4, i32 4096)
  store i32 65532, i32* %last.addr, align 4
  br label %while.cond

while.cond:
  %97 = load %struct.nish_array*, %struct.nish_array** %long.addr, align 8
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %97, i64 0, i32 0
  %99 = load i64, i64* %98, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %100 = trunc i64 %99 to i32
  %101 = load i32, i32* %last.addr, align 4
  %102 = icmp slt i32 %100, %101
  br i1 %102, label %while.body, label %while.end

while.body:
  %103 = load %struct.nish_array*, %struct.nish_array** %long.addr, align 8
  %104 = trunc i32 0 to i8
  %105 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %103, i64 0, i32 0
  %106 = load i64, i64* %105, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %107 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %103, i64 0, i32 1
  %108 = load i64, i64* %107, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %109 = icmp eq i64 %106, %108
  br i1 %109, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %103, i64 1)
  br label %push.store

push.store:
  %110 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %103, i64 0, i32 2
  %111 = load i8*, i8** %110, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %112 = bitcast i8* %111 to i8*
  %113 = getelementptr inbounds i8, i8* %112, i64 %106
  store i8 %104, i8* %113, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %114 = add i64 %106, 1
  store i64 %114, i64* %105, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %115 = trunc i64 %114 to i32
  br label %while.cond

while.end:
  %116 = call i8* @nish_alloc_struct(i64 8)
  %117 = bitcast i8* %116 to %struct.Bytes*
  %118 = call i8* @nish_alloc_struct(i64 24)
  %119 = bitcast i8* %118 to %struct.nish_array*
  %120 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %119, i64 0, i32 0
  store i64 0, i64* %120, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %121 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %119, i64 0, i32 1
  store i64 0, i64* %121, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %122 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %119, i64 0, i32 2
  store i8* null, i8** %122, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %123 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %117, i32 0, i32 0
  store %struct.nish_array* %119, %struct.nish_array** %123, align 8, !tbaa !26
  %124 = call %struct.Bytes* @Bytes.tag(%struct.Bytes* %117, i8* bitcast ({ i64, [5 x i8] }* @.str.14 to i8*))
  %125 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %124, i32 0)
  %126 = call %struct.Bytes* @Bytes.u32(%struct.Bytes* %125, i32 0)
  %127 = call %struct.Bytes* @Bytes.u16(%struct.Bytes* %126, i32 1)
  %128 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %127, i32 0, i32 0
  %129 = load %struct.nish_array*, %struct.nish_array** %128, align 8, !tbaa !26
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %130 = load i64, i64* %forof.idx, align 8
  %131 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %129, i64 0, i32 0
  %132 = load i64, i64* %131, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %133 = icmp ult i64 %130, %132
  br i1 %133, label %forof.body, label %forof.end

forof.body:
  %134 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %129, i64 0, i32 2
  %135 = load i8*, i8** %134, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %136 = bitcast i8* %135 to i8*
  %137 = getelementptr inbounds i8, i8* %136, i64 %130
  %138 = load i8, i8* %137, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  store i8 %138, i8* %b.addr, align 1
  %139 = load %struct.nish_array*, %struct.nish_array** %long.addr, align 8
  %140 = load i8, i8* %b.addr, align 1
  %141 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %139, i64 0, i32 0
  %142 = load i64, i64* %141, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %143 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %139, i64 0, i32 1
  %144 = load i64, i64* %143, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %145 = icmp eq i64 %142, %144
  br i1 %145, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %139, i64 1)
  br label %push.store.1

push.store.1:
  %146 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %139, i64 0, i32 2
  %147 = load i8*, i8** %146, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %148 = bitcast i8* %147 to i8*
  %149 = getelementptr inbounds i8, i8* %148, i64 %142
  store i8 %140, i8* %149, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %150 = add i64 %142, 1
  store i64 %150, i64* %141, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %151 = trunc i64 %150 to i32
  br label %forof.inc

forof.inc:
  %152 = load i64, i64* %forof.idx, align 8
  %153 = add i64 %152, 1
  store i64 %153, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %154 = load %struct.nish_array*, %struct.nish_array** %long.addr, align 8
  call void @line(i8* bitcast ({ i64, [25 x i8] }* @.str.83 to i8*), %struct.nish_array* %154)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @glyphs() #0 {
entry:
  %outside.addr = alloca %struct.nish_array*, align 8
  %small.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [5 x i32], align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [4 x i32], align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [3 x %struct.Bytes*], align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @glyph(i8* bitcast ({ i64, [11 x i8] }* @.str.84 to i8*), i32 1, i32 0, i32 1)
  call void @glyph(i8* bitcast ({ i64, [9 x i8] }* @.str.85 to i8*), i32 1, i32 0, i32 32767)
  call void @glyph(i8* bitcast ({ i64, [26 x i8] }* @.str.86 to i8*), i32 1, i32 12, i32 60000)
  call void @glyph(i8* bitcast ({ i64, [15 x i8] }* @.str.87 to i8*), i32 1, i32 10, i32 4)
  call void @glyph(i8* bitcast ({ i64, [15 x i8] }* @.str.88 to i8*), i32 1, i32 10, i32 65535)
  call void @glyph(i8* bitcast ({ i64, [26 x i8] }* @.str.89 to i8*), i32 0, i32 12, i32 3)
  call void @glyph(i8* bitcast ({ i64, [20 x i8] }* @.str.90 to i8*), i32 3, i32 10, i32 5)
  call void @glyph(i8* bitcast ({ i64, [25 x i8] }* @.str.91 to i8*), i32 5, i32 12, i32 12)
  call void @glyph(i8* bitcast ({ i64, [13 x i8] }* @.str.92 to i8*), i32 5, i32 16, i32 43)
  call void @glyph(i8* bitcast ({ i64, [31 x i8] }* @.str.93 to i8*), i32 8, i32 20, i32 1024)
  call void @glyph(i8* bitcast ({ i64, [28 x i8] }* @.str.94 to i8*), i32 8, i32 20, i32 516)
  call void @glyph(i8* bitcast ({ i64, [20 x i8] }* @.str.95 to i8*), i32 11, i32 20, i32 4)
  call void @glyph(i8* bitcast ({ i64, [21 x i8] }* @.str.96 to i8*), i32 11, i32 22, i32 4)
  %0 = call %struct.nish_array* @madeFont(i1 false, i1 false)
  store %struct.nish_array* %0, %struct.nish_array** %outside.addr, align 8
  %1 = load %struct.nish_array*, %struct.nish_array** %outside.addr, align 8
  %2 = load %struct.nish_array*, %struct.nish_array** %outside.addr, align 8
  %3 = call i32 @tableAt(%struct.nish_array* %2, i8* bitcast ({ i64, [5 x i8] }* @.str.13 to i8*))
  %4 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %3, i32 4)
  %5 = extractvalue { i32, i1 } %4, 0
  %6 = extractvalue { i32, i1 } %4, 1
  br i1 %6, label %ovf.fail, label %ovf.ok

ovf.ok:
  call void @write16(%struct.nish_array* %1, i32 %5, i32 60000)
  %7 = load %struct.nish_array*, %struct.nish_array** %outside.addr, align 8
  call void @outline(i8* bitcast ({ i64, [34 x i8] }* @.str.97 to i8*), %struct.nish_array* %7, i32 1)
  %8 = load %struct.nish_array*, %struct.nish_array** %outside.addr, align 8
  call void @outline(i8* bitcast ({ i64, [35 x i8] }* @.str.98 to i8*), %struct.nish_array* %8, i32 2)
  %9 = call i8* @nish_alloc_struct(i64 8)
  %10 = bitcast i8* %9 to %struct.Bytes*
  %11 = call i8* @nish_alloc_struct(i64 24)
  %12 = bitcast i8* %11 to %struct.nish_array*
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  store i64 0, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 1
  store i64 0, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  store i8* null, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %10, i32 0, i32 0
  store %struct.nish_array* %12, %struct.nish_array** %16, align 8, !tbaa !26
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 5, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 5, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %19 = bitcast [5 x i32]* %arr.data to i8*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %19, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %21 = bitcast i8* %19 to i32*
  %22 = getelementptr inbounds i32, i32* %21, i64 0
  store i32 0, i32* %22, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %23 = getelementptr inbounds i32, i32* %21, i64 1
  store i32 0, i32* %23, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %24 = getelementptr inbounds i32, i32* %21, i64 2
  store i32 0, i32* %24, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %25 = getelementptr inbounds i32, i32* %21, i64 3
  store i32 0, i32* %25, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %26 = getelementptr inbounds i32, i32* %21, i64 4
  store i32 0, i32* %26, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %27 = call %struct.Bytes* @Bytes.u16s(%struct.Bytes* %10, %struct.nish_array* %arr.hdr)
  %28 = call i8* @nish_alloc_struct(i64 8)
  %29 = bitcast i8* %28 to %struct.Bytes*
  %30 = call i8* @nish_alloc_struct(i64 24)
  %31 = bitcast i8* %30 to %struct.nish_array*
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  store i64 0, i64* %32, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 1
  store i64 0, i64* %33, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 2
  store i8* null, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %35 = getelementptr inbounds %struct.Bytes, %struct.Bytes* %29, i32 0, i32 0
  store %struct.nish_array* %31, %struct.nish_array** %35, align 8, !tbaa !26
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 4, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 4, i64* %37, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %38 = bitcast [4 x i32]* %arr.data.1 to i8*
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %38, i8** %39, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %40 = bitcast i8* %38 to i32*
  %41 = getelementptr inbounds i32, i32* %40, i64 0
  store i32 0, i32* %41, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %42 = getelementptr inbounds i32, i32* %40, i64 1
  store i32 0, i32* %42, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %43 = getelementptr inbounds i32, i32* %40, i64 2
  store i32 0, i32* %43, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %44 = getelementptr inbounds i32, i32* %40, i64 3
  store i32 0, i32* %44, align 4, !alias.scope !4, !noalias !3, !tbaa !28
  %45 = call %struct.Bytes* @Bytes.u16s(%struct.Bytes* %29, %struct.nish_array* %arr.hdr.1)
  %46 = call %struct.Bytes* @points(i32 1)
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 3, i64* %47, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 3, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %49 = bitcast [3 x %struct.Bytes*]* %arr.data.2 to i8*
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %49, i8** %50, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %51 = bitcast i8* %49 to %struct.Bytes**
  %52 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %51, i64 0
  store %struct.Bytes* %27, %struct.Bytes** %52, align 8, !alias.scope !4, !noalias !3, !tbaa !30
  %53 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %51, i64 1
  store %struct.Bytes* %45, %struct.Bytes** %53, align 8, !alias.scope !4, !noalias !3, !tbaa !30
  %54 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %51, i64 2
  store %struct.Bytes* %46, %struct.Bytes** %54, align 8, !alias.scope !4, !noalias !3, !tbaa !30
  %55 = call %struct.nish_array* @fontOf(%struct.nish_array* %arr.hdr.2)
  store %struct.nish_array* %55, %struct.nish_array** %small.addr, align 8
  %56 = load %struct.nish_array*, %struct.nish_array** %small.addr, align 8
  call void @outline(i8* bitcast ({ i64, [12 x i8] }* @.str.99 to i8*), %struct.nish_array* %56, i32 0)
  %57 = load %struct.nish_array*, %struct.nish_array** %small.addr, align 8
  call void @outline(i8* bitcast ({ i64, [20 x i8] }* @.str.100 to i8*), %struct.nish_array* %57, i32 1)
  %58 = load %struct.nish_array*, %struct.nish_array** %small.addr, align 8
  call void @outline(i8* bitcast ({ i64, [10 x i8] }* @.str.101 to i8*), %struct.nish_array* %58, i32 2)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @glyphLimits() #0 {
entry:
  %limits.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [4 x %struct.Bytes*], align 8
  %over.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [3 x %struct.Bytes*], align 8
  %parts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [4 x %struct.Bytes*], align 8
  %deep.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [1 x %struct.Bytes*], align 8
  %i.addr = alloca i32, align 4
  %nested.addr = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.Bytes* @points(i32 65536)
  %1 = call %struct.Bytes* @square()
  %2 = call %struct.Bytes* @many(i32 0, i32 1)
  %3 = call %struct.Bytes* @many(i32 1, i32 1)
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 4, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 4, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %6 = bitcast [4 x %struct.Bytes*]* %arr.data to i8*
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %6, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %8 = bitcast i8* %6 to %struct.Bytes**
  %9 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %8, i64 0
  store %struct.Bytes* %0, %struct.Bytes** %9, align 8, !alias.scope !4, !noalias !3, !tbaa !30
  %10 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %8, i64 1
  store %struct.Bytes* %1, %struct.Bytes** %10, align 8, !alias.scope !4, !noalias !3, !tbaa !30
  %11 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %8, i64 2
  store %struct.Bytes* %2, %struct.Bytes** %11, align 8, !alias.scope !4, !noalias !3, !tbaa !30
  %12 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %8, i64 3
  store %struct.Bytes* %3, %struct.Bytes** %12, align 8, !alias.scope !4, !noalias !3, !tbaa !30
  %13 = call %struct.nish_array* @fontOf(%struct.nish_array* %arr.hdr)
  store %struct.nish_array* %13, %struct.nish_array** %limits.addr, align 8
  %14 = load %struct.nish_array*, %struct.nish_array** %limits.addr, align 8
  call void @outline(i8* bitcast ({ i64, [16 x i8] }* @.str.102 to i8*), %struct.nish_array* %14, i32 0)
  %15 = load %struct.nish_array*, %struct.nish_array** %limits.addr, align 8
  call void @outline(i8* bitcast ({ i64, [26 x i8] }* @.str.103 to i8*), %struct.nish_array* %15, i32 2)
  %16 = call %struct.Bytes* @points(i32 65536)
  %17 = call %struct.Bytes* @square()
  %18 = call %struct.Bytes* @many(i32 0, i32 2)
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 3, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 3, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %21 = bitcast [3 x %struct.Bytes*]* %arr.data.1 to i8*
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %21, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %23 = bitcast i8* %21 to %struct.Bytes**
  %24 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %23, i64 0
  store %struct.Bytes* %16, %struct.Bytes** %24, align 8, !alias.scope !4, !noalias !3, !tbaa !30
  %25 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %23, i64 1
  store %struct.Bytes* %17, %struct.Bytes** %25, align 8, !alias.scope !4, !noalias !3, !tbaa !30
  %26 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %23, i64 2
  store %struct.Bytes* %18, %struct.Bytes** %26, align 8, !alias.scope !4, !noalias !3, !tbaa !30
  %27 = call %struct.nish_array* @fontOf(%struct.nish_array* %arr.hdr.1)
  store %struct.nish_array* %27, %struct.nish_array** %over.addr, align 8
  %28 = load %struct.nish_array*, %struct.nish_array** %over.addr, align 8
  call void @outline(i8* bitcast ({ i64, [22 x i8] }* @.str.104 to i8*), %struct.nish_array* %28, i32 2)
  %29 = call %struct.Bytes* @square()
  %30 = call %struct.Bytes* @many(i32 0, i32 256)
  %31 = add nsw i32 256, 1
  %32 = call %struct.Bytes* @many(i32 0, i32 %31)
  %33 = call %struct.Bytes* @many(i32 3, i32 0)
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 4, i64* %34, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 4, i64* %35, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %36 = bitcast [4 x %struct.Bytes*]* %arr.data.2 to i8*
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %36, i8** %37, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %38 = bitcast i8* %36 to %struct.Bytes**
  %39 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %38, i64 0
  store %struct.Bytes* %29, %struct.Bytes** %39, align 8, !alias.scope !4, !noalias !3, !tbaa !30
  %40 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %38, i64 1
  store %struct.Bytes* %30, %struct.Bytes** %40, align 8, !alias.scope !4, !noalias !3, !tbaa !30
  %41 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %38, i64 2
  store %struct.Bytes* %32, %struct.Bytes** %41, align 8, !alias.scope !4, !noalias !3, !tbaa !30
  %42 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %38, i64 3
  store %struct.Bytes* %33, %struct.Bytes** %42, align 8, !alias.scope !4, !noalias !3, !tbaa !30
  %43 = call %struct.nish_array* @fontOf(%struct.nish_array* %arr.hdr.2)
  store %struct.nish_array* %43, %struct.nish_array** %parts.addr, align 8
  %44 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  call void @outline(i8* bitcast ({ i64, [15 x i8] }* @.str.105 to i8*), %struct.nish_array* %44, i32 1)
  %45 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  call void @outline(i8* bitcast ({ i64, [12 x i8] }* @.str.106 to i8*), %struct.nish_array* %45, i32 2)
  %46 = call %struct.Bytes* @square()
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 1, i64* %47, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 1, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %49 = bitcast [1 x %struct.Bytes*]* %arr.data.3 to i8*
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %49, i8** %50, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %51 = bitcast i8* %49 to %struct.Bytes**
  %52 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %51, i64 0
  store %struct.Bytes* %46, %struct.Bytes** %52, align 8, !alias.scope !4, !noalias !3, !tbaa !30
  store %struct.nish_array* %arr.hdr.3, %struct.nish_array** %deep.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %53 = load i32, i32* %i.addr, align 4
  %54 = icmp sle i32 %53, 8
  br i1 %54, label %for.body, label %for.end

for.body:
  %55 = load %struct.nish_array*, %struct.nish_array** %deep.addr, align 8
  %56 = load i32, i32* %i.addr, align 4
  %57 = call %struct.Bytes* @many(i32 %56, i32 1)
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 0
  %59 = load i64, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 1
  %61 = load i64, i64* %60, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %62 = icmp eq i64 %59, %61
  br i1 %62, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %55, i64 8)
  br label %push.store

push.store:
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 2
  %64 = load i8*, i8** %63, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %65 = bitcast i8* %64 to %struct.Bytes**
  %66 = getelementptr inbounds %struct.Bytes*, %struct.Bytes** %65, i64 %59
  store %struct.Bytes* %57, %struct.Bytes** %66, align 8, !alias.scope !4, !noalias !3, !tbaa !30
  %67 = add i64 %59, 1
  store i64 %67, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %68 = trunc i64 %67 to i32
  br label %for.inc

for.inc:
  %69 = load i32, i32* %i.addr, align 4
  %70 = add nsw i32 %69, 1
  store i32 %70, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %71 = load %struct.nish_array*, %struct.nish_array** %deep.addr, align 8
  %72 = call %struct.nish_array* @fontOf(%struct.nish_array* %71)
  store %struct.nish_array* %72, %struct.nish_array** %nested.addr, align 8
  %73 = load %struct.nish_array*, %struct.nish_array** %nested.addr, align 8
  call void @outline(i8* bitcast ({ i64, [15 x i8] }* @.str.107 to i8*), %struct.nish_array* %73, i32 8)
  %74 = load %struct.nish_array*, %struct.nish_array** %nested.addr, align 8
  %75 = add nsw i32 8, 1
  call void @outline(i8* bitcast ({ i64, [11 x i8] }* @.str.108 to i8*), %struct.nish_array* %74, i32 %75)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  call void @files()
  call void @tables()
  call void @kerns()
  call void @lookups()
  call void @noLanguage()
  call void @lookupLimits()
  call void @cuts()
  call void @glyphs()
  call void @glyphLimits()
  ret i32 0
}

define internal void @files$arrow0(i8* noundef nonnull noalias readonly align 8 %title, i32 noundef %v, i32 noundef %w) #0 {
entry:
  %font.addr = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_array* @madeFont(i1 false, i1 false)
  store %struct.nish_array* %0, %struct.nish_array** %font.addr, align 8
  %1 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  call void @write16(%struct.nish_array* %1, i32 0, i32 %v)
  %2 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  call void @write16(%struct.nish_array* %2, i32 2, i32 %w)
  %3 = load %struct.nish_array*, %struct.nish_array** %font.addr, align 8
  call void @line(i8* %title, %struct.nish_array* %3)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @$ref.0.fr3.str.i32.i32.void.0(i32 noundef %$t, i8* noundef nonnull noalias readonly align 8 %$a0, i32 noundef %$a1, i32 noundef %$a2) #0 {
entry:
  call void @files$arrow0(i8* %$a0, i32 %$a1, i32 %$a2)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #6 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #7 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #8 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!33, !34, !35, !36, !37}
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
!12 = !{!"element i8", !6, i64 0}
!13 = !{!12, !12, i64 0}
!14 = !{!"i32", !6, i64 0}
!15 = !{!"ptr", !6, i64 0}
!16 = !{!"Outline", !14, i64 0, !14, i64 4, !15, i64 8, !15, i64 16, !15, i64 24, !15, i64 32, !14, i64 40}
!17 = !{!16, !14, i64 0}
!18 = !{!16, !14, i64 4}
!19 = !{!9, !7, i64 8}
!20 = !{!16, !15, i64 8}
!21 = !{!16, !15, i64 16}
!22 = !{!16, !15, i64 24}
!23 = !{!16, !15, i64 32}
!24 = !{!16, !14, i64 40}
!25 = !{!"Bytes", !15, i64 0}
!26 = !{!25, !15, i64 0}
!27 = !{!"element i32", !6, i64 0}
!28 = !{!27, !27, i64 0}
!29 = !{!"element ptr", !6, i64 0}
!30 = !{!29, !29, i64 0}
!31 = !{!"Tables", !15, i64 0}
!32 = !{!31, !15, i64 0}
!33 = !{i32 8, !"cf-protection-branch", i32 1}
!34 = !{i32 8, !"cf-protection-return", i32 1}
!35 = !{i32 8, !"branch-target-enforcement", i32 1}
!36 = !{i32 8, !"sign-return-address", i32 1}
!37 = !{i32 4, !"probe-stack", !"inline-asm"}
