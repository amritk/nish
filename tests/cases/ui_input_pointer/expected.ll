%struct.Seen = type { i8*, %struct.nish_array*, %struct.UiEvent*, %struct.Signal$i32* }
%struct.World = type { %struct.Rt*, %struct.Ui*, %struct.Store$$Seen*, %struct.Input*, %struct.nish_array* }
%struct.Pair = type { %struct.NodeStates*, %struct.NodeStates*, i32 }
%struct.Asker = type { %struct.UiNode*, %struct.Signal$i32*, double }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Scope = type { %struct.Rt*, i32, i32 }
%struct.TermEvent = type { i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i8*, i32, i32, i32, i32, %struct.nish_array*, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Input = type { %struct.Ui*, %struct.UiEvent*, %struct.Focus*, %struct.nish_array*, %struct.nish_array*, double, double, %struct.Sides*, double, double, %struct.UiNode*, i32, i1, %struct.UiNode* }
%struct.NodeStates = type { %struct.Signal$bool*, %struct.Signal$bool*, %struct.Signal$bool* }
%struct.UiEvent = type { double, double, double, double, double, double, i32, i32, i32, i32, i32, i1 }
%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Layout*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.nish_array*, i32, i32, double, i1, %struct.UiEvent*, %struct.Routing*, %struct.Face*, %struct.TextLines*, %struct.nish_array*, %struct.Scope*, %struct.Signal$i32*, %struct.Signal$$Theme*, %struct.Ui* }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, %struct.NodeInput*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, %struct.Face*, %struct.Picture*, i32, i32, i32, i32, i32, i32, i32, i32, i32, double, double, i32, i32, i32, i32, i1, i1, i1, i1, i1, i1 }
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Store$$Seen = type { %struct.Rt*, i32, %struct.Cells$$Seen$i32*, %struct.Cells$$Seen$f64*, %struct.Cells$$Seen$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Seen$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Seen$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Seen$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Store$$Pair = type { %struct.Rt*, i32, %struct.Cells$$Pair$i32*, %struct.Cells$$Pair$f64*, %struct.Cells$$Pair$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Pair$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Pair$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Pair$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Asker = type { %struct.Rt*, i32, %struct.Cells$$Asker$i32*, %struct.Cells$$Asker$f64*, %struct.Cells$$Asker$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Asker$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Asker$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Asker$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.NodeInput = type { %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.NodeStates*, i1, i1, i1, i32 }
%struct.Bound = type { i32, %struct.Effect* }
%struct.Face = type { %struct.Font*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.Picture = type { %struct.nish_array*, i32, i32, i32 }
%struct.Shape = type { double, double, double, double, double, double, double, double }
%struct.TextLines = type { double, double, double, double, double, %struct.Face*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, double, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1 }
%struct.Font = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
%struct.Outline = type { i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.Table = type { i32, i32 }
%struct.GlyphAtlas = type { %struct.Font*, %struct.nish_array*, %struct.Coverage*, %struct.Outline*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, i32, i32, i32, i32, i32, i32, i32 }
%struct.Coverage = type { %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, double }
%struct.Dirty = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Layout*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, double, i32, i1, i1, i1, i1 }
%struct.Layout = type { i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Measured*, %struct.Frame*, double, double, double, double, double, double, double, double, %struct.nish_array*, i32, i32, i32, i1, i1 }
%struct.Store$$Binding$i32 = type { %struct.Rt*, i32, %struct.Cells$$Binding$i32$i32*, %struct.Cells$$Binding$i32$f64*, %struct.Cells$$Binding$i32$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$f64 = type { %struct.Rt*, i32, %struct.Cells$$Binding$f64$i32*, %struct.Cells$$Binding$f64$f64*, %struct.Cells$$Binding$f64$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$bool = type { %struct.Rt*, i32, %struct.Cells$$Binding$bool$i32*, %struct.Cells$$Binding$bool$f64*, %struct.Cells$$Binding$bool$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$$TextBuf = type { %struct.Rt*, i32, %struct.Cells$$Binding$$TextBuf$i32*, %struct.Cells$$Binding$$TextBuf$f64*, %struct.Cells$$Binding$$TextBuf$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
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
%struct.Signal$bool = type { %struct.Ref$bool* }
%struct.Focus = type { %struct.Ui*, %struct.Signal$i32*, %struct.UiNode*, i32, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.Sides* }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_result.bool.str = type { i1, i1, i8* }
%struct.nish_result.$Theme.en$Stale = type { i1, %struct.Theme*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_storage_0_SUITE.data = global [1 x %struct.Suite*] zeroinitializer, align 16
@nish_storage_0_SUITE = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Suite*]* @nish_storage_0_SUITE.data to i8*) }, align 8
@nish_storage_0_STORE.data = global [1 x %struct.Store$$Seen*] zeroinitializer, align 16
@nish_storage_0_STORE = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Store$$Seen*]* @nish_storage_0_STORE.data to i8*) }, align 8
@nish_storage_0_PAIRS.data = global [1 x %struct.Store$$Pair*] zeroinitializer, align 16
@nish_storage_0_PAIRS = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Store$$Pair*]* @nish_storage_0_PAIRS.data to i8*) }, align 8
@nish_storage_0_ASKERS.data = global [1 x %struct.Store$$Asker*] zeroinitializer, align 16
@nish_storage_0_ASKERS = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Store$$Asker*]* @nish_storage_0_ASKERS.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c": got '\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"', want '\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"'\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c":click\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c":down\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"@\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c":up\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c":move\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c":wheel\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"a press and a release on a node click it\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a:down1@20,15 a:up1 a:click\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"a node keeps the pointer until the button is up\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a:down1@20,15 a:move1@105,15 a:up1\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"and then no more\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"b:move0@105,15\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"one that comes back clicks\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [57 x i8] } { i64 56, [57 x i8] c"a:down1@20,15 a:move1@105,15 a:move1@12,15 a:up1 a:click\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"a press beside a node is no click on it\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"nor is one that the window lost\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"a:down1@20,15\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"the right button does not click\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a:down3@20,15 a:up3\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [56 x i8] } { i64 55, [56 x i8] c"while a node holds the pointer it has the other buttons\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"a:down1@20,15 a:down3@105,15 a:up3 a:up1\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"a notch of the wheel is no button\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"low\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"high\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"out\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"what is drawn last is found\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"and what is under it beside it\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"a child is found outside its parent\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a box has its first pixel\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"and not the one after its last\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"nothing is found beside the tree\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"pointerEvents(false) lets the pointer through\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"to what is in the node too\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"and true takes it again\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"a node with an opacity of 0 is not found\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"hi\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a text in a button is found\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"and pressing it presses the button\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"low:down1@11,11 low:up1 low:click\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"the window clips\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"at a ratio of 2 a box is twice as far\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"and twice as wide\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"and a handler reads the pixels of the layout\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"for the wheel too\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a:move0@20,15 a:wheel3,-4\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"which goes to what is under the pointer\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"nothing starts hovered or pressed\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"false,false false,false\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"the pointer hovers a node and what it is in\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"true,false true,false\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a press shows on both\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"true,true true,true\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"hover follows the pointer while a node holds it\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"false,true true,true\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"states that are made late start as the node is\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"true,false\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a release ends the press\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"false,false true,false\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"a window that gains the focus changes nothing\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"true,true\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"one that loses it ends the press and the hover\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"states answers the same object\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"an effect sees what the pointer does\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [61 x i8] } { i64 60, [61 x i8] c"it never sees the hover on its way from one node to the next\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"nor the press\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"a label with states leaves the press to its button\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"b:down1@15,15 true,false\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"and the click\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"b:up1 b:click\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a scope\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"states outlive the scope that asked first\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"an effect that asked first ran again\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"2\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"and the states are the same ones\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"what is bound to them follows the pointer\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"1 true\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"both ways\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"a computed that asks first is an error\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"and asking outside it makes them\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"outer\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [58 x i8] } { i64 57, [58 x i8] c"the wheel reaches a node around the one under the pointer\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"outer:wheel0,3\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"but not one that is no longer drawn\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"nor one that gave up the pointer since\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"above\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"the wheel goes to what a frame put under a pointer that is still\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"above:wheel0,3\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"and back when it moves away\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"and nowhere once the pointer has left\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"states made during a press say so\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"false true\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"a press in it is a click on it\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"outer:click\00" }, align 8
@.str.103 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"inner\00" }, align 8
@.str.104 = private unnamed_addr constant { i64, [56 x i8] } { i64 55, [56 x i8] c"a node that only hears a button come up holds the press\00" }, align 8
@.str.105 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"inner:up1 outer:click\00" }, align 8
@.str.106 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"other\00" }, align 8
@.str.107 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"and so does one that only hears moves\00" }, align 8
@.str.108 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"other:move1@100,\00" }, align 8
@.str.109 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"c\00" }, align 8
@.str.110 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"the tree on top takes the press\00" }, align 8
@.str.111 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"c:down1@15,15 c:up1 c:click\00" }, align 8
@.str.112 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"the one below takes what is beside it\00" }, align 8
@.str.113 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"b:down1@155,15 b:up1 b:click\00" }, align 8
@.str.114 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a press says which keys are held\00" }, align 8
@.str.115 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a wheel has no button\00" }, align 8
@.str.116 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a key has no wheel\00" }, align 8
@.str.117 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"and a move no key\00" }, align 8
@.str.118 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"a pixel is in the box its middle is in\00" }, align 8
@.str.119 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"and not in one it only touches\00" }, align 8
@.str.120 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"the last pixel of the window is in it\00" }, align 8
@.str.121 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"nothing is found past its far edges\00" }, align 8
@.str.122 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"nor before its near ones\00" }, align 8
@llvm.global_ctors = appending global [1 x { i32, void ()*, i8* }] [{ i32, void ()*, i8* } { i32 101, void ()* @nish.round.init, i8* null }]
@.str.123 = private unnamed_addr constant { i64, [56 x i8] } { i64 55, [56 x i8] c"a box has the same pixels as its picture wherever it is\00" }, align 8
@.str.124 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"the wheel turns over the node\00" }, align 8
@.str.125 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"10,000 events allocate nothing\00" }, align 8
@.str.126 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"ui pointer input\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare double @floor(double)
declare double @ceil(double)
declare double @trunc(double)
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
declare void @nish.Scope.constructor(%struct.Scope* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288)) #1
declare noundef zeroext i1 @nish.Scope.enter(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.Scope.leave(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Scope.dispose(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.TermEvent.constructor(%struct.TermEvent* noundef nonnull noalias align 8 dereferenceable(80) nocapture, i32 noundef) #1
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
declare void @nish.NodeStates.constructor(%struct.NodeStates* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext) #1
declare void @nish.UiEvent.constructor(%struct.UiEvent* noundef nonnull noalias align 8 dereferenceable(72) nocapture) #1
declare void @nish.UiEvent.pass(%struct.UiEvent* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare void @nish.UiEvent.start(%struct.UiEvent* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef) #1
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
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$i32* @nish.signal$i32(%struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare void @nish.Signal$i32.constructor(%struct.Signal$i32* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef i32 @nish.Signal$i32.get(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef i32 @nish.Signal$i32.peek(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef zeroext i1 @nish.Signal$i32.set(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Signal$i32.dispose(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Ref$i32.constructor(%struct.Ref$i32* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Ref$i32.live(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef i32 @nish.Ref$i32.get(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef i32 @nish.Ref$i32.peek(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$i32.dispose(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Store$$Seen.constructor(%struct.Store$$Seen* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Seen.node(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Seen.computedI32(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Seen* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Seen.computedF64(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Seen* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Seen.computedBool(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Seen* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Seen.computedStr(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Seen* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Seen.spareText(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Seen.act(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Seen* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Seen.effect(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Seen* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Seen.handler(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Seen* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Seen.mine(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Seen.repoint(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Seen* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Seen.setCtxI32(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Seen* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Seen.setCtxF64(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Seen* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Seen.setCtxBool(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Seen* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Seen.setCtxStr(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Seen* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Seen.updateText(%struct.Store$$Seen* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Seen.update(%struct.Store$$Seen* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Seen$i32.make(%struct.Cells$$Seen$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Seen* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Seen$i32.update(%struct.Cells$$Seen$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Seen$f64.make(%struct.Cells$$Seen$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Seen* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Seen$f64.update(%struct.Cells$$Seen$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Seen$bool.make(%struct.Cells$$Seen$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Seen* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Seen$bool.update(%struct.Cells$$Seen$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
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
declare void @nish.Store$$Pair.constructor(%struct.Store$$Pair* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Pair.node(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Pair.computedI32(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Pair* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Pair.computedF64(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Pair* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Pair.computedBool(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Pair* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Pair.computedStr(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Pair* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Pair.spareText(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Pair.act(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Pair* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Pair.effect(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Pair* noundef nonnull align 8 dereferenceable(24), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Pair.handler(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Pair* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Pair.mine(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Pair.repoint(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Pair* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Pair.setCtxI32(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Pair* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Pair.setCtxF64(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Pair* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Pair.setCtxBool(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Pair* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Pair.setCtxStr(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Pair* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Pair.updateText(%struct.Store$$Pair* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Pair.update(%struct.Store$$Pair* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Pair$i32.make(%struct.Cells$$Pair$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Pair* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Pair$i32.update(%struct.Cells$$Pair$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Pair$f64.make(%struct.Cells$$Pair$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Pair* noundef nonnull align 8 dereferenceable(24), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Pair$f64.update(%struct.Cells$$Pair$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Pair$bool.make(%struct.Cells$$Pair$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Pair* noundef nonnull align 8 dereferenceable(24), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Pair$bool.update(%struct.Cells$$Pair$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Store$$Asker.constructor(%struct.Store$$Asker* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Asker.node(%struct.Store$$Asker* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Asker.computedI32(%struct.Store$$Asker* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Asker* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Asker.computedF64(%struct.Store$$Asker* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Asker* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Asker.computedBool(%struct.Store$$Asker* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Asker* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Asker.computedStr(%struct.Store$$Asker* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Asker* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Asker.spareText(%struct.Store$$Asker* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Asker.act(%struct.Store$$Asker* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Asker* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Asker.effect(%struct.Store$$Asker* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Asker* noundef nonnull align 8 dereferenceable(24), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Asker.handler(%struct.Store$$Asker* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Asker* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Asker.mine(%struct.Store$$Asker* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Asker.repoint(%struct.Store$$Asker* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Asker* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Asker.setCtxI32(%struct.Store$$Asker* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Asker* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Asker.setCtxF64(%struct.Store$$Asker* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Asker* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Asker.setCtxBool(%struct.Store$$Asker* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Asker* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Asker.setCtxStr(%struct.Store$$Asker* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Asker* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Asker.updateText(%struct.Store$$Asker* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Asker.update(%struct.Store$$Asker* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Asker$i32.make(%struct.Cells$$Asker$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Asker* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Asker$i32.update(%struct.Cells$$Asker$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Asker$f64.make(%struct.Cells$$Asker$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Asker* noundef nonnull align 8 dereferenceable(24), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Asker$f64.update(%struct.Cells$$Asker$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Asker$bool.make(%struct.Cells$$Asker$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Asker* noundef nonnull align 8 dereferenceable(24), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Asker$bool.update(%struct.Cells$$Asker$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Bound.constructor(%struct.Bound* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16)) #1
declare void @nish.Face.constructor(%struct.Face* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72)) #1
declare noundef align 8 %struct.GlyphAtlas* @nish.Face.atlas(%struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture, double noundef, i32 noundef) #0
declare void @nish.Picture.constructor(%struct.Picture* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.place(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.round(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.corners(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #1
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
declare void @nish.Routing.rest(%struct.Routing* noundef nonnull align 8 dereferenceable(120) nocapture) #1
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
declare void @nish.Signal$bool.constructor(%struct.Signal$bool* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef zeroext i1 @nish.Signal$bool.get(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef zeroext i1 @nish.Signal$bool.peek(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef zeroext i1 @nish.Signal$bool.set(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Signal$bool.dispose(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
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
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare noundef i64 @nish_arena_used() #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #6
declare double @nish_floor(double) #4
declare void @nish_round_init(double (double)*, double (double)*, double (double)*) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #1
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1
declare extern_weak void @nish_panic_overflow(i32 noundef) #7
declare double @llvm.copysign.f64(double, double) #4
declare i32 @llvm.fptosi.sat.i32.f64(double) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #4

define internal void @nish.round.init() nounwind {
entry:
  call void @nish_round_init(double (double)* @floor, double (double)* @ceil, double (double)* @trunc)
  ret void
}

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

define internal void @Seen.constructor(%struct.Seen* noundef nonnull noalias align 8 dereferenceable(32) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, i8* noundef nonnull noalias readonly align 8 %name, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %log, %struct.UiEvent* noundef nonnull align 8 dereferenceable(72) %event) #1 {
entry:
  %0 = getelementptr inbounds %struct.Seen, %struct.Seen* %this, i32 0, i32 0
  store i8* %name, i8** %0, align 8, !tbaa !15
  %1 = getelementptr inbounds %struct.Seen, %struct.Seen* %this, i32 0, i32 1
  store %struct.nish_array* %log, %struct.nish_array** %1, align 8, !tbaa !16
  %2 = getelementptr inbounds %struct.Seen, %struct.Seen* %this, i32 0, i32 2
  store %struct.UiEvent* %event, %struct.UiEvent** %2, align 8, !tbaa !17
  %3 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 0)
  %4 = getelementptr inbounds %struct.Seen, %struct.Seen* %this, i32 0, i32 3
  store %struct.Signal$i32* %3, %struct.Signal$i32** %4, align 8, !tbaa !18
  ret void
}

define hidden void @onClick(%struct.Seen* noundef nonnull readonly align 8 dereferenceable(32) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !16
  %2 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 0
  %3 = load i8*, i8** %2, align 8, !tbaa !15
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [7 x i8] }* @.str.3 to i8*))
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  %8 = load i64, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !20
  %9 = icmp eq i64 %6, %8
  br i1 %9, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %1, i64 8)
  br label %push.store

push.store:
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %11 = load i8*, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %12 = bitcast i8* %11 to i8**
  %13 = getelementptr inbounds i8*, i8** %12, i64 %6
  store i8* %4, i8** %13, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %14 = add i64 %6, 1
  store i64 %14, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %15 = trunc i64 %14 to i32
  ret void
}

define hidden void @onDown(%struct.Seen* noundef nonnull readonly align 8 dereferenceable(32) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !16
  %2 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 0
  %3 = load i8*, i8** %2, align 8, !tbaa !15
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*))
  %5 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 2
  %6 = load %struct.UiEvent*, %struct.UiEvent** %5, align 8, !tbaa !17
  %7 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %6, i32 0, i32 6
  %8 = load i32, i32* %7, align 4, !tbaa !25
  %9 = call i8* @nish_str_from_i32(i32 %8)
  %10 = call i8* @nish_str_concat(i8* %4, i8* %9)
  %11 = call i8* @nish_str_concat(i8* %10, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %12 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 2
  %13 = load %struct.UiEvent*, %struct.UiEvent** %12, align 8, !tbaa !17
  %14 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %13, i32 0, i32 0
  %15 = load double, double* %14, align 8, !tbaa !26
  %16 = call i8* @nish_str_from_f64(double %15)
  %17 = call i8* @nish_str_concat(i8* %11, i8* %16)
  %18 = call i8* @nish_str_concat(i8* %17, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  %19 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 2
  %20 = load %struct.UiEvent*, %struct.UiEvent** %19, align 8, !tbaa !17
  %21 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %20, i32 0, i32 1
  %22 = load double, double* %21, align 8, !tbaa !27
  %23 = call i8* @nish_str_from_f64(double %22)
  %24 = call i8* @nish_str_concat(i8* %18, i8* %23)
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %26 = load i64, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  %28 = load i64, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !20
  %29 = icmp eq i64 %26, %28
  br i1 %29, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %1, i64 8)
  br label %push.store

push.store:
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %32 = bitcast i8* %31 to i8**
  %33 = getelementptr inbounds i8*, i8** %32, i64 %26
  store i8* %24, i8** %33, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %34 = add i64 %26, 1
  store i64 %34, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %35 = trunc i64 %34 to i32
  ret void
}

define hidden void @onUp(%struct.Seen* noundef nonnull readonly align 8 dereferenceable(32) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !16
  %2 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 0
  %3 = load i8*, i8** %2, align 8, !tbaa !15
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [4 x i8] }* @.str.7 to i8*))
  %5 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 2
  %6 = load %struct.UiEvent*, %struct.UiEvent** %5, align 8, !tbaa !17
  %7 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %6, i32 0, i32 6
  %8 = load i32, i32* %7, align 4, !tbaa !25
  %9 = call i8* @nish_str_from_i32(i32 %8)
  %10 = call i8* @nish_str_concat(i8* %4, i8* %9)
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  %14 = load i64, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !20
  %15 = icmp eq i64 %12, %14
  br i1 %15, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %1, i64 8)
  br label %push.store

push.store:
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %17 = load i8*, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = bitcast i8* %17 to i8**
  %19 = getelementptr inbounds i8*, i8** %18, i64 %12
  store i8* %10, i8** %19, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %20 = add i64 %12, 1
  store i64 %20, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %21 = trunc i64 %20 to i32
  ret void
}

define hidden void @onMove(%struct.Seen* noundef nonnull readonly align 8 dereferenceable(32) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !16
  %2 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 0
  %3 = load i8*, i8** %2, align 8, !tbaa !15
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [6 x i8] }* @.str.8 to i8*))
  %5 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 2
  %6 = load %struct.UiEvent*, %struct.UiEvent** %5, align 8, !tbaa !17
  %7 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %6, i32 0, i32 6
  %8 = load i32, i32* %7, align 4, !tbaa !25
  %9 = call i8* @nish_str_from_i32(i32 %8)
  %10 = call i8* @nish_str_concat(i8* %4, i8* %9)
  %11 = call i8* @nish_str_concat(i8* %10, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %12 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 2
  %13 = load %struct.UiEvent*, %struct.UiEvent** %12, align 8, !tbaa !17
  %14 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %13, i32 0, i32 0
  %15 = load double, double* %14, align 8, !tbaa !26
  %16 = call i8* @nish_str_from_f64(double %15)
  %17 = call i8* @nish_str_concat(i8* %11, i8* %16)
  %18 = call i8* @nish_str_concat(i8* %17, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  %19 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 2
  %20 = load %struct.UiEvent*, %struct.UiEvent** %19, align 8, !tbaa !17
  %21 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %20, i32 0, i32 1
  %22 = load double, double* %21, align 8, !tbaa !27
  %23 = call i8* @nish_str_from_f64(double %22)
  %24 = call i8* @nish_str_concat(i8* %18, i8* %23)
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %26 = load i64, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  %28 = load i64, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !20
  %29 = icmp eq i64 %26, %28
  br i1 %29, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %1, i64 8)
  br label %push.store

push.store:
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %32 = bitcast i8* %31 to i8**
  %33 = getelementptr inbounds i8*, i8** %32, i64 %26
  store i8* %24, i8** %33, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %34 = add i64 %26, 1
  store i64 %34, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %35 = trunc i64 %34 to i32
  ret void
}

define hidden void @onWheel(%struct.Seen* noundef nonnull readonly align 8 dereferenceable(32) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !16
  %2 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 0
  %3 = load i8*, i8** %2, align 8, !tbaa !15
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [7 x i8] }* @.str.9 to i8*))
  %5 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 2
  %6 = load %struct.UiEvent*, %struct.UiEvent** %5, align 8, !tbaa !17
  %7 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %6, i32 0, i32 2
  %8 = load double, double* %7, align 8, !tbaa !28
  %9 = call i8* @nish_str_from_f64(double %8)
  %10 = call i8* @nish_str_concat(i8* %4, i8* %9)
  %11 = call i8* @nish_str_concat(i8* %10, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  %12 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 2
  %13 = load %struct.UiEvent*, %struct.UiEvent** %12, align 8, !tbaa !17
  %14 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %13, i32 0, i32 3
  %15 = load double, double* %14, align 8, !tbaa !29
  %16 = call i8* @nish_str_from_f64(double %15)
  %17 = call i8* @nish_str_concat(i8* %11, i8* %16)
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  %21 = load i64, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !20
  %22 = icmp eq i64 %19, %21
  br i1 %22, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %1, i64 8)
  br label %push.store

push.store:
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %25 = bitcast i8* %24 to i8**
  %26 = getelementptr inbounds i8*, i8** %25, i64 %19
  store i8* %17, i8** %26, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %27 = add i64 %19, 1
  store i64 %27, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %28 = trunc i64 %27 to i32
  ret void
}

define hidden void @onCount(%struct.Seen* noundef nonnull readonly align 8 dereferenceable(32) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 3
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !18
  %2 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 3
  %3 = load %struct.Signal$i32*, %struct.Signal$i32** %2, align 8, !tbaa !18
  %4 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %3)
  %5 = icmp eq i32 %4, 0
  br i1 %5, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %6 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  %7 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %1, i32 %6)
  ret void
}

define hidden noundef zeroext i1 @updateSeen(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #0 {
entry:
  %store.addr = alloca %struct.Store$$Seen*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORE, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Store$$Seen**
  %3 = getelementptr inbounds %struct.Store$$Seen*, %struct.Store$$Seen** %2, i64 0
  %4 = load %struct.Store$$Seen*, %struct.Store$$Seen** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Store$$Seen* %4, %struct.Store$$Seen** %store.addr, align 8
  %5 = load %struct.Store$$Seen*, %struct.Store$$Seen** %store.addr, align 8
  %6 = icmp ne %struct.Store$$Seen* %5, null
  br i1 %6, label %land.rhs, label %land.end

land.rhs:
  %7 = load %struct.Store$$Seen*, %struct.Store$$Seen** %store.addr, align 8
  %8 = call i1 @nish.Store$$Seen.update(%struct.Store$$Seen* %7, i32 %n)
  br label %land.end

land.end:
  %9 = phi i1 [ false, %entry ], [ %8, %land.rhs ]
  ret i1 %9
}

define internal noundef nonnull align 8 i8* @flush(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %log) #0 {
entry:
  %all.addr = alloca i8*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %log, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %2 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*) to i64*
  %3 = load i64, i64* %2, align 8
  %4 = sub i64 %1, 1
  %5 = mul i64 %3, %4
  %6 = icmp eq i64 %1, 0
  %7 = select i1 %6, i64 0, i64 %5
  store i64 %7, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %8 = load i64, i64* %join.at, align 8
  %9 = icmp ult i64 %8, %1
  br i1 %9, label %join.sum.body, label %join.copy

join.sum.body:
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %log, i64 0, i32 2
  %11 = load i8*, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %12 = bitcast i8* %11 to i8**
  %13 = getelementptr inbounds i8*, i8** %12, i64 %8
  %14 = load i8*, i8** %13, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %15 = load i64, i64* %join.total, align 8
  %16 = bitcast i8* %14 to i64*
  %17 = load i64, i64* %16, align 8
  %18 = add i64 %15, %17
  store i64 %18, i64* %join.total, align 8
  %19 = add i64 %8, 1
  store i64 %19, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %20 = load i64, i64* %join.total, align 8
  %21 = icmp ugt i64 %20, 2147483647
  %22 = add i64 %20, 9
  %23 = select i1 %21, i64 4611686018427387904, i64 %22
  %24 = call i8* @nish_alloc_struct(i64 %23)
  %25 = bitcast i8* %24 to i64*
  store i64 %20, i64* %25, align 8
  %26 = getelementptr inbounds i8, i8* %24, i64 8
  store i8* %26, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %27 = load i64, i64* %join.at, align 8
  %28 = icmp ult i64 %27, %1
  br i1 %28, label %join.part, label %join.end

join.part:
  %29 = load i8*, i8** %join.p, align 8
  %30 = icmp eq i64 %27, 0
  %31 = select i1 %30, i64 0, i64 %3
  %32 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %29, i8* %32, i64 %31, i1 false)
  %33 = getelementptr inbounds i8, i8* %29, i64 %31
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %log, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %36 = bitcast i8* %35 to i8**
  %37 = getelementptr inbounds i8*, i8** %36, i64 %27
  %38 = load i8*, i8** %37, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %39 = bitcast i8* %38 to i64*
  %40 = load i64, i64* %39, align 8
  %41 = getelementptr inbounds i8, i8* %38, i64 8
  %42 = icmp eq i64 %40, 1
  br i1 %42, label %join.byte, label %join.bulk

join.byte:
  %43 = load i8, i8* %41, align 1
  store i8 %43, i8* %33, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %33, i8* %41, i64 %40, i1 false)
  br label %join.next

join.next:
  %44 = getelementptr inbounds i8, i8* %33, i64 %40
  store i8* %44, i8** %join.p, align 8
  %45 = add i64 %27, 1
  store i64 %45, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %46 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %46, align 1
  store i8* %24, i8** %all.addr, align 8
  br label %while.cond

while.cond:
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %log, i64 0, i32 0
  %48 = load i64, i64* %47, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %49 = trunc i64 %48 to i32
  %50 = icmp sgt i32 %49, 0
  br i1 %50, label %while.body, label %while.end

while.body:
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %log, i64 0, i32 0
  %52 = load i64, i64* %51, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %53 = sub i64 %52, 1
  store i64 %53, i64* %51, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %log, i64 0, i32 2
  %55 = load i8*, i8** %54, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %56 = bitcast i8* %55 to i8**
  %57 = getelementptr inbounds i8*, i8** %56, i64 %53
  %58 = load i8*, i8** %57, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  br label %while.cond

while.end:
  %59 = load i8*, i8** %all.addr, align 8
  ret i8* %59
}

define internal void @mouse(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture %input, %struct.TermEvent* noundef nonnull align 8 dereferenceable(80) nocapture %e, i32 noundef %action, i32 noundef %button, i32 noundef %x, i32 noundef %y) #0 {
entry:
  %0 = getelementptr inbounds %struct.TermEvent, %struct.TermEvent* %e, i32 0, i32 4
  store i32 %action, i32* %0, align 4, !tbaa !31
  %1 = getelementptr inbounds %struct.TermEvent, %struct.TermEvent* %e, i32 0, i32 5
  store i32 %button, i32* %1, align 4, !tbaa !32
  %2 = getelementptr inbounds %struct.TermEvent, %struct.TermEvent* %e, i32 0, i32 8
  store i32 %x, i32* %2, align 4, !tbaa !33
  %3 = getelementptr inbounds %struct.TermEvent, %struct.TermEvent* %e, i32 0, i32 9
  store i32 %y, i32* %3, align 4, !tbaa !34
  call void @nish.Input.take(%struct.Input* %input, %struct.TermEvent* %e)
  ret void
}

define internal noundef zeroext i1 @finds(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture %input, i32 noundef %x, i32 noundef %y, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture %n) #0 {
entry:
  %found.addr = alloca %struct.UiNode*, align 8
  %0 = sitofp i32 %x to double
  %1 = sitofp i32 %y to double
  %2 = call %struct.UiNode* @nish.Input.hit(%struct.Input* %input, double %0, double %1)
  store %struct.UiNode* %2, %struct.UiNode** %found.addr, align 8
  %3 = load %struct.UiNode*, %struct.UiNode** %found.addr, align 8
  %4 = icmp ne %struct.UiNode* %3, null
  br i1 %4, label %land.rhs, label %land.end

land.rhs:
  %5 = load %struct.UiNode*, %struct.UiNode** %found.addr, align 8
  %6 = icmp eq %struct.UiNode* %5, %n
  br label %land.end

land.end:
  %7 = phi i1 [ false, %entry ], [ %6, %land.rhs ]
  ret i1 %7
}

define internal void @World.constructor(%struct.World* noundef nonnull noalias align 8 dereferenceable(40) nocapture %this) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 0
  store %struct.Rt* %1, %struct.Rt** %2, align 8, !tbaa !36
  %3 = call i8* @nish_alloc_struct(i64 24)
  %4 = bitcast i8* %3 to %struct.nish_array*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 1
  store i64 0, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !20
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 2
  store i8* null, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 4
  store %struct.nish_array* %4, %struct.nish_array** %8, align 8, !tbaa !37
  %9 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 0
  %10 = load %struct.Rt*, %struct.Rt** %9, align 8, !tbaa !36
  %11 = call %struct.Ui* @nish.makeUi(%struct.Rt* %10)
  %12 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 1
  store %struct.Ui* %11, %struct.Ui** %12, align 8, !tbaa !38
  %13 = call i8* @nish_alloc_struct(i64 96)
  %14 = bitcast i8* %13 to %struct.Store$$Seen*
  %15 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 0
  %16 = load %struct.Rt*, %struct.Rt** %15, align 8, !tbaa !36
  %17 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 0
  %18 = load %struct.Rt*, %struct.Rt** %17, align 8, !tbaa !36
  %19 = call i32 @nish.Rt.addStore(%struct.Rt* %18, i32 1)
  call void @nish.Store$$Seen.constructor(%struct.Store$$Seen* %14, %struct.Rt* %16, i32 %19)
  %20 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 2
  store %struct.Store$$Seen* %14, %struct.Store$$Seen** %20, align 8, !tbaa !39
  %21 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 2
  %22 = load %struct.Store$$Seen*, %struct.Store$$Seen** %21, align 8, !tbaa !39
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORE, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %25 = bitcast i8* %24 to %struct.Store$$Seen**
  %26 = getelementptr inbounds %struct.Store$$Seen*, %struct.Store$$Seen** %25, i64 0
  store %struct.Store$$Seen* %22, %struct.Store$$Seen** %26, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %27 = call i8* @nish_alloc_struct(i64 104)
  %28 = bitcast i8* %27 to %struct.Input*
  %29 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 1
  %30 = load %struct.Ui*, %struct.Ui** %29, align 8, !tbaa !38
  call void @nish.Input.constructor(%struct.Input* %28, %struct.Ui* %30)
  %31 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 3
  store %struct.Input* %28, %struct.Input** %31, align 8, !tbaa !40
  ret void
}

define internal noundef nonnull align 8 dereferenceable(32) %struct.Seen* @World.seen(%struct.World* noundef nonnull readonly align 8 dereferenceable(40) nocapture %this, i8* noundef nonnull noalias readonly align 8 %name) #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 32)
  %1 = bitcast i8* %0 to %struct.Seen*
  %2 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 0
  %3 = load %struct.Rt*, %struct.Rt** %2, align 8, !tbaa !36
  %4 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 4
  %5 = load %struct.nish_array*, %struct.nish_array** %4, align 8, !tbaa !37
  %6 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 1
  %7 = load %struct.Ui*, %struct.Ui** %6, align 8, !tbaa !38
  %8 = getelementptr inbounds %struct.Ui, %struct.Ui* %7, i32 0, i32 12
  %9 = load %struct.UiEvent*, %struct.UiEvent** %8, align 8, !tbaa !42
  call void @Seen.constructor(%struct.Seen* %1, %struct.Rt* %3, i8* %name, %struct.nish_array* %5, %struct.UiEvent* %9)
  ret %struct.Seen* %1
}

define internal noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @World.box(%struct.World* noundef nonnull readonly align 8 dereferenceable(40) nocapture %this, i8* noundef nonnull noalias readonly align 8 %name, i32 noundef %x, i32 noundef %y) #0 {
entry:
  %c.addr = alloca %struct.Seen*, align 8
  %0 = call %struct.Seen* @World.seen(%struct.World* %this, i8* %name)
  store %struct.Seen* %0, %struct.Seen** %c.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 1
  %2 = load %struct.Ui*, %struct.Ui** %1, align 8, !tbaa !38
  %3 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %2)
  %4 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %3)
  %5 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %4, i32 %x)
  %6 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %5, i32 %y)
  %7 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %6, i32 40)
  %8 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %7, i32 20)
  %9 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 2
  %10 = load %struct.Store$$Seen*, %struct.Store$$Seen** %9, align 8, !tbaa !39
  %11 = load %struct.Seen*, %struct.Seen** %c.addr, align 8
  %12 = call %struct.Handler* @nish.Store$$Seen.handler(%struct.Store$$Seen* %10, %struct.Seen* %11, i32 1)
  %13 = call %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* %8, %struct.Handler* %12)
  %14 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 2
  %15 = load %struct.Store$$Seen*, %struct.Store$$Seen** %14, align 8, !tbaa !39
  %16 = load %struct.Seen*, %struct.Seen** %c.addr, align 8
  %17 = call %struct.Handler* @nish.Store$$Seen.handler(%struct.Store$$Seen* %15, %struct.Seen* %16, i32 2)
  %18 = call %struct.UiNode* @nish.UiNode.onPointerDown(%struct.UiNode* %13, %struct.Handler* %17)
  %19 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 2
  %20 = load %struct.Store$$Seen*, %struct.Store$$Seen** %19, align 8, !tbaa !39
  %21 = load %struct.Seen*, %struct.Seen** %c.addr, align 8
  %22 = call %struct.Handler* @nish.Store$$Seen.handler(%struct.Store$$Seen* %20, %struct.Seen* %21, i32 3)
  %23 = call %struct.UiNode* @nish.UiNode.onPointerUp(%struct.UiNode* %18, %struct.Handler* %22)
  %24 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 2
  %25 = load %struct.Store$$Seen*, %struct.Store$$Seen** %24, align 8, !tbaa !39
  %26 = load %struct.Seen*, %struct.Seen** %c.addr, align 8
  %27 = call %struct.Handler* @nish.Store$$Seen.handler(%struct.Store$$Seen* %25, %struct.Seen* %26, i32 4)
  %28 = call %struct.UiNode* @nish.UiNode.onPointerMove(%struct.UiNode* %23, %struct.Handler* %27)
  ret %struct.UiNode* %28
}

define internal void @checkClick() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %input.addr = alloca %struct.Input*, align 8
  %log.addr = alloca %struct.nish_array*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %a.addr = alloca %struct.UiNode*, align 8
  %b.addr = alloca %struct.UiNode*, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 3
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !40
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = getelementptr inbounds %struct.World, %struct.World* %3, i32 0, i32 4
  %5 = load %struct.nish_array*, %struct.nish_array** %4, align 8, !tbaa !37
  store %struct.nish_array* %5, %struct.nish_array** %log.addr, align 8
  %6 = load %struct.World*, %struct.World** %w.addr, align 8
  %7 = getelementptr inbounds %struct.World, %struct.World* %6, i32 0, i32 1
  %8 = load %struct.Ui*, %struct.Ui** %7, align 8, !tbaa !38
  store %struct.Ui* %8, %struct.Ui** %ui.addr, align 8
  %9 = load %struct.World*, %struct.World** %w.addr, align 8
  %10 = call %struct.UiNode* @World.box(%struct.World* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*), i32 10, i32 10)
  store %struct.UiNode* %10, %struct.UiNode** %a.addr, align 8
  %11 = load %struct.World*, %struct.World** %w.addr, align 8
  %12 = call %struct.UiNode* @World.box(%struct.World* %11, i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*), i32 100, i32 10)
  store %struct.UiNode* %12, %struct.UiNode** %b.addr, align 8
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %13)
  %15 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %14, i32 200)
  %16 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %15, i32 100)
  %17 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %18 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %16, %struct.UiNode* %17)
  %19 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %20 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %18, %struct.UiNode* %19)
  %21 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %22 = getelementptr inbounds %struct.Ui, %struct.Ui* %21, i32 0, i32 1
  %23 = load %struct.Dirty*, %struct.Dirty** %22, align 8, !tbaa !43
  call void @nish.Dirty.frame(%struct.Dirty* %23)
  %24 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %24, double 0x4034000000000000, double 0x402E000000000000)
  %25 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.release(%struct.Input* %25, double 0x4034000000000000, double 0x402E000000000000)
  %26 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %27 = call i64 @nish_arena_mark()
  %28 = call i8* @flush(%struct.nish_array* %26)
  %29 = call i8* @nish_arena_keep(i64 %27, i8* %28)
  call void @same(i8* bitcast ({ i64, [41 x i8] }* @.str.13 to i8*), i8* %29, i8* bitcast ({ i64, [28 x i8] }* @.str.14 to i8*))
  %30 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %30, double 0x4034000000000000, double 0x402E000000000000)
  %31 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.move(%struct.Input* %31, double 0x405A400000000000, double 0x402E000000000000)
  %32 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.release(%struct.Input* %32, double 0x405A400000000000, double 0x402E000000000000)
  %33 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %34 = call i64 @nish_arena_mark()
  %35 = call i8* @flush(%struct.nish_array* %33)
  %36 = call i8* @nish_arena_keep(i64 %34, i8* %35)
  call void @same(i8* bitcast ({ i64, [48 x i8] }* @.str.15 to i8*), i8* %36, i8* bitcast ({ i64, [35 x i8] }* @.str.16 to i8*))
  %37 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.move(%struct.Input* %37, double 0x405A400000000000, double 0x402E000000000000)
  %38 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %39 = call i64 @nish_arena_mark()
  %40 = call i8* @flush(%struct.nish_array* %38)
  %41 = call i8* @nish_arena_keep(i64 %39, i8* %40)
  call void @same(i8* bitcast ({ i64, [17 x i8] }* @.str.17 to i8*), i8* %41, i8* bitcast ({ i64, [15 x i8] }* @.str.18 to i8*))
  %42 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %42, double 0x4034000000000000, double 0x402E000000000000)
  %43 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.move(%struct.Input* %43, double 0x405A400000000000, double 0x402E000000000000)
  %44 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.move(%struct.Input* %44, double 0x4028000000000000, double 0x402E000000000000)
  %45 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.release(%struct.Input* %45, double 0x4028000000000000, double 0x402E000000000000)
  %46 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %47 = call i64 @nish_arena_mark()
  %48 = call i8* @flush(%struct.nish_array* %46)
  %49 = call i8* @nish_arena_keep(i64 %47, i8* %48)
  call void @same(i8* bitcast ({ i64, [27 x i8] }* @.str.19 to i8*), i8* %49, i8* bitcast ({ i64, [57 x i8] }* @.str.20 to i8*))
  %50 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %50, double 0x4014000000000000, double 0x4014000000000000)
  %51 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.release(%struct.Input* %51, double 0x4034000000000000, double 0x402E000000000000)
  %52 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %53 = call i64 @nish_arena_mark()
  %54 = call i8* @flush(%struct.nish_array* %52)
  %55 = call i8* @nish_arena_keep(i64 %53, i8* %54)
  call void @same(i8* bitcast ({ i64, [40 x i8] }* @.str.21 to i8*), i8* %55, i8* bitcast ({ i64, [1 x i8] }* @.str.22 to i8*))
  %56 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %56, double 0x4034000000000000, double 0x402E000000000000)
  %57 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.leave(%struct.Input* %57)
  %58 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.release(%struct.Input* %58, double 0x4034000000000000, double 0x402E000000000000)
  %59 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %60 = call i64 @nish_arena_mark()
  %61 = call i8* @flush(%struct.nish_array* %59)
  %62 = call i8* @nish_arena_keep(i64 %60, i8* %61)
  call void @same(i8* bitcast ({ i64, [32 x i8] }* @.str.23 to i8*), i8* %62, i8* bitcast ({ i64, [14 x i8] }* @.str.24 to i8*))
  %63 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.pointer(%struct.Input* %63, double 0x4034000000000000, double 0x402E000000000000, i32 3, i32 0, i32 1)
  %64 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.pointer(%struct.Input* %64, double 0x4034000000000000, double 0x402E000000000000, i32 3, i32 0, i32 3)
  %65 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %66 = call i64 @nish_arena_mark()
  %67 = call i8* @flush(%struct.nish_array* %65)
  %68 = call i8* @nish_arena_keep(i64 %66, i8* %67)
  call void @same(i8* bitcast ({ i64, [32 x i8] }* @.str.25 to i8*), i8* %68, i8* bitcast ({ i64, [20 x i8] }* @.str.26 to i8*))
  %69 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %69, double 0x4034000000000000, double 0x402E000000000000)
  %70 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.pointer(%struct.Input* %70, double 0x405A400000000000, double 0x402E000000000000, i32 3, i32 0, i32 1)
  %71 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.pointer(%struct.Input* %71, double 0x405A400000000000, double 0x402E000000000000, i32 3, i32 0, i32 3)
  %72 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.release(%struct.Input* %72, double 0x405A400000000000, double 0x402E000000000000)
  %73 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %74 = call i64 @nish_arena_mark()
  %75 = call i8* @flush(%struct.nish_array* %73)
  %76 = call i8* @nish_arena_keep(i64 %74, i8* %75)
  call void @same(i8* bitcast ({ i64, [56 x i8] }* @.str.27 to i8*), i8* %76, i8* bitcast ({ i64, [41 x i8] }* @.str.28 to i8*))
  %77 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.pointer(%struct.Input* %77, double 0x4034000000000000, double 0x402E000000000000, i32 4, i32 0, i32 1)
  %78 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.pointer(%struct.Input* %78, double 0x4034000000000000, double 0x402E000000000000, i32 7, i32 0, i32 1)
  %79 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %80 = call i64 @nish_arena_mark()
  %81 = call i8* @flush(%struct.nish_array* %79)
  %82 = call i8* @nish_arena_keep(i64 %80, i8* %81)
  call void @same(i8* bitcast ({ i64, [34 x i8] }* @.str.29 to i8*), i8* %82, i8* bitcast ({ i64, [1 x i8] }* @.str.22 to i8*))
  ret void
}

define internal void @checkHit() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %input.addr = alloca %struct.Input*, align 8
  %log.addr = alloca %struct.nish_array*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %low.addr = alloca %struct.UiNode*, align 8
  %high.addr = alloca %struct.UiNode*, align 8
  %root.addr = alloca %struct.UiNode*, align 8
  %out.addr = alloca %struct.UiNode*, align 8
  %label.addr = alloca %struct.UiNode*, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 3
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !40
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = getelementptr inbounds %struct.World, %struct.World* %3, i32 0, i32 4
  %5 = load %struct.nish_array*, %struct.nish_array** %4, align 8, !tbaa !37
  store %struct.nish_array* %5, %struct.nish_array** %log.addr, align 8
  %6 = load %struct.World*, %struct.World** %w.addr, align 8
  %7 = getelementptr inbounds %struct.World, %struct.World* %6, i32 0, i32 1
  %8 = load %struct.Ui*, %struct.Ui** %7, align 8, !tbaa !38
  store %struct.Ui* %8, %struct.Ui** %ui.addr, align 8
  %9 = load %struct.World*, %struct.World** %w.addr, align 8
  %10 = call %struct.UiNode* @World.box(%struct.World* %9, i8* bitcast ({ i64, [4 x i8] }* @.str.30 to i8*), i32 10, i32 10)
  store %struct.UiNode* %10, %struct.UiNode** %low.addr, align 8
  %11 = load %struct.World*, %struct.World** %w.addr, align 8
  %12 = call %struct.UiNode* @World.box(%struct.World* %11, i8* bitcast ({ i64, [5 x i8] }* @.str.31 to i8*), i32 20, i32 10)
  store %struct.UiNode* %12, %struct.UiNode** %high.addr, align 8
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %13)
  %15 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %14, i32 200)
  %16 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %15, i32 100)
  %17 = load %struct.UiNode*, %struct.UiNode** %low.addr, align 8
  %18 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %16, %struct.UiNode* %17)
  %19 = load %struct.UiNode*, %struct.UiNode** %high.addr, align 8
  %20 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %18, %struct.UiNode* %19)
  store %struct.UiNode* %20, %struct.UiNode** %root.addr, align 8
  %21 = load %struct.World*, %struct.World** %w.addr, align 8
  %22 = call %struct.UiNode* @World.box(%struct.World* %21, i8* bitcast ({ i64, [4 x i8] }* @.str.32 to i8*), i32 60, i32 5)
  store %struct.UiNode* %22, %struct.UiNode** %out.addr, align 8
  %23 = load %struct.UiNode*, %struct.UiNode** %high.addr, align 8
  %24 = load %struct.UiNode*, %struct.UiNode** %out.addr, align 8
  %25 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %23, %struct.UiNode* %24)
  %26 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %27 = getelementptr inbounds %struct.Ui, %struct.Ui* %26, i32 0, i32 1
  %28 = load %struct.Dirty*, %struct.Dirty** %27, align 8, !tbaa !43
  call void @nish.Dirty.frame(%struct.Dirty* %28)
  %29 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %30 = load %struct.UiNode*, %struct.UiNode** %high.addr, align 8
  %31 = call i1 @finds(%struct.Input* %29, i32 25, i32 15, %struct.UiNode* %30)
  call void @expect(i8* bitcast ({ i64, [28 x i8] }* @.str.33 to i8*), i1 %31)
  %32 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %33 = load %struct.UiNode*, %struct.UiNode** %low.addr, align 8
  %34 = call i1 @finds(%struct.Input* %32, i32 12, i32 15, %struct.UiNode* %33)
  call void @expect(i8* bitcast ({ i64, [31 x i8] }* @.str.34 to i8*), i1 %34)
  %35 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %36 = load %struct.UiNode*, %struct.UiNode** %out.addr, align 8
  %37 = call i1 @finds(%struct.Input* %35, i32 85, i32 20, %struct.UiNode* %36)
  call void @expect(i8* bitcast ({ i64, [36 x i8] }* @.str.35 to i8*), i1 %37)
  %38 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %39 = load %struct.UiNode*, %struct.UiNode** %low.addr, align 8
  %40 = call i1 @finds(%struct.Input* %38, i32 10, i32 10, %struct.UiNode* %39)
  call void @expect(i8* bitcast ({ i64, [26 x i8] }* @.str.36 to i8*), i1 %40)
  %41 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %42 = load %struct.UiNode*, %struct.UiNode** %root.addr, align 8
  %43 = call i1 @finds(%struct.Input* %41, i32 60, i32 15, %struct.UiNode* %42)
  br i1 %43, label %land.rhs, label %land.end

land.rhs:
  %44 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %45 = load %struct.UiNode*, %struct.UiNode** %high.addr, align 8
  %46 = call i1 @finds(%struct.Input* %44, i32 59, i32 15, %struct.UiNode* %45)
  br label %land.end

land.end:
  %47 = phi i1 [ false, %entry ], [ %46, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [31 x i8] }* @.str.37 to i8*), i1 %47)
  %48 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %49 = call %struct.UiNode* @nish.Input.hit(%struct.Input* %48, double 0x406F400000000000, double 0x4049000000000000)
  %50 = icmp eq %struct.UiNode* %49, null
  br i1 %50, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %51 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %52 = fneg double 0x3FF0000000000000
  %53 = call %struct.UiNode* @nish.Input.hit(%struct.Input* %51, double %52, double 0x4014000000000000)
  %54 = icmp eq %struct.UiNode* %53, null
  br label %land.end.1

land.end.1:
  %55 = phi i1 [ false, %land.end ], [ %54, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.38 to i8*), i1 %55)
  %56 = load %struct.UiNode*, %struct.UiNode** %high.addr, align 8
  %57 = call %struct.UiNode* @nish.UiNode.pointerEvents(%struct.UiNode* %56, i1 false)
  %58 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %59 = load %struct.UiNode*, %struct.UiNode** %low.addr, align 8
  %60 = call i1 @finds(%struct.Input* %58, i32 25, i32 15, %struct.UiNode* %59)
  call void @expect(i8* bitcast ({ i64, [46 x i8] }* @.str.39 to i8*), i1 %60)
  %61 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %62 = load %struct.UiNode*, %struct.UiNode** %root.addr, align 8
  %63 = call i1 @finds(%struct.Input* %61, i32 85, i32 20, %struct.UiNode* %62)
  call void @expect(i8* bitcast ({ i64, [27 x i8] }* @.str.40 to i8*), i1 %63)
  %64 = load %struct.UiNode*, %struct.UiNode** %high.addr, align 8
  %65 = call %struct.UiNode* @nish.UiNode.pointerEvents(%struct.UiNode* %64, i1 true)
  %66 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %67 = load %struct.UiNode*, %struct.UiNode** %high.addr, align 8
  %68 = call i1 @finds(%struct.Input* %66, i32 25, i32 15, %struct.UiNode* %67)
  call void @expect(i8* bitcast ({ i64, [24 x i8] }* @.str.41 to i8*), i1 %68)
  %69 = load %struct.UiNode*, %struct.UiNode** %high.addr, align 8
  %70 = call %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* %69, double 0x0000000000000000)
  %71 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %72 = load %struct.UiNode*, %struct.UiNode** %low.addr, align 8
  %73 = call i1 @finds(%struct.Input* %71, i32 25, i32 15, %struct.UiNode* %72)
  br i1 %73, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %74 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %75 = load %struct.UiNode*, %struct.UiNode** %root.addr, align 8
  %76 = call i1 @finds(%struct.Input* %74, i32 85, i32 20, %struct.UiNode* %75)
  br label %land.end.2

land.end.2:
  %77 = phi i1 [ false, %land.end.1 ], [ %76, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [41 x i8] }* @.str.42 to i8*), i1 %77)
  %78 = load %struct.UiNode*, %struct.UiNode** %high.addr, align 8
  %79 = call %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* %78, double 0x3FF0000000000000)
  %80 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %81 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %80, i8* bitcast ({ i64, [3 x i8] }* @.str.43 to i8*))
  store %struct.UiNode* %81, %struct.UiNode** %label.addr, align 8
  %82 = load %struct.UiNode*, %struct.UiNode** %low.addr, align 8
  %83 = load %struct.UiNode*, %struct.UiNode** %label.addr, align 8
  %84 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %82, %struct.UiNode* %83)
  %85 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %85, i32 200, i32 100, double 0x3FF0000000000000)
  %86 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %87 = getelementptr inbounds %struct.Ui, %struct.Ui* %86, i32 0, i32 1
  %88 = load %struct.Dirty*, %struct.Dirty** %87, align 8, !tbaa !43
  call void @nish.Dirty.frame(%struct.Dirty* %88)
  %89 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %90 = load %struct.UiNode*, %struct.UiNode** %label.addr, align 8
  %91 = call i1 @finds(%struct.Input* %89, i32 11, i32 11, %struct.UiNode* %90)
  call void @expect(i8* bitcast ({ i64, [28 x i8] }* @.str.44 to i8*), i1 %91)
  %92 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %92, double 0x4026000000000000, double 0x4026000000000000)
  %93 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.release(%struct.Input* %93, double 0x4032000000000000, double 0x4039000000000000)
  %94 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %95 = call i64 @nish_arena_mark()
  %96 = call i8* @flush(%struct.nish_array* %94)
  %97 = call i8* @nish_arena_keep(i64 %95, i8* %96)
  call void @same(i8* bitcast ({ i64, [35 x i8] }* @.str.45 to i8*), i8* %97, i8* bitcast ({ i64, [34 x i8] }* @.str.46 to i8*))
  %98 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %98, i32 70, i32 100, double 0x3FF0000000000000)
  %99 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %100 = getelementptr inbounds %struct.Ui, %struct.Ui* %99, i32 0, i32 1
  %101 = load %struct.Dirty*, %struct.Dirty** %100, align 8, !tbaa !43
  call void @nish.Dirty.frame(%struct.Dirty* %101)
  %102 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %103 = load %struct.UiNode*, %struct.UiNode** %root.addr, align 8
  %104 = call i1 @finds(%struct.Input* %102, i32 69, i32 50, %struct.UiNode* %103)
  br i1 %104, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %105 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %106 = call %struct.UiNode* @nish.Input.hit(%struct.Input* %105, double 0x4055400000000000, double 0x4034000000000000)
  %107 = icmp eq %struct.UiNode* %106, null
  br label %land.end.4

land.end.4:
  %108 = phi i1 [ false, %land.end.2 ], [ %107, %land.rhs.4 ]
  br i1 %108, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %109 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %110 = call %struct.UiNode* @nish.Input.hit(%struct.Input* %109, double 0x4014000000000000, double 0x4059000000000000)
  %111 = icmp eq %struct.UiNode* %110, null
  br label %land.end.3

land.end.3:
  %112 = phi i1 [ false, %land.end.4 ], [ %111, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [17 x i8] }* @.str.47 to i8*), i1 %112)
  ret void
}

define internal void @checkScale() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %input.addr = alloca %struct.Input*, align 8
  %log.addr = alloca %struct.nish_array*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %a.addr = alloca %struct.UiNode*, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 3
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !40
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = getelementptr inbounds %struct.World, %struct.World* %3, i32 0, i32 4
  %5 = load %struct.nish_array*, %struct.nish_array** %4, align 8, !tbaa !37
  store %struct.nish_array* %5, %struct.nish_array** %log.addr, align 8
  %6 = load %struct.World*, %struct.World** %w.addr, align 8
  %7 = getelementptr inbounds %struct.World, %struct.World* %6, i32 0, i32 1
  %8 = load %struct.Ui*, %struct.Ui** %7, align 8, !tbaa !38
  store %struct.Ui* %8, %struct.Ui** %ui.addr, align 8
  %9 = load %struct.World*, %struct.World** %w.addr, align 8
  %10 = call %struct.UiNode* @World.box(%struct.World* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*), i32 10, i32 10)
  store %struct.UiNode* %10, %struct.UiNode** %a.addr, align 8
  %11 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %12 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %11)
  %13 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %12, i32 200)
  %14 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %13, i32 100)
  %15 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %16 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %14, %struct.UiNode* %15)
  %17 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %17, i32 200, i32 100, double 0x4000000000000000)
  %18 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %19 = getelementptr inbounds %struct.Ui, %struct.Ui* %18, i32 0, i32 1
  %20 = load %struct.Dirty*, %struct.Dirty** %19, align 8, !tbaa !43
  call void @nish.Dirty.frame(%struct.Dirty* %20)
  %21 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %22 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %23 = call i1 @finds(%struct.Input* %21, i32 19, i32 25, %struct.UiNode* %22)
  %24 = xor i1 %23, true
  br i1 %24, label %land.rhs, label %land.end

land.rhs:
  %25 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %26 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %27 = call i1 @finds(%struct.Input* %25, i32 20, i32 20, %struct.UiNode* %26)
  br label %land.end

land.end:
  %28 = phi i1 [ false, %entry ], [ %27, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [38 x i8] }* @.str.48 to i8*), i1 %28)
  %29 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %30 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %31 = call i1 @finds(%struct.Input* %29, i32 99, i32 59, %struct.UiNode* %30)
  br i1 %31, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %32 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %33 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %34 = call i1 @finds(%struct.Input* %32, i32 100, i32 59, %struct.UiNode* %33)
  %35 = xor i1 %34, true
  br label %land.end.2

land.end.2:
  %36 = phi i1 [ false, %land.end ], [ %35, %land.rhs.2 ]
  br i1 %36, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %37 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %38 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %39 = call i1 @finds(%struct.Input* %37, i32 99, i32 60, %struct.UiNode* %38)
  %40 = xor i1 %39, true
  br label %land.end.1

land.end.1:
  %41 = phi i1 [ false, %land.end.2 ], [ %40, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [18 x i8] }* @.str.49 to i8*), i1 %41)
  %42 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %42, double 0x4044000000000000, double 0x403E000000000000)
  %43 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %44 = call i64 @nish_arena_mark()
  %45 = call i8* @flush(%struct.nish_array* %43)
  %46 = call i8* @nish_arena_keep(i64 %44, i8* %45)
  call void @same(i8* bitcast ({ i64, [45 x i8] }* @.str.50 to i8*), i8* %46, i8* bitcast ({ i64, [14 x i8] }* @.str.24 to i8*))
  %47 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.release(%struct.Input* %47, double 0x0000000000000000, double 0x0000000000000000)
  %48 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %49 = call i64 @nish_arena_mark()
  %50 = call i8* @flush(%struct.nish_array* %48)
  %51 = call i8* @nish_arena_keep(i64 %49, i8* %50)
  %52 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %53 = load %struct.World*, %struct.World** %w.addr, align 8
  %54 = getelementptr inbounds %struct.World, %struct.World* %53, i32 0, i32 2
  %55 = load %struct.Store$$Seen*, %struct.Store$$Seen** %54, align 8, !tbaa !39
  %56 = load %struct.World*, %struct.World** %w.addr, align 8
  %57 = call %struct.Seen* @World.seen(%struct.World* %56, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*))
  %58 = call %struct.Handler* @nish.Store$$Seen.handler(%struct.Store$$Seen* %55, %struct.Seen* %57, i32 5)
  %59 = call %struct.UiNode* @nish.UiNode.onWheel(%struct.UiNode* %52, %struct.Handler* %58)
  %60 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.move(%struct.Input* %60, double 0x4044000000000000, double 0x403E000000000000)
  %61 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %62 = fneg double 0x4020000000000000
  call void @nish.Input.wheel(%struct.Input* %61, double 0x4018000000000000, double %62)
  %63 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %64 = call i64 @nish_arena_mark()
  %65 = call i8* @flush(%struct.nish_array* %63)
  %66 = call i8* @nish_arena_keep(i64 %64, i8* %65)
  call void @same(i8* bitcast ({ i64, [18 x i8] }* @.str.51 to i8*), i8* %66, i8* bitcast ({ i64, [26 x i8] }* @.str.52 to i8*))
  %67 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.move(%struct.Input* %67, double 0x0000000000000000, double 0x0000000000000000)
  %68 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %69 = fneg double 0x4020000000000000
  call void @nish.Input.wheel(%struct.Input* %68, double 0x4018000000000000, double %69)
  %70 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %71 = call i64 @nish_arena_mark()
  %72 = call i8* @flush(%struct.nish_array* %70)
  %73 = call i8* @nish_arena_keep(i64 %71, i8* %72)
  call void @same(i8* bitcast ({ i64, [40 x i8] }* @.str.53 to i8*), i8* %73, i8* bitcast ({ i64, [1 x i8] }* @.str.22 to i8*))
  ret void
}

define internal noundef nonnull align 8 i8* @flags(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n) #0 {
entry:
  %0 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %n)
  %1 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %0, i32 0, i32 0
  %2 = load %struct.Signal$bool*, %struct.Signal$bool** %1, align 8, !tbaa !45
  %3 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %2)
  %4 = select i1 %3, i8* bitcast ({ i64, [5 x i8] }* @.str.54 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.55 to i8*)
  %5 = call i8* @nish_str_concat(i8* %4, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  %6 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %n)
  %7 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %6, i32 0, i32 1
  %8 = load %struct.Signal$bool*, %struct.Signal$bool** %7, align 8, !tbaa !46
  %9 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %8)
  %10 = select i1 %9, i8* bitcast ({ i64, [5 x i8] }* @.str.54 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.55 to i8*)
  %11 = call i8* @nish_str_concat(i8* %5, i8* %10)
  ret i8* %11
}

define internal void @checkStates() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %input.addr = alloca %struct.Input*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %inner.addr = alloca %struct.UiNode*, align 8
  %outer.addr = alloca %struct.UiNode*, align 8
  %late.addr = alloca %struct.UiNode*, align 8
  %e.addr = alloca %struct.TermEvent*, align 8
  %TermEvent.obj = alloca %struct.TermEvent, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 3
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !40
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = getelementptr inbounds %struct.World, %struct.World* %3, i32 0, i32 0
  %5 = load %struct.Rt*, %struct.Rt** %4, align 8, !tbaa !36
  store %struct.Rt* %5, %struct.Rt** %rt.addr, align 8
  %6 = load %struct.World*, %struct.World** %w.addr, align 8
  %7 = getelementptr inbounds %struct.World, %struct.World* %6, i32 0, i32 1
  %8 = load %struct.Ui*, %struct.Ui** %7, align 8, !tbaa !38
  store %struct.Ui* %8, %struct.Ui** %ui.addr, align 8
  %9 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %10 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %9)
  %11 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %10, i32 20)
  %12 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %11, i32 20)
  store %struct.UiNode* %12, %struct.UiNode** %inner.addr, align 8
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %13)
  %15 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %14, i32 10)
  %16 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %15, i32 80)
  %17 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %16, i32 40)
  %18 = load %struct.UiNode*, %struct.UiNode** %inner.addr, align 8
  %19 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %17, %struct.UiNode* %18)
  store %struct.UiNode* %19, %struct.UiNode** %outer.addr, align 8
  %20 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %21 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %20)
  %22 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %21, i32 20)
  %23 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %22, i32 20)
  store %struct.UiNode* %23, %struct.UiNode** %late.addr, align 8
  %24 = load %struct.UiNode*, %struct.UiNode** %outer.addr, align 8
  %25 = load %struct.UiNode*, %struct.UiNode** %late.addr, align 8
  %26 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %24, %struct.UiNode* %25)
  %27 = load %struct.UiNode*, %struct.UiNode** %outer.addr, align 8
  %28 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %27)
  %29 = load %struct.UiNode*, %struct.UiNode** %inner.addr, align 8
  %30 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %29)
  %31 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %32 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %31)
  %33 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %32, i32 200)
  %34 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %33, i32 100)
  %35 = load %struct.UiNode*, %struct.UiNode** %outer.addr, align 8
  %36 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %34, %struct.UiNode* %35)
  %37 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %38 = getelementptr inbounds %struct.Ui, %struct.Ui* %37, i32 0, i32 1
  %39 = load %struct.Dirty*, %struct.Dirty** %38, align 8, !tbaa !43
  call void @nish.Dirty.frame(%struct.Dirty* %39)
  %40 = load %struct.UiNode*, %struct.UiNode** %inner.addr, align 8
  %41 = call i8* @flags(%struct.UiNode* %40)
  %42 = call i8* @nish_str_concat(i8* %41, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*))
  %43 = load %struct.UiNode*, %struct.UiNode** %outer.addr, align 8
  %44 = call i8* @flags(%struct.UiNode* %43)
  %45 = call i8* @nish_str_concat(i8* %42, i8* %44)
  call void @same(i8* bitcast ({ i64, [34 x i8] }* @.str.56 to i8*), i8* %45, i8* bitcast ({ i64, [24 x i8] }* @.str.57 to i8*))
  %46 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.move(%struct.Input* %46, double 0x402E000000000000, double 0x402E000000000000)
  %47 = load %struct.UiNode*, %struct.UiNode** %inner.addr, align 8
  %48 = call i8* @flags(%struct.UiNode* %47)
  %49 = call i8* @nish_str_concat(i8* %48, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*))
  %50 = load %struct.UiNode*, %struct.UiNode** %outer.addr, align 8
  %51 = call i8* @flags(%struct.UiNode* %50)
  %52 = call i8* @nish_str_concat(i8* %49, i8* %51)
  call void @same(i8* bitcast ({ i64, [44 x i8] }* @.str.58 to i8*), i8* %52, i8* bitcast ({ i64, [22 x i8] }* @.str.59 to i8*))
  %53 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %53, double 0x402E000000000000, double 0x402E000000000000)
  %54 = load %struct.UiNode*, %struct.UiNode** %inner.addr, align 8
  %55 = call i8* @flags(%struct.UiNode* %54)
  %56 = call i8* @nish_str_concat(i8* %55, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*))
  %57 = load %struct.UiNode*, %struct.UiNode** %outer.addr, align 8
  %58 = call i8* @flags(%struct.UiNode* %57)
  %59 = call i8* @nish_str_concat(i8* %56, i8* %58)
  call void @same(i8* bitcast ({ i64, [22 x i8] }* @.str.60 to i8*), i8* %59, i8* bitcast ({ i64, [20 x i8] }* @.str.61 to i8*))
  %60 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.move(%struct.Input* %60, double 0x4041800000000000, double 0x402E000000000000)
  %61 = load %struct.UiNode*, %struct.UiNode** %inner.addr, align 8
  %62 = call i8* @flags(%struct.UiNode* %61)
  %63 = call i8* @nish_str_concat(i8* %62, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*))
  %64 = load %struct.UiNode*, %struct.UiNode** %outer.addr, align 8
  %65 = call i8* @flags(%struct.UiNode* %64)
  %66 = call i8* @nish_str_concat(i8* %63, i8* %65)
  call void @same(i8* bitcast ({ i64, [48 x i8] }* @.str.62 to i8*), i8* %66, i8* bitcast ({ i64, [21 x i8] }* @.str.63 to i8*))
  %67 = load %struct.UiNode*, %struct.UiNode** %late.addr, align 8
  %68 = call i8* @flags(%struct.UiNode* %67)
  call void @same(i8* bitcast ({ i64, [47 x i8] }* @.str.64 to i8*), i8* %68, i8* bitcast ({ i64, [11 x i8] }* @.str.65 to i8*))
  %69 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.release(%struct.Input* %69, double 0x4041800000000000, double 0x402E000000000000)
  %70 = load %struct.UiNode*, %struct.UiNode** %inner.addr, align 8
  %71 = call i8* @flags(%struct.UiNode* %70)
  %72 = call i8* @nish_str_concat(i8* %71, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*))
  %73 = load %struct.UiNode*, %struct.UiNode** %outer.addr, align 8
  %74 = call i8* @flags(%struct.UiNode* %73)
  %75 = call i8* @nish_str_concat(i8* %72, i8* %74)
  call void @same(i8* bitcast ({ i64, [25 x i8] }* @.str.66 to i8*), i8* %75, i8* bitcast ({ i64, [23 x i8] }* @.str.67 to i8*))
  %76 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %76, double 0x402E000000000000, double 0x402E000000000000)
  call void @nish.TermEvent.constructor(%struct.TermEvent* %TermEvent.obj, i32 4)
  store %struct.TermEvent* %TermEvent.obj, %struct.TermEvent** %e.addr, align 8
  %77 = load %struct.TermEvent*, %struct.TermEvent** %e.addr, align 8
  %78 = getelementptr inbounds %struct.TermEvent, %struct.TermEvent* %77, i32 0, i32 16
  store i1 true, i1* %78, align 1, !tbaa !47
  %79 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %80 = load %struct.TermEvent*, %struct.TermEvent** %e.addr, align 8
  call void @nish.Input.take(%struct.Input* %79, %struct.TermEvent* %80)
  %81 = load %struct.UiNode*, %struct.UiNode** %inner.addr, align 8
  %82 = call i8* @flags(%struct.UiNode* %81)
  call void @same(i8* bitcast ({ i64, [46 x i8] }* @.str.68 to i8*), i8* %82, i8* bitcast ({ i64, [10 x i8] }* @.str.69 to i8*))
  %83 = load %struct.TermEvent*, %struct.TermEvent** %e.addr, align 8
  %84 = getelementptr inbounds %struct.TermEvent, %struct.TermEvent* %83, i32 0, i32 16
  store i1 false, i1* %84, align 1, !tbaa !47
  %85 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %86 = load %struct.TermEvent*, %struct.TermEvent** %e.addr, align 8
  call void @nish.Input.take(%struct.Input* %85, %struct.TermEvent* %86)
  %87 = load %struct.UiNode*, %struct.UiNode** %inner.addr, align 8
  %88 = call i8* @flags(%struct.UiNode* %87)
  %89 = call i8* @nish_str_concat(i8* %88, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*))
  %90 = load %struct.UiNode*, %struct.UiNode** %outer.addr, align 8
  %91 = call i8* @flags(%struct.UiNode* %90)
  %92 = call i8* @nish_str_concat(i8* %89, i8* %91)
  call void @same(i8* bitcast ({ i64, [47 x i8] }* @.str.70 to i8*), i8* %92, i8* bitcast ({ i64, [24 x i8] }* @.str.57 to i8*))
  %93 = load %struct.UiNode*, %struct.UiNode** %inner.addr, align 8
  %94 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %93)
  %95 = load %struct.UiNode*, %struct.UiNode** %inner.addr, align 8
  %96 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %95)
  %97 = icmp eq %struct.NodeStates* %94, %96
  call void @expect(i8* bitcast ({ i64, [31 x i8] }* @.str.71 to i8*), i1 %97)
  %98 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %99 = call i1 @nish.Rt.close(%struct.Rt* %98)
  ret void
}

define internal void @Pair.constructor(%struct.Pair* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, %struct.NodeStates* noundef nonnull align 8 dereferenceable(24) %a, %struct.NodeStates* noundef nonnull align 8 dereferenceable(24) %b) #1 {
entry:
  %0 = getelementptr inbounds %struct.Pair, %struct.Pair* %this, i32 0, i32 2
  store i32 0, i32* %0, align 4, !tbaa !49
  %1 = getelementptr inbounds %struct.Pair, %struct.Pair* %this, i32 0, i32 0
  store %struct.NodeStates* %a, %struct.NodeStates** %1, align 8, !tbaa !50
  %2 = getelementptr inbounds %struct.Pair, %struct.Pair* %this, i32 0, i32 1
  store %struct.NodeStates* %b, %struct.NodeStates** %2, align 8, !tbaa !51
  ret void
}

define hidden void @watch(%struct.Pair* noundef nonnull align 8 dereferenceable(24) nocapture %c) #0 {
entry:
  %hovered.addr = alloca i1, align 1
  %pressed.addr = alloca i1, align 1
  %0 = getelementptr inbounds %struct.Pair, %struct.Pair* %c, i32 0, i32 0
  %1 = load %struct.NodeStates*, %struct.NodeStates** %0, align 8, !tbaa !50
  %2 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %1, i32 0, i32 0
  %3 = load %struct.Signal$bool*, %struct.Signal$bool** %2, align 8, !tbaa !45
  %4 = call i1 @nish.Signal$bool.get(%struct.Signal$bool* %3)
  store i1 %4, i1* %hovered.addr, align 1
  %5 = getelementptr inbounds %struct.Pair, %struct.Pair* %c, i32 0, i32 0
  %6 = load %struct.NodeStates*, %struct.NodeStates** %5, align 8, !tbaa !50
  %7 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %6, i32 0, i32 1
  %8 = load %struct.Signal$bool*, %struct.Signal$bool** %7, align 8, !tbaa !46
  %9 = call i1 @nish.Signal$bool.get(%struct.Signal$bool* %8)
  store i1 %9, i1* %pressed.addr, align 1
  %10 = load i1, i1* %hovered.addr, align 1
  %11 = getelementptr inbounds %struct.Pair, %struct.Pair* %c, i32 0, i32 1
  %12 = load %struct.NodeStates*, %struct.NodeStates** %11, align 8, !tbaa !51
  %13 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %12, i32 0, i32 0
  %14 = load %struct.Signal$bool*, %struct.Signal$bool** %13, align 8, !tbaa !45
  %15 = call i1 @nish.Signal$bool.get(%struct.Signal$bool* %14)
  %16 = icmp eq i1 %10, %15
  br i1 %16, label %lor.end, label %lor.rhs

lor.rhs:
  %17 = load i1, i1* %pressed.addr, align 1
  %18 = getelementptr inbounds %struct.Pair, %struct.Pair* %c, i32 0, i32 1
  %19 = load %struct.NodeStates*, %struct.NodeStates** %18, align 8, !tbaa !51
  %20 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %19, i32 0, i32 1
  %21 = load %struct.Signal$bool*, %struct.Signal$bool** %20, align 8, !tbaa !46
  %22 = call i1 @nish.Signal$bool.get(%struct.Signal$bool* %21)
  %23 = icmp eq i1 %17, %22
  br label %lor.end

lor.end:
  %24 = phi i1 [ true, %entry ], [ %23, %lor.rhs ]
  br i1 %24, label %if.then, label %if.end

if.then:
  %25 = getelementptr inbounds %struct.Pair, %struct.Pair* %c, i32 0, i32 2
  store i32 1, i32* %25, align 4, !tbaa !49
  br label %if.end

if.end:
  ret void
}

define hidden noundef zeroext i1 @updatePairs(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_PAIRS, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Store$$Pair**
  %3 = getelementptr inbounds %struct.Store$$Pair*, %struct.Store$$Pair** %2, i64 0
  %4 = load %struct.Store$$Pair*, %struct.Store$$Pair** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %5 = icmp eq %struct.Store$$Pair* %4, null
  br i1 %5, label %nullish.default, label %chain.next

chain.next:
  %6 = call i1 @nish.Store$$Pair.update(%struct.Store$$Pair* %4, i32 %n)
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %7 = phi i1 [ %6, %chain.next ], [ false, %nullish.default ]
  ret i1 %7
}

define internal void @checkAtOnce() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %input.addr = alloca %struct.Input*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %a.addr = alloca %struct.UiNode*, align 8
  %b.addr = alloca %struct.UiNode*, align 8
  %pairs.addr = alloca %struct.Store$$Pair*, align 8
  %c.addr = alloca %struct.Pair*, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 3
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !40
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = getelementptr inbounds %struct.World, %struct.World* %3, i32 0, i32 0
  %5 = load %struct.Rt*, %struct.Rt** %4, align 8, !tbaa !36
  store %struct.Rt* %5, %struct.Rt** %rt.addr, align 8
  %6 = load %struct.World*, %struct.World** %w.addr, align 8
  %7 = getelementptr inbounds %struct.World, %struct.World* %6, i32 0, i32 1
  %8 = load %struct.Ui*, %struct.Ui** %7, align 8, !tbaa !38
  store %struct.Ui* %8, %struct.Ui** %ui.addr, align 8
  %9 = load %struct.World*, %struct.World** %w.addr, align 8
  %10 = call %struct.UiNode* @World.box(%struct.World* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*), i32 10, i32 10)
  store %struct.UiNode* %10, %struct.UiNode** %a.addr, align 8
  %11 = load %struct.World*, %struct.World** %w.addr, align 8
  %12 = call %struct.UiNode* @World.box(%struct.World* %11, i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*), i32 100, i32 10)
  store %struct.UiNode* %12, %struct.UiNode** %b.addr, align 8
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %13)
  %15 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %14, i32 200)
  %16 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %15, i32 100)
  %17 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %18 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %16, %struct.UiNode* %17)
  %19 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %20 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %18, %struct.UiNode* %19)
  %21 = call i8* @nish_alloc_struct(i64 96)
  %22 = bitcast i8* %21 to %struct.Store$$Pair*
  %23 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %24 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %25 = call i32 @nish.Rt.addStore(%struct.Rt* %24, i32 2)
  call void @nish.Store$$Pair.constructor(%struct.Store$$Pair* %22, %struct.Rt* %23, i32 %25)
  store %struct.Store$$Pair* %22, %struct.Store$$Pair** %pairs.addr, align 8
  %26 = load %struct.Store$$Pair*, %struct.Store$$Pair** %pairs.addr, align 8
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_PAIRS, i64 0, i32 2
  %28 = load i8*, i8** %27, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %29 = bitcast i8* %28 to %struct.Store$$Pair**
  %30 = getelementptr inbounds %struct.Store$$Pair*, %struct.Store$$Pair** %29, i64 0
  store %struct.Store$$Pair* %26, %struct.Store$$Pair** %30, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %31 = call i8* @nish_alloc_struct(i64 24)
  %32 = bitcast i8* %31 to %struct.Pair*
  %33 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %34 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %33)
  %35 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %36 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %35)
  call void @Pair.constructor(%struct.Pair* %32, %struct.NodeStates* %34, %struct.NodeStates* %36)
  store %struct.Pair* %32, %struct.Pair** %c.addr, align 8
  %37 = load %struct.Store$$Pair*, %struct.Store$$Pair** %pairs.addr, align 8
  %38 = load %struct.Pair*, %struct.Pair** %c.addr, align 8
  %39 = call %struct.Effect* @nish.Store$$Pair.effect(%struct.Store$$Pair* %37, %struct.Pair* %38, i32 1)
  %40 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %41 = getelementptr inbounds %struct.Ui, %struct.Ui* %40, i32 0, i32 1
  %42 = load %struct.Dirty*, %struct.Dirty** %41, align 8, !tbaa !43
  call void @nish.Dirty.frame(%struct.Dirty* %42)
  %43 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.move(%struct.Input* %43, double 0x402E000000000000, double 0x402E000000000000)
  %44 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %44, double 0x402E000000000000, double 0x402E000000000000)
  %45 = load %struct.Pair*, %struct.Pair** %c.addr, align 8
  %46 = getelementptr inbounds %struct.Pair, %struct.Pair* %45, i32 0, i32 2
  %47 = load i32, i32* %46, align 4, !tbaa !49
  %48 = icmp eq i32 %47, 1
  call void @expect(i8* bitcast ({ i64, [37 x i8] }* @.str.72 to i8*), i1 %48)
  %49 = load %struct.Pair*, %struct.Pair** %c.addr, align 8
  %50 = getelementptr inbounds %struct.Pair, %struct.Pair* %49, i32 0, i32 2
  store i32 0, i32* %50, align 4, !tbaa !49
  %51 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.move(%struct.Input* %51, double 0x405A400000000000, double 0x402E000000000000)
  %52 = load %struct.Pair*, %struct.Pair** %c.addr, align 8
  %53 = getelementptr inbounds %struct.Pair, %struct.Pair* %52, i32 0, i32 2
  %54 = load i32, i32* %53, align 4, !tbaa !49
  %55 = icmp eq i32 %54, 0
  call void @expect(i8* bitcast ({ i64, [61 x i8] }* @.str.73 to i8*), i1 %55)
  %56 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %56, double 0x405A400000000000, double 0x402E000000000000)
  %57 = load %struct.Pair*, %struct.Pair** %c.addr, align 8
  %58 = getelementptr inbounds %struct.Pair, %struct.Pair* %57, i32 0, i32 2
  %59 = load i32, i32* %58, align 4, !tbaa !49
  %60 = icmp eq i32 %59, 0
  call void @expect(i8* bitcast ({ i64, [14 x i8] }* @.str.74 to i8*), i1 %60)
  ret void
}

define internal void @checkOwners() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %input.addr = alloca %struct.Input*, align 8
  %log.addr = alloca %struct.nish_array*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %label.addr = alloca %struct.UiNode*, align 8
  %button.addr = alloca %struct.UiNode*, align 8
  %scope.addr = alloca %struct.Scope*, align 8
  %Scope.obj = alloca %struct.Scope, align 8
  %alone.addr = alloca %struct.UiNode*, align 8
  %kept.addr = alloca %struct.NodeStates*, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 3
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !40
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = getelementptr inbounds %struct.World, %struct.World* %3, i32 0, i32 4
  %5 = load %struct.nish_array*, %struct.nish_array** %4, align 8, !tbaa !37
  store %struct.nish_array* %5, %struct.nish_array** %log.addr, align 8
  %6 = load %struct.World*, %struct.World** %w.addr, align 8
  %7 = getelementptr inbounds %struct.World, %struct.World* %6, i32 0, i32 0
  %8 = load %struct.Rt*, %struct.Rt** %7, align 8, !tbaa !36
  store %struct.Rt* %8, %struct.Rt** %rt.addr, align 8
  %9 = load %struct.World*, %struct.World** %w.addr, align 8
  %10 = getelementptr inbounds %struct.World, %struct.World* %9, i32 0, i32 1
  %11 = load %struct.Ui*, %struct.Ui** %10, align 8, !tbaa !38
  store %struct.Ui* %11, %struct.Ui** %ui.addr, align 8
  %12 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %13 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %12)
  %14 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %13, i32 10)
  %15 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %14, i32 10)
  store %struct.UiNode* %15, %struct.UiNode** %label.addr, align 8
  %16 = load %struct.World*, %struct.World** %w.addr, align 8
  %17 = call %struct.UiNode* @World.box(%struct.World* %16, i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*), i32 10, i32 10)
  %18 = load %struct.UiNode*, %struct.UiNode** %label.addr, align 8
  %19 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %17, %struct.UiNode* %18)
  store %struct.UiNode* %19, %struct.UiNode** %button.addr, align 8
  %20 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %21 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %20)
  %22 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %21, i32 200)
  %23 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %22, i32 100)
  %24 = load %struct.UiNode*, %struct.UiNode** %button.addr, align 8
  %25 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %23, %struct.UiNode* %24)
  %26 = load %struct.UiNode*, %struct.UiNode** %label.addr, align 8
  %27 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %26)
  %28 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %29 = getelementptr inbounds %struct.Ui, %struct.Ui* %28, i32 0, i32 1
  %30 = load %struct.Dirty*, %struct.Dirty** %29, align 8, !tbaa !43
  call void @nish.Dirty.frame(%struct.Dirty* %30)
  %31 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %31, double 0x402E000000000000, double 0x402E000000000000)
  %32 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %33 = call i64 @nish_arena_mark()
  %34 = call i8* @flush(%struct.nish_array* %32)
  %35 = call i8* @nish_arena_keep(i64 %33, i8* %34)
  %36 = call i8* @nish_str_concat(i8* %35, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*))
  %37 = load %struct.UiNode*, %struct.UiNode** %label.addr, align 8
  %38 = call i8* @flags(%struct.UiNode* %37)
  %39 = call i8* @nish_str_concat(i8* %36, i8* %38)
  call void @same(i8* bitcast ({ i64, [51 x i8] }* @.str.75 to i8*), i8* %39, i8* bitcast ({ i64, [25 x i8] }* @.str.76 to i8*))
  %40 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.release(%struct.Input* %40, double 0x4046800000000000, double 0x4039000000000000)
  %41 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %42 = call i64 @nish_arena_mark()
  %43 = call i8* @flush(%struct.nish_array* %41)
  %44 = call i8* @nish_arena_keep(i64 %42, i8* %43)
  call void @same(i8* bitcast ({ i64, [14 x i8] }* @.str.77 to i8*), i8* %44, i8* bitcast ({ i64, [14 x i8] }* @.str.78 to i8*))
  %45 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj, %struct.Rt* %45)
  store %struct.Scope* %Scope.obj, %struct.Scope** %scope.addr, align 8
  %46 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %47 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %46)
  %48 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %47, i32 10)
  %49 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %48, i32 10)
  store %struct.UiNode* %49, %struct.UiNode** %alone.addr, align 8
  %50 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %51 = call i1 @nish.Scope.enter(%struct.Scope* %50)
  call void @expect(i8* bitcast ({ i64, [8 x i8] }* @.str.79 to i8*), i1 %51)
  %52 = load %struct.UiNode*, %struct.UiNode** %alone.addr, align 8
  %53 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %52)
  store %struct.NodeStates* %53, %struct.NodeStates** %kept.addr, align 8
  %54 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %55 = call i1 @nish.Scope.leave(%struct.Scope* %54)
  %56 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %57 = call i1 @nish.Scope.dispose(%struct.Scope* %56)
  %58 = load %struct.UiNode*, %struct.UiNode** %alone.addr, align 8
  %59 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %58)
  %60 = load %struct.NodeStates*, %struct.NodeStates** %kept.addr, align 8
  %61 = icmp eq %struct.NodeStates* %59, %60
  br i1 %61, label %land.rhs, label %land.end

land.rhs:
  %62 = load %struct.NodeStates*, %struct.NodeStates** %kept.addr, align 8
  %63 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %62, i32 0, i32 0
  %64 = load %struct.Signal$bool*, %struct.Signal$bool** %63, align 8, !tbaa !45
  %65 = getelementptr inbounds %struct.Signal$bool, %struct.Signal$bool* %64, i32 0, i32 0
  %66 = load %struct.Ref$bool*, %struct.Ref$bool** %65, align 8, !tbaa !53
  %67 = call i1 @nish.Ref$bool.live(%struct.Ref$bool* %66)
  br label %land.end

land.end:
  %68 = phi i1 [ false, %entry ], [ %67, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [42 x i8] }* @.str.80 to i8*), i1 %68)
  ret void
}

define internal void @Asker.constructor(%struct.Asker* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %node) #1 {
entry:
  %0 = getelementptr inbounds %struct.Asker, %struct.Asker* %this, i32 0, i32 2
  store double 0x0000000000000000, double* %0, align 8, !tbaa !55
  %1 = getelementptr inbounds %struct.Asker, %struct.Asker* %this, i32 0, i32 0
  store %struct.UiNode* %node, %struct.UiNode** %1, align 8, !tbaa !56
  %2 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 0)
  %3 = getelementptr inbounds %struct.Asker, %struct.Asker* %this, i32 0, i32 1
  store %struct.Signal$i32* %2, %struct.Signal$i32** %3, align 8, !tbaa !57
  ret void
}

define hidden noundef zeroext i1 @updateAskers(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_ASKERS, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Store$$Asker**
  %3 = getelementptr inbounds %struct.Store$$Asker*, %struct.Store$$Asker** %2, i64 0
  %4 = load %struct.Store$$Asker*, %struct.Store$$Asker** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %5 = icmp eq %struct.Store$$Asker* %4, null
  br i1 %5, label %nullish.default, label %chain.next

chain.next:
  %6 = call i1 @nish.Store$$Asker.update(%struct.Store$$Asker* %4, i32 %n)
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %7 = phi i1 [ %6, %chain.next ], [ false, %nullish.default ]
  ret i1 %7
}

define hidden noundef i32 @colourOf(%struct.Asker* noundef nonnull readonly align 8 dereferenceable(24) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Asker, %struct.Asker* %c, i32 0, i32 0
  %1 = load %struct.UiNode*, %struct.UiNode** %0, align 8, !tbaa !56
  %2 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %1)
  %3 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %2, i32 0, i32 0
  %4 = load %struct.Signal$bool*, %struct.Signal$bool** %3, align 8, !tbaa !45
  %5 = call i1 @nish.Signal$bool.get(%struct.Signal$bool* %4)
  br i1 %5, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %6 = phi i32 [ 1, %cond.true ], [ 2, %cond.false ]
  ret i32 %6
}

define hidden void @ask(%struct.Asker* noundef nonnull align 8 dereferenceable(24) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Asker, %struct.Asker* %c, i32 0, i32 1
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !57
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.Asker, %struct.Asker* %c, i32 0, i32 2
  %4 = load double, double* %3, align 8, !tbaa !55
  %5 = fadd double %4, 0x3FF0000000000000
  store double %5, double* %3, align 8, !tbaa !55
  %6 = getelementptr inbounds %struct.Asker, %struct.Asker* %c, i32 0, i32 0
  %7 = load %struct.UiNode*, %struct.UiNode** %6, align 8, !tbaa !56
  %8 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %7)
  ret void
}

define internal void @checkFirstAsk() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %input.addr = alloca %struct.Input*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %askers.addr = alloca %struct.Store$$Asker*, align 8
  %early.addr = alloca %struct.UiNode*, align 8
  %late.addr = alloca %struct.UiNode*, align 8
  %c.addr = alloca %struct.Asker*, align 8
  %d.addr = alloca %struct.Asker*, align 8
  %first.addr = alloca %struct.NodeStates*, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 3
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !40
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = getelementptr inbounds %struct.World, %struct.World* %3, i32 0, i32 0
  %5 = load %struct.Rt*, %struct.Rt** %4, align 8, !tbaa !36
  store %struct.Rt* %5, %struct.Rt** %rt.addr, align 8
  %6 = load %struct.World*, %struct.World** %w.addr, align 8
  %7 = getelementptr inbounds %struct.World, %struct.World* %6, i32 0, i32 1
  %8 = load %struct.Ui*, %struct.Ui** %7, align 8, !tbaa !38
  store %struct.Ui* %8, %struct.Ui** %ui.addr, align 8
  %9 = call i8* @nish_alloc_struct(i64 96)
  %10 = bitcast i8* %9 to %struct.Store$$Asker*
  %11 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %12 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %13 = call i32 @nish.Rt.addStore(%struct.Rt* %12, i32 3)
  call void @nish.Store$$Asker.constructor(%struct.Store$$Asker* %10, %struct.Rt* %11, i32 %13)
  store %struct.Store$$Asker* %10, %struct.Store$$Asker** %askers.addr, align 8
  %14 = load %struct.Store$$Asker*, %struct.Store$$Asker** %askers.addr, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_ASKERS, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = bitcast i8* %16 to %struct.Store$$Asker**
  %18 = getelementptr inbounds %struct.Store$$Asker*, %struct.Store$$Asker** %17, i64 0
  store %struct.Store$$Asker* %14, %struct.Store$$Asker** %18, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %19 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %20 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %19)
  %21 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %20)
  %22 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %21, i32 10)
  %23 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %22, i32 10)
  %24 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %23, i32 40)
  %25 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %24, i32 20)
  store %struct.UiNode* %25, %struct.UiNode** %early.addr, align 8
  %26 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %27 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %26)
  %28 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %27)
  %29 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %28, i32 100)
  %30 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %29, i32 10)
  %31 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %30, i32 40)
  %32 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %31, i32 20)
  store %struct.UiNode* %32, %struct.UiNode** %late.addr, align 8
  %33 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %34 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %33)
  %35 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %34, i32 200)
  %36 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %35, i32 100)
  %37 = load %struct.UiNode*, %struct.UiNode** %early.addr, align 8
  %38 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %36, %struct.UiNode* %37)
  %39 = load %struct.UiNode*, %struct.UiNode** %late.addr, align 8
  %40 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %38, %struct.UiNode* %39)
  %41 = call i8* @nish_alloc_struct(i64 24)
  %42 = bitcast i8* %41 to %struct.Asker*
  %43 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %44 = load %struct.UiNode*, %struct.UiNode** %early.addr, align 8
  call void @Asker.constructor(%struct.Asker* %42, %struct.Rt* %43, %struct.UiNode* %44)
  store %struct.Asker* %42, %struct.Asker** %c.addr, align 8
  %45 = call i8* @nish_alloc_struct(i64 24)
  %46 = bitcast i8* %45 to %struct.Asker*
  %47 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %48 = load %struct.UiNode*, %struct.UiNode** %late.addr, align 8
  call void @Asker.constructor(%struct.Asker* %46, %struct.Rt* %47, %struct.UiNode* %48)
  store %struct.Asker* %46, %struct.Asker** %d.addr, align 8
  %49 = load %struct.Store$$Asker*, %struct.Store$$Asker** %askers.addr, align 8
  %50 = load %struct.Asker*, %struct.Asker** %c.addr, align 8
  %51 = call %struct.Effect* @nish.Store$$Asker.effect(%struct.Store$$Asker* %49, %struct.Asker* %50, i32 1)
  %52 = load %struct.UiNode*, %struct.UiNode** %early.addr, align 8
  %53 = load %struct.Store$$Asker*, %struct.Store$$Asker** %askers.addr, align 8
  %54 = load %struct.Asker*, %struct.Asker** %c.addr, align 8
  %55 = call %struct.Ref$i32* @nish.Store$$Asker.computedI32(%struct.Store$$Asker* %53, %struct.Asker* %54, i32 1)
  %56 = call %struct.UiNode* @nish.UiNode.bindBackground(%struct.UiNode* %52, %struct.Ref$i32* %55)
  %57 = load %struct.UiNode*, %struct.UiNode** %early.addr, align 8
  %58 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %57)
  store %struct.NodeStates* %58, %struct.NodeStates** %first.addr, align 8
  %59 = load %struct.Asker*, %struct.Asker** %c.addr, align 8
  %60 = getelementptr inbounds %struct.Asker, %struct.Asker* %59, i32 0, i32 1
  %61 = load %struct.Signal$i32*, %struct.Signal$i32** %60, align 8, !tbaa !57
  %62 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %61, i32 1)
  %63 = load %struct.Asker*, %struct.Asker** %c.addr, align 8
  %64 = getelementptr inbounds %struct.Asker, %struct.Asker* %63, i32 0, i32 2
  %65 = load double, double* %64, align 8, !tbaa !55
  %66 = call i8* @nish_str_from_f64(double %65)
  call void @same(i8* bitcast ({ i64, [37 x i8] }* @.str.81 to i8*), i8* %66, i8* bitcast ({ i64, [2 x i8] }* @.str.82 to i8*))
  %67 = load %struct.UiNode*, %struct.UiNode** %early.addr, align 8
  %68 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %67)
  %69 = load %struct.NodeStates*, %struct.NodeStates** %first.addr, align 8
  %70 = icmp eq %struct.NodeStates* %68, %69
  br i1 %70, label %land.rhs, label %land.end

land.rhs:
  %71 = load %struct.NodeStates*, %struct.NodeStates** %first.addr, align 8
  %72 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %71, i32 0, i32 0
  %73 = load %struct.Signal$bool*, %struct.Signal$bool** %72, align 8, !tbaa !45
  %74 = getelementptr inbounds %struct.Signal$bool, %struct.Signal$bool* %73, i32 0, i32 0
  %75 = load %struct.Ref$bool*, %struct.Ref$bool** %74, align 8, !tbaa !53
  %76 = call i1 @nish.Ref$bool.live(%struct.Ref$bool* %75)
  br label %land.end

land.end:
  %77 = phi i1 [ false, %entry ], [ %76, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.83 to i8*), i1 %77)
  %78 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %79 = getelementptr inbounds %struct.Ui, %struct.Ui* %78, i32 0, i32 1
  %80 = load %struct.Dirty*, %struct.Dirty** %79, align 8, !tbaa !43
  call void @nish.Dirty.frame(%struct.Dirty* %80)
  %81 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.move(%struct.Input* %81, double 0x402E000000000000, double 0x402E000000000000)
  %82 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %83 = getelementptr inbounds %struct.Ui, %struct.Ui* %82, i32 0, i32 1
  %84 = load %struct.Dirty*, %struct.Dirty** %83, align 8, !tbaa !43
  call void @nish.Dirty.frame(%struct.Dirty* %84)
  %85 = load %struct.UiNode*, %struct.UiNode** %early.addr, align 8
  %86 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %85, i32 0, i32 21
  %87 = load i32, i32* %86, align 4, !tbaa !59
  %88 = call i8* @nish_str_from_i32(i32 %87)
  %89 = call i8* @nish_str_concat(i8* %88, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*))
  %90 = load %struct.UiNode*, %struct.UiNode** %early.addr, align 8
  %91 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %90, i32 0, i32 11
  %92 = load i32, i32* %91, align 4, !tbaa !60
  %93 = icmp eq i32 %92, 0
  %94 = select i1 %93, i8* bitcast ({ i64, [5 x i8] }* @.str.54 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.55 to i8*)
  %95 = call i8* @nish_str_concat(i8* %89, i8* %94)
  call void @same(i8* bitcast ({ i64, [42 x i8] }* @.str.84 to i8*), i8* %95, i8* bitcast ({ i64, [7 x i8] }* @.str.85 to i8*))
  %96 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.move(%struct.Input* %96, double 0x4062C00000000000, double 0x4054000000000000)
  %97 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %98 = getelementptr inbounds %struct.Ui, %struct.Ui* %97, i32 0, i32 1
  %99 = load %struct.Dirty*, %struct.Dirty** %98, align 8, !tbaa !43
  call void @nish.Dirty.frame(%struct.Dirty* %99)
  %100 = load %struct.UiNode*, %struct.UiNode** %early.addr, align 8
  %101 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %100, i32 0, i32 21
  %102 = load i32, i32* %101, align 4, !tbaa !59
  %103 = call i8* @nish_str_from_i32(i32 %102)
  call void @same(i8* bitcast ({ i64, [10 x i8] }* @.str.86 to i8*), i8* %103, i8* bitcast ({ i64, [2 x i8] }* @.str.82 to i8*))
  %104 = load %struct.UiNode*, %struct.UiNode** %late.addr, align 8
  %105 = load %struct.Store$$Asker*, %struct.Store$$Asker** %askers.addr, align 8
  %106 = load %struct.Asker*, %struct.Asker** %d.addr, align 8
  %107 = call %struct.Ref$i32* @nish.Store$$Asker.computedI32(%struct.Store$$Asker* %105, %struct.Asker* %106, i32 1)
  %108 = call %struct.UiNode* @nish.UiNode.bindBackground(%struct.UiNode* %104, %struct.Ref$i32* %107)
  %109 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %110 = getelementptr inbounds %struct.Ui, %struct.Ui* %109, i32 0, i32 1
  %111 = load %struct.Dirty*, %struct.Dirty** %110, align 8, !tbaa !43
  call void @nish.Dirty.frame(%struct.Dirty* %111)
  %112 = load %struct.UiNode*, %struct.UiNode** %late.addr, align 8
  %113 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %112, i32 0, i32 11
  %114 = load i32, i32* %113, align 4, !tbaa !60
  %115 = icmp eq i32 %114, 5
  br i1 %115, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %116 = load %struct.UiNode*, %struct.UiNode** %late.addr, align 8
  %117 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %116, i32 0, i32 21
  %118 = load i32, i32* %117, align 4, !tbaa !59
  %119 = icmp eq i32 %118, 2
  br label %land.end.1

land.end.1:
  %120 = phi i1 [ false, %land.end ], [ %119, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [39 x i8] }* @.str.87 to i8*), i1 %120)
  %121 = load %struct.UiNode*, %struct.UiNode** %late.addr, align 8
  %122 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %121)
  %123 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %122, i32 0, i32 0
  %124 = load %struct.Signal$bool*, %struct.Signal$bool** %123, align 8, !tbaa !45
  %125 = getelementptr inbounds %struct.Signal$bool, %struct.Signal$bool* %124, i32 0, i32 0
  %126 = load %struct.Ref$bool*, %struct.Ref$bool** %125, align 8, !tbaa !53
  %127 = call i1 @nish.Ref$bool.live(%struct.Ref$bool* %126)
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.88 to i8*), i1 %127)
  ret void
}

define internal void @checkAround() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %input.addr = alloca %struct.Input*, align 8
  %log.addr = alloca %struct.nish_array*, align 8
  %store.addr = alloca %struct.Store$$Seen*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %outer.addr = alloca %struct.UiNode*, align 8
  %inner.addr = alloca %struct.UiNode*, align 8
  %above.addr = alloca %struct.UiNode*, align 8
  %other.addr = alloca %struct.UiNode*, align 8
  %y.addr = alloca double, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 3
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !40
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = getelementptr inbounds %struct.World, %struct.World* %3, i32 0, i32 4
  %5 = load %struct.nish_array*, %struct.nish_array** %4, align 8, !tbaa !37
  store %struct.nish_array* %5, %struct.nish_array** %log.addr, align 8
  %6 = load %struct.World*, %struct.World** %w.addr, align 8
  %7 = getelementptr inbounds %struct.World, %struct.World* %6, i32 0, i32 2
  %8 = load %struct.Store$$Seen*, %struct.Store$$Seen** %7, align 8, !tbaa !39
  store %struct.Store$$Seen* %8, %struct.Store$$Seen** %store.addr, align 8
  %9 = load %struct.World*, %struct.World** %w.addr, align 8
  %10 = getelementptr inbounds %struct.World, %struct.World* %9, i32 0, i32 1
  %11 = load %struct.Ui*, %struct.Ui** %10, align 8, !tbaa !38
  store %struct.Ui* %11, %struct.Ui** %ui.addr, align 8
  %12 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %13 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %12)
  %14 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %13, i32 200)
  %15 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %14, i32 100)
  store %struct.UiNode* %15, %struct.UiNode** %outer.addr, align 8
  %16 = load %struct.UiNode*, %struct.UiNode** %outer.addr, align 8
  %17 = load %struct.Store$$Seen*, %struct.Store$$Seen** %store.addr, align 8
  %18 = load %struct.World*, %struct.World** %w.addr, align 8
  %19 = call %struct.Seen* @World.seen(%struct.World* %18, i8* bitcast ({ i64, [6 x i8] }* @.str.89 to i8*))
  %20 = call %struct.Handler* @nish.Store$$Seen.handler(%struct.Store$$Seen* %17, %struct.Seen* %19, i32 1)
  %21 = call %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* %16, %struct.Handler* %20)
  %22 = load %struct.Store$$Seen*, %struct.Store$$Seen** %store.addr, align 8
  %23 = load %struct.World*, %struct.World** %w.addr, align 8
  %24 = call %struct.Seen* @World.seen(%struct.World* %23, i8* bitcast ({ i64, [6 x i8] }* @.str.89 to i8*))
  %25 = call %struct.Handler* @nish.Store$$Seen.handler(%struct.Store$$Seen* %22, %struct.Seen* %24, i32 5)
  %26 = call %struct.UiNode* @nish.UiNode.onWheel(%struct.UiNode* %21, %struct.Handler* %25)
  %27 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %28 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %27)
  %29 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %28, i32 40)
  %30 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %29, i32 20)
  store %struct.UiNode* %30, %struct.UiNode** %inner.addr, align 8
  %31 = load %struct.UiNode*, %struct.UiNode** %outer.addr, align 8
  %32 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %33 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %32)
  %34 = load %struct.UiNode*, %struct.UiNode** %inner.addr, align 8
  %35 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %33, %struct.UiNode* %34)
  %36 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %31, %struct.UiNode* %35)
  %37 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %38 = getelementptr inbounds %struct.Ui, %struct.Ui* %37, i32 0, i32 1
  %39 = load %struct.Dirty*, %struct.Dirty** %38, align 8, !tbaa !43
  call void @nish.Dirty.frame(%struct.Dirty* %39)
  %40 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.move(%struct.Input* %40, double 0x4014000000000000, double 0x4014000000000000)
  %41 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.wheel(%struct.Input* %41, double 0x0000000000000000, double 0x4008000000000000)
  %42 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %43 = call i64 @nish_arena_mark()
  %44 = call i8* @flush(%struct.nish_array* %42)
  %45 = call i8* @nish_arena_keep(i64 %43, i8* %44)
  call void @same(i8* bitcast ({ i64, [58 x i8] }* @.str.90 to i8*), i8* %45, i8* bitcast ({ i64, [15 x i8] }* @.str.91 to i8*))
  %46 = load %struct.UiNode*, %struct.UiNode** %outer.addr, align 8
  %47 = call %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* %46, double 0x0000000000000000)
  %48 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.wheel(%struct.Input* %48, double 0x0000000000000000, double 0x4008000000000000)
  %49 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %50 = call i64 @nish_arena_mark()
  %51 = call i8* @flush(%struct.nish_array* %49)
  %52 = call i8* @nish_arena_keep(i64 %50, i8* %51)
  call void @same(i8* bitcast ({ i64, [36 x i8] }* @.str.92 to i8*), i8* %52, i8* bitcast ({ i64, [1 x i8] }* @.str.22 to i8*))
  %53 = load %struct.UiNode*, %struct.UiNode** %outer.addr, align 8
  %54 = call %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* %53, double 0x3FF0000000000000)
  %55 = load %struct.UiNode*, %struct.UiNode** %outer.addr, align 8
  %56 = call %struct.UiNode* @nish.UiNode.pointerEvents(%struct.UiNode* %55, i1 false)
  %57 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.wheel(%struct.Input* %57, double 0x0000000000000000, double 0x4008000000000000)
  %58 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %59 = call i64 @nish_arena_mark()
  %60 = call i8* @flush(%struct.nish_array* %58)
  %61 = call i8* @nish_arena_keep(i64 %59, i8* %60)
  call void @same(i8* bitcast ({ i64, [39 x i8] }* @.str.93 to i8*), i8* %61, i8* bitcast ({ i64, [1 x i8] }* @.str.22 to i8*))
  %62 = load %struct.UiNode*, %struct.UiNode** %outer.addr, align 8
  %63 = call %struct.UiNode* @nish.UiNode.pointerEvents(%struct.UiNode* %62, i1 true)
  %64 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %65 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %64)
  %66 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %65)
  %67 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %66, i32 0)
  %68 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %67, i32 0)
  %69 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %68, i32 20)
  %70 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %69, i32 20)
  store %struct.UiNode* %70, %struct.UiNode** %above.addr, align 8
  %71 = load %struct.UiNode*, %struct.UiNode** %above.addr, align 8
  %72 = load %struct.Store$$Seen*, %struct.Store$$Seen** %store.addr, align 8
  %73 = load %struct.World*, %struct.World** %w.addr, align 8
  %74 = call %struct.Seen* @World.seen(%struct.World* %73, i8* bitcast ({ i64, [6 x i8] }* @.str.94 to i8*))
  %75 = call %struct.Handler* @nish.Store$$Seen.handler(%struct.Store$$Seen* %72, %struct.Seen* %74, i32 5)
  %76 = call %struct.UiNode* @nish.UiNode.onWheel(%struct.UiNode* %71, %struct.Handler* %75)
  %77 = load %struct.UiNode*, %struct.UiNode** %outer.addr, align 8
  %78 = load %struct.UiNode*, %struct.UiNode** %above.addr, align 8
  %79 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %77, %struct.UiNode* %78)
  %80 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %81 = getelementptr inbounds %struct.Ui, %struct.Ui* %80, i32 0, i32 1
  %82 = load %struct.Dirty*, %struct.Dirty** %81, align 8, !tbaa !43
  call void @nish.Dirty.frame(%struct.Dirty* %82)
  %83 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.wheel(%struct.Input* %83, double 0x0000000000000000, double 0x4008000000000000)
  %84 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %85 = call i64 @nish_arena_mark()
  %86 = call i8* @flush(%struct.nish_array* %84)
  %87 = call i8* @nish_arena_keep(i64 %85, i8* %86)
  call void @same(i8* bitcast ({ i64, [65 x i8] }* @.str.95 to i8*), i8* %87, i8* bitcast ({ i64, [15 x i8] }* @.str.96 to i8*))
  %88 = load %struct.UiNode*, %struct.UiNode** %above.addr, align 8
  %89 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %88, i32 100)
  %90 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %91 = getelementptr inbounds %struct.Ui, %struct.Ui* %90, i32 0, i32 1
  %92 = load %struct.Dirty*, %struct.Dirty** %91, align 8, !tbaa !43
  call void @nish.Dirty.frame(%struct.Dirty* %92)
  %93 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.wheel(%struct.Input* %93, double 0x0000000000000000, double 0x4008000000000000)
  %94 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %95 = call i64 @nish_arena_mark()
  %96 = call i8* @flush(%struct.nish_array* %94)
  %97 = call i8* @nish_arena_keep(i64 %95, i8* %96)
  call void @same(i8* bitcast ({ i64, [28 x i8] }* @.str.97 to i8*), i8* %97, i8* bitcast ({ i64, [15 x i8] }* @.str.91 to i8*))
  %98 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.leave(%struct.Input* %98)
  %99 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.wheel(%struct.Input* %99, double 0x0000000000000000, double 0x4008000000000000)
  %100 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %101 = call i64 @nish_arena_mark()
  %102 = call i8* @flush(%struct.nish_array* %100)
  %103 = call i8* @nish_arena_keep(i64 %101, i8* %102)
  call void @same(i8* bitcast ({ i64, [38 x i8] }* @.str.98 to i8*), i8* %103, i8* bitcast ({ i64, [1 x i8] }* @.str.22 to i8*))
  %104 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %104, double 0x4014000000000000, double 0x4014000000000000)
  %105 = load %struct.UiNode*, %struct.UiNode** %inner.addr, align 8
  %106 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %105)
  %107 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %106, i32 0, i32 1
  %108 = load %struct.Signal$bool*, %struct.Signal$bool** %107, align 8, !tbaa !46
  %109 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %108)
  %110 = select i1 %109, i8* bitcast ({ i64, [5 x i8] }* @.str.54 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.55 to i8*)
  %111 = call i8* @nish_str_concat(i8* %110, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*))
  %112 = load %struct.UiNode*, %struct.UiNode** %outer.addr, align 8
  %113 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %112)
  %114 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %113, i32 0, i32 1
  %115 = load %struct.Signal$bool*, %struct.Signal$bool** %114, align 8, !tbaa !46
  %116 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %115)
  %117 = select i1 %116, i8* bitcast ({ i64, [5 x i8] }* @.str.54 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.55 to i8*)
  %118 = call i8* @nish_str_concat(i8* %111, i8* %117)
  call void @same(i8* bitcast ({ i64, [34 x i8] }* @.str.99 to i8*), i8* %118, i8* bitcast ({ i64, [11 x i8] }* @.str.100 to i8*))
  %119 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.release(%struct.Input* %119, double 0x4014000000000000, double 0x4014000000000000)
  %120 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %121 = call i64 @nish_arena_mark()
  %122 = call i8* @flush(%struct.nish_array* %120)
  %123 = call i8* @nish_arena_keep(i64 %121, i8* %122)
  call void @same(i8* bitcast ({ i64, [31 x i8] }* @.str.101 to i8*), i8* %123, i8* bitcast ({ i64, [12 x i8] }* @.str.102 to i8*))
  %124 = load %struct.UiNode*, %struct.UiNode** %inner.addr, align 8
  %125 = load %struct.Store$$Seen*, %struct.Store$$Seen** %store.addr, align 8
  %126 = load %struct.World*, %struct.World** %w.addr, align 8
  %127 = call %struct.Seen* @World.seen(%struct.World* %126, i8* bitcast ({ i64, [6 x i8] }* @.str.103 to i8*))
  %128 = call %struct.Handler* @nish.Store$$Seen.handler(%struct.Store$$Seen* %125, %struct.Seen* %127, i32 3)
  %129 = call %struct.UiNode* @nish.UiNode.onPointerUp(%struct.UiNode* %124, %struct.Handler* %128)
  %130 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %130, double 0x4014000000000000, double 0x4014000000000000)
  %131 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.release(%struct.Input* %131, double 0x4014000000000000, double 0x4014000000000000)
  %132 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %133 = call i64 @nish_arena_mark()
  %134 = call i8* @flush(%struct.nish_array* %132)
  %135 = call i8* @nish_arena_keep(i64 %133, i8* %134)
  call void @same(i8* bitcast ({ i64, [56 x i8] }* @.str.104 to i8*), i8* %135, i8* bitcast ({ i64, [22 x i8] }* @.str.105 to i8*))
  %136 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %137 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %136)
  %138 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %137, i32 40)
  %139 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %138, i32 20)
  store %struct.UiNode* %139, %struct.UiNode** %other.addr, align 8
  %140 = load %struct.UiNode*, %struct.UiNode** %outer.addr, align 8
  %141 = load %struct.UiNode*, %struct.UiNode** %other.addr, align 8
  %142 = load %struct.Store$$Seen*, %struct.Store$$Seen** %store.addr, align 8
  %143 = load %struct.World*, %struct.World** %w.addr, align 8
  %144 = call %struct.Seen* @World.seen(%struct.World* %143, i8* bitcast ({ i64, [6 x i8] }* @.str.106 to i8*))
  %145 = call %struct.Handler* @nish.Store$$Seen.handler(%struct.Store$$Seen* %142, %struct.Seen* %144, i32 4)
  %146 = call %struct.UiNode* @nish.UiNode.onPointerMove(%struct.UiNode* %141, %struct.Handler* %145)
  %147 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %140, %struct.UiNode* %146)
  %148 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %149 = getelementptr inbounds %struct.Ui, %struct.Ui* %148, i32 0, i32 1
  %150 = load %struct.Dirty*, %struct.Dirty** %149, align 8, !tbaa !43
  call void @nish.Dirty.frame(%struct.Dirty* %150)
  %151 = load %struct.UiNode*, %struct.UiNode** %other.addr, align 8
  %152 = call double @nish.UiNode.y(%struct.UiNode* %151)
  %153 = fadd double %152, 0x4014000000000000
  store double %153, double* %y.addr, align 8
  %154 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %155 = load double, double* %y.addr, align 8
  call void @nish.Input.press(%struct.Input* %154, double 0x4014000000000000, double %155)
  %156 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %157 = load double, double* %y.addr, align 8
  call void @nish.Input.move(%struct.Input* %156, double 0x4059000000000000, double %157)
  %158 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %159 = load double, double* %y.addr, align 8
  call void @nish.Input.release(%struct.Input* %158, double 0x4059000000000000, double %159)
  %160 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %161 = call i64 @nish_arena_mark()
  %162 = call i8* @flush(%struct.nish_array* %160)
  %163 = call i8* @nish_arena_keep(i64 %161, i8* %162)
  %164 = load double, double* %y.addr, align 8
  %165 = call i8* @nish_str_from_f64(double %164)
  %166 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.108 to i8*), i8* %165)
  call void @same(i8* bitcast ({ i64, [38 x i8] }* @.str.107 to i8*), i8* %163, i8* %166)
  ret void
}

define internal void @checkTrees() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %input.addr = alloca %struct.Input*, align 8
  %log.addr = alloca %struct.nish_array*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 3
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !40
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = getelementptr inbounds %struct.World, %struct.World* %3, i32 0, i32 4
  %5 = load %struct.nish_array*, %struct.nish_array** %4, align 8, !tbaa !37
  store %struct.nish_array* %5, %struct.nish_array** %log.addr, align 8
  %6 = load %struct.World*, %struct.World** %w.addr, align 8
  %7 = getelementptr inbounds %struct.World, %struct.World* %6, i32 0, i32 1
  %8 = load %struct.Ui*, %struct.Ui** %7, align 8, !tbaa !38
  store %struct.Ui* %8, %struct.Ui** %ui.addr, align 8
  %9 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %10 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %9)
  %11 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %10, i32 200)
  %12 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %11, i32 100)
  %13 = load %struct.World*, %struct.World** %w.addr, align 8
  %14 = call %struct.UiNode* @World.box(%struct.World* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*), i32 10, i32 10)
  %15 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %12, %struct.UiNode* %14)
  %16 = load %struct.World*, %struct.World** %w.addr, align 8
  %17 = call %struct.UiNode* @World.box(%struct.World* %16, i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*), i32 150, i32 10)
  %18 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %15, %struct.UiNode* %17)
  %19 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %20 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %19)
  %21 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %20, i32 100)
  %22 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %21, i32 100)
  %23 = load %struct.World*, %struct.World** %w.addr, align 8
  %24 = call %struct.UiNode* @World.box(%struct.World* %23, i8* bitcast ({ i64, [2 x i8] }* @.str.109 to i8*), i32 10, i32 10)
  %25 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %22, %struct.UiNode* %24)
  %26 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %27 = getelementptr inbounds %struct.Ui, %struct.Ui* %26, i32 0, i32 1
  %28 = load %struct.Dirty*, %struct.Dirty** %27, align 8, !tbaa !43
  call void @nish.Dirty.frame(%struct.Dirty* %28)
  %29 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %29, double 0x402E000000000000, double 0x402E000000000000)
  %30 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.release(%struct.Input* %30, double 0x402E000000000000, double 0x402E000000000000)
  %31 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %32 = call i64 @nish_arena_mark()
  %33 = call i8* @flush(%struct.nish_array* %31)
  %34 = call i8* @nish_arena_keep(i64 %32, i8* %33)
  call void @same(i8* bitcast ({ i64, [32 x i8] }* @.str.110 to i8*), i8* %34, i8* bitcast ({ i64, [28 x i8] }* @.str.111 to i8*))
  %35 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %35, double 0x4063600000000000, double 0x402E000000000000)
  %36 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.release(%struct.Input* %36, double 0x4063600000000000, double 0x402E000000000000)
  %37 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %38 = call i64 @nish_arena_mark()
  %39 = call i8* @flush(%struct.nish_array* %37)
  %40 = call i8* @nish_arena_keep(i64 %38, i8* %39)
  call void @same(i8* bitcast ({ i64, [38 x i8] }* @.str.112 to i8*), i8* %40, i8* bitcast ({ i64, [29 x i8] }* @.str.113 to i8*))
  ret void
}

define internal void @checkRecord() #0 {
entry:
  %pattern.16025.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %input.addr = alloca %struct.Input*, align 8
  %event.addr = alloca %struct.UiEvent*, align 8
  %e.addr = alloca %struct.TermEvent*, align 8
  %TermEvent.obj = alloca %struct.TermEvent, align 8
  %k.addr = alloca %struct.TermEvent*, align 8
  %TermEvent.obj.1 = alloca %struct.TermEvent, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %pattern.16025.addr, align 8
  %0 = load %struct.World*, %struct.World** %pattern.16025.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 3
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !40
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %4 = getelementptr inbounds %struct.Input, %struct.Input* %3, i32 0, i32 1
  %5 = load %struct.UiEvent*, %struct.UiEvent** %4, align 8, !tbaa !62
  store %struct.UiEvent* %5, %struct.UiEvent** %event.addr, align 8
  call void @nish.TermEvent.constructor(%struct.TermEvent* %TermEvent.obj, i32 2)
  store %struct.TermEvent* %TermEvent.obj, %struct.TermEvent** %e.addr, align 8
  %6 = load %struct.TermEvent*, %struct.TermEvent** %e.addr, align 8
  %7 = getelementptr inbounds %struct.TermEvent, %struct.TermEvent* %6, i32 0, i32 3
  store i32 1, i32* %7, align 4, !tbaa !63
  %8 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %9 = load %struct.TermEvent*, %struct.TermEvent** %e.addr, align 8
  call void @mouse(%struct.Input* %8, %struct.TermEvent* %9, i32 1, i32 1, i32 5, i32 5)
  %10 = load %struct.UiEvent*, %struct.UiEvent** %event.addr, align 8
  %11 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %10, i32 0, i32 7
  %12 = load i32, i32* %11, align 4, !tbaa !64
  %13 = icmp eq i32 %12, 1
  br i1 %13, label %land.rhs, label %land.end

land.rhs:
  %14 = load %struct.UiEvent*, %struct.UiEvent** %event.addr, align 8
  %15 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %14, i32 0, i32 6
  %16 = load i32, i32* %15, align 4, !tbaa !25
  %17 = icmp eq i32 %16, 1
  br label %land.end

land.end:
  %18 = phi i1 [ false, %entry ], [ %17, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.114 to i8*), i1 %18)
  %19 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.wheel(%struct.Input* %19, double 0x4008000000000000, double 0x4010000000000000)
  %20 = load %struct.UiEvent*, %struct.UiEvent** %event.addr, align 8
  %21 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %20, i32 0, i32 6
  %22 = load i32, i32* %21, align 4, !tbaa !25
  %23 = icmp eq i32 %22, 0
  br i1 %23, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %24 = load %struct.UiEvent*, %struct.UiEvent** %event.addr, align 8
  %25 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %24, i32 0, i32 2
  %26 = load double, double* %25, align 8, !tbaa !28
  %27 = fcmp oeq double %26, 0x4008000000000000
  br label %land.end.2

land.end.2:
  %28 = phi i1 [ false, %land.end ], [ %27, %land.rhs.2 ]
  br i1 %28, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %29 = load %struct.UiEvent*, %struct.UiEvent** %event.addr, align 8
  %30 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %29, i32 0, i32 3
  %31 = load double, double* %30, align 8, !tbaa !29
  %32 = fcmp oeq double %31, 0x4010000000000000
  br label %land.end.1

land.end.1:
  %33 = phi i1 [ false, %land.end.2 ], [ %32, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [22 x i8] }* @.str.115 to i8*), i1 %33)
  call void @nish.TermEvent.constructor(%struct.TermEvent* %TermEvent.obj.1, i32 1)
  store %struct.TermEvent* %TermEvent.obj.1, %struct.TermEvent** %k.addr, align 8
  %34 = load %struct.TermEvent*, %struct.TermEvent** %k.addr, align 8
  %35 = getelementptr inbounds %struct.TermEvent, %struct.TermEvent* %34, i32 0, i32 4
  store i32 1, i32* %35, align 4, !tbaa !31
  %36 = load %struct.TermEvent*, %struct.TermEvent** %k.addr, align 8
  %37 = getelementptr inbounds %struct.TermEvent, %struct.TermEvent* %36, i32 0, i32 1
  store i32 1, i32* %37, align 4, !tbaa !65
  %38 = load %struct.TermEvent*, %struct.TermEvent** %k.addr, align 8
  %39 = getelementptr inbounds %struct.TermEvent, %struct.TermEvent* %38, i32 0, i32 2
  store i32 120, i32* %39, align 4, !tbaa !66
  %40 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %41 = load %struct.TermEvent*, %struct.TermEvent** %k.addr, align 8
  call void @nish.Input.take(%struct.Input* %40, %struct.TermEvent* %41)
  %42 = load %struct.UiEvent*, %struct.UiEvent** %event.addr, align 8
  %43 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %42, i32 0, i32 2
  %44 = load double, double* %43, align 8, !tbaa !28
  %45 = fcmp oeq double %44, 0x0000000000000000
  br i1 %45, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %46 = load %struct.UiEvent*, %struct.UiEvent** %event.addr, align 8
  %47 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %46, i32 0, i32 3
  %48 = load double, double* %47, align 8, !tbaa !29
  %49 = fcmp oeq double %48, 0x0000000000000000
  br label %land.end.4

land.end.4:
  %50 = phi i1 [ false, %land.end.1 ], [ %49, %land.rhs.4 ]
  br i1 %50, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %51 = load %struct.UiEvent*, %struct.UiEvent** %event.addr, align 8
  %52 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %51, i32 0, i32 9
  %53 = load i32, i32* %52, align 4, !tbaa !67
  %54 = icmp eq i32 %53, 120
  br label %land.end.3

land.end.3:
  %55 = phi i1 [ false, %land.end.4 ], [ %54, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [19 x i8] }* @.str.116 to i8*), i1 %55)
  %56 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.move(%struct.Input* %56, double 0x4014000000000000, double 0x4014000000000000)
  %57 = load %struct.UiEvent*, %struct.UiEvent** %event.addr, align 8
  %58 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %57, i32 0, i32 8
  %59 = load i32, i32* %58, align 4, !tbaa !68
  %60 = icmp eq i32 %59, 0
  br i1 %60, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %61 = load %struct.UiEvent*, %struct.UiEvent** %event.addr, align 8
  %62 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %61, i32 0, i32 9
  %63 = load i32, i32* %62, align 4, !tbaa !67
  %64 = icmp eq i32 %63, 0
  br label %land.end.6

land.end.6:
  %65 = phi i1 [ false, %land.end.3 ], [ %64, %land.rhs.6 ]
  br i1 %65, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %66 = load %struct.UiEvent*, %struct.UiEvent** %event.addr, align 8
  %67 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %66, i32 0, i32 7
  %68 = load i32, i32* %67, align 4, !tbaa !64
  %69 = icmp eq i32 %68, 0
  br label %land.end.5

land.end.5:
  %70 = phi i1 [ false, %land.end.6 ], [ %69, %land.rhs.5 ]
  call void @expect(i8* bitcast ({ i64, [18 x i8] }* @.str.117 to i8*), i1 %70)
  ret void
}

define internal void @checkPixels() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %input.addr = alloca %struct.Input*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %box.addr = alloca %struct.UiNode*, align 8
  %wide.addr = alloca %struct.UiNode*, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 3
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !40
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = getelementptr inbounds %struct.World, %struct.World* %3, i32 0, i32 1
  %5 = load %struct.Ui*, %struct.Ui** %4, align 8, !tbaa !38
  store %struct.Ui* %5, %struct.Ui** %ui.addr, align 8
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %6, i32 100, i32 50, double 0x3FF4000000000000)
  %7 = load %struct.World*, %struct.World** %w.addr, align 8
  %8 = call %struct.UiNode* @World.box(%struct.World* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*), i32 9, i32 9)
  store %struct.UiNode* %8, %struct.UiNode** %box.addr, align 8
  %9 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %10 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %9)
  %11 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %10)
  %12 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %11, i32 -20)
  %13 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %12, i32 20)
  %14 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %13, i32 200)
  %15 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %14, i32 100)
  store %struct.UiNode* %15, %struct.UiNode** %wide.addr, align 8
  %16 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %17 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %16)
  %18 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %17, i32 100)
  %19 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %18, i32 50)
  %20 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %21 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %19, %struct.UiNode* %20)
  %22 = load %struct.UiNode*, %struct.UiNode** %wide.addr, align 8
  %23 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %21, %struct.UiNode* %22)
  %24 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %25 = getelementptr inbounds %struct.Ui, %struct.Ui* %24, i32 0, i32 1
  %26 = load %struct.Dirty*, %struct.Dirty** %25, align 8, !tbaa !43
  call void @nish.Dirty.frame(%struct.Dirty* %26)
  %27 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %28 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %29 = call i1 @finds(%struct.Input* %27, i32 11, i32 11, %struct.UiNode* %28)
  call void @expect(i8* bitcast ({ i64, [39 x i8] }* @.str.118 to i8*), i1 %29)
  %30 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %31 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %32 = call i1 @finds(%struct.Input* %30, i32 10, i32 11, %struct.UiNode* %31)
  %33 = xor i1 %32, true
  br i1 %33, label %land.rhs, label %land.end

land.rhs:
  %34 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %35 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %36 = call i1 @finds(%struct.Input* %34, i32 11, i32 10, %struct.UiNode* %35)
  %37 = xor i1 %36, true
  br label %land.end

land.end:
  %38 = phi i1 [ false, %entry ], [ %37, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [31 x i8] }* @.str.119 to i8*), i1 %38)
  %39 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %40 = load %struct.UiNode*, %struct.UiNode** %wide.addr, align 8
  %41 = call i1 @finds(%struct.Input* %39, i32 124, i32 61, %struct.UiNode* %40)
  call void @expect(i8* bitcast ({ i64, [38 x i8] }* @.str.120 to i8*), i1 %41)
  %42 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %43 = call %struct.UiNode* @nish.Input.hit(%struct.Input* %42, double 0x405F400000000000, double 0x4044000000000000)
  %44 = icmp eq %struct.UiNode* %43, null
  br i1 %44, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %45 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %46 = call %struct.UiNode* @nish.Input.hit(%struct.Input* %45, double 0x4049000000000000, double 0x404F800000000000)
  %47 = icmp eq %struct.UiNode* %46, null
  br label %land.end.1

land.end.1:
  %48 = phi i1 [ false, %land.end ], [ %47, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [36 x i8] }* @.str.121 to i8*), i1 %48)
  %49 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %50 = fneg double 0x3FF0000000000000
  %51 = call %struct.UiNode* @nish.Input.hit(%struct.Input* %49, double %50, double 0x4044000000000000)
  %52 = icmp eq %struct.UiNode* %51, null
  call void @expect(i8* bitcast ({ i64, [25 x i8] }* @.str.122 to i8*), i1 %52)
  ret void
}

define internal void @checkEdges() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %input.addr = alloca %struct.Input*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %box.addr = alloca %struct.UiNode*, align 8
  %wrong.addr = alloca i32, align 4
  %x.addr = alloca i32, align 4
  %near.addr = alloca i32, align 4
  %far.addr = alloca i32, align 4
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 3
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !40
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = getelementptr inbounds %struct.World, %struct.World* %3, i32 0, i32 1
  %5 = load %struct.Ui*, %struct.Ui** %4, align 8, !tbaa !38
  store %struct.Ui* %5, %struct.Ui** %ui.addr, align 8
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %6, i32 200, i32 50, double 0x3FF199999999999A)
  %7 = load %struct.World*, %struct.World** %w.addr, align 8
  %8 = call %struct.UiNode* @World.box(%struct.World* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*), i32 0, i32 0)
  store %struct.UiNode* %8, %struct.UiNode** %box.addr, align 8
  %9 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %10 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %9)
  %11 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %10, i32 200)
  %12 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %11, i32 50)
  %13 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %14 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %12, %struct.UiNode* %13)
  store i32 0, i32* %wrong.addr, align 4
  store i32 0, i32* %x.addr, align 4
  br label %for.cond

for.cond:
  %15 = load i32, i32* %x.addr, align 4
  %16 = icmp slt i32 %15, 100
  br i1 %16, label %for.body, label %for.end

for.body:
  %17 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %18 = load i32, i32* %x.addr, align 4
  %19 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %17, i32 %18)
  %20 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %21 = getelementptr inbounds %struct.Ui, %struct.Ui* %20, i32 0, i32 1
  %22 = load %struct.Dirty*, %struct.Dirty** %21, align 8, !tbaa !43
  call void @nish.Dirty.frame(%struct.Dirty* %22)
  %23 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %24 = call double @nish.UiNode.x(%struct.UiNode* %23)
  %25 = fmul double %24, 0x3FF199999999999A
  %26 = call double @nish_floor(double %25)
  %27 = fsub double %25, %26
  %28 = fcmp oge double %27, 0x3FE0000000000000
  %29 = fadd double %26, 0x3FF0000000000000
  %30 = select i1 %28, double %29, double %26
  %31 = call double @llvm.copysign.f64(double %30, double %25)
  %32 = call i32 @llvm.fptosi.sat.i32.f64(double %31)
  store i32 %32, i32* %near.addr, align 4
  %33 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %34 = call double @nish.UiNode.x(%struct.UiNode* %33)
  %35 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %36 = call double @nish.UiNode.w(%struct.UiNode* %35)
  %37 = fadd double %34, %36
  %38 = fmul double %37, 0x3FF199999999999A
  %39 = call double @nish_floor(double %38)
  %40 = fsub double %38, %39
  %41 = fcmp oge double %40, 0x3FE0000000000000
  %42 = fadd double %39, 0x3FF0000000000000
  %43 = select i1 %41, double %42, double %39
  %44 = call double @llvm.copysign.f64(double %43, double %38)
  %45 = call i32 @llvm.fptosi.sat.i32.f64(double %44)
  store i32 %45, i32* %far.addr, align 4
  %46 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %47 = load i32, i32* %near.addr, align 4
  %48 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %49 = call i1 @finds(%struct.Input* %46, i32 %47, i32 5, %struct.UiNode* %48)
  %50 = xor i1 %49, true
  br i1 %50, label %lor.end, label %lor.rhs

lor.rhs:
  %51 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %52 = load i32, i32* %near.addr, align 4
  %53 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %52, i32 1)
  %54 = extractvalue { i32, i1 } %53, 0
  %55 = extractvalue { i32, i1 } %53, 1
  br i1 %55, label %ovf.fail, label %ovf.ok

ovf.ok:
  %56 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %57 = call i1 @finds(%struct.Input* %51, i32 %54, i32 5, %struct.UiNode* %56)
  br label %lor.end

lor.end:
  %58 = phi i1 [ true, %for.body ], [ %57, %ovf.ok ]
  br i1 %58, label %if.then, label %if.end

if.then:
  %59 = load i32, i32* %wrong.addr, align 4
  %60 = add nsw i32 %59, 1
  store i32 %60, i32* %wrong.addr, align 4
  br label %if.end

if.end:
  %61 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %62 = load i32, i32* %far.addr, align 4
  %63 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %62, i32 1)
  %64 = extractvalue { i32, i1 } %63, 0
  %65 = extractvalue { i32, i1 } %63, 1
  br i1 %65, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %66 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %67 = call i1 @finds(%struct.Input* %61, i32 %64, i32 5, %struct.UiNode* %66)
  %68 = xor i1 %67, true
  br i1 %68, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %69 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %70 = load i32, i32* %far.addr, align 4
  %71 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %72 = call i1 @finds(%struct.Input* %69, i32 %70, i32 5, %struct.UiNode* %71)
  br label %lor.end.1

lor.end.1:
  %73 = phi i1 [ true, %ovf.ok.1 ], [ %72, %lor.rhs.1 ]
  br i1 %73, label %if.then.1, label %if.end.1

if.then.1:
  %74 = load i32, i32* %wrong.addr, align 4
  %75 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %74, i32 1)
  %76 = extractvalue { i32, i1 } %75, 0
  %77 = extractvalue { i32, i1 } %75, 1
  br i1 %77, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %76, i32* %wrong.addr, align 4
  br label %if.end.1

if.end.1:
  br label %for.inc

for.inc:
  %78 = load i32, i32* %x.addr, align 4
  %79 = add nsw i32 %78, 1
  store i32 %79, i32* %x.addr, align 4
  br label %for.cond

for.end:
  %80 = load i32, i32* %wrong.addr, align 4
  %81 = icmp eq i32 %80, 0
  call void @expect(i8* bitcast ({ i64, [56 x i8] }* @.str.123 to i8*), i1 %81)
  ret void

ovf.fail:
  %ovf.op = phi i32 [ 1, %lor.rhs ], [ 1, %if.end ], [ 0, %if.then.1 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal void @checkAllocates() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %input.addr = alloca %struct.Input*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %c.addr = alloca %struct.Seen*, align 8
  %h.addr = alloca %struct.Handler*, align 8
  %a.addr = alloca %struct.UiNode*, align 8
  %e.addr = alloca %struct.TermEvent*, align 8
  %TermEvent.obj = alloca %struct.TermEvent, align 8
  %before.addr = alloca i64, align 8
  %i.addr = alloca i32, align 4
  %after.addr = alloca i64, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 3
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !40
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = getelementptr inbounds %struct.World, %struct.World* %3, i32 0, i32 1
  %5 = load %struct.Ui*, %struct.Ui** %4, align 8, !tbaa !38
  store %struct.Ui* %5, %struct.Ui** %ui.addr, align 8
  %6 = load %struct.World*, %struct.World** %w.addr, align 8
  %7 = call %struct.Seen* @World.seen(%struct.World* %6, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*))
  store %struct.Seen* %7, %struct.Seen** %c.addr, align 8
  %8 = load %struct.World*, %struct.World** %w.addr, align 8
  %9 = getelementptr inbounds %struct.World, %struct.World* %8, i32 0, i32 2
  %10 = load %struct.Store$$Seen*, %struct.Store$$Seen** %9, align 8, !tbaa !39
  %11 = load %struct.Seen*, %struct.Seen** %c.addr, align 8
  %12 = call %struct.Handler* @nish.Store$$Seen.handler(%struct.Store$$Seen* %10, %struct.Seen* %11, i32 6)
  store %struct.Handler* %12, %struct.Handler** %h.addr, align 8
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %13)
  %15 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %14, i32 40)
  %16 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %15, i32 20)
  %17 = load %struct.Handler*, %struct.Handler** %h.addr, align 8
  %18 = call %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* %16, %struct.Handler* %17)
  %19 = load %struct.Handler*, %struct.Handler** %h.addr, align 8
  %20 = call %struct.UiNode* @nish.UiNode.onPointerDown(%struct.UiNode* %18, %struct.Handler* %19)
  %21 = load %struct.Handler*, %struct.Handler** %h.addr, align 8
  %22 = call %struct.UiNode* @nish.UiNode.onPointerMove(%struct.UiNode* %20, %struct.Handler* %21)
  %23 = load %struct.Handler*, %struct.Handler** %h.addr, align 8
  %24 = call %struct.UiNode* @nish.UiNode.onWheel(%struct.UiNode* %22, %struct.Handler* %23)
  store %struct.UiNode* %24, %struct.UiNode** %a.addr, align 8
  %25 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %26 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %25)
  %27 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %28 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %27)
  %29 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %28, i32 200)
  %30 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %29, i32 100)
  %31 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %32 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %30, %struct.UiNode* %31)
  %33 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %34 = getelementptr inbounds %struct.Ui, %struct.Ui* %33, i32 0, i32 1
  %35 = load %struct.Dirty*, %struct.Dirty** %34, align 8, !tbaa !43
  call void @nish.Dirty.frame(%struct.Dirty* %35)
  call void @nish.TermEvent.constructor(%struct.TermEvent* %TermEvent.obj, i32 2)
  store %struct.TermEvent* %TermEvent.obj, %struct.TermEvent** %e.addr, align 8
  %36 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %37 = load %struct.TermEvent*, %struct.TermEvent** %e.addr, align 8
  call void @mouse(%struct.Input* %36, %struct.TermEvent* %37, i32 1, i32 1, i32 5, i32 5)
  %38 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %39 = load %struct.TermEvent*, %struct.TermEvent** %e.addr, align 8
  call void @mouse(%struct.Input* %38, %struct.TermEvent* %39, i32 3, i32 1, i32 5, i32 5)
  %40 = load %struct.Seen*, %struct.Seen** %c.addr, align 8
  %41 = getelementptr inbounds %struct.Seen, %struct.Seen* %40, i32 0, i32 3
  %42 = load %struct.Signal$i32*, %struct.Signal$i32** %41, align 8, !tbaa !18
  %43 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %42, i32 0)
  %44 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.wheel(%struct.Input* %44, double 0x0000000000000000, double 0x3FF0000000000000)
  %45 = load %struct.Seen*, %struct.Seen** %c.addr, align 8
  %46 = getelementptr inbounds %struct.Seen, %struct.Seen* %45, i32 0, i32 3
  %47 = load %struct.Signal$i32*, %struct.Signal$i32** %46, align 8, !tbaa !18
  %48 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %47)
  %49 = icmp eq i32 %48, 1
  call void @expect(i8* bitcast ({ i64, [30 x i8] }* @.str.124 to i8*), i1 %49)
  %50 = call i64 @nish_arena_used()
  store i64 %50, i64* %before.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %51 = load i32, i32* %i.addr, align 4
  %52 = icmp slt i32 %51, 2000
  br i1 %52, label %for.body, label %for.end

for.body:
  %53 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %54 = load %struct.TermEvent*, %struct.TermEvent** %e.addr, align 8
  call void @mouse(%struct.Input* %53, %struct.TermEvent* %54, i32 4, i32 0, i32 5, i32 5)
  %55 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %56 = load %struct.TermEvent*, %struct.TermEvent** %e.addr, align 8
  call void @mouse(%struct.Input* %55, %struct.TermEvent* %56, i32 1, i32 1, i32 5, i32 5)
  %57 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %58 = load %struct.TermEvent*, %struct.TermEvent** %e.addr, align 8
  call void @mouse(%struct.Input* %57, %struct.TermEvent* %58, i32 3, i32 1, i32 6, i32 6)
  %59 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.wheel(%struct.Input* %59, double 0x0000000000000000, double 0x3FF0000000000000)
  %60 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %61 = load %struct.TermEvent*, %struct.TermEvent** %e.addr, align 8
  call void @mouse(%struct.Input* %60, %struct.TermEvent* %61, i32 4, i32 0, i32 150, i32 80)
  br label %for.inc

for.inc:
  %62 = load i32, i32* %i.addr, align 4
  %63 = add nsw i32 %62, 1
  store i32 %63, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %64 = call i64 @nish_arena_used()
  store i64 %64, i64* %after.addr, align 8
  %65 = load i64, i64* %after.addr, align 8
  %66 = load i64, i64* %before.addr, align 8
  %67 = icmp eq i64 %65, %66
  call void @expect(i8* bitcast ({ i64, [31 x i8] }* @.str.125 to i8*), i1 %67)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %0 = call i8* @nish_alloc_struct(i64 32)
  %1 = bitcast i8* %0 to %struct.Suite*
  call void @nish.Suite.constructor(%struct.Suite* %1, i8* bitcast ({ i64, [17 x i8] }* @.str.126 to i8*))
  store %struct.Suite* %1, %struct.Suite** %t.addr, align 8
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_SUITE, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = bitcast i8* %4 to %struct.Suite**
  %6 = getelementptr inbounds %struct.Suite*, %struct.Suite** %5, i64 0
  store %struct.Suite* %2, %struct.Suite** %6, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  call void @checkClick()
  call void @checkHit()
  call void @checkScale()
  call void @checkStates()
  call void @checkOwners()
  call void @checkFirstAsk()
  call void @checkAtOnce()
  call void @checkAround()
  call void @checkTrees()
  call void @checkRecord()
  call void @checkPixels()
  call void @checkEdges()
  call void @checkAllocates()
  %7 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %8 = call i32 @nish.Suite.done(%struct.Suite* %7)
  ret i32 %8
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
attributes #7 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #8 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!69, !70, !71, !72, !73}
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
!14 = !{!"Seen", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24}
!15 = !{!14, !13, i64 0}
!16 = !{!14, !13, i64 8}
!17 = !{!14, !13, i64 16}
!18 = !{!14, !13, i64 24}
!19 = !{!9, !7, i64 0}
!20 = !{!9, !7, i64 8}
!21 = !{!"double", !6, i64 0}
!22 = !{!"i32", !6, i64 0}
!23 = !{!"i1", !6, i64 0}
!24 = !{!"UiEvent", !21, i64 0, !21, i64 8, !21, i64 16, !21, i64 24, !21, i64 32, !21, i64 40, !22, i64 48, !22, i64 52, !22, i64 56, !22, i64 60, !22, i64 64, !23, i64 68}
!25 = !{!24, !22, i64 48}
!26 = !{!24, !21, i64 0}
!27 = !{!24, !21, i64 8}
!28 = !{!24, !21, i64 16}
!29 = !{!24, !21, i64 24}
!30 = !{!"TermEvent", !22, i64 0, !22, i64 4, !22, i64 8, !22, i64 12, !22, i64 16, !22, i64 20, !22, i64 24, !22, i64 28, !22, i64 32, !22, i64 36, !13, i64 40, !22, i64 48, !22, i64 52, !22, i64 56, !22, i64 60, !13, i64 64, !23, i64 72}
!31 = !{!30, !22, i64 16}
!32 = !{!30, !22, i64 20}
!33 = !{!30, !22, i64 32}
!34 = !{!30, !22, i64 36}
!35 = !{!"World", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32}
!36 = !{!35, !13, i64 0}
!37 = !{!35, !13, i64 32}
!38 = !{!35, !13, i64 8}
!39 = !{!35, !13, i64 16}
!40 = !{!35, !13, i64 24}
!41 = !{!"Ui", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !22, i64 64, !22, i64 68, !21, i64 72, !23, i64 80, !13, i64 88, !13, i64 96, !13, i64 104, !13, i64 112, !13, i64 120, !13, i64 128, !13, i64 136, !13, i64 144, !13, i64 152}
!42 = !{!41, !13, i64 88}
!43 = !{!41, !13, i64 8}
!44 = !{!"NodeStates", !13, i64 0, !13, i64 8, !13, i64 16}
!45 = !{!44, !13, i64 0}
!46 = !{!44, !13, i64 8}
!47 = !{!30, !23, i64 72}
!48 = !{!"Pair", !13, i64 0, !13, i64 8, !22, i64 16}
!49 = !{!48, !22, i64 16}
!50 = !{!48, !13, i64 0}
!51 = !{!48, !13, i64 8}
!52 = !{!"Signal$bool", !13, i64 0}
!53 = !{!52, !13, i64 0}
!54 = !{!"Asker", !13, i64 0, !13, i64 8, !21, i64 16}
!55 = !{!54, !21, i64 16}
!56 = !{!54, !13, i64 0}
!57 = !{!54, !13, i64 8}
!58 = !{!"UiNode", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !13, i64 64, !21, i64 72, !22, i64 80, !22, i64 84, !13, i64 88, !13, i64 96, !22, i64 104, !22, i64 108, !22, i64 112, !22, i64 116, !22, i64 120, !22, i64 124, !22, i64 128, !22, i64 132, !22, i64 136, !21, i64 144, !21, i64 152, !22, i64 160, !22, i64 164, !22, i64 168, !22, i64 172, !23, i64 176, !23, i64 177, !23, i64 178, !23, i64 179, !23, i64 180, !23, i64 181}
!59 = !{!58, !22, i64 132}
!60 = !{!58, !22, i64 84}
!61 = !{!"Input", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !21, i64 40, !21, i64 48, !13, i64 56, !21, i64 64, !21, i64 72, !13, i64 80, !22, i64 88, !23, i64 92, !13, i64 96}
!62 = !{!61, !13, i64 8}
!63 = !{!30, !22, i64 12}
!64 = !{!24, !22, i64 52}
!65 = !{!30, !22, i64 4}
!66 = !{!30, !22, i64 8}
!67 = !{!24, !22, i64 60}
!68 = !{!24, !22, i64 56}
!69 = !{i32 8, !"cf-protection-branch", i32 1}
!70 = !{i32 8, !"cf-protection-return", i32 1}
!71 = !{i32 8, !"branch-target-enforcement", i32 1}
!72 = !{i32 8, !"sign-return-address", i32 1}
!73 = !{i32 4, !"probe-stack", !"inline-asm"}
