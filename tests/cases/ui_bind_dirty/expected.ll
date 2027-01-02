%struct.Count = type { i32 }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Text = type { %struct.Ref$$TextBuf*, i32 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Dirty = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Layout*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, double, i32, i1, i1, i1, i1 }
%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Layout*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.nish_array*, i32, i32, double, i1, %struct.UiEvent*, %struct.Routing*, %struct.Face*, %struct.TextLines*, %struct.nish_array*, %struct.Scope*, %struct.Signal$i32*, %struct.Signal$$Theme*, %struct.Ui* }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, %struct.NodeInput*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, %struct.Face*, %struct.Picture*, i32, i32, i32, i32, i32, i32, i32, i32, i32, double, double, i32, i32, i32, i32, i1, i1, i1, i1, i1, i1 }
%struct.Named = type { %struct.Ui*, %struct.nish_array* }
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
%struct.Measured = type { double, double, double }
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
@nish_storage_0_ASKED.data = global [1 x %struct.Count*] zeroinitializer, align 16
@nish_storage_0_ASKED = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Count*]* @nish_storage_0_ASKED.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c": got '\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"', want '\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"'\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"label\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"row\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"box\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"below\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"page\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"a new tree is laid out from the top\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"layout page box below row label, paint\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a mark stops at the fixed box\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"label:layout row:layout box:layout\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"which is where layout starts\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"layout box row label, paint\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"what is inside the box marks the box alone\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"box:layout\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"its own width marks what is around it\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"box:layout page:layout\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"and so does a grow\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"c\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"with one the box is not fixed\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"label:layout row:layout box:layout page:layout\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"losing it marks around the box too\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"d\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"a marked box that stops being fixed marks on\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [57 x i8] } { i64 56, [57 x i8] c"and is laid out once, and what it pushed down is painted\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"layout page box row label, paint below\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"dd\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a width alone is not fixed\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ddd\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"nor is a height alone\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"e\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"a width and a height of 0 are fixed\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"f\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"g\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"a box in a marked page is laid out through it, once\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"other\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"h\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"two trees are two starts\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"layout other box row label, paint\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"inner\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"outer\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"a box between two marked parts is left alone\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"label:layout inner:layout page:layout\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"and each part is laid out once\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"layout page inner label, paint\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"bound\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"spaced\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"column\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"layout box, paint\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a gap of a fixed box is its own\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"so is a font size\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"and a text\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"a width is not\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"layout column box, paint\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"nor is a height\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"layout column box, paint bound spaced\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"nor is a padding\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"nor is a border\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"kid\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"a new child marks the box and not the column\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"box:layout kid:layout\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"late\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"and is laid out in it\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"layout box late, paint\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"a bound text of a fixed box is its own too\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"layout bound, paint\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"and so are bound lengths\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"layout spaced, paint\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"layout column kid, paint\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"a width marks a parent that is fixed\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"so does a height\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"and a grow\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"and the end of one\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"n\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"a node of another Ui is refused for layout\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"for its size\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"and for paint\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"and stays unmarked\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"and no frame is asked for\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"its own Ui takes it\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"A\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"a painted node can still need layout\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"a:layout b:paint page:layout\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"and is then not painted twice\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"layout page a, paint b\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"AA\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"nor when layout came first\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a:layout page:layout\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"the marks are gone after a frame\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"and the next has nothing to do\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"layout, paint\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a widget can ask for paint\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"layout, paint b\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"or for layout\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"layout page b, paint\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a node is queued for paint once\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"and painted once\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"and the queue is empty after\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"without a hook a mark still waits\00" }, align 8
@.str.103 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"an unchanged write asks for no frame\00" }, align 8
@.str.104 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"any number of writes to any node ask for one\00" }, align 8
@.str.105 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a frame asks for none\00" }, align 8
@.str.106 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"the next write asks again\00" }, align 8
@.str.107 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.108 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a tree of any depth is laid out\00" }, align 8
@.str.109 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"ui_bind_dirty\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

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
declare void @nish.Text.constructor(%struct.Text* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i8* noundef nonnull noalias readonly align 8) #0
declare noundef zeroext i1 @nish.Text.splice(%struct.Text* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare noundef zeroext i1 @nish.Text.spliceBytes(%struct.Text* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Text.wrote(%struct.Text* noundef nonnull align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Text.set(%struct.Text* noundef nonnull align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Text.get(%struct.Text* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Text.dispose(%struct.Text* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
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
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$i32* @nish.signal$i32(%struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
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

define hidden void @count(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture %d) #1 {
entry:
  %c.addr = alloca %struct.Count*, align 8
  %n.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_ASKED, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Count**
  %3 = getelementptr inbounds %struct.Count*, %struct.Count** %2, i64 0
  %4 = load %struct.Count*, %struct.Count** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Count* %4, %struct.Count** %c.addr, align 8
  %5 = load %struct.Count*, %struct.Count** %c.addr, align 8
  %6 = icmp ne %struct.Count* %5, null
  br i1 %6, label %land.rhs, label %land.end

land.rhs:
  %7 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %d, i32 0, i32 13
  %8 = load i1, i1* %7, align 1, !tbaa !18
  br label %land.end

land.end:
  %9 = phi i1 [ false, %entry ], [ %8, %land.rhs ]
  br i1 %9, label %if.then, label %if.end

if.then:
  %10 = load %struct.Count*, %struct.Count** %c.addr, align 8
  %11 = getelementptr inbounds %struct.Count, %struct.Count* %10, i32 0, i32 0
  %12 = load i32, i32* %11, align 4, !tbaa !20
  store i32 %12, i32* %n.addr, align 4
  %13 = load i32, i32* %n.addr, align 4
  %14 = icmp sge i32 %13, 0
  br i1 %14, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %15 = load i32, i32* %n.addr, align 4
  %16 = icmp slt i32 %15, 1000
  br label %land.end.1

land.end.1:
  %17 = phi i1 [ false, %if.then ], [ %16, %land.rhs.1 ]
  br i1 %17, label %if.then.1, label %if.end.1

if.then.1:
  %18 = load %struct.Count*, %struct.Count** %c.addr, align 8
  %19 = load i32, i32* %n.addr, align 4
  %20 = add nsw i32 %19, 1
  %21 = getelementptr inbounds %struct.Count, %struct.Count* %18, i32 0, i32 0
  store i32 %20, i32* %21, align 4, !tbaa !20
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  ret void
}

define internal void @walks(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %label.addr = alloca %struct.UiNode*, align 8
  %row.addr = alloca %struct.UiNode*, align 8
  %box.addr = alloca %struct.UiNode*, align 8
  %below.addr = alloca %struct.UiNode*, align 8
  %other.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %4 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %5 = call %struct.UiNode* @Named.as(%struct.Named* %2, i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*), %struct.UiNode* %4)
  store %struct.UiNode* %5, %struct.UiNode** %label.addr, align 8
  %6 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %7)
  %9 = call %struct.UiNode* @Named.as(%struct.Named* %6, i8* bitcast ({ i64, [4 x i8] }* @.str.5 to i8*), %struct.UiNode* %8)
  %10 = load %struct.UiNode*, %struct.UiNode** %label.addr, align 8
  %11 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %9, %struct.UiNode* %10)
  store %struct.UiNode* %11, %struct.UiNode** %row.addr, align 8
  %12 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %13)
  %15 = call %struct.UiNode* @Named.as(%struct.Named* %12, i8* bitcast ({ i64, [4 x i8] }* @.str.6 to i8*), %struct.UiNode* %14)
  %16 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %15, i32 200)
  %17 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %16, i32 100)
  %18 = load %struct.UiNode*, %struct.UiNode** %row.addr, align 8
  %19 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %17, %struct.UiNode* %18)
  store %struct.UiNode* %19, %struct.UiNode** %box.addr, align 8
  %20 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %21 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %22 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %21, i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*))
  %23 = call %struct.UiNode* @Named.as(%struct.Named* %20, i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*), %struct.UiNode* %22)
  store %struct.UiNode* %23, %struct.UiNode** %below.addr, align 8
  %24 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %25 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %26 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %25)
  %27 = call %struct.UiNode* @Named.as(%struct.Named* %24, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), %struct.UiNode* %26)
  %28 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %29 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %27, %struct.UiNode* %28)
  %30 = load %struct.UiNode*, %struct.UiNode** %below.addr, align 8
  %31 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %29, %struct.UiNode* %30)
  %32 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %33 = call i8* @Named.frame(%struct.Named* %32)
  call void @same(i8* bitcast ({ i64, [36 x i8] }* @.str.9 to i8*), i8* %33, i8* bitcast ({ i64, [39 x i8] }* @.str.10 to i8*))
  %34 = load %struct.UiNode*, %struct.UiNode** %label.addr, align 8
  %35 = call %struct.UiNode* @nish.UiNode.text(%struct.UiNode* %34, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*))
  %36 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %37 = call i64 @nish_arena_mark()
  %38 = call i8* @Named.marked(%struct.Named* %36)
  %39 = call i8* @nish_arena_keep(i64 %37, i8* %38)
  call void @same(i8* bitcast ({ i64, [30 x i8] }* @.str.12 to i8*), i8* %39, i8* bitcast ({ i64, [35 x i8] }* @.str.13 to i8*))
  %40 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %41 = call i8* @Named.frame(%struct.Named* %40)
  call void @same(i8* bitcast ({ i64, [29 x i8] }* @.str.14 to i8*), i8* %41, i8* bitcast ({ i64, [28 x i8] }* @.str.15 to i8*))
  %42 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %43 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %42, i32 4)
  %44 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %45 = call i64 @nish_arena_mark()
  %46 = call i8* @Named.marked(%struct.Named* %44)
  %47 = call i8* @nish_arena_keep(i64 %45, i8* %46)
  call void @same(i8* bitcast ({ i64, [43 x i8] }* @.str.16 to i8*), i8* %47, i8* bitcast ({ i64, [11 x i8] }* @.str.17 to i8*))
  %48 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %49 = call i8* @Named.frame(%struct.Named* %48)
  %50 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %51 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %50, i32 300)
  %52 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %53 = call i64 @nish_arena_mark()
  %54 = call i8* @Named.marked(%struct.Named* %52)
  %55 = call i8* @nish_arena_keep(i64 %53, i8* %54)
  call void @same(i8* bitcast ({ i64, [38 x i8] }* @.str.18 to i8*), i8* %55, i8* bitcast ({ i64, [23 x i8] }* @.str.19 to i8*))
  %56 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %57 = call i8* @Named.frame(%struct.Named* %56)
  %58 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %59 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %58, double 0x3FF0000000000000)
  %60 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %61 = call i64 @nish_arena_mark()
  %62 = call i8* @Named.marked(%struct.Named* %60)
  %63 = call i8* @nish_arena_keep(i64 %61, i8* %62)
  call void @same(i8* bitcast ({ i64, [19 x i8] }* @.str.20 to i8*), i8* %63, i8* bitcast ({ i64, [23 x i8] }* @.str.19 to i8*))
  %64 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %65 = call i8* @Named.frame(%struct.Named* %64)
  %66 = load %struct.UiNode*, %struct.UiNode** %label.addr, align 8
  %67 = call %struct.UiNode* @nish.UiNode.text(%struct.UiNode* %66, i8* bitcast ({ i64, [2 x i8] }* @.str.21 to i8*))
  %68 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %69 = call i64 @nish_arena_mark()
  %70 = call i8* @Named.marked(%struct.Named* %68)
  %71 = call i8* @nish_arena_keep(i64 %69, i8* %70)
  call void @same(i8* bitcast ({ i64, [30 x i8] }* @.str.22 to i8*), i8* %71, i8* bitcast ({ i64, [47 x i8] }* @.str.23 to i8*))
  %72 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %73 = call i8* @Named.frame(%struct.Named* %72)
  %74 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %75 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %74, double 0x0000000000000000)
  %76 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %77 = call i64 @nish_arena_mark()
  %78 = call i8* @Named.marked(%struct.Named* %76)
  %79 = call i8* @nish_arena_keep(i64 %77, i8* %78)
  call void @same(i8* bitcast ({ i64, [35 x i8] }* @.str.24 to i8*), i8* %79, i8* bitcast ({ i64, [23 x i8] }* @.str.19 to i8*))
  %80 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %81 = call i8* @Named.frame(%struct.Named* %80)
  %82 = load %struct.UiNode*, %struct.UiNode** %label.addr, align 8
  %83 = call %struct.UiNode* @nish.UiNode.text(%struct.UiNode* %82, i8* bitcast ({ i64, [2 x i8] }* @.str.25 to i8*))
  %84 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %85 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %84, i32 -1)
  %86 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %87 = call i64 @nish_arena_mark()
  %88 = call i8* @Named.marked(%struct.Named* %86)
  %89 = call i8* @nish_arena_keep(i64 %87, i8* %88)
  call void @same(i8* bitcast ({ i64, [45 x i8] }* @.str.26 to i8*), i8* %89, i8* bitcast ({ i64, [47 x i8] }* @.str.23 to i8*))
  %90 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %91 = call i8* @Named.frame(%struct.Named* %90)
  call void @same(i8* bitcast ({ i64, [57 x i8] }* @.str.27 to i8*), i8* %91, i8* bitcast ({ i64, [39 x i8] }* @.str.28 to i8*))
  %92 = load %struct.UiNode*, %struct.UiNode** %label.addr, align 8
  %93 = call %struct.UiNode* @nish.UiNode.text(%struct.UiNode* %92, i8* bitcast ({ i64, [3 x i8] }* @.str.29 to i8*))
  %94 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %95 = call i64 @nish_arena_mark()
  %96 = call i8* @Named.marked(%struct.Named* %94)
  %97 = call i8* @nish_arena_keep(i64 %95, i8* %96)
  call void @same(i8* bitcast ({ i64, [27 x i8] }* @.str.30 to i8*), i8* %97, i8* bitcast ({ i64, [47 x i8] }* @.str.23 to i8*))
  %98 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %99 = call i8* @Named.frame(%struct.Named* %98)
  %100 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %101 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %100, i32 0)
  %102 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %101, i32 -1)
  %103 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %104 = call i8* @Named.frame(%struct.Named* %103)
  %105 = load %struct.UiNode*, %struct.UiNode** %label.addr, align 8
  %106 = call %struct.UiNode* @nish.UiNode.text(%struct.UiNode* %105, i8* bitcast ({ i64, [4 x i8] }* @.str.31 to i8*))
  %107 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %108 = call i64 @nish_arena_mark()
  %109 = call i8* @Named.marked(%struct.Named* %107)
  %110 = call i8* @nish_arena_keep(i64 %108, i8* %109)
  call void @same(i8* bitcast ({ i64, [22 x i8] }* @.str.32 to i8*), i8* %110, i8* bitcast ({ i64, [47 x i8] }* @.str.23 to i8*))
  %111 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %112 = call i8* @Named.frame(%struct.Named* %111)
  %113 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %114 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %113, i32 0)
  %115 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %116 = call i8* @Named.frame(%struct.Named* %115)
  %117 = load %struct.UiNode*, %struct.UiNode** %label.addr, align 8
  %118 = call %struct.UiNode* @nish.UiNode.text(%struct.UiNode* %117, i8* bitcast ({ i64, [2 x i8] }* @.str.33 to i8*))
  %119 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %120 = call i64 @nish_arena_mark()
  %121 = call i8* @Named.marked(%struct.Named* %119)
  %122 = call i8* @nish_arena_keep(i64 %120, i8* %121)
  call void @same(i8* bitcast ({ i64, [36 x i8] }* @.str.34 to i8*), i8* %122, i8* bitcast ({ i64, [35 x i8] }* @.str.13 to i8*))
  %123 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %124 = call i8* @Named.frame(%struct.Named* %123)
  %125 = load %struct.UiNode*, %struct.UiNode** %label.addr, align 8
  %126 = call %struct.UiNode* @nish.UiNode.text(%struct.UiNode* %125, i8* bitcast ({ i64, [2 x i8] }* @.str.35 to i8*))
  %127 = load %struct.UiNode*, %struct.UiNode** %below.addr, align 8
  %128 = call %struct.UiNode* @nish.UiNode.text(%struct.UiNode* %127, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*))
  %129 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %130 = call i8* @Named.frame(%struct.Named* %129)
  call void @same(i8* bitcast ({ i64, [52 x i8] }* @.str.37 to i8*), i8* %130, i8* bitcast ({ i64, [39 x i8] }* @.str.10 to i8*))
  %131 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %132 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %133 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %132)
  %134 = call %struct.UiNode* @Named.as(%struct.Named* %131, i8* bitcast ({ i64, [6 x i8] }* @.str.38 to i8*), %struct.UiNode* %133)
  store %struct.UiNode* %134, %struct.UiNode** %other.addr, align 8
  %135 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %136 = call i8* @Named.frame(%struct.Named* %135)
  %137 = load %struct.UiNode*, %struct.UiNode** %label.addr, align 8
  %138 = call %struct.UiNode* @nish.UiNode.text(%struct.UiNode* %137, i8* bitcast ({ i64, [2 x i8] }* @.str.39 to i8*))
  %139 = load %struct.UiNode*, %struct.UiNode** %other.addr, align 8
  %140 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %139, i32 1)
  %141 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %142 = call i8* @Named.frame(%struct.Named* %141)
  call void @same(i8* bitcast ({ i64, [25 x i8] }* @.str.40 to i8*), i8* %142, i8* bitcast ({ i64, [34 x i8] }* @.str.41 to i8*))
  ret void
}

define internal void @nested(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %label.addr = alloca %struct.UiNode*, align 8
  %inner.addr = alloca %struct.UiNode*, align 8
  %outer.addr = alloca %struct.UiNode*, align 8
  %page.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %4 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %5 = call %struct.UiNode* @Named.as(%struct.Named* %2, i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*), %struct.UiNode* %4)
  store %struct.UiNode* %5, %struct.UiNode** %label.addr, align 8
  %6 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %7)
  %9 = call %struct.UiNode* @Named.as(%struct.Named* %6, i8* bitcast ({ i64, [6 x i8] }* @.str.42 to i8*), %struct.UiNode* %8)
  %10 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %9, i32 10)
  %11 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %10, i32 10)
  %12 = load %struct.UiNode*, %struct.UiNode** %label.addr, align 8
  %13 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %11, %struct.UiNode* %12)
  store %struct.UiNode* %13, %struct.UiNode** %inner.addr, align 8
  %14 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %15 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %16 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %15)
  %17 = call %struct.UiNode* @Named.as(%struct.Named* %14, i8* bitcast ({ i64, [6 x i8] }* @.str.43 to i8*), %struct.UiNode* %16)
  %18 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %17, i32 20)
  %19 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %18, i32 20)
  %20 = load %struct.UiNode*, %struct.UiNode** %inner.addr, align 8
  %21 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %19, %struct.UiNode* %20)
  store %struct.UiNode* %21, %struct.UiNode** %outer.addr, align 8
  %22 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %23 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %24 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %23)
  %25 = call %struct.UiNode* @Named.as(%struct.Named* %22, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), %struct.UiNode* %24)
  %26 = load %struct.UiNode*, %struct.UiNode** %outer.addr, align 8
  %27 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %25, %struct.UiNode* %26)
  store %struct.UiNode* %27, %struct.UiNode** %page.addr, align 8
  %28 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %29 = call i8* @Named.frame(%struct.Named* %28)
  %30 = load %struct.UiNode*, %struct.UiNode** %label.addr, align 8
  %31 = call %struct.UiNode* @nish.UiNode.text(%struct.UiNode* %30, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*))
  %32 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %33 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %32, i32 3)
  %34 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %35 = call i64 @nish_arena_mark()
  %36 = call i8* @Named.marked(%struct.Named* %34)
  %37 = call i8* @nish_arena_keep(i64 %35, i8* %36)
  call void @same(i8* bitcast ({ i64, [45 x i8] }* @.str.44 to i8*), i8* %37, i8* bitcast ({ i64, [38 x i8] }* @.str.45 to i8*))
  %38 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %39 = call i8* @Named.frame(%struct.Named* %38)
  call void @same(i8* bitcast ({ i64, [31 x i8] }* @.str.46 to i8*), i8* %39, i8* bitcast ({ i64, [31 x i8] }* @.str.47 to i8*))
  ret void
}

define internal void @contents(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %words.addr = alloca %struct.Text*, align 8
  %Text.obj = alloca %struct.Text, align 8
  %px.addr = alloca %struct.Signal$i32*, align 8
  %b.addr = alloca %struct.UiNode*, align 8
  %bound.addr = alloca %struct.UiNode*, align 8
  %spaced.addr = alloca %struct.UiNode*, align 8
  %alone.addr = alloca i8*, align 8
  %kid.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  call void @nish.Text.constructor(%struct.Text* %Text.obj, %struct.Rt* %rt, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  store %struct.Text* %Text.obj, %struct.Text** %words.addr, align 8
  %2 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 2)
  store %struct.Signal$i32* %2, %struct.Signal$i32** %px.addr, align 8
  %3 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %5 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %4)
  %6 = call %struct.UiNode* @Named.as(%struct.Named* %3, i8* bitcast ({ i64, [4 x i8] }* @.str.6 to i8*), %struct.UiNode* %5)
  %7 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %6, i32 10)
  %8 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %7, i32 10)
  store %struct.UiNode* %8, %struct.UiNode** %b.addr, align 8
  %9 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %10 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %11 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %10, i8* bitcast ({ i64, [1 x i8] }* @.str.49 to i8*))
  %12 = call %struct.UiNode* @Named.as(%struct.Named* %9, i8* bitcast ({ i64, [6 x i8] }* @.str.48 to i8*), %struct.UiNode* %11)
  %13 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %12, i32 10)
  %14 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %13, i32 10)
  %15 = load %struct.Text*, %struct.Text** %words.addr, align 8
  %16 = getelementptr inbounds %struct.Text, %struct.Text* %15, i32 0, i32 0
  %17 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %16, align 8, !tbaa !22
  %18 = call %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* %14, %struct.Ref$$TextBuf* %17)
  store %struct.UiNode* %18, %struct.UiNode** %bound.addr, align 8
  %19 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %20 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %21 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %20)
  %22 = call %struct.UiNode* @Named.as(%struct.Named* %19, i8* bitcast ({ i64, [7 x i8] }* @.str.50 to i8*), %struct.UiNode* %21)
  %23 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %22, i32 10)
  %24 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %23, i32 10)
  store %struct.UiNode* %24, %struct.UiNode** %spaced.addr, align 8
  %25 = load %struct.UiNode*, %struct.UiNode** %spaced.addr, align 8
  %26 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %27 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %26, i32 0, i32 0
  %28 = load %struct.Ref$i32*, %struct.Ref$i32** %27, align 8, !tbaa !24
  %29 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %25, %struct.Ref$i32* %28)
  %30 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %31 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %30, i32 0, i32 0
  %32 = load %struct.Ref$i32*, %struct.Ref$i32** %31, align 8, !tbaa !24
  %33 = call %struct.UiNode* @nish.UiNode.bindFontSize(%struct.UiNode* %29, %struct.Ref$i32* %32)
  %34 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %35 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %36 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %35)
  %37 = call %struct.UiNode* @Named.as(%struct.Named* %34, i8* bitcast ({ i64, [7 x i8] }* @.str.51 to i8*), %struct.UiNode* %36)
  %38 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %39 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %37, %struct.UiNode* %38)
  %40 = load %struct.UiNode*, %struct.UiNode** %bound.addr, align 8
  %41 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %39, %struct.UiNode* %40)
  %42 = load %struct.UiNode*, %struct.UiNode** %spaced.addr, align 8
  %43 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %41, %struct.UiNode* %42)
  store i8* bitcast ({ i64, [18 x i8] }* @.str.52 to i8*), i8** %alone.addr, align 8
  %44 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %45 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %46 = load i8*, i8** %alone.addr, align 8
  call void @box$fn.15.contents$arrow0(%struct.Named* %44, i8* bitcast ({ i64, [32 x i8] }* @.str.53 to i8*), %struct.UiNode* %45, i8* %46)
  %47 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %48 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %49 = load i8*, i8** %alone.addr, align 8
  call void @box$fn.15.contents$arrow1(%struct.Named* %47, i8* bitcast ({ i64, [18 x i8] }* @.str.54 to i8*), %struct.UiNode* %48, i8* %49)
  %50 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %51 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %52 = load i8*, i8** %alone.addr, align 8
  call void @box$fn.15.contents$arrow2(%struct.Named* %50, i8* bitcast ({ i64, [11 x i8] }* @.str.55 to i8*), %struct.UiNode* %51, i8* %52)
  %53 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %54 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  call void @box$fn.15.contents$arrow3(%struct.Named* %53, i8* bitcast ({ i64, [15 x i8] }* @.str.56 to i8*), %struct.UiNode* %54, i8* bitcast ({ i64, [25 x i8] }* @.str.57 to i8*))
  %55 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %56 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  call void @box$fn.15.contents$arrow4(%struct.Named* %55, i8* bitcast ({ i64, [16 x i8] }* @.str.58 to i8*), %struct.UiNode* %56, i8* bitcast ({ i64, [38 x i8] }* @.str.59 to i8*))
  %57 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %58 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  call void @box$fn.15.contents$arrow5(%struct.Named* %57, i8* bitcast ({ i64, [17 x i8] }* @.str.60 to i8*), %struct.UiNode* %58, i8* bitcast ({ i64, [25 x i8] }* @.str.57 to i8*))
  %59 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %60 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  call void @box$fn.15.contents$arrow6(%struct.Named* %59, i8* bitcast ({ i64, [16 x i8] }* @.str.61 to i8*), %struct.UiNode* %60, i8* bitcast ({ i64, [25 x i8] }* @.str.57 to i8*))
  %61 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %62 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %63 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %62)
  %64 = call %struct.UiNode* @Named.as(%struct.Named* %61, i8* bitcast ({ i64, [4 x i8] }* @.str.62 to i8*), %struct.UiNode* %63)
  store %struct.UiNode* %64, %struct.UiNode** %kid.addr, align 8
  %65 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %66 = call i8* @Named.frame(%struct.Named* %65)
  %67 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %68 = load %struct.UiNode*, %struct.UiNode** %kid.addr, align 8
  %69 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %67, %struct.UiNode* %68)
  %70 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %71 = call i64 @nish_arena_mark()
  %72 = call i8* @Named.marked(%struct.Named* %70)
  %73 = call i8* @nish_arena_keep(i64 %71, i8* %72)
  call void @same(i8* bitcast ({ i64, [45 x i8] }* @.str.63 to i8*), i8* %73, i8* bitcast ({ i64, [22 x i8] }* @.str.64 to i8*))
  %74 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %75 = call i8* @Named.frame(%struct.Named* %74)
  %76 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %77 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %78 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %79 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %78)
  %80 = call %struct.UiNode* @Named.as(%struct.Named* %77, i8* bitcast ({ i64, [5 x i8] }* @.str.65 to i8*), %struct.UiNode* %79)
  %81 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %76, %struct.UiNode* %80)
  %82 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %83 = call i8* @Named.frame(%struct.Named* %82)
  call void @same(i8* bitcast ({ i64, [22 x i8] }* @.str.66 to i8*), i8* %83, i8* bitcast ({ i64, [23 x i8] }* @.str.67 to i8*))
  %84 = load %struct.Text*, %struct.Text** %words.addr, align 8
  %85 = call i1 @nish.Text.set(%struct.Text* %84, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*))
  %86 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %87 = call i8* @Named.frame(%struct.Named* %86)
  call void @same(i8* bitcast ({ i64, [43 x i8] }* @.str.68 to i8*), i8* %87, i8* bitcast ({ i64, [20 x i8] }* @.str.69 to i8*))
  %88 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %89 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %88, i32 3)
  %90 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %91 = call i8* @Named.frame(%struct.Named* %90)
  call void @same(i8* bitcast ({ i64, [25 x i8] }* @.str.70 to i8*), i8* %91, i8* bitcast ({ i64, [21 x i8] }* @.str.71 to i8*))
  ret void
}

define internal void @sizes(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %kid.addr = alloca %struct.UiNode*, align 8
  %column.addr = alloca %struct.UiNode*, align 8
  %both.addr = alloca i8*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %4 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %3)
  %5 = call %struct.UiNode* @Named.as(%struct.Named* %2, i8* bitcast ({ i64, [4 x i8] }* @.str.62 to i8*), %struct.UiNode* %4)
  %6 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %5, i32 10)
  %7 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %6, i32 10)
  store %struct.UiNode* %7, %struct.UiNode** %kid.addr, align 8
  %8 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %9 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %10 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %9)
  %11 = call %struct.UiNode* @Named.as(%struct.Named* %8, i8* bitcast ({ i64, [7 x i8] }* @.str.51 to i8*), %struct.UiNode* %10)
  %12 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %11, i32 100)
  %13 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %12, i32 100)
  %14 = load %struct.UiNode*, %struct.UiNode** %kid.addr, align 8
  %15 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %13, %struct.UiNode* %14)
  store %struct.UiNode* %15, %struct.UiNode** %column.addr, align 8
  %16 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %17 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %18 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %17)
  %19 = call %struct.UiNode* @Named.as(%struct.Named* %16, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), %struct.UiNode* %18)
  %20 = load %struct.UiNode*, %struct.UiNode** %column.addr, align 8
  %21 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %19, %struct.UiNode* %20)
  store i8* bitcast ({ i64, [25 x i8] }* @.str.72 to i8*), i8** %both.addr, align 8
  %22 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %23 = load %struct.UiNode*, %struct.UiNode** %kid.addr, align 8
  %24 = load i8*, i8** %both.addr, align 8
  call void @box$fn.12.sizes$arrow0(%struct.Named* %22, i8* bitcast ({ i64, [37 x i8] }* @.str.73 to i8*), %struct.UiNode* %23, i8* %24)
  %25 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %26 = load %struct.UiNode*, %struct.UiNode** %kid.addr, align 8
  %27 = load i8*, i8** %both.addr, align 8
  call void @box$fn.12.sizes$arrow1(%struct.Named* %25, i8* bitcast ({ i64, [17 x i8] }* @.str.74 to i8*), %struct.UiNode* %26, i8* %27)
  %28 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %29 = load %struct.UiNode*, %struct.UiNode** %kid.addr, align 8
  %30 = load i8*, i8** %both.addr, align 8
  call void @box$fn.12.sizes$arrow2(%struct.Named* %28, i8* bitcast ({ i64, [11 x i8] }* @.str.75 to i8*), %struct.UiNode* %29, i8* %30)
  %31 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %32 = load %struct.UiNode*, %struct.UiNode** %kid.addr, align 8
  %33 = load i8*, i8** %both.addr, align 8
  call void @box$fn.12.sizes$arrow3(%struct.Named* %31, i8* bitcast ({ i64, [19 x i8] }* @.str.76 to i8*), %struct.UiNode* %32, i8* %33)
  ret void
}

define internal void @foreign(%struct.Ui* noundef nonnull readonly align 8 dereferenceable(160) nocapture %mine, %struct.Ui* noundef nonnull align 8 dereferenceable(160) %theirs) #0 {
entry:
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %n.addr = alloca %struct.UiNode*, align 8
  %d.addr = alloca %struct.Dirty*, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %theirs)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %0 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %1 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %theirs)
  %2 = call %struct.UiNode* @Named.as(%struct.Named* %0, i8* bitcast ({ i64, [2 x i8] }* @.str.77 to i8*), %struct.UiNode* %1)
  store %struct.UiNode* %2, %struct.UiNode** %n.addr, align 8
  %3 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %4 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %theirs)
  %5 = call %struct.UiNode* @Named.as(%struct.Named* %3, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), %struct.UiNode* %4)
  %6 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %7 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %5, %struct.UiNode* %6)
  %8 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %9 = call i8* @Named.frame(%struct.Named* %8)
  %10 = getelementptr inbounds %struct.Ui, %struct.Ui* %mine, i32 0, i32 1
  %11 = load %struct.Dirty*, %struct.Dirty** %10, align 8, !tbaa !26
  call void @nish.Dirty.frame(%struct.Dirty* %11)
  %12 = getelementptr inbounds %struct.Ui, %struct.Ui* %mine, i32 0, i32 1
  %13 = load %struct.Dirty*, %struct.Dirty** %12, align 8, !tbaa !26
  store %struct.Dirty* %13, %struct.Dirty** %d.addr, align 8
  %14 = load %struct.Dirty*, %struct.Dirty** %d.addr, align 8
  %15 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %16 = call i1 @nish.Dirty.content(%struct.Dirty* %14, %struct.UiNode* %15)
  %17 = xor i1 %16, true
  call void @expect(i8* bitcast ({ i64, [43 x i8] }* @.str.78 to i8*), i1 %17)
  %18 = load %struct.Dirty*, %struct.Dirty** %d.addr, align 8
  %19 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %20 = call i1 @nish.Dirty.size(%struct.Dirty* %18, %struct.UiNode* %19)
  %21 = xor i1 %20, true
  call void @expect(i8* bitcast ({ i64, [13 x i8] }* @.str.79 to i8*), i1 %21)
  %22 = load %struct.Dirty*, %struct.Dirty** %d.addr, align 8
  %23 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %24 = call i1 @nish.Dirty.paint(%struct.Dirty* %22, %struct.UiNode* %23)
  %25 = xor i1 %24, true
  call void @expect(i8* bitcast ({ i64, [14 x i8] }* @.str.80 to i8*), i1 %25)
  %26 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %27 = call i64 @nish_arena_mark()
  %28 = call i8* @Named.marked(%struct.Named* %26)
  %29 = call i8* @nish_arena_keep(i64 %27, i8* %28)
  call void @same(i8* bitcast ({ i64, [19 x i8] }* @.str.81 to i8*), i8* %29, i8* bitcast ({ i64, [1 x i8] }* @.str.49 to i8*))
  %30 = load %struct.Dirty*, %struct.Dirty** %d.addr, align 8
  %31 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %30, i32 0, i32 13
  %32 = load i1, i1* %31, align 1, !tbaa !18
  %33 = xor i1 %32, true
  br i1 %33, label %land.rhs, label %land.end

land.rhs:
  %34 = getelementptr inbounds %struct.Ui, %struct.Ui* %theirs, i32 0, i32 1
  %35 = load %struct.Dirty*, %struct.Dirty** %34, align 8, !tbaa !26
  %36 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %35, i32 0, i32 13
  %37 = load i1, i1* %36, align 1, !tbaa !18
  %38 = xor i1 %37, true
  br label %land.end

land.end:
  %39 = phi i1 [ false, %entry ], [ %38, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [26 x i8] }* @.str.82 to i8*), i1 %39)
  %40 = getelementptr inbounds %struct.Ui, %struct.Ui* %theirs, i32 0, i32 1
  %41 = load %struct.Dirty*, %struct.Dirty** %40, align 8, !tbaa !26
  %42 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %43 = call i1 @nish.Dirty.paint(%struct.Dirty* %41, %struct.UiNode* %42)
  br i1 %43, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %44 = getelementptr inbounds %struct.Ui, %struct.Ui* %theirs, i32 0, i32 1
  %45 = load %struct.Dirty*, %struct.Dirty** %44, align 8, !tbaa !26
  %46 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %47 = call i1 @nish.Dirty.size(%struct.Dirty* %45, %struct.UiNode* %46)
  br label %land.end.2

land.end.2:
  %48 = phi i1 [ false, %land.end ], [ %47, %land.rhs.2 ]
  br i1 %48, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %49 = getelementptr inbounds %struct.Ui, %struct.Ui* %theirs, i32 0, i32 1
  %50 = load %struct.Dirty*, %struct.Dirty** %49, align 8, !tbaa !26
  %51 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %52 = call i1 @nish.Dirty.content(%struct.Dirty* %50, %struct.UiNode* %51)
  br label %land.end.1

land.end.1:
  %53 = phi i1 [ false, %land.end.2 ], [ %52, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [20 x i8] }* @.str.83 to i8*), i1 %53)
  ret void
}

define internal void @kinds(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %a.addr = alloca %struct.UiNode*, align 8
  %b.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %4 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %5 = call %struct.UiNode* @Named.as(%struct.Named* %2, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*), %struct.UiNode* %4)
  store %struct.UiNode* %5, %struct.UiNode** %a.addr, align 8
  %6 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*))
  %9 = call %struct.UiNode* @Named.as(%struct.Named* %6, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*), %struct.UiNode* %8)
  store %struct.UiNode* %9, %struct.UiNode** %b.addr, align 8
  %10 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %11 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %12 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %11)
  %13 = call %struct.UiNode* @Named.as(%struct.Named* %10, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), %struct.UiNode* %12)
  %14 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %15 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %13, %struct.UiNode* %14)
  %16 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %17 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %15, %struct.UiNode* %16)
  %18 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %19 = call i8* @Named.frame(%struct.Named* %18)
  %20 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %21 = call %struct.UiNode* @nish.UiNode.color(%struct.UiNode* %20, i32 1)
  %22 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %23 = call %struct.UiNode* @nish.UiNode.color(%struct.UiNode* %22, i32 1)
  %24 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %25 = call %struct.UiNode* @nish.UiNode.text(%struct.UiNode* %24, i8* bitcast ({ i64, [2 x i8] }* @.str.84 to i8*))
  %26 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %27 = call i64 @nish_arena_mark()
  %28 = call i8* @Named.marked(%struct.Named* %26)
  %29 = call i8* @nish_arena_keep(i64 %27, i8* %28)
  call void @same(i8* bitcast ({ i64, [37 x i8] }* @.str.85 to i8*), i8* %29, i8* bitcast ({ i64, [29 x i8] }* @.str.86 to i8*))
  %30 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %31 = call i8* @Named.frame(%struct.Named* %30)
  call void @same(i8* bitcast ({ i64, [30 x i8] }* @.str.87 to i8*), i8* %31, i8* bitcast ({ i64, [23 x i8] }* @.str.88 to i8*))
  %32 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %33 = call %struct.UiNode* @nish.UiNode.text(%struct.UiNode* %32, i8* bitcast ({ i64, [3 x i8] }* @.str.89 to i8*))
  %34 = call %struct.UiNode* @nish.UiNode.color(%struct.UiNode* %33, i32 2)
  %35 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %36 = call i64 @nish_arena_mark()
  %37 = call i8* @Named.marked(%struct.Named* %35)
  %38 = call i8* @nish_arena_keep(i64 %36, i8* %37)
  call void @same(i8* bitcast ({ i64, [27 x i8] }* @.str.90 to i8*), i8* %38, i8* bitcast ({ i64, [21 x i8] }* @.str.91 to i8*))
  %39 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %40 = call i8* @Named.frame(%struct.Named* %39)
  call void @same(i8* bitcast ({ i64, [33 x i8] }* @.str.92 to i8*), i8* %40, i8* bitcast ({ i64, [23 x i8] }* @.str.88 to i8*))
  %41 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %42 = call i8* @Named.frame(%struct.Named* %41)
  call void @same(i8* bitcast ({ i64, [31 x i8] }* @.str.93 to i8*), i8* %42, i8* bitcast ({ i64, [14 x i8] }* @.str.94 to i8*))
  %43 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %44 = getelementptr inbounds %struct.Ui, %struct.Ui* %43, i32 0, i32 1
  %45 = load %struct.Dirty*, %struct.Dirty** %44, align 8, !tbaa !26
  %46 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %47 = call i1 @nish.Dirty.paint(%struct.Dirty* %45, %struct.UiNode* %46)
  %48 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %49 = call i8* @Named.frame(%struct.Named* %48)
  call void @same(i8* bitcast ({ i64, [27 x i8] }* @.str.95 to i8*), i8* %49, i8* bitcast ({ i64, [16 x i8] }* @.str.96 to i8*))
  %50 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %51 = getelementptr inbounds %struct.Ui, %struct.Ui* %50, i32 0, i32 1
  %52 = load %struct.Dirty*, %struct.Dirty** %51, align 8, !tbaa !26
  %53 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %54 = call i1 @nish.Dirty.content(%struct.Dirty* %52, %struct.UiNode* %53)
  %55 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %56 = call i8* @Named.frame(%struct.Named* %55)
  call void @same(i8* bitcast ({ i64, [14 x i8] }* @.str.97 to i8*), i8* %56, i8* bitcast ({ i64, [21 x i8] }* @.str.98 to i8*))
  %57 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %58 = call %struct.UiNode* @nish.UiNode.color(%struct.UiNode* %57, i32 5)
  %59 = call %struct.UiNode* @nish.UiNode.color(%struct.UiNode* %58, i32 6)
  %60 = call %struct.UiNode* @nish.UiNode.background(%struct.UiNode* %59, i32 7)
  %61 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %62 = getelementptr inbounds %struct.Ui, %struct.Ui* %61, i32 0, i32 1
  %63 = load %struct.Dirty*, %struct.Dirty** %62, align 8, !tbaa !26
  %64 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %63, i32 0, i32 1
  %65 = load %struct.nish_array*, %struct.nish_array** %64, align 8, !tbaa !27
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %65, i64 0, i32 0
  %67 = load i64, i64* %66, align 8, !alias.scope !3, !noalias !4, !tbaa !28
  %68 = trunc i64 %67 to i32
  %69 = icmp eq i32 %68, 1
  call void @expect(i8* bitcast ({ i64, [32 x i8] }* @.str.99 to i8*), i1 %69)
  %70 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %71 = call i8* @Named.frame(%struct.Named* %70)
  call void @same(i8* bitcast ({ i64, [17 x i8] }* @.str.100 to i8*), i8* %71, i8* bitcast ({ i64, [16 x i8] }* @.str.96 to i8*))
  %72 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %73 = getelementptr inbounds %struct.Ui, %struct.Ui* %72, i32 0, i32 1
  %74 = load %struct.Dirty*, %struct.Dirty** %73, align 8, !tbaa !26
  %75 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %74, i32 0, i32 1
  %76 = load %struct.nish_array*, %struct.nish_array** %75, align 8, !tbaa !27
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %76, i64 0, i32 0
  %78 = load i64, i64* %77, align 8, !alias.scope !3, !noalias !4, !tbaa !28
  %79 = trunc i64 %78 to i32
  %80 = icmp eq i32 %79, 0
  call void @expect(i8* bitcast ({ i64, [29 x i8] }* @.str.101 to i8*), i1 %80)
  ret void
}

define internal void @redraws(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %c.addr = alloca %struct.Count*, align 8
  %gap.addr = alloca %struct.Signal$i32*, align 8
  %ink.addr = alloca %struct.Signal$i32*, align 8
  %other.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 4)
  %3 = bitcast i8* %2 to %struct.Count*
  %4 = getelementptr inbounds %struct.Count, %struct.Count* %3, i32 0, i32 0
  store i32 0, i32* %4, align 4, !tbaa !20
  store %struct.Count* %3, %struct.Count** %c.addr, align 8
  %5 = load %struct.Count*, %struct.Count** %c.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_ASKED, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = bitcast i8* %7 to %struct.Count**
  %9 = getelementptr inbounds %struct.Count*, %struct.Count** %8, i64 0
  store %struct.Count* %5, %struct.Count** %9, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %10 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 8)
  store %struct.Signal$i32* %10, %struct.Signal$i32** %gap.addr, align 8
  %11 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 1)
  store %struct.Signal$i32* %11, %struct.Signal$i32** %ink.addr, align 8
  %12 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %13)
  %15 = load %struct.Signal$i32*, %struct.Signal$i32** %gap.addr, align 8
  %16 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %15, i32 0, i32 0
  %17 = load %struct.Ref$i32*, %struct.Ref$i32** %16, align 8, !tbaa !24
  %18 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %14, %struct.Ref$i32* %17)
  %19 = load %struct.Signal$i32*, %struct.Signal$i32** %ink.addr, align 8
  %20 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %19, i32 0, i32 0
  %21 = load %struct.Ref$i32*, %struct.Ref$i32** %20, align 8, !tbaa !24
  %22 = call %struct.UiNode* @nish.UiNode.bindColor(%struct.UiNode* %18, %struct.Ref$i32* %21)
  %23 = call %struct.UiNode* @Named.as(%struct.Named* %12, i8* bitcast ({ i64, [4 x i8] }* @.str.5 to i8*), %struct.UiNode* %22)
  %24 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %25 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %26 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %25)
  %27 = call %struct.UiNode* @Named.as(%struct.Named* %24, i8* bitcast ({ i64, [6 x i8] }* @.str.38 to i8*), %struct.UiNode* %26)
  store %struct.UiNode* %27, %struct.UiNode** %other.addr, align 8
  %28 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %29 = getelementptr inbounds %struct.Ui, %struct.Ui* %28, i32 0, i32 1
  %30 = load %struct.Dirty*, %struct.Dirty** %29, align 8, !tbaa !26
  %31 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %30, i32 0, i32 13
  %32 = load i1, i1* %31, align 1, !tbaa !18
  br i1 %32, label %land.rhs, label %land.end

land.rhs:
  %33 = load %struct.Count*, %struct.Count** %c.addr, align 8
  %34 = getelementptr inbounds %struct.Count, %struct.Count* %33, i32 0, i32 0
  %35 = load i32, i32* %34, align 4, !tbaa !20
  %36 = icmp eq i32 %35, 0
  br label %land.end

land.end:
  %37 = phi i1 [ false, %entry ], [ %36, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [34 x i8] }* @.str.102 to i8*), i1 %37)
  %38 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %39 = call i8* @Named.frame(%struct.Named* %38)
  %40 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %41 = getelementptr inbounds %struct.Ui, %struct.Ui* %40, i32 0, i32 1
  %42 = load %struct.Dirty*, %struct.Dirty** %41, align 8, !tbaa !26
  %43 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %42, i32 0, i32 12
  store i32 1, i32* %43, align 4, !tbaa !29
  %44 = load %struct.Signal$i32*, %struct.Signal$i32** %gap.addr, align 8
  %45 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %44, i32 8)
  %46 = load %struct.Count*, %struct.Count** %c.addr, align 8
  %47 = getelementptr inbounds %struct.Count, %struct.Count* %46, i32 0, i32 0
  %48 = load i32, i32* %47, align 4, !tbaa !20
  %49 = icmp eq i32 %48, 0
  br i1 %49, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %50 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %51 = getelementptr inbounds %struct.Ui, %struct.Ui* %50, i32 0, i32 1
  %52 = load %struct.Dirty*, %struct.Dirty** %51, align 8, !tbaa !26
  %53 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %52, i32 0, i32 13
  %54 = load i1, i1* %53, align 1, !tbaa !18
  %55 = xor i1 %54, true
  br label %land.end.1

land.end.1:
  %56 = phi i1 [ false, %land.end ], [ %55, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [37 x i8] }* @.str.103 to i8*), i1 %56)
  %57 = load %struct.Signal$i32*, %struct.Signal$i32** %gap.addr, align 8
  %58 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %57, i32 20)
  %59 = load %struct.Signal$i32*, %struct.Signal$i32** %gap.addr, align 8
  %60 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %59, i32 24)
  %61 = load %struct.Signal$i32*, %struct.Signal$i32** %ink.addr, align 8
  %62 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %61, i32 2)
  %63 = load %struct.UiNode*, %struct.UiNode** %other.addr, align 8
  %64 = call %struct.UiNode* @nish.UiNode.color(%struct.UiNode* %63, i32 1)
  %65 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %64, i32 1)
  %66 = load %struct.Count*, %struct.Count** %c.addr, align 8
  %67 = getelementptr inbounds %struct.Count, %struct.Count* %66, i32 0, i32 0
  %68 = load i32, i32* %67, align 4, !tbaa !20
  %69 = icmp eq i32 %68, 1
  call void @expect(i8* bitcast ({ i64, [45 x i8] }* @.str.104 to i8*), i1 %69)
  %70 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %71 = call i8* @Named.frame(%struct.Named* %70)
  %72 = load %struct.Count*, %struct.Count** %c.addr, align 8
  %73 = getelementptr inbounds %struct.Count, %struct.Count* %72, i32 0, i32 0
  %74 = load i32, i32* %73, align 4, !tbaa !20
  %75 = icmp eq i32 %74, 1
  br i1 %75, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %76 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %77 = getelementptr inbounds %struct.Ui, %struct.Ui* %76, i32 0, i32 1
  %78 = load %struct.Dirty*, %struct.Dirty** %77, align 8, !tbaa !26
  %79 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %78, i32 0, i32 13
  %80 = load i1, i1* %79, align 1, !tbaa !18
  %81 = xor i1 %80, true
  br label %land.end.2

land.end.2:
  %82 = phi i1 [ false, %land.end.1 ], [ %81, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [22 x i8] }* @.str.105 to i8*), i1 %82)
  %83 = load %struct.Signal$i32*, %struct.Signal$i32** %ink.addr, align 8
  %84 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %83, i32 3)
  %85 = load %struct.Count*, %struct.Count** %c.addr, align 8
  %86 = getelementptr inbounds %struct.Count, %struct.Count* %85, i32 0, i32 0
  %87 = load i32, i32* %86, align 4, !tbaa !20
  %88 = icmp eq i32 %87, 2
  call void @expect(i8* bitcast ({ i64, [26 x i8] }* @.str.106 to i8*), i1 %88)
  ret void
}

define internal void @deep(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %leaf.addr = alloca %struct.UiNode*, align 8
  %top.addr = alloca %struct.UiNode*, align 8
  %i.addr = alloca i32, align 4
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %2 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %1, i8* bitcast ({ i64, [2 x i8] }* @.str.107 to i8*))
  store %struct.UiNode* %2, %struct.UiNode** %leaf.addr, align 8
  %3 = load %struct.UiNode*, %struct.UiNode** %leaf.addr, align 8
  store %struct.UiNode* %3, %struct.UiNode** %top.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = icmp slt i32 %4, 100000
  br i1 %5, label %for.body, label %for.end

for.body:
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %7 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %6)
  %8 = load %struct.UiNode*, %struct.UiNode** %top.addr, align 8
  %9 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %7, %struct.UiNode* %8)
  store %struct.UiNode* %9, %struct.UiNode** %top.addr, align 8
  br label %for.inc

for.inc:
  %10 = load i32, i32* %i.addr, align 4
  %11 = add nsw i32 %10, 1
  store i32 %11, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %12 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %13 = getelementptr inbounds %struct.Ui, %struct.Ui* %12, i32 0, i32 1
  %14 = load %struct.Dirty*, %struct.Dirty** %13, align 8, !tbaa !26
  call void @nish.Dirty.frame(%struct.Dirty* %14)
  %15 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %16 = getelementptr inbounds %struct.Ui, %struct.Ui* %15, i32 0, i32 1
  %17 = load %struct.Dirty*, %struct.Dirty** %16, align 8, !tbaa !26
  %18 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %17, i32 0, i32 2
  %19 = load %struct.nish_array*, %struct.nish_array** %18, align 8, !tbaa !30
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !28
  %22 = trunc i64 %21 to i32
  %23 = icmp eq i32 %22, 100001
  call void @expect(i8* bitcast ({ i64, [32 x i8] }* @.str.108 to i8*), i1 %23)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %0 = call i8* @nish_alloc_struct(i64 32)
  %1 = bitcast i8* %0 to %struct.Suite*
  call void @nish.Suite.constructor(%struct.Suite* %1, i8* bitcast ({ i64, [14 x i8] }* @.str.109 to i8*))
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
  call void @walks(%struct.Rt* %8)
  %9 = call i8* @nish_alloc_struct(i64 288)
  %10 = bitcast i8* %9 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %10)
  call void @nested(%struct.Rt* %10)
  %11 = call i8* @nish_alloc_struct(i64 288)
  %12 = bitcast i8* %11 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %12)
  call void @contents(%struct.Rt* %12)
  %13 = call i8* @nish_alloc_struct(i64 288)
  %14 = bitcast i8* %13 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %14)
  call void @sizes(%struct.Rt* %14)
  %15 = call i8* @nish_alloc_struct(i64 288)
  %16 = bitcast i8* %15 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %16)
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  %18 = call i8* @nish_alloc_struct(i64 288)
  %19 = bitcast i8* %18 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %19)
  %20 = call %struct.Ui* @nish.makeUi(%struct.Rt* %19)
  call void @foreign(%struct.Ui* %17, %struct.Ui* %20)
  %21 = call i8* @nish_alloc_struct(i64 288)
  %22 = bitcast i8* %21 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %22)
  call void @kinds(%struct.Rt* %22)
  %23 = call i8* @nish_alloc_struct(i64 288)
  %24 = bitcast i8* %23 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %24)
  call void @redraws(%struct.Rt* %24)
  %25 = call i8* @nish_alloc_struct(i64 288)
  %26 = bitcast i8* %25 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %26)
  call void @deep(%struct.Rt* %26)
  %27 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %28 = call i32 @nish.Suite.done(%struct.Suite* %27)
  ret i32 %28
}

define internal void @contents$arrow0(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %b) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %b, i32 1)
  ret void
}

define internal void @contents$arrow1(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %b) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.fontSize(%struct.UiNode* %b, i32 1)
  ret void
}

define internal void @contents$arrow2(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %b) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.text(%struct.UiNode* %b, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*))
  ret void
}

define internal void @contents$arrow3(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %b) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %b, i32 11)
  ret void
}

define internal void @contents$arrow4(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %b) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %b, i32 11)
  ret void
}

define internal void @contents$arrow5(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %b) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %b, i32 1)
  ret void
}

define internal void @contents$arrow6(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %b) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %b, i32 1)
  ret void
}

define internal void @sizes$arrow0(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %n, i32 20)
  ret void
}

define internal void @sizes$arrow1(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %n, i32 20)
  ret void
}

define internal void @sizes$arrow2(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %n, double 0x3FF0000000000000)
  ret void
}

define internal void @sizes$arrow3(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %n, double 0x0000000000000000)
  ret void
}

define internal void @box$fn.15.contents$arrow0(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %b, i8* noundef nonnull noalias readonly align 8 %want) #0 {
entry:
  %0 = call i8* @Named.frame(%struct.Named* %tree)
  call void @contents$arrow0(%struct.UiNode* %b)
  %1 = call i8* @Named.frame(%struct.Named* %tree)
  call void @same(i8* %name, i8* %1, i8* %want)
  ret void
}

define internal void @box$fn.15.contents$arrow1(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %b, i8* noundef nonnull noalias readonly align 8 %want) #0 {
entry:
  %0 = call i8* @Named.frame(%struct.Named* %tree)
  call void @contents$arrow1(%struct.UiNode* %b)
  %1 = call i8* @Named.frame(%struct.Named* %tree)
  call void @same(i8* %name, i8* %1, i8* %want)
  ret void
}

define internal void @box$fn.15.contents$arrow2(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %b, i8* noundef nonnull noalias readonly align 8 %want) #0 {
entry:
  %0 = call i8* @Named.frame(%struct.Named* %tree)
  call void @contents$arrow2(%struct.UiNode* %b)
  %1 = call i8* @Named.frame(%struct.Named* %tree)
  call void @same(i8* %name, i8* %1, i8* %want)
  ret void
}

define internal void @box$fn.15.contents$arrow3(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %b, i8* noundef nonnull noalias readonly align 8 %want) #0 {
entry:
  %0 = call i8* @Named.frame(%struct.Named* %tree)
  call void @contents$arrow3(%struct.UiNode* %b)
  %1 = call i8* @Named.frame(%struct.Named* %tree)
  call void @same(i8* %name, i8* %1, i8* %want)
  ret void
}

define internal void @box$fn.15.contents$arrow4(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %b, i8* noundef nonnull noalias readonly align 8 %want) #0 {
entry:
  %0 = call i8* @Named.frame(%struct.Named* %tree)
  call void @contents$arrow4(%struct.UiNode* %b)
  %1 = call i8* @Named.frame(%struct.Named* %tree)
  call void @same(i8* %name, i8* %1, i8* %want)
  ret void
}

define internal void @box$fn.15.contents$arrow5(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %b, i8* noundef nonnull noalias readonly align 8 %want) #0 {
entry:
  %0 = call i8* @Named.frame(%struct.Named* %tree)
  call void @contents$arrow5(%struct.UiNode* %b)
  %1 = call i8* @Named.frame(%struct.Named* %tree)
  call void @same(i8* %name, i8* %1, i8* %want)
  ret void
}

define internal void @box$fn.15.contents$arrow6(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %b, i8* noundef nonnull noalias readonly align 8 %want) #0 {
entry:
  %0 = call i8* @Named.frame(%struct.Named* %tree)
  call void @contents$arrow6(%struct.UiNode* %b)
  %1 = call i8* @Named.frame(%struct.Named* %tree)
  call void @same(i8* %name, i8* %1, i8* %want)
  ret void
}

define internal void @box$fn.12.sizes$arrow0(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %b, i8* noundef nonnull noalias readonly align 8 %want) #0 {
entry:
  %0 = call i8* @Named.frame(%struct.Named* %tree)
  call void @sizes$arrow0(%struct.UiNode* %b)
  %1 = call i8* @Named.frame(%struct.Named* %tree)
  call void @same(i8* %name, i8* %1, i8* %want)
  ret void
}

define internal void @box$fn.12.sizes$arrow1(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %b, i8* noundef nonnull noalias readonly align 8 %want) #0 {
entry:
  %0 = call i8* @Named.frame(%struct.Named* %tree)
  call void @sizes$arrow1(%struct.UiNode* %b)
  %1 = call i8* @Named.frame(%struct.Named* %tree)
  call void @same(i8* %name, i8* %1, i8* %want)
  ret void
}

define internal void @box$fn.12.sizes$arrow2(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %b, i8* noundef nonnull noalias readonly align 8 %want) #0 {
entry:
  %0 = call i8* @Named.frame(%struct.Named* %tree)
  call void @sizes$arrow2(%struct.UiNode* %b)
  %1 = call i8* @Named.frame(%struct.Named* %tree)
  call void @same(i8* %name, i8* %1, i8* %want)
  ret void
}

define internal void @box$fn.12.sizes$arrow3(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %b, i8* noundef nonnull noalias readonly align 8 %want) #0 {
entry:
  %0 = call i8* @Named.frame(%struct.Named* %tree)
  call void @sizes$arrow3(%struct.UiNode* %b)
  %1 = call i8* @Named.frame(%struct.Named* %tree)
  call void @same(i8* %name, i8* %1, i8* %want)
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

!llvm.module.flags = !{!31, !32, !33, !34, !35}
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
!14 = !{!"double", !6, i64 0}
!15 = !{!"i32", !6, i64 0}
!16 = !{!"i1", !6, i64 0}
!17 = !{!"Dirty", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !13, i64 64, !13, i64 72, !14, i64 80, !14, i64 88, !15, i64 96, !16, i64 100, !16, i64 101, !16, i64 102, !16, i64 103}
!18 = !{!17, !16, i64 100}
!19 = !{!"Count", !15, i64 0}
!20 = !{!19, !15, i64 0}
!21 = !{!"Text", !13, i64 0, !15, i64 8}
!22 = !{!21, !13, i64 0}
!23 = !{!"Signal$i32", !13, i64 0}
!24 = !{!23, !13, i64 0}
!25 = !{!"Ui", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !15, i64 64, !15, i64 68, !14, i64 72, !16, i64 80, !13, i64 88, !13, i64 96, !13, i64 104, !13, i64 112, !13, i64 120, !13, i64 128, !13, i64 136, !13, i64 144, !13, i64 152}
!26 = !{!25, !13, i64 8}
!27 = !{!17, !13, i64 8}
!28 = !{!9, !7, i64 0}
!29 = !{!17, !15, i64 96}
!30 = !{!17, !13, i64 16}
!31 = !{i32 8, !"cf-protection-branch", i32 1}
!32 = !{i32 8, !"cf-protection-return", i32 1}
!33 = !{i32 8, !"branch-target-enforcement", i32 1}
!34 = !{i32 8, !"sign-return-address", i32 1}
!35 = !{i32 4, !"probe-stack", !"inline-asm"}
