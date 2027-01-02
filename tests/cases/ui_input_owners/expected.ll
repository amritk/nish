%struct.First = type { %struct.Rt*, %struct.Signal$i32*, %struct.Ui*, %struct.UiNode*, %struct.Input*, double, double }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Scope = type { %struct.Rt*, i32, i32 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Input = type { %struct.Ui*, %struct.UiEvent*, %struct.Focus*, %struct.nish_array*, %struct.nish_array*, double, double, %struct.Sides*, double, double, %struct.UiNode*, i32, i1, %struct.UiNode* }
%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Layout*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.nish_array*, i32, i32, double, i1, %struct.UiEvent*, %struct.Routing*, %struct.Face*, %struct.TextLines*, %struct.nish_array*, %struct.Scope*, %struct.Signal$i32*, %struct.Signal$$Theme*, %struct.Ui* }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, %struct.NodeInput*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, %struct.Face*, %struct.Picture*, i32, i32, i32, i32, i32, i32, i32, i32, i32, double, double, i32, i32, i32, i32, i1, i1, i1, i1, i1, i1 }
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Store$$First = type { %struct.Rt*, i32, %struct.Cells$$First$i32*, %struct.Cells$$First$f64*, %struct.Cells$$First$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$First$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$First$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$First$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.Controls = type { %struct.Ui*, %struct.Store$$Control*, %struct.Controls*, %struct.Looks* }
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
%struct.Store$$Control = type { %struct.Rt*, i32, %struct.Cells$$Control$i32*, %struct.Cells$$Control$f64*, %struct.Cells$$Control$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Looks = type { %struct.Ref$i32*, %struct.Ref$i32*, %struct.Ref$i32*, %struct.Ref$i32*, %struct.Ref$i32*, %struct.Ref$i32*, %struct.Ref$i32*, %struct.Ref$i32*, %struct.Ref$i32*, %struct.Ref$i32* }
%struct.Signal$f64 = type { %struct.Ref$f64* }
%struct.Control = type { %struct.Signal$$Theme*, %struct.NodeStates*, %struct.Signal$bool*, %struct.Slide*, i32 }
%struct.Slide = type { %struct.Signal$f64*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, double, double, double }
%struct.Cells$$Control$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Control$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Control$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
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
@nish_storage_0_FIRSTS.data = global [1 x %struct.Store$$First*] zeroinitializer, align 16
@nish_storage_0_FIRSTS = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Store$$First*]* @nish_storage_0_FIRSTS.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c": got '\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"', want '\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"'\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a scope that is gone\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"an effect that ran again\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"a computed\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"the effect ran twice\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"the tree is the one made first\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"a tree made by \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c" and asked first by \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"0 1 15 13 12 0\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c" keeps its states\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c" has controls that work\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"and its signals end with the graph\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"ui input owners\00" }, align 8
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
declare void @nish.Scope.constructor(%struct.Scope* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288)) #2
declare noundef zeroext i1 @nish.Scope.enter(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare noundef zeroext i1 @nish.Scope.leave(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Scope.dispose(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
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
declare noundef nonnull align 8 dereferenceable(32) %struct.Controls* @nish.makeControls(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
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
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$i32* @nish.signal$i32(%struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$bool* @nish.signal$bool(%struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext) #2
declare void @nish.Signal$i32.constructor(%struct.Signal$i32* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef i32 @nish.Signal$i32.get(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef i32 @nish.Signal$i32.peek(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef zeroext i1 @nish.Signal$i32.set(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Signal$i32.dispose(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Ref$i32.constructor(%struct.Ref$i32* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Ref$i32.live(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef i32 @nish.Ref$i32.get(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef i32 @nish.Ref$i32.peek(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$i32.dispose(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Store$$First.constructor(%struct.Store$$First* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.Store$$First.node(%struct.Store$$First* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$First.computedI32(%struct.Store$$First* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.First* noundef nonnull align 8 dereferenceable(56), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$First.computedF64(%struct.Store$$First* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.First* noundef nonnull align 8 dereferenceable(56), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$First.computedBool(%struct.Store$$First* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.First* noundef nonnull align 8 dereferenceable(56), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$First.computedStr(%struct.Store$$First* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.First* noundef nonnull align 8 dereferenceable(56), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$First.spareText(%struct.Store$$First* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Store$$First.act(%struct.Store$$First* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.First* noundef nonnull align 8 dereferenceable(56), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$First.effect(%struct.Store$$First* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.First* noundef nonnull align 8 dereferenceable(56), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$First.handler(%struct.Store$$First* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.First* noundef nonnull align 8 dereferenceable(56), i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$First.mine(%struct.Store$$First* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$First.repoint(%struct.Store$$First* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.First* noundef nonnull align 8 dereferenceable(56)) #0
declare noundef zeroext i1 @nish.Store$$First.setCtxI32(%struct.Store$$First* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.First* noundef nonnull align 8 dereferenceable(56)) #0
declare noundef zeroext i1 @nish.Store$$First.setCtxF64(%struct.Store$$First* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.First* noundef nonnull align 8 dereferenceable(56)) #0
declare noundef zeroext i1 @nish.Store$$First.setCtxBool(%struct.Store$$First* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.First* noundef nonnull align 8 dereferenceable(56)) #0
declare noundef zeroext i1 @nish.Store$$First.setCtxStr(%struct.Store$$First* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.First* noundef nonnull align 8 dereferenceable(56)) #0
declare noundef zeroext i1 @nish.Store$$First.updateText(%struct.Store$$First* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$First.update(%struct.Store$$First* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$First$i32.make(%struct.Cells$$First$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.First* noundef nonnull align 8 dereferenceable(56), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$First$i32.update(%struct.Cells$$First$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$First$f64.make(%struct.Cells$$First$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.First* noundef nonnull align 8 dereferenceable(56), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$First$f64.update(%struct.Cells$$First$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$First$bool.make(%struct.Cells$$First$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.First* noundef nonnull align 8 dereferenceable(56), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$First$bool.update(%struct.Cells$$First$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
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
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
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
declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Controls.constructor(%struct.Controls* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.text(%struct.Controls* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.button(%struct.Controls* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.checkbox(%struct.Controls* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.Signal$bool* noundef nonnull align 8 dereferenceable(8)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.toggle(%struct.Controls* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.Signal$bool* noundef nonnull align 8 dereferenceable(8)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.slider(%struct.Controls* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.Signal$f64* noundef nonnull align 8 dereferenceable(8), double noundef, double noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.image(%struct.Controls* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(80) %struct.Looks* @nish.Controls.looks(%struct.Controls* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.flips(%struct.Controls* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40)) #0
declare void @nish.Bound.constructor(%struct.Bound* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16)) #2
declare void @nish.Face.constructor(%struct.Face* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72)) #2
declare noundef align 8 %struct.GlyphAtlas* @nish.Face.atlas(%struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture, double noundef, i32 noundef) #0
declare void @nish.Picture.constructor(%struct.Picture* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.place(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #2
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.round(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef) #2
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.corners(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #2
declare void @nish.NodeStates.constructor(%struct.NodeStates* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext) #2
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
declare void @nish.Store$$Control.constructor(%struct.Store$$Control* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.Store$$Control.node(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Control.computedI32(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Control.computedF64(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Control.computedBool(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Control.computedStr(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Control.spareText(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Store$$Control.act(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Control.effect(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Control.handler(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Control.mine(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Control.repoint(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Control* noundef nonnull align 8 dereferenceable(40)) #0
declare noundef zeroext i1 @nish.Store$$Control.setCtxI32(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40)) #0
declare noundef zeroext i1 @nish.Store$$Control.setCtxF64(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40)) #0
declare noundef zeroext i1 @nish.Store$$Control.setCtxBool(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40)) #0
declare noundef zeroext i1 @nish.Store$$Control.setCtxStr(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40)) #0
declare noundef zeroext i1 @nish.Store$$Control.updateText(%struct.Store$$Control* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Control.update(%struct.Store$$Control* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.Looks.constructor(%struct.Looks* noundef nonnull noalias align 8 dereferenceable(80) nocapture, %struct.Store$$Control* noundef nonnull align 8 dereferenceable(96), %struct.Signal$$Theme* noundef nonnull align 8 dereferenceable(8)) #2
declare void @nish.Signal$f64.constructor(%struct.Signal$f64* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef double @nish.Signal$f64.get(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef double @nish.Signal$f64.peek(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef zeroext i1 @nish.Signal$f64.set(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture, double noundef) #0
declare noundef zeroext i1 @nish.Signal$f64.dispose(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Control.constructor(%struct.Control* noundef nonnull noalias align 8 dereferenceable(40) nocapture, %struct.Signal$$Theme* noundef nonnull align 8 dereferenceable(8), %struct.NodeStates* noundef align 8, %struct.Signal$bool* noundef align 8, %struct.Slide* noundef align 8, i32 noundef) #2
declare noundef zeroext i1 @nish.Control.isOn(%struct.Control* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #0
declare void @nish.Slide.constructor(%struct.Slide* noundef nonnull noalias align 8 dereferenceable(56) nocapture, %struct.Signal$f64* noundef nonnull align 8 dereferenceable(8), %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, double noundef) #2
declare noundef double @nish.Slide.near(%struct.Slide* noundef nonnull readonly align 8 dereferenceable(56) nocapture, double noundef) #3
declare noundef double @nish.Slide.share(%struct.Slide* noundef nonnull readonly align 8 dereferenceable(56) nocapture) #0
declare void @nish.Slide.by(%struct.Slide* noundef nonnull readonly align 8 dereferenceable(56) nocapture, double noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Control$i32.make(%struct.Cells$$Control$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Control$i32.update(%struct.Cells$$Control$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Control$f64.make(%struct.Cells$$Control$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Control$f64.update(%struct.Cells$$Control$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Control$bool.make(%struct.Cells$$Control$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Control$bool.update(%struct.Cells$$Control$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #6
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare extern_weak void @nish_panic_overflow(i32 noundef) #7
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #1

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

define internal noundef nonnull align 8 i8* @nameOf(i32 noundef %by) #1 {
entry:
  switch i32 %by, label %sw.default [
    i32 0, label %sw.case
    i32 1, label %sw.case.1
  ]

sw.case:
  ret i8* bitcast ({ i64, [21 x i8] }* @.str.3 to i8*)

sw.case.1:
  ret i8* bitcast ({ i64, [25 x i8] }* @.str.4 to i8*)

sw.default:
  ret i8* bitcast ({ i64, [11 x i8] }* @.str.5 to i8*)
}

define internal void @First.constructor(%struct.First* noundef nonnull noalias align 8 dereferenceable(56) nocapture %this) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = getelementptr inbounds %struct.First, %struct.First* %this, i32 0, i32 0
  store %struct.Rt* %1, %struct.Rt** %2, align 8, !tbaa !16
  %3 = getelementptr inbounds %struct.First, %struct.First* %this, i32 0, i32 2
  store %struct.Ui* null, %struct.Ui** %3, align 8, !tbaa !17
  %4 = getelementptr inbounds %struct.First, %struct.First* %this, i32 0, i32 3
  store %struct.UiNode* null, %struct.UiNode** %4, align 8, !tbaa !18
  %5 = getelementptr inbounds %struct.First, %struct.First* %this, i32 0, i32 4
  store %struct.Input* null, %struct.Input** %5, align 8, !tbaa !19
  %6 = getelementptr inbounds %struct.First, %struct.First* %this, i32 0, i32 5
  store double 0x0000000000000000, double* %6, align 8, !tbaa !20
  %7 = getelementptr inbounds %struct.First, %struct.First* %this, i32 0, i32 6
  store double 0x0000000000000000, double* %7, align 8, !tbaa !21
  %8 = getelementptr inbounds %struct.First, %struct.First* %this, i32 0, i32 0
  %9 = load %struct.Rt*, %struct.Rt** %8, align 8, !tbaa !16
  %10 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %9, i32 0)
  %11 = getelementptr inbounds %struct.First, %struct.First* %this, i32 0, i32 1
  store %struct.Signal$i32* %10, %struct.Signal$i32** %11, align 8, !tbaa !22
  ret void
}

define hidden noundef zeroext i1 @updateFirsts(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_FIRSTS, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Store$$First**
  %3 = getelementptr inbounds %struct.Store$$First*, %struct.Store$$First** %2, i64 0
  %4 = load %struct.Store$$First*, %struct.Store$$First** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %5 = icmp eq %struct.Store$$First* %4, null
  br i1 %5, label %nullish.default, label %chain.next

chain.next:
  %6 = call i1 @nish.Store$$First.update(%struct.Store$$First* %4, i32 %n)
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %7 = phi i1 [ %6, %chain.next ], [ false, %nullish.default ]
  ret i1 %7
}

define hidden void @makeTree(%struct.First* noundef nonnull align 8 dereferenceable(56) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.First, %struct.First* %c, i32 0, i32 1
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !22
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.First, %struct.First* %c, i32 0, i32 5
  %4 = load double, double* %3, align 8, !tbaa !20
  %5 = fadd double %4, 0x3FF0000000000000
  store double %5, double* %3, align 8, !tbaa !20
  %6 = getelementptr inbounds %struct.First, %struct.First* %c, i32 0, i32 0
  %7 = load %struct.Rt*, %struct.Rt** %6, align 8, !tbaa !16
  %8 = call %struct.Ui* @nish.makeUi(%struct.Rt* %7)
  %9 = getelementptr inbounds %struct.First, %struct.First* %c, i32 0, i32 2
  store %struct.Ui* %8, %struct.Ui** %9, align 8, !tbaa !17
  ret void
}

define hidden void @askAll(%struct.First* noundef nonnull align 8 dereferenceable(56) nocapture %c) #0 {
entry:
  %node.addr = alloca %struct.UiNode*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %0 = getelementptr inbounds %struct.First, %struct.First* %c, i32 0, i32 1
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !22
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.First, %struct.First* %c, i32 0, i32 6
  %4 = load double, double* %3, align 8, !tbaa !21
  %5 = fadd double %4, 0x3FF0000000000000
  store double %5, double* %3, align 8, !tbaa !21
  %6 = getelementptr inbounds %struct.First, %struct.First* %c, i32 0, i32 3
  %7 = load %struct.UiNode*, %struct.UiNode** %6, align 8, !tbaa !18
  store %struct.UiNode* %7, %struct.UiNode** %node.addr, align 8
  %8 = getelementptr inbounds %struct.First, %struct.First* %c, i32 0, i32 2
  %9 = load %struct.Ui*, %struct.Ui** %8, align 8, !tbaa !17
  store %struct.Ui* %9, %struct.Ui** %ui.addr, align 8
  %10 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %11 = icmp ne %struct.UiNode* %10, null
  br i1 %11, label %land.rhs, label %land.end

land.rhs:
  %12 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %13 = icmp ne %struct.Ui* %12, null
  br label %land.end

land.end:
  %14 = phi i1 [ false, %entry ], [ %13, %land.rhs ]
  br i1 %14, label %if.then, label %if.end

if.then:
  %15 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %16 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %15)
  %17 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %18 = call %struct.Controls* @nish.makeControls(%struct.Ui* %17)
  %19 = call i8* @nish_alloc_struct(i64 104)
  %20 = bitcast i8* %19 to %struct.Input*
  %21 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %20, %struct.Ui* %21)
  %22 = getelementptr inbounds %struct.First, %struct.First* %c, i32 0, i32 4
  store %struct.Input* %20, %struct.Input** %22, align 8, !tbaa !19
  br label %if.end

if.end:
  ret void
}

define hidden noundef i32 @makeTreeI32(%struct.First* noundef nonnull align 8 dereferenceable(56) nocapture %c) #0 {
entry:
  call void @makeTree(%struct.First* %c)
  ret i32 1
}

define hidden noundef i32 @askAllI32(%struct.First* noundef nonnull align 8 dereferenceable(56) nocapture %c) #0 {
entry:
  call void @askAll(%struct.First* %c)
  ret i32 1
}

define hidden noundef i32 @signalsOf(%struct.First* noundef nonnull readonly align 8 dereferenceable(56) nocapture %c) #0 {
entry:
  %input.addr = alloca %struct.Input*, align 8
  %node.addr = alloca %struct.UiNode*, align 8
  %pattern.2061.addr = alloca %struct.NodeStates*, align 8
  %focused.addr = alloca %struct.Signal$bool*, align 8
  %hovered.addr = alloca %struct.Signal$bool*, align 8
  %pressed.addr = alloca %struct.Signal$bool*, align 8
  %over.addr = alloca i32, align 4
  %held.addr = alloca i32, align 4
  %keys.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.First, %struct.First* %c, i32 0, i32 4
  %1 = load %struct.Input*, %struct.Input** %0, align 8, !tbaa !19
  store %struct.Input* %1, %struct.Input** %input.addr, align 8
  %2 = getelementptr inbounds %struct.First, %struct.First* %c, i32 0, i32 3
  %3 = load %struct.UiNode*, %struct.UiNode** %2, align 8, !tbaa !18
  store %struct.UiNode* %3, %struct.UiNode** %node.addr, align 8
  %4 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %5 = icmp eq %struct.UiNode* %4, null
  br i1 %5, label %lor.end, label %lor.rhs

lor.rhs:
  %6 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %7 = icmp eq %struct.Input* %6, null
  br label %lor.end

lor.end:
  %8 = phi i1 [ true, %entry ], [ %7, %lor.rhs ]
  br i1 %8, label %if.then, label %if.end

if.then:
  ret i32 -1

if.end:
  %9 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %10 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %9)
  store %struct.NodeStates* %10, %struct.NodeStates** %pattern.2061.addr, align 8
  %11 = load %struct.NodeStates*, %struct.NodeStates** %pattern.2061.addr, align 8
  %12 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %11, i32 0, i32 2
  %13 = load %struct.Signal$bool*, %struct.Signal$bool** %12, align 8, !tbaa !24
  store %struct.Signal$bool* %13, %struct.Signal$bool** %focused.addr, align 8
  %14 = load %struct.NodeStates*, %struct.NodeStates** %pattern.2061.addr, align 8
  %15 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %14, i32 0, i32 0
  %16 = load %struct.Signal$bool*, %struct.Signal$bool** %15, align 8, !tbaa !25
  store %struct.Signal$bool* %16, %struct.Signal$bool** %hovered.addr, align 8
  %17 = load %struct.NodeStates*, %struct.NodeStates** %pattern.2061.addr, align 8
  %18 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %17, i32 0, i32 1
  %19 = load %struct.Signal$bool*, %struct.Signal$bool** %18, align 8, !tbaa !26
  store %struct.Signal$bool* %19, %struct.Signal$bool** %pressed.addr, align 8
  %20 = load %struct.Signal$bool*, %struct.Signal$bool** %hovered.addr, align 8
  %21 = call i1 @nish.Signal$bool.get(%struct.Signal$bool* %20)
  br i1 %21, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %22 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  store i32 %22, i32* %over.addr, align 4
  %23 = load %struct.Signal$bool*, %struct.Signal$bool** %pressed.addr, align 8
  %24 = call i1 @nish.Signal$bool.get(%struct.Signal$bool* %23)
  br i1 %24, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %25 = phi i32 [ 2, %cond.true.1 ], [ 0, %cond.false.1 ]
  store i32 %25, i32* %held.addr, align 4
  %26 = load %struct.Signal$bool*, %struct.Signal$bool** %focused.addr, align 8
  %27 = call i1 @nish.Signal$bool.get(%struct.Signal$bool* %26)
  br i1 %27, label %cond.true.2, label %cond.false.2

cond.true.2:
  br label %cond.end.2

cond.false.2:
  br label %cond.end.2

cond.end.2:
  %28 = phi i32 [ 4, %cond.true.2 ], [ 0, %cond.false.2 ]
  store i32 %28, i32* %keys.addr, align 4
  %29 = load i32, i32* %over.addr, align 4
  %30 = load i32, i32* %held.addr, align 4
  %31 = add nsw i32 %29, %30
  %32 = load i32, i32* %keys.addr, align 4
  %33 = add nsw i32 %31, %32
  %34 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %35 = getelementptr inbounds %struct.Input, %struct.Input* %34, i32 0, i32 2
  %36 = load %struct.Focus*, %struct.Focus** %35, align 8, !tbaa !30
  %37 = getelementptr inbounds %struct.Focus, %struct.Focus* %36, i32 0, i32 1
  %38 = load %struct.Signal$i32*, %struct.Signal$i32** %37, align 8, !tbaa !32
  %39 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %38)
  %40 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %41 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %40, i32 0, i32 25
  %42 = load i32, i32* %41, align 4, !tbaa !34
  %43 = icmp eq i32 %39, %42
  br i1 %43, label %cond.true.3, label %cond.false.3

cond.true.3:
  br label %cond.end.3

cond.false.3:
  br label %cond.end.3

cond.end.3:
  %44 = phi i32 [ 8, %cond.true.3 ], [ 0, %cond.false.3 ]
  %45 = add nsw i32 %33, %44
  ret i32 %45
}

define internal void @runBy(%struct.First* noundef nonnull align 8 dereferenceable(56) %c, i32 noundef %by, %struct.Store$$First* noundef nonnull readonly align 8 dereferenceable(96) nocapture %store, i32 noundef %f, i32 noundef %g) #0 {
entry:
  %scope.addr = alloca %struct.Scope*, align 8
  %Scope.obj = alloca %struct.Scope, align 8
  %0 = icmp eq i32 %by, 2
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = call %struct.Ref$i32* @nish.Store$$First.computedI32(%struct.Store$$First* %store, %struct.First* %c, i32 %g)
  %2 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %1)
  ret void

if.end:
  %3 = icmp eq i32 %by, 1
  br i1 %3, label %if.then.1, label %if.end.1

if.then.1:
  %4 = call %struct.Effect* @nish.Store$$First.effect(%struct.Store$$First* %store, %struct.First* %c, i32 %f)
  %5 = getelementptr inbounds %struct.First, %struct.First* %c, i32 0, i32 1
  %6 = load %struct.Signal$i32*, %struct.Signal$i32** %5, align 8, !tbaa !22
  %7 = getelementptr inbounds %struct.First, %struct.First* %c, i32 0, i32 1
  %8 = load %struct.Signal$i32*, %struct.Signal$i32** %7, align 8, !tbaa !22
  %9 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %8)
  %10 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %9, i32 1)
  %11 = extractvalue { i32, i1 } %10, 0
  %12 = extractvalue { i32, i1 } %10, 1
  br i1 %12, label %ovf.fail, label %ovf.ok

ovf.ok:
  %13 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %6, i32 %11)
  %14 = getelementptr inbounds %struct.First, %struct.First* %c, i32 0, i32 6
  %15 = load double, double* %14, align 8, !tbaa !21
  %16 = fcmp ogt double %15, 0x0000000000000000
  br i1 %16, label %cond.true, label %cond.false

cond.true:
  %17 = getelementptr inbounds %struct.First, %struct.First* %c, i32 0, i32 6
  %18 = load double, double* %17, align 8, !tbaa !21
  br label %cond.end

cond.false:
  %19 = getelementptr inbounds %struct.First, %struct.First* %c, i32 0, i32 5
  %20 = load double, double* %19, align 8, !tbaa !20
  br label %cond.end

cond.end:
  %21 = phi double [ %18, %cond.true ], [ %20, %cond.false ]
  %22 = fcmp oeq double %21, 0x4000000000000000
  call void @expect(i8* bitcast ({ i64, [21 x i8] }* @.str.6 to i8*), i1 %22)
  ret void

if.end.1:
  %23 = getelementptr inbounds %struct.First, %struct.First* %c, i32 0, i32 0
  %24 = load %struct.Rt*, %struct.Rt** %23, align 8, !tbaa !16
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj, %struct.Rt* %24)
  store %struct.Scope* %Scope.obj, %struct.Scope** %scope.addr, align 8
  %25 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %26 = call i1 @nish.Scope.enter(%struct.Scope* %25)
  call void @$ref.0.fr1.$First.void.0(i32 %f, %struct.First* %c)
  %27 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %28 = call i1 @nish.Scope.leave(%struct.Scope* %27)
  %29 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %30 = call i1 @nish.Scope.dispose(%struct.Scope* %29)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @checkWhoMade(i32 noundef %made, i32 noundef %asked) #0 {
entry:
  %c.addr = alloca %struct.First*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %store.addr = alloca %struct.Store$$First*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %node.addr = alloca %struct.UiNode*, align 8
  %first.addr = alloca %struct.NodeStates*, align 8
  %input.addr = alloca %struct.Input*, align 8
  %seen.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i8*], align 8
  %name.addr = alloca i8*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %on.addr = alloca %struct.Signal$bool*, align 8
  %box.addr = alloca %struct.UiNode*, align 8
  %0 = call i8* @nish_alloc_struct(i64 56)
  %1 = bitcast i8* %0 to %struct.First*
  call void @First.constructor(%struct.First* %1)
  store %struct.First* %1, %struct.First** %c.addr, align 8
  %2 = load %struct.First*, %struct.First** %c.addr, align 8
  %3 = getelementptr inbounds %struct.First, %struct.First* %2, i32 0, i32 0
  %4 = load %struct.Rt*, %struct.Rt** %3, align 8, !tbaa !16
  store %struct.Rt* %4, %struct.Rt** %rt.addr, align 8
  %5 = call i8* @nish_alloc_struct(i64 96)
  %6 = bitcast i8* %5 to %struct.Store$$First*
  %7 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %8 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %9 = call i32 @nish.Rt.addStore(%struct.Rt* %8, i32 1)
  call void @nish.Store$$First.constructor(%struct.Store$$First* %6, %struct.Rt* %7, i32 %9)
  store %struct.Store$$First* %6, %struct.Store$$First** %store.addr, align 8
  %10 = load %struct.Store$$First*, %struct.Store$$First** %store.addr, align 8
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_FIRSTS, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = bitcast i8* %12 to %struct.Store$$First**
  %14 = getelementptr inbounds %struct.Store$$First*, %struct.Store$$First** %13, i64 0
  store %struct.Store$$First* %10, %struct.Store$$First** %14, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %15 = load %struct.First*, %struct.First** %c.addr, align 8
  %16 = load %struct.Store$$First*, %struct.Store$$First** %store.addr, align 8
  call void @runBy(%struct.First* %15, i32 %made, %struct.Store$$First* %16, i32 1, i32 1)
  %17 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %18 = call %struct.Ui* @nish.makeUi(%struct.Rt* %17)
  store %struct.Ui* %18, %struct.Ui** %ui.addr, align 8
  %19 = load %struct.First*, %struct.First** %c.addr, align 8
  %20 = getelementptr inbounds %struct.First, %struct.First* %19, i32 0, i32 2
  %21 = load %struct.Ui*, %struct.Ui** %20, align 8, !tbaa !17
  %22 = icmp ne %struct.Ui* %21, null
  br i1 %22, label %nullish.end, label %nullish.default

nullish.default:
  %23 = call i8* @nish_alloc_struct(i64 288)
  %24 = bitcast i8* %23 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %24)
  %25 = call %struct.Ui* @nish.makeUi(%struct.Rt* %24)
  br label %nullish.end

nullish.end:
  %26 = phi %struct.Ui* [ %21, %entry ], [ %25, %nullish.default ]
  %27 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %28 = icmp eq %struct.Ui* %26, %27
  call void @expect(i8* bitcast ({ i64, [31 x i8] }* @.str.7 to i8*), i1 %28)
  %29 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %30 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %29)
  %31 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %30, i32 40)
  %32 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %31, i32 20)
  %33 = call %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* %32, i32 0)
  store %struct.UiNode* %33, %struct.UiNode** %node.addr, align 8
  %34 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %35 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %34)
  %36 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %35, i32 200)
  %37 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %36, i32 100)
  %38 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %39 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %37, %struct.UiNode* %38)
  %40 = load %struct.First*, %struct.First** %c.addr, align 8
  %41 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %42 = getelementptr inbounds %struct.First, %struct.First* %40, i32 0, i32 3
  store %struct.UiNode* %41, %struct.UiNode** %42, align 8, !tbaa !18
  %43 = load %struct.First*, %struct.First** %c.addr, align 8
  %44 = load %struct.Store$$First*, %struct.Store$$First** %store.addr, align 8
  call void @runBy(%struct.First* %43, i32 %asked, %struct.Store$$First* %44, i32 2, i32 2)
  %45 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %46 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %45)
  store %struct.NodeStates* %46, %struct.NodeStates** %first.addr, align 8
  %47 = icmp eq i32 %asked, 2
  br i1 %47, label %cond.true, label %cond.false

cond.true:
  %48 = call i8* @nish_alloc_struct(i64 104)
  %49 = bitcast i8* %48 to %struct.Input*
  %50 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %49, %struct.Ui* %50)
  br label %cond.end

cond.false:
  %51 = load %struct.First*, %struct.First** %c.addr, align 8
  %52 = getelementptr inbounds %struct.First, %struct.First* %51, i32 0, i32 4
  %53 = load %struct.Input*, %struct.Input** %52, align 8, !tbaa !19
  %54 = icmp ne %struct.Input* %53, null
  br i1 %54, label %nullish.end.1, label %nullish.default.1

nullish.default.1:
  %55 = call i8* @nish_alloc_struct(i64 104)
  %56 = bitcast i8* %55 to %struct.Input*
  %57 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %56, %struct.Ui* %57)
  br label %nullish.end.1

nullish.end.1:
  %58 = phi %struct.Input* [ %53, %cond.false ], [ %56, %nullish.default.1 ]
  br label %cond.end

cond.end:
  %59 = phi %struct.Input* [ %49, %cond.true ], [ %58, %nullish.end.1 ]
  store %struct.Input* %59, %struct.Input** %input.addr, align 8
  %60 = load %struct.First*, %struct.First** %c.addr, align 8
  %61 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %62 = getelementptr inbounds %struct.First, %struct.First* %60, i32 0, i32 4
  store %struct.Input* %61, %struct.Input** %62, align 8, !tbaa !19
  %63 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %64 = load %struct.Store$$First*, %struct.Store$$First** %store.addr, align 8
  %65 = load %struct.First*, %struct.First** %c.addr, align 8
  %66 = call %struct.Ref$i32* @nish.Store$$First.computedI32(%struct.Store$$First* %64, %struct.First* %65, i32 3)
  %67 = call %struct.UiNode* @nish.UiNode.bindBackground(%struct.UiNode* %63, %struct.Ref$i32* %66)
  %68 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %69 = getelementptr inbounds %struct.Ui, %struct.Ui* %68, i32 0, i32 1
  %70 = load %struct.Dirty*, %struct.Dirty** %69, align 8, !tbaa !36
  call void @nish.Dirty.frame(%struct.Dirty* %70)
  %71 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %72 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %71, i32 0, i32 21
  %73 = load i32, i32* %72, align 4, !tbaa !37
  %74 = call i8* @nish_str_from_i32(i32 %73)
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %75, align 8, !alias.scope !3, !noalias !4, !tbaa !38
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %76, align 8, !alias.scope !3, !noalias !4, !tbaa !39
  %77 = bitcast [1 x i8*]* %arr.data to i8*
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %77, i8** %78, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %79 = bitcast i8* %77 to i8**
  %80 = getelementptr inbounds i8*, i8** %79, i64 0
  store i8* %74, i8** %80, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %seen.addr, align 8
  %81 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.move(%struct.Input* %81, double 0x4014000000000000, double 0x4014000000000000)
  %82 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %83 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %84 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %83, i32 0, i32 21
  %85 = load i32, i32* %84, align 4, !tbaa !37
  %86 = call i8* @nish_str_from_i32(i32 %85)
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %82, i64 0, i32 0
  %88 = load i64, i64* %87, align 8, !alias.scope !3, !noalias !4, !tbaa !38
  %89 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %82, i64 0, i32 1
  %90 = load i64, i64* %89, align 8, !alias.scope !3, !noalias !4, !tbaa !39
  %91 = icmp eq i64 %88, %90
  br i1 %91, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %82, i64 8)
  br label %push.store

push.store:
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %82, i64 0, i32 2
  %93 = load i8*, i8** %92, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %94 = bitcast i8* %93 to i8**
  %95 = getelementptr inbounds i8*, i8** %94, i64 %88
  store i8* %86, i8** %95, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %96 = add i64 %88, 1
  store i64 %96, i64* %87, align 8, !alias.scope !3, !noalias !4, !tbaa !38
  %97 = trunc i64 %96 to i32
  %98 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %98, double 0x4014000000000000, double 0x4014000000000000)
  %99 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %100 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %101 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %100, i32 0, i32 21
  %102 = load i32, i32* %101, align 4, !tbaa !37
  %103 = call i8* @nish_str_from_i32(i32 %102)
  %104 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %99, i64 0, i32 0
  %105 = load i64, i64* %104, align 8, !alias.scope !3, !noalias !4, !tbaa !38
  %106 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %99, i64 0, i32 1
  %107 = load i64, i64* %106, align 8, !alias.scope !3, !noalias !4, !tbaa !39
  %108 = icmp eq i64 %105, %107
  br i1 %108, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %99, i64 8)
  br label %push.store.1

push.store.1:
  %109 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %99, i64 0, i32 2
  %110 = load i8*, i8** %109, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %111 = bitcast i8* %110 to i8**
  %112 = getelementptr inbounds i8*, i8** %111, i64 %105
  store i8* %103, i8** %112, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %113 = add i64 %105, 1
  store i64 %113, i64* %104, align 8, !alias.scope !3, !noalias !4, !tbaa !38
  %114 = trunc i64 %113 to i32
  %115 = load %struct.First*, %struct.First** %c.addr, align 8
  %116 = getelementptr inbounds %struct.First, %struct.First* %115, i32 0, i32 1
  %117 = load %struct.Signal$i32*, %struct.Signal$i32** %116, align 8, !tbaa !22
  %118 = load %struct.First*, %struct.First** %c.addr, align 8
  %119 = getelementptr inbounds %struct.First, %struct.First* %118, i32 0, i32 1
  %120 = load %struct.Signal$i32*, %struct.Signal$i32** %119, align 8, !tbaa !22
  %121 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %120)
  %122 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %121, i32 1)
  %123 = extractvalue { i32, i1 } %122, 0
  %124 = extractvalue { i32, i1 } %122, 1
  br i1 %124, label %ovf.fail, label %ovf.ok

ovf.ok:
  %125 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %117, i32 %123)
  %126 = load %struct.First*, %struct.First** %c.addr, align 8
  %127 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %128 = getelementptr inbounds %struct.First, %struct.First* %126, i32 0, i32 4
  store %struct.Input* %127, %struct.Input** %128, align 8, !tbaa !19
  %129 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.release(%struct.Input* %129, double 0x4014000000000000, double 0x4014000000000000)
  %130 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %131 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %132 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %131, i32 0, i32 21
  %133 = load i32, i32* %132, align 4, !tbaa !37
  %134 = call i8* @nish_str_from_i32(i32 %133)
  %135 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %130, i64 0, i32 0
  %136 = load i64, i64* %135, align 8, !alias.scope !3, !noalias !4, !tbaa !38
  %137 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %130, i64 0, i32 1
  %138 = load i64, i64* %137, align 8, !alias.scope !3, !noalias !4, !tbaa !39
  %139 = icmp eq i64 %136, %138
  br i1 %139, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %130, i64 8)
  br label %push.store.2

push.store.2:
  %140 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %130, i64 0, i32 2
  %141 = load i8*, i8** %140, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %142 = bitcast i8* %141 to i8**
  %143 = getelementptr inbounds i8*, i8** %142, i64 %136
  store i8* %134, i8** %143, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %144 = add i64 %136, 1
  store i64 %144, i64* %135, align 8, !alias.scope !3, !noalias !4, !tbaa !38
  %145 = trunc i64 %144 to i32
  %146 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.move(%struct.Input* %146, double 0x4062C00000000000, double 0x4054000000000000)
  %147 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %148 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %149 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %148, i32 0, i32 21
  %150 = load i32, i32* %149, align 4, !tbaa !37
  %151 = call i8* @nish_str_from_i32(i32 %150)
  %152 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %147, i64 0, i32 0
  %153 = load i64, i64* %152, align 8, !alias.scope !3, !noalias !4, !tbaa !38
  %154 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %147, i64 0, i32 1
  %155 = load i64, i64* %154, align 8, !alias.scope !3, !noalias !4, !tbaa !39
  %156 = icmp eq i64 %153, %155
  br i1 %156, label %push.grow.3, label %push.store.3

push.grow.3:
  call void @nish_array_grow(%struct.nish_array* %147, i64 8)
  br label %push.store.3

push.store.3:
  %157 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %147, i64 0, i32 2
  %158 = load i8*, i8** %157, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %159 = bitcast i8* %158 to i8**
  %160 = getelementptr inbounds i8*, i8** %159, i64 %153
  store i8* %151, i8** %160, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %161 = add i64 %153, 1
  store i64 %161, i64* %152, align 8, !alias.scope !3, !noalias !4, !tbaa !38
  %162 = trunc i64 %161 to i32
  %163 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %164 = getelementptr inbounds %struct.Input, %struct.Input* %163, i32 0, i32 2
  %165 = load %struct.Focus*, %struct.Focus** %164, align 8, !tbaa !30
  call void @nish.Focus.blur(%struct.Focus* %165)
  %166 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %167 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %168 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %167, i32 0, i32 21
  %169 = load i32, i32* %168, align 4, !tbaa !37
  %170 = call i8* @nish_str_from_i32(i32 %169)
  %171 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %166, i64 0, i32 0
  %172 = load i64, i64* %171, align 8, !alias.scope !3, !noalias !4, !tbaa !38
  %173 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %166, i64 0, i32 1
  %174 = load i64, i64* %173, align 8, !alias.scope !3, !noalias !4, !tbaa !39
  %175 = icmp eq i64 %172, %174
  br i1 %175, label %push.grow.4, label %push.store.4

push.grow.4:
  call void @nish_array_grow(%struct.nish_array* %166, i64 8)
  br label %push.store.4

push.store.4:
  %176 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %166, i64 0, i32 2
  %177 = load i8*, i8** %176, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %178 = bitcast i8* %177 to i8**
  %179 = getelementptr inbounds i8*, i8** %178, i64 %172
  store i8* %170, i8** %179, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %180 = add i64 %172, 1
  store i64 %180, i64* %171, align 8, !alias.scope !3, !noalias !4, !tbaa !38
  %181 = trunc i64 %180 to i32
  %182 = call i8* @nameOf(i32 %made)
  %183 = call i8* @nish_str_concat(i8* bitcast ({ i64, [16 x i8] }* @.str.8 to i8*), i8* %182)
  %184 = call i8* @nish_str_concat(i8* %183, i8* bitcast ({ i64, [21 x i8] }* @.str.9 to i8*))
  %185 = call i8* @nameOf(i32 %asked)
  %186 = call i8* @nish_str_concat(i8* %184, i8* %185)
  store i8* %186, i8** %name.addr, align 8
  %187 = load i8*, i8** %name.addr, align 8
  %188 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %189 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %188, i64 0, i32 0
  %190 = load i64, i64* %189, align 8, !alias.scope !3, !noalias !4, !tbaa !38
  %191 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*) to i64*
  %192 = load i64, i64* %191, align 8
  %193 = sub i64 %190, 1
  %194 = mul i64 %192, %193
  %195 = icmp eq i64 %190, 0
  %196 = select i1 %195, i64 0, i64 %194
  store i64 %196, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %197 = load i64, i64* %join.at, align 8
  %198 = icmp ult i64 %197, %190
  br i1 %198, label %join.sum.body, label %join.copy

join.sum.body:
  %199 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %188, i64 0, i32 2
  %200 = load i8*, i8** %199, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %201 = bitcast i8* %200 to i8**
  %202 = getelementptr inbounds i8*, i8** %201, i64 %197
  %203 = load i8*, i8** %202, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %204 = load i64, i64* %join.total, align 8
  %205 = bitcast i8* %203 to i64*
  %206 = load i64, i64* %205, align 8
  %207 = add i64 %204, %206
  store i64 %207, i64* %join.total, align 8
  %208 = add i64 %197, 1
  store i64 %208, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %209 = load i64, i64* %join.total, align 8
  %210 = icmp ugt i64 %209, 2147483647
  %211 = add i64 %209, 9
  %212 = select i1 %210, i64 4611686018427387904, i64 %211
  %213 = call i8* @nish_alloc_struct(i64 %212)
  %214 = bitcast i8* %213 to i64*
  store i64 %209, i64* %214, align 8
  %215 = getelementptr inbounds i8, i8* %213, i64 8
  store i8* %215, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %216 = load i64, i64* %join.at, align 8
  %217 = icmp ult i64 %216, %190
  br i1 %217, label %join.part, label %join.end

join.part:
  %218 = load i8*, i8** %join.p, align 8
  %219 = icmp eq i64 %216, 0
  %220 = select i1 %219, i64 0, i64 %192
  %221 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %218, i8* %221, i64 %220, i1 false)
  %222 = getelementptr inbounds i8, i8* %218, i64 %220
  %223 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %188, i64 0, i32 2
  %224 = load i8*, i8** %223, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %225 = bitcast i8* %224 to i8**
  %226 = getelementptr inbounds i8*, i8** %225, i64 %216
  %227 = load i8*, i8** %226, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %228 = bitcast i8* %227 to i64*
  %229 = load i64, i64* %228, align 8
  %230 = getelementptr inbounds i8, i8* %227, i64 8
  %231 = icmp eq i64 %229, 1
  br i1 %231, label %join.byte, label %join.bulk

join.byte:
  %232 = load i8, i8* %230, align 1
  store i8 %232, i8* %222, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %222, i8* %230, i64 %229, i1 false)
  br label %join.next

join.next:
  %233 = getelementptr inbounds i8, i8* %222, i64 %229
  store i8* %233, i8** %join.p, align 8
  %234 = add i64 %216, 1
  store i64 %234, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %235 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %235, align 1
  call void @same(i8* %187, i8* %213, i8* bitcast ({ i64, [15 x i8] }* @.str.11 to i8*))
  %236 = load i8*, i8** %name.addr, align 8
  %237 = call i8* @nish_str_concat(i8* %236, i8* bitcast ({ i64, [18 x i8] }* @.str.12 to i8*))
  %238 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %239 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %238)
  %240 = load %struct.NodeStates*, %struct.NodeStates** %first.addr, align 8
  %241 = icmp eq %struct.NodeStates* %239, %240
  br i1 %241, label %land.rhs, label %land.end

land.rhs:
  %242 = load %struct.NodeStates*, %struct.NodeStates** %first.addr, align 8
  %243 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %242, i32 0, i32 0
  %244 = load %struct.Signal$bool*, %struct.Signal$bool** %243, align 8, !tbaa !25
  %245 = getelementptr inbounds %struct.Signal$bool, %struct.Signal$bool* %244, i32 0, i32 0
  %246 = load %struct.Ref$bool*, %struct.Ref$bool** %245, align 8, !tbaa !41
  %247 = call i1 @nish.Ref$bool.live(%struct.Ref$bool* %246)
  br label %land.end

land.end:
  %248 = phi i1 [ false, %join.end ], [ %247, %land.rhs ]
  call void @expect(i8* %237, i1 %248)
  %249 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %250 = call %struct.Signal$bool* @nish.signal$bool(%struct.Rt* %249, i1 false)
  store %struct.Signal$bool* %250, %struct.Signal$bool** %on.addr, align 8
  %251 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %252 = call %struct.Controls* @nish.makeControls(%struct.Ui* %251)
  %253 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %254 = call %struct.UiNode* @nish.Controls.checkbox(%struct.Controls* %252, %struct.Signal$bool* %253)
  store %struct.UiNode* %254, %struct.UiNode** %box.addr, align 8
  %255 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %256 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %255)
  %257 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %256, i32 200)
  %258 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %257, i32 100)
  %259 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %260 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %258, %struct.UiNode* %259)
  %261 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %262 = getelementptr inbounds %struct.Ui, %struct.Ui* %261, i32 0, i32 1
  %263 = load %struct.Dirty*, %struct.Dirty** %262, align 8, !tbaa !36
  call void @nish.Dirty.frame(%struct.Dirty* %263)
  %264 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %264, double 0x4000000000000000, double 0x4000000000000000)
  %265 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.release(%struct.Input* %265, double 0x4000000000000000, double 0x4000000000000000)
  %266 = load i8*, i8** %name.addr, align 8
  %267 = call i8* @nish_str_concat(i8* %266, i8* bitcast ({ i64, [24 x i8] }* @.str.13 to i8*))
  %268 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %269 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %268)
  call void @expect(i8* %267, i1 %269)
  %270 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %271 = call i1 @nish.Rt.close(%struct.Rt* %270)
  %272 = load %struct.NodeStates*, %struct.NodeStates** %first.addr, align 8
  %273 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %272, i32 0, i32 0
  %274 = load %struct.Signal$bool*, %struct.Signal$bool** %273, align 8, !tbaa !25
  %275 = getelementptr inbounds %struct.Signal$bool, %struct.Signal$bool* %274, i32 0, i32 0
  %276 = load %struct.Ref$bool*, %struct.Ref$bool** %275, align 8, !tbaa !41
  %277 = call i1 @nish.Ref$bool.live(%struct.Ref$bool* %276)
  %278 = xor i1 %277, true
  br i1 %278, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %279 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %280 = getelementptr inbounds %struct.Input, %struct.Input* %279, i32 0, i32 2
  %281 = load %struct.Focus*, %struct.Focus** %280, align 8, !tbaa !30
  %282 = getelementptr inbounds %struct.Focus, %struct.Focus* %281, i32 0, i32 1
  %283 = load %struct.Signal$i32*, %struct.Signal$i32** %282, align 8, !tbaa !32
  %284 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %283, i32 0, i32 0
  %285 = load %struct.Ref$i32*, %struct.Ref$i32** %284, align 8, !tbaa !43
  %286 = call i1 @nish.Ref$i32.live(%struct.Ref$i32* %285)
  %287 = xor i1 %286, true
  br label %land.end.1

land.end.1:
  %288 = phi i1 [ false, %land.end ], [ %287, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [35 x i8] }* @.str.14 to i8*), i1 %288)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @checkAll() #0 {
entry:
  %all.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [3 x i32], align 8
  %made.addr = alloca i32, align 4
  %forof.idx = alloca i64, align 8
  %asked.addr = alloca i32, align 4
  %forof.idx.1 = alloca i64, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 3, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !38
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 3, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !39
  %2 = bitcast [3 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 0, i32* %5, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 1, i32* %6, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 2, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %all.addr, align 8
  %8 = load %struct.nish_array*, %struct.nish_array** %all.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %9 = load i64, i64* %forof.idx, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !38
  %12 = icmp ult i64 %9, %11
  br i1 %12, label %forof.body, label %forof.end

forof.body:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = bitcast i8* %14 to i32*
  %16 = getelementptr inbounds i32, i32* %15, i64 %9
  %17 = load i32, i32* %16, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  store i32 %17, i32* %made.addr, align 4
  %18 = load %struct.nish_array*, %struct.nish_array** %all.addr, align 8
  store i64 0, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.cond.1:
  %19 = load i64, i64* %forof.idx.1, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !38
  %22 = icmp ult i64 %19, %21
  br i1 %22, label %forof.body.1, label %forof.end.1

forof.body.1:
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %25 = bitcast i8* %24 to i32*
  %26 = getelementptr inbounds i32, i32* %25, i64 %19
  %27 = load i32, i32* %26, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  store i32 %27, i32* %asked.addr, align 4
  %28 = load i32, i32* %made.addr, align 4
  %29 = load i32, i32* %asked.addr, align 4
  call void @checkWhoMade(i32 %28, i32 %29)
  br label %forof.inc.1

forof.inc.1:
  %30 = load i64, i64* %forof.idx.1, align 8
  %31 = add i64 %30, 1
  store i64 %31, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.end.1:
  br label %forof.inc

forof.inc:
  %32 = load i64, i64* %forof.idx, align 8
  %33 = add i64 %32, 1
  store i64 %33, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %0 = call i8* @nish_alloc_struct(i64 32)
  %1 = bitcast i8* %0 to %struct.Suite*
  call void @nish.Suite.constructor(%struct.Suite* %1, i8* bitcast ({ i64, [16 x i8] }* @.str.15 to i8*))
  store %struct.Suite* %1, %struct.Suite** %t.addr, align 8
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_SUITE, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = bitcast i8* %4 to %struct.Suite**
  %6 = getelementptr inbounds %struct.Suite*, %struct.Suite** %5, i64 0
  store %struct.Suite* %2, %struct.Suite** %6, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  call void @checkAll()
  %7 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %8 = call i32 @nish.Suite.done(%struct.Suite* %7)
  ret i32 %8
}

define internal void @$ref.0.fr1.$First.void.0(i32 noundef %$t, %struct.First* noundef nonnull align 8 dereferenceable(56) nocapture %$a0) #0 {
entry:
  switch i32 %$t, label %sw.default [
    i32 1, label %sw.case
  ]

sw.case:
  call void @makeTree(%struct.First* %$a0)
  ret void

sw.default:
  call void @askAll(%struct.First* %$a0)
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
attributes #7 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #8 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!46, !47, !48, !49, !50}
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
!15 = !{!"First", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !14, i64 40, !14, i64 48}
!16 = !{!15, !13, i64 0}
!17 = !{!15, !13, i64 16}
!18 = !{!15, !13, i64 24}
!19 = !{!15, !13, i64 32}
!20 = !{!15, !14, i64 40}
!21 = !{!15, !14, i64 48}
!22 = !{!15, !13, i64 8}
!23 = !{!"NodeStates", !13, i64 0, !13, i64 8, !13, i64 16}
!24 = !{!23, !13, i64 16}
!25 = !{!23, !13, i64 0}
!26 = !{!23, !13, i64 8}
!27 = !{!"i32", !6, i64 0}
!28 = !{!"i1", !6, i64 0}
!29 = !{!"Input", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !14, i64 40, !14, i64 48, !13, i64 56, !14, i64 64, !14, i64 72, !13, i64 80, !27, i64 88, !28, i64 92, !13, i64 96}
!30 = !{!29, !13, i64 16}
!31 = !{!"Focus", !13, i64 0, !13, i64 8, !13, i64 16, !27, i64 24, !27, i64 28, !27, i64 32, !27, i64 36, !27, i64 40, !13, i64 48, !13, i64 56, !13, i64 64}
!32 = !{!31, !13, i64 8}
!33 = !{!"UiNode", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !13, i64 64, !14, i64 72, !27, i64 80, !27, i64 84, !13, i64 88, !13, i64 96, !27, i64 104, !27, i64 108, !27, i64 112, !27, i64 116, !27, i64 120, !27, i64 124, !27, i64 128, !27, i64 132, !27, i64 136, !14, i64 144, !14, i64 152, !27, i64 160, !27, i64 164, !27, i64 168, !27, i64 172, !28, i64 176, !28, i64 177, !28, i64 178, !28, i64 179, !28, i64 180, !28, i64 181}
!34 = !{!33, !27, i64 160}
!35 = !{!"Ui", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !27, i64 64, !27, i64 68, !14, i64 72, !28, i64 80, !13, i64 88, !13, i64 96, !13, i64 104, !13, i64 112, !13, i64 120, !13, i64 128, !13, i64 136, !13, i64 144, !13, i64 152}
!36 = !{!35, !13, i64 8}
!37 = !{!33, !27, i64 132}
!38 = !{!9, !7, i64 0}
!39 = !{!9, !7, i64 8}
!40 = !{!"Signal$bool", !13, i64 0}
!41 = !{!40, !13, i64 0}
!42 = !{!"Signal$i32", !13, i64 0}
!43 = !{!42, !13, i64 0}
!44 = !{!"element i32", !6, i64 0}
!45 = !{!44, !44, i64 0}
!46 = !{i32 8, !"cf-protection-branch", i32 1}
!47 = !{i32 8, !"cf-protection-return", i32 1}
!48 = !{i32 8, !"branch-target-enforcement", i32 1}
!49 = !{i32 8, !"sign-return-address", i32 1}
!50 = !{i32 4, !"probe-stack", !"inline-asm"}
