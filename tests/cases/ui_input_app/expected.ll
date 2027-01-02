%struct.Tally = type { %struct.Ui*, %struct.Signal$i32*, double, double, double, double, double, %struct.nish_array*, %struct.nish_array* }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.TermEvent = type { i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i8*, i32, i32, i32, i32, %struct.nish_array*, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.UiApp = type { %struct.Ui*, %struct.Paint*, %struct.CpuPainter*, %struct.GpuPainter*, %struct.Input*, i32, i32, i32, i32, i32, i1, i1, i1, %struct.nish_array*, %struct.nish_array* }
%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Layout*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.nish_array*, i32, i32, double, i1, %struct.UiEvent*, %struct.Routing*, %struct.Face*, %struct.TextLines*, %struct.nish_array*, %struct.Scope*, %struct.Signal$i32*, %struct.Signal$$Theme*, %struct.Ui* }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, %struct.NodeInput*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, %struct.Face*, %struct.Picture*, i32, i32, i32, i32, i32, i32, i32, i32, i32, double, double, i32, i32, i32, i32, i1, i1, i1, i1, i1, i1 }
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Store$$Tally = type { %struct.Rt*, i32, %struct.Cells$$Tally$i32*, %struct.Cells$$Tally$f64*, %struct.Cells$$Tally$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Tally$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Tally$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Tally$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.GfxInput = type { %struct.StepInput*, double, %struct.nish_array*, %struct.nish_array*, double, double, double, double, %struct.GfxOrientation*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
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
%struct.Paint = type { %struct.Ui*, %struct.DisplayList*, i32, i32, i32, i32, %struct.DisplayList*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Shape*, %struct.Shape*, double, double, double, double, double, double, i32, i32, i32, i32 }
%struct.CpuPainter = type { %struct.Framebuffer*, i32, i32, %struct.nish_array*, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, i32, i32, %struct.nish_array*, i32, i32, double, i32, i32, i32, i32, double, double, double, double, %struct.Outline*, %struct.Coverage*, %struct.Round*, %struct.Round* }
%struct.GpuPainter = type { %struct.nish_array*, double, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Coverage*, %struct.Outline*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1, i1, i1 }
%struct.Level = type { i32, i32, i32, i32, i32 }
%struct.Kept = type { %struct.Picture*, i32, i32, i32, i32, i32 }
%struct.DisplayList = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.Framebuffer = type { i32, i32, %struct.nish_array*, i32 }
%struct.Round = type { double, double, double, double, double, double, double, double, i32, i32 }
%struct.StepInput = type { %struct.nish_array*, %struct.KeyState* }
%struct.GfxTouch = type { i32, i1, i1, i1, i32, i32, double, double }
%struct.GfxPad = type { i1, i32, %struct.nish_array* }
%struct.GfxOrientation = type { double, double, double, i32, i1 }
%struct.KeyState = type { double, double, double, %struct.nish_array*, %struct.nish_array*, i1, i1, i1 }
%struct.TermHeldKey = type { double, i32, i32, i32, i1 }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_result.bool.str = type { i1, i1, i8* }
%struct.nish_result.$Theme.en$Stale = type { i1, %struct.Theme*, i32 }
%struct.nish_result.void.str = type { i1, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_storage_0_STORE.data = global [1 x %struct.Store$$Tally*] zeroinitializer, align 16
@nish_storage_0_STORE = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Store$$Tally*]* @nish_storage_0_STORE.data to i8*) }, align 8
@nish_storage_0_TALLY.data = global [1 x %struct.Tally*] zeroinitializer, align 16
@nish_storage_0_TALLY = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Tally*]* @nish_storage_0_TALLY.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"down\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"up\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"the ring follows the focused node\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"and only what moved is drawn again\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"a painter is told of the node and of the ring\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [60 x i8] } { i64 59, [60 x i8] c"the first pixel of a node on a stretched picture is its own\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"and a handler reads the pixels of the layout\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"180,80\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"the pixel before it is not\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [56 x i8] } { i64 55, [56 x i8] c"the last pixel of the window is the last of the picture\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"the wheel turns as far as the picture moves\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"10,20\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [58 x i8] } { i64 57, [58 x i8] c"a painter draws on the window, where nothing is stretched\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"ui_input_app\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"an onEvent alone brings nothing to the nodes\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"a tree with no input leaves the events for the program\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"and so does one that only lets the pointer through\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [58 x i8] } { i64 57, [58 x i8] c"a node with a handler has the click with no onEvent, once\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"the wheel turns over it, in the units of the tree\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [53 x i8] } { i64 52, [53 x i8] c"what the click changed is laid out in the same frame\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"the ring is where that frame put the node\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"and nothing waits for another frame\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"nothing is left to read\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a key reaches the node with the focus\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"and turns no wheel\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"a click with an onEvent as well fires once\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"onEvent has each event before the nodes do\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"down 2,up 2\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"a window that loses the focus with a button down clicks nothing\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"and holds nothing\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"nor does another button come up\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"one that gains it takes no click away\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"nor does one that loses it after another event\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"a window that changes its size keeps the press\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"a wheel that only turns sideways is one too\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"a click handler alone makes an app read its input\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"and so does any other handler\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noundef zeroext i1 @nish.gfxTakeRedraw() #0
declare noundef zeroext i1 @nish.gfxPushInput(i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.GfxInput* @nish.gfxReadInput() #1
declare void @nish.Rt.constructor(%struct.Rt* noundef nonnull noalias align 8 dereferenceable(288) nocapture) #1
declare void @nish.Rt.addColumns(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Rt.addStore(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.claim(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef i32 @nish.Rt.freeListOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Rt.node(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Rt.slotOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.kindOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.storeOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.genOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare void @nish.Rt.adopt(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.canChange(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #2
declare noundef zeroext i1 @nish.Rt.computing(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #2
declare noundef zeroext i1 @nish.Rt.live(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Rt.link(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Rt.stamp(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.stamped(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.takeLink(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #0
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
declare void @nish.Rt.begin(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #0
declare void @nish.Rt.end(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #1
declare noundef zeroext i1 @nish.Rt.track(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.writable(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Rt.settle(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare void @nish.Rt.changed(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare void @nish.Rt.invalidate(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.enterScope(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.leaveScope(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare void @nish.Rt.closeScopes(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Rt.dropClosed(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #1
declare void @nish.Rt.forgetOwner(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.dispose(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Rt.disposeOwned(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare void @nish.Rt.freeOne(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef i32 @nish.Rt.room(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #2
declare noundef zeroext i1 @nish.Rt.close(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #1
declare void @nish.TermEvent.constructor(%struct.TermEvent* noundef nonnull noalias align 8 dereferenceable(80) nocapture, i32 noundef) #0
declare void @nish.Suite.constructor(%struct.Suite* noundef nonnull noalias align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #0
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
declare void @nish.UiApp.constructor(%struct.UiApp* noundef nonnull noalias align 8 dereferenceable(80) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef zeroext i1 @nish.UiApp.draw(%struct.UiApp* noundef nonnull align 8 dereferenceable(80) nocapture) #1
declare void @nish.UiApp.again(%struct.UiApp* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #1
declare void @nish.UiApp.route(%struct.UiApp* noundef nonnull align 8 dereferenceable(80) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.UiApp.isFingers(%struct.UiApp* noundef nonnull align 8 dereferenceable(80) nocapture, %struct.TermEvent* noundef nonnull readonly align 8 dereferenceable(80) nocapture, i1 noundef zeroext) #0
declare void @nish.UiApp.touches(%struct.UiApp* noundef nonnull readonly align 8 dereferenceable(80) nocapture, %struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #1
declare noundef double @nish.UiApp.stretchX(%struct.UiApp* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #2
declare noundef double @nish.UiApp.stretchY(%struct.UiApp* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #2
declare void @nish.UiApp.present(%struct.UiApp* noundef nonnull align 8 dereferenceable(80) nocapture) #1
declare noundef zeroext i1 @nish.UiApp.isForGpu(%struct.UiApp* noundef nonnull align 8 dereferenceable(80) nocapture, i32 noundef, i32 noundef) #0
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
declare void @nish.Ui.font(%struct.Ui* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.image(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i32 noundef, i32 noundef) #1
declare void @nish.Ui.viewport(%struct.Ui* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.make(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #1
declare void @nish.UiNode.constructor(%struct.UiNode* noundef nonnull noalias align 8 dereferenceable(184) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #0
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
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.color(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.background(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.rounded(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.shift(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.clip(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.fit(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.UiNode.imageBox(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.Shape* noundef nonnull align 8 dereferenceable(64)) #0
declare noundef double @nish.UiNode.inset(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef double @nish.UiNode.edge(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.checked(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.pressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.text(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i8* noundef nonnull noalias readonly align 8) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.child(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.topmost(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onPointerDown(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onPointerUp(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onPointerMove(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onKey(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onWheel(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onDrag(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onReveal(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onText(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.pointerEvents(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef nonnull align 8 dereferenceable(80) %struct.NodeInput* @nish.UiNode.inputs(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) nocapture) #0
declare noundef nonnull align 8 dereferenceable(80) %struct.NodeInput* @nish.UiNode.slots(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) nocapture) #0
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
declare noundef zeroext i1 @nish.UiNode.put(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.own(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.either(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, double noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.outer(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i32 noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.inner(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.refuse(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef zeroext i1 @nish.UiNode.follows(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i1 noundef zeroext) #0
declare void @nish.UiNode.hold(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16), i1 noundef zeroext) #1
declare void @nish.UiNode.showBytes(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.UiNode.isFixed(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef double @nish.UiNode.x(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef double @nish.UiNode.y(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef double @nish.UiNode.w(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef double @nish.UiNode.h(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef i32 @nish.UiNode.glyphs(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef i8 @nish.UiNode.glyph(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef align 8 %struct.TextLines* @nish.UiNode.lines(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef) #1
declare noundef nonnull align 8 i8* @nish.UiNode.shown(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$i32* @nish.signal$i32(%struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #0
declare void @nish.Signal$i32.constructor(%struct.Signal$i32* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef i32 @nish.Signal$i32.get(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef i32 @nish.Signal$i32.peek(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef zeroext i1 @nish.Signal$i32.set(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Signal$i32.dispose(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare void @nish.Ref$i32.constructor(%struct.Ref$i32* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Ref$i32.live(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef i32 @nish.Ref$i32.get(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef i32 @nish.Ref$i32.peek(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.Ref$i32.dispose(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare void @nish.Store$$Tally.constructor(%struct.Store$$Tally* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #0
declare noundef i32 @nish.Store$$Tally.node(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Tally.computedI32(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(72), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Tally.computedF64(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(72), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Tally.computedBool(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(72), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Tally.computedStr(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(72), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Tally.spareText(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Store$$Tally.act(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(72), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Tally.effect(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(72), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(72), i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Tally.mine(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Tally.repoint(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(72)) #1
declare noundef zeroext i1 @nish.Store$$Tally.setCtxI32(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(72)) #1
declare noundef zeroext i1 @nish.Store$$Tally.setCtxF64(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(72)) #1
declare noundef zeroext i1 @nish.Store$$Tally.setCtxBool(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(72)) #1
declare noundef zeroext i1 @nish.Store$$Tally.setCtxStr(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(72)) #1
declare noundef zeroext i1 @nish.Store$$Tally.updateText(%struct.Store$$Tally* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Tally.update(%struct.Store$$Tally* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Tally$i32.make(%struct.Cells$$Tally$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(72), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Cells$$Tally$i32.update(%struct.Cells$$Tally$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Tally$f64.make(%struct.Cells$$Tally$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(72), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Cells$$Tally$f64.update(%struct.Cells$$Tally$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Tally$bool.make(%struct.Cells$$Tally$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(72), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Cells$$Tally$bool.update(%struct.Cells$$Tally$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare void @nish.TextBuf.constructor(%struct.TextBuf* noundef nonnull noalias align 8 dereferenceable(16) nocapture) #0
declare void @nish.TextBuf.clear(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.TextBuf.take(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.TextBuf.edited(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare void @nish.TextBuf.ensure(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.TextBuf.fits(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #1
declare void @nish.TextBuf.poke(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8 noundef) #0
declare void @nish.TextBuf.write(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8* noundef nonnull noalias readonly align 8) #1
declare void @nish.TextBuf.put(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i8 noundef) #1
declare void @nish.TextBuf.str(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8) #1
declare void @nish.TextBuf.i32(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #1
declare void @nish.TextBuf.f64(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, double noundef) #1
declare void @nish.TextBuf.text(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef i8 @nish.TextBuf.byte(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #2
declare void @nish.TextBuf.shift(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.TextBuf.isEdge(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.TextBuf.splice(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #1
declare noundef zeroext i1 @nish.TextBuf.spliceBytes(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 i8* @nish.TextBuf.toStr(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.TextBuf.moveOut(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #0
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare void @nish.Ref$f64.constructor(%struct.Ref$f64* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Ref$f64.live(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef double @nish.Ref$f64.get(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef double @nish.Ref$f64.peek(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare { i1, i64, i64 } @nish.Ref$f64.read(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.Ref$f64.dispose(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare void @nish.Ref$bool.constructor(%struct.Ref$bool* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Ref$bool.live(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef zeroext i1 @nish.Ref$bool.get(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.Ref$bool.peek(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare { i1, i32, i32 } @nish.Ref$bool.read(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.Ref$bool.dispose(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #0
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #0
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare void @nish.GfxInput.constructor(%struct.GfxInput* noundef nonnull noalias align 8 dereferenceable(128) nocapture) #0
declare noundef zeroext i1 @nish.GfxInput.isDown(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.GfxInput.isKeyDown(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.GfxInput.wasKeyPressed(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef) #2
declare noundef align 8 %struct.GfxPad* @nish.GfxInput.pad(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef) #2
declare noundef align 8 %struct.GfxTouch* @nish.GfxInput.touch(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef) #2
declare noundef i32 @nish.GfxInput.touchCount(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #3
declare void @nish.Bound.constructor(%struct.Bound* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16)) #0
declare void @nish.Face.constructor(%struct.Face* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72)) #0
declare noundef align 8 %struct.GlyphAtlas* @nish.Face.atlas(%struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture, double noundef, i32 noundef) #1
declare void @nish.Picture.constructor(%struct.Picture* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.place(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.round(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef) #0
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.corners(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.NodeStates.constructor(%struct.NodeStates* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext) #0
declare void @nish.TextLines.read(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32), i8* noundef nonnull noalias readonly align 8 nocapture) #1
declare void @nish.TextLines.open(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32)) #1
declare void @nish.TextLines.byte(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.TextLines.isFor(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #2
declare noundef i8 @nish.TextLines.held(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #2
declare noundef double @nish.TextLines.overhang(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #2
declare void @nish.TextLines.close(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture) #1
declare void @nish.TextLines.fit(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, double noundef, double noundef, i32 noundef) #1
declare noundef i32 @nish.TextLines.count(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #2
declare noundef i32 @nish.TextLines.start(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextLines.glyph(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #2
declare noundef double @nish.TextLines.x(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #2
declare void @nish.TextLines.seek(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, double noundef, i32 noundef, i32 noundef, double noundef) #1
declare void @nish.TextLines.place(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, double noundef) #1
declare noundef i32 @nish.TextLines.bytesOf(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.TextLines.expect(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.TextLines.add(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #1
declare void @nish.TextLines.drop(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture) #1
declare noundef zeroext i1 @nish.TextLines.breaks(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextLines.after(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #2
declare noundef i32 @nish.TextLines.line(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, double noundef) #0
declare noundef i32 @nish.TextLines.narrowest(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextLines.tail(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #3
declare void @nish.TextLines.show(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef) #1
declare void @nish.TextLines.cut(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, double noundef) #1
declare void @nish.Font.constructor(%struct.Font* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef i32 @nish.Font.glyphOf(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.narrowGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.wideGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.advance(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Font.kern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.nish_result.bool.str* @nish.Font.outline(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #1
declare noundef i32 @nish.Font.bearing(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Font.record(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Font.located(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Font.part(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #1
declare noundef zeroext i1 @nish.Font.simple(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #1
declare noundef double @nish.Font.step(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Font.composite(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #1
declare noundef nonnull align 8 i8* @nish.Font.open(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef align 8 %struct.Table* @nish.Font.table(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #0
declare noundef zeroext i1 @nish.Font.openMap(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Font.openGpos(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef i32 @nish.Font.language(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Font.openLookup(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Font.openKern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #0
declare noundef i32 @nish.Font.entry(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8) #2
declare void @nish.Outline.clear(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef double @nish.Outline.x(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef double @nish.Outline.y(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Outline.isOn(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef i32 @nish.Outline.end(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare void @nish.Outline.point(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare noundef i32 @nish.Outline.flag(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare void @nish.Outline.place(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef) #0
declare void @nish.Outline.close(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare void @nish.Table.constructor(%struct.Table* noundef nonnull noalias align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Signal$bool.constructor(%struct.Signal$bool* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Signal$bool.get(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef zeroext i1 @nish.Signal$bool.peek(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef zeroext i1 @nish.Signal$bool.set(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Signal$bool.dispose(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare void @nish.GlyphAtlas.constructor(%struct.GlyphAtlas* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72), double noundef) #0
declare noundef double @nish.GlyphAtlas.size(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #2
declare noundef i32 @nish.GlyphAtlas.rows(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #2
declare noundef i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.x(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.y(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.width(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.height(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.left(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.top(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare void @nish.GlyphAtlas.clean(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.GlyphAtlas.reset(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, double noundef) #1
declare void @nish.GlyphAtlas.blank(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #0
declare noundef i32 @nish.GlyphAtlas.room(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.shelf(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.GlyphAtlas.strip(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare void @nish.GlyphAtlas.copy(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.put(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Coverage.at(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Coverage.open(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare noundef zeroext i1 @nish.Coverage.line(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.Coverage.span(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, double noundef, double noundef, double noundef, i32 noundef) #1
declare void @nish.Coverage.close(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #0
declare void @nish.Dirty.constructor(%struct.Dirty* noundef nonnull noalias align 8 dereferenceable(104) nocapture, %struct.Layout* noundef nonnull align 8 dereferenceable(168)) #0
declare noundef zeroext i1 @nish.Dirty.content(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef zeroext i1 @nish.Dirty.size(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef zeroext i1 @nish.Dirty.paint(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Dirty.shift(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Dirty.afterLayout(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare void @nish.Dirty.ask(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Dirty.frame(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #1
declare noundef double @nish.Dirty.tall(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef zeroext i1 @nish.Dirty.settle(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #1
declare void @nish.Dirty.layout(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #1
declare void @nish.Dirty.repaint(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture) #1
declare void @nish.Layout.constructor(%struct.Layout* noundef nonnull noalias align 8 dereferenceable(168) nocapture) #0
declare noundef i32 @nish.Layout.add(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare noundef double @nish.Layout.length(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.put(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare noundef i32 @nish.Layout.choice(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.choose(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Layout.isSeen(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isFixed(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isApart(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare void @nish.Layout.resize(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #1
declare noundef double @nish.Layout.box(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Layout.forget(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef zeroext i1 @nish.Layout.isLaidOut(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isDone(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare void @nish.Layout.begin(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.Layout.run(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #1
declare void @nish.Layout.shift(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #1
declare noundef double @nish.Layout.inside(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef double @nish.Layout.tall(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef double @nish.Layout.got(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Layout.keep(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #0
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
declare noundef nonnull align 8 dereferenceable(96) %struct.Frame* @nish.Layout.enter(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare void @nish.Layout.leave(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare noundef double @nish.Layout.widthIn(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #0
declare noundef double @nish.Layout.fit(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #0
declare noundef double @nish.Layout.byRatio(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.contentHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef double @nish.Layout.heightAt(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, double noundef, i1 noundef zeroext) #0
declare void @nish.Layout.answerWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #0
declare void @nish.Layout.answerHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef, double noundef) #1
declare void @nish.Layout.drain(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare void @nish.Layout.advance(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #1
declare void @nish.Layout.ask(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef) #1
declare noundef double @nish.Layout.imageHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #2
declare noundef double @nish.Layout.imageWidth(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #2
declare void @nish.Layout.sumWidths(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #1
declare void @nish.Layout.sumColumns(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #1
declare noundef double @nish.Layout.share(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #0
declare noundef double @nish.Layout.givenHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #2
declare void @nish.Layout.flow(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #1
declare noundef zeroext i1 @nish.Layout.sizeItems(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #1
declare noundef double @nish.Layout.itemWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Layout.sizeItem(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #0
declare noundef double @nish.Layout.within(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.leastOf(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #0
declare noundef double @nish.Layout.lineLimit(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #2
declare void @nish.Layout.breakLines(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.endLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Layout.lineEnd(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.flexLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Layout.flexLine(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #1
declare noundef double @nish.Layout.weight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Layout.sizeAcross(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #1
declare noundef double @nish.Layout.itemHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Layout.isOnBaseline(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Layout.isFirm(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #2
declare void @nish.Layout.findShared(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #1
declare noundef double @nish.Layout.sizeLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.spread(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, i32 noundef, i1 noundef zeroext) #0
declare void @nish.Layout.alignLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext, double noundef) #1
declare void @nish.Layout.alignMain(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #1
declare void @nish.Layout.alignCross(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #1
declare noundef double @nish.Layout.offset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, i1 noundef zeroext) #4
declare void @nish.Layout.findBaseline(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.settleAll(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.settle(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Layout.settleAbsolute(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #0
declare void @nish.Layout.sizeApart(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef double @nish.Layout.between(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.absoluteAt(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #0
declare void @nish.Layout.sizeTop(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare void @nish.Layout.snapAll(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #1
declare void @nish.Layout.snap(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.snapped(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, double noundef) #2
declare void @nish.Store$$Binding$i32.constructor(%struct.Store$$Binding$i32* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #0
declare noundef i32 @nish.Store$$Binding$i32.node(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$i32.computedI32(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$i32.computedF64(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$i32.computedBool(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$i32.computedStr(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$i32.spareText(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Store$$Binding$i32.act(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$i32.effect(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$i32.handler(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.mine(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$i32.repoint(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxI32(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxF64(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxBool(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxStr(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$i32.updateText(%struct.Store$$Binding$i32* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$i32.update(%struct.Store$$Binding$i32* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare void @nish.Store$$Binding$f64.constructor(%struct.Store$$Binding$f64* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #0
declare noundef i32 @nish.Store$$Binding$f64.node(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$f64.computedI32(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$f64.computedF64(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$f64.computedBool(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$f64.computedStr(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$f64.spareText(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Store$$Binding$f64.act(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$f64.effect(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$f64.handler(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.mine(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$f64.repoint(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxI32(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxF64(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxBool(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxStr(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$f64.updateText(%struct.Store$$Binding$f64* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$f64.update(%struct.Store$$Binding$f64* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare void @nish.Store$$Binding$bool.constructor(%struct.Store$$Binding$bool* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #0
declare noundef i32 @nish.Store$$Binding$bool.node(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$bool.computedI32(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$bool.computedF64(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$bool.computedBool(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$bool.computedStr(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$bool.spareText(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Store$$Binding$bool.act(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$bool.effect(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$bool.handler(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.mine(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$bool.repoint(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxI32(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxF64(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxBool(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxStr(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$bool.updateText(%struct.Store$$Binding$bool* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$bool.update(%struct.Store$$Binding$bool* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare void @nish.Store$$Binding$$TextBuf.constructor(%struct.Store$$Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #0
declare noundef i32 @nish.Store$$Binding$$TextBuf.node(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$$TextBuf.computedI32(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$$TextBuf.computedF64(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$$TextBuf.computedBool(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$$TextBuf.computedStr(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$$TextBuf.spareText(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Store$$Binding$$TextBuf.act(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$$TextBuf.effect(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$$TextBuf.handler(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.mine(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.repoint(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxI32(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxF64(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxBool(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxStr(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.updateText(%struct.Store$$Binding$$TextBuf* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.update(%struct.Store$$Binding$$TextBuf* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare void @nish.UiEvent.constructor(%struct.UiEvent* noundef nonnull noalias align 8 dereferenceable(72) nocapture) #0
declare void @nish.UiEvent.pass(%struct.UiEvent* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare void @nish.UiEvent.start(%struct.UiEvent* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef) #0
declare void @nish.Routing.rest(%struct.Routing* noundef nonnull align 8 dereferenceable(120) nocapture) #0
declare void @nish.Scope.constructor(%struct.Scope* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288)) #0
declare noundef zeroext i1 @nish.Scope.enter(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Scope.leave(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.Scope.dispose(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare void @nish.Signal$$Theme.constructor(%struct.Signal$$Theme* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$$Theme* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Signal$$Theme.get(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Signal$$Theme.peek(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef zeroext i1 @nish.Signal$$Theme.set(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture, %struct.Theme* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef zeroext i1 @nish.Signal$$Theme.dispose(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare void @nish.Ref$$Theme.constructor(%struct.Ref$$Theme* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.Theme* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Ref$$Theme.live(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Ref$$Theme.get(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Ref$$Theme.peek(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$Theme.en$Stale* @nish.Ref$$Theme.read(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.Ref$$Theme.dispose(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare void @nish.Theme.constructor(%struct.Theme* noundef nonnull noalias align 8 dereferenceable(184) nocapture) #0
declare noundef i32 @nish.Theme.spacing(%struct.Theme* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef nonnull align 8 i8* @nish.Theme.put(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull align 8 dereferenceable(72)) #1
declare noundef nonnull align 8 i8* @nish.Theme.take(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Theme.give(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Theme.setColor(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Theme.setPixels(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Theme.setShadow(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Theme.setWeight(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Theme.setLineHeight(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, double noundef) #0
declare noundef zeroext i1 @nish.Theme.setDuration(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, double noundef) #0
declare void @nish.Shadow.constructor(%struct.Shadow* noundef nonnull noalias align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef, double noundef, double noundef, double noundef, i1 noundef zeroext) #0
declare void @nish.ThemeToken.constructor(%struct.ThemeToken* noundef nonnull noalias align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(72) %struct.ThemeToken* @nish.ThemeToken.deprecate(%struct.ThemeToken* noundef nonnull align 8 dereferenceable(72), i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.Typography.constructor(%struct.Typography* noundef nonnull noalias align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.Pace.land(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, i1 noundef zeroext) #0
declare void @nish.Pace.forget(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture) #0
declare noundef zeroext i1 @nish.Pace.isAway(%struct.Pace* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #2
declare void @nish.Pace.move(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.Pace.lift(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare noundef zeroext i1 @nish.Pace.isAlong(%struct.Pace* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #2
declare void @nish.Pace.keep(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.box(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.of(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef zeroext i1 @nish.Sides.has(%struct.Sides* noundef nonnull readonly align 8 dereferenceable(32) nocapture, double noundef, double noundef) #2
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
declare void @nish.Input.drag(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef, double noundef, i32 noundef) #0
declare void @nish.Input.dragTo(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef, double noundef, i32 noundef) #1
declare void @nish.Input.capture(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #1
declare void @nish.Input.begin(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8, %struct.UiNode* noundef align 8) #1
declare void @nish.Input.hover(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #1
declare void @nish.Input.hold(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #1
declare void @nish.Input.mark(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8, %struct.UiNode* noundef align 8, i1 noundef zeroext) #1
declare void @nish.Focus.constructor(%struct.Focus* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef align 8 %struct.UiNode* @nish.Focus.node(%struct.Focus* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare noundef zeroext i1 @nish.Focus.focus(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare void @nish.Focus.blur(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Focus.next(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Focus.previous(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare void @nish.Focus.take(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef align 8) #1
declare noundef zeroext i1 @nish.Focus.place(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Focus.step(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, i1 noundef zeroext) #1
declare noundef align 8 %struct.UiNode* @nish.Focus.nearest(%struct.Focus* noundef nonnull readonly align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef readonly align 8 nocapture, i1 noundef zeroext) #2
declare void @nish.Focus.moveTo(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef align 8) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$$TextBuf$i32.make(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$i32.update(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$$TextBuf$f64.make(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$f64.update(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$$TextBuf$bool.make(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$bool.update(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare void @nish.Binding$$TextBuf.constructor(%struct.Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$bool$i32.make(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$bool$i32.update(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$bool$f64.make(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$bool$f64.update(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$bool$bool.make(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Cells$$Binding$bool$bool.update(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare void @nish.Binding$bool.constructor(%struct.Binding$bool* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$f64$i32.make(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$f64$i32.update(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$f64$f64.make(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$f64$f64.update(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$f64$bool.make(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Cells$$Binding$f64$bool.update(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare void @nish.Binding$f64.constructor(%struct.Binding$f64* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$i32$i32.make(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$i32$i32.update(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$i32$f64.make(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$i32$f64.update(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$i32$bool.make(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Cells$$Binding$i32$bool.update(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare void @nish.Binding$i32.constructor(%struct.Binding$i32* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare void @nish.Frame.constructor(%struct.Frame* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Paint.constructor(%struct.Paint* noundef nonnull noalias align 8 dereferenceable(168) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare void @nish.Paint.update(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef i32 @nish.Paint.damageLeft(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef i32 @nish.Paint.damageTop(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef i32 @nish.Paint.damageRight(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef i32 @nish.Paint.damageBottom(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare void @nish.Paint.walk(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef i32 @nish.Paint.spanStart(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef i32 @nish.Paint.spanLength(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef i32 @nish.Paint.edge(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Paint.side(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Paint.word(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Paint.setWord(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef align 8 %struct.UiNode* @nish.Paint.unstack(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture) #0
declare void @nish.Paint.span(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Paint.whole(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare void @nish.Paint.hurt(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.Paint.hurtNode(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef zeroext i1 @nish.Paint.isHurt(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, double noundef, double noundef, double noundef, double noundef) #3
declare noundef zeroext i1 @nish.Paint.isAtHome(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #3
declare void @nish.Paint.hurtTree(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare void @nish.Paint.begin(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture) #0
declare void @nish.Paint.restart(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare void @nish.Paint.reserve(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.Paint.keep(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Paint.look(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare void @nish.Paint.renew(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare void @nish.Paint.pack(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare void @nish.Paint.build(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare void @nish.Paint.draw(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare void @nish.Paint.reach(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.CpuPainter.constructor(%struct.CpuPainter* noundef nonnull noalias align 8 dereferenceable(168) nocapture) #1
declare noundef zeroext i1 @nish.CpuPainter.resize(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.CpuPainter.pixel(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.CpuPainter.limit(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.CpuPainter.clear(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.CpuPainter.draw(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture) #1
declare void @nish.CpuPainter.repaint(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare void @nish.CpuPainter.unwind(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.CpuPainter.run(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.CpuPainter.op(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare void @nish.CpuPainter.pushClip(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.popClip(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.CpuPainter.pushOpacity(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, double noundef) #0
declare void @nish.CpuPainter.popOpacity(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.CpuPainter.dye(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.bounds(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.CpuPainter.box(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef) #0
declare noundef double @nish.CpuPainter.through(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, double noundef, double noundef) #3
declare void @nish.CpuPainter.blend(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare noundef i32 @nish.CpuPainter.place(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.CpuPainter.solid(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.CpuPainter.drawFill(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare void @nish.CpuPainter.fillOuter(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture) #1
declare void @nish.CpuPainter.edge(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.CpuPainter.drawBorder(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare void @nish.CpuPainter.side(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.CpuPainter.drawGradient(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare void @nish.CpuPainter.between(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare void @nish.CpuPainter.drawShadow(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare void @nish.CpuPainter.drawArc(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare void @nish.CpuPainter.begin(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.CpuPainter.drawRun(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, %struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture) #1
declare void @nish.CpuPainter.stamp(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.CpuPainter.cover(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.CpuPainter.ink(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.CpuPainter.drawGlyphs(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare noundef double @nish.CpuPainter.inkIn(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, double noundef, double noundef) #2
declare void @nish.CpuPainter.drawImage(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare void @nish.CpuPainter.sample(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, double noundef, double noundef) #0
declare void @nish.CpuPainter.take(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, double noundef, double noundef, double noundef) #0
declare void @nish.GpuPainter.constructor(%struct.GpuPainter* noundef nonnull noalias align 8 dereferenceable(168) nocapture) #0
declare noundef zeroext i1 @nish.GpuPainter.isReady(%struct.GpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture) #2
declare noundef zeroext i1 @nish.GpuPainter.resize(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.GpuPainter.forget(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare noundef zeroext i1 @nish.GpuPainter.draw(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.GpuPainter.repaint(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare noundef zeroext i1 @nish.GpuPainter.begin(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.GpuPainter.end(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare void @nish.GpuPainter.run(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.GpuPainter.quad(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, double noundef, double noundef, double noundef) #0
declare noundef i32 @nish.GpuPainter.cell(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.GpuPainter.four(%struct.GpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.GpuPainter.dye(%struct.GpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.GpuPainter.shape(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare void @nish.GpuPainter.fill(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare void @nish.GpuPainter.border(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare void @nish.GpuPainter.gradient(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare void @nish.GpuPainter.shadow(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare void @nish.GpuPainter.arc(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare void @nish.GpuPainter.extra(%struct.GpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.GpuPainter.pushClip(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.GpuPainter.popClip(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.GpuPainter.pushOpacity(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, double noundef) #0
declare void @nish.GpuPainter.popOpacity(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare noundef i32 @nish.GpuPainter.stage(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.GpuPainter.inks(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare noundef i32 @nish.GpuPainter.place(%struct.GpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96)) #1
declare void @nish.GpuPainter.send(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare void @nish.GpuPainter.copy(%struct.GpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.GpuPainter.glyphs(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare void @nish.GpuPainter.glyphRun(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, %struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture) #1
declare noundef zeroext i1 @nish.GpuPainter.loose(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.GpuPainter.image(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare void @nish.GpuPainter.closeBatch(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare noundef i32 @nish.GpuPainter.keep(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Picture* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef i32 @nish.GpuPainter.entry(%struct.GpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Picture* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.GpuPainter.own(%struct.GpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Picture* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef i32 @nish.GpuPainter.stale(%struct.GpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture) #2
declare void @nish.GpuPainter.empty(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.GpuPainter.claim(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare void @nish.GpuPainter.fetch(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Kept* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.Picture* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.DisplayList.clear(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture) #0
declare noundef double @nish.DisplayList.num(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.DisplayList.colour(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.DisplayList.kind(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #2
declare noundef align 8 %struct.Picture* @nish.DisplayList.picture(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #2
declare noundef align 8 %struct.Face* @nish.DisplayList.face(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #2
declare noundef i8 @nish.DisplayList.byte(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #2
declare void @nish.DisplayList.fill(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, i32 noundef) #0
declare void @nish.DisplayList.border(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef, i32 noundef) #0
declare void @nish.DisplayList.gradient(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef) #0
declare noundef zeroext i1 @nish.DisplayList.stop(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, double noundef, i32 noundef) #0
declare void @nish.DisplayList.shadow(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, i32 noundef) #0
declare void @nish.DisplayList.arc(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, double noundef, double noundef, double noundef, double noundef, double noundef, double noundef, i32 noundef) #0
declare void @nish.DisplayList.glyphs(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, double noundef, double noundef, double noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8 nocapture) #1
declare void @nish.DisplayList.typeset(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, double noundef, double noundef, double noundef, i32 noundef, %struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #1
declare void @nish.DisplayList.run(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, double noundef, double noundef, double noundef, i32 noundef) #0
declare void @nish.DisplayList.glyph(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, i8 noundef) #0
declare void @nish.DisplayList.image(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.Picture* noundef nonnull align 8 dereferenceable(24)) #0
declare void @nish.DisplayList.pushClip(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #0
declare void @nish.DisplayList.popClip(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture) #0
declare void @nish.DisplayList.pushOpacity(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, double noundef) #0
declare void @nish.DisplayList.popOpacity(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture) #0
declare void @nish.DisplayList.move(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.DisplayList.append(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.DisplayList.same(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare void @nish.DisplayList.cut(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.DisplayList.retype(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.DisplayList.put(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare void @nish.DisplayList.dye(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.DisplayList.add(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare noundef i32 @nish.DisplayList.shape(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, i32 noundef, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #0
declare void @nish.Framebuffer.constructor(%struct.Framebuffer* noundef nonnull noalias align 8 dereferenceable(24) nocapture) #0
declare noundef i32 @nish.Framebuffer.pixelWidth(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef i32 @nish.Framebuffer.pixelHeight(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.Framebuffer.pixelData(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.nish_result.void.str* @nish.Framebuffer.tryResize(%struct.Framebuffer* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Framebuffer.hold(%struct.Framebuffer* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef) #1
declare void @nish.Framebuffer.set(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Framebuffer.get(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Framebuffer.fill(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef) #0
declare void @nish.Framebuffer.clear(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Round.load(%struct.Round* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.Round.inside(%struct.Round* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare noundef zeroext i1 @nish.Round.isEmpty(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare noundef zeroext i1 @nish.Round.isSharp(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare noundef double @nish.Round.coverage(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef, double noundef) #2
declare void @nish.Round.span(%struct.Round* noundef nonnull align 8 dereferenceable(72) nocapture, double noundef, i32 noundef, i32 noundef) #0
declare noundef double @nish.Round.leftAt(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef) #2
declare noundef double @nish.Round.rightAt(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef) #2
declare void @nish.StepInput.constructor(%struct.StepInput* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.KeyState* noundef nonnull align 8 dereferenceable(48)) #0
declare noundef zeroext i1 @nish.StepInput.isDown(%struct.StepInput* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.GfxTouch.constructor(%struct.GfxTouch* noundef nonnull noalias align 8 dereferenceable(32) nocapture) #0
declare void @nish.GfxPad.constructor(%struct.GfxPad* noundef nonnull noalias align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.GfxPad.isDown(%struct.GfxPad* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #2
declare noundef double @nish.GfxPad.axis(%struct.GfxPad* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #2
declare void @nish.GfxOrientation.constructor(%struct.GfxOrientation* noundef nonnull noalias align 8 dereferenceable(32) nocapture) #0
declare void @nish.KeyState.constructor(%struct.KeyState* noundef nonnull noalias align 8 dereferenceable(48) nocapture) #0
declare noundef zeroext i1 @nish.KeyState.isDown(%struct.KeyState* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.KeyState.apply(%struct.KeyState* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, double noundef) #1
declare void @nish.KeyState.delivered(%struct.KeyState* noundef nonnull align 8 dereferenceable(48) nocapture, double noundef) #0
declare noundef double @nish.KeyState.deliveredAgoMs(%struct.KeyState* noundef nonnull readonly align 8 dereferenceable(48) nocapture, double noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.KeyState.tick(%struct.KeyState* noundef nonnull align 8 dereferenceable(48) nocapture, double noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.KeyState.releaseDue(%struct.KeyState* noundef nonnull align 8 dereferenceable(48) nocapture, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #1
declare noundef zeroext i1 @nish.KeyState.press(%struct.KeyState* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.TermEvent* noundef nonnull align 8 dereferenceable(80) nocapture, double noundef) #1
declare void @nish.KeyState.release(%struct.KeyState* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.TermHeldKey* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #1
declare noundef align 8 %struct.TermHeldKey* @nish.KeyState.find(%struct.KeyState* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare void @nish.KeyState.remove(%struct.KeyState* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.TermHeldKey* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare void @nish.TermHeldKey.constructor(%struct.TermHeldKey* noundef nonnull noalias align 8 dereferenceable(24) nocapture, i32 noundef, double noundef, i32 noundef, i32 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #6
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #4
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #4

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

define internal void @Tally.constructor(%struct.Tally* noundef nonnull noalias align 8 dereferenceable(72) nocapture %this, %struct.Ui* noundef nonnull align 8 dereferenceable(160) %ui, %struct.Signal$i32* noundef nonnull align 8 dereferenceable(8) %gap) #0 {
entry:
  %0 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 2
  store double 0x0000000000000000, double* %0, align 8, !tbaa !5
  %1 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 3
  store double 0x0000000000000000, double* %1, align 8, !tbaa !6
  %2 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 4
  store double 0x0000000000000000, double* %2, align 8, !tbaa !7
  %3 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 5
  store double 0x0000000000000000, double* %3, align 8, !tbaa !8
  %4 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 6
  store double 0x0000000000000000, double* %4, align 8, !tbaa !9
  %5 = call i8* @nish_alloc_struct(i64 24)
  %6 = bitcast i8* %5 to %struct.nish_array*
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 0
  store i64 0, i64* %7, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 1
  store i64 0, i64* %8, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 2
  store i8* null, i8** %9, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %10 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 7
  store %struct.nish_array* %6, %struct.nish_array** %10, align 8, !tbaa !21
  %11 = call i8* @nish_alloc_struct(i64 24)
  %12 = bitcast i8* %11 to %struct.nish_array*
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  store i64 0, i64* %13, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 1
  store i64 0, i64* %14, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  store i8* null, i8** %15, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %16 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 8
  store %struct.nish_array* %12, %struct.nish_array** %16, align 8, !tbaa !22
  %17 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 0
  store %struct.Ui* %ui, %struct.Ui** %17, align 8, !tbaa !23
  %18 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 1
  store %struct.Signal$i32* %gap, %struct.Signal$i32** %18, align 8, !tbaa !24
  ret void
}

define hidden noundef zeroext i1 @update(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #1 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORE, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %2 = bitcast i8* %1 to %struct.Store$$Tally**
  %3 = getelementptr inbounds %struct.Store$$Tally*, %struct.Store$$Tally** %2, i64 0
  %4 = load %struct.Store$$Tally*, %struct.Store$$Tally** %3, align 8, !alias.scope !14, !noalias !13, !tbaa !26
  %5 = icmp eq %struct.Store$$Tally* %4, null
  br i1 %5, label %nullish.default, label %chain.next

chain.next:
  %6 = call i1 @nish.Store$$Tally.update(%struct.Store$$Tally* %4, i32 %n)
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %7 = phi i1 [ %6, %chain.next ], [ false, %nullish.default ]
  ret i1 %7
}

define hidden void @click(%struct.Tally* noundef nonnull align 8 dereferenceable(72) nocapture %t) #1 {
entry:
  %0 = getelementptr inbounds %struct.Tally, %struct.Tally* %t, i32 0, i32 2
  %1 = load double, double* %0, align 8, !tbaa !5
  %2 = fadd double %1, 0x3FF0000000000000
  store double %2, double* %0, align 8, !tbaa !5
  %3 = getelementptr inbounds %struct.Tally, %struct.Tally* %t, i32 0, i32 1
  %4 = load %struct.Signal$i32*, %struct.Signal$i32** %3, align 8, !tbaa !24
  %5 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %4, i32 40)
  ret void
}

define hidden void @up(%struct.Tally* noundef nonnull align 8 dereferenceable(72) nocapture %t) #0 {
entry:
  %0 = getelementptr inbounds %struct.Tally, %struct.Tally* %t, i32 0, i32 3
  %1 = load double, double* %0, align 8, !tbaa !6
  %2 = fadd double %1, 0x3FF0000000000000
  store double %2, double* %0, align 8, !tbaa !6
  ret void
}

define hidden void @wheel(%struct.Tally* noundef nonnull align 8 dereferenceable(72) nocapture %t) #0 {
entry:
  %0 = getelementptr inbounds %struct.Tally, %struct.Tally* %t, i32 0, i32 4
  %1 = load double, double* %0, align 8, !tbaa !7
  %2 = getelementptr inbounds %struct.Tally, %struct.Tally* %t, i32 0, i32 0
  %3 = load %struct.Ui*, %struct.Ui** %2, align 8, !tbaa !23
  %4 = getelementptr inbounds %struct.Ui, %struct.Ui* %3, i32 0, i32 12
  %5 = load %struct.UiEvent*, %struct.UiEvent** %4, align 8, !tbaa !30
  %6 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %5, i32 0, i32 2
  %7 = load double, double* %6, align 8, !tbaa !32
  %8 = fadd double %1, %7
  store double %8, double* %0, align 8, !tbaa !7
  %9 = getelementptr inbounds %struct.Tally, %struct.Tally* %t, i32 0, i32 5
  %10 = load double, double* %9, align 8, !tbaa !8
  %11 = getelementptr inbounds %struct.Tally, %struct.Tally* %t, i32 0, i32 0
  %12 = load %struct.Ui*, %struct.Ui** %11, align 8, !tbaa !23
  %13 = getelementptr inbounds %struct.Ui, %struct.Ui* %12, i32 0, i32 12
  %14 = load %struct.UiEvent*, %struct.UiEvent** %13, align 8, !tbaa !30
  %15 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %14, i32 0, i32 3
  %16 = load double, double* %15, align 8, !tbaa !33
  %17 = fadd double %10, %16
  store double %17, double* %9, align 8, !tbaa !8
  %18 = getelementptr inbounds %struct.Tally, %struct.Tally* %t, i32 0, i32 6
  %19 = load double, double* %18, align 8, !tbaa !9
  %20 = fadd double %19, 0x3FF0000000000000
  store double %20, double* %18, align 8, !tbaa !9
  ret void
}

define hidden void @tell(%struct.TermEvent* noundef nonnull readonly align 8 dereferenceable(80) nocapture %e) #1 {
entry:
  %t.addr = alloca %struct.Tally*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TALLY, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %2 = bitcast i8* %1 to %struct.Tally**
  %3 = getelementptr inbounds %struct.Tally*, %struct.Tally** %2, i64 0
  %4 = load %struct.Tally*, %struct.Tally** %3, align 8, !alias.scope !14, !noalias !13, !tbaa !26
  store %struct.Tally* %4, %struct.Tally** %t.addr, align 8
  %5 = load %struct.Tally*, %struct.Tally** %t.addr, align 8
  %6 = icmp ne %struct.Tally* %5, null
  br i1 %6, label %land.rhs, label %land.end

land.rhs:
  %7 = getelementptr inbounds %struct.TermEvent, %struct.TermEvent* %e, i32 0, i32 0
  %8 = load i32, i32* %7, align 4, !tbaa !35
  %9 = icmp eq i32 %8, 2
  br label %land.end

land.end:
  %10 = phi i1 [ false, %entry ], [ %9, %land.rhs ]
  br i1 %10, label %if.then, label %if.end

if.then:
  %11 = load %struct.Tally*, %struct.Tally** %t.addr, align 8
  %12 = getelementptr inbounds %struct.Tally, %struct.Tally* %11, i32 0, i32 7
  %13 = load %struct.nish_array*, %struct.nish_array** %12, align 8, !tbaa !21
  %14 = getelementptr inbounds %struct.TermEvent, %struct.TermEvent* %e, i32 0, i32 4
  %15 = load i32, i32* %14, align 4, !tbaa !36
  %16 = icmp eq i32 %15, 1
  br i1 %16, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %17 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), %cond.true ], [ bitcast ({ i64, [3 x i8] }* @.str.1 to i8*), %cond.false ]
  %18 = call i8* @nish_str_concat(i8* %17, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %19 = load %struct.Tally*, %struct.Tally** %t.addr, align 8
  %20 = getelementptr inbounds %struct.Tally, %struct.Tally* %19, i32 0, i32 2
  %21 = load double, double* %20, align 8, !tbaa !5
  %22 = call i8* @nish_str_from_f64(double %21)
  %23 = call i8* @nish_str_concat(i8* %18, i8* %22)
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  %25 = load i64, i64* %24, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  %27 = load i64, i64* %26, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %28 = icmp eq i64 %25, %27
  br i1 %28, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %13, i64 8)
  br label %push.store

push.store:
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  %30 = load i8*, i8** %29, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %31 = bitcast i8* %30 to i8**
  %32 = getelementptr inbounds i8*, i8** %31, i64 %25
  store i8* %23, i8** %32, align 8, !alias.scope !14, !noalias !13, !tbaa !26
  %33 = add i64 %25, 1
  store i64 %33, i64* %24, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %34 = trunc i64 %33 to i32
  br label %if.end

if.end:
  ret void
}

define internal void @mouse(i32 noundef %action, i32 noundef %x, i32 noundef %y) #0 {
entry:
  %0 = call i1 @nish.gfxPushInput(i32 2, i32 1, i32 0, i32 0, i32 %action, i32 %x, i32 %y)
  ret void
}

define internal void @key(i32 noundef %k) #0 {
entry:
  %0 = call i1 @nish.gfxPushInput(i32 1, i32 %k, i32 0, i32 0, i32 1, i32 0, i32 0)
  ret void
}

define internal noundef zeroext i1 @rings(%struct.UiApp* noundef nonnull readonly align 8 dereferenceable(80) nocapture %app, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture %n) #2 {
entry:
  %ring.addr = alloca %struct.UiNode*, align 8
  %out.addr = alloca double, align 8
  %0 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %app, i32 0, i32 4
  %1 = load %struct.Input*, %struct.Input** %0, align 8, !tbaa !38
  %2 = getelementptr inbounds %struct.Input, %struct.Input* %1, i32 0, i32 2
  %3 = load %struct.Focus*, %struct.Focus** %2, align 8, !tbaa !40
  %4 = getelementptr inbounds %struct.Focus, %struct.Focus* %3, i32 0, i32 2
  %5 = load %struct.UiNode*, %struct.UiNode** %4, align 8, !tbaa !42
  store %struct.UiNode* %5, %struct.UiNode** %ring.addr, align 8
  %6 = add nsw i32 1, 2
  %7 = sitofp i32 %6 to double
  store double %7, double* %out.addr, align 8
  %8 = load %struct.UiNode*, %struct.UiNode** %ring.addr, align 8
  %9 = icmp ne %struct.UiNode* %8, null
  br i1 %9, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %10 = load %struct.UiNode*, %struct.UiNode** %ring.addr, align 8
  %11 = call double @nish.UiNode.x(%struct.UiNode* %10)
  %12 = call double @nish.UiNode.x(%struct.UiNode* %n)
  %13 = load double, double* %out.addr, align 8
  %14 = fsub double %12, %13
  %15 = fcmp oeq double %11, %14
  br label %land.end.2

land.end.2:
  %16 = phi i1 [ false, %entry ], [ %15, %land.rhs.2 ]
  br i1 %16, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %17 = load %struct.UiNode*, %struct.UiNode** %ring.addr, align 8
  %18 = call double @nish.UiNode.y(%struct.UiNode* %17)
  %19 = call double @nish.UiNode.y(%struct.UiNode* %n)
  %20 = load double, double* %out.addr, align 8
  %21 = fsub double %19, %20
  %22 = fcmp oeq double %18, %21
  br label %land.end.1

land.end.1:
  %23 = phi i1 [ false, %land.end.2 ], [ %22, %land.rhs.1 ]
  br i1 %23, label %land.rhs, label %land.end

land.rhs:
  %24 = load %struct.UiNode*, %struct.UiNode** %ring.addr, align 8
  %25 = call double @nish.UiNode.w(%struct.UiNode* %24)
  %26 = call double @nish.UiNode.w(%struct.UiNode* %n)
  %27 = load double, double* %out.addr, align 8
  %28 = fmul double %27, 0x4000000000000000
  %29 = fadd double %26, %28
  %30 = fcmp oeq double %25, %29
  br label %land.end

land.end:
  %31 = phi i1 [ false, %land.end.1 ], [ %30, %land.rhs ]
  ret i1 %31
}

define hidden void @drawn(%struct.Ui* noundef nonnull readonly align 8 dereferenceable(160) nocapture %ui) #1 {
entry:
  %t.addr = alloca %struct.Tally*, align 8
  %n.addr = alloca %struct.UiNode*, align 8
  %forof.idx = alloca i64, align 8
  %n.addr.1 = alloca %struct.UiNode*, align 8
  %forof.idx.1 = alloca i64, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TALLY, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %2 = bitcast i8* %1 to %struct.Tally**
  %3 = getelementptr inbounds %struct.Tally*, %struct.Tally** %2, i64 0
  %4 = load %struct.Tally*, %struct.Tally** %3, align 8, !alias.scope !14, !noalias !13, !tbaa !26
  store %struct.Tally* %4, %struct.Tally** %t.addr, align 8
  %5 = load %struct.Tally*, %struct.Tally** %t.addr, align 8
  %6 = icmp eq %struct.Tally* %5, null
  br i1 %6, label %if.then, label %if.end

if.then:
  ret void

if.end:
  %7 = getelementptr inbounds %struct.Ui, %struct.Ui* %ui, i32 0, i32 1
  %8 = load %struct.Dirty*, %struct.Dirty** %7, align 8, !tbaa !43
  %9 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %8, i32 0, i32 2
  %10 = load %struct.nish_array*, %struct.nish_array** %9, align 8, !tbaa !45
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %11 = load i64, i64* %forof.idx, align 8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %14 = icmp ult i64 %11, %13
  br i1 %14, label %forof.body, label %forof.end

forof.body:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %17 = bitcast i8* %16 to %struct.UiNode**
  %18 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %17, i64 %11
  %19 = load %struct.UiNode*, %struct.UiNode** %18, align 8, !alias.scope !14, !noalias !13, !tbaa !26
  store %struct.UiNode* %19, %struct.UiNode** %n.addr, align 8
  %20 = load %struct.Tally*, %struct.Tally** %t.addr, align 8
  %21 = getelementptr inbounds %struct.Tally, %struct.Tally* %20, i32 0, i32 8
  %22 = load %struct.nish_array*, %struct.nish_array** %21, align 8, !tbaa !22
  %23 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  %25 = load i64, i64* %24, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 1
  %27 = load i64, i64* %26, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %28 = icmp eq i64 %25, %27
  br i1 %28, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %22, i64 8)
  br label %push.store

push.store:
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  %30 = load i8*, i8** %29, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %31 = bitcast i8* %30 to %struct.UiNode**
  %32 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %31, i64 %25
  store %struct.UiNode* %23, %struct.UiNode** %32, align 8, !alias.scope !14, !noalias !13, !tbaa !26
  %33 = add i64 %25, 1
  store i64 %33, i64* %24, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %34 = trunc i64 %33 to i32
  br label %forof.inc

forof.inc:
  %35 = load i64, i64* %forof.idx, align 8
  %36 = add i64 %35, 1
  store i64 %36, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %37 = getelementptr inbounds %struct.Ui, %struct.Ui* %ui, i32 0, i32 1
  %38 = load %struct.Dirty*, %struct.Dirty** %37, align 8, !tbaa !43
  %39 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %38, i32 0, i32 3
  %40 = load %struct.nish_array*, %struct.nish_array** %39, align 8, !tbaa !46
  store i64 0, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.cond.1:
  %41 = load i64, i64* %forof.idx.1, align 8
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 0
  %43 = load i64, i64* %42, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %44 = icmp ult i64 %41, %43
  br i1 %44, label %forof.body.1, label %forof.end.1

forof.body.1:
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 2
  %46 = load i8*, i8** %45, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %47 = bitcast i8* %46 to %struct.UiNode**
  %48 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %47, i64 %41
  %49 = load %struct.UiNode*, %struct.UiNode** %48, align 8, !alias.scope !14, !noalias !13, !tbaa !26
  store %struct.UiNode* %49, %struct.UiNode** %n.addr.1, align 8
  %50 = load %struct.Tally*, %struct.Tally** %t.addr, align 8
  %51 = getelementptr inbounds %struct.Tally, %struct.Tally* %50, i32 0, i32 8
  %52 = load %struct.nish_array*, %struct.nish_array** %51, align 8, !tbaa !22
  %53 = load %struct.UiNode*, %struct.UiNode** %n.addr.1, align 8
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 0
  %55 = load i64, i64* %54, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 1
  %57 = load i64, i64* %56, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %58 = icmp eq i64 %55, %57
  br i1 %58, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %52, i64 8)
  br label %push.store.1

push.store.1:
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 2
  %60 = load i8*, i8** %59, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %61 = bitcast i8* %60 to %struct.UiNode**
  %62 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %61, i64 %55
  store %struct.UiNode* %53, %struct.UiNode** %62, align 8, !alias.scope !14, !noalias !13, !tbaa !26
  %63 = add i64 %55, 1
  store i64 %63, i64* %54, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %64 = trunc i64 %63 to i32
  br label %forof.inc.1

forof.inc.1:
  %65 = load i64, i64* %forof.idx.1, align 8
  %66 = add i64 %65, 1
  store i64 %66, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.end.1:
  ret void
}

define internal noundef i32 @hurt(%struct.UiApp* noundef nonnull readonly align 8 dereferenceable(80) nocapture %app) #1 {
entry:
  %paint.addr = alloca %struct.Paint*, align 8
  %area.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %app, i32 0, i32 1
  %1 = load %struct.Paint*, %struct.Paint** %0, align 8, !tbaa !47
  store %struct.Paint* %1, %struct.Paint** %paint.addr, align 8
  store i32 0, i32* %area.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %2 = load i32, i32* %i.addr, align 4
  %3 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  %4 = getelementptr inbounds %struct.Paint, %struct.Paint* %3, i32 0, i32 3
  %5 = load i32, i32* %4, align 4, !tbaa !49
  %6 = icmp slt i32 %2, %5
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load i32, i32* %area.addr, align 4
  %8 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  %9 = load i32, i32* %i.addr, align 4
  %10 = call i32 @nish.Paint.damageRight(%struct.Paint* %8, i32 %9)
  %11 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  %12 = load i32, i32* %i.addr, align 4
  %13 = call i32 @nish.Paint.damageLeft(%struct.Paint* %11, i32 %12)
  %14 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %10, i32 %13)
  %15 = extractvalue { i32, i1 } %14, 0
  %16 = extractvalue { i32, i1 } %14, 1
  br i1 %16, label %ovf.fail, label %ovf.ok

ovf.ok:
  %17 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  %18 = load i32, i32* %i.addr, align 4
  %19 = call i32 @nish.Paint.damageBottom(%struct.Paint* %17, i32 %18)
  %20 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  %21 = load i32, i32* %i.addr, align 4
  %22 = call i32 @nish.Paint.damageTop(%struct.Paint* %20, i32 %21)
  %23 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %19, i32 %22)
  %24 = extractvalue { i32, i1 } %23, 0
  %25 = extractvalue { i32, i1 } %23, 1
  br i1 %25, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %26 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %15, i32 %24)
  %27 = extractvalue { i32, i1 } %26, 0
  %28 = extractvalue { i32, i1 } %26, 1
  br i1 %28, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %29 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %7, i32 %27)
  %30 = extractvalue { i32, i1 } %29, 0
  %31 = extractvalue { i32, i1 } %29, 1
  br i1 %31, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  store i32 %30, i32* %area.addr, align 4
  br label %for.inc

for.inc:
  %32 = load i32, i32* %i.addr, align 4
  %33 = add nsw i32 %32, 1
  store i32 %33, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %34 = load i32, i32* %area.addr, align 4
  ret i32 %34

ovf.fail:
  %ovf.op = phi i32 [ 1, %for.body ], [ 1, %ovf.ok ], [ 2, %ovf.ok.1 ], [ 0, %ovf.ok.2 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal void @followed(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.UiApp* noundef nonnull align 8 dereferenceable(80) nocapture %app, %struct.Tally* noundef nonnull readonly align 8 dereferenceable(72) nocapture %tally, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %node) #1 {
entry:
  %area.addr = alloca i32, align 4
  %ring.addr = alloca %struct.UiNode*, align 8
  %hasNode.addr = alloca i1, align 1
  %hasRing.addr = alloca i1, align 1
  %n.addr = alloca %struct.UiNode*, align 8
  %forof.idx = alloca i64, align 8
  %0 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %app, i32 0, i32 4
  %1 = load %struct.Input*, %struct.Input** %0, align 8, !tbaa !38
  %2 = getelementptr inbounds %struct.Input, %struct.Input* %1, i32 0, i32 2
  %3 = load %struct.Focus*, %struct.Focus** %2, align 8, !tbaa !40
  %4 = call i1 @nish.Focus.focus(%struct.Focus* %3, %struct.UiNode* %node)
  %5 = call i1 @nish.UiApp.draw(%struct.UiApp* %app)
  %6 = getelementptr inbounds %struct.Tally, %struct.Tally* %tally, i32 0, i32 1
  %7 = load %struct.Signal$i32*, %struct.Signal$i32** %6, align 8, !tbaa !24
  %8 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %7, i32 60)
  %9 = call i1 @nish.UiApp.draw(%struct.UiApp* %app)
  %10 = call i1 @rings(%struct.UiApp* %app, %struct.UiNode* %node)
  %11 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.3 to i8*), i1 %10)
  %12 = call i32 @hurt(%struct.UiApp* %app)
  store i32 %12, i32* %area.addr, align 4
  %13 = load i32, i32* %area.addr, align 4
  %14 = icmp sgt i32 %13, 0
  br i1 %14, label %land.rhs, label %land.end

land.rhs:
  %15 = load i32, i32* %area.addr, align 4
  %16 = icmp slt i32 %15, 40000
  br label %land.end

land.end:
  %17 = phi i1 [ false, %entry ], [ %16, %land.rhs ]
  %18 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.4 to i8*), i1 %17)
  %19 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %app, i32 0, i32 5
  store i32 1, i32* %19, align 4, !tbaa !50
  %20 = getelementptr inbounds %struct.Tally, %struct.Tally* %tally, i32 0, i32 1
  %21 = load %struct.Signal$i32*, %struct.Signal$i32** %20, align 8, !tbaa !24
  %22 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %21, i32 70)
  %23 = call i1 @nish.UiApp.draw(%struct.UiApp* %app)
  %24 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %app, i32 0, i32 4
  %25 = load %struct.Input*, %struct.Input** %24, align 8, !tbaa !38
  %26 = getelementptr inbounds %struct.Input, %struct.Input* %25, i32 0, i32 2
  %27 = load %struct.Focus*, %struct.Focus** %26, align 8, !tbaa !40
  %28 = getelementptr inbounds %struct.Focus, %struct.Focus* %27, i32 0, i32 2
  %29 = load %struct.UiNode*, %struct.UiNode** %28, align 8, !tbaa !42
  store %struct.UiNode* %29, %struct.UiNode** %ring.addr, align 8
  store i1 false, i1* %hasNode.addr, align 1
  store i1 false, i1* %hasRing.addr, align 1
  %30 = getelementptr inbounds %struct.Tally, %struct.Tally* %tally, i32 0, i32 8
  %31 = load %struct.nish_array*, %struct.nish_array** %30, align 8, !tbaa !22
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %32 = load i64, i64* %forof.idx, align 8
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  %34 = load i64, i64* %33, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %35 = icmp ult i64 %32, %34
  br i1 %35, label %forof.body, label %forof.end

forof.body:
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 2
  %37 = load i8*, i8** %36, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %38 = bitcast i8* %37 to %struct.UiNode**
  %39 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %38, i64 %32
  %40 = load %struct.UiNode*, %struct.UiNode** %39, align 8, !alias.scope !14, !noalias !13, !tbaa !26
  store %struct.UiNode* %40, %struct.UiNode** %n.addr, align 8
  %41 = load i1, i1* %hasNode.addr, align 1
  br i1 %41, label %lor.end, label %lor.rhs

lor.rhs:
  %42 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %43 = icmp eq %struct.UiNode* %42, %node
  br label %lor.end

lor.end:
  %44 = phi i1 [ true, %forof.body ], [ %43, %lor.rhs ]
  store i1 %44, i1* %hasNode.addr, align 1
  %45 = load i1, i1* %hasRing.addr, align 1
  br i1 %45, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %46 = load %struct.UiNode*, %struct.UiNode** %ring.addr, align 8
  %47 = icmp ne %struct.UiNode* %46, null
  br i1 %47, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %48 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %49 = load %struct.UiNode*, %struct.UiNode** %ring.addr, align 8
  %50 = icmp eq %struct.UiNode* %48, %49
  br label %land.end.1

land.end.1:
  %51 = phi i1 [ false, %lor.rhs.1 ], [ %50, %land.rhs.1 ]
  br label %lor.end.1

lor.end.1:
  %52 = phi i1 [ true, %lor.end ], [ %51, %land.end.1 ]
  store i1 %52, i1* %hasRing.addr, align 1
  br label %forof.inc

forof.inc:
  %53 = load i64, i64* %forof.idx, align 8
  %54 = add i64 %53, 1
  store i64 %54, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %55 = load i1, i1* %hasNode.addr, align 1
  br i1 %55, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %56 = load i1, i1* %hasRing.addr, align 1
  br label %land.end.2

land.end.2:
  %57 = phi i1 [ false, %forof.end ], [ %56, %land.rhs.2 ]
  %58 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [46 x i8] }* @.str.5 to i8*), i1 %57)
  ret void
}

define internal noundef zeroext i1 @reads(i1 noundef zeroext %isClick) #1 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %store.addr = alloca %struct.Store$$Tally*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %app.addr = alloca %struct.UiApp*, align 8
  %UiApp.obj = alloca %struct.UiApp, align 8
  %tally.addr = alloca %struct.Tally*, align 8
  %node.addr = alloca %struct.UiNode*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 96)
  %3 = bitcast i8* %2 to %struct.Store$$Tally*
  %4 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %5 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %6 = call i32 @nish.Rt.addStore(%struct.Rt* %5, i32 1)
  call void @nish.Store$$Tally.constructor(%struct.Store$$Tally* %3, %struct.Rt* %4, i32 %6)
  store %struct.Store$$Tally* %3, %struct.Store$$Tally** %store.addr, align 8
  %7 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORE, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %10 = bitcast i8* %9 to %struct.Store$$Tally**
  %11 = getelementptr inbounds %struct.Store$$Tally*, %struct.Store$$Tally** %10, i64 0
  store %struct.Store$$Tally* %7, %struct.Store$$Tally** %11, align 8, !alias.scope !14, !noalias !13, !tbaa !26
  %12 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %13 = call %struct.Ui* @nish.makeUi(%struct.Rt* %12)
  store %struct.Ui* %13, %struct.Ui** %ui.addr, align 8
  %14 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.UiApp.constructor(%struct.UiApp* %UiApp.obj, %struct.Ui* %14)
  store %struct.UiApp* %UiApp.obj, %struct.UiApp** %app.addr, align 8
  %15 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %15, i32 200, i32 200, double 0x3FF0000000000000)
  %16 = call i8* @nish_alloc_struct(i64 72)
  %17 = bitcast i8* %16 to %struct.Tally*
  %18 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 0)
  call void @Tally.constructor(%struct.Tally* %17, %struct.Ui* %18, %struct.Signal$i32* %20)
  store %struct.Tally* %17, %struct.Tally** %tally.addr, align 8
  %21 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %22 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %21)
  %23 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %22, i32 200)
  %24 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %23, i32 200)
  store %struct.UiNode* %24, %struct.UiNode** %node.addr, align 8
  br i1 %isClick, label %if.then, label %if.else

if.then:
  %25 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %26 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %27 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %28 = call %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* %26, %struct.Tally* %27, i32 1)
  %29 = call %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* %25, %struct.Handler* %28)
  br label %if.end

if.else:
  %30 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %31 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %32 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %33 = call %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* %31, %struct.Tally* %32, i32 2)
  %34 = call %struct.UiNode* @nish.UiNode.onPointerUp(%struct.UiNode* %30, %struct.Handler* %33)
  br label %if.end

if.end:
  %35 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %36 = call i1 @nish.UiApp.draw(%struct.UiApp* %35)
  call void @mouse(i32 1, i32 50, i32 10)
  call void @mouse(i32 3, i32 50, i32 10)
  %37 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %38 = call i1 @nish.UiApp.draw(%struct.UiApp* %37)
  %39 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %40 = getelementptr inbounds %struct.Tally, %struct.Tally* %39, i32 0, i32 2
  %41 = load double, double* %40, align 8, !tbaa !5
  %42 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %43 = getelementptr inbounds %struct.Tally, %struct.Tally* %42, i32 0, i32 3
  %44 = load double, double* %43, align 8, !tbaa !6
  %45 = fadd double %41, %44
  %46 = fcmp oeq double %45, 0x3FF0000000000000
  ret i1 %46
}

define internal void @stretched(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #1 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %store.addr = alloca %struct.Store$$Tally*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %app.addr = alloca %struct.UiApp*, align 8
  %UiApp.obj = alloca %struct.UiApp, align 8
  %tally.addr = alloca %struct.Tally*, align 8
  %far.addr = alloca %struct.UiNode*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 96)
  %3 = bitcast i8* %2 to %struct.Store$$Tally*
  %4 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %5 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %6 = call i32 @nish.Rt.addStore(%struct.Rt* %5, i32 1)
  call void @nish.Store$$Tally.constructor(%struct.Store$$Tally* %3, %struct.Rt* %4, i32 %6)
  store %struct.Store$$Tally* %3, %struct.Store$$Tally** %store.addr, align 8
  %7 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORE, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %10 = bitcast i8* %9 to %struct.Store$$Tally**
  %11 = getelementptr inbounds %struct.Store$$Tally*, %struct.Store$$Tally** %10, i64 0
  store %struct.Store$$Tally* %7, %struct.Store$$Tally** %11, align 8, !alias.scope !14, !noalias !13, !tbaa !26
  %12 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %13 = call %struct.Ui* @nish.makeUi(%struct.Rt* %12)
  store %struct.Ui* %13, %struct.Ui** %ui.addr, align 8
  %14 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.UiApp.constructor(%struct.UiApp* %UiApp.obj, %struct.Ui* %14)
  store %struct.UiApp* %UiApp.obj, %struct.UiApp** %app.addr, align 8
  %15 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %15, i32 200, i32 100, double 0x4000000000000000)
  %16 = call i8* @nish_alloc_struct(i64 72)
  %17 = bitcast i8* %16 to %struct.Tally*
  %18 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 0)
  call void @Tally.constructor(%struct.Tally* %17, %struct.Ui* %18, %struct.Signal$i32* %20)
  store %struct.Tally* %17, %struct.Tally** %tally.addr, align 8
  %21 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %22 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %21)
  %23 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %22)
  %24 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %23, i32 180)
  %25 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %24, i32 80)
  %26 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %25, i32 20)
  %27 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %26, i32 20)
  store %struct.UiNode* %27, %struct.UiNode** %far.addr, align 8
  %28 = load %struct.UiNode*, %struct.UiNode** %far.addr, align 8
  %29 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %30 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %31 = call %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* %29, %struct.Tally* %30, i32 2)
  %32 = call %struct.UiNode* @nish.UiNode.onPointerUp(%struct.UiNode* %28, %struct.Handler* %31)
  %33 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %34 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %35 = call %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* %33, %struct.Tally* %34, i32 3)
  %36 = call %struct.UiNode* @nish.UiNode.onWheel(%struct.UiNode* %32, %struct.Handler* %35)
  %37 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %38 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %37)
  %39 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %38, i32 200)
  %40 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %39, i32 100)
  %41 = load %struct.UiNode*, %struct.UiNode** %far.addr, align 8
  %42 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %40, %struct.UiNode* %41)
  %43 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %44 = call i1 @nish.UiApp.draw(%struct.UiApp* %43)
  %45 = call i1 @nish.gfxPushInput(i32 5, i32 0, i32 0, i32 0, i32 0, i32 1600, i32 400)
  call void @mouse(i32 1, i32 1440, i32 320)
  call void @mouse(i32 3, i32 1440, i32 320)
  %46 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %47 = call i1 @nish.UiApp.draw(%struct.UiApp* %46)
  %48 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %49 = getelementptr inbounds %struct.Tally, %struct.Tally* %48, i32 0, i32 3
  %50 = load double, double* %49, align 8, !tbaa !6
  %51 = fcmp oeq double %50, 0x3FF0000000000000
  %52 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [60 x i8] }* @.str.6 to i8*), i1 %51)
  %53 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %54 = getelementptr inbounds %struct.Ui, %struct.Ui* %53, i32 0, i32 12
  %55 = load %struct.UiEvent*, %struct.UiEvent** %54, align 8, !tbaa !30
  %56 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %55, i32 0, i32 0
  %57 = load double, double* %56, align 8, !tbaa !51
  %58 = call i8* @nish_str_from_f64(double %57)
  %59 = call i8* @nish_str_concat(i8* %58, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %60 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %61 = getelementptr inbounds %struct.Ui, %struct.Ui* %60, i32 0, i32 12
  %62 = load %struct.UiEvent*, %struct.UiEvent** %61, align 8, !tbaa !30
  %63 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %62, i32 0, i32 1
  %64 = load double, double* %63, align 8, !tbaa !52
  %65 = call i8* @nish_str_from_f64(double %64)
  %66 = call i8* @nish_str_concat(i8* %59, i8* %65)
  %67 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [45 x i8] }* @.str.7 to i8*), i8* %66, i8* bitcast ({ i64, [7 x i8] }* @.str.9 to i8*))
  call void @mouse(i32 1, i32 1439, i32 320)
  call void @mouse(i32 3, i32 1439, i32 320)
  call void @mouse(i32 1, i32 360, i32 160)
  call void @mouse(i32 3, i32 360, i32 160)
  %68 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %69 = call i1 @nish.UiApp.draw(%struct.UiApp* %68)
  %70 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %71 = getelementptr inbounds %struct.Tally, %struct.Tally* %70, i32 0, i32 3
  %72 = load double, double* %71, align 8, !tbaa !6
  %73 = fcmp oeq double %72, 0x3FF0000000000000
  %74 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.10 to i8*), i1 %73)
  call void @mouse(i32 1, i32 1599, i32 399)
  call void @mouse(i32 3, i32 1599, i32 399)
  %75 = mul nsw i32 80, 256
  %76 = mul nsw i32 80, 256
  %77 = call i1 @nish.gfxPushInput(i32 20, i32 0, i32 0, i32 0, i32 0, i32 %75, i32 %76)
  %78 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %79 = call i1 @nish.UiApp.draw(%struct.UiApp* %78)
  %80 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %81 = getelementptr inbounds %struct.Tally, %struct.Tally* %80, i32 0, i32 3
  %82 = load double, double* %81, align 8, !tbaa !6
  %83 = fcmp oeq double %82, 0x4000000000000000
  %84 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [56 x i8] }* @.str.11 to i8*), i1 %83)
  %85 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %86 = getelementptr inbounds %struct.Tally, %struct.Tally* %85, i32 0, i32 4
  %87 = load double, double* %86, align 8, !tbaa !7
  %88 = call i8* @nish_str_from_f64(double %87)
  %89 = call i8* @nish_str_concat(i8* %88, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %90 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %91 = getelementptr inbounds %struct.Tally, %struct.Tally* %90, i32 0, i32 5
  %92 = load double, double* %91, align 8, !tbaa !8
  %93 = call i8* @nish_str_from_f64(double %92)
  %94 = call i8* @nish_str_concat(i8* %89, i8* %93)
  %95 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [44 x i8] }* @.str.12 to i8*), i8* %94, i8* bitcast ({ i64, [6 x i8] }* @.str.13 to i8*))
  %96 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %97 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %96, i32 0, i32 5
  store i32 1, i32* %97, align 4, !tbaa !50
  call void @mouse(i32 1, i32 370, i32 170)
  call void @mouse(i32 3, i32 370, i32 170)
  %98 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %99 = call i1 @nish.UiApp.draw(%struct.UiApp* %98)
  %100 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %101 = getelementptr inbounds %struct.Tally, %struct.Tally* %100, i32 0, i32 3
  %102 = load double, double* %101, align 8, !tbaa !6
  %103 = fcmp oeq double %102, 0x4008000000000000
  %104 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [58 x i8] }* @.str.14 to i8*), i1 %103)
  %105 = call i1 @nish.gfxPushInput(i32 5, i32 0, i32 0, i32 0, i32 0, i32 400, i32 400)
  ret void
}

define noundef i32 @nish_main() #1 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %Suite.obj = alloca %struct.Suite, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %store.addr = alloca %struct.Store$$Tally*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %app.addr = alloca %struct.UiApp*, align 8
  %UiApp.obj = alloca %struct.UiApp, align 8
  %gap.addr = alloca %struct.Signal$i32*, align 8
  %tally.addr = alloca %struct.Tally*, align 8
  %first.addr = alloca %struct.UiNode*, align 8
  %node.addr = alloca %struct.UiNode*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [13 x i8] }* @.str.15 to i8*))
  store %struct.Suite* %Suite.obj, %struct.Suite** %t.addr, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 96)
  %3 = bitcast i8* %2 to %struct.Store$$Tally*
  %4 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %5 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %6 = call i32 @nish.Rt.addStore(%struct.Rt* %5, i32 1)
  call void @nish.Store$$Tally.constructor(%struct.Store$$Tally* %3, %struct.Rt* %4, i32 %6)
  store %struct.Store$$Tally* %3, %struct.Store$$Tally** %store.addr, align 8
  %7 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORE, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %10 = bitcast i8* %9 to %struct.Store$$Tally**
  %11 = getelementptr inbounds %struct.Store$$Tally*, %struct.Store$$Tally** %10, i64 0
  store %struct.Store$$Tally* %7, %struct.Store$$Tally** %11, align 8, !alias.scope !14, !noalias !13, !tbaa !26
  %12 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %13 = call %struct.Ui* @nish.makeUi(%struct.Rt* %12)
  store %struct.Ui* %13, %struct.Ui** %ui.addr, align 8
  %14 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.UiApp.constructor(%struct.UiApp* %UiApp.obj, %struct.Ui* %14)
  store %struct.UiApp* %UiApp.obj, %struct.UiApp** %app.addr, align 8
  %15 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %15, i32 200, i32 200, double 0x4000000000000000)
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %16, i32 10)
  store %struct.Signal$i32* %17, %struct.Signal$i32** %gap.addr, align 8
  %18 = call i8* @nish_alloc_struct(i64 72)
  %19 = bitcast i8* %18 to %struct.Tally*
  %20 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %21 = load %struct.Signal$i32*, %struct.Signal$i32** %gap.addr, align 8
  call void @Tally.constructor(%struct.Tally* %19, %struct.Ui* %20, %struct.Signal$i32* %21)
  store %struct.Tally* %19, %struct.Tally** %tally.addr, align 8
  %22 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TALLY, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %25 = bitcast i8* %24 to %struct.Tally**
  %26 = getelementptr inbounds %struct.Tally*, %struct.Tally** %25, i64 0
  store %struct.Tally* %22, %struct.Tally** %26, align 8, !alias.scope !14, !noalias !13, !tbaa !26
  %27 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %28 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %27)
  %29 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %28, i32 20)
  %30 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %29, i32 20)
  store %struct.UiNode* %30, %struct.UiNode** %first.addr, align 8
  %31 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %32 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %31)
  %33 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %32, i32 20)
  %34 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %33, i32 20)
  store %struct.UiNode* %34, %struct.UiNode** %node.addr, align 8
  %35 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %36 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %35)
  %37 = load %struct.Signal$i32*, %struct.Signal$i32** %gap.addr, align 8
  %38 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %37, i32 0, i32 0
  %39 = load %struct.Ref$i32*, %struct.Ref$i32** %38, align 8, !tbaa !54
  %40 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %36, %struct.Ref$i32* %39)
  %41 = load %struct.UiNode*, %struct.UiNode** %first.addr, align 8
  %42 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %40, %struct.UiNode* %41)
  %43 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %44 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %42, %struct.UiNode* %43)
  %45 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %46 = call i1 @nish.UiApp.draw(%struct.UiApp* %45)
  %47 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %48 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %47, i32 0, i32 6
  store i32 1, i32* %48, align 4, !tbaa !55
  call void @mouse(i32 1, i32 50, i32 10)
  %49 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %50 = call i1 @nish.UiApp.draw(%struct.UiApp* %49)
  %51 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %52 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %53 = getelementptr inbounds %struct.Tally, %struct.Tally* %52, i32 0, i32 7
  %54 = load %struct.nish_array*, %struct.nish_array** %53, align 8, !tbaa !21
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %54, i64 0, i32 0
  %56 = load i64, i64* %55, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %57 = trunc i64 %56 to i32
  %58 = icmp eq i32 %57, 1
  br i1 %58, label %land.rhs, label %land.end

land.rhs:
  %59 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %60 = getelementptr inbounds %struct.Ui, %struct.Ui* %59, i32 0, i32 12
  %61 = load %struct.UiEvent*, %struct.UiEvent** %60, align 8, !tbaa !30
  %62 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %61, i32 0, i32 0
  %63 = load double, double* %62, align 8, !tbaa !51
  %64 = fcmp oeq double %63, 0x0000000000000000
  br label %land.end

land.end:
  %65 = phi i1 [ false, %entry ], [ %64, %land.rhs ]
  %66 = call i1 @nish.Suite.ok(%struct.Suite* %51, i8* bitcast ({ i64, [45 x i8] }* @.str.16 to i8*), i1 %65)
  %67 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %68 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %67, i32 0, i32 6
  store i32 0, i32* %68, align 4, !tbaa !55
  %69 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %70 = call i8* @nish_alloc_struct(i64 24)
  %71 = bitcast i8* %70 to %struct.nish_array*
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 0
  store i64 0, i64* %72, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 1
  store i64 0, i64* %73, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 2
  store i8* null, i8** %74, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %75 = getelementptr inbounds %struct.Tally, %struct.Tally* %69, i32 0, i32 7
  store %struct.nish_array* %71, %struct.nish_array** %75, align 8, !tbaa !21
  call void @key(i32 10)
  %76 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %77 = call i1 @nish.UiApp.draw(%struct.UiApp* %76)
  %78 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %79 = call %struct.GfxInput* @nish.gfxReadInput()
  %80 = getelementptr inbounds %struct.GfxInput, %struct.GfxInput* %79, i32 0, i32 0
  %81 = load %struct.StepInput*, %struct.StepInput** %80, align 8, !tbaa !57
  %82 = getelementptr inbounds %struct.StepInput, %struct.StepInput* %81, i32 0, i32 0
  %83 = load %struct.nish_array*, %struct.nish_array** %82, align 8, !tbaa !59
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %83, i64 0, i32 0
  %85 = load i64, i64* %84, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %86 = trunc i64 %85 to i32
  %87 = icmp eq i32 %86, 1
  %88 = call i1 @nish.Suite.ok(%struct.Suite* %78, i8* bitcast ({ i64, [55 x i8] }* @.str.17 to i8*), i1 %87)
  %89 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %90 = call %struct.UiNode* @nish.UiNode.pointerEvents(%struct.UiNode* %89, i1 false)
  %91 = call %struct.UiNode* @nish.UiNode.pointerEvents(%struct.UiNode* %90, i1 true)
  call void @key(i32 10)
  %92 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %93 = call i1 @nish.UiApp.draw(%struct.UiApp* %92)
  %94 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %95 = call %struct.GfxInput* @nish.gfxReadInput()
  %96 = getelementptr inbounds %struct.GfxInput, %struct.GfxInput* %95, i32 0, i32 0
  %97 = load %struct.StepInput*, %struct.StepInput** %96, align 8, !tbaa !57
  %98 = getelementptr inbounds %struct.StepInput, %struct.StepInput* %97, i32 0, i32 0
  %99 = load %struct.nish_array*, %struct.nish_array** %98, align 8, !tbaa !59
  %100 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %99, i64 0, i32 0
  %101 = load i64, i64* %100, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %102 = trunc i64 %101 to i32
  %103 = icmp eq i32 %102, 1
  %104 = call i1 @nish.Suite.ok(%struct.Suite* %94, i8* bitcast ({ i64, [51 x i8] }* @.str.18 to i8*), i1 %103)
  %105 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %106 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %107 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %108 = call %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* %106, %struct.Tally* %107, i32 1)
  %109 = call %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* %105, %struct.Handler* %108)
  %110 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %111 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %112 = call %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* %110, %struct.Tally* %111, i32 3)
  %113 = call %struct.UiNode* @nish.UiNode.onWheel(%struct.UiNode* %109, %struct.Handler* %112)
  %114 = call i1 @nish.gfxPushInput(i32 5, i32 0, i32 0, i32 0, i32 0, i32 400, i32 400)
  call void @mouse(i32 1, i32 70, i32 10)
  call void @mouse(i32 3, i32 70, i32 10)
  %115 = mul nsw i32 48, 256
  %116 = call i1 @nish.gfxPushInput(i32 20, i32 0, i32 0, i32 0, i32 0, i32 0, i32 %115)
  %117 = call i1 @nish.gfxTakeRedraw()
  %118 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %119 = call i1 @nish.UiApp.draw(%struct.UiApp* %118)
  %120 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %121 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %122 = getelementptr inbounds %struct.Tally, %struct.Tally* %121, i32 0, i32 2
  %123 = load double, double* %122, align 8, !tbaa !5
  %124 = fcmp oeq double %123, 0x3FF0000000000000
  %125 = call i1 @nish.Suite.ok(%struct.Suite* %120, i8* bitcast ({ i64, [58 x i8] }* @.str.19 to i8*), i1 %124)
  %126 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %127 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %128 = getelementptr inbounds %struct.Tally, %struct.Tally* %127, i32 0, i32 5
  %129 = load double, double* %128, align 8, !tbaa !8
  %130 = fcmp oeq double %129, 0x4038000000000000
  %131 = call i1 @nish.Suite.ok(%struct.Suite* %126, i8* bitcast ({ i64, [50 x i8] }* @.str.20 to i8*), i1 %130)
  %132 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %133 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %134 = call double @nish.UiNode.x(%struct.UiNode* %133)
  %135 = fcmp oeq double %134, 0x404E000000000000
  %136 = call i1 @nish.Suite.ok(%struct.Suite* %132, i8* bitcast ({ i64, [53 x i8] }* @.str.21 to i8*), i1 %135)
  %137 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %138 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %139 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %140 = call i1 @rings(%struct.UiApp* %138, %struct.UiNode* %139)
  %141 = call i1 @nish.Suite.ok(%struct.Suite* %137, i8* bitcast ({ i64, [42 x i8] }* @.str.22 to i8*), i1 %140)
  %142 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %143 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %144 = getelementptr inbounds %struct.Ui, %struct.Ui* %143, i32 0, i32 1
  %145 = load %struct.Dirty*, %struct.Dirty** %144, align 8, !tbaa !43
  %146 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %145, i32 0, i32 13
  %147 = load i1, i1* %146, align 1, !tbaa !60
  %148 = xor i1 %147, true
  br i1 %148, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %149 = call i1 @nish.gfxTakeRedraw()
  %150 = xor i1 %149, true
  br label %land.end.1

land.end.1:
  %151 = phi i1 [ false, %land.end ], [ %150, %land.rhs.1 ]
  %152 = call i1 @nish.Suite.ok(%struct.Suite* %142, i8* bitcast ({ i64, [36 x i8] }* @.str.23 to i8*), i1 %151)
  %153 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %154 = call %struct.GfxInput* @nish.gfxReadInput()
  %155 = getelementptr inbounds %struct.GfxInput, %struct.GfxInput* %154, i32 0, i32 0
  %156 = load %struct.StepInput*, %struct.StepInput** %155, align 8, !tbaa !57
  %157 = getelementptr inbounds %struct.StepInput, %struct.StepInput* %156, i32 0, i32 0
  %158 = load %struct.nish_array*, %struct.nish_array** %157, align 8, !tbaa !59
  %159 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %158, i64 0, i32 0
  %160 = load i64, i64* %159, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %161 = trunc i64 %160 to i32
  %162 = icmp eq i32 %161, 0
  %163 = call i1 @nish.Suite.ok(%struct.Suite* %153, i8* bitcast ({ i64, [24 x i8] }* @.str.24 to i8*), i1 %162)
  call void @key(i32 6)
  %164 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %165 = call i1 @nish.UiApp.draw(%struct.UiApp* %164)
  %166 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %167 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %168 = getelementptr inbounds %struct.Tally, %struct.Tally* %167, i32 0, i32 2
  %169 = load double, double* %168, align 8, !tbaa !5
  %170 = fcmp oeq double %169, 0x4000000000000000
  %171 = call i1 @nish.Suite.ok(%struct.Suite* %166, i8* bitcast ({ i64, [38 x i8] }* @.str.25 to i8*), i1 %170)
  %172 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %173 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %174 = getelementptr inbounds %struct.Tally, %struct.Tally* %173, i32 0, i32 6
  %175 = load double, double* %174, align 8, !tbaa !9
  %176 = fcmp oeq double %175, 0x3FF0000000000000
  %177 = call i1 @nish.Suite.ok(%struct.Suite* %172, i8* bitcast ({ i64, [19 x i8] }* @.str.26 to i8*), i1 %176)
  %178 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %179 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %178, i32 0, i32 6
  store i32 1, i32* %179, align 4, !tbaa !55
  call void @mouse(i32 1, i32 130, i32 10)
  call void @mouse(i32 3, i32 130, i32 10)
  %180 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %181 = call i1 @nish.UiApp.draw(%struct.UiApp* %180)
  %182 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %183 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %184 = getelementptr inbounds %struct.Tally, %struct.Tally* %183, i32 0, i32 2
  %185 = load double, double* %184, align 8, !tbaa !5
  %186 = fcmp oeq double %185, 0x4008000000000000
  %187 = call i1 @nish.Suite.ok(%struct.Suite* %182, i8* bitcast ({ i64, [43 x i8] }* @.str.27 to i8*), i1 %186)
  %188 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %189 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %190 = getelementptr inbounds %struct.Tally, %struct.Tally* %189, i32 0, i32 7
  %191 = load %struct.nish_array*, %struct.nish_array** %190, align 8, !tbaa !21
  %192 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %191, i64 0, i32 0
  %193 = load i64, i64* %192, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %194 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*) to i64*
  %195 = load i64, i64* %194, align 8
  %196 = sub i64 %193, 1
  %197 = mul i64 %195, %196
  %198 = icmp eq i64 %193, 0
  %199 = select i1 %198, i64 0, i64 %197
  store i64 %199, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %200 = load i64, i64* %join.at, align 8
  %201 = icmp ult i64 %200, %193
  br i1 %201, label %join.sum.body, label %join.copy

join.sum.body:
  %202 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %191, i64 0, i32 2
  %203 = load i8*, i8** %202, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %204 = bitcast i8* %203 to i8**
  %205 = getelementptr inbounds i8*, i8** %204, i64 %200
  %206 = load i8*, i8** %205, align 8, !alias.scope !14, !noalias !13, !tbaa !26
  %207 = load i64, i64* %join.total, align 8
  %208 = bitcast i8* %206 to i64*
  %209 = load i64, i64* %208, align 8
  %210 = add i64 %207, %209
  store i64 %210, i64* %join.total, align 8
  %211 = add i64 %200, 1
  store i64 %211, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %212 = load i64, i64* %join.total, align 8
  %213 = icmp ugt i64 %212, 2147483647
  %214 = add i64 %212, 9
  %215 = select i1 %213, i64 4611686018427387904, i64 %214
  %216 = call i8* @nish_alloc_struct(i64 %215)
  %217 = bitcast i8* %216 to i64*
  store i64 %212, i64* %217, align 8
  %218 = getelementptr inbounds i8, i8* %216, i64 8
  store i8* %218, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %219 = load i64, i64* %join.at, align 8
  %220 = icmp ult i64 %219, %193
  br i1 %220, label %join.part, label %join.end

join.part:
  %221 = load i8*, i8** %join.p, align 8
  %222 = icmp eq i64 %219, 0
  %223 = select i1 %222, i64 0, i64 %195
  %224 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %221, i8* %224, i64 %223, i1 false)
  %225 = getelementptr inbounds i8, i8* %221, i64 %223
  %226 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %191, i64 0, i32 2
  %227 = load i8*, i8** %226, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %228 = bitcast i8* %227 to i8**
  %229 = getelementptr inbounds i8*, i8** %228, i64 %219
  %230 = load i8*, i8** %229, align 8, !alias.scope !14, !noalias !13, !tbaa !26
  %231 = bitcast i8* %230 to i64*
  %232 = load i64, i64* %231, align 8
  %233 = getelementptr inbounds i8, i8* %230, i64 8
  %234 = icmp eq i64 %232, 1
  br i1 %234, label %join.byte, label %join.bulk

join.byte:
  %235 = load i8, i8* %233, align 1
  store i8 %235, i8* %225, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %225, i8* %233, i64 %232, i1 false)
  br label %join.next

join.next:
  %236 = getelementptr inbounds i8, i8* %225, i64 %232
  store i8* %236, i8** %join.p, align 8
  %237 = add i64 %219, 1
  store i64 %237, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %238 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %238, align 1
  %239 = call i1 @nish.Suite.eqStr(%struct.Suite* %188, i8* bitcast ({ i64, [43 x i8] }* @.str.28 to i8*), i8* %216, i8* bitcast ({ i64, [12 x i8] }* @.str.29 to i8*))
  call void @mouse(i32 1, i32 130, i32 10)
  %240 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %241 = call i1 @nish.UiApp.draw(%struct.UiApp* %240)
  %242 = call i1 @nish.gfxPushInput(i32 1, i32 6, i32 0, i32 0, i32 3, i32 0, i32 0)
  call void @mouse(i32 3, i32 130, i32 10)
  %243 = call i1 @nish.gfxPushInput(i32 4, i32 0, i32 0, i32 0, i32 0, i32 0, i32 0)
  %244 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %245 = call i1 @nish.UiApp.draw(%struct.UiApp* %244)
  %246 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %247 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %248 = getelementptr inbounds %struct.Tally, %struct.Tally* %247, i32 0, i32 2
  %249 = load double, double* %248, align 8, !tbaa !5
  %250 = fcmp oeq double %249, 0x4008000000000000
  %251 = call i1 @nish.Suite.ok(%struct.Suite* %246, i8* bitcast ({ i64, [64 x i8] }* @.str.30 to i8*), i1 %250)
  %252 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %253 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %254 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %253)
  %255 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %254, i32 0, i32 1
  %256 = load %struct.Signal$bool*, %struct.Signal$bool** %255, align 8, !tbaa !62
  %257 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %256)
  %258 = xor i1 %257, true
  br i1 %258, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %259 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %260 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %259)
  %261 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %260, i32 0, i32 0
  %262 = load %struct.Signal$bool*, %struct.Signal$bool** %261, align 8, !tbaa !63
  %263 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %262)
  %264 = xor i1 %263, true
  br label %land.end.2

land.end.2:
  %265 = phi i1 [ false, %join.end ], [ %264, %land.rhs.2 ]
  %266 = call i1 @nish.Suite.ok(%struct.Suite* %252, i8* bitcast ({ i64, [18 x i8] }* @.str.31 to i8*), i1 %265)
  %267 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %268 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %269 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %270 = call %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* %268, %struct.Tally* %269, i32 2)
  %271 = call %struct.UiNode* @nish.UiNode.onPointerUp(%struct.UiNode* %267, %struct.Handler* %270)
  %272 = call i1 @nish.gfxPushInput(i32 2, i32 3, i32 0, i32 0, i32 1, i32 130, i32 10)
  %273 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %274 = call i1 @nish.UiApp.draw(%struct.UiApp* %273)
  %275 = call i1 @nish.gfxPushInput(i32 2, i32 3, i32 0, i32 0, i32 3, i32 130, i32 10)
  %276 = call i1 @nish.gfxPushInput(i32 4, i32 0, i32 0, i32 0, i32 0, i32 0, i32 0)
  %277 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %278 = call i1 @nish.UiApp.draw(%struct.UiApp* %277)
  %279 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %280 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %281 = getelementptr inbounds %struct.Tally, %struct.Tally* %280, i32 0, i32 3
  %282 = load double, double* %281, align 8, !tbaa !6
  %283 = fcmp oeq double %282, 0x0000000000000000
  %284 = call i1 @nish.Suite.ok(%struct.Suite* %279, i8* bitcast ({ i64, [32 x i8] }* @.str.32 to i8*), i1 %283)
  call void @mouse(i32 1, i32 130, i32 10)
  call void @mouse(i32 3, i32 130, i32 10)
  %285 = call i1 @nish.gfxPushInput(i32 4, i32 1, i32 0, i32 0, i32 0, i32 0, i32 0)
  %286 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %287 = call i1 @nish.UiApp.draw(%struct.UiApp* %286)
  %288 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %289 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %290 = getelementptr inbounds %struct.Tally, %struct.Tally* %289, i32 0, i32 2
  %291 = load double, double* %290, align 8, !tbaa !5
  %292 = fcmp oeq double %291, 0x4010000000000000
  br i1 %292, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %293 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %294 = getelementptr inbounds %struct.Tally, %struct.Tally* %293, i32 0, i32 3
  %295 = load double, double* %294, align 8, !tbaa !6
  %296 = fcmp oeq double %295, 0x3FF0000000000000
  br label %land.end.3

land.end.3:
  %297 = phi i1 [ false, %land.end.2 ], [ %296, %land.rhs.3 ]
  %298 = call i1 @nish.Suite.ok(%struct.Suite* %288, i8* bitcast ({ i64, [38 x i8] }* @.str.33 to i8*), i1 %297)
  call void @mouse(i32 1, i32 130, i32 10)
  call void @mouse(i32 3, i32 130, i32 10)
  call void @key(i32 10)
  %299 = call i1 @nish.gfxPushInput(i32 4, i32 0, i32 0, i32 0, i32 0, i32 0, i32 0)
  %300 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %301 = call i1 @nish.UiApp.draw(%struct.UiApp* %300)
  %302 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %303 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %304 = getelementptr inbounds %struct.Tally, %struct.Tally* %303, i32 0, i32 2
  %305 = load double, double* %304, align 8, !tbaa !5
  %306 = fcmp oeq double %305, 0x4014000000000000
  %307 = call i1 @nish.Suite.ok(%struct.Suite* %302, i8* bitcast ({ i64, [47 x i8] }* @.str.34 to i8*), i1 %306)
  call void @mouse(i32 1, i32 130, i32 10)
  %308 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %309 = call i1 @nish.UiApp.draw(%struct.UiApp* %308)
  %310 = call i1 @nish.gfxPushInput(i32 5, i32 0, i32 0, i32 0, i32 0, i32 400, i32 400)
  %311 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %312 = call i1 @nish.UiApp.draw(%struct.UiApp* %311)
  call void @mouse(i32 3, i32 130, i32 10)
  %313 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %314 = call i1 @nish.UiApp.draw(%struct.UiApp* %313)
  %315 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %316 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %317 = getelementptr inbounds %struct.Tally, %struct.Tally* %316, i32 0, i32 2
  %318 = load double, double* %317, align 8, !tbaa !5
  %319 = fcmp oeq double %318, 0x4018000000000000
  %320 = call i1 @nish.Suite.ok(%struct.Suite* %315, i8* bitcast ({ i64, [47 x i8] }* @.str.35 to i8*), i1 %319)
  %321 = mul nsw i32 48, 256
  %322 = call i1 @nish.gfxPushInput(i32 20, i32 0, i32 0, i32 0, i32 0, i32 %321, i32 0)
  %323 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %324 = call i1 @nish.UiApp.draw(%struct.UiApp* %323)
  %325 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %326 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %327 = getelementptr inbounds %struct.Tally, %struct.Tally* %326, i32 0, i32 6
  %328 = load double, double* %327, align 8, !tbaa !9
  %329 = fcmp oeq double %328, 0x4000000000000000
  br i1 %329, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %330 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %331 = getelementptr inbounds %struct.Tally, %struct.Tally* %330, i32 0, i32 4
  %332 = load double, double* %331, align 8, !tbaa !7
  %333 = fcmp oeq double %332, 0x4038000000000000
  br label %land.end.4

land.end.4:
  %334 = phi i1 [ false, %land.end.3 ], [ %333, %land.rhs.4 ]
  %335 = call i1 @nish.Suite.ok(%struct.Suite* %325, i8* bitcast ({ i64, [44 x i8] }* @.str.36 to i8*), i1 %334)
  %336 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %337 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %338 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %339 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  call void @followed(%struct.Suite* %336, %struct.UiApp* %337, %struct.Tally* %338, %struct.UiNode* %339)
  %340 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %341 = call i1 @reads(i1 true)
  %342 = call i1 @nish.Suite.ok(%struct.Suite* %340, i8* bitcast ({ i64, [50 x i8] }* @.str.37 to i8*), i1 %341)
  %343 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %344 = call i1 @reads(i1 false)
  %345 = call i1 @nish.Suite.ok(%struct.Suite* %343, i8* bitcast ({ i64, [30 x i8] }* @.str.38 to i8*), i1 %344)
  %346 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @stretched(%struct.Suite* %346)
  %347 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %348 = call i32 @nish.Suite.done(%struct.Suite* %347)
  ret i32 %348
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!64, !65, !66, !67, !68}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"double", !1, i64 0}
!4 = !{!"Tally", !2, i64 0, !2, i64 8, !3, i64 16, !3, i64 24, !3, i64 32, !3, i64 40, !3, i64 48, !2, i64 56, !2, i64 64}
!5 = !{!4, !3, i64 16}
!6 = !{!4, !3, i64 24}
!7 = !{!4, !3, i64 32}
!8 = !{!4, !3, i64 40}
!9 = !{!4, !3, i64 48}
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
!21 = !{!4, !2, i64 56}
!22 = !{!4, !2, i64 64}
!23 = !{!4, !2, i64 0}
!24 = !{!4, !2, i64 8}
!25 = !{!"element ptr", !1, i64 0}
!26 = !{!25, !25, i64 0}
!27 = !{!"i32", !1, i64 0}
!28 = !{!"i1", !1, i64 0}
!29 = !{!"Ui", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !2, i64 48, !2, i64 56, !27, i64 64, !27, i64 68, !3, i64 72, !28, i64 80, !2, i64 88, !2, i64 96, !2, i64 104, !2, i64 112, !2, i64 120, !2, i64 128, !2, i64 136, !2, i64 144, !2, i64 152}
!30 = !{!29, !2, i64 88}
!31 = !{!"UiEvent", !3, i64 0, !3, i64 8, !3, i64 16, !3, i64 24, !3, i64 32, !3, i64 40, !27, i64 48, !27, i64 52, !27, i64 56, !27, i64 60, !27, i64 64, !28, i64 68}
!32 = !{!31, !3, i64 16}
!33 = !{!31, !3, i64 24}
!34 = !{!"TermEvent", !27, i64 0, !27, i64 4, !27, i64 8, !27, i64 12, !27, i64 16, !27, i64 20, !27, i64 24, !27, i64 28, !27, i64 32, !27, i64 36, !2, i64 40, !27, i64 48, !27, i64 52, !27, i64 56, !27, i64 60, !2, i64 64, !28, i64 72}
!35 = !{!34, !27, i64 0}
!36 = !{!34, !27, i64 16}
!37 = !{!"UiApp", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !27, i64 40, !27, i64 44, !27, i64 48, !27, i64 52, !27, i64 56, !28, i64 60, !28, i64 61, !28, i64 62, !2, i64 64, !2, i64 72}
!38 = !{!37, !2, i64 32}
!39 = !{!"Input", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !3, i64 40, !3, i64 48, !2, i64 56, !3, i64 64, !3, i64 72, !2, i64 80, !27, i64 88, !28, i64 92, !2, i64 96}
!40 = !{!39, !2, i64 16}
!41 = !{!"Focus", !2, i64 0, !2, i64 8, !2, i64 16, !27, i64 24, !27, i64 28, !27, i64 32, !27, i64 36, !27, i64 40, !2, i64 48, !2, i64 56, !2, i64 64}
!42 = !{!41, !2, i64 16}
!43 = !{!29, !2, i64 8}
!44 = !{!"Dirty", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !2, i64 48, !2, i64 56, !2, i64 64, !2, i64 72, !3, i64 80, !3, i64 88, !27, i64 96, !28, i64 100, !28, i64 101, !28, i64 102, !28, i64 103}
!45 = !{!44, !2, i64 16}
!46 = !{!44, !2, i64 24}
!47 = !{!37, !2, i64 8}
!48 = !{!"Paint", !2, i64 0, !2, i64 8, !27, i64 16, !27, i64 20, !27, i64 24, !27, i64 28, !2, i64 32, !2, i64 40, !2, i64 48, !2, i64 56, !2, i64 64, !2, i64 72, !2, i64 80, !2, i64 88, !2, i64 96, !3, i64 104, !3, i64 112, !3, i64 120, !3, i64 128, !3, i64 136, !3, i64 144, !27, i64 152, !27, i64 156, !27, i64 160, !27, i64 164}
!49 = !{!48, !27, i64 20}
!50 = !{!37, !27, i64 40}
!51 = !{!31, !3, i64 0}
!52 = !{!31, !3, i64 8}
!53 = !{!"Signal$i32", !2, i64 0}
!54 = !{!53, !2, i64 0}
!55 = !{!37, !27, i64 44}
!56 = !{!"GfxInput", !2, i64 0, !3, i64 8, !2, i64 16, !2, i64 24, !3, i64 32, !3, i64 40, !3, i64 48, !3, i64 56, !2, i64 64, !2, i64 72, !2, i64 80, !27, i64 88, !27, i64 92, !27, i64 96, !27, i64 100, !27, i64 104, !27, i64 108, !27, i64 112, !27, i64 116, !28, i64 120, !28, i64 121, !28, i64 122}
!57 = !{!56, !2, i64 0}
!58 = !{!"StepInput", !2, i64 0, !2, i64 8}
!59 = !{!58, !2, i64 0}
!60 = !{!44, !28, i64 100}
!61 = !{!"NodeStates", !2, i64 0, !2, i64 8, !2, i64 16}
!62 = !{!61, !2, i64 8}
!63 = !{!61, !2, i64 0}
!64 = !{i32 8, !"cf-protection-branch", i32 1}
!65 = !{i32 8, !"cf-protection-return", i32 1}
!66 = !{i32 8, !"branch-target-enforcement", i32 1}
!67 = !{i32 8, !"sign-return-address", i32 1}
!68 = !{i32 4, !"probe-stack", !"inline-asm"}
