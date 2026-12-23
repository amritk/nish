%struct.Log = type { %struct.nish_array* }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.TermEvent = type { i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i8*, i32, i32, i32, i32, %struct.nish_array*, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.UiApp = type { %struct.Ui*, i32, i32, i32, i32, i1 }
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.GfxInput = type { %struct.StepInput*, %struct.nish_array*, %struct.nish_array*, double, double, i32, i32, i32, i32, i1, i1 }
%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.Ui* }
%struct.Dirty = type { i32, i1, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$i32 = type { %struct.Rt*, i32, %struct.Cells$$Binding$i32$i32*, %struct.Cells$$Binding$i32$f64*, %struct.Cells$$Binding$i32$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$f64 = type { %struct.Rt*, i32, %struct.Cells$$Binding$f64$i32*, %struct.Cells$$Binding$f64$f64*, %struct.Cells$$Binding$f64$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$bool = type { %struct.Rt*, i32, %struct.Cells$$Binding$bool$i32*, %struct.Cells$$Binding$bool$f64*, %struct.Cells$$Binding$bool$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$$TextBuf = type { %struct.Rt*, i32, %struct.Cells$$Binding$$TextBuf$i32*, %struct.Cells$$Binding$$TextBuf$f64*, %struct.Cells$$Binding$$TextBuf$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Bound = type { i32, %struct.Effect* }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Cells$$Binding$$TextBuf$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$$TextBuf$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$$TextBuf$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$$TextBuf = type { %struct.UiNode*, i32, %struct.Ref$$TextBuf*, i1 }
%struct.KeyEvent = type { i32, i32 }
%struct.StepInput = type { %struct.nish_array*, %struct.KeyState* }
%struct.Screen = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i1, i1 }
%struct.Canvas = type { %struct.Screen*, i32, i32, %struct.nish_array* }
%struct.KeyState = type { double, double, double, %struct.nish_array*, %struct.nish_array*, i1, i1, i1 }
%struct.TermHeldKey = type { double, i32, i32, i32, i1 }
%struct.Cells$$Binding$bool$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$bool$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$bool$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$bool = type { %struct.UiNode*, i32, %struct.Ref$bool*, i1 }
%struct.GfxPad = type { i1, i32, { %struct.nish_array, [6 x double] } }
%struct.FrameClock = type { double, double, double, double, double, i32, i1 }
%struct.FrameScheduler = type { %struct.FrameClock*, i32, i1, i1 }
%struct.GfxTouch = type { i32, i1, i32, i32 }
%struct.Cells$$Binding$f64$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$f64$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$f64$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$f64 = type { %struct.UiNode*, i32, %struct.Ref$f64*, i1 }
%struct.Cells$$Binding$i32$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$i32$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$i32$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$i32 = type { %struct.UiNode*, i32, %struct.Ref$i32*, i1 }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_storage_0_APPS.data = global [1 x %struct.UiApp*] zeroinitializer, align 16
@nish_storage_0_APPS = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.UiApp*]* @nish_storage_0_APPS.data to i8*) }, align 8
@nish_storage_0_GAPS.data = global [1 x %struct.Signal$i32*] zeroinitializer, align 16
@nish_storage_0_GAPS = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Signal$i32*]* @nish_storage_0_GAPS.data to i8*) }, align 8
@nish_storage_0_LOGS.data = global [1 x %struct.Log*] zeroinitializer, align 16
@nish_storage_0_LOGS = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Log*]* @nish_storage_0_LOGS.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"key \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"mouse \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"down\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"up\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" of \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"focus\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"drew\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"refused\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"ui_app_events\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"with no onEvent the events are left for the program\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [59 x i8] } { i64 58, [59 x i8] c"each event once, oldest first, with the size they count in\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [62 x i8] } { i64 61, [62 x i8] c", mouse down 30 4 of 640x480, mouse up 40 4 of 640x480, focus\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"what they change is laid out in the same frame\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"so they ask for no other\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"and none is given twice\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"a frame with no events keeps no memory\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"a change after the frame asks again\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"an event cannot draw the frame it is in\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noundef zeroext i1 @nish.gfxTakeRedraw() #0
declare noundef zeroext i1 @nish.gfxPushInput(i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(64) %struct.GfxInput* @nish.gfxReadInput() #1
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
declare void @nish.UiApp.constructor(%struct.UiApp* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(56)) #0
declare noundef zeroext i1 @nish.UiApp.draw(%struct.UiApp* noundef nonnull align 8 dereferenceable(32) nocapture) #1
declare noundef nonnull align 8 dereferenceable(56) %struct.Ui* @nish.makeUi(%struct.Rt* noundef nonnull align 8 dereferenceable(288)) #1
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
declare void @nish.GfxInput.constructor(%struct.GfxInput* noundef nonnull noalias align 8 dereferenceable(64) nocapture) #0
declare noundef zeroext i1 @nish.GfxInput.isDown(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(64) nocapture, i32 noundef, i32 noundef) #2
declare noundef align 8 %struct.GfxPad* @nish.GfxInput.pad(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(64) nocapture, i32 noundef) #2
declare noundef align 8 %struct.GfxTouch* @nish.GfxInput.touch(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(64) nocapture, i32 noundef) #2
declare noundef i32 @nish.GfxInput.touchCount(%struct.GfxInput* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #3
declare void @nish.Ui.constructor(%struct.Ui* noundef nonnull noalias align 8 dereferenceable(56) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), %struct.Ui* noundef align 8) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.Ui.row(%struct.Ui* noundef nonnull align 8 dereferenceable(56)) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.Ui.column(%struct.Ui* noundef nonnull align 8 dereferenceable(56)) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.Ui.text(%struct.Ui* noundef nonnull align 8 dereferenceable(56), i8* noundef nonnull noalias readonly align 8) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.Ui.make(%struct.Ui* noundef nonnull align 8 dereferenceable(56), i1 noundef zeroext) #1
declare void @nish.Dirty.constructor(%struct.Dirty* noundef nonnull noalias align 8 dereferenceable(40) nocapture) #0
declare noundef zeroext i1 @nish.Dirty.content(%struct.Dirty* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(120)) #1
declare noundef zeroext i1 @nish.Dirty.size(%struct.Dirty* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(120)) #1
declare noundef zeroext i1 @nish.Dirty.paint(%struct.Dirty* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(120)) #0
declare void @nish.Dirty.ask(%struct.Dirty* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare void @nish.Dirty.frame(%struct.Dirty* noundef nonnull align 8 dereferenceable(40) nocapture) #1
declare void @nish.Dirty.layout(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #1
declare void @nish.Dirty.repaint(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #1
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
declare void @nish.UiNode.constructor(%struct.UiNode* noundef nonnull noalias align 8 dereferenceable(120) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(56), i1 noundef zeroext) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.width(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.height(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.flex(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.fontSize(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.color(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.background(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), double noundef) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.checked(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i1 noundef zeroext) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.pressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i1 noundef zeroext) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.text(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i8* noundef nonnull noalias readonly align 8) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.child(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.UiNode* noundef nonnull align 8 dereferenceable(120)) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.top(%struct.UiNode* noundef nonnull align 8 dereferenceable(120)) #3
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindPadding(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindFlex(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindFontSize(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindColor(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindBackground(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindOpacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindChecked(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindPressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindI32(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindBool(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.refuse(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef) #0
declare noundef zeroext i1 @nish.UiNode.follows(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i1 noundef zeroext) #0
declare void @nish.UiNode.hold(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16), i1 noundef zeroext) #1
declare void @nish.UiNode.showBytes(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.UiNode.isFixed(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(120) nocapture) #2
declare noundef nonnull align 8 i8* @nish.UiNode.shown(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(120) nocapture) #1
declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #0
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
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
declare void @nish.Bound.constructor(%struct.Bound* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16)) #0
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
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #0
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$$TextBuf$i32.make(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$i32.update(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$$TextBuf$f64.make(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$f64.update(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$$TextBuf$bool.make(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$bool.update(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare void @nish.Binding$$TextBuf.constructor(%struct.Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef, %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #0
declare void @nish.KeyEvent.constructor(%struct.KeyEvent* noundef nonnull noalias align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.StepInput.constructor(%struct.StepInput* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.KeyState* noundef nonnull align 8 dereferenceable(48)) #0
declare noundef zeroext i1 @nish.StepInput.isDown(%struct.StepInput* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Screen.constructor(%struct.Screen* noundef nonnull noalias align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #1
declare void @nish.Screen.resize(%struct.Screen* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Screen.clear(%struct.Screen* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef) #0
declare void @nish.Screen.invalidate(%struct.Screen* noundef nonnull readonly align 8 dereferenceable(88) nocapture) #0
declare void @nish.Screen.set(%struct.Screen* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Screen.text(%struct.Screen* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Screen.glyphAt(%struct.Screen* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Screen.put(%struct.Screen* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef) #0
declare void @nish.Screen.putDecimal(%struct.Screen* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef) #1
declare void @nish.Screen.putSyncMode(%struct.Screen* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef) #1
declare void @nish.Screen.putGlyph(%struct.Screen* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef) #0
declare void @nish.Screen.putDecimalAfter(%struct.Screen* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef) #1
declare void @nish.Screen.putColour(%struct.Screen* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Screen.colourKey(%struct.Screen* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef) #2
declare noundef nonnull align 8 i8* @nish.Screen.flush(%struct.Screen* noundef nonnull align 8 dereferenceable(88) nocapture) #1
declare void @nish.Canvas.constructor(%struct.Canvas* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Screen* noundef nonnull align 8 dereferenceable(88)) #0
declare void @nish.Canvas.clear(%struct.Canvas* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef) #1
declare noundef i32 @nish.Canvas.pixel(%struct.Canvas* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Canvas.setPixel(%struct.Canvas* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.Canvas.fillRect(%struct.Canvas* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.Canvas.line(%struct.Canvas* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Canvas.text(%struct.Canvas* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8, i32 noundef) #1
declare noundef i32 @nish.Canvas.upper(%struct.Canvas* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Canvas.lower(%struct.Canvas* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Canvas.paintCell(%struct.Canvas* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef) #0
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
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$bool$i32.make(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$bool$i32.update(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$bool$f64.make(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$bool$f64.update(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$bool$bool.make(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Cells$$Binding$bool$bool.update(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare void @nish.Binding$bool.constructor(%struct.Binding$bool* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare void @nish.GfxPad.constructor(%struct.GfxPad* noundef nonnull noalias align 8 dereferenceable(80) nocapture) #0
declare noundef zeroext i1 @nish.GfxPad.isDown(%struct.GfxPad* noundef nonnull readonly align 8 dereferenceable(80) nocapture, i32 noundef) #2
declare noundef double @nish.GfxPad.axis(%struct.GfxPad* noundef nonnull readonly align 8 dereferenceable(80) nocapture, i32 noundef) #2
declare void @nish.FrameClock.constructor(%struct.FrameClock* noundef nonnull noalias align 8 dereferenceable(48) nocapture, double noundef, i32 noundef) #0
declare noundef double @nish.FrameClock.interval(%struct.FrameClock* noundef nonnull readonly align 8 dereferenceable(48) nocapture) #2
declare noundef i32 @nish.FrameClock.advance(%struct.FrameClock* noundef nonnull align 8 dereferenceable(48) nocapture, double noundef) #1
declare void @nish.FrameClock.wake(%struct.FrameClock* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare void @nish.FrameScheduler.constructor(%struct.FrameScheduler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, double noundef, i32 noundef, i32 noundef) #0
declare void @nish.FrameScheduler.request(%struct.FrameScheduler* noundef nonnull align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.FrameScheduler.due(%struct.FrameScheduler* noundef nonnull align 8 dereferenceable(16) nocapture) #0
declare noundef i32 @nish.FrameScheduler.begin(%struct.FrameScheduler* noundef nonnull align 8 dereferenceable(16) nocapture, double noundef) #1
declare void @nish.GfxTouch.constructor(%struct.GfxTouch* noundef nonnull noalias align 8 dereferenceable(16) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$f64$i32.make(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$f64$i32.update(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$f64$f64.make(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$f64$f64.update(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$f64$bool.make(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Cells$$Binding$f64$bool.update(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare void @nish.Binding$f64.constructor(%struct.Binding$f64* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$i32$i32.make(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$i32$i32.update(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$i32$f64.make(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$i32$f64.update(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$i32$bool.make(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Cells$$Binding$i32$bool.update(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare void @nish.Binding$i32.constructor(%struct.Binding$i32* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #5 {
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

define internal void @tell(i8* noundef nonnull noalias readonly align 8 %s) #0 {
entry:
  %log.addr = alloca %struct.Log*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_LOGS, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Log**
  %3 = getelementptr inbounds %struct.Log*, %struct.Log** %2, i64 0
  %4 = load %struct.Log*, %struct.Log** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Log* %4, %struct.Log** %log.addr, align 8
  %5 = load %struct.Log*, %struct.Log** %log.addr, align 8
  %6 = icmp ne %struct.Log* %5, null
  br i1 %6, label %if.then, label %if.end

if.then:
  %7 = load %struct.Log*, %struct.Log** %log.addr, align 8
  %8 = getelementptr inbounds %struct.Log, %struct.Log* %7, i32 0, i32 0
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8, !tbaa !15
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !16
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %9, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %s, i8** %18, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !16
  %20 = trunc i64 %19 to i32
  br label %if.end

if.end:
  ret void
}

define hidden void @press(%struct.TermEvent* noundef nonnull readonly align 8 dereferenceable(80) nocapture %e) #1 {
entry:
  %gap.addr = alloca %struct.Signal$i32*, align 8
  %app.addr = alloca %struct.UiApp*, align 8
  %size.addr = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_GAPS, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Signal$i32**
  %3 = getelementptr inbounds %struct.Signal$i32*, %struct.Signal$i32** %2, i64 0
  %4 = load %struct.Signal$i32*, %struct.Signal$i32** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Signal$i32* %4, %struct.Signal$i32** %gap.addr, align 8
  %5 = getelementptr inbounds %struct.TermEvent, %struct.TermEvent* %e, i32 0, i32 0
  %6 = load i32, i32* %5, align 4, !tbaa !21
  %7 = icmp eq i32 %6, 1
  br i1 %7, label %if.then, label %if.else

if.then:
  %8 = getelementptr inbounds %struct.TermEvent, %struct.TermEvent* %e, i32 0, i32 1
  %9 = load i32, i32* %8, align 4, !tbaa !22
  %10 = call i8* @nish_str_from_i32(i32 %9)
  %11 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* %10)
  call void @tell(i8* %11)
  br label %if.end

if.else:
  %12 = getelementptr inbounds %struct.TermEvent, %struct.TermEvent* %e, i32 0, i32 0
  %13 = load i32, i32* %12, align 4, !tbaa !21
  %14 = icmp eq i32 %13, 2
  br i1 %14, label %if.then.1, label %if.else.1

if.then.1:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_APPS, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = bitcast i8* %16 to %struct.UiApp**
  %18 = getelementptr inbounds %struct.UiApp*, %struct.UiApp** %17, i64 0
  %19 = load %struct.UiApp*, %struct.UiApp** %18, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.UiApp* %19, %struct.UiApp** %app.addr, align 8
  %20 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %21 = icmp eq %struct.UiApp* %20, null
  br i1 %21, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %22 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %23 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %22, i32 0, i32 3
  %24 = load i32, i32* %23, align 4, !tbaa !24
  %25 = call i8* @nish_str_from_i32(i32 %24)
  %26 = call i8* @nish_str_concat(i8* %25, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %27 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %28 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %27, i32 0, i32 4
  %29 = load i32, i32* %28, align 4, !tbaa !25
  %30 = call i8* @nish_str_from_i32(i32 %29)
  %31 = call i8* @nish_str_concat(i8* %26, i8* %30)
  br label %cond.end

cond.end:
  %32 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.1 to i8*), %cond.true ], [ %31, %cond.false ]
  store i8* %32, i8** %size.addr, align 8
  %33 = getelementptr inbounds %struct.TermEvent, %struct.TermEvent* %e, i32 0, i32 4
  %34 = load i32, i32* %33, align 4, !tbaa !26
  %35 = icmp eq i32 %34, 1
  br i1 %35, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %36 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), %cond.true.1 ], [ bitcast ({ i64, [3 x i8] }* @.str.5 to i8*), %cond.false.1 ]
  %37 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.3 to i8*), i8* %36)
  %38 = call i8* @nish_str_concat(i8* %37, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  %39 = getelementptr inbounds %struct.TermEvent, %struct.TermEvent* %e, i32 0, i32 6
  %40 = load i32, i32* %39, align 4, !tbaa !27
  %41 = call i8* @nish_str_from_i32(i32 %40)
  %42 = call i8* @nish_str_concat(i8* %38, i8* %41)
  %43 = call i8* @nish_str_concat(i8* %42, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  %44 = getelementptr inbounds %struct.TermEvent, %struct.TermEvent* %e, i32 0, i32 7
  %45 = load i32, i32* %44, align 4, !tbaa !28
  %46 = call i8* @nish_str_from_i32(i32 %45)
  %47 = call i8* @nish_str_concat(i8* %43, i8* %46)
  %48 = call i8* @nish_str_concat(i8* %47, i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*))
  %49 = load i8*, i8** %size.addr, align 8
  %50 = call i8* @nish_str_concat(i8* %48, i8* %49)
  call void @tell(i8* %50)
  %51 = load %struct.Signal$i32*, %struct.Signal$i32** %gap.addr, align 8
  %52 = icmp ne %struct.Signal$i32* %51, null
  br i1 %52, label %if.then.2, label %if.end.2

if.then.2:
  %53 = load %struct.Signal$i32*, %struct.Signal$i32** %gap.addr, align 8
  %54 = getelementptr inbounds %struct.TermEvent, %struct.TermEvent* %e, i32 0, i32 6
  %55 = load i32, i32* %54, align 4, !tbaa !27
  %56 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %53, i32 %55)
  br label %if.end.2

if.end.2:
  br label %if.end.1

if.else.1:
  %57 = getelementptr inbounds %struct.TermEvent, %struct.TermEvent* %e, i32 0, i32 0
  %58 = load i32, i32* %57, align 4, !tbaa !21
  %59 = icmp eq i32 %58, 4
  br i1 %59, label %if.then.3, label %if.end.3

if.then.3:
  call void @tell(i8* bitcast ({ i64, [6 x i8] }* @.str.8 to i8*))
  br label %if.end.3

if.end.3:
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  ret void
}

define hidden void @nested(%struct.TermEvent* noundef nonnull readonly align 8 dereferenceable(80) nocapture %_e) #1 {
entry:
  %app.addr = alloca %struct.UiApp*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_APPS, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.UiApp**
  %3 = getelementptr inbounds %struct.UiApp*, %struct.UiApp** %2, i64 0
  %4 = load %struct.UiApp*, %struct.UiApp** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.UiApp* %4, %struct.UiApp** %app.addr, align 8
  %5 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %6 = icmp ne %struct.UiApp* %5, null
  br i1 %6, label %if.then, label %if.end

if.then:
  %7 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %8 = call i1 @nish.UiApp.draw(%struct.UiApp* %7)
  br i1 %8, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %9 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.9 to i8*), %cond.true ], [ bitcast ({ i64, [8 x i8] }* @.str.10 to i8*), %cond.false ]
  call void @tell(i8* %9)
  br label %if.end

if.end:
  ret void
}

define internal void @drawOften(%struct.UiApp* noundef nonnull align 8 dereferenceable(32) nocapture %app) #1 {
entry:
  %i.addr = alloca i32, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 1000
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = call i1 @nish.UiApp.draw(%struct.UiApp* %app)
  br label %for.inc

for.inc:
  %3 = load i32, i32* %i.addr, align 4
  %4 = add nsw i32 %3, 1
  store i32 %4, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define noundef i32 @nish_main() #1 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %Suite.obj = alloca %struct.Suite, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %app.addr = alloca %struct.UiApp*, align 8
  %gap.addr = alloca %struct.Signal$i32*, align 8
  %row.addr = alloca %struct.UiNode*, align 8
  %log.addr = alloca %struct.Log*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %before.addr = alloca i64, align 8
  %join.total.1 = alloca i64, align 8
  %join.at.1 = alloca i64, align 8
  %join.p.1 = alloca i8*, align 8
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [14 x i8] }* @.str.11 to i8*))
  store %struct.Suite* %Suite.obj, %struct.Suite** %t.addr, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Ui* @nish.makeUi(%struct.Rt* %2)
  store %struct.Ui* %3, %struct.Ui** %ui.addr, align 8
  %4 = call i8* @nish_alloc_struct(i64 32)
  %5 = bitcast i8* %4 to %struct.UiApp*
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.UiApp.constructor(%struct.UiApp* %5, %struct.Ui* %6)
  store %struct.UiApp* %5, %struct.UiApp** %app.addr, align 8
  %7 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %8 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %7, i32 1)
  store %struct.Signal$i32* %8, %struct.Signal$i32** %gap.addr, align 8
  %9 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %10 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %9)
  %11 = load %struct.Signal$i32*, %struct.Signal$i32** %gap.addr, align 8
  %12 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %11, i32 0, i32 0
  %13 = load %struct.Ref$i32*, %struct.Ref$i32** %12, align 8, !tbaa !30
  %14 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %10, %struct.Ref$i32* %13)
  store %struct.UiNode* %14, %struct.UiNode** %row.addr, align 8
  %15 = load %struct.Signal$i32*, %struct.Signal$i32** %gap.addr, align 8
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_GAPS, i64 0, i32 2
  %17 = load i8*, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = bitcast i8* %17 to %struct.Signal$i32**
  %19 = getelementptr inbounds %struct.Signal$i32*, %struct.Signal$i32** %18, i64 0
  store %struct.Signal$i32* %15, %struct.Signal$i32** %19, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %20 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_APPS, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %23 = bitcast i8* %22 to %struct.UiApp**
  %24 = getelementptr inbounds %struct.UiApp*, %struct.UiApp** %23, i64 0
  store %struct.UiApp* %20, %struct.UiApp** %24, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %25 = call i8* @nish_alloc_struct(i64 8)
  %26 = bitcast i8* %25 to %struct.Log*
  %27 = call i8* @nish_alloc_struct(i64 24)
  %28 = bitcast i8* %27 to %struct.nish_array*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  store i64 0, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !16
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  store i64 0, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  store i8* null, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %32 = getelementptr inbounds %struct.Log, %struct.Log* %26, i32 0, i32 0
  store %struct.nish_array* %28, %struct.nish_array** %32, align 8, !tbaa !15
  store %struct.Log* %26, %struct.Log** %log.addr, align 8
  %33 = load %struct.Log*, %struct.Log** %log.addr, align 8
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_LOGS, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %36 = bitcast i8* %35 to %struct.Log**
  %37 = getelementptr inbounds %struct.Log*, %struct.Log** %36, i64 0
  store %struct.Log* %33, %struct.Log** %37, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %38 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %39 = call i1 @nish.UiApp.draw(%struct.UiApp* %38)
  %40 = call i1 @nish.gfxTakeRedraw()
  %41 = call i1 @nish.gfxPushInput(i32 1, i32 7, i32 0, i32 0, i32 1, i32 0, i32 0)
  %42 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %43 = call i1 @nish.UiApp.draw(%struct.UiApp* %42)
  %44 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %45 = call %struct.GfxInput* @nish.gfxReadInput()
  %46 = getelementptr inbounds %struct.GfxInput, %struct.GfxInput* %45, i32 0, i32 0
  %47 = load %struct.StepInput*, %struct.StepInput** %46, align 8, !tbaa !33
  %48 = getelementptr inbounds %struct.StepInput, %struct.StepInput* %47, i32 0, i32 0
  %49 = load %struct.nish_array*, %struct.nish_array** %48, align 8, !tbaa !35
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 0
  %51 = load i64, i64* %50, align 8, !alias.scope !3, !noalias !4, !tbaa !16
  %52 = trunc i64 %51 to i32
  %53 = call i1 @nish.Suite.eqI32(%struct.Suite* %44, i8* bitcast ({ i64, [52 x i8] }* @.str.12 to i8*), i32 %52, i32 1)
  %54 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %55 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %54, i32 0, i32 2
  store i32 1, i32* %55, align 4, !tbaa !36
  %56 = call i1 @nish.gfxPushInput(i32 1, i32 7, i32 0, i32 0, i32 1, i32 0, i32 0)
  %57 = call i1 @nish.gfxPushInput(i32 2, i32 1, i32 0, i32 0, i32 1, i32 30, i32 4)
  %58 = call i1 @nish.gfxPushInput(i32 5, i32 0, i32 0, i32 0, i32 0, i32 640, i32 480)
  %59 = call i1 @nish.gfxPushInput(i32 2, i32 1, i32 0, i32 0, i32 3, i32 40, i32 4)
  %60 = call i1 @nish.gfxPushInput(i32 4, i32 1, i32 0, i32 0, i32 0, i32 0, i32 0)
  %61 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %62 = call i1 @nish.UiApp.draw(%struct.UiApp* %61)
  %63 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %64 = load %struct.Log*, %struct.Log** %log.addr, align 8
  %65 = getelementptr inbounds %struct.Log, %struct.Log* %64, i32 0, i32 0
  %66 = load %struct.nish_array*, %struct.nish_array** %65, align 8, !tbaa !15
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 0
  %68 = load i64, i64* %67, align 8, !alias.scope !3, !noalias !4, !tbaa !16
  %69 = bitcast i8* bitcast ({ i64, [3 x i8] }* @.str.14 to i8*) to i64*
  %70 = load i64, i64* %69, align 8
  %71 = sub i64 %68, 1
  %72 = mul i64 %70, %71
  %73 = icmp eq i64 %68, 0
  %74 = select i1 %73, i64 0, i64 %72
  store i64 %74, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %75 = load i64, i64* %join.at, align 8
  %76 = icmp ult i64 %75, %68
  br i1 %76, label %join.sum.body, label %join.copy

join.sum.body:
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 2
  %78 = load i8*, i8** %77, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %79 = bitcast i8* %78 to i8**
  %80 = getelementptr inbounds i8*, i8** %79, i64 %75
  %81 = load i8*, i8** %80, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %82 = load i64, i64* %join.total, align 8
  %83 = bitcast i8* %81 to i64*
  %84 = load i64, i64* %83, align 8
  %85 = add i64 %82, %84
  store i64 %85, i64* %join.total, align 8
  %86 = add i64 %75, 1
  store i64 %86, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %87 = load i64, i64* %join.total, align 8
  %88 = icmp ugt i64 %87, 2147483647
  %89 = add i64 %87, 9
  %90 = select i1 %88, i64 4611686018427387904, i64 %89
  %91 = call i8* @nish_alloc_struct(i64 %90)
  %92 = bitcast i8* %91 to i64*
  store i64 %87, i64* %92, align 8
  %93 = getelementptr inbounds i8, i8* %91, i64 8
  store i8* %93, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %94 = load i64, i64* %join.at, align 8
  %95 = icmp ult i64 %94, %68
  br i1 %95, label %join.part, label %join.end

join.part:
  %96 = load i8*, i8** %join.p, align 8
  %97 = icmp eq i64 %94, 0
  %98 = select i1 %97, i64 0, i64 %70
  %99 = getelementptr inbounds i8, i8* bitcast ({ i64, [3 x i8] }* @.str.14 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %96, i8* %99, i64 %98, i1 false)
  %100 = getelementptr inbounds i8, i8* %96, i64 %98
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 2
  %102 = load i8*, i8** %101, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %103 = bitcast i8* %102 to i8**
  %104 = getelementptr inbounds i8*, i8** %103, i64 %94
  %105 = load i8*, i8** %104, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %106 = bitcast i8* %105 to i64*
  %107 = load i64, i64* %106, align 8
  %108 = getelementptr inbounds i8, i8* %105, i64 8
  %109 = icmp eq i64 %107, 1
  br i1 %109, label %join.byte, label %join.bulk

join.byte:
  %110 = load i8, i8* %108, align 1
  store i8 %110, i8* %100, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %100, i8* %108, i64 %107, i1 false)
  br label %join.next

join.next:
  %111 = getelementptr inbounds i8, i8* %100, i64 %107
  store i8* %111, i8** %join.p, align 8
  %112 = add i64 %94, 1
  store i64 %112, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %113 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %113, align 1
  %114 = call i8* @nish_str_from_i32(i32 7)
  %115 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* %114)
  %116 = call i8* @nish_str_concat(i8* %115, i8* bitcast ({ i64, [62 x i8] }* @.str.15 to i8*))
  %117 = call i1 @nish.Suite.eqStr(%struct.Suite* %63, i8* bitcast ({ i64, [59 x i8] }* @.str.13 to i8*), i8* %91, i8* %116)
  %118 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %119 = load %struct.UiNode*, %struct.UiNode** %row.addr, align 8
  %120 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %119, i32 0, i32 11
  %121 = load i32, i32* %120, align 4, !tbaa !38
  %122 = icmp eq i32 %121, 40
  br i1 %122, label %land.rhs, label %land.end

land.rhs:
  %123 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %124 = getelementptr inbounds %struct.Ui, %struct.Ui* %123, i32 0, i32 1
  %125 = load %struct.Dirty*, %struct.Dirty** %124, align 8, !tbaa !40
  %126 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %125, i32 0, i32 4
  %127 = load %struct.nish_array*, %struct.nish_array** %126, align 8, !tbaa !42
  %128 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %127, i64 0, i32 0
  %129 = load i64, i64* %128, align 8, !alias.scope !3, !noalias !4, !tbaa !16
  %130 = trunc i64 %129 to i32
  %131 = icmp eq i32 %130, 1
  br label %land.end

land.end:
  %132 = phi i1 [ false, %join.end ], [ %131, %land.rhs ]
  %133 = call i1 @nish.Suite.ok(%struct.Suite* %118, i8* bitcast ({ i64, [47 x i8] }* @.str.16 to i8*), i1 %132)
  %134 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %135 = call i1 @nish.gfxTakeRedraw()
  %136 = xor i1 %135, true
  br i1 %136, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %137 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %138 = getelementptr inbounds %struct.Ui, %struct.Ui* %137, i32 0, i32 1
  %139 = load %struct.Dirty*, %struct.Dirty** %138, align 8, !tbaa !40
  %140 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %139, i32 0, i32 1
  %141 = load i1, i1* %140, align 1, !tbaa !43
  %142 = xor i1 %141, true
  br label %land.end.1

land.end.1:
  %143 = phi i1 [ false, %land.end ], [ %142, %land.rhs.1 ]
  %144 = call i1 @nish.Suite.ok(%struct.Suite* %134, i8* bitcast ({ i64, [25 x i8] }* @.str.17 to i8*), i1 %143)
  %145 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %146 = call i1 @nish.UiApp.draw(%struct.UiApp* %145)
  %147 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %148 = load %struct.Log*, %struct.Log** %log.addr, align 8
  %149 = getelementptr inbounds %struct.Log, %struct.Log* %148, i32 0, i32 0
  %150 = load %struct.nish_array*, %struct.nish_array** %149, align 8, !tbaa !15
  %151 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %150, i64 0, i32 0
  %152 = load i64, i64* %151, align 8, !alias.scope !3, !noalias !4, !tbaa !16
  %153 = trunc i64 %152 to i32
  %154 = call i1 @nish.Suite.eqI32(%struct.Suite* %147, i8* bitcast ({ i64, [24 x i8] }* @.str.18 to i8*), i32 %153, i32 4)
  %155 = call i64 @nish_arena_mark()
  store i64 %155, i64* %before.addr, align 8
  %156 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  call void @drawOften(%struct.UiApp* %156)
  %157 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %158 = call i64 @nish_arena_mark()
  %159 = load i64, i64* %before.addr, align 8
  %160 = icmp eq i64 %158, %159
  %161 = call i1 @nish.Suite.ok(%struct.Suite* %157, i8* bitcast ({ i64, [39 x i8] }* @.str.19 to i8*), i1 %160)
  %162 = load %struct.Signal$i32*, %struct.Signal$i32** %gap.addr, align 8
  %163 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %162, i32 5)
  %164 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %165 = call i1 @nish.gfxTakeRedraw()
  %166 = call i1 @nish.Suite.ok(%struct.Suite* %164, i8* bitcast ({ i64, [36 x i8] }* @.str.20 to i8*), i1 %165)
  %167 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %168 = getelementptr inbounds %struct.UiApp, %struct.UiApp* %167, i32 0, i32 2
  store i32 2, i32* %168, align 4, !tbaa !36
  %169 = load %struct.Log*, %struct.Log** %log.addr, align 8
  %170 = call i8* @nish_alloc_struct(i64 24)
  %171 = bitcast i8* %170 to %struct.nish_array*
  %172 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %171, i64 0, i32 0
  store i64 0, i64* %172, align 8, !alias.scope !3, !noalias !4, !tbaa !16
  %173 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %171, i64 0, i32 1
  store i64 0, i64* %173, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %174 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %171, i64 0, i32 2
  store i8* null, i8** %174, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %175 = getelementptr inbounds %struct.Log, %struct.Log* %169, i32 0, i32 0
  store %struct.nish_array* %171, %struct.nish_array** %175, align 8, !tbaa !15
  %176 = call i1 @nish.gfxPushInput(i32 4, i32 1, i32 0, i32 0, i32 0, i32 0, i32 0)
  %177 = load %struct.UiApp*, %struct.UiApp** %app.addr, align 8
  %178 = call i1 @nish.UiApp.draw(%struct.UiApp* %177)
  %179 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %180 = load %struct.Log*, %struct.Log** %log.addr, align 8
  %181 = getelementptr inbounds %struct.Log, %struct.Log* %180, i32 0, i32 0
  %182 = load %struct.nish_array*, %struct.nish_array** %181, align 8, !tbaa !15
  %183 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %182, i64 0, i32 0
  %184 = load i64, i64* %183, align 8, !alias.scope !3, !noalias !4, !tbaa !16
  %185 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.22 to i8*) to i64*
  %186 = load i64, i64* %185, align 8
  %187 = sub i64 %184, 1
  %188 = mul i64 %186, %187
  %189 = icmp eq i64 %184, 0
  %190 = select i1 %189, i64 0, i64 %188
  store i64 %190, i64* %join.total.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.sum.1

join.sum.1:
  %191 = load i64, i64* %join.at.1, align 8
  %192 = icmp ult i64 %191, %184
  br i1 %192, label %join.sum.body.1, label %join.copy.1

join.sum.body.1:
  %193 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %182, i64 0, i32 2
  %194 = load i8*, i8** %193, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %195 = bitcast i8* %194 to i8**
  %196 = getelementptr inbounds i8*, i8** %195, i64 %191
  %197 = load i8*, i8** %196, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %198 = load i64, i64* %join.total.1, align 8
  %199 = bitcast i8* %197 to i64*
  %200 = load i64, i64* %199, align 8
  %201 = add i64 %198, %200
  store i64 %201, i64* %join.total.1, align 8
  %202 = add i64 %191, 1
  store i64 %202, i64* %join.at.1, align 8
  br label %join.sum.1

join.copy.1:
  %203 = load i64, i64* %join.total.1, align 8
  %204 = icmp ugt i64 %203, 2147483647
  %205 = add i64 %203, 9
  %206 = select i1 %204, i64 4611686018427387904, i64 %205
  %207 = call i8* @nish_alloc_struct(i64 %206)
  %208 = bitcast i8* %207 to i64*
  store i64 %203, i64* %208, align 8
  %209 = getelementptr inbounds i8, i8* %207, i64 8
  store i8* %209, i8** %join.p.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.copy.body.1:
  %210 = load i64, i64* %join.at.1, align 8
  %211 = icmp ult i64 %210, %184
  br i1 %211, label %join.part.1, label %join.end.1

join.part.1:
  %212 = load i8*, i8** %join.p.1, align 8
  %213 = icmp eq i64 %210, 0
  %214 = select i1 %213, i64 0, i64 %186
  %215 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.22 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %212, i8* %215, i64 %214, i1 false)
  %216 = getelementptr inbounds i8, i8* %212, i64 %214
  %217 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %182, i64 0, i32 2
  %218 = load i8*, i8** %217, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %219 = bitcast i8* %218 to i8**
  %220 = getelementptr inbounds i8*, i8** %219, i64 %210
  %221 = load i8*, i8** %220, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %222 = bitcast i8* %221 to i64*
  %223 = load i64, i64* %222, align 8
  %224 = getelementptr inbounds i8, i8* %221, i64 8
  %225 = icmp eq i64 %223, 1
  br i1 %225, label %join.byte.1, label %join.bulk.1

join.byte.1:
  %226 = load i8, i8* %224, align 1
  store i8 %226, i8* %216, align 1
  br label %join.next.1

join.bulk.1:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %216, i8* %224, i64 %223, i1 false)
  br label %join.next.1

join.next.1:
  %227 = getelementptr inbounds i8, i8* %216, i64 %223
  store i8* %227, i8** %join.p.1, align 8
  %228 = add i64 %210, 1
  store i64 %228, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.end.1:
  %229 = load i8*, i8** %join.p.1, align 8
  store i8 0, i8* %229, align 1
  %230 = call i1 @nish.Suite.eqStr(%struct.Suite* %179, i8* bitcast ({ i64, [40 x i8] }* @.str.21 to i8*), i8* %207, i8* bitcast ({ i64, [8 x i8] }* @.str.10 to i8*))
  %231 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %232 = call i32 @nish.Suite.done(%struct.Suite* %231)
  ret i32 %232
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
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
!13 = !{!"ptr", !6, i64 0}
!14 = !{!"Log", !13, i64 0}
!15 = !{!14, !13, i64 0}
!16 = !{!9, !7, i64 0}
!17 = !{!9, !7, i64 8}
!18 = !{!"i32", !6, i64 0}
!19 = !{!"i1", !6, i64 0}
!20 = !{!"TermEvent", !18, i64 0, !18, i64 4, !18, i64 8, !18, i64 12, !18, i64 16, !18, i64 20, !18, i64 24, !18, i64 28, !18, i64 32, !18, i64 36, !13, i64 40, !18, i64 48, !18, i64 52, !18, i64 56, !18, i64 60, !13, i64 64, !19, i64 72}
!21 = !{!20, !18, i64 0}
!22 = !{!20, !18, i64 4}
!23 = !{!"UiApp", !13, i64 0, !18, i64 8, !18, i64 12, !18, i64 16, !18, i64 20, !19, i64 24}
!24 = !{!23, !18, i64 16}
!25 = !{!23, !18, i64 20}
!26 = !{!20, !18, i64 16}
!27 = !{!20, !18, i64 24}
!28 = !{!20, !18, i64 28}
!29 = !{!"Signal$i32", !13, i64 0}
!30 = !{!29, !13, i64 0}
!31 = !{!"double", !6, i64 0}
!32 = !{!"GfxInput", !13, i64 0, !13, i64 8, !13, i64 16, !31, i64 24, !31, i64 32, !18, i64 40, !18, i64 44, !18, i64 48, !18, i64 52, !19, i64 56, !19, i64 57}
!33 = !{!32, !13, i64 0}
!34 = !{!"StepInput", !13, i64 0, !13, i64 8}
!35 = !{!34, !13, i64 0}
!36 = !{!23, !18, i64 12}
!37 = !{!"UiNode", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !31, i64 64, !18, i64 72, !18, i64 76, !18, i64 80, !18, i64 84, !18, i64 88, !18, i64 92, !18, i64 96, !18, i64 100, !18, i64 104, !18, i64 108, !19, i64 112, !19, i64 113, !19, i64 114}
!38 = !{!37, !18, i64 80}
!39 = !{!"Ui", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48}
!40 = !{!39, !13, i64 8}
!41 = !{!"Dirty", !18, i64 0, !19, i64 4, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32}
!42 = !{!41, !13, i64 24}
!43 = !{!41, !19, i64 4}
!44 = !{i32 8, !"cf-protection-branch", i32 1}
!45 = !{i32 8, !"cf-protection-return", i32 1}
!46 = !{i32 8, !"branch-target-enforcement", i32 1}
!47 = !{i32 8, !"sign-return-address", i32 1}
!48 = !{i32 4, !"probe-stack", !"inline-asm"}
