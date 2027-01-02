%struct.Tally = type { double, double, double }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.UiApp = type { %struct.Ui*, %struct.Paint*, %struct.CpuPainter*, %struct.GpuPainter*, %struct.Input*, i32, i32, i32, i32, i32, i1, i1, i1, %struct.nish_array*, %struct.nish_array* }
%struct.Input = type { %struct.Ui*, %struct.UiEvent*, %struct.Focus*, %struct.nish_array*, %struct.nish_array*, double, double, %struct.Sides*, double, double, %struct.UiNode*, i32, i1, %struct.UiNode* }
%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Layout*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.nish_array*, i32, i32, double, i1, %struct.UiEvent*, %struct.Routing*, %struct.Face*, %struct.TextLines*, %struct.nish_array*, %struct.Scope*, %struct.Signal$i32*, %struct.Signal$$Theme*, %struct.Ui* }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, %struct.NodeInput*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, %struct.Face*, %struct.Picture*, i32, i32, i32, i32, i32, i32, i32, i32, i32, double, double, i32, i32, i32, i32, i1, i1, i1, i1, i1, i1 }
%struct.Scroll = type { %struct.UiNode*, %struct.Signal$f64*, %struct.Signal$f64*, %struct.UiNode*, %struct.Axis*, %struct.Axis*, %struct.Handler*, double, double, double }
%struct.Row = type { %struct.Ui*, %struct.Signal$i32*, %struct.UiNode*, double }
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
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.VirtualList = type { %struct.UiNode*, %struct.Scroll*, %struct.Signal$i32*, %struct.nish_array*, %struct.Scope*, double, %struct.Heights*, double, i32, i32, i32, i32, i32, i32 }
%struct.Scope = type { %struct.Rt*, i32, i32 }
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
%struct.Paint = type { %struct.Ui*, %struct.DisplayList*, i32, i32, i32, i32, %struct.DisplayList*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Shape*, %struct.Shape*, double, double, double, double, double, double, i32, i32, i32, i32 }
%struct.CpuPainter = type { %struct.Framebuffer*, i32, i32, %struct.nish_array*, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, i32, i32, %struct.nish_array*, i32, i32, double, i32, i32, i32, i32, double, double, double, double, %struct.Outline*, %struct.Coverage*, %struct.Round*, %struct.Round* }
%struct.GpuPainter = type { %struct.nish_array*, double, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Coverage*, %struct.Outline*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1, i1, i1 }
%struct.GfxInput = type { %struct.StepInput*, double, %struct.nish_array*, %struct.nish_array*, double, double, double, double, %struct.GfxOrientation*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
%struct.StepInput = type { %struct.nish_array*, %struct.KeyState* }
%struct.GfxTouch = type { i32, i1, i1, i1, i32, i32, double, double }
%struct.GfxPad = type { i1, i32, %struct.nish_array* }
%struct.GfxOrientation = type { double, double, double, i32, i1 }
%struct.KeyState = type { double, double, double, %struct.nish_array*, %struct.nish_array*, i1, i1, i1 }
%struct.TermHeldKey = type { double, i32, i32, i32, i1 }
%struct.Level = type { i32, i32, i32, i32, i32 }
%struct.Kept = type { %struct.Picture*, i32, i32, i32, i32, i32 }
%struct.DisplayList = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.Framebuffer = type { i32, i32, %struct.nish_array*, i32 }
%struct.Round = type { double, double, double, double, double, double, double, double, i32, i32 }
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
@.str.5 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"and one that lifts nowhere leaves no glide\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c" pixels a millisecond: \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c" ms, \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c" pixels\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"the finger scrolled as far as it went\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"it goes on at the speed of the finger\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"and stays where it came to rest\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"it is at the same place at any time\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"and at the end, however many frames it takes\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"a view glides\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"until a finger goes down, and stays there\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"a clock that goes back does not stop it\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"or bring it further\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"a glide that comes to the end stops there\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"a swipe at the end neither glides nor asks for a frame\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"moves with no time between them have no speed\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"a finger is never faster than a finger\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"a second flick the same way goes on at both speeds\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"one the other way at its own\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"and so does one that is slow\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"or that waited on the way\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"or nearly did\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"a finger leaves the view around on its way\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"and a flick of the one inside has its own speed\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"a finger that comes up where it went down clicks\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a button under a finger is pressed\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"until the finger scrolls\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"and then it does not click\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"the view under the finger takes all of a drag it began\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"50 0\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"and one at its end leaves it to the one around it\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"50 70\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a view glides over a button\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"a finger that stops it does not press the button\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"or click it\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a second finger does not scroll\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"and the first one still does\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"a node that takes the moves keeps the finger\00" }, align 8
@nish_storage_1_GFX_APP = external global %struct.nish_array, align 8
@.str.44 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"the wheel scrolls in the frame that reads it\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"and that frame is the last\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"so does a key\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"a wheel at the end asks for nothing\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"a finger scrolls in the frame that reads it\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"and leaves nothing to draw when it waited\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a glide asks for the next frame\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"and stops asking once it is at rest\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"where the finger sent it\00" }, align 8
@llvm.global_ctors = appending global [1 x { i32, void ()*, i8* }] [{ i32, void ()*, i8* } { i32 101, void ()* @nish.round.init, i8* null }]
@.str.53 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a view in a row glides\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"until the row has another item\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a tap is one press and one click\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"1 1\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"and so is one within a frame\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"2 2\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"and a click of the mouse after them\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"3 3\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"no pointer is left where a finger was\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"a tap on a view that glides stops it\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"and presses and clicks nothing\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"0 0\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a tap beside it is a tap\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a flick within a frame clicks nothing\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"and scrolls as far as it went\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"and glides\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [53 x i8] } { i64 52, [53 x i8] c"a finger that landed and went within a frame scrolls\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"and clicks nothing\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"two taps within a frame click where each was\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"and so does one on a page\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"1 2\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"a finger held still and then let go leaves no glide\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a flick may be one move\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"in the frame in which it lifts\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"a flick goes as far in a frame each 8 ms\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"each 16 ms\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"and each 32 ms\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a write of the signal\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"the wheel\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a key\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a press of the mouse\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"Scroll.by, however little\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"Scroll.show of what is in view\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"a view with no height, which keeps its place\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a finger on the thumb, which it takes\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"ui_scroll_touch\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare double @floor(double)
declare double @ceil(double)
declare double @trunc(double)
declare noundef zeroext i1 @nish.gfxTakeRedraw() #1
declare noundef zeroext i1 @nish.gfxPushInput(i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.gfxPushWindowEvent(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare void @nish.Rt.constructor(%struct.Rt* noundef nonnull noalias align 8 dereferenceable(288) nocapture) #0
declare void @nish.Rt.addColumns(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Rt.addStore(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.claim(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef i32 @nish.Rt.freeListOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.Rt.node(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Rt.slotOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef i32 @nish.Rt.kindOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef i32 @nish.Rt.storeOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef i32 @nish.Rt.genOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare void @nish.Rt.adopt(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.canChange(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #3
declare noundef zeroext i1 @nish.Rt.computing(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #3
declare noundef zeroext i1 @nish.Rt.live(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Rt.link(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Rt.stamp(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.stamped(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef i32 @nish.Rt.takeLink(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #1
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
declare void @nish.Rt.begin(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #1
declare void @nish.Rt.end(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #0
declare noundef zeroext i1 @nish.Rt.track(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.writable(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #3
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
declare noundef i32 @nish.Rt.room(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #3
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
declare void @nish.UiApp.constructor(%struct.UiApp* noundef nonnull noalias align 8 dereferenceable(80) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef zeroext i1 @nish.UiApp.draw(%struct.UiApp* noundef nonnull align 8 dereferenceable(80) nocapture) #0
declare void @nish.UiApp.again(%struct.UiApp* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #0
declare void @nish.UiApp.route(%struct.UiApp* noundef nonnull align 8 dereferenceable(80) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.UiApp.isFingers(%struct.UiApp* noundef nonnull align 8 dereferenceable(80) nocapture, %struct.TermEvent* noundef nonnull readonly align 8 dereferenceable(80) nocapture, i1 noundef zeroext) #1
declare void @nish.UiApp.touches(%struct.UiApp* noundef nonnull readonly align 8 dereferenceable(80) nocapture, %struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #0
declare noundef double @nish.UiApp.stretchX(%struct.UiApp* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #3
declare noundef double @nish.UiApp.stretchY(%struct.UiApp* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #3
declare void @nish.UiApp.present(%struct.UiApp* noundef nonnull align 8 dereferenceable(80) nocapture) #0
declare noundef zeroext i1 @nish.UiApp.isForGpu(%struct.UiApp* noundef nonnull align 8 dereferenceable(80) nocapture, i32 noundef, i32 noundef) #1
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
declare noundef double @nish.UiNode.inset(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef double @nish.UiNode.edge(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.checked(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.pressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.text(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.child(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.topmost(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #4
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
declare noundef zeroext i1 @nish.UiNode.isFixed(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef double @nish.UiNode.x(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef double @nish.UiNode.y(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef double @nish.UiNode.w(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef double @nish.UiNode.h(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef i32 @nish.UiNode.glyphs(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef i8 @nish.UiNode.glyph(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef align 8 %struct.TextLines* @nish.UiNode.lines(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef) #0
declare noundef nonnull align 8 i8* @nish.UiNode.shown(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare void @nish.Scroll.constructor(%struct.Scroll* noundef nonnull noalias align 8 dereferenceable(80) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef double @nish.Scroll.endX(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #3
declare noundef double @nish.Scroll.endY(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #3
declare noundef zeroext i1 @nish.Scroll.by(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture, double noundef, double noundef) #0
declare void @nish.Scroll.show(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.Scroll.halt(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #1
declare void @nish.Scroll.tall(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture, double noundef) #0
declare void @nish.Scroll.fit(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #0
declare void @nish.Scroll.place(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #0
declare noundef nonnull align 8 dereferenceable(80) %struct.Scroll* @nish.scrollView(%struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Row.constructor(%struct.Row* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef nonnull align 8 dereferenceable(88) %struct.VirtualList* @nish.virtualList(%struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.Signal$i32* noundef nonnull align 8 dereferenceable(8), i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$i32* @nish.signal$i32(%struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare void @nish.Store$$Tally.constructor(%struct.Store$$Tally* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Tally.node(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Tally.computedI32(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Tally.computedF64(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Tally.computedBool(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Tally.computedStr(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Tally.spareText(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Tally.act(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Tally.effect(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(24), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Tally.mine(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Tally.repoint(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Tally.setCtxI32(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Tally.setCtxF64(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Tally.setCtxBool(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Tally.setCtxStr(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Tally.updateText(%struct.Store$$Tally* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Tally.update(%struct.Store$$Tally* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Tally$i32.make(%struct.Cells$$Tally$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Tally$i32.update(%struct.Cells$$Tally$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Tally$f64.make(%struct.Cells$$Tally$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(24), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Tally$f64.update(%struct.Cells$$Tally$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Tally$bool.make(%struct.Cells$$Tally$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(24), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Tally$bool.update(%struct.Cells$$Tally$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.TextBuf.constructor(%struct.TextBuf* noundef nonnull noalias align 8 dereferenceable(16) nocapture) #1
declare void @nish.TextBuf.clear(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.TextBuf.take(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.TextBuf.edited(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #3
declare void @nish.TextBuf.ensure(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TextBuf.fits(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare void @nish.TextBuf.poke(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8 noundef) #1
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
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.TextBuf.moveOut(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #1
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$i32.constructor(%struct.Ref$i32* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Ref$i32.live(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef i32 @nish.Ref$i32.get(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef i32 @nish.Ref$i32.peek(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$i32.dispose(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$f64.constructor(%struct.Ref$f64* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Ref$f64.live(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef double @nish.Ref$f64.get(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Ref$f64.peek(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i64, i64 } @nish.Ref$f64.read(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$f64.dispose(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$bool.constructor(%struct.Ref$bool* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Ref$bool.live(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef zeroext i1 @nish.Ref$bool.get(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.peek(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$bool.read(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.dispose(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Signal$i32.constructor(%struct.Signal$i32* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef i32 @nish.Signal$i32.get(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef i32 @nish.Signal$i32.peek(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef zeroext i1 @nish.Signal$i32.set(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Signal$i32.dispose(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.VirtualList.constructor(%struct.VirtualList* noundef nonnull noalias align 8 dereferenceable(88) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.Signal$i32* noundef nonnull align 8 dereferenceable(8), i32 noundef, i1 noundef zeroext, i32 noundef) #0
declare noundef i32 @nish.VirtualList.first(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture) #3
declare noundef i32 @nish.VirtualList.last(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture) #3
declare void @nish.VirtualList.scrollToIndex(%struct.VirtualList* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef) #0
declare void @nish.VirtualList.aim(%struct.VirtualList* noundef nonnull align 8 dereferenceable(88) nocapture) #0
declare noundef i32 @nish.VirtualList.items(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef) #3
declare noundef double @nish.VirtualList.startOf(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef) #4
declare noundef i32 @nish.VirtualList.rowAt(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture, double noundef, i32 noundef) #4
declare void @nish.VirtualList.place(%struct.VirtualList* noundef nonnull align 8 dereferenceable(88) nocapture) #0
declare noundef i32 @nish.VirtualList.need(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef) #4
declare void @nish.VirtualList.grow(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.VirtualList.sort(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture) #0
declare void @nish.VirtualList.point(%struct.VirtualList* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.VirtualList.measure(%struct.VirtualList* noundef nonnull align 8 dereferenceable(88) nocapture) #0
declare void @nish.Scope.constructor(%struct.Scope* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288)) #1
declare noundef zeroext i1 @nish.Scope.enter(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.Scope.leave(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Scope.dispose(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Heights.constructor(%struct.Heights* noundef nonnull noalias align 8 dereferenceable(24) nocapture, double noundef) #1
declare noundef double @nish.Heights.at(%struct.Heights* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef) #4
declare noundef i32 @nish.Heights.find(%struct.Heights* noundef nonnull readonly align 8 dereferenceable(24) nocapture, double noundef, i32 noundef) #4
declare noundef zeroext i1 @nish.Heights.put(%struct.Heights* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, double noundef) #0
declare void @nish.Signal$f64.constructor(%struct.Signal$f64* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef double @nish.Signal$f64.get(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef double @nish.Signal$f64.peek(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef zeroext i1 @nish.Signal$f64.set(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture, double noundef) #0
declare noundef zeroext i1 @nish.Signal$f64.dispose(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Axis.constructor(%struct.Axis* noundef nonnull noalias align 8 dereferenceable(104) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #0
declare noundef double @nish.Axis.near(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #3
declare noundef double @nish.Axis.now(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture) #3
declare noundef zeroext i1 @nish.Axis.canGo(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #3
declare noundef zeroext i1 @nish.Axis.go(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #0
declare void @nish.Axis.mark(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Axis.grab(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef) #1
declare void @nish.Axis.follow(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #0
declare void @nish.Axis.launch(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef) #1
declare void @nish.Axis.carry(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef) #0
declare noundef zeroext i1 @nish.Axis.coast(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef) #0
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
declare void @nish.TextLines.expect(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.TextLines.add(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare void @nish.TextLines.drop(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture) #0
declare noundef zeroext i1 @nish.TextLines.breaks(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextLines.after(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #3
declare noundef i32 @nish.TextLines.line(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, double noundef) #1
declare noundef i32 @nish.TextLines.narrowest(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #4
declare noundef i32 @nish.TextLines.tail(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #4
declare void @nish.TextLines.show(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare void @nish.TextLines.cut(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, double noundef) #0
declare void @nish.Font.constructor(%struct.Font* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #1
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
declare noundef nonnull align 8 i8* @nish.Font.open(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef align 8 %struct.Table* @nish.Font.table(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.openMap(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Font.openGpos(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef i32 @nish.Font.language(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Font.openLookup(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.openKern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #1
declare noundef i32 @nish.Font.entry(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8) #3
declare void @nish.Outline.clear(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #1
declare noundef double @nish.Outline.x(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare noundef double @nish.Outline.y(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Outline.isOn(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare noundef i32 @nish.Outline.end(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare void @nish.Outline.point(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef i32 @nish.Outline.flag(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare void @nish.Outline.place(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef) #1
declare void @nish.Outline.close(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare void @nish.Table.constructor(%struct.Table* noundef nonnull noalias align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Signal$bool.constructor(%struct.Signal$bool* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef zeroext i1 @nish.Signal$bool.get(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef zeroext i1 @nish.Signal$bool.peek(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef zeroext i1 @nish.Signal$bool.set(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Signal$bool.dispose(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.GlyphAtlas.constructor(%struct.GlyphAtlas* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72), double noundef) #1
declare noundef double @nish.GlyphAtlas.size(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #3
declare noundef i32 @nish.GlyphAtlas.rows(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #3
declare noundef i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.x(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.y(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.width(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.height(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.left(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.top(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare void @nish.GlyphAtlas.clean(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture) #1
declare void @nish.GlyphAtlas.reset(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, double noundef) #0
declare void @nish.GlyphAtlas.blank(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #1
declare noundef i32 @nish.GlyphAtlas.room(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.shelf(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.GlyphAtlas.strip(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.GlyphAtlas.copy(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.put(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Coverage.at(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #3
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
declare noundef double @nish.Dirty.tall(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef zeroext i1 @nish.Dirty.settle(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Dirty.layout(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Dirty.repaint(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture) #0
declare void @nish.Layout.constructor(%struct.Layout* noundef nonnull noalias align 8 dereferenceable(168) nocapture) #1
declare noundef i32 @nish.Layout.add(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef double @nish.Layout.length(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.put(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef i32 @nish.Layout.choice(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.choose(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isSeen(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.isFixed(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.isApart(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare void @nish.Layout.resize(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.box(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Layout.forget(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef zeroext i1 @nish.Layout.isLaidOut(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.isDone(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare void @nish.Layout.begin(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare void @nish.Layout.run(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare void @nish.Layout.shift(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.inside(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef double @nish.Layout.tall(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef double @nish.Layout.got(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Layout.keep(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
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
declare noundef nonnull align 8 dereferenceable(96) %struct.Frame* @nish.Layout.enter(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare void @nish.Layout.leave(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare noundef double @nish.Layout.widthIn(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #1
declare noundef double @nish.Layout.fit(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #1
declare noundef double @nish.Layout.byRatio(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #3
declare noundef double @nish.Layout.contentHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #1
declare noundef double @nish.Layout.heightAt(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, double noundef, i1 noundef zeroext) #1
declare void @nish.Layout.answerWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #1
declare void @nish.Layout.answerHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef, double noundef) #0
declare void @nish.Layout.drain(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.Layout.advance(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.Layout.ask(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef) #0
declare noundef double @nish.Layout.imageHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #3
declare noundef double @nish.Layout.imageWidth(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #3
declare void @nish.Layout.sumWidths(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.Layout.sumColumns(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef double @nish.Layout.share(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef double @nish.Layout.givenHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #3
declare void @nish.Layout.flow(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef zeroext i1 @nish.Layout.sizeItems(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare noundef double @nish.Layout.itemWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef zeroext i1 @nish.Layout.sizeItem(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef double @nish.Layout.within(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #3
declare noundef double @nish.Layout.leastOf(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef double @nish.Layout.lineLimit(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #3
declare void @nish.Layout.breakLines(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.endLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Layout.lineEnd(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.flexLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Layout.flexLine(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef double @nish.Layout.weight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #3
declare noundef zeroext i1 @nish.Layout.sizeAcross(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef double @nish.Layout.itemHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef zeroext i1 @nish.Layout.isOnBaseline(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #3
declare noundef zeroext i1 @nish.Layout.isFirm(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #3
declare void @nish.Layout.findShared(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef double @nish.Layout.sizeLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.spread(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, i32 noundef, i1 noundef zeroext) #1
declare void @nish.Layout.alignLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext, double noundef) #0
declare void @nish.Layout.alignMain(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare void @nish.Layout.alignCross(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #0
declare noundef double @nish.Layout.offset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, i1 noundef zeroext) #2
declare void @nish.Layout.findBaseline(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.settleAll(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.settle(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Layout.settleAbsolute(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare void @nish.Layout.sizeApart(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef double @nish.Layout.between(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #3
declare noundef double @nish.Layout.absoluteAt(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #1
declare void @nish.Layout.sizeTop(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Layout.snapAll(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare void @nish.Layout.snap(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #1
declare noundef double @nish.Layout.snapped(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, double noundef) #3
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
declare noundef zeroext i1 @nish.Store$$Binding$i32.mine(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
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
declare noundef zeroext i1 @nish.Store$$Binding$f64.mine(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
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
declare noundef zeroext i1 @nish.Store$$Binding$bool.mine(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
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
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.mine(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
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
declare void @nish.Signal$$Theme.constructor(%struct.Signal$$Theme* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$$Theme* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Signal$$Theme.get(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Signal$$Theme.peek(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef zeroext i1 @nish.Signal$$Theme.set(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture, %struct.Theme* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Signal$$Theme.dispose(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Ref$$Theme.constructor(%struct.Ref$$Theme* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.Theme* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef zeroext i1 @nish.Ref$$Theme.live(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Ref$$Theme.get(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Ref$$Theme.peek(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$Theme.en$Stale* @nish.Ref$$Theme.read(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$Theme.dispose(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Theme.constructor(%struct.Theme* noundef nonnull noalias align 8 dereferenceable(184) nocapture) #1
declare noundef i32 @nish.Theme.spacing(%struct.Theme* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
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
declare noundef zeroext i1 @nish.Pace.isAway(%struct.Pace* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #3
declare void @nish.Pace.move(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.Pace.lift(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare noundef zeroext i1 @nish.Pace.isAlong(%struct.Pace* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #3
declare void @nish.Pace.keep(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.box(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.of(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef zeroext i1 @nish.Sides.has(%struct.Sides* noundef nonnull readonly align 8 dereferenceable(32) nocapture, double noundef, double noundef) #3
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
declare void @nish.TermEvent.constructor(%struct.TermEvent* noundef nonnull noalias align 8 dereferenceable(80) nocapture, i32 noundef) #1
declare void @nish.Paint.constructor(%struct.Paint* noundef nonnull noalias align 8 dereferenceable(168) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #1
declare void @nish.Paint.update(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare noundef i32 @nish.Paint.damageLeft(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef i32 @nish.Paint.damageTop(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef i32 @nish.Paint.damageRight(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef i32 @nish.Paint.damageBottom(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare void @nish.Paint.walk(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare noundef i32 @nish.Paint.spanStart(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef i32 @nish.Paint.spanLength(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef i32 @nish.Paint.edge(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.Paint.side(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.Paint.word(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Paint.setWord(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef align 8 %struct.UiNode* @nish.Paint.unstack(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture) #1
declare void @nish.Paint.span(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Paint.whole(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.Paint.hurt(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.Paint.hurtNode(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Paint.isHurt(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, double noundef, double noundef, double noundef, double noundef) #4
declare noundef zeroext i1 @nish.Paint.isAtHome(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #4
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
declare noundef i32 @nish.CpuPainter.pixel(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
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
declare noundef double @nish.CpuPainter.through(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, double noundef, double noundef) #4
declare void @nish.CpuPainter.blend(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef i32 @nish.CpuPainter.place(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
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
declare noundef double @nish.CpuPainter.inkIn(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, double noundef, double noundef) #3
declare void @nish.CpuPainter.drawImage(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.CpuPainter.sample(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, double noundef, double noundef) #1
declare void @nish.CpuPainter.take(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, double noundef, double noundef, double noundef) #1
declare void @nish.GpuPainter.constructor(%struct.GpuPainter* noundef nonnull noalias align 8 dereferenceable(168) nocapture) #1
declare noundef zeroext i1 @nish.GpuPainter.isReady(%struct.GpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture) #3
declare noundef zeroext i1 @nish.GpuPainter.resize(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.GpuPainter.forget(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare noundef zeroext i1 @nish.GpuPainter.draw(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.GpuPainter.repaint(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare noundef zeroext i1 @nish.GpuPainter.begin(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.GpuPainter.end(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.GpuPainter.run(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GpuPainter.quad(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, double noundef, double noundef, double noundef) #1
declare noundef i32 @nish.GpuPainter.cell(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.GpuPainter.four(%struct.GpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.GpuPainter.dye(%struct.GpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GpuPainter.shape(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare void @nish.GpuPainter.fill(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.GpuPainter.border(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.GpuPainter.gradient(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.GpuPainter.shadow(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.GpuPainter.arc(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.GpuPainter.extra(%struct.GpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.GpuPainter.pushClip(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare void @nish.GpuPainter.popClip(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare void @nish.GpuPainter.pushOpacity(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, double noundef) #1
declare void @nish.GpuPainter.popOpacity(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare noundef i32 @nish.GpuPainter.stage(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.GpuPainter.inks(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare noundef i32 @nish.GpuPainter.place(%struct.GpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96)) #0
declare void @nish.GpuPainter.send(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.GpuPainter.copy(%struct.GpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.GpuPainter.glyphs(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.GpuPainter.glyphRun(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, %struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare noundef zeroext i1 @nish.GpuPainter.loose(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.GpuPainter.image(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.GpuPainter.closeBatch(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef i32 @nish.GpuPainter.keep(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Picture* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef i32 @nish.GpuPainter.entry(%struct.GpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Picture* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GpuPainter.own(%struct.GpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Picture* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef i32 @nish.GpuPainter.stale(%struct.GpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture) #3
declare void @nish.GpuPainter.empty(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare void @nish.GpuPainter.claim(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.GpuPainter.fetch(%struct.GpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Kept* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.Picture* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare void @nish.GfxInput.constructor(%struct.GfxInput* noundef nonnull noalias align 8 dereferenceable(128) nocapture) #1
declare noundef zeroext i1 @nish.GfxInput.isDown(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.GfxInput.isKeyDown(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.GfxInput.wasKeyPressed(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef) #3
declare noundef align 8 %struct.GfxPad* @nish.GfxInput.pad(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef) #3
declare noundef align 8 %struct.GfxTouch* @nish.GfxInput.touch(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef) #3
declare noundef i32 @nish.GfxInput.touchCount(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #4
declare void @nish.StepInput.constructor(%struct.StepInput* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.KeyState* noundef nonnull align 8 dereferenceable(48)) #1
declare noundef zeroext i1 @nish.StepInput.isDown(%struct.StepInput* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.GfxTouch.constructor(%struct.GfxTouch* noundef nonnull noalias align 8 dereferenceable(32) nocapture) #1
declare void @nish.GfxPad.constructor(%struct.GfxPad* noundef nonnull noalias align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.GfxPad.isDown(%struct.GfxPad* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #3
declare noundef double @nish.GfxPad.axis(%struct.GfxPad* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #3
declare void @nish.GfxOrientation.constructor(%struct.GfxOrientation* noundef nonnull noalias align 8 dereferenceable(32) nocapture) #1
declare void @nish.KeyState.constructor(%struct.KeyState* noundef nonnull noalias align 8 dereferenceable(48) nocapture) #1
declare noundef zeroext i1 @nish.KeyState.isDown(%struct.KeyState* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.KeyState.apply(%struct.KeyState* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, double noundef) #0
declare void @nish.KeyState.delivered(%struct.KeyState* noundef nonnull align 8 dereferenceable(48) nocapture, double noundef) #1
declare noundef double @nish.KeyState.deliveredAgoMs(%struct.KeyState* noundef nonnull readonly align 8 dereferenceable(48) nocapture, double noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.KeyState.tick(%struct.KeyState* noundef nonnull align 8 dereferenceable(48) nocapture, double noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.KeyState.releaseDue(%struct.KeyState* noundef nonnull align 8 dereferenceable(48) nocapture, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #0
declare noundef zeroext i1 @nish.KeyState.press(%struct.KeyState* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.TermEvent* noundef nonnull align 8 dereferenceable(80) nocapture, double noundef) #0
declare void @nish.KeyState.release(%struct.KeyState* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.TermHeldKey* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef align 8 %struct.TermHeldKey* @nish.KeyState.find(%struct.KeyState* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare void @nish.KeyState.remove(%struct.KeyState* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.TermHeldKey* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.TermHeldKey.constructor(%struct.TermHeldKey* noundef nonnull noalias align 8 dereferenceable(24) nocapture, i32 noundef, double noundef, i32 noundef, i32 noundef) #1
declare void @nish.DisplayList.clear(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture) #1
declare noundef double @nish.DisplayList.num(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.DisplayList.colour(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.DisplayList.kind(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #3
declare noundef align 8 %struct.Picture* @nish.DisplayList.picture(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #3
declare noundef align 8 %struct.Face* @nish.DisplayList.face(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #3
declare noundef i8 @nish.DisplayList.byte(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #3
declare void @nish.DisplayList.fill(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, i32 noundef) #1
declare void @nish.DisplayList.border(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef, i32 noundef) #1
declare void @nish.DisplayList.gradient(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef) #1
declare noundef zeroext i1 @nish.DisplayList.stop(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, double noundef, i32 noundef) #1
declare void @nish.DisplayList.shadow(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, i32 noundef) #1
declare void @nish.DisplayList.arc(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, double noundef, double noundef, double noundef, double noundef, double noundef, double noundef, i32 noundef) #1
declare void @nish.DisplayList.glyphs(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, double noundef, double noundef, double noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.DisplayList.typeset(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, double noundef, double noundef, double noundef, i32 noundef, %struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #0
declare void @nish.DisplayList.run(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, double noundef, double noundef, double noundef, i32 noundef) #1
declare void @nish.DisplayList.glyph(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, i8 noundef) #1
declare void @nish.DisplayList.image(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.Picture* noundef nonnull align 8 dereferenceable(24)) #1
declare void @nish.DisplayList.pushClip(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #1
declare void @nish.DisplayList.popClip(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture) #1
declare void @nish.DisplayList.pushOpacity(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, double noundef) #1
declare void @nish.DisplayList.popOpacity(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture) #1
declare void @nish.DisplayList.move(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.DisplayList.append(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.DisplayList.same(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, i32 noundef) #4
declare void @nish.DisplayList.cut(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.DisplayList.retype(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.DisplayList.put(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare void @nish.DisplayList.dye(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.DisplayList.add(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare noundef i32 @nish.DisplayList.shape(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, i32 noundef, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #1
declare void @nish.Framebuffer.constructor(%struct.Framebuffer* noundef nonnull noalias align 8 dereferenceable(24) nocapture) #1
declare noundef i32 @nish.Framebuffer.pixelWidth(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef i32 @nish.Framebuffer.pixelHeight(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.Framebuffer.pixelData(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.nish_result.void.str* @nish.Framebuffer.tryResize(%struct.Framebuffer* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Framebuffer.hold(%struct.Framebuffer* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef) #0
declare void @nish.Framebuffer.set(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Framebuffer.get(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Framebuffer.fill(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef) #1
declare void @nish.Framebuffer.clear(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare void @nish.Round.load(%struct.Round* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #1
declare void @nish.Round.inside(%struct.Round* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare noundef zeroext i1 @nish.Round.isEmpty(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #3
declare noundef zeroext i1 @nish.Round.isSharp(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #3
declare noundef double @nish.Round.coverage(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef, double noundef) #3
declare void @nish.Round.span(%struct.Round* noundef nonnull align 8 dereferenceable(72) nocapture, double noundef, i32 noundef, i32 noundef) #1
declare noundef double @nish.Round.leftAt(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef) #3
declare noundef double @nish.Round.rightAt(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef) #3
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare double @nish_floor(double) #2
declare void @nish_round_init(double (double)*, double (double)*, double (double)*) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #1
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1
declare void @nish_panic_index(i64 noundef, i64 noundef) #6
declare void @nish_panic_div(i1 noundef zeroext) #6
declare double @llvm.fabs.f64(double) #2
declare double @llvm.copysign.f64(double, double) #2
declare i32 @llvm.fptosi.sat.i32.f64(double) #2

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

define hidden void @click(%struct.Tally* noundef nonnull align 8 dereferenceable(24) nocapture %t) #1 {
entry:
  %0 = getelementptr inbounds %struct.Tally, %struct.Tally* %t, i32 0, i32 0
  %1 = load double, double* %0, align 8, !tbaa !15
  %2 = fadd double %1, 0x3FF0000000000000
  store double %2, double* %0, align 8, !tbaa !15
  ret void
}

define hidden void @down(%struct.Tally* noundef nonnull align 8 dereferenceable(24) nocapture %t) #1 {
entry:
  %0 = getelementptr inbounds %struct.Tally, %struct.Tally* %t, i32 0, i32 1
  %1 = load double, double* %0, align 8, !tbaa !16
  %2 = fadd double %1, 0x3FF0000000000000
  store double %2, double* %0, align 8, !tbaa !16
  ret void
}

define hidden void @move(%struct.Tally* noundef nonnull align 8 dereferenceable(24) nocapture %t) #1 {
entry:
  %0 = getelementptr inbounds %struct.Tally, %struct.Tally* %t, i32 0, i32 2
  %1 = load double, double* %0, align 8, !tbaa !17
  %2 = fadd double %1, 0x3FF0000000000000
  store double %2, double* %0, align 8, !tbaa !17
  ret void
}

define internal noundef nonnull align 8 dereferenceable(80) %struct.Scroll* @view(%struct.Ui* noundef nonnull align 8 dereferenceable(160) %ui, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %child, i32 noundef %h) #0 {
entry:
  %s.addr = alloca %struct.Scroll*, align 8
  %0 = call %struct.Scroll* @nish.scrollView(%struct.Ui* %ui, %struct.UiNode* %child)
  store %struct.Scroll* %0, %struct.Scroll** %s.addr, align 8
  %1 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %2 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %1, i32 0, i32 0
  %3 = load %struct.UiNode*, %struct.UiNode** %2, align 8, !tbaa !20
  %4 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %3, i32 %h)
  %5 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  ret %struct.Scroll* %5
}

define internal noundef double @swipe(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture %input, double noundef %from, double noundef %to, double noundef %start, double noundef %ms) #0 {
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

define internal noundef double @settle(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture %input, double noundef %start, double noundef %ms) #0 {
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
  %10 = load %struct.Ui*, %struct.Ui** %9, align 8, !tbaa !24
  %11 = getelementptr inbounds %struct.Ui, %struct.Ui* %10, i32 0, i32 1
  %12 = load %struct.Dirty*, %struct.Dirty** %11, align 8, !tbaa !26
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

define internal noundef zeroext i1 @isNear(double noundef %v, double noundef %wanted) #2 {
entry:
  %0 = fsub double %v, %wanted
  %1 = call double @llvm.fabs.f64(double %0)
  %2 = fmul double %wanted, 0x3F947AE147AE147B
  %3 = fcmp ole double %1, %2
  ret i1 %3
}

define internal void @drags(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %s.addr = alloca %struct.Scroll*, align 8
  %input.addr = alloca %struct.Input*, align 8
  %y.addr = alloca double, align 8
  %from.addr = alloca double, align 8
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
  %10 = call i8* @nish_alloc_struct(i64 104)
  %11 = bitcast i8* %10 to %struct.Input*
  %12 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %11, %struct.Ui* %12)
  store %struct.Input* %11, %struct.Input** %input.addr, align 8
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = getelementptr inbounds %struct.Ui, %struct.Ui* %13, i32 0, i32 1
  %15 = load %struct.Dirty*, %struct.Dirty** %14, align 8, !tbaa !26
  call void @nish.Dirty.frame(%struct.Dirty* %15)
  %16 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %16, i32 1, double 0x4049000000000000, double 0x4062C00000000000, i32 1, double 0x0000000000000000)
  %17 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %17, i32 1, double 0x4049000000000000, double 0x4062200000000000, i32 4, double 0x4024000000000000)
  %18 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %19 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %18, i32 0, i32 2
  %20 = load %struct.Signal$f64*, %struct.Signal$f64** %19, align 8, !tbaa !27
  %21 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %20)
  %22 = fcmp oeq double %21, 0x0000000000000000
  %23 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [43 x i8] }* @.str.0 to i8*), i1 %22)
  %24 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %24, i32 1, double 0x4049000000000000, double 0x4059000000000000, i32 4, double 0x4034000000000000)
  %25 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %26 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %25, i32 0, i32 2
  %27 = load %struct.Signal$f64*, %struct.Signal$f64** %26, align 8, !tbaa !27
  %28 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %27)
  %29 = fcmp oeq double %28, 0x4049000000000000
  %30 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [53 x i8] }* @.str.1 to i8*), i1 %29)
  %31 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %31, i32 1, double 0x4049000000000000, double 0x405E000000000000, i32 4, double 0x403E000000000000)
  %32 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %33 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %32, i32 0, i32 2
  %34 = load %struct.Signal$f64*, %struct.Signal$f64** %33, align 8, !tbaa !27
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
  %44 = load %struct.Signal$f64*, %struct.Signal$f64** %43, align 8, !tbaa !27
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
  %56 = load %struct.Dirty*, %struct.Dirty** %55, align 8, !tbaa !26
  call void @nish.Dirty.frame(%struct.Dirty* %56)
  %57 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %58 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %57, i32 0, i32 2
  %59 = load %struct.Signal$f64*, %struct.Signal$f64** %58, align 8, !tbaa !27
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
  %69 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %70 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %69, i32 0, i32 2
  %71 = load %struct.Signal$f64*, %struct.Signal$f64** %70, align 8, !tbaa !27
  %72 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %71, double 0x408F400000000000)
  %73 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %74 = call double @swipe(%struct.Input* %73, double 0x4059000000000000, double 0x4056800000000000, double 0x4085E00000000000, double 0x4024000000000000)
  %75 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %76 = call double @settle(%struct.Input* %75, double 0x4089000000000000, double 0x4030000000000000)
  %77 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %77, i32 1, double 0x4049000000000000, double 0x4059000000000000, i32 1, double 0x409F400000000000)
  %78 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %78, i32 1, double 0x4049000000000000, double 0x4054000000000000, i32 4, double 0x409F680000000000)
  %79 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %80 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %79, i32 0, i32 2
  %81 = load %struct.Signal$f64*, %struct.Signal$f64** %80, align 8, !tbaa !27
  %82 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %81)
  store double %82, double* %from.addr, align 8
  %83 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %83, i32 1, double 0x4049000000000000, double 0xFFF8000000000000, i32 3, double 0x409F900000000000)
  %84 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %85 = call i1 @nish.Input.tick(%struct.Input* %84, double 0x409FB80000000000)
  %86 = xor i1 %85, true
  br i1 %86, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %87 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %88 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %87, i32 0, i32 2
  %89 = load %struct.Signal$f64*, %struct.Signal$f64** %88, align 8, !tbaa !27
  %90 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %89)
  %91 = load double, double* %from.addr, align 8
  %92 = fcmp oeq double %90, %91
  br label %land.end.2

land.end.2:
  %93 = phi i1 [ false, %land.end.1 ], [ %92, %land.rhs.2 ]
  %94 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [43 x i8] }* @.str.5 to i8*), i1 %93)
  ret void
}

define internal void @glide(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, double noundef %speed, double noundef %time, double noundef %way) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %s.addr = alloca %struct.Scroll*, align 8
  %input.addr = alloca %struct.Input*, align 8
  %far.addr = alloca double, align 8
  %up.addr = alloca double, align 8
  %took.addr = alloca double, align 8
  %went.addr = alloca double, align 8
  %isRight.addr = alloca i1, align 1
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Ui* @nish.makeUi(%struct.Rt* %2)
  store %struct.Ui* %3, %struct.Ui** %ui.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %4, i32 200, i32 600, double 0x3FF0000000000000)
  %5 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %7 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %6)
  %8 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %7, i32 100000)
  %9 = call %struct.Scroll* @view(%struct.Ui* %5, %struct.UiNode* %8, i32 600)
  store %struct.Scroll* %9, %struct.Scroll** %s.addr, align 8
  %10 = call i8* @nish_alloc_struct(i64 104)
  %11 = bitcast i8* %10 to %struct.Input*
  %12 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %11, %struct.Ui* %12)
  store %struct.Input* %11, %struct.Input** %input.addr, align 8
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = getelementptr inbounds %struct.Ui, %struct.Ui* %13, i32 0, i32 1
  %15 = load %struct.Dirty*, %struct.Dirty** %14, align 8, !tbaa !26
  call void @nish.Dirty.frame(%struct.Dirty* %15)
  %16 = fmul double 0x4059000000000000, %speed
  store double %16, double* %far.addr, align 8
  %17 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %18 = load double, double* %far.addr, align 8
  %19 = fsub double 0x4081300000000000, %18
  %20 = call double @swipe(%struct.Input* %17, double 0x4081300000000000, double %19, double 0x0000000000000000, double 0x4024000000000000)
  store double %20, double* %up.addr, align 8
  %21 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %22 = load double, double* %up.addr, align 8
  %23 = call double @settle(%struct.Input* %21, double %22, double 0x3FF0000000000000)
  store double %23, double* %took.addr, align 8
  %24 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %25 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %24, i32 0, i32 2
  %26 = load %struct.Signal$f64*, %struct.Signal$f64** %25, align 8, !tbaa !27
  %27 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %26)
  %28 = load double, double* %far.addr, align 8
  %29 = fsub double %27, %28
  store double %29, double* %went.addr, align 8
  %30 = load double, double* %took.addr, align 8
  %31 = call i1 @isNear(double %30, double %time)
  br i1 %31, label %land.rhs, label %land.end

land.rhs:
  %32 = load double, double* %went.addr, align 8
  %33 = call i1 @isNear(double %32, double %way)
  br label %land.end

land.end:
  %34 = phi i1 [ false, %entry ], [ %33, %land.rhs ]
  store i1 %34, i1* %isRight.addr, align 1
  %35 = call i8* @nish_str_from_f64(double %speed)
  %36 = call i8* @nish_str_concat(i8* %35, i8* bitcast ({ i64, [24 x i8] }* @.str.6 to i8*))
  %37 = call i8* @nish_str_from_f64(double %time)
  %38 = call i8* @nish_str_concat(i8* %36, i8* %37)
  %39 = call i8* @nish_str_concat(i8* %38, i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*))
  %40 = call i8* @nish_str_from_f64(double %way)
  %41 = call i8* @nish_str_concat(i8* %39, i8* %40)
  %42 = call i8* @nish_str_concat(i8* %41, i8* bitcast ({ i64, [8 x i8] }* @.str.8 to i8*))
  %43 = load i1, i1* %isRight.addr, align 1
  %44 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* %42, i1 %43)
  ret void
}

define internal void @curve(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  call void @glide(%struct.Suite* %t, double 0x3FE0000000000000, double 0x4074D00000000000, double 0x404D000000000000)
  call void @glide(%struct.Suite* %t, double 0x3FF0000000000000, double 0x4081580000000000, double 0x4068400000000000)
  call void @glide(%struct.Suite* %t, double 0x4000000000000000, double 0x408CE80000000000, double 0x4084380000000000)
  call void @glide(%struct.Suite* %t, double 0x4014000000000000, double 0x409C600000000000, double 0x40A8D40000000000)
  ret void
}

define internal void @glides(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %s.addr = alloca %struct.Scroll*, align 8
  %input.addr = alloca %struct.Input*, align 8
  %up.addr = alloca double, align 8
  %first.addr = alloca double, align 8
  %half.addr = alloca double, align 8
  %far.addr = alloca double, align 8
  %again.addr = alloca double, align 8
  %i.addr = alloca i32, align 4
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
  %10 = call i8* @nish_alloc_struct(i64 104)
  %11 = bitcast i8* %10 to %struct.Input*
  %12 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %11, %struct.Ui* %12)
  store %struct.Input* %11, %struct.Input** %input.addr, align 8
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = getelementptr inbounds %struct.Ui, %struct.Ui* %13, i32 0, i32 1
  %15 = load %struct.Dirty*, %struct.Dirty** %14, align 8, !tbaa !26
  call void @nish.Dirty.frame(%struct.Dirty* %15)
  %16 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %17 = call double @swipe(%struct.Input* %16, double 0x4062C00000000000, double 0x4049000000000000, double 0x0000000000000000, double 0x4024000000000000)
  store double %17, double* %up.addr, align 8
  %18 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %19 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %18, i32 0, i32 2
  %20 = load %struct.Signal$f64*, %struct.Signal$f64** %19, align 8, !tbaa !27
  %21 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %20)
  %22 = fcmp oeq double %21, 0x4059000000000000
  %23 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.9 to i8*), i1 %22)
  %24 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %25 = load double, double* %up.addr, align 8
  %26 = fadd double %25, 0x4024000000000000
  %27 = call i1 @nish.Input.tick(%struct.Input* %24, double %26)
  %28 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %29 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %28, i32 0, i32 2
  %30 = load %struct.Signal$f64*, %struct.Signal$f64** %29, align 8, !tbaa !27
  %31 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %30)
  %32 = fsub double %31, 0x4059000000000000
  store double %32, double* %first.addr, align 8
  %33 = load double, double* %first.addr, align 8
  %34 = fcmp ogt double %33, 0x4023000000000000
  br i1 %34, label %land.rhs, label %land.end

land.rhs:
  %35 = load double, double* %first.addr, align 8
  %36 = fcmp olt double %35, 0x4024000000000000
  br label %land.end

land.end:
  %37 = phi i1 [ false, %entry ], [ %36, %land.rhs ]
  %38 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.10 to i8*), i1 %37)
  %39 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %40 = load double, double* %up.addr, align 8
  %41 = fadd double %40, 0x4069000000000000
  %42 = call i1 @nish.Input.tick(%struct.Input* %39, double %41)
  %43 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %44 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %43, i32 0, i32 2
  %45 = load %struct.Signal$f64*, %struct.Signal$f64** %44, align 8, !tbaa !27
  %46 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %45)
  store double %46, double* %half.addr, align 8
  %47 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %48 = load double, double* %up.addr, align 8
  %49 = fadd double %48, 0x4069000000000000
  %50 = fdiv double 0x408F400000000000, 0x404E000000000000
  %51 = call double @settle(%struct.Input* %47, double %49, double %50)
  %52 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %53 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %52, i32 0, i32 2
  %54 = load %struct.Signal$f64*, %struct.Signal$f64** %53, align 8, !tbaa !27
  %55 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %54)
  store double %55, double* %far.addr, align 8
  %56 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %57 = load double, double* %up.addr, align 8
  %58 = fadd double %57, 0x40B3880000000000
  %59 = call i1 @nish.Input.tick(%struct.Input* %56, double %58)
  %60 = xor i1 %59, true
  br i1 %60, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %61 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %62 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %61, i32 0, i32 2
  %63 = load %struct.Signal$f64*, %struct.Signal$f64** %62, align 8, !tbaa !27
  %64 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %63)
  %65 = load double, double* %far.addr, align 8
  %66 = fcmp oeq double %64, %65
  br label %land.end.1

land.end.1:
  %67 = phi i1 [ false, %land.end ], [ %66, %land.rhs.1 ]
  %68 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.11 to i8*), i1 %67)
  %69 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %70 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %69, i32 0, i32 2
  %71 = load %struct.Signal$f64*, %struct.Signal$f64** %70, align 8, !tbaa !27
  %72 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %71, double 0x0000000000000000)
  %73 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %74 = call double @swipe(%struct.Input* %73, double 0x4062C00000000000, double 0x4049000000000000, double 0x40C3880000000000, double 0x4024000000000000)
  store double %74, double* %again.addr, align 8
  store i32 1, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %75 = load i32, i32* %i.addr, align 4
  %76 = icmp sle i32 %75, 48
  br i1 %76, label %for.body, label %for.end

for.body:
  %77 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %78 = load double, double* %again.addr, align 8
  %79 = load i32, i32* %i.addr, align 4
  %80 = sitofp i32 %79 to double
  %81 = fmul double %80, 0x408F400000000000
  %82 = fdiv double %81, 0x406E000000000000
  %83 = fadd double %78, %82
  %84 = call i1 @nish.Input.tick(%struct.Input* %77, double %83)
  br label %for.inc

for.inc:
  %85 = load i32, i32* %i.addr, align 4
  %86 = add nsw i32 %85, 1
  store i32 %86, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %87 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %88 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %87, i32 0, i32 2
  %89 = load %struct.Signal$f64*, %struct.Signal$f64** %88, align 8, !tbaa !27
  %90 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %89)
  %91 = load double, double* %half.addr, align 8
  %92 = fsub double %90, %91
  %93 = call double @llvm.fabs.f64(double %92)
  %94 = fcmp olt double %93, 0x3F50624DD2F1A9FC
  %95 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.12 to i8*), i1 %94)
  %96 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %97 = load double, double* %again.addr, align 8
  %98 = fadd double %97, 0x4069000000000000
  %99 = fdiv double 0x408F400000000000, 0x406E000000000000
  %100 = call double @settle(%struct.Input* %96, double %98, double %99)
  %101 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %102 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %101, i32 0, i32 2
  %103 = load %struct.Signal$f64*, %struct.Signal$f64** %102, align 8, !tbaa !27
  %104 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %103)
  %105 = load double, double* %far.addr, align 8
  %106 = fcmp oeq double %104, %105
  %107 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [45 x i8] }* @.str.13 to i8*), i1 %106)
  %108 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %109 = call double @swipe(%struct.Input* %108, double 0x4062C00000000000, double 0x4049000000000000, double 0x40D3880000000000, double 0x4024000000000000)
  %110 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %111 = call i1 @nish.Input.tick(%struct.Input* %110, double 0x40D3A60000000000)
  %112 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %113 = call i1 @nish.Input.tick(%struct.Input* %112, double 0x40D3A88000000000)
  %114 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.14 to i8*), i1 %113)
  %115 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %115, i32 1, double 0x4049000000000000, double 0x4049000000000000, i32 1, double 0x40D3AB0000000000)
  %116 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %117 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %116, i32 0, i32 2
  %118 = load %struct.Signal$f64*, %struct.Signal$f64** %117, align 8, !tbaa !27
  %119 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %118)
  store double %119, double* %caught.addr, align 8
  %120 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %120, i32 1, double 0x4049000000000000, double 0x4049000000000000, i32 3, double 0x40D3AD8000000000)
  %121 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %122 = call i1 @nish.Input.tick(%struct.Input* %121, double 0x40D3BA0000000000)
  %123 = xor i1 %122, true
  br i1 %123, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %124 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %125 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %124, i32 0, i32 2
  %126 = load %struct.Signal$f64*, %struct.Signal$f64** %125, align 8, !tbaa !27
  %127 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %126)
  %128 = load double, double* %caught.addr, align 8
  %129 = fcmp oeq double %127, %128
  br label %land.end.3

land.end.3:
  %130 = phi i1 [ false, %for.end ], [ %129, %land.rhs.3 ]
  br i1 %130, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %131 = load double, double* %caught.addr, align 8
  %132 = load double, double* %far.addr, align 8
  %133 = fadd double %132, 0x4059000000000000
  %134 = fcmp ogt double %131, %133
  br label %land.end.2

land.end.2:
  %135 = phi i1 [ false, %land.end.3 ], [ %134, %land.rhs.2 ]
  %136 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [42 x i8] }* @.str.15 to i8*), i1 %135)
  %137 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %138 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %137, i32 0, i32 2
  %139 = load %struct.Signal$f64*, %struct.Signal$f64** %138, align 8, !tbaa !27
  %140 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %139, double 0x408F400000000000)
  %141 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %142 = call double @swipe(%struct.Input* %141, double 0x4062C00000000000, double 0x4049000000000000, double 0x40D4820000000000, double 0x4024000000000000)
  %143 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %144 = call i1 @nish.Input.tick(%struct.Input* %143, double 0x40D4A78000000000)
  %145 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %146 = call i1 @nish.Input.tick(%struct.Input* %145, double 0x40D49B0000000000)
  %147 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %148 = call i1 @nish.Input.tick(%struct.Input* %147, double 0x40D49D8000000000)
  br i1 %148, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %149 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %150 = call double @settle(%struct.Input* %149, double 0x40D49D8000000000, double 0x4024000000000000)
  %151 = fcmp olt double %150, 0x4082C00000000000
  br label %land.end.4

land.end.4:
  %152 = phi i1 [ false, %land.end.2 ], [ %151, %land.rhs.4 ]
  %153 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [40 x i8] }* @.str.16 to i8*), i1 %152)
  %154 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %155 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %154, i32 0, i32 2
  %156 = load %struct.Signal$f64*, %struct.Signal$f64** %155, align 8, !tbaa !27
  %157 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %156)
  %158 = load double, double* %far.addr, align 8
  %159 = fadd double 0x408F400000000000, %158
  %160 = fcmp oeq double %157, %159
  %161 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.17 to i8*), i1 %160)
  %162 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %163 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %162, i32 0, i32 2
  %164 = load %struct.Signal$f64*, %struct.Signal$f64** %163, align 8, !tbaa !27
  %165 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %166 = call double @nish.Scroll.endY(%struct.Scroll* %165)
  %167 = fsub double %166, 0x4062C00000000000
  %168 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %164, double %167)
  %169 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %170 = getelementptr inbounds %struct.Ui, %struct.Ui* %169, i32 0, i32 1
  %171 = load %struct.Dirty*, %struct.Dirty** %170, align 8, !tbaa !26
  call void @nish.Dirty.frame(%struct.Dirty* %171)
  %172 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %173 = call double @swipe(%struct.Input* %172, double 0x4062C00000000000, double 0x4049000000000000, double 0x40DD4C0000000000, double 0x4024000000000000)
  store double %173, double* %end.addr, align 8
  %174 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %175 = load double, double* %end.addr, align 8
  %176 = call double @settle(%struct.Input* %174, double %175, double 0x4030000000000000)
  %177 = fcmp olt double %176, 0x4069000000000000
  br i1 %177, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %178 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %179 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %178, i32 0, i32 2
  %180 = load %struct.Signal$f64*, %struct.Signal$f64** %179, align 8, !tbaa !27
  %181 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %180)
  %182 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %183 = call double @nish.Scroll.endY(%struct.Scroll* %182)
  %184 = fcmp oeq double %181, %183
  br label %land.end.5

land.end.5:
  %185 = phi i1 [ false, %land.end.4 ], [ %184, %land.rhs.5 ]
  %186 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [42 x i8] }* @.str.18 to i8*), i1 %185)
  %187 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %188 = getelementptr inbounds %struct.Ui, %struct.Ui* %187, i32 0, i32 1
  %189 = load %struct.Dirty*, %struct.Dirty** %188, align 8, !tbaa !26
  call void @nish.Dirty.frame(%struct.Dirty* %189)
  %190 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %191 = getelementptr inbounds %struct.Ui, %struct.Ui* %190, i32 0, i32 1
  %192 = load %struct.Dirty*, %struct.Dirty** %191, align 8, !tbaa !26
  %193 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %192, i32 0, i32 13
  store i1 false, i1* %193, align 1, !tbaa !29
  %194 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %195 = call double @swipe(%struct.Input* %194, double 0x4062C00000000000, double 0x4049000000000000, double 0x40E3880000000000, double 0x4024000000000000)
  store double %195, double* %last.addr, align 8
  %196 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %197 = load double, double* %last.addr, align 8
  %198 = fadd double %197, 0x4030000000000000
  %199 = call i1 @nish.Input.tick(%struct.Input* %196, double %198)
  %200 = xor i1 %199, true
  br i1 %200, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %201 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %202 = getelementptr inbounds %struct.Ui, %struct.Ui* %201, i32 0, i32 1
  %203 = load %struct.Dirty*, %struct.Dirty** %202, align 8, !tbaa !26
  %204 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %203, i32 0, i32 13
  %205 = load i1, i1* %204, align 1, !tbaa !29
  %206 = xor i1 %205, true
  br label %land.end.6

land.end.6:
  %207 = phi i1 [ false, %land.end.5 ], [ %206, %land.rhs.6 ]
  %208 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [55 x i8] }* @.str.19 to i8*), i1 %207)
  %209 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %210 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %209, i32 0, i32 2
  %211 = load %struct.Signal$f64*, %struct.Signal$f64** %210, align 8, !tbaa !27
  %212 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %211, double 0x408F400000000000)
  %213 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %214 = call double @swipe(%struct.Input* %213, double 0x4049000000000000, double 0x4049000000000000, double 0x40E86A0000000000, double 0x4024000000000000)
  store double %214, double* %back.addr, align 8
  %215 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %216 = load double, double* %back.addr, align 8
  %217 = fadd double %216, 0x4024000000000000
  call void @nish.Input.touch(%struct.Input* %215, i32 1, double 0x4049000000000000, double 0x4049000000000000, i32 1, double %217)
  %218 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %219 = load double, double* %back.addr, align 8
  %220 = fadd double %219, 0x4024000000000000
  call void @nish.Input.touch(%struct.Input* %218, i32 1, double 0x4049000000000000, double 0x4062C00000000000, i32 4, double %220)
  %221 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %222 = load double, double* %back.addr, align 8
  %223 = fadd double %222, 0x4024000000000000
  call void @nish.Input.touch(%struct.Input* %221, i32 1, double 0x4049000000000000, double 0x4066800000000000, i32 4, double %223)
  %224 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %225 = load double, double* %back.addr, align 8
  %226 = fadd double %225, 0x4024000000000000
  call void @nish.Input.touch(%struct.Input* %224, i32 1, double 0x4049000000000000, double 0x4066800000000000, i32 3, double %226)
  %227 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %228 = load double, double* %back.addr, align 8
  %229 = fadd double %228, 0x403A000000000000
  %230 = call i1 @nish.Input.tick(%struct.Input* %227, double %229)
  %231 = xor i1 %230, true
  br i1 %231, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %232 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %233 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %232, i32 0, i32 2
  %234 = load %struct.Signal$f64*, %struct.Signal$f64** %233, align 8, !tbaa !27
  %235 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %234)
  %236 = fcmp oeq double %235, 0x408B300000000000
  br label %land.end.7

land.end.7:
  %237 = phi i1 [ false, %land.end.6 ], [ %236, %land.rhs.7 ]
  %238 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [46 x i8] }* @.str.20 to i8*), i1 %237)
  %239 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %240 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %239, i32 0, i32 2
  %241 = load %struct.Signal$f64*, %struct.Signal$f64** %240, align 8, !tbaa !27
  %242 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %241, double 0x408F400000000000)
  %243 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %243, i32 1, double 0x4049000000000000, double 0x4059000000000000, i32 1, double 0x40ED4C0000000000)
  %244 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %244, i32 1, double 0x4049000000000000, double 0x4049000000000000, i32 4, double 0x40ED4C0400000000)
  %245 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %245, i32 1, double 0x4049000000000000, double 0x0000000000000000, i32 4, double 0x40ED4C0800000000)
  %246 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %246, i32 1, double 0x4049000000000000, double 0x0000000000000000, i32 3, double 0x40ED4C0800000000)
  %247 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %248 = call double @settle(%struct.Input* %247, double 0x40ED4C0800000000, double 0x4030000000000000)
  %249 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %250 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %249, i32 0, i32 2
  %251 = load %struct.Signal$f64*, %struct.Signal$f64** %250, align 8, !tbaa !27
  %252 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %251)
  %253 = fsub double %252, 0x4091300000000000
  %254 = call i1 @isNear(double %253, double 0x40BC130000000000)
  %255 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.21 to i8*), i1 %254)
  ret void
}

define internal noundef double @twice(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture %s, %struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture %input, double noundef %start, double noundef %to, double noundef %ms, double noundef %wait) #0 {
entry:
  %up.addr = alloca double, align 8
  %now.addr = alloca double, align 8
  %i.addr = alloca i32, align 4
  %from.addr = alloca double, align 8
  %0 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %s, i32 0, i32 2
  %1 = load %struct.Signal$f64*, %struct.Signal$f64** %0, align 8, !tbaa !27
  %2 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %1, double 0x40B3880000000000)
  %3 = call double @swipe(%struct.Input* %input, double 0x4062C00000000000, double 0x4049000000000000, double %start, double 0x4024000000000000)
  store double %3, double* %up.addr, align 8
  %4 = load double, double* %up.addr, align 8
  %5 = fadd double %4, 0x4059000000000000
  %6 = call i1 @nish.Input.tick(%struct.Input* %input, double %5)
  %7 = load double, double* %up.addr, align 8
  %8 = fadd double %7, 0x4059000000000000
  store double %8, double* %now.addr, align 8
  %9 = load double, double* %now.addr, align 8
  call void @nish.Input.touch(%struct.Input* %input, i32 1, double 0x4049000000000000, double 0x4059000000000000, i32 1, double %9)
  store i32 1, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %10 = load i32, i32* %i.addr, align 4
  %11 = icmp sle i32 %10, 10
  br i1 %11, label %for.body, label %for.end

for.body:
  %12 = load double, double* %now.addr, align 8
  %13 = fadd double %12, %ms
  store double %13, double* %now.addr, align 8
  %14 = fsub double %to, 0x4059000000000000
  %15 = load i32, i32* %i.addr, align 4
  %16 = sitofp i32 %15 to double
  %17 = fmul double %14, %16
  %18 = fdiv double %17, 0x4024000000000000
  %19 = fadd double 0x4059000000000000, %18
  %20 = load double, double* %now.addr, align 8
  call void @nish.Input.touch(%struct.Input* %input, i32 1, double 0x4049000000000000, double %19, i32 4, double %20)
  br label %for.inc

for.inc:
  %21 = load i32, i32* %i.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %23 = fcmp ogt double %wait, 0x0000000000000000
  br i1 %23, label %if.then, label %if.end

if.then:
  %24 = load double, double* %now.addr, align 8
  %25 = fadd double %24, %wait
  store double %25, double* %now.addr, align 8
  %26 = fsub double %to, 0x4010000000000000
  %27 = load double, double* %now.addr, align 8
  call void @nish.Input.touch(%struct.Input* %input, i32 1, double 0x4049000000000000, double %26, i32 4, double %27)
  %28 = load double, double* %now.addr, align 8
  %29 = fadd double %28, 0x4024000000000000
  store double %29, double* %now.addr, align 8
  %30 = fsub double %to, 0x402C000000000000
  %31 = load double, double* %now.addr, align 8
  call void @nish.Input.touch(%struct.Input* %input, i32 1, double 0x4049000000000000, double %30, i32 4, double %31)
  br label %if.end

if.end:
  %32 = fcmp ogt double %wait, 0x0000000000000000
  br i1 %32, label %cond.true, label %cond.false

cond.true:
  %33 = fsub double %to, 0x402C000000000000
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %34 = phi double [ %33, %cond.true ], [ %to, %cond.false ]
  %35 = load double, double* %now.addr, align 8
  call void @nish.Input.touch(%struct.Input* %input, i32 1, double 0x4049000000000000, double %34, i32 3, double %35)
  %36 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %s, i32 0, i32 2
  %37 = load %struct.Signal$f64*, %struct.Signal$f64** %36, align 8, !tbaa !27
  %38 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %37)
  store double %38, double* %from.addr, align 8
  %39 = load double, double* %now.addr, align 8
  %40 = call double @settle(%struct.Input* %input, double %39, double 0x4030000000000000)
  %41 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %s, i32 0, i32 2
  %42 = load %struct.Signal$f64*, %struct.Signal$f64** %41, align 8, !tbaa !27
  %43 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %42)
  %44 = load double, double* %from.addr, align 8
  %45 = fsub double %43, %44
  ret double %45
}

define internal void @adds(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %s.addr = alloca %struct.Scroll*, align 8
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
  %5 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %7 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %6)
  %8 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %7, i32 100000)
  %9 = call %struct.Scroll* @view(%struct.Ui* %5, %struct.UiNode* %8, i32 200)
  store %struct.Scroll* %9, %struct.Scroll** %s.addr, align 8
  %10 = call i8* @nish_alloc_struct(i64 104)
  %11 = bitcast i8* %10 to %struct.Input*
  %12 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %11, %struct.Ui* %12)
  store %struct.Input* %11, %struct.Input** %input.addr, align 8
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = getelementptr inbounds %struct.Ui, %struct.Ui* %13, i32 0, i32 1
  %15 = load %struct.Dirty*, %struct.Dirty** %14, align 8, !tbaa !26
  call void @nish.Dirty.frame(%struct.Dirty* %15)
  %16 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %17 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %18 = call double @twice(%struct.Scroll* %16, %struct.Input* %17, double 0x0000000000000000, double 0x0000000000000000, double 0x4024000000000000, double 0x0000000000000000)
  %19 = call i1 @isNear(double %18, double 0x407E500000000000)
  %20 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [51 x i8] }* @.str.22 to i8*), i1 %19)
  %21 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %22 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %23 = call double @twice(%struct.Scroll* %21, %struct.Input* %22, double 0x40C3880000000000, double 0x4069000000000000, double 0x4024000000000000, double 0x0000000000000000)
  %24 = fneg double %23
  %25 = call i1 @isNear(double %24, double 0x4068400000000000)
  %26 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.23 to i8*), i1 %25)
  %27 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %28 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %29 = call double @twice(%struct.Scroll* %27, %struct.Input* %28, double 0x40D3880000000000, double 0x4051800000000000, double 0x4024000000000000, double 0x0000000000000000)
  %30 = call i1 @isNear(double %29, double 0x4038000000000000)
  %31 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.24 to i8*), i1 %30)
  %32 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %33 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %34 = call double @twice(%struct.Scroll* %32, %struct.Input* %33, double 0x40DD4C0000000000, double 0x0000000000000000, double 0x4024000000000000, double 0x404E000000000000)
  %35 = call i1 @isNear(double %34, double 0x4068400000000000)
  %36 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.25 to i8*), i1 %35)
  %37 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %38 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %39 = call double @twice(%struct.Scroll* %37, %struct.Input* %38, double 0x40E3880000000000, double 0x0000000000000000, double 0x4024000000000000, double 0x4044000000000000)
  %40 = call i1 @isNear(double %39, double 0x4051800000000000)
  %41 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.26 to i8*), i1 %40)
  ret void
}

define internal void @others(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %inner.addr = alloca %struct.Scroll*, align 8
  %outer.addr = alloca %struct.Scroll*, align 8
  %input.addr = alloca %struct.Input*, align 8
  %up.addr = alloca double, align 8
  %from.addr = alloca double, align 8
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
  %9 = call %struct.Scroll* @view(%struct.Ui* %5, %struct.UiNode* %8, i32 5000)
  store %struct.Scroll* %9, %struct.Scroll** %inner.addr, align 8
  %10 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %11 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %12 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %11)
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %13)
  %15 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %14, i32 100)
  %16 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %12, %struct.UiNode* %15)
  %17 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %18 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %17, i32 0, i32 0
  %19 = load %struct.UiNode*, %struct.UiNode** %18, align 8, !tbaa !20
  %20 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %16, %struct.UiNode* %19)
  %21 = call %struct.Scroll* @view(%struct.Ui* %10, %struct.UiNode* %20, i32 200)
  store %struct.Scroll* %21, %struct.Scroll** %outer.addr, align 8
  %22 = call i8* @nish_alloc_struct(i64 104)
  %23 = bitcast i8* %22 to %struct.Input*
  %24 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %23, %struct.Ui* %24)
  store %struct.Input* %23, %struct.Input** %input.addr, align 8
  %25 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %26 = getelementptr inbounds %struct.Ui, %struct.Ui* %25, i32 0, i32 1
  %27 = load %struct.Dirty*, %struct.Dirty** %26, align 8, !tbaa !26
  call void @nish.Dirty.frame(%struct.Dirty* %27)
  %28 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %28, i32 1, double 0x4049000000000000, double 0x404E000000000000, i32 1, double 0x0000000000000000)
  %29 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %29, i32 1, double 0x4049000000000000, double 0x4044000000000000, i32 4, double 0x4034000000000000)
  %30 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %30, i32 1, double 0x4049000000000000, double 0x4034000000000000, i32 4, double 0x4044000000000000)
  %31 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %31, i32 1, double 0x4049000000000000, double 0x0000000000000000, i32 4, double 0x404E000000000000)
  %32 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %32, i32 1, double 0x4049000000000000, double 0x0000000000000000, i32 3, double 0x404E000000000000)
  %33 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %34 = call i1 @nish.Input.tick(%struct.Input* %33, double 0x4059000000000000)
  %35 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %36 = getelementptr inbounds %struct.Ui, %struct.Ui* %35, i32 0, i32 1
  %37 = load %struct.Dirty*, %struct.Dirty** %36, align 8, !tbaa !26
  call void @nish.Dirty.frame(%struct.Dirty* %37)
  %38 = load %struct.Scroll*, %struct.Scroll** %outer.addr, align 8
  %39 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %38, i32 0, i32 2
  %40 = load %struct.Signal$f64*, %struct.Signal$f64** %39, align 8, !tbaa !27
  %41 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %40)
  %42 = fcmp ogt double %41, 0x404E000000000000
  br i1 %42, label %land.rhs, label %land.end

land.rhs:
  %43 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %44 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %43, i32 0, i32 2
  %45 = load %struct.Signal$f64*, %struct.Signal$f64** %44, align 8, !tbaa !27
  %46 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %45)
  %47 = fcmp oeq double %46, 0x0000000000000000
  br label %land.end

land.end:
  %48 = phi i1 [ false, %entry ], [ %47, %land.rhs ]
  %49 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [43 x i8] }* @.str.27 to i8*), i1 %48)
  %50 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %51 = call double @swipe(%struct.Input* %50, double 0x4067C00000000000, double 0x4056800000000000, double 0x405E000000000000, double 0x4024000000000000)
  store double %51, double* %up.addr, align 8
  %52 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %53 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %52, i32 0, i32 2
  %54 = load %struct.Signal$f64*, %struct.Signal$f64** %53, align 8, !tbaa !27
  %55 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %54)
  store double %55, double* %from.addr, align 8
  %56 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %57 = load double, double* %up.addr, align 8
  %58 = call double @settle(%struct.Input* %56, double %57, double 0x4030000000000000)
  %59 = load double, double* %from.addr, align 8
  %60 = fcmp oeq double %59, 0x4059000000000000
  br i1 %60, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %61 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %62 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %61, i32 0, i32 2
  %63 = load %struct.Signal$f64*, %struct.Signal$f64** %62, align 8, !tbaa !27
  %64 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %63)
  %65 = load double, double* %from.addr, align 8
  %66 = fsub double %64, %65
  %67 = call i1 @isNear(double %66, double 0x4068400000000000)
  br label %land.end.1

land.end.1:
  %68 = phi i1 [ false, %land.end ], [ %67, %land.rhs.1 ]
  %69 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [48 x i8] }* @.str.28 to i8*), i1 %68)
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
  %15 = call i8* @nish_alloc_struct(i64 24)
  %16 = bitcast i8* %15 to %struct.Tally*
  %17 = getelementptr inbounds %struct.Tally, %struct.Tally* %16, i32 0, i32 0
  store double 0x0000000000000000, double* %17, align 8, !tbaa !15
  %18 = getelementptr inbounds %struct.Tally, %struct.Tally* %16, i32 0, i32 1
  store double 0x0000000000000000, double* %18, align 8, !tbaa !16
  %19 = getelementptr inbounds %struct.Tally, %struct.Tally* %16, i32 0, i32 2
  store double 0x0000000000000000, double* %19, align 8, !tbaa !17
  store %struct.Tally* %16, %struct.Tally** %tally.addr, align 8
  %20 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %21 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %20)
  %22 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %21, i32 100)
  %23 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %24 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %25 = call %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* %23, %struct.Tally* %24, i32 1)
  %26 = call %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* %22, %struct.Handler* %25)
  store %struct.UiNode* %26, %struct.UiNode** %button.addr, align 8
  %27 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %28 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %29 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %28)
  %30 = load %struct.UiNode*, %struct.UiNode** %button.addr, align 8
  %31 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %29, %struct.UiNode* %30)
  %32 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %33 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %32)
  %34 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %33, i32 100)
  %35 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %31, %struct.UiNode* %34)
  %36 = call %struct.Scroll* @view(%struct.Ui* %27, %struct.UiNode* %35, i32 150)
  store %struct.Scroll* %36, %struct.Scroll** %inner.addr, align 8
  %37 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %38 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %39 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %38)
  %40 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %41 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %40, i32 0, i32 0
  %42 = load %struct.UiNode*, %struct.UiNode** %41, align 8, !tbaa !20
  %43 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %39, %struct.UiNode* %42)
  %44 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %45 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %44)
  %46 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %45, i32 500)
  %47 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %43, %struct.UiNode* %46)
  %48 = call %struct.Scroll* @view(%struct.Ui* %37, %struct.UiNode* %47, i32 200)
  store %struct.Scroll* %48, %struct.Scroll** %outer.addr, align 8
  %49 = call i8* @nish_alloc_struct(i64 104)
  %50 = bitcast i8* %49 to %struct.Input*
  %51 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %50, %struct.Ui* %51)
  store %struct.Input* %50, %struct.Input** %input.addr, align 8
  %52 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %53 = getelementptr inbounds %struct.Ui, %struct.Ui* %52, i32 0, i32 1
  %54 = load %struct.Dirty*, %struct.Dirty** %53, align 8, !tbaa !26
  call void @nish.Dirty.frame(%struct.Dirty* %54)
  %55 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %55, i32 1, double 0x4049000000000000, double 0x4056800000000000, i32 1, double 0x0000000000000000)
  %56 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %56, i32 1, double 0x4049000000000000, double 0x4056000000000000, i32 3, double 0x4049000000000000)
  %57 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %58 = getelementptr inbounds %struct.Tally, %struct.Tally* %57, i32 0, i32 0
  %59 = load double, double* %58, align 8, !tbaa !15
  %60 = fcmp oeq double %59, 0x3FF0000000000000
  br i1 %60, label %land.rhs, label %land.end

land.rhs:
  %61 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %62 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %61, i32 0, i32 2
  %63 = load %struct.Signal$f64*, %struct.Signal$f64** %62, align 8, !tbaa !27
  %64 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %63)
  %65 = fcmp oeq double %64, 0x0000000000000000
  br label %land.end

land.end:
  %66 = phi i1 [ false, %entry ], [ %65, %land.rhs ]
  %67 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [49 x i8] }* @.str.29 to i8*), i1 %66)
  %68 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %68, i32 1, double 0x4049000000000000, double 0x4056800000000000, i32 1, double 0x408F400000000000)
  %69 = load %struct.UiNode*, %struct.UiNode** %button.addr, align 8
  %70 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %69)
  %71 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %70, i32 0, i32 1
  %72 = load %struct.Signal$bool*, %struct.Signal$bool** %71, align 8, !tbaa !31
  %73 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %72)
  %74 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.30 to i8*), i1 %73)
  %75 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %75, i32 1, double 0x4049000000000000, double 0x404E000000000000, i32 4, double 0x408F900000000000)
  %76 = load %struct.UiNode*, %struct.UiNode** %button.addr, align 8
  %77 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %76)
  %78 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %77, i32 0, i32 1
  %79 = load %struct.Signal$bool*, %struct.Signal$bool** %78, align 8, !tbaa !31
  %80 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %79)
  %81 = xor i1 %80, true
  br i1 %81, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %82 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %83 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %82, i32 0, i32 2
  %84 = load %struct.Signal$f64*, %struct.Signal$f64** %83, align 8, !tbaa !27
  %85 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %84)
  %86 = fcmp oeq double %85, 0x403E000000000000
  br label %land.end.1

land.end.1:
  %87 = phi i1 [ false, %land.end ], [ %86, %land.rhs.1 ]
  %88 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.31 to i8*), i1 %87)
  %89 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %89, i32 1, double 0x4049000000000000, double 0x404E000000000000, i32 3, double 0x4097700000000000)
  %90 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %91 = getelementptr inbounds %struct.Tally, %struct.Tally* %90, i32 0, i32 0
  %92 = load double, double* %91, align 8, !tbaa !15
  %93 = fcmp oeq double %92, 0x3FF0000000000000
  %94 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.32 to i8*), i1 %93)
  %95 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %95, i32 1, double 0x4049000000000000, double 0x4056800000000000, i32 1, double 0x409F400000000000)
  %96 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %96, i32 1, double 0x4049000000000000, double 0x4034000000000000, i32 4, double 0x409F680000000000)
  %97 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %98 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %97, i32 0, i32 2
  %99 = load %struct.Signal$f64*, %struct.Signal$f64** %98, align 8, !tbaa !27
  %100 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %99)
  %101 = call i8* @nish_str_from_f64(double %100)
  %102 = call i8* @nish_str_concat(i8* %101, i8* bitcast ({ i64, [2 x i8] }* @.str.34 to i8*))
  %103 = load %struct.Scroll*, %struct.Scroll** %outer.addr, align 8
  %104 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %103, i32 0, i32 2
  %105 = load %struct.Signal$f64*, %struct.Signal$f64** %104, align 8, !tbaa !27
  %106 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %105)
  %107 = call i8* @nish_str_from_f64(double %106)
  %108 = call i8* @nish_str_concat(i8* %102, i8* %107)
  %109 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [55 x i8] }* @.str.33 to i8*), i8* %108, i8* bitcast ({ i64, [5 x i8] }* @.str.35 to i8*))
  %110 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %110, i32 1, double 0x4049000000000000, double 0x4034000000000000, i32 3, double 0x40A3880000000000)
  %111 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %112 = getelementptr inbounds %struct.Ui, %struct.Ui* %111, i32 0, i32 1
  %113 = load %struct.Dirty*, %struct.Dirty** %112, align 8, !tbaa !26
  call void @nish.Dirty.frame(%struct.Dirty* %113)
  %114 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %114, i32 1, double 0x4049000000000000, double 0x4056800000000000, i32 1, double 0x40A7700000000000)
  %115 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %115, i32 1, double 0x4049000000000000, double 0x4034000000000000, i32 4, double 0x40A7840000000000)
  %116 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %117 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %116, i32 0, i32 2
  %118 = load %struct.Signal$f64*, %struct.Signal$f64** %117, align 8, !tbaa !27
  %119 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %118)
  %120 = call i8* @nish_str_from_f64(double %119)
  %121 = call i8* @nish_str_concat(i8* %120, i8* bitcast ({ i64, [2 x i8] }* @.str.34 to i8*))
  %122 = load %struct.Scroll*, %struct.Scroll** %outer.addr, align 8
  %123 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %122, i32 0, i32 2
  %124 = load %struct.Signal$f64*, %struct.Signal$f64** %123, align 8, !tbaa !27
  %125 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %124)
  %126 = call i8* @nish_str_from_f64(double %125)
  %127 = call i8* @nish_str_concat(i8* %121, i8* %126)
  %128 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [50 x i8] }* @.str.36 to i8*), i8* %127, i8* bitcast ({ i64, [6 x i8] }* @.str.37 to i8*))
  %129 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %129, i32 1, double 0x4049000000000000, double 0x4034000000000000, i32 3, double 0x40AB580000000000)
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
  %15 = call i8* @nish_alloc_struct(i64 24)
  %16 = bitcast i8* %15 to %struct.Tally*
  %17 = getelementptr inbounds %struct.Tally, %struct.Tally* %16, i32 0, i32 0
  store double 0x0000000000000000, double* %17, align 8, !tbaa !15
  %18 = getelementptr inbounds %struct.Tally, %struct.Tally* %16, i32 0, i32 1
  store double 0x0000000000000000, double* %18, align 8, !tbaa !16
  %19 = getelementptr inbounds %struct.Tally, %struct.Tally* %16, i32 0, i32 2
  store double 0x0000000000000000, double* %19, align 8, !tbaa !17
  store %struct.Tally* %16, %struct.Tally** %tally.addr, align 8
  %20 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %21 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %20)
  %22 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %21, i32 20000)
  %23 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %24 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %25 = call %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* %23, %struct.Tally* %24, i32 1)
  %26 = call %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* %22, %struct.Handler* %25)
  store %struct.UiNode* %26, %struct.UiNode** %button.addr, align 8
  %27 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %28 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %29 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %28)
  %30 = load %struct.UiNode*, %struct.UiNode** %button.addr, align 8
  %31 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %29, %struct.UiNode* %30)
  %32 = call %struct.Scroll* @view(%struct.Ui* %27, %struct.UiNode* %31, i32 200)
  store %struct.Scroll* %32, %struct.Scroll** %s.addr, align 8
  %33 = call i8* @nish_alloc_struct(i64 104)
  %34 = bitcast i8* %33 to %struct.Input*
  %35 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %34, %struct.Ui* %35)
  store %struct.Input* %34, %struct.Input** %input.addr, align 8
  %36 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %37 = getelementptr inbounds %struct.Ui, %struct.Ui* %36, i32 0, i32 1
  %38 = load %struct.Dirty*, %struct.Dirty** %37, align 8, !tbaa !26
  call void @nish.Dirty.frame(%struct.Dirty* %38)
  %39 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %40 = call double @swipe(%struct.Input* %39, double 0x4062C00000000000, double 0x4049000000000000, double 0x0000000000000000, double 0x4024000000000000)
  store double %40, double* %up.addr, align 8
  %41 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %42 = load double, double* %up.addr, align 8
  %43 = fadd double %42, 0x4024000000000000
  %44 = call i1 @nish.Input.tick(%struct.Input* %41, double %43)
  %45 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %46 = load double, double* %up.addr, align 8
  %47 = fadd double %46, 0x4034000000000000
  %48 = call i1 @nish.Input.tick(%struct.Input* %45, double %47)
  %49 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.38 to i8*), i1 %48)
  %50 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %51 = load double, double* %up.addr, align 8
  %52 = fadd double %51, 0x403E000000000000
  call void @nish.Input.touch(%struct.Input* %50, i32 1, double 0x4049000000000000, double 0x4059000000000000, i32 1, double %52)
  %53 = load %struct.UiNode*, %struct.UiNode** %button.addr, align 8
  %54 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %53)
  %55 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %54, i32 0, i32 1
  %56 = load %struct.Signal$bool*, %struct.Signal$bool** %55, align 8, !tbaa !31
  %57 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %56)
  %58 = xor i1 %57, true
  %59 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [49 x i8] }* @.str.39 to i8*), i1 %58)
  %60 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %61 = load double, double* %up.addr, align 8
  %62 = fadd double %61, 0x4044000000000000
  call void @nish.Input.touch(%struct.Input* %60, i32 1, double 0x4049000000000000, double 0x4059000000000000, i32 3, double %62)
  %63 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %64 = getelementptr inbounds %struct.Tally, %struct.Tally* %63, i32 0, i32 0
  %65 = load double, double* %64, align 8, !tbaa !15
  %66 = fcmp oeq double %65, 0x0000000000000000
  %67 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.40 to i8*), i1 %66)
  %68 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %69 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %68, i32 0, i32 2
  %70 = load %struct.Signal$f64*, %struct.Signal$f64** %69, align 8, !tbaa !27
  %71 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %70, double 0x0000000000000000)
  %72 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %73 = getelementptr inbounds %struct.Ui, %struct.Ui* %72, i32 0, i32 1
  %74 = load %struct.Dirty*, %struct.Dirty** %73, align 8, !tbaa !26
  call void @nish.Dirty.frame(%struct.Dirty* %74)
  %75 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %75, i32 1, double 0x4049000000000000, double 0x4062C00000000000, i32 1, double 0x40B3880000000000)
  %76 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %76, i32 2, double 0x4049000000000000, double 0x4056800000000000, i32 1, double 0x40B3920000000000)
  %77 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %77, i32 2, double 0x4049000000000000, double 0x4034000000000000, i32 4, double 0x40B39C0000000000)
  %78 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %79 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %78, i32 0, i32 2
  %80 = load %struct.Signal$f64*, %struct.Signal$f64** %79, align 8, !tbaa !27
  %81 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %80)
  %82 = fcmp oeq double %81, 0x0000000000000000
  %83 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.41 to i8*), i1 %82)
  %84 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %84, i32 1, double 0x4049000000000000, double 0x4060400000000000, i32 4, double 0x40B3A60000000000)
  %85 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %86 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %85, i32 0, i32 2
  %87 = load %struct.Signal$f64*, %struct.Signal$f64** %86, align 8, !tbaa !27
  %88 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %87)
  %89 = fcmp oeq double %88, 0x4034000000000000
  %90 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.42 to i8*), i1 %89)
  %91 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %91, i32 1, double 0x4049000000000000, double 0x4060400000000000, i32 3, double 0x40B57C0000000000)
  %92 = load %struct.UiNode*, %struct.UiNode** %button.addr, align 8
  %93 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %94 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %95 = call %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* %93, %struct.Tally* %94, i32 3)
  %96 = call %struct.UiNode* @nish.UiNode.onPointerMove(%struct.UiNode* %92, %struct.Handler* %95)
  %97 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %98 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %97, i32 0, i32 2
  %99 = load %struct.Signal$f64*, %struct.Signal$f64** %98, align 8, !tbaa !27
  %100 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %99, double 0x0000000000000000)
  %101 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %102 = getelementptr inbounds %struct.Ui, %struct.Ui* %101, i32 0, i32 1
  %103 = load %struct.Dirty*, %struct.Dirty** %102, align 8, !tbaa !26
  call void @nish.Dirty.frame(%struct.Dirty* %103)
  %104 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %104, i32 1, double 0x4049000000000000, double 0x4062C00000000000, i32 1, double 0x40B7700000000000)
  %105 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %105, i32 1, double 0x4049000000000000, double 0x4049000000000000, i32 4, double 0x40B77A0000000000)
  %106 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %107 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %106, i32 0, i32 2
  %108 = load %struct.Signal$f64*, %struct.Signal$f64** %107, align 8, !tbaa !27
  %109 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %108)
  %110 = fcmp oeq double %109, 0x0000000000000000
  br i1 %110, label %land.rhs, label %land.end

land.rhs:
  %111 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %112 = getelementptr inbounds %struct.Tally, %struct.Tally* %111, i32 0, i32 2
  %113 = load double, double* %112, align 8, !tbaa !17
  %114 = fcmp ogt double %113, 0x0000000000000000
  br label %land.end

land.end:
  %115 = phi i1 [ false, %entry ], [ %114, %land.rhs ]
  %116 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [45 x i8] }* @.str.43 to i8*), i1 %115)
  %117 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %117, i32 1, double 0x4049000000000000, double 0x4049000000000000, i32 3, double 0x40B9640000000000)
  ret void
}

define internal void @turn(i32 noundef %dy) #1 {
entry:
  %0 = mul nsw i32 %dy, 256
  %1 = call i1 @nish.gfxPushInput(i32 20, i32 0, i32 0, i32 0, i32 0, i32 0, i32 %0)
  ret void
}

define internal void @sendAt(i32 noundef %kind, i32 noundef %button, i32 noundef %x, i32 noundef %y, i32 noundef %ofFinger, double noundef %at) #0 {
entry:
  %event.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !32
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !33
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %event.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, 11
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load %struct.nish_array*, %struct.nish_array** %event.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !32
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %9 = load i64, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !33
  %10 = icmp eq i64 %7, %9
  br i1 %10, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 4)
  br label %push.store

push.store:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = bitcast i8* %12 to i32*
  %14 = getelementptr inbounds i32, i32* %13, i64 %7
  store i32 0, i32* %14, align 4, !alias.scope !4, !noalias !3, !tbaa !35
  %15 = add i64 %7, 1
  store i64 %15, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !32
  %16 = trunc i64 %15 to i32
  br label %for.inc

for.inc:
  %17 = load i32, i32* %i.addr, align 4
  %18 = add nsw i32 %17, 1
  store i32 %18, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %19 = load %struct.nish_array*, %struct.nish_array** %event.addr, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !32
  %22 = icmp ult i64 0, %21
  br i1 %22, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %21)
  unreachable

bounds.ok:
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %25 = bitcast i8* %24 to i32*
  %26 = getelementptr inbounds i32, i32* %25, i64 0
  store i32 %kind, i32* %26, align 4, !alias.scope !4, !noalias !3, !tbaa !35
  %27 = load %struct.nish_array*, %struct.nish_array** %event.addr, align 8
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 0
  %29 = load i64, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !32
  %30 = icmp ult i64 2, %29
  br i1 %30, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 2, i64 %29)
  unreachable

bounds.ok.1:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %33 = bitcast i8* %32 to i32*
  %34 = getelementptr inbounds i32, i32* %33, i64 2
  store i32 %button, i32* %34, align 4, !alias.scope !4, !noalias !3, !tbaa !35
  %35 = load %struct.nish_array*, %struct.nish_array** %event.addr, align 8
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 0
  %37 = load i64, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !32
  %38 = icmp ult i64 4, %37
  br i1 %38, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 4, i64 %37)
  unreachable

bounds.ok.2:
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 2
  %40 = load i8*, i8** %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %41 = bitcast i8* %40 to i32*
  %42 = getelementptr inbounds i32, i32* %41, i64 4
  store i32 %x, i32* %42, align 4, !alias.scope !4, !noalias !3, !tbaa !35
  %43 = load %struct.nish_array*, %struct.nish_array** %event.addr, align 8
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 0
  %45 = load i64, i64* %44, align 8, !alias.scope !3, !noalias !4, !tbaa !32
  %46 = icmp ult i64 5, %45
  br i1 %46, label %bounds.ok.3, label %bounds.fail.3

bounds.fail.3:
  call void @nish_panic_index(i64 5, i64 %45)
  unreachable

bounds.ok.3:
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 2
  %48 = load i8*, i8** %47, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %49 = bitcast i8* %48 to i32*
  %50 = getelementptr inbounds i32, i32* %49, i64 5
  store i32 %y, i32* %50, align 4, !alias.scope !4, !noalias !3, !tbaa !35
  %51 = load %struct.nish_array*, %struct.nish_array** %event.addr, align 8
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 0
  %53 = load i64, i64* %52, align 8, !alias.scope !3, !noalias !4, !tbaa !32
  %54 = icmp ult i64 6, %53
  br i1 %54, label %bounds.ok.4, label %bounds.fail.4

bounds.fail.4:
  call void @nish_panic_index(i64 6, i64 %53)
  unreachable

bounds.ok.4:
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 2
  %56 = load i8*, i8** %55, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %57 = bitcast i8* %56 to i32*
  %58 = getelementptr inbounds i32, i32* %57, i64 6
  store i32 %ofFinger, i32* %58, align 4, !alias.scope !4, !noalias !3, !tbaa !35
  %59 = load %struct.nish_array*, %struct.nish_array** %event.addr, align 8
  %60 = fmul double %at, 0x4020000000000000
  %61 = call i32 @llvm.fptosi.sat.i32.f64(double %60)
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %59, i64 0, i32 0
  %63 = load i64, i64* %62, align 8, !alias.scope !3, !noalias !4, !tbaa !32
  %64 = icmp ult i64 10, %63
  br i1 %64, label %bounds.ok.5, label %bounds.fail.5

bounds.fail.5:
  call void @nish_panic_index(i64 10, i64 %63)
  unreachable

bounds.ok.5:
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %59, i64 0, i32 2
  %66 = load i8*, i8** %65, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %67 = bitcast i8* %66 to i32*
  %68 = getelementptr inbounds i32, i32* %67, i64 10
  store i32 %61, i32* %68, align 4, !alias.scope !4, !noalias !3, !tbaa !35
  %69 = load %struct.nish_array*, %struct.nish_array** %event.addr, align 8
  %70 = call i32 @nish.gfxPushWindowEvent(%struct.nish_array* %69)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @send$(i32 noundef %kind, i32 noundef %button, i32 noundef %y, i32 noundef %ofFinger, double noundef %at) #0 {
entry:
  call void @sendAt(i32 %kind, i32 %button, i32 50, i32 %y, i32 %ofFinger, double %at)
  ret void
}

define internal void @finger(i32 noundef %kind, i32 noundef %y, double noundef %at) #0 {
entry:
  %0 = icmp eq i32 %kind, 11
  br i1 %0, label %if.then, label %if.else

if.then:
  call void @send$(i32 4, i32 0, i32 %y, i32 0, double %at)
  br label %if.end

if.else:
  %1 = icmp eq i32 %kind, 9
  br i1 %1, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %2 = phi i32 [ 5, %cond.true ], [ 6, %cond.false ]
  call void @send$(i32 %2, i32 1, i32 %y, i32 1, double %at)
  br label %if.end

if.end:
  call void @send$(i32 %kind, i32 7, i32 %y, i32 0, double %at)
  ret void
}

define internal void @frame(%struct.UiApp* noundef nonnull align 8 dereferenceable(80) nocapture %app, double noundef %now) #0 {
entry:
  %0 = sext i32 19 to i64
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_1_GFX_APP, i64 0, i32 2
  %2 = load i8*, i8** %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = bitcast i8* %2 to double*
  %4 = getelementptr inbounds double, double* %3, i64 %0
  store double %now, double* %4, align 8, !alias.scope !4, !noalias !3, !tbaa !37
  %5 = call i1 @nish.UiApp.draw(%struct.UiApp* %app)
  ret void
}

define internal noundef double @rest(%struct.UiApp* noundef nonnull align 8 dereferenceable(80) nocapture %app, double noundef %start, double noundef %ms) #0 {
entry:
  %now.addr = alloca double, align 8
  %i.addr = alloca i32, align 4
  store double %start, double* %now.addr, align 8
  %0 = call i1 @nish.gfxTakeRedraw()
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %1 = load i32, i32* %i.addr, align 4
  %2 = icmp slt i32 %1, 10000
  br i1 %2, label %for.body, label %for.end

for.body:
  %3 = load double, double* %now.addr, align 8
  %4 = fadd double %3, %ms
  store double %4, double* %now.addr, align 8
  %5 = load double, double* %now.addr, align 8
  call void @frame(%struct.UiApp* %app, double %5)
  %6 = call i1 @nish.gfxTakeRedraw()
  %7 = xor i1 %6, true
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = load double, double* %now.addr, align 8
  ret double %8

if.end:
  br label %for.inc

for.inc:
  %9 = load i32, i32* %i.addr, align 4
  %10 = add nsw i32 %9, 1
  store i32 %10, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %11 = fneg double 0x3FF0000000000000
  ret double %11
}

define internal noundef double @flick(%struct.UiApp* noundef nonnull align 8 dereferenceable(80) nocapture %app, double noundef %start) #0 {
entry:
  %i.addr = alloca i32, align 4
  call void @finger(i32 9, i32 140, double %start)
  call void @frame(%struct.UiApp* %app, double %start)
  store i32 1, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp sle i32 %0, 10
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = load i32, i32* %i.addr, align 4
  %3 = sitofp i32 %2 to double
  %4 = fmul double 0x4024000000000000, %3
  %5 = fsub double 0x4061800000000000, %4
  %6 = call i32 @llvm.fptosi.sat.i32.f64(double %5)
  %7 = load i32, i32* %i.addr, align 4
  %8 = sitofp i32 %7 to double
  %9 = fmul double 0x4024000000000000, %8
  %10 = fadd double %start, %9
  call void @finger(i32 11, i32 %6, double %10)
  %11 = load i32, i32* %i.addr, align 4
  %12 = sitofp i32 %11 to double
  %13 = fmul double 0x4024000000000000, %12
  %14 = fadd double %start, %13
  call void @frame(%struct.UiApp* %app, double %14)
  br label %for.inc

for.inc:
  %15 = load i32, i32* %i.addr, align 4
  %16 = add nsw i32 %15, 1
  store i32 %16, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %17 = fadd double %start, 0x4059000000000000
  call void @finger(i32 10, i32 40, double %17)
  %18 = fadd double %start, 0x405B800000000000
  call void @frame(%struct.UiApp* %app, double %18)
  %19 = fadd double %start, 0x405B800000000000
  ret double %19
}

define internal noundef nonnull align 8 dereferenceable(80) %struct.UiApp* @appOf(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %app.addr = alloca %struct.UiApp*, align 8
  %0 = call i8* @nish_alloc_struct(i64 80)
  %1 = bitcast i8* %0 to %struct.UiApp*
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  call void @nish.UiApp.constructor(%struct.UiApp* %1, %struct.Ui* %2)
  store %struct.UiApp* %1, %struct.UiApp** %app.addr, align 8
  %3 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %4 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %3, i32 0, i32 0
  %5 = load %struct.Ui*, %struct.Ui** %4, align 8, !tbaa !39
  call void @nish.Ui.viewport(%struct.Ui* %5, i32 200, i32 200, double 0x3FF0000000000000)
  %6 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  ret %struct.UiApp* %6
}

define internal void @sleeps(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %app.addr = alloca %struct.UiApp*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %s.addr = alloca %struct.Scroll*, align 8
  %up.addr = alloca double, align 8
  %last.addr = alloca double, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.UiApp* @appOf(%struct.Rt* %2)
  store %struct.UiApp* %3, %struct.UiApp** %app.addr, align 8
  %4 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %5 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %4, i32 0, i32 0
  %6 = load %struct.Ui*, %struct.Ui** %5, align 8, !tbaa !39
  store %struct.Ui* %6, %struct.Ui** %ui.addr, align 8
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %9 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %8)
  %10 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %9, i32 500)
  %11 = call %struct.Scroll* @view(%struct.Ui* %7, %struct.UiNode* %10, i32 200)
  store %struct.Scroll* %11, %struct.Scroll** %s.addr, align 8
  %12 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %12, double 0x408F400000000000)
  %13 = call i1 @nish.gfxPushInput(i32 2, i32 1, i32 0, i32 0, i32 1, i32 50, i32 50)
  %14 = call i1 @nish.gfxPushInput(i32 2, i32 1, i32 0, i32 0, i32 3, i32 50, i32 50)
  %15 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %15, double 0x408F900000000000)
  %16 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %16, double 0x408FE00000000000)
  %17 = call i1 @nish.gfxTakeRedraw()
  call void @turn(i32 48)
  %18 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %18, double 0x4090180000000000)
  %19 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %20 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %19, i32 0, i32 2
  %21 = load %struct.Signal$f64*, %struct.Signal$f64** %20, align 8, !tbaa !27
  %22 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %21)
  %23 = fcmp oeq double %22, 0x4048000000000000
  br i1 %23, label %land.rhs, label %land.end

land.rhs:
  %24 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %25 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %24, i32 0, i32 3
  %26 = load %struct.UiNode*, %struct.UiNode** %25, align 8, !tbaa !40
  %27 = call double @nish.UiNode.y(%struct.UiNode* %26)
  %28 = fneg double 0x4048000000000000
  %29 = fcmp oeq double %27, %28
  br label %land.end

land.end:
  %30 = phi i1 [ false, %entry ], [ %29, %land.rhs ]
  %31 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [45 x i8] }* @.str.44 to i8*), i1 %30)
  %32 = call i1 @nish.gfxTakeRedraw()
  %33 = xor i1 %32, true
  %34 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.45 to i8*), i1 %33)
  %35 = call i1 @nish.gfxPushInput(i32 1, i32 10, i32 0, i32 0, i32 1, i32 0, i32 0)
  %36 = call i1 @nish.gfxPushInput(i32 1, i32 27, i32 0, i32 0, i32 1, i32 0, i32 0)
  %37 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %37, double 0x4090400000000000)
  %38 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %38, double 0x4090680000000000)
  %39 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %40 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %39, i32 0, i32 2
  %41 = load %struct.Signal$f64*, %struct.Signal$f64** %40, align 8, !tbaa !27
  %42 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %41)
  %43 = fcmp oeq double %42, 0x4072C00000000000
  %44 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.46 to i8*), i1 %43)
  %45 = call i1 @nish.gfxTakeRedraw()
  call void @turn(i32 48)
  %46 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %46, double 0x4090900000000000)
  %47 = call i1 @nish.gfxTakeRedraw()
  %48 = xor i1 %47, true
  br i1 %48, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %49 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %50 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %49, i32 0, i32 1
  %51 = load %struct.Paint*, %struct.Paint** %50, align 8, !tbaa !41
  %52 = getelementptr inbounds %struct.Paint, %struct.Paint* %51, i32 0, i32 3
  %53 = load i32, i32* %52, align 4, !tbaa !43
  %54 = icmp eq i32 %53, 0
  br label %land.end.1

land.end.1:
  %55 = phi i1 [ false, %land.end ], [ %54, %land.rhs.1 ]
  %56 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.47 to i8*), i1 %55)
  %57 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %58 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %57, i32 0, i32 2
  %59 = load %struct.Signal$f64*, %struct.Signal$f64** %58, align 8, !tbaa !27
  %60 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %59, double 0x0000000000000000)
  %61 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %61, double 0x4090B80000000000)
  call void @finger(i32 9, i32 150, double 0x4090E00000000000)
  %62 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %62, double 0x4090E00000000000)
  call void @finger(i32 11, i32 90, double 0x4091080000000000)
  %63 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %63, double 0x4091080000000000)
  %64 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %65 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %64, i32 0, i32 2
  %66 = load %struct.Signal$f64*, %struct.Signal$f64** %65, align 8, !tbaa !27
  %67 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %66)
  %68 = fcmp oeq double %67, 0x404E000000000000
  br i1 %68, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %69 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %70 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %69, i32 0, i32 3
  %71 = load %struct.UiNode*, %struct.UiNode** %70, align 8, !tbaa !40
  %72 = call double @nish.UiNode.y(%struct.UiNode* %71)
  %73 = fneg double 0x404E000000000000
  %74 = fcmp oeq double %72, %73
  br label %land.end.2

land.end.2:
  %75 = phi i1 [ false, %land.end.1 ], [ %74, %land.rhs.2 ]
  %76 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [44 x i8] }* @.str.48 to i8*), i1 %75)
  call void @finger(i32 10, i32 90, double 0x4092C00000000000)
  %77 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %77, double 0x4092C00000000000)
  %78 = call i1 @nish.gfxTakeRedraw()
  %79 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %79, double 0x4092E80000000000)
  %80 = call i1 @nish.gfxTakeRedraw()
  %81 = xor i1 %80, true
  br i1 %81, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %82 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %83 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %82, i32 0, i32 2
  %84 = load %struct.Signal$f64*, %struct.Signal$f64** %83, align 8, !tbaa !27
  %85 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %84)
  %86 = fcmp oeq double %85, 0x404E000000000000
  br label %land.end.3

land.end.3:
  %87 = phi i1 [ false, %land.end.2 ], [ %86, %land.rhs.3 ]
  %88 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [42 x i8] }* @.str.49 to i8*), i1 %87)
  %89 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %90 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %89, i32 0, i32 2
  %91 = load %struct.Signal$f64*, %struct.Signal$f64** %90, align 8, !tbaa !27
  %92 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %91, double 0x0000000000000000)
  %93 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %94 = call double @flick(%struct.UiApp* %93, double 0x409F400000000000)
  store double %94, double* %up.addr, align 8
  %95 = call i1 @nish.gfxTakeRedraw()
  %96 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.50 to i8*), i1 %95)
  %97 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %98 = load double, double* %up.addr, align 8
  %99 = call double @rest(%struct.UiApp* %97, double %98, double 0x4024000000000000)
  store double %99, double* %last.addr, align 8
  %100 = load double, double* %last.addr, align 8
  %101 = load double, double* %up.addr, align 8
  %102 = fadd double %101, 0x4079000000000000
  %103 = fcmp ogt double %100, %102
  br i1 %103, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %104 = load double, double* %last.addr, align 8
  %105 = load double, double* %up.addr, align 8
  %106 = fadd double %105, 0x4082C00000000000
  %107 = fcmp olt double %104, %106
  br label %land.end.4

land.end.4:
  %108 = phi i1 [ false, %land.end.3 ], [ %107, %land.rhs.4 ]
  %109 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.51 to i8*), i1 %108)
  %110 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %111 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %110, i32 0, i32 2
  %112 = load %struct.Signal$f64*, %struct.Signal$f64** %111, align 8, !tbaa !27
  %113 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %112)
  %114 = fsub double %113, 0x4059000000000000
  %115 = call i1 @isNear(double %114, double 0x4068400000000000)
  br i1 %115, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %116 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %117 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %116, i32 0, i32 3
  %118 = load %struct.UiNode*, %struct.UiNode** %117, align 8, !tbaa !40
  %119 = call double @nish.UiNode.y(%struct.UiNode* %118)
  %120 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %121 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %120, i32 0, i32 2
  %122 = load %struct.Signal$f64*, %struct.Signal$f64** %121, align 8, !tbaa !27
  %123 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %122)
  %124 = call double @nish_floor(double %123)
  %125 = fsub double %123, %124
  %126 = fcmp oge double %125, 0x3FE0000000000000
  %127 = fadd double %124, 0x3FF0000000000000
  %128 = select i1 %126, double %127, double %124
  %129 = call double @llvm.copysign.f64(double %128, double %123)
  %130 = fneg double %129
  %131 = fcmp oeq double %119, %130
  br label %land.end.5

land.end.5:
  %132 = phi i1 [ false, %land.end.4 ], [ %131, %land.rhs.5 ]
  %133 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.52 to i8*), i1 %132)
  ret void
}

define hidden noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @buildView(%struct.Row* noundef nonnull readonly align 8 dereferenceable(32) nocapture %row) #0 {
entry:
  %0 = getelementptr inbounds %struct.Row, %struct.Row* %row, i32 0, i32 0
  %1 = load %struct.Ui*, %struct.Ui** %0, align 8, !tbaa !45
  %2 = getelementptr inbounds %struct.Row, %struct.Row* %row, i32 0, i32 0
  %3 = load %struct.Ui*, %struct.Ui** %2, align 8, !tbaa !45
  %4 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %3)
  %5 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %4, i32 1000)
  %6 = call %struct.Scroll* @nish.scrollView(%struct.Ui* %1, %struct.UiNode* %5)
  %7 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %6, i32 0, i32 0
  %8 = load %struct.UiNode*, %struct.UiNode** %7, align 8, !tbaa !20
  ret %struct.UiNode* %8
}

define internal void @inners(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %list.addr = alloca %struct.VirtualList*, align 8
  %input.addr = alloca %struct.Input*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Ui* @nish.makeUi(%struct.Rt* %2)
  store %struct.Ui* %3, %struct.Ui** %ui.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %4, i32 200, i32 600, double 0x3FF0000000000000)
  %5 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %6 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %7 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %6, i32 1000)
  %8 = call %struct.VirtualList* @nish.virtualList(%struct.Ui* %5, %struct.Signal$i32* %7, i32 100, i32 1)
  store %struct.VirtualList* %8, %struct.VirtualList** %list.addr, align 8
  %9 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %10 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %9, i32 0, i32 0
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !47
  %12 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %11, i32 100)
  %13 = call i8* @nish_alloc_struct(i64 104)
  %14 = bitcast i8* %13 to %struct.Input*
  %15 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %14, %struct.Ui* %15)
  store %struct.Input* %14, %struct.Input** %input.addr, align 8
  %16 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %17 = getelementptr inbounds %struct.Ui, %struct.Ui* %16, i32 0, i32 1
  %18 = load %struct.Dirty*, %struct.Dirty** %17, align 8, !tbaa !26
  call void @nish.Dirty.frame(%struct.Dirty* %18)
  %19 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %19, i32 1, double 0x4049000000000000, double 0x4056800000000000, i32 1, double 0x408F400000000000)
  %20 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %20, i32 1, double 0x4049000000000000, double 0x404E000000000000, i32 4, double 0x408F900000000000)
  %21 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %21, i32 1, double 0x4049000000000000, double 0x403E000000000000, i32 4, double 0x408FE00000000000)
  %22 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.touch(%struct.Input* %22, i32 1, double 0x4049000000000000, double 0x403E000000000000, i32 3, double 0x408FE00000000000)
  %23 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %24 = call i1 @nish.Input.tick(%struct.Input* %23, double 0x4090180000000000)
  br i1 %24, label %land.rhs, label %land.end

land.rhs:
  %25 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %26 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %25, i32 0, i32 1
  %27 = load %struct.Scroll*, %struct.Scroll** %26, align 8, !tbaa !48
  %28 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %27, i32 0, i32 2
  %29 = load %struct.Signal$f64*, %struct.Signal$f64** %28, align 8, !tbaa !27
  %30 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %29)
  %31 = fcmp oeq double %30, 0x0000000000000000
  br label %land.end

land.end:
  %32 = phi i1 [ false, %entry ], [ %31, %land.rhs ]
  %33 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.53 to i8*), i1 %32)
  %34 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  call void @nish.VirtualList.scrollToIndex(%struct.VirtualList* %34, i32 500)
  %35 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %36 = getelementptr inbounds %struct.Ui, %struct.Ui* %35, i32 0, i32 1
  %37 = load %struct.Dirty*, %struct.Dirty** %36, align 8, !tbaa !26
  call void @nish.Dirty.frame(%struct.Dirty* %37)
  %38 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %39 = getelementptr inbounds %struct.Ui, %struct.Ui* %38, i32 0, i32 13
  %40 = load %struct.Routing*, %struct.Routing** %39, align 8, !tbaa !49
  %41 = getelementptr inbounds %struct.Routing, %struct.Routing* %40, i32 0, i32 6
  %42 = load %struct.UiNode*, %struct.UiNode** %41, align 8, !tbaa !51
  %43 = icmp eq %struct.UiNode* %42, null
  %44 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.54 to i8*), i1 %43)
  ret void
}

define internal void @taps(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %app.addr = alloca %struct.UiApp*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %store.addr = alloca %struct.Store$$Tally*, align 8
  %tally.addr = alloca %struct.Tally*, align 8
  %list.addr = alloca %struct.UiNode*, align 8
  %s.addr = alloca %struct.Scroll*, align 8
  %beside.addr = alloca %struct.Tally*, align 8
  %button.addr = alloca %struct.UiNode*, align 8
  %up.addr = alloca double, align 8
  %at.addr = alloca double, align 8
  %caught.addr = alloca double, align 8
  %again.addr = alloca double, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.UiApp* @appOf(%struct.Rt* %2)
  store %struct.UiApp* %3, %struct.UiApp** %app.addr, align 8
  %4 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %5 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %4, i32 0, i32 0
  %6 = load %struct.Ui*, %struct.Ui** %5, align 8, !tbaa !39
  store %struct.Ui* %6, %struct.Ui** %ui.addr, align 8
  %7 = call i8* @nish_alloc_struct(i64 96)
  %8 = bitcast i8* %7 to %struct.Store$$Tally*
  %9 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %10 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %11 = call i32 @nish.Rt.addStore(%struct.Rt* %10, i32 1)
  call void @nish.Store$$Tally.constructor(%struct.Store$$Tally* %8, %struct.Rt* %9, i32 %11)
  store %struct.Store$$Tally* %8, %struct.Store$$Tally** %store.addr, align 8
  %12 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORE, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = bitcast i8* %14 to %struct.Store$$Tally**
  %16 = getelementptr inbounds %struct.Store$$Tally*, %struct.Store$$Tally** %15, i64 0
  store %struct.Store$$Tally* %12, %struct.Store$$Tally** %16, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %17 = call i8* @nish_alloc_struct(i64 24)
  %18 = bitcast i8* %17 to %struct.Tally*
  %19 = getelementptr inbounds %struct.Tally, %struct.Tally* %18, i32 0, i32 0
  store double 0x0000000000000000, double* %19, align 8, !tbaa !15
  %20 = getelementptr inbounds %struct.Tally, %struct.Tally* %18, i32 0, i32 1
  store double 0x0000000000000000, double* %20, align 8, !tbaa !16
  %21 = getelementptr inbounds %struct.Tally, %struct.Tally* %18, i32 0, i32 2
  store double 0x0000000000000000, double* %21, align 8, !tbaa !17
  store %struct.Tally* %18, %struct.Tally** %tally.addr, align 8
  %22 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %23 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %22)
  %24 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %23, i32 20000)
  %25 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %26 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %27 = call %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* %25, %struct.Tally* %26, i32 1)
  %28 = call %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* %24, %struct.Handler* %27)
  %29 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %30 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %31 = call %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* %29, %struct.Tally* %30, i32 2)
  %32 = call %struct.UiNode* @nish.UiNode.onPointerDown(%struct.UiNode* %28, %struct.Handler* %31)
  store %struct.UiNode* %32, %struct.UiNode** %list.addr, align 8
  %33 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %34 = load %struct.UiNode*, %struct.UiNode** %list.addr, align 8
  %35 = call %struct.Scroll* @view(%struct.Ui* %33, %struct.UiNode* %34, i32 150)
  store %struct.Scroll* %35, %struct.Scroll** %s.addr, align 8
  %36 = call i8* @nish_alloc_struct(i64 24)
  %37 = bitcast i8* %36 to %struct.Tally*
  %38 = getelementptr inbounds %struct.Tally, %struct.Tally* %37, i32 0, i32 0
  store double 0x0000000000000000, double* %38, align 8, !tbaa !15
  %39 = getelementptr inbounds %struct.Tally, %struct.Tally* %37, i32 0, i32 1
  store double 0x0000000000000000, double* %39, align 8, !tbaa !16
  %40 = getelementptr inbounds %struct.Tally, %struct.Tally* %37, i32 0, i32 2
  store double 0x0000000000000000, double* %40, align 8, !tbaa !17
  store %struct.Tally* %37, %struct.Tally** %beside.addr, align 8
  %41 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %42 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %41)
  %43 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %42, i32 50)
  %44 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %45 = load %struct.Tally*, %struct.Tally** %beside.addr, align 8
  %46 = call %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* %44, %struct.Tally* %45, i32 1)
  %47 = call %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* %43, %struct.Handler* %46)
  store %struct.UiNode* %47, %struct.UiNode** %button.addr, align 8
  %48 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %49 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %48)
  %50 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %51 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %50, i32 0, i32 0
  %52 = load %struct.UiNode*, %struct.UiNode** %51, align 8, !tbaa !20
  %53 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %49, %struct.UiNode* %52)
  %54 = load %struct.UiNode*, %struct.UiNode** %button.addr, align 8
  %55 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %53, %struct.UiNode* %54)
  %56 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %56, double 0x408F400000000000)
  call void @finger(i32 9, i32 60, double 0x408F900000000000)
  %57 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %57, double 0x408F900000000000)
  call void @finger(i32 10, i32 60, double 0x4090680000000000)
  %58 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %58, double 0x4090680000000000)
  %59 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %60 = getelementptr inbounds %struct.Tally, %struct.Tally* %59, i32 0, i32 1
  %61 = load double, double* %60, align 8, !tbaa !16
  %62 = call i8* @nish_str_from_f64(double %61)
  %63 = call i8* @nish_str_concat(i8* %62, i8* bitcast ({ i64, [2 x i8] }* @.str.34 to i8*))
  %64 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %65 = getelementptr inbounds %struct.Tally, %struct.Tally* %64, i32 0, i32 0
  %66 = load double, double* %65, align 8, !tbaa !15
  %67 = call i8* @nish_str_from_f64(double %66)
  %68 = call i8* @nish_str_concat(i8* %63, i8* %67)
  %69 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.55 to i8*), i8* %68, i8* bitcast ({ i64, [4 x i8] }* @.str.56 to i8*))
  call void @finger(i32 9, i32 60, double 0x4091300000000000)
  call void @finger(i32 10, i32 60, double 0x4091580000000000)
  %70 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %70, double 0x4091580000000000)
  %71 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %72 = getelementptr inbounds %struct.Tally, %struct.Tally* %71, i32 0, i32 1
  %73 = load double, double* %72, align 8, !tbaa !16
  %74 = call i8* @nish_str_from_f64(double %73)
  %75 = call i8* @nish_str_concat(i8* %74, i8* bitcast ({ i64, [2 x i8] }* @.str.34 to i8*))
  %76 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %77 = getelementptr inbounds %struct.Tally, %struct.Tally* %76, i32 0, i32 0
  %78 = load double, double* %77, align 8, !tbaa !15
  %79 = call i8* @nish_str_from_f64(double %78)
  %80 = call i8* @nish_str_concat(i8* %75, i8* %79)
  %81 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.57 to i8*), i8* %80, i8* bitcast ({ i64, [4 x i8] }* @.str.58 to i8*))
  call void @send$(i32 5, i32 1, i32 60, i32 0, double 0x4092C00000000000)
  %82 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %82, double 0x4092C00000000000)
  call void @send$(i32 6, i32 1, i32 60, i32 0, double 0x4092E80000000000)
  %83 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %83, double 0x4092E80000000000)
  %84 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %85 = getelementptr inbounds %struct.Tally, %struct.Tally* %84, i32 0, i32 1
  %86 = load double, double* %85, align 8, !tbaa !16
  %87 = call i8* @nish_str_from_f64(double %86)
  %88 = call i8* @nish_str_concat(i8* %87, i8* bitcast ({ i64, [2 x i8] }* @.str.34 to i8*))
  %89 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %90 = getelementptr inbounds %struct.Tally, %struct.Tally* %89, i32 0, i32 0
  %91 = load double, double* %90, align 8, !tbaa !15
  %92 = call i8* @nish_str_from_f64(double %91)
  %93 = call i8* @nish_str_concat(i8* %88, i8* %92)
  %94 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.59 to i8*), i8* %93, i8* bitcast ({ i64, [4 x i8] }* @.str.60 to i8*))
  call void @finger(i32 9, i32 60, double 0x4094500000000000)
  %95 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %95, double 0x4094500000000000)
  call void @send$(i32 10, i32 7, i32 60, i32 0, double 0x4094780000000000)
  %96 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %96, double 0x4094780000000000)
  call void @send$(i32 6, i32 1, i32 60, i32 1, double 0x4094780000000000)
  %97 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %97, double 0x4094A00000000000)
  %98 = load %struct.UiNode*, %struct.UiNode** %list.addr, align 8
  %99 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %98)
  %100 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %99, i32 0, i32 0
  %101 = load %struct.Signal$bool*, %struct.Signal$bool** %100, align 8, !tbaa !52
  %102 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %101)
  %103 = xor i1 %102, true
  %104 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.61 to i8*), i1 %103)
  %105 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %106 = call double @flick(%struct.UiApp* %105, double 0x409F400000000000)
  store double %106, double* %up.addr, align 8
  %107 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %108 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %107, i32 0, i32 2
  %109 = load %struct.Signal$f64*, %struct.Signal$f64** %108, align 8, !tbaa !27
  %110 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %109)
  store double %110, double* %at.addr, align 8
  %111 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %112 = getelementptr inbounds %struct.Tally, %struct.Tally* %111, i32 0, i32 0
  store double 0x0000000000000000, double* %112, align 8, !tbaa !15
  %113 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %114 = getelementptr inbounds %struct.Tally, %struct.Tally* %113, i32 0, i32 1
  store double 0x0000000000000000, double* %114, align 8, !tbaa !16
  %115 = load double, double* %up.addr, align 8
  %116 = fadd double %115, 0x4024000000000000
  call void @finger(i32 9, i32 60, double %116)
  %117 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %118 = load double, double* %up.addr, align 8
  %119 = fadd double %118, 0x4024000000000000
  call void @frame(%struct.UiApp* %117, double %119)
  %120 = load double, double* %up.addr, align 8
  %121 = fadd double %120, 0x4034000000000000
  call void @finger(i32 10, i32 60, double %121)
  %122 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %123 = load double, double* %up.addr, align 8
  %124 = fadd double %123, 0x4034000000000000
  call void @frame(%struct.UiApp* %122, double %124)
  %125 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %126 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %125, i32 0, i32 2
  %127 = load %struct.Signal$f64*, %struct.Signal$f64** %126, align 8, !tbaa !27
  %128 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %127)
  store double %128, double* %caught.addr, align 8
  %129 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %130 = load double, double* %up.addr, align 8
  %131 = fadd double %130, 0x4034000000000000
  %132 = call double @rest(%struct.UiApp* %129, double %131, double 0x4024000000000000)
  %133 = load double, double* %at.addr, align 8
  %134 = fcmp ogt double %133, 0x405A400000000000
  br i1 %134, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %135 = load double, double* %caught.addr, align 8
  %136 = load double, double* %at.addr, align 8
  %137 = fcmp oeq double %135, %136
  br label %land.end.1

land.end.1:
  %138 = phi i1 [ false, %entry ], [ %137, %land.rhs.1 ]
  br i1 %138, label %land.rhs, label %land.end

land.rhs:
  %139 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %140 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %139, i32 0, i32 2
  %141 = load %struct.Signal$f64*, %struct.Signal$f64** %140, align 8, !tbaa !27
  %142 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %141)
  %143 = load double, double* %caught.addr, align 8
  %144 = fcmp oeq double %142, %143
  br label %land.end

land.end:
  %145 = phi i1 [ false, %land.end.1 ], [ %144, %land.rhs ]
  %146 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.62 to i8*), i1 %145)
  %147 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %148 = getelementptr inbounds %struct.Tally, %struct.Tally* %147, i32 0, i32 1
  %149 = load double, double* %148, align 8, !tbaa !16
  %150 = call i8* @nish_str_from_f64(double %149)
  %151 = call i8* @nish_str_concat(i8* %150, i8* bitcast ({ i64, [2 x i8] }* @.str.34 to i8*))
  %152 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %153 = getelementptr inbounds %struct.Tally, %struct.Tally* %152, i32 0, i32 0
  %154 = load double, double* %153, align 8, !tbaa !15
  %155 = call i8* @nish_str_from_f64(double %154)
  %156 = call i8* @nish_str_concat(i8* %151, i8* %155)
  %157 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.63 to i8*), i8* %156, i8* bitcast ({ i64, [4 x i8] }* @.str.64 to i8*))
  %158 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %159 = call double @flick(%struct.UiApp* %158, double 0x40AF400000000000)
  store double %159, double* %again.addr, align 8
  %160 = load double, double* %again.addr, align 8
  %161 = fadd double %160, 0x4024000000000000
  call void @finger(i32 9, i32 170, double %161)
  %162 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %163 = load double, double* %again.addr, align 8
  %164 = fadd double %163, 0x4024000000000000
  call void @frame(%struct.UiApp* %162, double %164)
  %165 = load double, double* %again.addr, align 8
  %166 = fadd double %165, 0x4034000000000000
  call void @finger(i32 10, i32 170, double %166)
  %167 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %168 = load double, double* %again.addr, align 8
  %169 = fadd double %168, 0x4034000000000000
  call void @frame(%struct.UiApp* %167, double %169)
  %170 = load %struct.Tally*, %struct.Tally** %beside.addr, align 8
  %171 = getelementptr inbounds %struct.Tally, %struct.Tally* %170, i32 0, i32 0
  %172 = load double, double* %171, align 8, !tbaa !15
  %173 = fcmp oeq double %172, 0x3FF0000000000000
  %174 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.65 to i8*), i1 %173)
  ret void
}

define internal void @quicks(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %app.addr = alloca %struct.UiApp*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %store.addr = alloca %struct.Store$$Tally*, align 8
  %list.addr = alloca %struct.UiNode*, align 8
  %lower.addr = alloca %struct.Tally*, align 8
  %upper.addr = alloca %struct.Tally*, align 8
  %s.addr = alloca %struct.Scroll*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.UiApp* @appOf(%struct.Rt* %2)
  store %struct.UiApp* %3, %struct.UiApp** %app.addr, align 8
  %4 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %5 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %4, i32 0, i32 0
  %6 = load %struct.Ui*, %struct.Ui** %5, align 8, !tbaa !39
  store %struct.Ui* %6, %struct.Ui** %ui.addr, align 8
  %7 = call i8* @nish_alloc_struct(i64 96)
  %8 = bitcast i8* %7 to %struct.Store$$Tally*
  %9 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %10 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %11 = call i32 @nish.Rt.addStore(%struct.Rt* %10, i32 1)
  call void @nish.Store$$Tally.constructor(%struct.Store$$Tally* %8, %struct.Rt* %9, i32 %11)
  store %struct.Store$$Tally* %8, %struct.Store$$Tally** %store.addr, align 8
  %12 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORE, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = bitcast i8* %14 to %struct.Store$$Tally**
  %16 = getelementptr inbounds %struct.Store$$Tally*, %struct.Store$$Tally** %15, i64 0
  store %struct.Store$$Tally* %12, %struct.Store$$Tally** %16, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %17 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %18 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %17)
  store %struct.UiNode* %18, %struct.UiNode** %list.addr, align 8
  %19 = call i8* @nish_alloc_struct(i64 24)
  %20 = bitcast i8* %19 to %struct.Tally*
  %21 = getelementptr inbounds %struct.Tally, %struct.Tally* %20, i32 0, i32 0
  store double 0x0000000000000000, double* %21, align 8, !tbaa !15
  %22 = getelementptr inbounds %struct.Tally, %struct.Tally* %20, i32 0, i32 1
  store double 0x0000000000000000, double* %22, align 8, !tbaa !16
  %23 = getelementptr inbounds %struct.Tally, %struct.Tally* %20, i32 0, i32 2
  store double 0x0000000000000000, double* %23, align 8, !tbaa !17
  store %struct.Tally* %20, %struct.Tally** %lower.addr, align 8
  %24 = call i8* @nish_alloc_struct(i64 24)
  %25 = bitcast i8* %24 to %struct.Tally*
  %26 = getelementptr inbounds %struct.Tally, %struct.Tally* %25, i32 0, i32 0
  store double 0x0000000000000000, double* %26, align 8, !tbaa !15
  %27 = getelementptr inbounds %struct.Tally, %struct.Tally* %25, i32 0, i32 1
  store double 0x0000000000000000, double* %27, align 8, !tbaa !16
  %28 = getelementptr inbounds %struct.Tally, %struct.Tally* %25, i32 0, i32 2
  store double 0x0000000000000000, double* %28, align 8, !tbaa !17
  store %struct.Tally* %25, %struct.Tally** %upper.addr, align 8
  %29 = load %struct.UiNode*, %struct.UiNode** %list.addr, align 8
  %30 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %31 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %30)
  %32 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %31, i32 100)
  %33 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %34 = load %struct.Tally*, %struct.Tally** %upper.addr, align 8
  %35 = call %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* %33, %struct.Tally* %34, i32 1)
  %36 = call %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* %32, %struct.Handler* %35)
  %37 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %29, %struct.UiNode* %36)
  %38 = load %struct.UiNode*, %struct.UiNode** %list.addr, align 8
  %39 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %40 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %39)
  %41 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %40, i32 100)
  %42 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %43 = load %struct.Tally*, %struct.Tally** %lower.addr, align 8
  %44 = call %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* %42, %struct.Tally* %43, i32 1)
  %45 = call %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* %41, %struct.Handler* %44)
  %46 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %38, %struct.UiNode* %45)
  %47 = load %struct.UiNode*, %struct.UiNode** %list.addr, align 8
  %48 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %49 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %48)
  %50 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %49, i32 20000)
  %51 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %47, %struct.UiNode* %50)
  %52 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %53 = load %struct.UiNode*, %struct.UiNode** %list.addr, align 8
  %54 = call %struct.Scroll* @view(%struct.Ui* %52, %struct.UiNode* %53, i32 200)
  store %struct.Scroll* %54, %struct.Scroll** %s.addr, align 8
  %55 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %55, double 0x408F400000000000)
  call void @finger(i32 9, i32 180, double 0x408F900000000000)
  call void @finger(i32 11, i32 100, double 0x408FB00000000000)
  call void @finger(i32 11, i32 20, double 0x408FD00000000000)
  call void @finger(i32 10, i32 20, double 0x408FE00000000000)
  %56 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %56, double 0x408FE00000000000)
  %57 = load %struct.Tally*, %struct.Tally** %upper.addr, align 8
  %58 = getelementptr inbounds %struct.Tally, %struct.Tally* %57, i32 0, i32 0
  %59 = load double, double* %58, align 8, !tbaa !15
  %60 = call i8* @nish_str_from_f64(double %59)
  %61 = call i8* @nish_str_concat(i8* %60, i8* bitcast ({ i64, [2 x i8] }* @.str.34 to i8*))
  %62 = load %struct.Tally*, %struct.Tally** %lower.addr, align 8
  %63 = getelementptr inbounds %struct.Tally, %struct.Tally* %62, i32 0, i32 0
  %64 = load double, double* %63, align 8, !tbaa !15
  %65 = call i8* @nish_str_from_f64(double %64)
  %66 = call i8* @nish_str_concat(i8* %61, i8* %65)
  %67 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.66 to i8*), i8* %66, i8* bitcast ({ i64, [4 x i8] }* @.str.64 to i8*))
  %68 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %69 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %68, i32 0, i32 2
  %70 = load %struct.Signal$f64*, %struct.Signal$f64** %69, align 8, !tbaa !27
  %71 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %70)
  %72 = fcmp oeq double %71, 0x4064000000000000
  %73 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.67 to i8*), i1 %72)
  %74 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %75 = call double @rest(%struct.UiApp* %74, double 0x408FE00000000000, double 0x4030000000000000)
  %76 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %77 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %76, i32 0, i32 2
  %78 = load %struct.Signal$f64*, %struct.Signal$f64** %77, align 8, !tbaa !27
  %79 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %78)
  %80 = fcmp ogt double %79, 0x408F400000000000
  %81 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.68 to i8*), i1 %80)
  %82 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %83 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %82, i32 0, i32 2
  %84 = load %struct.Signal$f64*, %struct.Signal$f64** %83, align 8, !tbaa !27
  %85 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %84, double 0x0000000000000000)
  %86 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %86, double 0x40B3880000000000)
  call void @finger(i32 9, i32 180, double 0x40B3920000000000)
  call void @finger(i32 11, i32 120, double 0x40B3960000000000)
  %87 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %87, double 0x40B39C0000000000)
  %88 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %89 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %88, i32 0, i32 2
  %90 = load %struct.Signal$f64*, %struct.Signal$f64** %89, align 8, !tbaa !27
  %91 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %90)
  %92 = fcmp oeq double %91, 0x404E000000000000
  %93 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [53 x i8] }* @.str.69 to i8*), i1 %92)
  call void @finger(i32 11, i32 110, double 0x40B3A60000000000)
  %94 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %94, double 0x40B3A60000000000)
  call void @finger(i32 10, i32 110, double 0x40B4500000000000)
  %95 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %95, double 0x40B4500000000000)
  %96 = load %struct.Tally*, %struct.Tally** %upper.addr, align 8
  %97 = getelementptr inbounds %struct.Tally, %struct.Tally* %96, i32 0, i32 0
  %98 = load double, double* %97, align 8, !tbaa !15
  %99 = call i8* @nish_str_from_f64(double %98)
  %100 = call i8* @nish_str_concat(i8* %99, i8* bitcast ({ i64, [2 x i8] }* @.str.34 to i8*))
  %101 = load %struct.Tally*, %struct.Tally** %lower.addr, align 8
  %102 = getelementptr inbounds %struct.Tally, %struct.Tally* %101, i32 0, i32 0
  %103 = load double, double* %102, align 8, !tbaa !15
  %104 = call i8* @nish_str_from_f64(double %103)
  %105 = call i8* @nish_str_concat(i8* %100, i8* %104)
  %106 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.70 to i8*), i8* %105, i8* bitcast ({ i64, [4 x i8] }* @.str.64 to i8*))
  %107 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %108 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %107, i32 0, i32 2
  %109 = load %struct.Signal$f64*, %struct.Signal$f64** %108, align 8, !tbaa !27
  %110 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %109, double 0x0000000000000000)
  %111 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %111, double 0x40B7700000000000)
  call void @finger(i32 9, i32 20, double 0x40B77A0000000000)
  call void @finger(i32 10, i32 20, double 0x40B77C0000000000)
  call void @finger(i32 9, i32 180, double 0x40B77E0000000000)
  call void @finger(i32 10, i32 180, double 0x40B7800000000000)
  %112 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %112, double 0x40B7840000000000)
  %113 = load %struct.Tally*, %struct.Tally** %upper.addr, align 8
  %114 = getelementptr inbounds %struct.Tally, %struct.Tally* %113, i32 0, i32 0
  %115 = load double, double* %114, align 8, !tbaa !15
  %116 = call i8* @nish_str_from_f64(double %115)
  %117 = call i8* @nish_str_concat(i8* %116, i8* bitcast ({ i64, [2 x i8] }* @.str.34 to i8*))
  %118 = load %struct.Tally*, %struct.Tally** %lower.addr, align 8
  %119 = getelementptr inbounds %struct.Tally, %struct.Tally* %118, i32 0, i32 0
  %120 = load double, double* %119, align 8, !tbaa !15
  %121 = call i8* @nish_str_from_f64(double %120)
  %122 = call i8* @nish_str_concat(i8* %117, i8* %121)
  %123 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [45 x i8] }* @.str.71 to i8*), i8* %122, i8* bitcast ({ i64, [4 x i8] }* @.str.56 to i8*))
  call void @send$(i32 9, i32 7, i32 180, i32 0, double 0x40B7D40000000000)
  call void @send$(i32 10, i32 7, i32 180, i32 0, double 0x40B7D80000000000)
  %124 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %124, double 0x40B7DE0000000000)
  %125 = load %struct.Tally*, %struct.Tally** %upper.addr, align 8
  %126 = getelementptr inbounds %struct.Tally, %struct.Tally* %125, i32 0, i32 0
  %127 = load double, double* %126, align 8, !tbaa !15
  %128 = call i8* @nish_str_from_f64(double %127)
  %129 = call i8* @nish_str_concat(i8* %128, i8* bitcast ({ i64, [2 x i8] }* @.str.34 to i8*))
  %130 = load %struct.Tally*, %struct.Tally** %lower.addr, align 8
  %131 = getelementptr inbounds %struct.Tally, %struct.Tally* %130, i32 0, i32 0
  %132 = load double, double* %131, align 8, !tbaa !15
  %133 = call i8* @nish_str_from_f64(double %132)
  %134 = call i8* @nish_str_concat(i8* %129, i8* %133)
  %135 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.72 to i8*), i8* %134, i8* bitcast ({ i64, [4 x i8] }* @.str.73 to i8*))
  ret void
}

define internal void @lifts(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %app.addr = alloca %struct.UiApp*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %s.addr = alloca %struct.Scroll*, align 8
  %i.addr = alloca i32, align 4
  %i.addr.1 = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.UiApp* @appOf(%struct.Rt* %2)
  store %struct.UiApp* %3, %struct.UiApp** %app.addr, align 8
  %4 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %5 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %4, i32 0, i32 0
  %6 = load %struct.Ui*, %struct.Ui** %5, align 8, !tbaa !39
  store %struct.Ui* %6, %struct.Ui** %ui.addr, align 8
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %9 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %8)
  %10 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %9, i32 100000)
  %11 = call %struct.Scroll* @view(%struct.Ui* %7, %struct.UiNode* %10, i32 200)
  store %struct.Scroll* %11, %struct.Scroll** %s.addr, align 8
  %12 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %12, double 0x408F400000000000)
  call void @finger(i32 9, i32 190, double 0x408F400000000000)
  %13 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %13, double 0x408F400000000000)
  store i32 1, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %14 = load i32, i32* %i.addr, align 4
  %15 = icmp sle i32 %14, 6
  br i1 %15, label %for.body, label %for.end

for.body:
  %16 = load i32, i32* %i.addr, align 4
  %17 = sitofp i32 %16 to double
  %18 = fmul double 0x403E000000000000, %17
  %19 = fsub double 0x4067C00000000000, %18
  %20 = call i32 @llvm.fptosi.sat.i32.f64(double %19)
  %21 = load i32, i32* %i.addr, align 4
  %22 = sitofp i32 %21 to double
  %23 = fmul double 0x4030000000000000, %22
  %24 = fadd double 0x408F400000000000, %23
  call void @finger(i32 11, i32 %20, double %24)
  %25 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %26 = load i32, i32* %i.addr, align 4
  %27 = sitofp i32 %26 to double
  %28 = fmul double 0x4030000000000000, %27
  %29 = fadd double 0x408F400000000000, %28
  call void @frame(%struct.UiApp* %25, double %29)
  br label %for.inc

for.inc:
  %30 = load i32, i32* %i.addr, align 4
  %31 = add nsw i32 %30, 1
  store i32 %31, i32* %i.addr, align 4
  br label %for.cond

for.end:
  store i32 7, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %32 = load i32, i32* %i.addr.1, align 4
  %33 = icmp sle i32 %32, 20
  br i1 %33, label %for.body.1, label %for.end.1

for.body.1:
  %34 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %35 = load i32, i32* %i.addr.1, align 4
  %36 = sitofp i32 %35 to double
  %37 = fmul double 0x4030000000000000, %36
  %38 = fadd double 0x408F400000000000, %37
  call void @frame(%struct.UiApp* %34, double %38)
  br label %for.inc.1

for.inc.1:
  %39 = load i32, i32* %i.addr.1, align 4
  %40 = add nsw i32 %39, 1
  store i32 %40, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  call void @finger(i32 10, i32 10, double 0x4094A00000000000)
  %41 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %41, double 0x4094A00000000000)
  %42 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %43 = call double @rest(%struct.UiApp* %42, double 0x4094A00000000000, double 0x4030000000000000)
  %44 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %45 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %44, i32 0, i32 2
  %46 = load %struct.Signal$f64*, %struct.Signal$f64** %45, align 8, !tbaa !27
  %47 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %46)
  %48 = fcmp oeq double %47, 0x4066800000000000
  %49 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [52 x i8] }* @.str.74 to i8*), i1 %48)
  call void @finger(i32 9, i32 100, double 0x409F400000000000)
  %50 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %50, double 0x409F400000000000)
  call void @finger(i32 11, i32 40, double 0x409F800000000000)
  %51 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %51, double 0x409F800000000000)
  call void @finger(i32 10, i32 40, double 0x409F800000000000)
  %52 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %52, double 0x409F900000000000)
  %53 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %54 = call double @rest(%struct.UiApp* %53, double 0x409F900000000000, double 0x4030000000000000)
  %55 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %56 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %55, i32 0, i32 2
  %57 = load %struct.Signal$f64*, %struct.Signal$f64** %56, align 8, !tbaa !27
  %58 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %57)
  %59 = fsub double %58, 0x406E000000000000
  %60 = call i1 @isNear(double %59, double 0x409E000000000000)
  %61 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.75 to i8*), i1 %60)
  %62 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %63 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %62, i32 0, i32 2
  %64 = load %struct.Signal$f64*, %struct.Signal$f64** %63, align 8, !tbaa !27
  %65 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %64, double 0x0000000000000000)
  call void @finger(i32 9, i32 100, double 0x40B3880000000000)
  %66 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %66, double 0x40B3880000000000)
  call void @finger(i32 11, i32 40, double 0x40B3980000000000)
  call void @finger(i32 10, i32 40, double 0x40B3980000000000)
  %67 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %67, double 0x40B3980000000000)
  %68 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %69 = call double @rest(%struct.UiApp* %68, double 0x40B3980000000000, double 0x4030000000000000)
  %70 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %71 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %70, i32 0, i32 2
  %72 = load %struct.Signal$f64*, %struct.Signal$f64** %71, align 8, !tbaa !27
  %73 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %72)
  %74 = fsub double %73, 0x404E000000000000
  %75 = call i1 @isNear(double %74, double 0x409E000000000000)
  %76 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.76 to i8*), i1 %75)
  ret void
}

define internal noundef double @farAt(i32 noundef %ms) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %app.addr = alloca %struct.UiApp*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %s.addr = alloca %struct.Scroll*, align 8
  %at.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.UiApp* @appOf(%struct.Rt* %2)
  store %struct.UiApp* %3, %struct.UiApp** %app.addr, align 8
  %4 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %5 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %4, i32 0, i32 0
  %6 = load %struct.Ui*, %struct.Ui** %5, align 8, !tbaa !39
  store %struct.Ui* %6, %struct.Ui** %ui.addr, align 8
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %9 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %8)
  %10 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %9, i32 100000)
  %11 = call %struct.Scroll* @view(%struct.Ui* %7, %struct.UiNode* %10, i32 200)
  store %struct.Scroll* %11, %struct.Scroll** %s.addr, align 8
  %12 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %12, double 0x408F400000000000)
  store i32 0, i32* %at.addr, align 4
  br label %for.cond

for.cond:
  %13 = load i32, i32* %at.addr, align 4
  %14 = icmp sle i32 %13, 128
  br i1 %14, label %for.body, label %for.end

for.body:
  %15 = load i32, i32* %at.addr, align 4
  %16 = srem i32 %15, 8
  %17 = icmp eq i32 %16, 0
  br i1 %17, label %if.then, label %if.end

if.then:
  %18 = load i32, i32* %at.addr, align 4
  %19 = icmp eq i32 %18, 0
  br i1 %19, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %20 = phi i32 [ 9, %cond.true ], [ 11, %cond.false ]
  %21 = load i32, i32* %at.addr, align 4
  %22 = sub nsw i32 180, %21
  %23 = load i32, i32* %at.addr, align 4
  %24 = sitofp i32 %23 to double
  %25 = fadd double 0x408F400000000000, %24
  call void @finger(i32 %20, i32 %22, double %25)
  %26 = load i32, i32* %at.addr, align 4
  %27 = icmp eq i32 %26, 128
  br i1 %27, label %if.then.1, label %if.end.1

if.then.1:
  %28 = load i32, i32* %at.addr, align 4
  %29 = sub nsw i32 180, %28
  %30 = load i32, i32* %at.addr, align 4
  %31 = sitofp i32 %30 to double
  %32 = fadd double 0x408F400000000000, %31
  call void @finger(i32 10, i32 %29, double %32)
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  %33 = load i32, i32* %at.addr, align 4
  %34 = icmp eq i32 %ms, 0
  %35 = icmp eq i32 %33, -2147483648
  %36 = icmp eq i32 %ms, -1
  %37 = and i1 %35, %36
  %38 = or i1 %34, %37
  br i1 %38, label %div.fail, label %div.ok

div.fail:
  call void @nish_panic_div(i1 zeroext %34)
  unreachable

div.ok:
  %39 = srem i32 %33, %ms
  %40 = icmp eq i32 %39, 0
  br i1 %40, label %if.then.2, label %if.end.2

if.then.2:
  %41 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %42 = load i32, i32* %at.addr, align 4
  %43 = sitofp i32 %42 to double
  %44 = fadd double 0x408F400000000000, %43
  call void @frame(%struct.UiApp* %41, double %44)
  br label %if.end.2

if.end.2:
  br label %for.inc

for.inc:
  %45 = load i32, i32* %at.addr, align 4
  %46 = add nsw i32 %45, 1
  store i32 %46, i32* %at.addr, align 4
  br label %for.cond

for.end:
  %47 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %48 = sitofp i32 %ms to double
  %49 = call double @rest(%struct.UiApp* %47, double 0x4091A00000000000, double %48)
  %50 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %51 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %50, i32 0, i32 2
  %52 = load %struct.Signal$f64*, %struct.Signal$f64** %51, align 8, !tbaa !27
  %53 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %52)
  %54 = fsub double %53, 0x4060000000000000
  ret double %54
}

define internal void @frames(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %0 = call double @farAt(i32 8)
  %1 = call i1 @isNear(double %0, double 0x4068400000000000)
  %2 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.77 to i8*), i1 %1)
  %3 = call double @farAt(i32 16)
  %4 = call i1 @isNear(double %3, double 0x4068400000000000)
  %5 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.78 to i8*), i1 %4)
  %6 = call double @farAt(i32 32)
  %7 = call i1 @isNear(double %6, double 0x4068400000000000)
  %8 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.79 to i8*), i1 %7)
  ret void
}

define internal void @ends(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %app.addr = alloca %struct.UiApp*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %s.addr = alloca %struct.Scroll*, align 8
  %up.addr = alloca double, align 8
  %one.addr = alloca double, align 8
  %at.addr = alloca double, align 8
  %two.addr = alloca double, align 8
  %top.addr = alloca double, align 8
  %three.addr = alloca double, align 8
  %place.addr = alloca double, align 8
  %by.addr = alloca double, align 8
  %old.addr = alloca double, align 8
  %shown.addr = alloca double, align 8
  %seen.addr = alloca double, align 8
  %gone.addr = alloca double, align 8
  %kept.addr = alloca double, align 8
  %four.addr = alloca double, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.UiApp* @appOf(%struct.Rt* %2)
  store %struct.UiApp* %3, %struct.UiApp** %app.addr, align 8
  %4 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %5 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %4, i32 0, i32 0
  %6 = load %struct.Ui*, %struct.Ui** %5, align 8, !tbaa !39
  store %struct.Ui* %6, %struct.Ui** %ui.addr, align 8
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %9 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %8)
  %10 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %9, i32 20000)
  %11 = call %struct.Scroll* @view(%struct.Ui* %7, %struct.UiNode* %10, i32 200)
  store %struct.Scroll* %11, %struct.Scroll** %s.addr, align 8
  %12 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @frame(%struct.UiApp* %12, double 0x408F400000000000)
  %13 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %14 = call double @flick(%struct.UiApp* %13, double 0x408F400000000000)
  store double %14, double* %up.addr, align 8
  %15 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %16 = load double, double* %up.addr, align 8
  %17 = fadd double %16, 0x4049000000000000
  call void @frame(%struct.UiApp* %15, double %17)
  %18 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %19 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %18, i32 0, i32 2
  %20 = load %struct.Signal$f64*, %struct.Signal$f64** %19, align 8, !tbaa !27
  %21 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %20, double 0x40B3880000000000)
  %22 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %23 = load double, double* %up.addr, align 8
  %24 = fadd double %23, 0x4049000000000000
  %25 = call double @rest(%struct.UiApp* %22, double %24, double 0x4024000000000000)
  %26 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %27 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %26, i32 0, i32 2
  %28 = load %struct.Signal$f64*, %struct.Signal$f64** %27, align 8, !tbaa !27
  %29 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %28)
  %30 = fcmp oeq double %29, 0x40B3880000000000
  %31 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.80 to i8*), i1 %30)
  %32 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %33 = call double @flick(%struct.UiApp* %32, double 0x40A7700000000000)
  store double %33, double* %one.addr, align 8
  %34 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %35 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %34, i32 0, i32 2
  %36 = load %struct.Signal$f64*, %struct.Signal$f64** %35, align 8, !tbaa !27
  %37 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %36)
  store double %37, double* %at.addr, align 8
  %38 = load double, double* %one.addr, align 8
  call void @send$(i32 4, i32 0, i32 100, i32 0, double %38)
  call void @turn(i32 20)
  %39 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %40 = load double, double* %one.addr, align 8
  call void @frame(%struct.UiApp* %39, double %40)
  %41 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %42 = load double, double* %one.addr, align 8
  %43 = call double @rest(%struct.UiApp* %41, double %42, double 0x4024000000000000)
  %44 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %45 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %44, i32 0, i32 2
  %46 = load %struct.Signal$f64*, %struct.Signal$f64** %45, align 8, !tbaa !27
  %47 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %46)
  %48 = load double, double* %at.addr, align 8
  %49 = fadd double %48, 0x4034000000000000
  %50 = fcmp oeq double %47, %49
  %51 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [10 x i8] }* @.str.81 to i8*), i1 %50)
  %52 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %53 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %52, i32 0, i32 4
  %54 = load %struct.Input*, %struct.Input** %53, align 8, !tbaa !53
  %55 = getelementptr inbounds %struct.Input, %struct.Input* %54, i32 0, i32 2
  %56 = load %struct.Focus*, %struct.Focus** %55, align 8, !tbaa !54
  %57 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %58 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %57, i32 0, i32 0
  %59 = load %struct.UiNode*, %struct.UiNode** %58, align 8, !tbaa !20
  %60 = call i1 @nish.Focus.focus(%struct.Focus* %56, %struct.UiNode* %59)
  %61 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %62 = call double @flick(%struct.UiApp* %61, double 0x40B3880000000000)
  store double %62, double* %two.addr, align 8
  %63 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %64 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %63, i32 0, i32 2
  %65 = load %struct.Signal$f64*, %struct.Signal$f64** %64, align 8, !tbaa !27
  %66 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %65)
  store double %66, double* %top.addr, align 8
  %67 = call i1 @nish.gfxPushInput(i32 1, i32 3, i32 0, i32 0, i32 1, i32 0, i32 0)
  %68 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %69 = load double, double* %two.addr, align 8
  call void @frame(%struct.UiApp* %68, double %69)
  %70 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %71 = load double, double* %two.addr, align 8
  %72 = call double @rest(%struct.UiApp* %70, double %71, double 0x4024000000000000)
  %73 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %74 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %73, i32 0, i32 2
  %75 = load %struct.Signal$f64*, %struct.Signal$f64** %74, align 8, !tbaa !27
  %76 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %75)
  %77 = load double, double* %top.addr, align 8
  %78 = fadd double %77, 0x4044000000000000
  %79 = fcmp oeq double %76, %78
  %80 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [6 x i8] }* @.str.82 to i8*), i1 %79)
  %81 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %82 = call double @flick(%struct.UiApp* %81, double 0x40BB580000000000)
  store double %82, double* %three.addr, align 8
  %83 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %84 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %83, i32 0, i32 2
  %85 = load %struct.Signal$f64*, %struct.Signal$f64** %84, align 8, !tbaa !27
  %86 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %85)
  store double %86, double* %place.addr, align 8
  %87 = load double, double* %three.addr, align 8
  call void @send$(i32 5, i32 1, i32 100, i32 0, double %87)
  %88 = load double, double* %three.addr, align 8
  call void @send$(i32 6, i32 1, i32 100, i32 0, double %88)
  %89 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %90 = load double, double* %three.addr, align 8
  call void @frame(%struct.UiApp* %89, double %90)
  %91 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %92 = load double, double* %three.addr, align 8
  %93 = call double @rest(%struct.UiApp* %91, double %92, double 0x4024000000000000)
  %94 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %95 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %94, i32 0, i32 2
  %96 = load %struct.Signal$f64*, %struct.Signal$f64** %95, align 8, !tbaa !27
  %97 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %96)
  %98 = load double, double* %place.addr, align 8
  %99 = fcmp oeq double %97, %98
  %100 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.83 to i8*), i1 %99)
  %101 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %102 = call double @flick(%struct.UiApp* %101, double 0x40BD4C0000000000)
  store double %102, double* %by.addr, align 8
  %103 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %104 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %103, i32 0, i32 2
  %105 = load %struct.Signal$f64*, %struct.Signal$f64** %104, align 8, !tbaa !27
  %106 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %105)
  store double %106, double* %old.addr, align 8
  %107 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %108 = call i1 @nish.Scroll.by(%struct.Scroll* %107, double 0x0000000000000000, double 0x0000000000000000)
  %109 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %110 = load double, double* %by.addr, align 8
  %111 = call double @rest(%struct.UiApp* %109, double %110, double 0x4024000000000000)
  %112 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %113 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %112, i32 0, i32 2
  %114 = load %struct.Signal$f64*, %struct.Signal$f64** %113, align 8, !tbaa !27
  %115 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %114)
  %116 = load double, double* %old.addr, align 8
  %117 = fcmp oeq double %115, %116
  %118 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.84 to i8*), i1 %117)
  %119 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %120 = call double @flick(%struct.UiApp* %119, double 0x40BF400000000000)
  store double %120, double* %shown.addr, align 8
  %121 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %122 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %121, i32 0, i32 2
  %123 = load %struct.Signal$f64*, %struct.Signal$f64** %122, align 8, !tbaa !27
  %124 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %123)
  store double %124, double* %seen.addr, align 8
  %125 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %126 = load double, double* %seen.addr, align 8
  %127 = fadd double %126, 0x4024000000000000
  call void @nish.Scroll.show(%struct.Scroll* %125, double 0x0000000000000000, double %127, double 0x4024000000000000, double 0x4024000000000000)
  %128 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %129 = load double, double* %shown.addr, align 8
  %130 = call double @rest(%struct.UiApp* %128, double %129, double 0x4024000000000000)
  %131 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %132 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %131, i32 0, i32 2
  %133 = load %struct.Signal$f64*, %struct.Signal$f64** %132, align 8, !tbaa !27
  %134 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %133)
  %135 = load double, double* %seen.addr, align 8
  %136 = fcmp oeq double %134, %135
  %137 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.85 to i8*), i1 %136)
  %138 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %139 = call double @flick(%struct.UiApp* %138, double 0x40C09A0000000000)
  store double %139, double* %gone.addr, align 8
  %140 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %141 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %140, i32 0, i32 0
  %142 = load %struct.UiNode*, %struct.UiNode** %141, align 8, !tbaa !20
  %143 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %142, i32 0)
  %144 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %145 = load double, double* %gone.addr, align 8
  %146 = fadd double %145, 0x4024000000000000
  call void @frame(%struct.UiApp* %144, double %146)
  %147 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %148 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %147, i32 0, i32 2
  %149 = load %struct.Signal$f64*, %struct.Signal$f64** %148, align 8, !tbaa !27
  %150 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %149)
  store double %150, double* %kept.addr, align 8
  %151 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %152 = load double, double* %gone.addr, align 8
  %153 = fadd double %152, 0x4024000000000000
  %154 = call double @rest(%struct.UiApp* %151, double %153, double 0x4024000000000000)
  %155 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %156 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %155, i32 0, i32 0
  %157 = load %struct.UiNode*, %struct.UiNode** %156, align 8, !tbaa !20
  %158 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %157, i32 200)
  %159 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %160 = load double, double* %gone.addr, align 8
  %161 = fadd double %160, 0x409F400000000000
  call void @frame(%struct.UiApp* %159, double %161)
  %162 = load double, double* %kept.addr, align 8
  %163 = fcmp ogt double %162, 0x0000000000000000
  br i1 %163, label %land.rhs, label %land.end

land.rhs:
  %164 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %165 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %164, i32 0, i32 2
  %166 = load %struct.Signal$f64*, %struct.Signal$f64** %165, align 8, !tbaa !27
  %167 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %166)
  %168 = load double, double* %kept.addr, align 8
  %169 = fcmp oeq double %167, %168
  br label %land.end

land.end:
  %170 = phi i1 [ false, %entry ], [ %169, %land.rhs ]
  %171 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [45 x i8] }* @.str.86 to i8*), i1 %170)
  %172 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %173 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %172, i32 0, i32 2
  %174 = load %struct.Signal$f64*, %struct.Signal$f64** %173, align 8, !tbaa !27
  %175 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %174, double 0x0000000000000000)
  %176 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %177 = call double @flick(%struct.UiApp* %176, double 0x40C1940000000000)
  store double %177, double* %four.addr, align 8
  %178 = load double, double* %four.addr, align 8
  %179 = fadd double %178, 0x4024000000000000
  call void @sendAt(i32 5, i32 1, i32 195, i32 12, i32 1, double %179)
  %180 = load double, double* %four.addr, align 8
  %181 = fadd double %180, 0x4024000000000000
  call void @sendAt(i32 9, i32 7, i32 195, i32 12, i32 0, double %181)
  %182 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %183 = load double, double* %four.addr, align 8
  %184 = fadd double %183, 0x4024000000000000
  call void @frame(%struct.UiApp* %182, double %184)
  %185 = load double, double* %four.addr, align 8
  %186 = fadd double %185, 0x403E000000000000
  call void @sendAt(i32 11, i32 7, i32 195, i32 52, i32 0, double %186)
  %187 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %188 = load double, double* %four.addr, align 8
  %189 = fadd double %188, 0x403E000000000000
  call void @frame(%struct.UiApp* %187, double %189)
  %190 = load double, double* %four.addr, align 8
  %191 = fadd double %190, 0x4059000000000000
  call void @sendAt(i32 10, i32 7, i32 195, i32 52, i32 0, double %191)
  %192 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %193 = load double, double* %four.addr, align 8
  %194 = fadd double %193, 0x4059000000000000
  call void @frame(%struct.UiApp* %192, double %194)
  %195 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %196 = load double, double* %four.addr, align 8
  %197 = fadd double %196, 0x4059000000000000
  %198 = call double @rest(%struct.UiApp* %195, double %197, double 0x4024000000000000)
  %199 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %200 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %199, i32 0, i32 2
  %201 = load %struct.Signal$f64*, %struct.Signal$f64** %200, align 8, !tbaa !27
  %202 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %201)
  %203 = fcmp ogt double %202, 0x40AF400000000000
  br i1 %203, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %204 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %205 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %204, i32 0, i32 2
  %206 = load %struct.Signal$f64*, %struct.Signal$f64** %205, align 8, !tbaa !27
  %207 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %206)
  %208 = fcmp olt double %207, 0x40B3880000000000
  br label %land.end.1

land.end.1:
  %209 = phi i1 [ false, %land.end ], [ %208, %land.rhs.1 ]
  %210 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.87 to i8*), i1 %209)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %Suite.obj = alloca %struct.Suite, align 8
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [16 x i8] }* @.str.88 to i8*))
  store %struct.Suite* %Suite.obj, %struct.Suite** %t.addr, align 8
  %0 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @drags(%struct.Suite* %0)
  %1 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @curve(%struct.Suite* %1)
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @glides(%struct.Suite* %2)
  %3 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @adds(%struct.Suite* %3)
  %4 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @others(%struct.Suite* %4)
  %5 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @inners(%struct.Suite* %5)
  %6 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @nested(%struct.Suite* %6)
  %7 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @holdsOn(%struct.Suite* %7)
  %8 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @sleeps(%struct.Suite* %8)
  %9 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @taps(%struct.Suite* %9)
  %10 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @quicks(%struct.Suite* %10)
  %11 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @lifts(%struct.Suite* %11)
  %12 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @frames(%struct.Suite* %12)
  %13 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @ends(%struct.Suite* %13)
  %14 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %15 = call i32 @nish.Suite.done(%struct.Suite* %14)
  ret i32 %15
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind readonly "probe-stack"="inline-asm" }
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
!13 = !{!"double", !6, i64 0}
!14 = !{!"Tally", !13, i64 0, !13, i64 8, !13, i64 16}
!15 = !{!14, !13, i64 0}
!16 = !{!14, !13, i64 8}
!17 = !{!14, !13, i64 16}
!18 = !{!"ptr", !6, i64 0}
!19 = !{!"Scroll", !18, i64 0, !18, i64 8, !18, i64 16, !18, i64 24, !18, i64 32, !18, i64 40, !18, i64 48, !13, i64 56, !13, i64 64, !13, i64 72}
!20 = !{!19, !18, i64 0}
!21 = !{!"i32", !6, i64 0}
!22 = !{!"i1", !6, i64 0}
!23 = !{!"Input", !18, i64 0, !18, i64 8, !18, i64 16, !18, i64 24, !18, i64 32, !13, i64 40, !13, i64 48, !18, i64 56, !13, i64 64, !13, i64 72, !18, i64 80, !21, i64 88, !22, i64 92, !18, i64 96}
!24 = !{!23, !18, i64 0}
!25 = !{!"Ui", !18, i64 0, !18, i64 8, !18, i64 16, !18, i64 24, !18, i64 32, !18, i64 40, !18, i64 48, !18, i64 56, !21, i64 64, !21, i64 68, !13, i64 72, !22, i64 80, !18, i64 88, !18, i64 96, !18, i64 104, !18, i64 112, !18, i64 120, !18, i64 128, !18, i64 136, !18, i64 144, !18, i64 152}
!26 = !{!25, !18, i64 8}
!27 = !{!19, !18, i64 16}
!28 = !{!"Dirty", !18, i64 0, !18, i64 8, !18, i64 16, !18, i64 24, !18, i64 32, !18, i64 40, !18, i64 48, !18, i64 56, !18, i64 64, !18, i64 72, !13, i64 80, !13, i64 88, !21, i64 96, !22, i64 100, !22, i64 101, !22, i64 102, !22, i64 103}
!29 = !{!28, !22, i64 100}
!30 = !{!"NodeStates", !18, i64 0, !18, i64 8, !18, i64 16}
!31 = !{!30, !18, i64 8}
!32 = !{!9, !7, i64 0}
!33 = !{!9, !7, i64 8}
!34 = !{!"element i32", !6, i64 0}
!35 = !{!34, !34, i64 0}
!36 = !{!"element double", !6, i64 0}
!37 = !{!36, !36, i64 0}
!38 = !{!"UiApp", !18, i64 0, !18, i64 8, !18, i64 16, !18, i64 24, !18, i64 32, !21, i64 40, !21, i64 44, !21, i64 48, !21, i64 52, !21, i64 56, !22, i64 60, !22, i64 61, !22, i64 62, !18, i64 64, !18, i64 72}
!39 = !{!38, !18, i64 0}
!40 = !{!19, !18, i64 24}
!41 = !{!38, !18, i64 8}
!42 = !{!"Paint", !18, i64 0, !18, i64 8, !21, i64 16, !21, i64 20, !21, i64 24, !21, i64 28, !18, i64 32, !18, i64 40, !18, i64 48, !18, i64 56, !18, i64 64, !18, i64 72, !18, i64 80, !18, i64 88, !18, i64 96, !13, i64 104, !13, i64 112, !13, i64 120, !13, i64 128, !13, i64 136, !13, i64 144, !21, i64 152, !21, i64 156, !21, i64 160, !21, i64 164}
!43 = !{!42, !21, i64 20}
!44 = !{!"Row", !18, i64 0, !18, i64 8, !18, i64 16, !13, i64 24}
!45 = !{!44, !18, i64 0}
!46 = !{!"VirtualList", !18, i64 0, !18, i64 8, !18, i64 16, !18, i64 24, !18, i64 32, !13, i64 40, !18, i64 48, !13, i64 56, !21, i64 64, !21, i64 68, !21, i64 72, !21, i64 76, !21, i64 80, !21, i64 84}
!47 = !{!46, !18, i64 0}
!48 = !{!46, !18, i64 8}
!49 = !{!25, !18, i64 96}
!50 = !{!"Routing", !22, i64 0, !18, i64 8, !18, i64 16, !18, i64 24, !18, i64 32, !18, i64 40, !18, i64 48, !18, i64 56, !13, i64 64, !18, i64 72, !18, i64 80, !18, i64 88, !18, i64 96, !13, i64 104, !13, i64 112}
!51 = !{!50, !18, i64 48}
!52 = !{!30, !18, i64 0}
!53 = !{!38, !18, i64 32}
!54 = !{!23, !18, i64 16}
!55 = !{i32 8, !"cf-protection-branch", i32 1}
!56 = !{i32 8, !"cf-protection-return", i32 1}
!57 = !{i32 8, !"branch-target-enforcement", i32 1}
!58 = !{i32 8, !"sign-return-address", i32 1}
!59 = !{i32 4, !"probe-stack", !"inline-asm"}
