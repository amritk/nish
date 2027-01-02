%struct.Stage = type { %struct.Ui*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode* }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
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
%struct.Signal$f64 = type { %struct.Ref$f64* }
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
@.str.0 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c": got '\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"', want '\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"'\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"n\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"page\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"flexCol()\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"n:layout\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"flexRowReverse()\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"flexColReverse()\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"flexRow()\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"flexWrap()\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"flexWrapReverse()\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"flexNowrap()\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"justifyEnd()\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"justifyCenter()\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"justifyBetween()\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"justifyAround()\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"justifyEvenly()\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"justifyStart()\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"itemsStart()\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"itemsEnd()\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"itemsCenter()\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"itemsBaseline()\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"itemsStretch()\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"contentStart()\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"contentEnd()\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"contentCenter()\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"contentBetween()\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"contentAround()\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"contentEvenly()\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"contentStretch()\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"gapX(3)\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"gapY(4)\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"paddingLeft(3)\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"n:layout page:layout\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"paddingTop(3)\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"paddingRight(3)\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"paddingBottom(3)\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"border(2)\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"borderLeft(3)\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"borderTop(3)\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"borderRight(3)\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"borderBottom(3)\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"selfStart()\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"selfEnd()\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"selfCenter()\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"selfBaseline()\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"selfStretch()\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"selfAuto()\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"margin(2)\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"marginLeft(3)\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"marginTop(3)\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"marginRight(3)\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"marginBottom(3)\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"marginLeftAuto()\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"marginTopAuto()\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"marginRightAuto()\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"marginBottomAuto()\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"margin(1)\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"marginAuto()\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"minWidth(5)\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"minWidthPct(5)\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"minWidthAuto()\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"minHeight(5)\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"minHeightPct(5)\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"minHeightAuto()\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"maxWidth(500)\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"maxWidthPct(90)\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"maxWidthNone()\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"maxHeight(500)\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"maxHeightPct(90)\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"maxHeightNone()\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"aspectRatio(2)\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"absolute()\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"left(1)\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"top(1)\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"right(1)\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"bottom(1)\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"leftAuto()\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"topAuto()\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"rightAuto()\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"bottomAuto()\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"relative()\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"shrink(0)\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"widthPct(50)\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"widthAuto()\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"heightPct(50)\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"heightAuto()\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"basis(9)\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"basisPct(9)\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"basisAuto()\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"none of them made a graph node\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"ab cd\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"next\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"basis\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"width\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"height\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"minWidth\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"minHeight\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"maxWidth\00" }, align 8
@.str.103 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"maxHeight\00" }, align 8
@.str.104 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"gap\00" }, align 8
@.str.105 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"gapX\00" }, align 8
@.str.106 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"gapY\00" }, align 8
@.str.107 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"padding\00" }, align 8
@.str.108 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"paddingLeft\00" }, align 8
@.str.109 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"paddingTop\00" }, align 8
@.str.110 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"paddingRight\00" }, align 8
@.str.111 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"paddingBottom\00" }, align 8
@.str.112 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"border\00" }, align 8
@.str.113 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"borderLeft\00" }, align 8
@.str.114 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"borderTop\00" }, align 8
@.str.115 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"borderRight\00" }, align 8
@.str.116 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"borderBottom\00" }, align 8
@.str.117 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"margin\00" }, align 8
@.str.118 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"marginLeft\00" }, align 8
@.str.119 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"marginTop\00" }, align 8
@.str.120 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"marginRight\00" }, align 8
@.str.121 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"marginBottom\00" }, align 8
@.str.122 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"left\00" }, align 8
@.str.123 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"top\00" }, align 8
@.str.124 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"right\00" }, align 8
@.str.125 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"bottom\00" }, align 8
@.str.126 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"grow\00" }, align 8
@.str.127 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"shrink\00" }, align 8
@.str.128 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"basisPct\00" }, align 8
@.str.129 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"widthPct\00" }, align 8
@.str.130 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"heightPct\00" }, align 8
@.str.131 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"minWidthPct\00" }, align 8
@.str.132 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"minHeightPct\00" }, align 8
@.str.133 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"maxWidthPct\00" }, align 8
@.str.134 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"maxHeightPct\00" }, align 8
@.str.135 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"aspectRatio\00" }, align 8
@.str.136 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"flow\00" }, align 8
@.str.137 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"wrap\00" }, align 8
@.str.138 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"justify\00" }, align 8
@.str.139 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"items\00" }, align 8
@.str.140 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"content\00" }, align 8
@.str.141 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"self\00" }, align 8
@.str.142 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"absolute: the next node is below it\00" }, align 8
@.str.143 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"absolute: then it takes no room\00" }, align 8
@.str.144 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"absolute: and takes it again\00" }, align 8
@.str.145 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"the percentage replaces the pixels\00" }, align 8
@.str.146 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"and ended their binding\00" }, align 8
@.str.147 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"its own goes on\00" }, align 8
@.str.148 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"pixels by hand replace the percentage\00" }, align 8
@.str.149 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a length below 0 is none\00" }, align 8
@.str.150 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"and moves nothing\00" }, align 8
@.str.151 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"nor does what is not a number\00" }, align 8
@.str.152 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a grow without end still shares\00" }, align 8
@.str.153 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"ui_bind_styles\00" }, align 8
@.str.154 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" marks\00" }, align 8
@.str.155 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c" again marks nothing\00" }, align 8
@.str.156 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.157 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c": a binding starts at \00" }, align 8
@.str.158 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c": and follows to \00" }, align 8
@.str.159 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c": which is somewhere else\00" }, align 8
@.str.160 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.161 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c" is its keyword\00" }, align 8
@.str.162 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c" is not the one before\00" }, align 8
@.str.163 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c": none was refused\00" }, align 8
@.str.164 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c" is refused\00" }, align 8
@.str.165 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c": so is -1\00" }, align 8
@.str.166 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c": and both leave it as it was\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare void @nish.Rt.constructor(%struct.Rt* noundef nonnull noalias align 8 dereferenceable(288) nocapture) #0
declare void @nish.Rt.addColumns(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Rt.addStore(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.claim(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.freeListOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.Rt.node(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Rt.slotOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef i32 @nish.Rt.kindOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef i32 @nish.Rt.storeOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef i32 @nish.Rt.genOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare void @nish.Rt.adopt(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Rt.canChange(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #3
declare noundef zeroext i1 @nish.Rt.computing(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #3
declare noundef zeroext i1 @nish.Rt.live(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Rt.link(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Rt.stamp(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Rt.stamped(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef i32 @nish.Rt.takeLink(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #2
declare noundef i32 @nish.Rt.unlink(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.unwatched(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.purge(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.propagate(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Rt.isReadThisRun(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #4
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
declare noundef zeroext i1 @nish.Rt.writable(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #3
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
declare noundef i32 @nish.Rt.room(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #3
declare noundef zeroext i1 @nish.Rt.close(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #0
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
declare noundef double @nish.UiNode.inset(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef double @nish.UiNode.edge(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.checked(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.pressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.text(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.child(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.topmost(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #4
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
declare noundef zeroext i1 @nish.UiNode.isFixed(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef double @nish.UiNode.x(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef double @nish.UiNode.y(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef double @nish.UiNode.w(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef double @nish.UiNode.h(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef i32 @nish.UiNode.glyphs(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef i8 @nish.UiNode.glyph(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef align 8 %struct.TextLines* @nish.UiNode.lines(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef) #0
declare noundef nonnull align 8 i8* @nish.UiNode.shown(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare void @Named.constructor(%struct.Named* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @Named.as(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 i8* @Named.marked(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef nonnull align 8 i8* @Named.frame(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef nonnull align 8 i8* @Named.list(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$bool* @nish.signal$bool(%struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext) #2
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$i32* @nish.signal$i32(%struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$f64* @nish.signal$f64(%struct.Rt* noundef nonnull align 8 dereferenceable(288), double noundef) #2
declare void @Name.constructor(%struct.Name* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.TextBuf.constructor(%struct.TextBuf* noundef nonnull noalias align 8 dereferenceable(16) nocapture) #2
declare void @nish.TextBuf.clear(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #2
declare noundef zeroext i1 @nish.TextBuf.take(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.TextBuf.edited(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #3
declare void @nish.TextBuf.ensure(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TextBuf.fits(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare void @nish.TextBuf.poke(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8 noundef) #2
declare void @nish.TextBuf.write(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.TextBuf.put(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i8 noundef) #0
declare void @nish.TextBuf.str(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.TextBuf.i32(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare void @nish.TextBuf.f64(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, double noundef) #0
declare void @nish.TextBuf.text(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef i8 @nish.TextBuf.byte(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #3
declare void @nish.TextBuf.shift(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.TextBuf.isEdge(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.TextBuf.splice(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare noundef zeroext i1 @nish.TextBuf.spliceBytes(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 i8* @nish.TextBuf.toStr(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.TextBuf.moveOut(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #2
declare void @nish.Bound.constructor(%struct.Bound* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16)) #2
declare void @nish.Face.constructor(%struct.Face* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72)) #2
declare noundef align 8 %struct.GlyphAtlas* @nish.Face.atlas(%struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture, double noundef, i32 noundef) #0
declare void @nish.Picture.constructor(%struct.Picture* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.place(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #2
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.round(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef) #2
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.corners(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #2
declare void @nish.NodeStates.constructor(%struct.NodeStates* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext) #2
declare void @nish.Ref$i32.constructor(%struct.Ref$i32* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Ref$i32.live(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef i32 @nish.Ref$i32.get(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef i32 @nish.Ref$i32.peek(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$i32.dispose(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$f64.constructor(%struct.Ref$f64* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Ref$f64.live(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef double @nish.Ref$f64.get(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Ref$f64.peek(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i64, i64 } @nish.Ref$f64.read(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$f64.dispose(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$bool.constructor(%struct.Ref$bool* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Ref$bool.live(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef zeroext i1 @nish.Ref$bool.get(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.peek(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$bool.read(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.dispose(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.TextLines.read(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32), i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.TextLines.open(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32)) #0
declare void @nish.TextLines.byte(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TextLines.isFor(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #3
declare noundef i8 @nish.TextLines.held(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #3
declare noundef double @nish.TextLines.overhang(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #3
declare void @nish.TextLines.close(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture) #0
declare void @nish.TextLines.fit(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, double noundef, double noundef, i32 noundef) #0
declare noundef i32 @nish.TextLines.count(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #3
declare noundef i32 @nish.TextLines.start(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextLines.glyph(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #3
declare noundef double @nish.TextLines.x(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #3
declare void @nish.TextLines.seek(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, double noundef, i32 noundef, i32 noundef, double noundef) #0
declare void @nish.TextLines.place(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, double noundef) #0
declare noundef i32 @nish.TextLines.bytesOf(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef) #4
declare void @nish.TextLines.expect(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare void @nish.TextLines.add(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare void @nish.TextLines.drop(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture) #0
declare noundef zeroext i1 @nish.TextLines.breaks(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextLines.after(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #3
declare noundef i32 @nish.TextLines.line(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, double noundef) #2
declare noundef i32 @nish.TextLines.narrowest(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #4
declare noundef i32 @nish.TextLines.tail(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #4
declare void @nish.TextLines.show(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare void @nish.TextLines.cut(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, double noundef) #0
declare void @nish.Font.constructor(%struct.Font* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef i32 @nish.Font.glyphOf(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #4
declare noundef i32 @nish.Font.narrowGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #4
declare noundef i32 @nish.Font.wideGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #4
declare noundef i32 @nish.Font.advance(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.kern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #4
declare noundef nonnull align 8 dereferenceable(16) %struct.nish_result.bool.str* @nish.Font.outline(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef i32 @nish.Font.bearing(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.record(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.located(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Font.part(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef zeroext i1 @nish.Font.simple(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef double @nish.Font.step(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Font.composite(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef nonnull align 8 i8* @nish.Font.open(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare noundef align 8 %struct.Table* @nish.Font.table(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #2
declare noundef zeroext i1 @nish.Font.openMap(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare noundef zeroext i1 @nish.Font.openGpos(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare noundef i32 @nish.Font.language(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Font.openLookup(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Font.openKern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare noundef i32 @nish.Font.entry(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8) #3
declare void @nish.Outline.clear(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #2
declare noundef double @nish.Outline.x(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare noundef double @nish.Outline.y(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Outline.isOn(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare noundef i32 @nish.Outline.end(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare void @nish.Outline.point(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef i32 @nish.Outline.flag(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare void @nish.Outline.place(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef) #2
declare void @nish.Outline.close(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare void @nish.Table.constructor(%struct.Table* noundef nonnull noalias align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Signal$bool.constructor(%struct.Signal$bool* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef zeroext i1 @nish.Signal$bool.get(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef zeroext i1 @nish.Signal$bool.peek(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef zeroext i1 @nish.Signal$bool.set(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Signal$bool.dispose(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.GlyphAtlas.constructor(%struct.GlyphAtlas* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72), double noundef) #2
declare noundef double @nish.GlyphAtlas.size(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #3
declare noundef i32 @nish.GlyphAtlas.rows(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #3
declare noundef i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.x(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.y(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.width(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.height(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.left(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.top(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare void @nish.GlyphAtlas.clean(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture) #2
declare void @nish.GlyphAtlas.reset(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, double noundef) #0
declare void @nish.GlyphAtlas.blank(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #2
declare noundef i32 @nish.GlyphAtlas.room(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.shelf(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.GlyphAtlas.strip(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.GlyphAtlas.copy(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.put(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Coverage.at(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Coverage.open(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare noundef zeroext i1 @nish.Coverage.line(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.Coverage.span(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, double noundef, double noundef, double noundef, i32 noundef) #0
declare void @nish.Coverage.close(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #2
declare void @nish.Dirty.constructor(%struct.Dirty* noundef nonnull noalias align 8 dereferenceable(104) nocapture, %struct.Layout* noundef nonnull align 8 dereferenceable(168)) #2
declare noundef zeroext i1 @nish.Dirty.content(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Dirty.size(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Dirty.paint(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare void @nish.Dirty.shift(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare void @nish.Dirty.afterLayout(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #2
declare void @nish.Dirty.ask(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #2
declare void @nish.Dirty.frame(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare noundef double @nish.Dirty.tall(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef zeroext i1 @nish.Dirty.settle(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Dirty.layout(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Dirty.repaint(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture) #0
declare void @nish.Layout.constructor(%struct.Layout* noundef nonnull noalias align 8 dereferenceable(168) nocapture) #2
declare noundef i32 @nish.Layout.add(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef double @nish.Layout.length(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.put(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef i32 @nish.Layout.choice(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.choose(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isSeen(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.isFixed(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.isApart(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare void @nish.Layout.resize(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.box(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Layout.forget(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef zeroext i1 @nish.Layout.isLaidOut(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.isDone(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare void @nish.Layout.begin(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #2
declare void @nish.Layout.run(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare void @nish.Layout.shift(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.inside(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef double @nish.Layout.tall(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef double @nish.Layout.got(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Layout.keep(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.pixels(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #3
declare noundef double @nish.Layout.before(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare noundef double @nish.Layout.edges(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare noundef double @nish.Layout.margin(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare noundef double @nish.Layout.inset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare noundef double @nish.Layout.margins(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.Layout.autoMargins(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare noundef double @nish.Layout.clamp(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef, double noundef) #3
declare noundef zeroext i1 @nish.Layout.isRow(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.isBack(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.isOneLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.inFlow(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef i32 @nish.Layout.alignOf(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef zeroext i1 @nish.Layout.stretches(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(96) %struct.Frame* @nish.Layout.enter(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare void @nish.Layout.leave(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #2
declare noundef double @nish.Layout.widthIn(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #2
declare noundef double @nish.Layout.fit(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #2
declare noundef double @nish.Layout.byRatio(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #3
declare noundef double @nish.Layout.contentHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #2
declare noundef double @nish.Layout.heightAt(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, double noundef, i1 noundef zeroext) #2
declare void @nish.Layout.answerWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #2
declare void @nish.Layout.answerHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef, double noundef) #0
declare void @nish.Layout.drain(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.Layout.advance(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.Layout.ask(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef) #0
declare noundef double @nish.Layout.imageHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #3
declare noundef double @nish.Layout.imageWidth(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #3
declare void @nish.Layout.sumWidths(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.Layout.sumColumns(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef double @nish.Layout.share(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef double @nish.Layout.givenHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #3
declare void @nish.Layout.flow(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef zeroext i1 @nish.Layout.sizeItems(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare noundef double @nish.Layout.itemWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef zeroext i1 @nish.Layout.sizeItem(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef double @nish.Layout.within(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #3
declare noundef double @nish.Layout.leastOf(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef double @nish.Layout.lineLimit(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #3
declare void @nish.Layout.breakLines(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.endLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Layout.lineEnd(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.flexLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Layout.flexLine(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef double @nish.Layout.weight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #3
declare noundef zeroext i1 @nish.Layout.sizeAcross(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef double @nish.Layout.itemHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef zeroext i1 @nish.Layout.isOnBaseline(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #3
declare noundef zeroext i1 @nish.Layout.isFirm(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #3
declare void @nish.Layout.findShared(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef double @nish.Layout.sizeLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.spread(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, i32 noundef, i1 noundef zeroext) #2
declare void @nish.Layout.alignLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext, double noundef) #0
declare void @nish.Layout.alignMain(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare void @nish.Layout.alignCross(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #0
declare noundef double @nish.Layout.offset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, i1 noundef zeroext) #1
declare void @nish.Layout.findBaseline(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.settleAll(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.settle(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Layout.settleAbsolute(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare void @nish.Layout.sizeApart(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef double @nish.Layout.between(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #3
declare noundef double @nish.Layout.absoluteAt(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #2
declare void @nish.Layout.sizeTop(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Layout.snapAll(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare void @nish.Layout.snap(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #2
declare noundef double @nish.Layout.snapped(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, double noundef) #3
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
declare noundef zeroext i1 @nish.Store$$Binding$i32.mine(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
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
declare noundef zeroext i1 @nish.Store$$Binding$f64.mine(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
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
declare noundef zeroext i1 @nish.Store$$Binding$bool.mine(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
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
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.mine(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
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
declare noundef i32 @nish.Signal$i32.peek(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef zeroext i1 @nish.Signal$i32.set(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Signal$i32.dispose(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Signal$$Theme.constructor(%struct.Signal$$Theme* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$$Theme* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Signal$$Theme.get(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Signal$$Theme.peek(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef zeroext i1 @nish.Signal$$Theme.set(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture, %struct.Theme* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Signal$$Theme.dispose(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Ref$$Theme.constructor(%struct.Ref$$Theme* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.Theme* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef zeroext i1 @nish.Ref$$Theme.live(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Ref$$Theme.get(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Ref$$Theme.peek(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$Theme.en$Stale* @nish.Ref$$Theme.read(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$Theme.dispose(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Theme.constructor(%struct.Theme* noundef nonnull noalias align 8 dereferenceable(184) nocapture) #2
declare noundef i32 @nish.Theme.spacing(%struct.Theme* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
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
declare noundef zeroext i1 @nish.Pace.isAway(%struct.Pace* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #3
declare void @nish.Pace.move(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #2
declare void @nish.Pace.lift(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #2
declare noundef zeroext i1 @nish.Pace.isAlong(%struct.Pace* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #3
declare void @nish.Pace.keep(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef) #2
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.box(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.of(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef zeroext i1 @nish.Sides.has(%struct.Sides* noundef nonnull readonly align 8 dereferenceable(32) nocapture, double noundef, double noundef) #3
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
declare noundef align 8 %struct.UiNode* @nish.Focus.node(%struct.Focus* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #3
declare noundef zeroext i1 @nish.Focus.focus(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Focus.blur(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Focus.next(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Focus.previous(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare void @nish.Focus.take(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef align 8) #0
declare noundef zeroext i1 @nish.Focus.place(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Focus.step(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, i1 noundef zeroext) #0
declare noundef align 8 %struct.UiNode* @nish.Focus.nearest(%struct.Focus* noundef nonnull readonly align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef readonly align 8 nocapture, i1 noundef zeroext) #3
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
declare void @nish.Signal$f64.constructor(%struct.Signal$f64* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef double @nish.Signal$f64.get(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef double @nish.Signal$f64.peek(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef zeroext i1 @nish.Signal$f64.set(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture, double noundef) #0
declare noundef zeroext i1 @nish.Signal$f64.dispose(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #6
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #2
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2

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

define internal void @marks(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %nodes.addr = alloca i32, align 4
  %n.addr = alloca %struct.UiNode*, align 8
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
  %11 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %10, i32 100)
  %12 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %11, i32 80)
  store %struct.UiNode* %12, %struct.UiNode** %n.addr, align 8
  %13 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %14 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %15 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %14)
  %16 = call %struct.UiNode* @Named.as(%struct.Named* %13, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), %struct.UiNode* %15)
  %17 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %18 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %16, %struct.UiNode* %17)
  %19 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %20 = call i8* @Named.frame(%struct.Named* %19)
  %21 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %22 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.12.marks$arrow0(%struct.Named* %21, i8* bitcast ({ i64, [10 x i8] }* @.str.5 to i8*), %struct.UiNode* %22, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %23 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %24 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.12.marks$arrow1(%struct.Named* %23, i8* bitcast ({ i64, [17 x i8] }* @.str.7 to i8*), %struct.UiNode* %24, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %25 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %26 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.12.marks$arrow2(%struct.Named* %25, i8* bitcast ({ i64, [17 x i8] }* @.str.8 to i8*), %struct.UiNode* %26, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %27 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %28 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.12.marks$arrow3(%struct.Named* %27, i8* bitcast ({ i64, [10 x i8] }* @.str.9 to i8*), %struct.UiNode* %28, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %29 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %30 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.12.marks$arrow4(%struct.Named* %29, i8* bitcast ({ i64, [11 x i8] }* @.str.10 to i8*), %struct.UiNode* %30, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %31 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %32 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.12.marks$arrow5(%struct.Named* %31, i8* bitcast ({ i64, [18 x i8] }* @.str.11 to i8*), %struct.UiNode* %32, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %33 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %34 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.12.marks$arrow6(%struct.Named* %33, i8* bitcast ({ i64, [13 x i8] }* @.str.12 to i8*), %struct.UiNode* %34, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %35 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %36 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.12.marks$arrow7(%struct.Named* %35, i8* bitcast ({ i64, [13 x i8] }* @.str.13 to i8*), %struct.UiNode* %36, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %37 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %38 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.12.marks$arrow8(%struct.Named* %37, i8* bitcast ({ i64, [16 x i8] }* @.str.14 to i8*), %struct.UiNode* %38, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %39 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %40 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.12.marks$arrow9(%struct.Named* %39, i8* bitcast ({ i64, [17 x i8] }* @.str.15 to i8*), %struct.UiNode* %40, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %41 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %42 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow10(%struct.Named* %41, i8* bitcast ({ i64, [16 x i8] }* @.str.16 to i8*), %struct.UiNode* %42, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %43 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %44 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow11(%struct.Named* %43, i8* bitcast ({ i64, [16 x i8] }* @.str.17 to i8*), %struct.UiNode* %44, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %45 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %46 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow12(%struct.Named* %45, i8* bitcast ({ i64, [15 x i8] }* @.str.18 to i8*), %struct.UiNode* %46, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %47 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %48 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow13(%struct.Named* %47, i8* bitcast ({ i64, [13 x i8] }* @.str.19 to i8*), %struct.UiNode* %48, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %49 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %50 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow14(%struct.Named* %49, i8* bitcast ({ i64, [11 x i8] }* @.str.20 to i8*), %struct.UiNode* %50, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %51 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %52 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow15(%struct.Named* %51, i8* bitcast ({ i64, [14 x i8] }* @.str.21 to i8*), %struct.UiNode* %52, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %53 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %54 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow16(%struct.Named* %53, i8* bitcast ({ i64, [16 x i8] }* @.str.22 to i8*), %struct.UiNode* %54, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %55 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %56 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow17(%struct.Named* %55, i8* bitcast ({ i64, [15 x i8] }* @.str.23 to i8*), %struct.UiNode* %56, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %57 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %58 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow18(%struct.Named* %57, i8* bitcast ({ i64, [15 x i8] }* @.str.24 to i8*), %struct.UiNode* %58, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %59 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %60 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow19(%struct.Named* %59, i8* bitcast ({ i64, [13 x i8] }* @.str.25 to i8*), %struct.UiNode* %60, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %61 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %62 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow20(%struct.Named* %61, i8* bitcast ({ i64, [16 x i8] }* @.str.26 to i8*), %struct.UiNode* %62, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %63 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %64 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow21(%struct.Named* %63, i8* bitcast ({ i64, [17 x i8] }* @.str.27 to i8*), %struct.UiNode* %64, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %65 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %66 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow22(%struct.Named* %65, i8* bitcast ({ i64, [16 x i8] }* @.str.28 to i8*), %struct.UiNode* %66, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %67 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %68 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow23(%struct.Named* %67, i8* bitcast ({ i64, [16 x i8] }* @.str.29 to i8*), %struct.UiNode* %68, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %69 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %70 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow24(%struct.Named* %69, i8* bitcast ({ i64, [17 x i8] }* @.str.30 to i8*), %struct.UiNode* %70, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %71 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %72 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow25(%struct.Named* %71, i8* bitcast ({ i64, [8 x i8] }* @.str.31 to i8*), %struct.UiNode* %72, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %73 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %74 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow26(%struct.Named* %73, i8* bitcast ({ i64, [8 x i8] }* @.str.32 to i8*), %struct.UiNode* %74, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %75 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %76 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow27(%struct.Named* %75, i8* bitcast ({ i64, [15 x i8] }* @.str.33 to i8*), %struct.UiNode* %76, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %77 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %78 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow28(%struct.Named* %77, i8* bitcast ({ i64, [14 x i8] }* @.str.35 to i8*), %struct.UiNode* %78, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %79 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %80 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow29(%struct.Named* %79, i8* bitcast ({ i64, [16 x i8] }* @.str.36 to i8*), %struct.UiNode* %80, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %81 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %82 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow30(%struct.Named* %81, i8* bitcast ({ i64, [17 x i8] }* @.str.37 to i8*), %struct.UiNode* %82, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %83 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %84 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow31(%struct.Named* %83, i8* bitcast ({ i64, [10 x i8] }* @.str.38 to i8*), %struct.UiNode* %84, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %85 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %86 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow32(%struct.Named* %85, i8* bitcast ({ i64, [14 x i8] }* @.str.39 to i8*), %struct.UiNode* %86, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %87 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %88 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow33(%struct.Named* %87, i8* bitcast ({ i64, [13 x i8] }* @.str.40 to i8*), %struct.UiNode* %88, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %89 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %90 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow34(%struct.Named* %89, i8* bitcast ({ i64, [15 x i8] }* @.str.41 to i8*), %struct.UiNode* %90, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %91 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %92 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow35(%struct.Named* %91, i8* bitcast ({ i64, [16 x i8] }* @.str.42 to i8*), %struct.UiNode* %92, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %93 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %94 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow36(%struct.Named* %93, i8* bitcast ({ i64, [12 x i8] }* @.str.43 to i8*), %struct.UiNode* %94, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %95 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %96 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow37(%struct.Named* %95, i8* bitcast ({ i64, [10 x i8] }* @.str.44 to i8*), %struct.UiNode* %96, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %97 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %98 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow38(%struct.Named* %97, i8* bitcast ({ i64, [13 x i8] }* @.str.45 to i8*), %struct.UiNode* %98, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %99 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %100 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow39(%struct.Named* %99, i8* bitcast ({ i64, [15 x i8] }* @.str.46 to i8*), %struct.UiNode* %100, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %101 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %102 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow40(%struct.Named* %101, i8* bitcast ({ i64, [14 x i8] }* @.str.47 to i8*), %struct.UiNode* %102, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %103 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %104 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow41(%struct.Named* %103, i8* bitcast ({ i64, [11 x i8] }* @.str.48 to i8*), %struct.UiNode* %104, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %105 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %106 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow42(%struct.Named* %105, i8* bitcast ({ i64, [10 x i8] }* @.str.49 to i8*), %struct.UiNode* %106, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %107 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %108 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow43(%struct.Named* %107, i8* bitcast ({ i64, [14 x i8] }* @.str.50 to i8*), %struct.UiNode* %108, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %109 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %110 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow44(%struct.Named* %109, i8* bitcast ({ i64, [13 x i8] }* @.str.51 to i8*), %struct.UiNode* %110, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %111 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %112 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow45(%struct.Named* %111, i8* bitcast ({ i64, [15 x i8] }* @.str.52 to i8*), %struct.UiNode* %112, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %113 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %114 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow46(%struct.Named* %113, i8* bitcast ({ i64, [16 x i8] }* @.str.53 to i8*), %struct.UiNode* %114, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %115 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %116 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow47(%struct.Named* %115, i8* bitcast ({ i64, [17 x i8] }* @.str.54 to i8*), %struct.UiNode* %116, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %117 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %118 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow48(%struct.Named* %117, i8* bitcast ({ i64, [16 x i8] }* @.str.55 to i8*), %struct.UiNode* %118, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %119 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %120 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow49(%struct.Named* %119, i8* bitcast ({ i64, [18 x i8] }* @.str.56 to i8*), %struct.UiNode* %120, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %121 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %122 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow50(%struct.Named* %121, i8* bitcast ({ i64, [19 x i8] }* @.str.57 to i8*), %struct.UiNode* %122, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %123 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %124 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow51(%struct.Named* %123, i8* bitcast ({ i64, [10 x i8] }* @.str.58 to i8*), %struct.UiNode* %124, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %125 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %126 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow52(%struct.Named* %125, i8* bitcast ({ i64, [13 x i8] }* @.str.59 to i8*), %struct.UiNode* %126, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %127 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %128 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow53(%struct.Named* %127, i8* bitcast ({ i64, [12 x i8] }* @.str.60 to i8*), %struct.UiNode* %128, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %129 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %130 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow54(%struct.Named* %129, i8* bitcast ({ i64, [15 x i8] }* @.str.61 to i8*), %struct.UiNode* %130, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %131 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %132 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow55(%struct.Named* %131, i8* bitcast ({ i64, [15 x i8] }* @.str.62 to i8*), %struct.UiNode* %132, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %133 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %134 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow56(%struct.Named* %133, i8* bitcast ({ i64, [13 x i8] }* @.str.63 to i8*), %struct.UiNode* %134, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %135 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %136 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow57(%struct.Named* %135, i8* bitcast ({ i64, [16 x i8] }* @.str.64 to i8*), %struct.UiNode* %136, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %137 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %138 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow58(%struct.Named* %137, i8* bitcast ({ i64, [16 x i8] }* @.str.65 to i8*), %struct.UiNode* %138, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %139 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %140 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow59(%struct.Named* %139, i8* bitcast ({ i64, [14 x i8] }* @.str.66 to i8*), %struct.UiNode* %140, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %141 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %142 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow60(%struct.Named* %141, i8* bitcast ({ i64, [16 x i8] }* @.str.67 to i8*), %struct.UiNode* %142, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %143 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %144 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow61(%struct.Named* %143, i8* bitcast ({ i64, [15 x i8] }* @.str.68 to i8*), %struct.UiNode* %144, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %145 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %146 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow62(%struct.Named* %145, i8* bitcast ({ i64, [15 x i8] }* @.str.69 to i8*), %struct.UiNode* %146, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %147 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %148 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow63(%struct.Named* %147, i8* bitcast ({ i64, [17 x i8] }* @.str.70 to i8*), %struct.UiNode* %148, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %149 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %150 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow64(%struct.Named* %149, i8* bitcast ({ i64, [16 x i8] }* @.str.71 to i8*), %struct.UiNode* %150, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %151 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %152 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow65(%struct.Named* %151, i8* bitcast ({ i64, [15 x i8] }* @.str.72 to i8*), %struct.UiNode* %152, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %153 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %154 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow66(%struct.Named* %153, i8* bitcast ({ i64, [11 x i8] }* @.str.73 to i8*), %struct.UiNode* %154, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %155 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %156 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow67(%struct.Named* %155, i8* bitcast ({ i64, [8 x i8] }* @.str.74 to i8*), %struct.UiNode* %156, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %157 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %158 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow68(%struct.Named* %157, i8* bitcast ({ i64, [7 x i8] }* @.str.75 to i8*), %struct.UiNode* %158, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %159 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %160 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow69(%struct.Named* %159, i8* bitcast ({ i64, [9 x i8] }* @.str.76 to i8*), %struct.UiNode* %160, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %161 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %162 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow70(%struct.Named* %161, i8* bitcast ({ i64, [10 x i8] }* @.str.77 to i8*), %struct.UiNode* %162, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %163 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %164 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow71(%struct.Named* %163, i8* bitcast ({ i64, [11 x i8] }* @.str.78 to i8*), %struct.UiNode* %164, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %165 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %166 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow72(%struct.Named* %165, i8* bitcast ({ i64, [10 x i8] }* @.str.79 to i8*), %struct.UiNode* %166, i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*))
  %167 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %168 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow73(%struct.Named* %167, i8* bitcast ({ i64, [12 x i8] }* @.str.80 to i8*), %struct.UiNode* %168, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %169 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %170 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow74(%struct.Named* %169, i8* bitcast ({ i64, [13 x i8] }* @.str.81 to i8*), %struct.UiNode* %170, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %171 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %172 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow75(%struct.Named* %171, i8* bitcast ({ i64, [11 x i8] }* @.str.82 to i8*), %struct.UiNode* %172, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %173 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %174 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow76(%struct.Named* %173, i8* bitcast ({ i64, [10 x i8] }* @.str.83 to i8*), %struct.UiNode* %174, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %175 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %176 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow77(%struct.Named* %175, i8* bitcast ({ i64, [13 x i8] }* @.str.84 to i8*), %struct.UiNode* %176, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %177 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %178 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow78(%struct.Named* %177, i8* bitcast ({ i64, [12 x i8] }* @.str.85 to i8*), %struct.UiNode* %178, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %179 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %180 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow79(%struct.Named* %179, i8* bitcast ({ i64, [14 x i8] }* @.str.86 to i8*), %struct.UiNode* %180, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %181 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %182 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow80(%struct.Named* %181, i8* bitcast ({ i64, [13 x i8] }* @.str.87 to i8*), %struct.UiNode* %182, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %183 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %184 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow81(%struct.Named* %183, i8* bitcast ({ i64, [9 x i8] }* @.str.88 to i8*), %struct.UiNode* %184, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %185 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %186 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow82(%struct.Named* %185, i8* bitcast ({ i64, [12 x i8] }* @.str.89 to i8*), %struct.UiNode* %186, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %187 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %188 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  call void @twice$fn.13.marks$arrow83(%struct.Named* %187, i8* bitcast ({ i64, [12 x i8] }* @.str.90 to i8*), %struct.UiNode* %188, i8* bitcast ({ i64, [21 x i8] }* @.str.34 to i8*))
  %189 = getelementptr inbounds %struct.Rt, %struct.Rt* %rt, i32 0, i32 0
  %190 = load %struct.nish_array*, %struct.nish_array** %189, align 8, !tbaa !17
  %191 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %190, i64 0, i32 0
  %192 = load i64, i64* %191, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %193 = trunc i64 %192 to i32
  %194 = load i32, i32* %nodes.addr, align 4
  %195 = icmp eq i32 %193, %194
  call void @expect(i8* bitcast ({ i64, [31 x i8] }* @.str.91 to i8*), i1 %195)
  ret void
}

define internal void @Stage.constructor(%struct.Stage* noundef nonnull noalias align 8 dereferenceable(48) nocapture %this, %struct.Ui* noundef nonnull align 8 dereferenceable(160) %ui) #0 {
entry:
  %0 = getelementptr inbounds %struct.Stage, %struct.Stage* %this, i32 0, i32 0
  store %struct.Ui* %ui, %struct.Ui** %0, align 8, !tbaa !20
  %1 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %ui, i8* bitcast ({ i64, [6 x i8] }* @.str.92 to i8*))
  %2 = getelementptr inbounds %struct.Stage, %struct.Stage* %this, i32 0, i32 3
  store %struct.UiNode* %1, %struct.UiNode** %2, align 8, !tbaa !21
  %3 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %ui)
  %4 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %3, i32 20)
  %5 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %4, i32 10)
  %6 = getelementptr inbounds %struct.Stage, %struct.Stage* %this, i32 0, i32 4
  store %struct.UiNode* %5, %struct.UiNode** %6, align 8, !tbaa !22
  %7 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %ui)
  %8 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %7, i32 120)
  %9 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %8, i32 90)
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %this, i32 0, i32 3
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !21
  %12 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %9, %struct.UiNode* %11)
  %13 = getelementptr inbounds %struct.Stage, %struct.Stage* %this, i32 0, i32 4
  %14 = load %struct.UiNode*, %struct.UiNode** %13, align 8, !tbaa !22
  %15 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %12, %struct.UiNode* %14)
  %16 = getelementptr inbounds %struct.Stage, %struct.Stage* %this, i32 0, i32 2
  store %struct.UiNode* %15, %struct.UiNode** %16, align 8, !tbaa !23
  %17 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %ui, i8* bitcast ({ i64, [5 x i8] }* @.str.93 to i8*))
  %18 = getelementptr inbounds %struct.Stage, %struct.Stage* %this, i32 0, i32 5
  store %struct.UiNode* %17, %struct.UiNode** %18, align 8, !tbaa !24
  %19 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %ui)
  %20 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %19, i32 300)
  %21 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %20, i32 200)
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %this, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %21, %struct.UiNode* %23)
  %25 = getelementptr inbounds %struct.Stage, %struct.Stage* %this, i32 0, i32 5
  %26 = load %struct.UiNode*, %struct.UiNode** %25, align 8, !tbaa !24
  %27 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %24, %struct.UiNode* %26)
  %28 = getelementptr inbounds %struct.Stage, %struct.Stage* %this, i32 0, i32 1
  store %struct.UiNode* %27, %struct.UiNode** %28, align 8, !tbaa !25
  ret void
}

define internal noundef nonnull align 8 i8* @Stage.boxes(%struct.Stage* noundef nonnull readonly align 8 dereferenceable(48) nocapture %this) #0 {
entry:
  %parts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %n.addr = alloca %struct.UiNode*, align 8
  %forof.idx = alloca i64, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data = alloca [5 x %struct.UiNode*], align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.Stage, %struct.Stage* %this, i32 0, i32 0
  %1 = load %struct.Ui*, %struct.Ui** %0, align 8, !tbaa !20
  %2 = getelementptr inbounds %struct.Ui, %struct.Ui* %1, i32 0, i32 1
  %3 = load %struct.Dirty*, %struct.Dirty** %2, align 8, !tbaa !28
  call void @nish.Dirty.frame(%struct.Dirty* %3)
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !29
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %parts.addr, align 8
  %7 = getelementptr inbounds %struct.Stage, %struct.Stage* %this, i32 0, i32 1
  %8 = load %struct.UiNode*, %struct.UiNode** %7, align 8, !tbaa !25
  %9 = getelementptr inbounds %struct.Stage, %struct.Stage* %this, i32 0, i32 2
  %10 = load %struct.UiNode*, %struct.UiNode** %9, align 8, !tbaa !23
  %11 = getelementptr inbounds %struct.Stage, %struct.Stage* %this, i32 0, i32 3
  %12 = load %struct.UiNode*, %struct.UiNode** %11, align 8, !tbaa !21
  %13 = getelementptr inbounds %struct.Stage, %struct.Stage* %this, i32 0, i32 4
  %14 = load %struct.UiNode*, %struct.UiNode** %13, align 8, !tbaa !22
  %15 = getelementptr inbounds %struct.Stage, %struct.Stage* %this, i32 0, i32 5
  %16 = load %struct.UiNode*, %struct.UiNode** %15, align 8, !tbaa !24
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 5, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 5, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !29
  %19 = bitcast [5 x %struct.UiNode*]* %arr.data to i8*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %19, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %21 = bitcast i8* %19 to %struct.UiNode**
  %22 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %21, i64 0
  store %struct.UiNode* %8, %struct.UiNode** %22, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %23 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %21, i64 1
  store %struct.UiNode* %10, %struct.UiNode** %23, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %24 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %21, i64 2
  store %struct.UiNode* %12, %struct.UiNode** %24, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %25 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %21, i64 3
  store %struct.UiNode* %14, %struct.UiNode** %25, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %26 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %21, i64 4
  store %struct.UiNode* %16, %struct.UiNode** %26, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %27 = load i64, i64* %forof.idx, align 8
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  %29 = load i64, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %30 = icmp ult i64 %27, %29
  br i1 %30, label %forof.body, label %forof.end

forof.body:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %33 = bitcast i8* %32 to %struct.UiNode**
  %34 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %33, i64 %27
  %35 = load %struct.UiNode*, %struct.UiNode** %34, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.UiNode* %35, %struct.UiNode** %n.addr, align 8
  %36 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %37 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %38 = call double @nish.UiNode.x(%struct.UiNode* %37)
  %39 = call i8* @nish_str_from_f64(double %38)
  %40 = call i8* @nish_str_concat(i8* %39, i8* bitcast ({ i64, [2 x i8] }* @.str.94 to i8*))
  %41 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %42 = call double @nish.UiNode.y(%struct.UiNode* %41)
  %43 = call i8* @nish_str_from_f64(double %42)
  %44 = call i8* @nish_str_concat(i8* %40, i8* %43)
  %45 = call i8* @nish_str_concat(i8* %44, i8* bitcast ({ i64, [2 x i8] }* @.str.94 to i8*))
  %46 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %47 = call double @nish.UiNode.w(%struct.UiNode* %46)
  %48 = call i8* @nish_str_from_f64(double %47)
  %49 = call i8* @nish_str_concat(i8* %45, i8* %48)
  %50 = call i8* @nish_str_concat(i8* %49, i8* bitcast ({ i64, [2 x i8] }* @.str.94 to i8*))
  %51 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %52 = call double @nish.UiNode.h(%struct.UiNode* %51)
  %53 = call i8* @nish_str_from_f64(double %52)
  %54 = call i8* @nish_str_concat(i8* %50, i8* %53)
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 0
  %56 = load i64, i64* %55, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 1
  %58 = load i64, i64* %57, align 8, !alias.scope !3, !noalias !4, !tbaa !29
  %59 = icmp eq i64 %56, %58
  br i1 %59, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %36, i64 8)
  br label %push.store

push.store:
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 2
  %61 = load i8*, i8** %60, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %62 = bitcast i8* %61 to i8**
  %63 = getelementptr inbounds i8*, i8** %62, i64 %56
  store i8* %54, i8** %63, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %64 = add i64 %56, 1
  store i64 %64, i64* %55, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %65 = trunc i64 %64 to i32
  br label %forof.inc

forof.inc:
  %66 = load i64, i64* %forof.idx, align 8
  %67 = add i64 %66, 1
  store i64 %67, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %68 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 0
  %70 = load i64, i64* %69, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %71 = bitcast i8* bitcast ({ i64, [3 x i8] }* @.str.95 to i8*) to i64*
  %72 = load i64, i64* %71, align 8
  %73 = sub i64 %70, 1
  %74 = mul i64 %72, %73
  %75 = icmp eq i64 %70, 0
  %76 = select i1 %75, i64 0, i64 %74
  store i64 %76, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %77 = load i64, i64* %join.at, align 8
  %78 = icmp ult i64 %77, %70
  br i1 %78, label %join.sum.body, label %join.copy

join.sum.body:
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 2
  %80 = load i8*, i8** %79, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %81 = bitcast i8* %80 to i8**
  %82 = getelementptr inbounds i8*, i8** %81, i64 %77
  %83 = load i8*, i8** %82, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %84 = load i64, i64* %join.total, align 8
  %85 = bitcast i8* %83 to i64*
  %86 = load i64, i64* %85, align 8
  %87 = add i64 %84, %86
  store i64 %87, i64* %join.total, align 8
  %88 = add i64 %77, 1
  store i64 %88, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %89 = load i64, i64* %join.total, align 8
  %90 = icmp ugt i64 %89, 2147483647
  %91 = add i64 %89, 9
  %92 = select i1 %90, i64 4611686018427387904, i64 %91
  %93 = call i8* @nish_alloc_struct(i64 %92)
  %94 = bitcast i8* %93 to i64*
  store i64 %89, i64* %94, align 8
  %95 = getelementptr inbounds i8, i8* %93, i64 8
  store i8* %95, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %96 = load i64, i64* %join.at, align 8
  %97 = icmp ult i64 %96, %70
  br i1 %97, label %join.part, label %join.end

join.part:
  %98 = load i8*, i8** %join.p, align 8
  %99 = icmp eq i64 %96, 0
  %100 = select i1 %99, i64 0, i64 %72
  %101 = getelementptr inbounds i8, i8* bitcast ({ i64, [3 x i8] }* @.str.95 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %98, i8* %101, i64 %100, i1 false)
  %102 = getelementptr inbounds i8, i8* %98, i64 %100
  %103 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 2
  %104 = load i8*, i8** %103, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %105 = bitcast i8* %104 to i8**
  %106 = getelementptr inbounds i8*, i8** %105, i64 %96
  %107 = load i8*, i8** %106, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %108 = bitcast i8* %107 to i64*
  %109 = load i64, i64* %108, align 8
  %110 = getelementptr inbounds i8, i8* %107, i64 8
  %111 = icmp eq i64 %109, 1
  br i1 %111, label %join.byte, label %join.bulk

join.byte:
  %112 = load i8, i8* %110, align 1
  store i8 %112, i8* %102, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %102, i8* %110, i64 %109, i1 false)
  br label %join.next

join.next:
  %113 = getelementptr inbounds i8, i8* %102, i64 %109
  store i8* %113, i8** %join.p, align 8
  %114 = add i64 %96, 1
  store i64 %114, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %115 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %115, align 1
  ret i8* %93
}

define internal void @plain(%struct.Stage* noundef nonnull readonly align 8 dereferenceable(48) nocapture %_s) #1 {
entry:
  ret void
}

define internal void @stacked(%struct.Stage* noundef nonnull readonly align 8 dereferenceable(48) nocapture %s) #0 {
entry:
  %0 = getelementptr inbounds %struct.Stage, %struct.Stage* %s, i32 0, i32 2
  %1 = load %struct.UiNode*, %struct.UiNode** %0, align 8, !tbaa !23
  %2 = call %struct.UiNode* @nish.UiNode.flexCol(%struct.UiNode* %1)
  ret void
}

define internal void @packedEnd(%struct.Stage* noundef nonnull readonly align 8 dereferenceable(48) nocapture %s) #0 {
entry:
  %0 = getelementptr inbounds %struct.Stage, %struct.Stage* %s, i32 0, i32 2
  %1 = load %struct.UiNode*, %struct.UiNode** %0, align 8, !tbaa !23
  %2 = call %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* %1)
  %3 = call %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* %2)
  ret void
}

define internal void @atEnd(%struct.Stage* noundef nonnull readonly align 8 dereferenceable(48) nocapture %s) #0 {
entry:
  %0 = getelementptr inbounds %struct.Stage, %struct.Stage* %s, i32 0, i32 2
  %1 = load %struct.UiNode*, %struct.UiNode** %0, align 8, !tbaa !23
  %2 = call %struct.UiNode* @nish.UiNode.selfEnd(%struct.UiNode* %1)
  ret void
}

define internal void @lifted(%struct.Stage* noundef nonnull readonly align 8 dereferenceable(48) nocapture %s) #0 {
entry:
  %0 = getelementptr inbounds %struct.Stage, %struct.Stage* %s, i32 0, i32 2
  %1 = load %struct.UiNode*, %struct.UiNode** %0, align 8, !tbaa !23
  %2 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %1)
  ret void
}

define internal void @tooTall(%struct.Stage* noundef nonnull readonly align 8 dereferenceable(48) nocapture %s) #0 {
entry:
  %0 = getelementptr inbounds %struct.Stage, %struct.Stage* %s, i32 0, i32 2
  %1 = load %struct.UiNode*, %struct.UiNode** %0, align 8, !tbaa !23
  %2 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1, i32 400)
  ret void
}

define internal void @anyHeight(%struct.Stage* noundef nonnull readonly align 8 dereferenceable(48) nocapture %s) #0 {
entry:
  %0 = getelementptr inbounds %struct.Stage, %struct.Stage* %s, i32 0, i32 2
  %1 = load %struct.UiNode*, %struct.UiNode** %0, align 8, !tbaa !23
  %2 = call %struct.UiNode* @nish.UiNode.heightAuto(%struct.UiNode* %1)
  ret void
}

define internal void @twoLines(%struct.Stage* noundef nonnull readonly align 8 dereferenceable(48) nocapture %s) #0 {
entry:
  %0 = getelementptr inbounds %struct.Stage, %struct.Stage* %s, i32 0, i32 2
  %1 = load %struct.UiNode*, %struct.UiNode** %0, align 8, !tbaa !23
  %2 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1)
  %3 = getelementptr inbounds %struct.Stage, %struct.Stage* %s, i32 0, i32 3
  %4 = load %struct.UiNode*, %struct.UiNode** %3, align 8, !tbaa !21
  %5 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %4, i32 80)
  %6 = getelementptr inbounds %struct.Stage, %struct.Stage* %s, i32 0, i32 4
  %7 = load %struct.UiNode*, %struct.UiNode** %6, align 8, !tbaa !22
  %8 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %7, i32 80)
  %9 = call %struct.UiNode* @nish.UiNode.heightAuto(%struct.UiNode* %8)
  ret void
}

define internal void @tooWide(%struct.Stage* noundef nonnull readonly align 8 dereferenceable(48) nocapture %s) #0 {
entry:
  %0 = getelementptr inbounds %struct.Stage, %struct.Stage* %s, i32 0, i32 3
  %1 = load %struct.UiNode*, %struct.UiNode** %0, align 8, !tbaa !21
  %2 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1, i32 80)
  %3 = getelementptr inbounds %struct.Stage, %struct.Stage* %s, i32 0, i32 4
  %4 = load %struct.UiNode*, %struct.UiNode** %3, align 8, !tbaa !22
  %5 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %4, i32 80)
  ret void
}

define internal void @twoFonts(%struct.Stage* noundef nonnull readonly align 8 dereferenceable(48) nocapture %s) #0 {
entry:
  %0 = getelementptr inbounds %struct.Stage, %struct.Stage* %s, i32 0, i32 3
  %1 = load %struct.UiNode*, %struct.UiNode** %0, align 8, !tbaa !21
  %2 = call %struct.UiNode* @nish.UiNode.fontSize(%struct.UiNode* %1, i32 32)
  %3 = getelementptr inbounds %struct.Stage, %struct.Stage* %s, i32 0, i32 4
  %4 = load %struct.UiNode*, %struct.UiNode** %3, align 8, !tbaa !22
  %5 = call %struct.UiNode* @nish.UiNode.heightAuto(%struct.UiNode* %4)
  %6 = getelementptr inbounds %struct.Stage, %struct.Stage* %s, i32 0, i32 0
  %7 = load %struct.Ui*, %struct.Ui** %6, align 8, !tbaa !20
  %8 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.96 to i8*))
  %9 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %5, %struct.UiNode* %8)
  ret void
}

define internal void @inRow(%struct.Stage* noundef nonnull readonly align 8 dereferenceable(48) nocapture %s) #0 {
entry:
  %0 = getelementptr inbounds %struct.Stage, %struct.Stage* %s, i32 0, i32 1
  %1 = load %struct.UiNode*, %struct.UiNode** %0, align 8, !tbaa !25
  %2 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %1)
  %3 = getelementptr inbounds %struct.Stage, %struct.Stage* %s, i32 0, i32 2
  %4 = load %struct.UiNode*, %struct.UiNode** %3, align 8, !tbaa !23
  %5 = call %struct.UiNode* @nish.UiNode.heightAuto(%struct.UiNode* %4)
  %6 = getelementptr inbounds %struct.Stage, %struct.Stage* %s, i32 0, i32 5
  %7 = load %struct.UiNode*, %struct.UiNode** %6, align 8, !tbaa !24
  %8 = call %struct.UiNode* @nish.UiNode.fontSize(%struct.UiNode* %7, i32 40)
  %9 = call %struct.UiNode* @nish.UiNode.selfBaseline(%struct.UiNode* %8)
  ret void
}

define internal void @lengths() #0 {
entry:
  call void @whole$fn.5.plain$fn.14.lengths$arrow0$fn.14.lengths$arrow1(i8* bitcast ({ i64, [6 x i8] }* @.str.97 to i8*), i32 20, i32 60)
  call void @whole$fn.5.plain$fn.14.lengths$arrow2$fn.14.lengths$arrow3(i8* bitcast ({ i64, [6 x i8] }* @.str.98 to i8*), i32 50, i32 70)
  call void @whole$fn.5.plain$fn.14.lengths$arrow4$fn.14.lengths$arrow5(i8* bitcast ({ i64, [7 x i8] }* @.str.99 to i8*), i32 50, i32 70)
  call void @whole$fn.5.plain$fn.14.lengths$arrow6$fn.14.lengths$arrow7(i8* bitcast ({ i64, [9 x i8] }* @.str.100 to i8*), i32 10, i32 200)
  call void @whole$fn.5.plain$fn.14.lengths$arrow8$fn.14.lengths$arrow9(i8* bitcast ({ i64, [10 x i8] }* @.str.101 to i8*), i32 10, i32 150)
  call void @whole$fn.5.plain$fn.15.lengths$arrow10$fn.15.lengths$arrow11(i8* bitcast ({ i64, [9 x i8] }* @.str.102 to i8*), i32 200, i32 50)
  call void @whole$fn.5.plain$fn.15.lengths$arrow12$fn.15.lengths$arrow13(i8* bitcast ({ i64, [10 x i8] }* @.str.103 to i8*), i32 150, i32 50)
  call void @whole$fn.5.plain$fn.15.lengths$arrow14$fn.15.lengths$arrow15(i8* bitcast ({ i64, [4 x i8] }* @.str.104 to i8*), i32 2, i32 8)
  call void @whole$fn.5.plain$fn.15.lengths$arrow16$fn.15.lengths$arrow17(i8* bitcast ({ i64, [5 x i8] }* @.str.105 to i8*), i32 2, i32 8)
  call void @whole$fn.7.stacked$fn.15.lengths$arrow18$fn.15.lengths$arrow19(i8* bitcast ({ i64, [5 x i8] }* @.str.106 to i8*), i32 2, i32 8)
  call void @whole$fn.5.plain$fn.15.lengths$arrow20$fn.15.lengths$arrow21(i8* bitcast ({ i64, [8 x i8] }* @.str.107 to i8*), i32 1, i32 9)
  call void @whole$fn.5.plain$fn.15.lengths$arrow22$fn.15.lengths$arrow23(i8* bitcast ({ i64, [12 x i8] }* @.str.108 to i8*), i32 1, i32 9)
  call void @whole$fn.5.plain$fn.15.lengths$arrow24$fn.15.lengths$arrow25(i8* bitcast ({ i64, [11 x i8] }* @.str.109 to i8*), i32 1, i32 9)
  call void @whole$fn.9.packedEnd$fn.15.lengths$arrow26$fn.15.lengths$arrow27(i8* bitcast ({ i64, [13 x i8] }* @.str.110 to i8*), i32 1, i32 9)
  call void @whole$fn.9.packedEnd$fn.15.lengths$arrow28$fn.15.lengths$arrow29(i8* bitcast ({ i64, [14 x i8] }* @.str.111 to i8*), i32 1, i32 9)
  call void @whole$fn.5.plain$fn.15.lengths$arrow30$fn.15.lengths$arrow31(i8* bitcast ({ i64, [7 x i8] }* @.str.112 to i8*), i32 1, i32 9)
  call void @whole$fn.5.plain$fn.15.lengths$arrow32$fn.15.lengths$arrow33(i8* bitcast ({ i64, [11 x i8] }* @.str.113 to i8*), i32 1, i32 9)
  call void @whole$fn.5.plain$fn.15.lengths$arrow34$fn.15.lengths$arrow35(i8* bitcast ({ i64, [10 x i8] }* @.str.114 to i8*), i32 1, i32 9)
  call void @whole$fn.9.packedEnd$fn.15.lengths$arrow36$fn.15.lengths$arrow37(i8* bitcast ({ i64, [12 x i8] }* @.str.115 to i8*), i32 1, i32 9)
  call void @whole$fn.9.packedEnd$fn.15.lengths$arrow38$fn.15.lengths$arrow39(i8* bitcast ({ i64, [13 x i8] }* @.str.116 to i8*), i32 1, i32 9)
  call void @whole$fn.5.plain$fn.15.lengths$arrow40$fn.15.lengths$arrow41(i8* bitcast ({ i64, [7 x i8] }* @.str.117 to i8*), i32 1, i32 9)
  call void @whole$fn.5.plain$fn.15.lengths$arrow42$fn.15.lengths$arrow43(i8* bitcast ({ i64, [11 x i8] }* @.str.118 to i8*), i32 1, i32 9)
  call void @whole$fn.5.plain$fn.15.lengths$arrow44$fn.15.lengths$arrow45(i8* bitcast ({ i64, [10 x i8] }* @.str.119 to i8*), i32 1, i32 9)
  call void @whole$fn.5.atEnd$fn.15.lengths$arrow46$fn.15.lengths$arrow47(i8* bitcast ({ i64, [12 x i8] }* @.str.120 to i8*), i32 1, i32 9)
  call void @whole$fn.5.plain$fn.15.lengths$arrow48$fn.15.lengths$arrow49(i8* bitcast ({ i64, [13 x i8] }* @.str.121 to i8*), i32 1, i32 9)
  call void @whole$fn.6.lifted$fn.15.lengths$arrow50$fn.15.lengths$arrow51(i8* bitcast ({ i64, [5 x i8] }* @.str.122 to i8*), i32 5, i32 30)
  call void @whole$fn.6.lifted$fn.15.lengths$arrow52$fn.15.lengths$arrow53(i8* bitcast ({ i64, [4 x i8] }* @.str.123 to i8*), i32 5, i32 30)
  call void @whole$fn.6.lifted$fn.15.lengths$arrow54$fn.15.lengths$arrow55(i8* bitcast ({ i64, [6 x i8] }* @.str.124 to i8*), i32 5, i32 30)
  call void @whole$fn.6.lifted$fn.15.lengths$arrow56$fn.15.lengths$arrow57(i8* bitcast ({ i64, [7 x i8] }* @.str.125 to i8*), i32 5, i32 30)
  call void @share$fn.5.plain$fn.15.lengths$arrow58$fn.15.lengths$arrow59(i8* bitcast ({ i64, [5 x i8] }* @.str.126 to i8*), double 0x0000000000000000, double 0x3FF0000000000000)
  call void @share$fn.7.tooTall$fn.15.lengths$arrow60$fn.15.lengths$arrow61(i8* bitcast ({ i64, [7 x i8] }* @.str.127 to i8*), double 0x3FF0000000000000, double 0x0000000000000000)
  call void @share$fn.5.plain$fn.15.lengths$arrow62$fn.15.lengths$arrow63(i8* bitcast ({ i64, [9 x i8] }* @.str.128 to i8*), double 0x4024000000000000, double 0x4049000000000000)
  call void @share$fn.5.plain$fn.15.lengths$arrow64$fn.15.lengths$arrow65(i8* bitcast ({ i64, [9 x i8] }* @.str.129 to i8*), double 0x4024000000000000, double 0x4049000000000000)
  call void @share$fn.5.plain$fn.15.lengths$arrow66$fn.15.lengths$arrow67(i8* bitcast ({ i64, [10 x i8] }* @.str.130 to i8*), double 0x4024000000000000, double 0x4049000000000000)
  call void @share$fn.5.plain$fn.15.lengths$arrow68$fn.15.lengths$arrow69(i8* bitcast ({ i64, [12 x i8] }* @.str.131 to i8*), double 0x4024000000000000, double 0x4056800000000000)
  call void @share$fn.5.plain$fn.15.lengths$arrow70$fn.15.lengths$arrow71(i8* bitcast ({ i64, [13 x i8] }* @.str.132 to i8*), double 0x4024000000000000, double 0x4056800000000000)
  call void @share$fn.5.plain$fn.15.lengths$arrow72$fn.15.lengths$arrow73(i8* bitcast ({ i64, [12 x i8] }* @.str.133 to i8*), double 0x4056800000000000, double 0x4024000000000000)
  call void @share$fn.5.plain$fn.15.lengths$arrow74$fn.15.lengths$arrow75(i8* bitcast ({ i64, [13 x i8] }* @.str.134 to i8*), double 0x4056800000000000, double 0x4024000000000000)
  call void @share$fn.9.anyHeight$fn.15.lengths$arrow76$fn.15.lengths$arrow77(i8* bitcast ({ i64, [12 x i8] }* @.str.135 to i8*), double 0x3FF0000000000000, double 0x4000000000000000)
  ret void
}

define internal void @flow(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = icmp eq i32 %v, 0
  br i1 %0, label %if.then, label %if.else

if.then:
  %1 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %n)
  br label %if.end

if.else:
  %2 = icmp eq i32 %v, 1
  br i1 %2, label %if.then.1, label %if.else.1

if.then.1:
  %3 = call %struct.UiNode* @nish.UiNode.flexCol(%struct.UiNode* %n)
  br label %if.end.1

if.else.1:
  %4 = icmp eq i32 %v, 2
  br i1 %4, label %if.then.2, label %if.else.2

if.then.2:
  %5 = call %struct.UiNode* @nish.UiNode.flexRowReverse(%struct.UiNode* %n)
  br label %if.end.2

if.else.2:
  %6 = icmp eq i32 %v, 3
  br i1 %6, label %if.then.3, label %if.end.3

if.then.3:
  %7 = call %struct.UiNode* @nish.UiNode.flexColReverse(%struct.UiNode* %n)
  br label %if.end.3

if.end.3:
  br label %if.end.2

if.end.2:
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  ret void
}

define internal void @wrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = icmp eq i32 %v, 0
  br i1 %0, label %if.then, label %if.else

if.then:
  %1 = call %struct.UiNode* @nish.UiNode.flexNowrap(%struct.UiNode* %n)
  br label %if.end

if.else:
  %2 = icmp eq i32 %v, 1
  br i1 %2, label %if.then.1, label %if.else.1

if.then.1:
  %3 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %n)
  br label %if.end.1

if.else.1:
  %4 = icmp eq i32 %v, 2
  br i1 %4, label %if.then.2, label %if.end.2

if.then.2:
  %5 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %n)
  br label %if.end.2

if.end.2:
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  ret void
}

define internal void @justify(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = icmp eq i32 %v, 0
  br i1 %0, label %if.then, label %if.else

if.then:
  %1 = call %struct.UiNode* @nish.UiNode.justifyStart(%struct.UiNode* %n)
  br label %if.end

if.else:
  %2 = icmp eq i32 %v, 1
  br i1 %2, label %if.then.1, label %if.else.1

if.then.1:
  %3 = call %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* %n)
  br label %if.end.1

if.else.1:
  %4 = icmp eq i32 %v, 2
  br i1 %4, label %if.then.2, label %if.else.2

if.then.2:
  %5 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %n)
  br label %if.end.2

if.else.2:
  %6 = icmp eq i32 %v, 3
  br i1 %6, label %if.then.3, label %if.else.3

if.then.3:
  %7 = call %struct.UiNode* @nish.UiNode.justifyBetween(%struct.UiNode* %n)
  br label %if.end.3

if.else.3:
  %8 = icmp eq i32 %v, 4
  br i1 %8, label %if.then.4, label %if.else.4

if.then.4:
  %9 = call %struct.UiNode* @nish.UiNode.justifyAround(%struct.UiNode* %n)
  br label %if.end.4

if.else.4:
  %10 = icmp eq i32 %v, 5
  br i1 %10, label %if.then.5, label %if.end.5

if.then.5:
  %11 = call %struct.UiNode* @nish.UiNode.justifyEvenly(%struct.UiNode* %n)
  br label %if.end.5

if.end.5:
  br label %if.end.4

if.end.4:
  br label %if.end.3

if.end.3:
  br label %if.end.2

if.end.2:
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  ret void
}

define internal void @items(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = icmp eq i32 %v, 0
  br i1 %0, label %if.then, label %if.else

if.then:
  %1 = call %struct.UiNode* @nish.UiNode.itemsStretch(%struct.UiNode* %n)
  br label %if.end

if.else:
  %2 = icmp eq i32 %v, 1
  br i1 %2, label %if.then.1, label %if.else.1

if.then.1:
  %3 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %n)
  br label %if.end.1

if.else.1:
  %4 = icmp eq i32 %v, 2
  br i1 %4, label %if.then.2, label %if.else.2

if.then.2:
  %5 = call %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* %n)
  br label %if.end.2

if.else.2:
  %6 = icmp eq i32 %v, 3
  br i1 %6, label %if.then.3, label %if.else.3

if.then.3:
  %7 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %n)
  br label %if.end.3

if.else.3:
  %8 = icmp eq i32 %v, 4
  br i1 %8, label %if.then.4, label %if.end.4

if.then.4:
  %9 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %n)
  br label %if.end.4

if.end.4:
  br label %if.end.3

if.end.3:
  br label %if.end.2

if.end.2:
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  ret void
}

define internal void @content(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = icmp eq i32 %v, 0
  br i1 %0, label %if.then, label %if.else

if.then:
  %1 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %n)
  br label %if.end

if.else:
  %2 = icmp eq i32 %v, 1
  br i1 %2, label %if.then.1, label %if.else.1

if.then.1:
  %3 = call %struct.UiNode* @nish.UiNode.contentEnd(%struct.UiNode* %n)
  br label %if.end.1

if.else.1:
  %4 = icmp eq i32 %v, 2
  br i1 %4, label %if.then.2, label %if.else.2

if.then.2:
  %5 = call %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* %n)
  br label %if.end.2

if.else.2:
  %6 = icmp eq i32 %v, 3
  br i1 %6, label %if.then.3, label %if.else.3

if.then.3:
  %7 = call %struct.UiNode* @nish.UiNode.contentBetween(%struct.UiNode* %n)
  br label %if.end.3

if.else.3:
  %8 = icmp eq i32 %v, 4
  br i1 %8, label %if.then.4, label %if.else.4

if.then.4:
  %9 = call %struct.UiNode* @nish.UiNode.contentAround(%struct.UiNode* %n)
  br label %if.end.4

if.else.4:
  %10 = icmp eq i32 %v, 5
  br i1 %10, label %if.then.5, label %if.else.5

if.then.5:
  %11 = call %struct.UiNode* @nish.UiNode.contentEvenly(%struct.UiNode* %n)
  br label %if.end.5

if.else.5:
  %12 = icmp eq i32 %v, 6
  br i1 %12, label %if.then.6, label %if.end.6

if.then.6:
  %13 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %n)
  br label %if.end.6

if.end.6:
  br label %if.end.5

if.end.5:
  br label %if.end.4

if.end.4:
  br label %if.end.3

if.end.3:
  br label %if.end.2

if.end.2:
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  ret void
}

define internal void @self(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = icmp eq i32 %v, 0
  br i1 %0, label %if.then, label %if.else

if.then:
  %1 = call %struct.UiNode* @nish.UiNode.selfStretch(%struct.UiNode* %n)
  br label %if.end

if.else:
  %2 = icmp eq i32 %v, 1
  br i1 %2, label %if.then.1, label %if.else.1

if.then.1:
  %3 = call %struct.UiNode* @nish.UiNode.selfStart(%struct.UiNode* %n)
  br label %if.end.1

if.else.1:
  %4 = icmp eq i32 %v, 2
  br i1 %4, label %if.then.2, label %if.else.2

if.then.2:
  %5 = call %struct.UiNode* @nish.UiNode.selfEnd(%struct.UiNode* %n)
  br label %if.end.2

if.else.2:
  %6 = icmp eq i32 %v, 3
  br i1 %6, label %if.then.3, label %if.else.3

if.then.3:
  %7 = call %struct.UiNode* @nish.UiNode.selfCenter(%struct.UiNode* %n)
  br label %if.end.3

if.else.3:
  %8 = icmp eq i32 %v, 4
  br i1 %8, label %if.then.4, label %if.else.4

if.then.4:
  %9 = call %struct.UiNode* @nish.UiNode.selfBaseline(%struct.UiNode* %n)
  br label %if.end.4

if.else.4:
  %10 = icmp eq i32 %v, 5
  br i1 %10, label %if.then.5, label %if.end.5

if.then.5:
  %11 = call %struct.UiNode* @nish.UiNode.selfAuto(%struct.UiNode* %n)
  br label %if.end.5

if.end.5:
  br label %if.end.4

if.end.4:
  br label %if.end.3

if.end.3:
  br label %if.end.2

if.end.2:
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  ret void
}

define internal void @choices() #0 {
entry:
  call void @choice$fn.5.plain$fn.4.flow$fn.14.choices$arrow0(i8* bitcast ({ i64, [5 x i8] }* @.str.136 to i8*), i32 4)
  call void @choice$fn.7.tooWide$fn.4.wrap$fn.14.choices$arrow1(i8* bitcast ({ i64, [5 x i8] }* @.str.137 to i8*), i32 3)
  call void @choice$fn.5.plain$fn.7.justify$fn.14.choices$arrow2(i8* bitcast ({ i64, [8 x i8] }* @.str.138 to i8*), i32 6)
  call void @choice$fn.8.twoFonts$fn.5.items$fn.14.choices$arrow3(i8* bitcast ({ i64, [6 x i8] }* @.str.139 to i8*), i32 5)
  call void @choice$fn.8.twoLines$fn.7.content$fn.14.choices$arrow4(i8* bitcast ({ i64, [8 x i8] }* @.str.140 to i8*), i32 7)
  call void @choice$fn.5.inRow$fn.4.self$fn.14.choices$arrow5(i8* bitcast ({ i64, [5 x i8] }* @.str.141 to i8*), i32 6)
  ret void
}

define internal void @lifting(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %s.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %on.addr = alloca %struct.Signal$bool*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %0)
  store %struct.Stage* %Stage.obj, %struct.Stage** %s.addr, align 8
  %1 = call %struct.Signal$bool* @nish.signal$bool(%struct.Rt* %rt, i1 false)
  store %struct.Signal$bool* %1, %struct.Signal$bool** %on.addr, align 8
  %2 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %3 = getelementptr inbounds %struct.Stage, %struct.Stage* %2, i32 0, i32 2
  %4 = load %struct.UiNode*, %struct.UiNode** %3, align 8, !tbaa !23
  %5 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %6 = getelementptr inbounds %struct.Signal$bool, %struct.Signal$bool* %5, i32 0, i32 0
  %7 = load %struct.Ref$bool*, %struct.Ref$bool** %6, align 8, !tbaa !31
  %8 = call %struct.UiNode* @nish.UiNode.bindAbsolute(%struct.UiNode* %4, %struct.Ref$bool* %7)
  %9 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %10 = call i8* @Stage.boxes(%struct.Stage* %9)
  %11 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %12 = getelementptr inbounds %struct.Stage, %struct.Stage* %11, i32 0, i32 5
  %13 = load %struct.UiNode*, %struct.UiNode** %12, align 8, !tbaa !24
  %14 = call double @nish.UiNode.y(%struct.UiNode* %13)
  %15 = fcmp oeq double %14, 0x4056800000000000
  call void @expect(i8* bitcast ({ i64, [36 x i8] }* @.str.142 to i8*), i1 %15)
  %16 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %17 = call i1 @nish.Signal$bool.set(%struct.Signal$bool* %16, i1 true)
  %18 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %19 = call i8* @Stage.boxes(%struct.Stage* %18)
  %20 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %21 = getelementptr inbounds %struct.Stage, %struct.Stage* %20, i32 0, i32 5
  %22 = load %struct.UiNode*, %struct.UiNode** %21, align 8, !tbaa !24
  %23 = call double @nish.UiNode.y(%struct.UiNode* %22)
  %24 = fcmp oeq double %23, 0x0000000000000000
  call void @expect(i8* bitcast ({ i64, [32 x i8] }* @.str.143 to i8*), i1 %24)
  %25 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %26 = call i1 @nish.Signal$bool.set(%struct.Signal$bool* %25, i1 false)
  %27 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %28 = call i8* @Stage.boxes(%struct.Stage* %27)
  %29 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %30 = getelementptr inbounds %struct.Stage, %struct.Stage* %29, i32 0, i32 5
  %31 = load %struct.UiNode*, %struct.UiNode** %30, align 8, !tbaa !24
  %32 = call double @nish.UiNode.y(%struct.UiNode* %31)
  %33 = fcmp oeq double %32, 0x4056800000000000
  call void @expect(i8* bitcast ({ i64, [29 x i8] }* @.str.144 to i8*), i1 %33)
  ret void
}

define internal void @units(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %s.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %px.addr = alloca %struct.Signal$i32*, align 8
  %pct.addr = alloca %struct.Signal$f64*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %0)
  store %struct.Stage* %Stage.obj, %struct.Stage** %s.addr, align 8
  %1 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 50)
  store %struct.Signal$i32* %1, %struct.Signal$i32** %px.addr, align 8
  %2 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %rt, double 0x4049000000000000)
  store %struct.Signal$f64* %2, %struct.Signal$f64** %pct.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %4 = getelementptr inbounds %struct.Stage, %struct.Stage* %3, i32 0, i32 2
  %5 = load %struct.UiNode*, %struct.UiNode** %4, align 8, !tbaa !23
  %6 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %7 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %6, i32 0, i32 0
  %8 = load %struct.Ref$i32*, %struct.Ref$i32** %7, align 8, !tbaa !33
  %9 = call %struct.UiNode* @nish.UiNode.bindWidth(%struct.UiNode* %5, %struct.Ref$i32* %8)
  %10 = load %struct.Signal$f64*, %struct.Signal$f64** %pct.addr, align 8
  %11 = getelementptr inbounds %struct.Signal$f64, %struct.Signal$f64* %10, i32 0, i32 0
  %12 = load %struct.Ref$f64*, %struct.Ref$f64** %11, align 8, !tbaa !35
  %13 = call %struct.UiNode* @nish.UiNode.bindWidthPct(%struct.UiNode* %9, %struct.Ref$f64* %12)
  %14 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %15 = call i8* @Stage.boxes(%struct.Stage* %14)
  %16 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %17 = getelementptr inbounds %struct.Stage, %struct.Stage* %16, i32 0, i32 2
  %18 = load %struct.UiNode*, %struct.UiNode** %17, align 8, !tbaa !23
  %19 = call double @nish.UiNode.w(%struct.UiNode* %18)
  %20 = fcmp oeq double %19, 0x4062C00000000000
  call void @expect(i8* bitcast ({ i64, [35 x i8] }* @.str.145 to i8*), i1 %20)
  %21 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %22 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %21, i32 60)
  %23 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %24 = call i8* @Stage.boxes(%struct.Stage* %23)
  %25 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %26 = getelementptr inbounds %struct.Stage, %struct.Stage* %25, i32 0, i32 2
  %27 = load %struct.UiNode*, %struct.UiNode** %26, align 8, !tbaa !23
  %28 = call double @nish.UiNode.w(%struct.UiNode* %27)
  %29 = fcmp oeq double %28, 0x4062C00000000000
  call void @expect(i8* bitcast ({ i64, [24 x i8] }* @.str.146 to i8*), i1 %29)
  %30 = load %struct.Signal$f64*, %struct.Signal$f64** %pct.addr, align 8
  %31 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %30, double 0x4024000000000000)
  %32 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %33 = call i8* @Stage.boxes(%struct.Stage* %32)
  %34 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %35 = getelementptr inbounds %struct.Stage, %struct.Stage* %34, i32 0, i32 2
  %36 = load %struct.UiNode*, %struct.UiNode** %35, align 8, !tbaa !23
  %37 = call double @nish.UiNode.w(%struct.UiNode* %36)
  %38 = fcmp oeq double %37, 0x403E000000000000
  call void @expect(i8* bitcast ({ i64, [16 x i8] }* @.str.147 to i8*), i1 %38)
  %39 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %40 = getelementptr inbounds %struct.Stage, %struct.Stage* %39, i32 0, i32 2
  %41 = load %struct.UiNode*, %struct.UiNode** %40, align 8, !tbaa !23
  %42 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %41, i32 70)
  %43 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %44 = call i8* @Stage.boxes(%struct.Stage* %43)
  %45 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %46 = getelementptr inbounds %struct.Stage, %struct.Stage* %45, i32 0, i32 2
  %47 = load %struct.UiNode*, %struct.UiNode** %46, align 8, !tbaa !23
  %48 = call double @nish.UiNode.w(%struct.UiNode* %47)
  %49 = fcmp oeq double %48, 0x4051800000000000
  call void @expect(i8* bitcast ({ i64, [38 x i8] }* @.str.148 to i8*), i1 %49)
  ret void
}

define internal void @limits(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %s.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %start.addr = alloca i8*, align 8
  %nan.addr = alloca double, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %0)
  store %struct.Stage* %Stage.obj, %struct.Stage** %s.addr, align 8
  %1 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %2 = call i8* @Stage.boxes(%struct.Stage* %1)
  store i8* %2, i8** %start.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %4 = getelementptr inbounds %struct.Stage, %struct.Stage* %3, i32 0, i32 2
  %5 = load %struct.UiNode*, %struct.UiNode** %4, align 8, !tbaa !23
  %6 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %5, i32 -1)
  %7 = call %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* %6, i32 -1)
  %8 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %7, i32 -1)
  %9 = call %struct.UiNode* @nish.UiNode.paddingLeft(%struct.UiNode* %8, i32 -1)
  %10 = call %struct.UiNode* @nish.UiNode.paddingBottom(%struct.UiNode* %9, i32 -1)
  %11 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %12 = getelementptr inbounds %struct.Stage, %struct.Stage* %11, i32 0, i32 2
  %13 = load %struct.UiNode*, %struct.UiNode** %12, align 8, !tbaa !23
  %14 = fneg double 0x3FF0000000000000
  %15 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %13, double %14)
  %16 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %15, double 0x3FF0000000000000)
  %17 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %16, i32 -1)
  %18 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %17, i32 -1)
  %19 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %18, i32 -1)
  %20 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %19, i32 -1)
  %21 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %20, i32 -1)
  %22 = fneg double 0x3FF0000000000000
  %23 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %21, double %22)
  %24 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %25 = getelementptr inbounds %struct.Stage, %struct.Stage* %24, i32 0, i32 0
  %26 = load %struct.Ui*, %struct.Ui** %25, align 8, !tbaa !20
  %27 = getelementptr inbounds %struct.Ui, %struct.Ui* %26, i32 0, i32 1
  %28 = load %struct.Dirty*, %struct.Dirty** %27, align 8, !tbaa !28
  %29 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %28, i32 0, i32 13
  %30 = load i1, i1* %29, align 1, !tbaa !37
  %31 = xor i1 %30, true
  call void @expect(i8* bitcast ({ i64, [25 x i8] }* @.str.149 to i8*), i1 %31)
  %32 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %33 = call i8* @Stage.boxes(%struct.Stage* %32)
  %34 = load i8*, i8** %start.addr, align 8
  call void @same(i8* bitcast ({ i64, [18 x i8] }* @.str.150 to i8*), i8* %33, i8* %34)
  %35 = fdiv double 0x0000000000000000, 0x0000000000000000
  store double %35, double* %nan.addr, align 8
  %36 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %37 = getelementptr inbounds %struct.Stage, %struct.Stage* %36, i32 0, i32 2
  %38 = load %struct.UiNode*, %struct.UiNode** %37, align 8, !tbaa !23
  %39 = load double, double* %nan.addr, align 8
  %40 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %38, double %39)
  %41 = load double, double* %nan.addr, align 8
  %42 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %40, double %41)
  %43 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %44 = getelementptr inbounds %struct.Stage, %struct.Stage* %43, i32 0, i32 0
  %45 = load %struct.Ui*, %struct.Ui** %44, align 8, !tbaa !20
  %46 = getelementptr inbounds %struct.Ui, %struct.Ui* %45, i32 0, i32 1
  %47 = load %struct.Dirty*, %struct.Dirty** %46, align 8, !tbaa !28
  %48 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %47, i32 0, i32 13
  %49 = load i1, i1* %48, align 1, !tbaa !37
  %50 = xor i1 %49, true
  call void @expect(i8* bitcast ({ i64, [30 x i8] }* @.str.151 to i8*), i1 %50)
  %51 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %52 = getelementptr inbounds %struct.Stage, %struct.Stage* %51, i32 0, i32 2
  %53 = load %struct.UiNode*, %struct.UiNode** %52, align 8, !tbaa !23
  %54 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %53, double 0x7FE1CCF385EBC8A0)
  %55 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %56 = getelementptr inbounds %struct.Stage, %struct.Stage* %55, i32 0, i32 5
  %57 = load %struct.UiNode*, %struct.UiNode** %56, align 8, !tbaa !24
  %58 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %57, double 0x7FE1CCF385EBC8A0)
  %59 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %60 = call i8* @Stage.boxes(%struct.Stage* %59)
  %61 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %62 = getelementptr inbounds %struct.Stage, %struct.Stage* %61, i32 0, i32 2
  %63 = load %struct.UiNode*, %struct.UiNode** %62, align 8, !tbaa !23
  %64 = call double @nish.UiNode.h(%struct.UiNode* %63)
  %65 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %66 = getelementptr inbounds %struct.Stage, %struct.Stage* %65, i32 0, i32 5
  %67 = load %struct.UiNode*, %struct.UiNode** %66, align 8, !tbaa !24
  %68 = call double @nish.UiNode.h(%struct.UiNode* %67)
  %69 = fadd double %64, %68
  %70 = fcmp oeq double %69, 0x4069000000000000
  call void @expect(i8* bitcast ({ i64, [32 x i8] }* @.str.152 to i8*), i1 %70)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %0 = call i8* @nish_alloc_struct(i64 32)
  %1 = bitcast i8* %0 to %struct.Suite*
  call void @nish.Suite.constructor(%struct.Suite* %1, i8* bitcast ({ i64, [15 x i8] }* @.str.153 to i8*))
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
  call void @marks(%struct.Rt* %8)
  call void @lengths()
  call void @choices()
  %9 = call i8* @nish_alloc_struct(i64 288)
  %10 = bitcast i8* %9 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %10)
  call void @lifting(%struct.Rt* %10)
  %11 = call i8* @nish_alloc_struct(i64 288)
  %12 = bitcast i8* %11 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %12)
  call void @units(%struct.Rt* %12)
  %13 = call i8* @nish_alloc_struct(i64 288)
  %14 = bitcast i8* %13 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %14)
  call void @limits(%struct.Rt* %14)
  %15 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %16 = call i32 @nish.Suite.done(%struct.Suite* %15)
  ret i32 %16
}

define internal void @marks$arrow0(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.flexCol(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow1(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.flexRowReverse(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow2(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.flexColReverse(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow3(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow4(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow5(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow6(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.flexNowrap(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow7(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow8(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow9(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.justifyBetween(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow10(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.justifyAround(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow11(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.justifyEvenly(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow12(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.justifyStart(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow13(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow14(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow15(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow16(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow17(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.itemsStretch(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow18(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow19(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.contentEnd(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow20(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow21(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.contentBetween(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow22(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.contentAround(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow23(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.contentEvenly(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow24(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow25(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %n, i32 3)
  ret void
}

define internal void @marks$arrow26(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* %n, i32 4)
  ret void
}

define internal void @marks$arrow27(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.paddingLeft(%struct.UiNode* %n, i32 3)
  ret void
}

define internal void @marks$arrow28(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.paddingTop(%struct.UiNode* %n, i32 3)
  ret void
}

define internal void @marks$arrow29(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.paddingRight(%struct.UiNode* %n, i32 3)
  ret void
}

define internal void @marks$arrow30(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.paddingBottom(%struct.UiNode* %n, i32 3)
  ret void
}

define internal void @marks$arrow31(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %n, i32 2)
  ret void
}

define internal void @marks$arrow32(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.borderLeft(%struct.UiNode* %n, i32 3)
  ret void
}

define internal void @marks$arrow33(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.borderTop(%struct.UiNode* %n, i32 3)
  ret void
}

define internal void @marks$arrow34(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.borderRight(%struct.UiNode* %n, i32 3)
  ret void
}

define internal void @marks$arrow35(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.borderBottom(%struct.UiNode* %n, i32 3)
  ret void
}

define internal void @marks$arrow36(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.selfStart(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow37(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.selfEnd(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow38(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.selfCenter(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow39(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.selfBaseline(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow40(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.selfStretch(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow41(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.selfAuto(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow42(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* %n, i32 2)
  ret void
}

define internal void @marks$arrow43(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* %n, i32 3)
  ret void
}

define internal void @marks$arrow44(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %n, i32 3)
  ret void
}

define internal void @marks$arrow45(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* %n, i32 3)
  ret void
}

define internal void @marks$arrow46(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* %n, i32 3)
  ret void
}

define internal void @marks$arrow47(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.marginLeftAuto(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow48(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.marginTopAuto(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow49(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.marginRightAuto(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow50(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.marginBottomAuto(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow51(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* %n, i32 1)
  ret void
}

define internal void @marks$arrow52(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.marginAuto(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow53(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %n, i32 5)
  ret void
}

define internal void @marks$arrow54(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.minWidthPct(%struct.UiNode* %n, double 0x4014000000000000)
  ret void
}

define internal void @marks$arrow55(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.minWidthAuto(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow56(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %n, i32 5)
  ret void
}

define internal void @marks$arrow57(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.minHeightPct(%struct.UiNode* %n, double 0x4014000000000000)
  ret void
}

define internal void @marks$arrow58(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.minHeightAuto(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow59(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %n, i32 500)
  ret void
}

define internal void @marks$arrow60(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.maxWidthPct(%struct.UiNode* %n, double 0x4056800000000000)
  ret void
}

define internal void @marks$arrow61(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.maxWidthNone(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow62(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %n, i32 500)
  ret void
}

define internal void @marks$arrow63(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.maxHeightPct(%struct.UiNode* %n, double 0x4056800000000000)
  ret void
}

define internal void @marks$arrow64(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.maxHeightNone(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow65(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %n, double 0x4000000000000000)
  ret void
}

define internal void @marks$arrow66(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow67(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %n, i32 1)
  ret void
}

define internal void @marks$arrow68(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %n, i32 1)
  ret void
}

define internal void @marks$arrow69(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.right(%struct.UiNode* %n, i32 1)
  ret void
}

define internal void @marks$arrow70(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* %n, i32 1)
  ret void
}

define internal void @marks$arrow71(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.leftAuto(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow72(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.topAuto(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow73(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.rightAuto(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow74(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bottomAuto(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow75(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.relative(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow76(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %n, double 0x0000000000000000)
  ret void
}

define internal void @marks$arrow77(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %n, double 0x4049000000000000)
  ret void
}

define internal void @marks$arrow78(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.widthAuto(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow79(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %n, double 0x4049000000000000)
  ret void
}

define internal void @marks$arrow80(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.heightAuto(%struct.UiNode* %n)
  ret void
}

define internal void @marks$arrow81(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %n, i32 9)
  ret void
}

define internal void @marks$arrow82(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %n, double 0x4022000000000000)
  ret void
}

define internal void @marks$arrow83(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.basisAuto(%struct.UiNode* %n)
  ret void
}

define internal void @lengths$arrow0(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow1(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindBasis(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow2(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow3(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindWidth(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow4(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow5(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindHeight(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow6(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow7(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindMinWidth(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow8(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow9(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindMinHeight(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow10(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow11(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindMaxWidth(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow12(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow13(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindMaxHeight(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow14(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow15(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow16(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow17(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindGapX(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow18(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow19(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindGapY(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow20(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow21(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindPadding(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow22(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.paddingLeft(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow23(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindPaddingLeft(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow24(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.paddingTop(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow25(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindPaddingTop(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow26(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.paddingRight(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow27(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindPaddingRight(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow28(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.paddingBottom(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow29(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindPaddingBottom(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow30(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow31(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindBorder(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow32(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.borderLeft(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow33(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindBorderLeft(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow34(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.borderTop(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow35(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindBorderTop(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow36(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.borderRight(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow37(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindBorderRight(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow38(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.borderBottom(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow39(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindBorderBottom(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow40(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow41(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindMargin(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow42(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow43(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindMarginLeft(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow44(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow45(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindMarginTop(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow46(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow47(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindMarginRight(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow48(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow49(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindMarginBottom(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow50(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow51(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindLeft(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow52(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow53(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindTop(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow54(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.right(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow55(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindRight(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow56(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* %n, i32 %v)
  ret void
}

define internal void @lengths$arrow57(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindBottom(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @lengths$arrow58(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, double noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %n, double %v)
  ret void
}

define internal void @lengths$arrow59(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindGrow(%struct.UiNode* %n, %struct.Ref$f64* %r)
  ret void
}

define internal void @lengths$arrow60(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, double noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %n, double %v)
  ret void
}

define internal void @lengths$arrow61(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindShrink(%struct.UiNode* %n, %struct.Ref$f64* %r)
  ret void
}

define internal void @lengths$arrow62(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, double noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %n, double %v)
  ret void
}

define internal void @lengths$arrow63(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindBasisPct(%struct.UiNode* %n, %struct.Ref$f64* %r)
  ret void
}

define internal void @lengths$arrow64(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, double noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %n, double %v)
  ret void
}

define internal void @lengths$arrow65(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindWidthPct(%struct.UiNode* %n, %struct.Ref$f64* %r)
  ret void
}

define internal void @lengths$arrow66(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, double noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %n, double %v)
  ret void
}

define internal void @lengths$arrow67(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindHeightPct(%struct.UiNode* %n, %struct.Ref$f64* %r)
  ret void
}

define internal void @lengths$arrow68(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, double noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.minWidthPct(%struct.UiNode* %n, double %v)
  ret void
}

define internal void @lengths$arrow69(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindMinWidthPct(%struct.UiNode* %n, %struct.Ref$f64* %r)
  ret void
}

define internal void @lengths$arrow70(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, double noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.minHeightPct(%struct.UiNode* %n, double %v)
  ret void
}

define internal void @lengths$arrow71(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindMinHeightPct(%struct.UiNode* %n, %struct.Ref$f64* %r)
  ret void
}

define internal void @lengths$arrow72(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, double noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.maxWidthPct(%struct.UiNode* %n, double %v)
  ret void
}

define internal void @lengths$arrow73(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindMaxWidthPct(%struct.UiNode* %n, %struct.Ref$f64* %r)
  ret void
}

define internal void @lengths$arrow74(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, double noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.maxHeightPct(%struct.UiNode* %n, double %v)
  ret void
}

define internal void @lengths$arrow75(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindMaxHeightPct(%struct.UiNode* %n, %struct.Ref$f64* %r)
  ret void
}

define internal void @lengths$arrow76(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, double noundef %v) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %n, double %v)
  ret void
}

define internal void @lengths$arrow77(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindAspectRatio(%struct.UiNode* %n, %struct.Ref$f64* %r)
  ret void
}

define internal void @choices$arrow0(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindFlow(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @choices$arrow1(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindWrap(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @choices$arrow2(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindJustify(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @choices$arrow3(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindItems(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @choices$arrow4(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindContent(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @choices$arrow5(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %r) #0 {
entry:
  %0 = call %struct.UiNode* @nish.UiNode.bindSelf(%struct.UiNode* %n, %struct.Ref$i32* %r)
  ret void
}

define internal void @twice$fn.12.marks$arrow0(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow0(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow0(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.12.marks$arrow1(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow1(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow1(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.12.marks$arrow2(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow2(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow2(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.12.marks$arrow3(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow3(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow3(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.12.marks$arrow4(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow4(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow4(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.12.marks$arrow5(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow5(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow5(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.12.marks$arrow6(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow6(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow6(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.12.marks$arrow7(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow7(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow7(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.12.marks$arrow8(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow8(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow8(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.12.marks$arrow9(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow9(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow9(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow10(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow10(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow10(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow11(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow11(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow11(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow12(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow12(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow12(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow13(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow13(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow13(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow14(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow14(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow14(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow15(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow15(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow15(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow16(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow16(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow16(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow17(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow17(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow17(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow18(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow18(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow18(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow19(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow19(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow19(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow20(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow20(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow20(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow21(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow21(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow21(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow22(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow22(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow22(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow23(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow23(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow23(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow24(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow24(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow24(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow25(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow25(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow25(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow26(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow26(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow26(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow27(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow27(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow27(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow28(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow28(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow28(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow29(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow29(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow29(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow30(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow30(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow30(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow31(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow31(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow31(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow32(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow32(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow32(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow33(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow33(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow33(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow34(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow34(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow34(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow35(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow35(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow35(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow36(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow36(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow36(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow37(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow37(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow37(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow38(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow38(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow38(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow39(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow39(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow39(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow40(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow40(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow40(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow41(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow41(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow41(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow42(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow42(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow42(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow43(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow43(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow43(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow44(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow44(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow44(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow45(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow45(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow45(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow46(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow46(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow46(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow47(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow47(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow47(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow48(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow48(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow48(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow49(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow49(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow49(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow50(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow50(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow50(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow51(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow51(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow51(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow52(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow52(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow52(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow53(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow53(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow53(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow54(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow54(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow54(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow55(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow55(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow55(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow56(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow56(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow56(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow57(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow57(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow57(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow58(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow58(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow58(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow59(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow59(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow59(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow60(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow60(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow60(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow61(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow61(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow61(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow62(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow62(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow62(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow63(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow63(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow63(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow64(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow64(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow64(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow65(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow65(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow65(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow66(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow66(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow66(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow67(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow67(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow67(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow68(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow68(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow68(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow69(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow69(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow69(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow70(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow70(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow70(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow71(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow71(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow71(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow72(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow72(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow72(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow73(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow73(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow73(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow74(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow74(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow74(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow75(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow75(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow75(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow76(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow76(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow76(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow77(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow77(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow77(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow78(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow78(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow78(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow79(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow79(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow79(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow80(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow80(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow80(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow81(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow81(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow81(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow82(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow82(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow82(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @twice$fn.13.marks$arrow83(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture %tree, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i8* noundef nonnull noalias readonly align 8 %first) #0 {
entry:
  call void @marks$arrow83(%struct.UiNode* %n)
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.154 to i8*))
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Named.marked(%struct.Named* %tree)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @same(i8* %0, i8* %3, i8* %first)
  %4 = call i8* @Named.frame(%struct.Named* %tree)
  call void @marks$arrow83(%struct.UiNode* %n)
  %5 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Named.marked(%struct.Named* %tree)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  call void @same(i8* %5, i8* %8, i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*))
  ret void
}

define internal void @whole$fn.5.plain$fn.14.lengths$arrow0$fn.14.lengths$arrow1(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow0(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow0(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow1(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.5.plain$fn.14.lengths$arrow2$fn.14.lengths$arrow3(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow2(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow2(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow3(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.5.plain$fn.14.lengths$arrow4$fn.14.lengths$arrow5(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow4(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow4(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow5(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.5.plain$fn.14.lengths$arrow6$fn.14.lengths$arrow7(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow6(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow6(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow7(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.5.plain$fn.14.lengths$arrow8$fn.14.lengths$arrow9(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow8(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow8(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow9(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.5.plain$fn.15.lengths$arrow10$fn.15.lengths$arrow11(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow10(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow10(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow11(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.5.plain$fn.15.lengths$arrow12$fn.15.lengths$arrow13(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow12(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow12(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow13(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.5.plain$fn.15.lengths$arrow14$fn.15.lengths$arrow15(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow14(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow14(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow15(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.5.plain$fn.15.lengths$arrow16$fn.15.lengths$arrow17(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow16(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow16(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow17(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.7.stacked$fn.15.lengths$arrow18$fn.15.lengths$arrow19(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @stacked(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow18(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow18(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @stacked(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow19(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.5.plain$fn.15.lengths$arrow20$fn.15.lengths$arrow21(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow20(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow20(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow21(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.5.plain$fn.15.lengths$arrow22$fn.15.lengths$arrow23(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow22(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow22(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow23(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.5.plain$fn.15.lengths$arrow24$fn.15.lengths$arrow25(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow24(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow24(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow25(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.9.packedEnd$fn.15.lengths$arrow26$fn.15.lengths$arrow27(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @packedEnd(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow26(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow26(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @packedEnd(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow27(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.9.packedEnd$fn.15.lengths$arrow28$fn.15.lengths$arrow29(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @packedEnd(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow28(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow28(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @packedEnd(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow29(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.5.plain$fn.15.lengths$arrow30$fn.15.lengths$arrow31(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow30(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow30(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow31(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.5.plain$fn.15.lengths$arrow32$fn.15.lengths$arrow33(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow32(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow32(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow33(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.5.plain$fn.15.lengths$arrow34$fn.15.lengths$arrow35(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow34(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow34(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow35(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.9.packedEnd$fn.15.lengths$arrow36$fn.15.lengths$arrow37(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @packedEnd(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow36(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow36(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @packedEnd(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow37(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.9.packedEnd$fn.15.lengths$arrow38$fn.15.lengths$arrow39(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @packedEnd(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow38(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow38(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @packedEnd(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow39(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.5.plain$fn.15.lengths$arrow40$fn.15.lengths$arrow41(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow40(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow40(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow41(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.5.plain$fn.15.lengths$arrow42$fn.15.lengths$arrow43(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow42(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow42(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow43(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.5.plain$fn.15.lengths$arrow44$fn.15.lengths$arrow45(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow44(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow44(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow45(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.5.atEnd$fn.15.lengths$arrow46$fn.15.lengths$arrow47(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @atEnd(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow46(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow46(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @atEnd(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow47(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.5.plain$fn.15.lengths$arrow48$fn.15.lengths$arrow49(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow48(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow48(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow49(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.6.lifted$fn.15.lengths$arrow50$fn.15.lengths$arrow51(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @lifted(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow50(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow50(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @lifted(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow51(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.6.lifted$fn.15.lengths$arrow52$fn.15.lengths$arrow53(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @lifted(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow52(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow52(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @lifted(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow53(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.6.lifted$fn.15.lengths$arrow54$fn.15.lengths$arrow55(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @lifted(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow54(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow54(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @lifted(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow55(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @whole$fn.6.lifted$fn.15.lengths$arrow56$fn.15.lengths$arrow57(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @lifted(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow56(%struct.UiNode* %6, i32 %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow56(%struct.UiNode* %11, i32 %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @lifted(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 %from)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %24, i32 0, i32 0
  %26 = load %struct.Ref$i32*, %struct.Ref$i32** %25, align 8, !tbaa !33
  call void @lengths$arrow57(%struct.UiNode* %23, %struct.Ref$i32* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_i32(i32 %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_i32(i32 %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @share$fn.5.plain$fn.15.lengths$arrow58$fn.15.lengths$arrow59(i8* noundef nonnull noalias readonly align 8 nocapture %name, double noundef %from, double noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$f64*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow58(%struct.UiNode* %6, double %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow58(%struct.UiNode* %11, double %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %19, double %from)
  store %struct.Signal$f64* %20, %struct.Signal$f64** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$f64, %struct.Signal$f64* %24, i32 0, i32 0
  %26 = load %struct.Ref$f64*, %struct.Ref$f64** %25, align 8, !tbaa !35
  call void @lengths$arrow59(%struct.UiNode* %23, %struct.Ref$f64* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_f64(double %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %34 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %33, double %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_f64(double %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @share$fn.7.tooTall$fn.15.lengths$arrow60$fn.15.lengths$arrow61(i8* noundef nonnull noalias readonly align 8 nocapture %name, double noundef %from, double noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$f64*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @tooTall(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow60(%struct.UiNode* %6, double %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow60(%struct.UiNode* %11, double %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @tooTall(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %19, double %from)
  store %struct.Signal$f64* %20, %struct.Signal$f64** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$f64, %struct.Signal$f64* %24, i32 0, i32 0
  %26 = load %struct.Ref$f64*, %struct.Ref$f64** %25, align 8, !tbaa !35
  call void @lengths$arrow61(%struct.UiNode* %23, %struct.Ref$f64* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_f64(double %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %34 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %33, double %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_f64(double %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @share$fn.5.plain$fn.15.lengths$arrow62$fn.15.lengths$arrow63(i8* noundef nonnull noalias readonly align 8 nocapture %name, double noundef %from, double noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$f64*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow62(%struct.UiNode* %6, double %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow62(%struct.UiNode* %11, double %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %19, double %from)
  store %struct.Signal$f64* %20, %struct.Signal$f64** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$f64, %struct.Signal$f64* %24, i32 0, i32 0
  %26 = load %struct.Ref$f64*, %struct.Ref$f64** %25, align 8, !tbaa !35
  call void @lengths$arrow63(%struct.UiNode* %23, %struct.Ref$f64* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_f64(double %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %34 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %33, double %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_f64(double %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @share$fn.5.plain$fn.15.lengths$arrow64$fn.15.lengths$arrow65(i8* noundef nonnull noalias readonly align 8 nocapture %name, double noundef %from, double noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$f64*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow64(%struct.UiNode* %6, double %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow64(%struct.UiNode* %11, double %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %19, double %from)
  store %struct.Signal$f64* %20, %struct.Signal$f64** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$f64, %struct.Signal$f64* %24, i32 0, i32 0
  %26 = load %struct.Ref$f64*, %struct.Ref$f64** %25, align 8, !tbaa !35
  call void @lengths$arrow65(%struct.UiNode* %23, %struct.Ref$f64* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_f64(double %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %34 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %33, double %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_f64(double %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @share$fn.5.plain$fn.15.lengths$arrow66$fn.15.lengths$arrow67(i8* noundef nonnull noalias readonly align 8 nocapture %name, double noundef %from, double noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$f64*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow66(%struct.UiNode* %6, double %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow66(%struct.UiNode* %11, double %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %19, double %from)
  store %struct.Signal$f64* %20, %struct.Signal$f64** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$f64, %struct.Signal$f64* %24, i32 0, i32 0
  %26 = load %struct.Ref$f64*, %struct.Ref$f64** %25, align 8, !tbaa !35
  call void @lengths$arrow67(%struct.UiNode* %23, %struct.Ref$f64* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_f64(double %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %34 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %33, double %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_f64(double %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @share$fn.5.plain$fn.15.lengths$arrow68$fn.15.lengths$arrow69(i8* noundef nonnull noalias readonly align 8 nocapture %name, double noundef %from, double noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$f64*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow68(%struct.UiNode* %6, double %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow68(%struct.UiNode* %11, double %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %19, double %from)
  store %struct.Signal$f64* %20, %struct.Signal$f64** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$f64, %struct.Signal$f64* %24, i32 0, i32 0
  %26 = load %struct.Ref$f64*, %struct.Ref$f64** %25, align 8, !tbaa !35
  call void @lengths$arrow69(%struct.UiNode* %23, %struct.Ref$f64* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_f64(double %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %34 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %33, double %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_f64(double %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @share$fn.5.plain$fn.15.lengths$arrow70$fn.15.lengths$arrow71(i8* noundef nonnull noalias readonly align 8 nocapture %name, double noundef %from, double noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$f64*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow70(%struct.UiNode* %6, double %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow70(%struct.UiNode* %11, double %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %19, double %from)
  store %struct.Signal$f64* %20, %struct.Signal$f64** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$f64, %struct.Signal$f64* %24, i32 0, i32 0
  %26 = load %struct.Ref$f64*, %struct.Ref$f64** %25, align 8, !tbaa !35
  call void @lengths$arrow71(%struct.UiNode* %23, %struct.Ref$f64* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_f64(double %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %34 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %33, double %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_f64(double %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @share$fn.5.plain$fn.15.lengths$arrow72$fn.15.lengths$arrow73(i8* noundef nonnull noalias readonly align 8 nocapture %name, double noundef %from, double noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$f64*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow72(%struct.UiNode* %6, double %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow72(%struct.UiNode* %11, double %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %19, double %from)
  store %struct.Signal$f64* %20, %struct.Signal$f64** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$f64, %struct.Signal$f64* %24, i32 0, i32 0
  %26 = load %struct.Ref$f64*, %struct.Ref$f64** %25, align 8, !tbaa !35
  call void @lengths$arrow73(%struct.UiNode* %23, %struct.Ref$f64* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_f64(double %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %34 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %33, double %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_f64(double %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @share$fn.5.plain$fn.15.lengths$arrow74$fn.15.lengths$arrow75(i8* noundef nonnull noalias readonly align 8 nocapture %name, double noundef %from, double noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$f64*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow74(%struct.UiNode* %6, double %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow74(%struct.UiNode* %11, double %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %19, double %from)
  store %struct.Signal$f64* %20, %struct.Signal$f64** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$f64, %struct.Signal$f64* %24, i32 0, i32 0
  %26 = load %struct.Ref$f64*, %struct.Ref$f64** %25, align 8, !tbaa !35
  call void @lengths$arrow75(%struct.UiNode* %23, %struct.Ref$f64* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_f64(double %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %34 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %33, double %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_f64(double %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @share$fn.9.anyHeight$fn.15.lengths$arrow76$fn.15.lengths$arrow77(i8* noundef nonnull noalias readonly align 8 nocapture %name, double noundef %from, double noundef %to) #0 {
entry:
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %before.addr = alloca i8*, align 8
  %after.addr = alloca i8*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %v.addr = alloca %struct.Signal$f64*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %2)
  store %struct.Stage* %Stage.obj, %struct.Stage** %byHand.addr, align 8
  %3 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @anyHeight(%struct.Stage* %3)
  %4 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %5 = getelementptr inbounds %struct.Stage, %struct.Stage* %4, i32 0, i32 2
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !23
  call void @lengths$arrow76(%struct.UiNode* %6, double %from)
  %7 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %8 = call i8* @Stage.boxes(%struct.Stage* %7)
  store i8* %8, i8** %before.addr, align 8
  %9 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %10 = getelementptr inbounds %struct.Stage, %struct.Stage* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !23
  call void @lengths$arrow76(%struct.UiNode* %11, double %to)
  %12 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %13 = call i8* @Stage.boxes(%struct.Stage* %12)
  store i8* %13, i8** %after.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 288)
  %15 = bitcast i8* %14 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %15)
  store %struct.Rt* %15, %struct.Rt** %rt.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %17)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %bound.addr, align 8
  %18 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @anyHeight(%struct.Stage* %18)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %19, double %from)
  store %struct.Signal$f64* %20, %struct.Signal$f64** %v.addr, align 8
  %21 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %22 = getelementptr inbounds %struct.Stage, %struct.Stage* %21, i32 0, i32 2
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !23
  %24 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %25 = getelementptr inbounds %struct.Signal$f64, %struct.Signal$f64* %24, i32 0, i32 0
  %26 = load %struct.Ref$f64*, %struct.Ref$f64** %25, align 8, !tbaa !35
  call void @lengths$arrow77(%struct.UiNode* %23, %struct.Ref$f64* %26)
  %27 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.157 to i8*))
  %28 = call i8* @nish_str_from_f64(double %from)
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %31 = call i8* @Stage.boxes(%struct.Stage* %30)
  %32 = load i8*, i8** %before.addr, align 8
  call void @same(i8* %29, i8* %31, i8* %32)
  %33 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %34 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %33, double %to)
  %35 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.158 to i8*))
  %36 = call i8* @nish_str_from_f64(double %to)
  %37 = call i8* @nish_str_concat(i8* %35, i8* %36)
  %38 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %39 = call i8* @Stage.boxes(%struct.Stage* %38)
  %40 = load i8*, i8** %after.addr, align 8
  call void @same(i8* %37, i8* %39, i8* %40)
  %41 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [26 x i8] }* @.str.159 to i8*))
  %42 = load i8*, i8** %before.addr, align 8
  %43 = load i8*, i8** %after.addr, align 8
  %44 = call zeroext i1 @nish_str_eq(i8* %42, i8* %43)
  %45 = xor i1 %44, true
  call void @expect(i8* %41, i1 %45)
  ret void
}

define internal void @choice$fn.5.plain$fn.4.flow$fn.14.choices$arrow0(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %count) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %last.addr = alloca i8*, align 8
  %i.addr = alloca i32, align 4
  %now.addr = alloca i8*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %2, i32 0)
  store %struct.Signal$i32* %3, %struct.Signal$i32** %v.addr, align 8
  %4 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %5 = call %struct.Ui* @nish.makeUi(%struct.Rt* %4)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %5)
  store %struct.Stage* %Stage.obj, %struct.Stage** %bound.addr, align 8
  %6 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %6)
  %7 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %8 = getelementptr inbounds %struct.Stage, %struct.Stage* %7, i32 0, i32 2
  %9 = load %struct.UiNode*, %struct.UiNode** %8, align 8, !tbaa !23
  %10 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %11 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %10, i32 0, i32 0
  %12 = load %struct.Ref$i32*, %struct.Ref$i32** %11, align 8, !tbaa !33
  call void @choices$arrow0(%struct.UiNode* %9, %struct.Ref$i32* %12)
  %13 = call i8* @nish_alloc_struct(i64 288)
  %14 = bitcast i8* %13 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %14)
  %15 = call %struct.Ui* @nish.makeUi(%struct.Rt* %14)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %15)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %byHand.addr, align 8
  %16 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %16)
  store i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*), i8** %last.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %17 = load i32, i32* %i.addr, align 4
  %18 = icmp slt i32 %17, %count
  br i1 %18, label %for.body, label %for.end

for.body:
  %19 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %20 = load i32, i32* %i.addr, align 4
  %21 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %19, i32 %20)
  %22 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %23 = getelementptr inbounds %struct.Stage, %struct.Stage* %22, i32 0, i32 2
  %24 = load %struct.UiNode*, %struct.UiNode** %23, align 8, !tbaa !23
  %25 = load i32, i32* %i.addr, align 4
  call void @flow(%struct.UiNode* %24, i32 %25)
  %26 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %27 = call i8* @Stage.boxes(%struct.Stage* %26)
  store i8* %27, i8** %now.addr, align 8
  %28 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [3 x i8] }* @.str.160 to i8*))
  %29 = load i32, i32* %i.addr, align 4
  %30 = call i8* @nish_str_from_i32(i32 %29)
  %31 = call i8* @nish_str_concat(i8* %28, i8* %30)
  %32 = call i8* @nish_str_concat(i8* %31, i8* bitcast ({ i64, [16 x i8] }* @.str.161 to i8*))
  %33 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %34 = call i8* @Stage.boxes(%struct.Stage* %33)
  %35 = load i8*, i8** %now.addr, align 8
  call void @same(i8* %32, i8* %34, i8* %35)
  %36 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [3 x i8] }* @.str.160 to i8*))
  %37 = load i32, i32* %i.addr, align 4
  %38 = call i8* @nish_str_from_i32(i32 %37)
  %39 = call i8* @nish_str_concat(i8* %36, i8* %38)
  %40 = call i8* @nish_str_concat(i8* %39, i8* bitcast ({ i64, [23 x i8] }* @.str.162 to i8*))
  %41 = load i8*, i8** %now.addr, align 8
  %42 = load i8*, i8** %last.addr, align 8
  %43 = call zeroext i1 @nish_str_eq(i8* %41, i8* %42)
  %44 = xor i1 %43, true
  call void @expect(i8* %40, i1 %44)
  %45 = load i8*, i8** %now.addr, align 8
  store i8* %45, i8** %last.addr, align 8
  br label %for.inc

for.inc:
  %46 = load i32, i32* %i.addr, align 4
  %47 = add nsw i32 %46, 1
  store i32 %47, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %48 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [19 x i8] }* @.str.163 to i8*))
  %49 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %50 = getelementptr inbounds %struct.Stage, %struct.Stage* %49, i32 0, i32 2
  %51 = load %struct.UiNode*, %struct.UiNode** %50, align 8, !tbaa !23
  %52 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %51, i32 0, i32 11
  %53 = load i32, i32* %52, align 4, !tbaa !39
  %54 = icmp eq i32 %53, 0
  call void @expect(i8* %48, i1 %54)
  %55 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %56 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %55, i32 %count)
  %57 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [3 x i8] }* @.str.160 to i8*))
  %58 = call i8* @nish_str_from_i32(i32 %count)
  %59 = call i8* @nish_str_concat(i8* %57, i8* %58)
  %60 = call i8* @nish_str_concat(i8* %59, i8* bitcast ({ i64, [12 x i8] }* @.str.164 to i8*))
  %61 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %62 = getelementptr inbounds %struct.Stage, %struct.Stage* %61, i32 0, i32 2
  %63 = load %struct.UiNode*, %struct.UiNode** %62, align 8, !tbaa !23
  %64 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %63, i32 0, i32 11
  %65 = load i32, i32* %64, align 4, !tbaa !39
  %66 = icmp eq i32 %65, 4
  br i1 %66, label %land.rhs, label %land.end

land.rhs:
  %67 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %68 = getelementptr inbounds %struct.Stage, %struct.Stage* %67, i32 0, i32 0
  %69 = load %struct.Ui*, %struct.Ui** %68, align 8, !tbaa !20
  %70 = getelementptr inbounds %struct.Ui, %struct.Ui* %69, i32 0, i32 1
  %71 = load %struct.Dirty*, %struct.Dirty** %70, align 8, !tbaa !28
  %72 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %71, i32 0, i32 13
  %73 = load i1, i1* %72, align 1, !tbaa !37
  %74 = xor i1 %73, true
  br label %land.end

land.end:
  %75 = phi i1 [ false, %for.end ], [ %74, %land.rhs ]
  call void @expect(i8* %60, i1 %75)
  %76 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %77 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %76, i32 -1)
  %78 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [11 x i8] }* @.str.165 to i8*))
  %79 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %80 = getelementptr inbounds %struct.Stage, %struct.Stage* %79, i32 0, i32 0
  %81 = load %struct.Ui*, %struct.Ui** %80, align 8, !tbaa !20
  %82 = getelementptr inbounds %struct.Ui, %struct.Ui* %81, i32 0, i32 1
  %83 = load %struct.Dirty*, %struct.Dirty** %82, align 8, !tbaa !28
  %84 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %83, i32 0, i32 13
  %85 = load i1, i1* %84, align 1, !tbaa !37
  %86 = xor i1 %85, true
  call void @expect(i8* %78, i1 %86)
  %87 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [30 x i8] }* @.str.166 to i8*))
  %88 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %89 = call i8* @Stage.boxes(%struct.Stage* %88)
  %90 = load i8*, i8** %last.addr, align 8
  call void @same(i8* %87, i8* %89, i8* %90)
  ret void
}

define internal void @choice$fn.7.tooWide$fn.4.wrap$fn.14.choices$arrow1(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %count) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %last.addr = alloca i8*, align 8
  %i.addr = alloca i32, align 4
  %now.addr = alloca i8*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %2, i32 0)
  store %struct.Signal$i32* %3, %struct.Signal$i32** %v.addr, align 8
  %4 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %5 = call %struct.Ui* @nish.makeUi(%struct.Rt* %4)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %5)
  store %struct.Stage* %Stage.obj, %struct.Stage** %bound.addr, align 8
  %6 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @tooWide(%struct.Stage* %6)
  %7 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %8 = getelementptr inbounds %struct.Stage, %struct.Stage* %7, i32 0, i32 2
  %9 = load %struct.UiNode*, %struct.UiNode** %8, align 8, !tbaa !23
  %10 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %11 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %10, i32 0, i32 0
  %12 = load %struct.Ref$i32*, %struct.Ref$i32** %11, align 8, !tbaa !33
  call void @choices$arrow1(%struct.UiNode* %9, %struct.Ref$i32* %12)
  %13 = call i8* @nish_alloc_struct(i64 288)
  %14 = bitcast i8* %13 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %14)
  %15 = call %struct.Ui* @nish.makeUi(%struct.Rt* %14)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %15)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %byHand.addr, align 8
  %16 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @tooWide(%struct.Stage* %16)
  store i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*), i8** %last.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %17 = load i32, i32* %i.addr, align 4
  %18 = icmp slt i32 %17, %count
  br i1 %18, label %for.body, label %for.end

for.body:
  %19 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %20 = load i32, i32* %i.addr, align 4
  %21 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %19, i32 %20)
  %22 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %23 = getelementptr inbounds %struct.Stage, %struct.Stage* %22, i32 0, i32 2
  %24 = load %struct.UiNode*, %struct.UiNode** %23, align 8, !tbaa !23
  %25 = load i32, i32* %i.addr, align 4
  call void @wrap(%struct.UiNode* %24, i32 %25)
  %26 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %27 = call i8* @Stage.boxes(%struct.Stage* %26)
  store i8* %27, i8** %now.addr, align 8
  %28 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [3 x i8] }* @.str.160 to i8*))
  %29 = load i32, i32* %i.addr, align 4
  %30 = call i8* @nish_str_from_i32(i32 %29)
  %31 = call i8* @nish_str_concat(i8* %28, i8* %30)
  %32 = call i8* @nish_str_concat(i8* %31, i8* bitcast ({ i64, [16 x i8] }* @.str.161 to i8*))
  %33 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %34 = call i8* @Stage.boxes(%struct.Stage* %33)
  %35 = load i8*, i8** %now.addr, align 8
  call void @same(i8* %32, i8* %34, i8* %35)
  %36 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [3 x i8] }* @.str.160 to i8*))
  %37 = load i32, i32* %i.addr, align 4
  %38 = call i8* @nish_str_from_i32(i32 %37)
  %39 = call i8* @nish_str_concat(i8* %36, i8* %38)
  %40 = call i8* @nish_str_concat(i8* %39, i8* bitcast ({ i64, [23 x i8] }* @.str.162 to i8*))
  %41 = load i8*, i8** %now.addr, align 8
  %42 = load i8*, i8** %last.addr, align 8
  %43 = call zeroext i1 @nish_str_eq(i8* %41, i8* %42)
  %44 = xor i1 %43, true
  call void @expect(i8* %40, i1 %44)
  %45 = load i8*, i8** %now.addr, align 8
  store i8* %45, i8** %last.addr, align 8
  br label %for.inc

for.inc:
  %46 = load i32, i32* %i.addr, align 4
  %47 = add nsw i32 %46, 1
  store i32 %47, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %48 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [19 x i8] }* @.str.163 to i8*))
  %49 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %50 = getelementptr inbounds %struct.Stage, %struct.Stage* %49, i32 0, i32 2
  %51 = load %struct.UiNode*, %struct.UiNode** %50, align 8, !tbaa !23
  %52 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %51, i32 0, i32 11
  %53 = load i32, i32* %52, align 4, !tbaa !39
  %54 = icmp eq i32 %53, 0
  call void @expect(i8* %48, i1 %54)
  %55 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %56 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %55, i32 %count)
  %57 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [3 x i8] }* @.str.160 to i8*))
  %58 = call i8* @nish_str_from_i32(i32 %count)
  %59 = call i8* @nish_str_concat(i8* %57, i8* %58)
  %60 = call i8* @nish_str_concat(i8* %59, i8* bitcast ({ i64, [12 x i8] }* @.str.164 to i8*))
  %61 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %62 = getelementptr inbounds %struct.Stage, %struct.Stage* %61, i32 0, i32 2
  %63 = load %struct.UiNode*, %struct.UiNode** %62, align 8, !tbaa !23
  %64 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %63, i32 0, i32 11
  %65 = load i32, i32* %64, align 4, !tbaa !39
  %66 = icmp eq i32 %65, 4
  br i1 %66, label %land.rhs, label %land.end

land.rhs:
  %67 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %68 = getelementptr inbounds %struct.Stage, %struct.Stage* %67, i32 0, i32 0
  %69 = load %struct.Ui*, %struct.Ui** %68, align 8, !tbaa !20
  %70 = getelementptr inbounds %struct.Ui, %struct.Ui* %69, i32 0, i32 1
  %71 = load %struct.Dirty*, %struct.Dirty** %70, align 8, !tbaa !28
  %72 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %71, i32 0, i32 13
  %73 = load i1, i1* %72, align 1, !tbaa !37
  %74 = xor i1 %73, true
  br label %land.end

land.end:
  %75 = phi i1 [ false, %for.end ], [ %74, %land.rhs ]
  call void @expect(i8* %60, i1 %75)
  %76 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %77 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %76, i32 -1)
  %78 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [11 x i8] }* @.str.165 to i8*))
  %79 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %80 = getelementptr inbounds %struct.Stage, %struct.Stage* %79, i32 0, i32 0
  %81 = load %struct.Ui*, %struct.Ui** %80, align 8, !tbaa !20
  %82 = getelementptr inbounds %struct.Ui, %struct.Ui* %81, i32 0, i32 1
  %83 = load %struct.Dirty*, %struct.Dirty** %82, align 8, !tbaa !28
  %84 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %83, i32 0, i32 13
  %85 = load i1, i1* %84, align 1, !tbaa !37
  %86 = xor i1 %85, true
  call void @expect(i8* %78, i1 %86)
  %87 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [30 x i8] }* @.str.166 to i8*))
  %88 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %89 = call i8* @Stage.boxes(%struct.Stage* %88)
  %90 = load i8*, i8** %last.addr, align 8
  call void @same(i8* %87, i8* %89, i8* %90)
  ret void
}

define internal void @choice$fn.5.plain$fn.7.justify$fn.14.choices$arrow2(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %count) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %last.addr = alloca i8*, align 8
  %i.addr = alloca i32, align 4
  %now.addr = alloca i8*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %2, i32 0)
  store %struct.Signal$i32* %3, %struct.Signal$i32** %v.addr, align 8
  %4 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %5 = call %struct.Ui* @nish.makeUi(%struct.Rt* %4)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %5)
  store %struct.Stage* %Stage.obj, %struct.Stage** %bound.addr, align 8
  %6 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @plain(%struct.Stage* %6)
  %7 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %8 = getelementptr inbounds %struct.Stage, %struct.Stage* %7, i32 0, i32 2
  %9 = load %struct.UiNode*, %struct.UiNode** %8, align 8, !tbaa !23
  %10 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %11 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %10, i32 0, i32 0
  %12 = load %struct.Ref$i32*, %struct.Ref$i32** %11, align 8, !tbaa !33
  call void @choices$arrow2(%struct.UiNode* %9, %struct.Ref$i32* %12)
  %13 = call i8* @nish_alloc_struct(i64 288)
  %14 = bitcast i8* %13 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %14)
  %15 = call %struct.Ui* @nish.makeUi(%struct.Rt* %14)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %15)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %byHand.addr, align 8
  %16 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @plain(%struct.Stage* %16)
  store i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*), i8** %last.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %17 = load i32, i32* %i.addr, align 4
  %18 = icmp slt i32 %17, %count
  br i1 %18, label %for.body, label %for.end

for.body:
  %19 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %20 = load i32, i32* %i.addr, align 4
  %21 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %19, i32 %20)
  %22 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %23 = getelementptr inbounds %struct.Stage, %struct.Stage* %22, i32 0, i32 2
  %24 = load %struct.UiNode*, %struct.UiNode** %23, align 8, !tbaa !23
  %25 = load i32, i32* %i.addr, align 4
  call void @justify(%struct.UiNode* %24, i32 %25)
  %26 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %27 = call i8* @Stage.boxes(%struct.Stage* %26)
  store i8* %27, i8** %now.addr, align 8
  %28 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [3 x i8] }* @.str.160 to i8*))
  %29 = load i32, i32* %i.addr, align 4
  %30 = call i8* @nish_str_from_i32(i32 %29)
  %31 = call i8* @nish_str_concat(i8* %28, i8* %30)
  %32 = call i8* @nish_str_concat(i8* %31, i8* bitcast ({ i64, [16 x i8] }* @.str.161 to i8*))
  %33 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %34 = call i8* @Stage.boxes(%struct.Stage* %33)
  %35 = load i8*, i8** %now.addr, align 8
  call void @same(i8* %32, i8* %34, i8* %35)
  %36 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [3 x i8] }* @.str.160 to i8*))
  %37 = load i32, i32* %i.addr, align 4
  %38 = call i8* @nish_str_from_i32(i32 %37)
  %39 = call i8* @nish_str_concat(i8* %36, i8* %38)
  %40 = call i8* @nish_str_concat(i8* %39, i8* bitcast ({ i64, [23 x i8] }* @.str.162 to i8*))
  %41 = load i8*, i8** %now.addr, align 8
  %42 = load i8*, i8** %last.addr, align 8
  %43 = call zeroext i1 @nish_str_eq(i8* %41, i8* %42)
  %44 = xor i1 %43, true
  call void @expect(i8* %40, i1 %44)
  %45 = load i8*, i8** %now.addr, align 8
  store i8* %45, i8** %last.addr, align 8
  br label %for.inc

for.inc:
  %46 = load i32, i32* %i.addr, align 4
  %47 = add nsw i32 %46, 1
  store i32 %47, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %48 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [19 x i8] }* @.str.163 to i8*))
  %49 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %50 = getelementptr inbounds %struct.Stage, %struct.Stage* %49, i32 0, i32 2
  %51 = load %struct.UiNode*, %struct.UiNode** %50, align 8, !tbaa !23
  %52 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %51, i32 0, i32 11
  %53 = load i32, i32* %52, align 4, !tbaa !39
  %54 = icmp eq i32 %53, 0
  call void @expect(i8* %48, i1 %54)
  %55 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %56 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %55, i32 %count)
  %57 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [3 x i8] }* @.str.160 to i8*))
  %58 = call i8* @nish_str_from_i32(i32 %count)
  %59 = call i8* @nish_str_concat(i8* %57, i8* %58)
  %60 = call i8* @nish_str_concat(i8* %59, i8* bitcast ({ i64, [12 x i8] }* @.str.164 to i8*))
  %61 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %62 = getelementptr inbounds %struct.Stage, %struct.Stage* %61, i32 0, i32 2
  %63 = load %struct.UiNode*, %struct.UiNode** %62, align 8, !tbaa !23
  %64 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %63, i32 0, i32 11
  %65 = load i32, i32* %64, align 4, !tbaa !39
  %66 = icmp eq i32 %65, 4
  br i1 %66, label %land.rhs, label %land.end

land.rhs:
  %67 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %68 = getelementptr inbounds %struct.Stage, %struct.Stage* %67, i32 0, i32 0
  %69 = load %struct.Ui*, %struct.Ui** %68, align 8, !tbaa !20
  %70 = getelementptr inbounds %struct.Ui, %struct.Ui* %69, i32 0, i32 1
  %71 = load %struct.Dirty*, %struct.Dirty** %70, align 8, !tbaa !28
  %72 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %71, i32 0, i32 13
  %73 = load i1, i1* %72, align 1, !tbaa !37
  %74 = xor i1 %73, true
  br label %land.end

land.end:
  %75 = phi i1 [ false, %for.end ], [ %74, %land.rhs ]
  call void @expect(i8* %60, i1 %75)
  %76 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %77 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %76, i32 -1)
  %78 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [11 x i8] }* @.str.165 to i8*))
  %79 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %80 = getelementptr inbounds %struct.Stage, %struct.Stage* %79, i32 0, i32 0
  %81 = load %struct.Ui*, %struct.Ui** %80, align 8, !tbaa !20
  %82 = getelementptr inbounds %struct.Ui, %struct.Ui* %81, i32 0, i32 1
  %83 = load %struct.Dirty*, %struct.Dirty** %82, align 8, !tbaa !28
  %84 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %83, i32 0, i32 13
  %85 = load i1, i1* %84, align 1, !tbaa !37
  %86 = xor i1 %85, true
  call void @expect(i8* %78, i1 %86)
  %87 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [30 x i8] }* @.str.166 to i8*))
  %88 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %89 = call i8* @Stage.boxes(%struct.Stage* %88)
  %90 = load i8*, i8** %last.addr, align 8
  call void @same(i8* %87, i8* %89, i8* %90)
  ret void
}

define internal void @choice$fn.8.twoFonts$fn.5.items$fn.14.choices$arrow3(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %count) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %last.addr = alloca i8*, align 8
  %i.addr = alloca i32, align 4
  %now.addr = alloca i8*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %2, i32 0)
  store %struct.Signal$i32* %3, %struct.Signal$i32** %v.addr, align 8
  %4 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %5 = call %struct.Ui* @nish.makeUi(%struct.Rt* %4)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %5)
  store %struct.Stage* %Stage.obj, %struct.Stage** %bound.addr, align 8
  %6 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @twoFonts(%struct.Stage* %6)
  %7 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %8 = getelementptr inbounds %struct.Stage, %struct.Stage* %7, i32 0, i32 2
  %9 = load %struct.UiNode*, %struct.UiNode** %8, align 8, !tbaa !23
  %10 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %11 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %10, i32 0, i32 0
  %12 = load %struct.Ref$i32*, %struct.Ref$i32** %11, align 8, !tbaa !33
  call void @choices$arrow3(%struct.UiNode* %9, %struct.Ref$i32* %12)
  %13 = call i8* @nish_alloc_struct(i64 288)
  %14 = bitcast i8* %13 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %14)
  %15 = call %struct.Ui* @nish.makeUi(%struct.Rt* %14)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %15)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %byHand.addr, align 8
  %16 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @twoFonts(%struct.Stage* %16)
  store i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*), i8** %last.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %17 = load i32, i32* %i.addr, align 4
  %18 = icmp slt i32 %17, %count
  br i1 %18, label %for.body, label %for.end

for.body:
  %19 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %20 = load i32, i32* %i.addr, align 4
  %21 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %19, i32 %20)
  %22 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %23 = getelementptr inbounds %struct.Stage, %struct.Stage* %22, i32 0, i32 2
  %24 = load %struct.UiNode*, %struct.UiNode** %23, align 8, !tbaa !23
  %25 = load i32, i32* %i.addr, align 4
  call void @items(%struct.UiNode* %24, i32 %25)
  %26 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %27 = call i8* @Stage.boxes(%struct.Stage* %26)
  store i8* %27, i8** %now.addr, align 8
  %28 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [3 x i8] }* @.str.160 to i8*))
  %29 = load i32, i32* %i.addr, align 4
  %30 = call i8* @nish_str_from_i32(i32 %29)
  %31 = call i8* @nish_str_concat(i8* %28, i8* %30)
  %32 = call i8* @nish_str_concat(i8* %31, i8* bitcast ({ i64, [16 x i8] }* @.str.161 to i8*))
  %33 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %34 = call i8* @Stage.boxes(%struct.Stage* %33)
  %35 = load i8*, i8** %now.addr, align 8
  call void @same(i8* %32, i8* %34, i8* %35)
  %36 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [3 x i8] }* @.str.160 to i8*))
  %37 = load i32, i32* %i.addr, align 4
  %38 = call i8* @nish_str_from_i32(i32 %37)
  %39 = call i8* @nish_str_concat(i8* %36, i8* %38)
  %40 = call i8* @nish_str_concat(i8* %39, i8* bitcast ({ i64, [23 x i8] }* @.str.162 to i8*))
  %41 = load i8*, i8** %now.addr, align 8
  %42 = load i8*, i8** %last.addr, align 8
  %43 = call zeroext i1 @nish_str_eq(i8* %41, i8* %42)
  %44 = xor i1 %43, true
  call void @expect(i8* %40, i1 %44)
  %45 = load i8*, i8** %now.addr, align 8
  store i8* %45, i8** %last.addr, align 8
  br label %for.inc

for.inc:
  %46 = load i32, i32* %i.addr, align 4
  %47 = add nsw i32 %46, 1
  store i32 %47, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %48 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [19 x i8] }* @.str.163 to i8*))
  %49 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %50 = getelementptr inbounds %struct.Stage, %struct.Stage* %49, i32 0, i32 2
  %51 = load %struct.UiNode*, %struct.UiNode** %50, align 8, !tbaa !23
  %52 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %51, i32 0, i32 11
  %53 = load i32, i32* %52, align 4, !tbaa !39
  %54 = icmp eq i32 %53, 0
  call void @expect(i8* %48, i1 %54)
  %55 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %56 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %55, i32 %count)
  %57 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [3 x i8] }* @.str.160 to i8*))
  %58 = call i8* @nish_str_from_i32(i32 %count)
  %59 = call i8* @nish_str_concat(i8* %57, i8* %58)
  %60 = call i8* @nish_str_concat(i8* %59, i8* bitcast ({ i64, [12 x i8] }* @.str.164 to i8*))
  %61 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %62 = getelementptr inbounds %struct.Stage, %struct.Stage* %61, i32 0, i32 2
  %63 = load %struct.UiNode*, %struct.UiNode** %62, align 8, !tbaa !23
  %64 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %63, i32 0, i32 11
  %65 = load i32, i32* %64, align 4, !tbaa !39
  %66 = icmp eq i32 %65, 4
  br i1 %66, label %land.rhs, label %land.end

land.rhs:
  %67 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %68 = getelementptr inbounds %struct.Stage, %struct.Stage* %67, i32 0, i32 0
  %69 = load %struct.Ui*, %struct.Ui** %68, align 8, !tbaa !20
  %70 = getelementptr inbounds %struct.Ui, %struct.Ui* %69, i32 0, i32 1
  %71 = load %struct.Dirty*, %struct.Dirty** %70, align 8, !tbaa !28
  %72 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %71, i32 0, i32 13
  %73 = load i1, i1* %72, align 1, !tbaa !37
  %74 = xor i1 %73, true
  br label %land.end

land.end:
  %75 = phi i1 [ false, %for.end ], [ %74, %land.rhs ]
  call void @expect(i8* %60, i1 %75)
  %76 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %77 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %76, i32 -1)
  %78 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [11 x i8] }* @.str.165 to i8*))
  %79 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %80 = getelementptr inbounds %struct.Stage, %struct.Stage* %79, i32 0, i32 0
  %81 = load %struct.Ui*, %struct.Ui** %80, align 8, !tbaa !20
  %82 = getelementptr inbounds %struct.Ui, %struct.Ui* %81, i32 0, i32 1
  %83 = load %struct.Dirty*, %struct.Dirty** %82, align 8, !tbaa !28
  %84 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %83, i32 0, i32 13
  %85 = load i1, i1* %84, align 1, !tbaa !37
  %86 = xor i1 %85, true
  call void @expect(i8* %78, i1 %86)
  %87 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [30 x i8] }* @.str.166 to i8*))
  %88 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %89 = call i8* @Stage.boxes(%struct.Stage* %88)
  %90 = load i8*, i8** %last.addr, align 8
  call void @same(i8* %87, i8* %89, i8* %90)
  ret void
}

define internal void @choice$fn.8.twoLines$fn.7.content$fn.14.choices$arrow4(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %count) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %last.addr = alloca i8*, align 8
  %i.addr = alloca i32, align 4
  %now.addr = alloca i8*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %2, i32 0)
  store %struct.Signal$i32* %3, %struct.Signal$i32** %v.addr, align 8
  %4 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %5 = call %struct.Ui* @nish.makeUi(%struct.Rt* %4)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %5)
  store %struct.Stage* %Stage.obj, %struct.Stage** %bound.addr, align 8
  %6 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @twoLines(%struct.Stage* %6)
  %7 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %8 = getelementptr inbounds %struct.Stage, %struct.Stage* %7, i32 0, i32 2
  %9 = load %struct.UiNode*, %struct.UiNode** %8, align 8, !tbaa !23
  %10 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %11 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %10, i32 0, i32 0
  %12 = load %struct.Ref$i32*, %struct.Ref$i32** %11, align 8, !tbaa !33
  call void @choices$arrow4(%struct.UiNode* %9, %struct.Ref$i32* %12)
  %13 = call i8* @nish_alloc_struct(i64 288)
  %14 = bitcast i8* %13 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %14)
  %15 = call %struct.Ui* @nish.makeUi(%struct.Rt* %14)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %15)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %byHand.addr, align 8
  %16 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @twoLines(%struct.Stage* %16)
  store i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*), i8** %last.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %17 = load i32, i32* %i.addr, align 4
  %18 = icmp slt i32 %17, %count
  br i1 %18, label %for.body, label %for.end

for.body:
  %19 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %20 = load i32, i32* %i.addr, align 4
  %21 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %19, i32 %20)
  %22 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %23 = getelementptr inbounds %struct.Stage, %struct.Stage* %22, i32 0, i32 2
  %24 = load %struct.UiNode*, %struct.UiNode** %23, align 8, !tbaa !23
  %25 = load i32, i32* %i.addr, align 4
  call void @content(%struct.UiNode* %24, i32 %25)
  %26 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %27 = call i8* @Stage.boxes(%struct.Stage* %26)
  store i8* %27, i8** %now.addr, align 8
  %28 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [3 x i8] }* @.str.160 to i8*))
  %29 = load i32, i32* %i.addr, align 4
  %30 = call i8* @nish_str_from_i32(i32 %29)
  %31 = call i8* @nish_str_concat(i8* %28, i8* %30)
  %32 = call i8* @nish_str_concat(i8* %31, i8* bitcast ({ i64, [16 x i8] }* @.str.161 to i8*))
  %33 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %34 = call i8* @Stage.boxes(%struct.Stage* %33)
  %35 = load i8*, i8** %now.addr, align 8
  call void @same(i8* %32, i8* %34, i8* %35)
  %36 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [3 x i8] }* @.str.160 to i8*))
  %37 = load i32, i32* %i.addr, align 4
  %38 = call i8* @nish_str_from_i32(i32 %37)
  %39 = call i8* @nish_str_concat(i8* %36, i8* %38)
  %40 = call i8* @nish_str_concat(i8* %39, i8* bitcast ({ i64, [23 x i8] }* @.str.162 to i8*))
  %41 = load i8*, i8** %now.addr, align 8
  %42 = load i8*, i8** %last.addr, align 8
  %43 = call zeroext i1 @nish_str_eq(i8* %41, i8* %42)
  %44 = xor i1 %43, true
  call void @expect(i8* %40, i1 %44)
  %45 = load i8*, i8** %now.addr, align 8
  store i8* %45, i8** %last.addr, align 8
  br label %for.inc

for.inc:
  %46 = load i32, i32* %i.addr, align 4
  %47 = add nsw i32 %46, 1
  store i32 %47, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %48 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [19 x i8] }* @.str.163 to i8*))
  %49 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %50 = getelementptr inbounds %struct.Stage, %struct.Stage* %49, i32 0, i32 2
  %51 = load %struct.UiNode*, %struct.UiNode** %50, align 8, !tbaa !23
  %52 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %51, i32 0, i32 11
  %53 = load i32, i32* %52, align 4, !tbaa !39
  %54 = icmp eq i32 %53, 0
  call void @expect(i8* %48, i1 %54)
  %55 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %56 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %55, i32 %count)
  %57 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [3 x i8] }* @.str.160 to i8*))
  %58 = call i8* @nish_str_from_i32(i32 %count)
  %59 = call i8* @nish_str_concat(i8* %57, i8* %58)
  %60 = call i8* @nish_str_concat(i8* %59, i8* bitcast ({ i64, [12 x i8] }* @.str.164 to i8*))
  %61 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %62 = getelementptr inbounds %struct.Stage, %struct.Stage* %61, i32 0, i32 2
  %63 = load %struct.UiNode*, %struct.UiNode** %62, align 8, !tbaa !23
  %64 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %63, i32 0, i32 11
  %65 = load i32, i32* %64, align 4, !tbaa !39
  %66 = icmp eq i32 %65, 4
  br i1 %66, label %land.rhs, label %land.end

land.rhs:
  %67 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %68 = getelementptr inbounds %struct.Stage, %struct.Stage* %67, i32 0, i32 0
  %69 = load %struct.Ui*, %struct.Ui** %68, align 8, !tbaa !20
  %70 = getelementptr inbounds %struct.Ui, %struct.Ui* %69, i32 0, i32 1
  %71 = load %struct.Dirty*, %struct.Dirty** %70, align 8, !tbaa !28
  %72 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %71, i32 0, i32 13
  %73 = load i1, i1* %72, align 1, !tbaa !37
  %74 = xor i1 %73, true
  br label %land.end

land.end:
  %75 = phi i1 [ false, %for.end ], [ %74, %land.rhs ]
  call void @expect(i8* %60, i1 %75)
  %76 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %77 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %76, i32 -1)
  %78 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [11 x i8] }* @.str.165 to i8*))
  %79 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %80 = getelementptr inbounds %struct.Stage, %struct.Stage* %79, i32 0, i32 0
  %81 = load %struct.Ui*, %struct.Ui** %80, align 8, !tbaa !20
  %82 = getelementptr inbounds %struct.Ui, %struct.Ui* %81, i32 0, i32 1
  %83 = load %struct.Dirty*, %struct.Dirty** %82, align 8, !tbaa !28
  %84 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %83, i32 0, i32 13
  %85 = load i1, i1* %84, align 1, !tbaa !37
  %86 = xor i1 %85, true
  call void @expect(i8* %78, i1 %86)
  %87 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [30 x i8] }* @.str.166 to i8*))
  %88 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %89 = call i8* @Stage.boxes(%struct.Stage* %88)
  %90 = load i8*, i8** %last.addr, align 8
  call void @same(i8* %87, i8* %89, i8* %90)
  ret void
}

define internal void @choice$fn.5.inRow$fn.4.self$fn.14.choices$arrow5(i8* noundef nonnull noalias readonly align 8 nocapture %name, i32 noundef %count) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %v.addr = alloca %struct.Signal$i32*, align 8
  %bound.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %byHand.addr = alloca %struct.Stage*, align 8
  %Stage.obj.1 = alloca %struct.Stage, align 8
  %last.addr = alloca i8*, align 8
  %i.addr = alloca i32, align 4
  %now.addr = alloca i8*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %2, i32 0)
  store %struct.Signal$i32* %3, %struct.Signal$i32** %v.addr, align 8
  %4 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %5 = call %struct.Ui* @nish.makeUi(%struct.Rt* %4)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, %struct.Ui* %5)
  store %struct.Stage* %Stage.obj, %struct.Stage** %bound.addr, align 8
  %6 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  call void @inRow(%struct.Stage* %6)
  %7 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %8 = getelementptr inbounds %struct.Stage, %struct.Stage* %7, i32 0, i32 2
  %9 = load %struct.UiNode*, %struct.UiNode** %8, align 8, !tbaa !23
  %10 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %11 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %10, i32 0, i32 0
  %12 = load %struct.Ref$i32*, %struct.Ref$i32** %11, align 8, !tbaa !33
  call void @choices$arrow5(%struct.UiNode* %9, %struct.Ref$i32* %12)
  %13 = call i8* @nish_alloc_struct(i64 288)
  %14 = bitcast i8* %13 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %14)
  %15 = call %struct.Ui* @nish.makeUi(%struct.Rt* %14)
  call void @Stage.constructor(%struct.Stage* %Stage.obj.1, %struct.Ui* %15)
  store %struct.Stage* %Stage.obj.1, %struct.Stage** %byHand.addr, align 8
  %16 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  call void @inRow(%struct.Stage* %16)
  store i8* bitcast ({ i64, [1 x i8] }* @.str.156 to i8*), i8** %last.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %17 = load i32, i32* %i.addr, align 4
  %18 = icmp slt i32 %17, %count
  br i1 %18, label %for.body, label %for.end

for.body:
  %19 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %20 = load i32, i32* %i.addr, align 4
  %21 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %19, i32 %20)
  %22 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %23 = getelementptr inbounds %struct.Stage, %struct.Stage* %22, i32 0, i32 2
  %24 = load %struct.UiNode*, %struct.UiNode** %23, align 8, !tbaa !23
  %25 = load i32, i32* %i.addr, align 4
  call void @self(%struct.UiNode* %24, i32 %25)
  %26 = load %struct.Stage*, %struct.Stage** %byHand.addr, align 8
  %27 = call i8* @Stage.boxes(%struct.Stage* %26)
  store i8* %27, i8** %now.addr, align 8
  %28 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [3 x i8] }* @.str.160 to i8*))
  %29 = load i32, i32* %i.addr, align 4
  %30 = call i8* @nish_str_from_i32(i32 %29)
  %31 = call i8* @nish_str_concat(i8* %28, i8* %30)
  %32 = call i8* @nish_str_concat(i8* %31, i8* bitcast ({ i64, [16 x i8] }* @.str.161 to i8*))
  %33 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %34 = call i8* @Stage.boxes(%struct.Stage* %33)
  %35 = load i8*, i8** %now.addr, align 8
  call void @same(i8* %32, i8* %34, i8* %35)
  %36 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [3 x i8] }* @.str.160 to i8*))
  %37 = load i32, i32* %i.addr, align 4
  %38 = call i8* @nish_str_from_i32(i32 %37)
  %39 = call i8* @nish_str_concat(i8* %36, i8* %38)
  %40 = call i8* @nish_str_concat(i8* %39, i8* bitcast ({ i64, [23 x i8] }* @.str.162 to i8*))
  %41 = load i8*, i8** %now.addr, align 8
  %42 = load i8*, i8** %last.addr, align 8
  %43 = call zeroext i1 @nish_str_eq(i8* %41, i8* %42)
  %44 = xor i1 %43, true
  call void @expect(i8* %40, i1 %44)
  %45 = load i8*, i8** %now.addr, align 8
  store i8* %45, i8** %last.addr, align 8
  br label %for.inc

for.inc:
  %46 = load i32, i32* %i.addr, align 4
  %47 = add nsw i32 %46, 1
  store i32 %47, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %48 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [19 x i8] }* @.str.163 to i8*))
  %49 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %50 = getelementptr inbounds %struct.Stage, %struct.Stage* %49, i32 0, i32 2
  %51 = load %struct.UiNode*, %struct.UiNode** %50, align 8, !tbaa !23
  %52 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %51, i32 0, i32 11
  %53 = load i32, i32* %52, align 4, !tbaa !39
  %54 = icmp eq i32 %53, 0
  call void @expect(i8* %48, i1 %54)
  %55 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %56 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %55, i32 %count)
  %57 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [3 x i8] }* @.str.160 to i8*))
  %58 = call i8* @nish_str_from_i32(i32 %count)
  %59 = call i8* @nish_str_concat(i8* %57, i8* %58)
  %60 = call i8* @nish_str_concat(i8* %59, i8* bitcast ({ i64, [12 x i8] }* @.str.164 to i8*))
  %61 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %62 = getelementptr inbounds %struct.Stage, %struct.Stage* %61, i32 0, i32 2
  %63 = load %struct.UiNode*, %struct.UiNode** %62, align 8, !tbaa !23
  %64 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %63, i32 0, i32 11
  %65 = load i32, i32* %64, align 4, !tbaa !39
  %66 = icmp eq i32 %65, 4
  br i1 %66, label %land.rhs, label %land.end

land.rhs:
  %67 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %68 = getelementptr inbounds %struct.Stage, %struct.Stage* %67, i32 0, i32 0
  %69 = load %struct.Ui*, %struct.Ui** %68, align 8, !tbaa !20
  %70 = getelementptr inbounds %struct.Ui, %struct.Ui* %69, i32 0, i32 1
  %71 = load %struct.Dirty*, %struct.Dirty** %70, align 8, !tbaa !28
  %72 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %71, i32 0, i32 13
  %73 = load i1, i1* %72, align 1, !tbaa !37
  %74 = xor i1 %73, true
  br label %land.end

land.end:
  %75 = phi i1 [ false, %for.end ], [ %74, %land.rhs ]
  call void @expect(i8* %60, i1 %75)
  %76 = load %struct.Signal$i32*, %struct.Signal$i32** %v.addr, align 8
  %77 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %76, i32 -1)
  %78 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [11 x i8] }* @.str.165 to i8*))
  %79 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %80 = getelementptr inbounds %struct.Stage, %struct.Stage* %79, i32 0, i32 0
  %81 = load %struct.Ui*, %struct.Ui** %80, align 8, !tbaa !20
  %82 = getelementptr inbounds %struct.Ui, %struct.Ui* %81, i32 0, i32 1
  %83 = load %struct.Dirty*, %struct.Dirty** %82, align 8, !tbaa !28
  %84 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %83, i32 0, i32 13
  %85 = load i1, i1* %84, align 1, !tbaa !37
  %86 = xor i1 %85, true
  call void @expect(i8* %78, i1 %86)
  %87 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [30 x i8] }* @.str.166 to i8*))
  %88 = load %struct.Stage*, %struct.Stage** %bound.addr, align 8
  %89 = call i8* @Stage.boxes(%struct.Stage* %88)
  %90 = load i8*, i8** %last.addr, align 8
  call void @same(i8* %87, i8* %89, i8* %90)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!40, !41, !42, !43, !44}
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
!19 = !{!"Stage", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40}
!20 = !{!19, !13, i64 0}
!21 = !{!19, !13, i64 24}
!22 = !{!19, !13, i64 32}
!23 = !{!19, !13, i64 16}
!24 = !{!19, !13, i64 40}
!25 = !{!19, !13, i64 8}
!26 = !{!"double", !6, i64 0}
!27 = !{!"Ui", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !14, i64 64, !14, i64 68, !26, i64 72, !15, i64 80, !13, i64 88, !13, i64 96, !13, i64 104, !13, i64 112, !13, i64 120, !13, i64 128, !13, i64 136, !13, i64 144, !13, i64 152}
!28 = !{!27, !13, i64 8}
!29 = !{!9, !7, i64 8}
!30 = !{!"Signal$bool", !13, i64 0}
!31 = !{!30, !13, i64 0}
!32 = !{!"Signal$i32", !13, i64 0}
!33 = !{!32, !13, i64 0}
!34 = !{!"Signal$f64", !13, i64 0}
!35 = !{!34, !13, i64 0}
!36 = !{!"Dirty", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !13, i64 64, !13, i64 72, !26, i64 80, !26, i64 88, !14, i64 96, !15, i64 100, !15, i64 101, !15, i64 102, !15, i64 103}
!37 = !{!36, !15, i64 100}
!38 = !{!"UiNode", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !13, i64 64, !26, i64 72, !14, i64 80, !14, i64 84, !13, i64 88, !13, i64 96, !14, i64 104, !14, i64 108, !14, i64 112, !14, i64 116, !14, i64 120, !14, i64 124, !14, i64 128, !14, i64 132, !14, i64 136, !26, i64 144, !26, i64 152, !14, i64 160, !14, i64 164, !14, i64 168, !14, i64 172, !15, i64 176, !15, i64 177, !15, i64 178, !15, i64 179, !15, i64 180, !15, i64 181}
!39 = !{!38, !14, i64 84}
!40 = !{i32 8, !"cf-protection-branch", i32 1}
!41 = !{i32 8, !"cf-protection-return", i32 1}
!42 = !{i32 8, !"branch-target-enforcement", i32 1}
!43 = !{i32 8, !"sign-return-address", i32 1}
!44 = !{i32 4, !"probe-stack", !"inline-asm"}
