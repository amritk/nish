%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.UiApp = type { %struct.Ui*, i32, %struct.Paint*, %struct.CpuPainter*, i32, i32, i32, i1 }
%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Layout*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.nish_array*, i32, i32, double, %struct.nish_array*, %struct.Ui* }
%struct.Dirty = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Layout*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, i32, i1, i1 }
%struct.Layout = type { i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Measured*, double, double, double, double, double, double, double, double, %struct.nish_array*, i32, i32, i32, i1, i1 }
%struct.Store$$Binding$i32 = type { %struct.Rt*, i32, %struct.Cells$$Binding$i32$i32*, %struct.Cells$$Binding$i32$f64*, %struct.Cells$$Binding$i32$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$f64 = type { %struct.Rt*, i32, %struct.Cells$$Binding$f64$i32*, %struct.Cells$$Binding$f64$f64*, %struct.Cells$$Binding$f64$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$bool = type { %struct.Rt*, i32, %struct.Cells$$Binding$bool$i32*, %struct.Cells$$Binding$bool$f64*, %struct.Cells$$Binding$bool$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$$TextBuf = type { %struct.Rt*, i32, %struct.Cells$$Binding$$TextBuf$i32*, %struct.Cells$$Binding$$TextBuf$f64*, %struct.Cells$$Binding$$TextBuf$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1, i1 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Bound = type { i32, %struct.Effect* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Cells$$Binding$$TextBuf$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$$TextBuf$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$$TextBuf$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$$TextBuf = type { %struct.UiNode*, i32, %struct.Ref$$TextBuf*, i1 }
%struct.Scope = type { %struct.Rt*, i32, i32 }
%struct.Text = type { %struct.Ref$$TextBuf* }
%struct.Cells$$Binding$bool$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$bool$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$bool$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$bool = type { %struct.UiNode*, i32, %struct.Ref$bool*, i1 }
%struct.TextureAtlas = type { i32, i32, i32, %struct.nish_array* }
%struct.SpriteBatch = type { %struct.Camera2D*, i1, i32, i32, i32 }
%struct.Camera2D = type { double, double, double, double, double, double }
%struct.Sprite = type { i32, double, double, double, double, double, double, double, double, double, double, double, double, double, double, double, double, double }
%struct.Cells$$Binding$f64$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$f64$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$f64$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$f64 = type { %struct.UiNode*, i32, %struct.Ref$f64*, i1 }
%struct.Cells$$Binding$i32$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$i32$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$i32$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$i32 = type { %struct.UiNode*, i32, %struct.Ref$i32*, i1 }
%struct.Frame = type { %struct.UiNode*, double, double, double, double, double, double, double, double, i32, i32, i32, i32, i1 }
%struct.Measured = type { double, double, double }
%struct.Paint = type { %struct.Ui*, %struct.DisplayList*, i32, i32, i32, i32, %struct.DisplayList*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Shape*, double, double, double, double, double, double, i32, i32, i32, i32 }
%struct.CpuPainter = type { %struct.Framebuffer*, i32, i32, %struct.nish_array*, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, i32, i32, %struct.nish_array*, i32, double, i32, i32, i32, i32, double, double, double, double, %struct.Round*, %struct.Round* }
%struct.Framebuffer = type { i32, i32, %struct.nish_array* }
%struct.Round = type { double, double, double, double, double, double, double, double, i32, i32 }
%struct.DisplayList = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.Picture = type { %struct.nish_array*, i32, i32 }
%struct.Shape = type { double, double, double, double, double, double, double, double }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.void.str = type { i1, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_storage_2_GFX_FRAME = external global %struct.nish_array, align 8
@nish_storage_1_GFX_FRAMEBUFFER = external global %struct.nish_array, align 8
@.str.0 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"with no window and no viewport nothing is presented\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"a viewport is presented in device pixels\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"with the node in it\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"and the backdrop around it\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"a frame that changed nothing presents the same picture\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"the backdrop can be set\00" }, align 8
@nish_storage_1_GFX_FRAMEBUFFER_WINDOW = external global %struct.nish_array, align 8
@.str.6 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"a viewport larger than the window is cut to it\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"a painter of its own is called in its place\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"and null brings the picture back, up to date\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"with no viewport the picture is as large as the window\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"a viewport with no area presents nothing\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"ui_app_present\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @nish.Rt.constructor(%struct.Rt* noundef nonnull noalias align 8 dereferenceable(288) nocapture) #3
declare void @nish.Rt.addColumns(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Rt.addStore(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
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
declare noundef i32 @nish.Rt.unlink(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare void @nish.Rt.unwatched(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare void @nish.Rt.purge(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare void @nish.Rt.propagate(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i1 noundef zeroext) #3
declare noundef zeroext i1 @nish.Rt.isReadThisRun(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #4
declare void @nish.Rt.shallowPropagate(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare void @nish.Rt.notify(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Rt.checkDirty(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Rt.callStore(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Rt.refresh(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare void @nish.Rt.runEffect(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare void @nish.Rt.settleDeps(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare void @nish.Rt.runHandler(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare void @nish.Rt.runBody(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare void @nish.Rt.flush(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #3
declare void @nish.Rt.begin(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #1
declare void @nish.Rt.end(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #3
declare noundef zeroext i1 @nish.Rt.track(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Rt.writable(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Rt.settle(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare void @nish.Rt.changed(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare void @nish.Rt.invalidate(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Rt.enterScope(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.leaveScope(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare void @nish.Rt.closeScopes(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Rt.dropClosed(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #3
declare void @nish.Rt.forgetOwner(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Rt.dispose(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Rt.disposeOwned(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare void @nish.Rt.freeOne(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef i32 @nish.Rt.room(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #2
declare noundef zeroext i1 @nish.Rt.close(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #3
declare void @nish.Suite.constructor(%struct.Suite* noundef nonnull noalias align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #1
declare noundef zeroext i1 @nish.Suite.pass(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #3
declare noundef zeroext i1 @nish.Suite.fail(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8 nocapture) #3
declare void @nish.Suite.skip(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #3
declare noundef zeroext i1 @nish.Suite.ok(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i1 noundef zeroext) #3
declare noundef zeroext i1 @nish.Suite.eqBool(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i1 noundef zeroext, i1 noundef zeroext) #3
declare noundef zeroext i1 @nish.Suite.eqI32(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Suite.eqI64(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i64 noundef, i64 noundef) #3
declare noundef zeroext i1 @nish.Suite.eqF64(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, double noundef, double noundef) #3
declare noundef zeroext i1 @nish.Suite.nearF64(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, double noundef, double noundef, double noundef) #3
declare noundef zeroext i1 @nish.Suite.eqStr(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8 nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #3
declare noundef zeroext i1 @nish.Suite.contains(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8 nocapture) #3
declare noundef zeroext i1 @nish.Suite.containsAll(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #3
declare noundef zeroext i1 @nish.Suite.eqLines(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #3
declare noundef i32 @nish.Suite.done(%struct.Suite* noundef nonnull readonly align 8 dereferenceable(32) nocapture) #3
declare void @nish.UiApp.constructor(%struct.UiApp* noundef nonnull noalias align 8 dereferenceable(48) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(96)) #3
declare noundef zeroext i1 @nish.UiApp.draw(%struct.UiApp* noundef nonnull align 8 dereferenceable(48) nocapture) #3
declare void @nish.UiApp.present(%struct.UiApp* noundef nonnull readonly align 8 dereferenceable(48) nocapture) #3
declare noundef nonnull align 8 dereferenceable(96) %struct.Ui* @nish.makeUi(%struct.Rt* noundef nonnull align 8 dereferenceable(288)) #3
declare void @nish.Ui.constructor(%struct.Ui* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), %struct.Ui* noundef align 8) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.Ui.row(%struct.Ui* noundef nonnull align 8 dereferenceable(96)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.Ui.column(%struct.Ui* noundef nonnull align 8 dereferenceable(96)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.Ui.text(%struct.Ui* noundef nonnull align 8 dereferenceable(96), i8* noundef nonnull noalias readonly align 8) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.Ui.image(%struct.Ui* noundef nonnull align 8 dereferenceable(96), i32 noundef, i32 noundef) #3
declare void @nish.Ui.viewport(%struct.Ui* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, double noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.Ui.make(%struct.Ui* noundef nonnull align 8 dereferenceable(96), i1 noundef zeroext) #3
declare void @nish.Dirty.constructor(%struct.Dirty* noundef nonnull noalias align 8 dereferenceable(80) nocapture, %struct.Layout* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef zeroext i1 @nish.Dirty.content(%struct.Dirty* noundef nonnull align 8 dereferenceable(80) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef zeroext i1 @nish.Dirty.size(%struct.Dirty* noundef nonnull align 8 dereferenceable(80) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef zeroext i1 @nish.Dirty.paint(%struct.Dirty* noundef nonnull align 8 dereferenceable(80) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #1
declare void @nish.Dirty.ask(%struct.Dirty* noundef nonnull align 8 dereferenceable(80) nocapture) #1
declare void @nish.Dirty.frame(%struct.Dirty* noundef nonnull align 8 dereferenceable(80) nocapture) #3
declare void @nish.Dirty.layout(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #3
declare void @nish.Dirty.repaint(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #3
declare void @nish.Layout.constructor(%struct.Layout* noundef nonnull noalias align 8 dereferenceable(160) nocapture) #1
declare noundef i32 @nish.Layout.add(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef) #1
declare noundef double @nish.Layout.length(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.put(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef i32 @nish.Layout.choice(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.choose(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isSeen(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isFixed(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #2
declare void @nish.Layout.resize(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #3
declare noundef double @nish.Layout.box(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Layout.forget(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #1
declare noundef zeroext i1 @nish.Layout.isLaidOut(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isDone(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #2
declare void @nish.Layout.begin(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture) #1
declare void @nish.Layout.run(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #3
declare noundef double @nish.Layout.got(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Layout.keep(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #1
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
declare noundef i32 @nish.Layout.alignOf(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #2
declare noundef zeroext i1 @nish.Layout.stretches(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(96) %struct.Frame* @nish.Layout.enter(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #1
declare void @nish.Layout.leave(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture) #1
declare noundef double @nish.Layout.widthIn(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef, double noundef) #1
declare noundef double @nish.Layout.fit(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef, double noundef) #1
declare noundef double @nish.Layout.byRatio(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.contentHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #1
declare noundef double @nish.Layout.heightAt(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef, double noundef, double noundef, i1 noundef zeroext) #1
declare void @nish.Layout.answerWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #1
declare void @nish.Layout.answerHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef, double noundef) #3
declare void @nish.Layout.drain(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture) #3
declare void @nish.Layout.advance(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #3
declare void @nish.Layout.ask(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, double noundef) #1
declare noundef double @nish.Layout.imageHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #2
declare noundef double @nish.Layout.imageWidth(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #2
declare void @nish.Layout.sumWidths(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #3
declare void @nish.Layout.sumColumns(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #3
declare noundef double @nish.Layout.share(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #1
declare noundef double @nish.Layout.givenHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i1 noundef zeroext) #2
declare void @nish.Layout.flow(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #3
declare noundef zeroext i1 @nish.Layout.sizeItems(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #3
declare noundef double @nish.Layout.itemWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #1
declare noundef zeroext i1 @nish.Layout.sizeItem(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #1
declare noundef double @nish.Layout.within(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.leastOf(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #1
declare noundef double @nish.Layout.lineLimit(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #2
declare void @nish.Layout.breakLines(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #3
declare void @nish.Layout.endLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Layout.lineEnd(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.flexLines(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #3
declare noundef zeroext i1 @nish.Layout.flexLine(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #3
declare noundef double @nish.Layout.weight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Layout.sizeAcross(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #3
declare noundef double @nish.Layout.itemHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #1
declare noundef zeroext i1 @nish.Layout.isOnBaseline(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Layout.isFirm(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i1 noundef zeroext) #2
declare void @nish.Layout.findShared(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #3
declare noundef double @nish.Layout.sizeLines(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #3
declare void @nish.Layout.spread(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef, double noundef, i32 noundef, i1 noundef zeroext) #1
declare void @nish.Layout.alignLines(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext, double noundef) #3
declare void @nish.Layout.alignMain(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #3
declare void @nish.Layout.alignCross(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #3
declare noundef double @nish.Layout.offset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, double noundef, i1 noundef zeroext) #0
declare void @nish.Layout.findBaseline(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #3
declare void @nish.Layout.settleAll(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #3
declare void @nish.Layout.settle(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef, double noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Layout.settleAbsolute(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #1
declare noundef double @nish.Layout.between(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.absoluteAt(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #1
declare void @nish.Layout.sizeTop(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare void @nish.Layout.snapAll(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #3
declare void @nish.Layout.snap(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #1
declare noundef double @nish.Layout.snapped(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, double noundef) #2
declare void @nish.Store$$Binding$i32.constructor(%struct.Store$$Binding$i32* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$i32.node(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$i32.computedI32(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$i32.computedF64(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$i32.computedBool(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$i32.computedStr(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$i32.spareText(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$i32.act(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$i32.effect(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$i32.handler(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$i32.mine(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$i32.repoint(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #3
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxI32(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #3
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxF64(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #3
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxBool(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #3
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxStr(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #3
declare noundef zeroext i1 @nish.Store$$Binding$i32.updateText(%struct.Store$$Binding$i32* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Binding$i32.update(%struct.Store$$Binding$i32* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare void @nish.Store$$Binding$f64.constructor(%struct.Store$$Binding$f64* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$f64.node(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$f64.computedI32(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$f64.computedF64(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$f64.computedBool(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$f64.computedStr(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$f64.spareText(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$f64.act(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$f64.effect(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$f64.handler(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$f64.mine(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$f64.repoint(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #3
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxI32(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #3
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxF64(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #3
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxBool(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #3
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxStr(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #3
declare noundef zeroext i1 @nish.Store$$Binding$f64.updateText(%struct.Store$$Binding$f64* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Binding$f64.update(%struct.Store$$Binding$f64* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare void @nish.Store$$Binding$bool.constructor(%struct.Store$$Binding$bool* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$bool.node(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$bool.computedI32(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$bool.computedF64(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$bool.computedBool(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$bool.computedStr(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$bool.spareText(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$bool.act(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$bool.effect(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$bool.handler(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$bool.mine(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$bool.repoint(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #3
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxI32(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #3
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxF64(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #3
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxBool(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #3
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxStr(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #3
declare noundef zeroext i1 @nish.Store$$Binding$bool.updateText(%struct.Store$$Binding$bool* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Binding$bool.update(%struct.Store$$Binding$bool* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare void @nish.Store$$Binding$$TextBuf.constructor(%struct.Store$$Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$$TextBuf.node(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$$TextBuf.computedI32(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$$TextBuf.computedF64(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$$TextBuf.computedBool(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$$TextBuf.computedStr(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$$TextBuf.spareText(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$$TextBuf.act(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$$TextBuf.effect(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$$TextBuf.handler(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.mine(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.repoint(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #3
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxI32(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #3
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxF64(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #3
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxBool(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #3
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxStr(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #3
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.updateText(%struct.Store$$Binding$$TextBuf* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.update(%struct.Store$$Binding$$TextBuf* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare void @nish.UiNode.constructor(%struct.UiNode* noundef nonnull noalias align 8 dereferenceable(128) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(96), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.flexCol(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.flexRowReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.flexColReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.flexNowrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.justifyStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.justifyBetween(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.justifyAround(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.justifyEvenly(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.itemsStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.contentEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.contentBetween(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.contentAround(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.contentEvenly(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.selfAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.selfStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.selfStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.selfEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.selfCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.selfBaseline(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.basisAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.width(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.widthAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.height(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.heightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.minWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.minWidthAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.minHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.minHeightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.maxWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.maxWidthNone(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.maxHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.maxHeightNone(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.paddingLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.paddingTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.paddingRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.paddingBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.border(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.borderLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.borderTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.borderRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.borderBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginLeftAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginTopAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginRightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginBottomAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.relative(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.left(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.leftAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.top(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.topAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.right(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.rightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bottomAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.fontSize(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.color(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.background(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #1
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.checked(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.pressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.text(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i8* noundef nonnull noalias readonly align 8) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.child(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.topmost(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #4
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindFlow(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindWrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindJustify(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindItems(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindContent(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindSelf(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindGrow(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindShrink(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBasis(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBasisPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMinWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMinWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMinHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMinHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMaxWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMaxWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMaxHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMaxHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindAspectRatio(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindGapX(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindGapY(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindPadding(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindPaddingLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindPaddingTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindPaddingRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindPaddingBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBorder(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBorderLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBorderTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBorderRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBorderBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMargin(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMarginLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMarginTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMarginRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMarginBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindAbsolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindFontSize(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindColor(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBackground(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindOpacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindChecked(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindPressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindI32(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindF64(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBool(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.take(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.isAbsolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #3
declare noundef zeroext i1 @nish.UiNode.put(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.own(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, double noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.either(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, double noundef, double noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.outer(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, i32 noundef, double noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.inner(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, i32 noundef, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.refuse(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #1
declare noundef zeroext i1 @nish.UiNode.follows(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i1 noundef zeroext) #1
declare void @nish.UiNode.hold(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16), i1 noundef zeroext) #3
declare void @nish.UiNode.showBytes(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #3
declare noundef zeroext i1 @nish.UiNode.isFixed(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #2
declare noundef double @nish.UiNode.x(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #2
declare noundef double @nish.UiNode.y(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #2
declare noundef double @nish.UiNode.w(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #2
declare noundef double @nish.UiNode.h(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #2
declare noundef i32 @nish.UiNode.glyphs(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #2
declare noundef i8 @nish.UiNode.glyph(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef) #2
declare noundef nonnull align 8 i8* @nish.UiNode.shown(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #3
declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #3
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #3
declare void @nish.TextBuf.constructor(%struct.TextBuf* noundef nonnull noalias align 8 dereferenceable(16) nocapture) #1
declare void @nish.TextBuf.clear(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.TextBuf.take(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #3
declare noundef zeroext i1 @nish.TextBuf.edited(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare void @nish.TextBuf.ensure(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.TextBuf.fits(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #3
declare void @nish.TextBuf.poke(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8 noundef) #1
declare void @nish.TextBuf.write(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8* noundef nonnull noalias readonly align 8) #3
declare void @nish.TextBuf.put(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i8 noundef) #3
declare void @nish.TextBuf.str(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8) #3
declare void @nish.TextBuf.i32(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #3
declare void @nish.TextBuf.f64(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, double noundef) #3
declare void @nish.TextBuf.text(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #3
declare noundef i8 @nish.TextBuf.byte(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #2
declare void @nish.TextBuf.shift(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.TextBuf.isEdge(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.TextBuf.splice(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #3
declare noundef nonnull align 8 i8* @nish.TextBuf.toStr(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.TextBuf.moveOut(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #1
declare void @nish.Bound.constructor(%struct.Bound* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16)) #1
declare void @nish.Ref$i32.constructor(%struct.Ref$i32* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Ref$i32.live(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef i32 @nish.Ref$i32.get(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef i32 @nish.Ref$i32.peek(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef zeroext i1 @nish.Ref$i32.dispose(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare void @nish.Ref$f64.constructor(%struct.Ref$f64* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Ref$f64.live(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef double @nish.Ref$f64.get(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef double @nish.Ref$f64.peek(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare { i1, i64, i64 } @nish.Ref$f64.read(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef zeroext i1 @nish.Ref$f64.dispose(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare void @nish.Ref$bool.constructor(%struct.Ref$bool* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Ref$bool.live(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef zeroext i1 @nish.Ref$bool.get(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef zeroext i1 @nish.Ref$bool.peek(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare { i1, i32, i32 } @nish.Ref$bool.read(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef zeroext i1 @nish.Ref$bool.dispose(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$$TextBuf$i32.make(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$i32.update(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$$TextBuf$f64.make(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$f64.update(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$$TextBuf$bool.make(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$bool.update(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #3
declare void @nish.Binding$$TextBuf.constructor(%struct.Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #1
declare void @nish.Scope.constructor(%struct.Scope* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288)) #1
declare noundef zeroext i1 @nish.Scope.enter(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.Scope.leave(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #3
declare noundef zeroext i1 @nish.Scope.dispose(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #3
declare void @nish.Text.constructor(%struct.Text* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i8* noundef nonnull noalias readonly align 8) #3
declare noundef zeroext i1 @nish.Text.splice(%struct.Text* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #3
declare noundef zeroext i1 @nish.Text.set(%struct.Text* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i8* noundef nonnull noalias readonly align 8) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Text.get(%struct.Text* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef zeroext i1 @nish.Text.dispose(%struct.Text* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$bool$i32.make(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$bool$i32.update(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$bool$f64.make(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$bool$f64.update(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$bool$bool.make(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Binding$bool$bool.update(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #3
declare void @nish.Binding$bool.constructor(%struct.Binding$bool* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #1
declare void @nish.TextureAtlas.constructor(%struct.TextureAtlas* noundef nonnull noalias align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.TextureAtlas.add(%struct.TextureAtlas* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.TextureAtlas.count(%struct.TextureAtlas* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef align 8 %struct.Sprite* @nish.TextureAtlas.sprite(%struct.TextureAtlas* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef) #1
declare void @nish.SpriteBatch.constructor(%struct.SpriteBatch* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Camera2D* noundef nonnull align 8 dereferenceable(48)) #1
declare void @nish.SpriteBatch.overlay(%struct.SpriteBatch* noundef nonnull align 8 dereferenceable(24) nocapture) #1
declare void @nish.SpriteBatch.clear(%struct.SpriteBatch* noundef nonnull readonly align 8 dereferenceable(24) nocapture, double noundef, double noundef, double noundef) #1
declare noundef zeroext i1 @nish.SpriteBatch.draw(%struct.SpriteBatch* noundef nonnull align 8 dereferenceable(24) nocapture, %struct.Sprite* noundef nonnull readonly align 8 dereferenceable(144) nocapture) #1
declare noundef zeroext i1 @nish.SpriteBatch.rect(%struct.SpriteBatch* noundef nonnull align 8 dereferenceable(24) nocapture, double noundef, double noundef, double noundef, double noundef, double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.SpriteBatch.end(%struct.SpriteBatch* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare void @nish.Camera2D.constructor(%struct.Camera2D* noundef nonnull noalias align 8 dereferenceable(48) nocapture, double noundef, double noundef) #1
declare noundef double @nish.Camera2D.worldX(%struct.Camera2D* noundef nonnull readonly align 8 dereferenceable(48) nocapture, double noundef, double noundef) #2
declare noundef double @nish.Camera2D.worldY(%struct.Camera2D* noundef nonnull readonly align 8 dereferenceable(48) nocapture, double noundef, double noundef) #2
declare void @nish.Sprite.constructor(%struct.Sprite* noundef nonnull noalias align 8 dereferenceable(144) nocapture, i32 noundef, double noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$f64$i32.make(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$f64$i32.update(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$f64$f64.make(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$f64$f64.update(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$f64$bool.make(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Binding$f64$bool.update(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #3
declare void @nish.Binding$f64.constructor(%struct.Binding$f64* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$i32$i32.make(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$i32$i32.update(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$i32$f64.make(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$i32$f64.update(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$i32$bool.make(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Binding$i32$bool.update(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #3
declare void @nish.Binding$i32.constructor(%struct.Binding$i32* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare void @nish.Frame.constructor(%struct.Frame* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #1
declare void @nish.Paint.constructor(%struct.Paint* noundef nonnull noalias align 8 dereferenceable(152) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(96)) #1
declare void @nish.Paint.update(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.Paint.damageLeft(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #2
declare noundef i32 @nish.Paint.damageTop(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #2
declare noundef i32 @nish.Paint.damageRight(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #2
declare noundef i32 @nish.Paint.damageBottom(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #2
declare void @nish.Paint.walk(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef) #3
declare noundef i32 @nish.Paint.spanStart(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #2
declare noundef i32 @nish.Paint.spanLength(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #2
declare noundef i32 @nish.Paint.side(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Paint.word(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Paint.setWord(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef align 8 %struct.UiNode* @nish.Paint.unstack(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture) #1
declare void @nish.Paint.span(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Paint.whole(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture) #3
declare void @nish.Paint.hurt(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture, double noundef, double noundef, double noundef, double noundef) #3
declare void @nish.Paint.hurtNode(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef) #3
declare void @nish.Paint.hurtTree(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare void @nish.Paint.begin(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture) #1
declare void @nish.Paint.restart(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture) #3
declare void @nish.Paint.reserve(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #3
declare void @nish.Paint.keep(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Paint.look(%struct.Paint* noundef nonnull readonly align 8 dereferenceable(152) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #1
declare void @nish.Paint.renew(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #3
declare void @nish.Paint.pack(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture) #3
declare void @nish.Paint.build(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #1
declare void @nish.Paint.reach(%struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.CpuPainter.constructor(%struct.CpuPainter* noundef nonnull noalias align 8 dereferenceable(152) nocapture) #3
declare noundef zeroext i1 @nish.CpuPainter.resize(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.CpuPainter.pixel(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.CpuPainter.limit(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.CpuPainter.clear(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef) #3
declare void @nish.CpuPainter.draw(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture) #3
declare void @nish.CpuPainter.repaint(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.Paint* noundef nonnull align 8 dereferenceable(152) nocapture) #3
declare void @nish.CpuPainter.unwind(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture) #1
declare void @nish.CpuPainter.run(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.CpuPainter.op(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare void @nish.CpuPainter.pushClip(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare void @nish.CpuPainter.popClip(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture) #1
declare void @nish.CpuPainter.pushOpacity(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, double noundef) #1
declare void @nish.CpuPainter.popOpacity(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture) #1
declare void @nish.CpuPainter.dye(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef) #1
declare void @nish.CpuPainter.bounds(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.CpuPainter.box(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef) #1
declare noundef double @nish.CpuPainter.through(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(152) nocapture, double noundef, double noundef) #4
declare void @nish.CpuPainter.blend(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef i32 @nish.CpuPainter.place(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.CpuPainter.solid(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.CpuPainter.drawFill(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare void @nish.CpuPainter.fillOuter(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(152) nocapture) #3
declare void @nish.CpuPainter.edge(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare void @nish.CpuPainter.drawBorder(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare void @nish.CpuPainter.side(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare void @nish.CpuPainter.drawGradient(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare void @nish.CpuPainter.between(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef, double noundef) #3
declare void @nish.CpuPainter.drawShadow(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare void @nish.CpuPainter.drawArc(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare void @nish.CpuPainter.drawGlyphs(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare noundef double @nish.CpuPainter.inkIn(%struct.CpuPainter* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef, double noundef, double noundef, double noundef) #2
declare void @nish.CpuPainter.drawImage(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare void @nish.CpuPainter.sample(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, double noundef, double noundef) #1
declare void @nish.CpuPainter.take(%struct.CpuPainter* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, double noundef, double noundef, double noundef) #1
declare void @nish.Framebuffer.constructor(%struct.Framebuffer* noundef nonnull noalias align 8 dereferenceable(16) nocapture) #1
declare noundef i32 @nish.Framebuffer.pixelWidth(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare noundef i32 @nish.Framebuffer.pixelHeight(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.Framebuffer.pixelData(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.nish_result.void.str* @nish.Framebuffer.tryResize(%struct.Framebuffer* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Framebuffer.set(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Framebuffer.get(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Framebuffer.fill(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #1
declare void @nish.Framebuffer.clear(%struct.Framebuffer* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare void @nish.Round.load(%struct.Round* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare void @nish.Round.inside(%struct.Round* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare noundef zeroext i1 @nish.Round.isEmpty(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare noundef zeroext i1 @nish.Round.isSharp(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare noundef double @nish.Round.coverage(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef, double noundef) #2
declare void @nish.Round.span(%struct.Round* noundef nonnull align 8 dereferenceable(72) nocapture, double noundef, i32 noundef, i32 noundef) #1
declare noundef double @nish.Round.leftAt(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef) #2
declare noundef double @nish.Round.rightAt(%struct.Round* noundef nonnull readonly align 8 dereferenceable(72) nocapture, double noundef) #2
declare void @nish.DisplayList.clear(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture) #1
declare noundef double @nish.DisplayList.num(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.DisplayList.colour(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.DisplayList.kind(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef align 8 %struct.Picture* @nish.DisplayList.picture(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef i8 @nish.DisplayList.byte(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare void @nish.DisplayList.fill(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, i32 noundef) #1
declare void @nish.DisplayList.border(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef, i32 noundef) #1
declare void @nish.DisplayList.gradient(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef) #1
declare noundef zeroext i1 @nish.DisplayList.stop(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, double noundef, i32 noundef) #1
declare void @nish.DisplayList.shadow(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, i32 noundef) #1
declare void @nish.DisplayList.arc(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, double noundef, double noundef, double noundef, double noundef, double noundef, double noundef, i32 noundef) #1
declare void @nish.DisplayList.glyphs(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, double noundef, double noundef, double noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8 nocapture) #3
declare void @nish.DisplayList.run(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, double noundef, double noundef, double noundef, i32 noundef) #1
declare void @nish.DisplayList.glyph(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, i8 noundef) #1
declare void @nish.DisplayList.image(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.Picture* noundef nonnull align 8 dereferenceable(16)) #1
declare void @nish.DisplayList.pushClip(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #1
declare void @nish.DisplayList.popClip(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture) #1
declare void @nish.DisplayList.pushOpacity(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, double noundef) #1
declare void @nish.DisplayList.popOpacity(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture) #1
declare void @nish.DisplayList.move(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #3
declare void @nish.DisplayList.append(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, %struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.DisplayList.same(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef, i32 noundef) #4
declare void @nish.DisplayList.cut(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.DisplayList.retype(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.DisplayList.put(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare void @nish.DisplayList.dye(%struct.DisplayList* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.DisplayList.add(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef i32 @nish.DisplayList.shape(%struct.DisplayList* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef, %struct.Shape* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #1
declare void @nish.Picture.constructor(%struct.Picture* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.place(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.round(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.corners(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #1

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

define hidden void @nothing(%struct.Ui* noundef nonnull readonly align 8 dereferenceable(96) nocapture %_ui) #0 {
entry:
  ret void
}

define internal void @start() #1 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_2_GFX_FRAME, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to double*
  %3 = getelementptr inbounds double, double* %2, i64 4
  store double 0x0000000000000000, double* %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_2_GFX_FRAME, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = bitcast i8* %5 to double*
  %7 = getelementptr inbounds double, double* %6, i64 5
  store double 0x0000000000000000, double* %7, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_1_GFX_FRAMEBUFFER, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = bitcast i8* %9 to i32*
  %11 = getelementptr inbounds i32, i32* %10, i64 0
  store i32 0, i32* %11, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  ret void
}

define internal noundef zeroext i1 @has(double noundef %width, double noundef %height) #2 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_2_GFX_FRAME, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to double*
  %3 = getelementptr inbounds double, double* %2, i64 4
  %4 = load double, double* %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %5 = fcmp oeq double %4, %width
  br i1 %5, label %land.rhs, label %land.end

land.rhs:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_2_GFX_FRAME, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = bitcast i8* %7 to double*
  %9 = getelementptr inbounds double, double* %8, i64 5
  %10 = load double, double* %9, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %11 = fcmp oeq double %10, %height
  br label %land.end

land.end:
  %12 = phi i1 [ false, %entry ], [ %11, %land.rhs ]
  ret i1 %12
}

define internal void @presents(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #3 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %app.addr = alloca %struct.UiApp*, align 8
  %UiApp.obj = alloca %struct.UiApp, align 8
  %dot.addr = alloca %struct.UiNode*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  store %struct.Ui* %2, %struct.Ui** %ui.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.UiApp.constructor(%struct.UiApp* %UiApp.obj, %struct.Ui* %3)
  store %struct.UiApp* %UiApp.obj, %struct.UiApp** %app.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %5 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %4)
  %6 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %5, i32 2)
  %7 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %6, i32 1)
  %8 = call %struct.UiNode* @nish.UiNode.background(%struct.UiNode* %7, i32 16711680)
  store %struct.UiNode* %8, %struct.UiNode** %dot.addr, align 8
  call void @start()
  %9 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %10 = call i1 @nish.UiApp.draw(%struct.UiApp* %9)
  %11 = call i1 @has(double 0x0000000000000000, double 0x0000000000000000)
  %12 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [52 x i8] }* @.str.0 to i8*), i1 %11)
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %13, i32 4, i32 3, double 0x4000000000000000)
  call void @start()
  %14 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %15 = call i1 @nish.UiApp.draw(%struct.UiApp* %14)
  %16 = call i1 @has(double 0x4020000000000000, double 0x4018000000000000)
  %17 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.1 to i8*), i1 %16)
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_1_GFX_FRAMEBUFFER, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = bitcast i8* %19 to i32*
  %21 = getelementptr inbounds i32, i32* %20, i64 0
  %22 = load i32, i32* %21, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %23 = icmp eq i32 %22, 16711680
  br i1 %23, label %land.rhs, label %land.end

land.rhs:
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_1_GFX_FRAMEBUFFER, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %26 = bitcast i8* %25 to i32*
  %27 = getelementptr inbounds i32, i32* %26, i64 11
  %28 = load i32, i32* %27, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %29 = icmp eq i32 %28, 16711680
  br label %land.end

land.end:
  %30 = phi i1 [ false, %entry ], [ %29, %land.rhs ]
  %31 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.2 to i8*), i1 %30)
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_1_GFX_FRAMEBUFFER, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %34 = bitcast i8* %33 to i32*
  %35 = getelementptr inbounds i32, i32* %34, i64 4
  %36 = load i32, i32* %35, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %37 = icmp eq i32 %36, 16777215
  br i1 %37, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_1_GFX_FRAMEBUFFER, i64 0, i32 2
  %39 = load i8*, i8** %38, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %40 = bitcast i8* %39 to i32*
  %41 = getelementptr inbounds i32, i32* %40, i64 16
  %42 = load i32, i32* %41, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %43 = icmp eq i32 %42, 16777215
  br label %land.end.1

land.end.1:
  %44 = phi i1 [ false, %land.end ], [ %43, %land.rhs.1 ]
  %45 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.3 to i8*), i1 %44)
  call void @start()
  %46 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %47 = call i1 @nish.UiApp.draw(%struct.UiApp* %46)
  %48 = call i1 @has(double 0x4020000000000000, double 0x4018000000000000)
  br i1 %48, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_1_GFX_FRAMEBUFFER, i64 0, i32 2
  %50 = load i8*, i8** %49, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %51 = bitcast i8* %50 to i32*
  %52 = getelementptr inbounds i32, i32* %51, i64 0
  %53 = load i32, i32* %52, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %54 = icmp eq i32 %53, 16711680
  br label %land.end.2

land.end.2:
  %55 = phi i1 [ false, %land.end.1 ], [ %54, %land.rhs.2 ]
  %56 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [55 x i8] }* @.str.4 to i8*), i1 %55)
  %57 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %58 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %57, i32 0, i32 2
  %59 = load %struct.Paint*, %struct.Paint** %58, align 8, !tbaa !19
  %60 = getelementptr inbounds %struct.Paint, %struct.Paint* %59, i32 0, i32 2
  store i32 1056816, i32* %60, align 4, !tbaa !22
  %61 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %62 = call i1 @nish.UiApp.draw(%struct.UiApp* %61)
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_1_GFX_FRAMEBUFFER, i64 0, i32 2
  %64 = load i8*, i8** %63, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %65 = bitcast i8* %64 to i32*
  %66 = getelementptr inbounds i32, i32* %65, i64 4
  %67 = load i32, i32* %66, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %68 = icmp eq i32 %67, 1056816
  %69 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.5 to i8*), i1 %68)
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_1_GFX_FRAMEBUFFER_WINDOW, i64 0, i32 2
  %71 = load i8*, i8** %70, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %72 = bitcast i8* %71 to i32*
  %73 = getelementptr inbounds i32, i32* %72, i64 0
  store i32 5, i32* %73, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_1_GFX_FRAMEBUFFER_WINDOW, i64 0, i32 2
  %75 = load i8*, i8** %74, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %76 = bitcast i8* %75 to i32*
  %77 = getelementptr inbounds i32, i32* %76, i64 1
  store i32 4, i32* %77, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  call void @start()
  %78 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %79 = call i1 @nish.UiApp.draw(%struct.UiApp* %78)
  %80 = call i1 @has(double 0x4014000000000000, double 0x4010000000000000)
  br i1 %80, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_1_GFX_FRAMEBUFFER, i64 0, i32 2
  %82 = load i8*, i8** %81, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %83 = bitcast i8* %82 to i32*
  %84 = getelementptr inbounds i32, i32* %83, i64 0
  %85 = load i32, i32* %84, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %86 = icmp eq i32 %85, 16711680
  br label %land.end.3

land.end.3:
  %87 = phi i1 [ false, %land.end.2 ], [ %86, %land.rhs.3 ]
  %88 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [47 x i8] }* @.str.6 to i8*), i1 %87)
  %89 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %90 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %89, i32 0, i32 1
  store i32 1, i32* %90, align 4, !tbaa !23
  call void @start()
  %91 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %92 = call i1 @nish.UiApp.draw(%struct.UiApp* %91)
  %93 = call i1 @has(double 0x0000000000000000, double 0x0000000000000000)
  %94 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [44 x i8] }* @.str.7 to i8*), i1 %93)
  %95 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %96 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %95, i32 0, i32 1
  store i32 0, i32* %96, align 4, !tbaa !23
  %97 = load %struct.UiNode*, %struct.UiNode** %dot.addr, align 8
  %98 = call %struct.UiNode* @nish.UiNode.background(%struct.UiNode* %97, i32 65280)
  %99 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %100 = call i1 @nish.UiApp.draw(%struct.UiApp* %99)
  %101 = call i1 @has(double 0x4014000000000000, double 0x4010000000000000)
  br i1 %101, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %102 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_1_GFX_FRAMEBUFFER, i64 0, i32 2
  %103 = load i8*, i8** %102, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %104 = bitcast i8* %103 to i32*
  %105 = getelementptr inbounds i32, i32* %104, i64 0
  %106 = load i32, i32* %105, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %107 = icmp eq i32 %106, 65280
  br label %land.end.4

land.end.4:
  %108 = phi i1 [ false, %land.end.3 ], [ %107, %land.rhs.4 ]
  %109 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [45 x i8] }* @.str.8 to i8*), i1 %108)
  ret void
}

define internal void @fills(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #3 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %app.addr = alloca %struct.UiApp*, align 8
  %UiApp.obj = alloca %struct.UiApp, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  store %struct.Ui* %2, %struct.Ui** %ui.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.UiApp.constructor(%struct.UiApp* %UiApp.obj, %struct.Ui* %3)
  store %struct.UiApp* %UiApp.obj, %struct.UiApp** %app.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %5 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %4)
  %6 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %5, i32 100)
  %7 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %6, i32 100)
  %8 = call %struct.UiNode* @nish.UiNode.background(%struct.UiNode* %7, i32 16711680)
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_1_GFX_FRAMEBUFFER_WINDOW, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %11 = bitcast i8* %10 to i32*
  %12 = getelementptr inbounds i32, i32* %11, i64 0
  store i32 7, i32* %12, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_1_GFX_FRAMEBUFFER_WINDOW, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = bitcast i8* %14 to i32*
  %16 = getelementptr inbounds i32, i32* %15, i64 1
  store i32 3, i32* %16, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  call void @start()
  %17 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %18 = call i1 @nish.UiApp.draw(%struct.UiApp* %17)
  %19 = call i1 @has(double 0x401C000000000000, double 0x4008000000000000)
  br i1 %19, label %land.rhs, label %land.end

land.rhs:
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_1_GFX_FRAMEBUFFER, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = bitcast i8* %21 to i32*
  %23 = getelementptr inbounds i32, i32* %22, i64 20
  %24 = load i32, i32* %23, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %25 = icmp eq i32 %24, 16711680
  br label %land.end

land.end:
  %26 = phi i1 [ false, %entry ], [ %25, %land.rhs ]
  %27 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [55 x i8] }* @.str.9 to i8*), i1 %26)
  %28 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %28, i32 0, i32 3, double 0x3FF0000000000000)
  call void @start()
  %29 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %30 = call i1 @nish.UiApp.draw(%struct.UiApp* %29)
  %31 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %31, i32 3, i32 0, double 0x3FF0000000000000)
  %32 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %33 = call i1 @nish.UiApp.draw(%struct.UiApp* %32)
  %34 = call i1 @has(double 0x0000000000000000, double 0x0000000000000000)
  %35 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.10 to i8*), i1 %34)
  ret void
}

define noundef i32 @nish_main() #3 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %Suite.obj = alloca %struct.Suite, align 8
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [15 x i8] }* @.str.11 to i8*))
  store %struct.Suite* %Suite.obj, %struct.Suite** %t.addr, align 8
  %0 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @presents(%struct.Suite* %0)
  %1 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @fills(%struct.Suite* %1)
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %3 = call i32 @nish.Suite.done(%struct.Suite* %2)
  ret i32 %3
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #3 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind "probe-stack"="inline-asm" }
attributes #4 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!24, !25, !26, !27, !28}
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
!11 = !{!"element double", !6, i64 0}
!12 = !{!11, !11, i64 0}
!13 = !{!"element i32", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{!"ptr", !6, i64 0}
!16 = !{!"i32", !6, i64 0}
!17 = !{!"i1", !6, i64 0}
!18 = !{!"UiApp", !15, i64 0, !16, i64 8, !15, i64 16, !15, i64 24, !16, i64 32, !16, i64 36, !16, i64 40, !17, i64 44}
!19 = !{!18, !15, i64 16}
!20 = !{!"double", !6, i64 0}
!21 = !{!"Paint", !15, i64 0, !15, i64 8, !16, i64 16, !16, i64 20, !16, i64 24, !16, i64 28, !15, i64 32, !15, i64 40, !15, i64 48, !15, i64 56, !15, i64 64, !15, i64 72, !15, i64 80, !20, i64 88, !20, i64 96, !20, i64 104, !20, i64 112, !20, i64 120, !20, i64 128, !16, i64 136, !16, i64 140, !16, i64 144, !16, i64 148}
!22 = !{!21, !16, i64 16}
!23 = !{!18, !16, i64 8}
!24 = !{i32 8, !"cf-protection-branch", i32 1}
!25 = !{i32 8, !"cf-protection-return", i32 1}
!26 = !{i32 8, !"branch-target-enforcement", i32 1}
!27 = !{i32 8, !"sign-return-address", i32 1}
!28 = !{i32 4, !"probe-stack", !"inline-asm"}
