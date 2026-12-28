%struct.Tally = type { %struct.Ui*, %struct.Signal$i32*, double, double, double, %struct.nish_array*, %struct.nish_array* }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.TermEvent = type { i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i8*, i32, i32, i32, i32, %struct.nish_array*, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.UiApp = type { %struct.Ui*, %struct.Paint*, %struct.CpuPainter*, %struct.Input*, i32, i32, i32, i32, i1, %struct.nish_array*, %struct.nish_array* }
%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Layout*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.nish_array*, i32, i32, double, %struct.UiEvent*, %struct.Routing*, %struct.Face*, %struct.TextLines*, %struct.nish_array*, %struct.Ui* }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, %struct.NodeInput*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, %struct.Face*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, %struct.Picture*, i32, i1, i1 }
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
%struct.GfxInput = type { %struct.StepInput*, double, %struct.nish_array*, %struct.nish_array*, double, double, double, double, %struct.GfxOrientation*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i1, i1, i1 }
%struct.NodeInput = type { %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.NodeStates*, i1, i1, i32 }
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
%struct.Dirty = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Layout*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, i32, i1, i1 }
%struct.Layout = type { i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Measured*, double, double, double, double, double, double, double, double, %struct.nish_array*, i32, i32, i32, i1, i1 }
%struct.Store$$Binding$i32 = type { %struct.Rt*, i32, %struct.Cells$$Binding$i32$i32*, %struct.Cells$$Binding$i32$f64*, %struct.Cells$$Binding$i32$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$f64 = type { %struct.Rt*, i32, %struct.Cells$$Binding$f64$i32*, %struct.Cells$$Binding$f64$f64*, %struct.Cells$$Binding$f64$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$bool = type { %struct.Rt*, i32, %struct.Cells$$Binding$bool$i32*, %struct.Cells$$Binding$bool$f64*, %struct.Cells$$Binding$bool$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$$TextBuf = type { %struct.Rt*, i32, %struct.Cells$$Binding$$TextBuf$i32*, %struct.Cells$$Binding$$TextBuf$f64*, %struct.Cells$$Binding$$TextBuf$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.UiEvent = type { double, double, i32, i32, i32, i32, i32, double, double }
%struct.Routing = type { i1, %struct.UiNode*, %struct.UiNode*, %struct.UiNode* }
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
%struct.Paint = type { %struct.Ui*, %struct.DisplayList*, i32, i32, i32, i32, %struct.DisplayList*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Shape*, %struct.Shape*, double, double, double, double, double, double, i32, i32, i32, i32 }
%struct.CpuPainter = type { %struct.Framebuffer*, i32, i32, %struct.nish_array*, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, i32, i32, %struct.nish_array*, i32, i32, double, i32, i32, i32, i32, double, double, double, double, %struct.Outline*, %struct.Coverage*, %struct.Round*, %struct.Round* }
%struct.Input = type { %struct.Ui*, %struct.UiEvent*, %struct.Focus*, %struct.nish_array*, %struct.nish_array* }
%struct.Focus = type { %struct.Ui*, %struct.Signal$i32*, %struct.UiNode*, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Framebuffer = type { i32, i32, %struct.nish_array*, i32 }
%struct.Round = type { double, double, double, double, double, double, double, double, i32, i32 }
%struct.DisplayList = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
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
@.str.6 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"ui_input_app\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"an onEvent alone brings nothing to the nodes\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"a tree with no input leaves the events for the program\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [58 x i8] } { i64 57, [58 x i8] c"a node with a handler has the click with no onEvent, once\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"the wheel turns over it, in the units of the tree\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [53 x i8] } { i64 52, [53 x i8] c"what the click changed is laid out in the same frame\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"the ring is where that frame put the node\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"and nothing waits for another frame\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"nothing is left to read\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a key reaches the node with the focus\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"a click with an onEvent as well fires once\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"onEvent has each event before the nodes do\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"down 2,up 2\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"a window that loses the focus with a button down clicks nothing\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"and holds nothing\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"nor does another button come up\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"one that gains it takes no click away\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"nor does one that loses it after another event\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noundef zeroext i1 @nish.gfxTakeRedraw() #0
declare noundef zeroext i1 @nish.gfxPushInput(i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(112) %struct.GfxInput* @nish.gfxReadInput() #1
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
declare void @nish.UiApp.constructor(%struct.UiApp* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(128)) #1
declare noundef zeroext i1 @nish.UiApp.draw(%struct.UiApp* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare void @nish.UiApp.again(%struct.UiApp* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #1
declare void @nish.UiApp.route(%struct.UiApp* noundef nonnull readonly align 8 dereferenceable(72) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef) #1
declare void @nish.UiApp.present(%struct.UiApp* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #1
declare noundef nonnull align 8 dereferenceable(128) %struct.Ui* @nish.makeUi(%struct.Rt* noundef nonnull align 8 dereferenceable(288)) #1
declare void @nish.Ui.constructor(%struct.Ui* noundef nonnull noalias align 8 dereferenceable(128) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), %struct.Ui* noundef align 8) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.Ui.row(%struct.Ui* noundef nonnull align 8 dereferenceable(128)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.Ui.column(%struct.Ui* noundef nonnull align 8 dereferenceable(128)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.Ui.text(%struct.Ui* noundef nonnull align 8 dereferenceable(128), i8* noundef nonnull noalias readonly align 8) #1
declare void @nish.Ui.font(%struct.Ui* noundef nonnull align 8 dereferenceable(128) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.Ui.image(%struct.Ui* noundef nonnull align 8 dereferenceable(128), i32 noundef, i32 noundef) #1
declare void @nish.Ui.viewport(%struct.Ui* noundef nonnull align 8 dereferenceable(128) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.Ui.make(%struct.Ui* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #1
declare void @nish.UiNode.constructor(%struct.UiNode* noundef nonnull noalias align 8 dereferenceable(160) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #0
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.flexCol(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.flexRowReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.flexColReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.flexNowrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.justifyStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.justifyBetween(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.justifyAround(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.justifyEvenly(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.itemsStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.contentEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.contentBetween(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.contentAround(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.contentEvenly(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.selfAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.selfStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.selfStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.selfEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.selfCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.selfBaseline(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), double noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), double noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), double noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.basisAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.width(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), double noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.widthAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.height(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), double noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.heightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.minWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), double noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.minWidthAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.minHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), double noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.minHeightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.maxWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), double noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.maxWidthNone(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.maxHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), double noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.maxHeightNone(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), double noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.paddingLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.paddingTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.paddingRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.paddingBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.border(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.borderLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.borderTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.borderRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.borderBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.marginAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.marginLeftAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.marginTopAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.marginRightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.marginBottomAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.relative(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.left(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.leftAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.top(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.topAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.right(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.rightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bottomAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.fontSize(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.font(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Face* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.maxLines(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.color(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.background(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), double noundef) #0
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.fit(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.UiNode.imageBox(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Shape* noundef nonnull align 8 dereferenceable(64)) #0
declare noundef double @nish.UiNode.inset(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.checked(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #0
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.pressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #0
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.text(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i8* noundef nonnull noalias readonly align 8) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.child(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.topmost(%struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #3
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.onPointerDown(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.onPointerUp(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.onPointerMove(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.onKey(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.onWheel(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.pointerEvents(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #0
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* noundef nonnull align 8 dereferenceable(160) nocapture) #1
declare noundef nonnull align 8 dereferenceable(56) %struct.NodeInput* @nish.UiNode.inputs(%struct.UiNode* noundef nonnull align 8 dereferenceable(160) nocapture) #0
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindFlow(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindWrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindJustify(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindItems(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindContent(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindSelf(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindGrow(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindShrink(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindBasis(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindBasisPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindMinWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindMinWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindMinHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindMinHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindMaxWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindMaxWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindMaxHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindMaxHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindAspectRatio(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindGapX(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindGapY(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindPadding(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindPaddingLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindPaddingTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindPaddingRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindPaddingBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindBorder(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindBorderLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindBorderTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindBorderRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindBorderBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindMargin(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindMarginLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindMarginTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindMarginRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindMarginBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindAbsolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindFontSize(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindColor(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindBackground(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindOpacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindChecked(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindPressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindI32(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindF64(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.bindBool(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.take(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.isAbsolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.UiNode.put(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.own(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.either(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef, double noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.outer(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef, i32 noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.inner(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(160) %struct.UiNode* @nish.UiNode.refuse(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #0
declare noundef zeroext i1 @nish.UiNode.follows(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i1 noundef zeroext) #0
declare void @nish.UiNode.hold(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16), i1 noundef zeroext) #1
declare void @nish.UiNode.showBytes(%struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.UiNode.isFixed(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture) #2
declare noundef double @nish.UiNode.x(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture) #2
declare noundef double @nish.UiNode.y(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture) #2
declare noundef double @nish.UiNode.w(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture) #2
declare noundef double @nish.UiNode.h(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture) #2
declare noundef i32 @nish.UiNode.glyphs(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture) #2
declare noundef i8 @nish.UiNode.glyph(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #2
declare noundef align 8 %struct.TextLines* @nish.UiNode.lines(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture, double noundef) #1
declare noundef nonnull align 8 i8* @nish.UiNode.shown(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture) #1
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
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Tally.computedI32(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(56), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Tally.computedF64(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(56), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Tally.computedBool(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(56), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Tally.computedStr(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(56), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Tally.spareText(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Store$$Tally.act(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(56), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Tally.effect(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(56), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(56), i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Tally.mine(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Tally.repoint(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(56)) #1
declare noundef zeroext i1 @nish.Store$$Tally.setCtxI32(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(56)) #1
declare noundef zeroext i1 @nish.Store$$Tally.setCtxF64(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(56)) #1
declare noundef zeroext i1 @nish.Store$$Tally.setCtxBool(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(56)) #1
declare noundef zeroext i1 @nish.Store$$Tally.setCtxStr(%struct.Store$$Tally* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Tally* noundef nonnull align 8 dereferenceable(56)) #1
declare noundef zeroext i1 @nish.Store$$Tally.updateText(%struct.Store$$Tally* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Tally.update(%struct.Store$$Tally* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Tally$i32.make(%struct.Cells$$Tally$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(56), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Cells$$Tally$i32.update(%struct.Cells$$Tally$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Tally$f64.make(%struct.Cells$$Tally$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(56), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Cells$$Tally$f64.update(%struct.Cells$$Tally$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Tally$bool.make(%struct.Cells$$Tally$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Tally* noundef nonnull align 8 dereferenceable(56), i32 noundef, i1 noundef zeroext) #0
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
declare void @nish.GfxInput.constructor(%struct.GfxInput* noundef nonnull noalias align 8 dereferenceable(112) nocapture) #0
declare noundef zeroext i1 @nish.GfxInput.isDown(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(112) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.GfxInput.isKeyDown(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(112) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.GfxInput.wasKeyPressed(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(112) nocapture, i32 noundef) #2
declare noundef align 8 %struct.GfxPad* @nish.GfxInput.pad(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(112) nocapture, i32 noundef) #2
declare noundef align 8 %struct.GfxTouch* @nish.GfxInput.touch(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(112) nocapture, i32 noundef) #2
declare noundef i32 @nish.GfxInput.touchCount(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(112) nocapture) #3
declare void @nish.Bound.constructor(%struct.Bound* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16)) #0
declare void @nish.Face.constructor(%struct.Face* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72)) #0
declare noundef align 8 %struct.GlyphAtlas* @nish.Face.atlas(%struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture, double noundef, i32 noundef) #1
declare void @nish.Picture.constructor(%struct.Picture* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.place(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.round(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef) #0
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.corners(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.NodeStates.constructor(%struct.NodeStates* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext) #0
declare void @nish.TextLines.read(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32), i8* noundef nonnull noalias readonly align 8 nocapture) #1
declare void @nish.TextLines.open(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32)) #1
declare void @nish.TextLines.byte(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.TextLines.isFor(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, %struct.Face* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #2
declare noundef i8 @nish.TextLines.held(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #2
declare noundef double @nish.TextLines.overhang(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture) #2
declare void @nish.TextLines.close(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture) #1
declare void @nish.TextLines.fit(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture, double noundef, double noundef, i32 noundef) #1
declare noundef i32 @nish.TextLines.count(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture) #2
declare noundef i32 @nish.TextLines.start(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextLines.glyph(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #2
declare noundef double @nish.TextLines.x(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #2
declare void @nish.TextLines.expect(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.TextLines.add(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #1
declare void @nish.TextLines.drop(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture) #1
declare noundef zeroext i1 @nish.TextLines.breaks(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextLines.after(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #2
declare noundef i32 @nish.TextLines.line(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef, double noundef) #0
declare noundef i32 @nish.TextLines.narrowest(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextLines.tail(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #3
declare void @nish.TextLines.show(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef) #1
declare void @nish.TextLines.cut(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, double noundef) #1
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
declare void @nish.Dirty.constructor(%struct.Dirty* noundef nonnull noalias align 8 dereferenceable(80) nocapture, %struct.Layout* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef zeroext i1 @nish.Dirty.content(%struct.Dirty* noundef nonnull align 8 dereferenceable(80) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef zeroext i1 @nish.Dirty.size(%struct.Dirty* noundef nonnull align 8 dereferenceable(80) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef zeroext i1 @nish.Dirty.paint(%struct.Dirty* noundef nonnull align 8 dereferenceable(80) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #0
declare void @nish.Dirty.ask(%struct.Dirty* noundef nonnull align 8 dereferenceable(80) nocapture) #0
declare void @nish.Dirty.frame(%struct.Dirty* noundef nonnull align 8 dereferenceable(80) nocapture) #1
declare void @nish.Dirty.layout(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #1
declare void @nish.Dirty.repaint(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #1
declare void @nish.Layout.constructor(%struct.Layout* noundef nonnull noalias align 8 dereferenceable(160) nocapture) #0
declare noundef i32 @nish.Layout.add(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef) #0
declare noundef double @nish.Layout.length(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.put(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare noundef i32 @nish.Layout.choice(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.choose(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Layout.isSeen(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isFixed(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #2
declare void @nish.Layout.resize(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #1
declare noundef double @nish.Layout.box(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Layout.forget(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture) #0
declare noundef zeroext i1 @nish.Layout.isLaidOut(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isDone(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #2
declare void @nish.Layout.begin(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture) #0
declare void @nish.Layout.run(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #1
declare noundef double @nish.Layout.inside(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #2
declare noundef double @nish.Layout.got(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Layout.keep(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare noundef double @nish.Layout.pixels(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.before(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #2
declare noundef double @nish.Layout.edges(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #2
declare noundef double @nish.Layout.margin(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #2
declare noundef double @nish.Layout.inset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #2
declare noundef double @nish.Layout.margins(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Layout.autoMargins(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #2
declare noundef double @nish.Layout.clamp(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef, double noundef) #2
declare noundef zeroext i1 @nish.Layout.isRow(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isBack(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isOneLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.inFlow(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #2
declare noundef i32 @nish.Layout.alignOf(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture) #2
declare noundef zeroext i1 @nish.Layout.stretches(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(96) %struct.Frame* @nish.Layout.enter(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef) #0
declare void @nish.Layout.leave(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture) #0
declare noundef double @nish.Layout.widthIn(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160), double noundef, double noundef) #0
declare noundef double @nish.Layout.fit(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160), double noundef, double noundef) #0
declare noundef double @nish.Layout.byRatio(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.contentHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160), double noundef) #0
declare noundef double @nish.Layout.heightAt(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160), double noundef, double noundef, double noundef, i1 noundef zeroext) #0
declare void @nish.Layout.answerWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #0
declare void @nish.Layout.answerHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef, double noundef) #1
declare void @nish.Layout.drain(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture) #1
declare void @nish.Layout.advance(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #1
declare void @nish.Layout.ask(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture, double noundef) #1
declare noundef double @nish.Layout.imageHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #2
declare noundef double @nish.Layout.imageWidth(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #2
declare void @nish.Layout.sumWidths(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #1
declare void @nish.Layout.sumColumns(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #1
declare noundef double @nish.Layout.share(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #0
declare noundef double @nish.Layout.givenHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i1 noundef zeroext) #2
declare void @nish.Layout.flow(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #1
declare noundef zeroext i1 @nish.Layout.sizeItems(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #1
declare noundef double @nish.Layout.itemWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef zeroext i1 @nish.Layout.sizeItem(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #0
declare noundef double @nish.Layout.within(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.leastOf(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #0
declare noundef double @nish.Layout.lineLimit(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #2
declare void @nish.Layout.breakLines(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.endLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Layout.lineEnd(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.flexLines(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Layout.flexLine(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #1
declare noundef double @nish.Layout.weight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Layout.sizeAcross(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #1
declare noundef double @nish.Layout.itemHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef zeroext i1 @nish.Layout.isOnBaseline(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Layout.isFirm(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i1 noundef zeroext) #2
declare void @nish.Layout.findShared(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #1
declare noundef double @nish.Layout.sizeLines(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.spread(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef, double noundef, i32 noundef, i1 noundef zeroext) #0
declare void @nish.Layout.alignLines(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext, double noundef) #1
declare void @nish.Layout.alignMain(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #1
declare void @nish.Layout.alignCross(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #1
declare noundef double @nish.Layout.offset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, double noundef, i1 noundef zeroext) #4
declare void @nish.Layout.findBaseline(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.settleAll(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.settle(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160), double noundef, double noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Layout.settleAbsolute(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #0
declare noundef double @nish.Layout.between(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.absoluteAt(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #0
declare void @nish.Layout.sizeTop(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare void @nish.Layout.snapAll(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #1
declare void @nish.Layout.snap(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160), double noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.snapped(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, double noundef) #2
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
declare void @nish.UiEvent.constructor(%struct.UiEvent* noundef nonnull noalias align 8 dereferenceable(56) nocapture) #0
declare void @nish.UiEvent.start(%struct.UiEvent* noundef nonnull align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$$TextBuf$i32.make(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$i32.update(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$$TextBuf$f64.make(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$f64.update(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$$TextBuf$bool.make(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$bool.update(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare void @nish.Binding$$TextBuf.constructor(%struct.Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef, %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$bool$i32.make(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$bool$i32.update(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$bool$f64.make(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$bool$f64.update(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$bool$bool.make(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Cells$$Binding$bool$bool.update(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare void @nish.Binding$bool.constructor(%struct.Binding$bool* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$f64$i32.make(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$f64$i32.update(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$f64$f64.make(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$f64$f64.update(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$f64$bool.make(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Cells$$Binding$f64$bool.update(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare void @nish.Binding$f64.constructor(%struct.Binding$f64* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$i32$i32.make(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$i32$i32.update(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$i32$f64.make(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$i32$f64.update(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$i32$bool.make(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Cells$$Binding$i32$bool.update(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare void @nish.Binding$i32.constructor(%struct.Binding$i32* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare void @nish.Frame.constructor(%struct.Frame* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #0
declare void @nish.Paint.constructor(%struct.Paint* noundef nonnull noalias align 8 dereferenceable(160) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(128)) #0
declare void @nish.Paint.update(%struct.Paint* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef i32 @nish.Paint.damageLeft(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #2
declare noundef i32 @nish.Paint.damageTop(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #2
declare noundef i32 @nish.Paint.damageRight(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #2
declare noundef i32 @nish.Paint.damageBottom(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #2
declare void @nish.Paint.walk(%struct.Paint* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef) #1
declare noundef i32 @nish.Paint.spanStart(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #2
declare noundef i32 @nish.Paint.spanLength(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #2
declare noundef i32 @nish.Paint.side(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Paint.word(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Paint.setWord(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef align 8 %struct.UiNode* @nish.Paint.unstack(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(160) nocapture) #0
declare void @nish.Paint.span(%struct.Paint* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Paint.whole(%struct.Paint* noundef nonnull align 8 dereferenceable(160) nocapture) #1
declare void @nish.Paint.hurt(%struct.Paint* noundef nonnull align 8 dereferenceable(160) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.Paint.hurtNode(%struct.Paint* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef) #1
declare void @nish.Paint.hurtTree(%struct.Paint* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare void @nish.Paint.begin(%struct.Paint* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture) #0
declare void @nish.Paint.restart(%struct.Paint* noundef nonnull align 8 dereferenceable(160) nocapture) #1
declare void @nish.Paint.reserve(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #1
declare void @nish.Paint.keep(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Paint.look(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture) #0
declare void @nish.Paint.renew(%struct.Paint* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare void @nish.Paint.pack(%struct.Paint* noundef nonnull align 8 dereferenceable(160) nocapture) #1
declare void @nish.Paint.build(%struct.Paint* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture) #1
declare void @nish.Paint.reach(%struct.Paint* noundef nonnull align 8 dereferenceable(160) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.CpuPainter.constructor(%struct.CpuPainter* noundef nonnull noalias align 8 dereferenceable(168) nocapture) #1
declare noundef zeroext i1 @nish.CpuPainter.resize(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.CpuPainter.pixel(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.CpuPainter.limit(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.CpuPainter.clear(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.CpuPainter.draw(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(56) nocapture) #1
declare void @nish.CpuPainter.repaint(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Paint* noundef nonnull align 8 dereferenceable(160) nocapture) #1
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
declare void @nish.Input.constructor(%struct.Input* noundef nonnull noalias align 8 dereferenceable(40) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef align 8 %struct.UiNode* @nish.Input.hit(%struct.Input* noundef nonnull readonly align 8 dereferenceable(40) nocapture, double noundef, double noundef) #1
declare void @nish.Input.take(%struct.Input* noundef nonnull readonly align 8 dereferenceable(40) nocapture, %struct.TermEvent* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #1
declare void @nish.Input.move(%struct.Input* noundef nonnull readonly align 8 dereferenceable(40) nocapture, double noundef, double noundef) #1
declare void @nish.Input.press(%struct.Input* noundef nonnull readonly align 8 dereferenceable(40) nocapture, double noundef, double noundef) #1
declare void @nish.Input.release(%struct.Input* noundef nonnull readonly align 8 dereferenceable(40) nocapture, double noundef, double noundef) #1
declare void @nish.Input.pointer(%struct.Input* noundef nonnull readonly align 8 dereferenceable(40) nocapture, double noundef, double noundef, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.Input.wheel(%struct.Input* noundef nonnull readonly align 8 dereferenceable(40) nocapture, double noundef, double noundef) #1
declare void @nish.Input.key(%struct.Input* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.Input.leave(%struct.Input* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #1
declare void @nish.Input.capture(%struct.Input* noundef nonnull readonly align 8 dereferenceable(40) nocapture, %struct.UiNode* noundef align 8) #1
declare void @nish.Input.hover(%struct.Input* noundef nonnull readonly align 8 dereferenceable(40) nocapture, %struct.UiNode* noundef align 8) #1
declare void @nish.Input.hold(%struct.Input* noundef nonnull readonly align 8 dereferenceable(40) nocapture, %struct.UiNode* noundef align 8) #1
declare void @nish.Input.mark(%struct.Input* noundef nonnull readonly align 8 dereferenceable(40) nocapture, %struct.UiNode* noundef align 8, %struct.UiNode* noundef align 8, i1 noundef zeroext) #1
declare void @nish.Focus.constructor(%struct.Focus* noundef nonnull noalias align 8 dereferenceable(56) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef align 8 %struct.UiNode* @nish.Focus.node(%struct.Focus* noundef nonnull readonly align 8 dereferenceable(56) nocapture) #2
declare noundef zeroext i1 @nish.Focus.focus(%struct.Focus* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(160)) #1
declare void @nish.Focus.blur(%struct.Focus* noundef nonnull align 8 dereferenceable(56) nocapture) #1
declare noundef zeroext i1 @nish.Focus.next(%struct.Focus* noundef nonnull align 8 dereferenceable(56) nocapture) #1
declare noundef zeroext i1 @nish.Focus.previous(%struct.Focus* noundef nonnull align 8 dereferenceable(56) nocapture) #1
declare void @nish.Focus.take(%struct.Focus* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.UiNode* noundef align 8) #1
declare noundef zeroext i1 @nish.Focus.place(%struct.Focus* noundef nonnull align 8 dereferenceable(56) nocapture) #1
declare noundef zeroext i1 @nish.Focus.step(%struct.Focus* noundef nonnull align 8 dereferenceable(56) nocapture, i1 noundef zeroext) #1
declare noundef align 8 %struct.UiNode* @nish.Focus.nearest(%struct.Focus* noundef nonnull readonly align 8 dereferenceable(56) nocapture, %struct.UiNode* noundef readonly align 8 nocapture, i1 noundef zeroext) #2
declare void @nish.Focus.moveTo(%struct.Focus* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.UiNode* noundef align 8) #1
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
declare void @nish.DisplayList.typeset(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, double noundef, double noundef, double noundef, i32 noundef, %struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture) #1
declare void @nish.DisplayList.run(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, double noundef, double noundef, double noundef, i32 noundef) #0
declare void @nish.DisplayList.glyph(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, i8 noundef) #0
declare void @nish.DisplayList.image(%struct.DisplayList* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.Picture* noundef nonnull align 8 dereferenceable(16)) #0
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

define internal void @Tally.constructor(%struct.Tally* noundef nonnull noalias align 8 dereferenceable(56) nocapture %this, %struct.Ui* noundef nonnull align 8 dereferenceable(128) %ui, %struct.Signal$i32* noundef nonnull align 8 dereferenceable(8) %gap) #0 {
entry:
  %0 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 2
  store double 0x0000000000000000, double* %0, align 8, !tbaa !5
  %1 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 3
  store double 0x0000000000000000, double* %1, align 8, !tbaa !6
  %2 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 4
  store double 0x0000000000000000, double* %2, align 8, !tbaa !7
  %3 = call i8* @nish_alloc_struct(i64 24)
  %4 = bitcast i8* %3 to %struct.nish_array*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  store i64 0, i64* %5, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 1
  store i64 0, i64* %6, align 8, !alias.scope !11, !noalias !12, !tbaa !17
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 2
  store i8* null, i8** %7, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %8 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 5
  store %struct.nish_array* %4, %struct.nish_array** %8, align 8, !tbaa !19
  %9 = call i8* @nish_alloc_struct(i64 24)
  %10 = bitcast i8* %9 to %struct.nish_array*
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  store i64 0, i64* %11, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 1
  store i64 0, i64* %12, align 8, !alias.scope !11, !noalias !12, !tbaa !17
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  store i8* null, i8** %13, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %14 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 6
  store %struct.nish_array* %10, %struct.nish_array** %14, align 8, !tbaa !20
  %15 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 0
  store %struct.Ui* %ui, %struct.Ui** %15, align 8, !tbaa !21
  %16 = getelementptr inbounds %struct.Tally, %struct.Tally* %this, i32 0, i32 1
  store %struct.Signal$i32* %gap, %struct.Signal$i32** %16, align 8, !tbaa !22
  ret void
}

define hidden noundef zeroext i1 @update(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #1 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORE, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %2 = bitcast i8* %1 to %struct.Store$$Tally**
  %3 = getelementptr inbounds %struct.Store$$Tally*, %struct.Store$$Tally** %2, i64 0
  %4 = load %struct.Store$$Tally*, %struct.Store$$Tally** %3, align 8, !alias.scope !12, !noalias !11, !tbaa !24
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

define hidden void @click(%struct.Tally* noundef nonnull align 8 dereferenceable(56) nocapture %t) #1 {
entry:
  %0 = getelementptr inbounds %struct.Tally, %struct.Tally* %t, i32 0, i32 2
  %1 = load double, double* %0, align 8, !tbaa !5
  %2 = fadd double %1, 0x3FF0000000000000
  store double %2, double* %0, align 8, !tbaa !5
  %3 = getelementptr inbounds %struct.Tally, %struct.Tally* %t, i32 0, i32 1
  %4 = load %struct.Signal$i32*, %struct.Signal$i32** %3, align 8, !tbaa !22
  %5 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %4, i32 40)
  ret void
}

define hidden void @up(%struct.Tally* noundef nonnull align 8 dereferenceable(56) nocapture %t) #0 {
entry:
  %0 = getelementptr inbounds %struct.Tally, %struct.Tally* %t, i32 0, i32 3
  %1 = load double, double* %0, align 8, !tbaa !6
  %2 = fadd double %1, 0x3FF0000000000000
  store double %2, double* %0, align 8, !tbaa !6
  ret void
}

define hidden void @wheel(%struct.Tally* noundef nonnull align 8 dereferenceable(56) nocapture %t) #0 {
entry:
  %0 = getelementptr inbounds %struct.Tally, %struct.Tally* %t, i32 0, i32 4
  %1 = load double, double* %0, align 8, !tbaa !7
  %2 = getelementptr inbounds %struct.Tally, %struct.Tally* %t, i32 0, i32 0
  %3 = load %struct.Ui*, %struct.Ui** %2, align 8, !tbaa !21
  %4 = getelementptr inbounds %struct.Ui, %struct.Ui* %3, i32 0, i32 11
  %5 = load %struct.UiEvent*, %struct.UiEvent** %4, align 8, !tbaa !27
  %6 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %5, i32 0, i32 8
  %7 = load double, double* %6, align 8, !tbaa !29
  %8 = fadd double %1, %7
  store double %8, double* %0, align 8, !tbaa !7
  ret void
}

define hidden void @tell(%struct.TermEvent* noundef nonnull readonly align 8 dereferenceable(80) nocapture %e) #1 {
entry:
  %t.addr = alloca %struct.Tally*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TALLY, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %2 = bitcast i8* %1 to %struct.Tally**
  %3 = getelementptr inbounds %struct.Tally*, %struct.Tally** %2, i64 0
  %4 = load %struct.Tally*, %struct.Tally** %3, align 8, !alias.scope !12, !noalias !11, !tbaa !24
  store %struct.Tally* %4, %struct.Tally** %t.addr, align 8
  %5 = load %struct.Tally*, %struct.Tally** %t.addr, align 8
  %6 = icmp ne %struct.Tally* %5, null
  br i1 %6, label %land.rhs, label %land.end

land.rhs:
  %7 = getelementptr inbounds %struct.TermEvent, %struct.TermEvent* %e, i32 0, i32 0
  %8 = load i32, i32* %7, align 4, !tbaa !32
  %9 = icmp eq i32 %8, 2
  br label %land.end

land.end:
  %10 = phi i1 [ false, %entry ], [ %9, %land.rhs ]
  br i1 %10, label %if.then, label %if.end

if.then:
  %11 = load %struct.Tally*, %struct.Tally** %t.addr, align 8
  %12 = getelementptr inbounds %struct.Tally, %struct.Tally* %11, i32 0, i32 5
  %13 = load %struct.nish_array*, %struct.nish_array** %12, align 8, !tbaa !19
  %14 = getelementptr inbounds %struct.TermEvent, %struct.TermEvent* %e, i32 0, i32 4
  %15 = load i32, i32* %14, align 4, !tbaa !33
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
  %25 = load i64, i64* %24, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  %27 = load i64, i64* %26, align 8, !alias.scope !11, !noalias !12, !tbaa !17
  %28 = icmp eq i64 %25, %27
  br i1 %28, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %13, i64 8)
  br label %push.store

push.store:
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  %30 = load i8*, i8** %29, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %31 = bitcast i8* %30 to i8**
  %32 = getelementptr inbounds i8*, i8** %31, i64 %25
  store i8* %23, i8** %32, align 8, !alias.scope !12, !noalias !11, !tbaa !24
  %33 = add i64 %25, 1
  store i64 %33, i64* %24, align 8, !alias.scope !11, !noalias !12, !tbaa !16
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

define internal noundef zeroext i1 @rings(%struct.UiApp* noundef nonnull readonly align 8 dereferenceable(72) nocapture %app, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(160) nocapture %n) #2 {
entry:
  %ring.addr = alloca %struct.UiNode*, align 8
  %out.addr = alloca double, align 8
  %0 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %app, i32 0, i32 3
  %1 = load %struct.Input*, %struct.Input** %0, align 8, !tbaa !35
  %2 = getelementptr inbounds %struct.Input, %struct.Input* %1, i32 0, i32 2
  %3 = load %struct.Focus*, %struct.Focus** %2, align 8, !tbaa !37
  %4 = getelementptr inbounds %struct.Focus, %struct.Focus* %3, i32 0, i32 2
  %5 = load %struct.UiNode*, %struct.UiNode** %4, align 8, !tbaa !39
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

define hidden void @drawn(%struct.Ui* noundef nonnull readonly align 8 dereferenceable(128) nocapture %ui) #1 {
entry:
  %t.addr = alloca %struct.Tally*, align 8
  %n.addr = alloca %struct.UiNode*, align 8
  %forof.idx = alloca i64, align 8
  %n.addr.1 = alloca %struct.UiNode*, align 8
  %forof.idx.1 = alloca i64, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TALLY, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %2 = bitcast i8* %1 to %struct.Tally**
  %3 = getelementptr inbounds %struct.Tally*, %struct.Tally** %2, i64 0
  %4 = load %struct.Tally*, %struct.Tally** %3, align 8, !alias.scope !12, !noalias !11, !tbaa !24
  store %struct.Tally* %4, %struct.Tally** %t.addr, align 8
  %5 = load %struct.Tally*, %struct.Tally** %t.addr, align 8
  %6 = icmp eq %struct.Tally* %5, null
  br i1 %6, label %if.then, label %if.end

if.then:
  ret void

if.end:
  %7 = getelementptr inbounds %struct.Ui, %struct.Ui* %ui, i32 0, i32 1
  %8 = load %struct.Dirty*, %struct.Dirty** %7, align 8, !tbaa !40
  %9 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %8, i32 0, i32 2
  %10 = load %struct.nish_array*, %struct.nish_array** %9, align 8, !tbaa !42
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %11 = load i64, i64* %forof.idx, align 8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %14 = icmp ult i64 %11, %13
  br i1 %14, label %forof.body, label %forof.end

forof.body:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %17 = bitcast i8* %16 to %struct.UiNode**
  %18 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %17, i64 %11
  %19 = load %struct.UiNode*, %struct.UiNode** %18, align 8, !alias.scope !12, !noalias !11, !tbaa !24
  store %struct.UiNode* %19, %struct.UiNode** %n.addr, align 8
  %20 = load %struct.Tally*, %struct.Tally** %t.addr, align 8
  %21 = getelementptr inbounds %struct.Tally, %struct.Tally* %20, i32 0, i32 6
  %22 = load %struct.nish_array*, %struct.nish_array** %21, align 8, !tbaa !20
  %23 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  %25 = load i64, i64* %24, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 1
  %27 = load i64, i64* %26, align 8, !alias.scope !11, !noalias !12, !tbaa !17
  %28 = icmp eq i64 %25, %27
  br i1 %28, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %22, i64 8)
  br label %push.store

push.store:
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  %30 = load i8*, i8** %29, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %31 = bitcast i8* %30 to %struct.UiNode**
  %32 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %31, i64 %25
  store %struct.UiNode* %23, %struct.UiNode** %32, align 8, !alias.scope !12, !noalias !11, !tbaa !24
  %33 = add i64 %25, 1
  store i64 %33, i64* %24, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %34 = trunc i64 %33 to i32
  br label %forof.inc

forof.inc:
  %35 = load i64, i64* %forof.idx, align 8
  %36 = add i64 %35, 1
  store i64 %36, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %37 = getelementptr inbounds %struct.Ui, %struct.Ui* %ui, i32 0, i32 1
  %38 = load %struct.Dirty*, %struct.Dirty** %37, align 8, !tbaa !40
  %39 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %38, i32 0, i32 3
  %40 = load %struct.nish_array*, %struct.nish_array** %39, align 8, !tbaa !43
  store i64 0, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.cond.1:
  %41 = load i64, i64* %forof.idx.1, align 8
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 0
  %43 = load i64, i64* %42, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %44 = icmp ult i64 %41, %43
  br i1 %44, label %forof.body.1, label %forof.end.1

forof.body.1:
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 2
  %46 = load i8*, i8** %45, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %47 = bitcast i8* %46 to %struct.UiNode**
  %48 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %47, i64 %41
  %49 = load %struct.UiNode*, %struct.UiNode** %48, align 8, !alias.scope !12, !noalias !11, !tbaa !24
  store %struct.UiNode* %49, %struct.UiNode** %n.addr.1, align 8
  %50 = load %struct.Tally*, %struct.Tally** %t.addr, align 8
  %51 = getelementptr inbounds %struct.Tally, %struct.Tally* %50, i32 0, i32 6
  %52 = load %struct.nish_array*, %struct.nish_array** %51, align 8, !tbaa !20
  %53 = load %struct.UiNode*, %struct.UiNode** %n.addr.1, align 8
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 0
  %55 = load i64, i64* %54, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 1
  %57 = load i64, i64* %56, align 8, !alias.scope !11, !noalias !12, !tbaa !17
  %58 = icmp eq i64 %55, %57
  br i1 %58, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %52, i64 8)
  br label %push.store.1

push.store.1:
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 2
  %60 = load i8*, i8** %59, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %61 = bitcast i8* %60 to %struct.UiNode**
  %62 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %61, i64 %55
  store %struct.UiNode* %53, %struct.UiNode** %62, align 8, !alias.scope !12, !noalias !11, !tbaa !24
  %63 = add i64 %55, 1
  store i64 %63, i64* %54, align 8, !alias.scope !11, !noalias !12, !tbaa !16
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

define internal noundef i32 @hurt(%struct.UiApp* noundef nonnull readonly align 8 dereferenceable(72) nocapture %app) #1 {
entry:
  %paint.addr = alloca %struct.Paint*, align 8
  %area.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %app, i32 0, i32 1
  %1 = load %struct.Paint*, %struct.Paint** %0, align 8, !tbaa !44
  store %struct.Paint* %1, %struct.Paint** %paint.addr, align 8
  store i32 0, i32* %area.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %2 = load i32, i32* %i.addr, align 4
  %3 = load %struct.Paint*, %struct.Paint** %paint.addr, align 8
  %4 = getelementptr inbounds %struct.Paint, %struct.Paint* %3, i32 0, i32 3
  %5 = load i32, i32* %4, align 4, !tbaa !46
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

define internal void @followed(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.UiApp* noundef nonnull align 8 dereferenceable(72) nocapture %app, %struct.Tally* noundef nonnull readonly align 8 dereferenceable(56) nocapture %tally, %struct.UiNode* noundef nonnull align 8 dereferenceable(160) %node) #1 {
entry:
  %area.addr = alloca i32, align 4
  %ring.addr = alloca %struct.UiNode*, align 8
  %hasNode.addr = alloca i1, align 1
  %hasRing.addr = alloca i1, align 1
  %n.addr = alloca %struct.UiNode*, align 8
  %forof.idx = alloca i64, align 8
  %0 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %app, i32 0, i32 3
  %1 = load %struct.Input*, %struct.Input** %0, align 8, !tbaa !35
  %2 = getelementptr inbounds %struct.Input, %struct.Input* %1, i32 0, i32 2
  %3 = load %struct.Focus*, %struct.Focus** %2, align 8, !tbaa !37
  %4 = call i1 @nish.Focus.focus(%struct.Focus* %3, %struct.UiNode* %node)
  %5 = call i1 @nish.UiApp.draw(%struct.UiApp* %app)
  %6 = getelementptr inbounds %struct.Tally, %struct.Tally* %tally, i32 0, i32 1
  %7 = load %struct.Signal$i32*, %struct.Signal$i32** %6, align 8, !tbaa !22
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
  %19 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %app, i32 0, i32 4
  store i32 1, i32* %19, align 4, !tbaa !47
  %20 = getelementptr inbounds %struct.Tally, %struct.Tally* %tally, i32 0, i32 1
  %21 = load %struct.Signal$i32*, %struct.Signal$i32** %20, align 8, !tbaa !22
  %22 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %21, i32 70)
  %23 = call i1 @nish.UiApp.draw(%struct.UiApp* %app)
  %24 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %app, i32 0, i32 3
  %25 = load %struct.Input*, %struct.Input** %24, align 8, !tbaa !35
  %26 = getelementptr inbounds %struct.Input, %struct.Input* %25, i32 0, i32 2
  %27 = load %struct.Focus*, %struct.Focus** %26, align 8, !tbaa !37
  %28 = getelementptr inbounds %struct.Focus, %struct.Focus* %27, i32 0, i32 2
  %29 = load %struct.UiNode*, %struct.UiNode** %28, align 8, !tbaa !39
  store %struct.UiNode* %29, %struct.UiNode** %ring.addr, align 8
  store i1 false, i1* %hasNode.addr, align 1
  store i1 false, i1* %hasRing.addr, align 1
  %30 = getelementptr inbounds %struct.Tally, %struct.Tally* %tally, i32 0, i32 6
  %31 = load %struct.nish_array*, %struct.nish_array** %30, align 8, !tbaa !20
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %32 = load i64, i64* %forof.idx, align 8
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  %34 = load i64, i64* %33, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %35 = icmp ult i64 %32, %34
  br i1 %35, label %forof.body, label %forof.end

forof.body:
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 2
  %37 = load i8*, i8** %36, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %38 = bitcast i8* %37 to %struct.UiNode**
  %39 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %38, i64 %32
  %40 = load %struct.UiNode*, %struct.UiNode** %39, align 8, !alias.scope !12, !noalias !11, !tbaa !24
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
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [13 x i8] }* @.str.6 to i8*))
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
  %9 = load i8*, i8** %8, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %10 = bitcast i8* %9 to %struct.Store$$Tally**
  %11 = getelementptr inbounds %struct.Store$$Tally*, %struct.Store$$Tally** %10, i64 0
  store %struct.Store$$Tally* %7, %struct.Store$$Tally** %11, align 8, !alias.scope !12, !noalias !11, !tbaa !24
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
  %18 = call i8* @nish_alloc_struct(i64 56)
  %19 = bitcast i8* %18 to %struct.Tally*
  %20 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %21 = load %struct.Signal$i32*, %struct.Signal$i32** %gap.addr, align 8
  call void @Tally.constructor(%struct.Tally* %19, %struct.Ui* %20, %struct.Signal$i32* %21)
  store %struct.Tally* %19, %struct.Tally** %tally.addr, align 8
  %22 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TALLY, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %25 = bitcast i8* %24 to %struct.Tally**
  %26 = getelementptr inbounds %struct.Tally*, %struct.Tally** %25, i64 0
  store %struct.Tally* %22, %struct.Tally** %26, align 8, !alias.scope !12, !noalias !11, !tbaa !24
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
  %39 = load %struct.Ref$i32*, %struct.Ref$i32** %38, align 8, !tbaa !49
  %40 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %36, %struct.Ref$i32* %39)
  %41 = load %struct.UiNode*, %struct.UiNode** %first.addr, align 8
  %42 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %40, %struct.UiNode* %41)
  %43 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %44 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %42, %struct.UiNode* %43)
  %45 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %46 = call i1 @nish.UiApp.draw(%struct.UiApp* %45)
  %47 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %48 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %47, i32 0, i32 5
  store i32 1, i32* %48, align 4, !tbaa !50
  call void @mouse(i32 1, i32 50, i32 10)
  %49 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %50 = call i1 @nish.UiApp.draw(%struct.UiApp* %49)
  %51 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %52 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %53 = getelementptr inbounds %struct.Tally, %struct.Tally* %52, i32 0, i32 5
  %54 = load %struct.nish_array*, %struct.nish_array** %53, align 8, !tbaa !19
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %54, i64 0, i32 0
  %56 = load i64, i64* %55, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %57 = trunc i64 %56 to i32
  %58 = icmp eq i32 %57, 1
  br i1 %58, label %land.rhs, label %land.end

land.rhs:
  %59 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %60 = getelementptr inbounds %struct.Ui, %struct.Ui* %59, i32 0, i32 11
  %61 = load %struct.UiEvent*, %struct.UiEvent** %60, align 8, !tbaa !27
  %62 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %61, i32 0, i32 0
  %63 = load double, double* %62, align 8, !tbaa !51
  %64 = fcmp oeq double %63, 0x0000000000000000
  br label %land.end

land.end:
  %65 = phi i1 [ false, %entry ], [ %64, %land.rhs ]
  %66 = call i1 @nish.Suite.ok(%struct.Suite* %51, i8* bitcast ({ i64, [45 x i8] }* @.str.7 to i8*), i1 %65)
  %67 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %68 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %67, i32 0, i32 5
  store i32 0, i32* %68, align 4, !tbaa !50
  %69 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %70 = call i8* @nish_alloc_struct(i64 24)
  %71 = bitcast i8* %70 to %struct.nish_array*
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 0
  store i64 0, i64* %72, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 1
  store i64 0, i64* %73, align 8, !alias.scope !11, !noalias !12, !tbaa !17
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 2
  store i8* null, i8** %74, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %75 = getelementptr inbounds %struct.Tally, %struct.Tally* %69, i32 0, i32 5
  store %struct.nish_array* %71, %struct.nish_array** %75, align 8, !tbaa !19
  call void @key(i32 10)
  %76 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %77 = call i1 @nish.UiApp.draw(%struct.UiApp* %76)
  %78 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %79 = call %struct.GfxInput* @nish.gfxReadInput()
  %80 = getelementptr inbounds %struct.GfxInput, %struct.GfxInput* %79, i32 0, i32 0
  %81 = load %struct.StepInput*, %struct.StepInput** %80, align 8, !tbaa !53
  %82 = getelementptr inbounds %struct.StepInput, %struct.StepInput* %81, i32 0, i32 0
  %83 = load %struct.nish_array*, %struct.nish_array** %82, align 8, !tbaa !55
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %83, i64 0, i32 0
  %85 = load i64, i64* %84, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %86 = trunc i64 %85 to i32
  %87 = icmp eq i32 %86, 1
  %88 = call i1 @nish.Suite.ok(%struct.Suite* %78, i8* bitcast ({ i64, [55 x i8] }* @.str.8 to i8*), i1 %87)
  %89 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %90 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %91 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %92 = call %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* %90, %struct.Tally* %91, i32 1)
  %93 = call %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* %89, %struct.Handler* %92)
  %94 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %95 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %96 = call %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* %94, %struct.Tally* %95, i32 3)
  %97 = call %struct.UiNode* @nish.UiNode.onWheel(%struct.UiNode* %93, %struct.Handler* %96)
  %98 = call i1 @nish.gfxPushInput(i32 5, i32 0, i32 0, i32 0, i32 0, i32 400, i32 400)
  call void @mouse(i32 1, i32 70, i32 10)
  call void @mouse(i32 3, i32 70, i32 10)
  %99 = mul nsw i32 48, 256
  %100 = call i1 @nish.gfxPushInput(i32 20, i32 0, i32 0, i32 0, i32 0, i32 0, i32 %99)
  %101 = call i1 @nish.gfxTakeRedraw()
  %102 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %103 = call i1 @nish.UiApp.draw(%struct.UiApp* %102)
  %104 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %105 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %106 = getelementptr inbounds %struct.Tally, %struct.Tally* %105, i32 0, i32 2
  %107 = load double, double* %106, align 8, !tbaa !5
  %108 = fcmp oeq double %107, 0x3FF0000000000000
  %109 = call i1 @nish.Suite.ok(%struct.Suite* %104, i8* bitcast ({ i64, [58 x i8] }* @.str.9 to i8*), i1 %108)
  %110 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %111 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %112 = getelementptr inbounds %struct.Tally, %struct.Tally* %111, i32 0, i32 4
  %113 = load double, double* %112, align 8, !tbaa !7
  %114 = fcmp oeq double %113, 0x4038000000000000
  %115 = call i1 @nish.Suite.ok(%struct.Suite* %110, i8* bitcast ({ i64, [50 x i8] }* @.str.10 to i8*), i1 %114)
  %116 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %117 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %118 = call double @nish.UiNode.x(%struct.UiNode* %117)
  %119 = fcmp oeq double %118, 0x404E000000000000
  %120 = call i1 @nish.Suite.ok(%struct.Suite* %116, i8* bitcast ({ i64, [53 x i8] }* @.str.11 to i8*), i1 %119)
  %121 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %122 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %123 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %124 = call i1 @rings(%struct.UiApp* %122, %struct.UiNode* %123)
  %125 = call i1 @nish.Suite.ok(%struct.Suite* %121, i8* bitcast ({ i64, [42 x i8] }* @.str.12 to i8*), i1 %124)
  %126 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %127 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %128 = getelementptr inbounds %struct.Ui, %struct.Ui* %127, i32 0, i32 1
  %129 = load %struct.Dirty*, %struct.Dirty** %128, align 8, !tbaa !40
  %130 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %129, i32 0, i32 10
  %131 = load i1, i1* %130, align 1, !tbaa !56
  %132 = xor i1 %131, true
  br i1 %132, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %133 = call i1 @nish.gfxTakeRedraw()
  %134 = xor i1 %133, true
  br label %land.end.1

land.end.1:
  %135 = phi i1 [ false, %land.end ], [ %134, %land.rhs.1 ]
  %136 = call i1 @nish.Suite.ok(%struct.Suite* %126, i8* bitcast ({ i64, [36 x i8] }* @.str.13 to i8*), i1 %135)
  %137 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %138 = call %struct.GfxInput* @nish.gfxReadInput()
  %139 = getelementptr inbounds %struct.GfxInput, %struct.GfxInput* %138, i32 0, i32 0
  %140 = load %struct.StepInput*, %struct.StepInput** %139, align 8, !tbaa !53
  %141 = getelementptr inbounds %struct.StepInput, %struct.StepInput* %140, i32 0, i32 0
  %142 = load %struct.nish_array*, %struct.nish_array** %141, align 8, !tbaa !55
  %143 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %142, i64 0, i32 0
  %144 = load i64, i64* %143, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %145 = trunc i64 %144 to i32
  %146 = icmp eq i32 %145, 0
  %147 = call i1 @nish.Suite.ok(%struct.Suite* %137, i8* bitcast ({ i64, [24 x i8] }* @.str.14 to i8*), i1 %146)
  call void @key(i32 6)
  %148 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %149 = call i1 @nish.UiApp.draw(%struct.UiApp* %148)
  %150 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %151 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %152 = getelementptr inbounds %struct.Tally, %struct.Tally* %151, i32 0, i32 2
  %153 = load double, double* %152, align 8, !tbaa !5
  %154 = fcmp oeq double %153, 0x4000000000000000
  %155 = call i1 @nish.Suite.ok(%struct.Suite* %150, i8* bitcast ({ i64, [38 x i8] }* @.str.15 to i8*), i1 %154)
  %156 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %157 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %156, i32 0, i32 5
  store i32 1, i32* %157, align 4, !tbaa !50
  call void @mouse(i32 1, i32 130, i32 10)
  call void @mouse(i32 3, i32 130, i32 10)
  %158 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %159 = call i1 @nish.UiApp.draw(%struct.UiApp* %158)
  %160 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %161 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %162 = getelementptr inbounds %struct.Tally, %struct.Tally* %161, i32 0, i32 2
  %163 = load double, double* %162, align 8, !tbaa !5
  %164 = fcmp oeq double %163, 0x4008000000000000
  %165 = call i1 @nish.Suite.ok(%struct.Suite* %160, i8* bitcast ({ i64, [43 x i8] }* @.str.16 to i8*), i1 %164)
  %166 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %167 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %168 = getelementptr inbounds %struct.Tally, %struct.Tally* %167, i32 0, i32 5
  %169 = load %struct.nish_array*, %struct.nish_array** %168, align 8, !tbaa !19
  %170 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %169, i64 0, i32 0
  %171 = load i64, i64* %170, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %172 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*) to i64*
  %173 = load i64, i64* %172, align 8
  %174 = sub i64 %171, 1
  %175 = mul i64 %173, %174
  %176 = icmp eq i64 %171, 0
  %177 = select i1 %176, i64 0, i64 %175
  store i64 %177, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %178 = load i64, i64* %join.at, align 8
  %179 = icmp ult i64 %178, %171
  br i1 %179, label %join.sum.body, label %join.copy

join.sum.body:
  %180 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %169, i64 0, i32 2
  %181 = load i8*, i8** %180, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %182 = bitcast i8* %181 to i8**
  %183 = getelementptr inbounds i8*, i8** %182, i64 %178
  %184 = load i8*, i8** %183, align 8, !alias.scope !12, !noalias !11, !tbaa !24
  %185 = load i64, i64* %join.total, align 8
  %186 = bitcast i8* %184 to i64*
  %187 = load i64, i64* %186, align 8
  %188 = add i64 %185, %187
  store i64 %188, i64* %join.total, align 8
  %189 = add i64 %178, 1
  store i64 %189, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %190 = load i64, i64* %join.total, align 8
  %191 = icmp ugt i64 %190, 2147483647
  %192 = add i64 %190, 9
  %193 = select i1 %191, i64 4611686018427387904, i64 %192
  %194 = call i8* @nish_alloc_struct(i64 %193)
  %195 = bitcast i8* %194 to i64*
  store i64 %190, i64* %195, align 8
  %196 = getelementptr inbounds i8, i8* %194, i64 8
  store i8* %196, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %197 = load i64, i64* %join.at, align 8
  %198 = icmp ult i64 %197, %171
  br i1 %198, label %join.part, label %join.end

join.part:
  %199 = load i8*, i8** %join.p, align 8
  %200 = icmp eq i64 %197, 0
  %201 = select i1 %200, i64 0, i64 %173
  %202 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %199, i8* %202, i64 %201, i1 false)
  %203 = getelementptr inbounds i8, i8* %199, i64 %201
  %204 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %169, i64 0, i32 2
  %205 = load i8*, i8** %204, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %206 = bitcast i8* %205 to i8**
  %207 = getelementptr inbounds i8*, i8** %206, i64 %197
  %208 = load i8*, i8** %207, align 8, !alias.scope !12, !noalias !11, !tbaa !24
  %209 = bitcast i8* %208 to i64*
  %210 = load i64, i64* %209, align 8
  %211 = getelementptr inbounds i8, i8* %208, i64 8
  %212 = icmp eq i64 %210, 1
  br i1 %212, label %join.byte, label %join.bulk

join.byte:
  %213 = load i8, i8* %211, align 1
  store i8 %213, i8* %203, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %203, i8* %211, i64 %210, i1 false)
  br label %join.next

join.next:
  %214 = getelementptr inbounds i8, i8* %203, i64 %210
  store i8* %214, i8** %join.p, align 8
  %215 = add i64 %197, 1
  store i64 %215, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %216 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %216, align 1
  %217 = call i1 @nish.Suite.eqStr(%struct.Suite* %166, i8* bitcast ({ i64, [43 x i8] }* @.str.17 to i8*), i8* %194, i8* bitcast ({ i64, [12 x i8] }* @.str.19 to i8*))
  call void @mouse(i32 1, i32 130, i32 10)
  %218 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %219 = call i1 @nish.UiApp.draw(%struct.UiApp* %218)
  %220 = call i1 @nish.gfxPushInput(i32 1, i32 6, i32 0, i32 0, i32 3, i32 0, i32 0)
  call void @mouse(i32 3, i32 130, i32 10)
  %221 = call i1 @nish.gfxPushInput(i32 4, i32 0, i32 0, i32 0, i32 0, i32 0, i32 0)
  %222 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %223 = call i1 @nish.UiApp.draw(%struct.UiApp* %222)
  %224 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %225 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %226 = getelementptr inbounds %struct.Tally, %struct.Tally* %225, i32 0, i32 2
  %227 = load double, double* %226, align 8, !tbaa !5
  %228 = fcmp oeq double %227, 0x4008000000000000
  %229 = call i1 @nish.Suite.ok(%struct.Suite* %224, i8* bitcast ({ i64, [64 x i8] }* @.str.20 to i8*), i1 %228)
  %230 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %231 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %232 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %231)
  %233 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %232, i32 0, i32 1
  %234 = load %struct.Signal$bool*, %struct.Signal$bool** %233, align 8, !tbaa !58
  %235 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %234)
  %236 = xor i1 %235, true
  br i1 %236, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %237 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %238 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %237)
  %239 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %238, i32 0, i32 0
  %240 = load %struct.Signal$bool*, %struct.Signal$bool** %239, align 8, !tbaa !59
  %241 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %240)
  %242 = xor i1 %241, true
  br label %land.end.2

land.end.2:
  %243 = phi i1 [ false, %join.end ], [ %242, %land.rhs.2 ]
  %244 = call i1 @nish.Suite.ok(%struct.Suite* %230, i8* bitcast ({ i64, [18 x i8] }* @.str.21 to i8*), i1 %243)
  %245 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %246 = load %struct.Store$$Tally*, %struct.Store$$Tally** %store.addr, align 8
  %247 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %248 = call %struct.Handler* @nish.Store$$Tally.handler(%struct.Store$$Tally* %246, %struct.Tally* %247, i32 2)
  %249 = call %struct.UiNode* @nish.UiNode.onPointerUp(%struct.UiNode* %245, %struct.Handler* %248)
  %250 = call i1 @nish.gfxPushInput(i32 2, i32 3, i32 0, i32 0, i32 1, i32 130, i32 10)
  %251 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %252 = call i1 @nish.UiApp.draw(%struct.UiApp* %251)
  %253 = call i1 @nish.gfxPushInput(i32 2, i32 3, i32 0, i32 0, i32 3, i32 130, i32 10)
  %254 = call i1 @nish.gfxPushInput(i32 4, i32 0, i32 0, i32 0, i32 0, i32 0, i32 0)
  %255 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %256 = call i1 @nish.UiApp.draw(%struct.UiApp* %255)
  %257 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %258 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %259 = getelementptr inbounds %struct.Tally, %struct.Tally* %258, i32 0, i32 3
  %260 = load double, double* %259, align 8, !tbaa !6
  %261 = fcmp oeq double %260, 0x0000000000000000
  %262 = call i1 @nish.Suite.ok(%struct.Suite* %257, i8* bitcast ({ i64, [32 x i8] }* @.str.22 to i8*), i1 %261)
  call void @mouse(i32 1, i32 130, i32 10)
  call void @mouse(i32 3, i32 130, i32 10)
  %263 = call i1 @nish.gfxPushInput(i32 4, i32 1, i32 0, i32 0, i32 0, i32 0, i32 0)
  %264 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %265 = call i1 @nish.UiApp.draw(%struct.UiApp* %264)
  %266 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %267 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %268 = getelementptr inbounds %struct.Tally, %struct.Tally* %267, i32 0, i32 2
  %269 = load double, double* %268, align 8, !tbaa !5
  %270 = fcmp oeq double %269, 0x4010000000000000
  br i1 %270, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %271 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %272 = getelementptr inbounds %struct.Tally, %struct.Tally* %271, i32 0, i32 3
  %273 = load double, double* %272, align 8, !tbaa !6
  %274 = fcmp oeq double %273, 0x3FF0000000000000
  br label %land.end.3

land.end.3:
  %275 = phi i1 [ false, %land.end.2 ], [ %274, %land.rhs.3 ]
  %276 = call i1 @nish.Suite.ok(%struct.Suite* %266, i8* bitcast ({ i64, [38 x i8] }* @.str.23 to i8*), i1 %275)
  call void @mouse(i32 1, i32 130, i32 10)
  call void @mouse(i32 3, i32 130, i32 10)
  call void @key(i32 10)
  %277 = call i1 @nish.gfxPushInput(i32 4, i32 0, i32 0, i32 0, i32 0, i32 0, i32 0)
  %278 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %279 = call i1 @nish.UiApp.draw(%struct.UiApp* %278)
  %280 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %281 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %282 = getelementptr inbounds %struct.Tally, %struct.Tally* %281, i32 0, i32 2
  %283 = load double, double* %282, align 8, !tbaa !5
  %284 = fcmp oeq double %283, 0x4014000000000000
  %285 = call i1 @nish.Suite.ok(%struct.Suite* %280, i8* bitcast ({ i64, [47 x i8] }* @.str.24 to i8*), i1 %284)
  %286 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %287 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %288 = load %struct.Tally*, %struct.Tally** %tally.addr, align 8
  %289 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  call void @followed(%struct.Suite* %286, %struct.UiApp* %287, %struct.Tally* %288, %struct.UiNode* %289)
  %290 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %291 = call i32 @nish.Suite.done(%struct.Suite* %290)
  ret i32 %291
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

!llvm.module.flags = !{!60, !61, !62, !63, !64}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"double", !1, i64 0}
!4 = !{!"Tally", !2, i64 0, !2, i64 8, !3, i64 16, !3, i64 24, !3, i64 32, !2, i64 40, !2, i64 48}
!5 = !{!4, !3, i64 16}
!6 = !{!4, !3, i64 24}
!7 = !{!4, !3, i64 32}
!8 = !{!"nish array"}
!9 = !{!"header", !8}
!10 = !{!"elements", !8}
!11 = !{!9}
!12 = !{!10}
!13 = !{!"header i64", !1, i64 0}
!14 = !{!"header ptr", !1, i64 0}
!15 = !{!"array header", !13, i64 0, !13, i64 8, !14, i64 16}
!16 = !{!15, !13, i64 0}
!17 = !{!15, !13, i64 8}
!18 = !{!15, !14, i64 16}
!19 = !{!4, !2, i64 40}
!20 = !{!4, !2, i64 48}
!21 = !{!4, !2, i64 0}
!22 = !{!4, !2, i64 8}
!23 = !{!"element ptr", !1, i64 0}
!24 = !{!23, !23, i64 0}
!25 = !{!"i32", !1, i64 0}
!26 = !{!"Ui", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !2, i64 48, !2, i64 56, !25, i64 64, !25, i64 68, !3, i64 72, !2, i64 80, !2, i64 88, !2, i64 96, !2, i64 104, !2, i64 112, !2, i64 120}
!27 = !{!26, !2, i64 80}
!28 = !{!"UiEvent", !3, i64 0, !3, i64 8, !25, i64 16, !25, i64 20, !25, i64 24, !25, i64 28, !25, i64 32, !3, i64 40, !3, i64 48}
!29 = !{!28, !3, i64 48}
!30 = !{!"i1", !1, i64 0}
!31 = !{!"TermEvent", !25, i64 0, !25, i64 4, !25, i64 8, !25, i64 12, !25, i64 16, !25, i64 20, !25, i64 24, !25, i64 28, !25, i64 32, !25, i64 36, !2, i64 40, !25, i64 48, !25, i64 52, !25, i64 56, !25, i64 60, !2, i64 64, !30, i64 72}
!32 = !{!31, !25, i64 0}
!33 = !{!31, !25, i64 16}
!34 = !{!"UiApp", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !25, i64 32, !25, i64 36, !25, i64 40, !25, i64 44, !30, i64 48, !2, i64 56, !2, i64 64}
!35 = !{!34, !2, i64 24}
!36 = !{!"Input", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32}
!37 = !{!36, !2, i64 16}
!38 = !{!"Focus", !2, i64 0, !2, i64 8, !2, i64 16, !25, i64 24, !25, i64 28, !25, i64 32, !25, i64 36, !2, i64 40, !2, i64 48}
!39 = !{!38, !2, i64 16}
!40 = !{!26, !2, i64 8}
!41 = !{!"Dirty", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !2, i64 48, !2, i64 56, !3, i64 64, !25, i64 72, !30, i64 76, !30, i64 77}
!42 = !{!41, !2, i64 16}
!43 = !{!41, !2, i64 24}
!44 = !{!34, !2, i64 8}
!45 = !{!"Paint", !2, i64 0, !2, i64 8, !25, i64 16, !25, i64 20, !25, i64 24, !25, i64 28, !2, i64 32, !2, i64 40, !2, i64 48, !2, i64 56, !2, i64 64, !2, i64 72, !2, i64 80, !2, i64 88, !3, i64 96, !3, i64 104, !3, i64 112, !3, i64 120, !3, i64 128, !3, i64 136, !25, i64 144, !25, i64 148, !25, i64 152, !25, i64 156}
!46 = !{!45, !25, i64 20}
!47 = !{!34, !25, i64 32}
!48 = !{!"Signal$i32", !2, i64 0}
!49 = !{!48, !2, i64 0}
!50 = !{!34, !25, i64 36}
!51 = !{!28, !3, i64 0}
!52 = !{!"GfxInput", !2, i64 0, !3, i64 8, !2, i64 16, !2, i64 24, !3, i64 32, !3, i64 40, !3, i64 48, !3, i64 56, !2, i64 64, !2, i64 72, !2, i64 80, !25, i64 88, !25, i64 92, !25, i64 96, !25, i64 100, !30, i64 104, !30, i64 105, !30, i64 106}
!53 = !{!52, !2, i64 0}
!54 = !{!"StepInput", !2, i64 0, !2, i64 8}
!55 = !{!54, !2, i64 0}
!56 = !{!41, !30, i64 76}
!57 = !{!"NodeStates", !2, i64 0, !2, i64 8, !2, i64 16}
!58 = !{!57, !2, i64 8}
!59 = !{!57, !2, i64 0}
!60 = !{i32 8, !"cf-protection-branch", i32 1}
!61 = !{i32 8, !"cf-protection-return", i32 1}
!62 = !{i32 8, !"branch-target-enforcement", i32 1}
!63 = !{i32 8, !"sign-return-address", i32 1}
!64 = !{i32 4, !"probe-stack", !"inline-asm"}
