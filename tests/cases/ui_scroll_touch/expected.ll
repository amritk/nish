%struct.Tally = type { double, double }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.UiApp = type { %struct.Ui*, %struct.Paint*, %struct.CpuPainter*, %struct.Input*, i32, i32, i32, i32, i1, %struct.nish_array*, %struct.nish_array* }
%struct.Input = type { %struct.Ui*, %struct.UiEvent*, %struct.Focus*, %struct.nish_array*, %struct.nish_array*, double, double, %struct.Sides*, double, double, %struct.UiNode*, i32, i1, i1 }
%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Layout*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.nish_array*, i32, i32, double, i1, %struct.UiEvent*, %struct.Routing*, %struct.Face*, %struct.TextLines*, %struct.nish_array*, %struct.Scope*, %struct.Signal$i32*, %struct.Signal$$Theme*, %struct.Ui* }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, %struct.NodeInput*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, %struct.Face*, %struct.Picture*, i32, i32, i32, i32, i32, i32, i32, i32, i32, double, double, i32, i32, i32, i32, i1, i1, i1, i1, i1, i1 }
%struct.Scroll = type { %struct.UiNode*, %struct.Signal$f64*, %struct.Signal$f64*, %struct.UiNode*, %struct.Axis*, %struct.Axis*, %struct.Handler*, double }
%struct.Store$$Tally = type { %struct.Rt*, i32, %struct.Cells$$Tally$i32*, %struct.Cells$$Tally$f64*, %struct.Cells$$Tally$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Tally$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Tally$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Tally$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.Signal$f64 = type { %struct.Ref$f64* }
%struct.Axis = type { %struct.Signal$f64*, %struct.UiNode*, double, double, double, double, double, double, double, double, double, i1, i1 }
%struct.NodeInput = type { %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.NodeStates*, i1, i1, i32 }
%struct.Bound = type { i32, %struct.Effect* }
%struct.Face = type { %struct.Font*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.Picture = type { %struct.nish_array*, i32, i32 }
%struct.Shape = type { double, double, double, double, double, double, double, double }
%struct.NodeStates = type { %struct.Signal$bool*, %struct.Signal$bool*, %struct.Signal$bool* }
%struct.TextLines = type { double, double, double, double, double, %struct.Face*, i1, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, i32, i32, i32, i32, i32, i32 }
%struct.Font = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
%struct.Outline = type { i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.Table = type { i32, i32 }
%struct.Signal$bool = type { %struct.Ref$bool* }
%struct.GlyphAtlas = type { %struct.Font*, %struct.nish_array*, %struct.Coverage*, %struct.Outline*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, i32, i32, i32, i32, i32, i32, i32 }
%struct.Coverage = type { %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, double }
%struct.Dirty = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Layout*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, double, i32, i1, i1, i1 }
%struct.Layout = type { i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Measured*, %struct.Frame*, double, double, double, double, double, double, double, double, %struct.nish_array*, i32, i32, i32, i1, i1 }
%struct.Store$$Binding$i32 = type { %struct.Rt*, i32, %struct.Cells$$Binding$i32$i32*, %struct.Cells$$Binding$i32$f64*, %struct.Cells$$Binding$i32$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$f64 = type { %struct.Rt*, i32, %struct.Cells$$Binding$f64$i32*, %struct.Cells$$Binding$f64$f64*, %struct.Cells$$Binding$f64$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$bool = type { %struct.Rt*, i32, %struct.Cells$$Binding$bool$i32*, %struct.Cells$$Binding$bool$f64*, %struct.Cells$$Binding$bool$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$$TextBuf = type { %struct.Rt*, i32, %struct.Cells$$Binding$$TextBuf$i32*, %struct.Cells$$Binding$$TextBuf$f64*, %struct.Cells$$Binding$$TextBuf$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.UiEvent = type { double, double, double, double, double, double, i32, i32, i32, i32, i32, i1 }
%struct.Routing = type { i1, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.Handler*, double, %struct.Sides*, %struct.Input* }
%struct.Scope = type { %struct.Rt*, i32, i32 }
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.Signal$$Theme = type { %struct.Ref$$Theme* }
%struct.Ref$$Theme = type { %struct.Rt*, i32, i32, %struct.Theme* }
%struct.Theme = type { i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, double, double, double, double, double, %struct.nish_array* }
%struct.Shadow = type { double, double, double, double, double, i32, i1 }
%struct.ThemeToken = type { i8*, i32, i32, double, double, %struct.nish_array*, %struct.nish_array*, %struct.Typography*, i1, i8* }
%struct.Typography = type { %struct.nish_array*, double, double, double, double }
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
%struct.Paint = type { %struct.Ui*, %struct.DisplayList*, i32, i32, i32, i32, %struct.DisplayList*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Shape*, %struct.Shape*, double, double, double, double, double, double, i32, i32, i32, i32 }
%struct.CpuPainter = type { %struct.Framebuffer*, i32, i32, %struct.nish_array*, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, i32, i32, %struct.nish_array*, i32, i32, double, i32, i32, i32, i32, double, double, double, double, %struct.Outline*, %struct.Coverage*, %struct.Round*, %struct.Round* }
%struct.GfxInput = type { %struct.StepInput*, double, %struct.nish_array*, %struct.nish_array*, double, double, double, double, %struct.GfxOrientation*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
%struct.StepInput = type { %struct.nish_array*, %struct.KeyState* }
%struct.GfxTouch = type { i32, i1, i1, i1, i32, i32, double, double }
%struct.GfxPad = type { i1, i32, %struct.nish_array* }
%struct.GfxOrientation = type { double, double, double, i32, i1 }
%struct.KeyState = type { double, double, double, %struct.nish_array*, %struct.nish_array*, i1, i1, i1 }
%struct.TermHeldKey = type { double, i32, i32, i32, i1 }
%struct.Framebuffer = type { i32, i32, %struct.nish_array*, i32 }
%struct.Round = type { double, double, double, double, double, double, double, double, i32, i32 }
%struct.DisplayList = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_result.bool.str = type { i1, i1, i8* }
%struct.nish_result.$Theme.en$Stale = type { i1, %struct.Theme*, i32 }
%struct.nish_result.void.str = type { i1, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_storage_0_STORE.data = global [1 x %struct.Store$$Tally*] zeroinitializer, align 16
@nish_storage_0_STORE = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Store$$Tally*]* @nish_storage_0_STORE.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"a finger that hardly moves does not scroll\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [53 x i8] } { i64 52, [53 x i8] c"the child follows the finger from where it went down\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"both ways\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"one that waits before it lets go leaves no glide\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"one that is nowhere leaves the view in range\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"the finger scrolled as far as it went\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"it glides on and comes to rest\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"and stays there\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"however many frames it takes\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"a view glides\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"until a finger goes down, and stays there\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"a glide that comes to the end stops there\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"a swipe at the end neither glides nor asks for a frame\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"moves with no time between them have no speed\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"a finger that comes up where it went down clicks\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a button under a finger is pressed\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"until the finger scrolls\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"and then it does not click\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"the view under the finger takes all of a drag it began\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"50 0\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"and one at its end leaves it to the one around it\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"50 70\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a view glides over a button\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"a finger that stops it does not press the button\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"or click it\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a second finger does not scroll\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"and the first one still does\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"a node that takes the moves keeps the finger\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"the wheel scrolls in the frame that reads it\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"and that frame is the last\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"so does a key\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"a wheel at the end asks for nothing\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"a finger scrolls in the frame that reads it\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"and leaves nothing to draw when it waited\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a glide asks for the next frame\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"and stops asking once it is at rest\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"ui_scroll_touch\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noundef zeroext i1 @nish.gfxTakeRedraw() #1
declare noundef zeroext i1 @nish.gfxPushInput(i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #1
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
declare void @nish.UiApp.constructor(%struct.UiApp* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef zeroext i1 @nish.UiApp.draw(%struct.UiApp* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare void @nish.UiApp.again(%struct.UiApp* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #0
declare void @nish.UiApp.route(%struct.UiApp* noundef nonnull readonly align 8 dereferenceable(72) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #0
declare void @nish.UiApp.touches(%struct.UiApp* noundef nonnull readonly align 8 dereferenceable(72) nocapture, %struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #0
declare noundef double @nish.UiApp.stretchX(%struct.UiApp* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare noundef double @nish.UiApp.stretchY(%struct.UiApp* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare void @nish.UiApp.present(%struct.UiApp* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #0
declare void @nish.Input.constructor(%struct.Input* noundef nonnull noalias align 8 dereferenceable(96), %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef align 8 %struct.UiNode* @nish.Input.hit(%struct.Input* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef, double noundef) #0
declare void @nish.Input.take(%struct.Input* noundef nonnull align 8 dereferenceable(96) nocapture, %struct.TermEvent* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #0
declare void @nish.Input.move(%struct.Input* noundef nonnull align 8 dereferenceable(96) nocapture, double noundef, double noundef) #0
declare void @nish.Input.press(%struct.Input* noundef nonnull align 8 dereferenceable(96) nocapture, double noundef, double noundef) #0
declare void @nish.Input.release(%struct.Input* noundef nonnull align 8 dereferenceable(96) nocapture, double noundef, double noundef) #0
declare void @nish.Input.pointer(%struct.Input* noundef nonnull align 8 dereferenceable(96) nocapture, double noundef, double noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.Input.touch(%struct.Input* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, double noundef, double noundef, i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Input.tick(%struct.Input* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #0
declare void @nish.Input.wheel(%struct.Input* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef, double noundef) #0
declare void @nish.Input.key(%struct.Input* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.Input.leave(%struct.Input* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.Input.drop(%struct.Input* noundef nonnull align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Input.rest(%struct.Input* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #1
declare void @nish.Input.pull(%struct.Input* noundef nonnull align 8 dereferenceable(96) nocapture, double noundef, double noundef) #0
declare void @nish.Input.drag(%struct.Input* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef, double noundef, i32 noundef) #1
declare void @nish.Input.dragTo(%struct.Input* noundef nonnull align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef, double noundef, i32 noundef) #0
declare void @nish.Input.capture(%struct.Input* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.hover(%struct.Input* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.hold(%struct.Input* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.mark(%struct.Input* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef align 8, %struct.UiNode* noundef align 8, i1 noundef zeroext) #0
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
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.pointerEvents(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(72) %struct.NodeInput* @nish.UiNode.inputs(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) nocapture) #1
declare noundef nonnull align 8 dereferenceable(72) %struct.NodeInput* @nish.UiNode.slots(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) nocapture) #1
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
declare void @nish.Scroll.constructor(%struct.Scroll* noundef nonnull noalias align 8 dereferenceable(64) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef double @nish.Scroll.endX(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #2
declare noundef double @nish.Scroll.endY(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #2
declare noundef zeroext i1 @nish.Scroll.by(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #0
declare void @nish.Scroll.show(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.Scroll.tall(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef) #0
declare void @nish.Scroll.fit(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #0
declare void @nish.Scroll.place(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #0
declare noundef nonnull align 8 dereferenceable(64) %struct.Scroll* @nish.scrollView(%struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Store$$Tally.constructor(%struct.Store$$Tally* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Tally.node(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Tally.computedI32(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(16), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Tally.computedF64(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(16), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Tally.computedBool(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(16), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Tally.computedStr(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(16), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Tally.spareText(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Tally.act(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(16), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Tally.effect(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(16), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(16), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Tally.mine(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Tally.repoint(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef zeroext i1 @nish.Store$$Tally.setCtxI32(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef zeroext i1 @nish.Store$$Tally.setCtxF64(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef zeroext i1 @nish.Store$$Tally.setCtxBool(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef zeroext i1 @nish.Store$$Tally.setCtxStr(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef zeroext i1 @nish.Store$$Tally.updateText(%struct.Store$$Tally* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Tally.update(%struct.Store$$Tally* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Tally$i32.make(%struct.Cells$$Tally$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(16), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Tally$i32.update(%struct.Cells$$Tally$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Tally$f64.make(%struct.Cells$$Tally$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(16), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Tally$f64.update(%struct.Cells$$Tally$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Tally$bool.make(%struct.Cells$$Tally$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(16), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Tally$bool.update(%struct.Cells$$Tally$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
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
declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Signal$f64.constructor(%struct.Signal$f64* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef double @nish.Signal$f64.get(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef double @nish.Signal$f64.peek(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef zeroext i1 @nish.Signal$f64.set(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture, double noundef) #0
declare noundef zeroext i1 @nish.Signal$f64.dispose(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Axis.constructor(%struct.Axis* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #0
declare noundef double @nish.Axis.near(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #2
declare noundef double @nish.Axis.now(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #2
declare noundef zeroext i1 @nish.Axis.canGo(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #2
declare noundef zeroext i1 @nish.Axis.go(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #0
declare void @nish.Axis.mark(%struct.Axis* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.Axis.grab(%struct.Axis* noundef nonnull align 8 dereferenceable(96) nocapture, double noundef) #1
declare void @nish.Axis.follow(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #0
declare void @nish.Axis.still(%struct.Axis* noundef nonnull align 8 dereferenceable(96) nocapture) #1
declare void @nish.Axis.sample(%struct.Axis* noundef nonnull align 8 dereferenceable(96) nocapture, double noundef, double noundef) #1
declare noundef zeroext i1 @nish.Axis.fling(%struct.Axis* noundef nonnull align 8 dereferenceable(96) nocapture) #1
declare noundef zeroext i1 @nish.Axis.glide(%struct.Axis* noundef nonnull align 8 dereferenceable(96) nocapture, double noundef) #0
declare void @nish.Bound.constructor(%struct.Bound* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16)) #1
declare void @nish.Face.constructor(%struct.Face* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72)) #1
declare noundef align 8 %struct.GlyphAtlas* @nish.Face.atlas(%struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture, double noundef, i32 noundef) #0
declare void @nish.Picture.constructor(%struct.Picture* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.place(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.round(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.corners(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.NodeStates.constructor(%struct.NodeStates* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext) #1
declare void @nish.TextLines.read(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32), i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.TextLines.open(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32)) #0
declare void @nish.TextLines.byte(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TextLines.isFor(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, %struct.Face* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #2
declare noundef i8 @nish.TextLines.held(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #2
declare noundef double @nish.TextLines.overhang(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture) #2
declare void @nish.TextLines.close(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture) #0
declare void @nish.TextLines.fit(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture, double noundef, double noundef, i32 noundef) #0
declare noundef i32 @nish.TextLines.count(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture) #2
declare noundef i32 @nish.TextLines.start(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextLines.glyph(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #2
declare noundef double @nish.TextLines.x(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #2
declare void @nish.TextLines.expect(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.TextLines.add(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #0
declare void @nish.TextLines.drop(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture) #0
declare noundef zeroext i1 @nish.TextLines.breaks(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextLines.after(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #2
declare noundef i32 @nish.TextLines.line(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef, double noundef) #1
declare noundef i32 @nish.TextLines.narrowest(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextLines.tail(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #3
declare void @nish.TextLines.show(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef) #0
declare void @nish.TextLines.cut(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, double noundef) #0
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
declare void @nish.Dirty.settle(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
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
declare void @nish.Paint.constructor(%struct.Paint* noundef nonnull noalias align 8 dereferenceable(168) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #1
declare void @nish.Paint.update(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare noundef i32 @nish.Paint.damageLeft(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef i32 @nish.Paint.damageTop(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef i32 @nish.Paint.damageRight(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef i32 @nish.Paint.damageBottom(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare void @nish.Paint.walk(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare noundef i32 @nish.Paint.spanStart(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef i32 @nish.Paint.spanLength(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef i32 @nish.Paint.side(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Paint.word(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Paint.setWord(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef align 8 %struct.UiNode* @nish.Paint.unstack(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture) #1
declare void @nish.Paint.span(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Paint.whole(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.Paint.hurt(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.Paint.hurtNode(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Paint.isHurt(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, double noundef, double noundef, double noundef, double noundef) #3
declare noundef zeroext i1 @nish.Paint.isAtHome(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #3
declare void @nish.Paint.hurtTree(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Paint.begin(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture) #1
declare void @nish.Paint.restart(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.Paint.reserve(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare void @nish.Paint.keep(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Paint.look(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare void @nish.Paint.renew(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Paint.pack(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.Paint.build(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare void @nish.Paint.draw(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare void @nish.Paint.reach(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.CpuPainter.constructor(%struct.CpuPainter* noundef nonnull noalias align 8 dereferenceable(168) nocapture) #0
declare noundef zeroext i1 @nish.CpuPainter.resize(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.CpuPainter.pixel(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.CpuPainter.limit(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.CpuPainter.clear(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.draw(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture) #0
declare void @nish.CpuPainter.repaint(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.CpuPainter.unwind(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare void @nish.CpuPainter.run(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.CpuPainter.op(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.pushClip(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare void @nish.CpuPainter.popClip(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare void @nish.CpuPainter.pushOpacity(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, double noundef) #1
declare void @nish.CpuPainter.popOpacity(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare void @nish.CpuPainter.dye(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.CpuPainter.bounds(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.CpuPainter.box(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef) #1
declare noundef double @nish.CpuPainter.through(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, double noundef, double noundef) #3
declare void @nish.CpuPainter.blend(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef i32 @nish.CpuPainter.place(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.CpuPainter.solid(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.CpuPainter.drawFill(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.fillOuter(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture) #0
declare void @nish.CpuPainter.edge(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.CpuPainter.drawBorder(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.side(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.CpuPainter.drawGradient(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.between(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare void @nish.CpuPainter.drawShadow(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.drawArc(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.begin(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare void @nish.CpuPainter.drawRun(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, %struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare void @nish.CpuPainter.stamp(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.CpuPainter.cover(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.CpuPainter.ink(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.CpuPainter.drawGlyphs(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare noundef double @nish.CpuPainter.inkIn(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, double noundef, double noundef) #2
declare void @nish.CpuPainter.drawImage(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.sample(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, double noundef, double noundef) #1
declare void @nish.CpuPainter.take(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, double noundef, double noundef, double noundef) #1
declare void @nish.GfxInput.constructor(%struct.GfxInput* noundef nonnull noalias align 8 dereferenceable(128) nocapture) #1
declare noundef zeroext i1 @nish.GfxInput.isDown(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.GfxInput.isKeyDown(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.GfxInput.wasKeyPressed(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef) #2
declare noundef align 8 %struct.GfxPad* @nish.GfxInput.pad(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef) #2
declare noundef align 8 %struct.GfxTouch* @nish.GfxInput.touch(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef) #2
declare noundef i32 @nish.GfxInput.touchCount(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #3
declare void @nish.StepInput.constructor(%struct.StepInput* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.KeyState* noundef nonnull align 8 dereferenceable(48)) #1
declare noundef zeroext i1 @nish.StepInput.isDown(%struct.StepInput* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.GfxTouch.constructor(%struct.GfxTouch* noundef nonnull noalias align 8 dereferenceable(32) nocapture) #1
declare void @nish.GfxPad.constructor(%struct.GfxPad* noundef nonnull noalias align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.GfxPad.isDown(%struct.GfxPad* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #2
declare noundef double @nish.GfxPad.axis(%struct.GfxPad* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #2
declare void @nish.GfxOrientation.constructor(%struct.GfxOrientation* noundef nonnull noalias align 8 dereferenceable(32) nocapture) #1
declare void @nish.KeyState.constructor(%struct.KeyState* noundef nonnull noalias align 8 dereferenceable(48) nocapture) #1
declare noundef zeroext i1 @nish.KeyState.isDown(%struct.KeyState* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.KeyState.apply(%struct.KeyState* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, double noundef) #0
declare void @nish.KeyState.delivered(%struct.KeyState* noundef nonnull align 8 dereferenceable(48) nocapture, double noundef) #1
declare noundef double @nish.KeyState.deliveredAgoMs(%struct.KeyState* noundef nonnull readonly align 8 dereferenceable(48) nocapture, double noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.KeyState.tick(%struct.KeyState* noundef nonnull align 8 dereferenceable(48) nocapture, double noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.KeyState.releaseDue(%struct.KeyState* noundef nonnull align 8 dereferenceable(48) nocapture, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #0
declare noundef zeroext i1 @nish.KeyState.press(%struct.KeyState* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.TermEvent* noundef nonnull align 8 dereferenceable(80) nocapture, double noundef) #0
declare void @nish.KeyState.release(%struct.KeyState* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.TermHeldKey* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef align 8 %struct.TermHeldKey* @nish.KeyState.find(%struct.KeyState* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare void @nish.KeyState.remove(%struct.KeyState* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.TermHeldKey* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.TermHeldKey.constructor(%struct.TermHeldKey* noundef nonnull noalias align 8 dereferenceable(24) nocapture, i32 noundef, double noundef, i32 noundef, i32 noundef) #1
declare void @nish.Framebuffer.constructor(%struct.Framebuffer* noundef nonnull noalias align 8 dereferenceable(24) nocapture) #1
declare noundef i32 @nish.Framebuffer.pixelWidth(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef i32 @nish.Framebuffer.pixelHeight(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.Framebuffer.pixelData(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.nish_result.void.str* @nish.Framebuffer.tryResize(%struct.Framebuffer* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Framebuffer.hold(%struct.Framebuffer* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef) #0
declare void @nish.Framebuffer.set(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Framebuffer.get(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Framebuffer.fill(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef) #1
declare void @nish.Framebuffer.clear(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare void @nish.Round.load(%struct.Round* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare void @nish.Round.inside(%struct.Round* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare noundef zeroext i1 @nish.Round.isEmpty(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare noundef zeroext i1 @nish.Round.isSharp(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare noundef double @nish.Round.coverage(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef, double noundef) #2
declare void @nish.Round.span(%struct.Round* noundef nonnull align 8 dereferenceable(72) nocapture, double noundef, i32 noundef, i32 noundef) #1
declare noundef double @nish.Round.leftAt(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef) #2
declare noundef double @nish.Round.rightAt(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef) #2
declare void @nish.DisplayList.clear(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture) #1
declare noundef double @nish.DisplayList.num(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.DisplayList.colour(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.DisplayList.kind(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #2
declare noundef align 8 %struct.Picture* @nish.DisplayList.picture(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #2
declare noundef align 8 %struct.Face* @nish.DisplayList.face(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #2
declare noundef i8 @nish.DisplayList.byte(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #2
declare void @nish.DisplayList.fill(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, i32 noundef) #1
declare void @nish.DisplayList.border(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef, i32 noundef) #1
declare void @nish.DisplayList.gradient(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef) #1
declare noundef zeroext i1 @nish.DisplayList.stop(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, double noundef, i32 noundef) #1
declare void @nish.DisplayList.shadow(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, i32 noundef) #1
declare void @nish.DisplayList.arc(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, double noundef, double noundef, double noundef, double noundef, double noundef, double noundef, i32 noundef) #1
declare void @nish.DisplayList.glyphs(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, double noundef, double noundef, double noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.DisplayList.typeset(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, double noundef, double noundef, double noundef, i32 noundef, %struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture) #0
declare void @nish.DisplayList.run(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, double noundef, double noundef, double noundef, i32 noundef) #1
declare void @nish.DisplayList.glyph(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, i8 noundef) #1
declare void @nish.DisplayList.image(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.Picture* noundef nonnull align 8 dereferenceable(16)) #1
declare void @nish.DisplayList.pushClip(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #1
declare void @nish.DisplayList.popClip(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture) #1
declare void @nish.DisplayList.pushOpacity(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, double noundef) #1
declare void @nish.DisplayList.popOpacity(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture) #1
declare void @nish.DisplayList.move(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.DisplayList.append(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.DisplayList.same(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare void @nish.DisplayList.cut(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.DisplayList.retype(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.DisplayList.put(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare void @nish.DisplayList.dye(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.DisplayList.add(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare noundef i32 @nish.DisplayList.shape(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, i32 noundef, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #1
declare i64 @nish_monotonic_nanos() #1
declare double @llvm.fabs.f64(double) #4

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

define hidden noundef zeroext i1 @update(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORE, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Store$$Tally**
  %3 = getelementptr inbounds %struct.Store$$Tally*, %struct.Store$$Tally** %2, i64 0
  %4 = load %struct.Store$$Tally*, %struct.Store$$Tally** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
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

define hidden void @click(%struct.Tally* noundef nonnull align 8 dereferenceable(16) nocapture %t) #1 {
entry:
  %0 = getelementptr inbounds %struct.Tally, %struct.Tally* %t, i32 0, i32 0
  %1 = load double, double* %0, align 8, !tbaa !15
  %2 = fadd double %1, 0x3FF0000000000000
  store double %2, double* %0, align 8, !tbaa !15
  ret void
}

define hidden void @move(%struct.Tally* noundef nonnull align 8 dereferenceable(16) nocapture %t) #1 {
entry:
  %0 = getelementptr inbounds %struct.Tally, %struct.Tally* %t, i32 0, i32 1
  %1 = load double, double* %0, align 8, !tbaa !16
  %2 = fadd double %1, 0x3FF0000000000000
  store double %2, double* %0, align 8, !tbaa !16
  ret void
}

define internal noundef double @clock() #1 {
entry:
  %0 = call i64 @nish_monotonic_nanos()
  %1 = sitofp i64 %0 to double
  %2 = fdiv double %1, 0x412E848000000000
  ret double %2
}

define internal noundef nonnull align 8 dereferenceable(64) %struct.Scroll* @view(%struct.Ui* noundef nonnull align 8 dereferenceable(160) %ui, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %child, i32 noundef %h) #0 {
entry:
  %s.addr = alloca %struct.Scroll*, align 8
  %0 = call %struct.Scroll* @nish.scrollView(%struct.Ui* %ui, %struct.UiNode* %child)
  store %struct.Scroll* %0, %struct.Scroll** %s.addr, align 8
  %1 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %2 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %1, i32 0, i32 0
  %3 = load %struct.UiNode*, %struct.UiNode** %2, align 8, !tbaa !19
  %4 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %3, i32 %h)
  %5 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  ret %struct.Scroll* %5
}

define internal noundef double @swipe(%struct.Input* noundef nonnull align 8 dereferenceable(96) nocapture %input, double noundef %from, double noundef %to, double noundef %start, double noundef %ms) #0 {
entry:
  %now.addr = alloca double, align 8
  %i.addr = alloca i32, align 4
  store double %start, double* %now.addr, align 8
  %0 = load double, double* %now.addr, align 8
  call void @nish.Input.touch(%struct.Input* %input, i32 1, double 0x4049000000000000, double %from, i32 1, double %0)
  store i32 1, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %1 = load i32, i32* %i.addr, align 4
  %2 = icmp sle i32 %1, 10
  br i1 %2, label %for.body, label %for.end

for.body:
  %3 = load double, double* %now.addr, align 8
  %4 = fadd double %3, %ms
  store double %4, double* %now.addr, align 8
  %5 = fsub double %to, %from
  %6 = load i32, i32* %i.addr, align 4
  %7 = sitofp i32 %6 to double
  %8 = fmul double %5, %7
  %9 = fdiv double %8, 0x4024000000000000
  %10 = fadd double %from, %9
  %11 = load double, double* %now.addr, align 8
  call void @nish.Input.touch(%struct.Input* %input, i32 1, double 0x4049000000000000, double %10, i32 4, double %11)
  br label %for.inc

for.inc:
  %12 = load i32, i32* %i.addr, align 4
  %13 = add nsw i32 %12, 1
  store i32 %13, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %14 = load double, double* %now.addr, align 8
  call void @nish.Input.touch(%struct.Input* %input, i32 1, double 0x4049000000000000, double %to, i32 3, double %14)
  %15 = load double, double* %now.addr, align 8
  ret double %15
}

define internal noundef double @settle(%struct.Input* noundef nonnull readonly align 8 dereferenceable(96) nocapture %input, double noundef %start, double noundef %ms) #0 {
entry:
  %now.addr = alloca double, align 8
  %i.addr = alloca i32, align 4
  store double %start, double* %now.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 100000
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = load double, double* %now.addr, align 8
  %3 = fadd double %2, %ms
  store double %3, double* %now.addr, align 8
  %4 = load double, double* %now.addr, align 8
  %5 = call i1 @nish.Input.tick(%struct.Input* %input, double %4)
  %6 = xor i1 %5, true
  br i1 %6, label %if.then, label %if.end

if.then:
  %7 = load double, double* %now.addr, align 8
  %8 = fsub double %7, %start
  ret double %8

if.end:
  %9 = getelementptr inbounds %struct.Input, %struct.Input* %input, i32 0, i32 0
  %10 = load %struct.Ui*, %struct.Ui** %9, align 8, !tbaa !23
  %11 = getelementptr inbounds %struct.Ui, %struct.Ui* %10, i32 0, i32 1
  %12 = load %struct.Dirty*, %struct.Dirty** %11, align 8, !tbaa !25
  call void @nish.Dirty.frame(%struct.Dirty* %12)
  br label %for.inc

for.inc:
  %13 = load i32, i32* %i.addr, align 4
  %14 = add nsw i32 %13, 1
  store i32 %14, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %15 = fneg double 0x3FF0000000000000
  ret double %15
}

define internal void @drags(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %s.addr = alloca %struct.Scroll*, align 8
  %input.addr = alloca %struct.Input*, align 8
  %y.addr = alloca double, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Ui* @nish.makeUi(%struct.Rt* %2)
  store %struct.Ui* %3, %struct.Ui** %ui.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %4, i32 200, i32 200, double 0x3FF0000000000000)
  %5 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %7 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %6)
  %8 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %7, i32 5000)
  %9 = call %struct.Scroll* @view(%struct.Ui* %5, %struct.UiNode* %8, i32 200)
  store %struct.Scroll* %9, %struct.Scroll** %s.addr, align 8
  %10 = call i8* @nish_alloc_struct(i64 96)
  %11 = bitcast i8* %10 to %struct.Input*
  %12 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %11, %struct.Ui* %12)
  store %struct.Input* %11, %struct.Input** %input.addr, align 8
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = getelementptr inbounds %struct.Ui, %struct.Ui* %13, i32 0, i32 1
  %15 = load %struct.Dirty*, %struct.Dirty** %14, align 8, !tbaa !25
  call void @nish.Dirty.frame(%struct.Dirty* %15)
  %16 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %16, i32 1, double 0x4049000000000000, double 0x4062C00000000000, i32 1, double 0x0000000000000000)
  %17 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %17, i32 1, double 0x4049000000000000, double 0x4062200000000000, i32 4, double 0x4024000000000000)
  %18 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %19 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %18, i32 0, i32 2
  %20 = load %struct.Signal$f64*, %struct.Signal$f64** %19, align 8, !tbaa !26
  %21 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %20)
  %22 = fcmp oeq double %21, 0x0000000000000000
  %23 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [43 x i8] }* @.str.0 to i8*), i1 %22)
  %24 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %24, i32 1, double 0x4049000000000000, double 0x4059000000000000, i32 4, double 0x4034000000000000)
  %25 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %26 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %25, i32 0, i32 2
  %27 = load %struct.Signal$f64*, %struct.Signal$f64** %26, align 8, !tbaa !26
  %28 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %27)
  %29 = fcmp oeq double %28, 0x4049000000000000
  %30 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [53 x i8] }* @.str.1 to i8*), i1 %29)
  %31 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %31, i32 1, double 0x4049000000000000, double 0x405E000000000000, i32 4, double 0x403E000000000000)
  %32 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %33 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %32, i32 0, i32 2
  %34 = load %struct.Signal$f64*, %struct.Signal$f64** %33, align 8, !tbaa !26
  %35 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %34)
  %36 = fcmp oeq double %35, 0x403E000000000000
  %37 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [10 x i8] }* @.str.2 to i8*), i1 %36)
  %38 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %38, i32 1, double 0x4049000000000000, double 0x405E000000000000, i32 3, double 0x407F400000000000)
  %39 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %40 = call i1 @nish.Input.tick(%struct.Input* %39, double 0x4080400000000000)
  %41 = xor i1 %40, true
  br i1 %41, label %land.rhs, label %land.end

land.rhs:
  %42 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %43 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %42, i32 0, i32 2
  %44 = load %struct.Signal$f64*, %struct.Signal$f64** %43, align 8, !tbaa !26
  %45 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %44)
  %46 = fcmp oeq double %45, 0x403E000000000000
  br label %land.end

land.end:
  %47 = phi i1 [ false, %entry ], [ %46, %land.rhs ]
  %48 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [49 x i8] }* @.str.3 to i8*), i1 %47)
  %49 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %49, i32 1, double 0x4049000000000000, double 0x4059000000000000, i32 1, double 0x4082C00000000000)
  %50 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %50, i32 1, double 0x4049000000000000, double 0xFFF8000000000000, i32 4, double 0x4083100000000000)
  %51 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %51, i32 1, double 0x4049000000000000, double 0x4059000000000000, i32 3, double 0x4083600000000000)
  %52 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %53 = call double @settle(%struct.Input* %52, double 0x4083600000000000, double 0x4030000000000000)
  %54 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %55 = getelementptr inbounds %struct.Ui, %struct.Ui* %54, i32 0, i32 1
  %56 = load %struct.Dirty*, %struct.Dirty** %55, align 8, !tbaa !25
  call void @nish.Dirty.frame(%struct.Dirty* %56)
  %57 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %58 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %57, i32 0, i32 2
  %59 = load %struct.Signal$f64*, %struct.Signal$f64** %58, align 8, !tbaa !26
  %60 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %59)
  store double %60, double* %y.addr, align 8
  %61 = load double, double* %y.addr, align 8
  %62 = fcmp oge double %61, 0x0000000000000000
  br i1 %62, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %63 = load double, double* %y.addr, align 8
  %64 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %65 = call double @nish.Scroll.endY(%struct.Scroll* %64)
  %66 = fcmp ole double %63, %65
  br label %land.end.1

land.end.1:
  %67 = phi i1 [ false, %land.end ], [ %66, %land.rhs.1 ]
  %68 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [45 x i8] }* @.str.4 to i8*), i1 %67)
  ret void
}

define internal void @glides(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %s.addr = alloca %struct.Scroll*, align 8
  %input.addr = alloca %struct.Input*, align 8
  %up.addr = alloca double, align 8
  %took.addr = alloca double, align 8
  %far.addr = alloca double, align 8
  %at.addr = alloca double, align 8
  %caught.addr = alloca double, align 8
  %end.addr = alloca double, align 8
  %last.addr = alloca double, align 8
  %back.addr = alloca double, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Ui* @nish.makeUi(%struct.Rt* %2)
  store %struct.Ui* %3, %struct.Ui** %ui.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %4, i32 200, i32 200, double 0x3FF0000000000000)
  %5 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %7 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %6)
  %8 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %7, i32 100000)
  %9 = call %struct.Scroll* @view(%struct.Ui* %5, %struct.UiNode* %8, i32 200)
  store %struct.Scroll* %9, %struct.Scroll** %s.addr, align 8
  %10 = call i8* @nish_alloc_struct(i64 96)
  %11 = bitcast i8* %10 to %struct.Input*
  %12 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %11, %struct.Ui* %12)
  store %struct.Input* %11, %struct.Input** %input.addr, align 8
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = getelementptr inbounds %struct.Ui, %struct.Ui* %13, i32 0, i32 1
  %15 = load %struct.Dirty*, %struct.Dirty** %14, align 8, !tbaa !25
  call void @nish.Dirty.frame(%struct.Dirty* %15)
  %16 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %17 = call double @swipe(%struct.Input* %16, double 0x4062C00000000000, double 0x4049000000000000, double 0x0000000000000000, double 0x4024000000000000)
  store double %17, double* %up.addr, align 8
  %18 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %19 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %18, i32 0, i32 2
  %20 = load %struct.Signal$f64*, %struct.Signal$f64** %19, align 8, !tbaa !26
  %21 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %20)
  %22 = fcmp oeq double %21, 0x4059000000000000
  %23 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.5 to i8*), i1 %22)
  %24 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %25 = load double, double* %up.addr, align 8
  %26 = call double @settle(%struct.Input* %24, double %25, double 0x4030000000000000)
  store double %26, double* %took.addr, align 8
  %27 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %28 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %27, i32 0, i32 2
  %29 = load %struct.Signal$f64*, %struct.Signal$f64** %28, align 8, !tbaa !26
  %30 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %29)
  store double %30, double* %far.addr, align 8
  %31 = load double, double* %took.addr, align 8
  %32 = fcmp ogt double %31, 0x408F400000000000
  br i1 %32, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %33 = load double, double* %took.addr, align 8
  %34 = fcmp olt double %33, 0x4099000000000000
  br label %land.end.2

land.end.2:
  %35 = phi i1 [ false, %entry ], [ %34, %land.rhs.2 ]
  br i1 %35, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %36 = load double, double* %far.addr, align 8
  %37 = fcmp ogt double %36, 0x4079000000000000
  br label %land.end.1

land.end.1:
  %38 = phi i1 [ false, %land.end.2 ], [ %37, %land.rhs.1 ]
  br i1 %38, label %land.rhs, label %land.end

land.rhs:
  %39 = load double, double* %far.addr, align 8
  %40 = fcmp olt double %39, 0x407AA00000000000
  br label %land.end

land.end:
  %41 = phi i1 [ false, %land.end.1 ], [ %40, %land.rhs ]
  %42 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.6 to i8*), i1 %41)
  %43 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %44 = load double, double* %up.addr, align 8
  %45 = fadd double %44, 0x40B3880000000000
  %46 = call i1 @nish.Input.tick(%struct.Input* %43, double %45)
  %47 = xor i1 %46, true
  br i1 %47, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %48 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %49 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %48, i32 0, i32 2
  %50 = load %struct.Signal$f64*, %struct.Signal$f64** %49, align 8, !tbaa !26
  %51 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %50)
  %52 = load double, double* %far.addr, align 8
  %53 = fcmp oeq double %51, %52
  br label %land.end.3

land.end.3:
  %54 = phi i1 [ false, %land.end ], [ %53, %land.rhs.3 ]
  %55 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.7 to i8*), i1 %54)
  %56 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %57 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %56, i32 0, i32 2
  %58 = load %struct.Signal$f64*, %struct.Signal$f64** %57, align 8, !tbaa !26
  %59 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %58, double 0x4059000000000000)
  %60 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %61 = call double @swipe(%struct.Input* %60, double 0x4062C00000000000, double 0x4049000000000000, double 0x40C3880000000000, double 0x4024000000000000)
  %62 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %63 = call double @settle(%struct.Input* %62, double 0x40C3BA0000000000, double 0x4010000000000000)
  %64 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %65 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %64, i32 0, i32 2
  %66 = load %struct.Signal$f64*, %struct.Signal$f64** %65, align 8, !tbaa !26
  %67 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %66)
  %68 = fsub double %67, 0x4059000000000000
  %69 = load double, double* %far.addr, align 8
  %70 = fsub double %68, %69
  %71 = call double @llvm.fabs.f64(double %70)
  %72 = fcmp olt double %71, 0x3FF0000000000000
  %73 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.8 to i8*), i1 %72)
  %74 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %75 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %74, i32 0, i32 2
  %76 = load %struct.Signal$f64*, %struct.Signal$f64** %75, align 8, !tbaa !26
  %77 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %76)
  store double %77, double* %at.addr, align 8
  %78 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %79 = call double @swipe(%struct.Input* %78, double 0x4062C00000000000, double 0x4049000000000000, double 0x40D3880000000000, double 0x4024000000000000)
  %80 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %81 = call i1 @nish.Input.tick(%struct.Input* %80, double 0x40D3A60000000000)
  %82 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %83 = call i1 @nish.Input.tick(%struct.Input* %82, double 0x40D3A88000000000)
  %84 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.9 to i8*), i1 %83)
  %85 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %85, i32 1, double 0x4049000000000000, double 0x4049000000000000, i32 1, double 0x40D3AB0000000000)
  %86 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %87 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %86, i32 0, i32 2
  %88 = load %struct.Signal$f64*, %struct.Signal$f64** %87, align 8, !tbaa !26
  %89 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %88)
  store double %89, double* %caught.addr, align 8
  %90 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %90, i32 1, double 0x4049000000000000, double 0x4049000000000000, i32 3, double 0x40D3AD8000000000)
  %91 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %92 = call i1 @nish.Input.tick(%struct.Input* %91, double 0x40D3BA0000000000)
  %93 = xor i1 %92, true
  br i1 %93, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %94 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %95 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %94, i32 0, i32 2
  %96 = load %struct.Signal$f64*, %struct.Signal$f64** %95, align 8, !tbaa !26
  %97 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %96)
  %98 = load double, double* %caught.addr, align 8
  %99 = fcmp oeq double %97, %98
  br label %land.end.5

land.end.5:
  %100 = phi i1 [ false, %land.end.3 ], [ %99, %land.rhs.5 ]
  br i1 %100, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %101 = load double, double* %caught.addr, align 8
  %102 = load double, double* %at.addr, align 8
  %103 = fadd double %102, 0x4059000000000000
  %104 = fcmp ogt double %101, %103
  br label %land.end.4

land.end.4:
  %105 = phi i1 [ false, %land.end.5 ], [ %104, %land.rhs.4 ]
  %106 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [42 x i8] }* @.str.10 to i8*), i1 %105)
  %107 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %108 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %107, i32 0, i32 2
  %109 = load %struct.Signal$f64*, %struct.Signal$f64** %108, align 8, !tbaa !26
  %110 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %111 = call double @nish.Scroll.endY(%struct.Scroll* %110)
  %112 = fsub double %111, 0x4062C00000000000
  %113 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %109, double %112)
  %114 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %115 = getelementptr inbounds %struct.Ui, %struct.Ui* %114, i32 0, i32 1
  %116 = load %struct.Dirty*, %struct.Dirty** %115, align 8, !tbaa !25
  call void @nish.Dirty.frame(%struct.Dirty* %116)
  %117 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %118 = call double @swipe(%struct.Input* %117, double 0x4062C00000000000, double 0x4049000000000000, double 0x40DD4C0000000000, double 0x4024000000000000)
  store double %118, double* %end.addr, align 8
  %119 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %120 = load double, double* %end.addr, align 8
  %121 = call double @settle(%struct.Input* %119, double %120, double 0x4030000000000000)
  %122 = fcmp olt double %121, 0x4069000000000000
  br i1 %122, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %123 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %124 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %123, i32 0, i32 2
  %125 = load %struct.Signal$f64*, %struct.Signal$f64** %124, align 8, !tbaa !26
  %126 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %125)
  %127 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %128 = call double @nish.Scroll.endY(%struct.Scroll* %127)
  %129 = fcmp oeq double %126, %128
  br label %land.end.6

land.end.6:
  %130 = phi i1 [ false, %land.end.4 ], [ %129, %land.rhs.6 ]
  %131 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [42 x i8] }* @.str.11 to i8*), i1 %130)
  %132 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %133 = getelementptr inbounds %struct.Ui, %struct.Ui* %132, i32 0, i32 1
  %134 = load %struct.Dirty*, %struct.Dirty** %133, align 8, !tbaa !25
  call void @nish.Dirty.frame(%struct.Dirty* %134)
  %135 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %136 = getelementptr inbounds %struct.Ui, %struct.Ui* %135, i32 0, i32 1
  %137 = load %struct.Dirty*, %struct.Dirty** %136, align 8, !tbaa !25
  %138 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %137, i32 0, i32 13
  store i1 false, i1* %138, align 1, !tbaa !28
  %139 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %140 = call double @swipe(%struct.Input* %139, double 0x4062C00000000000, double 0x4049000000000000, double 0x40E3880000000000, double 0x4024000000000000)
  store double %140, double* %last.addr, align 8
  %141 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %142 = load double, double* %last.addr, align 8
  %143 = fadd double %142, 0x4030000000000000
  %144 = call i1 @nish.Input.tick(%struct.Input* %141, double %143)
  %145 = xor i1 %144, true
  br i1 %145, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %146 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %147 = getelementptr inbounds %struct.Ui, %struct.Ui* %146, i32 0, i32 1
  %148 = load %struct.Dirty*, %struct.Dirty** %147, align 8, !tbaa !25
  %149 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %148, i32 0, i32 13
  %150 = load i1, i1* %149, align 1, !tbaa !28
  %151 = xor i1 %150, true
  br label %land.end.7

land.end.7:
  %152 = phi i1 [ false, %land.end.6 ], [ %151, %land.rhs.7 ]
  %153 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [55 x i8] }* @.str.12 to i8*), i1 %152)
  %154 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %155 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %154, i32 0, i32 2
  %156 = load %struct.Signal$f64*, %struct.Signal$f64** %155, align 8, !tbaa !26
  %157 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %156, double 0x408F400000000000)
  %158 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %159 = call double @swipe(%struct.Input* %158, double 0x4049000000000000, double 0x4049000000000000, double 0x40E86A0000000000, double 0x4024000000000000)
  store double %159, double* %back.addr, align 8
  %160 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %161 = load double, double* %back.addr, align 8
  %162 = fadd double %161, 0x4024000000000000
  call void @nish.Input.touch(%struct.Input* %160, i32 1, double 0x4049000000000000, double 0x4049000000000000, i32 1, double %162)
  %163 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %164 = load double, double* %back.addr, align 8
  %165 = fadd double %164, 0x4024000000000000
  call void @nish.Input.touch(%struct.Input* %163, i32 1, double 0x4049000000000000, double 0x4062C00000000000, i32 4, double %165)
  %166 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %167 = load double, double* %back.addr, align 8
  %168 = fadd double %167, 0x4024000000000000
  call void @nish.Input.touch(%struct.Input* %166, i32 1, double 0x4049000000000000, double 0x4066800000000000, i32 4, double %168)
  %169 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %170 = load double, double* %back.addr, align 8
  %171 = fadd double %170, 0x4024000000000000
  call void @nish.Input.touch(%struct.Input* %169, i32 1, double 0x4049000000000000, double 0x4066800000000000, i32 3, double %171)
  %172 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %173 = load double, double* %back.addr, align 8
  %174 = fadd double %173, 0x403A000000000000
  %175 = call i1 @nish.Input.tick(%struct.Input* %172, double %174)
  %176 = xor i1 %175, true
  br i1 %176, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %177 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %178 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %177, i32 0, i32 2
  %179 = load %struct.Signal$f64*, %struct.Signal$f64** %178, align 8, !tbaa !26
  %180 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %179)
  %181 = fcmp oeq double %180, 0x408B300000000000
  br label %land.end.8

land.end.8:
  %182 = phi i1 [ false, %land.end.7 ], [ %181, %land.rhs.8 ]
  %183 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [46 x i8] }* @.str.13 to i8*), i1 %182)
  ret void
}

define internal void @nested(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %store.addr = alloca %struct.Store$$Tally*, align 8
  %tally.addr = alloca %struct.Tally*, align 8
  %button.addr = alloca %struct.UiNode*, align 8
  %inner.addr = alloca %struct.Scroll*, align 8
  %outer.addr = alloca %struct.Scroll*, align 8
  %input.addr = alloca %struct.Input*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Ui* @nish.makeUi(%struct.Rt* %2)
  store %struct.Ui* %3, %struct.Ui** %ui.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %4, i32 200, i32 200, double 0x3FF0000000000000)
  %5 = call i8* @nish_alloc_struct(i64 96)
  %6 = bitcast i8* %5 to %struct.Store$$Tally*
  %7 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %8 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %9 = call i32 @nish.Rt.addStore(%struct.Rt* %8, i32 1)
  call void @nish.Store$$Tally.constructor(%struct.Store$$Tally* %6, %struct.Rt* %7, i32 %9)
  store %struct.Store$$Tally* %6, %struct.Store$$Tally** %store.addr, align 8
  %10 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORE, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = bitcast i8* %12 to %struct.Store$$Tally**
  %14 = getelementptr inbounds %struct.Store$$Tally*, %struct.Store$$Tally** %13, i64 0
  store %struct.Store$$Tally* %10, %struct.Store$$Tally** %14, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %15 = call i8* @nish_alloc_struct(i64 16)
  %16 = bitcast i8* %15 to %struct.Tally*
  %17 = getelementptr inbounds %struct.Tally, %struct.Tally* %16, i32 0, i32 0
  store double 0x0000000000000000, double* %17, align 8, !tbaa !15
  %18 = getelementptr inbounds %struct.Tally, %struct.Tally* %16, i32 0, i32 1
  store double 0x0000000000000000, double* %18, align 8, !tbaa !16
  store %struct.Tally* %16, %struct.Tally** %tally.addr, align 8
  %19 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %20 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %19)
  %21 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %20, i32 100)
  %22 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %23 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %24 = call %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* %22, %struct.Tally* %23, i32 1)
  %25 = call %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* %21, %struct.Handler* %24)
  store %struct.UiNode* %25, %struct.UiNode** %button.addr, align 8
  %26 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %27 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %28 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %27)
  %29 = load %struct.UiNode*, %struct.UiNode** %button.addr, align 8
  %30 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %28, %struct.UiNode* %29)
  %31 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %32 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %31)
  %33 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %32, i32 100)
  %34 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %30, %struct.UiNode* %33)
  %35 = call %struct.Scroll* @view(%struct.Ui* %26, %struct.UiNode* %34, i32 150)
  store %struct.Scroll* %35, %struct.Scroll** %inner.addr, align 8
  %36 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %37 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %38 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %37)
  %39 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %40 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %39, i32 0, i32 0
  %41 = load %struct.UiNode*, %struct.UiNode** %40, align 8, !tbaa !19
  %42 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %38, %struct.UiNode* %41)
  %43 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %44 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %43)
  %45 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %44, i32 500)
  %46 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %42, %struct.UiNode* %45)
  %47 = call %struct.Scroll* @view(%struct.Ui* %36, %struct.UiNode* %46, i32 200)
  store %struct.Scroll* %47, %struct.Scroll** %outer.addr, align 8
  %48 = call i8* @nish_alloc_struct(i64 96)
  %49 = bitcast i8* %48 to %struct.Input*
  %50 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %49, %struct.Ui* %50)
  store %struct.Input* %49, %struct.Input** %input.addr, align 8
  %51 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %52 = getelementptr inbounds %struct.Ui, %struct.Ui* %51, i32 0, i32 1
  %53 = load %struct.Dirty*, %struct.Dirty** %52, align 8, !tbaa !25
  call void @nish.Dirty.frame(%struct.Dirty* %53)
  %54 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %54, i32 1, double 0x4049000000000000, double 0x4056800000000000, i32 1, double 0x0000000000000000)
  %55 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %55, i32 1, double 0x4049000000000000, double 0x4056000000000000, i32 3, double 0x4049000000000000)
  %56 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %57 = getelementptr inbounds %struct.Tally, %struct.Tally* %56, i32 0, i32 0
  %58 = load double, double* %57, align 8, !tbaa !15
  %59 = fcmp oeq double %58, 0x3FF0000000000000
  br i1 %59, label %land.rhs, label %land.end

land.rhs:
  %60 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %61 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %60, i32 0, i32 2
  %62 = load %struct.Signal$f64*, %struct.Signal$f64** %61, align 8, !tbaa !26
  %63 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %62)
  %64 = fcmp oeq double %63, 0x0000000000000000
  br label %land.end

land.end:
  %65 = phi i1 [ false, %entry ], [ %64, %land.rhs ]
  %66 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [49 x i8] }* @.str.14 to i8*), i1 %65)
  %67 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %67, i32 1, double 0x4049000000000000, double 0x4056800000000000, i32 1, double 0x408F400000000000)
  %68 = load %struct.UiNode*, %struct.UiNode** %button.addr, align 8
  %69 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %68)
  %70 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %69, i32 0, i32 1
  %71 = load %struct.Signal$bool*, %struct.Signal$bool** %70, align 8, !tbaa !30
  %72 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %71)
  %73 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.15 to i8*), i1 %72)
  %74 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %74, i32 1, double 0x4049000000000000, double 0x404E000000000000, i32 4, double 0x408F900000000000)
  %75 = load %struct.UiNode*, %struct.UiNode** %button.addr, align 8
  %76 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %75)
  %77 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %76, i32 0, i32 1
  %78 = load %struct.Signal$bool*, %struct.Signal$bool** %77, align 8, !tbaa !30
  %79 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %78)
  %80 = xor i1 %79, true
  br i1 %80, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %81 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %82 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %81, i32 0, i32 2
  %83 = load %struct.Signal$f64*, %struct.Signal$f64** %82, align 8, !tbaa !26
  %84 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %83)
  %85 = fcmp oeq double %84, 0x403E000000000000
  br label %land.end.1

land.end.1:
  %86 = phi i1 [ false, %land.end ], [ %85, %land.rhs.1 ]
  %87 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.16 to i8*), i1 %86)
  %88 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %88, i32 1, double 0x4049000000000000, double 0x404E000000000000, i32 3, double 0x4097700000000000)
  %89 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %90 = getelementptr inbounds %struct.Tally, %struct.Tally* %89, i32 0, i32 0
  %91 = load double, double* %90, align 8, !tbaa !15
  %92 = fcmp oeq double %91, 0x3FF0000000000000
  %93 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.17 to i8*), i1 %92)
  %94 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %94, i32 1, double 0x4049000000000000, double 0x4056800000000000, i32 1, double 0x409F400000000000)
  %95 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %95, i32 1, double 0x4049000000000000, double 0x4034000000000000, i32 4, double 0x409F680000000000)
  %96 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %97 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %96, i32 0, i32 2
  %98 = load %struct.Signal$f64*, %struct.Signal$f64** %97, align 8, !tbaa !26
  %99 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %98)
  %100 = call i8* @nish_str_from_f64(double %99)
  %101 = call i8* @nish_str_concat(i8* %100, i8* bitcast ({ i64, [2 x i8] }* @.str.19 to i8*))
  %102 = load %struct.Scroll*, %struct.Scroll** %outer.addr, align 8
  %103 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %102, i32 0, i32 2
  %104 = load %struct.Signal$f64*, %struct.Signal$f64** %103, align 8, !tbaa !26
  %105 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %104)
  %106 = call i8* @nish_str_from_f64(double %105)
  %107 = call i8* @nish_str_concat(i8* %101, i8* %106)
  %108 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [55 x i8] }* @.str.18 to i8*), i8* %107, i8* bitcast ({ i64, [5 x i8] }* @.str.20 to i8*))
  %109 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %109, i32 1, double 0x4049000000000000, double 0x4034000000000000, i32 3, double 0x40A3880000000000)
  %110 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %111 = getelementptr inbounds %struct.Ui, %struct.Ui* %110, i32 0, i32 1
  %112 = load %struct.Dirty*, %struct.Dirty** %111, align 8, !tbaa !25
  call void @nish.Dirty.frame(%struct.Dirty* %112)
  %113 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %113, i32 1, double 0x4049000000000000, double 0x4056800000000000, i32 1, double 0x40A7700000000000)
  %114 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %114, i32 1, double 0x4049000000000000, double 0x4034000000000000, i32 4, double 0x40A7840000000000)
  %115 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %116 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %115, i32 0, i32 2
  %117 = load %struct.Signal$f64*, %struct.Signal$f64** %116, align 8, !tbaa !26
  %118 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %117)
  %119 = call i8* @nish_str_from_f64(double %118)
  %120 = call i8* @nish_str_concat(i8* %119, i8* bitcast ({ i64, [2 x i8] }* @.str.19 to i8*))
  %121 = load %struct.Scroll*, %struct.Scroll** %outer.addr, align 8
  %122 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %121, i32 0, i32 2
  %123 = load %struct.Signal$f64*, %struct.Signal$f64** %122, align 8, !tbaa !26
  %124 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %123)
  %125 = call i8* @nish_str_from_f64(double %124)
  %126 = call i8* @nish_str_concat(i8* %120, i8* %125)
  %127 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [50 x i8] }* @.str.21 to i8*), i8* %126, i8* bitcast ({ i64, [6 x i8] }* @.str.22 to i8*))
  %128 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %128, i32 1, double 0x4049000000000000, double 0x4034000000000000, i32 3, double 0x40AB580000000000)
  ret void
}

define internal void @holdsOn(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %store.addr = alloca %struct.Store$$Tally*, align 8
  %tally.addr = alloca %struct.Tally*, align 8
  %button.addr = alloca %struct.UiNode*, align 8
  %s.addr = alloca %struct.Scroll*, align 8
  %input.addr = alloca %struct.Input*, align 8
  %up.addr = alloca double, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Ui* @nish.makeUi(%struct.Rt* %2)
  store %struct.Ui* %3, %struct.Ui** %ui.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %4, i32 200, i32 200, double 0x3FF0000000000000)
  %5 = call i8* @nish_alloc_struct(i64 96)
  %6 = bitcast i8* %5 to %struct.Store$$Tally*
  %7 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %8 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %9 = call i32 @nish.Rt.addStore(%struct.Rt* %8, i32 1)
  call void @nish.Store$$Tally.constructor(%struct.Store$$Tally* %6, %struct.Rt* %7, i32 %9)
  store %struct.Store$$Tally* %6, %struct.Store$$Tally** %store.addr, align 8
  %10 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORE, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = bitcast i8* %12 to %struct.Store$$Tally**
  %14 = getelementptr inbounds %struct.Store$$Tally*, %struct.Store$$Tally** %13, i64 0
  store %struct.Store$$Tally* %10, %struct.Store$$Tally** %14, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %15 = call i8* @nish_alloc_struct(i64 16)
  %16 = bitcast i8* %15 to %struct.Tally*
  %17 = getelementptr inbounds %struct.Tally, %struct.Tally* %16, i32 0, i32 0
  store double 0x0000000000000000, double* %17, align 8, !tbaa !15
  %18 = getelementptr inbounds %struct.Tally, %struct.Tally* %16, i32 0, i32 1
  store double 0x0000000000000000, double* %18, align 8, !tbaa !16
  store %struct.Tally* %16, %struct.Tally** %tally.addr, align 8
  %19 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %20 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %19)
  %21 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %20, i32 20000)
  %22 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %23 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %24 = call %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* %22, %struct.Tally* %23, i32 1)
  %25 = call %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* %21, %struct.Handler* %24)
  store %struct.UiNode* %25, %struct.UiNode** %button.addr, align 8
  %26 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %27 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %28 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %27)
  %29 = load %struct.UiNode*, %struct.UiNode** %button.addr, align 8
  %30 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %28, %struct.UiNode* %29)
  %31 = call %struct.Scroll* @view(%struct.Ui* %26, %struct.UiNode* %30, i32 200)
  store %struct.Scroll* %31, %struct.Scroll** %s.addr, align 8
  %32 = call i8* @nish_alloc_struct(i64 96)
  %33 = bitcast i8* %32 to %struct.Input*
  %34 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %33, %struct.Ui* %34)
  store %struct.Input* %33, %struct.Input** %input.addr, align 8
  %35 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %36 = getelementptr inbounds %struct.Ui, %struct.Ui* %35, i32 0, i32 1
  %37 = load %struct.Dirty*, %struct.Dirty** %36, align 8, !tbaa !25
  call void @nish.Dirty.frame(%struct.Dirty* %37)
  %38 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %39 = call double @swipe(%struct.Input* %38, double 0x4062C00000000000, double 0x4049000000000000, double 0x0000000000000000, double 0x4024000000000000)
  store double %39, double* %up.addr, align 8
  %40 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %41 = load double, double* %up.addr, align 8
  %42 = fadd double %41, 0x4024000000000000
  %43 = call i1 @nish.Input.tick(%struct.Input* %40, double %42)
  %44 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %45 = load double, double* %up.addr, align 8
  %46 = fadd double %45, 0x4034000000000000
  %47 = call i1 @nish.Input.tick(%struct.Input* %44, double %46)
  %48 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.23 to i8*), i1 %47)
  %49 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %50 = load double, double* %up.addr, align 8
  %51 = fadd double %50, 0x403E000000000000
  call void @nish.Input.touch(%struct.Input* %49, i32 1, double 0x4049000000000000, double 0x4059000000000000, i32 1, double %51)
  %52 = load %struct.UiNode*, %struct.UiNode** %button.addr, align 8
  %53 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %52)
  %54 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %53, i32 0, i32 1
  %55 = load %struct.Signal$bool*, %struct.Signal$bool** %54, align 8, !tbaa !30
  %56 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %55)
  %57 = xor i1 %56, true
  %58 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [49 x i8] }* @.str.24 to i8*), i1 %57)
  %59 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %60 = load double, double* %up.addr, align 8
  %61 = fadd double %60, 0x4044000000000000
  call void @nish.Input.touch(%struct.Input* %59, i32 1, double 0x4049000000000000, double 0x4059000000000000, i32 3, double %61)
  %62 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %63 = getelementptr inbounds %struct.Tally, %struct.Tally* %62, i32 0, i32 0
  %64 = load double, double* %63, align 8, !tbaa !15
  %65 = fcmp oeq double %64, 0x0000000000000000
  %66 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.25 to i8*), i1 %65)
  %67 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %68 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %67, i32 0, i32 2
  %69 = load %struct.Signal$f64*, %struct.Signal$f64** %68, align 8, !tbaa !26
  %70 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %69, double 0x0000000000000000)
  %71 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %72 = getelementptr inbounds %struct.Ui, %struct.Ui* %71, i32 0, i32 1
  %73 = load %struct.Dirty*, %struct.Dirty** %72, align 8, !tbaa !25
  call void @nish.Dirty.frame(%struct.Dirty* %73)
  %74 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %74, i32 1, double 0x4049000000000000, double 0x4062C00000000000, i32 1, double 0x40B3880000000000)
  %75 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %75, i32 2, double 0x4049000000000000, double 0x4056800000000000, i32 1, double 0x40B3920000000000)
  %76 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %76, i32 2, double 0x4049000000000000, double 0x4034000000000000, i32 4, double 0x40B39C0000000000)
  %77 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %78 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %77, i32 0, i32 2
  %79 = load %struct.Signal$f64*, %struct.Signal$f64** %78, align 8, !tbaa !26
  %80 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %79)
  %81 = fcmp oeq double %80, 0x0000000000000000
  %82 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.26 to i8*), i1 %81)
  %83 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %83, i32 1, double 0x4049000000000000, double 0x4060400000000000, i32 4, double 0x40B3A60000000000)
  %84 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %85 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %84, i32 0, i32 2
  %86 = load %struct.Signal$f64*, %struct.Signal$f64** %85, align 8, !tbaa !26
  %87 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %86)
  %88 = fcmp oeq double %87, 0x4034000000000000
  %89 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.27 to i8*), i1 %88)
  %90 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %90, i32 1, double 0x4049000000000000, double 0x4060400000000000, i32 3, double 0x40B57C0000000000)
  %91 = load %struct.UiNode*, %struct.UiNode** %button.addr, align 8
  %92 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %93 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %94 = call %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* %92, %struct.Tally* %93, i32 2)
  %95 = call %struct.UiNode* @nish.UiNode.onPointerMove(%struct.UiNode* %91, %struct.Handler* %94)
  %96 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %97 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %96, i32 0, i32 2
  %98 = load %struct.Signal$f64*, %struct.Signal$f64** %97, align 8, !tbaa !26
  %99 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %98, double 0x0000000000000000)
  %100 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %101 = getelementptr inbounds %struct.Ui, %struct.Ui* %100, i32 0, i32 1
  %102 = load %struct.Dirty*, %struct.Dirty** %101, align 8, !tbaa !25
  call void @nish.Dirty.frame(%struct.Dirty* %102)
  %103 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %103, i32 1, double 0x4049000000000000, double 0x4062C00000000000, i32 1, double 0x40B7700000000000)
  %104 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %104, i32 1, double 0x4049000000000000, double 0x4049000000000000, i32 4, double 0x40B77A0000000000)
  %105 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %106 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %105, i32 0, i32 2
  %107 = load %struct.Signal$f64*, %struct.Signal$f64** %106, align 8, !tbaa !26
  %108 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %107)
  %109 = fcmp oeq double %108, 0x0000000000000000
  br i1 %109, label %land.rhs, label %land.end

land.rhs:
  %110 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %111 = getelementptr inbounds %struct.Tally, %struct.Tally* %110, i32 0, i32 1
  %112 = load double, double* %111, align 8, !tbaa !16
  %113 = fcmp ogt double %112, 0x0000000000000000
  br label %land.end

land.end:
  %114 = phi i1 [ false, %entry ], [ %113, %land.rhs ]
  %115 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [45 x i8] }* @.str.28 to i8*), i1 %114)
  %116 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %116, i32 1, double 0x4049000000000000, double 0x4049000000000000, i32 3, double 0x40B9640000000000)
  ret void
}

define internal void @turn(i32 noundef %dy) #1 {
entry:
  %0 = mul nsw i32 %dy, 256
  %1 = call i1 @nish.gfxPushInput(i32 20, i32 0, i32 0, i32 0, i32 0, i32 0, i32 %0)
  ret void
}

define internal void @finger(i32 noundef %action, i32 noundef %y) #1 {
entry:
  %0 = call i1 @nish.gfxPushInput(i32 16, i32 0, i32 0, i32 0, i32 %action, i32 50, i32 %y)
  ret void
}

define internal void @sleeps(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %app.addr = alloca %struct.UiApp*, align 8
  %UiApp.obj = alloca %struct.UiApp, align 8
  %s.addr = alloca %struct.Scroll*, align 8
  %until.addr = alloca double, align 8
  %frames.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Ui* @nish.makeUi(%struct.Rt* %2)
  store %struct.Ui* %3, %struct.Ui** %ui.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.UiApp.constructor(%struct.UiApp* %UiApp.obj, %struct.Ui* %4)
  store %struct.UiApp* %UiApp.obj, %struct.UiApp** %app.addr, align 8
  %5 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %5, i32 200, i32 200, double 0x3FF0000000000000)
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %7)
  %9 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %8, i32 500)
  %10 = call %struct.Scroll* @view(%struct.Ui* %6, %struct.UiNode* %9, i32 200)
  store %struct.Scroll* %10, %struct.Scroll** %s.addr, align 8
  %11 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %12 = call i1 @nish.UiApp.draw(%struct.UiApp* %11)
  %13 = call i1 @nish.gfxPushInput(i32 2, i32 1, i32 0, i32 0, i32 1, i32 50, i32 50)
  %14 = call i1 @nish.gfxPushInput(i32 2, i32 1, i32 0, i32 0, i32 3, i32 50, i32 50)
  %15 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %16 = call i1 @nish.UiApp.draw(%struct.UiApp* %15)
  %17 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %18 = call i1 @nish.UiApp.draw(%struct.UiApp* %17)
  %19 = call i1 @nish.gfxTakeRedraw()
  call void @turn(i32 48)
  %20 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %21 = call i1 @nish.UiApp.draw(%struct.UiApp* %20)
  %22 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %23 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %22, i32 0, i32 2
  %24 = load %struct.Signal$f64*, %struct.Signal$f64** %23, align 8, !tbaa !26
  %25 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %24)
  %26 = fcmp oeq double %25, 0x4048000000000000
  br i1 %26, label %land.rhs, label %land.end

land.rhs:
  %27 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %28 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %27, i32 0, i32 3
  %29 = load %struct.UiNode*, %struct.UiNode** %28, align 8, !tbaa !31
  %30 = call double @nish.UiNode.y(%struct.UiNode* %29)
  %31 = fneg double 0x4048000000000000
  %32 = fcmp oeq double %30, %31
  br label %land.end

land.end:
  %33 = phi i1 [ false, %entry ], [ %32, %land.rhs ]
  %34 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [45 x i8] }* @.str.29 to i8*), i1 %33)
  %35 = call i1 @nish.gfxTakeRedraw()
  %36 = xor i1 %35, true
  %37 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.30 to i8*), i1 %36)
  %38 = call i1 @nish.gfxPushInput(i32 1, i32 10, i32 0, i32 0, i32 1, i32 0, i32 0)
  %39 = call i1 @nish.gfxPushInput(i32 1, i32 27, i32 0, i32 0, i32 1, i32 0, i32 0)
  %40 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %41 = call i1 @nish.UiApp.draw(%struct.UiApp* %40)
  %42 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %43 = call i1 @nish.UiApp.draw(%struct.UiApp* %42)
  %44 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %45 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %44, i32 0, i32 2
  %46 = load %struct.Signal$f64*, %struct.Signal$f64** %45, align 8, !tbaa !26
  %47 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %46)
  %48 = fcmp oeq double %47, 0x4072C00000000000
  %49 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.31 to i8*), i1 %48)
  %50 = call i1 @nish.gfxTakeRedraw()
  call void @turn(i32 48)
  %51 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %52 = call i1 @nish.UiApp.draw(%struct.UiApp* %51)
  %53 = call i1 @nish.gfxTakeRedraw()
  %54 = xor i1 %53, true
  br i1 %54, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %55 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %56 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %55, i32 0, i32 1
  %57 = load %struct.Paint*, %struct.Paint** %56, align 8, !tbaa !33
  %58 = getelementptr inbounds %struct.Paint, %struct.Paint* %57, i32 0, i32 3
  %59 = load i32, i32* %58, align 4, !tbaa !35
  %60 = icmp eq i32 %59, 0
  br label %land.end.1

land.end.1:
  %61 = phi i1 [ false, %land.end ], [ %60, %land.rhs.1 ]
  %62 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.32 to i8*), i1 %61)
  %63 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %64 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %63, i32 0, i32 2
  %65 = load %struct.Signal$f64*, %struct.Signal$f64** %64, align 8, !tbaa !26
  %66 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %65, double 0x0000000000000000)
  %67 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %68 = call i1 @nish.UiApp.draw(%struct.UiApp* %67)
  call void @finger(i32 1, i32 150)
  %69 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %70 = call i1 @nish.UiApp.draw(%struct.UiApp* %69)
  call void @finger(i32 4, i32 90)
  %71 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %72 = call i1 @nish.UiApp.draw(%struct.UiApp* %71)
  %73 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %74 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %73, i32 0, i32 2
  %75 = load %struct.Signal$f64*, %struct.Signal$f64** %74, align 8, !tbaa !26
  %76 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %75)
  %77 = fcmp oeq double %76, 0x404E000000000000
  br i1 %77, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %78 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %79 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %78, i32 0, i32 3
  %80 = load %struct.UiNode*, %struct.UiNode** %79, align 8, !tbaa !31
  %81 = call double @nish.UiNode.y(%struct.UiNode* %80)
  %82 = fneg double 0x404E000000000000
  %83 = fcmp oeq double %81, %82
  br label %land.end.2

land.end.2:
  %84 = phi i1 [ false, %land.end.1 ], [ %83, %land.rhs.2 ]
  %85 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [44 x i8] }* @.str.33 to i8*), i1 %84)
  call void @finger(i32 4, i32 150)
  %86 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %87 = call i1 @nish.UiApp.draw(%struct.UiApp* %86)
  %88 = call double @clock()
  %89 = fadd double %88, 0x405E000000000000
  store double %89, double* %until.addr, align 8
  br label %while.cond

while.cond:
  %90 = call double @clock()
  %91 = load double, double* %until.addr, align 8
  %92 = fcmp olt double %90, %91
  br i1 %92, label %while.body, label %while.end

while.body:
  br label %while.cond

while.end:
  call void @finger(i32 3, i32 150)
  %93 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %94 = call i1 @nish.UiApp.draw(%struct.UiApp* %93)
  %95 = call i1 @nish.gfxTakeRedraw()
  %96 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %97 = call i1 @nish.UiApp.draw(%struct.UiApp* %96)
  %98 = call i1 @nish.gfxTakeRedraw()
  %99 = xor i1 %98, true
  br i1 %99, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %100 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %101 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %100, i32 0, i32 2
  %102 = load %struct.Signal$f64*, %struct.Signal$f64** %101, align 8, !tbaa !26
  %103 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %102)
  %104 = fcmp oeq double %103, 0x0000000000000000
  br label %land.end.3

land.end.3:
  %105 = phi i1 [ false, %while.end ], [ %104, %land.rhs.3 ]
  %106 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [42 x i8] }* @.str.34 to i8*), i1 %105)
  %107 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %108 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %107, i32 0, i32 5
  %109 = load %struct.Axis*, %struct.Axis** %108, align 8, !tbaa !36
  %110 = getelementptr inbounds %struct.Axis, %struct.Axis* %109, i32 0, i32 9
  store double 0x3FB999999999999A, double* %110, align 8, !tbaa !38
  %111 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %112 = call double @clock()
  %113 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %111, i32 0, i32 7
  store double %112, double* %113, align 8, !tbaa !39
  %114 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %115 = getelementptr inbounds %struct.Ui, %struct.Ui* %114, i32 0, i32 13
  %116 = load %struct.Routing*, %struct.Routing** %115, align 8, !tbaa !40
  %117 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %118 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %117, i32 0, i32 6
  %119 = load %struct.Handler*, %struct.Handler** %118, align 8, !tbaa !41
  %120 = getelementptr inbounds %struct.Routing, %struct.Routing* %116, i32 0, i32 5
  store %struct.Handler* %119, %struct.Handler** %120, align 8, !tbaa !43
  %121 = call i1 @nish.gfxTakeRedraw()
  %122 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %123 = call i1 @nish.UiApp.draw(%struct.UiApp* %122)
  %124 = call i1 @nish.gfxTakeRedraw()
  %125 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.35 to i8*), i1 %124)
  store i32 0, i32* %frames.addr, align 4
  br label %while.cond.1

while.cond.1:
  %126 = load i32, i32* %frames.addr, align 4
  %127 = icmp slt i32 %126, 50000000
  br i1 %127, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %128 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %129 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %128, i32 0, i32 5
  %130 = load %struct.Axis*, %struct.Axis** %129, align 8, !tbaa !36
  %131 = getelementptr inbounds %struct.Axis, %struct.Axis* %130, i32 0, i32 9
  %132 = load double, double* %131, align 8, !tbaa !38
  %133 = fcmp une double %132, 0x0000000000000000
  br label %land.end.4

land.end.4:
  %134 = phi i1 [ false, %while.cond.1 ], [ %133, %land.rhs.4 ]
  br i1 %134, label %while.body.1, label %while.end.1

while.body.1:
  %135 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %136 = call i1 @nish.UiApp.draw(%struct.UiApp* %135)
  %137 = load i32, i32* %frames.addr, align 4
  %138 = add nsw i32 %137, 1
  store i32 %138, i32* %frames.addr, align 4
  br label %while.cond.1

while.end.1:
  %139 = call i1 @nish.gfxTakeRedraw()
  %140 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %141 = call i1 @nish.UiApp.draw(%struct.UiApp* %140)
  %142 = call i1 @nish.gfxTakeRedraw()
  %143 = xor i1 %142, true
  br i1 %143, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %144 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %145 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %144, i32 0, i32 2
  %146 = load %struct.Signal$f64*, %struct.Signal$f64** %145, align 8, !tbaa !26
  %147 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %146)
  %148 = fcmp ogt double %147, 0x0000000000000000
  br label %land.end.6

land.end.6:
  %149 = phi i1 [ false, %while.end.1 ], [ %148, %land.rhs.6 ]
  br i1 %149, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %150 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %151 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %150, i32 0, i32 2
  %152 = load %struct.Signal$f64*, %struct.Signal$f64** %151, align 8, !tbaa !26
  %153 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %152)
  %154 = fcmp olt double %153, 0x4040800000000000
  br label %land.end.5

land.end.5:
  %155 = phi i1 [ false, %land.end.6 ], [ %154, %land.rhs.5 ]
  %156 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.36 to i8*), i1 %155)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %Suite.obj = alloca %struct.Suite, align 8
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [16 x i8] }* @.str.37 to i8*))
  store %struct.Suite* %Suite.obj, %struct.Suite** %t.addr, align 8
  %0 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @drags(%struct.Suite* %0)
  %1 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @glides(%struct.Suite* %1)
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @nested(%struct.Suite* %2)
  %3 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @holdsOn(%struct.Suite* %3)
  %4 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @sleeps(%struct.Suite* %4)
  %5 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %6 = call i32 @nish.Suite.done(%struct.Suite* %5)
  ret i32 %6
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
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!44, !45, !46, !47, !48}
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
!13 = !{!"double", !6, i64 0}
!14 = !{!"Tally", !13, i64 0, !13, i64 8}
!15 = !{!14, !13, i64 0}
!16 = !{!14, !13, i64 8}
!17 = !{!"ptr", !6, i64 0}
!18 = !{!"Scroll", !17, i64 0, !17, i64 8, !17, i64 16, !17, i64 24, !17, i64 32, !17, i64 40, !17, i64 48, !13, i64 56}
!19 = !{!18, !17, i64 0}
!20 = !{!"i32", !6, i64 0}
!21 = !{!"i1", !6, i64 0}
!22 = !{!"Input", !17, i64 0, !17, i64 8, !17, i64 16, !17, i64 24, !17, i64 32, !13, i64 40, !13, i64 48, !17, i64 56, !13, i64 64, !13, i64 72, !17, i64 80, !20, i64 88, !21, i64 92, !21, i64 93}
!23 = !{!22, !17, i64 0}
!24 = !{!"Ui", !17, i64 0, !17, i64 8, !17, i64 16, !17, i64 24, !17, i64 32, !17, i64 40, !17, i64 48, !17, i64 56, !20, i64 64, !20, i64 68, !13, i64 72, !21, i64 80, !17, i64 88, !17, i64 96, !17, i64 104, !17, i64 112, !17, i64 120, !17, i64 128, !17, i64 136, !17, i64 144, !17, i64 152}
!25 = !{!24, !17, i64 8}
!26 = !{!18, !17, i64 16}
!27 = !{!"Dirty", !17, i64 0, !17, i64 8, !17, i64 16, !17, i64 24, !17, i64 32, !17, i64 40, !17, i64 48, !17, i64 56, !17, i64 64, !17, i64 72, !13, i64 80, !13, i64 88, !20, i64 96, !21, i64 100, !21, i64 101, !21, i64 102}
!28 = !{!27, !21, i64 100}
!29 = !{!"NodeStates", !17, i64 0, !17, i64 8, !17, i64 16}
!30 = !{!29, !17, i64 8}
!31 = !{!18, !17, i64 24}
!32 = !{!"UiApp", !17, i64 0, !17, i64 8, !17, i64 16, !17, i64 24, !20, i64 32, !20, i64 36, !20, i64 40, !20, i64 44, !21, i64 48, !17, i64 56, !17, i64 64}
!33 = !{!32, !17, i64 8}
!34 = !{!"Paint", !17, i64 0, !17, i64 8, !20, i64 16, !20, i64 20, !20, i64 24, !20, i64 28, !17, i64 32, !17, i64 40, !17, i64 48, !17, i64 56, !17, i64 64, !17, i64 72, !17, i64 80, !17, i64 88, !17, i64 96, !13, i64 104, !13, i64 112, !13, i64 120, !13, i64 128, !13, i64 136, !13, i64 144, !20, i64 152, !20, i64 156, !20, i64 160, !20, i64 164}
!35 = !{!34, !20, i64 20}
!36 = !{!18, !17, i64 40}
!37 = !{!"Axis", !17, i64 0, !17, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !13, i64 64, !13, i64 72, !13, i64 80, !21, i64 88, !21, i64 89}
!38 = !{!37, !13, i64 72}
!39 = !{!18, !13, i64 56}
!40 = !{!24, !17, i64 96}
!41 = !{!18, !17, i64 48}
!42 = !{!"Routing", !21, i64 0, !17, i64 8, !17, i64 16, !17, i64 24, !17, i64 32, !17, i64 40, !13, i64 48, !17, i64 56, !17, i64 64}
!43 = !{!42, !17, i64 40}
!44 = !{i32 8, !"cf-protection-branch", i32 1}
!45 = !{i32 8, !"cf-protection-return", i32 1}
!46 = !{i32 8, !"branch-target-enforcement", i32 1}
!47 = !{i32 8, !"sign-return-address", i32 1}
!48 = !{i32 4, !"probe-stack", !"inline-asm"}
