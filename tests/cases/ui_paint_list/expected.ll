%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.DisplayList = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.Picture = type { %struct.nish_array*, i32, i32, i32 }
%struct.Shape = type { double, double, double, double, double, double, double, double }
%struct.CpuPainter = type { %struct.Framebuffer*, i32, i32, %struct.nish_array*, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, i32, i32, %struct.nish_array*, i32, i32, double, i32, i32, i32, i32, double, double, double, double, %struct.Outline*, %struct.Coverage*, %struct.Round*, %struct.Round* }
%struct.Framebuffer = type { i32, i32, %struct.nish_array*, i32 }
%struct.Round = type { double, double, double, double, double, double, double, double, i32, i32 }
%struct.Outline = type { i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.Coverage = type { %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, double }
%struct.Paint = type { %struct.Ui*, %struct.DisplayList*, i32, i32, i32, i32, %struct.DisplayList*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Shape*, %struct.Shape*, double, double, double, double, double, double, i32, i32, i32, i32 }
%struct.Face = type { %struct.Font*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.GlyphAtlas = type { %struct.Font*, %struct.nish_array*, %struct.Coverage*, %struct.Outline*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, i32, i32, i32, i32, i32, i32, i32 }
%struct.Font = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
%struct.Table = type { i32, i32 }
%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Layout*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.nish_array*, i32, i32, double, i1, %struct.UiEvent*, %struct.Routing*, %struct.Face*, %struct.TextLines*, %struct.nish_array*, %struct.Scope*, %struct.Signal$i32*, %struct.Signal$$Theme*, %struct.Ui* }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, %struct.NodeInput*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, %struct.Face*, %struct.Picture*, i32, i32, i32, i32, i32, i32, i32, i32, i32, double, double, i32, i32, i32, i32, i1, i1, i1, i1, i1, i1 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.NodeInput = type { %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.NodeStates*, i1, i1, i1, i32 }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Bound = type { i32, %struct.Effect* }
%struct.NodeStates = type { %struct.Signal$bool*, %struct.Signal$bool*, %struct.Signal$bool* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.TextLines = type { double, double, double, double, double, %struct.Face*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, double, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1 }
%struct.Signal$bool = type { %struct.Ref$bool* }
%struct.Dirty = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Layout*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, double, i32, i1, i1, i1, i1 }
%struct.Layout = type { i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Measured*, %struct.Frame*, double, double, double, double, double, double, double, double, %struct.nish_array*, i32, i32, i32, i1, i1 }
%struct.Store$$Binding$i32 = type { %struct.Rt*, i32, %struct.Cells$$Binding$i32$i32*, %struct.Cells$$Binding$i32$f64*, %struct.Cells$$Binding$i32$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$f64 = type { %struct.Rt*, i32, %struct.Cells$$Binding$f64$i32*, %struct.Cells$$Binding$f64$f64*, %struct.Cells$$Binding$f64$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$bool = type { %struct.Rt*, i32, %struct.Cells$$Binding$bool$i32*, %struct.Cells$$Binding$bool$f64*, %struct.Cells$$Binding$bool$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$$TextBuf = type { %struct.Rt*, i32, %struct.Cells$$Binding$$TextBuf$i32*, %struct.Cells$$Binding$$TextBuf$f64*, %struct.Cells$$Binding$$TextBuf$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.UiEvent = type { double, double, double, double, double, double, i32, i32, i32, i32, i32, i1 }
%struct.Routing = type { i1, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.Handler*, %struct.UiNode*, %struct.Pace*, double, %struct.Sides*, %struct.Input*, %struct.Handler*, %struct.Handler*, double, double }
%struct.Scope = type { %struct.Rt*, i32, i32 }
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.Signal$$Theme = type { %struct.Ref$$Theme* }
%struct.Ref$$Theme = type { %struct.Rt*, i32, i32, %struct.Theme* }
%struct.Theme = type { i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, double, double, double, double, double, %struct.nish_array* }
%struct.Shadow = type { double, double, double, double, double, i32, i1 }
%struct.ThemeToken = type { i8*, i32, i32, double, double, %struct.nish_array*, %struct.nish_array*, %struct.Typography*, i1, i8* }
%struct.Typography = type { %struct.nish_array*, double, double, double, double }
%struct.Pace = type { double, double, double, double, double, i1, double, double }
%struct.Sides = type { double, double, double, double }
%struct.Input = type { %struct.Ui*, %struct.UiEvent*, %struct.Focus*, %struct.nish_array*, %struct.nish_array*, double, double, %struct.Sides*, double, double, %struct.UiNode*, i32, i1, %struct.UiNode* }
%struct.Focus = type { %struct.Ui*, %struct.Signal$i32*, %struct.UiNode*, i32, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.Sides* }
%struct.TermEvent = type { i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i8*, i32, i32, i32, i32, %struct.nish_array*, i1 }
%struct.Cells$$Binding$$TextBuf$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$$TextBuf$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$$TextBuf$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$$TextBuf = type { %struct.UiNode*, i32, %struct.Ref$$TextBuf*, i1 }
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
%struct.Measured = type { double, double, double }
%struct.Frame = type { %struct.UiNode*, double, double, double, double, double, double, double, double, i32, i32, i32, i32, i1 }
%struct.nish_result.void.str = type { i1, i8* }
%struct.nish_result.bool.str = type { i1, i1, i8* }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.$Theme.en$Stale = type { i1, %struct.Theme*, i32 }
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
declare void @nish.DisplayList.clear(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture) #2
declare noundef double @nish.DisplayList.num(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.DisplayList.colour(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.DisplayList.kind(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare noundef align 8 %struct.Picture* @nish.DisplayList.picture(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare noundef align 8 %struct.Face* @nish.DisplayList.face(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare noundef i8 @nish.DisplayList.byte(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare void @nish.DisplayList.fill(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, i32 noundef) #2
declare void @nish.DisplayList.border(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef, i32 noundef) #2
declare void @nish.DisplayList.gradient(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef) #2
declare noundef zeroext i1 @nish.DisplayList.stop(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, double noundef, i32 noundef) #2
declare void @nish.DisplayList.shadow(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, i32 noundef) #2
declare void @nish.DisplayList.arc(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, double noundef, double noundef, double noundef, double noundef, double noundef, double noundef, i32 noundef) #2
declare void @nish.DisplayList.glyphs(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, double noundef, double noundef, double noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.DisplayList.typeset(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, double noundef, double noundef, double noundef, i32 noundef, %struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #0
declare void @nish.DisplayList.run(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, double noundef, double noundef, double noundef, i32 noundef) #2
declare void @nish.DisplayList.glyph(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, i8 noundef) #2
declare void @nish.DisplayList.image(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.Picture* noundef nonnull align 8 dereferenceable(24)) #2
declare void @nish.DisplayList.pushClip(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #2
declare void @nish.DisplayList.popClip(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture) #2
declare void @nish.DisplayList.pushOpacity(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, double noundef) #2
declare void @nish.DisplayList.popOpacity(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture) #2
declare void @nish.DisplayList.move(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.DisplayList.append(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.DisplayList.same(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare void @nish.DisplayList.cut(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.DisplayList.retype(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.DisplayList.put(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare void @nish.DisplayList.dye(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.DisplayList.add(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, i32 noundef) #2
declare noundef i32 @nish.DisplayList.shape(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, i32 noundef, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #2
declare noundef i32 @nish.opaque(i32 noundef) #4
declare void @nish.Picture.constructor(%struct.Picture* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.place(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #2
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.round(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef) #2
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.corners(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #2
declare void @nish.CpuPainter.constructor(%struct.CpuPainter* noundef nonnull noalias align 8 dereferenceable(168) nocapture) #0
declare noundef zeroext i1 @nish.CpuPainter.resize(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.CpuPainter.pixel(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.CpuPainter.limit(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #2
declare void @nish.CpuPainter.clear(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.draw(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture) #0
declare void @nish.CpuPainter.repaint(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.CpuPainter.unwind(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #2
declare void @nish.CpuPainter.run(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.CpuPainter.op(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.pushClip(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #2
declare void @nish.CpuPainter.popClip(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #2
declare void @nish.CpuPainter.pushOpacity(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, double noundef) #2
declare void @nish.CpuPainter.popOpacity(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #2
declare void @nish.CpuPainter.dye(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare void @nish.CpuPainter.bounds(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, double noundef, double noundef, double noundef, double noundef) #2
declare void @nish.CpuPainter.box(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef) #2
declare noundef double @nish.CpuPainter.through(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, double noundef, double noundef) #3
declare void @nish.CpuPainter.blend(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef i32 @nish.CpuPainter.place(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.CpuPainter.solid(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare void @nish.CpuPainter.drawFill(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.fillOuter(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture) #0
declare void @nish.CpuPainter.edge(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.CpuPainter.drawBorder(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.side(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.CpuPainter.drawGradient(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.between(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare void @nish.CpuPainter.drawShadow(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.drawArc(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.begin(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #2
declare void @nish.CpuPainter.drawRun(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, %struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare void @nish.CpuPainter.stamp(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.CpuPainter.cover(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.CpuPainter.ink(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.CpuPainter.drawGlyphs(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare noundef double @nish.CpuPainter.inkIn(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, double noundef, double noundef) #1
declare void @nish.CpuPainter.drawImage(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.sample(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, double noundef, double noundef) #2
declare void @nish.CpuPainter.take(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, double noundef, double noundef, double noundef) #2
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
declare void @nish.Round.load(%struct.Round* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #2
declare void @nish.Round.inside(%struct.Round* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef, double noundef, double noundef, double noundef) #2
declare noundef zeroext i1 @nish.Round.isEmpty(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Round.isSharp(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #1
declare noundef double @nish.Round.coverage(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef, double noundef) #1
declare void @nish.Round.span(%struct.Round* noundef nonnull align 8 dereferenceable(72) nocapture, double noundef, i32 noundef, i32 noundef) #2
declare noundef double @nish.Round.leftAt(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef) #1
declare noundef double @nish.Round.rightAt(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef) #1
declare void @nish.Outline.clear(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #2
declare noundef double @nish.Outline.x(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef double @nish.Outline.y(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Outline.isOn(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef i32 @nish.Outline.end(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare void @nish.Outline.point(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef i32 @nish.Outline.flag(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare void @nish.Outline.place(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef) #2
declare void @nish.Outline.close(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef i32 @nish.Coverage.at(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Coverage.open(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare noundef zeroext i1 @nish.Coverage.line(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.Coverage.span(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, double noundef, double noundef, double noundef, i32 noundef) #0
declare void @nish.Coverage.close(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #2
declare void @nish.Paint.constructor(%struct.Paint* noundef nonnull noalias align 8 dereferenceable(168) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #2
declare void @nish.Paint.update(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare noundef i32 @nish.Paint.damageLeft(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef i32 @nish.Paint.damageTop(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef i32 @nish.Paint.damageRight(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef i32 @nish.Paint.damageBottom(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.Paint.walk(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare noundef i32 @nish.Paint.spanStart(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef i32 @nish.Paint.spanLength(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef i32 @nish.Paint.edge(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Paint.side(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Paint.word(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Paint.setWord(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef align 8 %struct.UiNode* @nish.Paint.unstack(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture) #2
declare void @nish.Paint.span(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Paint.whole(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.Paint.hurt(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.Paint.hurtNode(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Paint.isHurt(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, double noundef, double noundef, double noundef, double noundef) #3
declare noundef zeroext i1 @nish.Paint.isAtHome(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #3
declare void @nish.Paint.hurtTree(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Paint.begin(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture) #2
declare void @nish.Paint.restart(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.Paint.reserve(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare void @nish.Paint.keep(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Paint.look(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare void @nish.Paint.renew(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Paint.pack(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.Paint.build(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare void @nish.Paint.draw(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare void @nish.Paint.reach(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, double noundef, double noundef, double noundef, double noundef) #2
declare void @nish.Face.constructor(%struct.Face* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72)) #2
declare noundef align 8 %struct.GlyphAtlas* @nish.Face.atlas(%struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture, double noundef, i32 noundef) #0
declare void @nish.GlyphAtlas.constructor(%struct.GlyphAtlas* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72), double noundef) #2
declare noundef double @nish.GlyphAtlas.size(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #1
declare noundef i32 @nish.GlyphAtlas.rows(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #1
declare noundef i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.x(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.y(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.width(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.height(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.left(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.top(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare void @nish.GlyphAtlas.clean(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture) #2
declare void @nish.GlyphAtlas.reset(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, double noundef) #0
declare void @nish.GlyphAtlas.blank(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #2
declare noundef i32 @nish.GlyphAtlas.room(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.shelf(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.GlyphAtlas.strip(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.GlyphAtlas.copy(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.put(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #2
declare void @nish.Font.constructor(%struct.Font* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef i32 @nish.Font.glyphOf(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.narrowGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.wideGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.advance(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef i32 @nish.Font.kern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.nish_result.bool.str* @nish.Font.outline(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef i32 @nish.Font.bearing(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef i32 @nish.Font.record(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef i32 @nish.Font.located(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.part(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef zeroext i1 @nish.Font.simple(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef double @nish.Font.step(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.composite(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef nonnull align 8 i8* @nish.Font.open(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare noundef align 8 %struct.Table* @nish.Font.table(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #2
declare noundef zeroext i1 @nish.Font.openMap(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare noundef zeroext i1 @nish.Font.openGpos(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare noundef i32 @nish.Font.language(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.openLookup(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Font.openKern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare noundef i32 @nish.Font.entry(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8) #1
declare void @nish.Table.constructor(%struct.Table* noundef nonnull noalias align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Ui.constructor(%struct.Ui* noundef nonnull noalias align 8 dereferenceable(160) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), %struct.Ui* noundef align 8) #0
declare noundef align 8 %struct.Scope* @nish.Ui.enterOwner(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare void @nish.Ui.reveal(%struct.Ui* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$i32* @nish.Ui.focusSignal(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$$Theme* @nish.Ui.theme(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare void @nish.Ui.followFocus(%struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.row(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.column(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.text(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.Ui.font(%struct.Ui* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.image(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i32 noundef, i32 noundef) #0
declare void @nish.Ui.viewport(%struct.Ui* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.make(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #0
declare void @nish.UiNode.constructor(%struct.UiNode* noundef nonnull noalias align 8 dereferenceable(184) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexCol(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexRowReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexColReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexNowrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyBetween(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyAround(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyEvenly(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentBetween(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentAround(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentEvenly(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfBaseline(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.basisAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.width(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.widthAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.height(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.heightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minWidthAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minHeightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxWidthNone(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxHeightNone(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.paddingLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.paddingTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.paddingRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.paddingBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.border(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.borderLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.borderTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.borderRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.borderBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginLeftAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginTopAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginRightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginBottomAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.relative(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.left(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.leftAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.top(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.topAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.right(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.rightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bottomAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.fontSize(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.font(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Face* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxLines(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.color(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.background(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.rounded(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.shift(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.clip(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.fit(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.UiNode.imageBox(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.Shape* noundef nonnull align 8 dereferenceable(64)) #2
declare noundef double @nish.UiNode.inset(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare noundef double @nish.UiNode.edge(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.checked(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.pressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.text(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.child(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.topmost(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onPointerDown(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onPointerUp(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onPointerMove(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onKey(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onWheel(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onDrag(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onReveal(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onText(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.pointerEvents(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(80) %struct.NodeInput* @nish.UiNode.inputs(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) nocapture) #2
declare noundef nonnull align 8 dereferenceable(80) %struct.NodeInput* @nish.UiNode.slots(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) nocapture) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindFlow(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindWrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindJustify(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindItems(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindContent(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindSelf(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindGrow(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindShrink(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBasis(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBasisPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMinWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMinWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMinHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMinHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMaxWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMaxWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMaxHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMaxHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindAspectRatio(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindGapX(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindGapY(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPadding(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPaddingLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPaddingTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPaddingRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPaddingBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorder(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorderLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorderTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorderRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorderBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMargin(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMarginLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMarginTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMarginRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMarginBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindAbsolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindFontSize(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindColor(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBackground(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindRounded(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindOpacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindChecked(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindI32(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindF64(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBool(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.take(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.isAbsolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.UiNode.put(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, double noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.own(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.either(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, double noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.outer(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.inner(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.refuse(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef zeroext i1 @nish.UiNode.follows(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i1 noundef zeroext) #2
declare void @nish.UiNode.hold(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16), i1 noundef zeroext) #0
declare void @nish.UiNode.showBytes(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.UiNode.isFixed(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef double @nish.UiNode.x(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef double @nish.UiNode.y(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef double @nish.UiNode.w(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef double @nish.UiNode.h(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef i32 @nish.UiNode.glyphs(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef i8 @nish.UiNode.glyph(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare noundef align 8 %struct.TextLines* @nish.UiNode.lines(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef) #0
declare noundef nonnull align 8 i8* @nish.UiNode.shown(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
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
declare noundef zeroext i1 @nish.TextBuf.spliceBytes(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 i8* @nish.TextBuf.toStr(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.TextBuf.moveOut(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #2
declare void @nish.Bound.constructor(%struct.Bound* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16)) #2
declare void @nish.NodeStates.constructor(%struct.NodeStates* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext) #2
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
declare void @nish.TextLines.read(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32), i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.TextLines.open(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32)) #0
declare void @nish.TextLines.byte(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TextLines.isFor(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef i8 @nish.TextLines.held(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #1
declare noundef double @nish.TextLines.overhang(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #1
declare void @nish.TextLines.close(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture) #0
declare void @nish.TextLines.fit(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, double noundef, double noundef, i32 noundef) #0
declare noundef i32 @nish.TextLines.count(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #1
declare noundef i32 @nish.TextLines.start(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #1
declare noundef i32 @nish.TextLines.glyph(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #1
declare noundef double @nish.TextLines.x(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #1
declare void @nish.TextLines.seek(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, double noundef, i32 noundef, i32 noundef, double noundef) #0
declare void @nish.TextLines.place(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, double noundef) #0
declare noundef i32 @nish.TextLines.bytesOf(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.TextLines.expect(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare void @nish.TextLines.add(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare void @nish.TextLines.drop(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture) #0
declare noundef zeroext i1 @nish.TextLines.breaks(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #1
declare noundef i32 @nish.TextLines.after(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #1
declare noundef i32 @nish.TextLines.line(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, double noundef) #2
declare noundef i32 @nish.TextLines.narrowest(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextLines.tail(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #3
declare void @nish.TextLines.show(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare void @nish.TextLines.cut(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, double noundef) #0
declare void @nish.Signal$bool.constructor(%struct.Signal$bool* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef zeroext i1 @nish.Signal$bool.get(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef zeroext i1 @nish.Signal$bool.peek(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef zeroext i1 @nish.Signal$bool.set(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Signal$bool.dispose(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Dirty.constructor(%struct.Dirty* noundef nonnull noalias align 8 dereferenceable(104) nocapture, %struct.Layout* noundef nonnull align 8 dereferenceable(168)) #2
declare noundef zeroext i1 @nish.Dirty.content(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Dirty.size(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Dirty.paint(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare void @nish.Dirty.shift(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare void @nish.Dirty.afterLayout(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #2
declare void @nish.Dirty.ask(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #2
declare void @nish.Dirty.frame(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare noundef double @nish.Dirty.tall(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef zeroext i1 @nish.Dirty.settle(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Dirty.layout(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Dirty.repaint(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture) #0
declare void @nish.Layout.constructor(%struct.Layout* noundef nonnull noalias align 8 dereferenceable(168) nocapture) #2
declare noundef i32 @nish.Layout.add(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef double @nish.Layout.length(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.put(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef i32 @nish.Layout.choice(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.choose(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isSeen(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isFixed(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isApart(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.Layout.resize(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.box(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Layout.forget(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef zeroext i1 @nish.Layout.isLaidOut(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isDone(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.Layout.begin(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #2
declare void @nish.Layout.run(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare void @nish.Layout.shift(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.inside(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef double @nish.Layout.tall(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef double @nish.Layout.got(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Layout.keep(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.pixels(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef double @nish.Layout.before(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef double @nish.Layout.edges(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef double @nish.Layout.margin(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef double @nish.Layout.inset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef double @nish.Layout.margins(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Layout.autoMargins(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef double @nish.Layout.clamp(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef, double noundef) #1
declare noundef zeroext i1 @nish.Layout.isRow(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isBack(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isOneLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.inFlow(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef i32 @nish.Layout.alignOf(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef zeroext i1 @nish.Layout.stretches(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(96) %struct.Frame* @nish.Layout.enter(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare void @nish.Layout.leave(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #2
declare noundef double @nish.Layout.widthIn(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #2
declare noundef double @nish.Layout.fit(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #2
declare noundef double @nish.Layout.byRatio(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef double @nish.Layout.contentHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #2
declare noundef double @nish.Layout.heightAt(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, double noundef, i1 noundef zeroext) #2
declare void @nish.Layout.answerWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #2
declare void @nish.Layout.answerHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef, double noundef) #0
declare void @nish.Layout.drain(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.Layout.advance(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.Layout.ask(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef) #0
declare noundef double @nish.Layout.imageHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #1
declare noundef double @nish.Layout.imageWidth(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #1
declare void @nish.Layout.sumWidths(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.Layout.sumColumns(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef double @nish.Layout.share(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef double @nish.Layout.givenHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.flow(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef zeroext i1 @nish.Layout.sizeItems(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare noundef double @nish.Layout.itemWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef zeroext i1 @nish.Layout.sizeItem(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef double @nish.Layout.within(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef double @nish.Layout.leastOf(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef double @nish.Layout.lineLimit(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.breakLines(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.endLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Layout.lineEnd(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.flexLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Layout.flexLine(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef double @nish.Layout.weight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Layout.sizeAcross(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef double @nish.Layout.itemHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef zeroext i1 @nish.Layout.isOnBaseline(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Layout.isFirm(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.findShared(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef double @nish.Layout.sizeLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.spread(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, i32 noundef, i1 noundef zeroext) #2
declare void @nish.Layout.alignLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext, double noundef) #0
declare void @nish.Layout.alignMain(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare void @nish.Layout.alignCross(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #0
declare noundef double @nish.Layout.offset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, i1 noundef zeroext) #4
declare void @nish.Layout.findBaseline(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.settleAll(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.settle(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Layout.settleAbsolute(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare void @nish.Layout.sizeApart(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef double @nish.Layout.between(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef double @nish.Layout.absoluteAt(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #2
declare void @nish.Layout.sizeTop(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Layout.snapAll(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare void @nish.Layout.snap(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #2
declare noundef double @nish.Layout.snapped(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, double noundef) #1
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
declare void @nish.UiEvent.constructor(%struct.UiEvent* noundef nonnull noalias align 8 dereferenceable(72) nocapture) #2
declare void @nish.UiEvent.pass(%struct.UiEvent* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare void @nish.UiEvent.start(%struct.UiEvent* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare void @nish.Routing.rest(%struct.Routing* noundef nonnull align 8 dereferenceable(120) nocapture) #2
declare void @nish.Scope.constructor(%struct.Scope* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288)) #2
declare noundef zeroext i1 @nish.Scope.enter(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare noundef zeroext i1 @nish.Scope.leave(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Scope.dispose(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Signal$i32.constructor(%struct.Signal$i32* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef i32 @nish.Signal$i32.get(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef i32 @nish.Signal$i32.peek(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef zeroext i1 @nish.Signal$i32.set(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Signal$i32.dispose(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Signal$$Theme.constructor(%struct.Signal$$Theme* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$$Theme* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Signal$$Theme.get(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Signal$$Theme.peek(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef zeroext i1 @nish.Signal$$Theme.set(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture, %struct.Theme* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Signal$$Theme.dispose(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Ref$$Theme.constructor(%struct.Ref$$Theme* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.Theme* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef zeroext i1 @nish.Ref$$Theme.live(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Ref$$Theme.get(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Ref$$Theme.peek(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$Theme.en$Stale* @nish.Ref$$Theme.read(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$Theme.dispose(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Theme.constructor(%struct.Theme* noundef nonnull noalias align 8 dereferenceable(184) nocapture) #2
declare noundef i32 @nish.Theme.spacing(%struct.Theme* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare noundef nonnull align 8 i8* @nish.Theme.put(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull align 8 dereferenceable(72)) #0
declare noundef nonnull align 8 i8* @nish.Theme.take(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Theme.give(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Theme.setColor(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Theme.setPixels(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Theme.setShadow(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef zeroext i1 @nish.Theme.setWeight(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Theme.setLineHeight(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, double noundef) #2
declare noundef zeroext i1 @nish.Theme.setDuration(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, double noundef) #2
declare void @nish.Shadow.constructor(%struct.Shadow* noundef nonnull noalias align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef, double noundef, double noundef, double noundef, i1 noundef zeroext) #2
declare void @nish.ThemeToken.constructor(%struct.ThemeToken* noundef nonnull noalias align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(72) %struct.ThemeToken* @nish.ThemeToken.deprecate(%struct.ThemeToken* noundef nonnull align 8 dereferenceable(72), i8* noundef nonnull noalias readonly align 8) #2
declare void @nish.Typography.constructor(%struct.Typography* noundef nonnull noalias align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), double noundef, double noundef, double noundef, double noundef) #2
declare void @nish.Pace.land(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, i1 noundef zeroext) #2
declare void @nish.Pace.forget(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture) #2
declare noundef zeroext i1 @nish.Pace.isAway(%struct.Pace* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #1
declare void @nish.Pace.move(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #2
declare void @nish.Pace.lift(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #2
declare noundef zeroext i1 @nish.Pace.isAlong(%struct.Pace* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #1
declare void @nish.Pace.keep(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef) #2
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.box(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.of(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef zeroext i1 @nish.Sides.has(%struct.Sides* noundef nonnull readonly align 8 dereferenceable(32) nocapture, double noundef, double noundef) #1
declare void @nish.Input.constructor(%struct.Input* noundef nonnull noalias align 8 dereferenceable(104), %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef align 8 %struct.UiNode* @nish.Input.hit(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef, double noundef) #0
declare void @nish.Input.take(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.TermEvent* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #0
declare void @nish.Input.move(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef) #0
declare void @nish.Input.press(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef) #0
declare void @nish.Input.release(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef) #0
declare void @nish.Input.pointer(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.Input.touch(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, i32 noundef, double noundef, double noundef, i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Input.tick(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #0
declare void @nish.Input.wheel(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef, double noundef) #0
declare void @nish.Input.key(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.Input.leave(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Input.drop(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Input.pull(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef) #0
declare void @nish.Input.drag(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef, double noundef, i32 noundef) #2
declare void @nish.Input.dragTo(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef, double noundef, i32 noundef) #0
declare void @nish.Input.capture(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.begin(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.hover(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.hold(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.mark(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8, %struct.UiNode* noundef align 8, i1 noundef zeroext) #0
declare void @nish.Focus.constructor(%struct.Focus* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef align 8 %struct.UiNode* @nish.Focus.node(%struct.Focus* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Focus.focus(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Focus.blur(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Focus.next(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Focus.previous(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare void @nish.Focus.take(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef align 8) #0
declare noundef zeroext i1 @nish.Focus.place(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Focus.step(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, i1 noundef zeroext) #0
declare noundef align 8 %struct.UiNode* @nish.Focus.nearest(%struct.Focus* noundef nonnull readonly align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef readonly align 8 nocapture, i1 noundef zeroext) #1
declare void @nish.Focus.moveTo(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.TermEvent.constructor(%struct.TermEvent* noundef nonnull noalias align 8 dereferenceable(80) nocapture, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$$TextBuf$i32.make(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$i32.update(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$$TextBuf$f64.make(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$f64.update(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$$TextBuf$bool.make(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$bool.update(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$$TextBuf.constructor(%struct.Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$bool$i32.make(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$bool$i32.update(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$bool$f64.make(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$bool$f64.update(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$bool$bool.make(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Binding$bool$bool.update(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$bool.constructor(%struct.Binding$bool* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$f64$i32.make(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$f64$i32.update(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$f64$f64.make(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$f64$f64.update(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$f64$bool.make(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Binding$f64$bool.update(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$f64.constructor(%struct.Binding$f64* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$i32$i32.make(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$i32$i32.update(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$i32$f64.make(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$i32$f64.update(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$i32$bool.make(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Binding$i32$bool.update(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$i32.constructor(%struct.Binding$i32* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare void @nish.Frame.constructor(%struct.Frame* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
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

define internal noundef nonnull align 8 dereferenceable(168) %struct.CpuPainter* @drawn(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture %list) #0 {
entry:
  %painter.addr = alloca %struct.CpuPainter*, align 8
  %0 = call i8* @nish_alloc_struct(i64 168)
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

define internal noundef i32 @marked(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture %painter) #1 {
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
  %10 = call i8* @nish_alloc_struct(i64 56)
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
  %42 = call i8* @nish_alloc_struct(i64 24)
  %43 = bitcast i8* %42 to %struct.nish_array*
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 0
  store i64 0, i64* %44, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 1
  store i64 0, i64* %45, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 2
  store i8* null, i8** %46, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %47 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 5
  store %struct.nish_array* %43, %struct.nish_array** %47, align 8, !tbaa !31
  %48 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 6
  store i32 0, i32* %48, align 4, !tbaa !32
  %49 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 7
  store i32 0, i32* %49, align 4, !tbaa !33
  store %struct.DisplayList* %11, %struct.DisplayList** %list.addr, align 8
  %50 = fdiv double 0x0000000000000000, 0x0000000000000000
  store double %50, double* %nan.addr, align 8
  %51 = fdiv double 0x3FF0000000000000, 0x0000000000000000
  store double %51, double* %huge.addr, align 8
  %52 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %53 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %54 = load double, double* %nan.addr, align 8
  %55 = load double, double* %huge.addr, align 8
  %56 = fneg double %55
  %57 = load double, double* %huge.addr, align 8
  %58 = fneg double 0x4010000000000000
  %59 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %53, double %54, double %56, double %57, double %58)
  %60 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.fill(%struct.DisplayList* %52, %struct.Shape* %59, i32 %60)
  %61 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %62 = call double @nish.DisplayList.num(%struct.DisplayList* %61, i32 0, i32 0)
  %63 = fcmp oeq double %62, 0x0000000000000000
  br i1 %63, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %64 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %65 = call double @nish.DisplayList.num(%struct.DisplayList* %64, i32 0, i32 1)
  %66 = fneg double 0x4030000000000000
  %67 = fcmp olt double %65, %66
  br label %land.end.1

land.end.1:
  %68 = phi i1 [ false, %entry ], [ %67, %land.rhs.1 ]
  br i1 %68, label %land.rhs, label %land.end

land.rhs:
  %69 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %70 = call double @nish.DisplayList.num(%struct.DisplayList* %69, i32 0, i32 1)
  %71 = load double, double* %huge.addr, align 8
  %72 = fneg double %71
  %73 = fcmp ogt double %70, %72
  br label %land.end

land.end:
  %74 = phi i1 [ false, %land.end.1 ], [ %73, %land.rhs ]
  %75 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [42 x i8] }* @.str.0 to i8*), i1 %74)
  %76 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %77 = call double @nish.DisplayList.num(%struct.DisplayList* %76, i32 0, i32 2)
  %78 = fcmp ogt double %77, 0x4030000000000000
  br i1 %78, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %79 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %80 = call double @nish.DisplayList.num(%struct.DisplayList* %79, i32 0, i32 2)
  %81 = load double, double* %huge.addr, align 8
  %82 = fcmp olt double %80, %81
  br label %land.end.3

land.end.3:
  %83 = phi i1 [ false, %land.end ], [ %82, %land.rhs.3 ]
  br i1 %83, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %84 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %85 = call double @nish.DisplayList.num(%struct.DisplayList* %84, i32 0, i32 3)
  %86 = fcmp oeq double %85, 0x0000000000000000
  br label %land.end.2

land.end.2:
  %87 = phi i1 [ false, %land.end.3 ], [ %86, %land.rhs.2 ]
  %88 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [52 x i8] }* @.str.1 to i8*), i1 %87)
  %89 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %90 = call i32 @nish.DisplayList.colour(%struct.DisplayList* %89, i32 0, i32 0)
  %91 = icmp eq i32 %90, 4294901760
  %92 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.2 to i8*), i1 %91)
  %93 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %94 = call i32 @nish.DisplayList.kind(%struct.DisplayList* %93, i32 0)
  %95 = icmp eq i32 %94, 0
  %96 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.3 to i8*), i1 %95)
  %97 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %98 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %99 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %98, double 0x0000000000000000, double 0x0000000000000000, double 0x4020000000000000, double 0x4020000000000000)
  %100 = call %struct.Shape* @nish.Shape.corners(%struct.Shape* %99, double 0x0000000000000000, double 0x0000000000000000, double 0x0000000000000000, double 0x4000000000000000)
  %101 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.fill(%struct.DisplayList* %97, %struct.Shape* %100, i32 %101)
  %102 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %103 = call i32 @nish.DisplayList.kind(%struct.DisplayList* %102, i32 1)
  %104 = icmp eq i32 %103, 1
  %105 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.4 to i8*), i1 %104)
  %106 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.pushOpacity(%struct.DisplayList* %106, double 0x401C000000000000)
  %107 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %108 = fneg double 0x3FF0000000000000
  call void @nish.DisplayList.pushOpacity(%struct.DisplayList* %107, double %108)
  %109 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %110 = load double, double* %nan.addr, align 8
  call void @nish.DisplayList.pushOpacity(%struct.DisplayList* %109, double %110)
  %111 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %112 = call double @nish.DisplayList.num(%struct.DisplayList* %111, i32 2, i32 0)
  %113 = fcmp oeq double %112, 0x3FF0000000000000
  br i1 %113, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %114 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %115 = call double @nish.DisplayList.num(%struct.DisplayList* %114, i32 3, i32 0)
  %116 = fcmp oeq double %115, 0x0000000000000000
  br label %land.end.5

land.end.5:
  %117 = phi i1 [ false, %land.end.2 ], [ %116, %land.rhs.5 ]
  br i1 %117, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %118 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %119 = call double @nish.DisplayList.num(%struct.DisplayList* %118, i32 4, i32 0)
  %120 = fcmp oeq double %119, 0x0000000000000000
  br label %land.end.4

land.end.4:
  %121 = phi i1 [ false, %land.end.5 ], [ %120, %land.rhs.4 ]
  %122 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.5 to i8*), i1 %121)
  %123 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %124 = call double @nish.DisplayList.num(%struct.DisplayList* %123, i32 5, i32 0)
  %125 = fcmp oeq double %124, 0x0000000000000000
  br i1 %125, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %126 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %127 = call double @nish.DisplayList.num(%struct.DisplayList* %126, i32 -1, i32 0)
  %128 = fcmp oeq double %127, 0x0000000000000000
  br label %land.end.7

land.end.7:
  %129 = phi i1 [ false, %land.end.4 ], [ %128, %land.rhs.7 ]
  br i1 %129, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %130 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %131 = call i32 @nish.DisplayList.colour(%struct.DisplayList* %130, i32 9, i32 0)
  %132 = icmp eq i32 %131, 0
  br label %land.end.6

land.end.6:
  %133 = phi i1 [ false, %land.end.7 ], [ %132, %land.rhs.6 ]
  %134 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.6 to i8*), i1 %133)
  %135 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %136 = call %struct.Picture* @nish.DisplayList.picture(%struct.DisplayList* %135, i32 9)
  %137 = icmp eq %struct.Picture* %136, null
  br i1 %137, label %land.rhs.9, label %land.end.9

land.rhs.9:
  %138 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %139 = call %struct.Picture* @nish.DisplayList.picture(%struct.DisplayList* %138, i32 0)
  %140 = icmp eq %struct.Picture* %139, null
  br label %land.end.9

land.end.9:
  %141 = phi i1 [ false, %land.end.6 ], [ %140, %land.rhs.9 ]
  br i1 %141, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %142 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %143 = call i8 @nish.DisplayList.byte(%struct.DisplayList* %142, i32 0)
  %144 = icmp eq i8 %143, 0
  br label %land.end.8

land.end.8:
  %145 = phi i1 [ false, %land.end.9 ], [ %144, %land.rhs.8 ]
  %146 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.7 to i8*), i1 %145)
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
  %10 = call i8* @nish_alloc_struct(i64 56)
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
  %42 = call i8* @nish_alloc_struct(i64 24)
  %43 = bitcast i8* %42 to %struct.nish_array*
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 0
  store i64 0, i64* %44, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 1
  store i64 0, i64* %45, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 2
  store i8* null, i8** %46, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %47 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 5
  store %struct.nish_array* %43, %struct.nish_array** %47, align 8, !tbaa !31
  %48 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 6
  store i32 0, i32* %48, align 4, !tbaa !32
  %49 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 7
  store i32 0, i32* %49, align 4, !tbaa !33
  store %struct.DisplayList* %11, %struct.DisplayList** %list.addr, align 8
  %50 = call i8* @nish_alloc_struct(i64 24)
  %51 = bitcast i8* %50 to %struct.nish_array*
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 0
  store i64 0, i64* %52, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 1
  store i64 0, i64* %53, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 2
  store i8* null, i8** %54, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  store %struct.nish_array* %51, %struct.nish_array** %none.addr, align 8
  %55 = insertvalue { i32, [2 x i64] } zeroinitializer, i32 1, 0
  %56 = ptrtoint %struct.Suite* %t to i64
  %57 = insertvalue { i32, [2 x i64] } %55, i64 %56, 1, 0
  %58 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %59 = ptrtoint %struct.DisplayList* %58 to i64
  %60 = insertvalue { i32, [2 x i64] } %57, i64 %59, 1, 1
  store { i32, [2 x i64] } %60, { i32, [2 x i64] }* %last.addr, align 8
  %61 = insertvalue { i32, [3 x i64] } zeroinitializer, i32 1, 0
  %62 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %63 = ptrtoint %struct.DisplayList* %62 to i64
  %64 = insertvalue { i32, [3 x i64] } %61, i64 %63, 1, 0
  %65 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %66 = ptrtoint %struct.Shape* %65 to i64
  %67 = insertvalue { i32, [3 x i64] } %64, i64 %66, 1, 1
  %68 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %69 = ptrtoint %struct.nish_array* %68 to i64
  %70 = insertvalue { i32, [3 x i64] } %67, i64 %69, 1, 2
  store { i32, [3 x i64] } %70, { i32, [3 x i64] }* %fills.addr, align 8
  %71 = load { i32, [3 x i64] }, { i32, [3 x i64] }* %fills.addr, align 8
  call void @$ref.0.fr0.void.0({ i32, [3 x i64] } %71)
  %72 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.clear(%struct.DisplayList* %72)
  %73 = load { i32, [2 x i64] }, { i32, [2 x i64] }* %last.addr, align 8
  call void @$ref.0.fr1.str.void.1({ i32, [2 x i64] } %73, i8* bitcast ({ i64, [12 x i8] }* @.str.8 to i8*))
  %74 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %75 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.glyphs(%struct.DisplayList* %74, double 0x3FF0000000000000, double 0x4000000000000000, double 0x4008000000000000, i32 %75, i8* bitcast ({ i64, [4 x i8] }* @.str.9 to i8*))
  %76 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %77 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.glyphs(%struct.DisplayList* %76, double 0x3FF0000000000000, double 0x4000000000000000, double 0x4008000000000000, i32 %77, i8* bitcast ({ i64, [4 x i8] }* @.str.10 to i8*))
  %78 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.clear(%struct.DisplayList* %78)
  %79 = load { i32, [2 x i64] }, { i32, [2 x i64] }* %last.addr, align 8
  call void @$ref.0.fr1.str.void.1({ i32, [2 x i64] } %79, i8* bitcast ({ i64, [22 x i8] }* @.str.11 to i8*))
  %80 = load { i32, [3 x i64] }, { i32, [3 x i64] }* %fills.addr, align 8
  call void @$ref.0.fr0.void.0({ i32, [3 x i64] } %80)
  %81 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.cut(%struct.DisplayList* %81, i32 1, i32 0)
  %82 = load { i32, [2 x i64] }, { i32, [2 x i64] }* %last.addr, align 8
  call void @$ref.0.fr1.str.void.1({ i32, [2 x i64] } %82, i8* bitcast ({ i64, [10 x i8] }* @.str.12 to i8*))
  %83 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.clear(%struct.DisplayList* %83)
  %84 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %85 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.arc(%struct.DisplayList* %84, double 0x4020000000000000, double 0x4020000000000000, double 0x4018000000000000, double 0x0000000000000000, double 0x0000000000000000, double 0x4076800000000000, i32 %85)
  %86 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %87 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %86, i32 0, i32 6
  %88 = load i32, i32* %87, align 4, !tbaa !32
  %89 = icmp eq i32 %88, 1
  br i1 %89, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %90 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %91 = call double @nish.DisplayList.num(%struct.DisplayList* %90, i32 0, i32 6)
  %92 = fcmp oeq double %91, 0x0000000000000000
  br label %land.end.1

land.end.1:
  %93 = phi i1 [ false, %entry ], [ %92, %land.rhs.1 ]
  br i1 %93, label %land.rhs, label %land.end

land.rhs:
  %94 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %95 = call i32 @nish.DisplayList.colour(%struct.DisplayList* %94, i32 0, i32 1)
  %96 = icmp eq i32 %95, 0
  br label %land.end

land.end:
  %97 = phi i1 [ false, %land.end.1 ], [ %96, %land.rhs ]
  %98 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [53 x i8] }* @.str.13 to i8*), i1 %97)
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
  %10 = call i8* @nish_alloc_struct(i64 56)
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
  %42 = call i8* @nish_alloc_struct(i64 24)
  %43 = bitcast i8* %42 to %struct.nish_array*
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 0
  store i64 0, i64* %44, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 1
  store i64 0, i64* %45, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 2
  store i8* null, i8** %46, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %47 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 5
  store %struct.nish_array* %43, %struct.nish_array** %47, align 8, !tbaa !31
  %48 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 6
  store i32 0, i32* %48, align 4, !tbaa !32
  %49 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 7
  store i32 0, i32* %49, align 4, !tbaa !33
  store %struct.DisplayList* %11, %struct.DisplayList** %list.addr, align 8
  %50 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %51 = call i32 @nish.opaque(i32 16711680)
  %52 = call i1 @nish.DisplayList.stop(%struct.DisplayList* %50, double 0x0000000000000000, i32 %51)
  %53 = xor i1 %52, true
  %54 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.14 to i8*), i1 %53)
  %55 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %56 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %57 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %56, double 0x0000000000000000, double 0x0000000000000000, double 0x4020000000000000, double 0x4020000000000000)
  %58 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.fill(%struct.DisplayList* %55, %struct.Shape* %57, i32 %58)
  %59 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %60 = call i32 @nish.opaque(i32 16711680)
  %61 = call i1 @nish.DisplayList.stop(%struct.DisplayList* %59, double 0x0000000000000000, i32 %60)
  %62 = xor i1 %61, true
  %63 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.15 to i8*), i1 %62)
  %64 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.clear(%struct.DisplayList* %64)
  %65 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %66 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %67 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %66, double 0x0000000000000000, double 0x0000000000000000, double 0x4030000000000000, double 0x4030000000000000)
  call void @nish.DisplayList.gradient(%struct.DisplayList* %65, %struct.Shape* %67, double 0x4056800000000000)
  %68 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %69 = call %struct.CpuPainter* @drawn(%struct.DisplayList* %68)
  %70 = call i32 @marked(%struct.CpuPainter* %69)
  %71 = icmp eq i32 %70, 0
  %72 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.16 to i8*), i1 %71)
  %73 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %74 = call i32 @nish.opaque(i32 16711680)
  %75 = call i1 @nish.DisplayList.stop(%struct.DisplayList* %73, double 0x3FE0000000000000, i32 %74)
  br i1 %75, label %land.rhs, label %land.end

land.rhs:
  %76 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %77 = call i32 @nish.opaque(i32 255)
  %78 = call i1 @nish.DisplayList.stop(%struct.DisplayList* %76, double 0x3FC999999999999A, i32 %77)
  br label %land.end

land.end:
  %79 = phi i1 [ false, %entry ], [ %78, %land.rhs ]
  %80 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.17 to i8*), i1 %79)
  %81 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %82 = call double @nish.DisplayList.num(%struct.DisplayList* %81, i32 0, i32 11)
  %83 = fcmp oeq double %82, 0x3FE0000000000000
  %84 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.18 to i8*), i1 %83)
  %85 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %86 = call i32 @nish.opaque(i32 16711680)
  %87 = call i1 @nish.DisplayList.stop(%struct.DisplayList* %85, double 0x3FF0000000000000, i32 %86)
  br i1 %87, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %88 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %89 = call i32 @nish.opaque(i32 16711680)
  %90 = call i1 @nish.DisplayList.stop(%struct.DisplayList* %88, double 0x4022000000000000, i32 %89)
  br label %land.end.2

land.end.2:
  %91 = phi i1 [ false, %land.end ], [ %90, %land.rhs.2 ]
  br i1 %91, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %92 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %93 = call double @nish.DisplayList.num(%struct.DisplayList* %92, i32 0, i32 13)
  %94 = fcmp oeq double %93, 0x3FF0000000000000
  br label %land.end.1

land.end.1:
  %95 = phi i1 [ false, %land.end.2 ], [ %94, %land.rhs.1 ]
  %96 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.19 to i8*), i1 %95)
  %97 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %98 = call i32 @nish.opaque(i32 16711680)
  %99 = call i1 @nish.DisplayList.stop(%struct.DisplayList* %97, double 0x3FF0000000000000, i32 %98)
  %100 = xor i1 %99, true
  br i1 %100, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %101 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %102 = call double @nish.DisplayList.num(%struct.DisplayList* %101, i32 0, i32 9)
  %103 = fcmp oeq double %102, 0x4010000000000000
  br label %land.end.3

land.end.3:
  %104 = phi i1 [ false, %land.end.1 ], [ %103, %land.rhs.3 ]
  %105 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.20 to i8*), i1 %104)
  %106 = call i8* @nish_alloc_struct(i64 56)
  %107 = bitcast i8* %106 to %struct.DisplayList*
  %108 = call i8* @nish_alloc_struct(i64 24)
  %109 = bitcast i8* %108 to %struct.nish_array*
  %110 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %109, i64 0, i32 0
  store i64 0, i64* %110, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %111 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %109, i64 0, i32 1
  store i64 0, i64* %111, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %112 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %109, i64 0, i32 2
  store i8* null, i8** %112, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %113 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %107, i32 0, i32 0
  store %struct.nish_array* %109, %struct.nish_array** %113, align 8, !tbaa !26
  %114 = call i8* @nish_alloc_struct(i64 24)
  %115 = bitcast i8* %114 to %struct.nish_array*
  %116 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %115, i64 0, i32 0
  store i64 0, i64* %116, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %117 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %115, i64 0, i32 1
  store i64 0, i64* %117, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %118 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %115, i64 0, i32 2
  store i8* null, i8** %118, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %119 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %107, i32 0, i32 1
  store %struct.nish_array* %115, %struct.nish_array** %119, align 8, !tbaa !27
  %120 = call i8* @nish_alloc_struct(i64 24)
  %121 = bitcast i8* %120 to %struct.nish_array*
  %122 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %121, i64 0, i32 0
  store i64 0, i64* %122, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %123 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %121, i64 0, i32 1
  store i64 0, i64* %123, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %124 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %121, i64 0, i32 2
  store i8* null, i8** %124, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %125 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %107, i32 0, i32 2
  store %struct.nish_array* %121, %struct.nish_array** %125, align 8, !tbaa !28
  %126 = call i8* @nish_alloc_struct(i64 24)
  %127 = bitcast i8* %126 to %struct.nish_array*
  %128 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %127, i64 0, i32 0
  store i64 0, i64* %128, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %129 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %127, i64 0, i32 1
  store i64 0, i64* %129, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %130 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %127, i64 0, i32 2
  store i8* null, i8** %130, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %131 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %107, i32 0, i32 3
  store %struct.nish_array* %127, %struct.nish_array** %131, align 8, !tbaa !29
  %132 = call i8* @nish_alloc_struct(i64 24)
  %133 = bitcast i8* %132 to %struct.nish_array*
  %134 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %133, i64 0, i32 0
  store i64 0, i64* %134, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %135 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %133, i64 0, i32 1
  store i64 0, i64* %135, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %136 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %133, i64 0, i32 2
  store i8* null, i8** %136, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %137 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %107, i32 0, i32 4
  store %struct.nish_array* %133, %struct.nish_array** %137, align 8, !tbaa !30
  %138 = call i8* @nish_alloc_struct(i64 24)
  %139 = bitcast i8* %138 to %struct.nish_array*
  %140 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %139, i64 0, i32 0
  store i64 0, i64* %140, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %141 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %139, i64 0, i32 1
  store i64 0, i64* %141, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %142 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %139, i64 0, i32 2
  store i8* null, i8** %142, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %143 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %107, i32 0, i32 5
  store %struct.nish_array* %139, %struct.nish_array** %143, align 8, !tbaa !31
  %144 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %107, i32 0, i32 6
  store i32 0, i32* %144, align 4, !tbaa !32
  %145 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %107, i32 0, i32 7
  store i32 0, i32* %145, align 4, !tbaa !33
  store %struct.DisplayList* %107, %struct.DisplayList** %one.addr, align 8
  %146 = load %struct.DisplayList*, %struct.DisplayList** %one.addr, align 8
  %147 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  call void @nish.DisplayList.gradient(%struct.DisplayList* %146, %struct.Shape* %147, double 0x4056800000000000)
  %148 = load %struct.DisplayList*, %struct.DisplayList** %one.addr, align 8
  %149 = call i32 @nish.opaque(i32 16711680)
  %150 = call i1 @nish.DisplayList.stop(%struct.DisplayList* %148, double 0x3FE0000000000000, i32 %149)
  %151 = load %struct.DisplayList*, %struct.DisplayList** %one.addr, align 8
  %152 = call %struct.CpuPainter* @drawn(%struct.DisplayList* %151)
  store %struct.CpuPainter* %152, %struct.CpuPainter** %painter.addr, align 8
  %153 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %154 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %153, i32 0, i32 0)
  %155 = icmp eq i32 %154, 16711680
  br i1 %155, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %156 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %157 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %156, i32 15, i32 15)
  %158 = icmp eq i32 %157, 16711680
  br label %land.end.4

land.end.4:
  %159 = phi i1 [ false, %land.end.3 ], [ %158, %land.rhs.4 ]
  %160 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.21 to i8*), i1 %159)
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
  %10 = call i8* @nish_alloc_struct(i64 56)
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
  %42 = call i8* @nish_alloc_struct(i64 24)
  %43 = bitcast i8* %42 to %struct.nish_array*
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 0
  store i64 0, i64* %44, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 1
  store i64 0, i64* %45, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 2
  store i8* null, i8** %46, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %47 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 5
  store %struct.nish_array* %43, %struct.nish_array** %47, align 8, !tbaa !31
  %48 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 6
  store i32 0, i32* %48, align 4, !tbaa !32
  %49 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 7
  store i32 0, i32* %49, align 4, !tbaa !33
  store %struct.DisplayList* %11, %struct.DisplayList** %list.addr, align 8
  %50 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.popClip(%struct.DisplayList* %50)
  %51 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.popOpacity(%struct.DisplayList* %51)
  %52 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %53 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %54 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %53, double 0x0000000000000000, double 0x0000000000000000, double 0x4010000000000000, double 0x4010000000000000)
  %55 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.fill(%struct.DisplayList* %52, %struct.Shape* %54, i32 %55)
  %56 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %57 = call %struct.CpuPainter* @drawn(%struct.DisplayList* %56)
  %58 = call i32 @marked(%struct.CpuPainter* %57)
  %59 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [53 x i8] }* @.str.22 to i8*), i32 %58, i32 16)
  %60 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.clear(%struct.DisplayList* %60)
  %61 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %62 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %63 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %62, double 0x0000000000000000, double 0x0000000000000000, double 0x4000000000000000, double 0x4000000000000000)
  call void @nish.DisplayList.pushClip(%struct.DisplayList* %61, %struct.Shape* %63)
  %64 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.pushOpacity(%struct.DisplayList* %64, double 0x0000000000000000)
  %65 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %66 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %67 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %66, double 0x0000000000000000, double 0x0000000000000000, double 0x4010000000000000, double 0x4010000000000000)
  %68 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.fill(%struct.DisplayList* %65, %struct.Shape* %67, i32 %68)
  %69 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %70 = call %struct.CpuPainter* @drawn(%struct.DisplayList* %69)
  store %struct.CpuPainter* %70, %struct.CpuPainter** %painter.addr, align 8
  %71 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %72 = call i32 @marked(%struct.CpuPainter* %71)
  %73 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.23 to i8*), i32 %72, i32 0)
  %74 = call i8* @nish_alloc_struct(i64 56)
  %75 = bitcast i8* %74 to %struct.DisplayList*
  %76 = call i8* @nish_alloc_struct(i64 24)
  %77 = bitcast i8* %76 to %struct.nish_array*
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %77, i64 0, i32 0
  store i64 0, i64* %78, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %77, i64 0, i32 1
  store i64 0, i64* %79, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %77, i64 0, i32 2
  store i8* null, i8** %80, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %81 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %75, i32 0, i32 0
  store %struct.nish_array* %77, %struct.nish_array** %81, align 8, !tbaa !26
  %82 = call i8* @nish_alloc_struct(i64 24)
  %83 = bitcast i8* %82 to %struct.nish_array*
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %83, i64 0, i32 0
  store i64 0, i64* %84, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %83, i64 0, i32 1
  store i64 0, i64* %85, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %86 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %83, i64 0, i32 2
  store i8* null, i8** %86, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %87 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %75, i32 0, i32 1
  store %struct.nish_array* %83, %struct.nish_array** %87, align 8, !tbaa !27
  %88 = call i8* @nish_alloc_struct(i64 24)
  %89 = bitcast i8* %88 to %struct.nish_array*
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 0
  store i64 0, i64* %90, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 1
  store i64 0, i64* %91, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 2
  store i8* null, i8** %92, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %93 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %75, i32 0, i32 2
  store %struct.nish_array* %89, %struct.nish_array** %93, align 8, !tbaa !28
  %94 = call i8* @nish_alloc_struct(i64 24)
  %95 = bitcast i8* %94 to %struct.nish_array*
  %96 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %95, i64 0, i32 0
  store i64 0, i64* %96, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %97 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %95, i64 0, i32 1
  store i64 0, i64* %97, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %95, i64 0, i32 2
  store i8* null, i8** %98, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %99 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %75, i32 0, i32 3
  store %struct.nish_array* %95, %struct.nish_array** %99, align 8, !tbaa !29
  %100 = call i8* @nish_alloc_struct(i64 24)
  %101 = bitcast i8* %100 to %struct.nish_array*
  %102 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %101, i64 0, i32 0
  store i64 0, i64* %102, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %103 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %101, i64 0, i32 1
  store i64 0, i64* %103, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %104 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %101, i64 0, i32 2
  store i8* null, i8** %104, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %105 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %75, i32 0, i32 4
  store %struct.nish_array* %101, %struct.nish_array** %105, align 8, !tbaa !30
  %106 = call i8* @nish_alloc_struct(i64 24)
  %107 = bitcast i8* %106 to %struct.nish_array*
  %108 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %107, i64 0, i32 0
  store i64 0, i64* %108, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %109 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %107, i64 0, i32 1
  store i64 0, i64* %109, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %110 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %107, i64 0, i32 2
  store i8* null, i8** %110, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %111 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %75, i32 0, i32 5
  store %struct.nish_array* %107, %struct.nish_array** %111, align 8, !tbaa !31
  %112 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %75, i32 0, i32 6
  store i32 0, i32* %112, align 4, !tbaa !32
  %113 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %75, i32 0, i32 7
  store i32 0, i32* %113, align 4, !tbaa !33
  store %struct.DisplayList* %75, %struct.DisplayList** %after.addr, align 8
  %114 = load %struct.DisplayList*, %struct.DisplayList** %after.addr, align 8
  %115 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %116 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %115, double 0x0000000000000000, double 0x0000000000000000, double 0x4010000000000000, double 0x4010000000000000)
  %117 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.fill(%struct.DisplayList* %114, %struct.Shape* %116, i32 %117)
  %118 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %119 = load %struct.DisplayList*, %struct.DisplayList** %after.addr, align 8
  call void @nish.CpuPainter.draw(%struct.CpuPainter* %118, %struct.DisplayList* %119)
  %120 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %121 = call i32 @marked(%struct.CpuPainter* %120)
  %122 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.24 to i8*), i32 %121, i32 16)
  %123 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %124 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.CpuPainter.draw(%struct.CpuPainter* %123, %struct.DisplayList* %124)
  %125 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  call void @nish.CpuPainter.clear(%struct.CpuPainter* %125, i32 255)
  %126 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %127 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %126, i32 9, i32 9)
  %128 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.25 to i8*), i32 %127, i32 255)
  %129 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.clear(%struct.DisplayList* %129)
  %130 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %131 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %132 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %131, double 0x401199999999999A, double 0x401199999999999A, double 0x0000000000000000, double 0x4020000000000000)
  call void @nish.DisplayList.pushClip(%struct.DisplayList* %130, %struct.Shape* %132)
  %133 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %134 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %135 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %134, double 0x0000000000000000, double 0x0000000000000000, double 0x4030000000000000, double 0x4030000000000000)
  %136 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.fill(%struct.DisplayList* %133, %struct.Shape* %135, i32 %136)
  %137 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %138 = call %struct.CpuPainter* @drawn(%struct.DisplayList* %137)
  %139 = call i32 @marked(%struct.CpuPainter* %138)
  %140 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.26 to i8*), i32 %139, i32 0)
  %141 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.clear(%struct.DisplayList* %141)
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %142 = load i32, i32* %i.addr, align 4
  %143 = icmp slt i32 %142, 100
  br i1 %143, label %for.body, label %for.end

for.body:
  %144 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %145 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %146 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %145, double 0x0000000000000000, double 0x0000000000000000, double 0x4020000000000000, double 0x4020000000000000)
  call void @nish.DisplayList.pushClip(%struct.DisplayList* %144, %struct.Shape* %146)
  %147 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.pushOpacity(%struct.DisplayList* %147, double 0x3FF0000000000000)
  br label %for.inc

for.inc:
  %148 = load i32, i32* %i.addr, align 4
  %149 = add nsw i32 %148, 1
  store i32 %149, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %150 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %151 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %152 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %151, double 0x0000000000000000, double 0x0000000000000000, double 0x4008000000000000, double 0x4008000000000000)
  call void @nish.DisplayList.pushClip(%struct.DisplayList* %150, %struct.Shape* %152)
  %153 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %154 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %155 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %154, double 0x0000000000000000, double 0x0000000000000000, double 0x4030000000000000, double 0x4030000000000000)
  %156 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.fill(%struct.DisplayList* %153, %struct.Shape* %155, i32 %156)
  %157 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.popClip(%struct.DisplayList* %157)
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %158 = load i32, i32* %i.addr.1, align 4
  %159 = icmp slt i32 %158, 100
  br i1 %159, label %for.body.1, label %for.end.1

for.body.1:
  %160 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.popOpacity(%struct.DisplayList* %160)
  %161 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.popClip(%struct.DisplayList* %161)
  br label %for.inc.1

for.inc.1:
  %162 = load i32, i32* %i.addr.1, align 4
  %163 = add nsw i32 %162, 1
  store i32 %163, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %164 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %165 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %166 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %165, double 0x402E000000000000, double 0x402E000000000000, double 0x3FF0000000000000, double 0x3FF0000000000000)
  %167 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.fill(%struct.DisplayList* %164, %struct.Shape* %166, i32 %167)
  %168 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %169 = call %struct.CpuPainter* @drawn(%struct.DisplayList* %168)
  %170 = call i32 @marked(%struct.CpuPainter* %169)
  %171 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [45 x i8] }* @.str.27 to i8*), i32 %170, i32 10)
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
  %10 = call i8* @nish_alloc_struct(i64 56)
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
  %42 = call i8* @nish_alloc_struct(i64 24)
  %43 = bitcast i8* %42 to %struct.nish_array*
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 0
  store i64 0, i64* %44, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 1
  store i64 0, i64* %45, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 2
  store i8* null, i8** %46, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %47 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 5
  store %struct.nish_array* %43, %struct.nish_array** %47, align 8, !tbaa !31
  %48 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 6
  store i32 0, i32* %48, align 4, !tbaa !32
  %49 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 7
  store i32 0, i32* %49, align 4, !tbaa !33
  store %struct.DisplayList* %11, %struct.DisplayList** %list.addr, align 8
  %50 = call i8* @nish_alloc_struct(i64 24)
  %51 = bitcast i8* %50 to %struct.nish_array*
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 0
  store i64 0, i64* %52, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 1
  store i64 0, i64* %53, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 2
  store i8* null, i8** %54, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  store %struct.nish_array* %51, %struct.nish_array** %none.addr, align 8
  %55 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %56 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %57 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %56, double 0x0000000000000000, double 0x0000000000000000, double 0x4020000000000000, double 0x4020000000000000)
  %58 = call i8* @nish_alloc_struct(i64 24)
  %59 = bitcast i8* %58 to %struct.Picture*
  %60 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  call void @nish.Picture.constructor(%struct.Picture* %59, %struct.nish_array* %60, i32 4, i32 4)
  call void @nish.DisplayList.image(%struct.DisplayList* %55, %struct.Shape* %57, %struct.Picture* %59)
  %61 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %62 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %63 = call i8* @nish_alloc_struct(i64 24)
  %64 = bitcast i8* %63 to %struct.Picture*
  %65 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  call void @nish.Picture.constructor(%struct.Picture* %64, %struct.nish_array* %65, i32 0, i32 -1)
  call void @nish.DisplayList.image(%struct.DisplayList* %61, %struct.Shape* %62, %struct.Picture* %64)
  %66 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %67 = call %struct.CpuPainter* @drawn(%struct.DisplayList* %66)
  %68 = call i32 @marked(%struct.CpuPainter* %67)
  %69 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [55 x i8] }* @.str.28 to i8*), i32 %68, i32 0)
  %70 = call i8* @nish_alloc_struct(i64 24)
  %71 = bitcast i8* %70 to %struct.nish_array*
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 0
  store i64 0, i64* %72, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 1
  store i64 0, i64* %73, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 2
  store i8* null, i8** %74, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  store %struct.nish_array* %71, %struct.nish_array** %dots.addr, align 8
  %75 = load %struct.nish_array*, %struct.nish_array** %dots.addr, align 8
  %76 = call i32 @nish.opaque(i32 16711680)
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 0
  %78 = load i64, i64* %77, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 1
  %80 = load i64, i64* %79, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %81 = icmp eq i64 %78, %80
  br i1 %81, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %75, i64 4)
  br label %push.store

push.store:
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 2
  %83 = load i8*, i8** %82, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %84 = bitcast i8* %83 to i32*
  %85 = getelementptr inbounds i32, i32* %84, i64 %78
  store i32 %76, i32* %85, align 4, !alias.scope !16, !noalias !15, !tbaa !35
  %86 = add i64 %78, 1
  store i64 %86, i64* %77, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %87 = trunc i64 %86 to i32
  %88 = load %struct.nish_array*, %struct.nish_array** %dots.addr, align 8
  %89 = call i32 @nish.opaque(i32 255)
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %88, i64 0, i32 0
  %91 = load i64, i64* %90, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %88, i64 0, i32 1
  %93 = load i64, i64* %92, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %94 = icmp eq i64 %91, %93
  br i1 %94, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %88, i64 4)
  br label %push.store.1

push.store.1:
  %95 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %88, i64 0, i32 2
  %96 = load i8*, i8** %95, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %97 = bitcast i8* %96 to i32*
  %98 = getelementptr inbounds i32, i32* %97, i64 %91
  store i32 %89, i32* %98, align 4, !alias.scope !16, !noalias !15, !tbaa !35
  %99 = add i64 %91, 1
  store i64 %99, i64* %90, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %100 = trunc i64 %99 to i32
  %101 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.clear(%struct.DisplayList* %101)
  %102 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %103 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %104 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %103, double 0x4010000000000000, double 0x4010000000000000, double 0x4000000000000000, double 0x3FF0000000000000)
  %105 = call i8* @nish_alloc_struct(i64 24)
  %106 = bitcast i8* %105 to %struct.Picture*
  %107 = load %struct.nish_array*, %struct.nish_array** %dots.addr, align 8
  call void @nish.Picture.constructor(%struct.Picture* %106, %struct.nish_array* %107, i32 2, i32 1)
  call void @nish.DisplayList.image(%struct.DisplayList* %102, %struct.Shape* %104, %struct.Picture* %106)
  %108 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %109 = call %struct.CpuPainter* @drawn(%struct.DisplayList* %108)
  store %struct.CpuPainter* %109, %struct.CpuPainter** %painter.addr, align 8
  %110 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %111 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %110, i32 4, i32 4)
  %112 = icmp eq i32 %111, 16711680
  br i1 %112, label %land.rhs, label %land.end

land.rhs:
  %113 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %114 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %113, i32 5, i32 4)
  %115 = icmp eq i32 %114, 255
  br label %land.end

land.end:
  %116 = phi i1 [ false, %push.store.1 ], [ %115, %land.rhs ]
  %117 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.29 to i8*), i1 %116)
  %118 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %119 = call i32 @marked(%struct.CpuPainter* %118)
  %120 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.30 to i8*), i32 %119, i32 2)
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
  %10 = call i8* @nish_alloc_struct(i64 56)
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
  %42 = call i8* @nish_alloc_struct(i64 24)
  %43 = bitcast i8* %42 to %struct.nish_array*
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 0
  store i64 0, i64* %44, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 1
  store i64 0, i64* %45, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 2
  store i8* null, i8** %46, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %47 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 5
  store %struct.nish_array* %43, %struct.nish_array** %47, align 8, !tbaa !31
  %48 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 6
  store i32 0, i32* %48, align 4, !tbaa !32
  %49 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %11, i32 0, i32 7
  store i32 0, i32* %49, align 4, !tbaa !33
  store %struct.DisplayList* %11, %struct.DisplayList** %list.addr, align 8
  %50 = call i8* @nish_alloc_struct(i64 24)
  %51 = bitcast i8* %50 to %struct.nish_array*
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 0
  store i64 0, i64* %52, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 1
  store i64 0, i64* %53, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 2
  store i8* null, i8** %54, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  store %struct.nish_array* %51, %struct.nish_array** %none.addr, align 8
  %55 = call i8* @nish_alloc_struct(i64 24)
  %56 = bitcast i8* %55 to %struct.Picture*
  %57 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  call void @nish.Picture.constructor(%struct.Picture* %56, %struct.nish_array* %57, i32 4, i32 4)
  store %struct.Picture* %56, %struct.Picture** %first.addr, align 8
  %58 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %59 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %60 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %59, double 0x0000000000000000, double 0x0000000000000000, double 0x4020000000000000, double 0x4020000000000000)
  %61 = load %struct.Picture*, %struct.Picture** %first.addr, align 8
  call void @nish.DisplayList.image(%struct.DisplayList* %58, %struct.Shape* %60, %struct.Picture* %61)
  %62 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %63 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %64 = load %struct.Picture*, %struct.Picture** %first.addr, align 8
  call void @nish.DisplayList.image(%struct.DisplayList* %62, %struct.Shape* %63, %struct.Picture* %64)
  %65 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %66 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %67 = call i8* @nish_alloc_struct(i64 24)
  %68 = bitcast i8* %67 to %struct.Picture*
  %69 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  call void @nish.Picture.constructor(%struct.Picture* %68, %struct.nish_array* %69, i32 4, i32 4)
  call void @nish.DisplayList.image(%struct.DisplayList* %65, %struct.Shape* %66, %struct.Picture* %68)
  %70 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %71 = call i1 @nish.DisplayList.same(%struct.DisplayList* %70, i32 0, i32 1, i32 1)
  %72 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.31 to i8*), i1 %71)
  %73 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %74 = call i1 @nish.DisplayList.same(%struct.DisplayList* %73, i32 1, i32 2, i32 1)
  %75 = xor i1 %74, true
  %76 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.32 to i8*), i1 %75)
  %77 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.DisplayList.clear(%struct.DisplayList* %77)
  %78 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %79 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.glyphs(%struct.DisplayList* %78, double 0x0000000000000000, double 0x0000000000000000, double 0x3FF0000000000000, i32 %79, i8* bitcast ({ i64, [4 x i8] }* @.str.9 to i8*))
  %80 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %81 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.glyphs(%struct.DisplayList* %80, double 0x0000000000000000, double 0x4020000000000000, double 0x3FF0000000000000, i32 %81, i8* bitcast ({ i64, [4 x i8] }* @.str.10 to i8*))
  %82 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %83 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.glyphs(%struct.DisplayList* %82, double 0x0000000000000000, double 0x0000000000000000, double 0x3FF0000000000000, i32 %83, i8* bitcast ({ i64, [4 x i8] }* @.str.9 to i8*))
  %84 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %85 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.glyphs(%struct.DisplayList* %84, double 0x0000000000000000, double 0x4020000000000000, double 0x3FF0000000000000, i32 %85, i8* bitcast ({ i64, [4 x i8] }* @.str.10 to i8*))
  %86 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %87 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.glyphs(%struct.DisplayList* %86, double 0x0000000000000000, double 0x0000000000000000, double 0x3FF0000000000000, i32 %87, i8* bitcast ({ i64, [4 x i8] }* @.str.9 to i8*))
  %88 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %89 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.glyphs(%struct.DisplayList* %88, double 0x0000000000000000, double 0x4020000000000000, double 0x3FF0000000000000, i32 %89, i8* bitcast ({ i64, [4 x i8] }* @.str.33 to i8*))
  %90 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %91 = call i1 @nish.DisplayList.same(%struct.DisplayList* %90, i32 0, i32 2, i32 2)
  %92 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [61 x i8] }* @.str.34 to i8*), i1 %91)
  %93 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %94 = call i1 @nish.DisplayList.same(%struct.DisplayList* %93, i32 2, i32 4, i32 2)
  %95 = xor i1 %94, true
  %96 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.35 to i8*), i1 %95)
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
  %52 = call i8* @nish_alloc_struct(i64 56)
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
  %84 = call i8* @nish_alloc_struct(i64 24)
  %85 = bitcast i8* %84 to %struct.nish_array*
  %86 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %85, i64 0, i32 0
  store i64 0, i64* %86, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %85, i64 0, i32 1
  store i64 0, i64* %87, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %88 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %85, i64 0, i32 2
  store i8* null, i8** %88, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %89 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %53, i32 0, i32 5
  store %struct.nish_array* %85, %struct.nish_array** %89, align 8, !tbaa !31
  %90 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %53, i32 0, i32 6
  store i32 0, i32* %90, align 4, !tbaa !32
  %91 = getelementptr inbounds %struct.DisplayList, %struct.DisplayList* %53, i32 0, i32 7
  store i32 0, i32* %91, align 4, !tbaa !33
  store %struct.DisplayList* %53, %struct.DisplayList** %list.addr, align 8
  %92 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  %93 = load %struct.Shape*, %struct.Shape** %s.addr, align 8
  %94 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %93, double 0x0000000000000000, double 0x0000000000000000, double 0x4030000000000000, double 0x4030000000000000)
  %95 = call i32 @nish.opaque(i32 255)
  call void @nish.DisplayList.fill(%struct.DisplayList* %92, %struct.Shape* %94, i32 %95)
  %96 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %97 = load %struct.DisplayList*, %struct.DisplayList** %list.addr, align 8
  call void @nish.CpuPainter.draw(%struct.CpuPainter* %96, %struct.DisplayList* %97)
  %98 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %99 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %98, i32 3, i32 2)
  %100 = icmp eq i32 %99, 255
  br i1 %100, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %101 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %102 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %101, i32 4, i32 2)
  %103 = icmp eq i32 %102, 16777215
  br label %land.end.5

land.end.5:
  %104 = phi i1 [ false, %land.end.3 ], [ %103, %land.rhs.5 ]
  br i1 %104, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %105 = load %struct.CpuPainter*, %struct.CpuPainter** %painter.addr, align 8
  %106 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %105, i32 3, i32 1)
  %107 = icmp eq i32 %106, 16777215
  br label %land.end.4

land.end.4:
  %108 = phi i1 [ false, %land.end.5 ], [ %107, %land.rhs.4 ]
  %109 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.43 to i8*), i1 %108)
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

define internal void @gone$arrow0(i8* noundef nonnull noalias readonly align 8 nocapture %what, %struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture %list) #0 {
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

define internal void @gone$arrow1(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture %list, %struct.Shape* noundef nonnull align 8 dereferenceable(64) %s, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %none) #2 {
entry:
  %0 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %s, double 0x3FF0000000000000, double 0x4000000000000000, double 0x4008000000000000, double 0x4010000000000000)
  %1 = call %struct.Shape* @nish.Shape.round(%struct.Shape* %0, double 0x4000000000000000)
  %2 = call i32 @nish.opaque(i32 16711680)
  call void @nish.DisplayList.fill(%struct.DisplayList* %list, %struct.Shape* %1, i32 %2)
  %3 = call %struct.Shape* @nish.Shape.place(%struct.Shape* %s, double 0x4014000000000000, double 0x4018000000000000, double 0x401C000000000000, double 0x4020000000000000)
  %4 = call i8* @nish_alloc_struct(i64 24)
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

!llvm.module.flags = !{!36, !37, !38, !39, !40}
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
!25 = !{!"DisplayList", !23, i64 0, !23, i64 8, !23, i64 16, !23, i64 24, !23, i64 32, !23, i64 40, !24, i64 48, !24, i64 52}
!26 = !{!25, !23, i64 0}
!27 = !{!25, !23, i64 8}
!28 = !{!25, !23, i64 16}
!29 = !{!25, !23, i64 24}
!30 = !{!25, !23, i64 32}
!31 = !{!25, !23, i64 40}
!32 = !{!25, !24, i64 48}
!33 = !{!25, !24, i64 52}
!34 = !{!"element i32", !1, i64 0}
!35 = !{!34, !34, i64 0}
!36 = !{i32 8, !"cf-protection-branch", i32 1}
!37 = !{i32 8, !"cf-protection-return", i32 1}
!38 = !{i32 8, !"branch-target-enforcement", i32 1}
!39 = !{i32 8, !"sign-return-address", i32 1}
!40 = !{i32 4, !"probe-stack", !"inline-asm"}
