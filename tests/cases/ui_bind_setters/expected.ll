%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, %struct.NodeInput*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, %struct.Face*, %struct.Picture*, i32, i32, i32, i32, i32, i32, i32, i32, i32, double, double, i32, i32, i32, i32, i1, i1, i1, i1, i1, i1 }
%struct.Named = type { %struct.Ui*, %struct.nish_array* }
%struct.Store$$UiNode = type { %struct.Rt*, i32, %struct.Cells$$UiNode$i32*, %struct.Cells$$UiNode$f64*, %struct.Cells$$UiNode$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$UiNode$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$UiNode$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$UiNode$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Layout*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.nish_array*, i32, i32, double, i1, %struct.UiEvent*, %struct.Routing*, %struct.Face*, %struct.TextLines*, %struct.nish_array*, %struct.Scope*, %struct.Signal$i32*, %struct.Signal$$Theme*, %struct.Ui* }
%struct.Name = type { i8*, %struct.UiNode* }
%struct.NodeInput = type { %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.NodeStates*, i1, i1, i1, i32 }
%struct.Bound = type { i32, %struct.Effect* }
%struct.Face = type { %struct.Font*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.Picture = type { %struct.nish_array*, i32, i32, i32 }
%struct.Shape = type { double, double, double, double, double, double, double, double }
%struct.NodeStates = type { %struct.Signal$bool*, %struct.Signal$bool*, %struct.Signal$bool* }
%struct.TextLines = type { double, double, double, double, double, %struct.Face*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, double, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1 }
%struct.Font = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
%struct.Outline = type { i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.Table = type { i32, i32 }
%struct.Signal$bool = type { %struct.Ref$bool* }
%struct.GlyphAtlas = type { %struct.Font*, %struct.nish_array*, %struct.Coverage*, %struct.Outline*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, i32, i32, i32, i32, i32, i32, i32 }
%struct.Coverage = type { %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, double }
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
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_result.bool.str = type { i1, i1, i8* }
%struct.nish_result.$Theme.en$Stale = type { i1, %struct.Theme*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_storage_0_SUITE.data = global [1 x %struct.Suite*] zeroinitializer, align 16
@nish_storage_0_SUITE = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Suite*]* @nish_storage_0_SUITE.data to i8*) }, align 8
@nish_storage_0_HANDLERS.data = global [1 x %struct.Store$$UiNode*] zeroinitializer, align 16
@nish_storage_0_HANDLERS = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Store$$UiNode*]* @nish_storage_0_HANDLERS.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c": got '\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"', want '\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"'\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"n\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"page\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"box\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"next\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a new node says what was asked for\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"a column is not a row, and a text node is\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"the other lengths start at 0\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"the font at 16, the text black and no background\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a black background is a background\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"with neither look and no text\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a second frame has nothing to do\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"layout, paint\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"n:layout page:layout box:layout\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"gap\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"padding\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"fontSize\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"text\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"width\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"height\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"color\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"n:paint\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"background\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"opacity\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"checked\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"pressed\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"the lengths are kept\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"and the font and the text\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"h\C3\A9llo\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"and the colours\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"and the looks\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"a constant style makes no graph node\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"and nothing was refused\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [71 x i8] } { i64 70, [71 x i8] c"a value outside its range that counts as the present one marks nothing\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a negative font size is 0\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"NaN is transparent\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"and marks once\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a new child marks what holds it\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"b:layout page:layout\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [66 x i8] } { i64 65, [66 x i8] c"it is laid out in its new place, and the first child is not again\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"layout page b, paint\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"late\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"one made since is laid out with it\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"layout page late, paint\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a child of another node is refused\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a node is not its own child\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"even without a parent\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"nor is what holds it\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"c\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"nor is what holds that\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"nor is a node of another Ui, and the chain goes on\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"and a refused child marks none of them\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"button\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ok\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a handler marks nothing\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"the handler is the one to fire\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"and it sets a look\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"button:paint\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a second handler takes its place\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"a disposed one answers false\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"ui_bind_setters\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" marks\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c" again marks nothing\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c" again asks for no frame\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Rt.constructor(%struct.Rt* noundef nonnull noalias align 8 dereferenceable(288) nocapture) #0
declare void @nish.Rt.addColumns(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Rt.addStore(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.claim(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef i32 @nish.Rt.freeListOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Rt.node(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Rt.slotOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.kindOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.storeOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.genOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare void @nish.Rt.adopt(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.canChange(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #2
declare noundef zeroext i1 @nish.Rt.computing(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #2
declare noundef zeroext i1 @nish.Rt.live(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Rt.link(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Rt.stamp(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.stamped(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.takeLink(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #1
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
declare void @nish.Rt.begin(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #1
declare void @nish.Rt.end(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #0
declare noundef zeroext i1 @nish.Rt.track(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.writable(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Rt.settle(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.changed(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.invalidate(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.enterScope(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.leaveScope(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.closeScopes(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Rt.dropClosed(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #0
declare void @nish.Rt.forgetOwner(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.dispose(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Rt.disposeOwned(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.freeOne(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef i32 @nish.Rt.room(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #2
declare noundef zeroext i1 @nish.Rt.close(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #0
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
declare noundef nonnull align 8 dereferenceable(160) %struct.Ui* @nish.makeUi(%struct.Rt* noundef nonnull align 8 dereferenceable(288)) #0
declare void @nish.UiNode.constructor(%struct.UiNode* noundef nonnull noalias align 8 dereferenceable(184) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #1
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
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.color(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.background(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.rounded(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.shift(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.clip(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.fit(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.UiNode.imageBox(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.Shape* noundef nonnull align 8 dereferenceable(64)) #1
declare noundef double @nish.UiNode.inset(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef double @nish.UiNode.edge(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.checked(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.pressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.text(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.child(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.topmost(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onPointerDown(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onPointerUp(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onPointerMove(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onKey(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onWheel(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onDrag(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onReveal(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onText(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.pointerEvents(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(80) %struct.NodeInput* @nish.UiNode.inputs(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) nocapture) #1
declare noundef nonnull align 8 dereferenceable(80) %struct.NodeInput* @nish.UiNode.slots(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) nocapture) #1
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
declare noundef zeroext i1 @nish.UiNode.put(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.own(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.either(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, double noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.outer(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.inner(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.refuse(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef zeroext i1 @nish.UiNode.follows(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i1 noundef zeroext) #1
declare void @nish.UiNode.hold(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16), i1 noundef zeroext) #0
declare void @nish.UiNode.showBytes(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.UiNode.isFixed(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef double @nish.UiNode.x(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef double @nish.UiNode.y(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef double @nish.UiNode.w(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef double @nish.UiNode.h(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef i32 @nish.UiNode.glyphs(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef i8 @nish.UiNode.glyph(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef align 8 %struct.TextLines* @nish.UiNode.lines(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef) #0
declare noundef nonnull align 8 i8* @nish.UiNode.shown(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare void @Named.constructor(%struct.Named* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @Named.as(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 i8* @Named.marked(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef nonnull align 8 i8* @Named.frame(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef nonnull align 8 i8* @Named.list(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #0
declare void @nish.Store$$UiNode.constructor(%struct.Store$$UiNode* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$UiNode.node(%struct.Store$$UiNode* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$UiNode.computedI32(%struct.Store$$UiNode* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$UiNode.computedF64(%struct.Store$$UiNode* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$UiNode.computedBool(%struct.Store$$UiNode* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$UiNode.computedStr(%struct.Store$$UiNode* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$UiNode.spareText(%struct.Store$$UiNode* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$UiNode.act(%struct.Store$$UiNode* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$UiNode.effect(%struct.Store$$UiNode* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$UiNode.handler(%struct.Store$$UiNode* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$UiNode.mine(%struct.Store$$UiNode* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$UiNode.repoint(%struct.Store$$UiNode* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Store$$UiNode.setCtxI32(%struct.Store$$UiNode* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Store$$UiNode.setCtxF64(%struct.Store$$UiNode* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Store$$UiNode.setCtxBool(%struct.Store$$UiNode* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Store$$UiNode.setCtxStr(%struct.Store$$UiNode* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Store$$UiNode.updateText(%struct.Store$$UiNode* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$UiNode.update(%struct.Store$$UiNode* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$UiNode$i32.make(%struct.Cells$$UiNode$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$UiNode$i32.update(%struct.Cells$$UiNode$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$UiNode$f64.make(%struct.Cells$$UiNode$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$UiNode$f64.update(%struct.Cells$$UiNode$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$UiNode$bool.make(%struct.Cells$$UiNode$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$UiNode$bool.update(%struct.Cells$$UiNode$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.TextBuf.constructor(%struct.TextBuf* noundef nonnull noalias align 8 dereferenceable(16) nocapture) #1
declare void @nish.TextBuf.clear(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.TextBuf.take(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.TextBuf.edited(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare void @nish.TextBuf.ensure(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TextBuf.fits(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare void @nish.TextBuf.poke(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8 noundef) #1
declare void @nish.TextBuf.write(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.TextBuf.put(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i8 noundef) #0
declare void @nish.TextBuf.str(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.TextBuf.i32(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare void @nish.TextBuf.f64(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, double noundef) #0
declare void @nish.TextBuf.text(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef i8 @nish.TextBuf.byte(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #2
declare void @nish.TextBuf.shift(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.TextBuf.isEdge(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.TextBuf.splice(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare noundef zeroext i1 @nish.TextBuf.spliceBytes(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 i8* @nish.TextBuf.toStr(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.TextBuf.moveOut(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #1
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$i32.constructor(%struct.Ref$i32* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Ref$i32.live(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef i32 @nish.Ref$i32.get(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef i32 @nish.Ref$i32.peek(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$i32.dispose(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$f64.constructor(%struct.Ref$f64* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Ref$f64.live(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef double @nish.Ref$f64.get(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Ref$f64.peek(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i64, i64 } @nish.Ref$f64.read(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$f64.dispose(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$bool.constructor(%struct.Ref$bool* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Ref$bool.live(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef zeroext i1 @nish.Ref$bool.get(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.peek(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$bool.read(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.dispose(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Ui.constructor(%struct.Ui* noundef nonnull noalias align 8 dereferenceable(160) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), %struct.Ui* noundef align 8) #0
declare noundef align 8 %struct.Scope* @nish.Ui.enterOwner(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare void @nish.Ui.reveal(%struct.Ui* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$i32* @nish.Ui.focusSignal(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$$Theme* @nish.Ui.theme(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare void @nish.Ui.followFocus(%struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.row(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.column(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.text(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.Ui.font(%struct.Ui* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.image(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i32 noundef, i32 noundef) #0
declare void @nish.Ui.viewport(%struct.Ui* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.make(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #0
declare void @Name.constructor(%struct.Name* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare void @nish.Bound.constructor(%struct.Bound* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16)) #1
declare void @nish.Face.constructor(%struct.Face* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72)) #1
declare noundef align 8 %struct.GlyphAtlas* @nish.Face.atlas(%struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture, double noundef, i32 noundef) #0
declare void @nish.Picture.constructor(%struct.Picture* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.place(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.round(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.corners(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.NodeStates.constructor(%struct.NodeStates* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext) #1
declare void @nish.TextLines.read(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32), i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.TextLines.open(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32)) #0
declare void @nish.TextLines.byte(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TextLines.isFor(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #2
declare noundef i8 @nish.TextLines.held(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #2
declare noundef double @nish.TextLines.overhang(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #2
declare void @nish.TextLines.close(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture) #0
declare void @nish.TextLines.fit(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, double noundef, double noundef, i32 noundef) #0
declare noundef i32 @nish.TextLines.count(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #2
declare noundef i32 @nish.TextLines.start(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextLines.glyph(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #2
declare noundef double @nish.TextLines.x(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #2
declare void @nish.TextLines.seek(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, double noundef, i32 noundef, i32 noundef, double noundef) #0
declare void @nish.TextLines.place(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, double noundef) #0
declare noundef i32 @nish.TextLines.bytesOf(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.TextLines.expect(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.TextLines.add(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare void @nish.TextLines.drop(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture) #0
declare noundef zeroext i1 @nish.TextLines.breaks(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextLines.after(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #2
declare noundef i32 @nish.TextLines.line(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, double noundef) #1
declare noundef i32 @nish.TextLines.narrowest(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextLines.tail(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #3
declare void @nish.TextLines.show(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare void @nish.TextLines.cut(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, double noundef) #0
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
declare void @nish.Outline.clear(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #1
declare noundef double @nish.Outline.x(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef double @nish.Outline.y(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Outline.isOn(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef i32 @nish.Outline.end(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare void @nish.Outline.point(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef i32 @nish.Outline.flag(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare void @nish.Outline.place(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef) #1
declare void @nish.Outline.close(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare void @nish.Table.constructor(%struct.Table* noundef nonnull noalias align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Signal$bool.constructor(%struct.Signal$bool* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef zeroext i1 @nish.Signal$bool.get(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef zeroext i1 @nish.Signal$bool.peek(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef zeroext i1 @nish.Signal$bool.set(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Signal$bool.dispose(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.GlyphAtlas.constructor(%struct.GlyphAtlas* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72), double noundef) #1
declare noundef double @nish.GlyphAtlas.size(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #2
declare noundef i32 @nish.GlyphAtlas.rows(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #2
declare noundef i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.x(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.y(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.width(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.height(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.left(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.top(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare void @nish.GlyphAtlas.clean(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture) #1
declare void @nish.GlyphAtlas.reset(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, double noundef) #0
declare void @nish.GlyphAtlas.blank(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #1
declare noundef i32 @nish.GlyphAtlas.room(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.shelf(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.GlyphAtlas.strip(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.GlyphAtlas.copy(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.put(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Coverage.at(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Coverage.open(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare noundef zeroext i1 @nish.Coverage.line(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.Coverage.span(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, double noundef, double noundef, double noundef, i32 noundef) #0
declare void @nish.Coverage.close(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #1
declare void @nish.Dirty.constructor(%struct.Dirty* noundef nonnull noalias align 8 dereferenceable(104) nocapture, %struct.Layout* noundef nonnull align 8 dereferenceable(168)) #1
declare noundef zeroext i1 @nish.Dirty.content(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Dirty.size(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Dirty.paint(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare void @nish.Dirty.shift(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare void @nish.Dirty.afterLayout(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare void @nish.Dirty.ask(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #1
declare void @nish.Dirty.frame(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare noundef double @nish.Dirty.tall(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef zeroext i1 @nish.Dirty.settle(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Dirty.layout(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Dirty.repaint(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture) #0
declare void @nish.Layout.constructor(%struct.Layout* noundef nonnull noalias align 8 dereferenceable(168) nocapture) #1
declare noundef i32 @nish.Layout.add(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef double @nish.Layout.length(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.put(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef i32 @nish.Layout.choice(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.choose(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isSeen(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isFixed(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isApart(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare void @nish.Layout.resize(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.box(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Layout.forget(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef zeroext i1 @nish.Layout.isLaidOut(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isDone(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare void @nish.Layout.begin(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare void @nish.Layout.run(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare void @nish.Layout.shift(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.inside(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef double @nish.Layout.tall(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef double @nish.Layout.got(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Layout.keep(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef double @nish.Layout.pixels(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.before(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef double @nish.Layout.edges(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef double @nish.Layout.margin(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef double @nish.Layout.inset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef double @nish.Layout.margins(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Layout.autoMargins(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef double @nish.Layout.clamp(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef, double noundef) #2
declare noundef zeroext i1 @nish.Layout.isRow(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isBack(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isOneLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.inFlow(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef i32 @nish.Layout.alignOf(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef zeroext i1 @nish.Layout.stretches(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(96) %struct.Frame* @nish.Layout.enter(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare void @nish.Layout.leave(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare noundef double @nish.Layout.widthIn(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #1
declare noundef double @nish.Layout.fit(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #1
declare noundef double @nish.Layout.byRatio(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.contentHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #1
declare noundef double @nish.Layout.heightAt(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, double noundef, i1 noundef zeroext) #1
declare void @nish.Layout.answerWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #1
declare void @nish.Layout.answerHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef, double noundef) #0
declare void @nish.Layout.drain(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.Layout.advance(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.Layout.ask(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef) #0
declare noundef double @nish.Layout.imageHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #2
declare noundef double @nish.Layout.imageWidth(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #2
declare void @nish.Layout.sumWidths(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.Layout.sumColumns(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef double @nish.Layout.share(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef double @nish.Layout.givenHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #2
declare void @nish.Layout.flow(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef zeroext i1 @nish.Layout.sizeItems(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare noundef double @nish.Layout.itemWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef zeroext i1 @nish.Layout.sizeItem(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef double @nish.Layout.within(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.leastOf(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef double @nish.Layout.lineLimit(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #2
declare void @nish.Layout.breakLines(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.endLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Layout.lineEnd(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.flexLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Layout.flexLine(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef double @nish.Layout.weight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Layout.sizeAcross(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef double @nish.Layout.itemHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef zeroext i1 @nish.Layout.isOnBaseline(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Layout.isFirm(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #2
declare void @nish.Layout.findShared(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef double @nish.Layout.sizeLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.spread(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, i32 noundef, i1 noundef zeroext) #1
declare void @nish.Layout.alignLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext, double noundef) #0
declare void @nish.Layout.alignMain(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare void @nish.Layout.alignCross(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #0
declare noundef double @nish.Layout.offset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, i1 noundef zeroext) #4
declare void @nish.Layout.findBaseline(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.settleAll(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.settle(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Layout.settleAbsolute(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare void @nish.Layout.sizeApart(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef double @nish.Layout.between(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.absoluteAt(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #1
declare void @nish.Layout.sizeTop(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Layout.snapAll(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare void @nish.Layout.snap(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #1
declare noundef double @nish.Layout.snapped(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, double noundef) #2
declare void @nish.Store$$Binding$i32.constructor(%struct.Store$$Binding$i32* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$i32.node(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$i32.computedI32(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$i32.computedF64(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$i32.computedBool(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$i32.computedStr(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$i32.spareText(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$i32.act(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$i32.effect(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$i32.handler(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$i32.mine(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$i32.repoint(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxI32(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxF64(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxBool(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxStr(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.updateText(%struct.Store$$Binding$i32* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.update(%struct.Store$$Binding$i32* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.Store$$Binding$f64.constructor(%struct.Store$$Binding$f64* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$f64.node(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$f64.computedI32(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$f64.computedF64(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$f64.computedBool(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$f64.computedStr(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$f64.spareText(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$f64.act(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$f64.effect(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$f64.handler(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$f64.mine(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$f64.repoint(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxI32(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxF64(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxBool(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxStr(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.updateText(%struct.Store$$Binding$f64* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.update(%struct.Store$$Binding$f64* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.Store$$Binding$bool.constructor(%struct.Store$$Binding$bool* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$bool.node(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$bool.computedI32(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$bool.computedF64(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$bool.computedBool(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$bool.computedStr(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$bool.spareText(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$bool.act(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$bool.effect(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$bool.handler(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$bool.mine(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$bool.repoint(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxI32(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxF64(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxBool(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxStr(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.updateText(%struct.Store$$Binding$bool* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.update(%struct.Store$$Binding$bool* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.Store$$Binding$$TextBuf.constructor(%struct.Store$$Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$$TextBuf.node(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$$TextBuf.computedI32(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$$TextBuf.computedF64(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$$TextBuf.computedBool(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$$TextBuf.computedStr(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$$TextBuf.spareText(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$$TextBuf.act(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$$TextBuf.effect(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$$TextBuf.handler(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.mine(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.repoint(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxI32(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxF64(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxBool(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxStr(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.updateText(%struct.Store$$Binding$$TextBuf* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.update(%struct.Store$$Binding$$TextBuf* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.UiEvent.constructor(%struct.UiEvent* noundef nonnull noalias align 8 dereferenceable(72) nocapture) #1
declare void @nish.UiEvent.pass(%struct.UiEvent* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare void @nish.UiEvent.start(%struct.UiEvent* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare void @nish.Routing.rest(%struct.Routing* noundef nonnull align 8 dereferenceable(120) nocapture) #1
declare void @nish.Scope.constructor(%struct.Scope* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288)) #1
declare noundef zeroext i1 @nish.Scope.enter(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.Scope.leave(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Scope.dispose(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Signal$i32.constructor(%struct.Signal$i32* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef i32 @nish.Signal$i32.get(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef i32 @nish.Signal$i32.peek(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef zeroext i1 @nish.Signal$i32.set(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Signal$i32.dispose(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Signal$$Theme.constructor(%struct.Signal$$Theme* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$$Theme* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Signal$$Theme.get(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Signal$$Theme.peek(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef zeroext i1 @nish.Signal$$Theme.set(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture, %struct.Theme* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Signal$$Theme.dispose(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Ref$$Theme.constructor(%struct.Ref$$Theme* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.Theme* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef zeroext i1 @nish.Ref$$Theme.live(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Ref$$Theme.get(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Ref$$Theme.peek(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$Theme.en$Stale* @nish.Ref$$Theme.read(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$Theme.dispose(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Theme.constructor(%struct.Theme* noundef nonnull noalias align 8 dereferenceable(184) nocapture) #1
declare noundef i32 @nish.Theme.spacing(%struct.Theme* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef nonnull align 8 i8* @nish.Theme.put(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull align 8 dereferenceable(72)) #0
declare noundef nonnull align 8 i8* @nish.Theme.take(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Theme.give(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Theme.setColor(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Theme.setPixels(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Theme.setShadow(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef zeroext i1 @nish.Theme.setWeight(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Theme.setLineHeight(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, double noundef) #1
declare noundef zeroext i1 @nish.Theme.setDuration(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, double noundef) #1
declare void @nish.Shadow.constructor(%struct.Shadow* noundef nonnull noalias align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef, double noundef, double noundef, double noundef, i1 noundef zeroext) #1
declare void @nish.ThemeToken.constructor(%struct.ThemeToken* noundef nonnull noalias align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(72) %struct.ThemeToken* @nish.ThemeToken.deprecate(%struct.ThemeToken* noundef nonnull align 8 dereferenceable(72), i8* noundef nonnull noalias readonly align 8) #1
declare void @nish.Typography.constructor(%struct.Typography* noundef nonnull noalias align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.Pace.land(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, i1 noundef zeroext) #1
declare void @nish.Pace.forget(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture) #1
declare noundef zeroext i1 @nish.Pace.isAway(%struct.Pace* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #2
declare void @nish.Pace.move(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.Pace.lift(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare noundef zeroext i1 @nish.Pace.isAlong(%struct.Pace* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #2
declare void @nish.Pace.keep(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.box(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.of(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef zeroext i1 @nish.Sides.has(%struct.Sides* noundef nonnull readonly align 8 dereferenceable(32) nocapture, double noundef, double noundef) #2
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
declare void @nish.Input.drag(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef, double noundef, i32 noundef) #1
declare void @nish.Input.dragTo(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef, double noundef, i32 noundef) #0
declare void @nish.Input.capture(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.begin(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.hover(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.hold(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.mark(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8, %struct.UiNode* noundef align 8, i1 noundef zeroext) #0
declare void @nish.Focus.constructor(%struct.Focus* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef align 8 %struct.UiNode* @nish.Focus.node(%struct.Focus* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare noundef zeroext i1 @nish.Focus.focus(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Focus.blur(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Focus.next(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Focus.previous(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare void @nish.Focus.take(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef align 8) #0
declare noundef zeroext i1 @nish.Focus.place(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Focus.step(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, i1 noundef zeroext) #0
declare noundef align 8 %struct.UiNode* @nish.Focus.nearest(%struct.Focus* noundef nonnull readonly align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef readonly align 8 nocapture, i1 noundef zeroext) #2
declare void @nish.Focus.moveTo(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.TermEvent.constructor(%struct.TermEvent* noundef nonnull noalias align 8 dereferenceable(80) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$$TextBuf$i32.make(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$i32.update(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$$TextBuf$f64.make(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$f64.update(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$$TextBuf$bool.make(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$bool.update(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$$TextBuf.constructor(%struct.Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$bool$i32.make(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$bool$i32.update(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$bool$f64.make(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$bool$f64.update(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$bool$bool.make(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Binding$bool$bool.update(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$bool.constructor(%struct.Binding$bool* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$f64$i32.make(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$f64$i32.update(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$f64$f64.make(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$f64$f64.update(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$f64$bool.make(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Binding$f64$bool.update(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$f64.constructor(%struct.Binding$f64* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$i32$i32.make(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$i32$i32.update(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$i32$f64.make(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$i32$f64.update(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$i32$bool.make(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Binding$i32$bool.update(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$i32.constructor(%struct.Binding$i32* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare void @nish.Frame.constructor(%struct.Frame* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #6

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

define internal void @expect(i8* noundef nonnull noalias readonly align 8 %name, i1 noundef zeroext %ok) #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_SUITE, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Suite**
  %3 = getelementptr inbounds %struct.Suite*, %struct.Suite** %2, i64 0
  %4 = load %struct.Suite*, %struct.Suite** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Suite* %4, %struct.Suite** %t.addr, align 8
  %5 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %6 = icmp ne %struct.Suite* %5, null
  br i1 %6, label %if.then, label %if.end

if.then:
  %7 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %8 = call i1 @nish.Suite.ok(%struct.Suite* %7, i8* %name, i1 %ok)
  br label %if.end

if.end:
  ret void
}

define internal void @same(i8* noundef nonnull noalias readonly align 8 %name, i8* noundef nonnull noalias readonly align 8 nocapture %got, i8* noundef nonnull noalias readonly align 8 nocapture %want) #0 {
entry:
  %0 = call zeroext i1 @nish_str_eq(i8* %got, i8* %want)
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %1 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [8 x i8] }* @.str.0 to i8*))
  %2 = call i8* @nish_str_concat(i8* %1, i8* %got)
  %3 = call i8* @nish_str_concat(i8* %2, i8* bitcast ({ i64, [10 x i8] }* @.str.1 to i8*))
  %4 = call i8* @nish_str_concat(i8* %3, i8* %want)
  %5 = call i8* @nish_str_concat(i8* %4, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  br label %cond.end

cond.end:
  %6 = phi i8* [ %name, %cond.true ], [ %5, %cond.false ]
  %7 = call zeroext i1 @nish_str_eq(i8* %got, i8* %want)
  call void @expect(i8* %6, i1 %7)
  ret void
}

define hidden void @checked(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #1 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.checked(%struct.UiNode* %n, i1 true)
  ret void
}

define hidden void @clicked(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #1 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.pressed(%struct.UiNode* %n, i1 true)
  ret void
}

define hidden noundef zeroext i1 @updateHandlers(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #0 {
entry:
  %s.addr = alloca %struct.Store$$UiNode*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_HANDLERS, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Store$$UiNode**
  %3 = getelementptr inbounds %struct.Store$$UiNode*, %struct.Store$$UiNode** %2, i64 0
  %4 = load %struct.Store$$UiNode*, %struct.Store$$UiNode** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Store$$UiNode* %4, %struct.Store$$UiNode** %s.addr, align 8
  %5 = load %struct.Store$$UiNode*, %struct.Store$$UiNode** %s.addr, align 8
  %6 = icmp ne %struct.Store$$UiNode* %5, null
  br i1 %6, label %land.rhs, label %land.end

land.rhs:
  %7 = load %struct.Store$$UiNode*, %struct.Store$$UiNode** %s.addr, align 8
  %8 = call i1 @nish.Store$$UiNode.update(%struct.Store$$UiNode* %7, i32 %n)
  br label %land.end

land.end:
  %9 = phi i1 [ false, %entry ], [ %8, %land.rhs ]
  ret i1 %9
}

define internal void @setters(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %nodes.addr = alloca i32, align 4
  %n.addr = alloca %struct.UiNode*, align 8
  %plain.addr = alloca %struct.UiNode*, align 8
  %up.addr = alloca i8*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = getelementptr inbounds %struct.Rt, %struct.Rt* %rt, i32 0, i32 0
  %3 = load %struct.nish_array*, %struct.nish_array** %2, align 8, !tbaa !17
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %6 = trunc i64 %5 to i32
  store i32 %6, i32* %nodes.addr, align 4
  %7 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %8 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %9 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %8)
  %10 = call %struct.UiNode* @Named.as(%struct.Named* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*), %struct.UiNode* %9)
  store %struct.UiNode* %10, %struct.UiNode** %n.addr, align 8
  %11 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %12 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %13 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %12)
  %14 = call %struct.UiNode* @Named.as(%struct.Named* %11, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), %struct.UiNode* %13)
  %15 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %16 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %17 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %16)
  %18 = call %struct.UiNode* @Named.as(%struct.Named* %15, i8* bitcast ({ i64, [4 x i8] }* @.str.5 to i8*), %struct.UiNode* %17)
  %19 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %20 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %18, %struct.UiNode* %19)
  %21 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %22 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %23 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %22, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*))
  %24 = call %struct.UiNode* @Named.as(%struct.Named* %21, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %struct.UiNode* %23)
  %25 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %20, %struct.UiNode* %24)
  %26 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %14, %struct.UiNode* %25)
  %27 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %28 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %27, i32 0, i32 29
  %29 = load i1, i1* %28, align 1, !tbaa !21
  br i1 %29, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %30 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %31 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %30, i32 0, i32 16
  %32 = load i32, i32* %31, align 4, !tbaa !22
  %33 = icmp eq i32 %32, -1
  br label %land.end.2

land.end.2:
  %34 = phi i1 [ false, %entry ], [ %33, %land.rhs.2 ]
  br i1 %34, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %35 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %36 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %35, i32 0, i32 17
  %37 = load i32, i32* %36, align 4, !tbaa !23
  %38 = icmp eq i32 %37, -1
  br label %land.end.1

land.end.1:
  %39 = phi i1 [ false, %land.end.2 ], [ %38, %land.rhs.1 ]
  br i1 %39, label %land.rhs, label %land.end

land.rhs:
  %40 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %41 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %40, i32 0, i32 9
  %42 = load double, double* %41, align 8, !tbaa !24
  %43 = fcmp oeq double %42, 0x3FF0000000000000
  br label %land.end

land.end:
  %44 = phi i1 [ false, %land.end.1 ], [ %43, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [35 x i8] }* @.str.7 to i8*), i1 %44)
  %45 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %46 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %45)
  store %struct.UiNode* %46, %struct.UiNode** %plain.addr, align 8
  %47 = load %struct.UiNode*, %struct.UiNode** %plain.addr, align 8
  %48 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %47, i32 0, i32 29
  %49 = load i1, i1* %48, align 1, !tbaa !21
  %50 = xor i1 %49, true
  br i1 %50, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %51 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %52 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %51, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  %53 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %52, i32 0, i32 29
  %54 = load i1, i1* %53, align 1, !tbaa !21
  br label %land.end.3

land.end.3:
  %55 = phi i1 [ false, %land.end ], [ %54, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [42 x i8] }* @.str.8 to i8*), i1 %55)
  %56 = load %struct.UiNode*, %struct.UiNode** %plain.addr, align 8
  %57 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %56, i32 0, i32 14
  %58 = load i32, i32* %57, align 4, !tbaa !25
  %59 = icmp eq i32 %58, 0
  br i1 %59, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %60 = load %struct.UiNode*, %struct.UiNode** %plain.addr, align 8
  %61 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %60, i32 0, i32 15
  %62 = load i32, i32* %61, align 4, !tbaa !26
  %63 = icmp eq i32 %62, 0
  br label %land.end.4

land.end.4:
  %64 = phi i1 [ false, %land.end.3 ], [ %63, %land.rhs.4 ]
  call void @expect(i8* bitcast ({ i64, [29 x i8] }* @.str.10 to i8*), i1 %64)
  %65 = load %struct.UiNode*, %struct.UiNode** %plain.addr, align 8
  %66 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %65, i32 0, i32 18
  %67 = load i32, i32* %66, align 4, !tbaa !27
  %68 = icmp eq i32 %67, 16
  br i1 %68, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %69 = load %struct.UiNode*, %struct.UiNode** %plain.addr, align 8
  %70 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %69, i32 0, i32 20
  %71 = load i32, i32* %70, align 4, !tbaa !28
  %72 = icmp eq i32 %71, 0
  br label %land.end.6

land.end.6:
  %73 = phi i1 [ false, %land.end.4 ], [ %72, %land.rhs.6 ]
  br i1 %73, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %74 = load %struct.UiNode*, %struct.UiNode** %plain.addr, align 8
  %75 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %74, i32 0, i32 21
  %76 = load i32, i32* %75, align 4, !tbaa !29
  %77 = icmp eq i32 %76, -1
  br label %land.end.5

land.end.5:
  %78 = phi i1 [ false, %land.end.6 ], [ %77, %land.rhs.5 ]
  call void @expect(i8* bitcast ({ i64, [49 x i8] }* @.str.11 to i8*), i1 %78)
  %79 = load %struct.UiNode*, %struct.UiNode** %plain.addr, align 8
  %80 = call %struct.UiNode* @nish.UiNode.background(%struct.UiNode* %79, i32 0)
  %81 = load %struct.UiNode*, %struct.UiNode** %plain.addr, align 8
  %82 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %81, i32 0, i32 21
  %83 = load i32, i32* %82, align 4, !tbaa !29
  %84 = icmp eq i32 %83, 0
  call void @expect(i8* bitcast ({ i64, [35 x i8] }* @.str.12 to i8*), i1 %84)
  %85 = load %struct.UiNode*, %struct.UiNode** %plain.addr, align 8
  %86 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %85, i32 0, i32 31
  %87 = load i1, i1* %86, align 1, !tbaa !30
  %88 = xor i1 %87, true
  br i1 %88, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %89 = load %struct.UiNode*, %struct.UiNode** %plain.addr, align 8
  %90 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %89, i32 0, i32 32
  %91 = load i1, i1* %90, align 1, !tbaa !31
  %92 = xor i1 %91, true
  br label %land.end.8

land.end.8:
  %93 = phi i1 [ false, %land.end.5 ], [ %92, %land.rhs.8 ]
  br i1 %93, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %94 = load %struct.UiNode*, %struct.UiNode** %plain.addr, align 8
  %95 = call i64 @nish_arena_mark()
  %96 = call i8* @nish.UiNode.shown(%struct.UiNode* %94)
  %97 = call i8* @nish_arena_keep(i64 %95, i8* %96)
  %98 = call zeroext i1 @nish_str_eq(i8* %97, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  br label %land.end.7

land.end.7:
  %99 = phi i1 [ false, %land.end.8 ], [ %98, %land.rhs.7 ]
  call void @expect(i8* bitcast ({ i64, [30 x i8] }* @.str.13 to i8*), i1 %99)
  %100 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %101 = call i8* @Named.frame(%struct.Named* %100)
  %102 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %103 = call i8* @Named.frame(%struct.Named* %102)
  call void @same(i8* bitcast ({ i64, [33 x i8] }* @.str.14 to i8*), i8* %103, i8* bitcast ({ i64, [14 x i8] }* @.str.15 to i8*))
  store i8* bitcast ({ i64, [32 x i8] }* @.str.16 to i8*), i8** %up.addr, align 8
  %104 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %105 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %106 = load i8*, i8** %up.addr, align 8
  call void @twice$fn.14.setters$arrow0(%struct.Named* %104, i8* bitcast ({ i64, [4 x i8] }* @.str.17 to i8*), %struct.UiNode* %105, i8* %106)
  %107 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %108 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %109 = load i8*, i8** %up.addr, align 8
  call void @twice$fn.14.setters$arrow1(%struct.Named* %107, i8* bitcast ({ i64, [8 x i8] }* @.str.18 to i8*), %struct.UiNode* %108, i8* %109)
  %110 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %111 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %112 = load i8*, i8** %up.addr, align 8
  call void @twice$fn.14.setters$arrow2(%struct.Named* %110, i8* bitcast ({ i64, [9 x i8] }* @.str.19 to i8*), %struct.UiNode* %111, i8* %112)
  %113 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %114 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %115 = load i8*, i8** %up.addr, align 8
  call void @twice$fn.14.setters$arrow3(%struct.Named* %113, i8* bitcast ({ i64, [5 x i8] }* @.str.20 to i8*), %struct.UiNode* %114, i8* %115)
  %116 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %117 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %118 = load i8*, i8** %up.addr, align 8
  call void @twice$fn.14.setters$arrow4(%struct.Named* %116, i8* bitcast ({ i64, [6 x i8] }* @.str.21 to i8*), %struct.UiNode* %117, i8* %118)
  %119 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %120 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %121 = load i8*, i8** %up.addr, align 8
  call void @twice$fn.14.setters$arrow5(%struct.Named* %119, i8* bitcast ({ i64, [7 x i8] }* @.str.22 to i8*), %struct.UiNode* %120, i8* %121)
  %122 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %123 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.14.setters$arrow6(%struct.Named* %122, i8* bitcast ({ i64, [6 x i8] }* @.str.23 to i8*), %struct.UiNode* %123, i8* bitcast ({ i64, [8 x i8] }* @.str.24 to i8*))
  %124 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %125 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.14.setters$arrow7(%struct.Named* %124, i8* bitcast ({ i64, [11 x i8] }* @.str.25 to i8*), %struct.UiNode* %125, i8* bitcast ({ i64, [8 x i8] }* @.str.24 to i8*))
  %126 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %127 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.14.setters$arrow8(%struct.Named* %126, i8* bitcast ({ i64, [8 x i8] }* @.str.26 to i8*), %struct.UiNode* %127, i8* bitcast ({ i64, [8 x i8] }* @.str.24 to i8*))
  %128 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %129 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.14.setters$arrow9(%struct.Named* %128, i8* bitcast ({ i64, [8 x i8] }* @.str.27 to i8*), %struct.UiNode* %129, i8* bitcast ({ i64, [8 x i8] }* @.str.24 to i8*))
  %130 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %131 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.15.setters$arrow10(%struct.Named* %130, i8* bitcast ({ i64, [8 x i8] }* @.str.28 to i8*), %struct.UiNode* %131, i8* bitcast ({ i64, [8 x i8] }* @.str.24 to i8*))
  %132 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %133 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %132, i32 0, i32 14
  %134 = load i32, i32* %133, align 4, !tbaa !25
  %135 = icmp eq i32 %134, 8
  br i1 %135, label %land.rhs.11, label %land.end.11

land.rhs.11:
  %136 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %137 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %136, i32 0, i32 15
  %138 = load i32, i32* %137, align 4, !tbaa !26
  %139 = icmp eq i32 %138, 4
  br label %land.end.11

land.end.11:
  %140 = phi i1 [ false, %land.end.7 ], [ %139, %land.rhs.11 ]
  br i1 %140, label %land.rhs.10, label %land.end.10

land.rhs.10:
  %141 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %142 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %141, i32 0, i32 16
  %143 = load i32, i32* %142, align 4, !tbaa !22
  %144 = icmp eq i32 %143, 200
  br label %land.end.10

land.end.10:
  %145 = phi i1 [ false, %land.end.11 ], [ %144, %land.rhs.10 ]
  br i1 %145, label %land.rhs.9, label %land.end.9

land.rhs.9:
  %146 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %147 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %146, i32 0, i32 17
  %148 = load i32, i32* %147, align 4, !tbaa !23
  %149 = icmp eq i32 %148, 100
  br label %land.end.9

land.end.9:
  %150 = phi i1 [ false, %land.end.10 ], [ %149, %land.rhs.9 ]
  call void @expect(i8* bitcast ({ i64, [21 x i8] }* @.str.29 to i8*), i1 %150)
  %151 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %152 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %151, i32 0, i32 18
  %153 = load i32, i32* %152, align 4, !tbaa !27
  %154 = icmp eq i32 %153, 24
  br i1 %154, label %land.rhs.12, label %land.end.12

land.rhs.12:
  %155 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %156 = call i64 @nish_arena_mark()
  %157 = call i8* @nish.UiNode.shown(%struct.UiNode* %155)
  %158 = call i8* @nish_arena_keep(i64 %156, i8* %157)
  %159 = call zeroext i1 @nish_str_eq(i8* %158, i8* bitcast ({ i64, [7 x i8] }* @.str.31 to i8*))
  br label %land.end.12

land.end.12:
  %160 = phi i1 [ false, %land.end.9 ], [ %159, %land.rhs.12 ]
  call void @expect(i8* bitcast ({ i64, [26 x i8] }* @.str.30 to i8*), i1 %160)
  %161 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %162 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %161, i32 0, i32 20
  %163 = load i32, i32* %162, align 4, !tbaa !28
  %164 = icmp eq i32 %163, 2105376
  br i1 %164, label %land.rhs.14, label %land.end.14

land.rhs.14:
  %165 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %166 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %165, i32 0, i32 21
  %167 = load i32, i32* %166, align 4, !tbaa !29
  %168 = icmp eq i32 %167, 16777215
  br label %land.end.14

land.end.14:
  %169 = phi i1 [ false, %land.end.12 ], [ %168, %land.rhs.14 ]
  br i1 %169, label %land.rhs.13, label %land.end.13

land.rhs.13:
  %170 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %171 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %170, i32 0, i32 9
  %172 = load double, double* %171, align 8, !tbaa !24
  %173 = fcmp oeq double %172, 0x3FE0000000000000
  br label %land.end.13

land.end.13:
  %174 = phi i1 [ false, %land.end.14 ], [ %173, %land.rhs.13 ]
  call void @expect(i8* bitcast ({ i64, [16 x i8] }* @.str.32 to i8*), i1 %174)
  %175 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %176 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %175, i32 0, i32 31
  %177 = load i1, i1* %176, align 1, !tbaa !30
  br i1 %177, label %land.rhs.15, label %land.end.15

land.rhs.15:
  %178 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %179 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %178, i32 0, i32 32
  %180 = load i1, i1* %179, align 1, !tbaa !31
  br label %land.end.15

land.end.15:
  %181 = phi i1 [ false, %land.end.13 ], [ %180, %land.rhs.15 ]
  call void @expect(i8* bitcast ({ i64, [14 x i8] }* @.str.33 to i8*), i1 %181)
  %182 = getelementptr inbounds %struct.Rt, %struct.Rt* %rt, i32 0, i32 0
  %183 = load %struct.nish_array*, %struct.nish_array** %182, align 8, !tbaa !17
  %184 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %183, i64 0, i32 0
  %185 = load i64, i64* %184, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %186 = trunc i64 %185 to i32
  %187 = load i32, i32* %nodes.addr, align 4
  %188 = icmp eq i32 %186, %187
  call void @expect(i8* bitcast ({ i64, [37 x i8] }* @.str.34 to i8*), i1 %188)
  %189 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %190 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %189, i32 0, i32 11
  %191 = load i32, i32* %190, align 4, !tbaa !32
  %192 = icmp eq i32 %191, 0
  call void @expect(i8* bitcast ({ i64, [24 x i8] }* @.str.35 to i8*), i1 %192)
  ret void
}

define internal void @outside(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %n.addr = alloca %struct.UiNode*, align 8
  %nan.addr = alloca double, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %4 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %3)
  %5 = call %struct.UiNode* @Named.as(%struct.Named* %2, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*), %struct.UiNode* %4)
  store %struct.UiNode* %5, %struct.UiNode** %n.addr, align 8
  %6 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %7 = call i8* @Named.frame(%struct.Named* %6)
  %8 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %9 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %8, i32 -3)
  %10 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %9, i32 -1)
  %11 = fneg double 0x4000000000000000
  %12 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %10, double %11)
  %13 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %12, i32 -7)
  %14 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %13, i32 -9)
  %15 = call %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* %14, double 0x4000000000000000)
  %16 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %17 = call i64 @nish_arena_mark()
  %18 = call i8* @Named.marked(%struct.Named* %16)
  %19 = call i8* @nish_arena_keep(i64 %17, i8* %18)
  call void @same(i8* bitcast ({ i64, [71 x i8] }* @.str.36 to i8*), i8* %19, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  %20 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %21 = call %struct.UiNode* @nish.UiNode.fontSize(%struct.UiNode* %20, i32 -1)
  %22 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %23 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %22, i32 0, i32 18
  %24 = load i32, i32* %23, align 4, !tbaa !27
  %25 = icmp eq i32 %24, 0
  call void @expect(i8* bitcast ({ i64, [26 x i8] }* @.str.37 to i8*), i1 %25)
  %26 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %27 = call i8* @Named.frame(%struct.Named* %26)
  %28 = fdiv double 0x0000000000000000, 0x0000000000000000
  store double %28, double* %nan.addr, align 8
  %29 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %30 = load double, double* %nan.addr, align 8
  %31 = call %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* %29, double %30)
  %32 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %33 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %32, i32 0, i32 9
  %34 = load double, double* %33, align 8, !tbaa !24
  %35 = fcmp oeq double %34, 0x0000000000000000
  call void @expect(i8* bitcast ({ i64, [19 x i8] }* @.str.38 to i8*), i1 %35)
  %36 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %37 = call i8* @Named.frame(%struct.Named* %36)
  %38 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %39 = load double, double* %nan.addr, align 8
  %40 = call %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* %38, double %39)
  %41 = fneg double 0x3FF0000000000000
  %42 = call %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* %40, double %41)
  %43 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %44 = call i64 @nish_arena_mark()
  %45 = call i8* @Named.marked(%struct.Named* %43)
  %46 = call i8* @nish_arena_keep(i64 %44, i8* %45)
  call void @same(i8* bitcast ({ i64, [15 x i8] }* @.str.39 to i8*), i8* %46, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  ret void
}

define internal void @children(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %a.addr = alloca %struct.UiNode*, align 8
  %b.addr = alloca %struct.UiNode*, align 8
  %page.addr = alloca %struct.UiNode*, align 8
  %late.addr = alloca %struct.UiNode*, align 8
  %other.addr = alloca %struct.UiNode*, align 8
  %alone.addr = alloca %struct.UiNode*, align 8
  %c.addr = alloca %struct.UiNode*, align 8
  %foreign.addr = alloca %struct.UiNode*, align 8
  %mine.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %4 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %3)
  %5 = call %struct.UiNode* @Named.as(%struct.Named* %2, i8* bitcast ({ i64, [2 x i8] }* @.str.40 to i8*), %struct.UiNode* %4)
  store %struct.UiNode* %5, %struct.UiNode** %a.addr, align 8
  %6 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %7)
  %9 = call %struct.UiNode* @Named.as(%struct.Named* %6, i8* bitcast ({ i64, [2 x i8] }* @.str.41 to i8*), %struct.UiNode* %8)
  store %struct.UiNode* %9, %struct.UiNode** %b.addr, align 8
  %10 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %11 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %12 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %11)
  %13 = call %struct.UiNode* @Named.as(%struct.Named* %10, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), %struct.UiNode* %12)
  %14 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %15 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %13, %struct.UiNode* %14)
  store %struct.UiNode* %15, %struct.UiNode** %page.addr, align 8
  %16 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %17 = call i8* @Named.frame(%struct.Named* %16)
  %18 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %19 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %20 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %18, %struct.UiNode* %19)
  %21 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %22 = call i64 @nish_arena_mark()
  %23 = call i8* @Named.marked(%struct.Named* %21)
  %24 = call i8* @nish_arena_keep(i64 %22, i8* %23)
  call void @same(i8* bitcast ({ i64, [32 x i8] }* @.str.42 to i8*), i8* %24, i8* bitcast ({ i64, [21 x i8] }* @.str.43 to i8*))
  %25 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %26 = call i8* @Named.frame(%struct.Named* %25)
  call void @same(i8* bitcast ({ i64, [66 x i8] }* @.str.44 to i8*), i8* %26, i8* bitcast ({ i64, [21 x i8] }* @.str.45 to i8*))
  %27 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %28 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %29 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %28)
  %30 = call %struct.UiNode* @Named.as(%struct.Named* %27, i8* bitcast ({ i64, [5 x i8] }* @.str.46 to i8*), %struct.UiNode* %29)
  store %struct.UiNode* %30, %struct.UiNode** %late.addr, align 8
  %31 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %32 = load %struct.UiNode*, %struct.UiNode** %late.addr, align 8
  %33 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %31, %struct.UiNode* %32)
  %34 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %35 = call i8* @Named.frame(%struct.Named* %34)
  call void @same(i8* bitcast ({ i64, [35 x i8] }* @.str.47 to i8*), i8* %35, i8* bitcast ({ i64, [24 x i8] }* @.str.48 to i8*))
  %36 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %37 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %36)
  %38 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %39 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %37, %struct.UiNode* %38)
  store %struct.UiNode* %39, %struct.UiNode** %other.addr, align 8
  %40 = load %struct.UiNode*, %struct.UiNode** %other.addr, align 8
  %41 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %40, i32 0, i32 11
  %42 = load i32, i32* %41, align 4, !tbaa !32
  %43 = icmp eq i32 %42, 3
  br i1 %43, label %land.rhs, label %land.end

land.rhs:
  %44 = load %struct.UiNode*, %struct.UiNode** %other.addr, align 8
  %45 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %44, i32 0, i32 2
  %46 = load %struct.nish_array*, %struct.nish_array** %45, align 8, !tbaa !33
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 0
  %48 = load i64, i64* %47, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %49 = trunc i64 %48 to i32
  %50 = icmp eq i32 %49, 0
  br label %land.end

land.end:
  %51 = phi i1 [ false, %entry ], [ %50, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [35 x i8] }* @.str.49 to i8*), i1 %51)
  %52 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %53 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %54 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %52, %struct.UiNode* %53)
  %55 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %56 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %55, i32 0, i32 11
  %57 = load i32, i32* %56, align 4, !tbaa !32
  %58 = icmp eq i32 %57, 3
  br i1 %58, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %59 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %60 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %59, i32 0, i32 2
  %61 = load %struct.nish_array*, %struct.nish_array** %60, align 8, !tbaa !33
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 0
  %63 = load i64, i64* %62, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %64 = trunc i64 %63 to i32
  %65 = icmp eq i32 %64, 0
  br label %land.end.1

land.end.1:
  %66 = phi i1 [ false, %land.end ], [ %65, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [28 x i8] }* @.str.50 to i8*), i1 %66)
  %67 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %68 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %67)
  store %struct.UiNode* %68, %struct.UiNode** %alone.addr, align 8
  %69 = load %struct.UiNode*, %struct.UiNode** %alone.addr, align 8
  %70 = load %struct.UiNode*, %struct.UiNode** %alone.addr, align 8
  %71 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %69, %struct.UiNode* %70)
  %72 = load %struct.UiNode*, %struct.UiNode** %alone.addr, align 8
  %73 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %72, i32 0, i32 11
  %74 = load i32, i32* %73, align 4, !tbaa !32
  %75 = icmp eq i32 %74, 3
  br i1 %75, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %76 = load %struct.UiNode*, %struct.UiNode** %alone.addr, align 8
  %77 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %76, i32 0, i32 2
  %78 = load %struct.nish_array*, %struct.nish_array** %77, align 8, !tbaa !33
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 0
  %80 = load i64, i64* %79, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %81 = trunc i64 %80 to i32
  %82 = icmp eq i32 %81, 0
  br label %land.end.2

land.end.2:
  %83 = phi i1 [ false, %land.end.1 ], [ %82, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [22 x i8] }* @.str.51 to i8*), i1 %83)
  %84 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %85 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %86 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %84, %struct.UiNode* %85)
  %87 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %88 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %87, i32 0, i32 11
  %89 = load i32, i32* %88, align 4, !tbaa !32
  %90 = icmp eq i32 %89, 3
  br i1 %90, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %91 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %92 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %91, i32 0, i32 1
  %93 = load %struct.UiNode*, %struct.UiNode** %92, align 8, !tbaa !34
  %94 = icmp eq %struct.UiNode* %93, null
  br label %land.end.3

land.end.3:
  %95 = phi i1 [ false, %land.end.2 ], [ %94, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [21 x i8] }* @.str.52 to i8*), i1 %95)
  %96 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %97 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %98 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %97)
  %99 = call %struct.UiNode* @Named.as(%struct.Named* %96, i8* bitcast ({ i64, [2 x i8] }* @.str.53 to i8*), %struct.UiNode* %98)
  store %struct.UiNode* %99, %struct.UiNode** %c.addr, align 8
  %100 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %101 = load %struct.UiNode*, %struct.UiNode** %c.addr, align 8
  %102 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %100, %struct.UiNode* %101)
  %103 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %104 = call i8* @Named.frame(%struct.Named* %103)
  %105 = load %struct.UiNode*, %struct.UiNode** %c.addr, align 8
  %106 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %107 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %105, %struct.UiNode* %106)
  %108 = load %struct.UiNode*, %struct.UiNode** %c.addr, align 8
  %109 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %108, i32 0, i32 11
  %110 = load i32, i32* %109, align 4, !tbaa !32
  %111 = icmp eq i32 %110, 3
  br i1 %111, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %112 = load %struct.UiNode*, %struct.UiNode** %c.addr, align 8
  %113 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %112, i32 0, i32 2
  %114 = load %struct.nish_array*, %struct.nish_array** %113, align 8, !tbaa !33
  %115 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %114, i64 0, i32 0
  %116 = load i64, i64* %115, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %117 = trunc i64 %116 to i32
  %118 = icmp eq i32 %117, 0
  br label %land.end.5

land.end.5:
  %119 = phi i1 [ false, %land.end.3 ], [ %118, %land.rhs.5 ]
  br i1 %119, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %120 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %121 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %120, i32 0, i32 1
  %122 = load %struct.UiNode*, %struct.UiNode** %121, align 8, !tbaa !34
  %123 = icmp eq %struct.UiNode* %122, null
  br label %land.end.4

land.end.4:
  %124 = phi i1 [ false, %land.end.5 ], [ %123, %land.rhs.4 ]
  call void @expect(i8* bitcast ({ i64, [23 x i8] }* @.str.54 to i8*), i1 %124)
  %125 = call i8* @nish_alloc_struct(i64 288)
  %126 = bitcast i8* %125 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %126)
  %127 = call %struct.Ui* @nish.makeUi(%struct.Rt* %126)
  %128 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %127)
  store %struct.UiNode* %128, %struct.UiNode** %foreign.addr, align 8
  %129 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %130 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %129)
  %131 = load %struct.UiNode*, %struct.UiNode** %foreign.addr, align 8
  %132 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %130, %struct.UiNode* %131)
  %133 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %132, i32 3)
  store %struct.UiNode* %133, %struct.UiNode** %mine.addr, align 8
  %134 = load %struct.UiNode*, %struct.UiNode** %mine.addr, align 8
  %135 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %134, i32 0, i32 11
  %136 = load i32, i32* %135, align 4, !tbaa !32
  %137 = icmp eq i32 %136, 3
  br i1 %137, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %138 = load %struct.UiNode*, %struct.UiNode** %mine.addr, align 8
  %139 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %138, i32 0, i32 14
  %140 = load i32, i32* %139, align 4, !tbaa !25
  %141 = icmp eq i32 %140, 3
  br label %land.end.6

land.end.6:
  %142 = phi i1 [ false, %land.end.4 ], [ %141, %land.rhs.6 ]
  call void @expect(i8* bitcast ({ i64, [51 x i8] }* @.str.55 to i8*), i1 %142)
  %143 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %144 = call i64 @nish_arena_mark()
  %145 = call i8* @Named.marked(%struct.Named* %143)
  %146 = call i8* @nish_arena_keep(i64 %144, i8* %145)
  call void @same(i8* bitcast ({ i64, [39 x i8] }* @.str.56 to i8*), i8* %146, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  ret void
}

define internal void @clicks(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %handlers.addr = alloca %struct.Store$$UiNode*, align 8
  %button.addr = alloca %struct.UiNode*, align 8
  %h.addr = alloca %struct.Handler*, align 8
  %click.addr = alloca %struct.Handler*, align 8
  %second.addr = alloca %struct.Handler*, align 8
  %now.addr = alloca %struct.Handler*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 96)
  %3 = bitcast i8* %2 to %struct.Store$$UiNode*
  %4 = call i32 @nish.Rt.addStore(%struct.Rt* %rt, i32 1)
  call void @nish.Store$$UiNode.constructor(%struct.Store$$UiNode* %3, %struct.Rt* %rt, i32 %4)
  store %struct.Store$$UiNode* %3, %struct.Store$$UiNode** %handlers.addr, align 8
  %5 = load %struct.Store$$UiNode*, %struct.Store$$UiNode** %handlers.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_HANDLERS, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = bitcast i8* %7 to %struct.Store$$UiNode**
  %9 = getelementptr inbounds %struct.Store$$UiNode*, %struct.Store$$UiNode** %8, i64 0
  store %struct.Store$$UiNode* %5, %struct.Store$$UiNode** %9, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %10 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %11 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %12 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %11, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
  %13 = call %struct.UiNode* @Named.as(%struct.Named* %10, i8* bitcast ({ i64, [7 x i8] }* @.str.57 to i8*), %struct.UiNode* %12)
  store %struct.UiNode* %13, %struct.UiNode** %button.addr, align 8
  %14 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %15 = call i8* @Named.frame(%struct.Named* %14)
  %16 = load %struct.Store$$UiNode*, %struct.Store$$UiNode** %handlers.addr, align 8
  %17 = load %struct.UiNode*, %struct.UiNode** %button.addr, align 8
  %18 = call %struct.Handler* @nish.Store$$UiNode.handler(%struct.Store$$UiNode* %16, %struct.UiNode* %17, i32 2)
  store %struct.Handler* %18, %struct.Handler** %h.addr, align 8
  %19 = load %struct.UiNode*, %struct.UiNode** %button.addr, align 8
  %20 = load %struct.Handler*, %struct.Handler** %h.addr, align 8
  %21 = call %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* %19, %struct.Handler* %20)
  %22 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %23 = call i64 @nish_arena_mark()
  %24 = call i8* @Named.marked(%struct.Named* %22)
  %25 = call i8* @nish_arena_keep(i64 %23, i8* %24)
  call void @same(i8* bitcast ({ i64, [24 x i8] }* @.str.59 to i8*), i8* %25, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  %26 = load %struct.UiNode*, %struct.UiNode** %button.addr, align 8
  %27 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %26, i32 0, i32 3
  %28 = load %struct.Handler*, %struct.Handler** %27, align 8, !tbaa !35
  store %struct.Handler* %28, %struct.Handler** %click.addr, align 8
  %29 = load %struct.Handler*, %struct.Handler** %click.addr, align 8
  %30 = icmp ne %struct.Handler* %29, null
  br i1 %30, label %land.rhs, label %land.end

land.rhs:
  %31 = load %struct.Handler*, %struct.Handler** %click.addr, align 8
  %32 = call i1 @nish.Handler.fire(%struct.Handler* %31)
  br label %land.end

land.end:
  %33 = phi i1 [ false, %entry ], [ %32, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [31 x i8] }* @.str.60 to i8*), i1 %33)
  %34 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %35 = call i64 @nish_arena_mark()
  %36 = call i8* @Named.marked(%struct.Named* %34)
  %37 = call i8* @nish_arena_keep(i64 %35, i8* %36)
  call void @same(i8* bitcast ({ i64, [19 x i8] }* @.str.61 to i8*), i8* %37, i8* bitcast ({ i64, [13 x i8] }* @.str.62 to i8*))
  %38 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %39 = call i8* @Named.frame(%struct.Named* %38)
  %40 = load %struct.Store$$UiNode*, %struct.Store$$UiNode** %handlers.addr, align 8
  %41 = load %struct.UiNode*, %struct.UiNode** %button.addr, align 8
  %42 = call %struct.Handler* @nish.Store$$UiNode.handler(%struct.Store$$UiNode* %40, %struct.UiNode* %41, i32 1)
  store %struct.Handler* %42, %struct.Handler** %second.addr, align 8
  %43 = load %struct.UiNode*, %struct.UiNode** %button.addr, align 8
  %44 = load %struct.Handler*, %struct.Handler** %second.addr, align 8
  %45 = call %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* %43, %struct.Handler* %44)
  %46 = load %struct.UiNode*, %struct.UiNode** %button.addr, align 8
  %47 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %46, i32 0, i32 3
  %48 = load %struct.Handler*, %struct.Handler** %47, align 8, !tbaa !35
  store %struct.Handler* %48, %struct.Handler** %now.addr, align 8
  %49 = load %struct.Handler*, %struct.Handler** %now.addr, align 8
  %50 = icmp ne %struct.Handler* %49, null
  br i1 %50, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %51 = load %struct.Handler*, %struct.Handler** %now.addr, align 8
  %52 = call i1 @nish.Handler.fire(%struct.Handler* %51)
  br label %land.end.2

land.end.2:
  %53 = phi i1 [ false, %land.end ], [ %52, %land.rhs.2 ]
  br i1 %53, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %54 = load %struct.UiNode*, %struct.UiNode** %button.addr, align 8
  %55 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %54, i32 0, i32 31
  %56 = load i1, i1* %55, align 1, !tbaa !30
  br label %land.end.1

land.end.1:
  %57 = phi i1 [ false, %land.end.2 ], [ %56, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.63 to i8*), i1 %57)
  %58 = load %struct.Handler*, %struct.Handler** %h.addr, align 8
  %59 = call i1 @nish.Handler.dispose(%struct.Handler* %58)
  %60 = load %struct.Handler*, %struct.Handler** %click.addr, align 8
  %61 = icmp ne %struct.Handler* %60, null
  br i1 %61, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %62 = load %struct.Handler*, %struct.Handler** %click.addr, align 8
  %63 = call i1 @nish.Handler.fire(%struct.Handler* %62)
  %64 = xor i1 %63, true
  br label %land.end.3

land.end.3:
  %65 = phi i1 [ false, %land.end.1 ], [ %64, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [29 x i8] }* @.str.64 to i8*), i1 %65)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %0 = call i8* @nish_alloc_struct(i64 32)
  %1 = bitcast i8* %0 to %struct.Suite*
  call void @nish.Suite.constructor(%struct.Suite* %1, i8* bitcast ({ i64, [16 x i8] }* @.str.65 to i8*))
  store %struct.Suite* %1, %struct.Suite** %t.addr, align 8
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_SUITE, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = bitcast i8* %4 to %struct.Suite**
  %6 = getelementptr inbounds %struct.Suite*, %struct.Suite** %5, i64 0
  store %struct.Suite* %2, %struct.Suite** %6, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %7 = call i8* @nish_alloc_struct(i64 288)
  %8 = bitcast i8* %7 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %8)
  call void @setters(%struct.Rt* %8)
  %9 = call i8* @nish_alloc_struct(i64 288)
  %10 = bitcast i8* %9 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %10)
  call void @outside(%struct.Rt* %10)
  %11 = call i8* @nish_alloc_struct(i64 288)
  %12 = bitcast i8* %11 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %12)
  call void @children(%struct.Rt* %12)
  %13 = call i8* @nish_alloc_struct(i64 288)
  %14 = bitcast i8* %13 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %14)
  call void @clicks(%struct.Rt* %14)
  %15 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %16 = call i32 @nish.Suite.done(%struct.Suite* %15)
  ret i32 %16
}

define internal void @setters$arrow0(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %n, i32 8)
  ret void
}

define internal void @setters$arrow1(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %n, i32 4)
  ret void
}

define internal void @setters$arrow2(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.fontSize(%struct.UiNode* %n, i32 24)
  ret void
}

define internal void @setters$arrow3(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.text(%struct.UiNode* %n, i8* bitcast ({ i64, [7 x i8] }* @.str.31 to i8*))
  ret void
}

define internal void @setters$arrow4(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %n, i32 200)
  ret void
}

define internal void @setters$arrow5(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %n, i32 100)
  ret void
}

define internal void @setters$arrow6(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #1 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.color(%struct.UiNode* %n, i32 2105376)
  ret void
}

define internal void @setters$arrow7(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #1 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.background(%struct.UiNode* %n, i32 16777215)
  ret void
}

define internal void @setters$arrow8(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #1 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* %n, double 0x3FE0000000000000)
  ret void
}

define internal void @setters$arrow9(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #1 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.checked(%struct.UiNode* %n, i1 true)
  ret void
}

define internal void @setters$arrow10(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #1 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.pressed(%struct.UiNode* %n, i1 true)
  ret void
}

define internal void @twice$fn.14.setters$arrow0(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @setters$arrow0(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.66 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @setters$arrow0(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.67 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  %9 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [25 x i8] }* @.str.68 to i8*))
  %10 = getelementptr inbounds %struct.Named, %struct.Named* %tree, i32 0, i32 0
  %11 = load %struct.Ui*, %struct.Ui** %10, align 8, !tbaa !37
  %12 = getelementptr inbounds %struct.Ui, %struct.Ui* %11, i32 0, i32 1
  %13 = load %struct.Dirty*, %struct.Dirty** %12, align 8, !tbaa !39
  %14 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %13, i32 0, i32 13
  %15 = load i1, i1* %14, align 1, !tbaa !41
  %16 = xor i1 %15, true
  call void @expect(i8* %9, i1 %16)
  ret void
}

define internal void @twice$fn.14.setters$arrow1(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @setters$arrow1(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.66 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @setters$arrow1(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.67 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  %9 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [25 x i8] }* @.str.68 to i8*))
  %10 = getelementptr inbounds %struct.Named, %struct.Named* %tree, i32 0, i32 0
  %11 = load %struct.Ui*, %struct.Ui** %10, align 8, !tbaa !37
  %12 = getelementptr inbounds %struct.Ui, %struct.Ui* %11, i32 0, i32 1
  %13 = load %struct.Dirty*, %struct.Dirty** %12, align 8, !tbaa !39
  %14 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %13, i32 0, i32 13
  %15 = load i1, i1* %14, align 1, !tbaa !41
  %16 = xor i1 %15, true
  call void @expect(i8* %9, i1 %16)
  ret void
}

define internal void @twice$fn.14.setters$arrow2(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @setters$arrow2(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.66 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @setters$arrow2(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.67 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  %9 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [25 x i8] }* @.str.68 to i8*))
  %10 = getelementptr inbounds %struct.Named, %struct.Named* %tree, i32 0, i32 0
  %11 = load %struct.Ui*, %struct.Ui** %10, align 8, !tbaa !37
  %12 = getelementptr inbounds %struct.Ui, %struct.Ui* %11, i32 0, i32 1
  %13 = load %struct.Dirty*, %struct.Dirty** %12, align 8, !tbaa !39
  %14 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %13, i32 0, i32 13
  %15 = load i1, i1* %14, align 1, !tbaa !41
  %16 = xor i1 %15, true
  call void @expect(i8* %9, i1 %16)
  ret void
}

define internal void @twice$fn.14.setters$arrow3(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @setters$arrow3(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.66 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @setters$arrow3(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.67 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  %9 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [25 x i8] }* @.str.68 to i8*))
  %10 = getelementptr inbounds %struct.Named, %struct.Named* %tree, i32 0, i32 0
  %11 = load %struct.Ui*, %struct.Ui** %10, align 8, !tbaa !37
  %12 = getelementptr inbounds %struct.Ui, %struct.Ui* %11, i32 0, i32 1
  %13 = load %struct.Dirty*, %struct.Dirty** %12, align 8, !tbaa !39
  %14 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %13, i32 0, i32 13
  %15 = load i1, i1* %14, align 1, !tbaa !41
  %16 = xor i1 %15, true
  call void @expect(i8* %9, i1 %16)
  ret void
}

define internal void @twice$fn.14.setters$arrow4(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @setters$arrow4(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.66 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @setters$arrow4(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.67 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  %9 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [25 x i8] }* @.str.68 to i8*))
  %10 = getelementptr inbounds %struct.Named, %struct.Named* %tree, i32 0, i32 0
  %11 = load %struct.Ui*, %struct.Ui** %10, align 8, !tbaa !37
  %12 = getelementptr inbounds %struct.Ui, %struct.Ui* %11, i32 0, i32 1
  %13 = load %struct.Dirty*, %struct.Dirty** %12, align 8, !tbaa !39
  %14 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %13, i32 0, i32 13
  %15 = load i1, i1* %14, align 1, !tbaa !41
  %16 = xor i1 %15, true
  call void @expect(i8* %9, i1 %16)
  ret void
}

define internal void @twice$fn.14.setters$arrow5(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @setters$arrow5(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.66 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @setters$arrow5(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.67 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  %9 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [25 x i8] }* @.str.68 to i8*))
  %10 = getelementptr inbounds %struct.Named, %struct.Named* %tree, i32 0, i32 0
  %11 = load %struct.Ui*, %struct.Ui** %10, align 8, !tbaa !37
  %12 = getelementptr inbounds %struct.Ui, %struct.Ui* %11, i32 0, i32 1
  %13 = load %struct.Dirty*, %struct.Dirty** %12, align 8, !tbaa !39
  %14 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %13, i32 0, i32 13
  %15 = load i1, i1* %14, align 1, !tbaa !41
  %16 = xor i1 %15, true
  call void @expect(i8* %9, i1 %16)
  ret void
}

define internal void @twice$fn.14.setters$arrow6(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @setters$arrow6(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.66 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @setters$arrow6(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.67 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  %9 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [25 x i8] }* @.str.68 to i8*))
  %10 = getelementptr inbounds %struct.Named, %struct.Named* %tree, i32 0, i32 0
  %11 = load %struct.Ui*, %struct.Ui** %10, align 8, !tbaa !37
  %12 = getelementptr inbounds %struct.Ui, %struct.Ui* %11, i32 0, i32 1
  %13 = load %struct.Dirty*, %struct.Dirty** %12, align 8, !tbaa !39
  %14 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %13, i32 0, i32 13
  %15 = load i1, i1* %14, align 1, !tbaa !41
  %16 = xor i1 %15, true
  call void @expect(i8* %9, i1 %16)
  ret void
}

define internal void @twice$fn.14.setters$arrow7(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @setters$arrow7(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.66 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @setters$arrow7(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.67 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  %9 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [25 x i8] }* @.str.68 to i8*))
  %10 = getelementptr inbounds %struct.Named, %struct.Named* %tree, i32 0, i32 0
  %11 = load %struct.Ui*, %struct.Ui** %10, align 8, !tbaa !37
  %12 = getelementptr inbounds %struct.Ui, %struct.Ui* %11, i32 0, i32 1
  %13 = load %struct.Dirty*, %struct.Dirty** %12, align 8, !tbaa !39
  %14 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %13, i32 0, i32 13
  %15 = load i1, i1* %14, align 1, !tbaa !41
  %16 = xor i1 %15, true
  call void @expect(i8* %9, i1 %16)
  ret void
}

define internal void @twice$fn.14.setters$arrow8(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @setters$arrow8(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.66 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @setters$arrow8(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.67 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  %9 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [25 x i8] }* @.str.68 to i8*))
  %10 = getelementptr inbounds %struct.Named, %struct.Named* %tree, i32 0, i32 0
  %11 = load %struct.Ui*, %struct.Ui** %10, align 8, !tbaa !37
  %12 = getelementptr inbounds %struct.Ui, %struct.Ui* %11, i32 0, i32 1
  %13 = load %struct.Dirty*, %struct.Dirty** %12, align 8, !tbaa !39
  %14 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %13, i32 0, i32 13
  %15 = load i1, i1* %14, align 1, !tbaa !41
  %16 = xor i1 %15, true
  call void @expect(i8* %9, i1 %16)
  ret void
}

define internal void @twice$fn.14.setters$arrow9(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @setters$arrow9(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.66 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @setters$arrow9(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.67 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  %9 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [25 x i8] }* @.str.68 to i8*))
  %10 = getelementptr inbounds %struct.Named, %struct.Named* %tree, i32 0, i32 0
  %11 = load %struct.Ui*, %struct.Ui** %10, align 8, !tbaa !37
  %12 = getelementptr inbounds %struct.Ui, %struct.Ui* %11, i32 0, i32 1
  %13 = load %struct.Dirty*, %struct.Dirty** %12, align 8, !tbaa !39
  %14 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %13, i32 0, i32 13
  %15 = load i1, i1* %14, align 1, !tbaa !41
  %16 = xor i1 %15, true
  call void @expect(i8* %9, i1 %16)
  ret void
}

define internal void @twice$fn.15.setters$arrow10(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @setters$arrow10(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.66 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @setters$arrow10(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.67 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  %9 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [25 x i8] }* @.str.68 to i8*))
  %10 = getelementptr inbounds %struct.Named, %struct.Named* %tree, i32 0, i32 0
  %11 = load %struct.Ui*, %struct.Ui** %10, align 8, !tbaa !37
  %12 = getelementptr inbounds %struct.Ui, %struct.Ui* %11, i32 0, i32 1
  %13 = load %struct.Dirty*, %struct.Dirty** %12, align 8, !tbaa !39
  %14 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %13, i32 0, i32 13
  %15 = load i1, i1* %14, align 1, !tbaa !41
  %16 = xor i1 %15, true
  call void @expect(i8* %9, i1 %16)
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
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!42, !43, !44, !45, !46}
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
!10 = !{!9, !8, i64 16}
!11 = !{!"element ptr", !6, i64 0}
!12 = !{!11, !11, i64 0}
!13 = !{!"ptr", !6, i64 0}
!14 = !{!"i32", !6, i64 0}
!15 = !{!"i1", !6, i64 0}
!16 = !{!"Rt", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !13, i64 64, !13, i64 72, !13, i64 80, !13, i64 88, !13, i64 96, !13, i64 104, !13, i64 112, !13, i64 120, !13, i64 128, !13, i64 136, !13, i64 144, !13, i64 152, !13, i64 160, !13, i64 168, !13, i64 176, !13, i64 184, !13, i64 192, !13, i64 200, !13, i64 208, !13, i64 216, !13, i64 224, !14, i64 232, !14, i64 236, !14, i64 240, !14, i64 244, !14, i64 248, !14, i64 252, !14, i64 256, !14, i64 260, !14, i64 264, !14, i64 268, !14, i64 272, !14, i64 276, !15, i64 280, !15, i64 281}
!17 = !{!16, !13, i64 0}
!18 = !{!9, !7, i64 0}
!19 = !{!"double", !6, i64 0}
!20 = !{!"UiNode", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !13, i64 64, !19, i64 72, !14, i64 80, !14, i64 84, !13, i64 88, !13, i64 96, !14, i64 104, !14, i64 108, !14, i64 112, !14, i64 116, !14, i64 120, !14, i64 124, !14, i64 128, !14, i64 132, !14, i64 136, !19, i64 144, !19, i64 152, !14, i64 160, !14, i64 164, !14, i64 168, !14, i64 172, !15, i64 176, !15, i64 177, !15, i64 178, !15, i64 179, !15, i64 180, !15, i64 181}
!21 = !{!20, !15, i64 176}
!22 = !{!20, !14, i64 112}
!23 = !{!20, !14, i64 116}
!24 = !{!20, !19, i64 72}
!25 = !{!20, !14, i64 104}
!26 = !{!20, !14, i64 108}
!27 = !{!20, !14, i64 120}
!28 = !{!20, !14, i64 128}
!29 = !{!20, !14, i64 132}
!30 = !{!20, !15, i64 178}
!31 = !{!20, !15, i64 179}
!32 = !{!20, !14, i64 84}
!33 = !{!20, !13, i64 16}
!34 = !{!20, !13, i64 8}
!35 = !{!20, !13, i64 24}
!36 = !{!"Named", !13, i64 0, !13, i64 8}
!37 = !{!36, !13, i64 0}
!38 = !{!"Ui", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !14, i64 64, !14, i64 68, !19, i64 72, !15, i64 80, !13, i64 88, !13, i64 96, !13, i64 104, !13, i64 112, !13, i64 120, !13, i64 128, !13, i64 136, !13, i64 144, !13, i64 152}
!39 = !{!38, !13, i64 8}
!40 = !{!"Dirty", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !13, i64 64, !13, i64 72, !19, i64 80, !19, i64 88, !14, i64 96, !15, i64 100, !15, i64 101, !15, i64 102, !15, i64 103}
!41 = !{!40, !15, i64 100}
!42 = !{i32 8, !"cf-protection-branch", i32 1}
!43 = !{i32 8, !"cf-protection-return", i32 1}
!44 = !{i32 8, !"branch-target-enforcement", i32 1}
!45 = !{i32 8, !"sign-return-address", i32 1}
!46 = !{i32 4, !"probe-stack", !"inline-asm"}
