%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Dirty = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Layout*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, double, i32, i1, i1, i1, i1 }
%struct.Measured = type { double, double, double }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, %struct.NodeInput*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, %struct.Face*, %struct.Picture*, i32, i32, i32, i32, i32, i32, i32, i32, i32, double, double, i32, i32, i32, i32, i1, i1, i1, i1, i1, i1 }
%struct.Named = type { %struct.Ui*, %struct.nish_array* }
%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Layout*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.nish_array*, i32, i32, double, i1, %struct.UiEvent*, %struct.Routing*, %struct.Face*, %struct.TextLines*, %struct.nish_array*, %struct.Scope*, %struct.Signal$i32*, %struct.Signal$$Theme*, %struct.Ui* }
%struct.Name = type { i8*, %struct.UiNode* }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.NodeInput = type { %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.NodeStates*, i1, i1, i1, i32 }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Bound = type { i32, %struct.Effect* }
%struct.Face = type { %struct.Font*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.Picture = type { %struct.nish_array*, i32, i32, i32 }
%struct.Shape = type { double, double, double, double, double, double, double, double }
%struct.NodeStates = type { %struct.Signal$bool*, %struct.Signal$bool*, %struct.Signal$bool* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.TextLines = type { double, double, double, double, double, %struct.Face*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, double, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1 }
%struct.Font = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
%struct.Outline = type { i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.Table = type { i32, i32 }
%struct.Signal$bool = type { %struct.Ref$bool* }
%struct.GlyphAtlas = type { %struct.Font*, %struct.nish_array*, %struct.Coverage*, %struct.Outline*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, i32, i32, i32, i32, i32, i32, i32 }
%struct.Coverage = type { %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, double }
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
%struct.Frame = type { %struct.UiNode*, double, double, double, double, double, double, double, double, i32, i32, i32, i32, i1 }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.bool.str = type { i1, i1, i8* }
%struct.nish_result.$Theme.en$Stale = type { i1, %struct.Theme*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_storage_0_SUITE.data = global [1 x %struct.Suite*] zeroinitializer, align 16
@nish_storage_0_SUITE = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Suite*]* @nish_storage_0_SUITE.data to i8*) }, align 8
@nish_storage_0_QUIET.data = global [1 x %struct.UiNode*] zeroinitializer, align 16
@nish_storage_0_QUIET = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.UiNode*]* @nish_storage_0_QUIET.data to i8*) }, align 8
@nish_storage_0_TREE.data = global [1 x %struct.Named*] zeroinitializer, align 16
@nish_storage_0_TREE = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Named*]* @nish_storage_0_TREE.data to i8*) }, align 8
@nish_storage_0_ASKED.data = global [1 x i32] zeroinitializer, align 16
@nish_storage_0_ASKED = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x i32]* @nish_storage_0_ASKED.data to i8*) }, align 8
@nish_storage_0_ANSWER.data = global [1 x double] zeroinitializer, align 16
@nish_storage_0_ANSWER = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x double]* @nish_storage_0_ANSWER.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c": got '\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"', want '\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"'\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"title\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ab\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"left\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"icon\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"i\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"right\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"bar\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"word\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"body\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"card\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"foot\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"page\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a box is empty before the first frame\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"0 0 0 0\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"the icon is after the title\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"24 0 12 16\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"abc\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a wider text lays out its way up\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"layout card bar left title, paint right icon\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"and moves the icon along\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"36 0 12 16\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"xyz\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"one of the same width moves nothing\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"layout card bar left title, paint\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a taller one moves the body too\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"layout card bar left right title icon, paint body word\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"which is below it\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"0 32 200 16\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"the foot is where it was\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"a gap with nothing to part reaches no child\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"layout card body, paint\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"label\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"inner\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"outer\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a fixed box in a fixed box\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"layout inner label, paint\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"keeps its place in the window\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"8 8 24 20\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a padding moves what is in the box\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"layout page outer, paint inner label\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"all the way down\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"12 8 24 20\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"tight\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"c\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"start\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"two boxes shrink alike\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"0 0 50 10, 50 0 50 10\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a padding is not shrunk\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"layout tight a b, paint\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"so its box gives up less\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"0 0 52 10, 52 0 48 10\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a box is at least its padding\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"layout start c, paint\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"whatever its limit\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"0 0 6 80\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"and its border\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"0 0 8 80\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"item\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"narrow\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"an item shrinks to its text\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"0 0 24 20\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"abcd\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"so its text lays out the row\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"layout narrow item word, paint\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"and it is as wide as that\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"0 0 48 20\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"small\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"s\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"holder\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"beside\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"line\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"two baselines meet\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"40 0 12 16\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"a baseline two boxes down lays out the line\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"layout line holder inner small, paint beside\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"and moves what is beside it\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"40 14 12 16\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"which without baselines is at the top\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"and the box is fixed again\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"layout holder inner small, paint\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"wide\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"high\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"based\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"share\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"fixed\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"a loose box marks its parent\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [115 x i8] } { i64 114, [115 x i8] c"wide:layout page:layout, high:layout page:layout, based:layout page:layout, share:layout page:layout, fixed:layout\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"a share of a height from the content is none\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"0 0 12 32, 0 0 12 16\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"one of a stretched height is a share\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"0 0 12 32, 0 0 12 8\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"bare\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a new node is laid out\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"layout bare, paint\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"the first side alone is a change\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"and none is not\00" }, align 8
@.str.103 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"layout, paint\00" }, align 8
@.str.104 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"leaf\00" }, align 8
@.str.105 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"part\00" }, align 8
@.str.106 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"alone it is laid out as a tree\00" }, align 8
@.str.107 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"layout part leaf, paint\00" }, align 8
@.str.108 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"at the corner of the window\00" }, align 8
@.str.109 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"2 2 24 16\00" }, align 8
@.str.110 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"head\00" }, align 8
@.str.111 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"in a page it is laid out there\00" }, align 8
@.str.112 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"layout page part, paint leaf\00" }, align 8
@.str.113 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"and has moved\00" }, align 8
@.str.114 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"2 18 24 16\00" }, align 8
@.str.115 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"kid\00" }, align 8
@.str.116 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"k\00" }, align 8
@.str.117 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"so does a fixed box\00" }, align 8
@.str.118 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"0 0 12 20\00" }, align 8
@.str.119 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"whose content only moves\00" }, align 8
@.str.120 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"layout page fixed, paint kid\00" }, align 8
@.str.121 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"with it\00" }, align 8
@.str.122 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"0 36 12 20\00" }, align 8
@.str.123 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"a window is of the trees there are now\00" }, align 8
@.str.124 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"page:layout\00" }, align 8
@.str.125 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"and stretches what it reaches\00" }, align 8
@.str.126 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"layout page head part, paint\00" }, align 8
@.str.127 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"to its width\00" }, align 8
@.str.128 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"and not the fixed box\00" }, align 8
@.str.129 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"an edge is a whole pixel\00" }, align 8
@.str.130 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"0 0 13 9, 13 0 12 9\00" }, align 8
@.str.131 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"the same window marks nothing\00" }, align 8
@.str.132 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.133 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"or half of one at a scale of 2\00" }, align 8
@.str.134 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"0 0 12.5 9, 12.5 0 12.5 9\00" }, align 8
@.str.135 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"a scale of 0 is 1\00" }, align 8
@.str.136 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"0 0 13 9\00" }, align 8
@.str.137 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"the top can be a share of the window\00" }, align 8
@.str.138 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"0 0 40 30\00" }, align 8
@.str.139 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"which without one is that of its content\00" }, align 8
@.str.140 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"0 0 0 9\00" }, align 8
@.str.141 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"other\00" }, align 8
@.str.142 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"half a pixel is rounded\00" }, align 8
@.str.143 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"10 0 1 1\00" }, align 8
@.str.144 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"a new scale lays out and paints all\00" }, align 8
@.str.145 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"layout other page, paint holder part a b\00" }, align 8
@.str.146 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"and rounds to the half\00" }, align 8
@.str.147 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"9.5 0 1 1\00" }, align 8
@.str.148 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"which the frame after it does not repeat\00" }, align 8
@.str.149 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"layout page a, paint\00" }, align 8
@.str.150 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"a window set again keeps the new scale\00" }, align 8
@.str.151 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"layout page a b other, paint holder part\00" }, align 8
@.str.152 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"photo\00" }, align 8
@.str.153 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"under\00" }, align 8
@.str.154 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"u\00" }, align 8
@.str.155 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"an image has its own size\00" }, align 8
@.str.156 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"0 0 40 20\00" }, align 8
@.str.157 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"and its shape at another width\00" }, align 8
@.str.158 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"0 0 20 10\00" }, align 8
@.str.159 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"the text is under it\00" }, align 8
@.str.160 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"or another height\00" }, align 8
@.str.161 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"0 0 80 40\00" }, align 8
@.str.162 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"which holds its padding too\00" }, align 8
@.str.163 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"0 0 30 20\00" }, align 8
@.str.164 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"or under a limit\00" }, align 8
@.str.165 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"or stretched\00" }, align 8
@.str.166 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"0 0 100 50\00" }, align 8
@.str.167 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"unless another shape is set\00" }, align 8
@.str.168 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"0 0 30 30\00" }, align 8
@.str.169 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"or both sides are\00" }, align 8
@.str.170 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"0 0 30 40\00" }, align 8
@.str.171 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"thin\00" }, align 8
@.str.172 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"square\00" }, align 8
@.str.173 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"it shrinks to no less than its shape asks\00" }, align 8
@.str.174 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"0 0 20 10, 20 0 10 10\00" }, align 8
@.str.175 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.176 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"empty\00" }, align 8
@.str.177 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a negative size is none\00" }, align 8
@.str.178 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"own\00" }, align 8
@.str.179 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"quiet\00" }, align 8
@.str.180 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"a frame lays out what a widget measures\00" }, align 8
@.str.181 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"layout page own, paint quiet\00" }, align 8
@.str.182 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"with what it answered\00" }, align 8
@.str.183 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"what it marked waits for the next frame\00" }, align 8
@.str.184 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"quiet:paint page:layout\00" }, align 8
@.str.185 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"which was asked for once\00" }, align 8
@.str.186 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"and what it set is set\00" }, align 8
@.str.187 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"the next frame does it\00" }, align 8
@.str.188 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"layout page, paint quiet\00" }, align 8
@.str.189 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"and nothing waits\00" }, align 8
@.str.190 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"less room is another question\00" }, align 8
@.str.191 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"0 0 20 45\00" }, align 8
@.str.192 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a colour still asks\00" }, align 8
@.str.193 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.194 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"q\00" }, align 8
@.str.195 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"not finite\00" }, align 8
@.str.196 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"nested percentages of a row end\00" }, align 8
@.str.197 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"and on a baseline\00" }, align 8
@.str.198 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"and of a column\00" }, align 8
@.str.199 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"and on its baseline\00" }, align 8
@.str.200 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"NaN is no size\00" }, align 8
@.str.201 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"0 0 0\00" }, align 8
@.str.202 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"nor is less than nothing\00" }, align 8
@.str.203 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"1000000000000 1000000000000 1000000000000\00" }, align 8
@.str.204 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"Infinity is the longest there is\00" }, align 8
@.str.205 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"and so is what is longer than that\00" }, align 8
@.str.206 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"a ratio of almost nothing is a ratio\00" }, align 8
@.str.207 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"100\00" }, align 8
@.str.208 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"the longest image is the longest box\00" }, align 8
@.str.209 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"and ends where one beside it does\00" }, align 8
@.str.210 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"1000000000 999999999990 10 10\00" }, align 8
@.str.211 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"an image that is measured has a baseline that ends\00" }, align 8
@.str.212 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"ui_layout_dirty\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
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
declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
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
declare void @nish.Bound.constructor(%struct.Bound* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16)) #1
declare void @nish.Face.constructor(%struct.Face* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72)) #1
declare noundef align 8 %struct.GlyphAtlas* @nish.Face.atlas(%struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture, double noundef, i32 noundef) #0
declare void @nish.Picture.constructor(%struct.Picture* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.place(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.round(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.corners(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.NodeStates.constructor(%struct.NodeStates* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext) #1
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
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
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
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #1
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1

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

define internal noundef nonnull align 8 i8* @box(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture %n) #0 {
entry:
  %0 = call double @nish.UiNode.x(%struct.UiNode* %n)
  %1 = call i8* @nish_str_from_f64(double %0)
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %3 = call double @nish.UiNode.y(%struct.UiNode* %n)
  %4 = call i8* @nish_str_from_f64(double %3)
  %5 = call i8* @nish_str_concat(i8* %2, i8* %4)
  %6 = call i8* @nish_str_concat(i8* %5, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %7 = call double @nish.UiNode.w(%struct.UiNode* %n)
  %8 = call i8* @nish_str_from_f64(double %7)
  %9 = call i8* @nish_str_concat(i8* %6, i8* %8)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %11 = call double @nish.UiNode.h(%struct.UiNode* %n)
  %12 = call i8* @nish_str_from_f64(double %11)
  %13 = call i8* @nish_str_concat(i8* %10, i8* %12)
  ret i8* %13
}

define internal void @paths(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %title.addr = alloca %struct.UiNode*, align 8
  %left.addr = alloca %struct.UiNode*, align 8
  %icon.addr = alloca %struct.UiNode*, align 8
  %right.addr = alloca %struct.UiNode*, align 8
  %bar.addr = alloca %struct.UiNode*, align 8
  %word.addr = alloca %struct.UiNode*, align 8
  %body.addr = alloca %struct.UiNode*, align 8
  %card.addr = alloca %struct.UiNode*, align 8
  %foot.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %4 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %3, i8* bitcast ({ i64, [3 x i8] }* @.str.5 to i8*))
  %5 = call %struct.UiNode* @Named.as(%struct.Named* %2, i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*), %struct.UiNode* %4)
  store %struct.UiNode* %5, %struct.UiNode** %title.addr, align 8
  %6 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %7)
  %9 = call %struct.UiNode* @Named.as(%struct.Named* %6, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*), %struct.UiNode* %8)
  %10 = load %struct.UiNode*, %struct.UiNode** %title.addr, align 8
  %11 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %9, %struct.UiNode* %10)
  store %struct.UiNode* %11, %struct.UiNode** %left.addr, align 8
  %12 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %15 = call %struct.UiNode* @Named.as(%struct.Named* %12, i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*), %struct.UiNode* %14)
  store %struct.UiNode* %15, %struct.UiNode** %icon.addr, align 8
  %16 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %17 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %18 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %17)
  %19 = call %struct.UiNode* @Named.as(%struct.Named* %16, i8* bitcast ({ i64, [6 x i8] }* @.str.9 to i8*), %struct.UiNode* %18)
  %20 = load %struct.UiNode*, %struct.UiNode** %icon.addr, align 8
  %21 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %19, %struct.UiNode* %20)
  store %struct.UiNode* %21, %struct.UiNode** %right.addr, align 8
  %22 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %23 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %24 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %23)
  %25 = call %struct.UiNode* @Named.as(%struct.Named* %22, i8* bitcast ({ i64, [4 x i8] }* @.str.10 to i8*), %struct.UiNode* %24)
  %26 = load %struct.UiNode*, %struct.UiNode** %left.addr, align 8
  %27 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %25, %struct.UiNode* %26)
  %28 = load %struct.UiNode*, %struct.UiNode** %right.addr, align 8
  %29 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %27, %struct.UiNode* %28)
  store %struct.UiNode* %29, %struct.UiNode** %bar.addr, align 8
  %30 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %31 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %32 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %31, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*))
  %33 = call %struct.UiNode* @Named.as(%struct.Named* %30, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), %struct.UiNode* %32)
  store %struct.UiNode* %33, %struct.UiNode** %word.addr, align 8
  %34 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %35 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %36 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %35)
  %37 = call %struct.UiNode* @Named.as(%struct.Named* %34, i8* bitcast ({ i64, [5 x i8] }* @.str.12 to i8*), %struct.UiNode* %36)
  %38 = load %struct.UiNode*, %struct.UiNode** %word.addr, align 8
  %39 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %37, %struct.UiNode* %38)
  store %struct.UiNode* %39, %struct.UiNode** %body.addr, align 8
  %40 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %41 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %42 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %41)
  %43 = call %struct.UiNode* @Named.as(%struct.Named* %40, i8* bitcast ({ i64, [5 x i8] }* @.str.13 to i8*), %struct.UiNode* %42)
  %44 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %43, i32 200)
  %45 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %44, i32 100)
  %46 = load %struct.UiNode*, %struct.UiNode** %bar.addr, align 8
  %47 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %45, %struct.UiNode* %46)
  %48 = load %struct.UiNode*, %struct.UiNode** %body.addr, align 8
  %49 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %47, %struct.UiNode* %48)
  store %struct.UiNode* %49, %struct.UiNode** %card.addr, align 8
  %50 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %51 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %52 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %51, i8* bitcast ({ i64, [5 x i8] }* @.str.14 to i8*))
  %53 = call %struct.UiNode* @Named.as(%struct.Named* %50, i8* bitcast ({ i64, [5 x i8] }* @.str.14 to i8*), %struct.UiNode* %52)
  store %struct.UiNode* %53, %struct.UiNode** %foot.addr, align 8
  %54 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %55 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %56 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %55)
  %57 = call %struct.UiNode* @Named.as(%struct.Named* %54, i8* bitcast ({ i64, [5 x i8] }* @.str.15 to i8*), %struct.UiNode* %56)
  %58 = load %struct.UiNode*, %struct.UiNode** %card.addr, align 8
  %59 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %57, %struct.UiNode* %58)
  %60 = load %struct.UiNode*, %struct.UiNode** %foot.addr, align 8
  %61 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %59, %struct.UiNode* %60)
  %62 = load %struct.UiNode*, %struct.UiNode** %card.addr, align 8
  %63 = call i64 @nish_arena_mark()
  %64 = call i8* @box(%struct.UiNode* %62)
  %65 = call i8* @nish_arena_keep(i64 %63, i8* %64)
  %66 = call zeroext i1 @nish_str_eq(i8* %65, i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*))
  call void @expect(i8* bitcast ({ i64, [38 x i8] }* @.str.16 to i8*), i1 %66)
  %67 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %68 = call i8* @Named.frame(%struct.Named* %67)
  %69 = load %struct.UiNode*, %struct.UiNode** %icon.addr, align 8
  %70 = call i64 @nish_arena_mark()
  %71 = call i8* @box(%struct.UiNode* %69)
  %72 = call i8* @nish_arena_keep(i64 %70, i8* %71)
  call void @same(i8* bitcast ({ i64, [28 x i8] }* @.str.18 to i8*), i8* %72, i8* bitcast ({ i64, [11 x i8] }* @.str.19 to i8*))
  %73 = load %struct.UiNode*, %struct.UiNode** %title.addr, align 8
  %74 = call %struct.UiNode* @nish.UiNode.text(%struct.UiNode* %73, i8* bitcast ({ i64, [4 x i8] }* @.str.20 to i8*))
  %75 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %76 = call i8* @Named.frame(%struct.Named* %75)
  call void @same(i8* bitcast ({ i64, [33 x i8] }* @.str.21 to i8*), i8* %76, i8* bitcast ({ i64, [45 x i8] }* @.str.22 to i8*))
  %77 = load %struct.UiNode*, %struct.UiNode** %icon.addr, align 8
  %78 = call i64 @nish_arena_mark()
  %79 = call i8* @box(%struct.UiNode* %77)
  %80 = call i8* @nish_arena_keep(i64 %78, i8* %79)
  call void @same(i8* bitcast ({ i64, [25 x i8] }* @.str.23 to i8*), i8* %80, i8* bitcast ({ i64, [11 x i8] }* @.str.24 to i8*))
  %81 = load %struct.UiNode*, %struct.UiNode** %title.addr, align 8
  %82 = call %struct.UiNode* @nish.UiNode.text(%struct.UiNode* %81, i8* bitcast ({ i64, [4 x i8] }* @.str.25 to i8*))
  %83 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %84 = call i8* @Named.frame(%struct.Named* %83)
  call void @same(i8* bitcast ({ i64, [36 x i8] }* @.str.26 to i8*), i8* %84, i8* bitcast ({ i64, [34 x i8] }* @.str.27 to i8*))
  %85 = load %struct.UiNode*, %struct.UiNode** %title.addr, align 8
  %86 = call %struct.UiNode* @nish.UiNode.fontSize(%struct.UiNode* %85, i32 32)
  %87 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %88 = call i8* @Named.frame(%struct.Named* %87)
  call void @same(i8* bitcast ({ i64, [32 x i8] }* @.str.28 to i8*), i8* %88, i8* bitcast ({ i64, [55 x i8] }* @.str.29 to i8*))
  %89 = load %struct.UiNode*, %struct.UiNode** %word.addr, align 8
  %90 = call i64 @nish_arena_mark()
  %91 = call i8* @box(%struct.UiNode* %89)
  %92 = call i8* @nish_arena_keep(i64 %90, i8* %91)
  call void @same(i8* bitcast ({ i64, [18 x i8] }* @.str.30 to i8*), i8* %92, i8* bitcast ({ i64, [12 x i8] }* @.str.31 to i8*))
  %93 = load %struct.UiNode*, %struct.UiNode** %foot.addr, align 8
  %94 = call double @nish.UiNode.y(%struct.UiNode* %93)
  %95 = fcmp oeq double %94, 0x4059000000000000
  call void @expect(i8* bitcast ({ i64, [25 x i8] }* @.str.32 to i8*), i1 %95)
  %96 = load %struct.UiNode*, %struct.UiNode** %body.addr, align 8
  %97 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %96, i32 5)
  %98 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %99 = call i8* @Named.frame(%struct.Named* %98)
  call void @same(i8* bitcast ({ i64, [44 x i8] }* @.str.33 to i8*), i8* %99, i8* bitcast ({ i64, [24 x i8] }* @.str.34 to i8*))
  ret void
}

define internal void @boxes(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %label.addr = alloca %struct.UiNode*, align 8
  %inner.addr = alloca %struct.UiNode*, align 8
  %outer.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %4 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*))
  %5 = call %struct.UiNode* @Named.as(%struct.Named* %2, i8* bitcast ({ i64, [6 x i8] }* @.str.35 to i8*), %struct.UiNode* %4)
  store %struct.UiNode* %5, %struct.UiNode** %label.addr, align 8
  %6 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %7)
  %9 = call %struct.UiNode* @Named.as(%struct.Named* %6, i8* bitcast ({ i64, [6 x i8] }* @.str.37 to i8*), %struct.UiNode* %8)
  %10 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %9, i32 50)
  %11 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %10, i32 20)
  %12 = load %struct.UiNode*, %struct.UiNode** %label.addr, align 8
  %13 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %11, %struct.UiNode* %12)
  store %struct.UiNode* %13, %struct.UiNode** %inner.addr, align 8
  %14 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %15 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %16 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %15)
  %17 = call %struct.UiNode* @Named.as(%struct.Named* %14, i8* bitcast ({ i64, [6 x i8] }* @.str.38 to i8*), %struct.UiNode* %16)
  %18 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %17, i32 80)
  %19 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %18, i32 40)
  %20 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %19, i32 5)
  %21 = load %struct.UiNode*, %struct.UiNode** %inner.addr, align 8
  %22 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %20, %struct.UiNode* %21)
  store %struct.UiNode* %22, %struct.UiNode** %outer.addr, align 8
  %23 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %24 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %25 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %24)
  %26 = call %struct.UiNode* @Named.as(%struct.Named* %23, i8* bitcast ({ i64, [5 x i8] }* @.str.15 to i8*), %struct.UiNode* %25)
  %27 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %26, i32 3)
  %28 = load %struct.UiNode*, %struct.UiNode** %outer.addr, align 8
  %29 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %27, %struct.UiNode* %28)
  %30 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %31 = call i8* @Named.frame(%struct.Named* %30)
  %32 = load %struct.UiNode*, %struct.UiNode** %label.addr, align 8
  %33 = call %struct.UiNode* @nish.UiNode.text(%struct.UiNode* %32, i8* bitcast ({ i64, [3 x i8] }* @.str.5 to i8*))
  %34 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %35 = call i8* @Named.frame(%struct.Named* %34)
  call void @same(i8* bitcast ({ i64, [27 x i8] }* @.str.39 to i8*), i8* %35, i8* bitcast ({ i64, [26 x i8] }* @.str.40 to i8*))
  %36 = load %struct.UiNode*, %struct.UiNode** %label.addr, align 8
  %37 = call i64 @nish_arena_mark()
  %38 = call i8* @box(%struct.UiNode* %36)
  %39 = call i8* @nish_arena_keep(i64 %37, i8* %38)
  call void @same(i8* bitcast ({ i64, [30 x i8] }* @.str.41 to i8*), i8* %39, i8* bitcast ({ i64, [10 x i8] }* @.str.42 to i8*))
  %40 = load %struct.UiNode*, %struct.UiNode** %outer.addr, align 8
  %41 = call %struct.UiNode* @nish.UiNode.paddingLeft(%struct.UiNode* %40, i32 9)
  %42 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %43 = call i8* @Named.frame(%struct.Named* %42)
  call void @same(i8* bitcast ({ i64, [35 x i8] }* @.str.43 to i8*), i8* %43, i8* bitcast ({ i64, [37 x i8] }* @.str.44 to i8*))
  %44 = load %struct.UiNode*, %struct.UiNode** %label.addr, align 8
  %45 = call i64 @nish_arena_mark()
  %46 = call i8* @box(%struct.UiNode* %44)
  %47 = call i8* @nish_arena_keep(i64 %45, i8* %46)
  call void @same(i8* bitcast ({ i64, [17 x i8] }* @.str.45 to i8*), i8* %47, i8* bitcast ({ i64, [11 x i8] }* @.str.46 to i8*))
  ret void
}

define internal void @edges(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %a.addr = alloca %struct.UiNode*, align 8
  %b.addr = alloca %struct.UiNode*, align 8
  %c.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %4 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %3)
  %5 = call %struct.UiNode* @Named.as(%struct.Named* %2, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*), %struct.UiNode* %4)
  %6 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %5, i32 60)
  %7 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %6, i32 10)
  %8 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %7, i32 0)
  store %struct.UiNode* %8, %struct.UiNode** %a.addr, align 8
  %9 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %10 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %11 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %10)
  %12 = call %struct.UiNode* @Named.as(%struct.Named* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.47 to i8*), %struct.UiNode* %11)
  %13 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %12, i32 60)
  %14 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %13, i32 10)
  %15 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %14, i32 0)
  store %struct.UiNode* %15, %struct.UiNode** %b.addr, align 8
  %16 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %17 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %18 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %17)
  %19 = call %struct.UiNode* @Named.as(%struct.Named* %16, i8* bitcast ({ i64, [6 x i8] }* @.str.48 to i8*), %struct.UiNode* %18)
  %20 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %19, i32 100)
  %21 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %20, i32 10)
  %22 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %23 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %21, %struct.UiNode* %22)
  %24 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %25 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %23, %struct.UiNode* %24)
  %26 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %27 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %28 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %27)
  %29 = call %struct.UiNode* @Named.as(%struct.Named* %26, i8* bitcast ({ i64, [2 x i8] }* @.str.49 to i8*), %struct.UiNode* %28)
  %30 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %29, i32 140)
  %31 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %30, i32 80)
  %32 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %31, i32 0)
  store %struct.UiNode* %32, %struct.UiNode** %c.addr, align 8
  %33 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %34 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %35 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %34)
  %36 = call %struct.UiNode* @Named.as(%struct.Named* %33, i8* bitcast ({ i64, [6 x i8] }* @.str.50 to i8*), %struct.UiNode* %35)
  %37 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %36)
  %38 = load %struct.UiNode*, %struct.UiNode** %c.addr, align 8
  %39 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %37, %struct.UiNode* %38)
  %40 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %41 = call i8* @Named.frame(%struct.Named* %40)
  %42 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %43 = call i64 @nish_arena_mark()
  %44 = call i8* @box(%struct.UiNode* %42)
  %45 = call i8* @nish_arena_keep(i64 %43, i8* %44)
  %46 = call i8* @nish_str_concat(i8* %45, i8* bitcast ({ i64, [3 x i8] }* @.str.52 to i8*))
  %47 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %48 = call i64 @nish_arena_mark()
  %49 = call i8* @box(%struct.UiNode* %47)
  %50 = call i8* @nish_arena_keep(i64 %48, i8* %49)
  %51 = call i8* @nish_str_concat(i8* %46, i8* %50)
  call void @same(i8* bitcast ({ i64, [23 x i8] }* @.str.51 to i8*), i8* %51, i8* bitcast ({ i64, [22 x i8] }* @.str.53 to i8*))
  %52 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %53 = call %struct.UiNode* @nish.UiNode.paddingLeft(%struct.UiNode* %52, i32 20)
  %54 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %55 = call i8* @Named.frame(%struct.Named* %54)
  call void @same(i8* bitcast ({ i64, [24 x i8] }* @.str.54 to i8*), i8* %55, i8* bitcast ({ i64, [24 x i8] }* @.str.55 to i8*))
  %56 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %57 = call i64 @nish_arena_mark()
  %58 = call i8* @box(%struct.UiNode* %56)
  %59 = call i8* @nish_arena_keep(i64 %57, i8* %58)
  %60 = call i8* @nish_str_concat(i8* %59, i8* bitcast ({ i64, [3 x i8] }* @.str.52 to i8*))
  %61 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %62 = call i64 @nish_arena_mark()
  %63 = call i8* @box(%struct.UiNode* %61)
  %64 = call i8* @nish_arena_keep(i64 %62, i8* %63)
  %65 = call i8* @nish_str_concat(i8* %60, i8* %64)
  call void @same(i8* bitcast ({ i64, [25 x i8] }* @.str.56 to i8*), i8* %65, i8* bitcast ({ i64, [22 x i8] }* @.str.57 to i8*))
  %66 = load %struct.UiNode*, %struct.UiNode** %c.addr, align 8
  %67 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %66, i32 3)
  %68 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %69 = call i8* @Named.frame(%struct.Named* %68)
  call void @same(i8* bitcast ({ i64, [30 x i8] }* @.str.58 to i8*), i8* %69, i8* bitcast ({ i64, [22 x i8] }* @.str.59 to i8*))
  %70 = load %struct.UiNode*, %struct.UiNode** %c.addr, align 8
  %71 = call i64 @nish_arena_mark()
  %72 = call i8* @box(%struct.UiNode* %70)
  %73 = call i8* @nish_arena_keep(i64 %71, i8* %72)
  call void @same(i8* bitcast ({ i64, [19 x i8] }* @.str.60 to i8*), i8* %73, i8* bitcast ({ i64, [9 x i8] }* @.str.61 to i8*))
  %74 = load %struct.UiNode*, %struct.UiNode** %c.addr, align 8
  %75 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %74, i32 1)
  %76 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %77 = call i8* @Named.frame(%struct.Named* %76)
  %78 = load %struct.UiNode*, %struct.UiNode** %c.addr, align 8
  %79 = call i64 @nish_arena_mark()
  %80 = call i8* @box(%struct.UiNode* %78)
  %81 = call i8* @nish_arena_keep(i64 %79, i8* %80)
  call void @same(i8* bitcast ({ i64, [15 x i8] }* @.str.62 to i8*), i8* %81, i8* bitcast ({ i64, [9 x i8] }* @.str.63 to i8*))
  ret void
}

define internal void @looked(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %word.addr = alloca %struct.UiNode*, align 8
  %item.addr = alloca %struct.UiNode*, align 8
  %small.addr = alloca %struct.UiNode*, align 8
  %inner.addr = alloca %struct.UiNode*, align 8
  %holder.addr = alloca %struct.UiNode*, align 8
  %beside.addr = alloca %struct.UiNode*, align 8
  %line.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %4 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %3, i8* bitcast ({ i64, [3 x i8] }* @.str.5 to i8*))
  %5 = call %struct.UiNode* @Named.as(%struct.Named* %2, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), %struct.UiNode* %4)
  store %struct.UiNode* %5, %struct.UiNode** %word.addr, align 8
  %6 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %7)
  %9 = call %struct.UiNode* @Named.as(%struct.Named* %6, i8* bitcast ({ i64, [5 x i8] }* @.str.64 to i8*), %struct.UiNode* %8)
  %10 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %9, i32 80)
  %11 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %10, i32 20)
  %12 = load %struct.UiNode*, %struct.UiNode** %word.addr, align 8
  %13 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %11, %struct.UiNode* %12)
  store %struct.UiNode* %13, %struct.UiNode** %item.addr, align 8
  %14 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %15 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %16 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %15)
  %17 = call %struct.UiNode* @Named.as(%struct.Named* %14, i8* bitcast ({ i64, [7 x i8] }* @.str.65 to i8*), %struct.UiNode* %16)
  %18 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %17, i32 10)
  %19 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %18, i32 40)
  %20 = load %struct.UiNode*, %struct.UiNode** %item.addr, align 8
  %21 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %19, %struct.UiNode* %20)
  %22 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %23 = call i8* @Named.frame(%struct.Named* %22)
  %24 = load %struct.UiNode*, %struct.UiNode** %item.addr, align 8
  %25 = call i64 @nish_arena_mark()
  %26 = call i8* @box(%struct.UiNode* %24)
  %27 = call i8* @nish_arena_keep(i64 %25, i8* %26)
  call void @same(i8* bitcast ({ i64, [28 x i8] }* @.str.66 to i8*), i8* %27, i8* bitcast ({ i64, [10 x i8] }* @.str.67 to i8*))
  %28 = load %struct.UiNode*, %struct.UiNode** %word.addr, align 8
  %29 = call %struct.UiNode* @nish.UiNode.text(%struct.UiNode* %28, i8* bitcast ({ i64, [5 x i8] }* @.str.68 to i8*))
  %30 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %31 = call i8* @Named.frame(%struct.Named* %30)
  call void @same(i8* bitcast ({ i64, [29 x i8] }* @.str.69 to i8*), i8* %31, i8* bitcast ({ i64, [31 x i8] }* @.str.70 to i8*))
  %32 = load %struct.UiNode*, %struct.UiNode** %item.addr, align 8
  %33 = call i64 @nish_arena_mark()
  %34 = call i8* @box(%struct.UiNode* %32)
  %35 = call i8* @nish_arena_keep(i64 %33, i8* %34)
  call void @same(i8* bitcast ({ i64, [26 x i8] }* @.str.71 to i8*), i8* %35, i8* bitcast ({ i64, [10 x i8] }* @.str.72 to i8*))
  %36 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %37 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %38 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %37, i8* bitcast ({ i64, [2 x i8] }* @.str.74 to i8*))
  %39 = call %struct.UiNode* @Named.as(%struct.Named* %36, i8* bitcast ({ i64, [6 x i8] }* @.str.73 to i8*), %struct.UiNode* %38)
  store %struct.UiNode* %39, %struct.UiNode** %small.addr, align 8
  %40 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %41 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %42 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %41)
  %43 = call %struct.UiNode* @Named.as(%struct.Named* %40, i8* bitcast ({ i64, [6 x i8] }* @.str.37 to i8*), %struct.UiNode* %42)
  %44 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %43, i32 40)
  %45 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %44, i32 40)
  %46 = load %struct.UiNode*, %struct.UiNode** %small.addr, align 8
  %47 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %45, %struct.UiNode* %46)
  store %struct.UiNode* %47, %struct.UiNode** %inner.addr, align 8
  %48 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %49 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %50 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %49)
  %51 = call %struct.UiNode* @Named.as(%struct.Named* %48, i8* bitcast ({ i64, [7 x i8] }* @.str.75 to i8*), %struct.UiNode* %50)
  %52 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %51, i32 40)
  %53 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %52, i32 50)
  %54 = load %struct.UiNode*, %struct.UiNode** %inner.addr, align 8
  %55 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %53, %struct.UiNode* %54)
  store %struct.UiNode* %55, %struct.UiNode** %holder.addr, align 8
  %56 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %57 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %58 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %57, i8* bitcast ({ i64, [2 x i8] }* @.str.47 to i8*))
  %59 = call %struct.UiNode* @Named.as(%struct.Named* %56, i8* bitcast ({ i64, [7 x i8] }* @.str.76 to i8*), %struct.UiNode* %58)
  store %struct.UiNode* %59, %struct.UiNode** %beside.addr, align 8
  %60 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %61 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %62 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %61)
  %63 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %62)
  %64 = call %struct.UiNode* @Named.as(%struct.Named* %60, i8* bitcast ({ i64, [5 x i8] }* @.str.77 to i8*), %struct.UiNode* %63)
  %65 = load %struct.UiNode*, %struct.UiNode** %holder.addr, align 8
  %66 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %64, %struct.UiNode* %65)
  %67 = load %struct.UiNode*, %struct.UiNode** %beside.addr, align 8
  %68 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %66, %struct.UiNode* %67)
  store %struct.UiNode* %68, %struct.UiNode** %line.addr, align 8
  %69 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %70 = call i8* @Named.frame(%struct.Named* %69)
  %71 = load %struct.UiNode*, %struct.UiNode** %beside.addr, align 8
  %72 = call i64 @nish_arena_mark()
  %73 = call i8* @box(%struct.UiNode* %71)
  %74 = call i8* @nish_arena_keep(i64 %72, i8* %73)
  call void @same(i8* bitcast ({ i64, [19 x i8] }* @.str.78 to i8*), i8* %74, i8* bitcast ({ i64, [11 x i8] }* @.str.79 to i8*))
  %75 = load %struct.UiNode*, %struct.UiNode** %small.addr, align 8
  %76 = call %struct.UiNode* @nish.UiNode.fontSize(%struct.UiNode* %75, i32 32)
  %77 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %78 = call i8* @Named.frame(%struct.Named* %77)
  call void @same(i8* bitcast ({ i64, [44 x i8] }* @.str.80 to i8*), i8* %78, i8* bitcast ({ i64, [45 x i8] }* @.str.81 to i8*))
  %79 = load %struct.UiNode*, %struct.UiNode** %beside.addr, align 8
  %80 = call i64 @nish_arena_mark()
  %81 = call i8* @box(%struct.UiNode* %79)
  %82 = call i8* @nish_arena_keep(i64 %80, i8* %81)
  call void @same(i8* bitcast ({ i64, [28 x i8] }* @.str.82 to i8*), i8* %82, i8* bitcast ({ i64, [12 x i8] }* @.str.83 to i8*))
  %83 = load %struct.UiNode*, %struct.UiNode** %line.addr, align 8
  %84 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %83)
  %85 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %86 = call i8* @Named.frame(%struct.Named* %85)
  %87 = load %struct.UiNode*, %struct.UiNode** %beside.addr, align 8
  %88 = call i64 @nish_arena_mark()
  %89 = call i8* @box(%struct.UiNode* %87)
  %90 = call i8* @nish_arena_keep(i64 %88, i8* %89)
  call void @same(i8* bitcast ({ i64, [38 x i8] }* @.str.84 to i8*), i8* %90, i8* bitcast ({ i64, [11 x i8] }* @.str.79 to i8*))
  %91 = load %struct.UiNode*, %struct.UiNode** %small.addr, align 8
  %92 = call %struct.UiNode* @nish.UiNode.fontSize(%struct.UiNode* %91, i32 16)
  %93 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %94 = call i8* @Named.frame(%struct.Named* %93)
  call void @same(i8* bitcast ({ i64, [27 x i8] }* @.str.85 to i8*), i8* %94, i8* bitcast ({ i64, [33 x i8] }* @.str.86 to i8*))
  ret void
}

define internal void @loose(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %words.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %wide.addr = alloca %struct.UiNode*, align 8
  %high.addr = alloca %struct.UiNode*, align 8
  %based.addr = alloca %struct.UiNode*, align 8
  %share.addr = alloca %struct.UiNode*, align 8
  %fixed.addr = alloca %struct.UiNode*, align 8
  %page.addr = alloca %struct.UiNode*, align 8
  %n.addr = alloca %struct.UiNode*, align 8
  %forof.idx = alloca i64, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data = alloca [5 x %struct.UiNode*], align 8
  %word.addr = alloca %struct.UiNode*, align 8
  %got.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %word.addr.1 = alloca %struct.UiNode*, align 8
  %forof.idx.1 = alloca i64, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %words.addr, align 8
  %5 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %7 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %6)
  %8 = call %struct.UiNode* @Named.as(%struct.Named* %5, i8* bitcast ({ i64, [5 x i8] }* @.str.87 to i8*), %struct.UiNode* %7)
  %9 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %8, i32 9)
  %10 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %9, i32 30)
  %11 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %10, i32 5)
  store %struct.UiNode* %11, %struct.UiNode** %wide.addr, align 8
  %12 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %13)
  %15 = call %struct.UiNode* @Named.as(%struct.Named* %12, i8* bitcast ({ i64, [5 x i8] }* @.str.88 to i8*), %struct.UiNode* %14)
  %16 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %15, i32 30)
  %17 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %16, i32 9)
  %18 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %17, i32 5)
  store %struct.UiNode* %18, %struct.UiNode** %high.addr, align 8
  %19 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %20 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %21 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %20)
  %22 = call %struct.UiNode* @Named.as(%struct.Named* %19, i8* bitcast ({ i64, [6 x i8] }* @.str.89 to i8*), %struct.UiNode* %21)
  %23 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %22, i32 30)
  %24 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %23, i32 30)
  %25 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %24, i32 0)
  %26 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %25, i32 20)
  store %struct.UiNode* %26, %struct.UiNode** %based.addr, align 8
  %27 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %28 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %29 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %28)
  %30 = call %struct.UiNode* @Named.as(%struct.Named* %27, i8* bitcast ({ i64, [6 x i8] }* @.str.90 to i8*), %struct.UiNode* %29)
  %31 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %30, i32 30)
  %32 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %31, i32 30)
  %33 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %32, i32 0)
  %34 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %33, double 0x4034000000000000)
  store %struct.UiNode* %34, %struct.UiNode** %share.addr, align 8
  %35 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %36 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %37 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %36)
  %38 = call %struct.UiNode* @Named.as(%struct.Named* %35, i8* bitcast ({ i64, [6 x i8] }* @.str.91 to i8*), %struct.UiNode* %37)
  %39 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %38, i32 10)
  %40 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %39, i32 10)
  %41 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %40, i32 5)
  store %struct.UiNode* %41, %struct.UiNode** %fixed.addr, align 8
  %42 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %43 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %44 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %43)
  %45 = call %struct.UiNode* @Named.as(%struct.Named* %42, i8* bitcast ({ i64, [5 x i8] }* @.str.15 to i8*), %struct.UiNode* %44)
  %46 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %45, i32 300)
  %47 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %46, i32 40)
  store %struct.UiNode* %47, %struct.UiNode** %page.addr, align 8
  %48 = load %struct.UiNode*, %struct.UiNode** %wide.addr, align 8
  %49 = load %struct.UiNode*, %struct.UiNode** %high.addr, align 8
  %50 = load %struct.UiNode*, %struct.UiNode** %based.addr, align 8
  %51 = load %struct.UiNode*, %struct.UiNode** %share.addr, align 8
  %52 = load %struct.UiNode*, %struct.UiNode** %fixed.addr, align 8
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 5, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 5, i64* %54, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %55 = bitcast [5 x %struct.UiNode*]* %arr.data to i8*
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %55, i8** %56, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %57 = bitcast i8* %55 to %struct.UiNode**
  %58 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %57, i64 0
  store %struct.UiNode* %48, %struct.UiNode** %58, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %59 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %57, i64 1
  store %struct.UiNode* %49, %struct.UiNode** %59, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %60 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %57, i64 2
  store %struct.UiNode* %50, %struct.UiNode** %60, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %61 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %57, i64 3
  store %struct.UiNode* %51, %struct.UiNode** %61, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %62 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %57, i64 4
  store %struct.UiNode* %52, %struct.UiNode** %62, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %63 = load i64, i64* %forof.idx, align 8
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  %65 = load i64, i64* %64, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %66 = icmp ult i64 %63, %65
  br i1 %66, label %forof.body, label %forof.end

forof.body:
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  %68 = load i8*, i8** %67, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %69 = bitcast i8* %68 to %struct.UiNode**
  %70 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %69, i64 %63
  %71 = load %struct.UiNode*, %struct.UiNode** %70, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.UiNode* %71, %struct.UiNode** %n.addr, align 8
  %72 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %73 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %72, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*))
  store %struct.UiNode* %73, %struct.UiNode** %word.addr, align 8
  %74 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  %75 = load %struct.UiNode*, %struct.UiNode** %word.addr, align 8
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %74, i64 0, i32 0
  %77 = load i64, i64* %76, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %74, i64 0, i32 1
  %79 = load i64, i64* %78, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %80 = icmp eq i64 %77, %79
  br i1 %80, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %74, i64 8)
  br label %push.store

push.store:
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %74, i64 0, i32 2
  %82 = load i8*, i8** %81, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %83 = bitcast i8* %82 to %struct.UiNode**
  %84 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %83, i64 %77
  store %struct.UiNode* %75, %struct.UiNode** %84, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %85 = add i64 %77, 1
  store i64 %85, i64* %76, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %86 = trunc i64 %85 to i32
  %87 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %88 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %89 = load %struct.UiNode*, %struct.UiNode** %word.addr, align 8
  %90 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %88, %struct.UiNode* %89)
  %91 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %87, %struct.UiNode* %90)
  br label %forof.inc

forof.inc:
  %92 = load i64, i64* %forof.idx, align 8
  %93 = add i64 %92, 1
  store i64 %93, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %94 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %95 = call i8* @Named.frame(%struct.Named* %94)
  %96 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 0, i64* %96, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %97 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 0, i64* %97, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* null, i8** %98, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %got.addr, align 8
  %99 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  store i64 0, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.cond.1:
  %100 = load i64, i64* %forof.idx.1, align 8
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %99, i64 0, i32 0
  %102 = load i64, i64* %101, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %103 = icmp ult i64 %100, %102
  br i1 %103, label %forof.body.1, label %forof.end.1

forof.body.1:
  %104 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %99, i64 0, i32 2
  %105 = load i8*, i8** %104, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %106 = bitcast i8* %105 to %struct.UiNode**
  %107 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %106, i64 %100
  %108 = load %struct.UiNode*, %struct.UiNode** %107, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.UiNode* %108, %struct.UiNode** %word.addr.1, align 8
  %109 = load %struct.UiNode*, %struct.UiNode** %word.addr.1, align 8
  %110 = call %struct.UiNode* @nish.UiNode.text(%struct.UiNode* %109, i8* bitcast ({ i64, [2 x i8] }* @.str.47 to i8*))
  %111 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %112 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %113 = call i64 @nish_arena_mark()
  %114 = call i8* @Named.marked(%struct.Named* %112)
  %115 = call i8* @nish_arena_keep(i64 %113, i8* %114)
  %116 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %111, i64 0, i32 0
  %117 = load i64, i64* %116, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %118 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %111, i64 0, i32 1
  %119 = load i64, i64* %118, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %120 = icmp eq i64 %117, %119
  br i1 %120, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %111, i64 8)
  br label %push.store.1

push.store.1:
  %121 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %111, i64 0, i32 2
  %122 = load i8*, i8** %121, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %123 = bitcast i8* %122 to i8**
  %124 = getelementptr inbounds i8*, i8** %123, i64 %117
  store i8* %115, i8** %124, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %125 = add i64 %117, 1
  store i64 %125, i64* %116, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %126 = trunc i64 %125 to i32
  %127 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %128 = getelementptr inbounds %struct.Ui, %struct.Ui* %127, i32 0, i32 1
  %129 = load %struct.Dirty*, %struct.Dirty** %128, align 8, !tbaa !20
  call void @nish.Dirty.frame(%struct.Dirty* %129)
  br label %forof.inc.1

forof.inc.1:
  %130 = load i64, i64* %forof.idx.1, align 8
  %131 = add i64 %130, 1
  store i64 %131, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.end.1:
  %132 = load %struct.nish_array*, %struct.nish_array** %got.addr, align 8
  %133 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %132, i64 0, i32 0
  %134 = load i64, i64* %133, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %135 = bitcast i8* bitcast ({ i64, [3 x i8] }* @.str.52 to i8*) to i64*
  %136 = load i64, i64* %135, align 8
  %137 = sub i64 %134, 1
  %138 = mul i64 %136, %137
  %139 = icmp eq i64 %134, 0
  %140 = select i1 %139, i64 0, i64 %138
  store i64 %140, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %141 = load i64, i64* %join.at, align 8
  %142 = icmp ult i64 %141, %134
  br i1 %142, label %join.sum.body, label %join.copy

join.sum.body:
  %143 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %132, i64 0, i32 2
  %144 = load i8*, i8** %143, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %145 = bitcast i8* %144 to i8**
  %146 = getelementptr inbounds i8*, i8** %145, i64 %141
  %147 = load i8*, i8** %146, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %148 = load i64, i64* %join.total, align 8
  %149 = bitcast i8* %147 to i64*
  %150 = load i64, i64* %149, align 8
  %151 = add i64 %148, %150
  store i64 %151, i64* %join.total, align 8
  %152 = add i64 %141, 1
  store i64 %152, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %153 = load i64, i64* %join.total, align 8
  %154 = icmp ugt i64 %153, 2147483647
  %155 = add i64 %153, 9
  %156 = select i1 %154, i64 4611686018427387904, i64 %155
  %157 = call i8* @nish_alloc_struct(i64 %156)
  %158 = bitcast i8* %157 to i64*
  store i64 %153, i64* %158, align 8
  %159 = getelementptr inbounds i8, i8* %157, i64 8
  store i8* %159, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %160 = load i64, i64* %join.at, align 8
  %161 = icmp ult i64 %160, %134
  br i1 %161, label %join.part, label %join.end

join.part:
  %162 = load i8*, i8** %join.p, align 8
  %163 = icmp eq i64 %160, 0
  %164 = select i1 %163, i64 0, i64 %136
  %165 = getelementptr inbounds i8, i8* bitcast ({ i64, [3 x i8] }* @.str.52 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %162, i8* %165, i64 %164, i1 false)
  %166 = getelementptr inbounds i8, i8* %162, i64 %164
  %167 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %132, i64 0, i32 2
  %168 = load i8*, i8** %167, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %169 = bitcast i8* %168 to i8**
  %170 = getelementptr inbounds i8*, i8** %169, i64 %160
  %171 = load i8*, i8** %170, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %172 = bitcast i8* %171 to i64*
  %173 = load i64, i64* %172, align 8
  %174 = getelementptr inbounds i8, i8* %171, i64 8
  %175 = icmp eq i64 %173, 1
  br i1 %175, label %join.byte, label %join.bulk

join.byte:
  %176 = load i8, i8* %174, align 1
  store i8 %176, i8* %166, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %166, i8* %174, i64 %173, i1 false)
  br label %join.next

join.next:
  %177 = getelementptr inbounds i8, i8* %166, i64 %173
  store i8* %177, i8** %join.p, align 8
  %178 = add i64 %160, 1
  store i64 %178, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %179 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %179, align 1
  call void @same(i8* bitcast ({ i64, [29 x i8] }* @.str.92 to i8*), i8* %157, i8* bitcast ({ i64, [115 x i8] }* @.str.93 to i8*))
  ret void
}

define internal void @stretched(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %share.addr = alloca %struct.UiNode*, align 8
  %inner.addr = alloca %struct.UiNode*, align 8
  %page.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %4 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*))
  %5 = call %struct.UiNode* @Named.as(%struct.Named* %2, i8* bitcast ({ i64, [6 x i8] }* @.str.90 to i8*), %struct.UiNode* %4)
  %6 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %5, double 0x4039000000000000)
  store %struct.UiNode* %6, %struct.UiNode** %share.addr, align 8
  %7 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %8 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %9 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %8)
  %10 = call %struct.UiNode* @Named.as(%struct.Named* %7, i8* bitcast ({ i64, [6 x i8] }* @.str.37 to i8*), %struct.UiNode* %9)
  %11 = load %struct.UiNode*, %struct.UiNode** %share.addr, align 8
  %12 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %10, %struct.UiNode* %11)
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.47 to i8*))
  %15 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %12, %struct.UiNode* %14)
  store %struct.UiNode* %15, %struct.UiNode** %inner.addr, align 8
  %16 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %17 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %18 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %17)
  %19 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %18)
  %20 = call %struct.UiNode* @Named.as(%struct.Named* %16, i8* bitcast ({ i64, [5 x i8] }* @.str.15 to i8*), %struct.UiNode* %19)
  %21 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %20, i32 32)
  %22 = load %struct.UiNode*, %struct.UiNode** %inner.addr, align 8
  %23 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %21, %struct.UiNode* %22)
  store %struct.UiNode* %23, %struct.UiNode** %page.addr, align 8
  %24 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %25 = call i8* @Named.frame(%struct.Named* %24)
  %26 = load %struct.UiNode*, %struct.UiNode** %inner.addr, align 8
  %27 = call i64 @nish_arena_mark()
  %28 = call i8* @box(%struct.UiNode* %26)
  %29 = call i8* @nish_arena_keep(i64 %27, i8* %28)
  %30 = call i8* @nish_str_concat(i8* %29, i8* bitcast ({ i64, [3 x i8] }* @.str.52 to i8*))
  %31 = load %struct.UiNode*, %struct.UiNode** %share.addr, align 8
  %32 = call i64 @nish_arena_mark()
  %33 = call i8* @box(%struct.UiNode* %31)
  %34 = call i8* @nish_arena_keep(i64 %32, i8* %33)
  %35 = call i8* @nish_str_concat(i8* %30, i8* %34)
  call void @same(i8* bitcast ({ i64, [45 x i8] }* @.str.94 to i8*), i8* %35, i8* bitcast ({ i64, [21 x i8] }* @.str.95 to i8*))
  %36 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %37 = call %struct.UiNode* @nish.UiNode.itemsStretch(%struct.UiNode* %36)
  %38 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %39 = call i8* @Named.frame(%struct.Named* %38)
  %40 = load %struct.UiNode*, %struct.UiNode** %inner.addr, align 8
  %41 = call i64 @nish_arena_mark()
  %42 = call i8* @box(%struct.UiNode* %40)
  %43 = call i8* @nish_arena_keep(i64 %41, i8* %42)
  %44 = call i8* @nish_str_concat(i8* %43, i8* bitcast ({ i64, [3 x i8] }* @.str.52 to i8*))
  %45 = load %struct.UiNode*, %struct.UiNode** %share.addr, align 8
  %46 = call i64 @nish_arena_mark()
  %47 = call i8* @box(%struct.UiNode* %45)
  %48 = call i8* @nish_arena_keep(i64 %46, i8* %47)
  %49 = call i8* @nish_str_concat(i8* %44, i8* %48)
  call void @same(i8* bitcast ({ i64, [37 x i8] }* @.str.96 to i8*), i8* %49, i8* bitcast ({ i64, [20 x i8] }* @.str.97 to i8*))
  ret void
}

define internal void @sides(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %bare.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %4 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %3)
  %5 = call %struct.UiNode* @Named.as(%struct.Named* %2, i8* bitcast ({ i64, [5 x i8] }* @.str.98 to i8*), %struct.UiNode* %4)
  store %struct.UiNode* %5, %struct.UiNode** %bare.addr, align 8
  %6 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %7 = call i8* @Named.frame(%struct.Named* %6)
  call void @same(i8* bitcast ({ i64, [23 x i8] }* @.str.99 to i8*), i8* %7, i8* bitcast ({ i64, [19 x i8] }* @.str.100 to i8*))
  %8 = load %struct.UiNode*, %struct.UiNode** %bare.addr, align 8
  %9 = call %struct.UiNode* @nish.UiNode.paddingTop(%struct.UiNode* %8, i32 5)
  %10 = call %struct.UiNode* @nish.UiNode.paddingRight(%struct.UiNode* %9, i32 5)
  %11 = call %struct.UiNode* @nish.UiNode.paddingBottom(%struct.UiNode* %10, i32 5)
  %12 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %13 = call i8* @Named.frame(%struct.Named* %12)
  %14 = load %struct.UiNode*, %struct.UiNode** %bare.addr, align 8
  %15 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %14, i32 5)
  %16 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %17 = call i8* @Named.frame(%struct.Named* %16)
  call void @same(i8* bitcast ({ i64, [33 x i8] }* @.str.101 to i8*), i8* %17, i8* bitcast ({ i64, [19 x i8] }* @.str.100 to i8*))
  %18 = load %struct.UiNode*, %struct.UiNode** %bare.addr, align 8
  %19 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %18, i32 5)
  %20 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %21 = call i8* @Named.frame(%struct.Named* %20)
  call void @same(i8* bitcast ({ i64, [16 x i8] }* @.str.102 to i8*), i8* %21, i8* bitcast ({ i64, [14 x i8] }* @.str.103 to i8*))
  ret void
}

define internal void @attached(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %leaf.addr = alloca %struct.UiNode*, align 8
  %part.addr = alloca %struct.UiNode*, align 8
  %head.addr = alloca %struct.UiNode*, align 8
  %page.addr = alloca %struct.UiNode*, align 8
  %kid.addr = alloca %struct.UiNode*, align 8
  %fixed.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %4 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %3, i8* bitcast ({ i64, [3 x i8] }* @.str.5 to i8*))
  %5 = call %struct.UiNode* @Named.as(%struct.Named* %2, i8* bitcast ({ i64, [5 x i8] }* @.str.104 to i8*), %struct.UiNode* %4)
  store %struct.UiNode* %5, %struct.UiNode** %leaf.addr, align 8
  %6 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %7)
  %9 = call %struct.UiNode* @Named.as(%struct.Named* %6, i8* bitcast ({ i64, [5 x i8] }* @.str.105 to i8*), %struct.UiNode* %8)
  %10 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %9, i32 2)
  %11 = load %struct.UiNode*, %struct.UiNode** %leaf.addr, align 8
  %12 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %10, %struct.UiNode* %11)
  store %struct.UiNode* %12, %struct.UiNode** %part.addr, align 8
  %13 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %14 = call i8* @Named.frame(%struct.Named* %13)
  call void @same(i8* bitcast ({ i64, [31 x i8] }* @.str.106 to i8*), i8* %14, i8* bitcast ({ i64, [24 x i8] }* @.str.107 to i8*))
  %15 = load %struct.UiNode*, %struct.UiNode** %leaf.addr, align 8
  %16 = call i64 @nish_arena_mark()
  %17 = call i8* @box(%struct.UiNode* %15)
  %18 = call i8* @nish_arena_keep(i64 %16, i8* %17)
  call void @same(i8* bitcast ({ i64, [28 x i8] }* @.str.108 to i8*), i8* %18, i8* bitcast ({ i64, [10 x i8] }* @.str.109 to i8*))
  %19 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %20 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %21 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %20, i8* bitcast ({ i64, [5 x i8] }* @.str.110 to i8*))
  %22 = call %struct.UiNode* @Named.as(%struct.Named* %19, i8* bitcast ({ i64, [5 x i8] }* @.str.110 to i8*), %struct.UiNode* %21)
  store %struct.UiNode* %22, %struct.UiNode** %head.addr, align 8
  %23 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %24 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %25 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %24)
  %26 = call %struct.UiNode* @Named.as(%struct.Named* %23, i8* bitcast ({ i64, [5 x i8] }* @.str.15 to i8*), %struct.UiNode* %25)
  %27 = load %struct.UiNode*, %struct.UiNode** %head.addr, align 8
  %28 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %26, %struct.UiNode* %27)
  store %struct.UiNode* %28, %struct.UiNode** %page.addr, align 8
  %29 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %30 = call i8* @Named.frame(%struct.Named* %29)
  %31 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %32 = load %struct.UiNode*, %struct.UiNode** %part.addr, align 8
  %33 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %31, %struct.UiNode* %32)
  %34 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %35 = call i8* @Named.frame(%struct.Named* %34)
  call void @same(i8* bitcast ({ i64, [31 x i8] }* @.str.111 to i8*), i8* %35, i8* bitcast ({ i64, [29 x i8] }* @.str.112 to i8*))
  %36 = load %struct.UiNode*, %struct.UiNode** %leaf.addr, align 8
  %37 = call i64 @nish_arena_mark()
  %38 = call i8* @box(%struct.UiNode* %36)
  %39 = call i8* @nish_arena_keep(i64 %37, i8* %38)
  call void @same(i8* bitcast ({ i64, [14 x i8] }* @.str.113 to i8*), i8* %39, i8* bitcast ({ i64, [11 x i8] }* @.str.114 to i8*))
  %40 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %41 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %42 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %41, i8* bitcast ({ i64, [2 x i8] }* @.str.116 to i8*))
  %43 = call %struct.UiNode* @Named.as(%struct.Named* %40, i8* bitcast ({ i64, [4 x i8] }* @.str.115 to i8*), %struct.UiNode* %42)
  store %struct.UiNode* %43, %struct.UiNode** %kid.addr, align 8
  %44 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %45 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %46 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %45)
  %47 = call %struct.UiNode* @Named.as(%struct.Named* %44, i8* bitcast ({ i64, [6 x i8] }* @.str.91 to i8*), %struct.UiNode* %46)
  %48 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %47, i32 30)
  %49 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %48, i32 20)
  %50 = load %struct.UiNode*, %struct.UiNode** %kid.addr, align 8
  %51 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %49, %struct.UiNode* %50)
  store %struct.UiNode* %51, %struct.UiNode** %fixed.addr, align 8
  %52 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %53 = call i8* @Named.frame(%struct.Named* %52)
  %54 = load %struct.UiNode*, %struct.UiNode** %kid.addr, align 8
  %55 = call i64 @nish_arena_mark()
  %56 = call i8* @box(%struct.UiNode* %54)
  %57 = call i8* @nish_arena_keep(i64 %55, i8* %56)
  call void @same(i8* bitcast ({ i64, [20 x i8] }* @.str.117 to i8*), i8* %57, i8* bitcast ({ i64, [10 x i8] }* @.str.118 to i8*))
  %58 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %59 = load %struct.UiNode*, %struct.UiNode** %fixed.addr, align 8
  %60 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %58, %struct.UiNode* %59)
  %61 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %62 = call i8* @Named.frame(%struct.Named* %61)
  call void @same(i8* bitcast ({ i64, [25 x i8] }* @.str.119 to i8*), i8* %62, i8* bitcast ({ i64, [29 x i8] }* @.str.120 to i8*))
  %63 = load %struct.UiNode*, %struct.UiNode** %kid.addr, align 8
  %64 = call i64 @nish_arena_mark()
  %65 = call i8* @box(%struct.UiNode* %63)
  %66 = call i8* @nish_arena_keep(i64 %64, i8* %65)
  call void @same(i8* bitcast ({ i64, [8 x i8] }* @.str.121 to i8*), i8* %66, i8* bitcast ({ i64, [11 x i8] }* @.str.122 to i8*))
  %67 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %67, i32 200, i32 100, double 0x3FF0000000000000)
  %68 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %69 = call i64 @nish_arena_mark()
  %70 = call i8* @Named.marked(%struct.Named* %68)
  %71 = call i8* @nish_arena_keep(i64 %69, i8* %70)
  call void @same(i8* bitcast ({ i64, [39 x i8] }* @.str.123 to i8*), i8* %71, i8* bitcast ({ i64, [12 x i8] }* @.str.124 to i8*))
  %72 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %73 = call i8* @Named.frame(%struct.Named* %72)
  call void @same(i8* bitcast ({ i64, [30 x i8] }* @.str.125 to i8*), i8* %73, i8* bitcast ({ i64, [29 x i8] }* @.str.126 to i8*))
  %74 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %75 = call double @nish.UiNode.w(%struct.UiNode* %74)
  %76 = fcmp oeq double %75, 0x4069000000000000
  br i1 %76, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %77 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %78 = call double @nish.UiNode.h(%struct.UiNode* %77)
  %79 = fcmp oeq double %78, 0x404C000000000000
  br label %land.end.1

land.end.1:
  %80 = phi i1 [ false, %entry ], [ %79, %land.rhs.1 ]
  br i1 %80, label %land.rhs, label %land.end

land.rhs:
  %81 = load %struct.UiNode*, %struct.UiNode** %part.addr, align 8
  %82 = call double @nish.UiNode.w(%struct.UiNode* %81)
  %83 = fcmp oeq double %82, 0x4069000000000000
  br label %land.end

land.end:
  %84 = phi i1 [ false, %land.end.1 ], [ %83, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [13 x i8] }* @.str.127 to i8*), i1 %84)
  %85 = load %struct.UiNode*, %struct.UiNode** %fixed.addr, align 8
  %86 = call double @nish.UiNode.w(%struct.UiNode* %85)
  %87 = fcmp oeq double %86, 0x403E000000000000
  call void @expect(i8* bitcast ({ i64, [22 x i8] }* @.str.128 to i8*), i1 %87)
  ret void
}

define internal void @windows(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %a.addr = alloca %struct.UiNode*, align 8
  %b.addr = alloca %struct.UiNode*, align 8
  %page.addr = alloca %struct.UiNode*, align 8
  %part.addr = alloca %struct.UiNode*, align 8
  %holder.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %4 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %3)
  %5 = call %struct.UiNode* @Named.as(%struct.Named* %2, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*), %struct.UiNode* %4)
  %6 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %5, double 0x3FF0000000000000)
  %7 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %6, i32 9)
  store %struct.UiNode* %7, %struct.UiNode** %a.addr, align 8
  %8 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %9 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %10 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %9)
  %11 = call %struct.UiNode* @Named.as(%struct.Named* %8, i8* bitcast ({ i64, [2 x i8] }* @.str.47 to i8*), %struct.UiNode* %10)
  %12 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %11, double 0x3FF0000000000000)
  %13 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %12, i32 9)
  store %struct.UiNode* %13, %struct.UiNode** %b.addr, align 8
  %14 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %15 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %16 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %15)
  %17 = call %struct.UiNode* @Named.as(%struct.Named* %14, i8* bitcast ({ i64, [5 x i8] }* @.str.15 to i8*), %struct.UiNode* %16)
  %18 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %19 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %17, %struct.UiNode* %18)
  %20 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %21 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %19, %struct.UiNode* %20)
  store %struct.UiNode* %21, %struct.UiNode** %page.addr, align 8
  %22 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %22, i32 25, i32 9, double 0x3FF0000000000000)
  %23 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %24 = call i8* @Named.frame(%struct.Named* %23)
  %25 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %26 = call i64 @nish_arena_mark()
  %27 = call i8* @box(%struct.UiNode* %25)
  %28 = call i8* @nish_arena_keep(i64 %26, i8* %27)
  %29 = call i8* @nish_str_concat(i8* %28, i8* bitcast ({ i64, [3 x i8] }* @.str.52 to i8*))
  %30 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %31 = call i64 @nish_arena_mark()
  %32 = call i8* @box(%struct.UiNode* %30)
  %33 = call i8* @nish_arena_keep(i64 %31, i8* %32)
  %34 = call i8* @nish_str_concat(i8* %29, i8* %33)
  call void @same(i8* bitcast ({ i64, [25 x i8] }* @.str.129 to i8*), i8* %34, i8* bitcast ({ i64, [20 x i8] }* @.str.130 to i8*))
  %35 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %35, i32 25, i32 9, double 0x3FF0000000000000)
  %36 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %37 = call i64 @nish_arena_mark()
  %38 = call i8* @Named.marked(%struct.Named* %36)
  %39 = call i8* @nish_arena_keep(i64 %37, i8* %38)
  call void @same(i8* bitcast ({ i64, [30 x i8] }* @.str.131 to i8*), i8* %39, i8* bitcast ({ i64, [1 x i8] }* @.str.132 to i8*))
  %40 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %40, i32 25, i32 9, double 0x4000000000000000)
  %41 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %42 = call i8* @Named.frame(%struct.Named* %41)
  %43 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %44 = call i64 @nish_arena_mark()
  %45 = call i8* @box(%struct.UiNode* %43)
  %46 = call i8* @nish_arena_keep(i64 %44, i8* %45)
  %47 = call i8* @nish_str_concat(i8* %46, i8* bitcast ({ i64, [3 x i8] }* @.str.52 to i8*))
  %48 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %49 = call i64 @nish_arena_mark()
  %50 = call i8* @box(%struct.UiNode* %48)
  %51 = call i8* @nish_arena_keep(i64 %49, i8* %50)
  %52 = call i8* @nish_str_concat(i8* %47, i8* %51)
  call void @same(i8* bitcast ({ i64, [31 x i8] }* @.str.133 to i8*), i8* %52, i8* bitcast ({ i64, [26 x i8] }* @.str.134 to i8*))
  %53 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %53, i32 25, i32 9, double 0x0000000000000000)
  %54 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %55 = call i8* @Named.frame(%struct.Named* %54)
  %56 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %57 = call i64 @nish_arena_mark()
  %58 = call i8* @box(%struct.UiNode* %56)
  %59 = call i8* @nish_arena_keep(i64 %57, i8* %58)
  call void @same(i8* bitcast ({ i64, [18 x i8] }* @.str.135 to i8*), i8* %59, i8* bitcast ({ i64, [9 x i8] }* @.str.136 to i8*))
  %60 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %61 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %60, double 0x4049000000000000)
  %62 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %61, double 0x4049000000000000)
  %63 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %63, i32 80, i32 60, double 0x3FF0000000000000)
  %64 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %65 = call i8* @Named.frame(%struct.Named* %64)
  %66 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %67 = call i64 @nish_arena_mark()
  %68 = call i8* @box(%struct.UiNode* %66)
  %69 = call i8* @nish_arena_keep(i64 %67, i8* %68)
  call void @same(i8* bitcast ({ i64, [37 x i8] }* @.str.137 to i8*), i8* %69, i8* bitcast ({ i64, [10 x i8] }* @.str.138 to i8*))
  %70 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %70, i32 -1, i32 -1, double 0x3FF0000000000000)
  %71 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %72 = call i8* @Named.frame(%struct.Named* %71)
  %73 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %74 = call i64 @nish_arena_mark()
  %75 = call i8* @box(%struct.UiNode* %73)
  %76 = call i8* @nish_arena_keep(i64 %74, i8* %75)
  call void @same(i8* bitcast ({ i64, [41 x i8] }* @.str.139 to i8*), i8* %76, i8* bitcast ({ i64, [8 x i8] }* @.str.140 to i8*))
  %77 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %78 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %79 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %78)
  %80 = call %struct.UiNode* @Named.as(%struct.Named* %77, i8* bitcast ({ i64, [5 x i8] }* @.str.105 to i8*), %struct.UiNode* %79)
  %81 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %80, i32 1)
  %82 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %81, i32 1)
  store %struct.UiNode* %82, %struct.UiNode** %part.addr, align 8
  %83 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %84 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %85 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %84)
  %86 = call %struct.UiNode* @Named.as(%struct.Named* %83, i8* bitcast ({ i64, [7 x i8] }* @.str.75 to i8*), %struct.UiNode* %85)
  %87 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %86, i32 20)
  %88 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %87, i32 20)
  %89 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %88)
  %90 = load %struct.UiNode*, %struct.UiNode** %part.addr, align 8
  %91 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %89, %struct.UiNode* %90)
  store %struct.UiNode* %91, %struct.UiNode** %holder.addr, align 8
  %92 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %93 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %94 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %93)
  %95 = call %struct.UiNode* @Named.as(%struct.Named* %92, i8* bitcast ({ i64, [6 x i8] }* @.str.141 to i8*), %struct.UiNode* %94)
  %96 = load %struct.UiNode*, %struct.UiNode** %holder.addr, align 8
  %97 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %95, %struct.UiNode* %96)
  %98 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %99 = call i8* @Named.frame(%struct.Named* %98)
  %100 = load %struct.UiNode*, %struct.UiNode** %part.addr, align 8
  %101 = call i64 @nish_arena_mark()
  %102 = call i8* @box(%struct.UiNode* %100)
  %103 = call i8* @nish_arena_keep(i64 %101, i8* %102)
  call void @same(i8* bitcast ({ i64, [24 x i8] }* @.str.142 to i8*), i8* %103, i8* bitcast ({ i64, [9 x i8] }* @.str.143 to i8*))
  %104 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %104, i32 -1, i32 -1, double 0x4000000000000000)
  %105 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %106 = call i8* @Named.frame(%struct.Named* %105)
  call void @same(i8* bitcast ({ i64, [36 x i8] }* @.str.144 to i8*), i8* %106, i8* bitcast ({ i64, [41 x i8] }* @.str.145 to i8*))
  %107 = load %struct.UiNode*, %struct.UiNode** %part.addr, align 8
  %108 = call i64 @nish_arena_mark()
  %109 = call i8* @box(%struct.UiNode* %107)
  %110 = call i8* @nish_arena_keep(i64 %108, i8* %109)
  call void @same(i8* bitcast ({ i64, [23 x i8] }* @.str.146 to i8*), i8* %110, i8* bitcast ({ i64, [10 x i8] }* @.str.147 to i8*))
  %111 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %112 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %111, i32 8)
  %113 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %114 = call i8* @Named.frame(%struct.Named* %113)
  call void @same(i8* bitcast ({ i64, [41 x i8] }* @.str.148 to i8*), i8* %114, i8* bitcast ({ i64, [21 x i8] }* @.str.149 to i8*))
  %115 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %115, i32 -1, i32 -1, double 0x3FF0000000000000)
  %116 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %116, i32 50, i32 -1, double 0x3FF0000000000000)
  %117 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %118 = call i8* @Named.frame(%struct.Named* %117)
  call void @same(i8* bitcast ({ i64, [39 x i8] }* @.str.150 to i8*), i8* %118, i8* bitcast ({ i64, [41 x i8] }* @.str.151 to i8*))
  ret void
}

define internal void @pictures(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %photo.addr = alloca %struct.UiNode*, align 8
  %under.addr = alloca %struct.UiNode*, align 8
  %thin.addr = alloca %struct.UiNode*, align 8
  %square.addr = alloca %struct.UiNode*, align 8
  %none.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %4 = call %struct.UiNode* @nish.Ui.image(%struct.Ui* %3, i32 40, i32 20)
  %5 = call %struct.UiNode* @Named.as(%struct.Named* %2, i8* bitcast ({ i64, [6 x i8] }* @.str.152 to i8*), %struct.UiNode* %4)
  store %struct.UiNode* %5, %struct.UiNode** %photo.addr, align 8
  %6 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.154 to i8*))
  %9 = call %struct.UiNode* @Named.as(%struct.Named* %6, i8* bitcast ({ i64, [6 x i8] }* @.str.153 to i8*), %struct.UiNode* %8)
  store %struct.UiNode* %9, %struct.UiNode** %under.addr, align 8
  %10 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %11 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %12 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %11)
  %13 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %12)
  %14 = call %struct.UiNode* @Named.as(%struct.Named* %10, i8* bitcast ({ i64, [5 x i8] }* @.str.15 to i8*), %struct.UiNode* %13)
  %15 = load %struct.UiNode*, %struct.UiNode** %photo.addr, align 8
  %16 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %14, %struct.UiNode* %15)
  %17 = load %struct.UiNode*, %struct.UiNode** %under.addr, align 8
  %18 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %16, %struct.UiNode* %17)
  %19 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %20 = call i8* @Named.frame(%struct.Named* %19)
  %21 = load %struct.UiNode*, %struct.UiNode** %photo.addr, align 8
  %22 = call i64 @nish_arena_mark()
  %23 = call i8* @box(%struct.UiNode* %21)
  %24 = call i8* @nish_arena_keep(i64 %22, i8* %23)
  call void @same(i8* bitcast ({ i64, [26 x i8] }* @.str.155 to i8*), i8* %24, i8* bitcast ({ i64, [10 x i8] }* @.str.156 to i8*))
  %25 = load %struct.UiNode*, %struct.UiNode** %photo.addr, align 8
  %26 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %25, i32 20)
  %27 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %28 = call i8* @Named.frame(%struct.Named* %27)
  %29 = load %struct.UiNode*, %struct.UiNode** %photo.addr, align 8
  %30 = call i64 @nish_arena_mark()
  %31 = call i8* @box(%struct.UiNode* %29)
  %32 = call i8* @nish_arena_keep(i64 %30, i8* %31)
  call void @same(i8* bitcast ({ i64, [31 x i8] }* @.str.157 to i8*), i8* %32, i8* bitcast ({ i64, [10 x i8] }* @.str.158 to i8*))
  %33 = load %struct.UiNode*, %struct.UiNode** %under.addr, align 8
  %34 = call double @nish.UiNode.y(%struct.UiNode* %33)
  %35 = fcmp oeq double %34, 0x4024000000000000
  call void @expect(i8* bitcast ({ i64, [21 x i8] }* @.str.159 to i8*), i1 %35)
  %36 = load %struct.UiNode*, %struct.UiNode** %photo.addr, align 8
  %37 = call %struct.UiNode* @nish.UiNode.widthAuto(%struct.UiNode* %36)
  %38 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %37, i32 40)
  %39 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %40 = call i8* @Named.frame(%struct.Named* %39)
  %41 = load %struct.UiNode*, %struct.UiNode** %photo.addr, align 8
  %42 = call i64 @nish_arena_mark()
  %43 = call i8* @box(%struct.UiNode* %41)
  %44 = call i8* @nish_arena_keep(i64 %42, i8* %43)
  call void @same(i8* bitcast ({ i64, [18 x i8] }* @.str.160 to i8*), i8* %44, i8* bitcast ({ i64, [10 x i8] }* @.str.161 to i8*))
  %45 = load %struct.UiNode*, %struct.UiNode** %photo.addr, align 8
  %46 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %45, i32 20)
  %47 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %46, i32 5)
  %48 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %49 = call i8* @Named.frame(%struct.Named* %48)
  %50 = load %struct.UiNode*, %struct.UiNode** %photo.addr, align 8
  %51 = call i64 @nish_arena_mark()
  %52 = call i8* @box(%struct.UiNode* %50)
  %53 = call i8* @nish_arena_keep(i64 %51, i8* %52)
  call void @same(i8* bitcast ({ i64, [28 x i8] }* @.str.162 to i8*), i8* %53, i8* bitcast ({ i64, [10 x i8] }* @.str.163 to i8*))
  %54 = load %struct.UiNode*, %struct.UiNode** %photo.addr, align 8
  %55 = call %struct.UiNode* @nish.UiNode.heightAuto(%struct.UiNode* %54)
  %56 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %55, i32 20)
  %57 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %58 = call i8* @Named.frame(%struct.Named* %57)
  %59 = load %struct.UiNode*, %struct.UiNode** %photo.addr, align 8
  %60 = call i64 @nish_arena_mark()
  %61 = call i8* @box(%struct.UiNode* %59)
  %62 = call i8* @nish_arena_keep(i64 %60, i8* %61)
  call void @same(i8* bitcast ({ i64, [17 x i8] }* @.str.164 to i8*), i8* %62, i8* bitcast ({ i64, [10 x i8] }* @.str.163 to i8*))
  %63 = load %struct.UiNode*, %struct.UiNode** %photo.addr, align 8
  %64 = call %struct.UiNode* @nish.UiNode.maxHeightNone(%struct.UiNode* %63)
  %65 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %64, i32 0)
  %66 = call %struct.UiNode* @nish.UiNode.selfStretch(%struct.UiNode* %65)
  %67 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %67, i32 100, i32 -1, double 0x3FF0000000000000)
  %68 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %69 = call i8* @Named.frame(%struct.Named* %68)
  %70 = load %struct.UiNode*, %struct.UiNode** %photo.addr, align 8
  %71 = call i64 @nish_arena_mark()
  %72 = call i8* @box(%struct.UiNode* %70)
  %73 = call i8* @nish_arena_keep(i64 %71, i8* %72)
  call void @same(i8* bitcast ({ i64, [13 x i8] }* @.str.165 to i8*), i8* %73, i8* bitcast ({ i64, [11 x i8] }* @.str.166 to i8*))
  %74 = load %struct.UiNode*, %struct.UiNode** %photo.addr, align 8
  %75 = call %struct.UiNode* @nish.UiNode.selfAuto(%struct.UiNode* %74)
  %76 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %75, i32 30)
  %77 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %76, double 0x3FF0000000000000)
  %78 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %79 = call i8* @Named.frame(%struct.Named* %78)
  %80 = load %struct.UiNode*, %struct.UiNode** %photo.addr, align 8
  %81 = call i64 @nish_arena_mark()
  %82 = call i8* @box(%struct.UiNode* %80)
  %83 = call i8* @nish_arena_keep(i64 %81, i8* %82)
  call void @same(i8* bitcast ({ i64, [28 x i8] }* @.str.167 to i8*), i8* %83, i8* bitcast ({ i64, [10 x i8] }* @.str.168 to i8*))
  %84 = load %struct.UiNode*, %struct.UiNode** %photo.addr, align 8
  %85 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %84, double 0x0000000000000000)
  %86 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %85, i32 40)
  %87 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %88 = call i8* @Named.frame(%struct.Named* %87)
  %89 = load %struct.UiNode*, %struct.UiNode** %photo.addr, align 8
  %90 = call i64 @nish_arena_mark()
  %91 = call i8* @box(%struct.UiNode* %89)
  %92 = call i8* @nish_arena_keep(i64 %90, i8* %91)
  call void @same(i8* bitcast ({ i64, [18 x i8] }* @.str.169 to i8*), i8* %92, i8* bitcast ({ i64, [10 x i8] }* @.str.170 to i8*))
  %93 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %94 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %95 = call %struct.UiNode* @nish.Ui.image(%struct.Ui* %94, i32 40, i32 20)
  %96 = call %struct.UiNode* @Named.as(%struct.Named* %93, i8* bitcast ({ i64, [5 x i8] }* @.str.171 to i8*), %struct.UiNode* %95)
  %97 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %96, i32 10)
  store %struct.UiNode* %97, %struct.UiNode** %thin.addr, align 8
  %98 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %99 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %100 = call %struct.UiNode* @nish.Ui.image(%struct.Ui* %99, i32 40, i32 20)
  %101 = call %struct.UiNode* @Named.as(%struct.Named* %98, i8* bitcast ({ i64, [7 x i8] }* @.str.172 to i8*), %struct.UiNode* %100)
  %102 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %101, i32 10)
  %103 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %102, double 0x3FF0000000000000)
  store %struct.UiNode* %103, %struct.UiNode** %square.addr, align 8
  %104 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %105 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %106 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %105)
  %107 = call %struct.UiNode* @Named.as(%struct.Named* %104, i8* bitcast ({ i64, [5 x i8] }* @.str.77 to i8*), %struct.UiNode* %106)
  %108 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %107, i32 1)
  %109 = load %struct.UiNode*, %struct.UiNode** %thin.addr, align 8
  %110 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %108, %struct.UiNode* %109)
  %111 = load %struct.UiNode*, %struct.UiNode** %square.addr, align 8
  %112 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %110, %struct.UiNode* %111)
  %113 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %114 = call i8* @Named.frame(%struct.Named* %113)
  %115 = load %struct.UiNode*, %struct.UiNode** %thin.addr, align 8
  %116 = call i64 @nish_arena_mark()
  %117 = call i8* @box(%struct.UiNode* %115)
  %118 = call i8* @nish_arena_keep(i64 %116, i8* %117)
  %119 = call i8* @nish_str_concat(i8* %118, i8* bitcast ({ i64, [3 x i8] }* @.str.52 to i8*))
  %120 = load %struct.UiNode*, %struct.UiNode** %square.addr, align 8
  %121 = call i64 @nish_arena_mark()
  %122 = call i8* @box(%struct.UiNode* %120)
  %123 = call i8* @nish_arena_keep(i64 %121, i8* %122)
  %124 = call i8* @nish_str_concat(i8* %119, i8* %123)
  call void @same(i8* bitcast ({ i64, [42 x i8] }* @.str.173 to i8*), i8* %124, i8* bitcast ({ i64, [22 x i8] }* @.str.174 to i8*))
  %125 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %126 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %127 = call %struct.UiNode* @nish.Ui.image(%struct.Ui* %126, i32 -4, i32 -4)
  %128 = call %struct.UiNode* @Named.as(%struct.Named* %125, i8* bitcast ({ i64, [5 x i8] }* @.str.175 to i8*), %struct.UiNode* %127)
  store %struct.UiNode* %128, %struct.UiNode** %none.addr, align 8
  %129 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %130 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %131 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %130)
  %132 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %131)
  %133 = call %struct.UiNode* @Named.as(%struct.Named* %129, i8* bitcast ({ i64, [6 x i8] }* @.str.176 to i8*), %struct.UiNode* %132)
  %134 = load %struct.UiNode*, %struct.UiNode** %none.addr, align 8
  %135 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %133, %struct.UiNode* %134)
  %136 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %137 = call i8* @Named.frame(%struct.Named* %136)
  %138 = load %struct.UiNode*, %struct.UiNode** %none.addr, align 8
  %139 = call i64 @nish_arena_mark()
  %140 = call i8* @box(%struct.UiNode* %138)
  %141 = call i8* @nish_arena_keep(i64 %139, i8* %140)
  call void @same(i8* bitcast ({ i64, [24 x i8] }* @.str.177 to i8*), i8* %141, i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*))
  ret void
}

define hidden void @measureOwn(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture %n, double noundef %room, %struct.Measured* noundef nonnull align 8 dereferenceable(24) nocapture %out) #0 {
entry:
  %tree.addr = alloca %struct.Named*, align 8
  %quiet.addr = alloca %struct.UiNode*, align 8
  %c.addr = alloca %struct.UiNode*, align 8
  %forof.idx = alloca i64, align 8
  %0 = fcmp uno double 0x403E000000000000, %room
  br i1 %0, label %min.end, label %min.num

min.num:
  %1 = fcmp olt double 0x403E000000000000, %room
  %2 = select i1 %1, double 0x403E000000000000, double %room
  %3 = fcmp oeq double 0x403E000000000000, %room
  br i1 %3, label %min.same, label %min.end

min.same:
  %4 = bitcast double 0x403E000000000000 to i64
  %5 = icmp slt i64 %4, 0
  %6 = select i1 %5, double 0x403E000000000000, double %room
  br label %min.end

min.end:
  %7 = phi double [ 0x7FF8000000000000, %entry ], [ %2, %min.num ], [ %6, %min.same ]
  %8 = getelementptr inbounds %struct.Measured, %struct.Measured* %out, i32 0, i32 0
  store double %7, double* %8, align 8, !tbaa !22
  %9 = fmul double 0x403E000000000000, 0x403E000000000000
  %10 = getelementptr inbounds %struct.Measured, %struct.Measured* %out, i32 0, i32 0
  %11 = load double, double* %10, align 8, !tbaa !22
  %12 = fdiv double %9, %11
  %13 = getelementptr inbounds %struct.Measured, %struct.Measured* %out, i32 0, i32 1
  store double %12, double* %13, align 8, !tbaa !23
  %14 = getelementptr inbounds %struct.Measured, %struct.Measured* %out, i32 0, i32 1
  %15 = load double, double* %14, align 8, !tbaa !23
  %16 = getelementptr inbounds %struct.Measured, %struct.Measured* %out, i32 0, i32 2
  store double %15, double* %16, align 8, !tbaa !24
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TREE, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %19 = bitcast i8* %18 to %struct.Named**
  %20 = getelementptr inbounds %struct.Named*, %struct.Named** %19, i64 0
  %21 = load %struct.Named*, %struct.Named** %20, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Named* %21, %struct.Named** %tree.addr, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_QUIET, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %24 = bitcast i8* %23 to %struct.UiNode**
  %25 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %24, i64 0
  %26 = load %struct.UiNode*, %struct.UiNode** %25, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.UiNode* %26, %struct.UiNode** %quiet.addr, align 8
  %27 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %28 = icmp ne %struct.Named* %27, null
  br i1 %28, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %29 = load %struct.UiNode*, %struct.UiNode** %quiet.addr, align 8
  %30 = icmp ne %struct.UiNode* %29, null
  br label %land.end.1

land.end.1:
  %31 = phi i1 [ false, %min.end ], [ %30, %land.rhs.1 ]
  br i1 %31, label %land.rhs, label %land.end

land.rhs:
  %32 = call double @nish.UiNode.w(%struct.UiNode* %n)
  %33 = fcmp oeq double %32, 0x0000000000000000
  br label %land.end

land.end:
  %34 = phi i1 [ false, %land.end.1 ], [ %33, %land.rhs ]
  br i1 %34, label %if.then, label %if.end

if.then:
  %35 = load %struct.UiNode*, %struct.UiNode** %quiet.addr, align 8
  %36 = call %struct.UiNode* @nish.UiNode.background(%struct.UiNode* %35, i32 4)
  %37 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %38 = getelementptr inbounds %struct.Named, %struct.Named* %37, i32 0, i32 0
  %39 = load %struct.Ui*, %struct.Ui** %38, align 8, !tbaa !26
  %40 = getelementptr inbounds %struct.Ui, %struct.Ui* %39, i32 0, i32 1
  %41 = load %struct.Dirty*, %struct.Dirty** %40, align 8, !tbaa !20
  call void @nish.Dirty.frame(%struct.Dirty* %41)
  %42 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %43 = getelementptr inbounds %struct.Named, %struct.Named* %42, i32 0, i32 0
  %44 = load %struct.Ui*, %struct.Ui** %43, align 8, !tbaa !26
  %45 = getelementptr inbounds %struct.Ui, %struct.Ui* %44, i32 0, i32 1
  %46 = load %struct.Dirty*, %struct.Dirty** %45, align 8, !tbaa !20
  %47 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %46, i32 0, i32 0
  %48 = load %struct.nish_array*, %struct.nish_array** %47, align 8, !tbaa !28
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %49 = load i64, i64* %forof.idx, align 8
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 0
  %51 = load i64, i64* %50, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %52 = icmp ult i64 %49, %51
  br i1 %52, label %forof.body, label %forof.end

forof.body:
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 2
  %54 = load i8*, i8** %53, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %55 = bitcast i8* %54 to %struct.UiNode**
  %56 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %55, i64 %49
  %57 = load %struct.UiNode*, %struct.UiNode** %56, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.UiNode* %57, %struct.UiNode** %c.addr, align 8
  %58 = load %struct.UiNode*, %struct.UiNode** %c.addr, align 8
  %59 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %58, i32 7)
  %60 = call %struct.UiNode* @nish.UiNode.background(%struct.UiNode* %59, i32 9)
  br label %forof.inc

forof.inc:
  %61 = load i64, i64* %forof.idx, align 8
  %62 = add i64 %61, 1
  store i64 %62, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  br label %if.end

if.end:
  ret void
}

define hidden void @count(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture %d) #1 {
entry:
  %n.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_ASKED, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to i32*
  %3 = getelementptr inbounds i32, i32* %2, i64 0
  %4 = load i32, i32* %3, align 4, !alias.scope !4, !noalias !3, !tbaa !30
  store i32 %4, i32* %n.addr, align 4
  %5 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %d, i32 0, i32 13
  %6 = load i1, i1* %5, align 1, !tbaa !31
  br i1 %6, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %7 = load i32, i32* %n.addr, align 4
  %8 = icmp sge i32 %7, 0
  br label %land.end.1

land.end.1:
  %9 = phi i1 [ false, %entry ], [ %8, %land.rhs.1 ]
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %n.addr, align 4
  %11 = icmp slt i32 %10, 1000
  br label %land.end

land.end:
  %12 = phi i1 [ false, %land.end.1 ], [ %11, %land.rhs ]
  br i1 %12, label %if.then, label %if.end

if.then:
  %13 = load i32, i32* %n.addr, align 4
  %14 = add nsw i32 %13, 1
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_ASKED, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = bitcast i8* %16 to i32*
  %18 = getelementptr inbounds i32, i32* %17, i64 0
  store i32 %14, i32* %18, align 4, !alias.scope !4, !noalias !3, !tbaa !30
  br label %if.end

if.end:
  ret void
}

define internal void @measured(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %own.addr = alloca %struct.UiNode*, align 8
  %quiet.addr = alloca %struct.UiNode*, align 8
  %page.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = call i8* @nish_alloc_struct(i64 16)
  %2 = bitcast i8* %1 to %struct.Named*
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %2, %struct.Ui* %3)
  store %struct.Named* %2, %struct.Named** %tree.addr, align 8
  %4 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %5 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %6 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %5)
  %7 = call %struct.UiNode* @Named.as(%struct.Named* %4, i8* bitcast ({ i64, [4 x i8] }* @.str.178 to i8*), %struct.UiNode* %6)
  store %struct.UiNode* %7, %struct.UiNode** %own.addr, align 8
  %8 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %9 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %10 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %9)
  %11 = call %struct.UiNode* @Named.as(%struct.Named* %8, i8* bitcast ({ i64, [6 x i8] }* @.str.179 to i8*), %struct.UiNode* %10)
  %12 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %11, i32 5)
  %13 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %12, i32 5)
  store %struct.UiNode* %13, %struct.UiNode** %quiet.addr, align 8
  %14 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %15 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %16 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %15)
  %17 = call %struct.UiNode* @Named.as(%struct.Named* %14, i8* bitcast ({ i64, [5 x i8] }* @.str.15 to i8*), %struct.UiNode* %16)
  %18 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %17)
  %19 = load %struct.UiNode*, %struct.UiNode** %own.addr, align 8
  %20 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %18, %struct.UiNode* %19)
  %21 = load %struct.UiNode*, %struct.UiNode** %quiet.addr, align 8
  %22 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %20, %struct.UiNode* %21)
  store %struct.UiNode* %22, %struct.UiNode** %page.addr, align 8
  %23 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %24 = call i8* @Named.frame(%struct.Named* %23)
  %25 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %26 = getelementptr inbounds %struct.Ui, %struct.Ui* %25, i32 0, i32 2
  %27 = load %struct.Layout*, %struct.Layout** %26, align 8, !tbaa !32
  %28 = getelementptr inbounds %struct.Layout, %struct.Layout* %27, i32 0, i32 0
  store i32 1, i32* %28, align 4, !tbaa !34
  %29 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TREE, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %32 = bitcast i8* %31 to %struct.Named**
  %33 = getelementptr inbounds %struct.Named*, %struct.Named** %32, i64 0
  store %struct.Named* %29, %struct.Named** %33, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %34 = load %struct.UiNode*, %struct.UiNode** %quiet.addr, align 8
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_QUIET, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %37 = bitcast i8* %36 to %struct.UiNode**
  %38 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %37, i64 0
  store %struct.UiNode* %34, %struct.UiNode** %38, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %39 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %40 = getelementptr inbounds %struct.Ui, %struct.Ui* %39, i32 0, i32 1
  %41 = load %struct.Dirty*, %struct.Dirty** %40, align 8, !tbaa !20
  %42 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %41, i32 0, i32 12
  store i32 1, i32* %42, align 4, !tbaa !35
  %43 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %44 = getelementptr inbounds %struct.Ui, %struct.Ui* %43, i32 0, i32 1
  %45 = load %struct.Dirty*, %struct.Dirty** %44, align 8, !tbaa !20
  %46 = load %struct.UiNode*, %struct.UiNode** %own.addr, align 8
  %47 = call i1 @nish.Dirty.content(%struct.Dirty* %45, %struct.UiNode* %46)
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_ASKED, i64 0, i32 2
  %49 = load i8*, i8** %48, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %50 = bitcast i8* %49 to i32*
  %51 = getelementptr inbounds i32, i32* %50, i64 0
  store i32 0, i32* %51, align 4, !alias.scope !4, !noalias !3, !tbaa !30
  %52 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %53 = call i8* @Named.frame(%struct.Named* %52)
  call void @same(i8* bitcast ({ i64, [40 x i8] }* @.str.180 to i8*), i8* %53, i8* bitcast ({ i64, [29 x i8] }* @.str.181 to i8*))
  %54 = load %struct.UiNode*, %struct.UiNode** %own.addr, align 8
  %55 = call i64 @nish_arena_mark()
  %56 = call i8* @box(%struct.UiNode* %54)
  %57 = call i8* @nish_arena_keep(i64 %55, i8* %56)
  call void @same(i8* bitcast ({ i64, [22 x i8] }* @.str.182 to i8*), i8* %57, i8* bitcast ({ i64, [10 x i8] }* @.str.168 to i8*))
  %58 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %59 = call i64 @nish_arena_mark()
  %60 = call i8* @Named.marked(%struct.Named* %58)
  %61 = call i8* @nish_arena_keep(i64 %59, i8* %60)
  call void @same(i8* bitcast ({ i64, [40 x i8] }* @.str.183 to i8*), i8* %61, i8* bitcast ({ i64, [24 x i8] }* @.str.184 to i8*))
  %62 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %63 = getelementptr inbounds %struct.Ui, %struct.Ui* %62, i32 0, i32 1
  %64 = load %struct.Dirty*, %struct.Dirty** %63, align 8, !tbaa !20
  %65 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %64, i32 0, i32 13
  %66 = load i1, i1* %65, align 1, !tbaa !31
  br i1 %66, label %land.rhs, label %land.end

land.rhs:
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_ASKED, i64 0, i32 2
  %68 = load i8*, i8** %67, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %69 = bitcast i8* %68 to i32*
  %70 = getelementptr inbounds i32, i32* %69, i64 0
  %71 = load i32, i32* %70, align 4, !alias.scope !4, !noalias !3, !tbaa !30
  %72 = icmp eq i32 %71, 1
  br label %land.end

land.end:
  %73 = phi i1 [ false, %entry ], [ %72, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [25 x i8] }* @.str.185 to i8*), i1 %73)
  %74 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %75 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %74, i32 0, i32 14
  %76 = load i32, i32* %75, align 4, !tbaa !37
  %77 = icmp eq i32 %76, 7
  br i1 %77, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %78 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %79 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %78, i32 0, i32 21
  %80 = load i32, i32* %79, align 4, !tbaa !38
  %81 = icmp eq i32 %80, 9
  br label %land.end.1

land.end.1:
  %82 = phi i1 [ false, %land.end ], [ %81, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [23 x i8] }* @.str.186 to i8*), i1 %82)
  %83 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %84 = call i8* @Named.frame(%struct.Named* %83)
  call void @same(i8* bitcast ({ i64, [23 x i8] }* @.str.187 to i8*), i8* %84, i8* bitcast ({ i64, [25 x i8] }* @.str.188 to i8*))
  %85 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %86 = getelementptr inbounds %struct.Ui, %struct.Ui* %85, i32 0, i32 1
  %87 = load %struct.Dirty*, %struct.Dirty** %86, align 8, !tbaa !20
  %88 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %87, i32 0, i32 13
  %89 = load i1, i1* %88, align 1, !tbaa !31
  %90 = xor i1 %89, true
  br i1 %90, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_ASKED, i64 0, i32 2
  %92 = load i8*, i8** %91, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %93 = bitcast i8* %92 to i32*
  %94 = getelementptr inbounds i32, i32* %93, i64 0
  %95 = load i32, i32* %94, align 4, !alias.scope !4, !noalias !3, !tbaa !30
  %96 = icmp eq i32 %95, 1
  br label %land.end.2

land.end.2:
  %97 = phi i1 [ false, %land.end.1 ], [ %96, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [18 x i8] }* @.str.189 to i8*), i1 %97)
  %98 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %99 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %98, i32 20)
  %100 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %101 = call i8* @Named.frame(%struct.Named* %100)
  %102 = load %struct.UiNode*, %struct.UiNode** %own.addr, align 8
  %103 = call i64 @nish_arena_mark()
  %104 = call i8* @box(%struct.UiNode* %102)
  %105 = call i8* @nish_arena_keep(i64 %103, i8* %104)
  call void @same(i8* bitcast ({ i64, [30 x i8] }* @.str.190 to i8*), i8* %105, i8* bitcast ({ i64, [10 x i8] }* @.str.191 to i8*))
  %106 = load %struct.UiNode*, %struct.UiNode** %own.addr, align 8
  %107 = call %struct.UiNode* @nish.UiNode.color(%struct.UiNode* %106, i32 3)
  %108 = load %struct.UiNode*, %struct.UiNode** %own.addr, align 8
  %109 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %108, i32 0, i32 10
  %110 = load i32, i32* %109, align 4, !tbaa !39
  %111 = icmp eq i32 %110, 1
  br i1 %111, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %112 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %113 = getelementptr inbounds %struct.Ui, %struct.Ui* %112, i32 0, i32 1
  %114 = load %struct.Dirty*, %struct.Dirty** %113, align 8, !tbaa !20
  %115 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %114, i32 0, i32 13
  %116 = load i1, i1* %115, align 1, !tbaa !31
  br label %land.end.3

land.end.3:
  %117 = phi i1 [ false, %land.end.2 ], [ %116, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [20 x i8] }* @.str.192 to i8*), i1 %117)
  ret void
}

define hidden void @answers(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture %_n, double noundef %_room, %struct.Measured* noundef nonnull align 8 dereferenceable(24) nocapture %out) #1 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_ANSWER, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to double*
  %3 = getelementptr inbounds double, double* %2, i64 0
  %4 = load double, double* %3, align 8, !alias.scope !4, !noalias !3, !tbaa !41
  %5 = getelementptr inbounds %struct.Measured, %struct.Measured* %out, i32 0, i32 0
  store double %4, double* %5, align 8, !tbaa !22
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_ANSWER, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = bitcast i8* %7 to double*
  %9 = getelementptr inbounds double, double* %8, i64 0
  %10 = load double, double* %9, align 8, !alias.scope !4, !noalias !3, !tbaa !41
  %11 = getelementptr inbounds %struct.Measured, %struct.Measured* %out, i32 0, i32 1
  store double %10, double* %11, align 8, !tbaa !23
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_ANSWER, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = bitcast i8* %13 to double*
  %15 = getelementptr inbounds double, double* %14, i64 0
  %16 = load double, double* %15, align 8, !alias.scope !4, !noalias !3, !tbaa !41
  %17 = getelementptr inbounds %struct.Measured, %struct.Measured* %out, i32 0, i32 2
  store double %16, double* %17, align 8, !tbaa !24
  ret void
}

define internal noundef zeroext i1 @finite(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture %n) #2 {
entry:
  %sum.addr = alloca double, align 8
  %0 = call double @nish.UiNode.x(%struct.UiNode* %n)
  %1 = call double @nish.UiNode.y(%struct.UiNode* %n)
  %2 = fadd double %0, %1
  %3 = call double @nish.UiNode.w(%struct.UiNode* %n)
  %4 = fadd double %2, %3
  %5 = call double @nish.UiNode.h(%struct.UiNode* %n)
  %6 = fadd double %4, %5
  store double %6, double* %sum.addr, align 8
  %7 = load double, double* %sum.addr, align 8
  %8 = load double, double* %sum.addr, align 8
  %9 = fsub double %7, %8
  %10 = fcmp oeq double %9, 0x0000000000000000
  br i1 %10, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %11 = call double @nish.UiNode.w(%struct.UiNode* %n)
  %12 = fcmp oge double %11, 0x0000000000000000
  br label %land.end.1

land.end.1:
  %13 = phi i1 [ false, %entry ], [ %12, %land.rhs.1 ]
  br i1 %13, label %land.rhs, label %land.end

land.rhs:
  %14 = call double @nish.UiNode.h(%struct.UiNode* %n)
  %15 = fcmp oge double %14, 0x0000000000000000
  br label %land.end

land.end:
  %16 = phi i1 [ false, %land.end.1 ], [ %15, %land.rhs ]
  ret i1 %16
}

define internal noundef zeroext i1 @nested(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, i1 noundef zeroext %isRow, i1 noundef zeroext %onBaseline) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %last.addr = alloca %struct.UiNode*, align 8
  %ok.addr = alloca i1, align 1
  %all.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x %struct.UiNode*], align 8
  %i.addr = alloca i32, align 4
  %n.addr = alloca %struct.UiNode*, align 8
  %x.addr = alloca %struct.UiNode*, align 8
  %n.addr.1 = alloca %struct.UiNode*, align 8
  %forof.idx = alloca i64, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %1, i32 400, i32 300, double 0x3FF0000000000000)
  %2 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %3 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %2)
  %4 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %3, i32 100)
  %5 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %4, i32 100)
  store %struct.UiNode* %5, %struct.UiNode** %last.addr, align 8
  store i1 true, i1* %ok.addr, align 1
  %6 = load %struct.UiNode*, %struct.UiNode** %last.addr, align 8
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %9 = bitcast [1 x %struct.UiNode*]* %arr.data to i8*
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %9, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %11 = bitcast i8* %9 to %struct.UiNode**
  %12 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %11, i64 0
  store %struct.UiNode* %6, %struct.UiNode** %12, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %all.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %13 = load i32, i32* %i.addr, align 4
  %14 = icmp slt i32 %13, 60
  br i1 %14, label %for.body, label %for.end

for.body:
  br i1 %isRow, label %cond.true, label %cond.false

cond.true:
  %15 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %16 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %15)
  br label %cond.end

cond.false:
  %17 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %18 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %17)
  br label %cond.end

cond.end:
  %19 = phi %struct.UiNode* [ %16, %cond.true ], [ %18, %cond.false ]
  store %struct.UiNode* %19, %struct.UiNode** %n.addr, align 8
  %20 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %21 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %20, double 0x41CDCD6500000000)
  %22 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %21, double 0x41CDCD6500000000)
  %23 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %22)
  br i1 %onBaseline, label %if.then, label %if.end

if.then:
  %24 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %25 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %24)
  br label %if.end

if.end:
  %26 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %27 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %26, i8* bitcast ({ i64, [2 x i8] }* @.str.193 to i8*))
  %28 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %27, double 0x41CDCD6500000000)
  %29 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %28, double 0x41CDCD6500000000)
  %30 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %29, double 0x41CDCD6500000000)
  store %struct.UiNode* %30, %struct.UiNode** %x.addr, align 8
  %31 = load %struct.UiNode*, %struct.UiNode** %last.addr, align 8
  %32 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %33 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %31, %struct.UiNode* %32)
  %34 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %35 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %34)
  %36 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %35, double 0x0000000000000000)
  %37 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %36, double 0x0000000000000000)
  %38 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %37, double 0x3FF0000000000000)
  %39 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %40 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %39, i8* bitcast ({ i64, [2 x i8] }* @.str.194 to i8*))
  %41 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %38, %struct.UiNode* %40)
  %42 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %33, %struct.UiNode* %41)
  %43 = load %struct.UiNode*, %struct.UiNode** %x.addr, align 8
  %44 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %42, %struct.UiNode* %43)
  %45 = load %struct.nish_array*, %struct.nish_array** %all.addr, align 8
  %46 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 0
  %48 = load i64, i64* %47, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 1
  %50 = load i64, i64* %49, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %51 = icmp eq i64 %48, %50
  br i1 %51, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %45, i64 8)
  br label %push.store

push.store:
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 2
  %53 = load i8*, i8** %52, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %54 = bitcast i8* %53 to %struct.UiNode**
  %55 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %54, i64 %48
  store %struct.UiNode* %46, %struct.UiNode** %55, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %56 = add i64 %48, 1
  store i64 %56, i64* %47, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %57 = trunc i64 %56 to i32
  %58 = load %struct.nish_array*, %struct.nish_array** %all.addr, align 8
  %59 = load %struct.UiNode*, %struct.UiNode** %x.addr, align 8
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 0
  %61 = load i64, i64* %60, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 1
  %63 = load i64, i64* %62, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %64 = icmp eq i64 %61, %63
  br i1 %64, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %58, i64 8)
  br label %push.store.1

push.store.1:
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 2
  %66 = load i8*, i8** %65, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %67 = bitcast i8* %66 to %struct.UiNode**
  %68 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %67, i64 %61
  store %struct.UiNode* %59, %struct.UiNode** %68, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %69 = add i64 %61, 1
  store i64 %69, i64* %60, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %70 = trunc i64 %69 to i32
  %71 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  store %struct.UiNode* %71, %struct.UiNode** %last.addr, align 8
  br label %for.inc

for.inc:
  %72 = load i32, i32* %i.addr, align 4
  %73 = add nsw i32 %72, 1
  store i32 %73, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %74 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %75 = getelementptr inbounds %struct.Ui, %struct.Ui* %74, i32 0, i32 1
  %76 = load %struct.Dirty*, %struct.Dirty** %75, align 8, !tbaa !20
  call void @nish.Dirty.frame(%struct.Dirty* %76)
  %77 = load %struct.nish_array*, %struct.nish_array** %all.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %78 = load i64, i64* %forof.idx, align 8
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %77, i64 0, i32 0
  %80 = load i64, i64* %79, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %81 = icmp ult i64 %78, %80
  br i1 %81, label %forof.body, label %forof.end

forof.body:
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %77, i64 0, i32 2
  %83 = load i8*, i8** %82, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %84 = bitcast i8* %83 to %struct.UiNode**
  %85 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %84, i64 %78
  %86 = load %struct.UiNode*, %struct.UiNode** %85, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.UiNode* %86, %struct.UiNode** %n.addr.1, align 8
  %87 = load i1, i1* %ok.addr, align 1
  br i1 %87, label %land.rhs, label %land.end

land.rhs:
  %88 = load %struct.UiNode*, %struct.UiNode** %n.addr.1, align 8
  %89 = call i1 @finite(%struct.UiNode* %88)
  br label %land.end

land.end:
  %90 = phi i1 [ false, %forof.body ], [ %89, %land.rhs ]
  store i1 %90, i1* %ok.addr, align 1
  br label %forof.inc

forof.inc:
  %91 = load i64, i64* %forof.idx, align 8
  %92 = add i64 %91, 1
  store i64 %92, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %93 = load i1, i1* %ok.addr, align 1
  ret i1 %93
}

define hidden void @answersThin(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture %n, double noundef %_room, %struct.Measured* noundef nonnull align 8 dereferenceable(24) nocapture %out) #1 {
entry:
  %0 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %n, i32 0, i32 30
  %1 = load i1, i1* %0, align 1, !tbaa !42
  br i1 %1, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %2 = phi double [ 0x00000000000007E8, %cond.true ], [ 0x4024000000000000, %cond.false ]
  %3 = getelementptr inbounds %struct.Measured, %struct.Measured* %out, i32 0, i32 0
  store double %2, double* %3, align 8, !tbaa !22
  %4 = getelementptr inbounds %struct.Measured, %struct.Measured* %out, i32 0, i32 1
  store double 0x4059000000000000, double* %4, align 8, !tbaa !23
  %5 = getelementptr inbounds %struct.Measured, %struct.Measured* %out, i32 0, i32 2
  store double 0x401C000000000000, double* %5, align 8, !tbaa !24
  ret void
}

define internal noundef nonnull align 8 i8* @answered(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, double noundef %v) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %a.addr = alloca %struct.UiNode*, align 8
  %top.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %2 = getelementptr inbounds %struct.Ui, %struct.Ui* %1, i32 0, i32 2
  %3 = load %struct.Layout*, %struct.Layout** %2, align 8, !tbaa !32
  %4 = getelementptr inbounds %struct.Layout, %struct.Layout* %3, i32 0, i32 0
  store i32 2, i32* %4, align 4, !tbaa !34
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_ANSWER, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = bitcast i8* %6 to double*
  %8 = getelementptr inbounds double, double* %7, i64 0
  store double %v, double* %8, align 8, !alias.scope !4, !noalias !3, !tbaa !41
  %9 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %10 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*))
  store %struct.UiNode* %10, %struct.UiNode** %a.addr, align 8
  %11 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %12 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %11)
  %13 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %12)
  %14 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %13)
  %15 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %16 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %15)
  %17 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %16)
  %18 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %19 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %17, %struct.UiNode* %18)
  %20 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %14, %struct.UiNode* %19)
  store %struct.UiNode* %20, %struct.UiNode** %top.addr, align 8
  %21 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %22 = getelementptr inbounds %struct.Ui, %struct.Ui* %21, i32 0, i32 1
  %23 = load %struct.Dirty*, %struct.Dirty** %22, align 8, !tbaa !20
  call void @nish.Dirty.frame(%struct.Dirty* %23)
  %24 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %25 = call i1 @finite(%struct.UiNode* %24)
  br i1 %25, label %land.rhs, label %land.end

land.rhs:
  %26 = load %struct.UiNode*, %struct.UiNode** %top.addr, align 8
  %27 = call i1 @finite(%struct.UiNode* %26)
  br label %land.end

land.end:
  %28 = phi i1 [ false, %entry ], [ %27, %land.rhs ]
  br i1 %28, label %cond.true, label %cond.false

cond.true:
  %29 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %30 = call double @nish.UiNode.w(%struct.UiNode* %29)
  %31 = call i8* @nish_str_from_f64(double %30)
  %32 = call i8* @nish_str_concat(i8* %31, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %33 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %34 = call double @nish.UiNode.h(%struct.UiNode* %33)
  %35 = call i8* @nish_str_from_f64(double %34)
  %36 = call i8* @nish_str_concat(i8* %32, i8* %35)
  %37 = call i8* @nish_str_concat(i8* %36, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %38 = load %struct.UiNode*, %struct.UiNode** %top.addr, align 8
  %39 = call double @nish.UiNode.h(%struct.UiNode* %38)
  %40 = call i8* @nish_str_from_f64(double %39)
  %41 = call i8* @nish_str_concat(i8* %37, i8* %40)
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %42 = phi i8* [ %41, %cond.true ], [ bitcast ({ i64, [11 x i8] }* @.str.195 to i8*), %cond.false ]
  ret i8* %42
}

define internal void @limits(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %most.addr = alloca i8*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %thin.addr = alloca %struct.UiNode*, align 8
  %wide.addr = alloca %struct.UiNode*, align 8
  %beside.addr = alloca %struct.UiNode*, align 8
  %page.addr = alloca %struct.UiNode*, align 8
  %other.addr = alloca %struct.Ui*, align 8
  %high.addr = alloca %struct.UiNode*, align 8
  %low.addr = alloca %struct.UiNode*, align 8
  %0 = call i1 @nested(%struct.Rt* %rt, i1 true, i1 false)
  call void @expect(i8* bitcast ({ i64, [32 x i8] }* @.str.196 to i8*), i1 %0)
  %1 = call i1 @nested(%struct.Rt* %rt, i1 true, i1 true)
  call void @expect(i8* bitcast ({ i64, [18 x i8] }* @.str.197 to i8*), i1 %1)
  %2 = call i1 @nested(%struct.Rt* %rt, i1 false, i1 false)
  call void @expect(i8* bitcast ({ i64, [16 x i8] }* @.str.198 to i8*), i1 %2)
  %3 = call i1 @nested(%struct.Rt* %rt, i1 false, i1 true)
  call void @expect(i8* bitcast ({ i64, [20 x i8] }* @.str.199 to i8*), i1 %3)
  %4 = fdiv double 0x0000000000000000, 0x0000000000000000
  %5 = call i8* @answered(%struct.Rt* %rt, double %4)
  call void @same(i8* bitcast ({ i64, [15 x i8] }* @.str.200 to i8*), i8* %5, i8* bitcast ({ i64, [6 x i8] }* @.str.201 to i8*))
  %6 = fneg double 0x4014000000000000
  %7 = call i8* @answered(%struct.Rt* %rt, double %6)
  call void @same(i8* bitcast ({ i64, [25 x i8] }* @.str.202 to i8*), i8* %7, i8* bitcast ({ i64, [6 x i8] }* @.str.201 to i8*))
  store i8* bitcast ({ i64, [42 x i8] }* @.str.203 to i8*), i8** %most.addr, align 8
  %8 = fdiv double 0x3FF0000000000000, 0x0000000000000000
  %9 = call i8* @answered(%struct.Rt* %rt, double %8)
  %10 = load i8*, i8** %most.addr, align 8
  call void @same(i8* bitcast ({ i64, [33 x i8] }* @.str.204 to i8*), i8* %9, i8* %10)
  %11 = call i8* @answered(%struct.Rt* %rt, double 0x7FE1CCF385EBC8A0)
  %12 = load i8*, i8** %most.addr, align 8
  call void @same(i8* bitcast ({ i64, [35 x i8] }* @.str.205 to i8*), i8* %11, i8* %12)
  %13 = call i8* @nish_alloc_struct(i64 288)
  %14 = bitcast i8* %13 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %14)
  %15 = call %struct.Ui* @nish.makeUi(%struct.Rt* %14)
  store %struct.Ui* %15, %struct.Ui** %ui.addr, align 8
  %16 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %17 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %16, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*))
  %18 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %17, double 0x00000000000007E8)
  %19 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %18, i32 0)
  %20 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %19, i32 100)
  store %struct.UiNode* %20, %struct.UiNode** %thin.addr, align 8
  %21 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %22 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %21)
  %23 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %22, i32 500)
  %24 = load %struct.UiNode*, %struct.UiNode** %thin.addr, align 8
  %25 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %23, %struct.UiNode* %24)
  %26 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %27 = call %struct.UiNode* @nish.Ui.image(%struct.Ui* %26, i32 100, i32 100)
  %28 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %27, i32 1000000000)
  %29 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %28, double 0x3E112E0BE826D695)
  store %struct.UiNode* %29, %struct.UiNode** %wide.addr, align 8
  %30 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %31 = call %struct.UiNode* @nish.Ui.image(%struct.Ui* %30, i32 10, i32 10)
  store %struct.UiNode* %31, %struct.UiNode** %beside.addr, align 8
  %32 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %33 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %32)
  %34 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %33)
  %35 = load %struct.UiNode*, %struct.UiNode** %wide.addr, align 8
  %36 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %34, %struct.UiNode* %35)
  %37 = load %struct.UiNode*, %struct.UiNode** %beside.addr, align 8
  %38 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %36, %struct.UiNode* %37)
  store %struct.UiNode* %38, %struct.UiNode** %page.addr, align 8
  %39 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %40 = getelementptr inbounds %struct.Ui, %struct.Ui* %39, i32 0, i32 1
  %41 = load %struct.Dirty*, %struct.Dirty** %40, align 8, !tbaa !20
  call void @nish.Dirty.frame(%struct.Dirty* %41)
  %42 = load %struct.UiNode*, %struct.UiNode** %thin.addr, align 8
  %43 = call double @nish.UiNode.h(%struct.UiNode* %42)
  %44 = call i8* @nish_str_from_f64(double %43)
  call void @same(i8* bitcast ({ i64, [37 x i8] }* @.str.206 to i8*), i8* %44, i8* bitcast ({ i64, [4 x i8] }* @.str.207 to i8*))
  %45 = load %struct.UiNode*, %struct.UiNode** %wide.addr, align 8
  %46 = call double @nish.UiNode.h(%struct.UiNode* %45)
  %47 = fcmp oeq double %46, 0x426D1A94A2000000
  br i1 %47, label %land.rhs, label %land.end

land.rhs:
  %48 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %49 = call double @nish.UiNode.h(%struct.UiNode* %48)
  %50 = fcmp oeq double %49, 0x426D1A94A2000000
  br label %land.end

land.end:
  %51 = phi i1 [ false, %entry ], [ %50, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [37 x i8] }* @.str.208 to i8*), i1 %51)
  %52 = load %struct.UiNode*, %struct.UiNode** %beside.addr, align 8
  %53 = call i64 @nish_arena_mark()
  %54 = call i8* @box(%struct.UiNode* %52)
  %55 = call i8* @nish_arena_keep(i64 %53, i8* %54)
  call void @same(i8* bitcast ({ i64, [34 x i8] }* @.str.209 to i8*), i8* %55, i8* bitcast ({ i64, [30 x i8] }* @.str.210 to i8*))
  %56 = call i8* @nish_alloc_struct(i64 288)
  %57 = bitcast i8* %56 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %57)
  %58 = call %struct.Ui* @nish.makeUi(%struct.Rt* %57)
  store %struct.Ui* %58, %struct.Ui** %other.addr, align 8
  %59 = load %struct.Ui*, %struct.Ui** %other.addr, align 8
  %60 = getelementptr inbounds %struct.Ui, %struct.Ui* %59, i32 0, i32 2
  %61 = load %struct.Layout*, %struct.Layout** %60, align 8, !tbaa !32
  %62 = getelementptr inbounds %struct.Layout, %struct.Layout* %61, i32 0, i32 0
  store i32 3, i32* %62, align 4, !tbaa !34
  %63 = load %struct.Ui*, %struct.Ui** %other.addr, align 8
  %64 = call %struct.UiNode* @nish.Ui.image(%struct.Ui* %63, i32 1, i32 1)
  %65 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %64, i32 100)
  store %struct.UiNode* %65, %struct.UiNode** %high.addr, align 8
  %66 = load %struct.Ui*, %struct.Ui** %other.addr, align 8
  %67 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %66, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*))
  store %struct.UiNode* %67, %struct.UiNode** %low.addr, align 8
  %68 = load %struct.Ui*, %struct.Ui** %other.addr, align 8
  %69 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %68)
  %70 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %69)
  %71 = load %struct.UiNode*, %struct.UiNode** %high.addr, align 8
  %72 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %70, %struct.UiNode* %71)
  %73 = load %struct.UiNode*, %struct.UiNode** %low.addr, align 8
  %74 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %72, %struct.UiNode* %73)
  %75 = load %struct.Ui*, %struct.Ui** %other.addr, align 8
  %76 = getelementptr inbounds %struct.Ui, %struct.Ui* %75, i32 0, i32 1
  %77 = load %struct.Dirty*, %struct.Dirty** %76, align 8, !tbaa !20
  call void @nish.Dirty.frame(%struct.Dirty* %77)
  %78 = load %struct.UiNode*, %struct.UiNode** %high.addr, align 8
  %79 = call i1 @finite(%struct.UiNode* %78)
  br i1 %79, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %80 = load %struct.UiNode*, %struct.UiNode** %low.addr, align 8
  %81 = call i1 @finite(%struct.UiNode* %80)
  br label %land.end.1

land.end.1:
  %82 = phi i1 [ false, %land.end ], [ %81, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [51 x i8] }* @.str.211 to i8*), i1 %82)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %0 = call i8* @nish_alloc_struct(i64 32)
  %1 = bitcast i8* %0 to %struct.Suite*
  call void @nish.Suite.constructor(%struct.Suite* %1, i8* bitcast ({ i64, [16 x i8] }* @.str.212 to i8*))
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
  call void @paths(%struct.Rt* %8)
  %9 = call i8* @nish_alloc_struct(i64 288)
  %10 = bitcast i8* %9 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %10)
  call void @boxes(%struct.Rt* %10)
  %11 = call i8* @nish_alloc_struct(i64 288)
  %12 = bitcast i8* %11 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %12)
  call void @edges(%struct.Rt* %12)
  %13 = call i8* @nish_alloc_struct(i64 288)
  %14 = bitcast i8* %13 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %14)
  call void @looked(%struct.Rt* %14)
  %15 = call i8* @nish_alloc_struct(i64 288)
  %16 = bitcast i8* %15 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %16)
  call void @loose(%struct.Rt* %16)
  %17 = call i8* @nish_alloc_struct(i64 288)
  %18 = bitcast i8* %17 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %18)
  call void @stretched(%struct.Rt* %18)
  %19 = call i8* @nish_alloc_struct(i64 288)
  %20 = bitcast i8* %19 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %20)
  call void @sides(%struct.Rt* %20)
  %21 = call i8* @nish_alloc_struct(i64 288)
  %22 = bitcast i8* %21 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %22)
  call void @attached(%struct.Rt* %22)
  %23 = call i8* @nish_alloc_struct(i64 288)
  %24 = bitcast i8* %23 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %24)
  call void @windows(%struct.Rt* %24)
  %25 = call i8* @nish_alloc_struct(i64 288)
  %26 = bitcast i8* %25 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %26)
  call void @pictures(%struct.Rt* %26)
  %27 = call i8* @nish_alloc_struct(i64 288)
  %28 = bitcast i8* %27 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %28)
  call void @measured(%struct.Rt* %28)
  %29 = call i8* @nish_alloc_struct(i64 288)
  %30 = bitcast i8* %29 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %30)
  call void @limits(%struct.Rt* %30)
  %31 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %32 = call i32 @nish.Suite.done(%struct.Suite* %31)
  ret i32 %32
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

!llvm.module.flags = !{!43, !44, !45, !46, !47}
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
!13 = !{!9, !7, i64 0}
!14 = !{!9, !7, i64 8}
!15 = !{!"ptr", !6, i64 0}
!16 = !{!"i32", !6, i64 0}
!17 = !{!"double", !6, i64 0}
!18 = !{!"i1", !6, i64 0}
!19 = !{!"Ui", !15, i64 0, !15, i64 8, !15, i64 16, !15, i64 24, !15, i64 32, !15, i64 40, !15, i64 48, !15, i64 56, !16, i64 64, !16, i64 68, !17, i64 72, !18, i64 80, !15, i64 88, !15, i64 96, !15, i64 104, !15, i64 112, !15, i64 120, !15, i64 128, !15, i64 136, !15, i64 144, !15, i64 152}
!20 = !{!19, !15, i64 8}
!21 = !{!"Measured", !17, i64 0, !17, i64 8, !17, i64 16}
!22 = !{!21, !17, i64 0}
!23 = !{!21, !17, i64 8}
!24 = !{!21, !17, i64 16}
!25 = !{!"Named", !15, i64 0, !15, i64 8}
!26 = !{!25, !15, i64 0}
!27 = !{!"Dirty", !15, i64 0, !15, i64 8, !15, i64 16, !15, i64 24, !15, i64 32, !15, i64 40, !15, i64 48, !15, i64 56, !15, i64 64, !15, i64 72, !17, i64 80, !17, i64 88, !16, i64 96, !18, i64 100, !18, i64 101, !18, i64 102, !18, i64 103}
!28 = !{!27, !15, i64 0}
!29 = !{!"element i32", !6, i64 0}
!30 = !{!29, !29, i64 0}
!31 = !{!27, !18, i64 100}
!32 = !{!19, !15, i64 16}
!33 = !{!"Layout", !16, i64 0, !15, i64 8, !15, i64 16, !15, i64 24, !15, i64 32, !15, i64 40, !15, i64 48, !15, i64 56, !15, i64 64, !15, i64 72, !17, i64 80, !17, i64 88, !17, i64 96, !17, i64 104, !17, i64 112, !17, i64 120, !17, i64 128, !17, i64 136, !15, i64 144, !16, i64 152, !16, i64 156, !16, i64 160, !18, i64 164, !18, i64 165}
!34 = !{!33, !16, i64 0}
!35 = !{!27, !16, i64 96}
!36 = !{!"UiNode", !15, i64 0, !15, i64 8, !15, i64 16, !15, i64 24, !15, i64 32, !15, i64 40, !15, i64 48, !15, i64 56, !15, i64 64, !17, i64 72, !16, i64 80, !16, i64 84, !15, i64 88, !15, i64 96, !16, i64 104, !16, i64 108, !16, i64 112, !16, i64 116, !16, i64 120, !16, i64 124, !16, i64 128, !16, i64 132, !16, i64 136, !17, i64 144, !17, i64 152, !16, i64 160, !16, i64 164, !16, i64 168, !16, i64 172, !18, i64 176, !18, i64 177, !18, i64 178, !18, i64 179, !18, i64 180, !18, i64 181}
!37 = !{!36, !16, i64 104}
!38 = !{!36, !16, i64 132}
!39 = !{!36, !16, i64 80}
!40 = !{!"element double", !6, i64 0}
!41 = !{!40, !40, i64 0}
!42 = !{!36, !18, i64 177}
!43 = !{i32 8, !"cf-protection-branch", i32 1}
!44 = !{i32 8, !"cf-protection-return", i32 1}
!45 = !{i32 8, !"branch-target-enforcement", i32 1}
!46 = !{i32 8, !"sign-return-address", i32 1}
!47 = !{i32 4, !"probe-stack", !"inline-asm"}
