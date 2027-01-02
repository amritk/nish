%struct.Tally = type { %struct.UiNode*, i32 }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Input = type { %struct.Ui*, %struct.UiEvent*, %struct.Focus*, %struct.nish_array*, %struct.nish_array*, double, double, %struct.Sides*, double, double, %struct.UiNode*, i32, i1, %struct.UiNode* }
%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Layout*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.nish_array*, i32, i32, double, i1, %struct.UiEvent*, %struct.Routing*, %struct.Face*, %struct.TextLines*, %struct.nish_array*, %struct.Scope*, %struct.Signal$i32*, %struct.Signal$$Theme*, %struct.Ui* }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, %struct.NodeInput*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, %struct.Face*, %struct.Picture*, i32, i32, i32, i32, i32, i32, i32, i32, i32, double, double, i32, i32, i32, i32, i1, i1, i1, i1, i1, i1 }
%struct.Paint = type { %struct.Ui*, %struct.DisplayList*, i32, i32, i32, i32, %struct.DisplayList*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Shape*, %struct.Shape*, double, double, double, double, double, double, i32, i32, i32, i32 }
%struct.CpuPainter = type { %struct.Framebuffer*, i32, i32, %struct.nish_array*, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, i32, i32, %struct.nish_array*, i32, i32, double, i32, i32, i32, i32, double, double, double, double, %struct.Outline*, %struct.Coverage*, %struct.Round*, %struct.Round* }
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
%struct.Controls = type { %struct.Ui*, %struct.Store$$Control*, %struct.Controls*, %struct.Looks* }
%struct.Framebuffer = type { i32, i32, %struct.nish_array*, i32 }
%struct.Round = type { double, double, double, double, double, double, double, double, i32, i32 }
%struct.Outline = type { i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.Coverage = type { %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, double }
%struct.DisplayList = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.Face = type { %struct.Font*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.GlyphAtlas = type { %struct.Font*, %struct.nish_array*, %struct.Coverage*, %struct.Outline*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, i32, i32, i32, i32, i32, i32, i32 }
%struct.Font = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
%struct.Table = type { i32, i32 }
%struct.Picture = type { %struct.nish_array*, i32, i32, i32 }
%struct.Shape = type { double, double, double, double, double, double, double, double }
%struct.TextLines = type { double, double, double, double, double, %struct.Face*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, double, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1 }
%struct.NodeInput = type { %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.NodeStates*, i1, i1, i1, i32 }
%struct.Bound = type { i32, %struct.Effect* }
%struct.NodeStates = type { %struct.Signal$bool*, %struct.Signal$bool*, %struct.Signal$bool* }
%struct.Signal$bool = type { %struct.Ref$bool* }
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
%struct.Store$$Control = type { %struct.Rt*, i32, %struct.Cells$$Control$i32*, %struct.Cells$$Control$f64*, %struct.Cells$$Control$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Looks = type { %struct.Ref$i32*, %struct.Ref$i32*, %struct.Ref$i32*, %struct.Ref$i32*, %struct.Ref$i32*, %struct.Ref$i32*, %struct.Ref$i32*, %struct.Ref$i32*, %struct.Ref$i32*, %struct.Ref$i32* }
%struct.Signal$f64 = type { %struct.Ref$f64* }
%struct.Control = type { %struct.Signal$$Theme*, %struct.NodeStates*, %struct.Signal$bool*, %struct.Slide*, i32 }
%struct.Slide = type { %struct.Signal$f64*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, double, double, double }
%struct.Cells$$Control$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Control$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Control$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_result.void.str = type { i1, i8* }
%struct.nish_result.bool.str = type { i1, i1, i8* }
%struct.nish_result.$Theme.en$Stale = type { i1, %struct.Theme*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_storage_0_TALLY.data = global [1 x %struct.Store$$Tally*] zeroinitializer, align 16
@nish_storage_0_TALLY = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Store$$Tally*]* @nish_storage_0_TALLY.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"the first frame is the whole window\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"0,0,100,60\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [60 x i8] } { i64 59, [60 x i8] c"a node that starts to clip is damage where its child showed\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"10,10,30,60\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"there is a picture\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"the child shows in it\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"and not above or below it\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"a colour is damage where the child shows\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"10,20,30,40\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"and one that is moved out of it where it showed\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"what is cut off is no damage\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a node somewhere else is damage there\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"60,0,80,20\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"and a node that clips is not walked for it\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"a node that no longer clips shows all of its child\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"the board is under all of it\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"there is a second picture\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"a tree of its own shows its child\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"in a node that clips it shows there\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"and no more where it was\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"there is a third picture\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a border is not drawn over\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"and the child begins inside it\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"round corners do not curve what is in the node\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"there is a fourth picture\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"what comes after a node that clips shows\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"and so does what comes after both\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a shift asks for a frame\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"which moves the node and what is in it\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"and lays out nothing\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"the same shift again asks for none\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a shift has a most\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"and NaN is none\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [61 x i8] } { i64 60, [61 x i8] c"a node with an inset on each axis changes without its parent\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [66 x i8] } { i64 65, [66 x i8] c"what a handler marks is laid out in the same frame, so many times\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"and the last of it is in its place\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [62 x i8] } { i64 61, [62 x i8] c"a frame that ends before the handler is done asks for another\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"which goes on until it is\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"a frame with nothing to lay out asks no handler\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"the focus has a ring\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"which is around what shows of the node\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"and around nothing when none of it does\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a slider keeps a key that moves it\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"and passes on one it has no use for\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"ui_scroll_clip\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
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
declare noundef nonnull align 8 dereferenceable(32) %struct.Controls* @nish.makeControls(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #1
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
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$f64* @nish.signal$f64(%struct.Rt* noundef nonnull align 8 dereferenceable(288), double noundef) #0
declare void @nish.Store$$Tally.constructor(%struct.Store$$Tally* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #0
declare noundef i32 @nish.Store$$Tally.node(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Tally.computedI32(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(16), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Tally.computedF64(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(16), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Tally.computedBool(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(16), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Tally.computedStr(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(16), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Tally.spareText(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Store$$Tally.act(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(16), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Tally.effect(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(16), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(16), i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Tally.mine(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Tally.repoint(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Store$$Tally.setCtxI32(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Store$$Tally.setCtxF64(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Store$$Tally.setCtxBool(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Store$$Tally.setCtxStr(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Store$$Tally.updateText(%struct.Store$$Tally* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Tally.update(%struct.Store$$Tally* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Tally$i32.make(%struct.Cells$$Tally$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(16), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Cells$$Tally$i32.update(%struct.Cells$$Tally$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Tally$f64.make(%struct.Cells$$Tally$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(16), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Cells$$Tally$f64.update(%struct.Cells$$Tally$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Tally$bool.make(%struct.Cells$$Tally$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(16), i32 noundef, i1 noundef zeroext) #0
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
declare void @nish.Ref$i32.constructor(%struct.Ref$i32* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Ref$i32.live(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef i32 @nish.Ref$i32.get(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef i32 @nish.Ref$i32.peek(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.Ref$i32.dispose(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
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
declare void @nish.Controls.constructor(%struct.Controls* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.text(%struct.Controls* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.button(%struct.Controls* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.checkbox(%struct.Controls* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.Signal$bool* noundef nonnull align 8 dereferenceable(8)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.toggle(%struct.Controls* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.Signal$bool* noundef nonnull align 8 dereferenceable(8)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.slider(%struct.Controls* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.Signal$f64* noundef nonnull align 8 dereferenceable(8), double noundef, double noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.image(%struct.Controls* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(80) %struct.Looks* @nish.Controls.looks(%struct.Controls* noundef nonnull align 8 dereferenceable(32) nocapture) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.flips(%struct.Controls* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40)) #1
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
declare void @nish.Outline.clear(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef double @nish.Outline.x(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef double @nish.Outline.y(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Outline.isOn(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef i32 @nish.Outline.end(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare void @nish.Outline.point(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare noundef i32 @nish.Outline.flag(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare void @nish.Outline.place(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef) #0
declare void @nish.Outline.close(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare noundef i32 @nish.Coverage.at(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Coverage.open(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare noundef zeroext i1 @nish.Coverage.line(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.Coverage.span(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, double noundef, double noundef, double noundef, i32 noundef) #1
declare void @nish.Coverage.close(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #0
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
declare void @nish.Face.constructor(%struct.Face* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72)) #0
declare noundef align 8 %struct.GlyphAtlas* @nish.Face.atlas(%struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture, double noundef, i32 noundef) #1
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
declare void @nish.Table.constructor(%struct.Table* noundef nonnull noalias align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Picture.constructor(%struct.Picture* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.place(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.round(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef) #0
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.corners(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #0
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
declare void @nish.Bound.constructor(%struct.Bound* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16)) #0
declare void @nish.NodeStates.constructor(%struct.NodeStates* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext) #0
declare void @nish.Signal$bool.constructor(%struct.Signal$bool* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Signal$bool.get(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef zeroext i1 @nish.Signal$bool.peek(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef zeroext i1 @nish.Signal$bool.set(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Signal$bool.dispose(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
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
declare void @nish.Signal$i32.constructor(%struct.Signal$i32* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef i32 @nish.Signal$i32.get(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef i32 @nish.Signal$i32.peek(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef zeroext i1 @nish.Signal$i32.set(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Signal$i32.dispose(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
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
declare void @nish.TermEvent.constructor(%struct.TermEvent* noundef nonnull noalias align 8 dereferenceable(80) nocapture, i32 noundef) #0
declare void @nish.Store$$Control.constructor(%struct.Store$$Control* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #0
declare noundef i32 @nish.Store$$Control.node(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Control.computedI32(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Control.computedF64(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Control.computedBool(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Control.computedStr(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Control.spareText(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Store$$Control.act(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Control.effect(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Control.handler(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Control.mine(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Control.repoint(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Control* noundef nonnull align 8 dereferenceable(40)) #1
declare noundef zeroext i1 @nish.Store$$Control.setCtxI32(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40)) #1
declare noundef zeroext i1 @nish.Store$$Control.setCtxF64(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40)) #1
declare noundef zeroext i1 @nish.Store$$Control.setCtxBool(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40)) #1
declare noundef zeroext i1 @nish.Store$$Control.setCtxStr(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40)) #1
declare noundef zeroext i1 @nish.Store$$Control.updateText(%struct.Store$$Control* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Control.update(%struct.Store$$Control* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare void @nish.Looks.constructor(%struct.Looks* noundef nonnull noalias align 8 dereferenceable(80) nocapture, %struct.Store$$Control* noundef nonnull align 8 dereferenceable(96), %struct.Signal$$Theme* noundef nonnull align 8 dereferenceable(8)) #0
declare void @nish.Signal$f64.constructor(%struct.Signal$f64* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef double @nish.Signal$f64.get(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef double @nish.Signal$f64.peek(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef zeroext i1 @nish.Signal$f64.set(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture, double noundef) #1
declare noundef zeroext i1 @nish.Signal$f64.dispose(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare void @nish.Control.constructor(%struct.Control* noundef nonnull noalias align 8 dereferenceable(40) nocapture, %struct.Signal$$Theme* noundef nonnull align 8 dereferenceable(8), %struct.NodeStates* noundef align 8, %struct.Signal$bool* noundef align 8, %struct.Slide* noundef align 8, i32 noundef) #0
declare noundef zeroext i1 @nish.Control.isOn(%struct.Control* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #1
declare void @nish.Slide.constructor(%struct.Slide* noundef nonnull noalias align 8 dereferenceable(56) nocapture, %struct.Signal$f64* noundef nonnull align 8 dereferenceable(8), %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, double noundef) #0
declare noundef double @nish.Slide.near(%struct.Slide* noundef nonnull readonly align 8 dereferenceable(56) nocapture, double noundef) #2
declare noundef double @nish.Slide.share(%struct.Slide* noundef nonnull readonly align 8 dereferenceable(56) nocapture) #1
declare void @nish.Slide.by(%struct.Slide* noundef nonnull readonly align 8 dereferenceable(56) nocapture, double noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Control$i32.make(%struct.Cells$$Control$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Cells$$Control$i32.update(%struct.Cells$$Control$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Control$f64.make(%struct.Cells$$Control$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Cells$$Control$f64.update(%struct.Cells$$Control$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Control$bool.make(%struct.Cells$$Control$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Cells$$Control$bool.update(%struct.Cells$$Control$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #6
declare i32 @llvm.smin.i32(i32, i32) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4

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

define internal void @Tally.constructor(%struct.Tally* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %node) #0 {
entry:
  %0 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 1
  store i32 0, i32* %0, align 4, !tbaa !5
  %1 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 0
  store %struct.UiNode* %node, %struct.UiNode** %1, align 8, !tbaa !6
  ret void
}

define hidden noundef zeroext i1 @update(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #1 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TALLY, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %2 = bitcast i8* %1 to %struct.Store$$Tally**
  %3 = getelementptr inbounds %struct.Store$$Tally*, %struct.Store$$Tally** %2, i64 0
  %4 = load %struct.Store$$Tally*, %struct.Store$$Tally** %3, align 8, !alias.scope !11, !noalias !10, !tbaa !17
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

define hidden void @count(%struct.Tally* noundef nonnull align 8 dereferenceable(16) nocapture %t) #1 {
entry:
  %0 = getelementptr inbounds %struct.Tally, %struct.Tally* %t, i32 0, i32 1
  %1 = load i32, i32* %0, align 4, !tbaa !5
  %2 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1, i32 1)
  %3 = extractvalue { i32, i1 } %2, 0
  %4 = extractvalue { i32, i1 } %2, 1
  br i1 %4, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %3, i32* %0, align 4, !tbaa !5
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define hidden void @taller(%struct.Tally* noundef nonnull align 8 dereferenceable(16) nocapture %t) #1 {
entry:
  %0 = getelementptr inbounds %struct.Tally, %struct.Tally* %t, i32 0, i32 1
  %1 = load i32, i32* %0, align 4, !tbaa !5
  %2 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1, i32 1)
  %3 = extractvalue { i32, i1 } %2, 0
  %4 = extractvalue { i32, i1 } %2, 1
  br i1 %4, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %3, i32* %0, align 4, !tbaa !5
  %5 = getelementptr inbounds %struct.Tally, %struct.Tally* %t, i32 0, i32 0
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !6
  %7 = getelementptr inbounds %struct.Tally, %struct.Tally* %t, i32 0, i32 1
  %8 = load i32, i32* %7, align 4, !tbaa !5
  %9 = call i32 @llvm.smin.i32(i32 %8, i32 10)
  %10 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %6, i32 %9)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef nonnull align 8 dereferenceable(96) %struct.Store$$Tally* @storeOf(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #1 {
entry:
  %store.addr = alloca %struct.Store$$Tally*, align 8
  %0 = call i8* @nish_alloc_struct(i64 96)
  %1 = bitcast i8* %0 to %struct.Store$$Tally*
  %2 = call i32 @nish.Rt.addStore(%struct.Rt* %rt, i32 1)
  call void @nish.Store$$Tally.constructor(%struct.Store$$Tally* %1, %struct.Rt* %rt, i32 %2)
  store %struct.Store$$Tally* %1, %struct.Store$$Tally** %store.addr, align 8
  %3 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TALLY, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %6 = bitcast i8* %5 to %struct.Store$$Tally**
  %7 = getelementptr inbounds %struct.Store$$Tally*, %struct.Store$$Tally** %6, i64 0
  store %struct.Store$$Tally* %3, %struct.Store$$Tally** %7, align 8, !alias.scope !11, !noalias !10, !tbaa !17
  %8 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  ret %struct.Store$$Tally* %8
}

define internal noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @at(%struct.Ui* noundef nonnull align 8 dereferenceable(160) %ui, i32 noundef %x, i32 noundef %y, i32 noundef %w, i32 noundef %h) #1 {
entry:
  %0 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %ui)
  %1 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %0)
  %2 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %1, i32 %x)
  %3 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %2, i32 %y)
  %4 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %3, i32 %w)
  %5 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %4, i32 %h)
  ret %struct.UiNode* %5
}

define internal noundef nonnull align 8 i8* @frame(%struct.Paint* noundef nonnull align 8 dereferenceable(168) nocapture %paint) #1 {
entry:
  %parts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.Paint, %struct.Paint* %paint, i32 0, i32 0
  %1 = load %struct.Ui*, %struct.Ui** %0, align 8, !tbaa !20
  %2 = getelementptr inbounds %struct.Ui, %struct.Ui* %1, i32 0, i32 1
  %3 = load %struct.Dirty*, %struct.Dirty** %2, align 8, !tbaa !23
  call void @nish.Dirty.frame(%struct.Dirty* %3)
  call void @nish.Paint.update(%struct.Paint* %paint, i32 100, i32 60, double 0x3FF0000000000000)
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !10, !noalias !11, !tbaa !24
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !10, !noalias !11, !tbaa !25
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %parts.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = getelementptr inbounds %struct.Paint, %struct.Paint* %paint, i32 0, i32 3
  %9 = load i32, i32* %8, align 4, !tbaa !26
  %10 = icmp slt i32 %7, %9
  br i1 %10, label %for.body, label %for.end

for.body:
  %11 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %12 = load i32, i32* %i.addr, align 4
  %13 = call i32 @nish.Paint.damageLeft(%struct.Paint* %paint, i32 %12)
  %14 = call i8* @nish_str_from_i32(i32 %13)
  %15 = call i8* @nish_str_concat(i8* %14, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %16 = load i32, i32* %i.addr, align 4
  %17 = call i32 @nish.Paint.damageTop(%struct.Paint* %paint, i32 %16)
  %18 = call i8* @nish_str_from_i32(i32 %17)
  %19 = call i8* @nish_str_concat(i8* %15, i8* %18)
  %20 = call i8* @nish_str_concat(i8* %19, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %21 = load i32, i32* %i.addr, align 4
  %22 = call i32 @nish.Paint.damageRight(%struct.Paint* %paint, i32 %21)
  %23 = call i8* @nish_str_from_i32(i32 %22)
  %24 = call i8* @nish_str_concat(i8* %20, i8* %23)
  %25 = call i8* @nish_str_concat(i8* %24, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %26 = load i32, i32* %i.addr, align 4
  %27 = call i32 @nish.Paint.damageBottom(%struct.Paint* %paint, i32 %26)
  %28 = call i8* @nish_str_from_i32(i32 %27)
  %29 = call i8* @nish_str_concat(i8* %25, i8* %28)
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 0
  %31 = load i64, i64* %30, align 8, !alias.scope !10, !noalias !11, !tbaa !24
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 1
  %33 = load i64, i64* %32, align 8, !alias.scope !10, !noalias !11, !tbaa !25
  %34 = icmp eq i64 %31, %33
  br i1 %34, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %11, i64 8)
  br label %push.store

push.store:
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %37 = bitcast i8* %36 to i8**
  %38 = getelementptr inbounds i8*, i8** %37, i64 %31
  store i8* %29, i8** %38, align 8, !alias.scope !11, !noalias !10, !tbaa !17
  %39 = add i64 %31, 1
  store i64 %39, i64* %30, align 8, !alias.scope !10, !noalias !11, !tbaa !24
  %40 = trunc i64 %39 to i32
  br label %for.inc

for.inc:
  %41 = load i32, i32* %i.addr, align 4
  %42 = add nsw i32 %41, 1
  store i32 %42, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %43 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 0
  %45 = load i64, i64* %44, align 8, !alias.scope !10, !noalias !11, !tbaa !24
  %46 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*) to i64*
  %47 = load i64, i64* %46, align 8
  %48 = sub i64 %45, 1
  %49 = mul i64 %47, %48
  %50 = icmp eq i64 %45, 0
  %51 = select i1 %50, i64 0, i64 %49
  store i64 %51, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %52 = load i64, i64* %join.at, align 8
  %53 = icmp ult i64 %52, %45
  br i1 %53, label %join.sum.body, label %join.copy

join.sum.body:
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 2
  %55 = load i8*, i8** %54, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %56 = bitcast i8* %55 to i8**
  %57 = getelementptr inbounds i8*, i8** %56, i64 %52
  %58 = load i8*, i8** %57, align 8, !alias.scope !11, !noalias !10, !tbaa !17
  %59 = load i64, i64* %join.total, align 8
  %60 = bitcast i8* %58 to i64*
  %61 = load i64, i64* %60, align 8
  %62 = add i64 %59, %61
  store i64 %62, i64* %join.total, align 8
  %63 = add i64 %52, 1
  store i64 %63, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %64 = load i64, i64* %join.total, align 8
  %65 = icmp ugt i64 %64, 2147483647
  %66 = add i64 %64, 9
  %67 = select i1 %65, i64 4611686018427387904, i64 %66
  %68 = call i8* @nish_alloc_struct(i64 %67)
  %69 = bitcast i8* %68 to i64*
  store i64 %64, i64* %69, align 8
  %70 = getelementptr inbounds i8, i8* %68, i64 8
  store i8* %70, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %71 = load i64, i64* %join.at, align 8
  %72 = icmp ult i64 %71, %45
  br i1 %72, label %join.part, label %join.end

join.part:
  %73 = load i8*, i8** %join.p, align 8
  %74 = icmp eq i64 %71, 0
  %75 = select i1 %74, i64 0, i64 %47
  %76 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %73, i8* %76, i64 %75, i1 false)
  %77 = getelementptr inbounds i8, i8* %73, i64 %75
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 2
  %79 = load i8*, i8** %78, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %80 = bitcast i8* %79 to i8**
  %81 = getelementptr inbounds i8*, i8** %80, i64 %71
  %82 = load i8*, i8** %81, align 8, !alias.scope !11, !noalias !10, !tbaa !17
  %83 = bitcast i8* %82 to i64*
  %84 = load i64, i64* %83, align 8
  %85 = getelementptr inbounds i8, i8* %82, i64 8
  %86 = icmp eq i64 %84, 1
  br i1 %86, label %join.byte, label %join.bulk

join.byte:
  %87 = load i8, i8* %85, align 1
  store i8 %87, i8* %77, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %77, i8* %85, i64 %84, i1 false)
  br label %join.next

join.next:
  %88 = getelementptr inbounds i8, i8* %77, i64 %84
  store i8* %88, i8** %join.p, align 8
  %89 = add i64 %71, 1
  store i64 %89, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %90 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %90, align 1
  ret i8* %68
}

define internal void @paints(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #1 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %child.addr = alloca %struct.UiNode*, align 8
  %box.addr = alloca %struct.UiNode*, align 8
  %board.addr = alloca %struct.UiNode*, align 8
  %paint.addr = alloca %struct.Paint*, align 8
  %Paint.obj = alloca %struct.Paint, align 8
  %cpu.addr = alloca %struct.CpuPainter*, align 8
  %CpuPainter.obj = alloca %struct.CpuPainter, align 8
  %inside.addr = alloca i32, align 4
  %outside.addr = alloca i32, align 4
  %isWalked.addr = alloca i1, align 1
  %k.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  store %struct.Ui* %2, %struct.Ui** %ui.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %4 = call %struct.UiNode* @at(%struct.Ui* %3, i32 0, i32 -10, i32 20, i32 50)
  %5 = call %struct.UiNode* @nish.UiNode.background(%struct.UiNode* %4, i32 16711680)
  store %struct.UiNode* %5, %struct.UiNode** %child.addr, align 8
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %7 = call %struct.UiNode* @at(%struct.Ui* %6, i32 10, i32 20, i32 20, i32 20)
  %8 = load %struct.UiNode*, %struct.UiNode** %child.addr, align 8
  %9 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %7, %struct.UiNode* %8)
  store %struct.UiNode* %9, %struct.UiNode** %box.addr, align 8
  %10 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %11 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %10)
  %12 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %11, i32 100)
  %13 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %12, i32 60)
  %14 = call %struct.UiNode* @nish.UiNode.background(%struct.UiNode* %13, i32 0)
  %15 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %16 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %14, %struct.UiNode* %15)
  store %struct.UiNode* %16, %struct.UiNode** %board.addr, align 8
  %17 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Paint.constructor(%struct.Paint* %Paint.obj, %struct.Ui* %17)
  store %struct.Paint* %Paint.obj, %struct.Paint** %paint.addr, align 8
  %18 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  %19 = call i8* @frame(%struct.Paint* %18)
  %20 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.2 to i8*), i8* %19, i8* bitcast ({ i64, [11 x i8] }* @.str.3 to i8*))
  %21 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %22 = call %struct.UiNode* @nish.UiNode.clip(%struct.UiNode* %21, i1 true)
  %23 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  %24 = call i8* @frame(%struct.Paint* %23)
  %25 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [60 x i8] }* @.str.4 to i8*), i8* %24, i8* bitcast ({ i64, [12 x i8] }* @.str.5 to i8*))
  call void @nish.CpuPainter.constructor(%struct.CpuPainter* %CpuPainter.obj)
  store %struct.CpuPainter* %CpuPainter.obj, %struct.CpuPainter** %cpu.addr, align 8
  %26 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %27 = call i1 @nish.CpuPainter.resize(%struct.CpuPainter* %26, i32 100, i32 60)
  %28 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.6 to i8*), i1 %27)
  %29 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %30 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  call void @nish.CpuPainter.repaint(%struct.CpuPainter* %29, %struct.Paint* %30)
  %31 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %32 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %31, i32 15, i32 25)
  store i32 %32, i32* %inside.addr, align 4
  %33 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %34 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %33, i32 50, i32 5)
  store i32 %34, i32* %outside.addr, align 4
  %35 = load i32, i32* %inside.addr, align 4
  %36 = load i32, i32* %outside.addr, align 4
  %37 = icmp ne i32 %35, %36
  br i1 %37, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %38 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %39 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %38, i32 15, i32 20)
  %40 = load i32, i32* %inside.addr, align 4
  %41 = icmp eq i32 %39, %40
  br label %land.end.1

land.end.1:
  %42 = phi i1 [ false, %entry ], [ %41, %land.rhs.1 ]
  br i1 %42, label %land.rhs, label %land.end

land.rhs:
  %43 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %44 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %43, i32 15, i32 39)
  %45 = load i32, i32* %inside.addr, align 4
  %46 = icmp eq i32 %44, %45
  br label %land.end

land.end:
  %47 = phi i1 [ false, %land.end.1 ], [ %46, %land.rhs ]
  %48 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.7 to i8*), i1 %47)
  %49 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %50 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %49, i32 15, i32 19)
  %51 = load i32, i32* %outside.addr, align 4
  %52 = icmp eq i32 %50, %51
  br i1 %52, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %53 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %54 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %53, i32 15, i32 40)
  %55 = load i32, i32* %outside.addr, align 4
  %56 = icmp eq i32 %54, %55
  br label %land.end.2

land.end.2:
  %57 = phi i1 [ false, %land.end ], [ %56, %land.rhs.2 ]
  %58 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.8 to i8*), i1 %57)
  %59 = load %struct.UiNode*, %struct.UiNode** %child.addr, align 8
  %60 = call %struct.UiNode* @nish.UiNode.background(%struct.UiNode* %59, i32 65280)
  %61 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  %62 = call i8* @frame(%struct.Paint* %61)
  %63 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.9 to i8*), i8* %62, i8* bitcast ({ i64, [12 x i8] }* @.str.10 to i8*))
  %64 = load %struct.UiNode*, %struct.UiNode** %child.addr, align 8
  %65 = fneg double 0x4059000000000000
  %66 = call %struct.UiNode* @nish.UiNode.shift(%struct.UiNode* %64, double 0x0000000000000000, double %65)
  %67 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  %68 = call i8* @frame(%struct.Paint* %67)
  %69 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [48 x i8] }* @.str.11 to i8*), i8* %68, i8* bitcast ({ i64, [12 x i8] }* @.str.10 to i8*))
  %70 = load %struct.UiNode*, %struct.UiNode** %child.addr, align 8
  %71 = call %struct.UiNode* @nish.UiNode.background(%struct.UiNode* %70, i32 16711680)
  %72 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  %73 = call i8* @frame(%struct.Paint* %72)
  %74 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.12 to i8*), i8* %73, i8* bitcast ({ i64, [1 x i8] }* @.str.13 to i8*))
  %75 = load %struct.UiNode*, %struct.UiNode** %board.addr, align 8
  %76 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %77 = call %struct.UiNode* @at(%struct.Ui* %76, i32 60, i32 0, i32 20, i32 20)
  %78 = call %struct.UiNode* @nish.UiNode.background(%struct.UiNode* %77, i32 16711680)
  %79 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %75, %struct.UiNode* %78)
  %80 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  %81 = call i8* @frame(%struct.Paint* %80)
  %82 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.14 to i8*), i8* %81, i8* bitcast ({ i64, [11 x i8] }* @.str.15 to i8*))
  %83 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  call void @nish.Paint.walk(%struct.Paint* %83, i32 0)
  store i1 false, i1* %isWalked.addr, align 1
  store i32 0, i32* %k.addr, align 4
  br label %for.cond

for.cond:
  %84 = load i32, i32* %k.addr, align 4
  %85 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  %86 = getelementptr inbounds %struct.Paint, %struct.Paint* %85, i32 0, i32 4
  %87 = load i32, i32* %86, align 4, !tbaa !27
  %88 = icmp slt i32 %84, %87
  br i1 %88, label %for.body, label %for.end

for.body:
  %89 = load i1, i1* %isWalked.addr, align 1
  br i1 %89, label %lor.end, label %lor.rhs

lor.rhs:
  %90 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  %91 = load i32, i32* %k.addr, align 4
  %92 = call i32 @nish.Paint.spanStart(%struct.Paint* %90, i32 %91)
  %93 = icmp sle i32 %92, 1
  br i1 %93, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %94 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  %95 = load i32, i32* %k.addr, align 4
  %96 = call i32 @nish.Paint.spanStart(%struct.Paint* %94, i32 %95)
  %97 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  %98 = load i32, i32* %k.addr, align 4
  %99 = call i32 @nish.Paint.spanLength(%struct.Paint* %97, i32 %98)
  %100 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %96, i32 %99)
  %101 = extractvalue { i32, i1 } %100, 0
  %102 = extractvalue { i32, i1 } %100, 1
  br i1 %102, label %ovf.fail, label %ovf.ok

ovf.ok:
  %103 = icmp sgt i32 %101, 1
  br label %land.end.3

land.end.3:
  %104 = phi i1 [ false, %lor.rhs ], [ %103, %ovf.ok ]
  br label %lor.end

lor.end:
  %105 = phi i1 [ true, %for.body ], [ %104, %land.end.3 ]
  store i1 %105, i1* %isWalked.addr, align 1
  br label %for.inc

for.inc:
  %106 = load i32, i32* %k.addr, align 4
  %107 = add nsw i32 %106, 1
  store i32 %107, i32* %k.addr, align 4
  br label %for.cond

for.end:
  %108 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  %109 = getelementptr inbounds %struct.Paint, %struct.Paint* %108, i32 0, i32 4
  %110 = load i32, i32* %109, align 4, !tbaa !27
  %111 = icmp sgt i32 %110, 0
  br i1 %111, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %112 = load i1, i1* %isWalked.addr, align 1
  %113 = xor i1 %112, true
  br label %land.end.4

land.end.4:
  %114 = phi i1 [ false, %for.end ], [ %113, %land.rhs.4 ]
  %115 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [43 x i8] }* @.str.16 to i8*), i1 %114)
  %116 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %117 = call %struct.UiNode* @nish.UiNode.clip(%struct.UiNode* %116, i1 false)
  %118 = load %struct.UiNode*, %struct.UiNode** %child.addr, align 8
  %119 = call %struct.UiNode* @nish.UiNode.shift(%struct.UiNode* %118, double 0x0000000000000000, double 0x0000000000000000)
  %120 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  %121 = call i8* @frame(%struct.Paint* %120)
  %122 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [51 x i8] }* @.str.17 to i8*), i8* %121, i8* bitcast ({ i64, [12 x i8] }* @.str.5 to i8*))
  %123 = load %struct.UiNode*, %struct.UiNode** %board.addr, align 8
  %124 = call double @nish.UiNode.w(%struct.UiNode* %123)
  %125 = fcmp oeq double %124, 0x4059000000000000
  %126 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.18 to i8*), i1 %125)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @moves(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #1 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %box.addr = alloca %struct.UiNode*, align 8
  %board.addr = alloca %struct.UiNode*, align 8
  %child.addr = alloca %struct.UiNode*, align 8
  %top.addr = alloca %struct.UiNode*, align 8
  %paint.addr = alloca %struct.Paint*, align 8
  %Paint.obj = alloca %struct.Paint, align 8
  %cpu.addr = alloca %struct.CpuPainter*, align 8
  %CpuPainter.obj = alloca %struct.CpuPainter, align 8
  %green.addr = alloca i32, align 4
  %black.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  store %struct.Ui* %2, %struct.Ui** %ui.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %4 = call %struct.UiNode* @at(%struct.Ui* %3, i32 40, i32 30, i32 20, i32 20)
  %5 = call %struct.UiNode* @nish.UiNode.clip(%struct.UiNode* %4, i1 true)
  store %struct.UiNode* %5, %struct.UiNode** %box.addr, align 8
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %7 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %6)
  %8 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %7, i32 100)
  %9 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %8, i32 60)
  %10 = call %struct.UiNode* @nish.UiNode.background(%struct.UiNode* %9, i32 0)
  %11 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %12 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %10, %struct.UiNode* %11)
  store %struct.UiNode* %12, %struct.UiNode** %board.addr, align 8
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = call %struct.UiNode* @at(%struct.Ui* %13, i32 0, i32 0, i32 10, i32 10)
  %15 = call %struct.UiNode* @nish.UiNode.background(%struct.UiNode* %14, i32 65280)
  store %struct.UiNode* %15, %struct.UiNode** %child.addr, align 8
  %16 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %17 = call %struct.UiNode* @at(%struct.Ui* %16, i32 0, i32 0, i32 10, i32 10)
  %18 = load %struct.UiNode*, %struct.UiNode** %child.addr, align 8
  %19 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %17, %struct.UiNode* %18)
  store %struct.UiNode* %19, %struct.UiNode** %top.addr, align 8
  %20 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Paint.constructor(%struct.Paint* %Paint.obj, %struct.Ui* %20)
  store %struct.Paint* %Paint.obj, %struct.Paint** %paint.addr, align 8
  call void @nish.CpuPainter.constructor(%struct.CpuPainter* %CpuPainter.obj)
  store %struct.CpuPainter* %CpuPainter.obj, %struct.CpuPainter** %cpu.addr, align 8
  %21 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %22 = call i1 @nish.CpuPainter.resize(%struct.CpuPainter* %21, i32 100, i32 60)
  br i1 %22, label %land.rhs, label %land.end

land.rhs:
  %23 = load %struct.UiNode*, %struct.UiNode** %board.addr, align 8
  %24 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %23, i32 0, i32 25
  %25 = load i32, i32* %24, align 4, !tbaa !29
  %26 = load %struct.UiNode*, %struct.UiNode** %top.addr, align 8
  %27 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %26, i32 0, i32 25
  %28 = load i32, i32* %27, align 4, !tbaa !29
  %29 = icmp ne i32 %25, %28
  br label %land.end

land.end:
  %30 = phi i1 [ false, %entry ], [ %29, %land.rhs ]
  %31 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.19 to i8*), i1 %30)
  %32 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  %33 = call i8* @frame(%struct.Paint* %32)
  %34 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %35 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  call void @nish.CpuPainter.repaint(%struct.CpuPainter* %34, %struct.Paint* %35)
  %36 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %37 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %36, i32 5, i32 5)
  store i32 %37, i32* %green.addr, align 4
  %38 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %39 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %38, i32 90, i32 50)
  store i32 %39, i32* %black.addr, align 4
  %40 = load i32, i32* %green.addr, align 4
  %41 = load i32, i32* %black.addr, align 4
  %42 = icmp ne i32 %40, %41
  br i1 %42, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %43 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %44 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %43, i32 45, i32 35)
  %45 = load i32, i32* %black.addr, align 4
  %46 = icmp eq i32 %44, %45
  br label %land.end.1

land.end.1:
  %47 = phi i1 [ false, %land.end ], [ %46, %land.rhs.1 ]
  %48 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.20 to i8*), i1 %47)
  %49 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %50 = load %struct.UiNode*, %struct.UiNode** %top.addr, align 8
  %51 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %49, %struct.UiNode* %50)
  %52 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  %53 = call i8* @frame(%struct.Paint* %52)
  %54 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %55 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  call void @nish.CpuPainter.repaint(%struct.CpuPainter* %54, %struct.Paint* %55)
  %56 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %57 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %56, i32 45, i32 35)
  %58 = load i32, i32* %green.addr, align 4
  %59 = icmp eq i32 %57, %58
  %60 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.21 to i8*), i1 %59)
  %61 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %62 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %61, i32 5, i32 5)
  %63 = load i32, i32* %black.addr, align 4
  %64 = icmp eq i32 %62, %63
  %65 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.22 to i8*), i1 %64)
  ret void
}

define internal void @edges(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #1 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %child.addr = alloca %struct.UiNode*, align 8
  %box.addr = alloca %struct.UiNode*, align 8
  %board.addr = alloca %struct.UiNode*, align 8
  %paint.addr = alloca %struct.Paint*, align 8
  %Paint.obj = alloca %struct.Paint, align 8
  %cpu.addr = alloca %struct.CpuPainter*, align 8
  %CpuPainter.obj = alloca %struct.CpuPainter, align 8
  %green.addr = alloca i32, align 4
  %red.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  store %struct.Ui* %2, %struct.Ui** %ui.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %4 = call %struct.UiNode* @at(%struct.Ui* %3, i32 -10, i32 -10, i32 80, i32 80)
  %5 = call %struct.UiNode* @nish.UiNode.background(%struct.UiNode* %4, i32 65280)
  store %struct.UiNode* %5, %struct.UiNode** %child.addr, align 8
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %7 = call %struct.UiNode* @at(%struct.Ui* %6, i32 10, i32 10, i32 40, i32 40)
  %8 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %7, i32 4)
  %9 = call %struct.UiNode* @nish.UiNode.color(%struct.UiNode* %8, i32 16711680)
  %10 = call %struct.UiNode* @nish.UiNode.clip(%struct.UiNode* %9, i1 true)
  %11 = load %struct.UiNode*, %struct.UiNode** %child.addr, align 8
  %12 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %10, %struct.UiNode* %11)
  store %struct.UiNode* %12, %struct.UiNode** %box.addr, align 8
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %13)
  %15 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %14, i32 100)
  %16 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %15, i32 60)
  %17 = call %struct.UiNode* @nish.UiNode.background(%struct.UiNode* %16, i32 0)
  %18 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %19 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %17, %struct.UiNode* %18)
  store %struct.UiNode* %19, %struct.UiNode** %board.addr, align 8
  %20 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Paint.constructor(%struct.Paint* %Paint.obj, %struct.Ui* %20)
  store %struct.Paint* %Paint.obj, %struct.Paint** %paint.addr, align 8
  call void @nish.CpuPainter.constructor(%struct.CpuPainter* %CpuPainter.obj)
  store %struct.CpuPainter* %CpuPainter.obj, %struct.CpuPainter** %cpu.addr, align 8
  %21 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %22 = call i1 @nish.CpuPainter.resize(%struct.CpuPainter* %21, i32 100, i32 60)
  br i1 %22, label %land.rhs, label %land.end

land.rhs:
  %23 = load %struct.UiNode*, %struct.UiNode** %board.addr, align 8
  %24 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %23, i32 0, i32 25
  %25 = load i32, i32* %24, align 4, !tbaa !29
  %26 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %27 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %26, i32 0, i32 25
  %28 = load i32, i32* %27, align 4, !tbaa !29
  %29 = icmp ne i32 %25, %28
  br label %land.end

land.end:
  %30 = phi i1 [ false, %entry ], [ %29, %land.rhs ]
  %31 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.23 to i8*), i1 %30)
  %32 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  %33 = call i8* @frame(%struct.Paint* %32)
  %34 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %35 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  call void @nish.CpuPainter.repaint(%struct.CpuPainter* %34, %struct.Paint* %35)
  %36 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %37 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %36, i32 30, i32 30)
  store i32 %37, i32* %green.addr, align 4
  %38 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %39 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %38, i32 12, i32 30)
  store i32 %39, i32* %red.addr, align 4
  %40 = load i32, i32* %green.addr, align 4
  %41 = load i32, i32* %red.addr, align 4
  %42 = icmp ne i32 %40, %41
  br i1 %42, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %43 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %44 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %43, i32 30, i32 12)
  %45 = load i32, i32* %red.addr, align 4
  %46 = icmp eq i32 %44, %45
  br label %land.end.2

land.end.2:
  %47 = phi i1 [ false, %land.end ], [ %46, %land.rhs.2 ]
  br i1 %47, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %48 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %49 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %48, i32 47, i32 30)
  %50 = load i32, i32* %red.addr, align 4
  %51 = icmp eq i32 %49, %50
  br label %land.end.1

land.end.1:
  %52 = phi i1 [ false, %land.end.2 ], [ %51, %land.rhs.1 ]
  %53 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.24 to i8*), i1 %52)
  %54 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %55 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %54, i32 14, i32 30)
  %56 = load i32, i32* %green.addr, align 4
  %57 = icmp eq i32 %55, %56
  br i1 %57, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %58 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %59 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %58, i32 45, i32 45)
  %60 = load i32, i32* %green.addr, align 4
  %61 = icmp eq i32 %59, %60
  br label %land.end.3

land.end.3:
  %62 = phi i1 [ false, %land.end.1 ], [ %61, %land.rhs.3 ]
  %63 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.25 to i8*), i1 %62)
  %64 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %65 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %64, i32 0)
  %66 = call %struct.UiNode* @nish.UiNode.rounded(%struct.UiNode* %65, i32 20)
  %67 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  %68 = call i8* @frame(%struct.Paint* %67)
  %69 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %70 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  call void @nish.CpuPainter.repaint(%struct.CpuPainter* %69, %struct.Paint* %70)
  %71 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %72 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %71, i32 11, i32 11)
  %73 = load i32, i32* %green.addr, align 4
  %74 = icmp eq i32 %72, %73
  br i1 %74, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %75 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %76 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %75, i32 48, i32 48)
  %77 = load i32, i32* %green.addr, align 4
  %78 = icmp eq i32 %76, %77
  br label %land.end.4

land.end.4:
  %79 = phi i1 [ false, %land.end.3 ], [ %78, %land.rhs.4 ]
  %80 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [47 x i8] }* @.str.26 to i8*), i1 %79)
  ret void
}

define internal void @resets(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #1 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %inner.addr = alloca %struct.UiNode*, align 8
  %after.addr = alloca %struct.UiNode*, align 8
  %outer.addr = alloca %struct.UiNode*, align 8
  %last.addr = alloca %struct.UiNode*, align 8
  %board.addr = alloca %struct.UiNode*, align 8
  %paint.addr = alloca %struct.Paint*, align 8
  %Paint.obj = alloca %struct.Paint, align 8
  %cpu.addr = alloca %struct.CpuPainter*, align 8
  %CpuPainter.obj = alloca %struct.CpuPainter, align 8
  %black.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  store %struct.Ui* %2, %struct.Ui** %ui.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %4 = call %struct.UiNode* @at(%struct.Ui* %3, i32 0, i32 0, i32 10, i32 10)
  %5 = call %struct.UiNode* @nish.UiNode.clip(%struct.UiNode* %4, i1 true)
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %7 = call %struct.UiNode* @at(%struct.Ui* %6, i32 0, i32 0, i32 10, i32 10)
  %8 = call %struct.UiNode* @nish.UiNode.background(%struct.UiNode* %7, i32 16711680)
  %9 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %5, %struct.UiNode* %8)
  store %struct.UiNode* %9, %struct.UiNode** %inner.addr, align 8
  %10 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %11 = call %struct.UiNode* @at(%struct.Ui* %10, i32 20, i32 0, i32 10, i32 10)
  %12 = call %struct.UiNode* @nish.UiNode.background(%struct.UiNode* %11, i32 65280)
  store %struct.UiNode* %12, %struct.UiNode** %after.addr, align 8
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = call %struct.UiNode* @at(%struct.Ui* %13, i32 0, i32 0, i32 40, i32 40)
  %15 = call %struct.UiNode* @nish.UiNode.clip(%struct.UiNode* %14, i1 true)
  %16 = load %struct.UiNode*, %struct.UiNode** %inner.addr, align 8
  %17 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %15, %struct.UiNode* %16)
  %18 = load %struct.UiNode*, %struct.UiNode** %after.addr, align 8
  %19 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %17, %struct.UiNode* %18)
  store %struct.UiNode* %19, %struct.UiNode** %outer.addr, align 8
  %20 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %21 = call %struct.UiNode* @at(%struct.Ui* %20, i32 60, i32 40, i32 10, i32 10)
  %22 = call %struct.UiNode* @nish.UiNode.background(%struct.UiNode* %21, i32 255)
  store %struct.UiNode* %22, %struct.UiNode** %last.addr, align 8
  %23 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %24 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %23)
  %25 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %24, i32 100)
  %26 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %25, i32 60)
  %27 = call %struct.UiNode* @nish.UiNode.background(%struct.UiNode* %26, i32 0)
  %28 = load %struct.UiNode*, %struct.UiNode** %outer.addr, align 8
  %29 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %27, %struct.UiNode* %28)
  %30 = load %struct.UiNode*, %struct.UiNode** %last.addr, align 8
  %31 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %29, %struct.UiNode* %30)
  store %struct.UiNode* %31, %struct.UiNode** %board.addr, align 8
  %32 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Paint.constructor(%struct.Paint* %Paint.obj, %struct.Ui* %32)
  store %struct.Paint* %Paint.obj, %struct.Paint** %paint.addr, align 8
  call void @nish.CpuPainter.constructor(%struct.CpuPainter* %CpuPainter.obj)
  store %struct.CpuPainter* %CpuPainter.obj, %struct.CpuPainter** %cpu.addr, align 8
  %33 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %34 = call i1 @nish.CpuPainter.resize(%struct.CpuPainter* %33, i32 100, i32 60)
  br i1 %34, label %land.rhs, label %land.end

land.rhs:
  %35 = load %struct.UiNode*, %struct.UiNode** %board.addr, align 8
  %36 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %35, i32 0, i32 25
  %37 = load i32, i32* %36, align 4, !tbaa !29
  %38 = load %struct.UiNode*, %struct.UiNode** %outer.addr, align 8
  %39 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %38, i32 0, i32 25
  %40 = load i32, i32* %39, align 4, !tbaa !29
  %41 = icmp ne i32 %37, %40
  br label %land.end

land.end:
  %42 = phi i1 [ false, %entry ], [ %41, %land.rhs ]
  %43 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.27 to i8*), i1 %42)
  %44 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  %45 = call i8* @frame(%struct.Paint* %44)
  %46 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %47 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  call void @nish.CpuPainter.repaint(%struct.CpuPainter* %46, %struct.Paint* %47)
  %48 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %49 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %48, i32 90, i32 5)
  store i32 %49, i32* %black.addr, align 4
  %50 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %51 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %50, i32 25, i32 5)
  %52 = load i32, i32* %black.addr, align 4
  %53 = icmp ne i32 %51, %52
  %54 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.28 to i8*), i1 %53)
  %55 = load %struct.CpuPainter*, %struct.CpuPainter** %cpu.addr, align 8
  %56 = call i32 @nish.CpuPainter.pixel(%struct.CpuPainter* %55, i32 65, i32 45)
  %57 = load i32, i32* %black.addr, align 4
  %58 = icmp ne i32 %56, %57
  %59 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.29 to i8*), i1 %58)
  ret void
}

define internal void @shifts(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #1 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %slot.addr = alloca %struct.UiNode*, align 8
  %inner.addr = alloca %struct.UiNode*, align 8
  %page.addr = alloca %struct.UiNode*, align 8
  %auto.addr = alloca %struct.UiNode*, align 8
  %isAlone.addr = alloca i1, align 1
  %n.addr = alloca %struct.UiNode*, align 8
  %forof.idx = alloca i64, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  store %struct.Ui* %2, %struct.Ui** %ui.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %3, i32 200, i32 200, double 0x3FF0000000000000)
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %5 = call %struct.UiNode* @at(%struct.Ui* %4, i32 0, i32 0, i32 50, i32 20)
  store %struct.UiNode* %5, %struct.UiNode** %slot.addr, align 8
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %7 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %6)
  %8 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %7, double 0x3FF0000000000000)
  store %struct.UiNode* %8, %struct.UiNode** %inner.addr, align 8
  %9 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %10 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %9)
  %11 = load %struct.UiNode*, %struct.UiNode** %slot.addr, align 8
  %12 = load %struct.UiNode*, %struct.UiNode** %inner.addr, align 8
  %13 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %11, %struct.UiNode* %12)
  %14 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %10, %struct.UiNode* %13)
  %15 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %16 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %15)
  %17 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %16, i32 30)
  %18 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %14, %struct.UiNode* %17)
  store %struct.UiNode* %18, %struct.UiNode** %page.addr, align 8
  %19 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %20 = getelementptr inbounds %struct.Ui, %struct.Ui* %19, i32 0, i32 1
  %21 = load %struct.Dirty*, %struct.Dirty** %20, align 8, !tbaa !23
  call void @nish.Dirty.frame(%struct.Dirty* %21)
  %22 = load %struct.UiNode*, %struct.UiNode** %slot.addr, align 8
  %23 = call %struct.UiNode* @nish.UiNode.shift(%struct.UiNode* %22, double 0x4008000000000000, double 0x4044000000000000)
  %24 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %25 = getelementptr inbounds %struct.Ui, %struct.Ui* %24, i32 0, i32 1
  %26 = load %struct.Dirty*, %struct.Dirty** %25, align 8, !tbaa !23
  %27 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %26, i32 0, i32 13
  %28 = load i1, i1* %27, align 1, !tbaa !31
  %29 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.30 to i8*), i1 %28)
  %30 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %31 = getelementptr inbounds %struct.Ui, %struct.Ui* %30, i32 0, i32 1
  %32 = load %struct.Dirty*, %struct.Dirty** %31, align 8, !tbaa !23
  call void @nish.Dirty.frame(%struct.Dirty* %32)
  %33 = load %struct.UiNode*, %struct.UiNode** %slot.addr, align 8
  %34 = call double @nish.UiNode.y(%struct.UiNode* %33)
  %35 = fcmp oeq double %34, 0x4044000000000000
  br i1 %35, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %36 = load %struct.UiNode*, %struct.UiNode** %inner.addr, align 8
  %37 = call double @nish.UiNode.y(%struct.UiNode* %36)
  %38 = fcmp oeq double %37, 0x4044000000000000
  br label %land.end.1

land.end.1:
  %39 = phi i1 [ false, %entry ], [ %38, %land.rhs.1 ]
  br i1 %39, label %land.rhs, label %land.end

land.rhs:
  %40 = load %struct.UiNode*, %struct.UiNode** %inner.addr, align 8
  %41 = call double @nish.UiNode.x(%struct.UiNode* %40)
  %42 = fcmp oeq double %41, 0x4008000000000000
  br label %land.end

land.end:
  %43 = phi i1 [ false, %land.end.1 ], [ %42, %land.rhs ]
  %44 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.31 to i8*), i1 %43)
  %45 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %46 = getelementptr inbounds %struct.Ui, %struct.Ui* %45, i32 0, i32 1
  %47 = load %struct.Dirty*, %struct.Dirty** %46, align 8, !tbaa !23
  %48 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %47, i32 0, i32 2
  %49 = load %struct.nish_array*, %struct.nish_array** %48, align 8, !tbaa !32
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 0
  %51 = load i64, i64* %50, align 8, !alias.scope !10, !noalias !11, !tbaa !24
  %52 = trunc i64 %51 to i32
  %53 = icmp eq i32 %52, 0
  br i1 %53, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %54 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %55 = call double @nish.UiNode.y(%struct.UiNode* %54)
  %56 = fcmp oeq double %55, 0x0000000000000000
  br label %land.end.2

land.end.2:
  %57 = phi i1 [ false, %land.end ], [ %56, %land.rhs.2 ]
  %58 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.32 to i8*), i1 %57)
  %59 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %60 = getelementptr inbounds %struct.Ui, %struct.Ui* %59, i32 0, i32 1
  %61 = load %struct.Dirty*, %struct.Dirty** %60, align 8, !tbaa !23
  %62 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %61, i32 0, i32 13
  store i1 false, i1* %62, align 1, !tbaa !31
  %63 = load %struct.UiNode*, %struct.UiNode** %slot.addr, align 8
  %64 = call %struct.UiNode* @nish.UiNode.shift(%struct.UiNode* %63, double 0x4008000000000000, double 0x4044000000000000)
  %65 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %66 = getelementptr inbounds %struct.Ui, %struct.Ui* %65, i32 0, i32 1
  %67 = load %struct.Dirty*, %struct.Dirty** %66, align 8, !tbaa !23
  %68 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %67, i32 0, i32 13
  %69 = load i1, i1* %68, align 1, !tbaa !31
  %70 = xor i1 %69, true
  %71 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.33 to i8*), i1 %70)
  %72 = load %struct.UiNode*, %struct.UiNode** %slot.addr, align 8
  %73 = fneg double 0x7E37E43C8800759C
  %74 = call %struct.UiNode* @nish.UiNode.shift(%struct.UiNode* %72, double 0x7E37E43C8800759C, double %73)
  %75 = load %struct.UiNode*, %struct.UiNode** %slot.addr, align 8
  %76 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %75, i32 0, i32 23
  %77 = load double, double* %76, align 8, !tbaa !33
  %78 = fcmp oeq double %77, 0x426D1A94A2000000
  br i1 %78, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %79 = load %struct.UiNode*, %struct.UiNode** %slot.addr, align 8
  %80 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %79, i32 0, i32 24
  %81 = load double, double* %80, align 8, !tbaa !34
  %82 = fneg double 0x426D1A94A2000000
  %83 = fcmp oeq double %81, %82
  br label %land.end.3

land.end.3:
  %84 = phi i1 [ false, %land.end.2 ], [ %83, %land.rhs.3 ]
  %85 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.34 to i8*), i1 %84)
  %86 = load %struct.UiNode*, %struct.UiNode** %slot.addr, align 8
  %87 = call %struct.UiNode* @nish.UiNode.shift(%struct.UiNode* %86, double 0xFFF8000000000000, double 0xFFF8000000000000)
  %88 = load %struct.UiNode*, %struct.UiNode** %slot.addr, align 8
  %89 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %88, i32 0, i32 23
  %90 = load double, double* %89, align 8, !tbaa !33
  %91 = fcmp oeq double %90, 0x0000000000000000
  br i1 %91, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %92 = load %struct.UiNode*, %struct.UiNode** %slot.addr, align 8
  %93 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %92, i32 0, i32 24
  %94 = load double, double* %93, align 8, !tbaa !34
  %95 = fcmp oeq double %94, 0x0000000000000000
  br label %land.end.4

land.end.4:
  %96 = phi i1 [ false, %land.end.3 ], [ %95, %land.rhs.4 ]
  %97 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.35 to i8*), i1 %96)
  %98 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %99 = getelementptr inbounds %struct.Ui, %struct.Ui* %98, i32 0, i32 1
  %100 = load %struct.Dirty*, %struct.Dirty** %99, align 8, !tbaa !23
  call void @nish.Dirty.frame(%struct.Dirty* %100)
  %101 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %102 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %101)
  %103 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %102)
  %104 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %103, i32 0)
  %105 = call %struct.UiNode* @nish.UiNode.right(%struct.UiNode* %104, i32 0)
  %106 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %105, i32 0)
  store %struct.UiNode* %106, %struct.UiNode** %auto.addr, align 8
  %107 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %108 = load %struct.UiNode*, %struct.UiNode** %auto.addr, align 8
  %109 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %107, %struct.UiNode* %108)
  %110 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %111 = getelementptr inbounds %struct.Ui, %struct.Ui* %110, i32 0, i32 1
  %112 = load %struct.Dirty*, %struct.Dirty** %111, align 8, !tbaa !23
  call void @nish.Dirty.frame(%struct.Dirty* %112)
  %113 = load %struct.UiNode*, %struct.UiNode** %auto.addr, align 8
  %114 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %115 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %114)
  %116 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %115, i32 10)
  %117 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %113, %struct.UiNode* %116)
  %118 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %119 = getelementptr inbounds %struct.Ui, %struct.Ui* %118, i32 0, i32 1
  %120 = load %struct.Dirty*, %struct.Dirty** %119, align 8, !tbaa !23
  call void @nish.Dirty.frame(%struct.Dirty* %120)
  %121 = load %struct.UiNode*, %struct.UiNode** %auto.addr, align 8
  %122 = call double @nish.UiNode.h(%struct.UiNode* %121)
  %123 = fcmp oeq double %122, 0x4024000000000000
  store i1 %123, i1* %isAlone.addr, align 1
  %124 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %125 = getelementptr inbounds %struct.Ui, %struct.Ui* %124, i32 0, i32 1
  %126 = load %struct.Dirty*, %struct.Dirty** %125, align 8, !tbaa !23
  %127 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %126, i32 0, i32 2
  %128 = load %struct.nish_array*, %struct.nish_array** %127, align 8, !tbaa !32
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %129 = load i64, i64* %forof.idx, align 8
  %130 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %128, i64 0, i32 0
  %131 = load i64, i64* %130, align 8, !alias.scope !10, !noalias !11, !tbaa !24
  %132 = icmp ult i64 %129, %131
  br i1 %132, label %forof.body, label %forof.end

forof.body:
  %133 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %128, i64 0, i32 2
  %134 = load i8*, i8** %133, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %135 = bitcast i8* %134 to %struct.UiNode**
  %136 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %135, i64 %129
  %137 = load %struct.UiNode*, %struct.UiNode** %136, align 8, !alias.scope !11, !noalias !10, !tbaa !17
  store %struct.UiNode* %137, %struct.UiNode** %n.addr, align 8
  %138 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %139 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %138, i32 0, i32 25
  %140 = load i32, i32* %139, align 4, !tbaa !29
  %141 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %142 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %141, i32 0, i32 25
  %143 = load i32, i32* %142, align 4, !tbaa !29
  %144 = icmp eq i32 %140, %143
  br i1 %144, label %if.then, label %if.end

if.then:
  store i1 false, i1* %isAlone.addr, align 1
  br label %if.end

if.end:
  br label %forof.inc

forof.inc:
  %145 = load i64, i64* %forof.idx, align 8
  %146 = add i64 %145, 1
  store i64 %146, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %147 = load i1, i1* %isAlone.addr, align 1
  %148 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [61 x i8] }* @.str.36 to i8*), i1 %147)
  ret void
}

define internal void @rounds(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #1 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %box.addr = alloca %struct.UiNode*, align 8
  %tally.addr = alloca %struct.Tally*, align 8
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
  %6 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %5)
  %7 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %6, i32 10)
  store %struct.UiNode* %7, %struct.UiNode** %box.addr, align 8
  %8 = call i8* @nish_alloc_struct(i64 16)
  %9 = bitcast i8* %8 to %struct.Tally*
  %10 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  call void @Tally.constructor(%struct.Tally* %9, %struct.UiNode* %10)
  store %struct.Tally* %9, %struct.Tally** %tally.addr, align 8
  %11 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %12 = getelementptr inbounds %struct.Ui, %struct.Ui* %11, i32 0, i32 1
  %13 = load %struct.Dirty*, %struct.Dirty** %12, align 8, !tbaa !23
  %14 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %15 = call %struct.Store$$Tally* @storeOf(%struct.Rt* %14)
  %16 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %17 = call %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* %15, %struct.Tally* %16, i32 2)
  call void @nish.Dirty.afterLayout(%struct.Dirty* %13, %struct.Handler* %17)
  %18 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %19 = getelementptr inbounds %struct.Ui, %struct.Ui* %18, i32 0, i32 1
  %20 = load %struct.Dirty*, %struct.Dirty** %19, align 8, !tbaa !23
  call void @nish.Dirty.frame(%struct.Dirty* %20)
  %21 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %22 = getelementptr inbounds %struct.Tally, %struct.Tally* %21, i32 0, i32 1
  %23 = load i32, i32* %22, align 4, !tbaa !5
  %24 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [66 x i8] }* @.str.37 to i8*), i32 %23, i32 8)
  %25 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %26 = call double @nish.UiNode.h(%struct.UiNode* %25)
  %27 = fcmp oeq double %26, 0x4020000000000000
  %28 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.38 to i8*), i1 %27)
  %29 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %30 = getelementptr inbounds %struct.Ui, %struct.Ui* %29, i32 0, i32 1
  %31 = load %struct.Dirty*, %struct.Dirty** %30, align 8, !tbaa !23
  %32 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %31, i32 0, i32 13
  %33 = load i1, i1* %32, align 1, !tbaa !31
  %34 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [62 x i8] }* @.str.39 to i8*), i1 %33)
  %35 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %36 = getelementptr inbounds %struct.Ui, %struct.Ui* %35, i32 0, i32 1
  %37 = load %struct.Dirty*, %struct.Dirty** %36, align 8, !tbaa !23
  call void @nish.Dirty.frame(%struct.Dirty* %37)
  %38 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %39 = getelementptr inbounds %struct.Tally, %struct.Tally* %38, i32 0, i32 1
  %40 = load i32, i32* %39, align 4, !tbaa !5
  %41 = icmp eq i32 %40, 11
  br i1 %41, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %42 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %43 = call double @nish.UiNode.h(%struct.UiNode* %42)
  %44 = fcmp oeq double %43, 0x4024000000000000
  br label %land.end.1

land.end.1:
  %45 = phi i1 [ false, %entry ], [ %44, %land.rhs.1 ]
  br i1 %45, label %land.rhs, label %land.end

land.rhs:
  %46 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %47 = getelementptr inbounds %struct.Ui, %struct.Ui* %46, i32 0, i32 1
  %48 = load %struct.Dirty*, %struct.Dirty** %47, align 8, !tbaa !23
  %49 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %48, i32 0, i32 13
  %50 = load i1, i1* %49, align 1, !tbaa !31
  %51 = xor i1 %50, true
  br label %land.end

land.end:
  %52 = phi i1 [ false, %land.end.1 ], [ %51, %land.rhs ]
  %53 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.40 to i8*), i1 %52)
  %54 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %55 = getelementptr inbounds %struct.Ui, %struct.Ui* %54, i32 0, i32 1
  %56 = load %struct.Dirty*, %struct.Dirty** %55, align 8, !tbaa !23
  call void @nish.Dirty.frame(%struct.Dirty* %56)
  %57 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %58 = getelementptr inbounds %struct.Tally, %struct.Tally* %57, i32 0, i32 1
  %59 = load i32, i32* %58, align 4, !tbaa !5
  %60 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [48 x i8] }* @.str.41 to i8*), i32 %59, i32 11)
  ret void
}

define internal void @rings(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #1 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %child.addr = alloca %struct.UiNode*, align 8
  %box.addr = alloca %struct.UiNode*, align 8
  %input.addr = alloca %struct.Input*, align 8
  %ring.addr = alloca %struct.UiNode*, align 8
  %y.addr = alloca double, align 8
  %h.addr = alloca double, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  store %struct.Ui* %2, %struct.Ui** %ui.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %3, i32 200, i32 200, double 0x3FF0000000000000)
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %5 = call %struct.UiNode* @at(%struct.Ui* %4, i32 0, i32 10, i32 50, i32 40)
  %6 = call %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* %5, i32 0)
  store %struct.UiNode* %6, %struct.UiNode** %child.addr, align 8
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = call %struct.UiNode* @at(%struct.Ui* %7, i32 20, i32 20, i32 60, i32 30)
  %9 = call %struct.UiNode* @nish.UiNode.clip(%struct.UiNode* %8, i1 true)
  %10 = load %struct.UiNode*, %struct.UiNode** %child.addr, align 8
  %11 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %9, %struct.UiNode* %10)
  store %struct.UiNode* %11, %struct.UiNode** %box.addr, align 8
  %12 = call i8* @nish_alloc_struct(i64 104)
  %13 = bitcast i8* %12 to %struct.Input*
  %14 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %13, %struct.Ui* %14)
  store %struct.Input* %13, %struct.Input** %input.addr, align 8
  %15 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %16 = getelementptr inbounds %struct.Ui, %struct.Ui* %15, i32 0, i32 1
  %17 = load %struct.Dirty*, %struct.Dirty** %16, align 8, !tbaa !23
  call void @nish.Dirty.frame(%struct.Dirty* %17)
  %18 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %19 = getelementptr inbounds %struct.Input, %struct.Input* %18, i32 0, i32 2
  %20 = load %struct.Focus*, %struct.Focus** %19, align 8, !tbaa !36
  %21 = load %struct.UiNode*, %struct.UiNode** %child.addr, align 8
  %22 = call i1 @nish.Focus.focus(%struct.Focus* %20, %struct.UiNode* %21)
  %23 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %24 = getelementptr inbounds %struct.Input, %struct.Input* %23, i32 0, i32 2
  %25 = load %struct.Focus*, %struct.Focus** %24, align 8, !tbaa !36
  %26 = call i1 @nish.Focus.place(%struct.Focus* %25)
  %27 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %28 = getelementptr inbounds %struct.Ui, %struct.Ui* %27, i32 0, i32 1
  %29 = load %struct.Dirty*, %struct.Dirty** %28, align 8, !tbaa !23
  call void @nish.Dirty.frame(%struct.Dirty* %29)
  %30 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %31 = getelementptr inbounds %struct.Input, %struct.Input* %30, i32 0, i32 2
  %32 = load %struct.Focus*, %struct.Focus** %31, align 8, !tbaa !36
  %33 = getelementptr inbounds %struct.Focus, %struct.Focus* %32, i32 0, i32 2
  %34 = load %struct.UiNode*, %struct.UiNode** %33, align 8, !tbaa !38
  store %struct.UiNode* %34, %struct.UiNode** %ring.addr, align 8
  %35 = load %struct.UiNode*, %struct.UiNode** %ring.addr, align 8
  %36 = icmp ne %struct.UiNode* %35, null
  %37 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.42 to i8*), i1 %36)
  %38 = load %struct.UiNode*, %struct.UiNode** %ring.addr, align 8
  %39 = icmp eq %struct.UiNode* %38, null
  br i1 %39, label %if.then, label %if.end

if.then:
  ret void

if.end:
  %40 = load %struct.UiNode*, %struct.UiNode** %ring.addr, align 8
  %41 = call double @nish.UiNode.y(%struct.UiNode* %40)
  store double %41, double* %y.addr, align 8
  %42 = load %struct.UiNode*, %struct.UiNode** %ring.addr, align 8
  %43 = call double @nish.UiNode.h(%struct.UiNode* %42)
  store double %43, double* %h.addr, align 8
  %44 = load %struct.UiNode*, %struct.UiNode** %child.addr, align 8
  %45 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %44, i32 0)
  %46 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %45, i32 30)
  %47 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %48 = getelementptr inbounds %struct.Ui, %struct.Ui* %47, i32 0, i32 1
  %49 = load %struct.Dirty*, %struct.Dirty** %48, align 8, !tbaa !23
  call void @nish.Dirty.frame(%struct.Dirty* %49)
  %50 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %51 = getelementptr inbounds %struct.Input, %struct.Input* %50, i32 0, i32 2
  %52 = load %struct.Focus*, %struct.Focus** %51, align 8, !tbaa !36
  %53 = call i1 @nish.Focus.place(%struct.Focus* %52)
  %54 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %55 = getelementptr inbounds %struct.Ui, %struct.Ui* %54, i32 0, i32 1
  %56 = load %struct.Dirty*, %struct.Dirty** %55, align 8, !tbaa !23
  call void @nish.Dirty.frame(%struct.Dirty* %56)
  %57 = load %struct.UiNode*, %struct.UiNode** %ring.addr, align 8
  %58 = call double @nish.UiNode.h(%struct.UiNode* %57)
  %59 = load double, double* %h.addr, align 8
  %60 = fadd double %59, 0x4024000000000000
  %61 = fcmp oeq double %58, %60
  br i1 %61, label %land.rhs, label %land.end

land.rhs:
  %62 = load %struct.UiNode*, %struct.UiNode** %ring.addr, align 8
  %63 = call double @nish.UiNode.y(%struct.UiNode* %62)
  %64 = load double, double* %y.addr, align 8
  %65 = fsub double %64, 0x4024000000000000
  %66 = fcmp oeq double %63, %65
  br label %land.end

land.end:
  %67 = phi i1 [ false, %if.end ], [ %66, %land.rhs ]
  %68 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.43 to i8*), i1 %67)
  %69 = load %struct.UiNode*, %struct.UiNode** %child.addr, align 8
  %70 = call %struct.UiNode* @nish.UiNode.shift(%struct.UiNode* %69, double 0x0000000000000000, double 0x4059000000000000)
  %71 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %72 = getelementptr inbounds %struct.Ui, %struct.Ui* %71, i32 0, i32 1
  %73 = load %struct.Dirty*, %struct.Dirty** %72, align 8, !tbaa !23
  call void @nish.Dirty.frame(%struct.Dirty* %73)
  %74 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %75 = getelementptr inbounds %struct.Input, %struct.Input* %74, i32 0, i32 2
  %76 = load %struct.Focus*, %struct.Focus** %75, align 8, !tbaa !36
  %77 = call i1 @nish.Focus.place(%struct.Focus* %76)
  %78 = load %struct.UiNode*, %struct.UiNode** %ring.addr, align 8
  %79 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %78, i32 0, i32 9
  %80 = load double, double* %79, align 8, !tbaa !39
  %81 = fcmp oeq double %80, 0x0000000000000000
  br i1 %81, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %82 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %83 = call double @nish.UiNode.h(%struct.UiNode* %82)
  %84 = fcmp oeq double %83, 0x403E000000000000
  br label %land.end.1

land.end.1:
  %85 = phi i1 [ false, %land.end ], [ %84, %land.rhs.1 ]
  %86 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [40 x i8] }* @.str.44 to i8*), i1 %85)
  ret void
}

define internal void @sliders(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #1 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %half.addr = alloca double, align 8
  %volume.addr = alloca %struct.Signal$f64*, align 8
  %slider.addr = alloca %struct.UiNode*, align 8
  %page.addr = alloca %struct.UiNode*, align 8
  %tally.addr = alloca %struct.Tally*, align 8
  %input.addr = alloca %struct.Input*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Ui* @nish.makeUi(%struct.Rt* %2)
  store %struct.Ui* %3, %struct.Ui** %ui.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %4, i32 200, i32 100, double 0x3FF0000000000000)
  store double 0x3FE0000000000000, double* %half.addr, align 8
  %5 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %6 = load double, double* %half.addr, align 8
  %7 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %5, double %6)
  store %struct.Signal$f64* %7, %struct.Signal$f64** %volume.addr, align 8
  %8 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %9 = call %struct.Controls* @nish.makeControls(%struct.Ui* %8)
  %10 = load %struct.Signal$f64*, %struct.Signal$f64** %volume.addr, align 8
  %11 = call %struct.UiNode* @nish.Controls.slider(%struct.Controls* %9, %struct.Signal$f64* %10, double 0x0000000000000000, double 0x3FF0000000000000, double 0x3FB999999999999A)
  store %struct.UiNode* %11, %struct.UiNode** %slider.addr, align 8
  %12 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %13 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %12)
  %14 = load %struct.UiNode*, %struct.UiNode** %slider.addr, align 8
  %15 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %13, %struct.UiNode* %14)
  store %struct.UiNode* %15, %struct.UiNode** %page.addr, align 8
  %16 = call i8* @nish_alloc_struct(i64 16)
  %17 = bitcast i8* %16 to %struct.Tally*
  %18 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  call void @Tally.constructor(%struct.Tally* %17, %struct.UiNode* %18)
  store %struct.Tally* %17, %struct.Tally** %tally.addr, align 8
  %19 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %20 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %21 = call %struct.Store$$Tally* @storeOf(%struct.Rt* %20)
  %22 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %23 = call %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* %21, %struct.Tally* %22, i32 1)
  %24 = call %struct.UiNode* @nish.UiNode.onKey(%struct.UiNode* %19, %struct.Handler* %23)
  %25 = call i8* @nish_alloc_struct(i64 104)
  %26 = bitcast i8* %25 to %struct.Input*
  %27 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %26, %struct.Ui* %27)
  store %struct.Input* %26, %struct.Input** %input.addr, align 8
  %28 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %29 = getelementptr inbounds %struct.Ui, %struct.Ui* %28, i32 0, i32 1
  %30 = load %struct.Dirty*, %struct.Dirty** %29, align 8, !tbaa !23
  call void @nish.Dirty.frame(%struct.Dirty* %30)
  %31 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %32 = getelementptr inbounds %struct.Input, %struct.Input* %31, i32 0, i32 2
  %33 = load %struct.Focus*, %struct.Focus** %32, align 8, !tbaa !36
  %34 = load %struct.UiNode*, %struct.UiNode** %slider.addr, align 8
  %35 = call i1 @nish.Focus.focus(%struct.Focus* %33, %struct.UiNode* %34)
  %36 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.key(%struct.Input* %36, i32 5, i32 0, i32 0, i32 1)
  %37 = load %struct.Signal$f64*, %struct.Signal$f64** %volume.addr, align 8
  %38 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %37)
  %39 = load double, double* %half.addr, align 8
  %40 = fcmp olt double %38, %39
  br i1 %40, label %land.rhs, label %land.end

land.rhs:
  %41 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %42 = getelementptr inbounds %struct.Tally, %struct.Tally* %41, i32 0, i32 1
  %43 = load i32, i32* %42, align 4, !tbaa !5
  %44 = icmp eq i32 %43, 0
  br label %land.end

land.end:
  %45 = phi i1 [ false, %entry ], [ %44, %land.rhs ]
  %46 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.45 to i8*), i1 %45)
  %47 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.key(%struct.Input* %47, i32 1, i32 97, i32 0, i32 1)
  %48 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %49 = getelementptr inbounds %struct.Tally, %struct.Tally* %48, i32 0, i32 1
  %50 = load i32, i32* %49, align 4, !tbaa !5
  %51 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.46 to i8*), i32 %50, i32 1)
  ret void
}

define noundef i32 @nish_main() #1 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %Suite.obj = alloca %struct.Suite, align 8
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [15 x i8] }* @.str.47 to i8*))
  store %struct.Suite* %Suite.obj, %struct.Suite** %t.addr, align 8
  %0 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @paints(%struct.Suite* %0)
  %1 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @moves(%struct.Suite* %1)
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @edges(%struct.Suite* %2)
  %3 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @resets(%struct.Suite* %3)
  %4 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @shifts(%struct.Suite* %4)
  %5 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @rounds(%struct.Suite* %5)
  %6 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @rings(%struct.Suite* %6)
  %7 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @sliders(%struct.Suite* %7)
  %8 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %9 = call i32 @nish.Suite.done(%struct.Suite* %8)
  ret i32 %9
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

!llvm.module.flags = !{!40, !41, !42, !43, !44}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"i32", !1, i64 0}
!4 = !{!"Tally", !2, i64 0, !3, i64 8}
!5 = !{!4, !3, i64 8}
!6 = !{!4, !2, i64 0}
!7 = !{!"nish array"}
!8 = !{!"header", !7}
!9 = !{!"elements", !7}
!10 = !{!8}
!11 = !{!9}
!12 = !{!"header i64", !1, i64 0}
!13 = !{!"header ptr", !1, i64 0}
!14 = !{!"array header", !12, i64 0, !12, i64 8, !13, i64 16}
!15 = !{!14, !13, i64 16}
!16 = !{!"element ptr", !1, i64 0}
!17 = !{!16, !16, i64 0}
!18 = !{!"double", !1, i64 0}
!19 = !{!"Paint", !2, i64 0, !2, i64 8, !3, i64 16, !3, i64 20, !3, i64 24, !3, i64 28, !2, i64 32, !2, i64 40, !2, i64 48, !2, i64 56, !2, i64 64, !2, i64 72, !2, i64 80, !2, i64 88, !2, i64 96, !18, i64 104, !18, i64 112, !18, i64 120, !18, i64 128, !18, i64 136, !18, i64 144, !3, i64 152, !3, i64 156, !3, i64 160, !3, i64 164}
!20 = !{!19, !2, i64 0}
!21 = !{!"i1", !1, i64 0}
!22 = !{!"Ui", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !2, i64 48, !2, i64 56, !3, i64 64, !3, i64 68, !18, i64 72, !21, i64 80, !2, i64 88, !2, i64 96, !2, i64 104, !2, i64 112, !2, i64 120, !2, i64 128, !2, i64 136, !2, i64 144, !2, i64 152}
!23 = !{!22, !2, i64 8}
!24 = !{!14, !12, i64 0}
!25 = !{!14, !12, i64 8}
!26 = !{!19, !3, i64 20}
!27 = !{!19, !3, i64 24}
!28 = !{!"UiNode", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !2, i64 48, !2, i64 56, !2, i64 64, !18, i64 72, !3, i64 80, !3, i64 84, !2, i64 88, !2, i64 96, !3, i64 104, !3, i64 108, !3, i64 112, !3, i64 116, !3, i64 120, !3, i64 124, !3, i64 128, !3, i64 132, !3, i64 136, !18, i64 144, !18, i64 152, !3, i64 160, !3, i64 164, !3, i64 168, !3, i64 172, !21, i64 176, !21, i64 177, !21, i64 178, !21, i64 179, !21, i64 180, !21, i64 181}
!29 = !{!28, !3, i64 160}
!30 = !{!"Dirty", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !2, i64 48, !2, i64 56, !2, i64 64, !2, i64 72, !18, i64 80, !18, i64 88, !3, i64 96, !21, i64 100, !21, i64 101, !21, i64 102, !21, i64 103}
!31 = !{!30, !21, i64 100}
!32 = !{!30, !2, i64 16}
!33 = !{!28, !18, i64 144}
!34 = !{!28, !18, i64 152}
!35 = !{!"Input", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !18, i64 40, !18, i64 48, !2, i64 56, !18, i64 64, !18, i64 72, !2, i64 80, !3, i64 88, !21, i64 92, !2, i64 96}
!36 = !{!35, !2, i64 16}
!37 = !{!"Focus", !2, i64 0, !2, i64 8, !2, i64 16, !3, i64 24, !3, i64 28, !3, i64 32, !3, i64 36, !3, i64 40, !2, i64 48, !2, i64 56, !2, i64 64}
!38 = !{!37, !2, i64 16}
!39 = !{!28, !18, i64 72}
!40 = !{i32 8, !"cf-protection-branch", i32 1}
!41 = !{i32 8, !"cf-protection-return", i32 1}
!42 = !{i32 8, !"branch-target-enforcement", i32 1}
!43 = !{i32 8, !"sign-return-address", i32 1}
!44 = !{i32 4, !"probe-stack", !"inline-asm"}
