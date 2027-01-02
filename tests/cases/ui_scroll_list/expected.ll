%struct.Tally = type { i32, i32 }
%struct.Page = type { %struct.Rt*, %struct.Ui*, %struct.Input*, %struct.Signal$i32*, %struct.VirtualList* }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Input = type { %struct.Ui*, %struct.UiEvent*, %struct.Focus*, %struct.nish_array*, %struct.nish_array*, double, double, %struct.Sides*, double, double, %struct.UiNode*, i32, i1, %struct.UiNode* }
%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Layout*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.nish_array*, i32, i32, double, i1, %struct.UiEvent*, %struct.Routing*, %struct.Face*, %struct.TextLines*, %struct.nish_array*, %struct.Scope*, %struct.Signal$i32*, %struct.Signal$$Theme*, %struct.Ui* }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, %struct.NodeInput*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, %struct.Face*, %struct.Picture*, i32, i32, i32, i32, i32, i32, i32, i32, i32, double, double, i32, i32, i32, i32, i1, i1, i1, i1, i1, i1 }
%struct.Row = type { %struct.Ui*, %struct.Signal$i32*, %struct.UiNode*, double }
%struct.VirtualList = type { %struct.UiNode*, %struct.Scroll*, %struct.Signal$i32*, %struct.nish_array*, %struct.Scope*, double, %struct.Heights*, double, i32, i32, i32, i32, i32, i32 }
%struct.Store$$Row = type { %struct.Rt*, i32, %struct.Cells$$Row$i32*, %struct.Cells$$Row$f64*, %struct.Cells$$Row$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Row$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Row$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Row$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.Scope = type { %struct.Rt*, i32, i32 }
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.Scroll = type { %struct.UiNode*, %struct.Signal$f64*, %struct.Signal$f64*, %struct.UiNode*, %struct.Axis*, %struct.Axis*, %struct.Handler*, double, double, double }
%struct.Heights = type { double, %struct.nish_array*, i32 }
%struct.Signal$f64 = type { %struct.Ref$f64* }
%struct.Axis = type { %struct.Signal$f64*, %struct.UiNode*, double, double, double, double, double, double, double, double, double, double, i1 }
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
%struct.Signal$$Theme = type { %struct.Ref$$Theme* }
%struct.Ref$$Theme = type { %struct.Rt*, i32, i32, %struct.Theme* }
%struct.Theme = type { i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, double, double, double, double, double, %struct.nish_array* }
%struct.Shadow = type { double, double, double, double, double, i32, i1 }
%struct.ThemeToken = type { i8*, i32, i32, double, double, %struct.nish_array*, %struct.nish_array*, %struct.Typography*, i1, i8* }
%struct.Typography = type { %struct.nish_array*, double, double, double, double }
%struct.Pace = type { double, double, double, double, double, i1, double, double }
%struct.Sides = type { double, double, double, double }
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
%struct.Focus = type { %struct.Ui*, %struct.Signal$i32*, %struct.UiNode*, i32, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.Sides* }
%struct.TermEvent = type { i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i8*, i32, i32, i32, i32, %struct.nish_array*, i1 }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_result.bool.str = type { i1, i1, i8* }
%struct.nish_result.$Theme.en$Stale = type { i1, %struct.Theme*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_storage_0_ROWS.data = global [1 x %struct.Store$$Row*] zeroinitializer, align 16
@nish_storage_0_ROWS = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Store$$Row*]* @nish_storage_0_ROWS.data to i8*) }, align 8
@nish_storage_0_TALLY.data = global [1 x %struct.Tally*] zeroinitializer, align 16
@nish_storage_0_TALLY = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Tally*]* @nish_storage_0_TALLY.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"item \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"-\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"it shows the items from the first\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"0-4\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [62 x i8] } { i64 61, [62 x i8] c"with a row for each of five, two more, and three on each side\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"item i is on row i\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"0 1 2 3 4 5 6 7 8 9 10 11 12\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"the end is where the last item is at the bottom\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"a wheel inside a row shows one that is cut at each end\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"0-5\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"and lays nothing out\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"the rows moved up\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"at 100 the items are 5 to 9\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"5-9\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"the rows that went out took the next items\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"13 14 2 3 4 5 6 7 8 9 10 11 12\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"and only they were laid out\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"13 14\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"an arrow key goes two rows\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"7-11\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"and lays out two\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"15 16\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"a page goes less than a view\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"11-16\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"and lays out what it has to\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"17 18 19 20\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"End goes to the last item\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"995-999\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"which has the rows in the same order\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"988 989 990 991 992 993 994 995 996 997 998 999 987\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"and Home to the first\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"no row was built since\00" }, align 8
@llvm.global_ctors = appending global [1 x { i32, void ()*, i8* }] [{ i32, void ()*, i8* } { i32 101, void ()* @nish.round.init, i8* null }]
@.str.34 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"a wheel goes from end to end of a million items\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"and back\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"which took nothing from the arena\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"there are the 13 rows there were\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"and no other node of the graph\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"scrollToIndex puts the item at the top\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"500000-500004\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"or as near as the end lets it\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"999995-999999\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"one before the first is the first\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"and one after the last is the last\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"NaN is the start\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"something huge the end\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"and below 0 the start\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"which the signal says as well\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [59 x i8] } { i64 58, [59 x i8] c"fewer items while it is at the end leave it at the new end\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"45-49\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"and so does the signal\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"fewer than fit show all of them\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"0-2\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"and the other rows show none\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"0 1 2 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"which is not drawn\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"so there is nothing to scroll\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"no items show none\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"-1--1\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"and there is none to go to\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"fewer than none are none\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"the most there can be start at the first\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"and end where the rows still have a number\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"1073741819-1073741823\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"an empty list builds no row\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"until there is an item\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"0-1 2\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"a view with no height shows nothing\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"-1--1 0\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"and still nothing after a jump\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"but remembers it\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"30-34\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a higher view makes more rows\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"30-39 18\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"and keeps them when it is lower again\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"30-34 18\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a row height of 0 is 1\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"0-99\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"and so is one below it\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"no view has more than 4096 rows\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"item 2 has a row\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a click is one on the item\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"whose row has the focus\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"it keeps it while it is a little out of view\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"and the view has it once the row has another item\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"so the keys still scroll\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"to come back gives it to no row\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"a press whose row went to another item is no click\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"a tap is a click\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"a finger that drags from a row scrolls\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"3-7\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"and clicks nothing\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"Tab goes to the view first\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"then to every item in turn, and each is in view\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"which scrolled no further than it had to\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"35-39\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"up to where it came\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"10-14\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"a finger leaves the list on its way\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"scrollToIndex ends that\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"and the item is at the top\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"so does a write to the signal\00" }, align 8
@.str.103 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"which is where the list is\00" }, align 8
@.str.104 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"20-24\00" }, align 8
@.str.105 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a press is on item 19\00" }, align 8
@.str.106 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a larger view makes rows\00" }, align 8
@.str.107 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"and leaves the ones in view on their items\00" }, align 8
@.str.108 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"with the focus\00" }, align 8
@.str.109 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"and the press\00" }, align 8
@.str.110 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"one graph leaves the list of another alone\00" }, align 8
@.str.111 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"0-4 10-14\00" }, align 8
@.str.112 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"both ways\00" }, align 8
@.str.113 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"20-24 10-14\00" }, align 8
@.str.114 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"ui_scroll_list\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare double @floor(double)
declare double @ceil(double)
declare double @trunc(double)
declare void @nish.Rt.constructor(%struct.Rt* noundef nonnull noalias align 8 dereferenceable(288) nocapture) #1
declare void @nish.Rt.addColumns(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Rt.addStore(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.claim(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.freeListOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Rt.node(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Rt.slotOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef i32 @nish.Rt.kindOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef i32 @nish.Rt.storeOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef i32 @nish.Rt.genOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.adopt(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Rt.canChange(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #0
declare noundef zeroext i1 @nish.Rt.computing(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #0
declare noundef zeroext i1 @nish.Rt.live(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Rt.link(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Rt.stamp(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Rt.stamped(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef i32 @nish.Rt.takeLink(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #2
declare noundef i32 @nish.Rt.unlink(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare void @nish.Rt.unwatched(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare void @nish.Rt.purge(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare void @nish.Rt.propagate(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Rt.isReadThisRun(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Rt.shallowPropagate(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare void @nish.Rt.notify(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.checkDirty(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.callStore(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.refresh(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare void @nish.Rt.runEffect(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare void @nish.Rt.settleDeps(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare void @nish.Rt.runHandler(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare void @nish.Rt.runBody(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.Rt.flush(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #1
declare void @nish.Rt.begin(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #2
declare void @nish.Rt.end(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #1
declare noundef zeroext i1 @nish.Rt.track(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.writable(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Rt.settle(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare void @nish.Rt.changed(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare void @nish.Rt.invalidate(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.enterScope(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Rt.leaveScope(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare void @nish.Rt.closeScopes(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Rt.dropClosed(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #1
declare void @nish.Rt.forgetOwner(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.dispose(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Rt.disposeOwned(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare void @nish.Rt.freeOne(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef i32 @nish.Rt.room(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #0
declare noundef zeroext i1 @nish.Rt.close(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #1
declare void @nish.TextBuf.constructor(%struct.TextBuf* noundef nonnull noalias align 8 dereferenceable(16) nocapture) #2
declare void @nish.TextBuf.clear(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #2
declare noundef zeroext i1 @nish.TextBuf.take(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.TextBuf.edited(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.TextBuf.ensure(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.TextBuf.fits(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #1
declare void @nish.TextBuf.poke(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8 noundef) #2
declare void @nish.TextBuf.write(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8* noundef nonnull noalias readonly align 8) #1
declare void @nish.TextBuf.put(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i8 noundef) #1
declare void @nish.TextBuf.str(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8) #1
declare void @nish.TextBuf.i32(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #1
declare void @nish.TextBuf.f64(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, double noundef) #1
declare void @nish.TextBuf.text(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef i8 @nish.TextBuf.byte(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare void @nish.TextBuf.shift(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.TextBuf.isEdge(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TextBuf.splice(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #1
declare noundef zeroext i1 @nish.TextBuf.spliceBytes(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 i8* @nish.TextBuf.toStr(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.TextBuf.moveOut(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #2
declare void @nish.Suite.constructor(%struct.Suite* noundef nonnull noalias align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #2
declare noundef zeroext i1 @nish.Suite.pass(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #1
declare noundef zeroext i1 @nish.Suite.fail(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8 nocapture) #1
declare void @nish.Suite.skip(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #1
declare noundef zeroext i1 @nish.Suite.ok(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Suite.eqBool(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i1 noundef zeroext, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Suite.eqI32(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Suite.eqI64(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i64 noundef, i64 noundef) #1
declare noundef zeroext i1 @nish.Suite.eqF64(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, double noundef, double noundef) #1
declare noundef zeroext i1 @nish.Suite.nearF64(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, double noundef, double noundef, double noundef) #1
declare noundef zeroext i1 @nish.Suite.eqStr(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8 nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #1
declare noundef zeroext i1 @nish.Suite.contains(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8 nocapture) #1
declare noundef zeroext i1 @nish.Suite.containsAll(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #1
declare noundef zeroext i1 @nish.Suite.eqLines(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #1
declare noundef i32 @nish.Suite.done(%struct.Suite* noundef nonnull readonly align 8 dereferenceable(32) nocapture) #1
declare noundef zeroext i1 @nish.holds(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.UiNode* noundef align 8) #3
declare void @nish.Input.constructor(%struct.Input* noundef nonnull noalias align 8 dereferenceable(104), %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef align 8 %struct.UiNode* @nish.Input.hit(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef, double noundef) #1
declare void @nish.Input.take(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.TermEvent* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #1
declare void @nish.Input.move(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef) #1
declare void @nish.Input.press(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef) #1
declare void @nish.Input.release(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef) #1
declare void @nish.Input.pointer(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.Input.touch(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, i32 noundef, double noundef, double noundef, i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Input.tick(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #1
declare void @nish.Input.wheel(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef, double noundef) #1
declare void @nish.Input.key(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.Input.leave(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture) #1
declare void @nish.Input.drop(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare void @nish.Input.pull(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef) #1
declare void @nish.Input.drag(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef, double noundef, i32 noundef) #2
declare void @nish.Input.dragTo(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef, double noundef, i32 noundef) #1
declare void @nish.Input.capture(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #1
declare void @nish.Input.begin(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8, %struct.UiNode* noundef align 8) #1
declare void @nish.Input.hover(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #1
declare void @nish.Input.hold(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #1
declare void @nish.Input.mark(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8, %struct.UiNode* noundef align 8, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.isNode(%struct.UiNode* noundef readonly align 8 nocapture, %struct.UiNode* noundef readonly align 8 nocapture) #4
declare noundef nonnull align 8 dereferenceable(160) %struct.Ui* @nish.makeUi(%struct.Rt* noundef nonnull align 8 dereferenceable(288)) #1
declare void @nish.Ui.constructor(%struct.Ui* noundef nonnull noalias align 8 dereferenceable(160) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), %struct.Ui* noundef align 8) #1
declare noundef align 8 %struct.Scope* @nish.Ui.enterOwner(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #1
declare void @nish.Ui.reveal(%struct.Ui* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$i32* @nish.Ui.focusSignal(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$$Theme* @nish.Ui.theme(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #1
declare void @nish.Ui.followFocus(%struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.row(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.column(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.text(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i8* noundef nonnull noalias readonly align 8) #1
declare void @nish.Ui.font(%struct.Ui* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.image(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i32 noundef, i32 noundef) #1
declare void @nish.Ui.viewport(%struct.Ui* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.make(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #1
declare void @nish.UiNode.constructor(%struct.UiNode* noundef nonnull noalias align 8 dereferenceable(184) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexCol(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexRowReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexColReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexNowrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyBetween(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyAround(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyEvenly(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentBetween(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentAround(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentEvenly(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfBaseline(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.basisAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.width(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.widthAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.height(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.heightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minWidthAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minHeightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxWidthNone(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxHeightNone(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.paddingLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.paddingTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.paddingRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.paddingBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.border(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.borderLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.borderTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.borderRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.borderBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginLeftAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginTopAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginRightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginBottomAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.relative(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.left(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.leftAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.top(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.topAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.right(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.rightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bottomAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.fontSize(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.font(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Face* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxLines(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.color(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.background(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.rounded(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.shift(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.clip(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.fit(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.UiNode.imageBox(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.Shape* noundef nonnull align 8 dereferenceable(64)) #2
declare noundef double @nish.UiNode.inset(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #0
declare noundef double @nish.UiNode.edge(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.checked(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.pressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.text(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i8* noundef nonnull noalias readonly align 8) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.child(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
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
declare noundef nonnull align 8 dereferenceable(24) %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(80) %struct.NodeInput* @nish.UiNode.inputs(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) nocapture) #2
declare noundef nonnull align 8 dereferenceable(80) %struct.NodeInput* @nish.UiNode.slots(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) nocapture) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindFlow(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindWrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindJustify(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindItems(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindContent(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindSelf(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindGrow(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindShrink(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBasis(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBasisPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMinWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMinWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMinHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMinHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMaxWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMaxWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMaxHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMaxHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindAspectRatio(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindGapX(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindGapY(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPadding(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPaddingLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPaddingTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPaddingRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPaddingBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorder(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorderLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorderTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorderRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorderBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMargin(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMarginLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMarginTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMarginRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMarginBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindAbsolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindFontSize(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindColor(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBackground(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindRounded(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindOpacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindChecked(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindI32(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindF64(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBool(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.take(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.isAbsolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.UiNode.put(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, double noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.own(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.either(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, double noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.outer(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i32 noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.inner(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.refuse(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef zeroext i1 @nish.UiNode.follows(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i1 noundef zeroext) #2
declare void @nish.UiNode.hold(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16), i1 noundef zeroext) #1
declare void @nish.UiNode.showBytes(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.UiNode.isFixed(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef double @nish.UiNode.x(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef double @nish.UiNode.y(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef double @nish.UiNode.w(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef double @nish.UiNode.h(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef i32 @nish.UiNode.glyphs(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef i8 @nish.UiNode.glyph(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #0
declare noundef align 8 %struct.TextLines* @nish.UiNode.lines(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef) #1
declare noundef nonnull align 8 i8* @nish.UiNode.shown(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare void @nish.Row.constructor(%struct.Row* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #1
declare void @nish.VirtualList.constructor(%struct.VirtualList* noundef nonnull noalias align 8 dereferenceable(88) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.Signal$i32* noundef nonnull align 8 dereferenceable(8), i32 noundef, i1 noundef zeroext, i32 noundef) #1
declare noundef i32 @nish.VirtualList.first(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture) #0
declare noundef i32 @nish.VirtualList.last(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture) #0
declare void @nish.VirtualList.scrollToIndex(%struct.VirtualList* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef) #1
declare void @nish.VirtualList.aim(%struct.VirtualList* noundef nonnull align 8 dereferenceable(88) nocapture) #1
declare noundef i32 @nish.VirtualList.items(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef) #0
declare noundef double @nish.VirtualList.startOf(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef) #3
declare noundef i32 @nish.VirtualList.rowAt(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture, double noundef, i32 noundef) #3
declare void @nish.VirtualList.place(%struct.VirtualList* noundef nonnull align 8 dereferenceable(88) nocapture) #1
declare noundef i32 @nish.VirtualList.need(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.VirtualList.grow(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.VirtualList.sort(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture) #1
declare void @nish.VirtualList.point(%struct.VirtualList* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.VirtualList.measure(%struct.VirtualList* noundef nonnull align 8 dereferenceable(88) nocapture) #1
declare noundef nonnull align 8 dereferenceable(88) %struct.VirtualList* @nish.virtualList(%struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.Signal$i32* noundef nonnull align 8 dereferenceable(8), i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$i32* @nish.signal$i32(%struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare void @nish.Store$$Row.constructor(%struct.Store$$Row* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.Store$$Row.node(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Row.computedI32(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Row.computedF64(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Row.computedBool(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Row.computedStr(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Row.spareText(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Store$$Row.act(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Row.effect(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Row.handler(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Row.mine(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Row.repoint(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Row* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Row.setCtxI32(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Row.setCtxF64(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Row.setCtxBool(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Row.setCtxStr(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Row.updateText(%struct.Store$$Row* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Row.update(%struct.Store$$Row* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Row$i32.make(%struct.Cells$$Row$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Row$i32.update(%struct.Cells$$Row$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Row$f64.make(%struct.Cells$$Row$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Row$f64.update(%struct.Cells$$Row$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Row$bool.make(%struct.Cells$$Row$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Row$bool.update(%struct.Cells$$Row$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare void @nish.Ref$i32.constructor(%struct.Ref$i32* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Ref$i32.live(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef i32 @nish.Ref$i32.get(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef i32 @nish.Ref$i32.peek(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.Ref$i32.dispose(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare void @nish.Ref$f64.constructor(%struct.Ref$f64* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Ref$f64.live(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Ref$f64.get(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef double @nish.Ref$f64.peek(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare { i1, i64, i64 } @nish.Ref$f64.read(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.Ref$f64.dispose(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare void @nish.Ref$bool.constructor(%struct.Ref$bool* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Ref$bool.live(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.get(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.Ref$bool.peek(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare { i1, i32, i32 } @nish.Ref$bool.read(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.Ref$bool.dispose(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare void @nish.Scope.constructor(%struct.Scope* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288)) #2
declare noundef zeroext i1 @nish.Scope.enter(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare noundef zeroext i1 @nish.Scope.leave(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.Scope.dispose(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare void @nish.Signal$i32.constructor(%struct.Signal$i32* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef i32 @nish.Signal$i32.get(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef i32 @nish.Signal$i32.peek(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef zeroext i1 @nish.Signal$i32.set(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Signal$i32.dispose(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare void @nish.Scroll.constructor(%struct.Scroll* noundef nonnull noalias align 8 dereferenceable(80) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef double @nish.Scroll.endX(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #0
declare noundef double @nish.Scroll.endY(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #0
declare noundef zeroext i1 @nish.Scroll.by(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture, double noundef, double noundef) #1
declare void @nish.Scroll.show(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.Scroll.halt(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #2
declare void @nish.Scroll.tall(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture, double noundef) #1
declare void @nish.Scroll.fit(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #1
declare void @nish.Scroll.place(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #1
declare void @nish.Heights.constructor(%struct.Heights* noundef nonnull noalias align 8 dereferenceable(24) nocapture, double noundef) #2
declare noundef double @nish.Heights.at(%struct.Heights* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef) #3
declare noundef i32 @nish.Heights.find(%struct.Heights* noundef nonnull readonly align 8 dereferenceable(24) nocapture, double noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Heights.put(%struct.Heights* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, double noundef) #1
declare void @nish.Signal$f64.constructor(%struct.Signal$f64* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef double @nish.Signal$f64.get(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef double @nish.Signal$f64.peek(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef zeroext i1 @nish.Signal$f64.set(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture, double noundef) #1
declare noundef zeroext i1 @nish.Signal$f64.dispose(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare void @nish.Axis.constructor(%struct.Axis* noundef nonnull noalias align 8 dereferenceable(104) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #1
declare noundef double @nish.Axis.near(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #0
declare noundef double @nish.Axis.now(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture) #0
declare noundef zeroext i1 @nish.Axis.canGo(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #0
declare noundef zeroext i1 @nish.Axis.go(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #1
declare void @nish.Axis.mark(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture) #1
declare void @nish.Axis.grab(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef) #2
declare void @nish.Axis.follow(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #1
declare void @nish.Axis.launch(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef) #2
declare void @nish.Axis.carry(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef) #1
declare noundef zeroext i1 @nish.Axis.coast(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef) #1
declare void @nish.Bound.constructor(%struct.Bound* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16)) #2
declare void @nish.Face.constructor(%struct.Face* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72)) #2
declare noundef align 8 %struct.GlyphAtlas* @nish.Face.atlas(%struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture, double noundef, i32 noundef) #1
declare void @nish.Picture.constructor(%struct.Picture* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.place(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #2
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.round(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef) #2
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.corners(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #2
declare void @nish.NodeStates.constructor(%struct.NodeStates* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext) #2
declare void @nish.TextLines.read(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32), i8* noundef nonnull noalias readonly align 8 nocapture) #1
declare void @nish.TextLines.open(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32)) #1
declare void @nish.TextLines.byte(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.TextLines.isFor(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef i8 @nish.TextLines.held(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare noundef double @nish.TextLines.overhang(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #0
declare void @nish.TextLines.close(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture) #1
declare void @nish.TextLines.fit(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, double noundef, double noundef, i32 noundef) #1
declare noundef i32 @nish.TextLines.count(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #0
declare noundef i32 @nish.TextLines.start(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare noundef i32 @nish.TextLines.glyph(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare noundef double @nish.TextLines.x(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare void @nish.TextLines.seek(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, double noundef, i32 noundef, i32 noundef, double noundef) #1
declare void @nish.TextLines.place(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, double noundef) #1
declare noundef i32 @nish.TextLines.bytesOf(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.TextLines.expect(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare void @nish.TextLines.add(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #1
declare void @nish.TextLines.drop(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture) #1
declare noundef zeroext i1 @nish.TextLines.breaks(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare noundef i32 @nish.TextLines.after(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef i32 @nish.TextLines.line(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, double noundef) #2
declare noundef i32 @nish.TextLines.narrowest(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextLines.tail(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #3
declare void @nish.TextLines.show(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef) #1
declare void @nish.TextLines.cut(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, double noundef) #1
declare void @nish.Font.constructor(%struct.Font* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef i32 @nish.Font.glyphOf(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.narrowGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.wideGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.advance(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #0
declare noundef i32 @nish.Font.kern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.nish_result.bool.str* @nish.Font.outline(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #1
declare noundef i32 @nish.Font.bearing(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #0
declare noundef i32 @nish.Font.record(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #0
declare noundef i32 @nish.Font.located(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Font.part(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #1
declare noundef zeroext i1 @nish.Font.simple(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #1
declare noundef double @nish.Font.step(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Font.composite(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #1
declare noundef nonnull align 8 i8* @nish.Font.open(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare noundef align 8 %struct.Table* @nish.Font.table(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #2
declare noundef zeroext i1 @nish.Font.openMap(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare noundef zeroext i1 @nish.Font.openGpos(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare noundef i32 @nish.Font.language(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Font.openLookup(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Font.openKern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare noundef i32 @nish.Font.entry(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.Outline.clear(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #2
declare noundef double @nish.Outline.x(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare noundef double @nish.Outline.y(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Outline.isOn(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare noundef i32 @nish.Outline.end(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare void @nish.Outline.point(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef i32 @nish.Outline.flag(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare void @nish.Outline.place(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef) #2
declare void @nish.Outline.close(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare void @nish.Table.constructor(%struct.Table* noundef nonnull noalias align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Signal$bool.constructor(%struct.Signal$bool* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef zeroext i1 @nish.Signal$bool.get(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef zeroext i1 @nish.Signal$bool.peek(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef zeroext i1 @nish.Signal$bool.set(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Signal$bool.dispose(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare void @nish.GlyphAtlas.constructor(%struct.GlyphAtlas* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72), double noundef) #2
declare noundef double @nish.GlyphAtlas.size(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #0
declare noundef i32 @nish.GlyphAtlas.rows(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #0
declare noundef i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.x(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.y(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.width(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.height(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.left(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.top(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.GlyphAtlas.clean(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture) #2
declare void @nish.GlyphAtlas.reset(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, double noundef) #1
declare void @nish.GlyphAtlas.blank(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #2
declare noundef i32 @nish.GlyphAtlas.room(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.shelf(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.GlyphAtlas.strip(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare void @nish.GlyphAtlas.copy(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.put(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Coverage.at(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Coverage.open(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare noundef zeroext i1 @nish.Coverage.line(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.Coverage.span(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, double noundef, double noundef, double noundef, i32 noundef) #1
declare void @nish.Coverage.close(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #2
declare void @nish.Dirty.constructor(%struct.Dirty* noundef nonnull noalias align 8 dereferenceable(104) nocapture, %struct.Layout* noundef nonnull align 8 dereferenceable(168)) #2
declare noundef zeroext i1 @nish.Dirty.content(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef zeroext i1 @nish.Dirty.size(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef zeroext i1 @nish.Dirty.paint(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare void @nish.Dirty.shift(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare void @nish.Dirty.afterLayout(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #2
declare void @nish.Dirty.ask(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #2
declare void @nish.Dirty.frame(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #1
declare noundef double @nish.Dirty.tall(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef zeroext i1 @nish.Dirty.settle(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #1
declare void @nish.Dirty.layout(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #1
declare void @nish.Dirty.repaint(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture) #1
declare void @nish.Layout.constructor(%struct.Layout* noundef nonnull noalias align 8 dereferenceable(168) nocapture) #2
declare noundef i32 @nish.Layout.add(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef double @nish.Layout.length(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Layout.put(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef i32 @nish.Layout.choice(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Layout.choose(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isSeen(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Layout.isFixed(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Layout.isApart(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare void @nish.Layout.resize(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #1
declare noundef double @nish.Layout.box(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Layout.forget(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef zeroext i1 @nish.Layout.isLaidOut(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Layout.isDone(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare void @nish.Layout.begin(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #2
declare void @nish.Layout.run(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #1
declare void @nish.Layout.shift(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #1
declare noundef double @nish.Layout.inside(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare noundef double @nish.Layout.tall(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare noundef double @nish.Layout.got(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Layout.keep(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.pixels(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare noundef double @nish.Layout.before(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #0
declare noundef double @nish.Layout.edges(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #0
declare noundef double @nish.Layout.margin(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #0
declare noundef double @nish.Layout.inset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #0
declare noundef double @nish.Layout.margins(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Layout.autoMargins(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #0
declare noundef double @nish.Layout.clamp(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef, double noundef) #0
declare noundef zeroext i1 @nish.Layout.isRow(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Layout.isBack(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Layout.isOneLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Layout.inFlow(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare noundef i32 @nish.Layout.alignOf(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef zeroext i1 @nish.Layout.stretches(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(96) %struct.Frame* @nish.Layout.enter(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare void @nish.Layout.leave(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #2
declare noundef double @nish.Layout.widthIn(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #2
declare noundef double @nish.Layout.fit(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #2
declare noundef double @nish.Layout.byRatio(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare noundef double @nish.Layout.contentHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #2
declare noundef double @nish.Layout.heightAt(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, double noundef, i1 noundef zeroext) #2
declare void @nish.Layout.answerWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #2
declare void @nish.Layout.answerHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef, double noundef) #1
declare void @nish.Layout.drain(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare void @nish.Layout.advance(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #1
declare void @nish.Layout.ask(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef) #1
declare noundef double @nish.Layout.imageHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #0
declare noundef double @nish.Layout.imageWidth(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #0
declare void @nish.Layout.sumWidths(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #1
declare void @nish.Layout.sumColumns(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #1
declare noundef double @nish.Layout.share(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef double @nish.Layout.givenHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.flow(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #1
declare noundef zeroext i1 @nish.Layout.sizeItems(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #1
declare noundef double @nish.Layout.itemWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef zeroext i1 @nish.Layout.sizeItem(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef double @nish.Layout.within(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare noundef double @nish.Layout.leastOf(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef double @nish.Layout.lineLimit(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.breakLines(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.endLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Layout.lineEnd(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Layout.flexLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Layout.flexLine(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #1
declare noundef double @nish.Layout.weight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Layout.sizeAcross(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #1
declare noundef double @nish.Layout.itemHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef zeroext i1 @nish.Layout.isOnBaseline(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Layout.isFirm(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.findShared(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #1
declare noundef double @nish.Layout.sizeLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.spread(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, i32 noundef, i1 noundef zeroext) #2
declare void @nish.Layout.alignLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext, double noundef) #1
declare void @nish.Layout.alignMain(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #1
declare void @nish.Layout.alignCross(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #1
declare noundef double @nish.Layout.offset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, i1 noundef zeroext) #4
declare void @nish.Layout.findBaseline(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.settleAll(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.settle(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Layout.settleAbsolute(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare void @nish.Layout.sizeApart(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef double @nish.Layout.between(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare noundef double @nish.Layout.absoluteAt(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #2
declare void @nish.Layout.sizeTop(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare void @nish.Layout.snapAll(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #1
declare void @nish.Layout.snap(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #2
declare noundef double @nish.Layout.snapped(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, double noundef) #0
declare void @nish.Store$$Binding$i32.constructor(%struct.Store$$Binding$i32* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.Store$$Binding$i32.node(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$i32.computedI32(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$i32.computedF64(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$i32.computedBool(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$i32.computedStr(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$i32.spareText(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Store$$Binding$i32.act(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$i32.effect(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$i32.handler(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$i32.mine(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.repoint(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxI32(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxF64(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxBool(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxStr(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$i32.updateText(%struct.Store$$Binding$i32* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$i32.update(%struct.Store$$Binding$i32* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare void @nish.Store$$Binding$f64.constructor(%struct.Store$$Binding$f64* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.Store$$Binding$f64.node(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$f64.computedI32(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$f64.computedF64(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$f64.computedBool(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$f64.computedStr(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$f64.spareText(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Store$$Binding$f64.act(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$f64.effect(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$f64.handler(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$f64.mine(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.repoint(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxI32(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxF64(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxBool(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxStr(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$f64.updateText(%struct.Store$$Binding$f64* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$f64.update(%struct.Store$$Binding$f64* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare void @nish.Store$$Binding$bool.constructor(%struct.Store$$Binding$bool* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.Store$$Binding$bool.node(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$bool.computedI32(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$bool.computedF64(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$bool.computedBool(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$bool.computedStr(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$bool.spareText(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Store$$Binding$bool.act(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$bool.effect(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$bool.handler(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$bool.mine(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.repoint(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxI32(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxF64(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxBool(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxStr(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$bool.updateText(%struct.Store$$Binding$bool* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$bool.update(%struct.Store$$Binding$bool* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare void @nish.Store$$Binding$$TextBuf.constructor(%struct.Store$$Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.Store$$Binding$$TextBuf.node(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$$TextBuf.computedI32(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$$TextBuf.computedF64(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$$TextBuf.computedBool(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$$TextBuf.computedStr(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$$TextBuf.spareText(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Store$$Binding$$TextBuf.act(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$$TextBuf.effect(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$$TextBuf.handler(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.mine(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.repoint(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxI32(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxF64(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxBool(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxStr(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.updateText(%struct.Store$$Binding$$TextBuf* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.update(%struct.Store$$Binding$$TextBuf* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare void @nish.UiEvent.constructor(%struct.UiEvent* noundef nonnull noalias align 8 dereferenceable(72) nocapture) #2
declare void @nish.UiEvent.pass(%struct.UiEvent* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare void @nish.UiEvent.start(%struct.UiEvent* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare void @nish.Routing.rest(%struct.Routing* noundef nonnull align 8 dereferenceable(120) nocapture) #2
declare void @nish.Signal$$Theme.constructor(%struct.Signal$$Theme* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$$Theme* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Signal$$Theme.get(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Signal$$Theme.peek(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef zeroext i1 @nish.Signal$$Theme.set(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture, %struct.Theme* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef zeroext i1 @nish.Signal$$Theme.dispose(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare void @nish.Ref$$Theme.constructor(%struct.Ref$$Theme* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.Theme* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef zeroext i1 @nish.Ref$$Theme.live(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Ref$$Theme.get(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Ref$$Theme.peek(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$Theme.en$Stale* @nish.Ref$$Theme.read(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.Ref$$Theme.dispose(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare void @nish.Theme.constructor(%struct.Theme* noundef nonnull noalias align 8 dereferenceable(184) nocapture) #2
declare noundef i32 @nish.Theme.spacing(%struct.Theme* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #0
declare noundef nonnull align 8 i8* @nish.Theme.put(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull align 8 dereferenceable(72)) #1
declare noundef nonnull align 8 i8* @nish.Theme.take(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Theme.give(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Theme.setColor(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Theme.setPixels(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #1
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
declare noundef zeroext i1 @nish.Pace.isAway(%struct.Pace* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #0
declare void @nish.Pace.move(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #2
declare void @nish.Pace.lift(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #2
declare noundef zeroext i1 @nish.Pace.isAlong(%struct.Pace* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #0
declare void @nish.Pace.keep(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef) #2
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.box(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.of(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef zeroext i1 @nish.Sides.has(%struct.Sides* noundef nonnull readonly align 8 dereferenceable(32) nocapture, double noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$$TextBuf$i32.make(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$i32.update(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$$TextBuf$f64.make(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$f64.update(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$$TextBuf$bool.make(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$bool.update(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare void @nish.Binding$$TextBuf.constructor(%struct.Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$bool$i32.make(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$bool$i32.update(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$bool$f64.make(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$bool$f64.update(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$bool$bool.make(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Binding$bool$bool.update(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare void @nish.Binding$bool.constructor(%struct.Binding$bool* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$f64$i32.make(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$f64$i32.update(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$f64$f64.make(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$f64$f64.update(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$f64$bool.make(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Binding$f64$bool.update(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare void @nish.Binding$f64.constructor(%struct.Binding$f64* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$i32$i32.make(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$i32$i32.update(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$i32$f64.make(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$i32$f64.update(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$i32$bool.make(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Binding$i32$bool.update(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare void @nish.Binding$i32.constructor(%struct.Binding$i32* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare void @nish.Frame.constructor(%struct.Frame* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare void @nish.Focus.constructor(%struct.Focus* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef align 8 %struct.UiNode* @nish.Focus.node(%struct.Focus* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Focus.focus(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare void @nish.Focus.blur(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Focus.next(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Focus.previous(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare void @nish.Focus.take(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef align 8) #1
declare noundef zeroext i1 @nish.Focus.place(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Focus.step(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, i1 noundef zeroext) #1
declare noundef align 8 %struct.UiNode* @nish.Focus.nearest(%struct.Focus* noundef nonnull readonly align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef readonly align 8 nocapture, i1 noundef zeroext) #0
declare void @nish.Focus.moveTo(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef align 8) #1
declare void @nish.TermEvent.constructor(%struct.TermEvent* noundef nonnull noalias align 8 dereferenceable(80) nocapture, i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare noundef i64 @nish_arena_used() #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare double @nish_floor(double) #4
declare void @nish_round_init(double (double)*, double (double)*, double (double)*) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare extern_weak void @nish_panic_overflow(i32 noundef) #6
declare i32 @llvm.fptosi.sat.i32.f64(double) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4

define internal void @nish.round.init() nounwind {
entry:
  call void @nish_round_init(double (double)* @floor, double (double)* @ceil, double (double)* @trunc)
  ret void
}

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

define internal noundef i32 @built() #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TALLY, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Tally**
  %3 = getelementptr inbounds %struct.Tally*, %struct.Tally** %2, i64 0
  %4 = load %struct.Tally*, %struct.Tally** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %5 = icmp eq %struct.Tally* %4, null
  br i1 %5, label %nullish.default, label %chain.next

chain.next:
  %6 = getelementptr inbounds %struct.Tally, %struct.Tally* %4, i32 0, i32 0
  %7 = load i32, i32* %6, align 4, !tbaa !15
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %8 = phi i32 [ %7, %chain.next ], [ -1, %nullish.default ]
  ret i32 %8
}

define internal noundef i32 @clicked() #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TALLY, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Tally**
  %3 = getelementptr inbounds %struct.Tally*, %struct.Tally** %2, i64 0
  %4 = load %struct.Tally*, %struct.Tally** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %5 = icmp eq %struct.Tally* %4, null
  br i1 %5, label %nullish.default, label %chain.next

chain.next:
  %6 = getelementptr inbounds %struct.Tally, %struct.Tally* %4, i32 0, i32 1
  %7 = load i32, i32* %6, align 4, !tbaa !16
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %8 = phi i32 [ %7, %chain.next ], [ -1, %nullish.default ]
  ret i32 %8
}

define hidden noundef zeroext i1 @updateRows(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #1 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_ROWS, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Store$$Row**
  %3 = getelementptr inbounds %struct.Store$$Row*, %struct.Store$$Row** %2, i64 0
  %4 = load %struct.Store$$Row*, %struct.Store$$Row** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %5 = icmp eq %struct.Store$$Row* %4, null
  br i1 %5, label %nullish.default, label %chain.next

chain.next:
  %6 = call i1 @nish.Store$$Row.update(%struct.Store$$Row* %4, i32 %n)
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %7 = phi i1 [ %6, %chain.next ], [ false, %nullish.default ]
  ret i1 %7
}

define hidden void @title(%struct.Row* noundef nonnull readonly align 8 dereferenceable(32) nocapture %row, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture %out) #1 {
entry:
  call void @nish.TextBuf.str(%struct.TextBuf* %out, i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*))
  %0 = getelementptr inbounds %struct.Row, %struct.Row* %row, i32 0, i32 1
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !20
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  call void @nish.TextBuf.i32(%struct.TextBuf* %out, i32 %2)
  ret void
}

define hidden void @click(%struct.Row* noundef nonnull readonly align 8 dereferenceable(32) nocapture %row) #2 {
entry:
  %tally.addr = alloca %struct.Tally*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TALLY, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Tally**
  %3 = getelementptr inbounds %struct.Tally*, %struct.Tally** %2, i64 0
  %4 = load %struct.Tally*, %struct.Tally** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Tally* %4, %struct.Tally** %tally.addr, align 8
  %5 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %6 = icmp ne %struct.Tally* %5, null
  br i1 %6, label %if.then, label %if.end

if.then:
  %7 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %8 = getelementptr inbounds %struct.Row, %struct.Row* %row, i32 0, i32 1
  %9 = load %struct.Signal$i32*, %struct.Signal$i32** %8, align 8, !tbaa !20
  %10 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %9)
  %11 = getelementptr inbounds %struct.Tally, %struct.Tally* %7, i32 0, i32 1
  store i32 %10, i32* %11, align 4, !tbaa !16
  br label %if.end

if.end:
  ret void
}

define hidden noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @buildRow(%struct.Row* noundef nonnull align 8 dereferenceable(32) %row) #1 {
entry:
  %tally.addr = alloca %struct.Tally*, align 8
  %label.addr = alloca %struct.UiNode*, align 8
  %rows.addr = alloca %struct.Store$$Row*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TALLY, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Tally**
  %3 = getelementptr inbounds %struct.Tally*, %struct.Tally** %2, i64 0
  %4 = load %struct.Tally*, %struct.Tally** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Tally* %4, %struct.Tally** %tally.addr, align 8
  %5 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %6 = icmp ne %struct.Tally* %5, null
  br i1 %6, label %if.then, label %if.end

if.then:
  %7 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %8 = getelementptr inbounds %struct.Tally, %struct.Tally* %7, i32 0, i32 0
  %9 = load i32, i32* %8, align 4, !tbaa !15
  %10 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %9, i32 1)
  %11 = extractvalue { i32, i1 } %10, 0
  %12 = extractvalue { i32, i1 } %10, 1
  br i1 %12, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %11, i32* %8, align 4, !tbaa !15
  br label %if.end

if.end:
  %13 = getelementptr inbounds %struct.Row, %struct.Row* %row, i32 0, i32 0
  %14 = load %struct.Ui*, %struct.Ui** %13, align 8, !tbaa !21
  %15 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %14, i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*))
  store %struct.UiNode* %15, %struct.UiNode** %label.addr, align 8
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_ROWS, i64 0, i32 2
  %17 = load i8*, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = bitcast i8* %17 to %struct.Store$$Row**
  %19 = getelementptr inbounds %struct.Store$$Row*, %struct.Store$$Row** %18, i64 0
  %20 = load %struct.Store$$Row*, %struct.Store$$Row** %19, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Store$$Row* %20, %struct.Store$$Row** %rows.addr, align 8
  %21 = load %struct.Store$$Row*, %struct.Store$$Row** %rows.addr, align 8
  %22 = icmp eq %struct.Store$$Row* %21, null
  br i1 %22, label %if.then.1, label %if.end.1

if.then.1:
  %23 = load %struct.UiNode*, %struct.UiNode** %label.addr, align 8
  ret %struct.UiNode* %23

if.end.1:
  %24 = load %struct.UiNode*, %struct.UiNode** %label.addr, align 8
  %25 = load %struct.Store$$Row*, %struct.Store$$Row** %rows.addr, align 8
  %26 = call %struct.Ref$$TextBuf* @nish.Store$$Row.computedStr(%struct.Store$$Row* %25, %struct.Row* %row, i32 1)
  %27 = call %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* %24, %struct.Ref$$TextBuf* %26)
  %28 = call %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* %27, i32 0)
  %29 = load %struct.Store$$Row*, %struct.Store$$Row** %rows.addr, align 8
  %30 = call %struct.Handler* @nish.Store$$Row.handler(%struct.Store$$Row* %29, %struct.Row* %row, i32 1)
  %31 = call %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* %28, %struct.Handler* %30)
  ret %struct.UiNode* %31

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @Page.constructor(%struct.Page* noundef nonnull noalias align 8 dereferenceable(40) nocapture %this, i32 noundef %items, i32 noundef %rowHeight, i32 noundef %height) #1 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 96)
  %3 = bitcast i8* %2 to %struct.Store$$Row*
  %4 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %5 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %6 = call i32 @nish.Rt.addStore(%struct.Rt* %5, i32 1)
  call void @nish.Store$$Row.constructor(%struct.Store$$Row* %3, %struct.Rt* %4, i32 %6)
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_ROWS, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = bitcast i8* %8 to %struct.Store$$Row**
  %10 = getelementptr inbounds %struct.Store$$Row*, %struct.Store$$Row** %9, i64 0
  store %struct.Store$$Row* %3, %struct.Store$$Row** %10, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %11 = call i8* @nish_alloc_struct(i64 8)
  %12 = bitcast i8* %11 to %struct.Tally*
  %13 = getelementptr inbounds %struct.Tally, %struct.Tally* %12, i32 0, i32 0
  store i32 0, i32* %13, align 4, !tbaa !15
  %14 = getelementptr inbounds %struct.Tally, %struct.Tally* %12, i32 0, i32 1
  store i32 -1, i32* %14, align 4, !tbaa !16
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TALLY, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = bitcast i8* %16 to %struct.Tally**
  %18 = getelementptr inbounds %struct.Tally*, %struct.Tally** %17, i64 0
  store %struct.Tally* %12, %struct.Tally** %18, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Ui* @nish.makeUi(%struct.Rt* %19)
  store %struct.Ui* %20, %struct.Ui** %ui.addr, align 8
  %21 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %21, i32 200, i32 600, double 0x3FF0000000000000)
  %22 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %23 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 0
  store %struct.Rt* %22, %struct.Rt** %23, align 8, !tbaa !23
  %24 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %25 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 1
  store %struct.Ui* %24, %struct.Ui** %25, align 8, !tbaa !24
  %26 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %27 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %26, i32 %items)
  %28 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 3
  store %struct.Signal$i32* %27, %struct.Signal$i32** %28, align 8, !tbaa !25
  %29 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %30 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 3
  %31 = load %struct.Signal$i32*, %struct.Signal$i32** %30, align 8, !tbaa !25
  %32 = call %struct.VirtualList* @nish.virtualList(%struct.Ui* %29, %struct.Signal$i32* %31, i32 %rowHeight, i32 1)
  %33 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 4
  store %struct.VirtualList* %32, %struct.VirtualList** %33, align 8, !tbaa !26
  %34 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 4
  %35 = load %struct.VirtualList*, %struct.VirtualList** %34, align 8, !tbaa !26
  %36 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %35, i32 0, i32 0
  %37 = load %struct.UiNode*, %struct.UiNode** %36, align 8, !tbaa !28
  %38 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %37, i32 %height)
  %39 = call i8* @nish_alloc_struct(i64 104)
  %40 = bitcast i8* %39 to %struct.Input*
  %41 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %40, %struct.Ui* %41)
  %42 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 2
  store %struct.Input* %40, %struct.Input** %42, align 8, !tbaa !29
  %43 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %44 = getelementptr inbounds %struct.Ui, %struct.Ui* %43, i32 0, i32 1
  %45 = load %struct.Dirty*, %struct.Dirty** %44, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %45)
  ret void
}

define internal noundef nonnull align 8 i8* @Page.range(%struct.Page* noundef nonnull readonly align 8 dereferenceable(40) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 4
  %1 = load %struct.VirtualList*, %struct.VirtualList** %0, align 8, !tbaa !26
  %2 = call i32 @nish.VirtualList.first(%struct.VirtualList* %1)
  %3 = call i8* @nish_str_from_i32(i32 %2)
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %5 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 4
  %6 = load %struct.VirtualList*, %struct.VirtualList** %5, align 8, !tbaa !26
  %7 = call i32 @nish.VirtualList.last(%struct.VirtualList* %6)
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* %4, i8* %8)
  ret i8* %9
}

define internal noundef nonnull align 8 i8* @Page.to(%struct.Page* noundef nonnull readonly align 8 dereferenceable(40) nocapture %this, double noundef %y) #1 {
entry:
  %0 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 4
  %1 = load %struct.VirtualList*, %struct.VirtualList** %0, align 8, !tbaa !26
  %2 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %1, i32 0, i32 1
  %3 = load %struct.Scroll*, %struct.Scroll** %2, align 8, !tbaa !33
  %4 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %3, i32 0, i32 2
  %5 = load %struct.Signal$f64*, %struct.Signal$f64** %4, align 8, !tbaa !35
  %6 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %5, double %y)
  %7 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 1
  %8 = load %struct.Ui*, %struct.Ui** %7, align 8, !tbaa !24
  %9 = getelementptr inbounds %struct.Ui, %struct.Ui* %8, i32 0, i32 1
  %10 = load %struct.Dirty*, %struct.Dirty** %9, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %10)
  %11 = call i64 @nish_arena_mark()
  %12 = call i8* @Page.range(%struct.Page* %this)
  %13 = call i8* @nish_arena_keep(i64 %11, i8* %12)
  ret i8* %13
}

define internal void @Page.press(%struct.Page* noundef nonnull readonly align 8 dereferenceable(40) nocapture %this, i32 noundef %key, i32 noundef %mods) #1 {
entry:
  %0 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 2
  %1 = load %struct.Input*, %struct.Input** %0, align 8, !tbaa !29
  call void @nish.Input.key(%struct.Input* %1, i32 %key, i32 0, i32 %mods, i32 1)
  %2 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 1
  %3 = load %struct.Ui*, %struct.Ui** %2, align 8, !tbaa !24
  %4 = getelementptr inbounds %struct.Ui, %struct.Ui* %3, i32 0, i32 1
  %5 = load %struct.Dirty*, %struct.Dirty** %4, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %5)
  ret void
}

define internal noundef nonnull align 8 i8* @items(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture %list) #1 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %row.addr = alloca %struct.Row*, align 8
  %forof.idx = alloca i64, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !37
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %out.addr, align 8
  %3 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %list, i32 0, i32 3
  %4 = load %struct.nish_array*, %struct.nish_array** %3, align 8, !tbaa !38
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %5 = load i64, i64* %forof.idx, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %8 = icmp ult i64 %5, %7
  br i1 %8, label %forof.body, label %forof.end

forof.body:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %11 = bitcast i8* %10 to %struct.Row**
  %12 = getelementptr inbounds %struct.Row*, %struct.Row** %11, i64 %5
  %13 = load %struct.Row*, %struct.Row** %12, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Row* %13, %struct.Row** %row.addr, align 8
  %14 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %15 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %16 = getelementptr inbounds %struct.Row, %struct.Row* %15, i32 0, i32 1
  %17 = load %struct.Signal$i32*, %struct.Signal$i32** %16, align 8, !tbaa !20
  %18 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %17)
  %19 = call i8* @nish_str_from_i32(i32 %18)
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 1
  %23 = load i64, i64* %22, align 8, !alias.scope !3, !noalias !4, !tbaa !37
  %24 = icmp eq i64 %21, %23
  br i1 %24, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %14, i64 8)
  br label %push.store

push.store:
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  %26 = load i8*, i8** %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = bitcast i8* %26 to i8**
  %28 = getelementptr inbounds i8*, i8** %27, i64 %21
  store i8* %19, i8** %28, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %29 = add i64 %21, 1
  store i64 %29, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %30 = trunc i64 %29 to i32
  br label %forof.inc

forof.inc:
  %31 = load i64, i64* %forof.idx, align 8
  %32 = add i64 %31, 1
  store i64 %32, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %33 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 0
  %35 = load i64, i64* %34, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %36 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*) to i64*
  %37 = load i64, i64* %36, align 8
  %38 = sub i64 %35, 1
  %39 = mul i64 %37, %38
  %40 = icmp eq i64 %35, 0
  %41 = select i1 %40, i64 0, i64 %39
  store i64 %41, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %42 = load i64, i64* %join.at, align 8
  %43 = icmp ult i64 %42, %35
  br i1 %43, label %join.sum.body, label %join.copy

join.sum.body:
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 2
  %45 = load i8*, i8** %44, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %46 = bitcast i8* %45 to i8**
  %47 = getelementptr inbounds i8*, i8** %46, i64 %42
  %48 = load i8*, i8** %47, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %49 = load i64, i64* %join.total, align 8
  %50 = bitcast i8* %48 to i64*
  %51 = load i64, i64* %50, align 8
  %52 = add i64 %49, %51
  store i64 %52, i64* %join.total, align 8
  %53 = add i64 %42, 1
  store i64 %53, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %54 = load i64, i64* %join.total, align 8
  %55 = icmp ugt i64 %54, 2147483647
  %56 = add i64 %54, 9
  %57 = select i1 %55, i64 4611686018427387904, i64 %56
  %58 = call i8* @nish_alloc_struct(i64 %57)
  %59 = bitcast i8* %58 to i64*
  store i64 %54, i64* %59, align 8
  %60 = getelementptr inbounds i8, i8* %58, i64 8
  store i8* %60, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %61 = load i64, i64* %join.at, align 8
  %62 = icmp ult i64 %61, %35
  br i1 %62, label %join.part, label %join.end

join.part:
  %63 = load i8*, i8** %join.p, align 8
  %64 = icmp eq i64 %61, 0
  %65 = select i1 %64, i64 0, i64 %37
  %66 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %63, i8* %66, i64 %65, i1 false)
  %67 = getelementptr inbounds i8, i8* %63, i64 %65
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 2
  %69 = load i8*, i8** %68, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %70 = bitcast i8* %69 to i8**
  %71 = getelementptr inbounds i8*, i8** %70, i64 %61
  %72 = load i8*, i8** %71, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %73 = bitcast i8* %72 to i64*
  %74 = load i64, i64* %73, align 8
  %75 = getelementptr inbounds i8, i8* %72, i64 8
  %76 = icmp eq i64 %74, 1
  br i1 %76, label %join.byte, label %join.bulk

join.byte:
  %77 = load i8, i8* %75, align 1
  store i8 %77, i8* %67, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %67, i8* %75, i64 %74, i1 false)
  br label %join.next

join.next:
  %78 = getelementptr inbounds i8, i8* %67, i64 %74
  store i8* %78, i8** %join.p, align 8
  %79 = add i64 %61, 1
  store i64 %79, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %80 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %80, align 1
  ret i8* %58
}

define internal noundef nonnull align 8 i8* @laid(%struct.Page* noundef nonnull readonly align 8 dereferenceable(40) nocapture %p) #1 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %n.addr = alloca %struct.UiNode*, align 8
  %forof.idx = alloca i64, align 8
  %row.addr = alloca %struct.Row*, align 8
  %forof.idx.1 = alloca i64, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !37
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %out.addr, align 8
  %3 = getelementptr inbounds %struct.Page, %struct.Page* %p, i32 0, i32 1
  %4 = load %struct.Ui*, %struct.Ui** %3, align 8, !tbaa !24
  %5 = getelementptr inbounds %struct.Ui, %struct.Ui* %4, i32 0, i32 1
  %6 = load %struct.Dirty*, %struct.Dirty** %5, align 8, !tbaa !32
  %7 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %6, i32 0, i32 2
  %8 = load %struct.nish_array*, %struct.nish_array** %7, align 8, !tbaa !40
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %9 = load i64, i64* %forof.idx, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %12 = icmp ult i64 %9, %11
  br i1 %12, label %forof.body, label %forof.end

forof.body:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = bitcast i8* %14 to %struct.UiNode**
  %16 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %15, i64 %9
  %17 = load %struct.UiNode*, %struct.UiNode** %16, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.UiNode* %17, %struct.UiNode** %n.addr, align 8
  %18 = getelementptr inbounds %struct.Page, %struct.Page* %p, i32 0, i32 4
  %19 = load %struct.VirtualList*, %struct.VirtualList** %18, align 8, !tbaa !26
  %20 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %19, i32 0, i32 3
  %21 = load %struct.nish_array*, %struct.nish_array** %20, align 8, !tbaa !38
  store i64 0, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.cond.1:
  %22 = load i64, i64* %forof.idx.1, align 8
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %25 = icmp ult i64 %22, %24
  br i1 %25, label %forof.body.1, label %forof.end.1

forof.body.1:
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %28 = bitcast i8* %27 to %struct.Row**
  %29 = getelementptr inbounds %struct.Row*, %struct.Row** %28, i64 %22
  %30 = load %struct.Row*, %struct.Row** %29, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Row* %30, %struct.Row** %row.addr, align 8
  %31 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %32 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %33 = getelementptr inbounds %struct.Row, %struct.Row* %32, i32 0, i32 2
  %34 = load %struct.UiNode*, %struct.UiNode** %33, align 8, !tbaa !41
  %35 = call i1 @nish.isNode(%struct.UiNode* %31, %struct.UiNode* %34)
  br i1 %35, label %if.then, label %if.end

if.then:
  %36 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %37 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %38 = getelementptr inbounds %struct.Row, %struct.Row* %37, i32 0, i32 1
  %39 = load %struct.Signal$i32*, %struct.Signal$i32** %38, align 8, !tbaa !20
  %40 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %39)
  %41 = call i8* @nish_str_from_i32(i32 %40)
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 0
  %43 = load i64, i64* %42, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 1
  %45 = load i64, i64* %44, align 8, !alias.scope !3, !noalias !4, !tbaa !37
  %46 = icmp eq i64 %43, %45
  br i1 %46, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %36, i64 8)
  br label %push.store

push.store:
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 2
  %48 = load i8*, i8** %47, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %49 = bitcast i8* %48 to i8**
  %50 = getelementptr inbounds i8*, i8** %49, i64 %43
  store i8* %41, i8** %50, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %51 = add i64 %43, 1
  store i64 %51, i64* %42, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %52 = trunc i64 %51 to i32
  br label %if.end

if.end:
  br label %forof.inc.1

forof.inc.1:
  %53 = load i64, i64* %forof.idx.1, align 8
  %54 = add i64 %53, 1
  store i64 %54, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.end.1:
  br label %forof.inc

forof.inc:
  %55 = load i64, i64* %forof.idx, align 8
  %56 = add i64 %55, 1
  store i64 %56, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %57 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %57, i64 0, i32 0
  %59 = load i64, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %60 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*) to i64*
  %61 = load i64, i64* %60, align 8
  %62 = sub i64 %59, 1
  %63 = mul i64 %61, %62
  %64 = icmp eq i64 %59, 0
  %65 = select i1 %64, i64 0, i64 %63
  store i64 %65, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %66 = load i64, i64* %join.at, align 8
  %67 = icmp ult i64 %66, %59
  br i1 %67, label %join.sum.body, label %join.copy

join.sum.body:
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %57, i64 0, i32 2
  %69 = load i8*, i8** %68, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %70 = bitcast i8* %69 to i8**
  %71 = getelementptr inbounds i8*, i8** %70, i64 %66
  %72 = load i8*, i8** %71, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %73 = load i64, i64* %join.total, align 8
  %74 = bitcast i8* %72 to i64*
  %75 = load i64, i64* %74, align 8
  %76 = add i64 %73, %75
  store i64 %76, i64* %join.total, align 8
  %77 = add i64 %66, 1
  store i64 %77, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %78 = load i64, i64* %join.total, align 8
  %79 = icmp ugt i64 %78, 2147483647
  %80 = add i64 %78, 9
  %81 = select i1 %79, i64 4611686018427387904, i64 %80
  %82 = call i8* @nish_alloc_struct(i64 %81)
  %83 = bitcast i8* %82 to i64*
  store i64 %78, i64* %83, align 8
  %84 = getelementptr inbounds i8, i8* %82, i64 8
  store i8* %84, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %85 = load i64, i64* %join.at, align 8
  %86 = icmp ult i64 %85, %59
  br i1 %86, label %join.part, label %join.end

join.part:
  %87 = load i8*, i8** %join.p, align 8
  %88 = icmp eq i64 %85, 0
  %89 = select i1 %88, i64 0, i64 %61
  %90 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %87, i8* %90, i64 %89, i1 false)
  %91 = getelementptr inbounds i8, i8* %87, i64 %89
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %57, i64 0, i32 2
  %93 = load i8*, i8** %92, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %94 = bitcast i8* %93 to i8**
  %95 = getelementptr inbounds i8*, i8** %94, i64 %85
  %96 = load i8*, i8** %95, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %97 = bitcast i8* %96 to i64*
  %98 = load i64, i64* %97, align 8
  %99 = getelementptr inbounds i8, i8* %96, i64 8
  %100 = icmp eq i64 %98, 1
  br i1 %100, label %join.byte, label %join.bulk

join.byte:
  %101 = load i8, i8* %99, align 1
  store i8 %101, i8* %91, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %91, i8* %99, i64 %98, i1 false)
  br label %join.next

join.next:
  %102 = getelementptr inbounds i8, i8* %91, i64 %98
  store i8* %102, i8** %join.p, align 8
  %103 = add i64 %85, 1
  store i64 %103, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %104 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %104, align 1
  ret i8* %82
}

define internal noundef align 8 %struct.Row* @rowOf(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture %list, i32 noundef %item) #0 {
entry:
  %row.addr = alloca %struct.Row*, align 8
  %forof.idx = alloca i64, align 8
  %0 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %list, i32 0, i32 3
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !38
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %2 = load i64, i64* %forof.idx, align 8
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %5 = icmp ult i64 %2, %4
  br i1 %5, label %forof.body, label %forof.end

forof.body:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = bitcast i8* %7 to %struct.Row**
  %9 = getelementptr inbounds %struct.Row*, %struct.Row** %8, i64 %2
  %10 = load %struct.Row*, %struct.Row** %9, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Row* %10, %struct.Row** %row.addr, align 8
  %11 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %12 = getelementptr inbounds %struct.Row, %struct.Row* %11, i32 0, i32 1
  %13 = load %struct.Signal$i32*, %struct.Signal$i32** %12, align 8, !tbaa !20
  %14 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %13)
  %15 = icmp eq i32 %14, %item
  br i1 %15, label %if.then, label %if.end

if.then:
  %16 = load %struct.Row*, %struct.Row** %row.addr, align 8
  ret %struct.Row* %16

if.end:
  br label %forof.inc

forof.inc:
  %17 = load i64, i64* %forof.idx, align 8
  %18 = add i64 %17, 1
  store i64 %18, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  ret %struct.Row* null
}

define internal noundef zeroext i1 @isAt(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture %list, i32 noundef %item, double noundef %y) #0 {
entry:
  %row.addr = alloca %struct.Row*, align 8
  %0 = call %struct.Row* @rowOf(%struct.VirtualList* %list, i32 %item)
  store %struct.Row* %0, %struct.Row** %row.addr, align 8
  %1 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %2 = icmp ne %struct.Row* %1, null
  br i1 %2, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %3 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %4 = getelementptr inbounds %struct.Row, %struct.Row* %3, i32 0, i32 2
  %5 = load %struct.UiNode*, %struct.UiNode** %4, align 8, !tbaa !41
  %6 = call double @nish.UiNode.y(%struct.UiNode* %5)
  %7 = fcmp oeq double %6, %y
  br label %land.end.2

land.end.2:
  %8 = phi i1 [ false, %entry ], [ %7, %land.rhs.2 ]
  br i1 %8, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %9 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %10 = getelementptr inbounds %struct.Row, %struct.Row* %9, i32 0, i32 2
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !41
  %12 = call double @nish.UiNode.h(%struct.UiNode* %11)
  %13 = fcmp oeq double %12, 0x4034000000000000
  br label %land.end.1

land.end.1:
  %14 = phi i1 [ false, %land.end.2 ], [ %13, %land.rhs.1 ]
  br i1 %14, label %land.rhs, label %land.end

land.rhs:
  %15 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %16 = getelementptr inbounds %struct.Row, %struct.Row* %15, i32 0, i32 2
  %17 = load %struct.UiNode*, %struct.UiNode** %16, align 8, !tbaa !41
  %18 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %17, i32 0, i32 9
  %19 = load double, double* %18, align 8, !tbaa !43
  %20 = fcmp oeq double %19, 0x3FF0000000000000
  br label %land.end

land.end:
  %21 = phi i1 [ false, %land.end.1 ], [ %20, %land.rhs ]
  ret i1 %21
}

define internal void @steps(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #1 {
entry:
  %p.addr = alloca %struct.Page*, align 8
  %Page.obj = alloca %struct.Page, align 8
  %dirty.addr = alloca %struct.Dirty*, align 8
  call void @Page.constructor(%struct.Page* %Page.obj, i32 1000, i32 20, i32 100)
  store %struct.Page* %Page.obj, %struct.Page** %p.addr, align 8
  %0 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %1 = getelementptr inbounds %struct.Page, %struct.Page* %0, i32 0, i32 1
  %2 = load %struct.Ui*, %struct.Ui** %1, align 8, !tbaa !24
  %3 = getelementptr inbounds %struct.Ui, %struct.Ui* %2, i32 0, i32 1
  %4 = load %struct.Dirty*, %struct.Dirty** %3, align 8, !tbaa !32
  store %struct.Dirty* %4, %struct.Dirty** %dirty.addr, align 8
  %5 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Page.range(%struct.Page* %5)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  %9 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.4 to i8*), i8* %8, i8* bitcast ({ i64, [4 x i8] }* @.str.5 to i8*))
  %10 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %11 = getelementptr inbounds %struct.Page, %struct.Page* %10, i32 0, i32 4
  %12 = load %struct.VirtualList*, %struct.VirtualList** %11, align 8, !tbaa !26
  %13 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %12, i32 0, i32 3
  %14 = load %struct.nish_array*, %struct.nish_array** %13, align 8, !tbaa !38
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  %16 = load i64, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %17 = trunc i64 %16 to i32
  %18 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [62 x i8] }* @.str.6 to i8*), i32 %17, i32 13)
  %19 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %20 = getelementptr inbounds %struct.Page, %struct.Page* %19, i32 0, i32 4
  %21 = load %struct.VirtualList*, %struct.VirtualList** %20, align 8, !tbaa !26
  %22 = call i64 @nish_arena_mark()
  %23 = call i8* @items(%struct.VirtualList* %21)
  %24 = call i8* @nish_arena_keep(i64 %22, i8* %23)
  %25 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.7 to i8*), i8* %24, i8* bitcast ({ i64, [29 x i8] }* @.str.8 to i8*))
  %26 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %27 = getelementptr inbounds %struct.Page, %struct.Page* %26, i32 0, i32 4
  %28 = load %struct.VirtualList*, %struct.VirtualList** %27, align 8, !tbaa !26
  %29 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %28, i32 0, i32 1
  %30 = load %struct.Scroll*, %struct.Scroll** %29, align 8, !tbaa !33
  %31 = call double @nish.Scroll.endY(%struct.Scroll* %30)
  %32 = fcmp oeq double %31, 0x40D36F0000000000
  %33 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [48 x i8] }* @.str.9 to i8*), i1 %32)
  %34 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %35 = getelementptr inbounds %struct.Page, %struct.Page* %34, i32 0, i32 2
  %36 = load %struct.Input*, %struct.Input** %35, align 8, !tbaa !29
  call void @nish.Input.move(%struct.Input* %36, double 0x4024000000000000, double 0x4024000000000000)
  %37 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %38 = getelementptr inbounds %struct.Page, %struct.Page* %37, i32 0, i32 2
  %39 = load %struct.Input*, %struct.Input** %38, align 8, !tbaa !29
  call void @nish.Input.wheel(%struct.Input* %39, double 0x0000000000000000, double 0x4024000000000000)
  %40 = load %struct.Dirty*, %struct.Dirty** %dirty.addr, align 8
  call void @nish.Dirty.frame(%struct.Dirty* %40)
  %41 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %42 = call i64 @nish_arena_mark()
  %43 = call i8* @Page.range(%struct.Page* %41)
  %44 = call i8* @nish_arena_keep(i64 %42, i8* %43)
  %45 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [55 x i8] }* @.str.10 to i8*), i8* %44, i8* bitcast ({ i64, [4 x i8] }* @.str.11 to i8*))
  %46 = load %struct.Dirty*, %struct.Dirty** %dirty.addr, align 8
  %47 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %46, i32 0, i32 2
  %48 = load %struct.nish_array*, %struct.nish_array** %47, align 8, !tbaa !40
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 0
  %50 = load i64, i64* %49, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %51 = trunc i64 %50 to i32
  %52 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.12 to i8*), i32 %51, i32 0)
  %53 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %54 = getelementptr inbounds %struct.Page, %struct.Page* %53, i32 0, i32 4
  %55 = load %struct.VirtualList*, %struct.VirtualList** %54, align 8, !tbaa !26
  %56 = fneg double 0x4024000000000000
  %57 = call i1 @isAt(%struct.VirtualList* %55, i32 0, double %56)
  br i1 %57, label %land.rhs, label %land.end

land.rhs:
  %58 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %59 = getelementptr inbounds %struct.Page, %struct.Page* %58, i32 0, i32 4
  %60 = load %struct.VirtualList*, %struct.VirtualList** %59, align 8, !tbaa !26
  %61 = call i1 @isAt(%struct.VirtualList* %60, i32 5, double 0x4056800000000000)
  br label %land.end

land.end:
  %62 = phi i1 [ false, %entry ], [ %61, %land.rhs ]
  %63 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.13 to i8*), i1 %62)
  %64 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %65 = getelementptr inbounds %struct.Page, %struct.Page* %64, i32 0, i32 2
  %66 = load %struct.Input*, %struct.Input** %65, align 8, !tbaa !29
  call void @nish.Input.wheel(%struct.Input* %66, double 0x0000000000000000, double 0x4056800000000000)
  %67 = load %struct.Dirty*, %struct.Dirty** %dirty.addr, align 8
  call void @nish.Dirty.frame(%struct.Dirty* %67)
  %68 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %69 = call i64 @nish_arena_mark()
  %70 = call i8* @Page.range(%struct.Page* %68)
  %71 = call i8* @nish_arena_keep(i64 %69, i8* %70)
  %72 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.14 to i8*), i8* %71, i8* bitcast ({ i64, [4 x i8] }* @.str.15 to i8*))
  %73 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %74 = getelementptr inbounds %struct.Page, %struct.Page* %73, i32 0, i32 4
  %75 = load %struct.VirtualList*, %struct.VirtualList** %74, align 8, !tbaa !26
  %76 = call i64 @nish_arena_mark()
  %77 = call i8* @items(%struct.VirtualList* %75)
  %78 = call i8* @nish_arena_keep(i64 %76, i8* %77)
  %79 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [43 x i8] }* @.str.16 to i8*), i8* %78, i8* bitcast ({ i64, [31 x i8] }* @.str.17 to i8*))
  %80 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %81 = call i64 @nish_arena_mark()
  %82 = call i8* @laid(%struct.Page* %80)
  %83 = call i8* @nish_arena_keep(i64 %81, i8* %82)
  %84 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.18 to i8*), i8* %83, i8* bitcast ({ i64, [6 x i8] }* @.str.19 to i8*))
  %85 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %86 = getelementptr inbounds %struct.Page, %struct.Page* %85, i32 0, i32 2
  %87 = load %struct.Input*, %struct.Input** %86, align 8, !tbaa !29
  %88 = getelementptr inbounds %struct.Input, %struct.Input* %87, i32 0, i32 2
  %89 = load %struct.Focus*, %struct.Focus** %88, align 8, !tbaa !45
  %90 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %91 = getelementptr inbounds %struct.Page, %struct.Page* %90, i32 0, i32 4
  %92 = load %struct.VirtualList*, %struct.VirtualList** %91, align 8, !tbaa !26
  %93 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %92, i32 0, i32 0
  %94 = load %struct.UiNode*, %struct.UiNode** %93, align 8, !tbaa !28
  %95 = call i1 @nish.Focus.focus(%struct.Focus* %89, %struct.UiNode* %94)
  %96 = load %struct.Page*, %struct.Page** %p.addr, align 8
  call void @Page.press(%struct.Page* %96, i32 3, i32 0)
  %97 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %98 = call i64 @nish_arena_mark()
  %99 = call i8* @Page.range(%struct.Page* %97)
  %100 = call i8* @nish_arena_keep(i64 %98, i8* %99)
  %101 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.20 to i8*), i8* %100, i8* bitcast ({ i64, [5 x i8] }* @.str.21 to i8*))
  %102 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %103 = call i64 @nish_arena_mark()
  %104 = call i8* @laid(%struct.Page* %102)
  %105 = call i8* @nish_arena_keep(i64 %103, i8* %104)
  %106 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.22 to i8*), i8* %105, i8* bitcast ({ i64, [6 x i8] }* @.str.23 to i8*))
  %107 = load %struct.Page*, %struct.Page** %p.addr, align 8
  call void @Page.press(%struct.Page* %107, i32 29, i32 0)
  %108 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %109 = call i64 @nish_arena_mark()
  %110 = call i8* @Page.range(%struct.Page* %108)
  %111 = call i8* @nish_arena_keep(i64 %109, i8* %110)
  %112 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.24 to i8*), i8* %111, i8* bitcast ({ i64, [6 x i8] }* @.str.25 to i8*))
  %113 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %114 = call i64 @nish_arena_mark()
  %115 = call i8* @laid(%struct.Page* %113)
  %116 = call i8* @nish_arena_keep(i64 %114, i8* %115)
  %117 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.26 to i8*), i8* %116, i8* bitcast ({ i64, [12 x i8] }* @.str.27 to i8*))
  %118 = load %struct.Page*, %struct.Page** %p.addr, align 8
  call void @Page.press(%struct.Page* %118, i32 27, i32 0)
  %119 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %120 = call i64 @nish_arena_mark()
  %121 = call i8* @Page.range(%struct.Page* %119)
  %122 = call i8* @nish_arena_keep(i64 %120, i8* %121)
  %123 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.28 to i8*), i8* %122, i8* bitcast ({ i64, [8 x i8] }* @.str.29 to i8*))
  %124 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %125 = getelementptr inbounds %struct.Page, %struct.Page* %124, i32 0, i32 4
  %126 = load %struct.VirtualList*, %struct.VirtualList** %125, align 8, !tbaa !26
  %127 = call i64 @nish_arena_mark()
  %128 = call i8* @items(%struct.VirtualList* %126)
  %129 = call i8* @nish_arena_keep(i64 %127, i8* %128)
  %130 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.30 to i8*), i8* %129, i8* bitcast ({ i64, [52 x i8] }* @.str.31 to i8*))
  %131 = load %struct.Page*, %struct.Page** %p.addr, align 8
  call void @Page.press(%struct.Page* %131, i32 26, i32 0)
  %132 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %133 = call i64 @nish_arena_mark()
  %134 = call i8* @Page.range(%struct.Page* %132)
  %135 = call i8* @nish_arena_keep(i64 %133, i8* %134)
  %136 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.32 to i8*), i8* %135, i8* bitcast ({ i64, [4 x i8] }* @.str.5 to i8*))
  %137 = call i32 @built()
  %138 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.33 to i8*), i32 %137, i32 13)
  ret void
}

define internal noundef zeroext i1 @sweep(%struct.Page* noundef nonnull readonly align 8 dereferenceable(40) nocapture %p, i1 noundef zeroext %isDown) #1 {
entry:
  %scroll.addr = alloca %struct.Scroll*, align 8
  %end.addr = alloca double, align 8
  %isRight.addr = alloca i1, align 1
  %gone.addr = alloca double, align 8
  %by.addr = alloca double, align 8
  %y.addr = alloca double, align 8
  %first.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Page, %struct.Page* %p, i32 0, i32 4
  %1 = load %struct.VirtualList*, %struct.VirtualList** %0, align 8, !tbaa !26
  %2 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %1, i32 0, i32 1
  %3 = load %struct.Scroll*, %struct.Scroll** %2, align 8, !tbaa !33
  store %struct.Scroll* %3, %struct.Scroll** %scroll.addr, align 8
  %4 = load %struct.Scroll*, %struct.Scroll** %scroll.addr, align 8
  %5 = call double @nish.Scroll.endY(%struct.Scroll* %4)
  store double %5, double* %end.addr, align 8
  store i1 true, i1* %isRight.addr, align 1
  store double 0x0000000000000000, double* %gone.addr, align 8
  store double 0x3FF0000000000000, double* %by.addr, align 8
  br label %while.cond

while.cond:
  %6 = load double, double* %gone.addr, align 8
  %7 = load double, double* %end.addr, align 8
  %8 = fcmp olt double %6, %7
  br i1 %8, label %while.body, label %while.end

while.body:
  %9 = load double, double* %gone.addr, align 8
  %10 = load double, double* %by.addr, align 8
  %11 = fadd double %9, %10
  %12 = load double, double* %end.addr, align 8
  %13 = fcmp uno double %11, %12
  br i1 %13, label %min.end, label %min.num

min.num:
  %14 = fcmp olt double %11, %12
  %15 = select i1 %14, double %11, double %12
  %16 = fcmp oeq double %11, %12
  br i1 %16, label %min.same, label %min.end

min.same:
  %17 = bitcast double %11 to i64
  %18 = icmp slt i64 %17, 0
  %19 = select i1 %18, double %11, double %12
  br label %min.end

min.end:
  %20 = phi double [ 0x7FF8000000000000, %while.body ], [ %15, %min.num ], [ %19, %min.same ]
  store double %20, double* %gone.addr, align 8
  %21 = load double, double* %by.addr, align 8
  %22 = fmul double %21, 0x3FF199999999999A
  %23 = fadd double %22, 0x3FF0000000000000
  %24 = call double @nish_floor(double %23)
  store double %24, double* %by.addr, align 8
  br i1 %isDown, label %cond.true, label %cond.false

cond.true:
  %25 = load double, double* %gone.addr, align 8
  br label %cond.end

cond.false:
  %26 = load double, double* %end.addr, align 8
  %27 = load double, double* %gone.addr, align 8
  %28 = fsub double %26, %27
  br label %cond.end

cond.end:
  %29 = phi double [ %25, %cond.true ], [ %28, %cond.false ]
  store double %29, double* %y.addr, align 8
  %30 = getelementptr inbounds %struct.Page, %struct.Page* %p, i32 0, i32 2
  %31 = load %struct.Input*, %struct.Input** %30, align 8, !tbaa !29
  %32 = load double, double* %y.addr, align 8
  %33 = load %struct.Scroll*, %struct.Scroll** %scroll.addr, align 8
  %34 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %33, i32 0, i32 2
  %35 = load %struct.Signal$f64*, %struct.Signal$f64** %34, align 8, !tbaa !35
  %36 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %35)
  %37 = fsub double %32, %36
  call void @nish.Input.wheel(%struct.Input* %31, double 0x0000000000000000, double %37)
  %38 = getelementptr inbounds %struct.Page, %struct.Page* %p, i32 0, i32 1
  %39 = load %struct.Ui*, %struct.Ui** %38, align 8, !tbaa !24
  %40 = getelementptr inbounds %struct.Ui, %struct.Ui* %39, i32 0, i32 1
  %41 = load %struct.Dirty*, %struct.Dirty** %40, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %41)
  %42 = load double, double* %y.addr, align 8
  %43 = fdiv double %42, 0x4034000000000000
  %44 = call double @nish_floor(double %43)
  %45 = call i32 @llvm.fptosi.sat.i32.f64(double %44)
  store i32 %45, i32* %first.addr, align 4
  %46 = getelementptr inbounds %struct.Page, %struct.Page* %p, i32 0, i32 4
  %47 = load %struct.VirtualList*, %struct.VirtualList** %46, align 8, !tbaa !26
  %48 = call i32 @nish.VirtualList.first(%struct.VirtualList* %47)
  %49 = load i32, i32* %first.addr, align 4
  %50 = icmp ne i32 %48, %49
  br i1 %50, label %lor.end, label %lor.rhs

lor.rhs:
  %51 = getelementptr inbounds %struct.Page, %struct.Page* %p, i32 0, i32 4
  %52 = load %struct.VirtualList*, %struct.VirtualList** %51, align 8, !tbaa !26
  %53 = load i32, i32* %first.addr, align 4
  %54 = load i32, i32* %first.addr, align 4
  %55 = sitofp i32 %54 to double
  %56 = fmul double %55, 0x4034000000000000
  %57 = load double, double* %y.addr, align 8
  %58 = fsub double %56, %57
  %59 = call i1 @isAt(%struct.VirtualList* %52, i32 %53, double %58)
  %60 = xor i1 %59, true
  br label %lor.end

lor.end:
  %61 = phi i1 [ true, %cond.end ], [ %60, %lor.rhs ]
  br i1 %61, label %if.then, label %if.end

if.then:
  store i1 false, i1* %isRight.addr, align 1
  br label %if.end

if.end:
  br label %while.cond

while.end:
  %62 = load i1, i1* %isRight.addr, align 1
  ret i1 %62
}

define internal void @million(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #1 {
entry:
  %p.addr = alloca %struct.Page*, align 8
  %Page.obj = alloca %struct.Page, align 8
  %dirty.addr = alloca %struct.Dirty*, align 8
  %nodes.addr = alloca i32, align 4
  %frames.addr = alloca double, align 8
  %used.addr = alloca i64, align 8
  %isRight.addr = alloca i1, align 1
  call void @Page.constructor(%struct.Page* %Page.obj, i32 1000000, i32 20, i32 100)
  store %struct.Page* %Page.obj, %struct.Page** %p.addr, align 8
  %0 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %1 = getelementptr inbounds %struct.Page, %struct.Page* %0, i32 0, i32 1
  %2 = load %struct.Ui*, %struct.Ui** %1, align 8, !tbaa !24
  %3 = getelementptr inbounds %struct.Ui, %struct.Ui* %2, i32 0, i32 1
  %4 = load %struct.Dirty*, %struct.Dirty** %3, align 8, !tbaa !32
  store %struct.Dirty* %4, %struct.Dirty** %dirty.addr, align 8
  %5 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %6 = getelementptr inbounds %struct.Page, %struct.Page* %5, i32 0, i32 0
  %7 = load %struct.Rt*, %struct.Rt** %6, align 8, !tbaa !23
  %8 = getelementptr inbounds %struct.Rt, %struct.Rt* %7, i32 0, i32 0
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8, !tbaa !47
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %12 = trunc i64 %11 to i32
  store i32 %12, i32* %nodes.addr, align 4
  %13 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %14 = getelementptr inbounds %struct.Page, %struct.Page* %13, i32 0, i32 2
  %15 = load %struct.Input*, %struct.Input** %14, align 8, !tbaa !29
  call void @nish.Input.move(%struct.Input* %15, double 0x4024000000000000, double 0x4024000000000000)
  %16 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %17 = call i1 @sweep(%struct.Page* %16, i1 true)
  br i1 %17, label %land.rhs, label %land.end

land.rhs:
  %18 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %19 = getelementptr inbounds %struct.Page, %struct.Page* %18, i32 0, i32 4
  %20 = load %struct.VirtualList*, %struct.VirtualList** %19, align 8, !tbaa !26
  %21 = call i32 @nish.VirtualList.last(%struct.VirtualList* %20)
  %22 = sub nsw i32 1000000, 1
  %23 = icmp eq i32 %21, %22
  br label %land.end

land.end:
  %24 = phi i1 [ false, %entry ], [ %23, %land.rhs ]
  %25 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [48 x i8] }* @.str.34 to i8*), i1 %24)
  %26 = load %struct.Dirty*, %struct.Dirty** %dirty.addr, align 8
  %27 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %26, i32 0, i32 10
  %28 = load double, double* %27, align 8, !tbaa !48
  store double %28, double* %frames.addr, align 8
  %29 = call i64 @nish_arena_used()
  store i64 %29, i64* %used.addr, align 8
  %30 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %31 = call i1 @sweep(%struct.Page* %30, i1 false)
  store i1 %31, i1* %isRight.addr, align 1
  %32 = load i1, i1* %isRight.addr, align 1
  br i1 %32, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %33 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %34 = getelementptr inbounds %struct.Page, %struct.Page* %33, i32 0, i32 4
  %35 = load %struct.VirtualList*, %struct.VirtualList** %34, align 8, !tbaa !26
  %36 = call i32 @nish.VirtualList.first(%struct.VirtualList* %35)
  %37 = icmp eq i32 %36, 0
  br label %land.end.2

land.end.2:
  %38 = phi i1 [ false, %land.end ], [ %37, %land.rhs.2 ]
  br i1 %38, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %39 = load %struct.Dirty*, %struct.Dirty** %dirty.addr, align 8
  %40 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %39, i32 0, i32 10
  %41 = load double, double* %40, align 8, !tbaa !48
  %42 = load double, double* %frames.addr, align 8
  %43 = fadd double %42, 0x4059000000000000
  %44 = fcmp ogt double %41, %43
  br label %land.end.1

land.end.1:
  %45 = phi i1 [ false, %land.end.2 ], [ %44, %land.rhs.1 ]
  %46 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.35 to i8*), i1 %45)
  %47 = call i64 @nish_arena_used()
  %48 = load i64, i64* %used.addr, align 8
  %49 = icmp eq i64 %47, %48
  %50 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.36 to i8*), i1 %49)
  %51 = call i32 @built()
  %52 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.37 to i8*), i32 %51, i32 13)
  %53 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %54 = getelementptr inbounds %struct.Page, %struct.Page* %53, i32 0, i32 0
  %55 = load %struct.Rt*, %struct.Rt** %54, align 8, !tbaa !23
  %56 = getelementptr inbounds %struct.Rt, %struct.Rt* %55, i32 0, i32 0
  %57 = load %struct.nish_array*, %struct.nish_array** %56, align 8, !tbaa !47
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %57, i64 0, i32 0
  %59 = load i64, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %60 = trunc i64 %59 to i32
  %61 = load i32, i32* %nodes.addr, align 4
  %62 = icmp eq i32 %60, %61
  %63 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.38 to i8*), i1 %62)
  ret void
}

define internal void @jumps(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #1 {
entry:
  %p.addr = alloca %struct.Page*, align 8
  %Page.obj = alloca %struct.Page, align 8
  %list.addr = alloca %struct.VirtualList*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  call void @Page.constructor(%struct.Page* %Page.obj, i32 1000000, i32 20, i32 100)
  store %struct.Page* %Page.obj, %struct.Page** %p.addr, align 8
  %0 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %1 = getelementptr inbounds %struct.Page, %struct.Page* %0, i32 0, i32 4
  %2 = load %struct.VirtualList*, %struct.VirtualList** %1, align 8, !tbaa !26
  store %struct.VirtualList* %2, %struct.VirtualList** %list.addr, align 8
  %3 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %4 = getelementptr inbounds %struct.Page, %struct.Page* %3, i32 0, i32 1
  %5 = load %struct.Ui*, %struct.Ui** %4, align 8, !tbaa !24
  store %struct.Ui* %5, %struct.Ui** %ui.addr, align 8
  %6 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  call void @nish.VirtualList.scrollToIndex(%struct.VirtualList* %6, i32 500000)
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = getelementptr inbounds %struct.Ui, %struct.Ui* %7, i32 0, i32 1
  %9 = load %struct.Dirty*, %struct.Dirty** %8, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %9)
  %10 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %11 = call i64 @nish_arena_mark()
  %12 = call i8* @Page.range(%struct.Page* %10)
  %13 = call i8* @nish_arena_keep(i64 %11, i8* %12)
  %14 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.39 to i8*), i8* %13, i8* bitcast ({ i64, [14 x i8] }* @.str.40 to i8*))
  %15 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %16 = sub nsw i32 1000000, 2
  call void @nish.VirtualList.scrollToIndex(%struct.VirtualList* %15, i32 %16)
  %17 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %18 = getelementptr inbounds %struct.Ui, %struct.Ui* %17, i32 0, i32 1
  %19 = load %struct.Dirty*, %struct.Dirty** %18, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %19)
  %20 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %21 = call i64 @nish_arena_mark()
  %22 = call i8* @Page.range(%struct.Page* %20)
  %23 = call i8* @nish_arena_keep(i64 %21, i8* %22)
  %24 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.41 to i8*), i8* %23, i8* bitcast ({ i64, [14 x i8] }* @.str.42 to i8*))
  %25 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  call void @nish.VirtualList.scrollToIndex(%struct.VirtualList* %25, i32 -7)
  %26 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %27 = getelementptr inbounds %struct.Ui, %struct.Ui* %26, i32 0, i32 1
  %28 = load %struct.Dirty*, %struct.Dirty** %27, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %28)
  %29 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %30 = call i64 @nish_arena_mark()
  %31 = call i8* @Page.range(%struct.Page* %29)
  %32 = call i8* @nish_arena_keep(i64 %30, i8* %31)
  %33 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.43 to i8*), i8* %32, i8* bitcast ({ i64, [4 x i8] }* @.str.5 to i8*))
  %34 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  call void @nish.VirtualList.scrollToIndex(%struct.VirtualList* %34, i32 2147483647)
  %35 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %36 = getelementptr inbounds %struct.Ui, %struct.Ui* %35, i32 0, i32 1
  %37 = load %struct.Dirty*, %struct.Dirty** %36, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %37)
  %38 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %39 = call i64 @nish_arena_mark()
  %40 = call i8* @Page.range(%struct.Page* %38)
  %41 = call i8* @nish_arena_keep(i64 %39, i8* %40)
  %42 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.44 to i8*), i8* %41, i8* bitcast ({ i64, [14 x i8] }* @.str.42 to i8*))
  %43 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %44 = call i8* @Page.to(%struct.Page* %43, double 0xFFF8000000000000)
  %45 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.45 to i8*), i8* %44, i8* bitcast ({ i64, [4 x i8] }* @.str.5 to i8*))
  %46 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %47 = call i8* @Page.to(%struct.Page* %46, double 0x7E37E43C8800759C)
  %48 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.46 to i8*), i8* %47, i8* bitcast ({ i64, [14 x i8] }* @.str.42 to i8*))
  %49 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %50 = fneg double 0x7E37E43C8800759C
  %51 = call i8* @Page.to(%struct.Page* %49, double %50)
  %52 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.47 to i8*), i8* %51, i8* bitcast ({ i64, [4 x i8] }* @.str.5 to i8*))
  %53 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %54 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %53, i32 0, i32 1
  %55 = load %struct.Scroll*, %struct.Scroll** %54, align 8, !tbaa !33
  %56 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %55, i32 0, i32 2
  %57 = load %struct.Signal$f64*, %struct.Signal$f64** %56, align 8, !tbaa !35
  %58 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %57)
  %59 = fcmp oeq double %58, 0x0000000000000000
  %60 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.48 to i8*), i1 %59)
  ret void
}

define internal void @counts(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #1 {
entry:
  %p.addr = alloca %struct.Page*, align 8
  %Page.obj = alloca %struct.Page, align 8
  %count.addr = alloca %struct.Signal$i32*, align 8
  %list.addr = alloca %struct.VirtualList*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %isHidden.addr = alloca i1, align 1
  %row.addr = alloca %struct.Row*, align 8
  %forof.idx = alloca i64, align 8
  %none.addr = alloca %struct.Page*, align 8
  %Page.obj.1 = alloca %struct.Page, align 8
  call void @Page.constructor(%struct.Page* %Page.obj, i32 100, i32 20, i32 100)
  store %struct.Page* %Page.obj, %struct.Page** %p.addr, align 8
  %0 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %1 = getelementptr inbounds %struct.Page, %struct.Page* %0, i32 0, i32 3
  %2 = load %struct.Signal$i32*, %struct.Signal$i32** %1, align 8, !tbaa !25
  store %struct.Signal$i32* %2, %struct.Signal$i32** %count.addr, align 8
  %3 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %4 = getelementptr inbounds %struct.Page, %struct.Page* %3, i32 0, i32 4
  %5 = load %struct.VirtualList*, %struct.VirtualList** %4, align 8, !tbaa !26
  store %struct.VirtualList* %5, %struct.VirtualList** %list.addr, align 8
  %6 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %7 = getelementptr inbounds %struct.Page, %struct.Page* %6, i32 0, i32 1
  %8 = load %struct.Ui*, %struct.Ui** %7, align 8, !tbaa !24
  store %struct.Ui* %8, %struct.Ui** %ui.addr, align 8
  %9 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %10 = call i8* @Page.to(%struct.Page* %9, double 0x7E37E43C8800759C)
  %11 = load %struct.Signal$i32*, %struct.Signal$i32** %count.addr, align 8
  %12 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %11, i32 50)
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = getelementptr inbounds %struct.Ui, %struct.Ui* %13, i32 0, i32 1
  %15 = load %struct.Dirty*, %struct.Dirty** %14, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %15)
  %16 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %17 = call i64 @nish_arena_mark()
  %18 = call i8* @Page.range(%struct.Page* %16)
  %19 = call i8* @nish_arena_keep(i64 %17, i8* %18)
  %20 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [59 x i8] }* @.str.49 to i8*), i8* %19, i8* bitcast ({ i64, [6 x i8] }* @.str.50 to i8*))
  %21 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %22 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %21, i32 0, i32 1
  %23 = load %struct.Scroll*, %struct.Scroll** %22, align 8, !tbaa !33
  %24 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %23, i32 0, i32 2
  %25 = load %struct.Signal$f64*, %struct.Signal$f64** %24, align 8, !tbaa !35
  %26 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %25)
  %27 = fcmp oeq double %26, 0x408C200000000000
  %28 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.51 to i8*), i1 %27)
  %29 = load %struct.Signal$i32*, %struct.Signal$i32** %count.addr, align 8
  %30 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %29, i32 3)
  %31 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %32 = getelementptr inbounds %struct.Ui, %struct.Ui* %31, i32 0, i32 1
  %33 = load %struct.Dirty*, %struct.Dirty** %32, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %33)
  %34 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %35 = call i64 @nish_arena_mark()
  %36 = call i8* @Page.range(%struct.Page* %34)
  %37 = call i8* @nish_arena_keep(i64 %35, i8* %36)
  %38 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.52 to i8*), i8* %37, i8* bitcast ({ i64, [4 x i8] }* @.str.53 to i8*))
  %39 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %40 = call i64 @nish_arena_mark()
  %41 = call i8* @items(%struct.VirtualList* %39)
  %42 = call i8* @nish_arena_keep(i64 %40, i8* %41)
  %43 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.54 to i8*), i8* %42, i8* bitcast ({ i64, [36 x i8] }* @.str.55 to i8*))
  store i1 true, i1* %isHidden.addr, align 1
  %44 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %45 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %44, i32 0, i32 3
  %46 = load %struct.nish_array*, %struct.nish_array** %45, align 8, !tbaa !38
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %47 = load i64, i64* %forof.idx, align 8
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 0
  %49 = load i64, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %50 = icmp ult i64 %47, %49
  br i1 %50, label %forof.body, label %forof.end

forof.body:
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 2
  %52 = load i8*, i8** %51, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %53 = bitcast i8* %52 to %struct.Row**
  %54 = getelementptr inbounds %struct.Row*, %struct.Row** %53, i64 %47
  %55 = load %struct.Row*, %struct.Row** %54, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Row* %55, %struct.Row** %row.addr, align 8
  %56 = load i1, i1* %isHidden.addr, align 1
  br i1 %56, label %land.rhs, label %land.end

land.rhs:
  %57 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %58 = getelementptr inbounds %struct.Row, %struct.Row* %57, i32 0, i32 2
  %59 = load %struct.UiNode*, %struct.UiNode** %58, align 8, !tbaa !41
  %60 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %59, i32 0, i32 9
  %61 = load double, double* %60, align 8, !tbaa !43
  %62 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %63 = getelementptr inbounds %struct.Row, %struct.Row* %62, i32 0, i32 1
  %64 = load %struct.Signal$i32*, %struct.Signal$i32** %63, align 8, !tbaa !20
  %65 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %64)
  %66 = icmp sge i32 %65, 0
  br i1 %66, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %67 = phi double [ 0x3FF0000000000000, %cond.true ], [ 0x0000000000000000, %cond.false ]
  %68 = fcmp oeq double %61, %67
  br label %land.end

land.end:
  %69 = phi i1 [ false, %forof.body ], [ %68, %cond.end ]
  store i1 %69, i1* %isHidden.addr, align 1
  br label %forof.inc

forof.inc:
  %70 = load i64, i64* %forof.idx, align 8
  %71 = add i64 %70, 1
  store i64 %71, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %72 = load i1, i1* %isHidden.addr, align 1
  %73 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.56 to i8*), i1 %72)
  %74 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %75 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %74, i32 0, i32 1
  %76 = load %struct.Scroll*, %struct.Scroll** %75, align 8, !tbaa !33
  %77 = call double @nish.Scroll.endY(%struct.Scroll* %76)
  %78 = fcmp oeq double %77, 0x0000000000000000
  %79 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.57 to i8*), i1 %78)
  %80 = load %struct.Signal$i32*, %struct.Signal$i32** %count.addr, align 8
  %81 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %80, i32 0)
  %82 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %83 = getelementptr inbounds %struct.Ui, %struct.Ui* %82, i32 0, i32 1
  %84 = load %struct.Dirty*, %struct.Dirty** %83, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %84)
  %85 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %86 = call i64 @nish_arena_mark()
  %87 = call i8* @Page.range(%struct.Page* %85)
  %88 = call i8* @nish_arena_keep(i64 %86, i8* %87)
  %89 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.58 to i8*), i8* %88, i8* bitcast ({ i64, [6 x i8] }* @.str.59 to i8*))
  %90 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  call void @nish.VirtualList.scrollToIndex(%struct.VirtualList* %90, i32 5)
  %91 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %92 = getelementptr inbounds %struct.Ui, %struct.Ui* %91, i32 0, i32 1
  %93 = load %struct.Dirty*, %struct.Dirty** %92, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %93)
  %94 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %95 = call i64 @nish_arena_mark()
  %96 = call i8* @Page.range(%struct.Page* %94)
  %97 = call i8* @nish_arena_keep(i64 %95, i8* %96)
  %98 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.60 to i8*), i8* %97, i8* bitcast ({ i64, [6 x i8] }* @.str.59 to i8*))
  %99 = load %struct.Signal$i32*, %struct.Signal$i32** %count.addr, align 8
  %100 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %99, i32 -5)
  %101 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %102 = getelementptr inbounds %struct.Ui, %struct.Ui* %101, i32 0, i32 1
  %103 = load %struct.Dirty*, %struct.Dirty** %102, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %103)
  %104 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %105 = call i64 @nish_arena_mark()
  %106 = call i8* @Page.range(%struct.Page* %104)
  %107 = call i8* @nish_arena_keep(i64 %105, i8* %106)
  %108 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.61 to i8*), i8* %107, i8* bitcast ({ i64, [6 x i8] }* @.str.59 to i8*))
  %109 = load %struct.Signal$i32*, %struct.Signal$i32** %count.addr, align 8
  %110 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %109, i32 2147483647)
  %111 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %112 = getelementptr inbounds %struct.Ui, %struct.Ui* %111, i32 0, i32 1
  %113 = load %struct.Dirty*, %struct.Dirty** %112, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %113)
  %114 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %115 = call i64 @nish_arena_mark()
  %116 = call i8* @Page.range(%struct.Page* %114)
  %117 = call i8* @nish_arena_keep(i64 %115, i8* %116)
  %118 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.62 to i8*), i8* %117, i8* bitcast ({ i64, [4 x i8] }* @.str.5 to i8*))
  %119 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %120 = call i8* @Page.to(%struct.Page* %119, double 0x7E37E43C8800759C)
  %121 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [43 x i8] }* @.str.63 to i8*), i8* %120, i8* bitcast ({ i64, [22 x i8] }* @.str.64 to i8*))
  call void @Page.constructor(%struct.Page* %Page.obj.1, i32 0, i32 20, i32 100)
  store %struct.Page* %Page.obj.1, %struct.Page** %none.addr, align 8
  %122 = load %struct.Page*, %struct.Page** %none.addr, align 8
  %123 = getelementptr inbounds %struct.Page, %struct.Page* %122, i32 0, i32 4
  %124 = load %struct.VirtualList*, %struct.VirtualList** %123, align 8, !tbaa !26
  %125 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %124, i32 0, i32 3
  %126 = load %struct.nish_array*, %struct.nish_array** %125, align 8, !tbaa !38
  %127 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %126, i64 0, i32 0
  %128 = load i64, i64* %127, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %129 = trunc i64 %128 to i32
  %130 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.65 to i8*), i32 %129, i32 0)
  %131 = load %struct.Page*, %struct.Page** %none.addr, align 8
  %132 = getelementptr inbounds %struct.Page, %struct.Page* %131, i32 0, i32 3
  %133 = load %struct.Signal$i32*, %struct.Signal$i32** %132, align 8, !tbaa !25
  %134 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %133, i32 2)
  %135 = load %struct.Page*, %struct.Page** %none.addr, align 8
  %136 = getelementptr inbounds %struct.Page, %struct.Page* %135, i32 0, i32 1
  %137 = load %struct.Ui*, %struct.Ui** %136, align 8, !tbaa !24
  %138 = getelementptr inbounds %struct.Ui, %struct.Ui* %137, i32 0, i32 1
  %139 = load %struct.Dirty*, %struct.Dirty** %138, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %139)
  %140 = load %struct.Page*, %struct.Page** %none.addr, align 8
  %141 = call i64 @nish_arena_mark()
  %142 = call i8* @Page.range(%struct.Page* %140)
  %143 = call i8* @nish_arena_keep(i64 %141, i8* %142)
  %144 = call i8* @nish_str_concat(i8* %143, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %145 = load %struct.Page*, %struct.Page** %none.addr, align 8
  %146 = getelementptr inbounds %struct.Page, %struct.Page* %145, i32 0, i32 4
  %147 = load %struct.VirtualList*, %struct.VirtualList** %146, align 8, !tbaa !26
  %148 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %147, i32 0, i32 3
  %149 = load %struct.nish_array*, %struct.nish_array** %148, align 8, !tbaa !38
  %150 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %149, i64 0, i32 0
  %151 = load i64, i64* %150, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %152 = trunc i64 %151 to i32
  %153 = call i8* @nish_str_from_i32(i32 %152)
  %154 = call i8* @nish_str_concat(i8* %144, i8* %153)
  %155 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.66 to i8*), i8* %154, i8* bitcast ({ i64, [6 x i8] }* @.str.67 to i8*))
  ret void
}

define internal void @sizes(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #1 {
entry:
  %p.addr = alloca %struct.Page*, align 8
  %Page.obj = alloca %struct.Page, align 8
  %Page.obj.1 = alloca %struct.Page, align 8
  %Page.obj.2 = alloca %struct.Page, align 8
  %large.addr = alloca %struct.Page*, align 8
  %Page.obj.3 = alloca %struct.Page, align 8
  call void @Page.constructor(%struct.Page* %Page.obj, i32 100, i32 20, i32 0)
  store %struct.Page* %Page.obj, %struct.Page** %p.addr, align 8
  %0 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Page.range(%struct.Page* %0)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %5 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %6 = getelementptr inbounds %struct.Page, %struct.Page* %5, i32 0, i32 4
  %7 = load %struct.VirtualList*, %struct.VirtualList** %6, align 8, !tbaa !26
  %8 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %7, i32 0, i32 3
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8, !tbaa !38
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %12 = trunc i64 %11 to i32
  %13 = call i8* @nish_str_from_i32(i32 %12)
  %14 = call i8* @nish_str_concat(i8* %4, i8* %13)
  %15 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.68 to i8*), i8* %14, i8* bitcast ({ i64, [8 x i8] }* @.str.69 to i8*))
  %16 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %17 = getelementptr inbounds %struct.Page, %struct.Page* %16, i32 0, i32 4
  %18 = load %struct.VirtualList*, %struct.VirtualList** %17, align 8, !tbaa !26
  call void @nish.VirtualList.scrollToIndex(%struct.VirtualList* %18, i32 30)
  %19 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %20 = getelementptr inbounds %struct.Page, %struct.Page* %19, i32 0, i32 1
  %21 = load %struct.Ui*, %struct.Ui** %20, align 8, !tbaa !24
  %22 = getelementptr inbounds %struct.Ui, %struct.Ui* %21, i32 0, i32 1
  %23 = load %struct.Dirty*, %struct.Dirty** %22, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %23)
  %24 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %25 = call i64 @nish_arena_mark()
  %26 = call i8* @Page.range(%struct.Page* %24)
  %27 = call i8* @nish_arena_keep(i64 %25, i8* %26)
  %28 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.70 to i8*), i8* %27, i8* bitcast ({ i64, [6 x i8] }* @.str.59 to i8*))
  %29 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %30 = getelementptr inbounds %struct.Page, %struct.Page* %29, i32 0, i32 4
  %31 = load %struct.VirtualList*, %struct.VirtualList** %30, align 8, !tbaa !26
  %32 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %31, i32 0, i32 0
  %33 = load %struct.UiNode*, %struct.UiNode** %32, align 8, !tbaa !28
  %34 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %33, i32 100)
  %35 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %36 = getelementptr inbounds %struct.Page, %struct.Page* %35, i32 0, i32 1
  %37 = load %struct.Ui*, %struct.Ui** %36, align 8, !tbaa !24
  %38 = getelementptr inbounds %struct.Ui, %struct.Ui* %37, i32 0, i32 1
  %39 = load %struct.Dirty*, %struct.Dirty** %38, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %39)
  %40 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %41 = call i64 @nish_arena_mark()
  %42 = call i8* @Page.range(%struct.Page* %40)
  %43 = call i8* @nish_arena_keep(i64 %41, i8* %42)
  %44 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.71 to i8*), i8* %43, i8* bitcast ({ i64, [6 x i8] }* @.str.72 to i8*))
  %45 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %46 = getelementptr inbounds %struct.Page, %struct.Page* %45, i32 0, i32 4
  %47 = load %struct.VirtualList*, %struct.VirtualList** %46, align 8, !tbaa !26
  %48 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %47, i32 0, i32 0
  %49 = load %struct.UiNode*, %struct.UiNode** %48, align 8, !tbaa !28
  %50 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %49, i32 200)
  %51 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %52 = getelementptr inbounds %struct.Page, %struct.Page* %51, i32 0, i32 1
  %53 = load %struct.Ui*, %struct.Ui** %52, align 8, !tbaa !24
  %54 = getelementptr inbounds %struct.Ui, %struct.Ui* %53, i32 0, i32 1
  %55 = load %struct.Dirty*, %struct.Dirty** %54, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %55)
  %56 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %57 = call i64 @nish_arena_mark()
  %58 = call i8* @Page.range(%struct.Page* %56)
  %59 = call i8* @nish_arena_keep(i64 %57, i8* %58)
  %60 = call i8* @nish_str_concat(i8* %59, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %61 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %62 = getelementptr inbounds %struct.Page, %struct.Page* %61, i32 0, i32 4
  %63 = load %struct.VirtualList*, %struct.VirtualList** %62, align 8, !tbaa !26
  %64 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %63, i32 0, i32 3
  %65 = load %struct.nish_array*, %struct.nish_array** %64, align 8, !tbaa !38
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %65, i64 0, i32 0
  %67 = load i64, i64* %66, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %68 = trunc i64 %67 to i32
  %69 = call i8* @nish_str_from_i32(i32 %68)
  %70 = call i8* @nish_str_concat(i8* %60, i8* %69)
  %71 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.73 to i8*), i8* %70, i8* bitcast ({ i64, [9 x i8] }* @.str.74 to i8*))
  %72 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %73 = getelementptr inbounds %struct.Page, %struct.Page* %72, i32 0, i32 4
  %74 = load %struct.VirtualList*, %struct.VirtualList** %73, align 8, !tbaa !26
  %75 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %74, i32 0, i32 0
  %76 = load %struct.UiNode*, %struct.UiNode** %75, align 8, !tbaa !28
  %77 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %76, i32 100)
  %78 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %79 = getelementptr inbounds %struct.Page, %struct.Page* %78, i32 0, i32 1
  %80 = load %struct.Ui*, %struct.Ui** %79, align 8, !tbaa !24
  %81 = getelementptr inbounds %struct.Ui, %struct.Ui* %80, i32 0, i32 1
  %82 = load %struct.Dirty*, %struct.Dirty** %81, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %82)
  %83 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %84 = call i64 @nish_arena_mark()
  %85 = call i8* @Page.range(%struct.Page* %83)
  %86 = call i8* @nish_arena_keep(i64 %84, i8* %85)
  %87 = call i8* @nish_str_concat(i8* %86, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %88 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %89 = getelementptr inbounds %struct.Page, %struct.Page* %88, i32 0, i32 4
  %90 = load %struct.VirtualList*, %struct.VirtualList** %89, align 8, !tbaa !26
  %91 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %90, i32 0, i32 3
  %92 = load %struct.nish_array*, %struct.nish_array** %91, align 8, !tbaa !38
  %93 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %92, i64 0, i32 0
  %94 = load i64, i64* %93, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %95 = trunc i64 %94 to i32
  %96 = call i8* @nish_str_from_i32(i32 %95)
  %97 = call i8* @nish_str_concat(i8* %87, i8* %96)
  %98 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.75 to i8*), i8* %97, i8* bitcast ({ i64, [9 x i8] }* @.str.76 to i8*))
  call void @Page.constructor(%struct.Page* %Page.obj.1, i32 1000, i32 0, i32 100)
  %99 = call i64 @nish_arena_mark()
  %100 = call i8* @Page.range(%struct.Page* %Page.obj.1)
  %101 = call i8* @nish_arena_keep(i64 %99, i8* %100)
  %102 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.77 to i8*), i8* %101, i8* bitcast ({ i64, [5 x i8] }* @.str.78 to i8*))
  call void @Page.constructor(%struct.Page* %Page.obj.2, i32 1000, i32 -20, i32 100)
  %103 = call i64 @nish_arena_mark()
  %104 = call i8* @Page.range(%struct.Page* %Page.obj.2)
  %105 = call i8* @nish_arena_keep(i64 %103, i8* %104)
  %106 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.79 to i8*), i8* %105, i8* bitcast ({ i64, [5 x i8] }* @.str.78 to i8*))
  call void @Page.constructor(%struct.Page* %Page.obj.3, i32 1000000, i32 1, i32 100000)
  store %struct.Page* %Page.obj.3, %struct.Page** %large.addr, align 8
  %107 = load %struct.Page*, %struct.Page** %large.addr, align 8
  %108 = getelementptr inbounds %struct.Page, %struct.Page* %107, i32 0, i32 4
  %109 = load %struct.VirtualList*, %struct.VirtualList** %108, align 8, !tbaa !26
  %110 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %109, i32 0, i32 3
  %111 = load %struct.nish_array*, %struct.nish_array** %110, align 8, !tbaa !38
  %112 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %111, i64 0, i32 0
  %113 = load i64, i64* %112, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %114 = trunc i64 %113 to i32
  %115 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.80 to i8*), i32 %114, i32 4096)
  ret void
}

define internal void @holding(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #1 {
entry:
  %p.addr = alloca %struct.Page*, align 8
  %Page.obj = alloca %struct.Page, align 8
  %input.addr = alloca %struct.Input*, align 8
  %list.addr = alloca %struct.VirtualList*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %row.addr = alloca %struct.Row*, align 8
  call void @Page.constructor(%struct.Page* %Page.obj, i32 1000, i32 20, i32 100)
  store %struct.Page* %Page.obj, %struct.Page** %p.addr, align 8
  %0 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %1 = getelementptr inbounds %struct.Page, %struct.Page* %0, i32 0, i32 2
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !29
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %4 = getelementptr inbounds %struct.Page, %struct.Page* %3, i32 0, i32 4
  %5 = load %struct.VirtualList*, %struct.VirtualList** %4, align 8, !tbaa !26
  store %struct.VirtualList* %5, %struct.VirtualList** %list.addr, align 8
  %6 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %7 = getelementptr inbounds %struct.Page, %struct.Page* %6, i32 0, i32 1
  %8 = load %struct.Ui*, %struct.Ui** %7, align 8, !tbaa !24
  store %struct.Ui* %8, %struct.Ui** %ui.addr, align 8
  %9 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %10 = call %struct.Row* @rowOf(%struct.VirtualList* %9, i32 2)
  store %struct.Row* %10, %struct.Row** %row.addr, align 8
  %11 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %12 = icmp eq %struct.Row* %11, null
  br i1 %12, label %if.then, label %if.end

if.then:
  %13 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.81 to i8*), i1 false)
  ret void

if.end:
  %14 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %14, double 0x4024000000000000, double 0x4049000000000000)
  %15 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.release(%struct.Input* %15, double 0x4024000000000000, double 0x4049000000000000)
  %16 = call i32 @clicked()
  %17 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.82 to i8*), i32 %16, i32 2)
  %18 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %19 = getelementptr inbounds %struct.Row, %struct.Row* %18, i32 0, i32 2
  %20 = load %struct.UiNode*, %struct.UiNode** %19, align 8, !tbaa !41
  %21 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %22 = getelementptr inbounds %struct.Input, %struct.Input* %21, i32 0, i32 2
  %23 = load %struct.Focus*, %struct.Focus** %22, align 8, !tbaa !45
  %24 = call %struct.UiNode* @nish.Focus.node(%struct.Focus* %23)
  %25 = call i1 @nish.holds(%struct.UiNode* %20, %struct.UiNode* %24)
  %26 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.83 to i8*), i1 %25)
  %27 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %28 = call i8* @Page.to(%struct.Page* %27, double 0x404E000000000000)
  %29 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %30 = getelementptr inbounds %struct.Row, %struct.Row* %29, i32 0, i32 2
  %31 = load %struct.UiNode*, %struct.UiNode** %30, align 8, !tbaa !41
  %32 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %33 = getelementptr inbounds %struct.Input, %struct.Input* %32, i32 0, i32 2
  %34 = load %struct.Focus*, %struct.Focus** %33, align 8, !tbaa !45
  %35 = call %struct.UiNode* @nish.Focus.node(%struct.Focus* %34)
  %36 = call i1 @nish.holds(%struct.UiNode* %31, %struct.UiNode* %35)
  %37 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [45 x i8] }* @.str.84 to i8*), i1 %36)
  %38 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %39 = call i8* @Page.to(%struct.Page* %38, double 0x4079000000000000)
  %40 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %41 = getelementptr inbounds %struct.Input, %struct.Input* %40, i32 0, i32 2
  %42 = load %struct.Focus*, %struct.Focus** %41, align 8, !tbaa !45
  %43 = call %struct.UiNode* @nish.Focus.node(%struct.Focus* %42)
  %44 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %45 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %44, i32 0, i32 0
  %46 = load %struct.UiNode*, %struct.UiNode** %45, align 8, !tbaa !28
  %47 = call i1 @nish.isNode(%struct.UiNode* %43, %struct.UiNode* %46)
  %48 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [50 x i8] }* @.str.85 to i8*), i1 %47)
  %49 = load %struct.Page*, %struct.Page** %p.addr, align 8
  call void @Page.press(%struct.Page* %49, i32 3, i32 0)
  %50 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %51 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %50, i32 0, i32 1
  %52 = load %struct.Scroll*, %struct.Scroll** %51, align 8, !tbaa !33
  %53 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %52, i32 0, i32 2
  %54 = load %struct.Signal$f64*, %struct.Signal$f64** %53, align 8, !tbaa !35
  %55 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %54)
  %56 = fcmp oeq double %55, 0x407B800000000000
  %57 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.86 to i8*), i1 %56)
  %58 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %59 = call i8* @Page.to(%struct.Page* %58, double 0x0000000000000000)
  %60 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %61 = getelementptr inbounds %struct.Input, %struct.Input* %60, i32 0, i32 2
  %62 = load %struct.Focus*, %struct.Focus** %61, align 8, !tbaa !45
  %63 = call %struct.UiNode* @nish.Focus.node(%struct.Focus* %62)
  %64 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %65 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %64, i32 0, i32 0
  %66 = load %struct.UiNode*, %struct.UiNode** %65, align 8, !tbaa !28
  %67 = call i1 @nish.isNode(%struct.UiNode* %63, %struct.UiNode* %66)
  %68 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.87 to i8*), i1 %67)
  %69 = call i8* @nish_alloc_struct(i64 8)
  %70 = bitcast i8* %69 to %struct.Tally*
  %71 = getelementptr inbounds %struct.Tally, %struct.Tally* %70, i32 0, i32 0
  store i32 0, i32* %71, align 4, !tbaa !15
  %72 = getelementptr inbounds %struct.Tally, %struct.Tally* %70, i32 0, i32 1
  store i32 -1, i32* %72, align 4, !tbaa !16
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TALLY, i64 0, i32 2
  %74 = load i8*, i8** %73, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %75 = bitcast i8* %74 to %struct.Tally**
  %76 = getelementptr inbounds %struct.Tally*, %struct.Tally** %75, i64 0
  store %struct.Tally* %70, %struct.Tally** %76, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %77 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %77, double 0x4024000000000000, double 0x4049000000000000)
  %78 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %79 = call i8* @Page.to(%struct.Page* %78, double 0x4079000000000000)
  %80 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.release(%struct.Input* %80, double 0x4024000000000000, double 0x4049000000000000)
  %81 = call i32 @clicked()
  %82 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [51 x i8] }* @.str.88 to i8*), i32 %81, i32 -1)
  %83 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %84 = call i8* @Page.to(%struct.Page* %83, double 0x0000000000000000)
  %85 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %85, i32 1, double 0x4049000000000000, double 0x4056800000000000, i32 1, double 0x0000000000000000)
  %86 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %86, i32 1, double 0x4049000000000000, double 0x4056800000000000, i32 3, double 0x4024000000000000)
  %87 = call i32 @clicked()
  %88 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.89 to i8*), i32 %87, i32 4)
  %89 = call i8* @nish_alloc_struct(i64 8)
  %90 = bitcast i8* %89 to %struct.Tally*
  %91 = getelementptr inbounds %struct.Tally, %struct.Tally* %90, i32 0, i32 0
  store i32 0, i32* %91, align 4, !tbaa !15
  %92 = getelementptr inbounds %struct.Tally, %struct.Tally* %90, i32 0, i32 1
  store i32 -1, i32* %92, align 4, !tbaa !16
  %93 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TALLY, i64 0, i32 2
  %94 = load i8*, i8** %93, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %95 = bitcast i8* %94 to %struct.Tally**
  %96 = getelementptr inbounds %struct.Tally*, %struct.Tally** %95, i64 0
  store %struct.Tally* %90, %struct.Tally** %96, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %97 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %97, i32 1, double 0x4049000000000000, double 0x4056800000000000, i32 1, double 0x408F400000000000)
  %98 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %98, i32 1, double 0x4049000000000000, double 0x403E000000000000, i32 4, double 0x408F900000000000)
  %99 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %100 = getelementptr inbounds %struct.Ui, %struct.Ui* %99, i32 0, i32 1
  %101 = load %struct.Dirty*, %struct.Dirty** %100, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %101)
  %102 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %102, i32 1, double 0x4049000000000000, double 0x403E000000000000, i32 3, double 0x409F400000000000)
  %103 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %104 = call i64 @nish_arena_mark()
  %105 = call i8* @Page.range(%struct.Page* %103)
  %106 = call i8* @nish_arena_keep(i64 %104, i8* %105)
  %107 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.90 to i8*), i8* %106, i8* bitcast ({ i64, [4 x i8] }* @.str.91 to i8*))
  %108 = call i32 @clicked()
  %109 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.92 to i8*), i32 %108, i32 -1)
  ret void
}

define internal void @tabs(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #1 {
entry:
  %p.addr = alloca %struct.Page*, align 8
  %Page.obj = alloca %struct.Page, align 8
  %input.addr = alloca %struct.Input*, align 8
  %list.addr = alloca %struct.VirtualList*, align 8
  %isRight.addr = alloca i1, align 1
  %i.addr = alloca i32, align 4
  %row.addr = alloca %struct.Row*, align 8
  %i.addr.1 = alloca i32, align 4
  %row.addr.1 = alloca %struct.Row*, align 8
  call void @Page.constructor(%struct.Page* %Page.obj, i32 1000, i32 20, i32 100)
  store %struct.Page* %Page.obj, %struct.Page** %p.addr, align 8
  %0 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %1 = getelementptr inbounds %struct.Page, %struct.Page* %0, i32 0, i32 2
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !29
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %4 = getelementptr inbounds %struct.Page, %struct.Page* %3, i32 0, i32 4
  %5 = load %struct.VirtualList*, %struct.VirtualList** %4, align 8, !tbaa !26
  store %struct.VirtualList* %5, %struct.VirtualList** %list.addr, align 8
  %6 = load %struct.Page*, %struct.Page** %p.addr, align 8
  call void @Page.press(%struct.Page* %6, i32 10, i32 0)
  %7 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %8 = getelementptr inbounds %struct.Input, %struct.Input* %7, i32 0, i32 2
  %9 = load %struct.Focus*, %struct.Focus** %8, align 8, !tbaa !45
  %10 = call %struct.UiNode* @nish.Focus.node(%struct.Focus* %9)
  %11 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %12 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %11, i32 0, i32 0
  %13 = load %struct.UiNode*, %struct.UiNode** %12, align 8, !tbaa !28
  %14 = call i1 @nish.isNode(%struct.UiNode* %10, %struct.UiNode* %13)
  %15 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.93 to i8*), i1 %14)
  store i1 true, i1* %isRight.addr, align 1
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %16 = load i32, i32* %i.addr, align 4
  %17 = icmp slt i32 %16, 40
  br i1 %17, label %for.body, label %for.end

for.body:
  %18 = load %struct.Page*, %struct.Page** %p.addr, align 8
  call void @Page.press(%struct.Page* %18, i32 10, i32 0)
  %19 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %20 = load i32, i32* %i.addr, align 4
  %21 = call %struct.Row* @rowOf(%struct.VirtualList* %19, i32 %20)
  store %struct.Row* %21, %struct.Row** %row.addr, align 8
  %22 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %23 = icmp eq %struct.Row* %22, null
  br i1 %23, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %24 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %25 = getelementptr inbounds %struct.Row, %struct.Row* %24, i32 0, i32 2
  %26 = load %struct.UiNode*, %struct.UiNode** %25, align 8, !tbaa !41
  %27 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %28 = getelementptr inbounds %struct.Input, %struct.Input* %27, i32 0, i32 2
  %29 = load %struct.Focus*, %struct.Focus** %28, align 8, !tbaa !45
  %30 = call %struct.UiNode* @nish.Focus.node(%struct.Focus* %29)
  %31 = call i1 @nish.holds(%struct.UiNode* %26, %struct.UiNode* %30)
  %32 = xor i1 %31, true
  br label %lor.end.2

lor.end.2:
  %33 = phi i1 [ true, %for.body ], [ %32, %lor.rhs.2 ]
  br i1 %33, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %34 = load i32, i32* %i.addr, align 4
  %35 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %36 = call i32 @nish.VirtualList.first(%struct.VirtualList* %35)
  %37 = icmp slt i32 %34, %36
  br label %lor.end.1

lor.end.1:
  %38 = phi i1 [ true, %lor.end.2 ], [ %37, %lor.rhs.1 ]
  br i1 %38, label %lor.end, label %lor.rhs

lor.rhs:
  %39 = load i32, i32* %i.addr, align 4
  %40 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %41 = call i32 @nish.VirtualList.last(%struct.VirtualList* %40)
  %42 = icmp sgt i32 %39, %41
  br label %lor.end

lor.end:
  %43 = phi i1 [ true, %lor.end.1 ], [ %42, %lor.rhs ]
  br i1 %43, label %if.then, label %if.end

if.then:
  store i1 false, i1* %isRight.addr, align 1
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %44 = load i32, i32* %i.addr, align 4
  %45 = add nsw i32 %44, 1
  store i32 %45, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %46 = load i1, i1* %isRight.addr, align 1
  %47 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [48 x i8] }* @.str.94 to i8*), i1 %46)
  %48 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %49 = call i64 @nish_arena_mark()
  %50 = call i8* @Page.range(%struct.Page* %48)
  %51 = call i8* @nish_arena_keep(i64 %49, i8* %50)
  %52 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.95 to i8*), i8* %51, i8* bitcast ({ i64, [6 x i8] }* @.str.96 to i8*))
  store i32 38, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %53 = load i32, i32* %i.addr.1, align 4
  %54 = icmp sge i32 %53, 10
  br i1 %54, label %for.body.1, label %for.end.1

for.body.1:
  %55 = load %struct.Page*, %struct.Page** %p.addr, align 8
  call void @Page.press(%struct.Page* %55, i32 10, i32 1)
  %56 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %57 = load i32, i32* %i.addr.1, align 4
  %58 = call %struct.Row* @rowOf(%struct.VirtualList* %56, i32 %57)
  store %struct.Row* %58, %struct.Row** %row.addr.1, align 8
  %59 = load %struct.Row*, %struct.Row** %row.addr.1, align 8
  %60 = icmp eq %struct.Row* %59, null
  br i1 %60, label %lor.end.5, label %lor.rhs.5

lor.rhs.5:
  %61 = load %struct.Row*, %struct.Row** %row.addr.1, align 8
  %62 = getelementptr inbounds %struct.Row, %struct.Row* %61, i32 0, i32 2
  %63 = load %struct.UiNode*, %struct.UiNode** %62, align 8, !tbaa !41
  %64 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %65 = getelementptr inbounds %struct.Input, %struct.Input* %64, i32 0, i32 2
  %66 = load %struct.Focus*, %struct.Focus** %65, align 8, !tbaa !45
  %67 = call %struct.UiNode* @nish.Focus.node(%struct.Focus* %66)
  %68 = call i1 @nish.holds(%struct.UiNode* %63, %struct.UiNode* %67)
  %69 = xor i1 %68, true
  br label %lor.end.5

lor.end.5:
  %70 = phi i1 [ true, %for.body.1 ], [ %69, %lor.rhs.5 ]
  br i1 %70, label %lor.end.4, label %lor.rhs.4

lor.rhs.4:
  %71 = load i32, i32* %i.addr.1, align 4
  %72 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %73 = call i32 @nish.VirtualList.first(%struct.VirtualList* %72)
  %74 = icmp slt i32 %71, %73
  br label %lor.end.4

lor.end.4:
  %75 = phi i1 [ true, %lor.end.5 ], [ %74, %lor.rhs.4 ]
  br i1 %75, label %lor.end.3, label %lor.rhs.3

lor.rhs.3:
  %76 = load i32, i32* %i.addr.1, align 4
  %77 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %78 = call i32 @nish.VirtualList.last(%struct.VirtualList* %77)
  %79 = icmp sgt i32 %76, %78
  br label %lor.end.3

lor.end.3:
  %80 = phi i1 [ true, %lor.end.4 ], [ %79, %lor.rhs.3 ]
  br i1 %80, label %if.then.1, label %if.end.1

if.then.1:
  store i1 false, i1* %isRight.addr, align 1
  br label %if.end.1

if.end.1:
  br label %for.inc.1

for.inc.1:
  %81 = load i32, i32* %i.addr.1, align 4
  %82 = sub nsw i32 %81, 1
  store i32 %82, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %83 = load i1, i1* %isRight.addr, align 1
  %84 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.35 to i8*), i1 %83)
  %85 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %86 = call i64 @nish_arena_mark()
  %87 = call i8* @Page.range(%struct.Page* %85)
  %88 = call i8* @nish_arena_keep(i64 %86, i8* %87)
  %89 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.97 to i8*), i8* %88, i8* bitcast ({ i64, [6 x i8] }* @.str.98 to i8*))
  ret void
}

define internal void @flick(%struct.Page* noundef nonnull readonly align 8 dereferenceable(40) nocapture %p) #1 {
entry:
  %input.addr = alloca %struct.Input*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %0 = getelementptr inbounds %struct.Page, %struct.Page* %p, i32 0, i32 2
  %1 = load %struct.Input*, %struct.Input** %0, align 8, !tbaa !29
  store %struct.Input* %1, %struct.Input** %input.addr, align 8
  %2 = getelementptr inbounds %struct.Page, %struct.Page* %p, i32 0, i32 1
  %3 = load %struct.Ui*, %struct.Ui** %2, align 8, !tbaa !24
  store %struct.Ui* %3, %struct.Ui** %ui.addr, align 8
  %4 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %4, i32 1, double 0x4049000000000000, double 0x4056800000000000, i32 1, double 0x408F400000000000)
  %5 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %5, i32 1, double 0x4049000000000000, double 0x4051800000000000, i32 4, double 0x408F900000000000)
  %6 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %6, i32 1, double 0x4049000000000000, double 0x4049000000000000, i32 4, double 0x408FE00000000000)
  %7 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %7, i32 1, double 0x4049000000000000, double 0x403E000000000000, i32 4, double 0x4090180000000000)
  %8 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %8, i32 1, double 0x4049000000000000, double 0x403E000000000000, i32 3, double 0x4090180000000000)
  %9 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %10 = call i1 @nish.Input.tick(%struct.Input* %9, double 0x4090400000000000)
  %11 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %12 = getelementptr inbounds %struct.Ui, %struct.Ui* %11, i32 0, i32 1
  %13 = load %struct.Dirty*, %struct.Dirty** %12, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %13)
  ret void
}

define internal void @glides(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #1 {
entry:
  %p.addr = alloca %struct.Page*, align 8
  %Page.obj = alloca %struct.Page, align 8
  %input.addr = alloca %struct.Input*, align 8
  %list.addr = alloca %struct.VirtualList*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %routing.addr = alloca %struct.Routing*, align 8
  %at.addr = alloca %struct.Signal$f64*, align 8
  call void @Page.constructor(%struct.Page* %Page.obj, i32 1000, i32 20, i32 100)
  store %struct.Page* %Page.obj, %struct.Page** %p.addr, align 8
  %0 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %1 = getelementptr inbounds %struct.Page, %struct.Page* %0, i32 0, i32 2
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !29
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %4 = getelementptr inbounds %struct.Page, %struct.Page* %3, i32 0, i32 4
  %5 = load %struct.VirtualList*, %struct.VirtualList** %4, align 8, !tbaa !26
  store %struct.VirtualList* %5, %struct.VirtualList** %list.addr, align 8
  %6 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %7 = getelementptr inbounds %struct.Page, %struct.Page* %6, i32 0, i32 1
  %8 = load %struct.Ui*, %struct.Ui** %7, align 8, !tbaa !24
  store %struct.Ui* %8, %struct.Ui** %ui.addr, align 8
  %9 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %10 = getelementptr inbounds %struct.Ui, %struct.Ui* %9, i32 0, i32 13
  %11 = load %struct.Routing*, %struct.Routing** %10, align 8, !tbaa !49
  store %struct.Routing* %11, %struct.Routing** %routing.addr, align 8
  %12 = load %struct.Page*, %struct.Page** %p.addr, align 8
  call void @flick(%struct.Page* %12)
  %13 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %14 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %13, i32 0, i32 1
  %15 = load %struct.Scroll*, %struct.Scroll** %14, align 8, !tbaa !33
  %16 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %15, i32 0, i32 5
  %17 = load %struct.Axis*, %struct.Axis** %16, align 8, !tbaa !50
  %18 = getelementptr inbounds %struct.Axis, %struct.Axis* %17, i32 0, i32 0
  %19 = load %struct.Signal$f64*, %struct.Signal$f64** %18, align 8, !tbaa !52
  store %struct.Signal$f64* %19, %struct.Signal$f64** %at.addr, align 8
  %20 = load %struct.Routing*, %struct.Routing** %routing.addr, align 8
  %21 = getelementptr inbounds %struct.Routing, %struct.Routing* %20, i32 0, i32 6
  %22 = load %struct.UiNode*, %struct.UiNode** %21, align 8, !tbaa !54
  %23 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %24 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %23, i32 0, i32 0
  %25 = load %struct.UiNode*, %struct.UiNode** %24, align 8, !tbaa !28
  %26 = call i1 @nish.isNode(%struct.UiNode* %22, %struct.UiNode* %25)
  br i1 %26, label %land.rhs, label %land.end

land.rhs:
  %27 = load %struct.Signal$f64*, %struct.Signal$f64** %at.addr, align 8
  %28 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %27)
  %29 = fcmp ogt double %28, 0x404E000000000000
  br label %land.end

land.end:
  %30 = phi i1 [ false, %entry ], [ %29, %land.rhs ]
  %31 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.99 to i8*), i1 %30)
  %32 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  call void @nish.VirtualList.scrollToIndex(%struct.VirtualList* %32, i32 500)
  %33 = load %struct.Routing*, %struct.Routing** %routing.addr, align 8
  %34 = getelementptr inbounds %struct.Routing, %struct.Routing* %33, i32 0, i32 6
  %35 = load %struct.UiNode*, %struct.UiNode** %34, align 8, !tbaa !54
  %36 = icmp eq %struct.UiNode* %35, null
  %37 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.100 to i8*), i1 %36)
  %38 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %39 = call i1 @nish.Input.tick(%struct.Input* %38, double 0x4090680000000000)
  %40 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %41 = getelementptr inbounds %struct.Ui, %struct.Ui* %40, i32 0, i32 1
  %42 = load %struct.Dirty*, %struct.Dirty** %41, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %42)
  %43 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %44 = call i1 @nish.Input.tick(%struct.Input* %43, double 0x4090900000000000)
  %45 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %46 = getelementptr inbounds %struct.Ui, %struct.Ui* %45, i32 0, i32 1
  %47 = load %struct.Dirty*, %struct.Dirty** %46, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %47)
  %48 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %49 = call i32 @nish.VirtualList.first(%struct.VirtualList* %48)
  %50 = icmp eq i32 %49, 500
  br i1 %50, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %51 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %52 = call i1 @isAt(%struct.VirtualList* %51, i32 500, double 0x0000000000000000)
  br label %land.end.1

land.end.1:
  %53 = phi i1 [ false, %land.end ], [ %52, %land.rhs.1 ]
  %54 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.101 to i8*), i1 %53)
  %55 = load %struct.Page*, %struct.Page** %p.addr, align 8
  call void @flick(%struct.Page* %55)
  %56 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %57 = call i1 @nish.Input.tick(%struct.Input* %56, double 0x4090680000000000)
  %58 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %59 = getelementptr inbounds %struct.Ui, %struct.Ui* %58, i32 0, i32 1
  %60 = load %struct.Dirty*, %struct.Dirty** %59, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %60)
  %61 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %62 = call i8* @Page.to(%struct.Page* %61, double 0x4079000000000000)
  %63 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %64 = call i1 @nish.Input.tick(%struct.Input* %63, double 0x4090900000000000)
  %65 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %66 = getelementptr inbounds %struct.Ui, %struct.Ui* %65, i32 0, i32 1
  %67 = load %struct.Dirty*, %struct.Dirty** %66, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %67)
  %68 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %69 = call i1 @nish.Input.tick(%struct.Input* %68, double 0x4090B80000000000)
  %70 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %71 = getelementptr inbounds %struct.Ui, %struct.Ui* %70, i32 0, i32 1
  %72 = load %struct.Dirty*, %struct.Dirty** %71, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %72)
  %73 = load %struct.Signal$f64*, %struct.Signal$f64** %at.addr, align 8
  %74 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %73)
  %75 = fcmp oeq double %74, 0x4079000000000000
  br i1 %75, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %76 = load %struct.Routing*, %struct.Routing** %routing.addr, align 8
  %77 = getelementptr inbounds %struct.Routing, %struct.Routing* %76, i32 0, i32 6
  %78 = load %struct.UiNode*, %struct.UiNode** %77, align 8, !tbaa !54
  %79 = icmp eq %struct.UiNode* %78, null
  br label %land.end.2

land.end.2:
  %80 = phi i1 [ false, %land.end.1 ], [ %79, %land.rhs.2 ]
  %81 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.102 to i8*), i1 %80)
  %82 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %83 = call i64 @nish_arena_mark()
  %84 = call i8* @Page.range(%struct.Page* %82)
  %85 = call i8* @nish_arena_keep(i64 %83, i8* %84)
  %86 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.103 to i8*), i8* %85, i8* bitcast ({ i64, [6 x i8] }* @.str.104 to i8*))
  ret void
}

define internal void @grows(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #1 {
entry:
  %p.addr = alloca %struct.Page*, align 8
  %Page.obj = alloca %struct.Page, align 8
  %input.addr = alloca %struct.Input*, align 8
  %list.addr = alloca %struct.VirtualList*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %before.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %focused.addr = alloca %struct.UiNode*, align 8
  %size.addr = alloca i32, align 4
  %isKept.addr = alloca i1, align 1
  %i.addr.1 = alloca i32, align 4
  %row.addr = alloca %struct.Row*, align 8
  call void @Page.constructor(%struct.Page* %Page.obj, i32 1000, i32 20, i32 100)
  store %struct.Page* %Page.obj, %struct.Page** %p.addr, align 8
  %0 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %1 = getelementptr inbounds %struct.Page, %struct.Page* %0, i32 0, i32 2
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !29
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %4 = getelementptr inbounds %struct.Page, %struct.Page* %3, i32 0, i32 4
  %5 = load %struct.VirtualList*, %struct.VirtualList** %4, align 8, !tbaa !26
  store %struct.VirtualList* %5, %struct.VirtualList** %list.addr, align 8
  %6 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %7 = getelementptr inbounds %struct.Page, %struct.Page* %6, i32 0, i32 1
  %8 = load %struct.Ui*, %struct.Ui** %7, align 8, !tbaa !24
  store %struct.Ui* %8, %struct.Ui** %ui.addr, align 8
  %9 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %10 = call i8* @Page.to(%struct.Page* %9, double 0x4075400000000000)
  %11 = call i8* @nish_alloc_struct(i64 8)
  %12 = bitcast i8* %11 to %struct.Tally*
  %13 = getelementptr inbounds %struct.Tally, %struct.Tally* %12, i32 0, i32 0
  store i32 0, i32* %13, align 4, !tbaa !15
  %14 = getelementptr inbounds %struct.Tally, %struct.Tally* %12, i32 0, i32 1
  store i32 -1, i32* %14, align 4, !tbaa !16
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TALLY, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = bitcast i8* %16 to %struct.Tally**
  %18 = getelementptr inbounds %struct.Tally*, %struct.Tally** %17, i64 0
  store %struct.Tally* %12, %struct.Tally** %18, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !37
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %before.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %22 = load i32, i32* %i.addr, align 4
  %23 = icmp slt i32 %22, 5
  br i1 %23, label %for.body, label %for.end

for.body:
  %24 = load %struct.nish_array*, %struct.nish_array** %before.addr, align 8
  %25 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %26 = load i32, i32* %i.addr, align 4
  %27 = add nsw i32 17, %26
  %28 = call %struct.Row* @rowOf(%struct.VirtualList* %25, i32 %27)
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 0
  %30 = load i64, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 1
  %32 = load i64, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !37
  %33 = icmp eq i64 %30, %32
  br i1 %33, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %24, i64 8)
  br label %push.store

push.store:
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %36 = bitcast i8* %35 to %struct.Row**
  %37 = getelementptr inbounds %struct.Row*, %struct.Row** %36, i64 %30
  store %struct.Row* %28, %struct.Row** %37, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %38 = add i64 %30, 1
  store i64 %38, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %39 = trunc i64 %38 to i32
  br label %for.inc

for.inc:
  %40 = load i32, i32* %i.addr, align 4
  %41 = add nsw i32 %40, 1
  store i32 %41, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %42 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %42, double 0x4024000000000000, double 0x4049000000000000)
  %43 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %44 = call %struct.Row* @rowOf(%struct.VirtualList* %43, i32 19)
  %45 = icmp eq %struct.Row* %44, null
  br i1 %45, label %nullish.default, label %chain.next

chain.next:
  %46 = getelementptr inbounds %struct.Row, %struct.Row* %44, i32 0, i32 2
  %47 = load %struct.UiNode*, %struct.UiNode** %46, align 8, !tbaa !41
  br label %nullish.end

nullish.default:
  %48 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %49 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %48, i32 0, i32 0
  %50 = load %struct.UiNode*, %struct.UiNode** %49, align 8, !tbaa !28
  br label %nullish.end

nullish.end:
  %51 = phi %struct.UiNode* [ %47, %chain.next ], [ %50, %nullish.default ]
  %52 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %53 = getelementptr inbounds %struct.Input, %struct.Input* %52, i32 0, i32 2
  %54 = load %struct.Focus*, %struct.Focus** %53, align 8, !tbaa !45
  %55 = call %struct.UiNode* @nish.Focus.node(%struct.Focus* %54)
  %56 = call i1 @nish.holds(%struct.UiNode* %51, %struct.UiNode* %55)
  %57 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.105 to i8*), i1 %56)
  %58 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %59 = getelementptr inbounds %struct.Input, %struct.Input* %58, i32 0, i32 2
  %60 = load %struct.Focus*, %struct.Focus** %59, align 8, !tbaa !45
  %61 = call %struct.UiNode* @nish.Focus.node(%struct.Focus* %60)
  store %struct.UiNode* %61, %struct.UiNode** %focused.addr, align 8
  %62 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %63 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %62, i32 0, i32 3
  %64 = load %struct.nish_array*, %struct.nish_array** %63, align 8, !tbaa !38
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %64, i64 0, i32 0
  %66 = load i64, i64* %65, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %67 = trunc i64 %66 to i32
  store i32 %67, i32* %size.addr, align 4
  %68 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %69 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %68, i32 0, i32 0
  %70 = load %struct.UiNode*, %struct.UiNode** %69, align 8, !tbaa !28
  %71 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %70, i32 400)
  %72 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %73 = getelementptr inbounds %struct.Ui, %struct.Ui* %72, i32 0, i32 1
  %74 = load %struct.Dirty*, %struct.Dirty** %73, align 8, !tbaa !32
  call void @nish.Dirty.frame(%struct.Dirty* %74)
  %75 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %76 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %75, i32 0, i32 3
  %77 = load %struct.nish_array*, %struct.nish_array** %76, align 8, !tbaa !38
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %77, i64 0, i32 0
  %79 = load i64, i64* %78, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %80 = trunc i64 %79 to i32
  %81 = load i32, i32* %size.addr, align 4
  %82 = icmp sgt i32 %80, %81
  %83 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.106 to i8*), i1 %82)
  store i1 true, i1* %isKept.addr, align 1
  store i32 0, i32* %i.addr.1, align 4
  %84 = load %struct.nish_array*, %struct.nish_array** %before.addr, align 8
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %84, i64 0, i32 0
  %86 = load i64, i64* %85, align 8, !alias.scope !3, !noalias !4, !tbaa !36
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %84, i64 0, i32 2
  %88 = load i8*, i8** %87, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond.1

for.cond.1:
  %89 = load i32, i32* %i.addr.1, align 4
  %90 = trunc i64 %86 to i32
  %91 = icmp slt i32 %89, %90
  br i1 %91, label %for.body.1, label %for.end.1

for.body.1:
  %92 = load i32, i32* %i.addr.1, align 4
  %93 = sext i32 %92 to i64
  %94 = bitcast i8* %88 to %struct.Row**
  %95 = getelementptr inbounds %struct.Row*, %struct.Row** %94, i64 %93
  %96 = load %struct.Row*, %struct.Row** %95, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Row* %96, %struct.Row** %row.addr, align 8
  %97 = load i1, i1* %isKept.addr, align 1
  br i1 %97, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %98 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %99 = icmp ne %struct.Row* %98, null
  br label %land.end.2

land.end.2:
  %100 = phi i1 [ false, %for.body.1 ], [ %99, %land.rhs.2 ]
  br i1 %100, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %101 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %102 = getelementptr inbounds %struct.Row, %struct.Row* %101, i32 0, i32 1
  %103 = load %struct.Signal$i32*, %struct.Signal$i32** %102, align 8, !tbaa !20
  %104 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %103)
  %105 = load i32, i32* %i.addr.1, align 4
  %106 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 17, i32 %105)
  %107 = extractvalue { i32, i1 } %106, 0
  %108 = extractvalue { i32, i1 } %106, 1
  br i1 %108, label %ovf.fail, label %ovf.ok

ovf.ok:
  %109 = icmp eq i32 %104, %107
  br label %land.end.1

land.end.1:
  %110 = phi i1 [ false, %land.end.2 ], [ %109, %ovf.ok ]
  br i1 %110, label %land.rhs, label %land.end

land.rhs:
  %111 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %112 = load i32, i32* %i.addr.1, align 4
  %113 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 17, i32 %112)
  %114 = extractvalue { i32, i1 } %113, 0
  %115 = extractvalue { i32, i1 } %113, 1
  br i1 %115, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %116 = load i32, i32* %i.addr.1, align 4
  %117 = sitofp i32 %116 to double
  %118 = fmul double %117, 0x4034000000000000
  %119 = call i1 @isAt(%struct.VirtualList* %111, i32 %114, double %118)
  br label %land.end

land.end:
  %120 = phi i1 [ false, %land.end.1 ], [ %119, %ovf.ok.1 ]
  store i1 %120, i1* %isKept.addr, align 1
  br label %for.inc.1

for.inc.1:
  %121 = load i32, i32* %i.addr.1, align 4
  %122 = add nsw i32 %121, 1
  store i32 %122, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %123 = load i1, i1* %isKept.addr, align 1
  %124 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [43 x i8] }* @.str.107 to i8*), i1 %123)
  %125 = load %struct.UiNode*, %struct.UiNode** %focused.addr, align 8
  %126 = icmp ne %struct.UiNode* %125, null
  br i1 %126, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %127 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %128 = getelementptr inbounds %struct.Input, %struct.Input* %127, i32 0, i32 2
  %129 = load %struct.Focus*, %struct.Focus** %128, align 8, !tbaa !45
  %130 = call %struct.UiNode* @nish.Focus.node(%struct.Focus* %129)
  %131 = load %struct.UiNode*, %struct.UiNode** %focused.addr, align 8
  %132 = call i1 @nish.isNode(%struct.UiNode* %130, %struct.UiNode* %131)
  br label %land.end.3

land.end.3:
  %133 = phi i1 [ false, %for.end.1 ], [ %132, %land.rhs.3 ]
  %134 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.108 to i8*), i1 %133)
  %135 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.release(%struct.Input* %135, double 0x4024000000000000, double 0x4049000000000000)
  %136 = call i32 @clicked()
  %137 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.109 to i8*), i32 %136, i32 19)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @graphs(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #1 {
entry:
  %a.addr = alloca %struct.Page*, align 8
  %Page.obj = alloca %struct.Page, align 8
  %rows.addr = alloca %struct.Store$$Row*, align 8
  %b.addr = alloca %struct.Page*, align 8
  %Page.obj.1 = alloca %struct.Page, align 8
  call void @Page.constructor(%struct.Page* %Page.obj, i32 100, i32 20, i32 100)
  store %struct.Page* %Page.obj, %struct.Page** %a.addr, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_ROWS, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Store$$Row**
  %3 = getelementptr inbounds %struct.Store$$Row*, %struct.Store$$Row** %2, i64 0
  %4 = load %struct.Store$$Row*, %struct.Store$$Row** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Store$$Row* %4, %struct.Store$$Row** %rows.addr, align 8
  call void @Page.constructor(%struct.Page* %Page.obj.1, i32 100, i32 20, i32 100)
  store %struct.Page* %Page.obj.1, %struct.Page** %b.addr, align 8
  %5 = load %struct.Page*, %struct.Page** %b.addr, align 8
  %6 = call i8* @Page.to(%struct.Page* %5, double 0x4069000000000000)
  %7 = load %struct.Page*, %struct.Page** %a.addr, align 8
  %8 = call i64 @nish_arena_mark()
  %9 = call i8* @Page.range(%struct.Page* %7)
  %10 = call i8* @nish_arena_keep(i64 %8, i8* %9)
  %11 = call i8* @nish_str_concat(i8* %10, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %12 = load %struct.Page*, %struct.Page** %b.addr, align 8
  %13 = call i64 @nish_arena_mark()
  %14 = call i8* @Page.range(%struct.Page* %12)
  %15 = call i8* @nish_arena_keep(i64 %13, i8* %14)
  %16 = call i8* @nish_str_concat(i8* %11, i8* %15)
  %17 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [43 x i8] }* @.str.110 to i8*), i8* %16, i8* bitcast ({ i64, [10 x i8] }* @.str.111 to i8*))
  %18 = load %struct.Store$$Row*, %struct.Store$$Row** %rows.addr, align 8
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_ROWS, i64 0, i32 2
  %20 = load i8*, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %21 = bitcast i8* %20 to %struct.Store$$Row**
  %22 = getelementptr inbounds %struct.Store$$Row*, %struct.Store$$Row** %21, i64 0
  store %struct.Store$$Row* %18, %struct.Store$$Row** %22, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %23 = load %struct.Page*, %struct.Page** %a.addr, align 8
  %24 = call i8* @Page.to(%struct.Page* %23, double 0x4079000000000000)
  %25 = load %struct.Page*, %struct.Page** %a.addr, align 8
  %26 = call i64 @nish_arena_mark()
  %27 = call i8* @Page.range(%struct.Page* %25)
  %28 = call i8* @nish_arena_keep(i64 %26, i8* %27)
  %29 = call i8* @nish_str_concat(i8* %28, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %30 = load %struct.Page*, %struct.Page** %b.addr, align 8
  %31 = call i64 @nish_arena_mark()
  %32 = call i8* @Page.range(%struct.Page* %30)
  %33 = call i8* @nish_arena_keep(i64 %31, i8* %32)
  %34 = call i8* @nish_str_concat(i8* %29, i8* %33)
  %35 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [10 x i8] }* @.str.112 to i8*), i8* %34, i8* bitcast ({ i64, [12 x i8] }* @.str.113 to i8*))
  ret void
}

define noundef i32 @nish_main() #1 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %Suite.obj = alloca %struct.Suite, align 8
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [15 x i8] }* @.str.114 to i8*))
  store %struct.Suite* %Suite.obj, %struct.Suite** %t.addr, align 8
  %0 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @steps(%struct.Suite* %0)
  %1 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @million(%struct.Suite* %1)
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @jumps(%struct.Suite* %2)
  %3 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @counts(%struct.Suite* %3)
  %4 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @sizes(%struct.Suite* %4)
  %5 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @holding(%struct.Suite* %5)
  %6 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @tabs(%struct.Suite* %6)
  %7 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @glides(%struct.Suite* %7)
  %8 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @grows(%struct.Suite* %8)
  %9 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @graphs(%struct.Suite* %9)
  %10 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %11 = call i32 @nish.Suite.done(%struct.Suite* %10)
  ret i32 %11
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!55, !56, !57, !58, !59}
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
!13 = !{!"i32", !6, i64 0}
!14 = !{!"Tally", !13, i64 0, !13, i64 4}
!15 = !{!14, !13, i64 0}
!16 = !{!14, !13, i64 4}
!17 = !{!"ptr", !6, i64 0}
!18 = !{!"double", !6, i64 0}
!19 = !{!"Row", !17, i64 0, !17, i64 8, !17, i64 16, !18, i64 24}
!20 = !{!19, !17, i64 8}
!21 = !{!19, !17, i64 0}
!22 = !{!"Page", !17, i64 0, !17, i64 8, !17, i64 16, !17, i64 24, !17, i64 32}
!23 = !{!22, !17, i64 0}
!24 = !{!22, !17, i64 8}
!25 = !{!22, !17, i64 24}
!26 = !{!22, !17, i64 32}
!27 = !{!"VirtualList", !17, i64 0, !17, i64 8, !17, i64 16, !17, i64 24, !17, i64 32, !18, i64 40, !17, i64 48, !18, i64 56, !13, i64 64, !13, i64 68, !13, i64 72, !13, i64 76, !13, i64 80, !13, i64 84}
!28 = !{!27, !17, i64 0}
!29 = !{!22, !17, i64 16}
!30 = !{!"i1", !6, i64 0}
!31 = !{!"Ui", !17, i64 0, !17, i64 8, !17, i64 16, !17, i64 24, !17, i64 32, !17, i64 40, !17, i64 48, !17, i64 56, !13, i64 64, !13, i64 68, !18, i64 72, !30, i64 80, !17, i64 88, !17, i64 96, !17, i64 104, !17, i64 112, !17, i64 120, !17, i64 128, !17, i64 136, !17, i64 144, !17, i64 152}
!32 = !{!31, !17, i64 8}
!33 = !{!27, !17, i64 8}
!34 = !{!"Scroll", !17, i64 0, !17, i64 8, !17, i64 16, !17, i64 24, !17, i64 32, !17, i64 40, !17, i64 48, !18, i64 56, !18, i64 64, !18, i64 72}
!35 = !{!34, !17, i64 16}
!36 = !{!9, !7, i64 0}
!37 = !{!9, !7, i64 8}
!38 = !{!27, !17, i64 24}
!39 = !{!"Dirty", !17, i64 0, !17, i64 8, !17, i64 16, !17, i64 24, !17, i64 32, !17, i64 40, !17, i64 48, !17, i64 56, !17, i64 64, !17, i64 72, !18, i64 80, !18, i64 88, !13, i64 96, !30, i64 100, !30, i64 101, !30, i64 102, !30, i64 103}
!40 = !{!39, !17, i64 16}
!41 = !{!19, !17, i64 16}
!42 = !{!"UiNode", !17, i64 0, !17, i64 8, !17, i64 16, !17, i64 24, !17, i64 32, !17, i64 40, !17, i64 48, !17, i64 56, !17, i64 64, !18, i64 72, !13, i64 80, !13, i64 84, !17, i64 88, !17, i64 96, !13, i64 104, !13, i64 108, !13, i64 112, !13, i64 116, !13, i64 120, !13, i64 124, !13, i64 128, !13, i64 132, !13, i64 136, !18, i64 144, !18, i64 152, !13, i64 160, !13, i64 164, !13, i64 168, !13, i64 172, !30, i64 176, !30, i64 177, !30, i64 178, !30, i64 179, !30, i64 180, !30, i64 181}
!43 = !{!42, !18, i64 72}
!44 = !{!"Input", !17, i64 0, !17, i64 8, !17, i64 16, !17, i64 24, !17, i64 32, !18, i64 40, !18, i64 48, !17, i64 56, !18, i64 64, !18, i64 72, !17, i64 80, !13, i64 88, !30, i64 92, !17, i64 96}
!45 = !{!44, !17, i64 16}
!46 = !{!"Rt", !17, i64 0, !17, i64 8, !17, i64 16, !17, i64 24, !17, i64 32, !17, i64 40, !17, i64 48, !17, i64 56, !17, i64 64, !17, i64 72, !17, i64 80, !17, i64 88, !17, i64 96, !17, i64 104, !17, i64 112, !17, i64 120, !17, i64 128, !17, i64 136, !17, i64 144, !17, i64 152, !17, i64 160, !17, i64 168, !17, i64 176, !17, i64 184, !17, i64 192, !17, i64 200, !17, i64 208, !17, i64 216, !17, i64 224, !13, i64 232, !13, i64 236, !13, i64 240, !13, i64 244, !13, i64 248, !13, i64 252, !13, i64 256, !13, i64 260, !13, i64 264, !13, i64 268, !13, i64 272, !13, i64 276, !30, i64 280, !30, i64 281}
!47 = !{!46, !17, i64 0}
!48 = !{!39, !18, i64 80}
!49 = !{!31, !17, i64 96}
!50 = !{!34, !17, i64 40}
!51 = !{!"Axis", !17, i64 0, !17, i64 8, !18, i64 16, !18, i64 24, !18, i64 32, !18, i64 40, !18, i64 48, !18, i64 56, !18, i64 64, !18, i64 72, !18, i64 80, !18, i64 88, !30, i64 96}
!52 = !{!51, !17, i64 0}
!53 = !{!"Routing", !30, i64 0, !17, i64 8, !17, i64 16, !17, i64 24, !17, i64 32, !17, i64 40, !17, i64 48, !17, i64 56, !18, i64 64, !17, i64 72, !17, i64 80, !17, i64 88, !17, i64 96, !18, i64 104, !18, i64 112}
!54 = !{!53, !17, i64 48}
!55 = !{i32 8, !"cf-protection-branch", i32 1}
!56 = !{i32 8, !"cf-protection-return", i32 1}
!57 = !{i32 8, !"branch-target-enforcement", i32 1}
!58 = !{i32 8, !"sign-return-address", i32 1}
!59 = !{i32 4, !"probe-stack", !"inline-asm"}
