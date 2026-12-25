%struct.Outline = type { i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.Coverage = type { %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, double }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.GlyphAtlas = type { %struct.Font*, %struct.nish_array*, %struct.Coverage*, %struct.Outline*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, i32, i32, i32, i32, i32, i32 }
%struct.Font = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
%struct.Table = type { i32, i32 }
%struct.nish_result.bool.str = type { i1, i1, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"nothing changed yet\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"0,0,0,0\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"the first glyph is in the corner\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"0,0,11,12\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"and it and the gap changed\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"0,0,12,13\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"it is drawn there\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"it is found again\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"which changes nothing\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"another quarter is another glyph\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"drawn half a pixel to the right\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"beside it on the shelf\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"12,0,11,12\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"so only that part changed\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"12,0,24,13\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"a low glyph fits on that shelf\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"24,0,8,9\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"one that would waste it gets its own\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"0,16,2,3\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"the changes add up\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"0,0,33,20\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"the first is still whole\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"a glyph without ink has a place without a width\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"the same every time\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"and changes nothing\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"no place is no size\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"a glyph the font lacks has no place\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"nor has a bitmap\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"one below 0\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a quarter past the last\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"nor that\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"a glyph larger than the atlas has no place\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"but it is drawn\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"elsewhere\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"nor has one that cannot be drawn\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"which is empty\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"all of it changed at another size\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"0,0,1024,1024\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"which it has\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"the first shelf\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"0,0,284,285\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"the second\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"0,288,219,285\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"the third\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"0,576,181,285\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a glyph that is there stays\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"a full bitmap empties the shelf that waited longest\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"and draws the glyph there\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"the shelf that is used is whole\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"and the one after it\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"a glyph that was taken out is drawn again\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"a frame that needs more than fits is told\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"after what does\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"and the glyph is in `drawn`\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"the next frame has room\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"no shelf is high enough, and each is in use\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"one frame later it starts over\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"0,0\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"with the glyph\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"and all of it changed\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"nothing else is there\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"ui_atlas_shelves\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"the font is read\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"it is not\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @nish.Outline.clear(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #1
declare noundef double @nish.Outline.x(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef double @nish.Outline.y(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Outline.isOn(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef i32 @nish.Outline.end(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare void @nish.Outline.point(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef i32 @nish.Outline.flag(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare void @nish.Outline.place(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef) #1
declare void @nish.Outline.close(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef i32 @nish.Coverage.at(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Coverage.open(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare noundef zeroext i1 @nish.Coverage.line(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.Coverage.span(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, double noundef, double noundef, double noundef, i32 noundef) #0
declare void @nish.Coverage.close(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #1
declare void @nish.Suite.constructor(%struct.Suite* noundef nonnull noalias align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #1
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
declare noundef zeroext i1 @nish.drawGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, double noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.Coverage* noundef nonnull align 8 dereferenceable(40)) #0
declare void @nish.GlyphAtlas.constructor(%struct.GlyphAtlas* noundef nonnull noalias align 8 dereferenceable(88) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72), double noundef) #1
declare noundef double @nish.GlyphAtlas.size(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(88) nocapture) #2
declare noundef i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.x(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.y(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.width(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.height(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.left(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.top(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef) #2
declare void @nish.GlyphAtlas.clean(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(88) nocapture) #1
declare void @nish.GlyphAtlas.reset(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(88) nocapture, double noundef) #0
declare void @nish.GlyphAtlas.blank(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(88) nocapture) #1
declare noundef i32 @nish.GlyphAtlas.room(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.shelf(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.GlyphAtlas.strip(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef) #0
declare void @nish.GlyphAtlas.copy(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.put(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef align 8 %struct.Font* @fixture() #0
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
declare noundef zeroext i1 @nish.Font.has(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8) #2
declare void @nish.Table.constructor(%struct.Table* noundef nonnull noalias align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare void @nish_panic_index(i64 noundef, i64 noundef) #5
declare extern_weak void @nish_panic_overflow(i32 noundef) #5
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #6
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #6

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

define internal noundef nonnull align 8 i8* @dirty(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(88) nocapture %atlas) #0 {
entry:
  %dirtyLeft.addr = alloca i32, align 4
  %dirtyTop.addr = alloca i32, align 4
  %dirtyRight.addr = alloca i32, align 4
  %dirtyBottom.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.GlyphAtlas, %struct.GlyphAtlas* %atlas, i32 0, i32 10
  %1 = load i32, i32* %0, align 4, !tbaa !6
  store i32 %1, i32* %dirtyLeft.addr, align 4
  %2 = getelementptr inbounds %struct.GlyphAtlas, %struct.GlyphAtlas* %atlas, i32 0, i32 11
  %3 = load i32, i32* %2, align 4, !tbaa !7
  store i32 %3, i32* %dirtyTop.addr, align 4
  %4 = getelementptr inbounds %struct.GlyphAtlas, %struct.GlyphAtlas* %atlas, i32 0, i32 12
  %5 = load i32, i32* %4, align 4, !tbaa !8
  store i32 %5, i32* %dirtyRight.addr, align 4
  %6 = getelementptr inbounds %struct.GlyphAtlas, %struct.GlyphAtlas* %atlas, i32 0, i32 13
  %7 = load i32, i32* %6, align 4, !tbaa !9
  store i32 %7, i32* %dirtyBottom.addr, align 4
  call void @nish.GlyphAtlas.clean(%struct.GlyphAtlas* %atlas)
  %8 = load i32, i32* %dirtyLeft.addr, align 4
  %9 = call i8* @nish_str_from_i32(i32 %8)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %11 = load i32, i32* %dirtyTop.addr, align 4
  %12 = call i8* @nish_str_from_i32(i32 %11)
  %13 = call i8* @nish_str_concat(i8* %10, i8* %12)
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %15 = load i32, i32* %dirtyRight.addr, align 4
  %16 = call i8* @nish_str_from_i32(i32 %15)
  %17 = call i8* @nish_str_concat(i8* %14, i8* %16)
  %18 = call i8* @nish_str_concat(i8* %17, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %19 = load i32, i32* %dirtyBottom.addr, align 4
  %20 = call i8* @nish_str_from_i32(i32 %19)
  %21 = call i8* @nish_str_concat(i8* %18, i8* %20)
  ret i8* %21
}

define internal noundef nonnull align 8 i8* @where(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(88) nocapture %atlas, i32 noundef %place) #0 {
entry:
  %0 = call i32 @nish.GlyphAtlas.x(%struct.GlyphAtlas* %atlas, i32 %place)
  %1 = call i8* @nish_str_from_i32(i32 %0)
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %3 = call i32 @nish.GlyphAtlas.y(%struct.GlyphAtlas* %atlas, i32 %place)
  %4 = call i8* @nish_str_from_i32(i32 %3)
  %5 = call i8* @nish_str_concat(i8* %2, i8* %4)
  %6 = call i8* @nish_str_concat(i8* %5, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %7 = call i32 @nish.GlyphAtlas.width(%struct.GlyphAtlas* %atlas, i32 %place)
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* %6, i8* %8)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %11 = call i32 @nish.GlyphAtlas.height(%struct.GlyphAtlas* %atlas, i32 %place)
  %12 = call i8* @nish_str_from_i32(i32 %11)
  %13 = call i8* @nish_str_concat(i8* %10, i8* %12)
  ret i8* %13
}

define internal noundef zeroext i1 @isThere(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(88) nocapture %atlas, i32 noundef %glyph, i32 noundef %quarter, i32 noundef %place) #0 {
entry:
  %out.addr = alloca %struct.Coverage*, align 8
  %alpha.addr = alloca %struct.nish_array*, align 8
  %width.addr = alloca i32, align 4
  %height.addr = alloca i32, align 4
  %left.addr = alloca i32, align 4
  %top.addr = alloca i32, align 4
  %y.addr = alloca i32, align 4
  %x.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 40)
  %1 = bitcast i8* %0 to %struct.Coverage*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %7 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %1, i32 0, i32 0
  store %struct.nish_array* %3, %struct.nish_array** %7, align 8, !tbaa !22
  %8 = call i8* @nish_alloc_struct(i64 24)
  %9 = bitcast i8* %8 to %struct.nish_array*
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  store i64 0, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 1
  store i64 0, i64* %11, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  store i8* null, i8** %12, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %13 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %1, i32 0, i32 1
  store %struct.nish_array* %9, %struct.nish_array** %13, align 8, !tbaa !23
  %14 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %1, i32 0, i32 2
  store i32 0, i32* %14, align 4, !tbaa !24
  %15 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %1, i32 0, i32 3
  store i32 0, i32* %15, align 4, !tbaa !25
  %16 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %1, i32 0, i32 4
  store i32 0, i32* %16, align 4, !tbaa !26
  %17 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %1, i32 0, i32 5
  store i32 0, i32* %17, align 4, !tbaa !27
  %18 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %1, i32 0, i32 6
  store double 0x0000000000000000, double* %18, align 8, !tbaa !28
  store %struct.Coverage* %1, %struct.Coverage** %out.addr, align 8
  %19 = getelementptr inbounds %struct.GlyphAtlas, %struct.GlyphAtlas* %atlas, i32 0, i32 0
  %20 = load %struct.Font*, %struct.Font** %19, align 8, !tbaa !29
  %21 = call double @nish.GlyphAtlas.size(%struct.GlyphAtlas* %atlas)
  %22 = call i8* @nish_alloc_struct(i64 48)
  %23 = bitcast i8* %22 to %struct.Outline*
  %24 = getelementptr inbounds %struct.Outline, %struct.Outline* %23, i32 0, i32 0
  store i32 0, i32* %24, align 4, !tbaa !31
  %25 = getelementptr inbounds %struct.Outline, %struct.Outline* %23, i32 0, i32 1
  store i32 0, i32* %25, align 4, !tbaa !32
  %26 = call i8* @nish_alloc_struct(i64 24)
  %27 = bitcast i8* %26 to %struct.nish_array*
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 0
  store i64 0, i64* %28, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 1
  store i64 0, i64* %29, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 2
  store i8* null, i8** %30, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %31 = getelementptr inbounds %struct.Outline, %struct.Outline* %23, i32 0, i32 2
  store %struct.nish_array* %27, %struct.nish_array** %31, align 8, !tbaa !33
  %32 = call i8* @nish_alloc_struct(i64 24)
  %33 = bitcast i8* %32 to %struct.nish_array*
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 0
  store i64 0, i64* %34, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 1
  store i64 0, i64* %35, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 2
  store i8* null, i8** %36, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %37 = getelementptr inbounds %struct.Outline, %struct.Outline* %23, i32 0, i32 3
  store %struct.nish_array* %33, %struct.nish_array** %37, align 8, !tbaa !34
  %38 = call i8* @nish_alloc_struct(i64 24)
  %39 = bitcast i8* %38 to %struct.nish_array*
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 0
  store i64 0, i64* %40, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 1
  store i64 0, i64* %41, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 2
  store i8* null, i8** %42, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %43 = getelementptr inbounds %struct.Outline, %struct.Outline* %23, i32 0, i32 4
  store %struct.nish_array* %39, %struct.nish_array** %43, align 8, !tbaa !35
  %44 = call i8* @nish_alloc_struct(i64 24)
  %45 = bitcast i8* %44 to %struct.nish_array*
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 0
  store i64 0, i64* %46, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 1
  store i64 0, i64* %47, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 2
  store i8* null, i8** %48, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %49 = getelementptr inbounds %struct.Outline, %struct.Outline* %23, i32 0, i32 5
  store %struct.nish_array* %45, %struct.nish_array** %49, align 8, !tbaa !36
  %50 = getelementptr inbounds %struct.Outline, %struct.Outline* %23, i32 0, i32 6
  store i32 0, i32* %50, align 4, !tbaa !37
  %51 = load %struct.Coverage*, %struct.Coverage** %out.addr, align 8
  %52 = call i1 @nish.drawGlyph(%struct.Font* %20, i32 %glyph, double %21, i32 %quarter, %struct.Outline* %23, %struct.Coverage* %51)
  %53 = getelementptr inbounds %struct.GlyphAtlas, %struct.GlyphAtlas* %atlas, i32 0, i32 1
  %54 = load %struct.nish_array*, %struct.nish_array** %53, align 8, !tbaa !38
  store %struct.nish_array* %54, %struct.nish_array** %alpha.addr, align 8
  %55 = load %struct.Coverage*, %struct.Coverage** %out.addr, align 8
  %56 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %55, i32 0, i32 4
  %57 = load i32, i32* %56, align 4, !tbaa !26
  store i32 %57, i32* %width.addr, align 4
  %58 = load %struct.Coverage*, %struct.Coverage** %out.addr, align 8
  %59 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %58, i32 0, i32 5
  %60 = load i32, i32* %59, align 4, !tbaa !27
  store i32 %60, i32* %height.addr, align 4
  %61 = call i32 @nish.GlyphAtlas.x(%struct.GlyphAtlas* %atlas, i32 %place)
  store i32 %61, i32* %left.addr, align 4
  %62 = call i32 @nish.GlyphAtlas.y(%struct.GlyphAtlas* %atlas, i32 %place)
  store i32 %62, i32* %top.addr, align 4
  %63 = call i32 @nish.GlyphAtlas.width(%struct.GlyphAtlas* %atlas, i32 %place)
  %64 = load i32, i32* %width.addr, align 4
  %65 = icmp ne i32 %63, %64
  br i1 %65, label %lor.end, label %lor.rhs

lor.rhs:
  %66 = call i32 @nish.GlyphAtlas.height(%struct.GlyphAtlas* %atlas, i32 %place)
  %67 = load i32, i32* %height.addr, align 4
  %68 = icmp ne i32 %66, %67
  br label %lor.end

lor.end:
  %69 = phi i1 [ true, %entry ], [ %68, %lor.rhs ]
  br i1 %69, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  %70 = call i32 @nish.GlyphAtlas.left(%struct.GlyphAtlas* %atlas, i32 %place)
  %71 = load %struct.Coverage*, %struct.Coverage** %out.addr, align 8
  %72 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %71, i32 0, i32 2
  %73 = load i32, i32* %72, align 4, !tbaa !24
  %74 = icmp ne i32 %70, %73
  br i1 %74, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %75 = call i32 @nish.GlyphAtlas.top(%struct.GlyphAtlas* %atlas, i32 %place)
  %76 = load %struct.Coverage*, %struct.Coverage** %out.addr, align 8
  %77 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %76, i32 0, i32 3
  %78 = load i32, i32* %77, align 4, !tbaa !25
  %79 = icmp ne i32 %75, %78
  br label %lor.end.1

lor.end.1:
  %80 = phi i1 [ true, %if.end ], [ %79, %lor.rhs.1 ]
  br i1 %80, label %if.then.1, label %if.end.1

if.then.1:
  ret i1 false

if.end.1:
  store i32 0, i32* %y.addr, align 4
  %81 = load %struct.nish_array*, %struct.nish_array** %alpha.addr, align 8
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %81, i64 0, i32 0
  %83 = load i64, i64* %82, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %81, i64 0, i32 2
  %85 = load i8*, i8** %84, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  br label %for.cond

for.cond:
  %86 = load i32, i32* %y.addr, align 4
  %87 = load i32, i32* %height.addr, align 4
  %88 = icmp sle i32 %86, %87
  br i1 %88, label %for.body, label %for.end

for.body:
  store i32 0, i32* %x.addr, align 4
  %89 = load %struct.nish_array*, %struct.nish_array** %alpha.addr, align 8
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 0
  %91 = load i64, i64* %90, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 2
  %93 = load i8*, i8** %92, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  br label %for.cond.1

for.cond.1:
  %94 = load i32, i32* %x.addr, align 4
  %95 = load i32, i32* %width.addr, align 4
  %96 = icmp sle i32 %94, %95
  br i1 %96, label %for.body.1, label %for.end.1

for.body.1:
  %97 = load i32, i32* %top.addr, align 4
  %98 = load i32, i32* %y.addr, align 4
  %99 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %97, i32 %98)
  %100 = extractvalue { i32, i1 } %99, 0
  %101 = extractvalue { i32, i1 } %99, 1
  br i1 %101, label %ovf.fail, label %ovf.ok

ovf.ok:
  %102 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %100, i32 1024)
  %103 = extractvalue { i32, i1 } %102, 0
  %104 = extractvalue { i32, i1 } %102, 1
  br i1 %104, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %105 = load i32, i32* %left.addr, align 4
  %106 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %103, i32 %105)
  %107 = extractvalue { i32, i1 } %106, 0
  %108 = extractvalue { i32, i1 } %106, 1
  br i1 %108, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %109 = load i32, i32* %x.addr, align 4
  %110 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %107, i32 %109)
  %111 = extractvalue { i32, i1 } %110, 0
  %112 = extractvalue { i32, i1 } %110, 1
  br i1 %112, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %113 = sext i32 %111 to i64
  %114 = icmp ult i64 %113, %91
  br i1 %114, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %113, i64 %91)
  unreachable

bounds.ok:
  %115 = bitcast i8* %93 to i8*
  %116 = getelementptr inbounds i8, i8* %115, i64 %113
  %117 = load i8, i8* %116, align 1, !alias.scope !14, !noalias !13, !tbaa !40
  %118 = zext i8 %117 to i32
  %119 = load %struct.Coverage*, %struct.Coverage** %out.addr, align 8
  %120 = load i32, i32* %x.addr, align 4
  %121 = load i32, i32* %y.addr, align 4
  %122 = call i32 @nish.Coverage.at(%struct.Coverage* %119, i32 %120, i32 %121)
  %123 = icmp ne i32 %118, %122
  br i1 %123, label %if.then.2, label %if.end.2

if.then.2:
  ret i1 false

if.end.2:
  br label %for.inc.1

for.inc.1:
  %124 = load i32, i32* %x.addr, align 4
  %125 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %124, i32 1)
  %126 = extractvalue { i32, i1 } %125, 0
  %127 = extractvalue { i32, i1 } %125, 1
  br i1 %127, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  store i32 %126, i32* %x.addr, align 4
  br label %for.cond.1

for.end.1:
  br label %for.inc

for.inc:
  %128 = load i32, i32* %y.addr, align 4
  %129 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %128, i32 1)
  %130 = extractvalue { i32, i1 } %129, 0
  %131 = extractvalue { i32, i1 } %129, 1
  br i1 %131, label %ovf.fail, label %ovf.ok.5

ovf.ok.5:
  store i32 %130, i32* %y.addr, align 4
  br label %for.cond

for.end:
  ret i1 true

ovf.fail:
  %ovf.op = phi i32 [ 0, %for.body.1 ], [ 2, %ovf.ok ], [ 0, %ovf.ok.1 ], [ 0, %ovf.ok.2 ], [ 0, %for.inc.1 ], [ 0, %for.inc ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal void @places(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(88) nocapture %small) #0 {
entry:
  %font.addr = alloca %struct.Font*, align 8
  %upper.addr = alloca i32, align 4
  %lower.addr = alloca i32, align 4
  %first.addr = alloca i32, align 4
  %shifted.addr = alloca i32, align 4
  %low.addr = alloca i32, align 4
  %dot.addr = alloca i32, align 4
  %space.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.GlyphAtlas, %struct.GlyphAtlas* %small, i32 0, i32 0
  %1 = load %struct.Font*, %struct.Font** %0, align 8, !tbaa !29
  store %struct.Font* %1, %struct.Font** %font.addr, align 8
  %2 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %3 = call i32 @nish.Font.glyphOf(%struct.Font* %2, i32 65)
  store i32 %3, i32* %upper.addr, align 4
  %4 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %5 = call i32 @nish.Font.glyphOf(%struct.Font* %4, i32 120)
  store i32 %5, i32* %lower.addr, align 4
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @dirty(%struct.GlyphAtlas* %small)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  %9 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.1 to i8*), i8* %8, i8* bitcast ({ i64, [8 x i8] }* @.str.2 to i8*))
  %10 = load i32, i32* %upper.addr, align 4
  %11 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %small, i32 %10, i32 0, i32 1)
  store i32 %11, i32* %first.addr, align 4
  %12 = load i32, i32* %first.addr, align 4
  %13 = call i64 @nish_arena_mark()
  %14 = call i8* @where(%struct.GlyphAtlas* %small, i32 %12)
  %15 = call i8* @nish_arena_keep(i64 %13, i8* %14)
  %16 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.3 to i8*), i8* %15, i8* bitcast ({ i64, [10 x i8] }* @.str.4 to i8*))
  %17 = call i64 @nish_arena_mark()
  %18 = call i8* @dirty(%struct.GlyphAtlas* %small)
  %19 = call i8* @nish_arena_keep(i64 %17, i8* %18)
  %20 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.5 to i8*), i8* %19, i8* bitcast ({ i64, [10 x i8] }* @.str.6 to i8*))
  %21 = load i32, i32* %upper.addr, align 4
  %22 = load i32, i32* %first.addr, align 4
  %23 = call i1 @isThere(%struct.GlyphAtlas* %small, i32 %21, i32 0, i32 %22)
  %24 = call i1 @nish.Suite.eqBool(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.7 to i8*), i1 %23, i1 true)
  %25 = load i32, i32* %upper.addr, align 4
  %26 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %small, i32 %25, i32 0, i32 1)
  %27 = load i32, i32* %first.addr, align 4
  %28 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.8 to i8*), i32 %26, i32 %27)
  %29 = call i64 @nish_arena_mark()
  %30 = call i8* @dirty(%struct.GlyphAtlas* %small)
  %31 = call i8* @nish_arena_keep(i64 %29, i8* %30)
  %32 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.9 to i8*), i8* %31, i8* bitcast ({ i64, [8 x i8] }* @.str.2 to i8*))
  %33 = load i32, i32* %upper.addr, align 4
  %34 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %small, i32 %33, i32 2, i32 1)
  store i32 %34, i32* %shifted.addr, align 4
  %35 = load i32, i32* %shifted.addr, align 4
  %36 = load i32, i32* %first.addr, align 4
  %37 = icmp ne i32 %35, %36
  %38 = call i1 @nish.Suite.eqBool(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.10 to i8*), i1 %37, i1 true)
  %39 = load i32, i32* %upper.addr, align 4
  %40 = load i32, i32* %shifted.addr, align 4
  %41 = call i1 @isThere(%struct.GlyphAtlas* %small, i32 %39, i32 2, i32 %40)
  %42 = call i1 @nish.Suite.eqBool(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.11 to i8*), i1 %41, i1 true)
  %43 = load i32, i32* %shifted.addr, align 4
  %44 = call i64 @nish_arena_mark()
  %45 = call i8* @where(%struct.GlyphAtlas* %small, i32 %43)
  %46 = call i8* @nish_arena_keep(i64 %44, i8* %45)
  %47 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.12 to i8*), i8* %46, i8* bitcast ({ i64, [11 x i8] }* @.str.13 to i8*))
  %48 = call i64 @nish_arena_mark()
  %49 = call i8* @dirty(%struct.GlyphAtlas* %small)
  %50 = call i8* @nish_arena_keep(i64 %48, i8* %49)
  %51 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.14 to i8*), i8* %50, i8* bitcast ({ i64, [11 x i8] }* @.str.15 to i8*))
  %52 = load i32, i32* %lower.addr, align 4
  %53 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %small, i32 %52, i32 0, i32 1)
  store i32 %53, i32* %low.addr, align 4
  %54 = load i32, i32* %low.addr, align 4
  %55 = call i64 @nish_arena_mark()
  %56 = call i8* @where(%struct.GlyphAtlas* %small, i32 %54)
  %57 = call i8* @nish_arena_keep(i64 %55, i8* %56)
  %58 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.16 to i8*), i8* %57, i8* bitcast ({ i64, [9 x i8] }* @.str.17 to i8*))
  %59 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %60 = call i32 @nish.Font.glyphOf(%struct.Font* %59, i32 46)
  %61 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %small, i32 %60, i32 0, i32 1)
  store i32 %61, i32* %dot.addr, align 4
  %62 = load i32, i32* %dot.addr, align 4
  %63 = call i64 @nish_arena_mark()
  %64 = call i8* @where(%struct.GlyphAtlas* %small, i32 %62)
  %65 = call i8* @nish_arena_keep(i64 %63, i8* %64)
  %66 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.18 to i8*), i8* %65, i8* bitcast ({ i64, [9 x i8] }* @.str.19 to i8*))
  %67 = call i64 @nish_arena_mark()
  %68 = call i8* @dirty(%struct.GlyphAtlas* %small)
  %69 = call i8* @nish_arena_keep(i64 %67, i8* %68)
  %70 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.20 to i8*), i8* %69, i8* bitcast ({ i64, [10 x i8] }* @.str.21 to i8*))
  %71 = load i32, i32* %upper.addr, align 4
  %72 = load i32, i32* %first.addr, align 4
  %73 = call i1 @isThere(%struct.GlyphAtlas* %small, i32 %71, i32 0, i32 %72)
  %74 = call i1 @nish.Suite.eqBool(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.22 to i8*), i1 %73, i1 true)
  %75 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %76 = call i32 @nish.Font.glyphOf(%struct.Font* %75, i32 32)
  %77 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %small, i32 %76, i32 0, i32 1)
  store i32 %77, i32* %space.addr, align 4
  %78 = load i32, i32* %space.addr, align 4
  %79 = call i64 @nish_arena_mark()
  %80 = call i8* @where(%struct.GlyphAtlas* %small, i32 %78)
  %81 = call i8* @nish_arena_keep(i64 %79, i8* %80)
  %82 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [48 x i8] }* @.str.23 to i8*), i8* %81, i8* bitcast ({ i64, [8 x i8] }* @.str.2 to i8*))
  %83 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %84 = call i32 @nish.Font.glyphOf(%struct.Font* %83, i32 32)
  %85 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %small, i32 %84, i32 0, i32 2)
  %86 = load i32, i32* %space.addr, align 4
  %87 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.24 to i8*), i32 %85, i32 %86)
  %88 = call i64 @nish_arena_mark()
  %89 = call i8* @dirty(%struct.GlyphAtlas* %small)
  %90 = call i8* @nish_arena_keep(i64 %88, i8* %89)
  %91 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.25 to i8*), i8* %90, i8* bitcast ({ i64, [8 x i8] }* @.str.2 to i8*))
  %92 = call i64 @nish_arena_mark()
  %93 = call i8* @where(%struct.GlyphAtlas* %small, i32 -1)
  %94 = call i8* @nish_arena_keep(i64 %92, i8* %93)
  %95 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.26 to i8*), i8* %94, i8* bitcast ({ i64, [8 x i8] }* @.str.2 to i8*))
  ret void
}

define internal void @refused(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(88) nocapture %small) #0 {
entry:
  %count.addr = alloca i32, align 4
  %huge.addr = alloca %struct.GlyphAtlas*, align 8
  %GlyphAtlas.obj = alloca %struct.GlyphAtlas, align 8
  %glyph.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.GlyphAtlas, %struct.GlyphAtlas* %small, i32 0, i32 0
  %1 = load %struct.Font*, %struct.Font** %0, align 8, !tbaa !29
  %2 = getelementptr inbounds %struct.Font, %struct.Font* %1, i32 0, i32 7
  %3 = load i32, i32* %2, align 4, !tbaa !43
  store i32 %3, i32* %count.addr, align 4
  %4 = load i32, i32* %count.addr, align 4
  %5 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %small, i32 %4, i32 0, i32 2)
  %6 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.27 to i8*), i32 %5, i32 -1)
  %7 = getelementptr inbounds %struct.GlyphAtlas, %struct.GlyphAtlas* %small, i32 0, i32 2
  %8 = load %struct.Coverage*, %struct.Coverage** %7, align 8, !tbaa !44
  %9 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %8, i32 0, i32 4
  %10 = load i32, i32* %9, align 4, !tbaa !26
  %11 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.28 to i8*), i32 %10, i32 0)
  %12 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %small, i32 1, i32 0, i32 2)
  %13 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %small, i32 -1, i32 0, i32 2)
  %14 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.29 to i8*), i32 %13, i32 -1)
  %15 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %small, i32 1, i32 4, i32 2)
  %16 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.30 to i8*), i32 %15, i32 -1)
  %17 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %small, i32 1, i32 -1, i32 2)
  %18 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.29 to i8*), i32 %17, i32 -1)
  %19 = getelementptr inbounds %struct.GlyphAtlas, %struct.GlyphAtlas* %small, i32 0, i32 2
  %20 = load %struct.Coverage*, %struct.Coverage** %19, align 8, !tbaa !44
  %21 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %20, i32 0, i32 4
  %22 = load i32, i32* %21, align 4, !tbaa !26
  %23 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.31 to i8*), i32 %22, i32 0)
  %24 = getelementptr inbounds %struct.GlyphAtlas, %struct.GlyphAtlas* %small, i32 0, i32 0
  %25 = load %struct.Font*, %struct.Font** %24, align 8, !tbaa !29
  call void @nish.GlyphAtlas.constructor(%struct.GlyphAtlas* %GlyphAtlas.obj, %struct.Font* %25, double 0x4097700000000000)
  store %struct.GlyphAtlas* %GlyphAtlas.obj, %struct.GlyphAtlas** %huge.addr, align 8
  %26 = getelementptr inbounds %struct.GlyphAtlas, %struct.GlyphAtlas* %small, i32 0, i32 0
  %27 = load %struct.Font*, %struct.Font** %26, align 8, !tbaa !29
  %28 = call i32 @nish.Font.glyphOf(%struct.Font* %27, i32 77)
  store i32 %28, i32* %glyph.addr, align 4
  %29 = load %struct.GlyphAtlas*, %struct.GlyphAtlas** %huge.addr, align 8
  %30 = load i32, i32* %glyph.addr, align 4
  %31 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %29, i32 %30, i32 0, i32 1)
  %32 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [43 x i8] }* @.str.32 to i8*), i32 %31, i32 -1)
  %33 = load %struct.GlyphAtlas*, %struct.GlyphAtlas** %huge.addr, align 8
  %34 = getelementptr inbounds %struct.GlyphAtlas, %struct.GlyphAtlas* %33, i32 0, i32 2
  %35 = load %struct.Coverage*, %struct.Coverage** %34, align 8, !tbaa !44
  %36 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %35, i32 0, i32 4
  %37 = load i32, i32* %36, align 4, !tbaa !26
  %38 = icmp sgt i32 %37, 1024
  %39 = call i1 @nish.Suite.eqBool(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.33 to i8*), i1 %38, i1 true)
  %40 = load %struct.GlyphAtlas*, %struct.GlyphAtlas** %huge.addr, align 8
  %41 = call i64 @nish_arena_mark()
  %42 = call i8* @dirty(%struct.GlyphAtlas* %40)
  %43 = call i8* @nish_arena_keep(i64 %41, i8* %42)
  %44 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [10 x i8] }* @.str.34 to i8*), i8* %43, i8* bitcast ({ i64, [8 x i8] }* @.str.2 to i8*))
  %45 = load %struct.GlyphAtlas*, %struct.GlyphAtlas** %huge.addr, align 8
  call void @nish.GlyphAtlas.reset(%struct.GlyphAtlas* %45, double 0x412E848000000000)
  %46 = load %struct.GlyphAtlas*, %struct.GlyphAtlas** %huge.addr, align 8
  %47 = load i32, i32* %glyph.addr, align 4
  %48 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %46, i32 %47, i32 0, i32 1)
  %49 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.35 to i8*), i32 %48, i32 -1)
  %50 = load %struct.GlyphAtlas*, %struct.GlyphAtlas** %huge.addr, align 8
  %51 = getelementptr inbounds %struct.GlyphAtlas, %struct.GlyphAtlas* %50, i32 0, i32 2
  %52 = load %struct.Coverage*, %struct.Coverage** %51, align 8, !tbaa !44
  %53 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %52, i32 0, i32 4
  %54 = load i32, i32* %53, align 4, !tbaa !26
  %55 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.36 to i8*), i32 %54, i32 0)
  ret void
}

define internal void @evicted(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(88) nocapture %atlas) #0 {
entry:
  %font.addr = alloca %struct.Font*, align 8
  %m.addr = alloca i32, align 4
  %h.addr = alloca i32, align 4
  %e.addr = alloca i32, align 4
  %first.addr = alloca i32, align 4
  %second.addr = alloca i32, align 4
  %quarter.addr = alloca i32, align 4
  %third.addr = alloca i32, align 4
  %quarter.addr.1 = alloca i32, align 4
  %next.addr = alloca i32, align 4
  %again.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.GlyphAtlas, %struct.GlyphAtlas* %atlas, i32 0, i32 0
  %1 = load %struct.Font*, %struct.Font** %0, align 8, !tbaa !29
  store %struct.Font* %1, %struct.Font** %font.addr, align 8
  call void @nish.GlyphAtlas.reset(%struct.GlyphAtlas* %atlas, double 0x4079000000000000)
  %2 = call i64 @nish_arena_mark()
  %3 = call i8* @dirty(%struct.GlyphAtlas* %atlas)
  %4 = call i8* @nish_arena_keep(i64 %2, i8* %3)
  %5 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.37 to i8*), i8* %4, i8* bitcast ({ i64, [14 x i8] }* @.str.38 to i8*))
  %6 = call double @nish.GlyphAtlas.size(%struct.GlyphAtlas* %atlas)
  %7 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [13 x i8] }* @.str.39 to i8*), double %6, double 0x4079000000000000)
  %8 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %9 = call i32 @nish.Font.glyphOf(%struct.Font* %8, i32 77)
  store i32 %9, i32* %m.addr, align 4
  %10 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %11 = call i32 @nish.Font.glyphOf(%struct.Font* %10, i32 72)
  store i32 %11, i32* %h.addr, align 4
  %12 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %13 = call i32 @nish.Font.glyphOf(%struct.Font* %12, i32 69)
  store i32 %13, i32* %e.addr, align 4
  %14 = load i32, i32* %m.addr, align 4
  %15 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %atlas, i32 %14, i32 0, i32 1)
  store i32 %15, i32* %first.addr, align 4
  %16 = load i32, i32* %first.addr, align 4
  %17 = call i64 @nish_arena_mark()
  %18 = call i8* @where(%struct.GlyphAtlas* %atlas, i32 %16)
  %19 = call i8* @nish_arena_keep(i64 %17, i8* %18)
  %20 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.40 to i8*), i8* %19, i8* bitcast ({ i64, [12 x i8] }* @.str.41 to i8*))
  %21 = load i32, i32* %m.addr, align 4
  %22 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %atlas, i32 %21, i32 1, i32 1)
  %23 = load i32, i32* %m.addr, align 4
  %24 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %atlas, i32 %23, i32 2, i32 1)
  %25 = load i32, i32* %h.addr, align 4
  %26 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %atlas, i32 %25, i32 0, i32 2)
  store i32 %26, i32* %second.addr, align 4
  %27 = load i32, i32* %second.addr, align 4
  %28 = call i64 @nish_arena_mark()
  %29 = call i8* @where(%struct.GlyphAtlas* %atlas, i32 %27)
  %30 = call i8* @nish_arena_keep(i64 %28, i8* %29)
  %31 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.42 to i8*), i8* %30, i8* bitcast ({ i64, [14 x i8] }* @.str.43 to i8*))
  store i32 1, i32* %quarter.addr, align 4
  br label %for.cond

for.cond:
  %32 = load i32, i32* %quarter.addr, align 4
  %33 = icmp slt i32 %32, 4
  br i1 %33, label %for.body, label %for.end

for.body:
  %34 = load i32, i32* %h.addr, align 4
  %35 = load i32, i32* %quarter.addr, align 4
  %36 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %atlas, i32 %34, i32 %35, i32 2)
  br label %for.inc

for.inc:
  %37 = load i32, i32* %quarter.addr, align 4
  %38 = add nsw i32 %37, 1
  store i32 %38, i32* %quarter.addr, align 4
  br label %for.cond

for.end:
  %39 = load i32, i32* %e.addr, align 4
  %40 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %atlas, i32 %39, i32 0, i32 3)
  store i32 %40, i32* %third.addr, align 4
  %41 = load i32, i32* %third.addr, align 4
  %42 = call i64 @nish_arena_mark()
  %43 = call i8* @where(%struct.GlyphAtlas* %atlas, i32 %41)
  %44 = call i8* @nish_arena_keep(i64 %42, i8* %43)
  %45 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [10 x i8] }* @.str.44 to i8*), i8* %44, i8* bitcast ({ i64, [14 x i8] }* @.str.45 to i8*))
  store i32 1, i32* %quarter.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %46 = load i32, i32* %quarter.addr.1, align 4
  %47 = icmp slt i32 %46, 4
  br i1 %47, label %for.body.1, label %for.end.1

for.body.1:
  %48 = load i32, i32* %e.addr, align 4
  %49 = load i32, i32* %quarter.addr.1, align 4
  %50 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %atlas, i32 %48, i32 %49, i32 3)
  br label %for.inc.1

for.inc.1:
  %51 = load i32, i32* %quarter.addr.1, align 4
  %52 = add nsw i32 %51, 1
  store i32 %52, i32* %quarter.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %53 = load i32, i32* %m.addr, align 4
  %54 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %atlas, i32 %53, i32 0, i32 4)
  %55 = load i32, i32* %first.addr, align 4
  %56 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.46 to i8*), i32 %54, i32 %55)
  %57 = call i64 @nish_arena_mark()
  %58 = call i8* @dirty(%struct.GlyphAtlas* %atlas)
  %59 = call i8* @nish_arena_keep(i64 %57, i8* %58)
  %60 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %61 = call i32 @nish.Font.glyphOf(%struct.Font* %60, i32 87)
  %62 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %atlas, i32 %61, i32 0, i32 4)
  store i32 %62, i32* %next.addr, align 4
  %63 = load i32, i32* %next.addr, align 4
  %64 = call i32 @nish.GlyphAtlas.y(%struct.GlyphAtlas* %atlas, i32 %63)
  %65 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [52 x i8] }* @.str.47 to i8*), i32 %64, i32 288)
  %66 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %67 = call i32 @nish.Font.glyphOf(%struct.Font* %66, i32 87)
  %68 = load i32, i32* %next.addr, align 4
  %69 = call i1 @isThere(%struct.GlyphAtlas* %atlas, i32 %67, i32 0, i32 %68)
  %70 = call i1 @nish.Suite.eqBool(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.48 to i8*), i1 %69, i1 true)
  %71 = load i32, i32* %m.addr, align 4
  %72 = load i32, i32* %first.addr, align 4
  %73 = call i1 @isThere(%struct.GlyphAtlas* %atlas, i32 %71, i32 0, i32 %72)
  %74 = call i1 @nish.Suite.eqBool(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.49 to i8*), i1 %73, i1 true)
  %75 = load i32, i32* %e.addr, align 4
  %76 = load i32, i32* %third.addr, align 4
  %77 = call i1 @isThere(%struct.GlyphAtlas* %atlas, i32 %75, i32 0, i32 %76)
  %78 = call i1 @nish.Suite.eqBool(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.50 to i8*), i1 %77, i1 true)
  %79 = load i32, i32* %h.addr, align 4
  %80 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %atlas, i32 %79, i32 0, i32 5)
  store i32 %80, i32* %again.addr, align 4
  %81 = load i32, i32* %h.addr, align 4
  %82 = load i32, i32* %again.addr, align 4
  %83 = call i1 @isThere(%struct.GlyphAtlas* %atlas, i32 %81, i32 0, i32 %82)
  %84 = call i1 @nish.Suite.eqBool(%struct.Suite* %t, i8* bitcast ({ i64, [42 x i8] }* @.str.51 to i8*), i1 %83, i1 true)
  ret void
}

define internal void @full(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(88) nocapture %atlas) #0 {
entry:
  %font.addr = alloca %struct.Font*, align 8
  %last.addr = alloca i32, align 4
  %held.addr = alloca i32, align 4
  %code.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.GlyphAtlas, %struct.GlyphAtlas* %atlas, i32 0, i32 0
  %1 = load %struct.Font*, %struct.Font** %0, align 8, !tbaa !29
  store %struct.Font* %1, %struct.Font** %font.addr, align 8
  call void @nish.GlyphAtlas.reset(%struct.GlyphAtlas* %atlas, double 0x4079000000000000)
  store i32 0, i32* %last.addr, align 4
  store i32 0, i32* %held.addr, align 4
  store i32 65, i32* %code.addr, align 4
  br label %for.cond

for.cond:
  %2 = load i32, i32* %code.addr, align 4
  %3 = icmp slt i32 %2, 91
  br i1 %3, label %land.rhs, label %land.end

land.rhs:
  %4 = load i32, i32* %last.addr, align 4
  %5 = icmp sge i32 %4, 0
  br label %land.end

land.end:
  %6 = phi i1 [ false, %for.cond ], [ %5, %land.rhs ]
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %8 = load i32, i32* %code.addr, align 4
  %9 = call i32 @nish.Font.glyphOf(%struct.Font* %7, i32 %8)
  %10 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %atlas, i32 %9, i32 0, i32 7)
  store i32 %10, i32* %last.addr, align 4
  %11 = load i32, i32* %held.addr, align 4
  %12 = load i32, i32* %last.addr, align 4
  %13 = icmp sge i32 %12, 0
  br i1 %13, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %14 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  %15 = add nsw i32 %11, %14
  store i32 %15, i32* %held.addr, align 4
  br label %for.inc

for.inc:
  %16 = load i32, i32* %code.addr, align 4
  %17 = add nsw i32 %16, 1
  store i32 %17, i32* %code.addr, align 4
  br label %for.cond

for.end:
  %18 = load i32, i32* %last.addr, align 4
  %19 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [42 x i8] }* @.str.52 to i8*), i32 %18, i32 -1)
  %20 = load i32, i32* %held.addr, align 4
  %21 = icmp sgt i32 %20, 8
  %22 = call i1 @nish.Suite.eqBool(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.53 to i8*), i1 %21, i1 true)
  %23 = getelementptr inbounds %struct.GlyphAtlas, %struct.GlyphAtlas* %atlas, i32 0, i32 2
  %24 = load %struct.Coverage*, %struct.Coverage** %23, align 8, !tbaa !44
  %25 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %24, i32 0, i32 4
  %26 = load i32, i32* %25, align 4, !tbaa !26
  %27 = icmp sgt i32 %26, 100
  %28 = call i1 @nish.Suite.eqBool(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.54 to i8*), i1 %27, i1 true)
  %29 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %30 = call i32 @nish.Font.glyphOf(%struct.Font* %29, i32 90)
  %31 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %atlas, i32 %30, i32 0, i32 8)
  %32 = icmp sge i32 %31, 0
  %33 = call i1 @nish.Suite.eqBool(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.55 to i8*), i1 %32, i1 true)
  ret void
}

define internal void @tall(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(88) nocapture %atlas) #0 {
entry:
  %font.addr = alloca %struct.Font*, align 8
  %dash.addr = alloca i32, align 4
  %wide.addr = alloca i32, align 4
  %quarter.addr = alloca i32, align 4
  %j.addr = alloca i32, align 4
  %place.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.GlyphAtlas, %struct.GlyphAtlas* %atlas, i32 0, i32 0
  %1 = load %struct.Font*, %struct.Font** %0, align 8, !tbaa !29
  store %struct.Font* %1, %struct.Font** %font.addr, align 8
  call void @nish.GlyphAtlas.reset(%struct.GlyphAtlas* %atlas, double 0x4085E00000000000)
  %2 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %3 = call i32 @nish.Font.glyphOf(%struct.Font* %2, i32 45)
  store i32 %3, i32* %dash.addr, align 4
  %4 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %5 = call i32 @nish.Font.glyphOf(%struct.Font* %4, i32 8212)
  store i32 %5, i32* %wide.addr, align 4
  store i32 0, i32* %quarter.addr, align 4
  br label %for.cond

for.cond:
  %6 = load i32, i32* %quarter.addr, align 4
  %7 = icmp slt i32 %6, 4
  br i1 %7, label %for.body, label %for.end

for.body:
  %8 = load i32, i32* %dash.addr, align 4
  %9 = load i32, i32* %quarter.addr, align 4
  %10 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %atlas, i32 %8, i32 %9, i32 1)
  %11 = load i32, i32* %wide.addr, align 4
  %12 = load i32, i32* %quarter.addr, align 4
  %13 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %atlas, i32 %11, i32 %12, i32 1)
  %14 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %15 = call i32 @nish.Font.glyphOf(%struct.Font* %14, i32 95)
  %16 = load i32, i32* %quarter.addr, align 4
  %17 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %atlas, i32 %15, i32 %16, i32 1)
  br label %for.inc

for.inc:
  %18 = load i32, i32* %quarter.addr, align 4
  %19 = add nsw i32 %18, 1
  store i32 %19, i32* %quarter.addr, align 4
  br label %for.cond

for.end:
  %20 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %21 = call i32 @nish.Font.glyphOf(%struct.Font* %20, i32 65)
  %22 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %atlas, i32 %21, i32 0, i32 1)
  %23 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %24 = call i32 @nish.Font.glyphOf(%struct.Font* %23, i32 106)
  store i32 %24, i32* %j.addr, align 4
  %25 = load i32, i32* %j.addr, align 4
  %26 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %atlas, i32 %25, i32 0, i32 1)
  %27 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [44 x i8] }* @.str.56 to i8*), i32 %26, i32 -1)
  %28 = call i64 @nish_arena_mark()
  %29 = call i8* @dirty(%struct.GlyphAtlas* %atlas)
  %30 = call i8* @nish_arena_keep(i64 %28, i8* %29)
  %31 = load i32, i32* %j.addr, align 4
  %32 = call i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* %atlas, i32 %31, i32 0, i32 2)
  store i32 %32, i32* %place.addr, align 4
  %33 = load i32, i32* %place.addr, align 4
  %34 = call i32 @nish.GlyphAtlas.x(%struct.GlyphAtlas* %atlas, i32 %33)
  %35 = call i8* @nish_str_from_i32(i32 %34)
  %36 = call i8* @nish_str_concat(i8* %35, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %37 = load i32, i32* %place.addr, align 4
  %38 = call i32 @nish.GlyphAtlas.y(%struct.GlyphAtlas* %atlas, i32 %37)
  %39 = call i8* @nish_str_from_i32(i32 %38)
  %40 = call i8* @nish_str_concat(i8* %36, i8* %39)
  %41 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.57 to i8*), i8* %40, i8* bitcast ({ i64, [4 x i8] }* @.str.58 to i8*))
  %42 = load i32, i32* %j.addr, align 4
  %43 = load i32, i32* %place.addr, align 4
  %44 = call i1 @isThere(%struct.GlyphAtlas* %atlas, i32 %42, i32 0, i32 %43)
  %45 = call i1 @nish.Suite.eqBool(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.59 to i8*), i1 %44, i1 true)
  %46 = call i64 @nish_arena_mark()
  %47 = call i8* @dirty(%struct.GlyphAtlas* %atlas)
  %48 = call i8* @nish_arena_keep(i64 %46, i8* %47)
  %49 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.60 to i8*), i8* %48, i8* bitcast ({ i64, [14 x i8] }* @.str.38 to i8*))
  %50 = getelementptr inbounds %struct.GlyphAtlas, %struct.GlyphAtlas* %atlas, i32 0, i32 1
  %51 = load %struct.nish_array*, %struct.nish_array** %50, align 8, !tbaa !38
  %52 = mul nsw i32 1023, 1024
  %53 = sext i32 %52 to i64
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 0
  %55 = load i64, i64* %54, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %56 = icmp ult i64 %53, %55
  br i1 %56, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %53, i64 %55)
  unreachable

bounds.ok:
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 2
  %58 = load i8*, i8** %57, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %59 = bitcast i8* %58 to i8*
  %60 = getelementptr inbounds i8, i8* %59, i64 %53
  %61 = load i8, i8* %60, align 1, !alias.scope !14, !noalias !13, !tbaa !40
  %62 = zext i8 %61 to i32
  %63 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.61 to i8*), i32 %62, i32 0)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %Suite.obj = alloca %struct.Suite, align 8
  %font.addr = alloca %struct.Font*, align 8
  %atlas.addr = alloca %struct.GlyphAtlas*, align 8
  %GlyphAtlas.obj = alloca %struct.GlyphAtlas, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [17 x i8] }* @.str.62 to i8*))
  store %struct.Suite* %Suite.obj, %struct.Suite** %t.addr, align 8
  %0 = call %struct.Font* @fixture()
  store %struct.Font* %0, %struct.Font** %font.addr, align 8
  %1 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %2 = icmp eq %struct.Font* %1, null
  br i1 %2, label %if.then, label %if.end

if.then:
  %3 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %4 = call i1 @nish.Suite.fail(%struct.Suite* %3, i8* bitcast ({ i64, [17 x i8] }* @.str.63 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.64 to i8*))
  %5 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %6 = call i32 @nish.Suite.done(%struct.Suite* %5)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %6

if.end:
  %7 = load %struct.Font*, %struct.Font** %font.addr, align 8
  call void @nish.GlyphAtlas.constructor(%struct.GlyphAtlas* %GlyphAtlas.obj, %struct.Font* %7, double 0x4030000000000000)
  store %struct.GlyphAtlas* %GlyphAtlas.obj, %struct.GlyphAtlas** %atlas.addr, align 8
  %8 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %9 = load %struct.GlyphAtlas*, %struct.GlyphAtlas** %atlas.addr, align 8
  call void @places(%struct.Suite* %8, %struct.GlyphAtlas* %9)
  %10 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %11 = load %struct.GlyphAtlas*, %struct.GlyphAtlas** %atlas.addr, align 8
  call void @refused(%struct.Suite* %10, %struct.GlyphAtlas* %11)
  %12 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %13 = load %struct.GlyphAtlas*, %struct.GlyphAtlas** %atlas.addr, align 8
  call void @evicted(%struct.Suite* %12, %struct.GlyphAtlas* %13)
  %14 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %15 = load %struct.GlyphAtlas*, %struct.GlyphAtlas** %atlas.addr, align 8
  call void @full(%struct.Suite* %14, %struct.GlyphAtlas* %15)
  %16 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %17 = load %struct.GlyphAtlas*, %struct.GlyphAtlas** %atlas.addr, align 8
  call void @tall(%struct.Suite* %16, %struct.GlyphAtlas* %17)
  %18 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %19 = call i32 @nish.Suite.done(%struct.Suite* %18)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %19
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
attributes #5 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #6 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!45, !46, !47, !48, !49}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"double", !1, i64 0}
!4 = !{!"i32", !1, i64 0}
!5 = !{!"GlyphAtlas", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !2, i64 48, !3, i64 56, !4, i64 64, !4, i64 68, !4, i64 72, !4, i64 76, !4, i64 80, !4, i64 84}
!6 = !{!5, !4, i64 72}
!7 = !{!5, !4, i64 76}
!8 = !{!5, !4, i64 80}
!9 = !{!5, !4, i64 84}
!10 = !{!"nish array"}
!11 = !{!"header", !10}
!12 = !{!"elements", !10}
!13 = !{!11}
!14 = !{!12}
!15 = !{!"header i64", !1, i64 0}
!16 = !{!"header ptr", !1, i64 0}
!17 = !{!"array header", !15, i64 0, !15, i64 8, !16, i64 16}
!18 = !{!17, !15, i64 0}
!19 = !{!17, !15, i64 8}
!20 = !{!17, !16, i64 16}
!21 = !{!"Coverage", !2, i64 0, !2, i64 8, !4, i64 16, !4, i64 20, !4, i64 24, !4, i64 28, !3, i64 32}
!22 = !{!21, !2, i64 0}
!23 = !{!21, !2, i64 8}
!24 = !{!21, !4, i64 16}
!25 = !{!21, !4, i64 20}
!26 = !{!21, !4, i64 24}
!27 = !{!21, !4, i64 28}
!28 = !{!21, !3, i64 32}
!29 = !{!5, !2, i64 0}
!30 = !{!"Outline", !4, i64 0, !4, i64 4, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !4, i64 40}
!31 = !{!30, !4, i64 0}
!32 = !{!30, !4, i64 4}
!33 = !{!30, !2, i64 8}
!34 = !{!30, !2, i64 16}
!35 = !{!30, !2, i64 24}
!36 = !{!30, !2, i64 32}
!37 = !{!30, !4, i64 40}
!38 = !{!5, !2, i64 8}
!39 = !{!"element i8", !1, i64 0}
!40 = !{!39, !39, i64 0}
!41 = !{!"i1", !1, i64 0}
!42 = !{!"Font", !2, i64 0, !2, i64 8, !2, i64 16, !4, i64 24, !4, i64 28, !4, i64 32, !4, i64 36, !4, i64 40, !4, i64 44, !4, i64 48, !4, i64 52, !4, i64 56, !4, i64 60, !4, i64 64, !41, i64 68, !41, i64 69, !41, i64 70}
!43 = !{!42, !4, i64 40}
!44 = !{!5, !2, i64 16}
!45 = !{i32 8, !"cf-protection-branch", i32 1}
!46 = !{i32 8, !"cf-protection-return", i32 1}
!47 = !{i32 8, !"branch-target-enforcement", i32 1}
!48 = !{i32 8, !"sign-return-address", i32 1}
!49 = !{i32 4, !"probe-stack", !"inline-asm"}
