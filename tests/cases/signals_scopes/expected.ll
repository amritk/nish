%struct.Cx = type { %struct.Rt*, %struct.Signal$i32*, %struct.Signal$i32*, %struct.Signal$bool*, %struct.Ref$i32*, %struct.Effect*, %struct.Signal$i32*, i32, i32, i1 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Scope = type { %struct.Rt*, i32, i32 }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Signal$bool = type { %struct.Ref$bool* }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Store$$Cx = type { %struct.Rt*, i32, %struct.Cells$$Cx$i32*, %struct.Cells$$Cx$f64*, %struct.Cells$$Cx$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Cx$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Cx$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Cx$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_storage_0_SUITE.data = global [1 x %struct.Suite*] zeroinitializer, align 16
@nish_storage_0_SUITE = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Suite*]* @nish_storage_0_SUITE.data to i8*) }, align 8
@nish_storage_0_STORES.data = global [2 x %struct.Store$$Cx*] zeroinitializer, align 16
@nish_storage_0_STORES = internal global %struct.nish_array { i64 2, i64 2, i8* bitcast ([2 x %struct.Store$$Cx*]* @nish_storage_0_STORES.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"an entered scope can be disposed\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"its node is reused by the next\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"and leaving it then answers false\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"without leaving the next one\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"leaving into a disposed owner leaves no owner\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"an effect may dispose itself\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"what it makes after that is its owner\E2\80\99s\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"and goes with it\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a scope is disposed once\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"1000 scopes use the nodes of one\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"and the links of one\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"signals_scopes\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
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
declare void @nish.Scope.constructor(%struct.Scope* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288)) #1
declare noundef zeroext i1 @nish.Scope.enter(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.Scope.leave(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Scope.dispose(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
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
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$i32* @nish.signal$i32(%struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$bool* @nish.signal$bool(%struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext) #1
declare void @nish.Signal$i32.constructor(%struct.Signal$i32* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef i32 @nish.Signal$i32.get(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef i32 @nish.Signal$i32.peek(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef zeroext i1 @nish.Signal$i32.set(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Signal$i32.dispose(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Ref$i32.constructor(%struct.Ref$i32* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Ref$i32.live(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef i32 @nish.Ref$i32.get(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef i32 @nish.Ref$i32.peek(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$i32.dispose(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Signal$bool.constructor(%struct.Signal$bool* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef zeroext i1 @nish.Signal$bool.get(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef zeroext i1 @nish.Signal$bool.peek(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef zeroext i1 @nish.Signal$bool.set(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Signal$bool.dispose(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Ref$bool.constructor(%struct.Ref$bool* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Ref$bool.live(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef zeroext i1 @nish.Ref$bool.get(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.peek(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$bool.read(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.dispose(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Store$$Cx.constructor(%struct.Store$$Cx* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Cx.node(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(72), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Cx.computedF64(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(72), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Cx.computedBool(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(72), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(72), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Cx.spareText(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Cx.act(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(72), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(72), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Cx.handler(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(72), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Cx.mine(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Cx.repoint(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(72)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxI32(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(72)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxF64(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(72)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxBool(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(72)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxStr(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(72)) #0
declare noundef zeroext i1 @nish.Store$$Cx.updateText(%struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Cx.update(%struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Cx$i32.make(%struct.Cells$$Cx$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(72), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Cx$i32.update(%struct.Cells$$Cx$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Cx$f64.make(%struct.Cells$$Cx$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(72), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Cx$f64.update(%struct.Cells$$Cx$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Cx$bool.make(%struct.Cells$$Cx$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(72), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Cx$bool.update(%struct.Cells$$Cx$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$f64.constructor(%struct.Ref$f64* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Ref$f64.live(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef double @nish.Ref$f64.get(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Ref$f64.peek(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i64, i64 } @nish.Ref$f64.read(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$f64.dispose(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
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

define internal void @Cx.constructor(%struct.Cx* noundef nonnull noalias align 8 dereferenceable(72) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #1 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 4
  store %struct.Ref$i32* null, %struct.Ref$i32** %0, align 8, !tbaa !17
  %1 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 5
  store %struct.Effect* null, %struct.Effect** %1, align 8, !tbaa !18
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 6
  store %struct.Signal$i32* null, %struct.Signal$i32** %2, align 8, !tbaa !19
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 7
  store i32 0, i32* %3, align 4, !tbaa !20
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 8
  store i32 0, i32* %4, align 4, !tbaa !21
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 9
  store i1 false, i1* %5, align 1, !tbaa !22
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 0
  store %struct.Rt* %rt, %struct.Rt** %6, align 8, !tbaa !23
  %7 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 1)
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 1
  store %struct.Signal$i32* %7, %struct.Signal$i32** %8, align 8, !tbaa !24
  %9 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 10)
  %10 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 2
  store %struct.Signal$i32* %9, %struct.Signal$i32** %10, align 8, !tbaa !25
  %11 = call %struct.Signal$bool* @nish.signal$bool(%struct.Rt* %rt, i1 true)
  %12 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 3
  store %struct.Signal$bool* %11, %struct.Signal$bool** %12, align 8, !tbaa !26
  ret void
}

define hidden noundef zeroext i1 @updateFirst(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #0 {
entry:
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORES, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Store$$Cx**
  %3 = getelementptr inbounds %struct.Store$$Cx*, %struct.Store$$Cx** %2, i64 0
  %4 = load %struct.Store$$Cx*, %struct.Store$$Cx** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Store$$Cx* %4, %struct.Store$$Cx** %s.addr, align 8
  %5 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %6 = icmp eq %struct.Store$$Cx* %5, null
  br i1 %6, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %7 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %8 = call i1 @nish.Store$$Cx.update(%struct.Store$$Cx* %7, i32 %n)
  br label %cond.end

cond.end:
  %9 = phi i1 [ false, %cond.true ], [ %8, %cond.false ]
  ret i1 %9
}

define internal noundef i32 @refOf(%struct.Ref$i32* noundef readonly align 8 nocapture %r) #0 {
entry:
  %0 = icmp eq %struct.Ref$i32* %r, null
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %1 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %r)
  br label %cond.end

cond.end:
  %2 = phi i32 [ 0, %cond.true ], [ %1, %cond.false ]
  ret i32 %2
}

define internal noundef i32 @bump(i32 noundef %n) #2 {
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

define internal noundef i32 @plus(i32 noundef %a, i32 noundef %b) #2 {
entry:
  %0 = icmp sge i32 %a, 0
  br i1 %0, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %1 = icmp slt i32 %a, 1000
  br label %land.end.2

land.end.2:
  %2 = phi i1 [ false, %entry ], [ %1, %land.rhs.2 ]
  br i1 %2, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %3 = icmp sge i32 %b, 0
  br label %land.end.1

land.end.1:
  %4 = phi i1 [ false, %land.end.2 ], [ %3, %land.rhs.1 ]
  br i1 %4, label %land.rhs, label %land.end

land.rhs:
  %5 = icmp slt i32 %b, 1000
  br label %land.end

land.end:
  %6 = phi i1 [ false, %land.end.1 ], [ %5, %land.rhs ]
  br i1 %6, label %cond.true, label %cond.false

cond.true:
  %7 = add nsw i32 %a, %b
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %8 = phi i32 [ %7, %cond.true ], [ 0, %cond.false ]
  ret i32 %8
}

define hidden noundef i32 @branch(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(72) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 3
  %1 = load %struct.Signal$bool*, %struct.Signal$bool** %0, align 8, !tbaa !26
  %2 = call i1 @nish.Signal$bool.get(%struct.Signal$bool* %1)
  br i1 %2, label %cond.true, label %cond.false

cond.true:
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %4 = load %struct.Signal$i32*, %struct.Signal$i32** %3, align 8, !tbaa !24
  %5 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %4)
  br label %cond.end

cond.false:
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %7 = load %struct.Signal$i32*, %struct.Signal$i32** %6, align 8, !tbaa !25
  %8 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %7)
  br label %cond.end

cond.end:
  %9 = phi i32 [ %5, %cond.true ], [ %8, %cond.false ]
  ret i32 %9
}

define hidden void @see(%struct.Cx* noundef nonnull align 8 dereferenceable(72) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  %1 = load i32, i32* %0, align 4, !tbaa !20
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  store i32 %2, i32* %3, align 4, !tbaa !20
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 4
  %5 = load %struct.Ref$i32*, %struct.Ref$i32** %4, align 8, !tbaa !17
  %6 = call i32 @refOf(%struct.Ref$i32* %5)
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 8
  store i32 %6, i32* %7, align 4, !tbaa !21
  ret void
}

define hidden void @seeText(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(72) nocapture %c, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture %out) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !24
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  call void @nish.TextBuf.i32(%struct.TextBuf* %out, i32 %2)
  ret void
}

define hidden void @quits(%struct.Cx* noundef nonnull align 8 dereferenceable(72) nocapture %c) #0 {
entry:
  %e.addr = alloca %struct.Effect*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  %1 = load i32, i32* %0, align 4, !tbaa !20
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  store i32 %2, i32* %3, align 4, !tbaa !20
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 5
  %5 = load %struct.Effect*, %struct.Effect** %4, align 8, !tbaa !18
  store %struct.Effect* %5, %struct.Effect** %e.addr, align 8
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %7 = load %struct.Signal$i32*, %struct.Signal$i32** %6, align 8, !tbaa !24
  %8 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %7)
  %9 = icmp eq i32 %8, 2
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %11 = icmp ne %struct.Effect* %10, null
  br label %land.end

land.end:
  %12 = phi i1 [ false, %entry ], [ %11, %land.rhs ]
  br i1 %12, label %if.then, label %if.end

if.then:
  %13 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %14 = call i1 @nish.Effect.dispose(%struct.Effect* %13)
  %15 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 9
  store i1 %14, i1* %15, align 1, !tbaa !22
  %16 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 0
  %17 = load %struct.Rt*, %struct.Rt** %16, align 8, !tbaa !23
  %18 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %17, i32 5)
  %19 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  store %struct.Signal$i32* %18, %struct.Signal$i32** %19, align 8, !tbaa !19
  br label %if.end

if.end:
  ret void
}

define internal void @scopes(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s) #0 {
entry:
  %first.addr = alloca %struct.Scope*, align 8
  %Scope.obj = alloca %struct.Scope, align 8
  %second.addr = alloca %struct.Scope*, align 8
  %Scope.obj.1 = alloca %struct.Scope, align 8
  %c.addr = alloca %struct.Cx*, align 8
  %Cx.obj = alloca %struct.Cx, align 8
  %outside.addr = alloca %struct.Scope*, align 8
  %Scope.obj.2 = alloca %struct.Scope, align 8
  %within.addr = alloca %struct.Scope*, align 8
  %Scope.obj.3 = alloca %struct.Scope, align 8
  %around.addr = alloca %struct.Scope*, align 8
  %Scope.obj.4 = alloca %struct.Scope, align 8
  %d.addr = alloca %struct.Cx*, align 8
  %made.addr = alloca %struct.Signal$i32*, align 8
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj, %struct.Rt* %rt)
  store %struct.Scope* %Scope.obj, %struct.Scope** %first.addr, align 8
  %0 = load %struct.Scope*, %struct.Scope** %first.addr, align 8
  %1 = call i1 @nish.Scope.enter(%struct.Scope* %0)
  %2 = load %struct.Scope*, %struct.Scope** %first.addr, align 8
  %3 = call i1 @nish.Scope.dispose(%struct.Scope* %2)
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.0 to i8*), i1 %3)
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj.1, %struct.Rt* %rt)
  store %struct.Scope* %Scope.obj.1, %struct.Scope** %second.addr, align 8
  %4 = load %struct.Scope*, %struct.Scope** %second.addr, align 8
  %5 = call i1 @nish.Scope.enter(%struct.Scope* %4)
  %6 = load %struct.Scope*, %struct.Scope** %second.addr, align 8
  %7 = getelementptr inbounds %struct.Scope, %struct.Scope* %6, i32 0, i32 1
  %8 = load i32, i32* %7, align 4, !tbaa !28
  %9 = load %struct.Scope*, %struct.Scope** %first.addr, align 8
  %10 = getelementptr inbounds %struct.Scope, %struct.Scope* %9, i32 0, i32 1
  %11 = load i32, i32* %10, align 4, !tbaa !28
  %12 = icmp eq i32 %8, %11
  call void @expect(i8* bitcast ({ i64, [31 x i8] }* @.str.1 to i8*), i1 %12)
  %13 = load %struct.Scope*, %struct.Scope** %first.addr, align 8
  %14 = call i1 @nish.Scope.leave(%struct.Scope* %13)
  %15 = xor i1 %14, true
  call void @expect(i8* bitcast ({ i64, [34 x i8] }* @.str.2 to i8*), i1 %15)
  call void @Cx.constructor(%struct.Cx* %Cx.obj, %struct.Rt* %rt)
  store %struct.Cx* %Cx.obj, %struct.Cx** %c.addr, align 8
  %16 = load %struct.Scope*, %struct.Scope** %second.addr, align 8
  %17 = call i1 @nish.Scope.leave(%struct.Scope* %16)
  br i1 %17, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %18 = load %struct.Scope*, %struct.Scope** %second.addr, align 8
  %19 = call i1 @nish.Scope.dispose(%struct.Scope* %18)
  br label %land.end.1

land.end.1:
  %20 = phi i1 [ false, %entry ], [ %19, %land.rhs.1 ]
  br i1 %20, label %land.rhs, label %land.end

land.rhs:
  %21 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %22 = getelementptr inbounds %struct.Cx, %struct.Cx* %21, i32 0, i32 1
  %23 = load %struct.Signal$i32*, %struct.Signal$i32** %22, align 8, !tbaa !24
  %24 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %23, i32 0, i32 0
  %25 = load %struct.Ref$i32*, %struct.Ref$i32** %24, align 8, !tbaa !30
  %26 = call i1 @nish.Ref$i32.live(%struct.Ref$i32* %25)
  %27 = xor i1 %26, true
  br label %land.end

land.end:
  %28 = phi i1 [ false, %land.end.1 ], [ %27, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [29 x i8] }* @.str.3 to i8*), i1 %28)
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj.2, %struct.Rt* %rt)
  store %struct.Scope* %Scope.obj.2, %struct.Scope** %outside.addr, align 8
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj.3, %struct.Rt* %rt)
  store %struct.Scope* %Scope.obj.3, %struct.Scope** %within.addr, align 8
  %29 = load %struct.Scope*, %struct.Scope** %outside.addr, align 8
  %30 = call i1 @nish.Scope.enter(%struct.Scope* %29)
  %31 = load %struct.Scope*, %struct.Scope** %within.addr, align 8
  %32 = call i1 @nish.Scope.enter(%struct.Scope* %31)
  %33 = load %struct.Scope*, %struct.Scope** %outside.addr, align 8
  %34 = call i1 @nish.Scope.dispose(%struct.Scope* %33)
  %35 = load %struct.Scope*, %struct.Scope** %within.addr, align 8
  %36 = call i1 @nish.Scope.leave(%struct.Scope* %35)
  br i1 %36, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %37 = getelementptr inbounds %struct.Rt, %struct.Rt* %rt, i32 0, i32 35
  %38 = load i32, i32* %37, align 4, !tbaa !32
  %39 = icmp eq i32 %38, 0
  br label %land.end.2

land.end.2:
  %40 = phi i1 [ false, %land.end ], [ %39, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [46 x i8] }* @.str.4 to i8*), i1 %40)
  %41 = load %struct.Scope*, %struct.Scope** %within.addr, align 8
  %42 = call i1 @nish.Scope.dispose(%struct.Scope* %41)
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj.4, %struct.Rt* %rt)
  store %struct.Scope* %Scope.obj.4, %struct.Scope** %around.addr, align 8
  %43 = load %struct.Scope*, %struct.Scope** %around.addr, align 8
  %44 = call i1 @nish.Scope.enter(%struct.Scope* %43)
  %45 = call i8* @nish_alloc_struct(i64 72)
  %46 = bitcast i8* %45 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %46, %struct.Rt* %rt)
  store %struct.Cx* %46, %struct.Cx** %d.addr, align 8
  %47 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %48 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %49 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %48, i32 2)
  %50 = getelementptr inbounds %struct.Cx, %struct.Cx* %47, i32 0, i32 5
  store %struct.Effect* %49, %struct.Effect** %50, align 8, !tbaa !18
  %51 = load %struct.Scope*, %struct.Scope** %around.addr, align 8
  %52 = call i1 @nish.Scope.leave(%struct.Scope* %51)
  %53 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %54 = getelementptr inbounds %struct.Cx, %struct.Cx* %53, i32 0, i32 1
  %55 = load %struct.Signal$i32*, %struct.Signal$i32** %54, align 8, !tbaa !24
  %56 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %55, i32 2)
  %57 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %58 = getelementptr inbounds %struct.Cx, %struct.Cx* %57, i32 0, i32 6
  %59 = load %struct.Signal$i32*, %struct.Signal$i32** %58, align 8, !tbaa !19
  store %struct.Signal$i32* %59, %struct.Signal$i32** %made.addr, align 8
  %60 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %61 = getelementptr inbounds %struct.Cx, %struct.Cx* %60, i32 0, i32 9
  %62 = load i1, i1* %61, align 1, !tbaa !22
  br i1 %62, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %63 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %64 = getelementptr inbounds %struct.Cx, %struct.Cx* %63, i32 0, i32 7
  %65 = load i32, i32* %64, align 4, !tbaa !20
  %66 = icmp eq i32 %65, 2
  br label %land.end.3

land.end.3:
  %67 = phi i1 [ false, %land.end.2 ], [ %66, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [29 x i8] }* @.str.5 to i8*), i1 %67)
  %68 = load %struct.Signal$i32*, %struct.Signal$i32** %made.addr, align 8
  %69 = icmp ne %struct.Signal$i32* %68, null
  br i1 %69, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %70 = load %struct.Signal$i32*, %struct.Signal$i32** %made.addr, align 8
  %71 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %70, i32 0, i32 0
  %72 = load %struct.Ref$i32*, %struct.Ref$i32** %71, align 8, !tbaa !30
  %73 = call i1 @nish.Ref$i32.live(%struct.Ref$i32* %72)
  br label %land.end.4

land.end.4:
  %74 = phi i1 [ false, %land.end.3 ], [ %73, %land.rhs.4 ]
  call void @expect(i8* bitcast ({ i64, [42 x i8] }* @.str.6 to i8*), i1 %74)
  %75 = load %struct.Scope*, %struct.Scope** %around.addr, align 8
  %76 = call i1 @nish.Scope.dispose(%struct.Scope* %75)
  br i1 %76, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %77 = load %struct.Signal$i32*, %struct.Signal$i32** %made.addr, align 8
  %78 = icmp ne %struct.Signal$i32* %77, null
  br label %land.end.6

land.end.6:
  %79 = phi i1 [ false, %land.end.4 ], [ %78, %land.rhs.6 ]
  br i1 %79, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %80 = load %struct.Signal$i32*, %struct.Signal$i32** %made.addr, align 8
  %81 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %80, i32 0, i32 0
  %82 = load %struct.Ref$i32*, %struct.Ref$i32** %81, align 8, !tbaa !30
  %83 = call i1 @nish.Ref$i32.live(%struct.Ref$i32* %82)
  %84 = xor i1 %83, true
  br label %land.end.5

land.end.5:
  %85 = phi i1 [ false, %land.end.6 ], [ %84, %land.rhs.5 ]
  call void @expect(i8* bitcast ({ i64, [17 x i8] }* @.str.7 to i8*), i1 %85)
  ret void
}

define internal void @recycled(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s) #0 {
entry:
  %nodes.addr = alloca i32, align 4
  %links.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %scope.addr = alloca %struct.Scope*, align 8
  %Scope.obj = alloca %struct.Scope, align 8
  %c.addr = alloca %struct.Cx*, align 8
  %0 = getelementptr inbounds %struct.Rt, %struct.Rt* %rt, i32 0, i32 0
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !33
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !34
  %4 = trunc i64 %3 to i32
  store i32 %4, i32* %nodes.addr, align 4
  store i32 0, i32* %links.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %5 = load i32, i32* %i.addr, align 4
  %6 = icmp slt i32 %5, 1000
  br i1 %6, label %for.body, label %for.end

for.body:
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj, %struct.Rt* %rt)
  store %struct.Scope* %Scope.obj, %struct.Scope** %scope.addr, align 8
  %7 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %8 = call i1 @nish.Scope.enter(%struct.Scope* %7)
  %9 = call i8* @nish_alloc_struct(i64 72)
  %10 = bitcast i8* %9 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %10, %struct.Rt* %rt)
  store %struct.Cx* %10, %struct.Cx** %c.addr, align 8
  %11 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %12 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %13 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %12, i32 1)
  %14 = getelementptr inbounds %struct.Cx, %struct.Cx* %11, i32 0, i32 4
  store %struct.Ref$i32* %13, %struct.Ref$i32** %14, align 8, !tbaa !17
  %15 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %16 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %15, i32 1)
  %17 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %18 = call %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* %s, %struct.Cx* %17, i32 1)
  %19 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %18)
  %20 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %21 = call i1 @nish.Scope.leave(%struct.Scope* %20)
  %22 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %23 = call i1 @nish.Scope.dispose(%struct.Scope* %22)
  %24 = xor i1 %23, true
  br i1 %24, label %lor.end, label %lor.rhs

lor.rhs:
  %25 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %26 = call i1 @nish.Scope.dispose(%struct.Scope* %25)
  br label %lor.end

lor.end:
  %27 = phi i1 [ true, %for.body ], [ %26, %lor.rhs ]
  br i1 %27, label %if.then, label %if.end

if.then:
  call void @expect(i8* bitcast ({ i64, [25 x i8] }* @.str.8 to i8*), i1 false)
  br label %if.end

if.end:
  %28 = load i32, i32* %i.addr, align 4
  %29 = icmp eq i32 %28, 0
  br i1 %29, label %if.then.1, label %if.end.1

if.then.1:
  %30 = getelementptr inbounds %struct.Rt, %struct.Rt* %rt, i32 0, i32 13
  %31 = load %struct.nish_array*, %struct.nish_array** %30, align 8, !tbaa !35
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  %33 = load i64, i64* %32, align 8, !alias.scope !3, !noalias !4, !tbaa !34
  %34 = trunc i64 %33 to i32
  store i32 %34, i32* %links.addr, align 4
  br label %if.end.1

if.end.1:
  br label %for.inc

for.inc:
  %35 = load i32, i32* %i.addr, align 4
  %36 = add nsw i32 %35, 1
  store i32 %36, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %37 = getelementptr inbounds %struct.Rt, %struct.Rt* %rt, i32 0, i32 0
  %38 = load %struct.nish_array*, %struct.nish_array** %37, align 8, !tbaa !33
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 0
  %40 = load i64, i64* %39, align 8, !alias.scope !3, !noalias !4, !tbaa !34
  %41 = trunc i64 %40 to i32
  %42 = load i32, i32* %nodes.addr, align 4
  %43 = call i32 @plus(i32 %42, i32 7)
  %44 = icmp sle i32 %41, %43
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.9 to i8*), i1 %44)
  %45 = getelementptr inbounds %struct.Rt, %struct.Rt* %rt, i32 0, i32 13
  %46 = load %struct.nish_array*, %struct.nish_array** %45, align 8, !tbaa !35
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 0
  %48 = load i64, i64* %47, align 8, !alias.scope !3, !noalias !4, !tbaa !34
  %49 = trunc i64 %48 to i32
  %50 = load i32, i32* %links.addr, align 4
  %51 = icmp eq i32 %49, %50
  call void @expect(i8* bitcast ({ i64, [21 x i8] }* @.str.10 to i8*), i1 %51)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 32)
  %1 = bitcast i8* %0 to %struct.Suite*
  call void @nish.Suite.constructor(%struct.Suite* %1, i8* bitcast ({ i64, [15 x i8] }* @.str.11 to i8*))
  store %struct.Suite* %1, %struct.Suite** %t.addr, align 8
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_SUITE, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = bitcast i8* %4 to %struct.Suite**
  %6 = getelementptr inbounds %struct.Suite*, %struct.Suite** %5, i64 0
  store %struct.Suite* %2, %struct.Suite** %6, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %7 = call i8* @nish_alloc_struct(i64 288)
  %8 = bitcast i8* %7 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %8)
  store %struct.Rt* %8, %struct.Rt** %rt.addr, align 8
  %9 = call i8* @nish_alloc_struct(i64 96)
  %10 = bitcast i8* %9 to %struct.Store$$Cx*
  %11 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %12 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %13 = call i32 @nish.Rt.addStore(%struct.Rt* %12, i32 1)
  call void @nish.Store$$Cx.constructor(%struct.Store$$Cx* %10, %struct.Rt* %11, i32 %13)
  store %struct.Store$$Cx* %10, %struct.Store$$Cx** %s.addr, align 8
  %14 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORES, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = bitcast i8* %16 to %struct.Store$$Cx**
  %18 = getelementptr inbounds %struct.Store$$Cx*, %struct.Store$$Cx** %17, i64 0
  store %struct.Store$$Cx* %14, %struct.Store$$Cx** %18, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @scopes(%struct.Rt* %19, %struct.Store$$Cx* %20)
  %21 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %22 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @recycled(%struct.Rt* %21, %struct.Store$$Cx* %22)
  %23 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %24 = call i32 @nish.Suite.done(%struct.Suite* %23)
  ret i32 %24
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
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!36, !37, !38, !39, !40}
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
!14 = !{!"i32", !6, i64 0}
!15 = !{!"i1", !6, i64 0}
!16 = !{!"Cx", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !14, i64 56, !14, i64 60, !15, i64 64}
!17 = !{!16, !13, i64 32}
!18 = !{!16, !13, i64 40}
!19 = !{!16, !13, i64 48}
!20 = !{!16, !14, i64 56}
!21 = !{!16, !14, i64 60}
!22 = !{!16, !15, i64 64}
!23 = !{!16, !13, i64 0}
!24 = !{!16, !13, i64 8}
!25 = !{!16, !13, i64 16}
!26 = !{!16, !13, i64 24}
!27 = !{!"Scope", !13, i64 0, !14, i64 8, !14, i64 12}
!28 = !{!27, !14, i64 8}
!29 = !{!"Signal$i32", !13, i64 0}
!30 = !{!29, !13, i64 0}
!31 = !{!"Rt", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !13, i64 64, !13, i64 72, !13, i64 80, !13, i64 88, !13, i64 96, !13, i64 104, !13, i64 112, !13, i64 120, !13, i64 128, !13, i64 136, !13, i64 144, !13, i64 152, !13, i64 160, !13, i64 168, !13, i64 176, !13, i64 184, !13, i64 192, !13, i64 200, !13, i64 208, !13, i64 216, !13, i64 224, !14, i64 232, !14, i64 236, !14, i64 240, !14, i64 244, !14, i64 248, !14, i64 252, !14, i64 256, !14, i64 260, !14, i64 264, !14, i64 268, !14, i64 272, !14, i64 276, !15, i64 280, !15, i64 281}
!32 = !{!31, !14, i64 256}
!33 = !{!31, !13, i64 0}
!34 = !{!9, !7, i64 0}
!35 = !{!31, !13, i64 104}
!36 = !{i32 8, !"cf-protection-branch", i32 1}
!37 = !{i32 8, !"cf-protection-return", i32 1}
!38 = !{i32 8, !"branch-target-enforcement", i32 1}
!39 = !{i32 8, !"sign-return-address", i32 1}
!40 = !{i32 4, !"probe-stack", !"inline-asm"}
