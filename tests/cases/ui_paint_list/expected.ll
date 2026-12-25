%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.DisplayList = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.Picture = type { %struct.nish_array*, i32, i32 }
%struct.Shape = type { double, double, double, double, double, double, double, double }
%struct.CpuPainter = type { %struct.Framebuffer*, i32, i32, %struct.nish_array*, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, i32, i32, %struct.nish_array*, i32, double, i32, i32, i32, i32, double, double, double, double, %struct.Round*, %struct.Round* }
%struct.Framebuffer = type { i32, i32, %struct.nish_array*, i32 }
%struct.Round = type { double, double, double, double, double, double, double, double, i32, i32 }
%struct.Paint = type { %struct.Ui*, %struct.DisplayList*, i32, i32, i32, i32, %struct.DisplayList*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Shape*, double, double, double, double, double, double, i32, i32, i32, i32 }
%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Layout*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.nish_array*, i32, i32, double, %struct.nish_array*, %struct.Ui* }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1, i1 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Bound = type { i32, %struct.Effect* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Dirty = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Layout*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, i32, i1, i1 }
%struct.Layout = type { i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Measured*, double, double, double, double, double, double, double, double, %struct.nish_array*, i32, i32, i32, i1, i1 }
%struct.Store$$Binding$i32 = type { %struct.Rt*, i32, %struct.Cells$$Binding$i32$i32*, %struct.Cells$$Binding$i32$f64*, %struct.Cells$$Binding$i32$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$f64 = type { %struct.Rt*, i32, %struct.Cells$$Binding$f64$i32*, %struct.Cells$$Binding$f64$f64*, %struct.Cells$$Binding$f64$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$bool = type { %struct.Rt*, i32, %struct.Cells$$Binding$bool$i32*, %struct.Cells$$Binding$bool$f64*, %struct.Cells$$Binding$bool$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$$TextBuf = type { %struct.Rt*, i32, %struct.Cells$$Binding$$TextBuf$i32*, %struct.Cells$$Binding$$TextBuf$f64*, %struct.Cells$$Binding$$TextBuf$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$$TextBuf$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$$TextBuf$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$$TextBuf$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$$TextBuf = type { %struct.UiNode*, i32, %struct.Ref$$TextBuf*, i1 }
%struct.RasterParticles = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.RasterTrail = type { %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.Cells$$Binding$bool$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$bool$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$bool$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$bool = type { %struct.UiNode*, i32, %struct.Ref$bool*, i1 }
%struct.Cells$$Binding$f64$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$f64$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$f64$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$f64 = type { %struct.UiNode*, i32, %struct.Ref$f64*, i1 }
%struct.Cells$$Binding$i32$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$i32$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$i32$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$i32 = type { %struct.UiNode*, i32, %struct.Ref$i32*, i1 }
%struct.Frame = type { %struct.UiNode*, double, double, double, double, double, double, double, double, i32, i32, i32, i32, i1 }
%struct.Measured = type { double, double, double }
%struct.nish_result.void.str = type { i1, i8* }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"NaN is 0, and an infinity a finite number\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"so is an infinite width, and a negative height is 0\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a colour is opaque\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"a box with square corners is a rect\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"and one with a round corner is not\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"an opacity is from 0 to 1\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"an op that is not there has no numbers\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"nor a picture, nor a byte\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"after clear\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"one\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"two\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"after a clear of text\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"after cut\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [53 x i8] } { i64 52, [53 x i8] c"an op made where another was has none of its numbers\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a stop needs an op\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"which is a gradient\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a gradient with no stop draws nothing\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"it has room for four\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"and one before the last is moved to it\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"one after the end is at the end\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a fifth is refused\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"one stop is a colour\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [53 x i8] } { i64 52, [53 x i8] c"a clip and an opacity that end too early are ignored\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"nothing shows at no opacity\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"and what a list leaves open ends with it\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"for a clear as well\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"nothing shows in a clip with no area\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"a hundred clips and opacities are kept apart\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"an image with fewer pixels than its size draws nothing\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"one at its own size is copied\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"and nothing next to it\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"two images of one picture are the same\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"and of two pictures are not\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ten\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [61 x i8] } { i64 60, [61 x i8] c"runs of the same text are the same, wherever their bytes are\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"and a second run of other text is not\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"a painter with no size has no pixels\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a negative size is refused\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"one with no area has no pixels\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"it can be made larger later\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"the same size keeps the pixels\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"and so does a refused one\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a limit is cut to the picture\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"and holds what is drawn\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"ui_paint_list\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c", an op has no number, colour or kind\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c", it has no picture and its text no bytes\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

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
declare void @nish.DisplayList.clear(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture) #2
declare noundef double @nish.DisplayList.num(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.DisplayList.colour(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.DisplayList.kind(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef align 8 %struct.Picture* @nish.DisplayList.picture(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef i8 @nish.DisplayList.byte(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare void @nish.DisplayList.fill(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, i32 noundef) #2
declare void @nish.DisplayList.border(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef, i32 noundef) #2
declare void @nish.DisplayList.gradient(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef) #2
declare noundef zeroext i1 @nish.DisplayList.stop(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, double noundef, i32 noundef) #2
declare void @nish.DisplayList.shadow(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, i32 noundef) #2
declare void @nish.DisplayList.arc(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, double noundef, double noundef, double noundef, double noundef, double noundef, double noundef, i32 noundef) #2
declare void @nish.DisplayList.glyphs(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, double noundef, double noundef, double noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.DisplayList.run(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, double noundef, double noundef, double noundef, i32 noundef) #2
declare void @nish.DisplayList.glyph(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, i8 noundef) #2
declare void @nish.DisplayList.image(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.Picture* noundef nonnull align 8 dereferenceable(16)) #2
declare void @nish.DisplayList.pushClip(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #2
declare void @nish.DisplayList.popClip(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture) #2
declare void @nish.DisplayList.pushOpacity(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, double noundef) #2
declare void @nish.DisplayList.popOpacity(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture) #2
declare void @nish.DisplayList.move(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.DisplayList.append(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.DisplayList.same(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare void @nish.DisplayList.cut(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.DisplayList.retype(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.DisplayList.put(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare void @nish.DisplayList.dye(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.DisplayList.add(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef i32 @nish.DisplayList.shape(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #2
declare noundef i32 @nish.opaque(i32 noundef) #4
declare void @nish.Picture.constructor(%struct.Picture* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.place(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #2
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.round(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef) #2
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.corners(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #2
declare void @nish.CpuPainter.constructor(%struct.CpuPainter* noundef nonnull noalias align 8 dereferenceable(152) nocapture) #0
declare noundef zeroext i1 @nish.CpuPainter.resize(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.CpuPainter.pixel(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.CpuPainter.limit(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #2
declare void @nish.CpuPainter.clear(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.draw(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture) #0
declare void @nish.CpuPainter.repaint(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture) #0
declare void @nish.CpuPainter.unwind(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture) #2
declare void @nish.CpuPainter.run(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.CpuPainter.op(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.pushClip(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare void @nish.CpuPainter.popClip(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture) #2
declare void @nish.CpuPainter.pushOpacity(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, double noundef) #2
declare void @nish.CpuPainter.popOpacity(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture) #2
declare void @nish.CpuPainter.dye(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef) #2
declare void @nish.CpuPainter.bounds(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, double noundef, double noundef, double noundef, double noundef) #2
declare void @nish.CpuPainter.box(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef) #2
declare noundef double @nish.CpuPainter.through(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(152) nocapture, double noundef, double noundef) #3
declare void @nish.CpuPainter.blend(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef i32 @nish.CpuPainter.place(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.CpuPainter.solid(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare void @nish.CpuPainter.drawFill(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.fillOuter(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(152) nocapture) #0
declare void @nish.CpuPainter.edge(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.CpuPainter.drawBorder(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.side(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.CpuPainter.drawGradient(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.between(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare void @nish.CpuPainter.drawShadow(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.drawArc(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.drawGlyphs(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare noundef double @nish.CpuPainter.inkIn(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef, double noundef, double noundef, double noundef) #1
declare void @nish.CpuPainter.drawImage(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.sample(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, double noundef, double noundef) #2
declare void @nish.CpuPainter.take(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, double noundef, double noundef, double noundef) #2
declare void @nish.Framebuffer.constructor(%struct.Framebuffer* noundef nonnull noalias align 8 dereferenceable(24) nocapture) #2
declare noundef i32 @nish.Framebuffer.pixelWidth(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef i32 @nish.Framebuffer.pixelHeight(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.Framebuffer.pixelData(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.nish_result.void.str* @nish.Framebuffer.tryResize(%struct.Framebuffer* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Framebuffer.hold(%struct.Framebuffer* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef) #0
declare void @nish.Framebuffer.set(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Framebuffer.get(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Framebuffer.fill(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef) #2
declare void @nish.Framebuffer.clear(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare void @nish.Round.load(%struct.Round* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare void @nish.Round.inside(%struct.Round* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef, double noundef, double noundef, double noundef) #2
declare noundef zeroext i1 @nish.Round.isEmpty(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Round.isSharp(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #1
declare noundef double @nish.Round.coverage(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef, double noundef) #1
declare void @nish.Round.span(%struct.Round* noundef nonnull align 8 dereferenceable(72) nocapture, double noundef, i32 noundef, i32 noundef) #2
declare noundef double @nish.Round.leftAt(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef) #1
declare noundef double @nish.Round.rightAt(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef) #1
declare void @nish.Paint.constructor(%struct.Paint* noundef nonnull noalias align 8 dereferenceable(152) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(96)) #2
declare void @nish.Paint.update(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare noundef i32 @nish.Paint.damageLeft(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #1
declare noundef i32 @nish.Paint.damageTop(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #1
declare noundef i32 @nish.Paint.damageRight(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #1
declare noundef i32 @nish.Paint.damageBottom(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #1
declare void @nish.Paint.walk(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef) #0
declare noundef i32 @nish.Paint.spanStart(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #1
declare noundef i32 @nish.Paint.spanLength(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #1
declare noundef i32 @nish.Paint.side(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Paint.word(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Paint.setWord(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef align 8 %struct.UiNode* @nish.Paint.unstack(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture) #2
declare void @nish.Paint.span(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Paint.whole(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture) #0
declare void @nish.Paint.hurt(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.Paint.hurtNode(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef) #0
declare void @nish.Paint.hurtTree(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare void @nish.Paint.begin(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture) #2
declare void @nish.Paint.restart(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture) #0
declare void @nish.Paint.reserve(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #0
declare void @nish.Paint.keep(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Paint.look(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #2
declare void @nish.Paint.renew(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare void @nish.Paint.pack(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture) #0
declare void @nish.Paint.build(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #2
declare void @nish.Paint.reach(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture, double noundef, double noundef, double noundef, double noundef) #2
declare void @nish.Ui.constructor(%struct.Ui* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), %struct.Ui* noundef align 8) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.Ui.row(%struct.Ui* noundef nonnull align 8 dereferenceable(96)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.Ui.column(%struct.Ui* noundef nonnull align 8 dereferenceable(96)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.Ui.text(%struct.Ui* noundef nonnull align 8 dereferenceable(96), i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.Ui.image(%struct.Ui* noundef nonnull align 8 dereferenceable(96), i32 noundef, i32 noundef) #0
declare void @nish.Ui.viewport(%struct.Ui* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.Ui.make(%struct.Ui* noundef nonnull align 8 dereferenceable(96), i1 noundef zeroext) #0
declare void @nish.UiNode.constructor(%struct.UiNode* noundef nonnull noalias align 8 dereferenceable(128) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(96), i1 noundef zeroext) #2
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.flexCol(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.flexRowReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.flexColReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.flexNowrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.justifyStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.justifyBetween(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.justifyAround(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.justifyEvenly(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.itemsStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.contentEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.contentBetween(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.contentAround(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.contentEvenly(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.selfAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.selfStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.selfStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.selfEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.selfCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.selfBaseline(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.basisAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.width(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.widthAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.height(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.heightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.minWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.minWidthAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.minHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.minHeightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.maxWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.maxWidthNone(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.maxHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.maxHeightNone(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.paddingLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.paddingTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.paddingRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.paddingBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.border(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.borderLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.borderTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.borderRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.borderBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginLeftAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginTopAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginRightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginBottomAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.relative(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.left(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.leftAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.top(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.topAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.right(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.rightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bottomAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.fontSize(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.color(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.background(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #2
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.checked(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #2
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.pressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #2
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.text(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.child(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.topmost(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindFlow(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindWrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindJustify(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindItems(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindContent(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindSelf(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindGrow(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindShrink(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBasis(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBasisPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMinWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMinWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMinHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMinHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMaxWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMaxWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMaxHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMaxHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindAspectRatio(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindGapX(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindGapY(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindPadding(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindPaddingLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindPaddingTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindPaddingRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindPaddingBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBorder(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBorderLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBorderTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBorderRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBorderBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMargin(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMarginLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMarginTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMarginRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMarginBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindAbsolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindFontSize(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindColor(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBackground(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindOpacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindChecked(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindPressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindI32(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindF64(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBool(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.take(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.isAbsolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.UiNode.put(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef, double noundef) #2
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.own(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.either(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, double noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.outer(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.inner(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.refuse(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #2
declare noundef zeroext i1 @nish.UiNode.follows(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i1 noundef zeroext) #2
declare void @nish.UiNode.hold(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16), i1 noundef zeroext) #0
declare void @nish.UiNode.showBytes(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.UiNode.isFixed(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #1
declare noundef double @nish.UiNode.x(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #1
declare noundef double @nish.UiNode.y(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #1
declare noundef double @nish.UiNode.w(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #1
declare noundef double @nish.UiNode.h(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #1
declare noundef i32 @nish.UiNode.glyphs(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #1
declare noundef i8 @nish.UiNode.glyph(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef) #1
declare noundef nonnull align 8 i8* @nish.UiNode.shown(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #0
declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.TextBuf.constructor(%struct.TextBuf* noundef nonnull noalias align 8 dereferenceable(16) nocapture) #2
declare void @nish.TextBuf.clear(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #2
declare noundef zeroext i1 @nish.TextBuf.take(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.TextBuf.edited(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare void @nish.TextBuf.ensure(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TextBuf.fits(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare void @nish.TextBuf.poke(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8 noundef) #2
declare void @nish.TextBuf.write(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.TextBuf.put(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i8 noundef) #0
declare void @nish.TextBuf.str(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.TextBuf.i32(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare void @nish.TextBuf.f64(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, double noundef) #0
declare void @nish.TextBuf.text(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef i8 @nish.TextBuf.byte(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #1
declare void @nish.TextBuf.shift(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.TextBuf.isEdge(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.TextBuf.splice(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 i8* @nish.TextBuf.toStr(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.TextBuf.moveOut(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #2
declare void @nish.Bound.constructor(%struct.Bound* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16)) #2
declare void @nish.Ref$i32.constructor(%struct.Ref$i32* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Ref$i32.live(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef i32 @nish.Ref$i32.get(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef i32 @nish.Ref$i32.peek(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$i32.dispose(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$f64.constructor(%struct.Ref$f64* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Ref$f64.live(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef double @nish.Ref$f64.get(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Ref$f64.peek(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i64, i64 } @nish.Ref$f64.read(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$f64.dispose(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$bool.constructor(%struct.Ref$bool* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Ref$bool.live(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.Ref$bool.get(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.peek(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$bool.read(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.dispose(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Rt.constructor(%struct.Rt* noundef nonnull noalias align 8 dereferenceable(288) nocapture) #0
declare void @nish.Rt.addColumns(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Rt.addStore(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.claim(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.freeListOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Rt.node(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Rt.slotOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef i32 @nish.Rt.kindOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef i32 @nish.Rt.storeOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef i32 @nish.Rt.genOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare void @nish.Rt.adopt(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Rt.canChange(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #1
declare noundef zeroext i1 @nish.Rt.computing(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #1
declare noundef zeroext i1 @nish.Rt.live(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Rt.link(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Rt.stamp(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Rt.stamped(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef i32 @nish.Rt.takeLink(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #2
declare noundef i32 @nish.Rt.unlink(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.unwatched(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.purge(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.propagate(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Rt.isReadThisRun(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Rt.shallowPropagate(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.notify(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.checkDirty(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.callStore(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.refresh(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.runEffect(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.settleDeps(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.runHandler(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.runBody(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.Rt.flush(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #0
declare void @nish.Rt.begin(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #2
declare void @nish.Rt.end(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #0
declare noundef zeroext i1 @nish.Rt.track(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.writable(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Rt.settle(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.changed(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.invalidate(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.enterScope(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Rt.leaveScope(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.closeScopes(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Rt.dropClosed(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #0
declare void @nish.Rt.forgetOwner(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.dispose(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Rt.disposeOwned(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.freeOne(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef i32 @nish.Rt.room(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #1
declare noundef zeroext i1 @nish.Rt.close(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #0
declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Dirty.constructor(%struct.Dirty* noundef nonnull noalias align 8 dereferenceable(80) nocapture, %struct.Layout* noundef nonnull align 8 dereferenceable(160)) #2
declare noundef zeroext i1 @nish.Dirty.content(%struct.Dirty* noundef nonnull align 8 dereferenceable(80) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef zeroext i1 @nish.Dirty.size(%struct.Dirty* noundef nonnull align 8 dereferenceable(80) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef zeroext i1 @nish.Dirty.paint(%struct.Dirty* noundef nonnull align 8 dereferenceable(80) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #2
declare void @nish.Dirty.ask(%struct.Dirty* noundef nonnull align 8 dereferenceable(80) nocapture) #2
declare void @nish.Dirty.frame(%struct.Dirty* noundef nonnull align 8 dereferenceable(80) nocapture) #0
declare void @nish.Dirty.layout(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #0
declare void @nish.Dirty.repaint(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #0
declare void @nish.Layout.constructor(%struct.Layout* noundef nonnull noalias align 8 dereferenceable(160) nocapture) #2
declare noundef i32 @nish.Layout.add(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef) #2
declare noundef double @nish.Layout.length(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.put(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef i32 @nish.Layout.choice(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.choose(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isSeen(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isFixed(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #1
declare void @nish.Layout.resize(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.box(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Layout.forget(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #2
declare noundef zeroext i1 @nish.Layout.isLaidOut(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isDone(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #1
declare void @nish.Layout.begin(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture) #2
declare void @nish.Layout.run(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.got(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Layout.keep(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.pixels(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef double @nish.Layout.before(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #1
declare noundef double @nish.Layout.edges(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #1
declare noundef double @nish.Layout.margin(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #1
declare noundef double @nish.Layout.inset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #1
declare noundef double @nish.Layout.margins(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Layout.autoMargins(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #1
declare noundef double @nish.Layout.clamp(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef, double noundef) #1
declare noundef zeroext i1 @nish.Layout.isRow(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isBack(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isOneLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.inFlow(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #1
declare noundef i32 @nish.Layout.alignOf(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #1
declare noundef zeroext i1 @nish.Layout.stretches(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(96) %struct.Frame* @nish.Layout.enter(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #2
declare void @nish.Layout.leave(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture) #2
declare noundef double @nish.Layout.widthIn(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef, double noundef) #2
declare noundef double @nish.Layout.fit(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef, double noundef) #2
declare noundef double @nish.Layout.byRatio(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef double @nish.Layout.contentHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #2
declare noundef double @nish.Layout.heightAt(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef, double noundef, double noundef, i1 noundef zeroext) #2
declare void @nish.Layout.answerWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #2
declare void @nish.Layout.answerHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef, double noundef) #0
declare void @nish.Layout.drain(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture) #0
declare void @nish.Layout.advance(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.Layout.ask(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, double noundef) #2
declare noundef double @nish.Layout.imageHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #1
declare noundef double @nish.Layout.imageWidth(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #1
declare void @nish.Layout.sumWidths(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.Layout.sumColumns(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef double @nish.Layout.share(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #2
declare noundef double @nish.Layout.givenHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.flow(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef zeroext i1 @nish.Layout.sizeItems(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare noundef double @nish.Layout.itemWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #2
declare noundef zeroext i1 @nish.Layout.sizeItem(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #2
declare noundef double @nish.Layout.within(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef double @nish.Layout.leastOf(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #2
declare noundef double @nish.Layout.lineLimit(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.breakLines(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.endLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Layout.lineEnd(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.flexLines(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Layout.flexLine(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef double @nish.Layout.weight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Layout.sizeAcross(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef double @nish.Layout.itemHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #2
declare noundef zeroext i1 @nish.Layout.isOnBaseline(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Layout.isFirm(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.findShared(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef double @nish.Layout.sizeLines(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.spread(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef, double noundef, i32 noundef, i1 noundef zeroext) #2
declare void @nish.Layout.alignLines(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext, double noundef) #0
declare void @nish.Layout.alignMain(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare void @nish.Layout.alignCross(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #0
declare noundef double @nish.Layout.offset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, double noundef, i1 noundef zeroext) #4
declare void @nish.Layout.findBaseline(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.settleAll(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.settle(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef, double noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Layout.settleAbsolute(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #2
declare noundef double @nish.Layout.between(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef double @nish.Layout.absoluteAt(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #2
declare void @nish.Layout.sizeTop(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare void @nish.Layout.snapAll(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare void @nish.Layout.snap(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #2
declare noundef double @nish.Layout.snapped(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, double noundef) #1
declare void @nish.Store$$Binding$i32.constructor(%struct.Store$$Binding$i32* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.Store$$Binding$i32.node(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$i32.computedI32(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$i32.computedF64(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$i32.computedBool(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$i32.computedStr(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$i32.spareText(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Store$$Binding$i32.act(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$i32.effect(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$i32.handler(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$i32.mine(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$i32.repoint(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxI32(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxF64(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxBool(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxStr(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.updateText(%struct.Store$$Binding$i32* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.update(%struct.Store$$Binding$i32* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.Store$$Binding$f64.constructor(%struct.Store$$Binding$f64* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.Store$$Binding$f64.node(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$f64.computedI32(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$f64.computedF64(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$f64.computedBool(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$f64.computedStr(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$f64.spareText(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Store$$Binding$f64.act(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$f64.effect(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$f64.handler(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$f64.mine(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$f64.repoint(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxI32(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxF64(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxBool(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxStr(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.updateText(%struct.Store$$Binding$f64* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.update(%struct.Store$$Binding$f64* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.Store$$Binding$bool.constructor(%struct.Store$$Binding$bool* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.Store$$Binding$bool.node(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$bool.computedI32(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$bool.computedF64(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$bool.computedBool(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$bool.computedStr(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$bool.spareText(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Store$$Binding$bool.act(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$bool.effect(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$bool.handler(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$bool.mine(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$bool.repoint(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxI32(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxF64(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxBool(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxStr(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.updateText(%struct.Store$$Binding$bool* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.update(%struct.Store$$Binding$bool* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.Store$$Binding$$TextBuf.constructor(%struct.Store$$Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.Store$$Binding$$TextBuf.node(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$$TextBuf.computedI32(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$$TextBuf.computedF64(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$$TextBuf.computedBool(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$$TextBuf.computedStr(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$$TextBuf.spareText(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Store$$Binding$$TextBuf.act(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$$TextBuf.effect(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$$TextBuf.handler(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.mine(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.repoint(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxI32(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxF64(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxBool(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxStr(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.updateText(%struct.Store$$Binding$$TextBuf* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.update(%struct.Store$$Binding$$TextBuf* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$$TextBuf$i32.make(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$i32.update(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$$TextBuf$f64.make(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$f64.update(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$$TextBuf$bool.make(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$bool.update(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$$TextBuf.constructor(%struct.Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #2
declare void @nish.RasterParticles.constructor(%struct.RasterParticles* noundef nonnull noalias align 8 dereferenceable(88) nocapture, i32 noundef) #2
declare noundef i32 @nish.RasterParticles.capacity(%struct.RasterParticles* noundef nonnull readonly align 8 dereferenceable(88) nocapture) #1
declare noundef i32 @nish.RasterParticles.live(%struct.RasterParticles* noundef nonnull readonly align 8 dereferenceable(88) nocapture) #1
declare void @nish.RasterParticles.clear(%struct.RasterParticles* noundef nonnull align 8 dereferenceable(88) nocapture) #2
declare noundef zeroext i1 @nish.RasterParticles.has(%struct.RasterParticles* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef) #1
declare void @nish.RasterTrail.constructor(%struct.RasterTrail* noundef nonnull noalias align 8 dereferenceable(24) nocapture, i32 noundef) #2
declare void @nish.RasterTrail.clear(%struct.RasterTrail* noundef nonnull align 8 dereferenceable(24) nocapture) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$bool$i32.make(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$bool$i32.update(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$bool$f64.make(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$bool$f64.update(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$bool$bool.make(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Binding$bool$bool.update(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$bool.constructor(%struct.Binding$bool* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$f64$i32.make(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$f64$i32.update(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$f64$f64.make(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$f64$f64.update(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$f64$bool.make(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Binding$f64$bool.update(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$f64.constructor(%struct.Binding$f64* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$i32$i32.make(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$i32$i32.update(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$i32$f64.make(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$i32$f64.update(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$i32$bool.make(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Binding$i32$bool.update(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$i32.constructor(%struct.Binding$i32* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare void @nish.Frame.constructor(%struct.Frame* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #2
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2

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

define internal noundef nonnull align 8 dereferenceable(152) %struct.CpuPainter* @drawn(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture %list) #0 {
entry:
  %painter.addr = alloca %struct.CpuPainter*, align 8
  %0 = call i8* @nish_alloc_struct(i64 152)
  %1 = bitcast i8* %0 to %struct.CpuPainter*
  call void @nish.CpuPainter.constructor(%struct.CpuPainter* %1)
  store %struct.CpuPainter* %1, %struct.CpuPainter** %painter.addr, align 8
  %2 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %3 = call i1 @nish.CpuPainter.resize(%struct.CpuPainter* %2, i32 16, i32 16)
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  call void @nish.CpuPainter.clear(%struct.CpuPainter* %4, i32 16777215)
  %5 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  call void @nish.CpuPainter.draw(%struct.CpuPainter* %5, %struct.DisplayList* %list)
  br label %if.end

if.end:
  %6 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  ret %struct.CpuPainter* %6
}

define internal noundef i32 @marked(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(152) nocapture %painter) #1 {
entry:
  %count.addr = alloca i32, align 4
  %y.addr = alloca i32, align 4
  %x.addr = alloca i32, align 4
  store i32 0, i32* %count.addr, align 4
  store i32 0, i32* %y.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %y.addr, align 4
  %1 = icmp slt i32 %0, 16
  br i1 %1, label %for.body, label %for.end

for.body:
  store i32 0, i32* %x.addr, align 4
  br label %for.cond.1

for.cond.1:
  %2 = load i32, i32* %x.addr, align 4
  %3 = icmp slt i32 %2, 16
  br i1 %3, label %for.body.1, label %for.end.1

for.body.1:
  %4 = load i32, i32* %x.addr, align 4
  %5 = load i32, i32* %y.addr, align 4
  %6 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %painter, i32 %4, i32 %5)
  %7 = icmp ne i32 %6, 16777215
  br i1 %7, label %land.rhs, label %land.end

land.rhs:
  %8 = load i32, i32* %count.addr, align 4
  %9 = icmp slt i32 %8, 1000
  br label %land.end

land.end:
  %10 = phi i1 [ false, %for.body.1 ], [ %9, %land.rhs ]
  br i1 %10, label %if.then, label %if.end

if.then:
  %11 = load i32, i32* %count.addr, align 4
  %12 = add nsw i32 %11, 1
  store i32 %12, i32* %count.addr, align 4
  br label %if.end

if.end:
  br label %for.inc.1

for.inc.1:
  %13 = load i32, i32* %x.addr, align 4
  %14 = add nsw i32 %13, 1
  store i32 %14, i32* %x.addr, align 4
  br label %for.cond.1

for.end.1:
  br label %for.inc

for.inc:
  %15 = load i32, i32* %y.addr, align 4
  %16 = add nsw i32 %15, 1
  store i32 %16, i32* %y.addr, align 4
  br label %for.cond

for.end:
  %17 = load i32, i32* %count.addr, align 4
  ret i32 %17
}

define internal void @numbers(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %s.addr = alloca %struct.Shape*, align 8
  %list.addr = alloca %struct.DisplayList*, align 8
  %nan.addr = alloca double, align 8
  %huge.addr = alloca double, align 8
  %0 = call i8* @nish_alloc_struct(i64 64)
  %1 = bitcast i8* %0 to %struct.Shape*
  %2 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 0
  store double 0x0000000000000000, double* %2, align 8, !tbaa !4
  %3 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 1
  store double 0x0000000000000000, double* %3, align 8, !tbaa !5
  %4 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 2
  store double 0x0000000000000000, double* %4, align 8, !tbaa !6
  %5 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 3
  store double 0x0000000000000000, double* %5, align 8, !tbaa !7
  %6 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 4
  store double 0x0000000000000000, double* %6, align 8, !tbaa !8
  %7 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 5
  store double 0x0000000000000000, double* %7, align 8, !tbaa !9
  %8 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 6
  store double 0x0000000000000000, double* %8, align 8, !tbaa !10
  %9 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 7
  store double 0x0000000000000000, double* %9, align 8, !tbaa !11
  store %struct.Shape* %1, %struct.Shape** %s.addr, align 8
  %10 = call i8* @nish_alloc_struct(i64 48)
  %11 = bitcast i8* %10 to %struct.DisplayList*
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 0, i64* %14, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 0, i64* %15, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* null, i8** %16, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %17 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 0
  store %struct.nish_array* %13, %struct.nish_array** %17, align 8, !tbaa !26
  %18 = call i8* @nish_alloc_struct(i64 24)
  %19 = bitcast i8* %18 to %struct.nish_array*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  store i64 0, i64* %20, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  store i64 0, i64* %21, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  store i8* null, i8** %22, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %23 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 1
  store %struct.nish_array* %19, %struct.nish_array** %23, align 8, !tbaa !27
  %24 = call i8* @nish_alloc_struct(i64 24)
  %25 = bitcast i8* %24 to %struct.nish_array*
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 0
  store i64 0, i64* %26, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 1
  store i64 0, i64* %27, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 2
  store i8* null, i8** %28, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %29 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 2
  store %struct.nish_array* %25, %struct.nish_array** %29, align 8, !tbaa !28
  %30 = call i8* @nish_alloc_struct(i64 24)
  %31 = bitcast i8* %30 to %struct.nish_array*
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  store i64 0, i64* %32, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 1
  store i64 0, i64* %33, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 2
  store i8* null, i8** %34, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %35 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 3
  store %struct.nish_array* %31, %struct.nish_array** %35, align 8, !tbaa !29
  %36 = call i8* @nish_alloc_struct(i64 24)
  %37 = bitcast i8* %36 to %struct.nish_array*
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 0
  store i64 0, i64* %38, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 1
  store i64 0, i64* %39, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 2
  store i8* null, i8** %40, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %41 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 4
  store %struct.nish_array* %37, %struct.nish_array** %41, align 8, !tbaa !30
  %42 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 5
  store i32 0, i32* %42, align 4, !tbaa !31
  %43 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 6
  store i32 0, i32* %43, align 4, !tbaa !32
  store %struct.DisplayList* %11, %struct.DisplayList** %list.addr, align 8
  %44 = fdiv double 0x0000000000000000, 0x0000000000000000
  store double %44, double* %nan.addr, align 8
  %45 = fdiv double 0x3FF0000000000000, 0x0000000000000000
  store double %45, double* %huge.addr, align 8
  %46 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %47 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %48 = load double, double* %nan.addr, align 8
  %49 = load double, double* %huge.addr, align 8
  %50 = fneg double %49
  %51 = load double, double* %huge.addr, align 8
  %52 = fneg double 0x4010000000000000
  %53 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %47, double %48, double %50, double %51, double %52)
  %54 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.fill(%struct.DisplayList* %46, %struct.Shape* %53, i32 %54)
  %55 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %56 = call double @nish.DisplayList.num(%struct.DisplayList* %55, i32 0, i32 0)
  %57 = fcmp oeq double %56, 0x0000000000000000
  br i1 %57, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %58 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %59 = call double @nish.DisplayList.num(%struct.DisplayList* %58, i32 0, i32 1)
  %60 = fneg double 0x4030000000000000
  %61 = fcmp olt double %59, %60
  br label %land.end.1

land.end.1:
  %62 = phi i1 [ false, %entry ], [ %61, %land.rhs.1 ]
  br i1 %62, label %land.rhs, label %land.end

land.rhs:
  %63 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %64 = call double @nish.DisplayList.num(%struct.DisplayList* %63, i32 0, i32 1)
  %65 = load double, double* %huge.addr, align 8
  %66 = fneg double %65
  %67 = fcmp ogt double %64, %66
  br label %land.end

land.end:
  %68 = phi i1 [ false, %land.end.1 ], [ %67, %land.rhs ]
  %69 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [42 x i8] }* @.str.0 to i8*), i1 %68)
  %70 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %71 = call double @nish.DisplayList.num(%struct.DisplayList* %70, i32 0, i32 2)
  %72 = fcmp ogt double %71, 0x4030000000000000
  br i1 %72, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %73 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %74 = call double @nish.DisplayList.num(%struct.DisplayList* %73, i32 0, i32 2)
  %75 = load double, double* %huge.addr, align 8
  %76 = fcmp olt double %74, %75
  br label %land.end.3

land.end.3:
  %77 = phi i1 [ false, %land.end ], [ %76, %land.rhs.3 ]
  br i1 %77, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %78 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %79 = call double @nish.DisplayList.num(%struct.DisplayList* %78, i32 0, i32 3)
  %80 = fcmp oeq double %79, 0x0000000000000000
  br label %land.end.2

land.end.2:
  %81 = phi i1 [ false, %land.end.3 ], [ %80, %land.rhs.2 ]
  %82 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [52 x i8] }* @.str.1 to i8*), i1 %81)
  %83 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %84 = call i32 @nish.DisplayList.colour(%struct.DisplayList* %83, i32 0, i32 0)
  %85 = icmp eq i32 %84, 4294901760
  %86 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.2 to i8*), i1 %85)
  %87 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %88 = call i32 @nish.DisplayList.kind(%struct.DisplayList* %87, i32 0)
  %89 = icmp eq i32 %88, 0
  %90 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.3 to i8*), i1 %89)
  %91 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %92 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %93 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %92, double 0x0000000000000000, double 0x0000000000000000, double 0x4020000000000000, double 0x4020000000000000)
  %94 = call %struct.Shape* @nish.Shape.corners(%struct.Shape* %93, double 0x0000000000000000, double 0x0000000000000000, double 0x0000000000000000, double 0x4000000000000000)
  %95 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.fill(%struct.DisplayList* %91, %struct.Shape* %94, i32 %95)
  %96 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %97 = call i32 @nish.DisplayList.kind(%struct.DisplayList* %96, i32 1)
  %98 = icmp eq i32 %97, 1
  %99 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.4 to i8*), i1 %98)
  %100 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.pushOpacity(%struct.DisplayList* %100, double 0x401C000000000000)
  %101 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %102 = fneg double 0x3FF0000000000000
  call void @nish.DisplayList.pushOpacity(%struct.DisplayList* %101, double %102)
  %103 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %104 = load double, double* %nan.addr, align 8
  call void @nish.DisplayList.pushOpacity(%struct.DisplayList* %103, double %104)
  %105 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %106 = call double @nish.DisplayList.num(%struct.DisplayList* %105, i32 2, i32 0)
  %107 = fcmp oeq double %106, 0x3FF0000000000000
  br i1 %107, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %108 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %109 = call double @nish.DisplayList.num(%struct.DisplayList* %108, i32 3, i32 0)
  %110 = fcmp oeq double %109, 0x0000000000000000
  br label %land.end.5

land.end.5:
  %111 = phi i1 [ false, %land.end.2 ], [ %110, %land.rhs.5 ]
  br i1 %111, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %112 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %113 = call double @nish.DisplayList.num(%struct.DisplayList* %112, i32 4, i32 0)
  %114 = fcmp oeq double %113, 0x0000000000000000
  br label %land.end.4

land.end.4:
  %115 = phi i1 [ false, %land.end.5 ], [ %114, %land.rhs.4 ]
  %116 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i1 %115)
  %117 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %118 = call double @nish.DisplayList.num(%struct.DisplayList* %117, i32 5, i32 0)
  %119 = fcmp oeq double %118, 0x0000000000000000
  br i1 %119, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %120 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %121 = call double @nish.DisplayList.num(%struct.DisplayList* %120, i32 -1, i32 0)
  %122 = fcmp oeq double %121, 0x0000000000000000
  br label %land.end.7

land.end.7:
  %123 = phi i1 [ false, %land.end.4 ], [ %122, %land.rhs.7 ]
  br i1 %123, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %124 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %125 = call i32 @nish.DisplayList.colour(%struct.DisplayList* %124, i32 9, i32 0)
  %126 = icmp eq i32 %125, 0
  br label %land.end.6

land.end.6:
  %127 = phi i1 [ false, %land.end.7 ], [ %126, %land.rhs.6 ]
  %128 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.6 to i8*), i1 %127)
  %129 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %130 = call %struct.Picture* @nish.DisplayList.picture(%struct.DisplayList* %129, i32 9)
  %131 = icmp eq %struct.Picture* %130, null
  br i1 %131, label %land.rhs.9, label %land.end.9

land.rhs.9:
  %132 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %133 = call %struct.Picture* @nish.DisplayList.picture(%struct.DisplayList* %132, i32 0)
  %134 = icmp eq %struct.Picture* %133, null
  br label %land.end.9

land.end.9:
  %135 = phi i1 [ false, %land.end.6 ], [ %134, %land.rhs.9 ]
  br i1 %135, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %136 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %137 = call i8 @nish.DisplayList.byte(%struct.DisplayList* %136, i32 0)
  %138 = icmp eq i8 %137, 0
  br label %land.end.8

land.end.8:
  %139 = phi i1 [ false, %land.end.9 ], [ %138, %land.rhs.8 ]
  %140 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.7 to i8*), i1 %139)
  ret void
}

define internal void @gone(%struct.Suite* noundef nonnull align 8 dereferenceable(32) %t) #0 {
entry:
  %s.addr = alloca %struct.Shape*, align 8
  %list.addr = alloca %struct.DisplayList*, align 8
  %none.addr = alloca %struct.nish_array*, align 8
  %last.addr = alloca { i32, [2 x i64] }, align 8
  %fills.addr = alloca { i32, [3 x i64] }, align 8
  %0 = call i8* @nish_alloc_struct(i64 64)
  %1 = bitcast i8* %0 to %struct.Shape*
  %2 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 0
  store double 0x0000000000000000, double* %2, align 8, !tbaa !4
  %3 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 1
  store double 0x0000000000000000, double* %3, align 8, !tbaa !5
  %4 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 2
  store double 0x0000000000000000, double* %4, align 8, !tbaa !6
  %5 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 3
  store double 0x0000000000000000, double* %5, align 8, !tbaa !7
  %6 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 4
  store double 0x0000000000000000, double* %6, align 8, !tbaa !8
  %7 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 5
  store double 0x0000000000000000, double* %7, align 8, !tbaa !9
  %8 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 6
  store double 0x0000000000000000, double* %8, align 8, !tbaa !10
  %9 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 7
  store double 0x0000000000000000, double* %9, align 8, !tbaa !11
  store %struct.Shape* %1, %struct.Shape** %s.addr, align 8
  %10 = call i8* @nish_alloc_struct(i64 48)
  %11 = bitcast i8* %10 to %struct.DisplayList*
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 0, i64* %14, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 0, i64* %15, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* null, i8** %16, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %17 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 0
  store %struct.nish_array* %13, %struct.nish_array** %17, align 8, !tbaa !26
  %18 = call i8* @nish_alloc_struct(i64 24)
  %19 = bitcast i8* %18 to %struct.nish_array*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  store i64 0, i64* %20, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  store i64 0, i64* %21, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  store i8* null, i8** %22, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %23 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 1
  store %struct.nish_array* %19, %struct.nish_array** %23, align 8, !tbaa !27
  %24 = call i8* @nish_alloc_struct(i64 24)
  %25 = bitcast i8* %24 to %struct.nish_array*
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 0
  store i64 0, i64* %26, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 1
  store i64 0, i64* %27, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 2
  store i8* null, i8** %28, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %29 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 2
  store %struct.nish_array* %25, %struct.nish_array** %29, align 8, !tbaa !28
  %30 = call i8* @nish_alloc_struct(i64 24)
  %31 = bitcast i8* %30 to %struct.nish_array*
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  store i64 0, i64* %32, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 1
  store i64 0, i64* %33, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 2
  store i8* null, i8** %34, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %35 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 3
  store %struct.nish_array* %31, %struct.nish_array** %35, align 8, !tbaa !29
  %36 = call i8* @nish_alloc_struct(i64 24)
  %37 = bitcast i8* %36 to %struct.nish_array*
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 0
  store i64 0, i64* %38, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 1
  store i64 0, i64* %39, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 2
  store i8* null, i8** %40, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %41 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 4
  store %struct.nish_array* %37, %struct.nish_array** %41, align 8, !tbaa !30
  %42 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 5
  store i32 0, i32* %42, align 4, !tbaa !31
  %43 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 6
  store i32 0, i32* %43, align 4, !tbaa !32
  store %struct.DisplayList* %11, %struct.DisplayList** %list.addr, align 8
  %44 = call i8* @nish_alloc_struct(i64 24)
  %45 = bitcast i8* %44 to %struct.nish_array*
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 0
  store i64 0, i64* %46, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 1
  store i64 0, i64* %47, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 2
  store i8* null, i8** %48, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  store %struct.nish_array* %45, %struct.nish_array** %none.addr, align 8
  %49 = insertvalue { i32, [2 x i64] } zeroinitializer, i32 1, 0
  %50 = ptrtoint %struct.Suite* %t to i64
  %51 = insertvalue { i32, [2 x i64] } %49, i64 %50, 1, 0
  %52 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %53 = ptrtoint %struct.DisplayList* %52 to i64
  %54 = insertvalue { i32, [2 x i64] } %51, i64 %53, 1, 1
  store { i32, [2 x i64] } %54, { i32, [2 x i64] }* %last.addr, align 8
  %55 = insertvalue { i32, [3 x i64] } zeroinitializer, i32 1, 0
  %56 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %57 = ptrtoint %struct.DisplayList* %56 to i64
  %58 = insertvalue { i32, [3 x i64] } %55, i64 %57, 1, 0
  %59 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %60 = ptrtoint %struct.Shape* %59 to i64
  %61 = insertvalue { i32, [3 x i64] } %58, i64 %60, 1, 1
  %62 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %63 = ptrtoint %struct.nish_array* %62 to i64
  %64 = insertvalue { i32, [3 x i64] } %61, i64 %63, 1, 2
  store { i32, [3 x i64] } %64, { i32, [3 x i64] }* %fills.addr, align 8
  %65 = load { i32, [3 x i64] }, { i32, [3 x i64] }* %fills.addr, align 8
  call void @$ref.0.fr0.void.0({ i32, [3 x i64] } %65)
  %66 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.clear(%struct.DisplayList* %66)
  %67 = load { i32, [2 x i64] }, { i32, [2 x i64] }* %last.addr, align 8
  call void @$ref.0.fr1.str.void.1({ i32, [2 x i64] } %67, i8* bitcast ({ i64, [12 x i8] }* @.str.8 to i8*))
  %68 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %69 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.glyphs(%struct.DisplayList* %68, double 0x3FF0000000000000, double 0x4000000000000000, double 0x4008000000000000, i32 %69, i8* bitcast ({ i64, [4 x i8] }* @.str.9 to i8*))
  %70 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %71 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.glyphs(%struct.DisplayList* %70, double 0x3FF0000000000000, double 0x4000000000000000, double 0x4008000000000000, i32 %71, i8* bitcast ({ i64, [4 x i8] }* @.str.10 to i8*))
  %72 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.clear(%struct.DisplayList* %72)
  %73 = load { i32, [2 x i64] }, { i32, [2 x i64] }* %last.addr, align 8
  call void @$ref.0.fr1.str.void.1({ i32, [2 x i64] } %73, i8* bitcast ({ i64, [22 x i8] }* @.str.11 to i8*))
  %74 = load { i32, [3 x i64] }, { i32, [3 x i64] }* %fills.addr, align 8
  call void @$ref.0.fr0.void.0({ i32, [3 x i64] } %74)
  %75 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.cut(%struct.DisplayList* %75, i32 1, i32 0)
  %76 = load { i32, [2 x i64] }, { i32, [2 x i64] }* %last.addr, align 8
  call void @$ref.0.fr1.str.void.1({ i32, [2 x i64] } %76, i8* bitcast ({ i64, [10 x i8] }* @.str.12 to i8*))
  %77 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.clear(%struct.DisplayList* %77)
  %78 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %79 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.arc(%struct.DisplayList* %78, double 0x4020000000000000, double 0x4020000000000000, double 0x4018000000000000, double 0x0000000000000000, double 0x0000000000000000, double 0x4076800000000000, i32 %79)
  %80 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %81 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %80, i32 0, i32 5
  %82 = load i32, i32* %81, align 4, !tbaa !31
  %83 = icmp eq i32 %82, 1
  br i1 %83, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %84 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %85 = call double @nish.DisplayList.num(%struct.DisplayList* %84, i32 0, i32 6)
  %86 = fcmp oeq double %85, 0x0000000000000000
  br label %land.end.1

land.end.1:
  %87 = phi i1 [ false, %entry ], [ %86, %land.rhs.1 ]
  br i1 %87, label %land.rhs, label %land.end

land.rhs:
  %88 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %89 = call i32 @nish.DisplayList.colour(%struct.DisplayList* %88, i32 0, i32 1)
  %90 = icmp eq i32 %89, 0
  br label %land.end

land.end:
  %91 = phi i1 [ false, %land.end.1 ], [ %90, %land.rhs ]
  %92 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [53 x i8] }* @.str.13 to i8*), i1 %91)
  ret void
}

define internal void @stops(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %s.addr = alloca %struct.Shape*, align 8
  %list.addr = alloca %struct.DisplayList*, align 8
  %one.addr = alloca %struct.DisplayList*, align 8
  %painter.addr = alloca %struct.CpuPainter*, align 8
  %0 = call i8* @nish_alloc_struct(i64 64)
  %1 = bitcast i8* %0 to %struct.Shape*
  %2 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 0
  store double 0x0000000000000000, double* %2, align 8, !tbaa !4
  %3 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 1
  store double 0x0000000000000000, double* %3, align 8, !tbaa !5
  %4 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 2
  store double 0x0000000000000000, double* %4, align 8, !tbaa !6
  %5 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 3
  store double 0x0000000000000000, double* %5, align 8, !tbaa !7
  %6 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 4
  store double 0x0000000000000000, double* %6, align 8, !tbaa !8
  %7 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 5
  store double 0x0000000000000000, double* %7, align 8, !tbaa !9
  %8 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 6
  store double 0x0000000000000000, double* %8, align 8, !tbaa !10
  %9 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 7
  store double 0x0000000000000000, double* %9, align 8, !tbaa !11
  store %struct.Shape* %1, %struct.Shape** %s.addr, align 8
  %10 = call i8* @nish_alloc_struct(i64 48)
  %11 = bitcast i8* %10 to %struct.DisplayList*
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 0, i64* %14, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 0, i64* %15, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* null, i8** %16, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %17 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 0
  store %struct.nish_array* %13, %struct.nish_array** %17, align 8, !tbaa !26
  %18 = call i8* @nish_alloc_struct(i64 24)
  %19 = bitcast i8* %18 to %struct.nish_array*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  store i64 0, i64* %20, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  store i64 0, i64* %21, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  store i8* null, i8** %22, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %23 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 1
  store %struct.nish_array* %19, %struct.nish_array** %23, align 8, !tbaa !27
  %24 = call i8* @nish_alloc_struct(i64 24)
  %25 = bitcast i8* %24 to %struct.nish_array*
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 0
  store i64 0, i64* %26, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 1
  store i64 0, i64* %27, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 2
  store i8* null, i8** %28, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %29 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 2
  store %struct.nish_array* %25, %struct.nish_array** %29, align 8, !tbaa !28
  %30 = call i8* @nish_alloc_struct(i64 24)
  %31 = bitcast i8* %30 to %struct.nish_array*
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  store i64 0, i64* %32, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 1
  store i64 0, i64* %33, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 2
  store i8* null, i8** %34, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %35 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 3
  store %struct.nish_array* %31, %struct.nish_array** %35, align 8, !tbaa !29
  %36 = call i8* @nish_alloc_struct(i64 24)
  %37 = bitcast i8* %36 to %struct.nish_array*
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 0
  store i64 0, i64* %38, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 1
  store i64 0, i64* %39, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 2
  store i8* null, i8** %40, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %41 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 4
  store %struct.nish_array* %37, %struct.nish_array** %41, align 8, !tbaa !30
  %42 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 5
  store i32 0, i32* %42, align 4, !tbaa !31
  %43 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 6
  store i32 0, i32* %43, align 4, !tbaa !32
  store %struct.DisplayList* %11, %struct.DisplayList** %list.addr, align 8
  %44 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %45 = call i32 @nish.opaque(i32 16711680)
  %46 = call i1 @nish.DisplayList.stop(%struct.DisplayList* %44, double 0x0000000000000000, i32 %45)
  %47 = xor i1 %46, true
  %48 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.14 to i8*), i1 %47)
  %49 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %50 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %51 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %50, double 0x0000000000000000, double 0x0000000000000000, double 0x4020000000000000, double 0x4020000000000000)
  %52 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.fill(%struct.DisplayList* %49, %struct.Shape* %51, i32 %52)
  %53 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %54 = call i32 @nish.opaque(i32 16711680)
  %55 = call i1 @nish.DisplayList.stop(%struct.DisplayList* %53, double 0x0000000000000000, i32 %54)
  %56 = xor i1 %55, true
  %57 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.15 to i8*), i1 %56)
  %58 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.clear(%struct.DisplayList* %58)
  %59 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %60 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %61 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %60, double 0x0000000000000000, double 0x0000000000000000, double 0x4030000000000000, double 0x4030000000000000)
  call void @nish.DisplayList.gradient(%struct.DisplayList* %59, %struct.Shape* %61, double 0x4056800000000000)
  %62 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %63 = call %struct.CpuPainter* @drawn(%struct.DisplayList* %62)
  %64 = call i32 @marked(%struct.CpuPainter* %63)
  %65 = icmp eq i32 %64, 0
  %66 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.16 to i8*), i1 %65)
  %67 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %68 = call i32 @nish.opaque(i32 16711680)
  %69 = call i1 @nish.DisplayList.stop(%struct.DisplayList* %67, double 0x3FE0000000000000, i32 %68)
  br i1 %69, label %land.rhs, label %land.end

land.rhs:
  %70 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %71 = call i32 @nish.opaque(i32 255)
  %72 = call i1 @nish.DisplayList.stop(%struct.DisplayList* %70, double 0x3FC999999999999A, i32 %71)
  br label %land.end

land.end:
  %73 = phi i1 [ false, %entry ], [ %72, %land.rhs ]
  %74 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.17 to i8*), i1 %73)
  %75 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %76 = call double @nish.DisplayList.num(%struct.DisplayList* %75, i32 0, i32 11)
  %77 = fcmp oeq double %76, 0x3FE0000000000000
  %78 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.18 to i8*), i1 %77)
  %79 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %80 = call i32 @nish.opaque(i32 16711680)
  %81 = call i1 @nish.DisplayList.stop(%struct.DisplayList* %79, double 0x3FF0000000000000, i32 %80)
  br i1 %81, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %82 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %83 = call i32 @nish.opaque(i32 16711680)
  %84 = call i1 @nish.DisplayList.stop(%struct.DisplayList* %82, double 0x4022000000000000, i32 %83)
  br label %land.end.2

land.end.2:
  %85 = phi i1 [ false, %land.end ], [ %84, %land.rhs.2 ]
  br i1 %85, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %86 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %87 = call double @nish.DisplayList.num(%struct.DisplayList* %86, i32 0, i32 13)
  %88 = fcmp oeq double %87, 0x3FF0000000000000
  br label %land.end.1

land.end.1:
  %89 = phi i1 [ false, %land.end.2 ], [ %88, %land.rhs.1 ]
  %90 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.19 to i8*), i1 %89)
  %91 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %92 = call i32 @nish.opaque(i32 16711680)
  %93 = call i1 @nish.DisplayList.stop(%struct.DisplayList* %91, double 0x3FF0000000000000, i32 %92)
  %94 = xor i1 %93, true
  br i1 %94, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %95 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %96 = call double @nish.DisplayList.num(%struct.DisplayList* %95, i32 0, i32 9)
  %97 = fcmp oeq double %96, 0x4010000000000000
  br label %land.end.3

land.end.3:
  %98 = phi i1 [ false, %land.end.1 ], [ %97, %land.rhs.3 ]
  %99 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.20 to i8*), i1 %98)
  %100 = call i8* @nish_alloc_struct(i64 48)
  %101 = bitcast i8* %100 to %struct.DisplayList*
  %102 = call i8* @nish_alloc_struct(i64 24)
  %103 = bitcast i8* %102 to %struct.nish_array*
  %104 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %103, i64 0, i32 0
  store i64 0, i64* %104, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %105 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %103, i64 0, i32 1
  store i64 0, i64* %105, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %106 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %103, i64 0, i32 2
  store i8* null, i8** %106, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %107 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %101, i32 0, i32 0
  store %struct.nish_array* %103, %struct.nish_array** %107, align 8, !tbaa !26
  %108 = call i8* @nish_alloc_struct(i64 24)
  %109 = bitcast i8* %108 to %struct.nish_array*
  %110 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %109, i64 0, i32 0
  store i64 0, i64* %110, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %111 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %109, i64 0, i32 1
  store i64 0, i64* %111, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %112 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %109, i64 0, i32 2
  store i8* null, i8** %112, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %113 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %101, i32 0, i32 1
  store %struct.nish_array* %109, %struct.nish_array** %113, align 8, !tbaa !27
  %114 = call i8* @nish_alloc_struct(i64 24)
  %115 = bitcast i8* %114 to %struct.nish_array*
  %116 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %115, i64 0, i32 0
  store i64 0, i64* %116, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %117 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %115, i64 0, i32 1
  store i64 0, i64* %117, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %118 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %115, i64 0, i32 2
  store i8* null, i8** %118, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %119 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %101, i32 0, i32 2
  store %struct.nish_array* %115, %struct.nish_array** %119, align 8, !tbaa !28
  %120 = call i8* @nish_alloc_struct(i64 24)
  %121 = bitcast i8* %120 to %struct.nish_array*
  %122 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %121, i64 0, i32 0
  store i64 0, i64* %122, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %123 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %121, i64 0, i32 1
  store i64 0, i64* %123, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %124 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %121, i64 0, i32 2
  store i8* null, i8** %124, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %125 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %101, i32 0, i32 3
  store %struct.nish_array* %121, %struct.nish_array** %125, align 8, !tbaa !29
  %126 = call i8* @nish_alloc_struct(i64 24)
  %127 = bitcast i8* %126 to %struct.nish_array*
  %128 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %127, i64 0, i32 0
  store i64 0, i64* %128, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %129 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %127, i64 0, i32 1
  store i64 0, i64* %129, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %130 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %127, i64 0, i32 2
  store i8* null, i8** %130, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %131 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %101, i32 0, i32 4
  store %struct.nish_array* %127, %struct.nish_array** %131, align 8, !tbaa !30
  %132 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %101, i32 0, i32 5
  store i32 0, i32* %132, align 4, !tbaa !31
  %133 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %101, i32 0, i32 6
  store i32 0, i32* %133, align 4, !tbaa !32
  store %struct.DisplayList* %101, %struct.DisplayList** %one.addr, align 8
  %134 = load %struct.DisplayList*, %struct.DisplayList** %one.addr, align 8
  %135 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  call void @nish.DisplayList.gradient(%struct.DisplayList* %134, %struct.Shape* %135, double 0x4056800000000000)
  %136 = load %struct.DisplayList*, %struct.DisplayList** %one.addr, align 8
  %137 = call i32 @nish.opaque(i32 16711680)
  %138 = call i1 @nish.DisplayList.stop(%struct.DisplayList* %136, double 0x3FE0000000000000, i32 %137)
  %139 = load %struct.DisplayList*, %struct.DisplayList** %one.addr, align 8
  %140 = call %struct.CpuPainter* @drawn(%struct.DisplayList* %139)
  store %struct.CpuPainter* %140, %struct.CpuPainter** %painter.addr, align 8
  %141 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %142 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %141, i32 0, i32 0)
  %143 = icmp eq i32 %142, 16711680
  br i1 %143, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %144 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %145 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %144, i32 15, i32 15)
  %146 = icmp eq i32 %145, 16711680
  br label %land.end.4

land.end.4:
  %147 = phi i1 [ false, %land.end.3 ], [ %146, %land.rhs.4 ]
  %148 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.21 to i8*), i1 %147)
  ret void
}

define internal void @pairs(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %s.addr = alloca %struct.Shape*, align 8
  %list.addr = alloca %struct.DisplayList*, align 8
  %painter.addr = alloca %struct.CpuPainter*, align 8
  %after.addr = alloca %struct.DisplayList*, align 8
  %i.addr = alloca i32, align 4
  %i.addr.1 = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 64)
  %1 = bitcast i8* %0 to %struct.Shape*
  %2 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 0
  store double 0x0000000000000000, double* %2, align 8, !tbaa !4
  %3 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 1
  store double 0x0000000000000000, double* %3, align 8, !tbaa !5
  %4 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 2
  store double 0x0000000000000000, double* %4, align 8, !tbaa !6
  %5 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 3
  store double 0x0000000000000000, double* %5, align 8, !tbaa !7
  %6 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 4
  store double 0x0000000000000000, double* %6, align 8, !tbaa !8
  %7 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 5
  store double 0x0000000000000000, double* %7, align 8, !tbaa !9
  %8 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 6
  store double 0x0000000000000000, double* %8, align 8, !tbaa !10
  %9 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 7
  store double 0x0000000000000000, double* %9, align 8, !tbaa !11
  store %struct.Shape* %1, %struct.Shape** %s.addr, align 8
  %10 = call i8* @nish_alloc_struct(i64 48)
  %11 = bitcast i8* %10 to %struct.DisplayList*
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 0, i64* %14, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 0, i64* %15, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* null, i8** %16, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %17 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 0
  store %struct.nish_array* %13, %struct.nish_array** %17, align 8, !tbaa !26
  %18 = call i8* @nish_alloc_struct(i64 24)
  %19 = bitcast i8* %18 to %struct.nish_array*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  store i64 0, i64* %20, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  store i64 0, i64* %21, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  store i8* null, i8** %22, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %23 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 1
  store %struct.nish_array* %19, %struct.nish_array** %23, align 8, !tbaa !27
  %24 = call i8* @nish_alloc_struct(i64 24)
  %25 = bitcast i8* %24 to %struct.nish_array*
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 0
  store i64 0, i64* %26, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 1
  store i64 0, i64* %27, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 2
  store i8* null, i8** %28, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %29 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 2
  store %struct.nish_array* %25, %struct.nish_array** %29, align 8, !tbaa !28
  %30 = call i8* @nish_alloc_struct(i64 24)
  %31 = bitcast i8* %30 to %struct.nish_array*
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  store i64 0, i64* %32, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 1
  store i64 0, i64* %33, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 2
  store i8* null, i8** %34, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %35 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 3
  store %struct.nish_array* %31, %struct.nish_array** %35, align 8, !tbaa !29
  %36 = call i8* @nish_alloc_struct(i64 24)
  %37 = bitcast i8* %36 to %struct.nish_array*
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 0
  store i64 0, i64* %38, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 1
  store i64 0, i64* %39, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 2
  store i8* null, i8** %40, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %41 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 4
  store %struct.nish_array* %37, %struct.nish_array** %41, align 8, !tbaa !30
  %42 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 5
  store i32 0, i32* %42, align 4, !tbaa !31
  %43 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 6
  store i32 0, i32* %43, align 4, !tbaa !32
  store %struct.DisplayList* %11, %struct.DisplayList** %list.addr, align 8
  %44 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.popClip(%struct.DisplayList* %44)
  %45 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.popOpacity(%struct.DisplayList* %45)
  %46 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %47 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %48 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %47, double 0x0000000000000000, double 0x0000000000000000, double 0x4010000000000000, double 0x4010000000000000)
  %49 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.fill(%struct.DisplayList* %46, %struct.Shape* %48, i32 %49)
  %50 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %51 = call %struct.CpuPainter* @drawn(%struct.DisplayList* %50)
  %52 = call i32 @marked(%struct.CpuPainter* %51)
  %53 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [53 x i8] }* @.str.22 to i8*), i32 %52, i32 16)
  %54 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.clear(%struct.DisplayList* %54)
  %55 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %56 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %57 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %56, double 0x0000000000000000, double 0x0000000000000000, double 0x4000000000000000, double 0x4000000000000000)
  call void @nish.DisplayList.pushClip(%struct.DisplayList* %55, %struct.Shape* %57)
  %58 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.pushOpacity(%struct.DisplayList* %58, double 0x0000000000000000)
  %59 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %60 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %61 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %60, double 0x0000000000000000, double 0x0000000000000000, double 0x4010000000000000, double 0x4010000000000000)
  %62 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.fill(%struct.DisplayList* %59, %struct.Shape* %61, i32 %62)
  %63 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %64 = call %struct.CpuPainter* @drawn(%struct.DisplayList* %63)
  store %struct.CpuPainter* %64, %struct.CpuPainter** %painter.addr, align 8
  %65 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %66 = call i32 @marked(%struct.CpuPainter* %65)
  %67 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.23 to i8*), i32 %66, i32 0)
  %68 = call i8* @nish_alloc_struct(i64 48)
  %69 = bitcast i8* %68 to %struct.DisplayList*
  %70 = call i8* @nish_alloc_struct(i64 24)
  %71 = bitcast i8* %70 to %struct.nish_array*
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 0
  store i64 0, i64* %72, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 1
  store i64 0, i64* %73, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 2
  store i8* null, i8** %74, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %75 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %69, i32 0, i32 0
  store %struct.nish_array* %71, %struct.nish_array** %75, align 8, !tbaa !26
  %76 = call i8* @nish_alloc_struct(i64 24)
  %77 = bitcast i8* %76 to %struct.nish_array*
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %77, i64 0, i32 0
  store i64 0, i64* %78, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %77, i64 0, i32 1
  store i64 0, i64* %79, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %77, i64 0, i32 2
  store i8* null, i8** %80, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %81 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %69, i32 0, i32 1
  store %struct.nish_array* %77, %struct.nish_array** %81, align 8, !tbaa !27
  %82 = call i8* @nish_alloc_struct(i64 24)
  %83 = bitcast i8* %82 to %struct.nish_array*
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %83, i64 0, i32 0
  store i64 0, i64* %84, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %83, i64 0, i32 1
  store i64 0, i64* %85, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %86 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %83, i64 0, i32 2
  store i8* null, i8** %86, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %87 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %69, i32 0, i32 2
  store %struct.nish_array* %83, %struct.nish_array** %87, align 8, !tbaa !28
  %88 = call i8* @nish_alloc_struct(i64 24)
  %89 = bitcast i8* %88 to %struct.nish_array*
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 0
  store i64 0, i64* %90, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 1
  store i64 0, i64* %91, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 2
  store i8* null, i8** %92, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %93 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %69, i32 0, i32 3
  store %struct.nish_array* %89, %struct.nish_array** %93, align 8, !tbaa !29
  %94 = call i8* @nish_alloc_struct(i64 24)
  %95 = bitcast i8* %94 to %struct.nish_array*
  %96 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %95, i64 0, i32 0
  store i64 0, i64* %96, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %97 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %95, i64 0, i32 1
  store i64 0, i64* %97, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %95, i64 0, i32 2
  store i8* null, i8** %98, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %99 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %69, i32 0, i32 4
  store %struct.nish_array* %95, %struct.nish_array** %99, align 8, !tbaa !30
  %100 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %69, i32 0, i32 5
  store i32 0, i32* %100, align 4, !tbaa !31
  %101 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %69, i32 0, i32 6
  store i32 0, i32* %101, align 4, !tbaa !32
  store %struct.DisplayList* %69, %struct.DisplayList** %after.addr, align 8
  %102 = load %struct.DisplayList*, %struct.DisplayList** %after.addr, align 8
  %103 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %104 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %103, double 0x0000000000000000, double 0x0000000000000000, double 0x4010000000000000, double 0x4010000000000000)
  %105 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.fill(%struct.DisplayList* %102, %struct.Shape* %104, i32 %105)
  %106 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %107 = load %struct.DisplayList*, %struct.DisplayList** %after.addr, align 8
  call void @nish.CpuPainter.draw(%struct.CpuPainter* %106, %struct.DisplayList* %107)
  %108 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %109 = call i32 @marked(%struct.CpuPainter* %108)
  %110 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.24 to i8*), i32 %109, i32 16)
  %111 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %112 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.CpuPainter.draw(%struct.CpuPainter* %111, %struct.DisplayList* %112)
  %113 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  call void @nish.CpuPainter.clear(%struct.CpuPainter* %113, i32 255)
  %114 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %115 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %114, i32 9, i32 9)
  %116 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.25 to i8*), i32 %115, i32 255)
  %117 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.clear(%struct.DisplayList* %117)
  %118 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %119 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %120 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %119, double 0x401199999999999A, double 0x401199999999999A, double 0x0000000000000000, double 0x4020000000000000)
  call void @nish.DisplayList.pushClip(%struct.DisplayList* %118, %struct.Shape* %120)
  %121 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %122 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %123 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %122, double 0x0000000000000000, double 0x0000000000000000, double 0x4030000000000000, double 0x4030000000000000)
  %124 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.fill(%struct.DisplayList* %121, %struct.Shape* %123, i32 %124)
  %125 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %126 = call %struct.CpuPainter* @drawn(%struct.DisplayList* %125)
  %127 = call i32 @marked(%struct.CpuPainter* %126)
  %128 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.26 to i8*), i32 %127, i32 0)
  %129 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.clear(%struct.DisplayList* %129)
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %130 = load i32, i32* %i.addr, align 4
  %131 = icmp slt i32 %130, 100
  br i1 %131, label %for.body, label %for.end

for.body:
  %132 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %133 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %134 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %133, double 0x0000000000000000, double 0x0000000000000000, double 0x4020000000000000, double 0x4020000000000000)
  call void @nish.DisplayList.pushClip(%struct.DisplayList* %132, %struct.Shape* %134)
  %135 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.pushOpacity(%struct.DisplayList* %135, double 0x3FF0000000000000)
  br label %for.inc

for.inc:
  %136 = load i32, i32* %i.addr, align 4
  %137 = add nsw i32 %136, 1
  store i32 %137, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %138 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %139 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %140 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %139, double 0x0000000000000000, double 0x0000000000000000, double 0x4008000000000000, double 0x4008000000000000)
  call void @nish.DisplayList.pushClip(%struct.DisplayList* %138, %struct.Shape* %140)
  %141 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %142 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %143 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %142, double 0x0000000000000000, double 0x0000000000000000, double 0x4030000000000000, double 0x4030000000000000)
  %144 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.fill(%struct.DisplayList* %141, %struct.Shape* %143, i32 %144)
  %145 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.popClip(%struct.DisplayList* %145)
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %146 = load i32, i32* %i.addr.1, align 4
  %147 = icmp slt i32 %146, 100
  br i1 %147, label %for.body.1, label %for.end.1

for.body.1:
  %148 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.popOpacity(%struct.DisplayList* %148)
  %149 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.popClip(%struct.DisplayList* %149)
  br label %for.inc.1

for.inc.1:
  %150 = load i32, i32* %i.addr.1, align 4
  %151 = add nsw i32 %150, 1
  store i32 %151, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %152 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %153 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %154 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %153, double 0x402E000000000000, double 0x402E000000000000, double 0x3FF0000000000000, double 0x3FF0000000000000)
  %155 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.fill(%struct.DisplayList* %152, %struct.Shape* %154, i32 %155)
  %156 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %157 = call %struct.CpuPainter* @drawn(%struct.DisplayList* %156)
  %158 = call i32 @marked(%struct.CpuPainter* %157)
  %159 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [45 x i8] }* @.str.27 to i8*), i32 %158, i32 10)
  ret void
}

define internal void @pictures(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %s.addr = alloca %struct.Shape*, align 8
  %list.addr = alloca %struct.DisplayList*, align 8
  %none.addr = alloca %struct.nish_array*, align 8
  %dots.addr = alloca %struct.nish_array*, align 8
  %painter.addr = alloca %struct.CpuPainter*, align 8
  %0 = call i8* @nish_alloc_struct(i64 64)
  %1 = bitcast i8* %0 to %struct.Shape*
  %2 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 0
  store double 0x0000000000000000, double* %2, align 8, !tbaa !4
  %3 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 1
  store double 0x0000000000000000, double* %3, align 8, !tbaa !5
  %4 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 2
  store double 0x0000000000000000, double* %4, align 8, !tbaa !6
  %5 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 3
  store double 0x0000000000000000, double* %5, align 8, !tbaa !7
  %6 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 4
  store double 0x0000000000000000, double* %6, align 8, !tbaa !8
  %7 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 5
  store double 0x0000000000000000, double* %7, align 8, !tbaa !9
  %8 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 6
  store double 0x0000000000000000, double* %8, align 8, !tbaa !10
  %9 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 7
  store double 0x0000000000000000, double* %9, align 8, !tbaa !11
  store %struct.Shape* %1, %struct.Shape** %s.addr, align 8
  %10 = call i8* @nish_alloc_struct(i64 48)
  %11 = bitcast i8* %10 to %struct.DisplayList*
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 0, i64* %14, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 0, i64* %15, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* null, i8** %16, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %17 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 0
  store %struct.nish_array* %13, %struct.nish_array** %17, align 8, !tbaa !26
  %18 = call i8* @nish_alloc_struct(i64 24)
  %19 = bitcast i8* %18 to %struct.nish_array*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  store i64 0, i64* %20, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  store i64 0, i64* %21, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  store i8* null, i8** %22, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %23 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 1
  store %struct.nish_array* %19, %struct.nish_array** %23, align 8, !tbaa !27
  %24 = call i8* @nish_alloc_struct(i64 24)
  %25 = bitcast i8* %24 to %struct.nish_array*
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 0
  store i64 0, i64* %26, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 1
  store i64 0, i64* %27, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 2
  store i8* null, i8** %28, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %29 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 2
  store %struct.nish_array* %25, %struct.nish_array** %29, align 8, !tbaa !28
  %30 = call i8* @nish_alloc_struct(i64 24)
  %31 = bitcast i8* %30 to %struct.nish_array*
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  store i64 0, i64* %32, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 1
  store i64 0, i64* %33, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 2
  store i8* null, i8** %34, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %35 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 3
  store %struct.nish_array* %31, %struct.nish_array** %35, align 8, !tbaa !29
  %36 = call i8* @nish_alloc_struct(i64 24)
  %37 = bitcast i8* %36 to %struct.nish_array*
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 0
  store i64 0, i64* %38, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 1
  store i64 0, i64* %39, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 2
  store i8* null, i8** %40, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %41 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 4
  store %struct.nish_array* %37, %struct.nish_array** %41, align 8, !tbaa !30
  %42 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 5
  store i32 0, i32* %42, align 4, !tbaa !31
  %43 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 6
  store i32 0, i32* %43, align 4, !tbaa !32
  store %struct.DisplayList* %11, %struct.DisplayList** %list.addr, align 8
  %44 = call i8* @nish_alloc_struct(i64 24)
  %45 = bitcast i8* %44 to %struct.nish_array*
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 0
  store i64 0, i64* %46, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 1
  store i64 0, i64* %47, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 2
  store i8* null, i8** %48, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  store %struct.nish_array* %45, %struct.nish_array** %none.addr, align 8
  %49 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %50 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %51 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %50, double 0x0000000000000000, double 0x0000000000000000, double 0x4020000000000000, double 0x4020000000000000)
  %52 = call i8* @nish_alloc_struct(i64 16)
  %53 = bitcast i8* %52 to %struct.Picture*
  %54 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  call void @nish.Picture.constructor(%struct.Picture* %53, %struct.nish_array* %54, i32 4, i32 4)
  call void @nish.DisplayList.image(%struct.DisplayList* %49, %struct.Shape* %51, %struct.Picture* %53)
  %55 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %56 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %57 = call i8* @nish_alloc_struct(i64 16)
  %58 = bitcast i8* %57 to %struct.Picture*
  %59 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  call void @nish.Picture.constructor(%struct.Picture* %58, %struct.nish_array* %59, i32 0, i32 -1)
  call void @nish.DisplayList.image(%struct.DisplayList* %55, %struct.Shape* %56, %struct.Picture* %58)
  %60 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %61 = call %struct.CpuPainter* @drawn(%struct.DisplayList* %60)
  %62 = call i32 @marked(%struct.CpuPainter* %61)
  %63 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [55 x i8] }* @.str.28 to i8*), i32 %62, i32 0)
  %64 = call i8* @nish_alloc_struct(i64 24)
  %65 = bitcast i8* %64 to %struct.nish_array*
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %65, i64 0, i32 0
  store i64 0, i64* %66, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %65, i64 0, i32 1
  store i64 0, i64* %67, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %65, i64 0, i32 2
  store i8* null, i8** %68, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  store %struct.nish_array* %65, %struct.nish_array** %dots.addr, align 8
  %69 = load %struct.nish_array*, %struct.nish_array** %dots.addr, align 8
  %70 = call i32 @nish.opaque(i32 16711680)
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %69, i64 0, i32 0
  %72 = load i64, i64* %71, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %69, i64 0, i32 1
  %74 = load i64, i64* %73, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %75 = icmp eq i64 %72, %74
  br i1 %75, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %69, i64 4)
  br label %push.store

push.store:
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %69, i64 0, i32 2
  %77 = load i8*, i8** %76, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %78 = bitcast i8* %77 to i32*
  %79 = getelementptr inbounds i32, i32* %78, i64 %72
  store i32 %70, i32* %79, align 4, !alias.scope !16, !noalias !15, !tbaa !34
  %80 = add i64 %72, 1
  store i64 %80, i64* %71, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %81 = trunc i64 %80 to i32
  %82 = load %struct.nish_array*, %struct.nish_array** %dots.addr, align 8
  %83 = call i32 @nish.opaque(i32 255)
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %82, i64 0, i32 0
  %85 = load i64, i64* %84, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %86 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %82, i64 0, i32 1
  %87 = load i64, i64* %86, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %88 = icmp eq i64 %85, %87
  br i1 %88, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %82, i64 4)
  br label %push.store.1

push.store.1:
  %89 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %82, i64 0, i32 2
  %90 = load i8*, i8** %89, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %91 = bitcast i8* %90 to i32*
  %92 = getelementptr inbounds i32, i32* %91, i64 %85
  store i32 %83, i32* %92, align 4, !alias.scope !16, !noalias !15, !tbaa !34
  %93 = add i64 %85, 1
  store i64 %93, i64* %84, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %94 = trunc i64 %93 to i32
  %95 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.clear(%struct.DisplayList* %95)
  %96 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %97 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %98 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %97, double 0x4010000000000000, double 0x4010000000000000, double 0x4000000000000000, double 0x3FF0000000000000)
  %99 = call i8* @nish_alloc_struct(i64 16)
  %100 = bitcast i8* %99 to %struct.Picture*
  %101 = load %struct.nish_array*, %struct.nish_array** %dots.addr, align 8
  call void @nish.Picture.constructor(%struct.Picture* %100, %struct.nish_array* %101, i32 2, i32 1)
  call void @nish.DisplayList.image(%struct.DisplayList* %96, %struct.Shape* %98, %struct.Picture* %100)
  %102 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %103 = call %struct.CpuPainter* @drawn(%struct.DisplayList* %102)
  store %struct.CpuPainter* %103, %struct.CpuPainter** %painter.addr, align 8
  %104 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %105 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %104, i32 4, i32 4)
  %106 = icmp eq i32 %105, 16711680
  br i1 %106, label %land.rhs, label %land.end

land.rhs:
  %107 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %108 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %107, i32 5, i32 4)
  %109 = icmp eq i32 %108, 255
  br label %land.end

land.end:
  %110 = phi i1 [ false, %push.store.1 ], [ %109, %land.rhs ]
  %111 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.29 to i8*), i1 %110)
  %112 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %113 = call i32 @marked(%struct.CpuPainter* %112)
  %114 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.30 to i8*), i32 %113, i32 2)
  ret void
}

define internal void @sameness(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %s.addr = alloca %struct.Shape*, align 8
  %list.addr = alloca %struct.DisplayList*, align 8
  %none.addr = alloca %struct.nish_array*, align 8
  %first.addr = alloca %struct.Picture*, align 8
  %0 = call i8* @nish_alloc_struct(i64 64)
  %1 = bitcast i8* %0 to %struct.Shape*
  %2 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 0
  store double 0x0000000000000000, double* %2, align 8, !tbaa !4
  %3 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 1
  store double 0x0000000000000000, double* %3, align 8, !tbaa !5
  %4 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 2
  store double 0x0000000000000000, double* %4, align 8, !tbaa !6
  %5 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 3
  store double 0x0000000000000000, double* %5, align 8, !tbaa !7
  %6 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 4
  store double 0x0000000000000000, double* %6, align 8, !tbaa !8
  %7 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 5
  store double 0x0000000000000000, double* %7, align 8, !tbaa !9
  %8 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 6
  store double 0x0000000000000000, double* %8, align 8, !tbaa !10
  %9 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 7
  store double 0x0000000000000000, double* %9, align 8, !tbaa !11
  store %struct.Shape* %1, %struct.Shape** %s.addr, align 8
  %10 = call i8* @nish_alloc_struct(i64 48)
  %11 = bitcast i8* %10 to %struct.DisplayList*
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 0, i64* %14, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 0, i64* %15, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* null, i8** %16, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %17 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 0
  store %struct.nish_array* %13, %struct.nish_array** %17, align 8, !tbaa !26
  %18 = call i8* @nish_alloc_struct(i64 24)
  %19 = bitcast i8* %18 to %struct.nish_array*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  store i64 0, i64* %20, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  store i64 0, i64* %21, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  store i8* null, i8** %22, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %23 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 1
  store %struct.nish_array* %19, %struct.nish_array** %23, align 8, !tbaa !27
  %24 = call i8* @nish_alloc_struct(i64 24)
  %25 = bitcast i8* %24 to %struct.nish_array*
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 0
  store i64 0, i64* %26, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 1
  store i64 0, i64* %27, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 2
  store i8* null, i8** %28, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %29 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 2
  store %struct.nish_array* %25, %struct.nish_array** %29, align 8, !tbaa !28
  %30 = call i8* @nish_alloc_struct(i64 24)
  %31 = bitcast i8* %30 to %struct.nish_array*
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  store i64 0, i64* %32, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 1
  store i64 0, i64* %33, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 2
  store i8* null, i8** %34, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %35 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 3
  store %struct.nish_array* %31, %struct.nish_array** %35, align 8, !tbaa !29
  %36 = call i8* @nish_alloc_struct(i64 24)
  %37 = bitcast i8* %36 to %struct.nish_array*
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 0
  store i64 0, i64* %38, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 1
  store i64 0, i64* %39, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 2
  store i8* null, i8** %40, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %41 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 4
  store %struct.nish_array* %37, %struct.nish_array** %41, align 8, !tbaa !30
  %42 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 5
  store i32 0, i32* %42, align 4, !tbaa !31
  %43 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 6
  store i32 0, i32* %43, align 4, !tbaa !32
  store %struct.DisplayList* %11, %struct.DisplayList** %list.addr, align 8
  %44 = call i8* @nish_alloc_struct(i64 24)
  %45 = bitcast i8* %44 to %struct.nish_array*
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 0
  store i64 0, i64* %46, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 1
  store i64 0, i64* %47, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 2
  store i8* null, i8** %48, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  store %struct.nish_array* %45, %struct.nish_array** %none.addr, align 8
  %49 = call i8* @nish_alloc_struct(i64 16)
  %50 = bitcast i8* %49 to %struct.Picture*
  %51 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  call void @nish.Picture.constructor(%struct.Picture* %50, %struct.nish_array* %51, i32 4, i32 4)
  store %struct.Picture* %50, %struct.Picture** %first.addr, align 8
  %52 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %53 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %54 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %53, double 0x0000000000000000, double 0x0000000000000000, double 0x4020000000000000, double 0x4020000000000000)
  %55 = load %struct.Picture*, %struct.Picture** %first.addr, align 8
  call void @nish.DisplayList.image(%struct.DisplayList* %52, %struct.Shape* %54, %struct.Picture* %55)
  %56 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %57 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %58 = load %struct.Picture*, %struct.Picture** %first.addr, align 8
  call void @nish.DisplayList.image(%struct.DisplayList* %56, %struct.Shape* %57, %struct.Picture* %58)
  %59 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %60 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %61 = call i8* @nish_alloc_struct(i64 16)
  %62 = bitcast i8* %61 to %struct.Picture*
  %63 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  call void @nish.Picture.constructor(%struct.Picture* %62, %struct.nish_array* %63, i32 4, i32 4)
  call void @nish.DisplayList.image(%struct.DisplayList* %59, %struct.Shape* %60, %struct.Picture* %62)
  %64 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %65 = call i1 @nish.DisplayList.same(%struct.DisplayList* %64, i32 0, i32 1, i32 1)
  %66 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.31 to i8*), i1 %65)
  %67 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %68 = call i1 @nish.DisplayList.same(%struct.DisplayList* %67, i32 1, i32 2, i32 1)
  %69 = xor i1 %68, true
  %70 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.32 to i8*), i1 %69)
  %71 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.clear(%struct.DisplayList* %71)
  %72 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %73 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.glyphs(%struct.DisplayList* %72, double 0x0000000000000000, double 0x0000000000000000, double 0x3FF0000000000000, i32 %73, i8* bitcast ({ i64, [4 x i8] }* @.str.9 to i8*))
  %74 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %75 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.glyphs(%struct.DisplayList* %74, double 0x0000000000000000, double 0x4020000000000000, double 0x3FF0000000000000, i32 %75, i8* bitcast ({ i64, [4 x i8] }* @.str.10 to i8*))
  %76 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %77 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.glyphs(%struct.DisplayList* %76, double 0x0000000000000000, double 0x0000000000000000, double 0x3FF0000000000000, i32 %77, i8* bitcast ({ i64, [4 x i8] }* @.str.9 to i8*))
  %78 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %79 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.glyphs(%struct.DisplayList* %78, double 0x0000000000000000, double 0x4020000000000000, double 0x3FF0000000000000, i32 %79, i8* bitcast ({ i64, [4 x i8] }* @.str.10 to i8*))
  %80 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %81 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.glyphs(%struct.DisplayList* %80, double 0x0000000000000000, double 0x0000000000000000, double 0x3FF0000000000000, i32 %81, i8* bitcast ({ i64, [4 x i8] }* @.str.9 to i8*))
  %82 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %83 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.glyphs(%struct.DisplayList* %82, double 0x0000000000000000, double 0x4020000000000000, double 0x3FF0000000000000, i32 %83, i8* bitcast ({ i64, [4 x i8] }* @.str.33 to i8*))
  %84 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %85 = call i1 @nish.DisplayList.same(%struct.DisplayList* %84, i32 0, i32 2, i32 2)
  %86 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [61 x i8] }* @.str.34 to i8*), i1 %85)
  %87 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %88 = call i1 @nish.DisplayList.same(%struct.DisplayList* %87, i32 2, i32 4, i32 2)
  %89 = xor i1 %88, true
  %90 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.35 to i8*), i1 %89)
  ret void
}

define internal void @sizes(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %s.addr = alloca %struct.Shape*, align 8
  %painter.addr = alloca %struct.CpuPainter*, align 8
  %CpuPainter.obj = alloca %struct.CpuPainter, align 8
  %list.addr = alloca %struct.DisplayList*, align 8
  %0 = call i8* @nish_alloc_struct(i64 64)
  %1 = bitcast i8* %0 to %struct.Shape*
  %2 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 0
  store double 0x0000000000000000, double* %2, align 8, !tbaa !4
  %3 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 1
  store double 0x0000000000000000, double* %3, align 8, !tbaa !5
  %4 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 2
  store double 0x0000000000000000, double* %4, align 8, !tbaa !6
  %5 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 3
  store double 0x0000000000000000, double* %5, align 8, !tbaa !7
  %6 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 4
  store double 0x0000000000000000, double* %6, align 8, !tbaa !8
  %7 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 5
  store double 0x0000000000000000, double* %7, align 8, !tbaa !9
  %8 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 6
  store double 0x0000000000000000, double* %8, align 8, !tbaa !10
  %9 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 7
  store double 0x0000000000000000, double* %9, align 8, !tbaa !11
  store %struct.Shape* %1, %struct.Shape** %s.addr, align 8
  call void @nish.CpuPainter.constructor(%struct.CpuPainter* %CpuPainter.obj)
  store %struct.CpuPainter* %CpuPainter.obj, %struct.CpuPainter** %painter.addr, align 8
  %10 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %11 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %10, i32 0, i32 0)
  %12 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.36 to i8*), i32 %11, i32 0)
  %13 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %14 = call i1 @nish.CpuPainter.resize(%struct.CpuPainter* %13, i32 -1, i32 4)
  %15 = xor i1 %14, true
  br i1 %15, label %land.rhs, label %land.end

land.rhs:
  %16 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %17 = call i1 @nish.CpuPainter.resize(%struct.CpuPainter* %16, i32 4, i32 -1)
  %18 = xor i1 %17, true
  br label %land.end

land.end:
  %19 = phi i1 [ false, %entry ], [ %18, %land.rhs ]
  %20 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.37 to i8*), i1 %19)
  %21 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %22 = call i1 @nish.CpuPainter.resize(%struct.CpuPainter* %21, i32 0, i32 4)
  br i1 %22, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %23 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %24 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %23, i32 0, i32 0)
  %25 = icmp eq i32 %24, 0
  br label %land.end.1

land.end.1:
  %26 = phi i1 [ false, %land.end ], [ %25, %land.rhs.1 ]
  %27 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.38 to i8*), i1 %26)
  %28 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %29 = call i1 @nish.CpuPainter.resize(%struct.CpuPainter* %28, i32 16, i32 16)
  %30 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.39 to i8*), i1 %29)
  %31 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  call void @nish.CpuPainter.clear(%struct.CpuPainter* %31, i32 16777215)
  %32 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %33 = call i1 @nish.CpuPainter.resize(%struct.CpuPainter* %32, i32 16, i32 16)
  br i1 %33, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %34 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %35 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %34, i32 15, i32 15)
  %36 = icmp eq i32 %35, 16777215
  br label %land.end.2

land.end.2:
  %37 = phi i1 [ false, %land.end.1 ], [ %36, %land.rhs.2 ]
  %38 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.40 to i8*), i1 %37)
  %39 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %40 = call i1 @nish.CpuPainter.resize(%struct.CpuPainter* %39, i32 1000000, i32 1000000)
  %41 = xor i1 %40, true
  br i1 %41, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %42 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %43 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %42, i32 15, i32 15)
  %44 = icmp eq i32 %43, 16777215
  br label %land.end.3

land.end.3:
  %45 = phi i1 [ false, %land.end.2 ], [ %44, %land.rhs.3 ]
  %46 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.41 to i8*), i1 %45)
  %47 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  call void @nish.CpuPainter.limit(%struct.CpuPainter* %47, i32 -5, i32 2, i32 4, i32 99)
  %48 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  call void @nish.CpuPainter.clear(%struct.CpuPainter* %48, i32 16711680)
  %49 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %50 = call i32 @marked(%struct.CpuPainter* %49)
  %51 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.42 to i8*), i32 %50, i32 56)
  %52 = call i8* @nish_alloc_struct(i64 48)
  %53 = bitcast i8* %52 to %struct.DisplayList*
  %54 = call i8* @nish_alloc_struct(i64 24)
  %55 = bitcast i8* %54 to %struct.nish_array*
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 0
  store i64 0, i64* %56, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 1
  store i64 0, i64* %57, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 2
  store i8* null, i8** %58, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %59 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %53, i32 0, i32 0
  store %struct.nish_array* %55, %struct.nish_array** %59, align 8, !tbaa !26
  %60 = call i8* @nish_alloc_struct(i64 24)
  %61 = bitcast i8* %60 to %struct.nish_array*
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 0
  store i64 0, i64* %62, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 1
  store i64 0, i64* %63, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 2
  store i8* null, i8** %64, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %65 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %53, i32 0, i32 1
  store %struct.nish_array* %61, %struct.nish_array** %65, align 8, !tbaa !27
  %66 = call i8* @nish_alloc_struct(i64 24)
  %67 = bitcast i8* %66 to %struct.nish_array*
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %67, i64 0, i32 0
  store i64 0, i64* %68, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %67, i64 0, i32 1
  store i64 0, i64* %69, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %67, i64 0, i32 2
  store i8* null, i8** %70, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %71 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %53, i32 0, i32 2
  store %struct.nish_array* %67, %struct.nish_array** %71, align 8, !tbaa !28
  %72 = call i8* @nish_alloc_struct(i64 24)
  %73 = bitcast i8* %72 to %struct.nish_array*
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 0
  store i64 0, i64* %74, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 1
  store i64 0, i64* %75, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 2
  store i8* null, i8** %76, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %77 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %53, i32 0, i32 3
  store %struct.nish_array* %73, %struct.nish_array** %77, align 8, !tbaa !29
  %78 = call i8* @nish_alloc_struct(i64 24)
  %79 = bitcast i8* %78 to %struct.nish_array*
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %79, i64 0, i32 0
  store i64 0, i64* %80, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %79, i64 0, i32 1
  store i64 0, i64* %81, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %79, i64 0, i32 2
  store i8* null, i8** %82, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %83 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %53, i32 0, i32 4
  store %struct.nish_array* %79, %struct.nish_array** %83, align 8, !tbaa !30
  %84 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %53, i32 0, i32 5
  store i32 0, i32* %84, align 4, !tbaa !31
  %85 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %53, i32 0, i32 6
  store i32 0, i32* %85, align 4, !tbaa !32
  store %struct.DisplayList* %53, %struct.DisplayList** %list.addr, align 8
  %86 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %87 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %88 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %87, double 0x0000000000000000, double 0x0000000000000000, double 0x4030000000000000, double 0x4030000000000000)
  %89 = call i32 @nish.opaque(i32 255)
  call void @nish.DisplayList.fill(%struct.DisplayList* %86, %struct.Shape* %88, i32 %89)
  %90 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %91 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.CpuPainter.draw(%struct.CpuPainter* %90, %struct.DisplayList* %91)
  %92 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %93 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %92, i32 3, i32 2)
  %94 = icmp eq i32 %93, 255
  br i1 %94, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %95 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %96 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %95, i32 4, i32 2)
  %97 = icmp eq i32 %96, 16777215
  br label %land.end.5

land.end.5:
  %98 = phi i1 [ false, %land.end.3 ], [ %97, %land.rhs.5 ]
  br i1 %98, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %99 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %100 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %99, i32 3, i32 1)
  %101 = icmp eq i32 %100, 16777215
  br label %land.end.4

land.end.4:
  %102 = phi i1 [ false, %land.end.5 ], [ %101, %land.rhs.4 ]
  %103 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.43 to i8*), i1 %102)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %0 = call i8* @nish_alloc_struct(i64 32)
  %1 = bitcast i8* %0 to %struct.Suite*
  call void @nish.Suite.constructor(%struct.Suite* %1, i8* bitcast ({ i64, [14 x i8] }* @.str.44 to i8*))
  store %struct.Suite* %1, %struct.Suite** %t.addr, align 8
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @numbers(%struct.Suite* %2)
  %3 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @gone(%struct.Suite* %3)
  %4 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @stops(%struct.Suite* %4)
  %5 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @pairs(%struct.Suite* %5)
  %6 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @pictures(%struct.Suite* %6)
  %7 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @sameness(%struct.Suite* %7)
  %8 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @sizes(%struct.Suite* %8)
  %9 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %10 = call i32 @nish.Suite.done(%struct.Suite* %9)
  ret i32 %10
}

define internal void @gone$arrow0(i8* noundef nonnull noalias readonly align 8 nocapture %what, %struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture %list) #0 {
entry:
  %0 = call i8* @nish_str_concat(i8* %what, i8* bitcast ({ i64, [38 x i8] }* @.str.45 to i8*))
  %1 = call double @nish.DisplayList.num(%struct.DisplayList* %list, i32 1, i32 2)
  %2 = fcmp oeq double %1, 0x0000000000000000
  br i1 %2, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %3 = call i32 @nish.DisplayList.colour(%struct.DisplayList* %list, i32 1, i32 0)
  %4 = icmp eq i32 %3, 0
  br label %land.end.1

land.end.1:
  %5 = phi i1 [ false, %entry ], [ %4, %land.rhs.1 ]
  br i1 %5, label %land.rhs, label %land.end

land.rhs:
  %6 = call i32 @nish.DisplayList.kind(%struct.DisplayList* %list, i32 1)
  %7 = icmp eq i32 %6, 9
  br label %land.end

land.end:
  %8 = phi i1 [ false, %land.end.1 ], [ %7, %land.rhs ]
  %9 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* %0, i1 %8)
  %10 = call i8* @nish_str_concat(i8* %what, i8* bitcast ({ i64, [42 x i8] }* @.str.46 to i8*))
  %11 = call %struct.Picture* @nish.DisplayList.picture(%struct.DisplayList* %list, i32 1)
  %12 = icmp eq %struct.Picture* %11, null
  br i1 %12, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %13 = call i8 @nish.DisplayList.byte(%struct.DisplayList* %list, i32 0)
  %14 = icmp eq i8 %13, 0
  br label %land.end.2

land.end.2:
  %15 = phi i1 [ false, %land.end ], [ %14, %land.rhs.2 ]
  %16 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* %10, i1 %15)
  ret void
}

define internal void @gone$arrow1(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture %list, %struct.Shape* noundef nonnull align 8 dereferenceable(64) %s, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %none) #2 {
entry:
  %0 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %s, double 0x3FF0000000000000, double 0x4000000000000000, double 0x4008000000000000, double 0x4010000000000000)
  %1 = call %struct.Shape* @nish.Shape.round(%struct.Shape* %0, double 0x4000000000000000)
  %2 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.fill(%struct.DisplayList* %list, %struct.Shape* %1, i32 %2)
  %3 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %s, double 0x4014000000000000, double 0x4018000000000000, double 0x401C000000000000, double 0x4020000000000000)
  %4 = call i8* @nish_alloc_struct(i64 16)
  %5 = bitcast i8* %4 to %struct.Picture*
  call void @nish.Picture.constructor(%struct.Picture* %5, %struct.nish_array* %none, i32 4, i32 4)
  call void @nish.DisplayList.image(%struct.DisplayList* %list, %struct.Shape* %3, %struct.Picture* %5)
  ret void
}

define internal void @$ref.0.fr0.void.0({ i32, [3 x i64] } %$env) #2 {
entry:
  %$t = extractvalue { i32, [3 x i64] } %$env, 0
  %0 = extractvalue { i32, [3 x i64] } %$env, 1, 0
  %1 = inttoptr i64 %0 to %struct.DisplayList*
  %2 = extractvalue { i32, [3 x i64] } %$env, 1, 1
  %3 = inttoptr i64 %2 to %struct.Shape*
  %4 = extractvalue { i32, [3 x i64] } %$env, 1, 2
  %5 = inttoptr i64 %4 to %struct.nish_array*
  call void @gone$arrow1(%struct.DisplayList* %1, %struct.Shape* %3, %struct.nish_array* %5)
  ret void
}

define internal void @$ref.0.fr1.str.void.1({ i32, [2 x i64] } %$env, i8* noundef nonnull noalias readonly align 8 %$a0) #0 {
entry:
  %$t = extractvalue { i32, [2 x i64] } %$env, 0
  %0 = extractvalue { i32, [2 x i64] } %$env, 1, 0
  %1 = inttoptr i64 %0 to %struct.Suite*
  %2 = extractvalue { i32, [2 x i64] } %$env, 1, 1
  %3 = inttoptr i64 %2 to %struct.DisplayList*
  call void @gone$arrow0(i8* %$a0, %struct.Suite* %1, %struct.DisplayList* %3)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!35, !36, !37, !38, !39}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"double", !1, i64 0}
!3 = !{!"Shape", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !2, i64 48, !2, i64 56}
!4 = !{!3, !2, i64 0}
!5 = !{!3, !2, i64 8}
!6 = !{!3, !2, i64 16}
!7 = !{!3, !2, i64 24}
!8 = !{!3, !2, i64 32}
!9 = !{!3, !2, i64 40}
!10 = !{!3, !2, i64 48}
!11 = !{!3, !2, i64 56}
!12 = !{!"nish array"}
!13 = !{!"header", !12}
!14 = !{!"elements", !12}
!15 = !{!13}
!16 = !{!14}
!17 = !{!"header i64", !1, i64 0}
!18 = !{!"header ptr", !1, i64 0}
!19 = !{!"array header", !17, i64 0, !17, i64 8, !18, i64 16}
!20 = !{!19, !17, i64 0}
!21 = !{!19, !17, i64 8}
!22 = !{!19, !18, i64 16}
!23 = !{!"ptr", !1, i64 0}
!24 = !{!"i32", !1, i64 0}
!25 = !{!"DisplayList", !23, i64 0, !23, i64 8, !23, i64 16, !23, i64 24, !23, i64 32, !24, i64 40, !24, i64 44}
!26 = !{!25, !23, i64 0}
!27 = !{!25, !23, i64 8}
!28 = !{!25, !23, i64 16}
!29 = !{!25, !23, i64 24}
!30 = !{!25, !23, i64 32}
!31 = !{!25, !24, i64 40}
!32 = !{!25, !24, i64 44}
!33 = !{!"element i32", !1, i64 0}
!34 = !{!33, !33, i64 0}
!35 = !{i32 8, !"cf-protection-branch", i32 1}
!36 = !{i32 8, !"cf-protection-return", i32 1}
!37 = !{i32 8, !"branch-target-enforcement", i32 1}
!38 = !{i32 8, !"sign-return-address", i32 1}
!39 = !{i32 4, !"probe-stack", !"inline-asm"}
