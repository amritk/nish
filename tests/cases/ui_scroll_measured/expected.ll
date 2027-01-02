%struct.Page = type { %struct.Rt*, %struct.Ui*, %struct.Input*, %struct.Signal$i32*, %struct.VirtualList* }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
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
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.Scope = type { %struct.Rt*, i32, i32 }
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.Signal$f64 = type { %struct.Ref$f64* }
%struct.Scroll = type { %struct.UiNode*, %struct.Signal$f64*, %struct.Signal$f64*, %struct.UiNode*, %struct.Axis*, %struct.Axis*, %struct.Handler*, double, double, double }
%struct.Heights = type { double, %struct.nish_array*, i32 }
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
@nish_storage_0_MORE.data = global [1 x %struct.Signal$i32*] zeroinitializer, align 16
@nish_storage_0_MORE = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Signal$i32*]* @nish_storage_0_MORE.data to i8*) }, align 8
@nish_storage_0_FLAT.data = global [1 x i32] zeroinitializer, align 16
@nish_storage_0_FLAT = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x i32]* @nish_storage_0_FLAT.data to i8*) }, align 8
@nish_storage_0_TO.data = global [1 x double] zeroinitializer, align 16
@nish_storage_0_TO = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x double]* @nish_storage_0_TO.data to i8*) }, align 8
@nish_storage_0_Y.data = global [1 x %struct.Signal$f64*] zeroinitializer, align 16
@nish_storage_0_Y = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Signal$f64*]* @nish_storage_0_Y.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"-\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"the first frame has the heights that were measured\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"0-3\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"and no gap\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"further down\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"5-8\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"the items that were measured say where it is\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"and how high all are\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"the next frame has nothing to lay out\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a jump finds rows to fill the view\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [66 x i8] } { i64 65, [66 x i8] c"what is in view moves by the wheel, and by no height that came in\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"all the way\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"a row that grows in view leaves the first where it was\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"and moves what is below\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"End is at the last item\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"and fewer items at their last\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"none show none\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"-1--1\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"and two both\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"0-1\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"which is all there is\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"the most items there can be\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"NaN is the start\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"scrollToIndex puts the item at the top\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"and one above it\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"where it stays\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"the last one is at the end\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"from which the wheel goes on\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"a step takes nothing from the arena\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"and makes no row and no node\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"an item near the end is at the top once the last one is measured\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [56 x i8] } { i64 55, [56 x i8] c"a list whose items were all seen is as high as they are\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [63 x i8] } { i64 62, [63 x i8] c"and stays so while the view changes and rows go to other items\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [66 x i8] } { i64 65, [66 x i8] c"a row that got its item after the layout has no height for it yet\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"rows of 10 fill a view of 1000 in one frame\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"and rows of 40 one of 2000\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"and rows of 77 one of 1000\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"a glide goes on while the heights come in\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"and one the other way, with those above\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"scrollToIndex ends it on the item\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"and a write to the signal where it says\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"the second in view has a row\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"lower rows take more of them\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"and one in view stays on its item\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"with the focus\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"an estimate below 1 is 1\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"and the rows are right\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"rows with no height count as 1 high\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"0-9\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"until they have one\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"Tab brings every item into view, whole\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"ui_scroll_measured\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @nish.Rt.constructor(%struct.Rt* noundef nonnull noalias align 8 dereferenceable(288) nocapture) #0
declare void @nish.Rt.addColumns(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.Rt.addStore(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.claim(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef i32 @nish.Rt.freeListOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Rt.node(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.Rt.slotOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef i32 @nish.Rt.kindOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef i32 @nish.Rt.storeOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef i32 @nish.Rt.genOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare void @nish.Rt.adopt(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Rt.canChange(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #1
declare noundef zeroext i1 @nish.Rt.computing(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #1
declare noundef zeroext i1 @nish.Rt.live(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Rt.link(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Rt.stamp(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Rt.stamped(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef i32 @nish.Rt.takeLink(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #3
declare noundef i32 @nish.Rt.unlink(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.unwatched(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.purge(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.propagate(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Rt.isReadThisRun(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #2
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
declare void @nish.Rt.begin(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #3
declare void @nish.Rt.end(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #0
declare noundef zeroext i1 @nish.Rt.track(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.writable(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Rt.settle(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.changed(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.invalidate(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.enterScope(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Rt.leaveScope(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.closeScopes(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Rt.dropClosed(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #0
declare void @nish.Rt.forgetOwner(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.dispose(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Rt.disposeOwned(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.freeOne(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef i32 @nish.Rt.room(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #1
declare noundef zeroext i1 @nish.Rt.close(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #0
declare void @nish.Suite.constructor(%struct.Suite* noundef nonnull noalias align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #3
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
declare noundef zeroext i1 @nish.holds(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.UiNode* noundef align 8) #2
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
declare void @nish.Input.drag(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef, double noundef, i32 noundef) #3
declare void @nish.Input.dragTo(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef, double noundef, i32 noundef) #0
declare void @nish.Input.capture(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.begin(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.hover(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.hold(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.mark(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8, %struct.UiNode* noundef align 8, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.isNode(%struct.UiNode* noundef readonly align 8 nocapture, %struct.UiNode* noundef readonly align 8 nocapture) #4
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
declare void @nish.Ui.font(%struct.Ui* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32)) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.image(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i32 noundef, i32 noundef) #0
declare void @nish.Ui.viewport(%struct.Ui* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.make(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #0
declare void @nish.UiNode.constructor(%struct.UiNode* noundef nonnull noalias align 8 dereferenceable(184) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #3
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
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.color(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.background(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.rounded(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.shift(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.clip(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.fit(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.UiNode.imageBox(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.Shape* noundef nonnull align 8 dereferenceable(64)) #3
declare noundef double @nish.UiNode.inset(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare noundef double @nish.UiNode.edge(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.checked(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.pressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.text(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.child(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.topmost(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onPointerDown(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onPointerUp(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onPointerMove(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onKey(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onWheel(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onDrag(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onReveal(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onText(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.pointerEvents(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(80) %struct.NodeInput* @nish.UiNode.inputs(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) nocapture) #3
declare noundef nonnull align 8 dereferenceable(80) %struct.NodeInput* @nish.UiNode.slots(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) nocapture) #3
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
declare noundef zeroext i1 @nish.UiNode.put(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, double noundef) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.own(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.either(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, double noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.outer(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.inner(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.refuse(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #3
declare noundef zeroext i1 @nish.UiNode.follows(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i1 noundef zeroext) #3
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
declare noundef nonnull align 8 dereferenceable(88) %struct.VirtualList* @nish.measuredList(%struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.Signal$i32* noundef nonnull align 8 dereferenceable(8), i32 noundef, i32 noundef) #0
declare void @nish.Row.constructor(%struct.Row* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare void @nish.VirtualList.constructor(%struct.VirtualList* noundef nonnull noalias align 8 dereferenceable(88) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.Signal$i32* noundef nonnull align 8 dereferenceable(8), i32 noundef, i1 noundef zeroext, i32 noundef) #0
declare noundef i32 @nish.VirtualList.first(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture) #1
declare noundef i32 @nish.VirtualList.last(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture) #1
declare void @nish.VirtualList.scrollToIndex(%struct.VirtualList* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef) #0
declare void @nish.VirtualList.aim(%struct.VirtualList* noundef nonnull align 8 dereferenceable(88) nocapture) #0
declare noundef i32 @nish.VirtualList.items(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef) #1
declare noundef double @nish.VirtualList.startOf(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef) #2
declare noundef i32 @nish.VirtualList.rowAt(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture, double noundef, i32 noundef) #2
declare void @nish.VirtualList.place(%struct.VirtualList* noundef nonnull align 8 dereferenceable(88) nocapture) #0
declare noundef i32 @nish.VirtualList.need(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.VirtualList.grow(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.VirtualList.sort(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture) #0
declare void @nish.VirtualList.point(%struct.VirtualList* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.VirtualList.measure(%struct.VirtualList* noundef nonnull align 8 dereferenceable(88) nocapture) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$i32* @nish.signal$i32(%struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #3
declare void @nish.Store$$Row.constructor(%struct.Store$$Row* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #3
declare noundef i32 @nish.Store$$Row.node(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Row.computedI32(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Row.computedF64(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Row.computedBool(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Row.computedStr(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Row.spareText(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.Store$$Row.act(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Row.effect(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Row.handler(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Row.mine(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Row.repoint(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Row* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Row.setCtxI32(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Row.setCtxF64(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Row.setCtxBool(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Row.setCtxStr(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Row.updateText(%struct.Store$$Row* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Row.update(%struct.Store$$Row* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Row$i32.make(%struct.Cells$$Row$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Cells$$Row$i32.update(%struct.Cells$$Row$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Row$f64.make(%struct.Cells$$Row$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #3
declare noundef zeroext i1 @nish.Cells$$Row$f64.update(%struct.Cells$$Row$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Row$bool.make(%struct.Cells$$Row$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #3
declare noundef zeroext i1 @nish.Cells$$Row$bool.update(%struct.Cells$$Row$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.TextBuf.constructor(%struct.TextBuf* noundef nonnull noalias align 8 dereferenceable(16) nocapture) #3
declare void @nish.TextBuf.clear(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #3
declare noundef zeroext i1 @nish.TextBuf.take(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.TextBuf.edited(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare void @nish.TextBuf.ensure(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TextBuf.fits(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare void @nish.TextBuf.poke(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8 noundef) #3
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
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.TextBuf.moveOut(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #3
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #3
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$i32.constructor(%struct.Ref$i32* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Ref$i32.live(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef i32 @nish.Ref$i32.get(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef i32 @nish.Ref$i32.peek(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$i32.dispose(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$f64.constructor(%struct.Ref$f64* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, double noundef) #3
declare noundef zeroext i1 @nish.Ref$f64.live(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef double @nish.Ref$f64.get(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Ref$f64.peek(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i64, i64 } @nish.Ref$f64.read(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$f64.dispose(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$bool.constructor(%struct.Ref$bool* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i1 noundef zeroext) #3
declare noundef zeroext i1 @nish.Ref$bool.live(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.Ref$bool.get(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.peek(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$bool.read(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.dispose(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #3
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #3
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Scope.constructor(%struct.Scope* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288)) #3
declare noundef zeroext i1 @nish.Scope.enter(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #3
declare noundef zeroext i1 @nish.Scope.leave(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Scope.dispose(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Signal$i32.constructor(%struct.Signal$i32* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef i32 @nish.Signal$i32.get(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef i32 @nish.Signal$i32.peek(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef zeroext i1 @nish.Signal$i32.set(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Signal$i32.dispose(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Signal$f64.constructor(%struct.Signal$f64* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef double @nish.Signal$f64.get(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef double @nish.Signal$f64.peek(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef zeroext i1 @nish.Signal$f64.set(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture, double noundef) #0
declare noundef zeroext i1 @nish.Signal$f64.dispose(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Scroll.constructor(%struct.Scroll* noundef nonnull noalias align 8 dereferenceable(80) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef double @nish.Scroll.endX(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #1
declare noundef double @nish.Scroll.endY(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #1
declare noundef zeroext i1 @nish.Scroll.by(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture, double noundef, double noundef) #0
declare void @nish.Scroll.show(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.Scroll.halt(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #3
declare void @nish.Scroll.tall(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture, double noundef) #0
declare void @nish.Scroll.fit(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #0
declare void @nish.Scroll.place(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #0
declare void @nish.Heights.constructor(%struct.Heights* noundef nonnull noalias align 8 dereferenceable(24) nocapture, double noundef) #3
declare noundef double @nish.Heights.at(%struct.Heights* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef) #2
declare noundef i32 @nish.Heights.find(%struct.Heights* noundef nonnull readonly align 8 dereferenceable(24) nocapture, double noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Heights.put(%struct.Heights* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, double noundef) #0
declare void @nish.Axis.constructor(%struct.Axis* noundef nonnull noalias align 8 dereferenceable(104) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #0
declare noundef double @nish.Axis.near(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #1
declare noundef double @nish.Axis.now(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture) #1
declare noundef zeroext i1 @nish.Axis.canGo(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #1
declare noundef zeroext i1 @nish.Axis.go(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #0
declare void @nish.Axis.mark(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Axis.grab(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef) #3
declare void @nish.Axis.follow(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #0
declare void @nish.Axis.launch(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef) #3
declare void @nish.Axis.carry(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef) #0
declare noundef zeroext i1 @nish.Axis.coast(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef) #0
declare void @nish.Bound.constructor(%struct.Bound* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16)) #3
declare void @nish.Face.constructor(%struct.Face* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72)) #3
declare noundef align 8 %struct.GlyphAtlas* @nish.Face.atlas(%struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture, double noundef, i32 noundef) #0
declare void @nish.Picture.constructor(%struct.Picture* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.place(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #3
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.round(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef) #3
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.corners(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #3
declare void @nish.NodeStates.constructor(%struct.NodeStates* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext) #3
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
declare noundef i32 @nish.TextLines.bytesOf(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.TextLines.expect(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare void @nish.TextLines.add(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare void @nish.TextLines.drop(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture) #0
declare noundef zeroext i1 @nish.TextLines.breaks(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #1
declare noundef i32 @nish.TextLines.after(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #1
declare noundef i32 @nish.TextLines.line(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, double noundef) #3
declare noundef i32 @nish.TextLines.narrowest(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextLines.tail(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare void @nish.TextLines.show(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare void @nish.TextLines.cut(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, double noundef) #0
declare void @nish.Font.constructor(%struct.Font* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef i32 @nish.Font.glyphOf(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Font.narrowGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Font.wideGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Font.advance(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef i32 @nish.Font.kern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.nish_result.bool.str* @nish.Font.outline(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef i32 @nish.Font.bearing(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef i32 @nish.Font.record(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef i32 @nish.Font.located(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.part(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef zeroext i1 @nish.Font.simple(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef double @nish.Font.step(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.composite(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef nonnull align 8 i8* @nish.Font.open(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #3
declare noundef align 8 %struct.Table* @nish.Font.table(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #3
declare noundef zeroext i1 @nish.Font.openMap(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #3
declare noundef zeroext i1 @nish.Font.openGpos(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #3
declare noundef i32 @nish.Font.language(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.openLookup(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Font.openKern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #3
declare noundef i32 @nish.Font.entry(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8) #1
declare void @nish.Outline.clear(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #3
declare noundef double @nish.Outline.x(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef double @nish.Outline.y(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Outline.isOn(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef i32 @nish.Outline.end(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare void @nish.Outline.point(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare noundef i32 @nish.Outline.flag(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare void @nish.Outline.place(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef) #3
declare void @nish.Outline.close(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare void @nish.Table.constructor(%struct.Table* noundef nonnull noalias align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Signal$bool.constructor(%struct.Signal$bool* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef zeroext i1 @nish.Signal$bool.get(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef zeroext i1 @nish.Signal$bool.peek(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef zeroext i1 @nish.Signal$bool.set(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Signal$bool.dispose(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.GlyphAtlas.constructor(%struct.GlyphAtlas* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72), double noundef) #3
declare noundef double @nish.GlyphAtlas.size(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #1
declare noundef i32 @nish.GlyphAtlas.rows(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #1
declare noundef i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.x(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.y(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.width(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.height(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.left(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.top(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare void @nish.GlyphAtlas.clean(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture) #3
declare void @nish.GlyphAtlas.reset(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, double noundef) #0
declare void @nish.GlyphAtlas.blank(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #3
declare noundef i32 @nish.GlyphAtlas.room(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.shelf(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.GlyphAtlas.strip(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.GlyphAtlas.copy(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.put(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.Coverage.at(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Coverage.open(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare noundef zeroext i1 @nish.Coverage.line(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.Coverage.span(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, double noundef, double noundef, double noundef, i32 noundef) #0
declare void @nish.Coverage.close(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #3
declare void @nish.Dirty.constructor(%struct.Dirty* noundef nonnull noalias align 8 dereferenceable(104) nocapture, %struct.Layout* noundef nonnull align 8 dereferenceable(168)) #3
declare noundef zeroext i1 @nish.Dirty.content(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Dirty.size(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Dirty.paint(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #3
declare void @nish.Dirty.shift(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #3
declare void @nish.Dirty.afterLayout(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #3
declare void @nish.Dirty.ask(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #3
declare void @nish.Dirty.frame(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare noundef double @nish.Dirty.tall(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef zeroext i1 @nish.Dirty.settle(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Dirty.layout(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Dirty.repaint(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture) #0
declare void @nish.Layout.constructor(%struct.Layout* noundef nonnull noalias align 8 dereferenceable(168) nocapture) #3
declare noundef i32 @nish.Layout.add(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef double @nish.Layout.length(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.put(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #3
declare noundef i32 @nish.Layout.choice(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.choose(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.isSeen(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isFixed(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isApart(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.Layout.resize(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.box(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Layout.forget(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef zeroext i1 @nish.Layout.isLaidOut(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isDone(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.Layout.begin(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #3
declare void @nish.Layout.run(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare void @nish.Layout.shift(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.inside(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef double @nish.Layout.tall(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef double @nish.Layout.got(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Layout.keep(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #3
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
declare noundef nonnull align 8 dereferenceable(96) %struct.Frame* @nish.Layout.enter(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #3
declare void @nish.Layout.leave(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #3
declare noundef double @nish.Layout.widthIn(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #3
declare noundef double @nish.Layout.fit(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #3
declare noundef double @nish.Layout.byRatio(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef double @nish.Layout.contentHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #3
declare noundef double @nish.Layout.heightAt(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, double noundef, i1 noundef zeroext) #3
declare void @nish.Layout.answerWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #3
declare void @nish.Layout.answerHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef, double noundef) #0
declare void @nish.Layout.drain(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.Layout.advance(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.Layout.ask(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef) #0
declare noundef double @nish.Layout.imageHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #1
declare noundef double @nish.Layout.imageWidth(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #1
declare void @nish.Layout.sumWidths(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.Layout.sumColumns(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef double @nish.Layout.share(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #3
declare noundef double @nish.Layout.givenHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.flow(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef zeroext i1 @nish.Layout.sizeItems(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare noundef double @nish.Layout.itemWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #3
declare noundef zeroext i1 @nish.Layout.sizeItem(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #3
declare noundef double @nish.Layout.within(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef double @nish.Layout.leastOf(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #3
declare noundef double @nish.Layout.lineLimit(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.breakLines(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.endLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.Layout.lineEnd(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.flexLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Layout.flexLine(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef double @nish.Layout.weight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Layout.sizeAcross(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef double @nish.Layout.itemHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #3
declare noundef zeroext i1 @nish.Layout.isOnBaseline(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Layout.isFirm(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.findShared(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef double @nish.Layout.sizeLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.spread(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, i32 noundef, i1 noundef zeroext) #3
declare void @nish.Layout.alignLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext, double noundef) #0
declare void @nish.Layout.alignMain(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare void @nish.Layout.alignCross(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #0
declare noundef double @nish.Layout.offset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, i1 noundef zeroext) #4
declare void @nish.Layout.findBaseline(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.settleAll(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.settle(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, i1 noundef zeroext) #3
declare noundef zeroext i1 @nish.Layout.settleAbsolute(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #3
declare void @nish.Layout.sizeApart(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef double @nish.Layout.between(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef double @nish.Layout.absoluteAt(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #3
declare void @nish.Layout.sizeTop(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Layout.snapAll(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare void @nish.Layout.snap(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #3
declare noundef double @nish.Layout.snapped(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, double noundef) #1
declare void @nish.Store$$Binding$i32.constructor(%struct.Store$$Binding$i32* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #3
declare noundef i32 @nish.Store$$Binding$i32.node(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$i32.computedI32(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$i32.computedF64(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$i32.computedBool(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$i32.computedStr(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$i32.spareText(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.Store$$Binding$i32.act(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$i32.effect(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$i32.handler(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Binding$i32.mine(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$i32.repoint(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxI32(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxF64(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxBool(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxStr(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.updateText(%struct.Store$$Binding$i32* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.update(%struct.Store$$Binding$i32* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.Store$$Binding$f64.constructor(%struct.Store$$Binding$f64* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #3
declare noundef i32 @nish.Store$$Binding$f64.node(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$f64.computedI32(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$f64.computedF64(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$f64.computedBool(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$f64.computedStr(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$f64.spareText(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.Store$$Binding$f64.act(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$f64.effect(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$f64.handler(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Binding$f64.mine(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$f64.repoint(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxI32(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxF64(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxBool(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxStr(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.updateText(%struct.Store$$Binding$f64* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.update(%struct.Store$$Binding$f64* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.Store$$Binding$bool.constructor(%struct.Store$$Binding$bool* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #3
declare noundef i32 @nish.Store$$Binding$bool.node(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$bool.computedI32(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$bool.computedF64(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$bool.computedBool(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$bool.computedStr(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$bool.spareText(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.Store$$Binding$bool.act(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$bool.effect(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$bool.handler(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Binding$bool.mine(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$bool.repoint(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxI32(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxF64(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxBool(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxStr(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.updateText(%struct.Store$$Binding$bool* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.update(%struct.Store$$Binding$bool* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.Store$$Binding$$TextBuf.constructor(%struct.Store$$Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #3
declare noundef i32 @nish.Store$$Binding$$TextBuf.node(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$$TextBuf.computedI32(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$$TextBuf.computedF64(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$$TextBuf.computedBool(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$$TextBuf.computedStr(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$$TextBuf.spareText(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.Store$$Binding$$TextBuf.act(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$$TextBuf.effect(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$$TextBuf.handler(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.mine(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.repoint(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxI32(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxF64(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxBool(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxStr(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.updateText(%struct.Store$$Binding$$TextBuf* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.update(%struct.Store$$Binding$$TextBuf* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.UiEvent.constructor(%struct.UiEvent* noundef nonnull noalias align 8 dereferenceable(72) nocapture) #3
declare void @nish.UiEvent.pass(%struct.UiEvent* noundef nonnull align 8 dereferenceable(72) nocapture) #3
declare void @nish.UiEvent.start(%struct.UiEvent* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare void @nish.Routing.rest(%struct.Routing* noundef nonnull align 8 dereferenceable(120) nocapture) #3
declare void @nish.Signal$$Theme.constructor(%struct.Signal$$Theme* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$$Theme* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Signal$$Theme.get(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Signal$$Theme.peek(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef zeroext i1 @nish.Signal$$Theme.set(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture, %struct.Theme* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Signal$$Theme.dispose(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Ref$$Theme.constructor(%struct.Ref$$Theme* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.Theme* noundef nonnull align 8 dereferenceable(184)) #3
declare noundef zeroext i1 @nish.Ref$$Theme.live(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Ref$$Theme.get(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Ref$$Theme.peek(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$Theme.en$Stale* @nish.Ref$$Theme.read(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$Theme.dispose(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Theme.constructor(%struct.Theme* noundef nonnull noalias align 8 dereferenceable(184) nocapture) #3
declare noundef i32 @nish.Theme.spacing(%struct.Theme* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare noundef nonnull align 8 i8* @nish.Theme.put(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull align 8 dereferenceable(72)) #0
declare noundef nonnull align 8 i8* @nish.Theme.take(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Theme.give(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Theme.setColor(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Theme.setPixels(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Theme.setShadow(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef zeroext i1 @nish.Theme.setWeight(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Theme.setLineHeight(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, double noundef) #3
declare noundef zeroext i1 @nish.Theme.setDuration(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, double noundef) #3
declare void @nish.Shadow.constructor(%struct.Shadow* noundef nonnull noalias align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef, double noundef, double noundef, double noundef, i1 noundef zeroext) #3
declare void @nish.ThemeToken.constructor(%struct.ThemeToken* noundef nonnull noalias align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(72) %struct.ThemeToken* @nish.ThemeToken.deprecate(%struct.ThemeToken* noundef nonnull align 8 dereferenceable(72), i8* noundef nonnull noalias readonly align 8) #3
declare void @nish.Typography.constructor(%struct.Typography* noundef nonnull noalias align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), double noundef, double noundef, double noundef, double noundef) #3
declare void @nish.Pace.land(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, i1 noundef zeroext) #3
declare void @nish.Pace.forget(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture) #3
declare noundef zeroext i1 @nish.Pace.isAway(%struct.Pace* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #1
declare void @nish.Pace.move(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #3
declare void @nish.Pace.lift(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #3
declare noundef zeroext i1 @nish.Pace.isAlong(%struct.Pace* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #1
declare void @nish.Pace.keep(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef) #3
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.box(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.of(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef zeroext i1 @nish.Sides.has(%struct.Sides* noundef nonnull readonly align 8 dereferenceable(32) nocapture, double noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$$TextBuf$i32.make(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$i32.update(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$$TextBuf$f64.make(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #3
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$f64.update(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$$TextBuf$bool.make(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #3
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$bool.update(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$$TextBuf.constructor(%struct.Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$bool$i32.make(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Cells$$Binding$bool$i32.update(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$bool$f64.make(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #3
declare noundef zeroext i1 @nish.Cells$$Binding$bool$f64.update(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$bool$bool.make(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #3
declare noundef zeroext i1 @nish.Cells$$Binding$bool$bool.update(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$bool.constructor(%struct.Binding$bool* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$f64$i32.make(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Cells$$Binding$f64$i32.update(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$f64$f64.make(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #3
declare noundef zeroext i1 @nish.Cells$$Binding$f64$f64.update(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$f64$bool.make(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #3
declare noundef zeroext i1 @nish.Cells$$Binding$f64$bool.update(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$f64.constructor(%struct.Binding$f64* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$i32$i32.make(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Cells$$Binding$i32$i32.update(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$i32$f64.make(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #3
declare noundef zeroext i1 @nish.Cells$$Binding$i32$f64.update(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$i32$bool.make(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #3
declare noundef zeroext i1 @nish.Cells$$Binding$i32$bool.update(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$i32.constructor(%struct.Binding$i32* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare void @nish.Frame.constructor(%struct.Frame* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #3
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
declare void @nish.TermEvent.constructor(%struct.TermEvent* noundef nonnull noalias align 8 dereferenceable(80) nocapture, i32 noundef) #3
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #3
declare noundef i64 @nish_arena_mark() #3
declare noundef i64 @nish_arena_used() #3
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #3
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #3
declare void @nish_panic_index(i64 noundef, i64 noundef) #6
declare extern_weak void @nish_panic_overflow(i32 noundef) #6
declare double @llvm.fabs.f64(double) #4
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #4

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

define hidden noundef zeroext i1 @updateRows(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #0 {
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

define internal void @higher(i32 noundef %by) #0 {
entry:
  %more.addr = alloca %struct.Signal$i32*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_MORE, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Signal$i32**
  %3 = getelementptr inbounds %struct.Signal$i32*, %struct.Signal$i32** %2, i64 0
  %4 = load %struct.Signal$i32*, %struct.Signal$i32** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Signal$i32* %4, %struct.Signal$i32** %more.addr, align 8
  %5 = load %struct.Signal$i32*, %struct.Signal$i32** %more.addr, align 8
  %6 = icmp ne %struct.Signal$i32* %5, null
  br i1 %6, label %if.then, label %if.end

if.then:
  %7 = load %struct.Signal$i32*, %struct.Signal$i32** %more.addr, align 8
  %8 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %7, i32 %by)
  br label %if.end

if.end:
  ret void
}

define internal noundef i32 @high(i32 noundef %i) #1 {
entry:
  %0 = icmp slt i32 %i, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_FLAT, i64 0, i32 2
  %2 = load i8*, i8** %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = bitcast i8* %2 to i32*
  %4 = getelementptr inbounds i32, i32* %3, i64 0
  %5 = load i32, i32* %4, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %6 = icmp sgt i32 %5, 0
  br i1 %6, label %cond.true.1, label %cond.false.1

cond.true.1:
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_FLAT, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = bitcast i8* %8 to i32*
  %10 = getelementptr inbounds i32, i32* %9, i64 0
  %11 = load i32, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  br label %cond.end.1

cond.false.1:
  %12 = srem i32 %i, 5
  %13 = mul nsw i32 %12, 10
  %14 = add nsw i32 20, %13
  br label %cond.end.1

cond.end.1:
  %15 = phi i32 [ %11, %cond.true.1 ], [ %14, %cond.false.1 ]
  br label %cond.end

cond.end:
  %16 = phi i32 [ 0, %cond.true ], [ %15, %cond.end.1 ]
  ret i32 %16
}

define hidden noundef i32 @height(%struct.Row* noundef nonnull readonly align 8 dereferenceable(32) nocapture %row) #0 {
entry:
  %more.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_MORE, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Signal$i32**
  %3 = getelementptr inbounds %struct.Signal$i32*, %struct.Signal$i32** %2, i64 0
  %4 = load %struct.Signal$i32*, %struct.Signal$i32** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %5 = icmp eq %struct.Signal$i32* %4, null
  br i1 %5, label %nullish.default, label %chain.next

chain.next:
  %6 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %4)
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %7 = phi i32 [ %6, %chain.next ], [ 0, %nullish.default ]
  store i32 %7, i32* %more.addr, align 4
  %8 = getelementptr inbounds %struct.Row, %struct.Row* %row, i32 0, i32 1
  %9 = load %struct.Signal$i32*, %struct.Signal$i32** %8, align 8, !tbaa !18
  %10 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %9)
  %11 = call i32 @high(i32 %10)
  store i32 %11, i32* %i.addr, align 4
  %12 = load i32, i32* %more.addr, align 4
  %13 = icmp sgt i32 %12, -20
  br i1 %13, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %14 = load i32, i32* %more.addr, align 4
  %15 = icmp slt i32 %14, 1000
  br label %land.end.2

land.end.2:
  %16 = phi i1 [ false, %nullish.end ], [ %15, %land.rhs.2 ]
  br i1 %16, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %17 = load i32, i32* %i.addr, align 4
  %18 = icmp sge i32 %17, 0
  br label %land.end.1

land.end.1:
  %19 = phi i1 [ false, %land.end.2 ], [ %18, %land.rhs.1 ]
  br i1 %19, label %land.rhs, label %land.end

land.rhs:
  %20 = load i32, i32* %i.addr, align 4
  %21 = icmp slt i32 %20, 1000
  br label %land.end

land.end:
  %22 = phi i1 [ false, %land.end.1 ], [ %21, %land.rhs ]
  br i1 %22, label %cond.true, label %cond.false

cond.true:
  %23 = load i32, i32* %i.addr, align 4
  %24 = load i32, i32* %more.addr, align 4
  %25 = add nsw i32 %23, %24
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %26 = phi i32 [ %25, %cond.true ], [ 0, %cond.false ]
  ret i32 %26
}

define hidden void @jump(%struct.Row* noundef nonnull readonly align 8 dereferenceable(32) nocapture %_row) #0 {
entry:
  %y.addr = alloca %struct.Signal$f64*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_Y, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Signal$f64**
  %3 = getelementptr inbounds %struct.Signal$f64*, %struct.Signal$f64** %2, i64 0
  %4 = load %struct.Signal$f64*, %struct.Signal$f64** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Signal$f64* %4, %struct.Signal$f64** %y.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TO, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = bitcast i8* %6 to double*
  %8 = getelementptr inbounds double, double* %7, i64 0
  %9 = load double, double* %8, align 8, !alias.scope !4, !noalias !3, !tbaa !20
  %10 = fcmp ogt double %9, 0x0000000000000000
  br i1 %10, label %land.rhs, label %land.end

land.rhs:
  %11 = load %struct.Signal$f64*, %struct.Signal$f64** %y.addr, align 8
  %12 = icmp ne %struct.Signal$f64* %11, null
  br label %land.end

land.end:
  %13 = phi i1 [ false, %entry ], [ %12, %land.rhs ]
  br i1 %13, label %if.then, label %if.end

if.then:
  %14 = load %struct.Signal$f64*, %struct.Signal$f64** %y.addr, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TO, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = bitcast i8* %16 to double*
  %18 = getelementptr inbounds double, double* %17, i64 0
  %19 = load double, double* %18, align 8, !alias.scope !4, !noalias !3, !tbaa !20
  %20 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %14, double %19)
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TO, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %23 = bitcast i8* %22 to double*
  %24 = getelementptr inbounds double, double* %23, i64 0
  store double 0x0000000000000000, double* %24, align 8, !alias.scope !4, !noalias !3, !tbaa !20
  br label %if.end

if.end:
  ret void
}

define hidden noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @buildRow(%struct.Row* noundef nonnull align 8 dereferenceable(32) %row) #0 {
entry:
  %box.addr = alloca %struct.UiNode*, align 8
  %rows.addr = alloca %struct.Store$$Row*, align 8
  %0 = getelementptr inbounds %struct.Row, %struct.Row* %row, i32 0, i32 0
  %1 = load %struct.Ui*, %struct.Ui** %0, align 8, !tbaa !21
  %2 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %1)
  %3 = call %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* %2, i32 0)
  store %struct.UiNode* %3, %struct.UiNode** %box.addr, align 8
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_ROWS, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = bitcast i8* %5 to %struct.Store$$Row**
  %7 = getelementptr inbounds %struct.Store$$Row*, %struct.Store$$Row** %6, i64 0
  %8 = load %struct.Store$$Row*, %struct.Store$$Row** %7, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Store$$Row* %8, %struct.Store$$Row** %rows.addr, align 8
  %9 = load %struct.Store$$Row*, %struct.Store$$Row** %rows.addr, align 8
  %10 = icmp ne %struct.Store$$Row* %9, null
  br i1 %10, label %if.then, label %if.end

if.then:
  %11 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %12 = getelementptr inbounds %struct.Row, %struct.Row* %row, i32 0, i32 0
  %13 = load %struct.Ui*, %struct.Ui** %12, align 8, !tbaa !21
  %14 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %13)
  %15 = load %struct.Store$$Row*, %struct.Store$$Row** %rows.addr, align 8
  %16 = call %struct.Ref$i32* @nish.Store$$Row.computedI32(%struct.Store$$Row* %15, %struct.Row* %row, i32 1)
  %17 = call %struct.UiNode* @nish.UiNode.bindHeight(%struct.UiNode* %14, %struct.Ref$i32* %16)
  %18 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %11, %struct.UiNode* %17)
  br label %if.end

if.end:
  %19 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  ret %struct.UiNode* %19
}

define internal void @Page.constructor(%struct.Page* noundef nonnull noalias align 8 dereferenceable(40) nocapture %this, i32 noundef %items, i32 noundef %estimate, i32 noundef %room) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %rows.addr = alloca %struct.Store$$Row*, align 8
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
  store %struct.Store$$Row* %3, %struct.Store$$Row** %rows.addr, align 8
  %7 = load %struct.Store$$Row*, %struct.Store$$Row** %rows.addr, align 8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_ROWS, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = bitcast i8* %9 to %struct.Store$$Row**
  %11 = getelementptr inbounds %struct.Store$$Row*, %struct.Store$$Row** %10, i64 0
  store %struct.Store$$Row* %7, %struct.Store$$Row** %11, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %12 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %13 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %12, i32 0)
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_MORE, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %16 = bitcast i8* %15 to %struct.Signal$i32**
  %17 = getelementptr inbounds %struct.Signal$i32*, %struct.Signal$i32** %16, i64 0
  store %struct.Signal$i32* %13, %struct.Signal$i32** %17, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %18 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %19 = call %struct.Ui* @nish.makeUi(%struct.Rt* %18)
  store %struct.Ui* %19, %struct.Ui** %ui.addr, align 8
  %20 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %20, i32 200, i32 2400, double 0x3FF0000000000000)
  %21 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %22 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 0
  store %struct.Rt* %21, %struct.Rt** %22, align 8, !tbaa !23
  %23 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %24 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 1
  store %struct.Ui* %23, %struct.Ui** %24, align 8, !tbaa !24
  %25 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %26 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %25, i32 %items)
  %27 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 3
  store %struct.Signal$i32* %26, %struct.Signal$i32** %27, align 8, !tbaa !25
  %28 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %29 = getelementptr inbounds %struct.Ui, %struct.Ui* %28, i32 0, i32 1
  %30 = load %struct.Dirty*, %struct.Dirty** %29, align 8, !tbaa !29
  %31 = load %struct.Store$$Row*, %struct.Store$$Row** %rows.addr, align 8
  %32 = call i8* @nish_alloc_struct(i64 32)
  %33 = bitcast i8* %32 to %struct.Row*
  %34 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Row.constructor(%struct.Row* %33, %struct.Ui* %34)
  %35 = call %struct.Handler* @nish.Store$$Row.handler(%struct.Store$$Row* %31, %struct.Row* %33, i32 1)
  call void @nish.Dirty.afterLayout(%struct.Dirty* %30, %struct.Handler* %35)
  %36 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %37 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 3
  %38 = load %struct.Signal$i32*, %struct.Signal$i32** %37, align 8, !tbaa !25
  %39 = call %struct.VirtualList* @nish.measuredList(%struct.Ui* %36, %struct.Signal$i32* %38, i32 %estimate, i32 1)
  %40 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 4
  store %struct.VirtualList* %39, %struct.VirtualList** %40, align 8, !tbaa !30
  %41 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 4
  %42 = load %struct.VirtualList*, %struct.VirtualList** %41, align 8, !tbaa !30
  %43 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %42, i32 0, i32 1
  %44 = load %struct.Scroll*, %struct.Scroll** %43, align 8, !tbaa !32
  %45 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %44, i32 0, i32 2
  %46 = load %struct.Signal$f64*, %struct.Signal$f64** %45, align 8, !tbaa !34
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_Y, i64 0, i32 2
  %48 = load i8*, i8** %47, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %49 = bitcast i8* %48 to %struct.Signal$f64**
  %50 = getelementptr inbounds %struct.Signal$f64*, %struct.Signal$f64** %49, i64 0
  store %struct.Signal$f64* %46, %struct.Signal$f64** %50, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %51 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 4
  %52 = load %struct.VirtualList*, %struct.VirtualList** %51, align 8, !tbaa !30
  %53 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %52, i32 0, i32 0
  %54 = load %struct.UiNode*, %struct.UiNode** %53, align 8, !tbaa !35
  %55 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %54, i32 %room)
  %56 = call i8* @nish_alloc_struct(i64 104)
  %57 = bitcast i8* %56 to %struct.Input*
  %58 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %57, %struct.Ui* %58)
  %59 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 2
  store %struct.Input* %57, %struct.Input** %59, align 8, !tbaa !36
  %60 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 2
  %61 = load %struct.Input*, %struct.Input** %60, align 8, !tbaa !36
  call void @nish.Input.move(%struct.Input* %61, double 0x4024000000000000, double 0x4024000000000000)
  %62 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %63 = getelementptr inbounds %struct.Ui, %struct.Ui* %62, i32 0, i32 1
  %64 = load %struct.Dirty*, %struct.Dirty** %63, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %64)
  ret void
}

define internal noundef nonnull align 8 i8* @Page.range(%struct.Page* noundef nonnull readonly align 8 dereferenceable(40) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 4
  %1 = load %struct.VirtualList*, %struct.VirtualList** %0, align 8, !tbaa !30
  %2 = call i32 @nish.VirtualList.first(%struct.VirtualList* %1)
  %3 = call i8* @nish_str_from_i32(i32 %2)
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %5 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 4
  %6 = load %struct.VirtualList*, %struct.VirtualList** %5, align 8, !tbaa !30
  %7 = call i32 @nish.VirtualList.last(%struct.VirtualList* %6)
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* %4, i8* %8)
  ret i8* %9
}

define internal noundef nonnull align 8 i8* @Page.to(%struct.Page* noundef nonnull readonly align 8 dereferenceable(40) nocapture %this, double noundef %y) #0 {
entry:
  %0 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 4
  %1 = load %struct.VirtualList*, %struct.VirtualList** %0, align 8, !tbaa !30
  %2 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %1, i32 0, i32 1
  %3 = load %struct.Scroll*, %struct.Scroll** %2, align 8, !tbaa !32
  %4 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %3, i32 0, i32 2
  %5 = load %struct.Signal$f64*, %struct.Signal$f64** %4, align 8, !tbaa !34
  %6 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %5, double %y)
  %7 = getelementptr inbounds %struct.Page, %struct.Page* %this, i32 0, i32 1
  %8 = load %struct.Ui*, %struct.Ui** %7, align 8, !tbaa !24
  %9 = getelementptr inbounds %struct.Ui, %struct.Ui* %8, i32 0, i32 1
  %10 = load %struct.Dirty*, %struct.Dirty** %9, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %10)
  %11 = call i64 @nish_arena_mark()
  %12 = call i8* @Page.range(%struct.Page* %this)
  %13 = call i8* @nish_arena_keep(i64 %11, i8* %12)
  ret i8* %13
}

define internal noundef align 8 %struct.Row* @rowOf(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture %list, i32 noundef %item) #1 {
entry:
  %row.addr = alloca %struct.Row*, align 8
  %forof.idx = alloca i64, align 8
  %0 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %list, i32 0, i32 3
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !37
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %2 = load i64, i64* %forof.idx, align 8
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !38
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
  %13 = load %struct.Signal$i32*, %struct.Signal$i32** %12, align 8, !tbaa !18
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

define internal noundef double @topOf(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture %list, i32 noundef %item) #1 {
entry:
  %0 = call %struct.Row* @rowOf(%struct.VirtualList* %list, i32 %item)
  %1 = icmp eq %struct.Row* %0, null
  br i1 %1, label %nullish.default, label %chain.next

chain.next:
  %2 = getelementptr inbounds %struct.Row, %struct.Row* %0, i32 0, i32 2
  %3 = load %struct.UiNode*, %struct.UiNode** %2, align 8, !tbaa !39
  %4 = call double @nish.UiNode.y(%struct.UiNode* %3)
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %5 = phi double [ %4, %chain.next ], [ 0xFFF8000000000000, %nullish.default ]
  ret double %5
}

define internal noundef zeroext i1 @isFilled(%struct.Page* noundef nonnull readonly align 8 dereferenceable(40) nocapture %p) #2 {
entry:
  %list.addr = alloca %struct.VirtualList*, align 8
  %y.addr = alloca double, align 8
  %i.addr = alloca i32, align 4
  %row.addr = alloca %struct.Row*, align 8
  %0 = getelementptr inbounds %struct.Page, %struct.Page* %p, i32 0, i32 4
  %1 = load %struct.VirtualList*, %struct.VirtualList** %0, align 8, !tbaa !30
  store %struct.VirtualList* %1, %struct.VirtualList** %list.addr, align 8
  %2 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %3 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %4 = call i32 @nish.VirtualList.first(%struct.VirtualList* %3)
  %5 = call double @topOf(%struct.VirtualList* %2, i32 %4)
  store double %5, double* %y.addr, align 8
  %6 = load double, double* %y.addr, align 8
  %7 = fcmp ole double %6, 0x0000000000000000
  %8 = xor i1 %7, true
  br i1 %8, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  %9 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %10 = call i32 @nish.VirtualList.first(%struct.VirtualList* %9)
  store i32 %10, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %11 = load i32, i32* %i.addr, align 4
  %12 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %13 = call i32 @nish.VirtualList.last(%struct.VirtualList* %12)
  %14 = icmp sle i32 %11, %13
  br i1 %14, label %land.rhs, label %land.end

land.rhs:
  %15 = load i32, i32* %i.addr, align 4
  %16 = icmp slt i32 %15, 1000000
  br label %land.end

land.end:
  %17 = phi i1 [ false, %for.cond ], [ %16, %land.rhs ]
  br i1 %17, label %for.body, label %for.end

for.body:
  %18 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %19 = load i32, i32* %i.addr, align 4
  %20 = call %struct.Row* @rowOf(%struct.VirtualList* %18, i32 %19)
  store %struct.Row* %20, %struct.Row** %row.addr, align 8
  %21 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %22 = icmp eq %struct.Row* %21, null
  br i1 %22, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %23 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %24 = getelementptr inbounds %struct.Row, %struct.Row* %23, i32 0, i32 2
  %25 = load %struct.UiNode*, %struct.UiNode** %24, align 8, !tbaa !39
  %26 = call double @nish.UiNode.y(%struct.UiNode* %25)
  %27 = load double, double* %y.addr, align 8
  %28 = fsub double %26, %27
  %29 = call double @llvm.fabs.f64(double %28)
  %30 = fcmp ogt double %29, 0x3F847AE147AE147B
  br label %lor.end.1

lor.end.1:
  %31 = phi i1 [ true, %for.body ], [ %30, %lor.rhs.1 ]
  br i1 %31, label %lor.end, label %lor.rhs

lor.rhs:
  %32 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %33 = getelementptr inbounds %struct.Row, %struct.Row* %32, i32 0, i32 2
  %34 = load %struct.UiNode*, %struct.UiNode** %33, align 8, !tbaa !39
  %35 = call double @nish.UiNode.h(%struct.UiNode* %34)
  %36 = load i32, i32* %i.addr, align 4
  %37 = call i32 @high(i32 %36)
  %38 = sitofp i32 %37 to double
  %39 = fcmp une double %35, %38
  br label %lor.end

lor.end:
  %40 = phi i1 [ true, %lor.end.1 ], [ %39, %lor.rhs ]
  br i1 %40, label %if.then.1, label %if.end.1

if.then.1:
  ret i1 false

if.end.1:
  %41 = load double, double* %y.addr, align 8
  %42 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %43 = getelementptr inbounds %struct.Row, %struct.Row* %42, i32 0, i32 2
  %44 = load %struct.UiNode*, %struct.UiNode** %43, align 8, !tbaa !39
  %45 = call double @nish.UiNode.h(%struct.UiNode* %44)
  %46 = fadd double %41, %45
  store double %46, double* %y.addr, align 8
  br label %for.inc

for.inc:
  %47 = load i32, i32* %i.addr, align 4
  %48 = add nsw i32 %47, 1
  store i32 %48, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %49 = load double, double* %y.addr, align 8
  %50 = fcmp oge double %49, 0x4059000000000000
  ret i1 %50
}

define internal void @starts(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %p.addr = alloca %struct.Page*, align 8
  %Page.obj = alloca %struct.Page, align 8
  %list.addr = alloca %struct.VirtualList*, align 8
  %end.addr = alloca double, align 8
  call void @Page.constructor(%struct.Page* %Page.obj, i32 1000, i32 30, i32 100)
  store %struct.Page* %Page.obj, %struct.Page** %p.addr, align 8
  %0 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %1 = getelementptr inbounds %struct.Page, %struct.Page* %0, i32 0, i32 4
  %2 = load %struct.VirtualList*, %struct.VirtualList** %1, align 8, !tbaa !30
  store %struct.VirtualList* %2, %struct.VirtualList** %list.addr, align 8
  %3 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %4 = call i64 @nish_arena_mark()
  %5 = call i8* @Page.range(%struct.Page* %3)
  %6 = call i8* @nish_arena_keep(i64 %4, i8* %5)
  %7 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [51 x i8] }* @.str.1 to i8*), i8* %6, i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*))
  %8 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %9 = call i1 @isFilled(%struct.Page* %8)
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %11 = call double @topOf(%struct.VirtualList* %10, i32 3)
  %12 = fcmp oeq double %11, 0x4056800000000000
  br label %land.end

land.end:
  %13 = phi i1 [ false, %entry ], [ %12, %land.rhs ]
  %14 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.3 to i8*), i1 %13)
  %15 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %16 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %15, i32 0, i32 1
  %17 = load %struct.Scroll*, %struct.Scroll** %16, align 8, !tbaa !32
  %18 = call double @nish.Scroll.endY(%struct.Scroll* %17)
  store double %18, double* %end.addr, align 8
  %19 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %20 = call i8* @Page.to(%struct.Page* %19, double 0x4069000000000000)
  %21 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [13 x i8] }* @.str.4 to i8*), i8* %20, i8* bitcast ({ i64, [4 x i8] }* @.str.5 to i8*))
  %22 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %23 = call i1 @isFilled(%struct.Page* %22)
  br i1 %23, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %24 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %25 = call double @topOf(%struct.VirtualList* %24, i32 5)
  %26 = fcmp oeq double %25, 0x0000000000000000
  br label %land.end.1

land.end.1:
  %27 = phi i1 [ false, %land.end ], [ %26, %land.rhs.1 ]
  %28 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [45 x i8] }* @.str.6 to i8*), i1 %27)
  %29 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %30 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %29, i32 0, i32 1
  %31 = load %struct.Scroll*, %struct.Scroll** %30, align 8, !tbaa !32
  %32 = call double @nish.Scroll.endY(%struct.Scroll* %31)
  %33 = load double, double* %end.addr, align 8
  %34 = fcmp une double %32, %33
  %35 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.7 to i8*), i1 %34)
  %36 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %37 = getelementptr inbounds %struct.Page, %struct.Page* %36, i32 0, i32 1
  %38 = load %struct.Ui*, %struct.Ui** %37, align 8, !tbaa !24
  %39 = getelementptr inbounds %struct.Ui, %struct.Ui* %38, i32 0, i32 1
  %40 = load %struct.Dirty*, %struct.Dirty** %39, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %40)
  %41 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %42 = getelementptr inbounds %struct.Page, %struct.Page* %41, i32 0, i32 1
  %43 = load %struct.Ui*, %struct.Ui** %42, align 8, !tbaa !24
  %44 = getelementptr inbounds %struct.Ui, %struct.Ui* %43, i32 0, i32 1
  %45 = load %struct.Dirty*, %struct.Dirty** %44, align 8, !tbaa !29
  %46 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %45, i32 0, i32 2
  %47 = load %struct.nish_array*, %struct.nish_array** %46, align 8, !tbaa !41
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 0
  %49 = load i64, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !38
  %50 = trunc i64 %49 to i32
  %51 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.8 to i8*), i32 %50, i32 0)
  ret void
}

define internal void @anchors(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %p.addr = alloca %struct.Page*, align 8
  %Page.obj = alloca %struct.Page, align 8
  %input.addr = alloca %struct.Input*, align 8
  %list.addr = alloca %struct.VirtualList*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %first.addr = alloca i32, align 4
  %isRight.addr = alloca i1, align 1
  %i.addr = alloca i32, align 4
  %item.addr = alloca i32, align 4
  %before.addr = alloca double, align 8
  %row.addr = alloca %struct.Row*, align 8
  call void @Page.constructor(%struct.Page* %Page.obj, i32 1000, i32 30, i32 100)
  store %struct.Page* %Page.obj, %struct.Page** %p.addr, align 8
  %0 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %1 = getelementptr inbounds %struct.Page, %struct.Page* %0, i32 0, i32 2
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !36
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %4 = getelementptr inbounds %struct.Page, %struct.Page* %3, i32 0, i32 4
  %5 = load %struct.VirtualList*, %struct.VirtualList** %4, align 8, !tbaa !30
  store %struct.VirtualList* %5, %struct.VirtualList** %list.addr, align 8
  %6 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %7 = getelementptr inbounds %struct.Page, %struct.Page* %6, i32 0, i32 1
  %8 = load %struct.Ui*, %struct.Ui** %7, align 8, !tbaa !24
  store %struct.Ui* %8, %struct.Ui** %ui.addr, align 8
  %9 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %10 = call i8* @Page.to(%struct.Page* %9, double 0x40C7728000000000)
  %11 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %12 = call i32 @nish.VirtualList.first(%struct.VirtualList* %11)
  store i32 %12, i32* %first.addr, align 4
  %13 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %14 = call i1 @isFilled(%struct.Page* %13)
  %15 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.9 to i8*), i1 %14)
  store i1 true, i1* %isRight.addr, align 1
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %16 = load i32, i32* %i.addr, align 4
  %17 = icmp slt i32 %16, 200
  br i1 %17, label %for.body, label %for.end

for.body:
  %18 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %19 = call i32 @nish.VirtualList.first(%struct.VirtualList* %18)
  store i32 %19, i32* %item.addr, align 4
  %20 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %21 = load i32, i32* %item.addr, align 4
  %22 = call double @topOf(%struct.VirtualList* %20, i32 %21)
  store double %22, double* %before.addr, align 8
  %23 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %24 = fneg double 0x401C000000000000
  call void @nish.Input.wheel(%struct.Input* %23, double 0x0000000000000000, double %24)
  %25 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %26 = getelementptr inbounds %struct.Ui, %struct.Ui* %25, i32 0, i32 1
  %27 = load %struct.Dirty*, %struct.Dirty** %26, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %27)
  %28 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %29 = load i32, i32* %item.addr, align 4
  %30 = call %struct.Row* @rowOf(%struct.VirtualList* %28, i32 %29)
  store %struct.Row* %30, %struct.Row** %row.addr, align 8
  %31 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %32 = call i1 @isFilled(%struct.Page* %31)
  %33 = xor i1 %32, true
  br i1 %33, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %34 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %35 = icmp eq %struct.Row* %34, null
  br label %lor.end.1

lor.end.1:
  %36 = phi i1 [ true, %for.body ], [ %35, %lor.rhs.1 ]
  br i1 %36, label %lor.end, label %lor.rhs

lor.rhs:
  %37 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %38 = getelementptr inbounds %struct.Row, %struct.Row* %37, i32 0, i32 2
  %39 = load %struct.UiNode*, %struct.UiNode** %38, align 8, !tbaa !39
  %40 = call double @nish.UiNode.y(%struct.UiNode* %39)
  %41 = load double, double* %before.addr, align 8
  %42 = fsub double %40, %41
  %43 = fsub double %42, 0x401C000000000000
  %44 = call double @llvm.fabs.f64(double %43)
  %45 = fcmp ogt double %44, 0x3FF0000000000000
  br label %lor.end

lor.end:
  %46 = phi i1 [ true, %lor.end.1 ], [ %45, %lor.rhs ]
  br i1 %46, label %if.then, label %if.end

if.then:
  store i1 false, i1* %isRight.addr, align 1
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %47 = load i32, i32* %i.addr, align 4
  %48 = add nsw i32 %47, 1
  store i32 %48, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %49 = load i1, i1* %isRight.addr, align 1
  %50 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [66 x i8] }* @.str.10 to i8*), i1 %49)
  %51 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %52 = call i32 @nish.VirtualList.first(%struct.VirtualList* %51)
  %53 = load i32, i32* %first.addr, align 4
  %54 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %53, i32 20)
  %55 = extractvalue { i32, i1 } %54, 0
  %56 = extractvalue { i32, i1 } %54, 1
  br i1 %56, label %ovf.fail, label %ovf.ok

ovf.ok:
  %57 = icmp slt i32 %52, %55
  %58 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.11 to i8*), i1 %57)
  %59 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %60 = call i8* @Page.to(%struct.Page* %59, double 0x4008000000000000)
  call void @higher(i32 5)
  %61 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %62 = getelementptr inbounds %struct.Ui, %struct.Ui* %61, i32 0, i32 1
  %63 = load %struct.Dirty*, %struct.Dirty** %62, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %63)
  %64 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %65 = call double @topOf(%struct.VirtualList* %64, i32 0)
  %66 = fneg double 0x4008000000000000
  %67 = fcmp oeq double %65, %66
  %68 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [55 x i8] }* @.str.12 to i8*), i1 %67)
  %69 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %70 = call double @topOf(%struct.VirtualList* %69, i32 1)
  %71 = fcmp oeq double %70, 0x4036000000000000
  br i1 %71, label %land.rhs, label %land.end

land.rhs:
  %72 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %73 = call double @topOf(%struct.VirtualList* %72, i32 2)
  %74 = fcmp oeq double %73, 0x404C800000000000
  br label %land.end

land.end:
  %75 = phi i1 [ false, %ovf.ok ], [ %74, %land.rhs ]
  %76 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.13 to i8*), i1 %75)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define internal void @ends(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %p.addr = alloca %struct.Page*, align 8
  %Page.obj = alloca %struct.Page, align 8
  %count.addr = alloca %struct.Signal$i32*, align 8
  %input.addr = alloca %struct.Input*, align 8
  %list.addr = alloca %struct.VirtualList*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  call void @Page.constructor(%struct.Page* %Page.obj, i32 1000, i32 30, i32 100)
  store %struct.Page* %Page.obj, %struct.Page** %p.addr, align 8
  %0 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %1 = getelementptr inbounds %struct.Page, %struct.Page* %0, i32 0, i32 3
  %2 = load %struct.Signal$i32*, %struct.Signal$i32** %1, align 8, !tbaa !25
  store %struct.Signal$i32* %2, %struct.Signal$i32** %count.addr, align 8
  %3 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %4 = getelementptr inbounds %struct.Page, %struct.Page* %3, i32 0, i32 2
  %5 = load %struct.Input*, %struct.Input** %4, align 8, !tbaa !36
  store %struct.Input* %5, %struct.Input** %input.addr, align 8
  %6 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %7 = getelementptr inbounds %struct.Page, %struct.Page* %6, i32 0, i32 4
  %8 = load %struct.VirtualList*, %struct.VirtualList** %7, align 8, !tbaa !30
  store %struct.VirtualList* %8, %struct.VirtualList** %list.addr, align 8
  %9 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %10 = getelementptr inbounds %struct.Page, %struct.Page* %9, i32 0, i32 1
  %11 = load %struct.Ui*, %struct.Ui** %10, align 8, !tbaa !24
  store %struct.Ui* %11, %struct.Ui** %ui.addr, align 8
  %12 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %13 = getelementptr inbounds %struct.Input, %struct.Input* %12, i32 0, i32 2
  %14 = load %struct.Focus*, %struct.Focus** %13, align 8, !tbaa !43
  %15 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %16 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %15, i32 0, i32 0
  %17 = load %struct.UiNode*, %struct.UiNode** %16, align 8, !tbaa !35
  %18 = call i1 @nish.Focus.focus(%struct.Focus* %14, %struct.UiNode* %17)
  %19 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.key(%struct.Input* %19, i32 27, i32 0, i32 0, i32 1)
  %20 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %21 = getelementptr inbounds %struct.Ui, %struct.Ui* %20, i32 0, i32 1
  %22 = load %struct.Dirty*, %struct.Dirty** %21, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %22)
  %23 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %24 = call i1 @isFilled(%struct.Page* %23)
  br i1 %24, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %25 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %26 = call i32 @nish.VirtualList.last(%struct.VirtualList* %25)
  %27 = icmp eq i32 %26, 999
  br label %land.end.1

land.end.1:
  %28 = phi i1 [ false, %entry ], [ %27, %land.rhs.1 ]
  br i1 %28, label %land.rhs, label %land.end

land.rhs:
  %29 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %30 = call double @topOf(%struct.VirtualList* %29, i32 999)
  %31 = fcmp oeq double %30, 0x4044000000000000
  br label %land.end

land.end:
  %32 = phi i1 [ false, %land.end.1 ], [ %31, %land.rhs ]
  %33 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.14 to i8*), i1 %32)
  %34 = load %struct.Signal$i32*, %struct.Signal$i32** %count.addr, align 8
  %35 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %34, i32 500)
  %36 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %37 = getelementptr inbounds %struct.Ui, %struct.Ui* %36, i32 0, i32 1
  %38 = load %struct.Dirty*, %struct.Dirty** %37, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %38)
  %39 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %40 = call i1 @isFilled(%struct.Page* %39)
  br i1 %40, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %41 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %42 = call i32 @nish.VirtualList.last(%struct.VirtualList* %41)
  %43 = icmp eq i32 %42, 499
  br label %land.end.3

land.end.3:
  %44 = phi i1 [ false, %land.end ], [ %43, %land.rhs.3 ]
  br i1 %44, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %45 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %46 = call double @topOf(%struct.VirtualList* %45, i32 499)
  %47 = fcmp oeq double %46, 0x4044000000000000
  br label %land.end.2

land.end.2:
  %48 = phi i1 [ false, %land.end.3 ], [ %47, %land.rhs.2 ]
  %49 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.15 to i8*), i1 %48)
  %50 = load %struct.Signal$i32*, %struct.Signal$i32** %count.addr, align 8
  %51 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %50, i32 0)
  %52 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %53 = getelementptr inbounds %struct.Ui, %struct.Ui* %52, i32 0, i32 1
  %54 = load %struct.Dirty*, %struct.Dirty** %53, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %54)
  %55 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %56 = call i64 @nish_arena_mark()
  %57 = call i8* @Page.range(%struct.Page* %55)
  %58 = call i8* @nish_arena_keep(i64 %56, i8* %57)
  %59 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.16 to i8*), i8* %58, i8* bitcast ({ i64, [6 x i8] }* @.str.17 to i8*))
  %60 = load %struct.Signal$i32*, %struct.Signal$i32** %count.addr, align 8
  %61 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %60, i32 2)
  %62 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %63 = getelementptr inbounds %struct.Ui, %struct.Ui* %62, i32 0, i32 1
  %64 = load %struct.Dirty*, %struct.Dirty** %63, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %64)
  %65 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %66 = call i64 @nish_arena_mark()
  %67 = call i8* @Page.range(%struct.Page* %65)
  %68 = call i8* @nish_arena_keep(i64 %66, i8* %67)
  %69 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [13 x i8] }* @.str.18 to i8*), i8* %68, i8* bitcast ({ i64, [4 x i8] }* @.str.19 to i8*))
  %70 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %71 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %70, i32 0, i32 1
  %72 = load %struct.Scroll*, %struct.Scroll** %71, align 8, !tbaa !32
  %73 = call double @nish.Scroll.endY(%struct.Scroll* %72)
  %74 = fcmp oeq double %73, 0x0000000000000000
  br i1 %74, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %75 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %76 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %75, i32 0, i32 1
  %77 = load %struct.Scroll*, %struct.Scroll** %76, align 8, !tbaa !32
  %78 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %77, i32 0, i32 2
  %79 = load %struct.Signal$f64*, %struct.Signal$f64** %78, align 8, !tbaa !34
  %80 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %79)
  %81 = fcmp oeq double %80, 0x0000000000000000
  br label %land.end.4

land.end.4:
  %82 = phi i1 [ false, %land.end.2 ], [ %81, %land.rhs.4 ]
  %83 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.20 to i8*), i1 %82)
  %84 = load %struct.Signal$i32*, %struct.Signal$i32** %count.addr, align 8
  %85 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %84, i32 2147483647)
  %86 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %87 = getelementptr inbounds %struct.Ui, %struct.Ui* %86, i32 0, i32 1
  %88 = load %struct.Dirty*, %struct.Dirty** %87, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %88)
  %89 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %90 = call i8* @Page.to(%struct.Page* %89, double 0x7E37E43C8800759C)
  %91 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %92 = call i32 @nish.VirtualList.last(%struct.VirtualList* %91)
  %93 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.21 to i8*), i32 %92, i32 16777215)
  %94 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %95 = call i8* @Page.to(%struct.Page* %94, double 0xFFF8000000000000)
  %96 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.22 to i8*), i8* %95, i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*))
  ret void
}

define internal void @steps(%struct.Page* noundef nonnull readonly align 8 dereferenceable(40) nocapture %p, double noundef %by) #0 {
entry:
  %i.addr = alloca i32, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 300
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = getelementptr inbounds %struct.Page, %struct.Page* %p, i32 0, i32 2
  %3 = load %struct.Input*, %struct.Input** %2, align 8, !tbaa !36
  call void @nish.Input.wheel(%struct.Input* %3, double 0x0000000000000000, double %by)
  %4 = getelementptr inbounds %struct.Page, %struct.Page* %p, i32 0, i32 1
  %5 = load %struct.Ui*, %struct.Ui** %4, align 8, !tbaa !24
  %6 = getelementptr inbounds %struct.Ui, %struct.Ui* %5, i32 0, i32 1
  %7 = load %struct.Dirty*, %struct.Dirty** %6, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %7)
  br label %for.inc

for.inc:
  %8 = load i32, i32* %i.addr, align 4
  %9 = add nsw i32 %8, 1
  store i32 %9, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @jumps(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %p.addr = alloca %struct.Page*, align 8
  %Page.obj = alloca %struct.Page, align 8
  %input.addr = alloca %struct.Input*, align 8
  %list.addr = alloca %struct.VirtualList*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %nodes.addr = alloca i32, align 4
  %size.addr = alloca i32, align 4
  %used.addr = alloca i64, align 8
  call void @Page.constructor(%struct.Page* %Page.obj, i32 1000000, i32 30, i32 100)
  store %struct.Page* %Page.obj, %struct.Page** %p.addr, align 8
  %0 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %1 = getelementptr inbounds %struct.Page, %struct.Page* %0, i32 0, i32 2
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !36
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %4 = getelementptr inbounds %struct.Page, %struct.Page* %3, i32 0, i32 4
  %5 = load %struct.VirtualList*, %struct.VirtualList** %4, align 8, !tbaa !30
  store %struct.VirtualList* %5, %struct.VirtualList** %list.addr, align 8
  %6 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %7 = getelementptr inbounds %struct.Page, %struct.Page* %6, i32 0, i32 1
  %8 = load %struct.Ui*, %struct.Ui** %7, align 8, !tbaa !24
  store %struct.Ui* %8, %struct.Ui** %ui.addr, align 8
  %9 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  call void @nish.VirtualList.scrollToIndex(%struct.VirtualList* %9, i32 600002)
  %10 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %11 = getelementptr inbounds %struct.Ui, %struct.Ui* %10, i32 0, i32 1
  %12 = load %struct.Dirty*, %struct.Dirty** %11, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %12)
  %13 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %14 = call i32 @nish.VirtualList.first(%struct.VirtualList* %13)
  %15 = icmp eq i32 %14, 600002
  br i1 %15, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %16 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %17 = call double @topOf(%struct.VirtualList* %16, i32 600002)
  %18 = fcmp oeq double %17, 0x0000000000000000
  br label %land.end.1

land.end.1:
  %19 = phi i1 [ false, %entry ], [ %18, %land.rhs.1 ]
  br i1 %19, label %land.rhs, label %land.end

land.rhs:
  %20 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %21 = call i1 @isFilled(%struct.Page* %20)
  br label %land.end

land.end:
  %22 = phi i1 [ false, %land.end.1 ], [ %21, %land.rhs ]
  %23 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.23 to i8*), i1 %22)
  %24 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  call void @nish.VirtualList.scrollToIndex(%struct.VirtualList* %24, i32 600000)
  %25 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %26 = getelementptr inbounds %struct.Ui, %struct.Ui* %25, i32 0, i32 1
  %27 = load %struct.Dirty*, %struct.Dirty** %26, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %27)
  %28 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %29 = call i32 @nish.VirtualList.first(%struct.VirtualList* %28)
  %30 = icmp eq i32 %29, 600000
  br i1 %30, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %31 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %32 = call double @topOf(%struct.VirtualList* %31, i32 600000)
  %33 = fcmp oeq double %32, 0x0000000000000000
  br label %land.end.3

land.end.3:
  %34 = phi i1 [ false, %land.end ], [ %33, %land.rhs.3 ]
  br i1 %34, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %35 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %36 = call i1 @isFilled(%struct.Page* %35)
  br label %land.end.2

land.end.2:
  %37 = phi i1 [ false, %land.end.3 ], [ %36, %land.rhs.2 ]
  %38 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.24 to i8*), i1 %37)
  %39 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %40 = getelementptr inbounds %struct.Ui, %struct.Ui* %39, i32 0, i32 1
  %41 = load %struct.Dirty*, %struct.Dirty** %40, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %41)
  %42 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %43 = call double @topOf(%struct.VirtualList* %42, i32 600000)
  %44 = fcmp oeq double %43, 0x0000000000000000
  %45 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.25 to i8*), i1 %44)
  %46 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  call void @nish.VirtualList.scrollToIndex(%struct.VirtualList* %46, i32 1000000)
  %47 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %48 = getelementptr inbounds %struct.Ui, %struct.Ui* %47, i32 0, i32 1
  %49 = load %struct.Dirty*, %struct.Dirty** %48, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %49)
  %50 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %51 = call i32 @nish.VirtualList.last(%struct.VirtualList* %50)
  %52 = sub nsw i32 1000000, 1
  %53 = icmp eq i32 %51, %52
  br i1 %53, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %54 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %55 = sub nsw i32 1000000, 1
  %56 = call double @topOf(%struct.VirtualList* %54, i32 %55)
  %57 = fcmp oeq double %56, 0x4044000000000000
  br label %land.end.4

land.end.4:
  %58 = phi i1 [ false, %land.end.2 ], [ %57, %land.rhs.4 ]
  %59 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.26 to i8*), i1 %58)
  %60 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %61 = fneg double 0x407F400000000000
  call void @nish.Input.wheel(%struct.Input* %60, double 0x0000000000000000, double %61)
  %62 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %63 = getelementptr inbounds %struct.Ui, %struct.Ui* %62, i32 0, i32 1
  %64 = load %struct.Dirty*, %struct.Dirty** %63, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %64)
  %65 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %66 = call i1 @isFilled(%struct.Page* %65)
  br i1 %66, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %67 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %68 = call i32 @nish.VirtualList.last(%struct.VirtualList* %67)
  %69 = sub nsw i32 1000000, 5
  %70 = icmp slt i32 %68, %69
  br label %land.end.5

land.end.5:
  %71 = phi i1 [ false, %land.end.4 ], [ %70, %land.rhs.5 ]
  %72 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.27 to i8*), i1 %71)
  %73 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %74 = call i8* @Page.to(%struct.Page* %73, double 0x0000000000000000)
  %75 = load %struct.Page*, %struct.Page** %p.addr, align 8
  call void @steps(%struct.Page* %75, double 0x4040800000000000)
  %76 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %77 = fneg double 0x4040800000000000
  call void @steps(%struct.Page* %76, double %77)
  %78 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %79 = getelementptr inbounds %struct.Page, %struct.Page* %78, i32 0, i32 0
  %80 = load %struct.Rt*, %struct.Rt** %79, align 8, !tbaa !23
  %81 = getelementptr inbounds %struct.Rt, %struct.Rt* %80, i32 0, i32 0
  %82 = load %struct.nish_array*, %struct.nish_array** %81, align 8, !tbaa !45
  %83 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %82, i64 0, i32 0
  %84 = load i64, i64* %83, align 8, !alias.scope !3, !noalias !4, !tbaa !38
  %85 = trunc i64 %84 to i32
  store i32 %85, i32* %nodes.addr, align 4
  %86 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %87 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %86, i32 0, i32 3
  %88 = load %struct.nish_array*, %struct.nish_array** %87, align 8, !tbaa !37
  %89 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %88, i64 0, i32 0
  %90 = load i64, i64* %89, align 8, !alias.scope !3, !noalias !4, !tbaa !38
  %91 = trunc i64 %90 to i32
  store i32 %91, i32* %size.addr, align 4
  %92 = call i64 @nish_arena_used()
  store i64 %92, i64* %used.addr, align 8
  %93 = load %struct.Page*, %struct.Page** %p.addr, align 8
  call void @steps(%struct.Page* %93, double 0x4040800000000000)
  %94 = call i64 @nish_arena_used()
  %95 = load i64, i64* %used.addr, align 8
  %96 = icmp eq i64 %94, %95
  %97 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.28 to i8*), i1 %96)
  %98 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %99 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %98, i32 0, i32 3
  %100 = load %struct.nish_array*, %struct.nish_array** %99, align 8, !tbaa !37
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %100, i64 0, i32 0
  %102 = load i64, i64* %101, align 8, !alias.scope !3, !noalias !4, !tbaa !38
  %103 = trunc i64 %102 to i32
  %104 = load i32, i32* %size.addr, align 4
  %105 = icmp eq i32 %103, %104
  br i1 %105, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %106 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %107 = getelementptr inbounds %struct.Page, %struct.Page* %106, i32 0, i32 0
  %108 = load %struct.Rt*, %struct.Rt** %107, align 8, !tbaa !23
  %109 = getelementptr inbounds %struct.Rt, %struct.Rt* %108, i32 0, i32 0
  %110 = load %struct.nish_array*, %struct.nish_array** %109, align 8, !tbaa !45
  %111 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %110, i64 0, i32 0
  %112 = load i64, i64* %111, align 8, !alias.scope !3, !noalias !4, !tbaa !38
  %113 = trunc i64 %112 to i32
  %114 = load i32, i32* %nodes.addr, align 4
  %115 = icmp eq i32 %113, %114
  br label %land.end.6

land.end.6:
  %116 = phi i1 [ false, %land.end.5 ], [ %115, %land.rhs.6 ]
  %117 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.29 to i8*), i1 %116)
  ret void
}

define internal void @firsts(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %p.addr = alloca %struct.Page*, align 8
  %Page.obj = alloca %struct.Page, align 8
  call void @Page.constructor(%struct.Page* %Page.obj, i32 1000000, i32 30, i32 100)
  store %struct.Page* %Page.obj, %struct.Page** %p.addr, align 8
  %0 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %1 = getelementptr inbounds %struct.Page, %struct.Page* %0, i32 0, i32 4
  %2 = load %struct.VirtualList*, %struct.VirtualList** %1, align 8, !tbaa !30
  %3 = sub nsw i32 1000000, 2
  call void @nish.VirtualList.scrollToIndex(%struct.VirtualList* %2, i32 %3)
  %4 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %5 = getelementptr inbounds %struct.Page, %struct.Page* %4, i32 0, i32 1
  %6 = load %struct.Ui*, %struct.Ui** %5, align 8, !tbaa !24
  %7 = getelementptr inbounds %struct.Ui, %struct.Ui* %6, i32 0, i32 1
  %8 = load %struct.Dirty*, %struct.Dirty** %7, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %8)
  %9 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %10 = getelementptr inbounds %struct.Page, %struct.Page* %9, i32 0, i32 4
  %11 = load %struct.VirtualList*, %struct.VirtualList** %10, align 8, !tbaa !30
  %12 = sub nsw i32 1000000, 2
  %13 = call double @topOf(%struct.VirtualList* %11, i32 %12)
  %14 = fcmp oeq double %13, 0x0000000000000000
  %15 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [65 x i8] }* @.str.30 to i8*), i1 %14)
  ret void
}

define internal void @resizes(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %p.addr = alloca %struct.Page*, align 8
  %Page.obj = alloca %struct.Page, align 8
  %list.addr = alloca %struct.VirtualList*, align 8
  %y.addr = alloca i32, align 4
  %isRight.addr = alloca i1, align 1
  %i.addr = alloca i32, align 4
  %room.addr = alloca i32, align 4
  %i.addr.1 = alloca i32, align 4
  call void @Page.constructor(%struct.Page* %Page.obj, i32 40, i32 30, i32 100)
  store %struct.Page* %Page.obj, %struct.Page** %p.addr, align 8
  %0 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %1 = getelementptr inbounds %struct.Page, %struct.Page* %0, i32 0, i32 4
  %2 = load %struct.VirtualList*, %struct.VirtualList** %1, align 8, !tbaa !30
  store %struct.VirtualList* %2, %struct.VirtualList** %list.addr, align 8
  store i32 0, i32* %y.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %y.addr, align 4
  %4 = icmp sle i32 %3, 1600
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %6 = load i32, i32* %y.addr, align 4
  %7 = sitofp i32 %6 to double
  %8 = call i8* @Page.to(%struct.Page* %5, double %7)
  br label %for.inc

for.inc:
  %9 = load i32, i32* %y.addr, align 4
  %10 = add nsw i32 %9, 50
  store i32 %10, i32* %y.addr, align 4
  br label %for.cond

for.end:
  %11 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %12 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %11, i32 0, i32 1
  %13 = load %struct.Scroll*, %struct.Scroll** %12, align 8, !tbaa !32
  %14 = call double @nish.Scroll.endY(%struct.Scroll* %13)
  %15 = fcmp oeq double %14, 0x4097700000000000
  %16 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [56 x i8] }* @.str.31 to i8*), i1 %15)
  store i1 true, i1* %isRight.addr, align 1
  store i32 0, i32* %i.addr, align 4
  br label %for.cond.1

for.cond.1:
  %17 = load i32, i32* %i.addr, align 4
  %18 = icmp slt i32 %17, 60
  br i1 %18, label %for.body.1, label %for.end.1

for.body.1:
  %19 = load i32, i32* %i.addr, align 4
  %20 = mul nsw i32 %19, 70
  %21 = srem i32 %20, 300
  %22 = add nsw i32 %21, 100
  store i32 %22, i32* %room.addr, align 4
  %23 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %24 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %23, i32 0, i32 0
  %25 = load %struct.UiNode*, %struct.UiNode** %24, align 8, !tbaa !35
  %26 = load i32, i32* %room.addr, align 4
  %27 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %25, i32 %26)
  %28 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %29 = load i32, i32* %i.addr, align 4
  %30 = srem i32 %29, 7
  %31 = icmp eq i32 %30, 0
  br i1 %31, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %32 = load i32, i32* %i.addr, align 4
  %33 = mul nsw i32 %32, 370
  %34 = srem i32 %33, 1600
  %35 = sitofp i32 %34 to double
  br label %cond.end

cond.end:
  %36 = phi double [ 0x7E37E43C8800759C, %cond.true ], [ %35, %cond.false ]
  %37 = call i8* @Page.to(%struct.Page* %28, double %36)
  %38 = load i1, i1* %isRight.addr, align 1
  br i1 %38, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %39 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %40 = call i1 @isFilled(%struct.Page* %39)
  br label %land.end.1

land.end.1:
  %41 = phi i1 [ false, %cond.end ], [ %40, %land.rhs.1 ]
  br i1 %41, label %land.rhs, label %land.end

land.rhs:
  %42 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %43 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %42, i32 0, i32 1
  %44 = load %struct.Scroll*, %struct.Scroll** %43, align 8, !tbaa !32
  %45 = call double @nish.Scroll.endY(%struct.Scroll* %44)
  %46 = load i32, i32* %room.addr, align 4
  %47 = sitofp i32 %46 to double
  %48 = fsub double 0x4099000000000000, %47
  %49 = fcmp oeq double %45, %48
  br label %land.end

land.end:
  %50 = phi i1 [ false, %land.end.1 ], [ %49, %land.rhs ]
  store i1 %50, i1* %isRight.addr, align 1
  br label %for.inc.1

for.inc.1:
  %51 = load i32, i32* %i.addr, align 4
  %52 = add nsw i32 %51, 1
  store i32 %52, i32* %i.addr, align 4
  br label %for.cond.1

for.end.1:
  %53 = load i1, i1* %isRight.addr, align 1
  %54 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [63 x i8] }* @.str.32 to i8*), i1 %53)
  %55 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %56 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %55, i32 0, i32 0
  %57 = load %struct.UiNode*, %struct.UiNode** %56, align 8, !tbaa !35
  %58 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %57, i32 100)
  store i1 true, i1* %isRight.addr, align 1
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.2

for.cond.2:
  %59 = load i32, i32* %i.addr.1, align 4
  %60 = icmp slt i32 %59, 40
  br i1 %60, label %for.body.2, label %for.end.2

for.body.2:
  %61 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %62 = load i32, i32* %i.addr.1, align 4
  %63 = mul nsw i32 %62, 370
  %64 = srem i32 %63, 900
  %65 = sitofp i32 %64 to double
  %66 = call i8* @Page.to(%struct.Page* %61, double %65)
  %67 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %68 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %67, i32 0, i32 0
  %69 = load %struct.UiNode*, %struct.UiNode** %68, align 8, !tbaa !35
  %70 = load i32, i32* %i.addr.1, align 4
  %71 = srem i32 %70, 2
  %72 = sub nsw i32 101, %71
  %73 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %69, i32 %72)
  %74 = load i32, i32* %i.addr.1, align 4
  %75 = sitofp i32 %74 to double
  %76 = fsub double 0x4095B80000000000, %75
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TO, i64 0, i32 2
  %78 = load i8*, i8** %77, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %79 = bitcast i8* %78 to double*
  %80 = getelementptr inbounds double, double* %79, i64 0
  store double %76, double* %80, align 8, !alias.scope !4, !noalias !3, !tbaa !20
  %81 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %82 = getelementptr inbounds %struct.Page, %struct.Page* %81, i32 0, i32 1
  %83 = load %struct.Ui*, %struct.Ui** %82, align 8, !tbaa !24
  %84 = getelementptr inbounds %struct.Ui, %struct.Ui* %83, i32 0, i32 1
  %85 = load %struct.Dirty*, %struct.Dirty** %84, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %85)
  %86 = load i1, i1* %isRight.addr, align 1
  br i1 %86, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %87 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %88 = call i1 @isFilled(%struct.Page* %87)
  br label %land.end.3

land.end.3:
  %89 = phi i1 [ false, %for.body.2 ], [ %88, %land.rhs.3 ]
  br i1 %89, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %90 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %91 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %90, i32 0, i32 1
  %92 = load %struct.Scroll*, %struct.Scroll** %91, align 8, !tbaa !32
  %93 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %92, i32 0, i32 2
  %94 = load %struct.Signal$f64*, %struct.Signal$f64** %93, align 8, !tbaa !34
  %95 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %94)
  %96 = load i32, i32* %i.addr.1, align 4
  %97 = sitofp i32 %96 to double
  %98 = fsub double 0x4095B80000000000, %97
  %99 = fcmp oeq double %95, %98
  br label %land.end.2

land.end.2:
  %100 = phi i1 [ false, %land.end.3 ], [ %99, %land.rhs.2 ]
  store i1 %100, i1* %isRight.addr, align 1
  br label %for.inc.2

for.inc.2:
  %101 = load i32, i32* %i.addr.1, align 4
  %102 = add nsw i32 %101, 1
  store i32 %102, i32* %i.addr.1, align 4
  br label %for.cond.2

for.end.2:
  %103 = load i1, i1* %isRight.addr, align 1
  %104 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [66 x i8] }* @.str.33 to i8*), i1 %103)
  ret void
}

define internal noundef zeroext i1 @isFull(i32 noundef %rowHeight, i32 noundef %room) #0 {
entry:
  %p.addr = alloca %struct.Page*, align 8
  %Page.obj = alloca %struct.Page, align 8
  %list.addr = alloca %struct.VirtualList*, align 8
  %last.addr = alloca %struct.Row*, align 8
  %row.addr = alloca %struct.Row*, align 8
  %forof.idx = alloca i64, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_FLAT, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to i32*
  %3 = getelementptr inbounds i32, i32* %2, i64 0
  store i32 %rowHeight, i32* %3, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  call void @Page.constructor(%struct.Page* %Page.obj, i32 1000, i32 100, i32 %room)
  store %struct.Page* %Page.obj, %struct.Page** %p.addr, align 8
  %4 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %5 = getelementptr inbounds %struct.Page, %struct.Page* %4, i32 0, i32 4
  %6 = load %struct.VirtualList*, %struct.VirtualList** %5, align 8, !tbaa !30
  store %struct.VirtualList* %6, %struct.VirtualList** %list.addr, align 8
  %7 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %8 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %9 = call i32 @nish.VirtualList.last(%struct.VirtualList* %8)
  %10 = call %struct.Row* @rowOf(%struct.VirtualList* %7, i32 %9)
  store %struct.Row* %10, %struct.Row** %last.addr, align 8
  %11 = load %struct.Row*, %struct.Row** %last.addr, align 8
  %12 = icmp eq %struct.Row* %11, null
  br i1 %12, label %lor.end, label %lor.rhs

lor.rhs:
  %13 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %14 = call double @topOf(%struct.VirtualList* %13, i32 0)
  %15 = fcmp une double %14, 0x0000000000000000
  br label %lor.end

lor.end:
  %16 = phi i1 [ true, %entry ], [ %15, %lor.rhs ]
  br i1 %16, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  %17 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %18 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %17, i32 0, i32 3
  %19 = load %struct.nish_array*, %struct.nish_array** %18, align 8, !tbaa !37
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %20 = load i64, i64* %forof.idx, align 8
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  %22 = load i64, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !38
  %23 = icmp ult i64 %20, %22
  br i1 %23, label %forof.body, label %forof.end

forof.body:
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %26 = bitcast i8* %25 to %struct.Row**
  %27 = getelementptr inbounds %struct.Row*, %struct.Row** %26, i64 %20
  %28 = load %struct.Row*, %struct.Row** %27, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Row* %28, %struct.Row** %row.addr, align 8
  %29 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %30 = getelementptr inbounds %struct.Row, %struct.Row* %29, i32 0, i32 1
  %31 = load %struct.Signal$i32*, %struct.Signal$i32** %30, align 8, !tbaa !18
  %32 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %31)
  %33 = icmp sge i32 %32, 0
  br i1 %33, label %land.rhs, label %land.end

land.rhs:
  %34 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %35 = getelementptr inbounds %struct.Row, %struct.Row* %34, i32 0, i32 2
  %36 = load %struct.UiNode*, %struct.UiNode** %35, align 8, !tbaa !39
  %37 = call double @nish.UiNode.h(%struct.UiNode* %36)
  %38 = sitofp i32 %rowHeight to double
  %39 = fcmp une double %37, %38
  br label %land.end

land.end:
  %40 = phi i1 [ false, %forof.body ], [ %39, %land.rhs ]
  br i1 %40, label %if.then.1, label %if.end.1

if.then.1:
  ret i1 false

if.end.1:
  br label %forof.inc

forof.inc:
  %41 = load i64, i64* %forof.idx, align 8
  %42 = add i64 %41, 1
  store i64 %42, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %43 = load %struct.Row*, %struct.Row** %last.addr, align 8
  %44 = getelementptr inbounds %struct.Row, %struct.Row* %43, i32 0, i32 2
  %45 = load %struct.UiNode*, %struct.UiNode** %44, align 8, !tbaa !39
  %46 = call double @nish.UiNode.y(%struct.UiNode* %45)
  %47 = sitofp i32 %room to double
  %48 = fcmp olt double %46, %47
  br i1 %48, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %49 = load %struct.Row*, %struct.Row** %last.addr, align 8
  %50 = getelementptr inbounds %struct.Row, %struct.Row* %49, i32 0, i32 2
  %51 = load %struct.UiNode*, %struct.UiNode** %50, align 8, !tbaa !39
  %52 = call double @nish.UiNode.y(%struct.UiNode* %51)
  %53 = load %struct.Row*, %struct.Row** %last.addr, align 8
  %54 = getelementptr inbounds %struct.Row, %struct.Row* %53, i32 0, i32 2
  %55 = load %struct.UiNode*, %struct.UiNode** %54, align 8, !tbaa !39
  %56 = call double @nish.UiNode.h(%struct.UiNode* %55)
  %57 = fadd double %52, %56
  %58 = sitofp i32 %room to double
  %59 = fcmp oge double %57, %58
  br label %land.end.1

land.end.1:
  %60 = phi i1 [ false, %forof.end ], [ %59, %land.rhs.1 ]
  ret i1 %60
}

define internal void @lows(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %0 = call i1 @isFull(i32 10, i32 1000)
  %1 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [44 x i8] }* @.str.34 to i8*), i1 %0)
  %2 = call i1 @isFull(i32 40, i32 2000)
  %3 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.35 to i8*), i1 %2)
  %4 = call i1 @isFull(i32 77, i32 1000)
  %5 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.36 to i8*), i1 %4)
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_FLAT, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = bitcast i8* %7 to i32*
  %9 = getelementptr inbounds i32, i32* %8, i64 0
  store i32 0, i32* %9, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  ret void
}

define internal void @flick(%struct.Page* noundef nonnull readonly align 8 dereferenceable(40) nocapture %p) #0 {
entry:
  %input.addr = alloca %struct.Input*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %0 = getelementptr inbounds %struct.Page, %struct.Page* %p, i32 0, i32 2
  %1 = load %struct.Input*, %struct.Input** %0, align 8, !tbaa !36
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
  %13 = load %struct.Dirty*, %struct.Dirty** %12, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %13)
  ret void
}

define internal void @glides(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %p.addr = alloca %struct.Page*, align 8
  %Page.obj = alloca %struct.Page, align 8
  %input.addr = alloca %struct.Input*, align 8
  %list.addr = alloca %struct.VirtualList*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %routing.addr = alloca %struct.Routing*, align 8
  %from.addr = alloca double, align 8
  %isRight.addr = alloca i1, align 1
  %ms.addr = alloca i32, align 4
  %ms.addr.1 = alloca i32, align 4
  %ms.addr.2 = alloca i32, align 4
  call void @Page.constructor(%struct.Page* %Page.obj, i32 1000000, i32 30, i32 100)
  store %struct.Page* %Page.obj, %struct.Page** %p.addr, align 8
  %0 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %1 = getelementptr inbounds %struct.Page, %struct.Page* %0, i32 0, i32 2
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !36
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %4 = getelementptr inbounds %struct.Page, %struct.Page* %3, i32 0, i32 4
  %5 = load %struct.VirtualList*, %struct.VirtualList** %4, align 8, !tbaa !30
  store %struct.VirtualList* %5, %struct.VirtualList** %list.addr, align 8
  %6 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %7 = getelementptr inbounds %struct.Page, %struct.Page* %6, i32 0, i32 1
  %8 = load %struct.Ui*, %struct.Ui** %7, align 8, !tbaa !24
  store %struct.Ui* %8, %struct.Ui** %ui.addr, align 8
  %9 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %10 = getelementptr inbounds %struct.Ui, %struct.Ui* %9, i32 0, i32 13
  %11 = load %struct.Routing*, %struct.Routing** %10, align 8, !tbaa !46
  store %struct.Routing* %11, %struct.Routing** %routing.addr, align 8
  %12 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %13 = call i8* @Page.to(%struct.Page* %12, double 0x40DD4C0000000000)
  %14 = load %struct.Page*, %struct.Page** %p.addr, align 8
  call void @flick(%struct.Page* %14)
  %15 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %16 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %15, i32 0, i32 1
  %17 = load %struct.Scroll*, %struct.Scroll** %16, align 8, !tbaa !32
  %18 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %17, i32 0, i32 2
  %19 = load %struct.Signal$f64*, %struct.Signal$f64** %18, align 8, !tbaa !34
  %20 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %19)
  store double %20, double* %from.addr, align 8
  %21 = load %struct.Routing*, %struct.Routing** %routing.addr, align 8
  %22 = getelementptr inbounds %struct.Routing, %struct.Routing* %21, i32 0, i32 6
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !48
  %24 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %25 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %24, i32 0, i32 0
  %26 = load %struct.UiNode*, %struct.UiNode** %25, align 8, !tbaa !35
  %27 = call i1 @nish.isNode(%struct.UiNode* %23, %struct.UiNode* %26)
  store i1 %27, i1* %isRight.addr, align 1
  store i32 1050, i32* %ms.addr, align 4
  br label %for.cond

for.cond:
  %28 = load i32, i32* %ms.addr, align 4
  %29 = icmp slt i32 %28, 1500
  br i1 %29, label %for.body, label %for.end

for.body:
  %30 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %31 = load i32, i32* %ms.addr, align 4
  %32 = sitofp i32 %31 to double
  %33 = call i1 @nish.Input.tick(%struct.Input* %30, double %32)
  %34 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %35 = getelementptr inbounds %struct.Ui, %struct.Ui* %34, i32 0, i32 1
  %36 = load %struct.Dirty*, %struct.Dirty** %35, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %36)
  %37 = load i1, i1* %isRight.addr, align 1
  br i1 %37, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %38 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %39 = call i1 @isFilled(%struct.Page* %38)
  br label %land.end.1

land.end.1:
  %40 = phi i1 [ false, %for.body ], [ %39, %land.rhs.1 ]
  br i1 %40, label %land.rhs, label %land.end

land.rhs:
  %41 = load %struct.Routing*, %struct.Routing** %routing.addr, align 8
  %42 = getelementptr inbounds %struct.Routing, %struct.Routing* %41, i32 0, i32 6
  %43 = load %struct.UiNode*, %struct.UiNode** %42, align 8, !tbaa !48
  %44 = icmp ne %struct.UiNode* %43, null
  br label %land.end

land.end:
  %45 = phi i1 [ false, %land.end.1 ], [ %44, %land.rhs ]
  store i1 %45, i1* %isRight.addr, align 1
  br label %for.inc

for.inc:
  %46 = load i32, i32* %ms.addr, align 4
  %47 = add nsw i32 %46, 10
  store i32 %47, i32* %ms.addr, align 4
  br label %for.cond

for.end:
  %48 = load i1, i1* %isRight.addr, align 1
  br i1 %48, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %49 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %50 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %49, i32 0, i32 1
  %51 = load %struct.Scroll*, %struct.Scroll** %50, align 8, !tbaa !32
  %52 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %51, i32 0, i32 2
  %53 = load %struct.Signal$f64*, %struct.Signal$f64** %52, align 8, !tbaa !34
  %54 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %53)
  %55 = load double, double* %from.addr, align 8
  %56 = fadd double %55, 0x4069000000000000
  %57 = fcmp ogt double %54, %56
  br label %land.end.2

land.end.2:
  %58 = phi i1 [ false, %for.end ], [ %57, %land.rhs.2 ]
  %59 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [42 x i8] }* @.str.37 to i8*), i1 %58)
  %60 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %61 = call i8* @Page.to(%struct.Page* %60, double 0x40ED4C0000000000)
  %62 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %62, i32 1, double 0x4049000000000000, double 0x403E000000000000, i32 1, double 0x409F400000000000)
  %63 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %63, i32 1, double 0x4049000000000000, double 0x404E000000000000, i32 4, double 0x409F680000000000)
  %64 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %64, i32 1, double 0x4049000000000000, double 0x4056800000000000, i32 4, double 0x409F900000000000)
  %65 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %65, i32 1, double 0x4049000000000000, double 0x4056800000000000, i32 3, double 0x409F900000000000)
  store i1 true, i1* %isRight.addr, align 1
  store i32 2030, i32* %ms.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %66 = load i32, i32* %ms.addr.1, align 4
  %67 = icmp slt i32 %66, 2500
  br i1 %67, label %for.body.1, label %for.end.1

for.body.1:
  %68 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %69 = load i32, i32* %ms.addr.1, align 4
  %70 = sitofp i32 %69 to double
  %71 = call i1 @nish.Input.tick(%struct.Input* %68, double %70)
  %72 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %73 = getelementptr inbounds %struct.Ui, %struct.Ui* %72, i32 0, i32 1
  %74 = load %struct.Dirty*, %struct.Dirty** %73, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %74)
  %75 = load i1, i1* %isRight.addr, align 1
  br i1 %75, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %76 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %77 = call i1 @isFilled(%struct.Page* %76)
  br label %land.end.4

land.end.4:
  %78 = phi i1 [ false, %for.body.1 ], [ %77, %land.rhs.4 ]
  br i1 %78, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %79 = load %struct.Routing*, %struct.Routing** %routing.addr, align 8
  %80 = getelementptr inbounds %struct.Routing, %struct.Routing* %79, i32 0, i32 6
  %81 = load %struct.UiNode*, %struct.UiNode** %80, align 8, !tbaa !48
  %82 = icmp ne %struct.UiNode* %81, null
  br label %land.end.3

land.end.3:
  %83 = phi i1 [ false, %land.end.4 ], [ %82, %land.rhs.3 ]
  store i1 %83, i1* %isRight.addr, align 1
  br label %for.inc.1

for.inc.1:
  %84 = load i32, i32* %ms.addr.1, align 4
  %85 = add nsw i32 %84, 10
  store i32 %85, i32* %ms.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %86 = load i1, i1* %isRight.addr, align 1
  br i1 %86, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %87 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %88 = call i32 @nish.VirtualList.first(%struct.VirtualList* %87)
  %89 = icmp slt i32 %88, 1990
  br label %land.end.5

land.end.5:
  %90 = phi i1 [ false, %for.end.1 ], [ %89, %land.rhs.5 ]
  %91 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [40 x i8] }* @.str.38 to i8*), i1 %90)
  %92 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  call void @nish.VirtualList.scrollToIndex(%struct.VirtualList* %92, i32 5000)
  store i32 1500, i32* %ms.addr.2, align 4
  br label %for.cond.2

for.cond.2:
  %93 = load i32, i32* %ms.addr.2, align 4
  %94 = icmp slt i32 %93, 1600
  br i1 %94, label %for.body.2, label %for.end.2

for.body.2:
  %95 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %96 = load i32, i32* %ms.addr.2, align 4
  %97 = sitofp i32 %96 to double
  %98 = call i1 @nish.Input.tick(%struct.Input* %95, double %97)
  %99 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %100 = getelementptr inbounds %struct.Ui, %struct.Ui* %99, i32 0, i32 1
  %101 = load %struct.Dirty*, %struct.Dirty** %100, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %101)
  br label %for.inc.2

for.inc.2:
  %102 = load i32, i32* %ms.addr.2, align 4
  %103 = add nsw i32 %102, 10
  store i32 %103, i32* %ms.addr.2, align 4
  br label %for.cond.2

for.end.2:
  %104 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %105 = call double @topOf(%struct.VirtualList* %104, i32 5000)
  %106 = fcmp oeq double %105, 0x0000000000000000
  br i1 %106, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %107 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %108 = call i1 @isFilled(%struct.Page* %107)
  br label %land.end.7

land.end.7:
  %109 = phi i1 [ false, %for.end.2 ], [ %108, %land.rhs.7 ]
  br i1 %109, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %110 = load %struct.Routing*, %struct.Routing** %routing.addr, align 8
  %111 = getelementptr inbounds %struct.Routing, %struct.Routing* %110, i32 0, i32 6
  %112 = load %struct.UiNode*, %struct.UiNode** %111, align 8, !tbaa !48
  %113 = icmp eq %struct.UiNode* %112, null
  br label %land.end.6

land.end.6:
  %114 = phi i1 [ false, %land.end.7 ], [ %113, %land.rhs.6 ]
  %115 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.39 to i8*), i1 %114)
  %116 = load %struct.Page*, %struct.Page** %p.addr, align 8
  call void @flick(%struct.Page* %116)
  %117 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %118 = call i8* @Page.to(%struct.Page* %117, double 0x4085E00000000000)
  %119 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %120 = call i1 @nish.Input.tick(%struct.Input* %119, double 0x4090680000000000)
  %121 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %122 = getelementptr inbounds %struct.Ui, %struct.Ui* %121, i32 0, i32 1
  %123 = load %struct.Dirty*, %struct.Dirty** %122, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %123)
  %124 = load %struct.Routing*, %struct.Routing** %routing.addr, align 8
  %125 = getelementptr inbounds %struct.Routing, %struct.Routing* %124, i32 0, i32 6
  %126 = load %struct.UiNode*, %struct.UiNode** %125, align 8, !tbaa !48
  %127 = icmp eq %struct.UiNode* %126, null
  br i1 %127, label %land.rhs.9, label %land.end.9

land.rhs.9:
  %128 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %129 = call i1 @isFilled(%struct.Page* %128)
  br label %land.end.9

land.end.9:
  %130 = phi i1 [ false, %land.end.6 ], [ %129, %land.rhs.9 ]
  br i1 %130, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %131 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %132 = call i32 @nish.VirtualList.first(%struct.VirtualList* %131)
  %133 = icmp slt i32 %132, 30
  br label %land.end.8

land.end.8:
  %134 = phi i1 [ false, %land.end.9 ], [ %133, %land.rhs.8 ]
  %135 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [40 x i8] }* @.str.40 to i8*), i1 %134)
  ret void
}

define internal void @keeps(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %p.addr = alloca %struct.Page*, align 8
  %Page.obj = alloca %struct.Page, align 8
  %input.addr = alloca %struct.Input*, align 8
  %list.addr = alloca %struct.VirtualList*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %item.addr = alloca i32, align 4
  %row.addr = alloca %struct.Row*, align 8
  %size.addr = alloca i32, align 4
  call void @Page.constructor(%struct.Page* %Page.obj, i32 1000, i32 30, i32 100)
  store %struct.Page* %Page.obj, %struct.Page** %p.addr, align 8
  %0 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %1 = getelementptr inbounds %struct.Page, %struct.Page* %0, i32 0, i32 2
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !36
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %4 = getelementptr inbounds %struct.Page, %struct.Page* %3, i32 0, i32 4
  %5 = load %struct.VirtualList*, %struct.VirtualList** %4, align 8, !tbaa !30
  store %struct.VirtualList* %5, %struct.VirtualList** %list.addr, align 8
  %6 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %7 = getelementptr inbounds %struct.Page, %struct.Page* %6, i32 0, i32 1
  %8 = load %struct.Ui*, %struct.Ui** %7, align 8, !tbaa !24
  store %struct.Ui* %8, %struct.Ui** %ui.addr, align 8
  %9 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  call void @nish.VirtualList.scrollToIndex(%struct.VirtualList* %9, i32 60)
  %10 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %11 = getelementptr inbounds %struct.Ui, %struct.Ui* %10, i32 0, i32 1
  %12 = load %struct.Dirty*, %struct.Dirty** %11, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %12)
  store i32 61, i32* %item.addr, align 4
  %13 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %14 = load i32, i32* %item.addr, align 4
  %15 = call %struct.Row* @rowOf(%struct.VirtualList* %13, i32 %14)
  store %struct.Row* %15, %struct.Row** %row.addr, align 8
  %16 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %17 = icmp eq %struct.Row* %16, null
  br i1 %17, label %if.then, label %if.end

if.then:
  %18 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.41 to i8*), i1 false)
  ret void

if.end:
  %19 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %20 = getelementptr inbounds %struct.Input, %struct.Input* %19, i32 0, i32 2
  %21 = load %struct.Focus*, %struct.Focus** %20, align 8, !tbaa !43
  %22 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %23 = getelementptr inbounds %struct.Row, %struct.Row* %22, i32 0, i32 2
  %24 = load %struct.UiNode*, %struct.UiNode** %23, align 8, !tbaa !39
  %25 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %24, i32 0, i32 2
  %26 = load %struct.nish_array*, %struct.nish_array** %25, align 8, !tbaa !50
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 0
  %28 = load i64, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !38
  %29 = icmp ult i64 0, %28
  br i1 %29, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %28)
  unreachable

bounds.ok:
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %32 = bitcast i8* %31 to %struct.UiNode**
  %33 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %32, i64 0
  %34 = load %struct.UiNode*, %struct.UiNode** %33, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %35 = call i1 @nish.Focus.focus(%struct.Focus* %21, %struct.UiNode* %34)
  %36 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %37 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %36, i32 0, i32 3
  %38 = load %struct.nish_array*, %struct.nish_array** %37, align 8, !tbaa !37
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 0
  %40 = load i64, i64* %39, align 8, !alias.scope !3, !noalias !4, !tbaa !38
  %41 = trunc i64 %40 to i32
  store i32 %41, i32* %size.addr, align 4
  call void @higher(i32 -15)
  %42 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %43 = getelementptr inbounds %struct.Ui, %struct.Ui* %42, i32 0, i32 1
  %44 = load %struct.Dirty*, %struct.Dirty** %43, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %44)
  %45 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %46 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %45, i32 0, i32 3
  %47 = load %struct.nish_array*, %struct.nish_array** %46, align 8, !tbaa !37
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 0
  %49 = load i64, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !38
  %50 = trunc i64 %49 to i32
  %51 = load i32, i32* %size.addr, align 4
  %52 = icmp sgt i32 %50, %51
  %53 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.42 to i8*), i1 %52)
  %54 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %55 = getelementptr inbounds %struct.Row, %struct.Row* %54, i32 0, i32 1
  %56 = load %struct.Signal$i32*, %struct.Signal$i32** %55, align 8, !tbaa !18
  %57 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %56)
  %58 = load i32, i32* %item.addr, align 4
  %59 = icmp eq i32 %57, %58
  br i1 %59, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %60 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %61 = getelementptr inbounds %struct.Row, %struct.Row* %60, i32 0, i32 2
  %62 = load %struct.UiNode*, %struct.UiNode** %61, align 8, !tbaa !39
  %63 = call double @nish.UiNode.y(%struct.UiNode* %62)
  %64 = fcmp oeq double %63, 0x4014000000000000
  br label %land.end.1

land.end.1:
  %65 = phi i1 [ false, %bounds.ok ], [ %64, %land.rhs.1 ]
  br i1 %65, label %land.rhs, label %land.end

land.rhs:
  %66 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %67 = getelementptr inbounds %struct.Row, %struct.Row* %66, i32 0, i32 2
  %68 = load %struct.UiNode*, %struct.UiNode** %67, align 8, !tbaa !39
  %69 = call double @nish.UiNode.h(%struct.UiNode* %68)
  %70 = fcmp oeq double %69, 0x402E000000000000
  br label %land.end

land.end:
  %71 = phi i1 [ false, %land.end.1 ], [ %70, %land.rhs ]
  %72 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.43 to i8*), i1 %71)
  %73 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %74 = getelementptr inbounds %struct.Row, %struct.Row* %73, i32 0, i32 2
  %75 = load %struct.UiNode*, %struct.UiNode** %74, align 8, !tbaa !39
  %76 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %77 = getelementptr inbounds %struct.Input, %struct.Input* %76, i32 0, i32 2
  %78 = load %struct.Focus*, %struct.Focus** %77, align 8, !tbaa !43
  %79 = call %struct.UiNode* @nish.Focus.node(%struct.Focus* %78)
  %80 = call i1 @nish.holds(%struct.UiNode* %75, %struct.UiNode* %79)
  %81 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.44 to i8*), i1 %80)
  ret void
}

define internal void @odd(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %p.addr = alloca %struct.Page*, align 8
  %Page.obj = alloca %struct.Page, align 8
  %flat.addr = alloca %struct.Page*, align 8
  %Page.obj.1 = alloca %struct.Page, align 8
  %pattern.12204.addr = alloca %struct.Page*, align 8
  %Page.obj.2 = alloca %struct.Page, align 8
  %input.addr = alloca %struct.Input*, align 8
  %list.addr = alloca %struct.VirtualList*, align 8
  %isRight.addr = alloca i1, align 1
  %i.addr = alloca i32, align 4
  %row.addr = alloca %struct.Row*, align 8
  call void @Page.constructor(%struct.Page* %Page.obj, i32 1000, i32 -5, i32 100)
  store %struct.Page* %Page.obj, %struct.Page** %p.addr, align 8
  %0 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %1 = call i1 @isFilled(%struct.Page* %0)
  %2 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.45 to i8*), i1 %1)
  %3 = load %struct.Page*, %struct.Page** %p.addr, align 8
  %4 = call i64 @nish_arena_mark()
  %5 = call i8* @Page.range(%struct.Page* %3)
  %6 = call i8* @nish_arena_keep(i64 %4, i8* %5)
  %7 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.46 to i8*), i8* %6, i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*))
  call void @Page.constructor(%struct.Page* %Page.obj.1, i32 10, i32 30, i32 100)
  store %struct.Page* %Page.obj.1, %struct.Page** %flat.addr, align 8
  call void @higher(i32 1000)
  %8 = load %struct.Page*, %struct.Page** %flat.addr, align 8
  %9 = getelementptr inbounds %struct.Page, %struct.Page* %8, i32 0, i32 1
  %10 = load %struct.Ui*, %struct.Ui** %9, align 8, !tbaa !24
  %11 = getelementptr inbounds %struct.Ui, %struct.Ui* %10, i32 0, i32 1
  %12 = load %struct.Dirty*, %struct.Dirty** %11, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %12)
  %13 = load %struct.Page*, %struct.Page** %flat.addr, align 8
  %14 = call i64 @nish_arena_mark()
  %15 = call i8* @Page.range(%struct.Page* %13)
  %16 = call i8* @nish_arena_keep(i64 %14, i8* %15)
  %17 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.47 to i8*), i8* %16, i8* bitcast ({ i64, [4 x i8] }* @.str.48 to i8*))
  call void @higher(i32 0)
  %18 = load %struct.Page*, %struct.Page** %flat.addr, align 8
  %19 = getelementptr inbounds %struct.Page, %struct.Page* %18, i32 0, i32 1
  %20 = load %struct.Ui*, %struct.Ui** %19, align 8, !tbaa !24
  %21 = getelementptr inbounds %struct.Ui, %struct.Ui* %20, i32 0, i32 1
  %22 = load %struct.Dirty*, %struct.Dirty** %21, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %22)
  %23 = load %struct.Page*, %struct.Page** %flat.addr, align 8
  %24 = call i64 @nish_arena_mark()
  %25 = call i8* @Page.range(%struct.Page* %23)
  %26 = call i8* @nish_arena_keep(i64 %24, i8* %25)
  %27 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.49 to i8*), i8* %26, i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*))
  call void @Page.constructor(%struct.Page* %Page.obj.2, i32 1000, i32 30, i32 100)
  store %struct.Page* %Page.obj.2, %struct.Page** %pattern.12204.addr, align 8
  %28 = load %struct.Page*, %struct.Page** %pattern.12204.addr, align 8
  %29 = getelementptr inbounds %struct.Page, %struct.Page* %28, i32 0, i32 2
  %30 = load %struct.Input*, %struct.Input** %29, align 8, !tbaa !36
  store %struct.Input* %30, %struct.Input** %input.addr, align 8
  %31 = load %struct.Page*, %struct.Page** %pattern.12204.addr, align 8
  %32 = getelementptr inbounds %struct.Page, %struct.Page* %31, i32 0, i32 4
  %33 = load %struct.VirtualList*, %struct.VirtualList** %32, align 8, !tbaa !30
  store %struct.VirtualList* %33, %struct.VirtualList** %list.addr, align 8
  store i1 true, i1* %isRight.addr, align 1
  %34 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.key(%struct.Input* %34, i32 10, i32 0, i32 0, i32 1)
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %35 = load i32, i32* %i.addr, align 4
  %36 = icmp slt i32 %35, 30
  br i1 %36, label %for.body, label %for.end

for.body:
  %37 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.key(%struct.Input* %37, i32 10, i32 0, i32 0, i32 1)
  %38 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %39 = getelementptr inbounds %struct.Input, %struct.Input* %38, i32 0, i32 0
  %40 = load %struct.Ui*, %struct.Ui** %39, align 8, !tbaa !51
  %41 = getelementptr inbounds %struct.Ui, %struct.Ui* %40, i32 0, i32 1
  %42 = load %struct.Dirty*, %struct.Dirty** %41, align 8, !tbaa !29
  call void @nish.Dirty.frame(%struct.Dirty* %42)
  %43 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %44 = load i32, i32* %i.addr, align 4
  %45 = call %struct.Row* @rowOf(%struct.VirtualList* %43, i32 %44)
  store %struct.Row* %45, %struct.Row** %row.addr, align 8
  %46 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %47 = icmp eq %struct.Row* %46, null
  br i1 %47, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %48 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %49 = getelementptr inbounds %struct.Row, %struct.Row* %48, i32 0, i32 2
  %50 = load %struct.UiNode*, %struct.UiNode** %49, align 8, !tbaa !39
  %51 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %52 = getelementptr inbounds %struct.Input, %struct.Input* %51, i32 0, i32 2
  %53 = load %struct.Focus*, %struct.Focus** %52, align 8, !tbaa !43
  %54 = call %struct.UiNode* @nish.Focus.node(%struct.Focus* %53)
  %55 = call i1 @nish.holds(%struct.UiNode* %50, %struct.UiNode* %54)
  %56 = xor i1 %55, true
  br label %lor.end.2

lor.end.2:
  %57 = phi i1 [ true, %for.body ], [ %56, %lor.rhs.2 ]
  br i1 %57, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %58 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %59 = getelementptr inbounds %struct.Row, %struct.Row* %58, i32 0, i32 2
  %60 = load %struct.UiNode*, %struct.UiNode** %59, align 8, !tbaa !39
  %61 = call double @nish.UiNode.y(%struct.UiNode* %60)
  %62 = fcmp olt double %61, 0x0000000000000000
  br label %lor.end.1

lor.end.1:
  %63 = phi i1 [ true, %lor.end.2 ], [ %62, %lor.rhs.1 ]
  br i1 %63, label %lor.end, label %lor.rhs

lor.rhs:
  %64 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %65 = getelementptr inbounds %struct.Row, %struct.Row* %64, i32 0, i32 2
  %66 = load %struct.UiNode*, %struct.UiNode** %65, align 8, !tbaa !39
  %67 = call double @nish.UiNode.y(%struct.UiNode* %66)
  %68 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %69 = getelementptr inbounds %struct.Row, %struct.Row* %68, i32 0, i32 2
  %70 = load %struct.UiNode*, %struct.UiNode** %69, align 8, !tbaa !39
  %71 = call double @nish.UiNode.h(%struct.UiNode* %70)
  %72 = fadd double %67, %71
  %73 = fcmp ogt double %72, 0x4059000000000000
  br label %lor.end

lor.end:
  %74 = phi i1 [ true, %lor.end.1 ], [ %73, %lor.rhs ]
  br i1 %74, label %if.then, label %if.end

if.then:
  store i1 false, i1* %isRight.addr, align 1
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %75 = load i32, i32* %i.addr, align 4
  %76 = add nsw i32 %75, 1
  store i32 %76, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %77 = load i1, i1* %isRight.addr, align 1
  %78 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.50 to i8*), i1 %77)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %Suite.obj = alloca %struct.Suite, align 8
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [19 x i8] }* @.str.51 to i8*))
  store %struct.Suite* %Suite.obj, %struct.Suite** %t.addr, align 8
  %0 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @starts(%struct.Suite* %0)
  %1 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @anchors(%struct.Suite* %1)
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @ends(%struct.Suite* %2)
  %3 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @jumps(%struct.Suite* %3)
  %4 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @firsts(%struct.Suite* %4)
  %5 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @resizes(%struct.Suite* %5)
  %6 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @lows(%struct.Suite* %6)
  %7 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @glides(%struct.Suite* %7)
  %8 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @keeps(%struct.Suite* %8)
  %9 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @odd(%struct.Suite* %9)
  %10 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %11 = call i32 @nish.Suite.done(%struct.Suite* %10)
  ret i32 %11
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!52, !53, !54, !55, !56}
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
!13 = !{!"element i32", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{!"ptr", !6, i64 0}
!16 = !{!"double", !6, i64 0}
!17 = !{!"Row", !15, i64 0, !15, i64 8, !15, i64 16, !16, i64 24}
!18 = !{!17, !15, i64 8}
!19 = !{!"element double", !6, i64 0}
!20 = !{!19, !19, i64 0}
!21 = !{!17, !15, i64 0}
!22 = !{!"Page", !15, i64 0, !15, i64 8, !15, i64 16, !15, i64 24, !15, i64 32}
!23 = !{!22, !15, i64 0}
!24 = !{!22, !15, i64 8}
!25 = !{!22, !15, i64 24}
!26 = !{!"i32", !6, i64 0}
!27 = !{!"i1", !6, i64 0}
!28 = !{!"Ui", !15, i64 0, !15, i64 8, !15, i64 16, !15, i64 24, !15, i64 32, !15, i64 40, !15, i64 48, !15, i64 56, !26, i64 64, !26, i64 68, !16, i64 72, !27, i64 80, !15, i64 88, !15, i64 96, !15, i64 104, !15, i64 112, !15, i64 120, !15, i64 128, !15, i64 136, !15, i64 144, !15, i64 152}
!29 = !{!28, !15, i64 8}
!30 = !{!22, !15, i64 32}
!31 = !{!"VirtualList", !15, i64 0, !15, i64 8, !15, i64 16, !15, i64 24, !15, i64 32, !16, i64 40, !15, i64 48, !16, i64 56, !26, i64 64, !26, i64 68, !26, i64 72, !26, i64 76, !26, i64 80, !26, i64 84}
!32 = !{!31, !15, i64 8}
!33 = !{!"Scroll", !15, i64 0, !15, i64 8, !15, i64 16, !15, i64 24, !15, i64 32, !15, i64 40, !15, i64 48, !16, i64 56, !16, i64 64, !16, i64 72}
!34 = !{!33, !15, i64 16}
!35 = !{!31, !15, i64 0}
!36 = !{!22, !15, i64 16}
!37 = !{!31, !15, i64 24}
!38 = !{!9, !7, i64 0}
!39 = !{!17, !15, i64 16}
!40 = !{!"Dirty", !15, i64 0, !15, i64 8, !15, i64 16, !15, i64 24, !15, i64 32, !15, i64 40, !15, i64 48, !15, i64 56, !15, i64 64, !15, i64 72, !16, i64 80, !16, i64 88, !26, i64 96, !27, i64 100, !27, i64 101, !27, i64 102, !27, i64 103}
!41 = !{!40, !15, i64 16}
!42 = !{!"Input", !15, i64 0, !15, i64 8, !15, i64 16, !15, i64 24, !15, i64 32, !16, i64 40, !16, i64 48, !15, i64 56, !16, i64 64, !16, i64 72, !15, i64 80, !26, i64 88, !27, i64 92, !15, i64 96}
!43 = !{!42, !15, i64 16}
!44 = !{!"Rt", !15, i64 0, !15, i64 8, !15, i64 16, !15, i64 24, !15, i64 32, !15, i64 40, !15, i64 48, !15, i64 56, !15, i64 64, !15, i64 72, !15, i64 80, !15, i64 88, !15, i64 96, !15, i64 104, !15, i64 112, !15, i64 120, !15, i64 128, !15, i64 136, !15, i64 144, !15, i64 152, !15, i64 160, !15, i64 168, !15, i64 176, !15, i64 184, !15, i64 192, !15, i64 200, !15, i64 208, !15, i64 216, !15, i64 224, !26, i64 232, !26, i64 236, !26, i64 240, !26, i64 244, !26, i64 248, !26, i64 252, !26, i64 256, !26, i64 260, !26, i64 264, !26, i64 268, !26, i64 272, !26, i64 276, !27, i64 280, !27, i64 281}
!45 = !{!44, !15, i64 0}
!46 = !{!28, !15, i64 96}
!47 = !{!"Routing", !27, i64 0, !15, i64 8, !15, i64 16, !15, i64 24, !15, i64 32, !15, i64 40, !15, i64 48, !15, i64 56, !16, i64 64, !15, i64 72, !15, i64 80, !15, i64 88, !15, i64 96, !16, i64 104, !16, i64 112}
!48 = !{!47, !15, i64 48}
!49 = !{!"UiNode", !15, i64 0, !15, i64 8, !15, i64 16, !15, i64 24, !15, i64 32, !15, i64 40, !15, i64 48, !15, i64 56, !15, i64 64, !16, i64 72, !26, i64 80, !26, i64 84, !15, i64 88, !15, i64 96, !26, i64 104, !26, i64 108, !26, i64 112, !26, i64 116, !26, i64 120, !26, i64 124, !26, i64 128, !26, i64 132, !26, i64 136, !16, i64 144, !16, i64 152, !26, i64 160, !26, i64 164, !26, i64 168, !26, i64 172, !27, i64 176, !27, i64 177, !27, i64 178, !27, i64 179, !27, i64 180, !27, i64 181}
!50 = !{!49, !15, i64 16}
!51 = !{!42, !15, i64 0}
!52 = !{i32 8, !"cf-protection-branch", i32 1}
!53 = !{i32 8, !"cf-protection-return", i32 1}
!54 = !{i32 8, !"branch-target-enforcement", i32 1}
!55 = !{i32 8, !"sign-return-address", i32 1}
!56 = !{i32 4, !"probe-stack", !"inline-asm"}
