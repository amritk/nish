%struct.Row = type { %struct.Text*, %struct.Signal$i32*, %struct.Ref$$TextBuf*, i32, i32 }
%struct.App = type { %struct.Store$$Row* }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Text = type { %struct.Ref$$TextBuf*, i32 }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Store$$Row = type { %struct.Rt*, i32, %struct.Cells$$Row$i32*, %struct.Cells$$Row$f64*, %struct.Cells$$Row$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Row$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Row$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Row$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.i32.i32 = type { i1, i32, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_storage_0_APP.data = global [1 x %struct.App*] zeroinitializer, align 16
@nish_storage_0_APP = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.App*]* @nish_storage_0_APP.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"/proc/self/status\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"VmHWM:\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"milk\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" of \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"signals_strings\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"bread and butter\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"the peak is read wherever Linux gives it\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [61 x i8] } { i64 60, [61 x i8] c"a string computed written a million times stays inside 1 MiB\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"and its effect saw every one\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"and its last text\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"jam\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"a text edited a million times stays inside 1 MiB\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"and its effect saw every edit\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"an f64 written a million times stays inside 1 MiB\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"and wrote its digits\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"333333\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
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
declare void @nish.Text.constructor(%struct.Text* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i8* noundef nonnull noalias readonly align 8) #0
declare noundef zeroext i1 @nish.Text.splice(%struct.Text* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare noundef zeroext i1 @nish.Text.spliceBytes(%struct.Text* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Text.wrote(%struct.Text* noundef nonnull align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Text.set(%struct.Text* noundef nonnull align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Text.get(%struct.Text* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Text.dispose(%struct.Text* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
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
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$i32* @nish.signal$i32(%struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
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
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Store$$Row.constructor(%struct.Store$$Row* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.Store$$Row.node(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Row.computedI32(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Row.computedF64(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Row.computedBool(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Row.computedStr(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Row.spareText(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Store$$Row.act(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Row.effect(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Row.handler(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Row.mine(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Row.repoint(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Row* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Row.setCtxI32(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Row.setCtxF64(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Row.setCtxBool(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Row.setCtxStr(%struct.Store$$Row* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Row.updateText(%struct.Store$$Row* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Row.update(%struct.Store$$Row* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Row$i32.make(%struct.Cells$$Row$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Row$i32.update(%struct.Cells$$Row$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Row$f64.make(%struct.Cells$$Row$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Row$f64.update(%struct.Cells$$Row$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Row$bool.make(%struct.Cells$$Row$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Row* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Row$bool.update(%struct.Cells$$Row$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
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
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #6
declare noundef i32 @nish_file_open(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_file_read_at(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef, i64 noundef, i64 noundef) #0
declare void @nish_panic_index(i64 noundef, i64 noundef) #7
declare extern_weak void @nish_panic_overflow(i32 noundef) #7
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #1
declare { i64, i1 } @llvm.sadd.with.overflow.i64(i64, i64) #1
declare { i64, i1 } @llvm.ssub.with.overflow.i64(i64, i64) #1
declare { i64, i1 } @llvm.smul.with.overflow.i64(i64, i64) #1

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

define internal noundef i64 @peakKb() #0 {
entry:
  %fd.addr = alloca i32, align 4
  %buf.addr = alloca %struct.nish_array*, align 8
  %got.addr = alloca i32, align 4
  %field.addr = alloca i8*, align 8
  %at.addr = alloca i32, align 4
  %same.addr = alloca i1, align 1
  %j.addr = alloca i32, align 4
  %kb.addr = alloca i64, align 8
  %k.addr = alloca i32, align 4
  %c.addr = alloca i32, align 4
  %0 = call i32 @nish_file_open(i8* bitcast ({ i64, [18 x i8] }* @.str.0 to i8*))
  %1 = call i8* @nish_alloc_struct(i64 12)
  %2 = bitcast i8* %1 to %struct.nish_result.i32.i32*
  %3 = icmp sge i32 %0, 0
  %4 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 0
  store i1 %3, i1* %4, align 1
  %5 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 1
  store i32 %0, i32* %5, align 4
  %6 = sub i32 0, %0
  %7 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  br i1 %9, label %res.ok, label %res.alt

res.ok:
  %10 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 1
  %11 = load i32, i32* %10, align 4
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %12 = phi i32 [ %11, %res.ok ], [ -1, %res.alt ]
  store i32 %12, i32* %fd.addr, align 4
  %13 = call i8* @nish_alloc_struct(i64 24)
  %14 = bitcast i8* %13 to %struct.nish_array*
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  store i64 8192, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 1
  store i64 8192, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %17 = call i8* @nish_alloc_struct(i64 8192)
  call void @llvm.memset.p0i8.i64(i8* align 8 %17, i8 0, i64 8192, i1 false), !alias.scope !4, !noalias !3
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  store i8* %17, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %14, %struct.nish_array** %buf.addr, align 8
  %19 = load i32, i32* %fd.addr, align 4
  %20 = icmp slt i32 %19, 0
  br i1 %20, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %21 = load i32, i32* %fd.addr, align 4
  %22 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %23 = call i32 @nish_file_read_at(i32 %21, %struct.nish_array* %22, i64 0, i64 8192, i64 0)
  %24 = call i8* @nish_alloc_struct(i64 12)
  %25 = bitcast i8* %24 to %struct.nish_result.i32.i32*
  %26 = icmp sge i32 %23, 0
  %27 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %25, i32 0, i32 0
  store i1 %26, i1* %27, align 1
  %28 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %25, i32 0, i32 1
  store i32 %23, i32* %28, align 4
  %29 = sub i32 0, %23
  %30 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %25, i32 0, i32 2
  store i32 %29, i32* %30, align 4
  %31 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %25, i32 0, i32 0
  %32 = load i1, i1* %31, align 1
  br i1 %32, label %res.ok.1, label %res.alt.1

res.ok.1:
  %33 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %25, i32 0, i32 1
  %34 = load i32, i32* %33, align 4
  br label %res.end.1

res.alt.1:
  br label %res.end.1

res.end.1:
  %35 = phi i32 [ %34, %res.ok.1 ], [ 0, %res.alt.1 ]
  br label %cond.end

cond.end:
  %36 = phi i32 [ 0, %cond.true ], [ %35, %res.end.1 ]
  store i32 %36, i32* %got.addr, align 4
  store i8* bitcast ({ i64, [7 x i8] }* @.str.1 to i8*), i8** %field.addr, align 8
  store i32 0, i32* %at.addr, align 4
  %37 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 0
  %39 = load i64, i64* %38, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 2
  %41 = load i8*, i8** %40, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %42 = load i32, i32* %at.addr, align 4
  %43 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %42, i32 6)
  %44 = extractvalue { i32, i1 } %43, 0
  %45 = extractvalue { i32, i1 } %43, 1
  br i1 %45, label %ovf.fail, label %ovf.ok

ovf.ok:
  %46 = load i32, i32* %got.addr, align 4
  %47 = icmp slt i32 %44, %46
  br i1 %47, label %land.rhs, label %land.end

land.rhs:
  %48 = load i32, i32* %at.addr, align 4
  %49 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %48, i32 6)
  %50 = extractvalue { i32, i1 } %49, 0
  %51 = extractvalue { i32, i1 } %49, 1
  br i1 %51, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %52 = trunc i64 %39 to i32
  %53 = icmp slt i32 %50, %52
  br label %land.end

land.end:
  %54 = phi i1 [ false, %ovf.ok ], [ %53, %ovf.ok.1 ]
  br i1 %54, label %for.body, label %for.end

for.body:
  store i1 true, i1* %same.addr, align 1
  store i32 0, i32* %j.addr, align 4
  %55 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 0
  %57 = load i64, i64* %56, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 2
  %59 = load i8*, i8** %58, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond.1

for.cond.1:
  %60 = load i32, i32* %j.addr, align 4
  %61 = icmp slt i32 %60, 6
  br i1 %61, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %62 = load i32, i32* %j.addr, align 4
  %63 = load i8*, i8** %field.addr, align 8
  %64 = bitcast i8* %63 to i64*
  %65 = load i64, i64* %64, align 8
  %66 = trunc i64 %65 to i32
  %67 = icmp slt i32 %62, %66
  br label %land.end.2

land.end.2:
  %68 = phi i1 [ false, %for.cond.1 ], [ %67, %land.rhs.2 ]
  br i1 %68, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %69 = load i1, i1* %same.addr, align 1
  br label %land.end.1

land.end.1:
  %70 = phi i1 [ false, %land.end.2 ], [ %69, %land.rhs.1 ]
  br i1 %70, label %for.body.1, label %for.end.1

for.body.1:
  %71 = load i32, i32* %at.addr, align 4
  %72 = load i32, i32* %j.addr, align 4
  %73 = add nsw i32 %71, %72
  %74 = sext i32 %73 to i64
  %75 = icmp ult i64 %74, %57
  br i1 %75, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %74, i64 %57)
  unreachable

bounds.ok:
  %76 = bitcast i8* %59 to i8*
  %77 = getelementptr inbounds i8, i8* %76, i64 %74
  %78 = load i8, i8* %77, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %79 = zext i8 %78 to i32
  %80 = load i8*, i8** %field.addr, align 8
  %81 = load i32, i32* %j.addr, align 4
  %82 = sext i32 %81 to i64
  %83 = getelementptr inbounds i8, i8* %80, i64 8
  %84 = getelementptr inbounds i8, i8* %83, i64 %82
  %85 = load i8, i8* %84, align 1
  %86 = zext i8 %85 to i32
  %87 = icmp eq i32 %79, %86
  store i1 %87, i1* %same.addr, align 1
  br label %for.inc.1

for.inc.1:
  %88 = load i32, i32* %j.addr, align 4
  %89 = add nsw i32 %88, 1
  store i32 %89, i32* %j.addr, align 4
  br label %for.cond.1

for.end.1:
  %90 = load i1, i1* %same.addr, align 1
  br i1 %90, label %if.then, label %if.end

if.then:
  store i64 0, i64* %kb.addr, align 8
  %91 = load i32, i32* %at.addr, align 4
  %92 = add nsw i32 %91, 6
  store i32 %92, i32* %k.addr, align 4
  %93 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %94 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %93, i64 0, i32 0
  %95 = load i64, i64* %94, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %96 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %93, i64 0, i32 2
  %97 = load i8*, i8** %96, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond.2

for.cond.2:
  %98 = load i32, i32* %k.addr, align 4
  %99 = load i32, i32* %got.addr, align 4
  %100 = icmp slt i32 %98, %99
  br i1 %100, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %101 = load i32, i32* %k.addr, align 4
  %102 = trunc i64 %95 to i32
  %103 = icmp slt i32 %101, %102
  br label %land.end.3

land.end.3:
  %104 = phi i1 [ false, %for.cond.2 ], [ %103, %land.rhs.3 ]
  br i1 %104, label %for.body.2, label %for.end.2

for.body.2:
  %105 = load i32, i32* %k.addr, align 4
  %106 = sext i32 %105 to i64
  %107 = bitcast i8* %97 to i8*
  %108 = getelementptr inbounds i8, i8* %107, i64 %106
  %109 = load i8, i8* %108, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %110 = zext i8 %109 to i32
  store i32 %110, i32* %c.addr, align 4
  %111 = load i32, i32* %c.addr, align 4
  %112 = icmp sge i32 %111, 48
  br i1 %112, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %113 = load i32, i32* %c.addr, align 4
  %114 = icmp sle i32 %113, 57
  br label %land.end.5

land.end.5:
  %115 = phi i1 [ false, %for.body.2 ], [ %114, %land.rhs.5 ]
  br i1 %115, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %116 = load i64, i64* %kb.addr, align 8
  %117 = icmp slt i64 %116, 1000000000
  br label %land.end.4

land.end.4:
  %118 = phi i1 [ false, %land.end.5 ], [ %117, %land.rhs.4 ]
  br i1 %118, label %if.then.1, label %if.else

if.then.1:
  %119 = load i64, i64* %kb.addr, align 8
  %120 = call { i64, i1 } @llvm.smul.with.overflow.i64(i64 %119, i64 10)
  %121 = extractvalue { i64, i1 } %120, 0
  %122 = extractvalue { i64, i1 } %120, 1
  br i1 %122, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %123 = load i32, i32* %c.addr, align 4
  %124 = sub nsw i32 %123, 48
  %125 = sext i32 %124 to i64
  %126 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %121, i64 %125)
  %127 = extractvalue { i64, i1 } %126, 0
  %128 = extractvalue { i64, i1 } %126, 1
  br i1 %128, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  store i64 %127, i64* %kb.addr, align 8
  br label %if.end.1

if.else:
  %129 = load i64, i64* %kb.addr, align 8
  %130 = icmp sgt i64 %129, 0
  br i1 %130, label %if.then.2, label %if.end.2

if.then.2:
  %131 = load i64, i64* %kb.addr, align 8
  ret i64 %131

if.end.2:
  br label %if.end.1

if.end.1:
  br label %for.inc.2

for.inc.2:
  %132 = load i32, i32* %k.addr, align 4
  %133 = add nsw i32 %132, 1
  store i32 %133, i32* %k.addr, align 4
  br label %for.cond.2

for.end.2:
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %134 = load i32, i32* %at.addr, align 4
  %135 = add nsw i32 %134, 1
  store i32 %135, i32* %at.addr, align 4
  br label %for.cond

for.end:
  ret i64 -1

ovf.fail:
  %ovf.op = phi i32 [ 0, %for.cond ], [ 0, %land.rhs ], [ 2, %if.then.1 ], [ 0, %ovf.ok.2 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal void @Row.constructor(%struct.Row* noundef nonnull noalias align 8 dereferenceable(32) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %0 = getelementptr inbounds %struct.Row, %struct.Row* %this, i32 0, i32 2
  store %struct.Ref$$TextBuf* null, %struct.Ref$$TextBuf** %0, align 8, !tbaa !18
  %1 = getelementptr inbounds %struct.Row, %struct.Row* %this, i32 0, i32 3
  store i32 0, i32* %1, align 4, !tbaa !19
  %2 = getelementptr inbounds %struct.Row, %struct.Row* %this, i32 0, i32 4
  store i32 0, i32* %2, align 4, !tbaa !20
  %3 = call i8* @nish_alloc_struct(i64 16)
  %4 = bitcast i8* %3 to %struct.Text*
  call void @nish.Text.constructor(%struct.Text* %4, %struct.Rt* %rt, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  %5 = getelementptr inbounds %struct.Row, %struct.Row* %this, i32 0, i32 0
  store %struct.Text* %4, %struct.Text** %5, align 8, !tbaa !21
  %6 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 0)
  %7 = getelementptr inbounds %struct.Row, %struct.Row* %this, i32 0, i32 1
  store %struct.Signal$i32* %6, %struct.Signal$i32** %7, align 8, !tbaa !22
  ret void
}

define internal void @App.constructor(%struct.App* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 96)
  %1 = bitcast i8* %0 to %struct.Store$$Row*
  %2 = call i32 @nish.Rt.addStore(%struct.Rt* %rt, i32 1)
  call void @nish.Store$$Row.constructor(%struct.Store$$Row* %1, %struct.Rt* %rt, i32 %2)
  %3 = getelementptr inbounds %struct.App, %struct.App* %this, i32 0, i32 0
  store %struct.Store$$Row* %1, %struct.Store$$Row** %3, align 8, !tbaa !24
  ret void
}

define hidden noundef zeroext i1 @updateRow(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #0 {
entry:
  %app.addr = alloca %struct.App*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_APP, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %2 = bitcast i8* %1 to %struct.App**
  %3 = getelementptr inbounds %struct.App*, %struct.App** %2, i64 0
  %4 = load %struct.App*, %struct.App** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !26
  store %struct.App* %4, %struct.App** %app.addr, align 8
  %5 = load %struct.App*, %struct.App** %app.addr, align 8
  %6 = icmp eq %struct.App* %5, null
  br i1 %6, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %7 = load %struct.App*, %struct.App** %app.addr, align 8
  %8 = getelementptr inbounds %struct.App, %struct.App* %7, i32 0, i32 0
  %9 = load %struct.Store$$Row*, %struct.Store$$Row** %8, align 8, !tbaa !24
  %10 = call i1 @nish.Store$$Row.update(%struct.Store$$Row* %9, i32 %n)
  br label %cond.end

cond.end:
  %11 = phi i1 [ false, %cond.true ], [ %10, %cond.false ]
  ret i1 %11
}

define internal noundef i32 @bump(i32 noundef %n) #1 {
entry:
  %0 = icmp slt i32 %n, 1000000000
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = add nsw i32 %n, 1
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %2 = phi i32 [ %1, %cond.true ], [ %n, %cond.false ]
  ret i32 %2
}

define hidden void @writeLabel(%struct.Row* noundef nonnull readonly align 8 dereferenceable(32) nocapture %c, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture %out) #0 {
entry:
  %0 = getelementptr inbounds %struct.Row, %struct.Row* %c, i32 0, i32 1
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !22
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  call void @nish.TextBuf.i32(%struct.TextBuf* %out, i32 %2)
  call void @nish.TextBuf.str(%struct.TextBuf* %out, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*))
  %3 = getelementptr inbounds %struct.Row, %struct.Row* %c, i32 0, i32 0
  %4 = load %struct.Text*, %struct.Text** %3, align 8, !tbaa !21
  %5 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %4)
  call void @nish.TextBuf.text(%struct.TextBuf* %out, %struct.TextBuf* %5)
  ret void
}

define hidden void @writeShare(%struct.Row* noundef nonnull readonly align 8 dereferenceable(32) nocapture %c, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture %out) #0 {
entry:
  %n.addr = alloca double, align 8
  %0 = getelementptr inbounds %struct.Row, %struct.Row* %c, i32 0, i32 1
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !22
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = sitofp i32 %2 to double
  store double %3, double* %n.addr, align 8
  %4 = load double, double* %n.addr, align 8
  %5 = fdiv double %4, 0x4008000000000000
  call void @nish.TextBuf.f64(%struct.TextBuf* %out, double %5)
  ret void
}

define hidden void @see(%struct.Row* noundef nonnull align 8 dereferenceable(32) nocapture %c) #0 {
entry:
  %l.addr = alloca %struct.Ref$$TextBuf*, align 8
  %0 = getelementptr inbounds %struct.Row, %struct.Row* %c, i32 0, i32 2
  %1 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %0, align 8, !tbaa !18
  store %struct.Ref$$TextBuf* %1, %struct.Ref$$TextBuf** %l.addr, align 8
  %2 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %l.addr, align 8
  %3 = icmp ne %struct.Ref$$TextBuf* %2, null
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %l.addr, align 8
  %5 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %4)
  %6 = getelementptr inbounds %struct.TextBuf, %struct.TextBuf* %5, i32 0, i32 1
  %7 = load i32, i32* %6, align 4, !tbaa !29
  %8 = getelementptr inbounds %struct.Row, %struct.Row* %c, i32 0, i32 4
  store i32 %7, i32* %8, align 4, !tbaa !20
  br label %if.end

if.end:
  %9 = getelementptr inbounds %struct.Row, %struct.Row* %c, i32 0, i32 3
  %10 = load i32, i32* %9, align 4, !tbaa !19
  %11 = call i32 @bump(i32 %10)
  %12 = getelementptr inbounds %struct.Row, %struct.Row* %c, i32 0, i32 3
  store i32 %11, i32* %12, align 4, !tbaa !19
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %Suite.obj = alloca %struct.Suite, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %app.addr = alloca %struct.App*, align 8
  %row.addr = alloca %struct.Row*, align 8
  %before.addr = alloca i64, align 8
  %i.addr = alloca i32, align 4
  %middle.addr = alloca i64, align 8
  %i.addr.1 = alloca i32, align 4
  %last.addr = alloca i64, align 8
  %share.addr = alloca %struct.Ref$$TextBuf*, align 8
  %digits.addr = alloca i32, align 4
  %i.addr.2 = alloca i32, align 4
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [16 x i8] }* @.str.4 to i8*))
  store %struct.Suite* %Suite.obj, %struct.Suite** %t.addr, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 8)
  %3 = bitcast i8* %2 to %struct.App*
  %4 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @App.constructor(%struct.App* %3, %struct.Rt* %4)
  store %struct.App* %3, %struct.App** %app.addr, align 8
  %5 = load %struct.App*, %struct.App** %app.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_APP, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %8 = bitcast i8* %7 to %struct.App**
  %9 = getelementptr inbounds %struct.App*, %struct.App** %8, i64 0
  store %struct.App* %5, %struct.App** %9, align 8, !alias.scope !4, !noalias !3, !tbaa !26
  %10 = call i8* @nish_alloc_struct(i64 32)
  %11 = bitcast i8* %10 to %struct.Row*
  %12 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @Row.constructor(%struct.Row* %11, %struct.Rt* %12)
  store %struct.Row* %11, %struct.Row** %row.addr, align 8
  %13 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %14 = load %struct.App*, %struct.App** %app.addr, align 8
  %15 = getelementptr inbounds %struct.App, %struct.App* %14, i32 0, i32 0
  %16 = load %struct.Store$$Row*, %struct.Store$$Row** %15, align 8, !tbaa !24
  %17 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %18 = call %struct.Ref$$TextBuf* @nish.Store$$Row.computedStr(%struct.Store$$Row* %16, %struct.Row* %17, i32 1)
  %19 = getelementptr inbounds %struct.Row, %struct.Row* %13, i32 0, i32 2
  store %struct.Ref$$TextBuf* %18, %struct.Ref$$TextBuf** %19, align 8, !tbaa !18
  %20 = load %struct.App*, %struct.App** %app.addr, align 8
  %21 = getelementptr inbounds %struct.App, %struct.App* %20, i32 0, i32 0
  %22 = load %struct.Store$$Row*, %struct.Store$$Row** %21, align 8, !tbaa !24
  %23 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %24 = call %struct.Effect* @nish.Store$$Row.effect(%struct.Store$$Row* %22, %struct.Row* %23, i32 1)
  %25 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %26 = getelementptr inbounds %struct.Row, %struct.Row* %25, i32 0, i32 0
  %27 = load %struct.Text*, %struct.Text** %26, align 8, !tbaa !21
  %28 = call i1 @nish.Text.set(%struct.Text* %27, i8* bitcast ({ i64, [17 x i8] }* @.str.5 to i8*))
  %29 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %30 = getelementptr inbounds %struct.Row, %struct.Row* %29, i32 0, i32 1
  %31 = load %struct.Signal$i32*, %struct.Signal$i32** %30, align 8, !tbaa !22
  %32 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %31, i32 1000000)
  %33 = call i64 @peakKb()
  store i64 %33, i64* %before.addr, align 8
  %34 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %35 = load i64, i64* %before.addr, align 8
  %36 = icmp sgt i64 %35, 0
  br i1 %36, label %lor.end, label %lor.rhs

lor.rhs:
  %37 = call i32 @nish_file_open(i8* bitcast ({ i64, [18 x i8] }* @.str.0 to i8*))
  %38 = call i8* @nish_alloc_struct(i64 12)
  %39 = bitcast i8* %38 to %struct.nish_result.i32.i32*
  %40 = icmp sge i32 %37, 0
  %41 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %39, i32 0, i32 0
  store i1 %40, i1* %41, align 1
  %42 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %39, i32 0, i32 1
  store i32 %37, i32* %42, align 4
  %43 = sub i32 0, %37
  %44 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %39, i32 0, i32 2
  store i32 %43, i32* %44, align 4
  %45 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %39, i32 0, i32 0
  %46 = load i1, i1* %45, align 1
  %47 = xor i1 %46, true
  br label %lor.end

lor.end:
  %48 = phi i1 [ true, %entry ], [ %47, %lor.rhs ]
  %49 = call i1 @nish.Suite.ok(%struct.Suite* %34, i8* bitcast ({ i64, [41 x i8] }* @.str.6 to i8*), i1 %48)
  %50 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %51 = getelementptr inbounds %struct.Row, %struct.Row* %50, i32 0, i32 1
  %52 = load %struct.Signal$i32*, %struct.Signal$i32** %51, align 8, !tbaa !22
  %53 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %52, i32 0)
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %54 = load i32, i32* %i.addr, align 4
  %55 = icmp slt i32 %54, 1000000
  br i1 %55, label %for.body, label %for.end

for.body:
  %56 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %57 = getelementptr inbounds %struct.Row, %struct.Row* %56, i32 0, i32 1
  %58 = load %struct.Signal$i32*, %struct.Signal$i32** %57, align 8, !tbaa !22
  %59 = load i32, i32* %i.addr, align 4
  %60 = add nsw i32 %59, 1
  %61 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %58, i32 %60)
  br label %for.inc

for.inc:
  %62 = load i32, i32* %i.addr, align 4
  %63 = add nsw i32 %62, 1
  store i32 %63, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %64 = call i64 @peakKb()
  store i64 %64, i64* %middle.addr, align 8
  %65 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %66 = load i64, i64* %middle.addr, align 8
  %67 = load i64, i64* %before.addr, align 8
  %68 = call { i64, i1 } @llvm.ssub.with.overflow.i64(i64 %66, i64 %67)
  %69 = extractvalue { i64, i1 } %68, 0
  %70 = extractvalue { i64, i1 } %68, 1
  br i1 %70, label %ovf.fail, label %ovf.ok

ovf.ok:
  %71 = icmp slt i64 %69, 1024
  %72 = call i1 @nish.Suite.ok(%struct.Suite* %65, i8* bitcast ({ i64, [61 x i8] }* @.str.7 to i8*), i1 %71)
  %73 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %74 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %75 = getelementptr inbounds %struct.Row, %struct.Row* %74, i32 0, i32 3
  %76 = load i32, i32* %75, align 4, !tbaa !19
  %77 = add nsw i32 1000000, 4
  %78 = call i1 @nish.Suite.eqI32(%struct.Suite* %73, i8* bitcast ({ i64, [29 x i8] }* @.str.8 to i8*), i32 %76, i32 %77)
  %79 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %80 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %81 = getelementptr inbounds %struct.Row, %struct.Row* %80, i32 0, i32 4
  %82 = load i32, i32* %81, align 4, !tbaa !20
  %83 = call i1 @nish.Suite.eqI32(%struct.Suite* %79, i8* bitcast ({ i64, [18 x i8] }* @.str.9 to i8*), i32 %82, i32 27)
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %84 = load i32, i32* %i.addr.1, align 4
  %85 = icmp slt i32 %84, 1000000
  br i1 %85, label %for.body.1, label %for.end.1

for.body.1:
  %86 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %87 = getelementptr inbounds %struct.Row, %struct.Row* %86, i32 0, i32 0
  %88 = load %struct.Text*, %struct.Text** %87, align 8, !tbaa !21
  %89 = load i32, i32* %i.addr.1, align 4
  %90 = and i32 %89, 1
  %91 = icmp eq i32 %90, 0
  br i1 %91, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %92 = phi i8* [ bitcast ({ i64, [4 x i8] }* @.str.10 to i8*), %cond.true ], [ bitcast ({ i64, [17 x i8] }* @.str.5 to i8*), %cond.false ]
  %93 = call i1 @nish.Text.set(%struct.Text* %88, i8* %92)
  br label %for.inc.1

for.inc.1:
  %94 = load i32, i32* %i.addr.1, align 4
  %95 = add nsw i32 %94, 1
  store i32 %95, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %96 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %97 = call i64 @peakKb()
  %98 = load i64, i64* %middle.addr, align 8
  %99 = call { i64, i1 } @llvm.ssub.with.overflow.i64(i64 %97, i64 %98)
  %100 = extractvalue { i64, i1 } %99, 0
  %101 = extractvalue { i64, i1 } %99, 1
  br i1 %101, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %102 = icmp slt i64 %100, 1024
  %103 = call i1 @nish.Suite.ok(%struct.Suite* %96, i8* bitcast ({ i64, [49 x i8] }* @.str.11 to i8*), i1 %102)
  %104 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %105 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %106 = getelementptr inbounds %struct.Row, %struct.Row* %105, i32 0, i32 3
  %107 = load i32, i32* %106, align 4, !tbaa !19
  %108 = add nsw i32 1000000, 1000000
  %109 = add nsw i32 %108, 4
  %110 = call i1 @nish.Suite.eqI32(%struct.Suite* %104, i8* bitcast ({ i64, [30 x i8] }* @.str.12 to i8*), i32 %107, i32 %109)
  %111 = call i64 @peakKb()
  store i64 %111, i64* %last.addr, align 8
  %112 = load %struct.App*, %struct.App** %app.addr, align 8
  %113 = getelementptr inbounds %struct.App, %struct.App* %112, i32 0, i32 0
  %114 = load %struct.Store$$Row*, %struct.Store$$Row** %113, align 8, !tbaa !24
  %115 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %116 = call %struct.Ref$$TextBuf* @nish.Store$$Row.computedStr(%struct.Store$$Row* %114, %struct.Row* %115, i32 2)
  store %struct.Ref$$TextBuf* %116, %struct.Ref$$TextBuf** %share.addr, align 8
  store i32 0, i32* %digits.addr, align 4
  store i32 0, i32* %i.addr.2, align 4
  br label %for.cond.2

for.cond.2:
  %117 = load i32, i32* %i.addr.2, align 4
  %118 = icmp slt i32 %117, 1000000
  br i1 %118, label %for.body.2, label %for.end.2

for.body.2:
  %119 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %120 = getelementptr inbounds %struct.Row, %struct.Row* %119, i32 0, i32 1
  %121 = load %struct.Signal$i32*, %struct.Signal$i32** %120, align 8, !tbaa !22
  %122 = load i32, i32* %i.addr.2, align 4
  %123 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %121, i32 %122)
  %124 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %share.addr, align 8
  %125 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %124)
  %126 = getelementptr inbounds %struct.TextBuf, %struct.TextBuf* %125, i32 0, i32 1
  %127 = load i32, i32* %126, align 4, !tbaa !29
  store i32 %127, i32* %digits.addr, align 4
  br label %for.inc.2

for.inc.2:
  %128 = load i32, i32* %i.addr.2, align 4
  %129 = add nsw i32 %128, 1
  store i32 %129, i32* %i.addr.2, align 4
  br label %for.cond.2

for.end.2:
  %130 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %131 = call i64 @peakKb()
  %132 = load i64, i64* %last.addr, align 8
  %133 = call { i64, i1 } @llvm.ssub.with.overflow.i64(i64 %131, i64 %132)
  %134 = extractvalue { i64, i1 } %133, 0
  %135 = extractvalue { i64, i1 } %133, 1
  br i1 %135, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %136 = icmp slt i64 %134, 1024
  %137 = call i1 @nish.Suite.ok(%struct.Suite* %130, i8* bitcast ({ i64, [50 x i8] }* @.str.13 to i8*), i1 %136)
  %138 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %139 = load i32, i32* %digits.addr, align 4
  %140 = icmp eq i32 %139, 6
  br i1 %140, label %land.rhs, label %land.end

land.rhs:
  %141 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %share.addr, align 8
  %142 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %141)
  %143 = call i64 @nish_arena_mark()
  %144 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %142)
  %145 = call i8* @nish_arena_keep(i64 %143, i8* %144)
  %146 = call zeroext i1 @nish_str_eq(i8* %145, i8* bitcast ({ i64, [7 x i8] }* @.str.15 to i8*))
  br label %land.end

land.end:
  %147 = phi i1 [ false, %ovf.ok.2 ], [ %146, %land.rhs ]
  %148 = call i1 @nish.Suite.ok(%struct.Suite* %138, i8* bitcast ({ i64, [21 x i8] }* @.str.14 to i8*), i1 %147)
  %149 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %150 = call i32 @nish.Suite.done(%struct.Suite* %149)
  ret i32 %150

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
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

!llvm.module.flags = !{!30, !31, !32, !33, !34}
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
!10 = !{!9, !7, i64 0}
!11 = !{!9, !7, i64 8}
!12 = !{!9, !8, i64 16}
!13 = !{!"element i8", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{!"ptr", !6, i64 0}
!16 = !{!"i32", !6, i64 0}
!17 = !{!"Row", !15, i64 0, !15, i64 8, !15, i64 16, !16, i64 24, !16, i64 28}
!18 = !{!17, !15, i64 16}
!19 = !{!17, !16, i64 24}
!20 = !{!17, !16, i64 28}
!21 = !{!17, !15, i64 0}
!22 = !{!17, !15, i64 8}
!23 = !{!"App", !15, i64 0}
!24 = !{!23, !15, i64 0}
!25 = !{!"element ptr", !6, i64 0}
!26 = !{!25, !25, i64 0}
!27 = !{!"i1", !6, i64 0}
!28 = !{!"TextBuf", !15, i64 0, !16, i64 8, !27, i64 12}
!29 = !{!28, !16, i64 8}
!30 = !{i32 8, !"cf-protection-branch", i32 1}
!31 = !{i32 8, !"cf-protection-return", i32 1}
!32 = !{i32 8, !"branch-target-enforcement", i32 1}
!33 = !{i32 8, !"sign-return-address", i32 1}
!34 = !{i32 4, !"probe-stack", !"inline-asm"}
